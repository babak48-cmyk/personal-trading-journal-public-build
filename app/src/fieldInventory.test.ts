import { MARKET_OUTLOOK_VALUES, marketOutlookLabel } from './fieldDefinitions';
import { describe, expect, it } from 'vitest';
import {
  FIELD_CONTROL_INVENTORY,
  duplicateInventoryIds,
  unknownFormalFieldIds,
  resolveFieldVisibility,
  activeVisibilityInventoryIssues,
  isFieldPresented,
  orderFieldIdsWithinSection,
  fieldConnectionReport,
  fieldConnectionSummary,
  requiredPresentationIssues,
  isEditableRequirementControl,
  isWorkflowDraftFieldPresented,
  workflowRequiredMissing,
  WORKFLOW_TEXT_ONLY_FIELD_IDS,
} from './fieldInventory';

describe('Field Manager inventory safety', () => {
  it('has unique control identifiers and only valid formal references', () => {
    expect(duplicateInventoryIds()).toEqual([]);
    expect(unknownFormalFieldIds()).toEqual([]);
  });

  it('covers Instrument Manager display name without misclassifying it as editable journal data', () => {
    const displayName = FIELD_CONTROL_INVENTORY.find((item) => item.id === 'instrument.displayName');
    expect(displayName).toMatchObject({
      stage: 'settings',
      category: 'registry-setting',
      candidateForCustomization: false,
    });
  });

  it('tracks conditional trade direction separately from immutable decision type', () => {
    expect(FIELD_CONTROL_INVENTORY.find((item) => item.id === 'decision.direction')).toMatchObject({
      stage: 'decision',
      category: 'conditional-journal-field',
      candidateForCustomization: false,
    });
    expect(FIELD_CONTROL_INVENTORY.find((item) => item.id === 'decision.type')?.protectedReason).toBeTruthy();
  });

  it('covers the overall assessment shown in session review', () => {
    expect(FIELD_CONTROL_INVENTORY.find((item) => item.id === 'sessionReview.overall')).toMatchObject({
      stage: 'session-review',
      category: 'journal-field',
    });
  });

  it('records button-based zone status as a protected lifecycle control', () => {
    expect(FIELD_CONTROL_INVENTORY.find((item) => item.id === 'candidate.status')).toMatchObject({
      stage: 'zone',
      category: 'conditional-journal-field',
      candidateForCustomization: false,
    });
    expect(resolveFieldVisibility('candidate.status', false, {})).toBe(true);
  });

  it('keeps conditional rule selection visible when a violation is reported', () => {
    expect(FIELD_CONTROL_INVENTORY.find(x => x.id === 'rule.violatedIds')).toMatchObject({
      stage: 'post-trade-review',
      category: 'conditional-journal-field',
      candidateForCustomization: false,
    });
    expect(resolveFieldVisibility('rule.violatedIds', false, {}, true)).toBe(true);
  });

  it('classifies exit, mistakes and rule controls without turning them into active visibility switches', () => {
    for (const id of ['review.exitReason', 'review.exitNote', 'review.mistakes', 'rule.note']) {
      expect(FIELD_CONTROL_INVENTORY.find(x => x.id === id)?.stage).toBe('post-trade-review');
    }
    expect(FIELD_CONTROL_INVENTORY.find(x => x.id === 'rule.violationReported')?.candidateForCustomization).toBe(false);
  });

  it('lets the trader require the emotion-impact answer without hiding the conditional review gate',()=>{
    expect(isEditableRequirementControl('psychology.emotionAffected')).toBe(true);
    expect(isEditableRequirementControl('psychology.state')).toBe(false);
    expect(isEditableRequirementControl('psychology.stage')).toBe(false);
    expect(isEditableRequirementControl('candidate.trendRelationship')).toBe(false);
    expect(isEditableRequirementControl('review.mistakes')).toBe(false);
    expect(isEditableRequirementControl('plan.mainScenario')).toBe(true);
    expect(isFieldPresented('psychology.emotionAffected',true,
      {'psychology.emotionAffected':false},
      {'psychology.emotionAffected':'DETAILED_ONLY'},
      {'psychology.emotionAffected':true})).toBe(true);
  });

  it('protects conditional psychology state even if optional control preferences hide it', () => {
    expect(resolveFieldVisibility('psychology.state', false, {}, true)).toBe(true);
    expect(resolveFieldVisibility('psychology.stage', false, {}, true)).toBe(true);
    expect(resolveFieldVisibility('psychology.emotionAffected', false, {})).toBe(true);
  });

  it('never permits optional visibility preferences to hide required-by-user fields', () => {
    expect(resolveFieldVisibility('plan.mainScenario', false, {'plan.mainScenario': true})).toBe(true);
    expect(resolveFieldVisibility('candidate.requiredConditions', false, {'candidate.requiredConditions': true})).toBe(true);
  });

  it('hides only eligible optional fields when no requirement applies', () => {
    expect(resolveFieldVisibility('plan.mainScenario', false, {})).toBe(false);
    expect(resolveFieldVisibility('trade.entryPrice', false, {})).toBe(true);
  });

  it('keeps the active Settings list synchronized with eligible inventory entries', () => {
    expect(activeVisibilityInventoryIssues()).toEqual([]);
  });

  it('makes user-required fields visible in Quick despite hide and Detailed-only preferences', () => {
    expect(isFieldPresented('plan.mainScenario', true,
      {'plan.mainScenario':false}, {'plan.mainScenario':'DETAILED_ONLY'},
      {'plan.mainScenario':true})).toBe(true);
  });

  it('keeps required level provenance visible while allowing optional Detailed-only placement', () => {
    const id='candidate.sources';
    expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{[id]:true})).toBe(true);
    expect(isFieldPresented(id,true,{}, {[id]:'DETAILED_ONLY'},{})).toBe(false);
    expect(isFieldPresented(id,false,{}, {[id]:'DETAILED_ONLY'},{})).toBe(true);
    expect(isFieldPresented(id,true,{[id]:false},{},{})).toBe(false);
  });

  it('keeps Plan scenario order configurable with the original order as default', () => {
    const ids=['plan.mainScenario','plan.alternativeScenario'];
    expect(orderFieldIdsWithinSection(ids,{})).toEqual(ids);
    expect(orderFieldIdsWithinSection(ids,{'plan.mainScenario':1,'plan.alternativeScenario':0})).toEqual([...ids].reverse());
  });

  it('keeps system and conditional Zone price controls visible in Quick regardless of optional preferences', () => {
    for (const id of ['candidate.priceMode','candidate.price','candidate.intent','plan.bias']) {
      expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{})).toBe(true);
    }
    expect(isFieldPresented('candidate.price',true,{'candidate.price':false},
      {'candidate.price':'DETAILED_ONLY'},{},true)).toBe(true);
  });

  it('does not conceal Zone provenance if the user requires it in Quick or Detailed', () => {
    for (const quick of [true,false]) {
      expect(isFieldPresented('candidate.sources',quick,{'candidate.sources':false},
        {'candidate.sources':'DETAILED_ONLY'},{'candidate.sources':true})).toBe(true);
    }
  });

  it('reorders existing Zone condition prompts without inventing fields', () => {
    const ids=['candidate.requiredConditions','candidate.invalidationConditions'];
    expect(orderFieldIdsWithinSection(ids,{})).toEqual(ids);
    expect(orderFieldIdsWithinSection(ids,{
      'candidate.requiredConditions':1,
      'candidate.invalidationConditions':0,
    })).toEqual([...ids].reverse());
    expect(orderFieldIdsWithinSection(ids,{})).toEqual(ids);
  });

  it('makes conditionally required controls visible in Quick regardless of preferences', () => {
    expect(isFieldPresented('candidate.requiredConditions', true,
      {'candidate.requiredConditions':false},
      {'candidate.requiredConditions':'DETAILED_ONLY'}, {}, true)).toBe(true);
  });

  it('preserves elective Detailed-only preference for optional fields', () => {
    expect(isFieldPresented('plan.alternativeScenario', true, {},
      {'plan.alternativeScenario':'DETAILED_ONLY'}, {})).toBe(false);
    expect(isFieldPresented('plan.alternativeScenario', false, {},
      {'plan.alternativeScenario':'DETAILED_ONLY'}, {})).toBe(true);
  });

  it('allows optional exit metadata to be hidden without changing effective records', () => {
    for(const id of ['review.exitReason','review.exitNote']){
      expect(FIELD_CONTROL_INVENTORY.find(x=>x.id===id)?.candidateForCustomization).toBe(true);
      expect(isFieldPresented(id, true, {[id]:false}, {}, {})).toBe(false);
      expect(isFieldPresented(id, false, {[id]:true}, {}, {})).toBe(true);
    }
  });

  it('never hides mandatory trade facts when optional exit metadata is hidden', () => {
    expect(isFieldPresented('trade.entryPrice', true, {'trade.entryPrice':false},
      {'trade.entryPrice':'DETAILED_ONLY'}, {})).toBe(true);
    expect(isFieldPresented('trade.stopPrice', true, {'trade.stopPrice':false},
      {'trade.stopPrice':'DETAILED_ONLY'}, {})).toBe(true);
  });

  it('lets the optional rule note be hidden without hiding the rule violation controls', () => {
    expect(isFieldPresented('rule.note', true, {'rule.note':false}, {}, {})).toBe(false);
    expect(isFieldPresented('rule.violationReported', true, {'rule.violationReported':false}, {}, {})).toBe(true);
    expect(isFieldPresented('rule.violatedIds', true, {'rule.violatedIds':false}, {}, {}, true)).toBe(true);
  });

  it('supports optional extended session-review fields without hiding stored mandatory identity', () => {
    for (const id of ['sessionReview.wentPoorly','sessionReview.bestDecision','sessionReview.biggestMistake','sessionReview.marketLearning']) {
      expect(FIELD_CONTROL_INVENTORY.find(x=>x.id===id)?.stage).toBe('session-review');
      expect(isFieldPresented(id,true,{[id]:false},{},{})).toBe(false);
      expect(isFieldPresented(id,false,{[id]:true},{},{})).toBe(true);
    }
    expect(isFieldPresented('session.instrument',true,{'session.instrument':false},{},{})).toBe(true);
  });

  it('requires newly connected Session Review answers to remain visible in Quick when user-required', () => {
    for (const id of ['sessionReview.wentWell','sessionReview.nextImprovement']) {
      expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{[id]:true})).toBe(true);
      expect(isFieldPresented(id,false,{[id]:false},{[id]:'DETAILED_ONLY'},{[id]:true})).toBe(true);
      expect(isFieldPresented(id,true,{[id]:false},{},{})).toBe(false);
    }
  });

  it('orders within a section without mutating source or crossing stages', () => {
    const original=['sessionReview.wentWell','sessionReview.nextImprovement','sessionReview.overall'];
    const ordered=orderFieldIdsWithinSection(original,{
      'sessionReview.nextImprovement':0,
      'sessionReview.wentWell':1,
    });
    expect(ordered).toEqual(['sessionReview.nextImprovement','sessionReview.wentWell','sessionReview.overall']);
    expect(original[0]).toBe('sessionReview.wentWell');
  });

  it('keeps original order when ranks are invalid or tied', () => {
    const ids=['a','b','c'];
    expect(orderFieldIdsWithinSection(ids,{a:-1,b:Number.NaN,c:0})).toEqual(['c','a','b']);
    expect(orderFieldIdsWithinSection(ids,{a:1,b:1})).toEqual(ids);
  });

  it('persists stable order semantics for up and down moves', () => {
    const ids=['sessionReview.wentWell','sessionReview.nextImprovement'];
    const reordered=orderFieldIdsWithinSection(ids,{'sessionReview.nextImprovement':0,'sessionReview.wentWell':1});
    expect(reordered).toEqual(['sessionReview.nextImprovement','sessionReview.wentWell']);
    expect(orderFieldIdsWithinSection(ids,Object.fromEntries(reordered.map((id,index)=>[id,index])))).toEqual(reordered);
    expect(ids).toEqual(['sessionReview.wentWell','sessionReview.nextImprovement']);
  });

  it('fails open when a user-facing control is missing from inventory', () => {
    expect(resolveFieldVisibility('unmapped.futureControl', false, {})).toBe(true);
  });

  it('keeps protected instrument identity controls visible', () => {
    expect(resolveFieldVisibility('session.instrument', false, {})).toBe(true);
  });
});

