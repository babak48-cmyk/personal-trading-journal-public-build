import {describe,it,expect} from 'vitest';
import {journalDraftKey,hasJournalDrafts,parseReviewDraft,reviewDraftPresentation,reviewDraftConflict,reviewObservation,type ReviewDraft} from './reviewDraftSafety';
const receipt={review_event_id:'r1',decision_id:'d1',recorded_at_utc:'2026-11-29T01:00:00Z',actor:'USER',validity:'VALID' as const,validity_reason:'Rules met',observed_context:null,observed_at:null,evidence_ids:['e1'],based_on_event_id:null};
const draft:ReviewDraft={validity:'VALID',reason:'Rules met',context:'',at:'',offset:'',evidence:['e1'],pending:{base:null,receipt}};
describe('database scoped journal drafts',()=>{
 it('isolates same owner across database paths and editor kinds',()=>{
  expect(journalDraftKey('C:/demo/db','context','d1')).not.toBe(journalDraftKey('C:/live/db','context','d1'));
  expect(journalDraftKey('C:/demo/db','context','d1')).not.toBe(journalDraftKey('C:/demo/db','review','d1'));
  expect(()=>journalDraftKey('','review','d1')).toThrow();
 });
 it('blocks transfer with retained current database or legacy draft, not a different database',()=>{
  const keys=[journalDraftKey('C:/live/db','review','d1')];const storage={get length(){return keys.length;},key:(i:number)=>keys[i]??null};
  expect(hasJournalDrafts(storage,'C:/demo/db')).toBe(false);
  expect(hasJournalDrafts(storage,'C:/live/db')).toBe(true);
  keys.push('ptj.contextDraft.v1:s1');expect(hasJournalDrafts(storage,'C:/demo/db')).toBe(true);
 });
 it('restores valid review receipt but refuses wrong decision, chain or malformed fields',()=>{
  expect(parseReviewDraft(JSON.stringify(draft),'d1')).toEqual(draft);
  expect(()=>parseReviewDraft(JSON.stringify(draft),'d2')).toThrow();
  expect(()=>parseReviewDraft(JSON.stringify({...draft,pending:{base:'wrong',receipt}}),'d1')).toThrow();
  expect(()=>parseReviewDraft(JSON.stringify({...draft,evidence:[42]}),'d1')).toThrow();
 });
});

describe('independent review retained dependent inputs',()=>{
 it('keeps reason editable and blocks omission after validity is cleared',()=>{
  const d={...draft,validity:'' as const};
  expect(reviewDraftPresentation(d).reason).toBe(true);
  expect(reviewDraftConflict(d)?.field).toBe('reason');
  expect(reviewDraftConflict({...d,reason:''})).toBeNull();
  expect(reviewDraftConflict({...d,validity:'VALID',reason:''})?.field).toBe('reason');
 });
 it('keeps clock and offset editable after context is cleared',()=>{
  for(const time of [{at:'2026-11-29T01:00',offset:''},{at:'',offset:'+11:00'},{at:'2026-11-29T01:00',offset:'+11:00'}]){
   const d={...draft,...time,context:''};
   expect(reviewDraftPresentation(d).clock).toBe(true);
   expect(reviewDraftConflict(d)?.field).toBe('context');
   expect(reviewDraftConflict({...d,at:'',offset:''})).toBeNull();
  }
 });
});

it('routes invalid or incomplete observation clocks and offsets without guessing timezone',()=>{
 const now=Date.parse('2026-12-02T00:00:00Z');
 expect(reviewObservation({at:'',offset:''},now)).toEqual({observedAt:null,issue:null});
 expect(reviewObservation({at:'',offset:'+11:00'},now).issue?.field).toBe('clock');
 expect(reviewObservation({at:'2026-11-30T12:00',offset:''},now).issue?.field).toBe('offset');
 expect(reviewObservation({at:'2026-02-30T12:00',offset:'+11:00'},now).issue?.field).toBe('clock');
 expect(reviewObservation({at:'2026-11-30T12:00',offset:'+14:30'},now).issue?.field).toBe('offset');
 expect(reviewObservation({at:'2026-12-03T12:00',offset:'+11:00'},now).issue?.field).toBe('clock');
 expect(reviewObservation({at:'2026-11-30T12:00',offset:'+11:00'},now)).toEqual({observedAt:'2026-11-30T12:00:00+11:00',issue:null});
 expect(reviewDraftConflict({...draft,validity:'',reason:' '} )?.field).toBe('reason');
});
