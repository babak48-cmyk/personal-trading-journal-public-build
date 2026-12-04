import type {DecisionReasonAnalyticsRow,DecisionReviewEvent,DecisionOnlyAnalyticsRow} from './services/localApi';
export const assessmentStates=['VALID','INVALID','UNKNOWN','UNASSESSED'] as const;
export function assessmentCases(reasons:DecisionReasonAnalyticsRow[],expected:number){
 const cases=reasons.flatMap(group=>(group.cases??[]).map(item=>({item,group})));
 if(cases.length!==expected||reasons.some(g=>g.decision_count!==(g.cases?.length??0))||new Set(cases.map(c=>c.item.decision_id)).size!==cases.length||cases.some(c=>c.item.latest_validity===undefined||!assessmentStates.includes(c.item.latest_validity??'UNASSESSED')||!['NO_TRADE','MISSED'].includes(c.group.decision_type)))return null;
 return cases;
}
export function assessmentSummaryText(reasons:DecisionReasonAnalyticsRow[],expected:number){
 const cases=assessmentCases(reasons,expected);
 if(!cases)return 'Independent assessment coverage unavailable';
 return ['NO_TRADE','MISSED'].map(kind=>{const members=cases.filter(c=>c.group.decision_type===kind);return kind+' ('+members.length+' decisions): '+assessmentStates.map(state=>state+' '+members.filter(c=>(c.item.latest_validity??'UNASSESSED')===state).length).join(', ')+'; observed context '+members.filter(c=>!!c.item.latest_observed_context).length+'/'+members.length;}).join(' | ');
}
export function reviewReceiptMatches(saved:DecisionReviewEvent|undefined,event:DecisionReviewEvent){
 return !!saved&&saved.review_event_id===event.review_event_id&&saved.decision_id===event.decision_id&&saved.recorded_at_utc===event.recorded_at_utc&&saved.actor===event.actor&&saved.validity===event.validity&&saved.validity_reason===event.validity_reason&&saved.observed_context===event.observed_context&&saved.observed_at===event.observed_at&&saved.based_on_event_id===event.based_on_event_id&&JSON.stringify(saved.evidence_ids)===JSON.stringify(event.evidence_ids);
}
// Explicit offset prevents ambiguous DST local clock conversion. No assumed computer timezone.
export function observationTimestamp(local:string,offset:string):string|null{
 if(!local&&!offset)return null;
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)||!/^[+-](?:0\d|1[0-4]):[0-5]\d$/.test(offset)||(/^.[1]4:/.test(offset)&&!offset.endsWith(':00')))throw new Error('Enter both observation date/time and explicit UTC offset (e.g. +11:00).');
 const [year,month,day,hour,minute]=local.match(/\d+/g)!.map(Number);
 const leap=year%4===0&&(year%100!==0||year%400===0);
 const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
 if(year<1||month<1||month>12||day<1||day>days[month-1]||hour>23||minute>59)throw new Error('Invalid observation date/time.');
 const result=local+':00'+offset;
 if(!Number.isFinite(Date.parse(result)))throw new Error('Invalid observation date/time.');
 return result;
}

/** A failed transport is not proof that the write failed. Only exact event IDs
 * from the subsequent saved chain can resolve a known receipt. */
export function reviewRecoveryStatus(history:DecisionReviewEvent[],base:string|null,receipt:DecisionReviewEvent|null):'VERIFIED'|'UNCHANGED'|'AMBIGUOUS'{
 if(receipt&&reviewReceiptMatches(history.find(e=>e.review_event_id===receipt.review_event_id),receipt))return 'VERIFIED';
 if(!receipt&&(history.at(-1)?.review_event_id??null)===base)return 'UNCHANGED';
 return 'AMBIGUOUS';
}

/** Independent original Decision counts must reconcile by date, instrument
 * and outcome, not merely by combined total. Never turn mismatched data
 * into a valid opportunity or a verified zero. */
export function decisionOutcomeCoverageIssue(counts:readonly DecisionOnlyAnalyticsRow[],reasons:DecisionReasonAnalyticsRow[]):string|null{
 const expected=new Map<string,number>();
 for(const row of counts){
   for(const [kind,count] of [['NO_TRADE',row.no_trade_count],['MISSED',row.missed_count]] as const){
     const key=JSON.stringify([row.session_date,row.instrument_symbol,kind]);
     if(!Number.isSafeInteger(count)||count<0||expected.has(key))return 'Duplicate or invalid original Decision count group.';
     expected.set(key,count);
   }
 }
 const cases=assessmentCases(reasons,[...expected.values()].reduce((a,b)=>a+b,0));
 if(!cases)return 'Original Decision case membership does not reconcile.';
 const actual=new Map<string,number>();
 for(const {group,item} of cases){
   if(!item.decision_id.trim()||!item.session_id.trim())return 'Original Decision identity missing.';
   const key=JSON.stringify([group.session_date,group.instrument_symbol,group.decision_type]);
   actual.set(key,(actual.get(key)??0)+1);
 }
 if([...expected].some(([key,count])=>(actual.get(key)??0)!==count)||[...actual].some(([key])=>!expected.has(key)))return 'Original Decision counts disagree by date, instrument or outcome.';
 return null;
}
