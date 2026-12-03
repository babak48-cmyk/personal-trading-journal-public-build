/**
 * Field Manager phase — declarative control inventory, NOT a settings implementation.
 * Grounded in app/src/App.tsx visible inputs as audited 2026-10-10.
 * This module deliberately does not alter the persisted Field Requirements registry.
 * Nothing here may change immutable records or field validation semantics.
 */
import { FIELD_DEFINITION_BY_ID, isUserRequired, type RequirementOverrides } from './fieldDefinitions';

export type InventoryCategory =
  | 'journal-field'
  | 'conditional-journal-field'
  | 'registry-setting'
  | 'analytics-filter'
  | 'attachment-metadata'
  | 'appearance-preference';

export type InventoryStage =
  | 'session-setup' | 'premarket-plan' | 'zone'
  | 'setup-playbook' | 'plan-revision' | 'live-evidence' | 'decision'
  | 'execution' | 'post-trade-review' | 'session-review'
  | 'analytics' | 'settings' | 'attachment' | 'market-context' | 'weekly-learning' | 'independent-review' | 'audited-correction' | 'data-transfer';

export type InventoryEntry = Readonly<{
  id: string;
  label: string;
  stage: InventoryStage;
  category: InventoryCategory;
  /** Whether a trader may eventually customize this control; permission to change requirement is separate. */
  candidateForCustomization: boolean;
  /** Input controls essential to calculation/identity or immutable history must remain protected. */
  protectedReason?: string;
  /** Existing canonical field definitions remain source of truth for requirement semantics. */
  formalFieldId?: string;
}>;

const entry = (id:string,label:string,stage:InventoryStage,category:InventoryCategory,candidateForCustomization:boolean,formalFieldId?:string,protectedReason?:string):InventoryEntry =>
  ({id,label,stage,category,candidateForCustomization,formalFieldId,protectedReason});