describe('All-input connection audit and mandatory presentation invariants', () => {
  it('classifies every inventory control exactly once without claiming pending fields are wired', () => {
    const report=fieldConnectionReport();
    const summary=fieldConnectionSummary();
    expect(report).toHaveLength(FIELD_CONTROL_INVENTORY.length);
    expect(new Set(report.map(x=>x.id)).size).toBe(report.length);
    expect(summary.CONNECTED+summary.REQUIREMENT_ONLY+summary.VISIBILITY_ONLY+summary.PROTECTED+summary.PENDING).toBe(report.length);
    expect(report.find(x=>x.id==='candidate.trendRelationship')?.status).toBe('PROTECTED');
    expect(report.find(x=>x.id==='review.decisionQuality')?.status).toBe('CONNECTED');
    expect(report.find(x=>x.id==='psychology.emotionAffected')?.status).toBe('REQUIREMENT_ONLY');
    expect(report.find(x=>x.id==='evidence.direction')?.status).toBe('CONNECTED');
    for(const id of ['review.mistakes','setup.sourceTrade','setup.notes','setup.evidenceHelp']) {
      expect(report.find(x=>x.id===id)?.status).toBe('VISIBILITY_ONLY');
      expect(isEditableRequirementControl(id)).toBe(false);
    }
  });

  it('never conceals user-required, system-required or active conditional fields in Quick or Detailed', () => {
    const overrides={'plan.mainScenario':true,'candidate.sources':true};
    const hidden=Object.fromEntries(FIELD_CONTROL_INVENTORY.map(x=>[x.id,false]));
    const detailed=Object.fromEntries(FIELD_CONTROL_INVENTORY.map(x=>[x.id,'DETAILED_ONLY' as const]));
    const conditional=new Set(['psychology.state','psychology.stage','decision.reason','candidate.price']);
    expect(requiredPresentationIssues(overrides,hidden,detailed,conditional)).toEqual([]);
  });

  it('keeps Decision note mandatory in Quick only when explicitly user-required', () => {
    const id='decision.note';
    expect(FIELD_CONTROL_INVENTORY.find(x=>x.id===id)?.formalFieldId).toBe(id);
    expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{[id]:true})).toBe(true);
    expect(isFieldPresented(id,false,{[id]:false},{[id]:'DETAILED_ONLY'},{[id]:true})).toBe(true);
    expect(isFieldPresented(id,true,{}, {[id]:'DETAILED_ONLY'},{})).toBe(false);
    expect(isFieldPresented(id,false,{}, {[id]:'DETAILED_ONLY'},{})).toBe(true);
    expect(requiredPresentationIssues({[id]:true},{[id]:false},{[id]:'DETAILED_ONLY'})).toEqual([]);
  });

  it('keeps optional field preferences effective without altering underlying data', () => {
    expect(isFieldPresented('review.note',true,{'review.note':false},
      {'review.note':'DETAILED_ONLY'},{})).toBe(false);
    expect(isFieldPresented('review.note',false,{'review.note':true},
      {'review.note':'DETAILED_ONLY'},{})).toBe(true);
  });
});


