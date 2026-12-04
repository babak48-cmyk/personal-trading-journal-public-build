import type {SaveSessionReviewInput,SessionReview,SessionReviewSummary,SaveTradeReviewInput,TradeReview,SaveTradeRuleCheckInput,TradeRuleCheck} from './services/localApi';

const sessionKeys=['what_went_well','what_went_poorly','best_decision','biggest_mistake','market_learning','next_improvement','plan_quality','discipline','overall_assessment','setup_selection','execution','risk_management','trade_management','notes'] as const;
const tradeKeys=['decision_quality','execution_quality','management_quality','exit_reason_code','exit_reason_note','emotion_affected','psychology_state','psychology_intensity','psychology_stage','note'] as const;
const same=(a:unknown,b:unknown)=>(a??null)===(b??null);
const idsEqual=(a:readonly string[],b:readonly string[])=>a.length===b.length&&[...a].sort().every((id,i)=>id===[...b].sort()[i]);
export function hasUnsavedSessionReview(answers:Partial<Record<typeof sessionKeys[number],string>>,saved:SessionReview|null){
 return sessionKeys.some(key=>key in answers&&(answers[key]??'')!==(saved?.[key]??''));
}
export function sessionReviewOwnerIssue(owner:string,summary:SessionReviewSummary,review:SessionReview|null){
 return !owner||summary.session_id!==owner||(review!==null&&review.session_id!==owner)?'Saved Session Review or summary belongs to a different Session.':null;
}
export function sessionReviewReceiptIssue(input:SaveSessionReviewInput,receipt:SessionReview,saved:SessionReview|null,priorId?:string){
 const status=input.finalize?'COMPLETED':'DRAFT';
 return !saved||!receipt.review_id||receipt.session_id!==input.session_id||saved.session_id!==input.session_id||receipt.review_id!==saved.review_id||(priorId!==undefined&&saved.review_id!==priorId)||receipt.status!==status||saved.status!==status||sessionKeys.some(key=>!same(input[key],receipt[key])||!same(input[key],saved[key]))?'Session Review receipt or saved answers do not match the submitted review.':null;
}
export function tradeReviewReceiptIssue(input:SaveTradeReviewInput,receipt:TradeReview,saved:TradeReview|null,priorId?:string){
 const status=input.finalize?'COMPLETED':'DRAFT';
 return !saved||!receipt.review_id||receipt.trade_id!==input.trade_id||saved.trade_id!==input.trade_id||receipt.review_id!==saved.review_id||(priorId!==undefined&&saved.review_id!==priorId)||receipt.status!==status||saved.status!==status||tradeKeys.some(key=>!same(input[key],receipt[key])||!same(input[key],saved[key]))||!idsEqual(input.mistake_type_ids,receipt.mistake_type_ids)||!idsEqual(input.mistake_type_ids,saved.mistake_type_ids)?'Trade Review receipt or saved answers do not match the submitted review.':null;
}

/** Verify the independent persisted rule check before a Review can be finalized. Null means not assessed, not no violation. */
export function ruleCheckReceiptIssue(input:SaveTradeRuleCheckInput|null,receipt:TradeRuleCheck|null,saved:TradeRuleCheck|null,priorId?:string):string|null{
 if(input===null)return receipt===null&&saved===null?null:'Unexpected persisted rule assessment.';
 const matches=(r:TradeRuleCheck|null)=>r!==null&&!!r.trade_rule_check_id&&r.trade_id===input.trade_id&&r.any_violation===input.any_violation&&same(r.note,input.note)&&idsEqual(r.violated_rule_version_ids,input.violated_rule_version_ids)&&(priorId===undefined||r.trade_rule_check_id===priorId);
 return matches(receipt)&&matches(saved)&&receipt!.trade_rule_check_id===saved!.trade_rule_check_id?null:'Rule check receipt or saved answers do not match the submitted assessment.';
}
