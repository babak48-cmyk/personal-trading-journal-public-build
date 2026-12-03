import { describe,it,expect } from 'vitest';
import { hasUncertainWrite, canAcknowledgeVerifiedHistory, captureInputsLocked } from './writeOutcomeGuard';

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
