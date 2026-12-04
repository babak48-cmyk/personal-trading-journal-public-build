import {useEffect,useState} from 'react';
import {localApi,type EvidenceObservation,type SetupVersion} from './services/localApi';
import {setupPriorityContext,freshAttemptEvidence,latestAttemptBoundary} from './setupPriorityContext';
import {selectableDecisionEvidence} from './quickDecisionSafety';

export function SetupCaptureGuide({versionId,zoneId,rows,selectedIds,stage,priorTradeId,sessionId}:{versionId:string;zoneId:string;rows:readonly EvidenceObservation[]|undefined;selectedIds?:readonly string[];stage:'evidence'|'decision';priorTradeId?:string|null;sessionId?:string}){
 const [loaded,setLoaded]=useState<{id:string;version:SetupVersion|null;error:string}|null>(null);
 useEffect(()=>{
   let live=true;
   localApi.listSetupVersions().then(versions=>{if(live)setLoaded({id:versionId,version:versions.find(v=>v.version_id===versionId)??null,error:''});})
     .catch(e=>{if(live)setLoaded({id:versionId,version:null,error:String(e)});});
   return ()=>{live=false;};
 },[versionId]);
 const [attempt,setAttempt]=useState<{key:string;boundary:string|null|undefined}|null>(null);
 const attemptKey=JSON.stringify([sessionId,zoneId,priorTradeId,stage,versionId]);
 useEffect(()=>{
   if(stage!=='decision')return;
   let live=true;
   Promise.all([localApi.listCandidateDecisions(zoneId),priorTradeId?localApi.getTradeDetail(priorTradeId):Promise.resolve(null)])
    .then(([decisions,trade])=>{
      let boundary:string|null|undefined;
      if(priorTradeId&&(!trade||trade.metrics.trade_id!==priorTradeId||trade.metrics.session_id!==sessionId||trade.metrics.candidate_id!==zoneId||trade.metrics.status!=='CLOSED'||!trade.fills.some(f=>f.action==='EXIT')))boundary=undefined;
      else boundary=latestAttemptBoundary(decisions,trade?.fills.filter(f=>f.action==='EXIT').map(f=>f.occurred_at)??[]);
      if(live)setAttempt({key:attemptKey,boundary});
    }).catch(()=>{if(live)setAttempt({key:attemptKey,boundary:undefined});});
   return ()=>{live=false;};
 },[attemptKey,stage,zoneId,priorTradeId,sessionId]);
 const current=loaded?.id===versionId?loaded:null;
 const v=current?.version;
 if(!v)return <p role="status" className="warningBox">{!current?'Loading assigned Setup…':current.error?'Setup unavailable: '+current.error:'Assigned Setup version not found. Do not infer conditions.'}</p>;
 const eligible=rows===undefined?undefined:selectableDecisionEvidence(rows,zoneId,Date.now());
 const context=setupPriorityContext(v.evidence_priorities,eligible,selectedIds??[]);
 const boundary=attempt?.key===attemptKey?attempt.boundary:undefined;
 const fresh=eligible===undefined?undefined:freshAttemptEvidence(eligible,boundary,Date.now());
 const freshContext=setupPriorityContext(v.evidence_priorities,fresh,selectedIds??[]);
 const missing=freshContext.filter(x=>x.priority.priority_role==='REQUIRED'&&!x.linked.some(row=>row.present===true));
 const conflict=freshContext.filter(x=>x.priority.priority_role==='CONTRADICTORY'&&x.matches.some(row=>row.present===true));
 return <section className="requirementGroup" aria-label="Assigned Setup guide">
   <h3>{v.name} · v{v.version_number}</h3>
   <p className="subtle">Assigned Plan version · {v.is_approved?'Approved':'Not approved'} · {stage==='decision'?'Only explicitly selected saved observations are linked to this Decision.':'Record actual observations separately; this guide records nothing.'}</p>
   <p><strong>Prerequisites:</strong> {v.prerequisites||'Not defined'}</p>
   <p><strong>Entry triggers:</strong> {v.entry_triggers||'Not defined'}</p>
   <p><strong>Veto / contrary:</strong> {v.contrary_evidence||'Not defined'}</p>
   <p><strong>Invalidation:</strong> {v.thesis_invalidation||'Not defined'}</p>
   {context.filter(x=>x.priority.priority_role!=='NOT_RELEVANT').map(({priority,matches,linked,historyAvailable},i)=><div key={i} className="decisionHistory">
     <strong>{priority.priority_role} · {priority.evidence_label}</strong>
     {priority.explanation&&<p>{priority.explanation}</p>}
     <p>{!historyAvailable?'Saved evidence unavailable':matches.length===0?'No matching saved label':stage==='decision'?linked.length+' explicitly selected / '+matches.length+' matching saved observations':matches.length+' matching saved observations'}</p>
     {(stage==='decision'?linked:matches).slice(0,5).map(row=><p key={row.evidence_id}>{row.present===true?'Present':row.present===false?'Explicitly absent':'Presence unknown'} · {row.role} · {row.direction||'Direction unknown'} · {row.occurred_at}</p>)}
   </div>)}
   {stage==='decision'&&<p className={missing.length||conflict.length?'warningBox':'subtle'} role="status">{!v.is_approved||fresh===undefined?'WAIT — Setup or evidence not verified.':conflict.length?'WAIT / consider NO TRADE — matching contrary evidence is present (including unlinked observations); assess veto and invalidation.':missing.length?'WAIT — fresh required matching present evidence is not linked: '+missing.map(x=>x.priority.evidence_label).join(', '):'Consider trade only after manually verifying prerequisites, triggers, direction, invalidation and risk.'}</p>}
   {stage==='decision'&&<p className="subtle">{boundary===undefined?'Prior-attempt boundary unavailable. Freshness cannot be established.':boundary===null?'No previous decision recorded for this Zone.': 'Fresh evidence must follow the prior attempt boundary: '+boundary}. Earlier evidence remains visible but cannot satisfy the fresh requirement.</p>}
   <details><summary>Context and supporting conditions</summary><p>{v.market_context||'Context unspecified'}</p><p>{v.zone_location||'Zone unspecified'}</p><p>{v.supporting_evidence||'Supporting conditions unspecified'}</p><p>Label matching is a navigation aid, not semantic verification. Prior observations may be stale, especially for re-entry. Review exact timestamps and current risk manually. No order signal, probability or automatic evidence selection.</p></details>
 </section>;
}