export const FIELD_CONTROL_INVENTORY: readonly InventoryEntry[] = [
  entry('session.date','Session date','session-setup','journal-field',false,'session.date','Session identity'),
  entry('session.instrument','Instrument','session-setup','journal-field',false,'session.instrument','Instrument snapshot and calculations'),
  entry('session.environment','Environment','session-setup','journal-field',false,'session.environment','Real/demo data segregation'),
  entry('plan.bias','Market Outlook','premarket-plan','journal-field',false,'plan.bias','Canonical initial-plan record'),
  entry('plan.mainScenario','Main scenario','premarket-plan','journal-field',true,'plan.mainScenario'),
  entry('plan.alternativeScenario','Alternative scenario','premarket-plan','journal-field',true,'plan.alternativeScenario'),
  entry('plan.preSessionState','Pre-session state','premarket-plan','journal-field',true,'plan.preSessionState'),
  entry('plan.preSessionStateIntensity','Pre-session intensity','premarket-plan','journal-field',true,'plan.preSessionStateIntensity'),
  entry('candidate.status','Zone lifecycle status','zone','conditional-journal-field',false,'candidate.status','Timestamped candidate status events; protected lifecycle codes'),
  entry('candidate.label','Zone name','zone','journal-field',true,'candidate.label'),
  entry('candidate.intent','Planned trade direction','zone','journal-field',false,'candidate.intent','Candidate intent integrity'),
  entry('candidate.trendRelationship','Trend relationship','zone','journal-field',true,'candidate.trendRelationship'),
  entry('candidate.priceMode','Price mode','zone','conditional-journal-field',false,'candidate.priceMode','Controls price geometry requirements'),
  entry('candidate.price','Zone price or range','zone','conditional-journal-field',false,'candidate.price','Required when single or range price is selected'),
  entry('candidate.sources','Level sources','zone','journal-field',true,'candidate.sources'),
  entry('candidate.requiredConditions','Planned entry conditions','zone','journal-field',true,'candidate.requiredConditions'),
  entry('candidate.invalidationConditions','Thesis abandonment conditions','zone','journal-field',true,'candidate.invalidationConditions'),
  // Group10 Setup Playbook is a distinct versioned definition editor, not a
  // Plan/Zone observation. Inventory every input without pretending it already
  // has persisted Field Manager overrides or cross-version safe customization.
  entry('setup.name','Setup name','setup-playbook','journal-field',false,'setup.name','Immutable version identity; required by Setup save validation'),
  entry('setup.sourceTrade','Historical source trade','setup-playbook','journal-field',true,'setup.sourceTrade'),
  entry('setup.marketContext','Applicable market context','setup-playbook','journal-field',true,'setup.marketContext','Protected Setup version definition; never hide approval-relevant editor input'),
  entry('setup.zoneLocation','Zone/location criteria','setup-playbook','journal-field',true,'setup.zoneLocation','Protected Setup version definition; never hide approval-relevant editor input'),
  entry('setup.prerequisites','Prerequisites','setup-playbook','journal-field',true,'setup.prerequisites','Protected Setup version definition; never hide approval-relevant editor input'),
  entry('setup.entryTriggers','Entry triggers','setup-playbook','journal-field',true,'setup.entryTriggers','Protected Setup version definition; never hide approval-relevant editor input'),
  entry('setup.supportingEvidence','Supporting evidence definition','setup-playbook','journal-field',true,'setup.supportingEvidence','Protected Setup version definition; never hide approval-relevant editor input'),
  entry('setup.contraryEvidence','Contrary evidence definition','setup-playbook','journal-field',true,'setup.contraryEvidence','Protected Setup version definition; never hide approval-relevant editor input'),
  entry('setup.invalidation','Thesis invalidation','setup-playbook','journal-field',true,'setup.invalidation','Protected Setup version definition; never hide approval-relevant editor input'),
  entry('setup.notes','Setup notes','setup-playbook','journal-field',true,'setup.notes'),
  entry('setup.evidenceName','Evidence priority label','setup-playbook','journal-field',false,'setup.evidenceName','Required for each new immutable evidence priority row'),
  entry('setup.evidenceRole','Evidence priority role','setup-playbook','journal-field',false,'setup.evidenceRole','Protected semantic REQUIRED/SUPPORTING/CONTRADICTORY/NOT_RELEVANT role'),
  entry('setup.evidenceHelp','Evidence priority explanation','setup-playbook','journal-field',true,'setup.evidenceHelp'),
  entry('planRevision.bias','Revised bias','plan-revision','journal-field',false,'planRevision.bias','Immutable timestamped plan revision'),
  entry('planRevision.reason','Reason for revision','plan-revision','journal-field',false,'planRevision.reason','Plan revision audit integrity'),
  entry('planRevision.evidence','Revision evidence summary','plan-revision','journal-field',true,'planRevision.evidence'),
  entry('liveZone.reason','Why is this new zone being added?','plan-revision','journal-field',false,'liveZone.reason','Required audit explanation'),
  entry('candidateRevision.reason','Zone revision reason','plan-revision','journal-field',false,'candidateRevision.reason','Zone history audit'),
  entry('evidence.type','Observed evidence type','live-evidence','journal-field',false,'evidence.type','Evidence provenance'),
  entry('evidence.role','Evidence role','live-evidence','journal-field',false,'evidence.role','Evidence classification semantics'),
  entry('evidence.direction','Evidence direction','live-evidence','journal-field',true,'evidence.direction'),
  entry('evidence.price','Evidence price','live-evidence','journal-field',true,'evidence.price'),
  entry('evidence.note','Evidence note','live-evidence','journal-field',true,'evidence.note'),
  entry('decision.direction','Intended trade direction','decision','conditional-journal-field',false,'decision.direction','Protected trade direction semantics'),
  entry('decision.type','Decision type','decision','journal-field',false,'decision.type','Decision/No-trade/Missed distinction'),
  entry('decision.reason','Decision reason','decision','conditional-journal-field',false,'decision.reason','Required for No-trade/Missed'),
  entry('decision.quality','Decision quality','decision','journal-field',true,'decision.quality'),
  entry('decision.note','Decision note','decision','journal-field',true,'decision.note'),
  entry('decision.mismatchReason','Opposite-plan explanation','decision','conditional-journal-field',false,'decision.mismatchReason','Required only when relevant'),
  entry('trade.entryPrice','Executed entry','execution','journal-field',false,'trade.entryPrice','Execution fill integrity'),
  entry('trade.stopPrice','Initial protective stop','execution','journal-field',false,'trade.stopPrice','Initial risk baseline'),
  entry('trade.quantity','Entry quantity','execution','journal-field',false,'trade.quantity','Contracts/shares and P&L'),
  entry('trade.plannedTarget','Planned target','execution','journal-field',true,'trade.plannedTarget'),
  entry('trade.entryCommission','Entry commission (total)','execution','journal-field',false,'trade.entryCommission','Execution cost integrity: blank is unknown; zero is explicit'),
  entry('trade.entryFees','Entry other fees (total)','execution','journal-field',false,'trade.entryFees','Execution cost integrity: blank is unknown; zero is explicit'),
  entry('trade.entryOrderType','Entry order type','execution','journal-field',false,undefined,'Optional actual order type with protected codes; blank is unknown'),
  entry('fill.orderType','Fill order type','execution','journal-field',false,undefined,'Optional actual order type with protected codes; blank is unknown'),
  entry('fill.action','Fill action','execution','journal-field',false,'fill.action','Immutable execution event type'),
  entry('fill.price','Fill price','execution','journal-field',false,'fill.price','Real execution price'),
  entry('fill.quantity','Fill quantity','execution','journal-field',false,'fill.quantity','Position accounting'),
  entry('fill.reason','Fill reason','execution','journal-field',true,'fill.reason'),
  entry('fill.commission','Fill commission (total)','execution','journal-field',false,'fill.commission','Execution cost integrity: blank is unknown; zero is explicit'),
  entry('fill.fees','Fill other fees (total)','execution','journal-field',false,'fill.fees','Execution cost integrity: blank is unknown; zero is explicit'),
  entry('management.newStop','Revised stop','execution','conditional-journal-field',false,'management.newStop','Stop event integrity'),
  entry('management.reason','Management reason','execution','journal-field',true,'management.reason'),
  entry('review.decisionQuality','Reviewed decision quality','post-trade-review','journal-field',true,'review.decisionQuality'),
  entry('review.executionQuality','Execution quality','post-trade-review','journal-field',true,'review.executionQuality'),
  entry('review.managementQuality','Management quality','post-trade-review','journal-field',true,'review.managementQuality'),
  entry('psychology.emotionAffected','Emotion affected this trade','post-trade-review','conditional-journal-field',false,'psychology.emotionAffected','Conditional psychological record'),
  entry('psychology.state','Emotional state','post-trade-review','conditional-journal-field',true,'psychology.state'),
  entry('psychology.stage','Affected stage','post-trade-review','conditional-journal-field',true,'psychology.stage'),
  entry('psychology.intensity','Emotion intensity','post-trade-review','journal-field',true,'psychology.intensity'),
  entry('review.exitReason','Exit reason','post-trade-review','journal-field',true,'review.exitReason'),
  entry('review.exitNote','Exit reason detail','post-trade-review','journal-field',true,'review.exitNote'),
  entry('review.mistakes','Recorded mistakes','post-trade-review','journal-field',true,'review.mistakes'),
  entry('rule.violationReported','Rule violation reported','post-trade-review','conditional-journal-field',false,'rule.violationReported','Affects rule adherence classification'),
  entry('rule.violatedIds','Violated rules','post-trade-review','conditional-journal-field',false,'rule.violatedIds','Mandatory when rule violation is reported'),
  entry('rule.note','Rule violation note','post-trade-review','journal-field',true,'rule.note'),
  entry('review.note','Review note','post-trade-review','journal-field',true,'review.note'),
  entry('sessionReview.overall','Overall session assessment','session-review','journal-field',true,'sessionReview.overall'),
  entry('sessionReview.wentWell','What went well','session-review','journal-field',true,'sessionReview.wentWell'),
  entry('sessionReview.wentPoorly','What went poorly','session-review','journal-field',true,'sessionReview.wentPoorly'),
  entry('sessionReview.bestDecision','Best decision','session-review','journal-field',true,'sessionReview.bestDecision'),
  entry('sessionReview.biggestMistake','Biggest mistake','session-review','journal-field',true,'sessionReview.biggestMistake'),
  entry('sessionReview.marketLearning','Market learning','session-review','journal-field',true,'sessionReview.marketLearning'),
  entry('sessionReview.nextImprovement','Next improvement','session-review','journal-field',true,'sessionReview.nextImprovement'),
  entry('sessionReview.planQuality','Plan quality','session-review','journal-field',true,'sessionReview.planQuality'),
  entry('sessionReview.discipline','Discipline','session-review','journal-field',true,'sessionReview.discipline'),
  entry('attachment.stage','Attachment stage','attachment','attachment-metadata',false,'attachment.stage','Evidence linkage'),
  entry('attachment.caption','Attachment caption','attachment','attachment-metadata',true,'attachment.caption'),
  // Newer independent snapshot and weekly workflows: inventory before granting any preference.
  // Optional inputs stay PENDING until their actual presentation and validation contracts are wired.
  entry('context.structure','Observed market structure','market-context','journal-field',true,'context.structure'),
  entry('context.volatility','Observed volatility','market-context','journal-field',true,'context.volatility'),
  entry('context.phase','Observed session phase','market-context','journal-field',true,'context.phase'),
  entry('context.news','Observed news','market-context','journal-field',true,'context.news'),
  entry('context.note','Other observed context','market-context','journal-field',true,'context.note'),
  entry('context.clock','Observation date/time','market-context','conditional-journal-field',false,undefined,'Original observation clock; blank means capture now'),
  entry('context.offset','Observation UTC offset','market-context','conditional-journal-field',false,undefined,'Required for unambiguous explicit observation clock'),
  entry('context.optionDimension','Context option dimension','settings','registry-setting',false,undefined,'Catalog dimension identity'),
  entry('context.optionName','New context option label','settings','registry-setting',false,undefined,'Catalog creation; historical labels retained'),
  entry('weekly.commitment','Weekly improvement commitment','weekly-learning','journal-field',false,undefined,'Required content of new weekly commitment; exact filter scope retained'),
  entry('weekly.followUp','Factual weekly follow-up','weekly-learning','journal-field',false,undefined,'Append-only follow-up content'),
  entry('weekly.note','Optional factual observation','weekly-learning','journal-field',true,'weekly.note'),
  entry('weekly.separateScope','Create separate commitment for current scope','weekly-learning','conditional-journal-field',false,undefined,'Explicit scope recovery safeguard'),
  entry("independent.validity","Independent validity","independent-review","conditional-journal-field",false,undefined,"Protected assessment selector; blank means no new assessment"),
  entry("independent.reason","Assessment reason","independent-review","conditional-journal-field",false,undefined,"Conditionally mandatory for VALID or INVALID"),
  entry("independent.clock","Observation date and time (optional)","independent-review","conditional-journal-field",false,undefined,"Original observation clock"),
  entry("independent.offset","UTC offset at observation (required if time entered)","independent-review","conditional-journal-field",false,undefined,"Conditional time interpretation"),
  entry("independent.evidence","Link saved supporting or contrary evidence","independent-review","conditional-journal-field",false,undefined,"Original evidence identity and role"),
  entry("independent.context","Actually observed market context","independent-review","journal-field",true,"independent.context",undefined),
  entry("correction.fill.execution","Saved Fill","audited-correction","conditional-journal-field",false,undefined,"Immutable original execution identity"),
  entry("correction.fill.field","Recorded field","audited-correction","conditional-journal-field",false,undefined,"Whitelisted correction field"),
  entry("correction.fill.replacement","Correct replacement","audited-correction","conditional-journal-field",false,undefined,"Effective replacement value, verified by preflight"),
  entry("correction.fill.unknown","Amount genuinely unknown (not zero)","audited-correction","conditional-journal-field",false,undefined,"Explicit unknown versus zero for costs"),
  entry("correction.fill.reason","Mandatory correction reason","audited-correction","conditional-journal-field",false,undefined,"Mandatory audit explanation"),
  entry("correction.risk.amount","Correct recorded initial risk (USD)","audited-correction","conditional-journal-field",false,undefined,"Effective initial risk denominator"),
  entry("correction.risk.reason","Mandatory reason (historical mistake only)","audited-correction","conditional-journal-field",false,undefined,"Mandatory audit explanation"),
  entry("correction.source.id","Historical Level Source","audited-correction","conditional-journal-field",false,undefined,"Original source identity"),
  entry("correction.source.type","Correct source type","audited-correction","conditional-journal-field",false,undefined,"Historical classification correction"),
  entry("correction.source.reason","Mandatory reason for mistaken recorded classification","audited-correction","conditional-journal-field",false,undefined,"Mandatory audit explanation"),
  entry("correction.price.id","Historical source","audited-correction","conditional-journal-field",false,undefined,"Original source identity"),
  entry("correction.price.value","Historically correct source price","audited-correction","conditional-journal-field",false,undefined,"Historical source price only"),
  entry("correction.price.reason","Reason for original recording mistake","audited-correction","conditional-journal-field",false,undefined,"Mandatory audit explanation"),
  entry("transfer.packageC.archive","Select verified Package B backup ZIP","data-transfer","conditional-journal-field",false,undefined,"Exact source archive identity"),
  entry("transfer.packageC.confirm","Package C isolated import confirmation","data-transfer","conditional-journal-field",false,undefined,"Fixed informed consent; cannot customize or conceal"),
  entry("transfer.demo.archive","Choose verified backup ZIP","data-transfer","conditional-journal-field",false,undefined,"Exact source archive identity"),
  entry("transfer.demo.confirm","Confirm DEMO-only transfer","data-transfer","conditional-journal-field",false,undefined,"Fixed informed consent; cannot customize or conceal"),
  entry('analytics.from','From date','analytics','analytics-filter',false),
  entry('analytics.to','To date','analytics','analytics-filter',false),
  entry('analytics.instrument','Instrument filter','analytics','analytics-filter',false),
  entry('analytics.direction','Direction filter','analytics','analytics-filter',false),
  entry('analytics.decisionQuality','Decision quality filter','analytics','analytics-filter',false),
  entry('analytics.ruleStatus','Rule status filter','analytics','analytics-filter',false),
  entry('analytics.source','Level-source filter','analytics','analytics-filter',false),
  entry('analytics.evidence','Evidence filter','analytics','analytics-filter',false),
  entry('analytics.evidenceTiming','Evidence timing relative to decision','analytics','analytics-filter',false,undefined,'Analysis filter semantics must remain explicit; does not alter observed events'),
  entry('instrument.displayName','Instrument display name','settings','registry-setting',false,undefined,'Display label; preserve instrument identity and historical snapshots'),
  entry('instrument.symbol','Instrument symbol','settings','registry-setting',false,undefined,'Snapshot identity'),
  entry('instrument.tickSize','Tick size','settings','registry-setting',false,undefined,'Price and risk calculations'),
  entry('instrument.pointValue','Point value','settings','registry-setting',false,undefined,'P&L calculations'),
  entry('instrument.currency','Currency','settings','registry-setting',false,undefined,'P&L currency semantics'),
  entry('instrument.marketType','Market type','settings','registry-setting',false,undefined,'Contract semantics'),
  entry('source.name','Level source name','settings','registry-setting',false,undefined,'Historical source identity'),
  entry('source.category','Level source category','settings','registry-setting',false,undefined,'Source registry semantics'),
  entry('source.description','Level source description','settings','registry-setting',false),
  entry('standardOption.catalog','Standard option list','settings','registry-setting',false,undefined,'Catalog selection; managed in Standard options'),
  entry('standardOption.newLabel','New standard option label','settings','registry-setting',false,undefined,'Catalog creation; managed in Standard options'),
  entry('standardOption.renameLabel','Rename standard option','settings','registry-setting',false,undefined,'Catalog label edit; historical selection snapshots retained'),
  entry('standardOption.ruleScope','New Rule scope','settings','registry-setting',false,undefined,'Rule scope fixed after creation'),
  entry('standardOption.ruleDefinition','New Rule definition','settings','registry-setting',false,undefined,'Rule definition and version fixed after creation'),
  entry('appearance.theme','Theme','settings','appearance-preference',false),
  entry('appearance.fontSize','Font size','settings','appearance-preference',false),
  entry('appearance.fontFamily','Font family','settings','appearance-preference',false),
  entry('appearance.backgroundTone','Background tone','settings','appearance-preference',false),
  entry('appearance.accent','Accent color','settings','appearance-preference',false),
  entry('appearance.visualMode','Visual display mode','settings','appearance-preference',false),
] as const;

