import type {EvidenceObservation,SetupEvidencePriority} from './services/localApi';
export function setupPriorityContext(priorities:readonly SetupEvidencePriority[],rows:readonly EvidenceObservation[]|undefined,selectedIds:readonly string[]){
 const selected=new Set(selectedIds);
 const normalize=(s:string)=>s.trim().toLowerCase();
 return priorities.map(priority=>{
   const matches=(rows??[]).filter(row=>normalize(row.evidence_label)===normalize(priority.evidence_label));
   const linked=matches.filter(row=>selected.has(row.evidence_id));
   return {priority,matches,linked,historyAvailable:rows!==undefined};
 });
}

/** Previous-attempt evidence is retained for inspection but never counts as
 * fresh support. Unknown or ambiguous boundary remains unknown. */
export function freshAttemptEvidence(rows:readonly EvidenceObservation[],boundary:string|null|undefined,now:number){
 if(boundary===undefined)return undefined;
 const parse=(s:string)=>/T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(s)?Date.parse(s):NaN;
 const cutoff=boundary===null?-Infinity:parse(boundary);
 if(boundary!==null&&(!Number.isFinite(cutoff)||cutoff>now))return undefined;
 return rows.filter(row=>{const at=parse(row.occurred_at);return Number.isFinite(at)&&at>cutoff&&at<=now;});
}
export function latestAttemptBoundary(decisions:readonly {occurred_at:string}[],exitTimes:readonly (string|null|undefined)[]=[]):string|null|undefined{
 const times=[...decisions.map(d=>d.occurred_at),...exitTimes];
 if(!times.length)return null;
 if(times.some(t=>!t||!/(?:Z|[+-]\d{2}:\d{2})$/.test(t)||!Number.isFinite(Date.parse(t))))return undefined;
 return times.reduce((latest,t)=>Date.parse(t!)>Date.parse(latest!)?t:latest)!;
}
