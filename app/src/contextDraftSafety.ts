import type {MarketContextEvent} from './services/localApi';
export const contextDimensions=['structure','volatility','phase','news'] as const;
export type ContextDraft={values:Record<typeof contextDimensions[number],string>;note:string;clock:string;offset:string;optionName:string;optionDimension:string;pending:{base:string|null;receipt:MarketContextEvent|null}|null};
const nullableString=(v:unknown):v is string|null=>v===null||typeof v==='string';
function validReceipt(e:MarketContextEvent,sessionId:string,base:string|null){
 return !!e&&typeof e==='object'&&typeof e.event_id==='string'&&!!e.event_id&&e.session_id===sessionId&&e.previous_event_id===base&&typeof e.observed_at==='string'&&typeof e.recorded_at==='string'&&Number.isFinite(Date.parse(e.observed_at))&&Number.isFinite(Date.parse(e.recorded_at))&&Date.parse(e.observed_at)<=Date.parse(e.recorded_at)&&contextDimensions.every(k=>nullableString(e[k]))&&nullableString(e.note);
}
export function parseContextDraft(raw:string,sessionId:string):ContextDraft{
 const d=JSON.parse(raw) as ContextDraft;
 if(!d||!d.values||!contextDimensions.every(k=>typeof d.values[k]==='string')||![d.note,d.clock,d.offset,d.optionName,d.optionDimension].every(x=>typeof x==='string')||!contextDimensions.some(k=>k===d.optionDimension)||!(d.pending===null||(d.pending&&nullableString(d.pending.base)&&(d.pending.receipt===null||validReceipt(d.pending.receipt,sessionId,d.pending.base)))))throw Error('Invalid saved context draft; retained for recovery');
 return d;
}
export function contextReceiptMatches(a:MarketContextEvent,b:MarketContextEvent){
 return a.event_id===b.event_id&&a.session_id===b.session_id&&a.previous_event_id===b.previous_event_id&&a.observed_at===b.observed_at&&a.recorded_at===b.recorded_at&&a.note===b.note&&contextDimensions.every(k=>a[k]===b[k]);
}
export function contextRecovery(history:MarketContextEvent[],attempt:NonNullable<ContextDraft['pending']>){
 if(attempt.receipt&&history.some(e=>contextReceiptMatches(e,attempt.receipt!)))return 'VERIFIED';
 if(!attempt.receipt&&(history.at(-1)?.event_id??null)===attempt.base)return 'UNCHANGED';
 return 'AMBIGUOUS';
}
