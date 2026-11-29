import {describe,it,expect} from 'vitest';
import {parseContextDraft,contextRecovery,contextReceiptMatches,type ContextDraft} from './contextDraftSafety';
import type {MarketContextEvent} from './services/localApi';
const receipt:MarketContextEvent={event_id:'event-1',session_id:'session-a',previous_event_id:null,observed_at:'2026-11-29T01:00:00Z',recorded_at:'2026-11-29T01:01:00Z',structure:'custom-1',volatility:null,phase:null,news:null,note:'test',labels:{structure:'Compression'}};
const draft:ContextDraft={values:{structure:'custom-1',volatility:'',phase:'',news:''},note:'test',clock:'',offset:'',optionName:'',optionDimension:'structure',pending:{base:null,receipt}};
describe('market context persistent draft safety',()=>{
 it('restores a valid session-bound draft',()=>expect(parseContextDraft(JSON.stringify(draft),'session-a')).toEqual(draft));
 it('rejects a different owner, invalid dimension, malformed receipt and reversed timestamps',()=>{
  expect(()=>parseContextDraft(JSON.stringify(draft),'session-b')).toThrow();
  for(const bad of [{...draft,optionDimension:'other'},{...draft,pending:{base:null,receipt:{...receipt,event_id:''}}},{...draft,pending:{base:null,receipt:{...receipt,recorded_at:'2026-11-29T00:00:00Z'}}},{...draft,pending:{base:'different',receipt}},{...draft,pending:{base:null}}]){
   expect(()=>parseContextDraft(JSON.stringify(bad),'session-a')).toThrow();
  }
 });
 it('matches immutable receipt fields independent of label metadata and property order',()=>{
  expect(contextReceiptMatches(receipt,{...receipt,labels:{structure:'Different presentation'}})).toBe(true);
  expect(contextReceiptMatches(receipt,{...receipt,note:'different'})).toBe(false);
  expect(contextReceiptMatches(receipt,{...receipt,session_id:'session-b'})).toBe(false);
 });
 it('never enables blind retry after chain change or missing verified receipt',()=>{
  expect(contextRecovery([receipt],{base:null,receipt})).toBe('VERIFIED');
  expect(contextRecovery([],{base:null,receipt:null})).toBe('UNCHANGED');
  expect(contextRecovery([receipt],{base:null,receipt:null})).toBe('AMBIGUOUS');
  expect(contextRecovery([],{base:null,receipt})).toBe('AMBIGUOUS');
  expect(contextRecovery([{...receipt,note:'changed'}],{base:null,receipt})).toBe('AMBIGUOUS');
 });
});