/** True when inventory references a canonical formal field identifier that does not exist. */
export function unknownFormalFieldIds():string[] {
  return FIELD_CONTROL_INVENTORY.filter(x=>x.formalFieldId && !(x.formalFieldId in FIELD_DEFINITION_BY_ID)).map(x=>x.formalFieldId!);
}

/** Duplicate IDs cannot safely support user preferences, snapshots or settings migrations. */
export function duplicateInventoryIds():string[] {
  const used=new Set<string>();
  const duplicates:string[]=[];
  for(const item of FIELD_CONTROL_INVENTORY){
    if(used.has(item.id))duplicates.push(item.id);
    else used.add(item.id);
  }
  return duplicates;
}

/**
 * Pure preview of prospective visibility settings. Nothing is persisted or hidden
 * until a separately approved settings/storage implementation uses this resolver.
 * Caller supplies conditionalRequired from actual workflow state, not a guess.
 */
export function resolveFieldVisibility(
  id:string,
  requestedVisible:boolean,
  requirementOverrides:RequirementOverrides,
  conditionalRequired=false,
):boolean {
  const item=FIELD_CONTROL_INVENTORY.find(x=>x.id===id);
  // Unknown inputs fail open: a missing inventory entry must never lose a form control.
  if(!item)return true;
  if(!item.candidateForCustomization)return true;
  const def=item.formalFieldId?FIELD_DEFINITION_BY_ID[item.formalFieldId]:undefined;
  if(def?.systemLocked || def?.defaultRequirement==='SYSTEM_REQUIRED')return true;
  if(isUserRequired(item.formalFieldId??id,requirementOverrides))return true;
  if(conditionalRequired)return true;
  return requestedVisible;
}

