import {describe,it,expect} from 'vitest';
import {hasUnsavedSessionReview,sessionReviewOwnerIssue,sessionReviewReceiptIssue,tradeReviewReceiptIssue,ruleCheckReceiptIssue} from './reviewSaveSafety';
import type {SessionReview,SessionReviewSummary,TradeReview,SaveTradeReviewInput,TradeRuleCheck} from './services/localApi';
const summary={session_id:'a'} as SessionReviewSummary;
const session:SessionReview={session_id:'a',review_id:'r',status:'DRAFT',next_improvement:'Wait for confirmation',notes:'Retained hidden note'};
const trade:TradeReview={trade_id:'t',review_id:'tr',status:'COMPLETED',emotion_affected:false,mistake_type_ids:['m1','m2']};
const input:SaveTradeReviewInput={trade_id:'t',finalize:true,emotion_affected:false,mistake_type_ids:['m2','m1']};
describe('Category 7 persisted Review owner and receipt safety',()=>{
 it('rejects stale session summaries or reviews even when the other record matches',()=>{
  expect(sessionReviewOwnerIssue('a',summary,session)).toBeNull();
  expect(sessionReviewOwnerIssue('a',{...summary,session_id:'b'},session)).not.toBeNull();
  expect(sessionReviewOwnerIssue('a',summary,{...session,session_id:'b'})).not.toBeNull();
 });
 it('retains unsaved reflection edits including clearing a prior answer',()=>{
  expect(hasUnsavedSessionReview({next_improvement:''},session)).toBe(true);
  expect(hasUnsavedSessionReview({next_improvement:'Wait for confirmation'},session)).toBe(false);
  expect(hasUnsavedSessionReview({next_improvement:'New lesson'},null)).toBe(true);
 });
 it('requires exact session ownership, status, existing ID and all answers including hidden fields',()=>{
  const request={session_id:'a',next_improvement:session.next_improvement,notes:session.notes,finalize:false};
  expect(sessionReviewReceiptIssue(request,session,session,'r')).toBeNull();
  expect(sessionReviewReceiptIssue(request,session,{...session,notes:null},'r')).not.toBeNull();
  expect(sessionReviewReceiptIssue(request,session,{...session,session_id:'b'})).not.toBeNull();
  expect(sessionReviewReceiptIssue(request,session,session,'old')).not.toBeNull();
  expect(sessionReviewReceiptIssue({...request,finalize:true},session,session)).not.toBeNull();
 });
 it('keeps independent trade reviews and accepts equivalent mistake ordering, not altered answers',()=>{
  expect(tradeReviewReceiptIssue(input,trade,trade,'tr')).toBeNull();
  expect(tradeReviewReceiptIssue(input,trade,{...trade,trade_id:'other'})).not.toBeNull();
  expect(tradeReviewReceiptIssue(input,trade,{...trade,emotion_affected:null})).not.toBeNull();
  expect(tradeReviewReceiptIssue(input,trade,{...trade,mistake_type_ids:['m1']})).not.toBeNull();
  expect(tradeReviewReceiptIssue(input,trade,null)).not.toBeNull();
 });
});

describe('Rule assessment independent readback',()=>{
 const check:TradeRuleCheck={trade_rule_check_id:'rc',trade_id:'t',any_violation:true,violated_rule_version_ids:['a','b'],note:'Observed rule break',checked_at:'2026-12-03T00:00:00Z'};
 const request={trade_id:'t',any_violation:true,violated_rule_version_ids:['b','a'],note:'Observed rule break'};
 it('checks stable owner, answer, rule identities, note and persisted assessment identity',()=>{
  expect(ruleCheckReceiptIssue(request,check,check,'rc')).toBeNull();
  expect(ruleCheckReceiptIssue(request,check,{...check,note:null})).not.toBeNull();
  expect(ruleCheckReceiptIssue(request,check,{...check,trade_id:'other'})).not.toBeNull();
  expect(ruleCheckReceiptIssue(request,check,{...check,trade_rule_check_id:'other'})).not.toBeNull();
  expect(ruleCheckReceiptIssue(request,check,{...check,any_violation:false})).not.toBeNull();
  expect(ruleCheckReceiptIssue(request,check,null)).not.toBeNull();
 });
 it('does not conflate unchecked with explicit no violation',()=>{
  expect(ruleCheckReceiptIssue(null,null,null)).toBeNull();
  expect(ruleCheckReceiptIssue(null,null,check)).not.toBeNull();
  const no={...check,any_violation:false,violated_rule_version_ids:[],note:null};
  expect(ruleCheckReceiptIssue({trade_id:'t',any_violation:false,violated_rule_version_ids:[]},no,no)).toBeNull();
 });
});
