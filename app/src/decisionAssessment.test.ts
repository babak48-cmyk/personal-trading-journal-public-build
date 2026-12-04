import {describe,it,expect} from 'vitest';
import {assessmentCases,assessmentSummaryText,decisionOutcomeCoverageIssue,observationTimestamp,reviewReceiptMatches,reviewRecoveryStatus} from './decisionAssessment';
import type {DecisionReasonAnalyticsRow,DecisionReviewEvent} from './services/localApi';
const row:DecisionReasonAnalyticsRow={session_date:'2026-11-23',instrument_symbol:'ES',decision_type:'MISSED',reason_code:'X',decision_count:2,cases:[{decision_id:'a',session_id:'s',latest_validity:'UNKNOWN',latest_observed_context:'Sweep'},{decision_id:'b',session_id:'s',latest_validity:null}]};
describe('independent assessment integrity',()=>{
 it('keeps unknown distinct from unassessed and counts context coverage',()=>{expect(assessmentSummaryText([row],2)).toContain('UNKNOWN 1, UNASSESSED 1; observed context 1/2');expect(assessmentCases([row],3)).toBeNull();expect(assessmentCases([row,row],4)).toBeNull();expect(assessmentCases([{...row,decision_count:3}],2)).toBeNull();});
 it('uses explicit offsets and never supplies missing clocks',()=>{expect(observationTimestamp('','')).toBeNull();expect(observationTimestamp('2026-11-29T10:30','+11:00')).toBe('2026-11-29T10:30:00+11:00');expect(()=>observationTimestamp('2026-11-29T10:30','')).toThrow();expect(()=>observationTimestamp('2026-11-29T10:30','+14:30')).toThrow();expect(()=>observationTimestamp('2026-02-29T10:30','+11:00')).toThrow();expect(()=>observationTimestamp('2026-04-31T10:30','+11:00')).toThrow();expect(observationTimestamp('2024-02-29T10:30','+11:00')).toBe('2024-02-29T10:30:00+11:00');});
 it('checks receipt fields independently of JSON property order',()=>{const event:DecisionReviewEvent={review_event_id:'r',decision_id:'d',recorded_at_utc:'2026-11-29T00:00:00Z',actor:'LOCAL_USER',validity:'UNKNOWN',validity_reason:null,observed_context:null,observed_at:null,evidence_ids:[],based_on_event_id:null};expect(reviewReceiptMatches({...event},event)).toBe(true);expect(reviewReceiptMatches({...event,decision_id:'other'},event)).toBe(false);expect(reviewReceiptMatches(undefined,event)).toBe(false);expect(reviewRecoveryStatus([event],null,event)).toBe('VERIFIED');expect(reviewRecoveryStatus([],null,null)).toBe('UNCHANGED');expect(reviewRecoveryStatus([event],null,null)).toBe('AMBIGUOUS');expect(reviewRecoveryStatus([],null,event)).toBe('AMBIGUOUS');});
});

it('rejects equal-total but different candidate outcomes, date or instrument membership',()=>{
 const counts=[{session_date:'2026-11-23',instrument_symbol:'ES',no_trade_count:0,missed_count:2,reason_missing_count:0}];
 expect(decisionOutcomeCoverageIssue(counts,[row])).toBeNull();
 expect(decisionOutcomeCoverageIssue(counts,[{...row,decision_type:'NO_TRADE'}])).not.toBeNull();
 expect(decisionOutcomeCoverageIssue(counts,[{...row,instrument_symbol:'GC'}])).not.toBeNull();
 expect(decisionOutcomeCoverageIssue(counts,[{...row,session_date:'2026-11-24'}])).not.toBeNull();
 expect(decisionOutcomeCoverageIssue([...counts,...counts],[row])).not.toBeNull();
 expect(decisionOutcomeCoverageIssue([],[])).toBeNull();
});
