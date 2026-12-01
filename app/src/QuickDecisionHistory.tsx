import {shortRecordId,zoneIdentity,decisionIdentity} from './workflowDestination';
import { JournalIcon } from './JournalIcon';
import type {CandidateDecision} from './services/localApi';

import {decisionTimestampDisplay} from './decisionTimestamp';

function SavedDecisionTime({timestamp}:{timestamp:string}){
  const t=decisionTimestampDisplay(timestamp);
  return <time className="savedDecisionWhen" dateTime={t.valid?t.utc:undefined}
    title={'Immutable raw occurred_at: '+t.raw}>
    {t.valid?'Local '+t.local+' · UTC '+t.utc:'Time zone unverified · '+t.raw}
  </time>;
}


/** Read-only saved decision history. Does not create or modify a Decision. */
export function DecisionHistoryList({rows,limit=12}:{rows:readonly CandidateDecision[];limit?:number}){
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
          <p><b>Decision ID:</b> <span>{d.decision_id}</span></p>
          <p><b>Recorded reason:</b> <span>{d.reason_code||'Not recorded'}</span></p>
          <p><b>Decision note:</b> <span>{d.reason_note||'No note recorded'}</span></p>
          <p><b>Decision quality:</b> <span>{d.decision_quality||'Not recorded'}</span></p>
          {d.plan_mismatch_reason&&<p><b>Opposite-plan reason:</b> <span>{d.plan_mismatch_reason}</span></p>}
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
      <small title={decision.decision_id}>Decision ID: {shortRecordId(decision.decision_id)} · Awaiting entry{decision.reason_code?' · '+decision.reason_code:''}</small>
      {decision.reason_note&&<span>{decision.reason_note}</span>}
    </div>
    <button type="button" disabled={disabled||current} onClick={onResume} ><JournalIcon name={current?'closed':'reentry'}/>{current?'Current entry':'Resume original Decision'}</button>
  </div>;
}
