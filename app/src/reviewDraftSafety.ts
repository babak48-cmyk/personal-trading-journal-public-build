import type {DecisionReviewEvent} from './services/localApi';
export type ReviewDraft={validity:''|'VALID'|'INVALID'|'UNKNOWN';reason:string;context:string;at:string;offset:string;evidence:string[];pending:{base:string|null;receipt:DecisionReviewEvent|null}|null};
const nullable=(x:unknown)=>x===null||typeof x==='string';
const strings=(x:unknown):x is string[]=>Array.isArray(x)&&x.every(v=>typeof v==='string');
export function parseReviewDraft(raw:string,id:string):ReviewDraft{
 const d=JSON.parse(raw) as ReviewDraft;
 if(!d||!['','VALID','INVALID','UNKNOWN'].includes(d.validity)||![d.reason,d.context,d.at,d.offset].every(v=>typeof v==='string')||!strings(d.evidence)||!(d.pending===null||(d.pending&&nullable(d.pending.base)&&(d.pending.receipt===null||validReceipt(d.pending.receipt,id,d.pending.base)))))throw Error('Invalid retained review draft');
 return d;
}
function validReceipt(e:DecisionReviewEvent,id:string,base:string|null){
 return !!e&&e.decision_id===id&&e.based_on_event_id===base&&typeof e.review_event_id==='string'&&!!e.review_event_id&&typeof e.actor==='string'&&Number.isFinite(Date.parse(e.recorded_at_utc))&&(e.validity===null||['VALID','INVALID','UNKNOWN'].includes(e.validity))&&nullable(e.validity_reason)&&nullable(e.observed_context)&&nullable(e.observed_at)&&strings(e.evidence_ids);
}
export function journalDraftKey(databasePath:string,kind:'context'|'review',id:string){
 if(!databasePath.trim()||!id.trim())throw Error('Verified database path and owner required for draft storage');
 return 'ptj.draft.v2:'+encodeURIComponent(databasePath)+':'+kind+':'+encodeURIComponent(id);
}
export function hasJournalDrafts(storage:Pick<Storage,'length'|'key'>,databasePath:string){
 const prefix='ptj.draft.v2:'+encodeURIComponent(databasePath)+':';
 for(let i=0;i<storage.length;i++){const key=storage.key(i);if(key?.startsWith(prefix)||key?.startsWith('ptj.contextDraft.v1:'))return true;}
 return false;
}