describe('Evidence field ordering in one persisted preference map', () => {
  it('retains the default order and applies the saved two-field order', () => {
    expect(orderFieldIdsWithinSection(['evidence.price','evidence.note'], {}))
      .toEqual(['evidence.price','evidence.note']);
    expect(orderFieldIdsWithinSection(['evidence.price','evidence.note'], {'evidence.price':1,'evidence.note':0}))
      .toEqual(['evidence.note','evidence.price']);
  });
  it('never duplicates or discards observed inputs when order is changed', () => {
    const keys=['evidence.price','evidence.note'];
    const ordered=orderFieldIdsWithinSection(keys,{'evidence.note':0,'evidence.price':1});
    expect(new Set(ordered)).toEqual(new Set(keys));
  });
});

describe('Settings conditional-field audit regression', () => {
  it('keeps conditional fields discoverable and protected even when preferences hide every input', () => {
    const conditionalIds = FIELD_CONTROL_INVENTORY
      .filter(item => item.category === 'conditional-journal-field')
      .map(item => item.id);
    expect(conditionalIds).toContain('candidate.price');
    expect(conditionalIds).toContain('decision.reason');
    expect(conditionalIds).toContain('rule.violatedIds');
    const hidden = Object.fromEntries(FIELD_CONTROL_INVENTORY.map(item => [item.id, false]));
    const detailedOnly = Object.fromEntries(FIELD_CONTROL_INVENTORY.map(item =>
      [item.id, 'DETAILED_ONLY' as const]));
    expect(requiredPresentationIssues({}, hidden, detailedOnly, new Set(conditionalIds))).toEqual([]);
    for (const id of conditionalIds) {
      expect(isFieldPresented(id, true, hidden, detailedOnly, {}, true)).toBe(true);
      expect(isFieldPresented(id, false, hidden, detailedOnly, {}, true)).toBe(true);
    }
  });
});