/** Stable, non-mutating ordering policy for a single form section.
 * Unknown/invalid ranks fall back to the original form order. The policy deliberately
 * does not persist preferences or reparent conditional inputs across workflow stages.
 */
export function orderFieldIdsWithinSection(
  ids:readonly string[],
  ranks:Readonly<Record<string,number>>,
):string[] {
  return ids.map((id,index)=>({id,index,rank:ranks[id]}))
    .sort((a,b)=>{
      const ar=Number.isSafeInteger(a.rank)&&a.rank>=0?a.rank:Number.MAX_SAFE_INTEGER;
      const br=Number.isSafeInteger(b.rank)&&b.rank>=0?b.rank:Number.MAX_SAFE_INTEGER;
      return ar-br || a.index-b.index;
    }).map(x=>x.id);
}

/** Requirement-only controls are editable for Required/Optional in the existing
 * Review validation contract, but must never gain hide/placement permissions.
 * Keep this separate from visibility eligibility and historical field ownership.
 */
export const REQUIREMENT_ONLY_FIELD_IDS=['psychology.emotionAffected'] as const;
export function isEditableRequirementControl(id:string):boolean{
  const item=FIELD_CONTROL_INVENTORY.find(x=>x.id===id);
  const def=item?.formalFieldId?FIELD_DEFINITION_BY_ID[item.formalFieldId]:undefined;
  if(!item||!def||def.systemLocked||def.requirementManaged===false||def.defaultRequirement!=='OPTIONAL')return false;
  return isActiveVisibilityControl(id)
    ||REQUIREMENT_ONLY_FIELD_IDS.some(allowed=>allowed===id);
}

