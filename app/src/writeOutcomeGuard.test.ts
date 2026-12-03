import { describe,it,expect } from 'vitest';
import { hasUncertainWrite, canAcknowledgeVerifiedHistory, captureInputsLocked, executionReceiptMatches, managementCaptureLocked } from './writeOutcomeGuard';

describe('Quick Decision/Fill persistence uncertainty gate',()=>{
  it('locks reattempt of an uncertain write for that same Zone or Trade',()=>{
    expect(hasUncertainWrite('zone-a','zone-a')).toBe(true);
    expect(hasUncertainWrite('trade-a','trade-a')).toBe(true);
    expect(hasUncertainWrite('trade-a','trade-b')).toBe(false);
    expect(hasUncertainWrite(null,'trade-a')).toBe(false);
  });
  it('requires successful history refresh for the exact owner before manual retry acknowledgement',()=>{
    expect(canAcknowledgeVerifiedHistory('trade-a',null,'trade-a')).toBe(false);
    expect(canAcknowledgeVerifiedHistory('trade-a','trade-b','trade-a')).toBe(false);
    expect(canAcknowledgeVerifiedHistory('trade-a','trade-a','trade-a')).toBe(true);
    expect(canAcknowledgeVerifiedHistory('zone-a','zone-a','zone-b')).toBe(false);
  });
});

describe('Evidence and Decision attempted payload protection',()=>{
  it('locks all capture inputs while saving, including before an uncertain owner is known',()=>{
    expect(captureInputsLocked(true,null,'zone-a')).toBe(true);
    expect(captureInputsLocked(true,'zone-b','zone-a')).toBe(true);
  });
  it('keeps the original attempt read-only after a lost response until acknowledgement',()=>{
    expect(captureInputsLocked(false,'zone-a','zone-a')).toBe(true);
    expect(canAcknowledgeVerifiedHistory('zone-a',null,'zone-a')).toBe(false);
    expect(canAcknowledgeVerifiedHistory('zone-a','zone-a','zone-a')).toBe(true);
    expect(captureInputsLocked(false,'zone-a','zone-a')).toBe(true);
    expect(captureInputsLocked(false,null,'zone-a')).toBe(false);
  });
  it('does not lock unrelated owners when no save is running',()=>{
    expect(captureInputsLocked(false,'zone-a','zone-b')).toBe(false);
  });
});

describe('Execution receipt ownership',()=>{
  const receipt={trade_id:'t1',session_id:'s1',identity:{decision_id:'d1'}};
  it('accepts the exact original Decision or Trade in the active Session',()=>{
    expect(executionReceiptMatches(receipt,{sessionId:'s1',decisionId:'d1'},'s1')).toBe(true);
    expect(executionReceiptMatches(receipt,{sessionId:'s1',tradeId:'t1'},'s1')).toBe(true);
  });
  it('rejects wrong or missing Decision, Trade and Session identities',()=>{
    expect(executionReceiptMatches(receipt,{sessionId:'s1',decisionId:'d2'},'s1')).toBe(false);
    expect(executionReceiptMatches({...receipt,identity:undefined},{sessionId:'s1',decisionId:'d1'},'s1')).toBe(false);
    expect(executionReceiptMatches(receipt,{sessionId:'s1',tradeId:'t2'},'s1')).toBe(false);
    expect(executionReceiptMatches(receipt,{sessionId:'s2',decisionId:'d1'},'s2')).toBe(false);
    expect(executionReceiptMatches({...receipt,trade_id:''},{sessionId:'s1',decisionId:'d1'},'s1')).toBe(false);
    expect(executionReceiptMatches(receipt,{sessionId:'s1'},'s1')).toBe(false);
  });
  it('rejects a late receipt after switching Session',()=>{
    expect(executionReceiptMatches(receipt,{sessionId:'s1',decisionId:'d1'},'s2')).toBe(false);
    expect(executionReceiptMatches(receipt,{sessionId:'s1',tradeId:'t1'},null)).toBe(false);
  });
});
describe('Shared Fill / Stop interlock',()=>{
  it('locks both operations during saving or verification',()=>{
    expect(managementCaptureLocked(true,null,null,'t1')).toBe(true);
  });
  it('locks both operations if either outcome is UNKNOWN for the original Trade',()=>{
    expect(managementCaptureLocked(false,'t1',null,'t1')).toBe(true);
    expect(managementCaptureLocked(false,null,'t1','t1')).toBe(true);
    expect(managementCaptureLocked(false,'t1','t1','t1')).toBe(true);
  });
  it('allows normal capture after resolution and does not infer an unrelated owner',()=>{
    expect(managementCaptureLocked(false,null,null,'t1')).toBe(false);
    expect(managementCaptureLocked(false,'t2','t3','t1')).toBe(false);
  });
});