describe('Unfinished same-section ordering cohorts for Field Manager',()=>{
  it('reorders only Plan readiness answers and does not touch Plan bias or scenario identity',()=>{
    const readiness=['plan.preSessionState','plan.preSessionStateIntensity'] as const;
    const ordered=orderFieldIdsWithinSection(readiness,{'plan.preSessionStateIntensity':0,'plan.preSessionState':1});
    expect(ordered).toEqual(['plan.preSessionStateIntensity','plan.preSessionState']);
    expect(readiness).toEqual(['plan.preSessionState','plan.preSessionStateIntensity']);
    expect(isFieldPresented('plan.bias',true,{'plan.bias':false},{'plan.bias':'DETAILED_ONLY'},{})).toBe(true);
    for(const id of readiness)expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{[id]:true})).toBe(true);
  });
  it('reorders only same-container detailed Session Review assessments',()=>{
    const assess=['sessionReview.planQuality','sessionReview.discipline'] as const;
    expect(orderFieldIdsWithinSection(assess,{})).toEqual([...assess]);
    expect(orderFieldIdsWithinSection(assess,{'sessionReview.discipline':0,'sessionReview.planQuality':1}))
      .toEqual(['sessionReview.discipline','sessionReview.planQuality']);
    for(const id of assess)expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{[id]:true})).toBe(true);
    expect(isFieldPresented('sessionReview.overall',true,{'sessionReview.overall':false},{'sessionReview.overall':'DETAILED_ONLY'},{'sessionReview.overall':true})).toBe(true);
  });
});