/** Controls with an actual form binding; inventory-only fields cannot be toggled yet. */
export const WORKFLOW_OPTIONAL_FIELD_IDS = ['context.structure','context.volatility','context.phase','context.news','context.note','weekly.note','independent.context'] as const;
export const WORKFLOW_TEXT_ONLY_FIELD_IDS = ['context.clock','context.offset','context.optionDimension','context.optionName','weekly.commitment','weekly.followUp','weekly.separateScope','independent.validity','independent.reason','independent.clock','independent.offset','independent.evidence','correction.fill.execution','correction.fill.field','correction.fill.replacement','correction.fill.unknown','correction.fill.reason','correction.risk.amount','correction.risk.reason','correction.source.id','correction.source.type','correction.source.reason','correction.price.id','correction.price.value','correction.price.reason'] as const;
export const ACTIVE_VISIBILITY_FIELD_IDS = [
  ...WORKFLOW_OPTIONAL_FIELD_IDS,
  'setup.sourceTrade', 'setup.notes', 'setup.evidenceHelp',
  'plan.mainScenario',
  'plan.alternativeScenario',
  'plan.preSessionStateIntensity',
  'plan.preSessionState',
  'planRevision.evidence',
  'candidate.label',
  'candidate.sources',
  'candidate.requiredConditions',
  'candidate.invalidationConditions',
  'evidence.direction',
  'evidence.price',
  'evidence.note',
  'decision.note',
  'decision.quality',
  'trade.plannedTarget',
  'fill.reason',
  'management.reason',
  'attachment.caption',
  'review.note',
  'review.decisionQuality',
  'review.executionQuality',
  'review.managementQuality',
  'psychology.intensity',
  'review.mistakes',
  'review.exitReason',
  'review.exitNote',
  'rule.note',
  'sessionReview.wentPoorly',
  'sessionReview.bestDecision',
  'sessionReview.biggestMistake',
  'sessionReview.marketLearning',
  'sessionReview.wentWell',
  'sessionReview.nextImprovement',
  'sessionReview.overall',
  'sessionReview.planQuality',
  'sessionReview.discipline',
] as const;


