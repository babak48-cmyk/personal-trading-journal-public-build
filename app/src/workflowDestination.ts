/** Reveal the actual destination without changing keyboard focus unless the caller requests it. */
let pulseSequence=0;
export function revealDestination(target:HTMLElement|null|undefined,block:ScrollLogicalPosition='nearest'):void{
  if(!target||!target.getClientRects().length)return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bounds=target.getBoundingClientRect();
  // Do not shift a destination already comfortably visible in the viewport.
  if(bounds.top<16||bounds.bottom>window.innerHeight-16){
    target.scrollIntoView({behavior:reduce?'auto':'smooth',block:bounds.height>window.innerHeight?'start':block,inline:'nearest'});
  }
  target.classList.remove('ptjDestinationPulse');
  void target.offsetWidth;
  target.classList.add('ptjDestinationPulse');
  const token=String(++pulseSequence);
  target.dataset.ptjPulse=token;
  window.setTimeout(()=>{if(target.dataset.ptjPulse===token){target.classList.remove('ptjDestinationPulse');delete target.dataset.ptjPulse;}},1500);
}
export function shortRecordId(id:string):string{return id.slice(0,8);}
export function zoneIdentity(id:string|null|undefined,label?:string|null):string{
  if(!id)return 'Unplanned';
  return label?.trim()||'Unnamed Zone';
}
export function tradeIdentity(trade:{trade_id:string;direction:string;average_entry?:number|null;session_trade_number?:number|null;identity?:import('./services/localApi').TradeRecordIdentity},zone?:string):string{
  const label=zone||trade.identity?.zone_label;
  return (trade.session_trade_number!=null?'Trade #'+trade.session_trade_number:'Trade')+' · '+trade.direction+(trade.average_entry!=null?' @ '+trade.average_entry:'')+(label?' · '+label:'');
}
/** Display identity only; every action continues to use the original full ID. */
export function decisionIdentity(decision:{decision_id:string;decision_type:string;intended_direction?:string|null;reason_note?:string|null;reason_code?:string|null},zone?:string|null):string{
  return [decision.decision_type,decision.intended_direction,zone,decision.reason_note?.trim()||decision.reason_code].filter(Boolean).join(' · ');
}

// Entry errors are owner-specific. Dropping the old owner's presentation never
// bypasses validation: the next save re-runs every required-field check.
export const entryValidationIds:ReadonlySet<string>=new Set(['trade.entryPrice','trade.stopPrice','trade.quantity','trade.plannedTarget','trade.entryCommission','trade.entryFees']);
export function removeEntryValidation(ids:readonly string[]):string[]{return ids.filter(id=>!entryValidationIds.has(id));}

export function tradeDecisionContext(identity?:import('./services/localApi').TradeRecordIdentity):string{
  if(!identity)return 'Decision context unavailable';
  const parts=[identity.decision_id?'TRADE decision':'Decision link unavailable',zoneIdentity(identity.candidate_id,identity.zone_label)];
  if(identity.reentry_from_trade_id)parts.push('Independent re-entry');
  if(identity.decision_occurred_at)parts.push(readableDecisionTime(identity.decision_occurred_at));
  if(identity.decision_note?.trim())parts.push(identity.decision_note);
  return parts.join(' · ');
}

/** Display only: timestamps remain unchanged in persistence and audit. */
export function readableDecisionTime(value:string|null|undefined):string{
  if(!value)return 'Decision time unknown';
  const date=new Date(value);
  return Number.isNaN(date.getTime())?'Decision time unknown':date.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
}
