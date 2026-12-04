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
