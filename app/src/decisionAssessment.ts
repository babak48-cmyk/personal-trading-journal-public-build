import type {DecisionReasonAnalyticsRow,DecisionReviewEvent} from './services/localApi';
export const assessmentStates=['VALID','INVALID','UNKNOWN','UNASSESSED'] as const;
export function assessmentCases(reasons:DecisionReasonAnalyticsRow[],expected:number){
 const cases=reasons.flatMap(group=>(group.cases??[]).map(item=>({item,group})));
 if(cases.length!==expected||new Set(cases.map(c=>c.item.decision_id)).size!==cases.length||cases.some(c=>c.item.latest_validity===undefined||!assessmentStates.includes(c.item.latest_validity??'UNASSESSED')||!['NO_TRADE','MISSED'].includes(c.group.decision_type)))return null;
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
 const result=local+':00'+offset;
 if(!Number.isFinite(Date.parse(result)))throw new Error('Invalid observation date/time.');
 return result;
}