/** Fields whose live form labels/help actually read the saved text preferences.
 * Restrict editable text settings to verifiably consumed UI controls.
 * Other inventoried controls remain visible for audit, without fake customization. */
export const RENDERED_FIELD_TEXT_IDS = [
  ...WORKFLOW_OPTIONAL_FIELD_IDS, ...WORKFLOW_TEXT_ONLY_FIELD_IDS,
  'candidate.status','evidence.type','evidence.role','rule.violationReported','rule.violatedIds','attachment.stage','setup.name','setup.evidenceName','setup.evidenceRole',
  "planRevision.bias","planRevision.reason","candidateRevision.reason","liveZone.reason","fill.action","fill.price","fill.quantity","management.newStop","decision.direction","decision.mismatchReason","trade.entryCommission","trade.entryFees","fill.commission","fill.fees",
  'plan.bias','candidate.price','decision.type','decision.reason',
  'session.date', 'session.instrument', 'session.environment', 'candidate.intent', 'candidate.priceMode', 'trade.entryPrice', 'trade.stopPrice', 'trade.quantity',
  // Presentation only: preserve required/conditional and visibility protections.
  'psychology.emotionAffected', 'psychology.state', 'psychology.stage', 'candidate.trendRelationship',
  // Protected Setup definitions accept label/help customization, NOT visibility toggles.
  'setup.marketContext', 'setup.zoneLocation', 'setup.prerequisites', 'setup.entryTriggers', 'setup.supportingEvidence', 'setup.contraryEvidence', 'setup.invalidation',
  'setup.sourceTrade', 'setup.notes', 'setup.evidenceHelp',
  'attachment.caption',
  'candidate.invalidationConditions',
  'candidate.label',
  'candidate.requiredConditions',
  'candidate.sources',
  'decision.note',
  'decision.quality',
  'evidence.direction',
  'evidence.note',
  'evidence.price',
  'fill.reason',
  'management.reason',
  'plan.alternativeScenario',
  'plan.mainScenario',
  'plan.preSessionState',
  'plan.preSessionStateIntensity',
  'planRevision.evidence',
  'psychology.intensity',
  'review.decisionQuality',
  'review.executionQuality',
  'review.exitNote',
  'review.exitReason',
  'review.managementQuality',
  'review.mistakes',
  'review.note',
  'rule.note',
  'sessionReview.bestDecision',
  'sessionReview.biggestMistake',
  'sessionReview.discipline',
  'sessionReview.marketLearning',
  'sessionReview.nextImprovement',
  'sessionReview.overall',
  'sessionReview.planQuality',
  'sessionReview.wentPoorly',
  'sessionReview.wentWell',
  'trade.plannedTarget',
] as const;

