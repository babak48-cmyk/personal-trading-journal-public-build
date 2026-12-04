/** A write may have committed even if its response was lost. This retry gate is
 * scoped to the immutable owner ID to avoid blocking unrelated Zones/trades.
 * A successful history read alone is NOT proof that a specific write is absent.
 */
export function hasUncertainWrite(uncertainOwnerId:string|null,activeOwnerId:string|null|undefined):boolean {
  return Boolean(uncertainOwnerId && activeOwnerId && uncertainOwnerId===activeOwnerId);
}

export function canAcknowledgeVerifiedHistory(
  uncertainOwnerId:string|null,
  checkedOwnerId:string|null,
  activeOwnerId:string|null|undefined,
):boolean {
  return hasUncertainWrite(uncertainOwnerId,activeOwnerId) && checkedOwnerId===activeOwnerId;
}

/** Preserve the exact attempted payload until its owner-specific write outcome is resolved. */
export function captureInputsLocked(saving:boolean,uncertainOwnerId:string|null,activeOwnerId:string|null|undefined):boolean {
  return saving || hasUncertainWrite(uncertainOwnerId,activeOwnerId);
}

/** Match immutable execution ownership, never infer from price, Zone or time. */
export function executionReceiptMatches(receipt:{trade_id:string;session_id:string;identity?:{decision_id:string|null}},expected:{sessionId:string;tradeId?:string;decisionId?:string},activeSessionId:string|null):boolean {
  return !!receipt.trade_id && !!expected.sessionId && activeSessionId===expected.sessionId && receipt.session_id===expected.sessionId &&
    (expected.tradeId===undefined||receipt.trade_id===expected.tradeId) &&
    (expected.decisionId===undefined||receipt.identity?.decision_id===expected.decisionId) &&
    (Boolean(expected.tradeId)||Boolean(expected.decisionId));
}

/** Fill and stop writes share the same position and risk history. */
export function managementCaptureLocked(busy:boolean,fillUnknown:string|null,stopUnknown:string|null,tradeId:string|null|undefined):boolean {
  return captureInputsLocked(busy,fillUnknown,tradeId)||hasUncertainWrite(stopUnknown,tradeId);
}
