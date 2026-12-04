import {describe,it,expect} from 'vitest';
import {setupPriorityContext,freshAttemptEvidence,latestAttemptBoundary} from './setupPriorityContext';
import {selectableDecisionEvidence} from './quickDecisionSafety';
import type {EvidenceObservation,SetupEvidencePriority} from './services/localApi';
const priorities:SetupEvidencePriority[]=[{evidence_label:'DOM pressure',priority_role:'REQUIRED',explanation:null},{evidence_label:'Delta',priority_role:'CONTRADICTORY',explanation:null}];
const row=(id:string,label:string,patch:Partial<EvidenceObservation>={}):EvidenceObservation=>({evidence_id:id,evidence_label:label,evidence_type_id:'type-'+id,role:'CONFIRMATION',candidate_id:'zone-a',occurred_at:'2026-12-04T01:00:00Z',present:true,...patch});
describe('assigned setup capture context',()=>{
 it('does not automatically link prior observations',()=>{const x=setupPriorityContext(priorities,[row('a','DOM pressure')],[]);expect(x[0].matches).toHaveLength(1);expect(x[0].linked).toHaveLength(0);});
 it('matches exact normalized labels, never similar names',()=>{const x=setupPriorityContext(priorities,[row('a',' DOM PRESSURE '),row('b','DOM pressure reversed')],['a','b']);expect(x[0].linked.map(r=>r.evidence_id)).toEqual(['a']);});
 it('preserves explicit absence and unknown presence',()=>{const x=setupPriorityContext(priorities,[row('a','Delta',{present:false}),row('b','Delta',{present:undefined})],['a','b']);expect(x[1].linked.map(r=>r.present)).toEqual([false,undefined]);});
 it('distinguishes unknown history from an empty verified result',()=>{expect(setupPriorityContext(priorities,undefined,[])[0].historyAvailable).toBe(false);expect(setupPriorityContext(priorities,[],[])[0].historyAvailable).toBe(true);});
 it('excludes other zones, trade-owned, future and timezone-unknown evidence before matching',()=>{const rows=[row('a','DOM pressure'),row('b','DOM pressure',{candidate_id:'zone-b'}),row('c','DOM pressure',{trade_id:'trade'}),row('d','DOM pressure',{occurred_at:'2026-12-04T03:00:00Z'}),row('e','DOM pressure',{occurred_at:'2026-12-04T01:00:00'})];const eligible=selectableDecisionEvidence(rows,'zone-a',Date.parse('2026-12-04T02:00:00Z'));expect(setupPriorityContext(priorities,eligible,rows.map(r=>r.evidence_id))[0].linked.map(r=>r.evidence_id)).toEqual(['a']);});
});

describe('fresh attempt boundaries',()=>{
 it('requires observations strictly after the prior exit or decision',()=>{const rows=[row('old','DOM pressure'),row('equal','DOM pressure',{occurred_at:'2026-12-04T02:00:00Z'}),row('fresh','DOM pressure',{occurred_at:'2026-12-04T02:01:00Z'})];const boundary=latestAttemptBoundary([{occurred_at:'2026-12-04T01:30:00Z'}],['2026-12-04T02:00:00Z']);expect(freshAttemptEvidence(rows,boundary,Date.parse('2026-12-04T03:00:00Z'))?.map(r=>r.evidence_id)).toEqual(['fresh']);});
 it('does not treat unknown boundary as first attempt',()=>{expect(latestAttemptBoundary([], [null])).toBeUndefined();expect(freshAttemptEvidence([row('a','DOM pressure')],undefined,Date.parse('2026-12-04T03:00:00Z'))).toBeUndefined();});
 it('allows eligible evidence for first attempt, never future evidence',()=>{expect(freshAttemptEvidence([row('a','DOM pressure'),row('b','DOM pressure',{occurred_at:'2026-12-04T04:00:00Z'})],null,Date.parse('2026-12-04T03:00:00Z'))?.map(r=>r.evidence_id)).toEqual(['a']);});
});