/** A populated retained draft must never become invisible or silently saved as hidden input. */
export function isWorkflowDraftFieldPresented(id:string,hasValue:boolean,quickMode:boolean,visibility:Readonly<Record<string,boolean>>,placements:Readonly<Record<string,FieldPlacement>>,overrides:RequirementOverrides={}):boolean{
  return hasValue || isFieldPresented(id,quickMode,visibility,placements,overrides);
}

/** Required applies only to an explicitly requested save of its own workflow.
 * UNKNOWN is an explicit selection; blank and whitespace are not answers. */
export function workflowRequiredMissing(ids:readonly string[],answers:Readonly<Record<string,string>>,overrides:RequirementOverrides):string[]{
  return ids.filter(id=>isUserRequired(id,overrides)&&!answers[id]?.trim());
}

/** Report stale or duplicated active setting IDs before enabling them in Settings. */
export function activeVisibilityInventoryIssues():string[] {
  const seen=new Set<string>();
  const issues:string[]=[];
  for(const id of ACTIVE_VISIBILITY_FIELD_IDS){
    if(seen.has(id))issues.push(`duplicate:${id}`);
    seen.add(id);
    const item=FIELD_CONTROL_INVENTORY.find(x=>x.id===id);
    if(!item)issues.push(`missing:${id}`);
    else if(!item.candidateForCustomization || item.protectedReason)issues.push(`protected:${id}`);
  }
  return issues;
}

export function isActiveVisibilityControl(id:string):boolean {
  const item=FIELD_CONTROL_INVENTORY.find(x=>x.id===id);
  const def=item?.formalFieldId?FIELD_DEFINITION_BY_ID[item.formalFieldId]:undefined;
  return ACTIVE_VISIBILITY_FIELD_IDS.some(allowed=>allowed===id)
    && item?.candidateForCustomization===true
    && def?.systemLocked!==true;
}

/** Reusable policy for all plan/zone forms: no entry in preferences means visible. */
export function isFieldShown(
  id:string,
  preferences:Readonly<Record<string,boolean>>,
  overrides:RequirementOverrides,
  conditionalRequired=false,
):boolean {
  if(!isActiveVisibilityControl(id))return true;
  return resolveFieldVisibility(id,preferences[id]!==false,overrides,conditionalRequired);
}

/**
 * Quick/Detailed placement policy, shared by all stage forms.
 * Defaults retain current Quick visibility; no historical data is changed.
 * A required or conditionally required field cannot be moved out of Quick.
 */
export type FieldPlacement = 'QUICK_AND_DETAILED' | 'DETAILED_ONLY';

/** The original optional Decision-quality prompt starts in Detailed.
 * This one default is shared by the actual form, Settings and required-focus policy.
 */
export function effectiveFieldPlacement(id:string,placements:Readonly<Record<string,FieldPlacement>>):FieldPlacement {
 return placements[id]??(id==='decision.quality'?'DETAILED_ONLY':'QUICK_AND_DETAILED');
}
export function isFieldInMode(
  id:string,
  quickMode:boolean,
  placements:Readonly<Record<string,FieldPlacement>>,
  requirementOverrides:RequirementOverrides,
  conditionalRequired=false,
):boolean {
  if(!quickMode)return true;
  if(!isActiveVisibilityControl(id))return true;
  if(isUserRequired(id,requirementOverrides)||conditionalRequired)return true;
  const item=FIELD_CONTROL_INVENTORY.find(x=>x.id===id);
  const def=item?.formalFieldId?FIELD_DEFINITION_BY_ID[item.formalFieldId]:undefined;
  if(item?.protectedReason||def?.systemLocked||def?.defaultRequirement==='SYSTEM_REQUIRED')return true;
  return effectiveFieldPlacement(id,placements)!=='DETAILED_ONLY';
}