describe('Approved market outlook vocabulary', () => {
  it('preserves all five stored codes and gives them distinct display labels', () => {
    expect(MARKET_OUTLOOK_VALUES).toEqual(['LONG','SHORT','NEUTRAL','MIXED','UNKNOWN']);
    expect(MARKET_OUTLOOK_VALUES.map(marketOutlookLabel)).toEqual(['Bullish','Bearish','Sideways','Mixed','Unclear']);
    expect(marketOutlookLabel(null)).toBe('Unclear');
    expect(marketOutlookLabel('unexpected')).toBe('Unclear');
    expect(FIELD_CONTROL_INVENTORY.find(x=>x.id==='plan.bias')?.label).toBe('Market Outlook');
    expect(FIELD_CONTROL_INVENTORY.find(x=>x.id==='candidate.intent')?.label).toBe('Planned trade direction');
    expect(isFieldPresented('plan.bias',true,{'plan.bias':false},{'plan.bias':'DETAILED_ONLY'},{})).toBe(true);
  });
});


describe('Actual execution costs and appearance controls are inventoried',()=>{
 it('protects explicit zero versus unknown execution costs from hide or placement overrides',()=>{
  for(const id of ['trade.entryCommission','trade.entryFees','fill.commission','fill.fees']){
   expect(FIELD_CONTROL_INVENTORY.find(x=>x.id===id)).toMatchObject({stage:'execution',candidateForCustomization:false});
   expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{})).toBe(true);
   expect(isEditableRequirementControl(id)).toBe(false);
  }
 });
 it('includes both current appearance selectors without changing journal requirements',()=>{
  for(const id of ['appearance.accent','appearance.visualMode'])expect(FIELD_CONTROL_INVENTORY.find(x=>x.id===id)).toMatchObject({category:'appearance-preference',candidateForCustomization:false});
 });
});


