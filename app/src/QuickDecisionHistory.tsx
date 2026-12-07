import {shortRecordId,zoneIdentity,decisionIdentity} from './workflowDestination';
import { JournalIcon } from './JournalIcon';
import type {CandidateDecision,EvidenceObservation} from './services/localApi';

import {decisionTimestampDisplay} from './decisionTimestamp';
import {attemptEvidenceTiming} from './quickDecisionSafety';

function SavedDecisionTime({timestamp}:{timestamp:string}){
  const t=decisionTimestampDisplay(timestamp);
  return <time className="savedDecisionWhen" dateTime={t.valid?t.utc:undefined}
    title={'Immutable raw occurred_at: '+t.raw}>
    {t.valid?t.local:'Time zone unverified'}
  </time>;
}


function EvidenceDescription({ evidence }: { evidence: EvidenceObservation }) {
  return <>
    <SavedDecisionTime timestamp={evidence.occurred_at}/>
    <b>{evidence.evidence_label}</b>
    <small>{evidence.present===true?'Present':evidence.present===false?'Explicitly absent':'Presence unknown'} · {evidence.role} · {evidence.direction??'Direction unknown'}{evidence.price!=null?' · '+evidence.price:''}</small>
    {evidence.note&&<span>{evidence.note}</span>}
  </>;
}

export function DecisionEvidencePicker({ eligible, selected, locked, onToggle }: {
  eligible: readonly EvidenceObservation[] | undefined;
  selected: readonly string[];
  locked: boolean;
  onToggle: (id: string) => void;
}) {
  return <details>
    <summary>Link saved Evidence (optional) · {selected.length} selected</summary>
    {eligible===undefined?<p>Saved Zone evidence could not be loaded.</p>:eligible.length===0&&<p>No eligible saved Evidence for this Zone.</p>}
    {eligible?.map(item=><label className="evidenceRow" key={item.evidence_id}>
      <input type="checkbox" aria-label={'Link '+item.evidence_label} checked={selected.includes(item.evidence_id)}
        disabled={locked || selected.length>=32&&!selected.includes(item.evidence_id)}
        onChange={()=>onToggle(item.evidence_id)}/>
      <span><EvidenceDescription evidence={item}/></span>
    </label>)}
    {selected.filter(id=>!eligible?.some(item=>item.evidence_id===id)).map(id=>
      <button type="button" key={id} disabled={locked} onClick={()=>onToggle(id)}>Remove unavailable selection · {shortRecordId(id)}</button>)}
  </details>;
}

function CaptureEvidence({ decision, evidence }: { decision: CandidateDecision; evidence?: readonly EvidenceObservation[] }) {
  const ids = decision.capture_evidence_ids;
  return <section aria-label="Evidence linked when decision was saved">
    <h4>Evidence linked when decision was saved</h4>
    {ids==null?<p>Capture linkage was not recorded for this decision.</p>:ids.length===0?<p>No Evidence was linked at capture.</p>:
      ids.map(id=>{
        const item=evidence?.find(row=>row.evidence_id===id&&row.candidate_id===decision.candidate_id);
        return <div className="evidenceRow" key={id}>{item?<EvidenceDescription evidence={item}/>:<span title={id}>Linked observation · {shortRecordId(id)} · Details unavailable</span>}</div>;
      })}
  </section>;
}

/** Read-only saved decision history. Does not create or modify a Decision. */
export function DecisionHistoryList({rows,limit=12,evidence}:{rows:readonly CandidateDecision[];limit?:number;evidence?:readonly EvidenceObservation[]}){
  if(!rows.length)return <p className="subtle">No saved Decisions for this Zone.</p>;
  return <div className="decisionHistoryList" aria-label="Saved Decision history">
    {rows.slice(0,limit).map(d=>
      <details className="savedDecisionRecord" key={d.decision_id}>
        <summary>
          <SavedDecisionTime timestamp={d.occurred_at}/>
          <strong><JournalIcon name={d.decision_type==='MISSED'?'missed':d.decision_type==='NO_TRADE'?'noTrade':'entry'}/>{decisionIdentity(d)}</strong>
          <span className="savedDecisionReason" title={d.decision_id}>{d.decision_quality?'Quality '+d.decision_quality:'Quality not recorded'} · {d.plan_alignment||'Plan alignment not recorded'}</span>
        </summary>
        <div className="savedDecisionDetails">
          {d.reentry_from_trade_id&&<p>Independent re-entry</p>}
          <details><summary>Technical references</summary><p><b>Decision ID:</b> {d.decision_id}</p><p><b>Zone ID:</b> {d.candidate_id??'Not recorded'}</p><p><b>Recorded time:</b> {d.occurred_at}</p>{d.reentry_from_trade_id&&<p><b>Re-entry from Trade:</b> {d.reentry_from_trade_id}</p>}</details>
          <p><b>Recorded reason:</b> <span>{d.reason_code||'Not recorded'}</span></p>
          <p><b>Decision note:</b> <span>{d.reason_note||'No note recorded'}</span></p>
          <p><b>Decision quality:</b> <span>{d.decision_quality||'Not recorded'}</span></p>
          {d.plan_mismatch_reason&&<p><b>Opposite-plan reason:</b> <span>{d.plan_mismatch_reason}</span></p>}
          <CaptureEvidence decision={d} evidence={evidence}/>
          <AttemptEvidenceContext decision={d} decisions={rows} evidence={evidence}/>
          <small>Read-only saved history. Opening details does not edit or duplicate a Decision.</small>
        </div>
      </details>)}
  </div>;
}