export function isFieldPresented(
  id:string,
  quickMode:boolean,
  visibility:Readonly<Record<string,boolean>>,
  placements:Readonly<Record<string,FieldPlacement>>,
  requirementOverrides:RequirementOverrides,
  conditionalRequired=false,
):boolean {
  return isFieldShown(id,visibility,requirementOverrides,conditionalRequired)
    && isFieldInMode(id,quickMode,placements,requirementOverrides,conditionalRequired);
}

/**
 * Auditable coverage report for the All-Inputs Field Manager.
 * "Protected" is intentional; "pending" means inventoried but not yet wired.
 * This report is descriptive only and never grants permission to hide a field.
 */
export type FieldConnectionStatus = 'CONNECTED' | 'REQUIREMENT_ONLY' | 'VISIBILITY_ONLY' | 'PROTECTED' | 'PENDING';
export type FieldConnectionReport = Readonly<{
  id:string;
  stage:InventoryStage;
  status:FieldConnectionStatus;
  reason:string;
}>;
export function fieldConnectionReport():FieldConnectionReport[] {
  return FIELD_CONTROL_INVENTORY.map(item=>{
    const def=item.formalFieldId?FIELD_DEFINITION_BY_ID[item.formalFieldId]:undefined;
    // A requirement-only field may deliberately be protected from visibility edits.
    // Report its actual Required/Optional connection before the general protection rule.
    if(isEditableRequirementControl(item.id)&&!isActiveVisibilityControl(item.id)){
      return {id:item.id,stage:item.stage,status:'REQUIREMENT_ONLY' as const,
        reason:'Required/Optional connected; visibility and Quick/Detailed placement are deliberately protected'};
    }
    if(!item.candidateForCustomization || item.protectedReason || def?.systemLocked){
      return {id:item.id,stage:item.stage,status:'PROTECTED' as const,
        reason:item.protectedReason??(def?.systemLocked?'Canonical system-locked field':'Not eligible for customization')};
    }
    if(isActiveVisibilityControl(item.id)){
      if(!isEditableRequirementControl(item.id))return {id:item.id,stage:item.stage,status:'VISIBILITY_ONLY' as const,
        reason:'Visibility and Quick/Detailed placement connected; Required/Optional not editable under the current field policy'};
      return {id:item.id,stage:item.stage,status:'CONNECTED' as const,
        reason:'Required/Optional, visibility and Quick/Detailed placement connected'};
    }
    return {id:item.id,stage:item.stage,status:'PENDING' as const,
      reason:'Inventoried; no active form binding verified'};
  });
}
export function fieldConnectionSummary():Record<FieldConnectionStatus,number> {
  const result:Record<FieldConnectionStatus,number>={CONNECTED:0,REQUIREMENT_ONLY:0,VISIBILITY_ONLY:0,PROTECTED:0,PENDING:0};
  for(const item of fieldConnectionReport())result[item.status]++;
  return result;
}

/**
 * Required-field visibility invariant for both form modes.
 * This deliberately checks only connected/eligible controls; the audit report
 * identifies unconnected inputs rather than falsely claiming they are managed.
 */
export function requiredPresentationIssues(
  requirementOverrides:RequirementOverrides,
  visibility:Readonly<Record<string,boolean>>,
  placements:Readonly<Record<string,FieldPlacement>>,
  conditionalRequiredIds:ReadonlySet<string>=new Set(),
):string[] {
  return FIELD_CONTROL_INVENTORY.filter(item=>{
    const def=item.formalFieldId?FIELD_DEFINITION_BY_ID[item.formalFieldId]:undefined;
    const required=def?.defaultRequirement==='SYSTEM_REQUIRED'
      || (item.formalFieldId?isUserRequired(item.formalFieldId,requirementOverrides):false)
      || conditionalRequiredIds.has(item.id);
    return required && (
      !isFieldPresented(item.id,true,visibility,placements,requirementOverrides,conditionalRequiredIds.has(item.id))
      || !isFieldPresented(item.id,false,visibility,placements,requirementOverrides,conditionalRequiredIds.has(item.id))
    );
  }).map(item=>item.id);
}