describe('Protected execution and revision presentation bindings',()=>{
 it('keeps newly connected label-only controls protected from visibility and required overrides',()=>{
  for(const id of ["planRevision.bias","planRevision.reason","candidateRevision.reason","liveZone.reason","fill.action","fill.price","fill.quantity","management.newStop","decision.direction","decision.mismatchReason","trade.entryCommission","trade.entryFees","fill.commission","fill.fees"]){
   expect(FIELD_CONTROL_INVENTORY.find(x=>x.id===id)).toBeDefined();
   expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{})).toBe(true);
   expect(isEditableRequirementControl(id)).toBe(false);
  }
 });
});

describe('Independent context and weekly input inventory',()=>{
  it('connects optional workflow presentation and scoped Required/Optional',()=>{
    for(const id of ['context.structure','context.volatility','context.phase','context.news','context.note','weekly.note']){
      expect(fieldConnectionReport().find(x=>x.id===id)?.status).toBe('CONNECTED');
      expect(isEditableRequirementControl(id)).toBe(true);
      expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{})).toBe(false);
      expect(isWorkflowDraftFieldPresented(id,true,true,{[id]:false},{[id]:'DETAILED_ONLY'})).toBe(true);
      expect(isWorkflowDraftFieldPresented(id,false,true,{}, {[id]:'DETAILED_ONLY'})).toBe(false);
      expect(isWorkflowDraftFieldPresented(id,false,false,{}, {[id]:'DETAILED_ONLY'})).toBe(true);
      expect(isWorkflowDraftFieldPresented(id,false,true,{[id]:false},{[id]:'DETAILED_ONLY'},{[id]:true})).toBe(true);
      expect(workflowRequiredMissing([id],{[id]:'   '},{[id]:true})).toEqual([id]);
      expect(workflowRequiredMissing([id],{[id]:'UNKNOWN'},{[id]:true})).toEqual([]);
      expect(workflowRequiredMissing([id],{},{})).toEqual([]);
    }
  });
  it('protects observation clocks, catalog identities and weekly scope recovery',()=>{
    for(const id of ['context.clock','context.offset','context.optionDimension','context.optionName','weekly.commitment','weekly.followUp','weekly.separateScope']){
      expect(fieldConnectionReport().find(x=>x.id===id)?.status).toBe('PROTECTED');
      expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{},true)).toBe(true);
    }
    expect(duplicateInventoryIds()).toEqual([]);
    expect(unknownFormalFieldIds()).toEqual([]);
  });
});

describe('Independent review and correction/transfer safety',()=>{
  it('keeps independent observed context editable and required only at review save',()=>{
    const id='independent.context';
    expect(fieldConnectionReport().find(x=>x.id===id)?.status).toBe('CONNECTED');
    expect(isEditableRequirementControl(id)).toBe(true);
    expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{[id]:true})).toBe(true);
    expect(workflowRequiredMissing([id],{[id]:'  '},{[id]:true})).toEqual([id]);
  });
  it('never hides historical correction, time, evidence identity or transfer consent controls',()=>{
    const protectedIds=[...WORKFLOW_TEXT_ONLY_FIELD_IDS.filter(id=>id.startsWith('independent.')||id.startsWith('correction.')),...FIELD_CONTROL_INVENTORY.filter(x=>x.stage==='data-transfer').map(x=>x.id)];
    expect(protectedIds).toHaveLength(22);
    for(const id of protectedIds){
      expect(fieldConnectionReport().find(x=>x.id===id)?.status).toBe('PROTECTED');
      expect(isEditableRequirementControl(id)).toBe(false);
      expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{[id]:true})).toBe(true);
    }
  });
});

describe('Standard option administration inventory',()=>{
  it('tracks actual catalog controls without granting journal-field preferences',()=>{
    for(const id of ['standardOption.catalog','standardOption.newLabel','standardOption.renameLabel','standardOption.ruleScope','standardOption.ruleDefinition']){
      expect(FIELD_CONTROL_INVENTORY.find(x=>x.id===id)).toMatchObject({stage:'settings',category:'registry-setting',candidateForCustomization:false});
      expect(fieldConnectionReport().find(x=>x.id===id)?.status).toBe('PROTECTED');
      expect(isEditableRequirementControl(id)).toBe(false);
      expect(isFieldPresented(id,true,{[id]:false},{[id]:'DETAILED_ONLY'},{})).toBe(true);
    }
  });
});
