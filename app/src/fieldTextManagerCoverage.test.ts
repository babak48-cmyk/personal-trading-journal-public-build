import { describe, expect, it } from 'vitest';
import { FIELD_CONTROL_INVENTORY, RENDERED_FIELD_TEXT_IDS, ACTIVE_VISIBILITY_FIELD_IDS, WORKFLOW_OPTIONAL_FIELD_IDS, WORKFLOW_TEXT_ONLY_FIELD_IDS, isActiveVisibilityControl, orderFieldIdsWithinSection } from './fieldInventory';
import { FIELD_DEFINITION_BY_ID } from './fieldDefinitions';

describe('Field Manager complete rendered text-editor coverage', () => {
  it('lists unique connected, formally defined and live-presented controls', () => {
    expect(new Set(RENDERED_FIELD_TEXT_IDS).size).toBe(RENDERED_FIELD_TEXT_IDS.length);
    // Connected controls grow with approved Stage coverage; a stale fixed count must not reject added verified fields.
    const textOnly=[...WORKFLOW_TEXT_ONLY_FIELD_IDS,...["setup.marketContext","setup.zoneLocation","setup.prerequisites","setup.entryTriggers","setup.supportingEvidence","setup.contraryEvidence","setup.invalidation"],'psychology.emotionAffected','psychology.state','psychology.stage','candidate.trendRelationship','session.date', 'session.instrument', 'session.environment', 'candidate.intent', 'candidate.priceMode', 'trade.entryPrice', 'trade.stopPrice', 'trade.quantity','plan.bias','candidate.price','decision.type','decision.reason','planRevision.bias','planRevision.reason','candidateRevision.reason','liveZone.reason','fill.action','fill.price','fill.quantity','management.newStop','decision.direction','decision.mismatchReason','trade.entryCommission','trade.entryFees','fill.commission','fill.fees','candidate.status','evidence.type','evidence.role','rule.violationReported','rule.violatedIds','attachment.stage','setup.name','setup.evidenceName','setup.evidenceRole'];
    expect(RENDERED_FIELD_TEXT_IDS).toHaveLength(ACTIVE_VISIBILITY_FIELD_IDS.length+textOnly.length);
    for(const id of ['setup.sourceTrade','setup.notes','setup.evidenceHelp'])expect(RENDERED_FIELD_TEXT_IDS).toContain(id);
    expect(new Set(RENDERED_FIELD_TEXT_IDS)).toEqual(new Set([...ACTIVE_VISIBILITY_FIELD_IDS,...textOnly]));
    for (const id of RENDERED_FIELD_TEXT_IDS) {
      expect(FIELD_CONTROL_INVENTORY.some(item => item.id===id)).toBe(true);
      if(![...WORKFLOW_OPTIONAL_FIELD_IDS,...WORKFLOW_TEXT_ONLY_FIELD_IDS].some(x=>x===id))expect(FIELD_DEFINITION_BY_ID[id]).toBeDefined();
      expect(isActiveVisibilityControl(id)).toBe(!textOnly.includes(id));
    }
  });
  it('includes the pre-session state label/help in the actual Draft Plan editor', () => {
    expect(RENDERED_FIELD_TEXT_IDS).toContain('plan.preSessionState');
  });
  it('includes all Review and Psychology labels consumed by the current editor', () => {
    for (const id of [
      'review.mistakes','review.exitReason','review.exitNote','review.note',
      'review.decisionQuality','review.executionQuality','review.managementQuality',
      'psychology.intensity','rule.note',
    ]) expect(RENDERED_FIELD_TEXT_IDS).toContain(id);
  });
  it('reorders all four live Review summary fields without changing their identity or content', () => {
    const ids=['review.decisionQuality','review.executionQuality','review.managementQuality','review.exitReason'] as const;
    expect(orderFieldIdsWithinSection(ids,{})).toEqual(ids);
    const reordered=orderFieldIdsWithinSection(ids,{'review.exitReason':0,'review.decisionQuality':1,'review.executionQuality':2,'review.managementQuality':3});
    expect(reordered).toEqual(['review.exitReason','review.decisionQuality','review.executionQuality','review.managementQuality']);
    expect(new Set(reordered)).toEqual(new Set(ids));
  });
});