/** A TRADE Decision without execution is not an executed Trade or Fill. */
export function PendingTradeDecisionRow({decision,current,onResume,disabled=false,zoneLabel}:{
  decision:CandidateDecision;current:boolean;disabled?:boolean;onResume:()=>void;zoneLabel?:string|null;
}){
  return <div className="pendingDecisionRecord">
    <div className="pendingDecisionInfo">
      <SavedDecisionTime timestamp={decision.occurred_at}/>
      <strong>{decision.intended_direction??'Unknown direction'} · {zoneIdentity(decision.candidate_id,zoneLabel)}</strong>
      <small>Awaiting entry · {decision.decision_quality?'Quality '+decision.decision_quality:'Quality not recorded'}{decision.reason_code?' · '+decision.reason_code:''}</small>
      {decision.reentry_from_trade_id&&<small>Independent re-entry</small>}
      <details><summary>Technical references</summary><p>Decision ID: {decision.decision_id}</p><p>Zone ID: {decision.candidate_id??'Not recorded'}</p><p>Recorded time: {decision.occurred_at}</p>{decision.reentry_from_trade_id&&<p>Re-entry from Trade: {decision.reentry_from_trade_id}</p>}</details>
      {decision.reason_note&&<span>{decision.reason_note}</span>}
    </div>
    <button type="button" disabled={disabled||current} onClick={onResume} ><JournalIcon name={current?'closed':'reentry'}/>{current?'Current entry':'Resume original Decision'}</button>
  </div>;
}

/** Temporal proximity is deliberately not represented as a decision-evidence link. */
function AttemptEvidenceContext({decision,decisions,evidence}:{decision:CandidateDecision;decisions:readonly CandidateDecision[];evidence?:readonly EvidenceObservation[]}){
  if(evidence===undefined)return <p className="subtle">Zone evidence not loaded; timing unavailable.</p>;
  if(!decision.candidate_id)return <p className="subtle">Zone identity unavailable.</p>;
  const peers=decisions.filter(d=>d.candidate_id===decision.candidate_id&&d.decision_id!==decision.decision_id);
  const current=decisionTimestampDisplay(decision.occurred_at);
  const uncertain=!current.valid||peers.some(d=>!decisionTimestampDisplay(d.occurred_at).valid||Date.parse(d.occurred_at)===Date.parse(decision.occurred_at));
  const previous=peers.filter(d=>Date.parse(d.occurred_at)<Date.parse(decision.occurred_at)).sort((a,b)=>Date.parse(b.occurred_at)-Date.parse(a.occurred_at))[0];
  const observed=evidence.filter(e=>e.candidate_id===decision.candidate_id);
  const classified=observed.map(e=>({e,timing:uncertain?'AMBIGUOUS':attemptEvidenceTiming(e.occurred_at,decision.occurred_at,previous?.occurred_at)}));
  const groups=[['BETWEEN_DECISIONS',previous?'Since previous decision, before this decision':'Before first recorded decision'],['AFTER_DECISION','After this decision'],['BEFORE_PREVIOUS','Before previous decision'],['AMBIGUOUS','Timing uncertain']] as const;
  return <div className="evidenceHistory"><h4>Observed Zone evidence — timing only</h4><p className="subtle">Time windows are not proof that an observation informed this decision. Explicit review links remain separate.</p>{observed.length===0?<p>No recorded evidence for this Zone.</p>:groups.map(([key,label])=>{const matches=classified.filter(x=>x.timing===key);return <details key={key} open={key==='BETWEEN_DECISIONS'}><summary>{label} ({matches.length})</summary>{matches.map(({e})=><div className="evidenceRow" key={e.evidence_id}><SavedDecisionTime timestamp={e.occurred_at}/><div><b>{e.evidence_label}</b><small>{e.present===true?'Present':e.present===false?'Explicitly absent':'Presence unknown'} · {e.role} · {e.direction??'Direction unknown'}{e.price!=null?' · '+e.price:''}</small>{e.note&&<span>{e.note}</span>}</div></div>)}</details>})}</div>;
}
