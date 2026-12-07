import { FieldGuidanceProvider, FieldGuidanceSettings, StagePrompt, useFieldGuidance } from './FieldGuidance';
import { StandardOptionManager, groupOrderedOptions } from './StandardOptionManager';
import {MarketContextCapture,MarketContextAnalytics,contextSummaryText,contextComparisonText} from './MarketContextPanel';
import {journalDraftKey,parseReviewDraft,reviewDraftPresentation,reviewDraftConflict,reviewObservation,type ReviewDraft} from './reviewDraftSafety';
import {assessmentCases,assessmentStates,assessmentSummaryText,decisionOutcomeCoverageIssue,reviewReceiptMatches,reviewRecoveryStatus} from './decisionAssessment';
import {revealDestination,shortRecordId,zoneIdentity,tradeIdentity,tradeDecisionContext,readableDecisionTime,entryValidationIds,removeEntryValidation} from './workflowDestination';
import { open } from '@tauri-apps/plugin-dialog';
import {CustomFieldHistoryPanel} from './CustomFieldHistoryPanel';
import {CustomTradeAnalyticsPanel} from './CustomTradeAnalyticsPanel';
import { invoke } from '@tauri-apps/api/core';
import { evidenceRequiredIssues, evidenceSelectionIssues, showAdvancedEvidenceRole, evidenceSelectionDisplay } from './evidenceValidation';
import { quickValidationRoute,requiredQuickZoneOwner } from './quickValidationRoute';
import { reconcileActiveSession, isCurrentSessionLoad, shouldKeepUnsavedActiveDraft } from './sessionLifecycleSync';
import {customEditorKey,hasUnsubmittedCustomTypedDraft,hasUnsubmittedCustomSelectionDraft,hasUnsavedCustomEditors,hasUnsavedCustomZoneInputs} from './customUnsavedEditorGuard';
import { openRequiredFieldDisclosures,isCurrentRequiredFocus,requiredFieldControl,type RequiredFocusContext } from './requiredFieldFocus';
import { tradeEntryIssues } from './tradeEntryValidation';
import { sameZoneReentryIssue } from './sameZoneReentryGuard';
import { readVerifiedTradeReview } from './reviewReadbackIntegrity';
import { manualFillIssues, manualStopRevisionIssues } from './tradeFillValidation';
import { zoneRequiredIssues, zoneRangeOrderIssue } from './zoneRequired';
import { tradePositionDisclosure } from './tradeMetricsDisclosure';
import { hasUncertainWrite, canAcknowledgeVerifiedHistory, captureInputsLocked, executionReceiptMatches, managementCaptureLocked } from './writeOutcomeGuard';
import { previewEntryRisk } from './entryRiskPreview';
import { directionFromZoneIntent, missingTradeDirection, hasUnsavedDecisionCapture, selectableDecisionEvidence, requiresDecisionLeaveGate, confirmedEvidenceZoneDestination, quickDecisionSwitchDisposition, type ExplicitTradeDirection } from './quickDecisionSafety';
import { hasUnsavedEvidenceDraft, shouldPromptEvidencePageLeave } from './quickEvidenceDraftGuard';
import { scopedQuickDraftKey } from './quickDraftIdentity';
import { DecisionEvidencePicker, DecisionHistoryList, PendingTradeDecisionRow } from './QuickDecisionHistory';
import { visibleOrderedEvidenceFields, EVIDENCE_DETAILS_ORDER } from './visibleOrderedEvidenceFields';
import { visibleOrderedDecisionFields, DECISION_DETAILS_ORDER } from './visibleOrderedDecisionFields';
import { hasUnsavedEntryInputs, hasUnsavedManagementInputs, hasUnsavedReviewChanges } from './quickUnsavedCapture';
import { executionAccountingCautions } from './executionAccountingCautions';
import { parseOptionalFillCost, fillCostCoverage, verifiedFillCostSummary, verifiedRealizedMetrics } from './fillCosts';
import { pendingReviewTrades } from './reviewPending';
import { attachmentCaptionIssue } from './attachmentCaptionValidation';
import { planRevisionEvidenceIssues } from './planRevisionValidation';
import { sessionReviewRequiredIssues } from './sessionReviewValidation';
import { sessionReviewOwnerIssue, sessionReviewReceiptIssue, hasUnsavedSessionReview, tradeReviewReceiptIssue, ruleCheckReceiptIssue } from './reviewSaveSafety';
import { reviewCompletionIssues } from './reviewCompletion';
import { isCompletedReviewForTrade } from './reviewIdentity';
import { filterCrossSessionPendingReviews } from './crossSessionReviewQueue';
import { findClosedReviewTarget, findJournalTradeTarget } from './reviewBacklogTarget';
import { AuditedFillCorrectionPanel } from './AuditedFillCorrectionPanel';
import { PackageCTransferPanel } from './PackageCTransferPanel';
import { AuditedInitialRiskCorrectionPanel } from './AuditedInitialRiskCorrectionPanel';
import { AuditedSourceCorrectionPanel } from './AuditedSourceCorrectionPanel';
import { AuditedSourcePriceCorrectionPanel } from './AuditedSourcePriceCorrectionPanel';
import { LockedTradeReviewSnapshot } from './LockedTradeReviewSnapshot';
import { SetupPlaybookWorkspace } from './SetupPlaybookWorkspace';
import { ZoneSetupGuide } from './ZoneSetupGuide';
import { SetupCaptureGuide } from './SetupCaptureGuide';
// NinjaTrader import/readiness UI held until user approves group 11 after group 10 acceptance.
import { summarizeSessionTradeExecution } from './tradeSessionPulse';
import { CAPTURABLE_CUSTOM_FIELD_STAGES, canCaptureCustomFieldStage, canEditCustomFieldPresentation, eligibleCustomFields, customFieldFocusId, showSessionCustomFieldsOnPage, type CustomFieldOwnerStage , orderCustomFieldEntries} from './customFieldStage';
import {isCustomFieldPresented,safeVisibleCustomFields,effectiveCustomPresentation,nextCustomPresentation,compactCustomPresentation,type CustomFieldPresentationMap} from './customFieldPresentation';
import { missingRequiredCustomValues, isUsableCustomSelection, isUsableCustomTypedValue } from './customFieldRequired';
import {WeeklyActionWorkspace} from './WeeklyActionWorkspace';
import {DemoDataTransferPanel} from './DemoDataTransferPanel';
import {journalWeeks,journalWeekStart,weeklyLearningSnapshot,weeklyLearningText,weeklyTradeBreakdown,weeklySessionBreakdown,weeklyWeekdayBreakdown,weeklyDecisionHourBreakdown,weeklyLevelSourceBreakdown,weeklyLevelOriginBreakdown,weeklyDecisionAwareAction,weeklySetupVersionBreakdown,weeklyDefinedContextBreakdown,weeklyThreePartReview,weeklyProcessQualityGroups,weeklyProcessQualityText,weeklyAtEntrySetupComparison,weeklyObservedEvidenceBreakdown,weeklyTradeReadiness,weeklyMoneyBreakdown,weeklyMoneyText,weeklyTradeNumberBreakdown,weeklyMistakeOutcomes,weeklyMistakeOutcomeText,weeklyBadDecisionWins,weeklyDecisionOutcomeGroups,weeklyDecisionOutcomeText,weeklyMistakeChartMetrics,weeklyTradeNumberChartMetrics,weeklyContextChartMetrics,weeklyProvenanceChartMetrics,realizedRChartSequence,realizedRPointContributors,realizedRDistribution,mistakeTrendSeries,dayHourHeatmapMetrics,type WeeklyInteractiveMetric} from './weeklyLearning';
import {analyticsInstrumentOptions} from './analyticsInstrumentOptions';
import {readOnlyCustomRow, orderedReadOnlyCustomRows, type ReadOnlyCustomRow} from './customFieldReadOnly';
import { fieldConnectionReport, fieldConnectionSummary, requiredPresentationIssues, isEditableRequirementControl, type InventoryStage } from './fieldInventory';
import {managerOrderPosition,fieldManagerCapabilities,ATTACHMENT_METADATA_ORDER,TRADE_DECISION_ORDER,SESSION_REVIEW_REFLECTION_ORDER} from './fieldManagerOrdering';
import {effectiveFieldPlacement} from './fieldInventory';
import { matchesPersistedPreferences, type PreferenceMap } from './fieldPreferenceVerification';
import { verifiedCustomSelectionEvent, verifiedCustomTypedEvent } from './customFieldWriteVerification';
import { verifiedAdjacentMove } from './customFieldOrderingCheck';
import { isUniqueActiveCustomLabel } from './customFieldLabelSafety';
import {assertCustomFieldTextUnchanged,customFieldTextReadbackMatches,type CustomFieldTextSnapshot, CustomAdminValidationError, isPreWriteCustomAdminValidation, validateNewCustomFieldDefinition, nextCustomDisplayOrder } from './customAdminValidation';
import { assertSelectCanBecomeRequired, assertCanDeactivateSelectOption, isSavedCustomFieldLabel, optionBearingFieldIds, validateNewCustomOptionInput } from './customSelectRequirement';
import { customAdminRefreshDisabled, customAdminEditDisabled } from './customAdminRecovery';
import { validCustomSelectionDraft } from './customSelectionDraftSafety';
import { isValidCustomTypedDraft } from './customTypedDraftSafety';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  localApi,
  type CandidateDraftInput,
  type CandidateSourceInput,
  type CandidateDecision,
  type CurrentCandidate,
  type CurrentPlan,
  type EvidenceObservation,
  type EvidenceType,
  type LevelSourceType,
  type Instrument,
  type PlanConsistency,
  type SessionSummary,
  type TimelineEvent,
  type TradeDetail,
  type TradeMetrics,
  type MistakeType,
  type TradeReview,
  type RuleItem,
  type TradeRuleCheck,
  type SessionReviewSummary,
  type SessionReview,
  type JournalFilter,
  type JournalTradeRow,
  type JournalFilterCatalogRow,
  type DecisionOnlyAnalyticsRow,
  type DecisionReasonAnalyticsRow,
  type AnalyticsSummary,
  type MistakeSummary,
  type Attachment,
  type RuntimeReadiness,
  type AddTradeFillInput,
  type BetaSelfTestResult,
} from './services/localApi';
import { MARKET_OUTLOOK_VALUES, marketOutlookLabel, FIELD_DEFINITIONS, FIELD_DEFINITION_BY_ID, type RequirementOverrides, isUserRequired, requirementLabel } from './fieldDefinitions';
import { DEFAULT_APPEARANCE, normalizeAppearance, resolvedTheme, type AppearancePreferences } from './appearance';
import { JournalIcon } from './JournalIcon';
import { FIELD_CONTROL_INVENTORY, ACTIVE_VISIBILITY_FIELD_IDS, RENDERED_FIELD_TEXT_IDS, isActiveVisibilityControl, isFieldPresented, isFieldShown, orderFieldIdsWithinSection, type FieldPlacement } from './fieldInventory';

const emptyCandidate = (identified_when: CandidateDraftInput['identified_when'] = 'PRE_SESSION'): CandidateDraftInput => ({
  label: '', directional_intent: 'LONG', trend_relationship: 'WITH_TREND', price_mode: 'RANGE',
  price_from: null, price_to: null, reference_price: null, identified_when,
  required_conditions: [], invalidation_conditions: [], notes: '', sources: [],
});

const ACTIVE_STATES = new Set(['PLANNED', 'WATCHING', 'REACHED', 'VALID']);
const ATTACHMENT_STAGES = ['PRE_MARKET','PRE_ENTRY','ENTRY','DURING','POST_EXIT','FOLLOW_UP','ORDER_FLOW','OTHER'] as const;
const cleanLines=(lines:string[])=>lines.map(x=>x.trim()).filter(Boolean);
const cleanCandidate=(c:CandidateDraftInput):CandidateDraftInput=>({...c,required_conditions:cleanLines(c.required_conditions),invalidation_conditions:cleanLines(c.invalidation_conditions)});
const sydneyToday=()=>{const parts=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const get=(t:string)=>parts.find(p=>p.type===t)?.value??'';return `${get('year')}-${get('month')}-${get('day')}`;};
type ValidationIssue={id:string;label:string};

type RoadmapStatus = 'IMPLEMENTED'|'PARTIAL'|'NOT IMPLEMENTED'|'BLOCKED'|'WINDOWS-TESTED'|'ACCEPTED';
const roadmapGroups:{title:string;status:RoadmapStatus;approval?:'PROPOSED'|'CONDITIONAL'|'APPROVED';purpose:string;remaining:string[]}[]=[
 {title:'1. Quick Workflow & Page Redesign (broad redesign cancelled)',status:'PARTIAL',purpose:'Retained original roadmap family: complete practical Quick capture and draft/Zone handling inside the user-accepted DEMO layout. Broad new page hierarchy and navigation redesign are cancelled by the latest user decision.',remaining:['Keep fast Draft Plan / Zone capture in the existing pages','Make required-field navigation and saved-event integrity reliable without a workflow hub','Verify practical Quick use in Windows before claiming acceptance']},
 {title:'2. Planning & Zones',status:'PARTIAL',purpose:'Capture session scenarios, Zone provenance and timestamped plan revisions separately from observed evidence.',remaining:['Simplify pre-session form','Validate lifecycle and Zone revisions end to end']},
 {title:'3. Full All-Inputs Field Manager',status:'PARTIAL',purpose:'Control field visibility, required/optional rules, order, Quick/Detailed placement, labels and help across ALL inputs.',remaining:['Close all-input coverage and ordering gaps','Safe conditional/system-required behavior','Windows acceptance without losing hidden history']},
 {title:'4. Custom Fields & Options',status:'PARTIAL',purpose:'Personal typed fields and options with persistence, migrations and historical option snapshots.',remaining:['Verify coverage and safe deactivation','Complete historical snapshots and analytics inclusion']},
 {title:'5. Decisions & Evidence',status:'PARTIAL',purpose:'Fast observed evidence and TRADE / NO_TRADE / MISSED decisions, with reasons and timestamps.',remaining:['Fewer steps and less clutter in Quick','Windows end-to-end acceptance; preserve decision versus execution']},
 {title:'6. Execution & Trade Management',status:'PARTIAL',purpose:'Real entry, stop, target, quantity, fills, partial exits, costs and independent re-entries.',remaining:['Make entry form easy to find','Validate actual fills, risk and re-entries without invented data']},
 {title:'7. Psychology & Review',status:'PARTIAL',purpose:'Exception-based psychology, rule adherence and useful review after execution.',remaining:['Reduce unnecessary prompts during trading','Verify deferred review path and completion rules']},
 {title:'8. Audited Data Correction',status:'PARTIAL',purpose:'Audited Fill price/quantity/commission/fees corrections exist; broader approved historical data corrections remain open. Originals and append-only audit must be preserved.',remaining:['Inventory and complete approved non-Fill correction scope','Obtain separate authorization before migration or persistence-semantic changes','Verify correction overlays, audit, analytics, rollback and Windows acceptance']},
 {title:'9. Analytics & Weekly Learning',status:'PARTIAL',purpose:'Costs/net P&L/R, setup and context breakdown, mistakes, missed trades and weekly actions.',remaining:['Complete traceable metrics with sample sizes','Build concise actionable weekly review']},
 {title:'10. Setup Playbook',status:'PARTIAL',approval:'APPROVED',purpose:'Versioned setup conditions, priorities, contrary evidence and invalidation.',remaining:['Validate assigned Setup guidance, evidence links and version-specific analytics','Do not imply unvalidated thresholds are an edge']},
 {title:'11. NinjaTrader Import',status:'NOT IMPLEMENTED',approval:'CONDITIONAL',purpose:'Optional manual export/import with verified trade identity and deduplication.',remaining:['Requires separate value/authorization decision','Test identity, duplicate prevention and data safety']},
 {title:'12. Stability & Windows Release',status:'PARTIAL',purpose:'Safe data paths, migrations, CI, native Windows installer and actual installed acceptance.',remaining:['CI PASS does not equal Windows PASS','Close blocking UX and data-safety gates before release']}
];
function FeatureRoadmapPanel({onClose}:{onClose:()=>void}){
 return <section className="panel" aria-label="Feature roadmap implementation status" style={{maxWidth:980,margin:'0 auto'}}>
   <div className="panelTitle"><div><h2><JournalIcon name="plan"/>Feature Roadmap · Implementation Status</h2><p className="subtle">Feature-family overview; the approved Master Requirements and roadmap remain authoritative. No unfinished requirement is removed.</p></div><button type="button" onClick={onClose}>Back to journal</button></div>
   <p><strong>Current approved delivery priority: Settings / full All-Inputs Field Manager on the frozen 1.9.6-beta.1 DEMO baseline.</strong> Complete approved Quick Workflow functionality afterward inside the existing navigation. The broad UX redesign is cancelled, not the remaining product roadmap.</p>
   <p className="subtle"><strong>Completion rule:</strong> A feature remains open until every approved requirement is traced, implemented, appropriately CI/Windows-tested, and explicitly accepted by the user. A small independent remaining item may be prioritized without removing dependencies or skipping tests. No automatic closure.</p>
   <p className="subtle"><strong>Counting rule:</strong> The numbers below count only topics currently listed in this overview, NOT all approved requirements. Exact required/completed/outstanding counts and independent closure readiness are UNKNOWN until reconciled with the complete Master Requirements and verified source/evidence.</p>
   {roadmapGroups.map((item,i)=><details key={item.title} open={i===0} style={{borderBottom:'1px solid #9994',padding:'12px 0'}}>
     <summary style={{cursor:'pointer',fontWeight:650}}>{item.title} · {item.status}{item.approval?` · ${item.approval} (separate approval required)`:''}</summary>
     <p>{item.purpose}</p><p className="subtle"><strong>Listed open topics:</strong> {item.remaining.length} · <strong>Verified full requirement count:</strong> pending reconciliation · <strong>Independent closure readiness:</strong> not established.</p><ul>{item.remaining.map(task=><li key={task}>{task}</li>)}</ul>
   </details>)}
   <p className="subtle">Statuses are intentionally conservative: implemented, CI-tested, Windows-tested and user-accepted are separate gates. No action is triggered by this overview.</p>
 </section>;
}

type ExecutionOrderType = NonNullable<import('./services/localApi').CreateTradeExecutionInput['order_type']>;
function OrderTypeSelect({ value, disabled, onChange }: {
  value: ExecutionOrderType | ''; disabled: boolean; onChange: (value: ExecutionOrderType | '') => void;
}) {
  return <label>Actual order type <select value={value} disabled={disabled} onChange={event=>onChange(event.target.value as ExecutionOrderType|'')}>
    <option value="">Unknown</option><option value="MARKET">Market</option><option value="LIMIT">Limit</option>
    <option value="STOP">Stop</option><option value="OTHER">Other</option>
  </select></label>;
}

export function App(){
  const [sessions,setSessions]=useState<SessionSummary[]>([]);
  const [lastOpenedSessionId,setLastOpenedSessionId]=useState(()=>{try{return window.localStorage.getItem('ptj.lastOpenedSessionId')??'';}catch{return '';}});
  function rememberOpenedSession(id:string){setLastOpenedSessionId(id);try{window.localStorage.setItem('ptj.lastOpenedSessionId',id);}catch{}}
  const [instruments,setInstruments]=useState<Instrument[]>([]);
  const [sources,setSources]=useState<LevelSourceType[]>([]);
  const [allEvidenceTypes,setEvidenceTypes]=useState<EvidenceType[]>([]);
  const evidenceTypes=useMemo(()=>allEvidenceTypes.filter(item=>item.active!==false),[allEvidenceTypes]);
  const [active,setActive]=useState<SessionSummary|null>(null);
  const activeSessionIdRef=useRef<string|null>(null);
  // Monotonic ownership token for async Session/Draft/Plan reads. A previous
  // Session must never paint its late response into the newly opened Session.
  const sessionLoadRequestRef=useRef(0);
  const requiredFocusRequestRef=useRef(0);
  const requiredFocusTargetRef=useRef('');
  const dirtyCustomEditorsRef=useRef<Set<string>>(new Set());
  const decisionReviewDrafts=useRef<Set<string>>(new Set());
  const [reviewDraftBlocked,setReviewDraftBlocked]=useState(false);
  const [draftNavigationWarning,setDraftNavigationWarning]=useState(false);
  const reportDecisionReviewDraft=useMemo(()=>(id:string,dirty:boolean)=>{if(dirty)decisionReviewDrafts.current.add(id);else decisionReviewDrafts.current.delete(id);setReviewDraftBlocked(decisionReviewDrafts.current.size>0);},[]);
  const updateVerifiedDecisionReview=useMemo(()=>(id:string,history:import('./services/localApi').DecisionReviewEvent[])=>{const validity=[...history].reverse().find(e=>e.validity!==null);const context=[...history].reverse().find(e=>e.observed_context!==null);setDecisionReasonRows(old=>old.map(g=>({...g,cases:g.cases?.map(c=>c.decision_id===id?{...c,latest_validity:validity?.validity??null,latest_observed_context:context?.observed_context??null,latest_observed_at:context?.observed_at??null}:c)})));},[]);
  function allowDecisionReviewLeave(){if(!decisionReviewDrafts.current.size)return true;setDraftNavigationWarning(true);setMessage('Finish, retain safely where supported, or explicitly discard the unfinished draft before navigating.');window.requestAnimationFrame(()=>document.getElementById('journal-draft-navigation-guard')?.scrollIntoView({block:'nearest'}));return false;}
  const customAdminLockedRef=useRef(false);
  function allowCustomAdminLeave():boolean{
    if(!allowDecisionReviewLeave())return false;
    if(!customAdminLockedRef.current)return true;
    setMessage('Custom Field settings are saving or not verified. Finish the operation or Refresh custom fields before leaving Settings.');
    return false;
  }
  function reportCustomEditorDraft(key:string,dirty:boolean){
    if(dirty)dirtyCustomEditorsRef.current.add(key);
    else dirtyCustomEditorsRef.current.delete(key);
    setCustomCatalogBlocked(dirtyCustomEditorsRef.current.size>0);
  }
  activeSessionIdRef.current=active?.session_id??null;
  const [plan,setPlan]=useState<CurrentPlan|null>(null);
  const [timeline,setTimeline]=useState<TimelineEvent[]>([]);
  const [consistency,setConsistency]=useState<PlanConsistency|null>(null);
  const [message,setMessage]=useState('Local journal ready');
  const [backupBusy,setBackupBusy]=useState(false);
  const [backupResult,setBackupResult]=useState('');
  const [backupDestination,setBackupDestination]=useState<string|null>(null);
  const [backupPathDraft,setBackupPathDraft]=useState('');
  const [backupFolderBusy,setBackupFolderBusy]=useState(false);
  const [backupLocationFeedback,setBackupLocationFeedback]=useState('');
  useEffect(()=>{
    let mounted=true;
    localApi.getBackupDestination().then(dir=>{
      if(mounted){setBackupDestination(dir);setBackupPathDraft(dir??'');}
    }).catch(e=>{if(mounted)setBackupLocationFeedback('Backup destination preference unavailable: '+String(e));});
    return ()=>{mounted=false;};
  },[]);
  async function saveBackupLocation(destination:string|null){
    if(backupFolderBusy||backupBusy)return;
    setBackupFolderBusy(true);setBackupLocationFeedback('');
    try{
      // Persisted independent reread; never claim success from an unchecked
      // setter response. No backup is created or overwritten by this action.
      await localApi.setBackupDestination(destination);
      const persisted=await localApi.getBackupDestination();
      if(persisted!==(destination?.trim()||null)){
        throw new Error('Folder save could not be independently verified. Reopen Safety before backing up.');
      }
      setBackupDestination(persisted);setBackupPathDraft(persisted??'');
      setBackupLocationFeedback(persisted
        ? 'Verified destination: '+persisted+'. Each backup also keeps an internal safety copy.'
        : 'Verified: app-managed backup folder selected.');
    }catch(e){
      setBackupLocationFeedback('Backup folder NOT confirmed: '+String(e));
      try{const persisted=await localApi.getBackupDestination();setBackupDestination(persisted);setBackupPathDraft(persisted??'');}
      catch{/* Preserve failure until user can inspect persistence. */}
    }finally{setBackupFolderBusy(false);}
  }
  async function chooseBackupFolder(){
    if(backupFolderBusy||backupBusy)return;
    try{
      const selected=await open({directory:true,multiple:false,title:'Choose an EXISTING backup folder on any accessible Windows drive'});
      if(typeof selected==='string')await saveBackupLocation(selected);
    }catch(e){setBackupLocationFeedback('Windows folder picker failed; enter an existing full folder path below. '+String(e));}
  }
  async function resetBackupFolder(){await saveBackupLocation(null);}
  async function createBackupWithFeedback(){
    if(backupBusy)return;
    setBackupBusy(true);setBackupResult('');
    try{const path=await localApi.createBackup();setBackupResult('Backup created successfully: '+path);setMessage('Backup created successfully.');await refreshSafety();}
    catch(e){setBackupResult('Backup failed: '+String(e));}finally{setBackupBusy(false);}
  }
  const [showGuide,setShowGuide]=useState(false);
  const [showSettings,setShowSettings]=useState(false);
  const [showRoadmap,setShowRoadmap]=useState(false);
  const [isPackageCDemo,setIsPackageCDemo]=useState(false);
  useEffect(()=>{let alive=true;localApi.isPackageCDemo().then(v=>{if(alive)setIsPackageCDemo(v===true);}).catch(()=>{if(alive)setIsPackageCDemo(false);});return()=>{alive=false;};},[]);
  const [settingsSection,setSettingsSection]=useState<'APPEARANCE'|'INSTRUMENTS'|'SOURCES'|'REQUIREMENTS'>('APPEARANCE');
  const [appearance,setAppearance]=useState<AppearancePreferences>(DEFAULT_APPEARANCE);
  const [prefersDark,setPrefersDark]=useState(false);
  const [requirementOverrides,setRequirementOverrides]=useState<RequirementOverrides>({});
  const [fieldVisibility,setFieldVisibility]=useState<Record<string,boolean>>({});
  const [fieldPlacements,setFieldPlacements]=useState<Record<string,FieldPlacement>>({});
  const [customPresentation,setCustomPresentation]=useState<CustomFieldPresentationMap>({});
  const [customCatalogRevision,setCustomCatalogRevision]=useState(0);
  const [customCatalogBlocked,setCustomCatalogBlocked]=useState(false);
  const [customPresentationReady,setCustomPresentationReady]=useState(false);
  const [customPresentationError,setCustomPresentationError]=useState('');
  const [fieldOrder,setFieldOrder]=useState<Record<string,number>>({});
  const [fieldText,setFieldText]=useState<Record<string,{label?:string;help?:string}>>({});
  const [validationErrors,setValidationErrors]=useState<string[]>([]);
  const [validationIssueLabels,setValidationIssueLabels]=useState<Record<string,string>>({});
  const [showDraftSetup,setShowDraftSetup]=useState(false);
  const [draftStep,setDraftStep]=useState(1);
  const [draftZonePage,setDraftZonePage]=useState(0);
  const [draftPlanPage,setDraftPlanPage]=useState(0);
  const [draftBusy,setDraftBusy]=useState(false);
  const draftSaveInFlightRef=useRef(false);
  const confirmingPlanRef=useRef(false);
  const [confirmingPlan,setConfirmingPlan]=useState(false);
  const [draftSaveFeedback,setDraftSaveFeedback]=useState('');
  const [draftDirty,setDraftDirty]=useState(false);

  const [date,setDate]=useState(sydneyToday());
  const [instrument,setInstrument]=useState('ES');
  const [environment,setEnvironment]=useState<'REAL'|'DEMO'|'FORWARD_TEST'>('DEMO');
  const [bias,setBias]=useState<'LONG'|'SHORT'|'NEUTRAL'|'MIXED'|'UNKNOWN'>('MIXED');
  const [mainScenario,setMainScenario]=useState('');
  const [altScenario,setAltScenario]=useState('');
  const [preSessionState,setPreSessionState]=useState('');
  const [preSessionStateIntensity,setPreSessionStateIntensity]=useState<number|null>(null);
  const [candidates,setCandidates]=useState<CandidateDraftInput[]>([emptyCandidate()]);

  const [showPlanUpdate,setShowPlanUpdate]=useState(false);
  const [newBias,setNewBias]=useState('');
  const [planReason,setPlanReason]=useState('');
  const [planEvidence,setPlanEvidence]=useState('');

  const [editing,setEditing]=useState<CurrentCandidate|null>(null);
  const [editIntent,setEditIntent]=useState('LONG');
  const [editFrom,setEditFrom]=useState<number|null>(null);
  const [editTo,setEditTo]=useState<number|null>(null);
  const [editSingle,setEditSingle]=useState<number|null>(null);
  const [editReason,setEditReason]=useState('');
  const [editSourceRows,setEditSourceRows]=useState<CandidateSourceInput[]>([]);
  const editSourceIds=editSourceRows.map(x=>x.source_type_id);

  const [showLiveCandidate,setShowLiveCandidate]=useState(false);
  const [liveCandidate,setLiveCandidate]=useState<CandidateDraftInput>(emptyCandidate('DURING_SESSION'));
  const [liveCandidateReason,setLiveCandidateReason]=useState('');
  const [liveCandidateEvidence,setLiveCandidateEvidence]=useState('');

  const [evidenceCandidate,setEvidenceCandidate]=useState<CurrentCandidate|null>(null);
  const [selectedEvidenceIds,setSelectedEvidenceIds]=useState<string[]>([]);
  const [absentEvidence,setAbsentEvidence]=useState<string[]>([]);
  const [evidenceStances,setEvidenceStances]=useState<Record<string,'GENERAL_OBSERVATION'|'SETUP_SUPPORT'|'CONTRADICTING_EVIDENCE'|'ENTRY_CONFIRMATION'|'INVALIDATION'|'LEVEL_SOURCE'|'MANAGEMENT_SIGNAL'|'EXIT_SIGNAL'>>({});
  const [savedEvidenceIds,setSavedEvidenceIds]=useState<string[]>([]);
  const [savedEvidenceLabels,setSavedEvidenceLabels]=useState<Record<string,string>>({});
  const [evidenceDirection,setEvidenceDirection]=useState<'BUY'|'SELL'|'NEUTRAL'|''>('');
  const [evidencePrice,setEvidencePrice]=useState<number|null>(null);
  const [evidenceNote,setEvidenceNote]=useState('');
  const evidenceSavingRef=useRef(false);
  const [evidenceSaving,setEvidenceSaving]=useState(false);
  const [evidenceSaved,setEvidenceSaved]=useState(false);
  const [evidenceFeedback,setEvidenceFeedback]=useState('');
  const [evidenceSaveUncertainZoneId,setEvidenceSaveUncertainZoneId]=useState<string|null>(null);
  const [evidenceHistoryCheckedZoneId,setEvidenceHistoryCheckedZoneId]=useState<string|null>(null);
  const [evidenceHistoryVerifying,setEvidenceHistoryVerifying]=useState(false);
  const uncertainEvidenceAttemptsRef=useRef<Record<string,{ids:string[];absent:string[];stances:typeof evidenceStances;direction:typeof evidenceDirection;price:number|null;note:string}>>({});
  const [candidateEvidence,setCandidateEvidence]=useState<Record<string,EvidenceObservation[]>>({});
  const [sessionEvidenceCount,setSessionEvidenceCount]=useState<{plan:CurrentPlan;count:number|null}|null>(null);
  // The journey summary is a session-wide read, not the lazy per-Zone editor cache.
  useEffect(()=>{
    if(!plan||plan.session_id!==active?.session_id)return;
    let live=true;
    const ids=[...new Set(plan.candidates.map(c=>c.candidate_id))];
    Promise.all(ids.map(id=>localApi.listCandidateEvidence(id))).then(rows=>{
      if(live)setSessionEvidenceCount({plan,count:new Set(rows.flat().map(row=>row.evidence_id)).size});
    }).catch(()=>{if(live)setSessionEvidenceCount({plan,count:null});});
    return ()=>{live=false;};
  },[plan,active?.session_id,timeline,candidateEvidence]);
  const [quickMode,setQuickMode]=useState(true);
  const [decisionCandidate,setDecisionCandidate]=useState<CurrentCandidate|null>(null);
  const [reentryFromTradeId,setReentryFromTradeId]=useState<string|null>(null);
  const [decisionClosePrompt,setDecisionClosePrompt]=useState(false);
  const [pendingDecisionPage,setPendingDecisionPage]=useState<'PLAN'|'EVIDENCE'|'DECISION'|'EXECUTION'|'REVIEW'|null>(null);
  const [pendingDirectEvidenceZone,setPendingDirectEvidenceZone]=useState<CurrentCandidate|null>(null);
  const decisionDraftsRef=useRef<Record<string,{
    decisionType:'TRADE'|'NO_TRADE'|'MISSED';direction:ExplicitTradeDirection;reason:string;note:string;
    quality:'A'|'B'|'C'|'INVALID'|'UNCLEAR'|'';mismatchReason:string;evidenceIds:string[];
  }>>({});
  const [decisionEvidenceIds,setDecisionEvidenceIds]=useState<string[]>([]);
  const decisionSavingRef=useRef(false);
  const [decisionSaving,setDecisionSaving]=useState(false);
  const [decisionSaveFeedback,setDecisionSaveFeedback]=useState('');
  const [decisionSaveUncertainZoneId,setDecisionSaveUncertainZoneId]=useState<string|null>(null);
  const [decisionHistoryVerifying,setDecisionHistoryVerifying]=useState(false);
  const [decisionHistoryCheckedZoneId,setDecisionHistoryCheckedZoneId]=useState<string|null>(null);
  const [lastDecisionNotice,setLastDecisionNotice]=useState('');
  const [quickZoneId,setQuickZoneId]=useState('');
  const [notebookPage,setNotebookPage]=useState<'PLAN'|'EVIDENCE'|'DECISION'|'EXECUTION'|'REVIEW'>('PLAN');
  const [notebookMaxPage,setNotebookMaxPage]=useState(0);
  const [pendingEvidencePage,setPendingEvidencePage]=useState<'PLAN'|'EVIDENCE'|'DECISION'|'EXECUTION'|'REVIEW'|null>(null);
  const [evidenceClosePrompt,setEvidenceClosePrompt]=useState(false);
  const [decisionType,setDecisionType]=useState<'TRADE'|'NO_TRADE'|'MISSED'>('TRADE');
  const [decisionDirection,setDecisionDirection]=useState<ExplicitTradeDirection>('');
  const [decisionInitialType,setDecisionInitialType]=useState<'TRADE'|'NO_TRADE'|'MISSED'>('TRADE');
  const [decisionReason,setDecisionReason]=useState('');
  const [decisionNote,setDecisionNote]=useState('');
  const [decisionQuality,setDecisionQuality]=useState<'A'|'B'|'C'|'INVALID'|'UNCLEAR'|''>('');
  const [mismatchReason,setMismatchReason]=useState('');
  const [candidateDecisions,setCandidateDecisions]=useState<Record<string,CandidateDecision[]>>({});
  const [historyOnlyZoneId,setHistoryOnlyZoneId]=useState<string|null>(null);
  const [historyOnlyLoading,setHistoryOnlyLoading]=useState(false);
  const [historyOnlyError,setHistoryOnlyError]=useState('');
  const historyReadRequestRef=useRef(0);
  const [pendingTradeDecision,setPendingTradeDecision]=useState<CandidateDecision|null>(null);
  type LegDraft = {id:number; entry:number|null; stop:number|null; target:number|null; quantity:number; commission:string; fees:string};
  type MultiEntryDraft = {legs:LegDraft[]; entry:boolean; stop:boolean; target:boolean};
  const nextLegId=useRef(0);
  const [multiEntry,setMultiEntry]=useState<MultiEntryDraft|null>(null);
  const [fillLegId,setFillLegId]=useState('');
  const [stopLegId,setStopLegId]=useState('');
  const legFillCapture=useRef<{payload:string;id:string}|null>(null);
  const newLeg=():LegDraft=>({id:++nextLegId.current,entry:null,stop:null,target:null,quantity:1,commission:'',fees:''});
  const [entryClosePrompt,setEntryClosePrompt]=useState(false);
  const entryDraftsRef=useRef<Record<string,{
    entryPrice:number|null;stopPrice:number|null;quantity:number;target:number|null;commission:string;fees:string;orderType:ExecutionOrderType|'';multiEntry:MultiEntryDraft|null;
  }>>({});
  const tradeOpeningRef=useRef(false);
  const [tradeOpening,setTradeOpening]=useState(false);
  const [tradeOpeningFeedback,setTradeOpeningFeedback]=useState('');
  const [entryOutcomeUncertainDecisionId,setEntryOutcomeUncertainDecisionId]=useState<string|null>(null);
  const [entryHistoryCheckedDecisionId,setEntryHistoryCheckedDecisionId]=useState<string|null>(null);
  const [entryHistoryVerifying,setEntryHistoryVerifying]=useState(false);
  const [entryPrice,setEntryPrice]=useState<number|null>(null);
  const [stopPrice,setStopPrice]=useState<number|null>(null);
  const [tradeQty,setTradeQty]=useState<number>(1);
  const [plannedTarget,setPlannedTarget]=useState<number|null>(null);
  const [entryOrderType,setEntryOrderType]=useState<ExecutionOrderType|''>('');
  const [entryCommissionInput,setEntryCommissionInput]=useState('');
  const [entryFeesInput,setEntryFeesInput]=useState('');
  const [activeTrade,setActiveTrade]=useState<TradeDetail|null>(null);
  const [sessionTrades,setSessionTrades]=useState<TradeMetrics[]>([]);
  const [unexecutedTradeDecisions,setUnexecutedTradeDecisions]=useState<CandidateDecision[]>([]);
  const [unexecutedSessionId,setUnexecutedSessionId]=useState<string|null>(null);
  const [unexecutedLoading,setUnexecutedLoading]=useState(false);
  const [unexecutedError,setUnexecutedError]=useState('');
  const [unexecutedRefreshToken,setUnexecutedRefreshToken]=useState(0);
  const unexecutedRequestRef=useRef(0);
  // Read the actual Decision-to-Trade association from SQLite. A saved decision
  // without a fill survives application restarts and must remain resumable.
  useEffect(()=>{
    const sessionId=active?.session_id??null;
    const request=++unexecutedRequestRef.current;
    setUnexecutedTradeDecisions([]);setUnexecutedSessionId(null);setUnexecutedError('');
    if(!sessionId||active?.status!=='ACTIVE'){setUnexecutedLoading(false);return;}
    setUnexecutedLoading(true);
    let cancelled=false;
    localApi.listUnexecutedTradeDecisions(sessionId)
      .then(items=>{
        if(!cancelled&&request===unexecutedRequestRef.current){
          setUnexecutedTradeDecisions(items);setUnexecutedSessionId(sessionId);
        }
      }).catch(e=>{
        if(!cancelled&&request===unexecutedRequestRef.current){
          setUnexecutedTradeDecisions([]);setUnexecutedSessionId(null);
          setUnexecutedError('Could not verify saved unexecuted TRADE decisions: '+String(e));
        }
      }).finally(()=>{
        if(!cancelled&&request===unexecutedRequestRef.current)setUnexecutedLoading(false);
      });
    return ()=>{cancelled=true;};
  },[active?.session_id,active?.status,sessionTrades.length,unexecutedRefreshToken]);
  const [crossSessionReviewQueue,setCrossSessionReviewQueue]=useState<import('./services/localApi').CrossSessionPendingReview[]|null>(null);
  const [crossSessionReviewLoading,setCrossSessionReviewLoading]=useState(false);
  const [crossSessionReviewError,setCrossSessionReviewError]=useState('');
  const [crossSessionReviewSearch,setCrossSessionReviewSearch]=useState('');
  const crossSessionReviewRequestRef=useRef(0);
  const [requestedReviewTarget,setRequestedReviewTarget]=useState<{sessionId:string;tradeId:string;fromAnalytics?:boolean}|null>(null);
  const [reviewQueue,setReviewQueue]=useState<TradeMetrics[]|null>(null);
  const [reviewQueueLoading,setReviewQueueLoading]=useState(false);
  const [reviewQueueError,setReviewQueueError]=useState('');
  const [reviewQueueSessionId,setReviewQueueSessionId]=useState<string|null>(null);
  const [reviewQueueRefreshToken,setReviewQueueRefreshToken]=useState(0);
  const reviewQueueRequestRef=useRef(0);
  // Automatically reconcile the review queue from persisted Review records for this
  // exact session. Never reuse an old request's answer after a session switch.
  useEffect(()=>{
    const sessionId=active?.session_id??null;
    const request=++reviewQueueRequestRef.current;
    setReviewQueue(null);setReviewQueueSessionId(null);setReviewQueueError('');
    if(!sessionId||active?.status==='DRAFT'){setReviewQueueLoading(false);return;}
    const closed=sessionTrades.filter(t=>t.session_id===sessionId&&t.status==='CLOSED');
    if(!closed.length){setReviewQueue([]);setReviewQueueSessionId(sessionId);setReviewQueueLoading(false);return;}
    let cancelled=false;
    setReviewQueueLoading(true);
    Promise.all(closed.map(async trade=>({trade,review:await localApi.getTradeReview(trade.trade_id)})))
      .then(rows=>{
        if(cancelled||request!==reviewQueueRequestRef.current)return;
        setReviewQueue(pendingReviewTrades(sessionId,rows));
        setReviewQueueSessionId(sessionId);
      }).catch(e=>{
        if(cancelled||request!==reviewQueueRequestRef.current)return;
        setReviewQueue(null);setReviewQueueSessionId(null);
        setReviewQueueError('Could not verify pending reviews. Retry before relying on this list: '+String(e));
      }).finally(()=>{
        if(!cancelled&&request===reviewQueueRequestRef.current)setReviewQueueLoading(false);
      });
    return ()=>{cancelled=true;};
  },[active?.session_id,active?.status,sessionTrades,reviewQueueRefreshToken]);
  // Cross-session Review Pending is read only, sourced from actual closed trades
  // and their persisted Review state. A stale request may never replace a newer one.
  useEffect(()=>{
    let live=true;
    const request=++crossSessionReviewRequestRef.current;
    setCrossSessionReviewLoading(true);setCrossSessionReviewError('');
    localApi.listCrossSessionPendingReviews().then(rows=>{
      if(!live||request!==crossSessionReviewRequestRef.current)return;
      setCrossSessionReviewQueue(rows);
    }).catch(e=>{
      if(!live||request!==crossSessionReviewRequestRef.current)return;
      setCrossSessionReviewQueue(null);
      setCrossSessionReviewError('Cross-session pending reviews could not be verified: '+String(e));
    }).finally(()=>{if(live&&request===crossSessionReviewRequestRef.current)setCrossSessionReviewLoading(false);});
    return ()=>{live=false;};
  },[reviewQueueRefreshToken,sessionTrades,active?.session_id]);
  const [fillAction,setFillAction]=useState<'ENTRY'|'EXIT'>('EXIT');
  const [fillPrice,setFillPrice]=useState<number|null>(null);
  const [fillQty,setFillQty]=useState<number>(1);
  const [fillReason,setFillReason]=useState('');
  const [fillOrderType,setFillOrderType]=useState<ExecutionOrderType|''>('');
  const [fillCommissionInput,setFillCommissionInput]=useState('');
  const [fillFeesInput,setFillFeesInput]=useState('');
  const fillSavingRef=useRef(false);
  const [fillSaving,setFillSaving]=useState(false);
  const [fillFeedback,setFillFeedback]=useState('');
  const [fillSaveUncertainTradeId,setFillSaveUncertainTradeId]=useState<string|null>(null);
  const [fillHistoryCheckedTradeId,setFillHistoryCheckedTradeId]=useState<string|null>(null);
  const [fillHistoryVerifying,setFillHistoryVerifying]=useState(false);
  const stopSavingRef=useRef(false);
  const [stopSaving,setStopSaving]=useState(false);
  const [stopFeedback,setStopFeedback]=useState('');
  const [stopSaveUncertainTradeId,setStopSaveUncertainTradeId]=useState<string|null>(null);
  const [stopHistoryCheckedTradeId,setStopHistoryCheckedTradeId]=useState<string|null>(null);
  const [stopHistoryVerifying,setStopHistoryVerifying]=useState(false);
  const sessionReviewSavingRef=useRef(false);
  const [sessionReviewSaving,setSessionReviewSaving]=useState(false);
  const [sessionReviewFeedback,setSessionReviewFeedback]=useState('');
  const planRevisionSavingRef=useRef(false);
  const [planRevisionSaving,setPlanRevisionSaving]=useState(false);
  const [planRevisionFeedback,setPlanRevisionFeedback]=useState('');
  // Async mutation guards prevent double-clicks from writing duplicate audit events.
  const draftSetupSavingRef=useRef(false);
  const [draftSetupSaving,setDraftSetupSaving]=useState(false);
  const [draftSetupFeedback,setDraftSetupFeedback]=useState('');
  const zoneRevisionSavingRef=useRef(false);
  const [zoneRevisionSaving,setZoneRevisionSaving]=useState(false);
  const [zoneRevisionFeedback,setZoneRevisionFeedback]=useState('');
  const liveZoneSavingRef=useRef(false);
  const [liveZoneSaving,setLiveZoneSaving]=useState(false);
  const [liveZoneFeedback,setLiveZoneFeedback]=useState('');
  const zoneStatusSavingRef=useRef(false);
  const [zoneStatusSavingId,setZoneStatusSavingId]=useState<string|null>(null);
  const [zoneStatusFeedback,setZoneStatusFeedback]=useState('');
  const [zoneStatusFeedbackId,setZoneStatusFeedbackId]=useState<string|null>(null);
  const [newStop,setNewStop]=useState<number|null>(null);
  const [stopReason,setStopReason]=useState('');
  const [mistakeTypes,setMistakeTypes]=useState<MistakeType[]>([]);
  const [tradeReview,setTradeReview]=useState<TradeReview|null>(null);
  const [reviewOwnerTradeId,setReviewOwnerTradeId]=useState<string|null>(null);
  const reviewSelectionRequestRef=useRef(0);
  // Review status is trusted only after the relevant trade's persisted state was read.
  const [reviewVerifiedTradeId,setReviewVerifiedTradeId]=useState<string|null>(null);
  const reviewSavingRef=useRef(false);
  const [reviewSaving,setReviewSaving]=useState(false);
  const [reviewFeedback,setReviewFeedback]=useState('');
  const [reviewPendingOpenNotice,setReviewPendingOpenNotice]=useState('');
  const [reviewDecisionQuality,setReviewDecisionQuality]=useState<'A'|'B'|'C'|'INVALID'|'UNCLEAR'|''>('');
  const [reviewExecutionQuality,setReviewExecutionQuality]=useState<'GOOD'|'ACCEPTABLE'|'NEEDS_IMPROVEMENT'|'UNCLEAR'|''>('');
  const [reviewManagementQuality,setReviewManagementQuality]=useState<'GOOD'|'ACCEPTABLE'|'NEEDS_IMPROVEMENT'|'UNCLEAR'|''>('');
  const [reviewExitReason,setReviewExitReason]=useState('');
  const [reviewExitNote,setReviewExitNote]=useState('');
  const [emotionAffected,setEmotionAffected]=useState<boolean|null>(null);
  const [psychState,setPsychState]=useState('');
  const [psychIntensity,setPsychIntensity]=useState<number|null>(null);
  const [psychStage,setPsychStage]=useState<'ENTRY'|'MANAGEMENT'|'EXIT'|'MULTIPLE'|''>('');
  const [reviewMistakes,setReviewMistakes]=useState<string[]>([]);
  const [reviewNote,setReviewNote]=useState('');
  const [rules,setRules]=useState<RuleItem[]>([]);
  const [tradeRuleCheck,setTradeRuleCheck]=useState<TradeRuleCheck|null>(null);
  const [ruleViolationReported,setRuleViolationReported]=useState<boolean|null>(null);
  const [violatedRuleIds,setViolatedRuleIds]=useState<string[]>([]);
  const [ruleNote,setRuleNote]=useState('');
  const [showSessionReview,setShowSessionReview]=useState(false);
  const [sessionReviewSummary,setSessionReviewSummary]=useState<SessionReviewSummary|null>(null);
  const [sessionReview,setSessionReview]=useState<SessionReview|null>(null);
  const [sessionReviewOwner,setSessionReviewOwner]=useState<string|null>(null);
  const sessionReviewRequestRef=useRef(0);
  const [sessionReviewLoading,setSessionReviewLoading]=useState(false);
  const [srWentWell,setSrWentWell]=useState('');
  const [srWentPoorly,setSrWentPoorly]=useState('');
  const [srBestDecision,setSrBestDecision]=useState('');
  const [srBiggestMistake,setSrBiggestMistake]=useState('');
  const [srMarketLearning,setSrMarketLearning]=useState('');
  const [srNextImprovement,setSrNextImprovement]=useState('');
  const [srOverall,setSrOverall]=useState<'GOOD'|'ACCEPTABLE'|'NEEDS_IMPROVEMENT'|'NA'|''>('');
  const [srPlanQuality,setSrPlanQuality]=useState<'GOOD'|'ACCEPTABLE'|'NEEDS_IMPROVEMENT'|'NA'|''>('');
  const [srDiscipline,setSrDiscipline]=useState<'GOOD'|'ACCEPTABLE'|'NEEDS_IMPROVEMENT'|'NA'|''>('');
  const [showAnalysis,setShowAnalysis]=useState(false);
  const [journalFilter,setJournalFilter]=useState<JournalFilter>({});
  const [analyticsWeek,setAnalyticsWeek]=useState('');
  const analyticsOpened=useRef(false);
  const [analyticsMounted,setAnalyticsMounted]=useState(false);
  const [analyticsReturn,setAnalyticsReturn]=useState<{top:number;tradeId:string;database:string}|null>(null);
  const analyticsReturnFocus=useRef<HTMLElement|null>(null);
  const [appliedJournalFilter,setAppliedJournalFilter]=useState<JournalFilter>({});
  const [analyticsLoading,setAnalyticsLoading]=useState(false);
  const [analyticsError,setAnalyticsError]=useState('');
  const analyticsRequestRef=useRef(0);
  const [journalRows,setJournalRows]=useState<JournalTradeRow[]>([]);
  const [filterCatalogRows,setFilterCatalogRows]=useState<JournalFilterCatalogRow[]>([]);
  const [filterCatalogError,setFilterCatalogError]=useState('');
  const [decisionOnlyRows,setDecisionOnlyRows]=useState<DecisionOnlyAnalyticsRow[]>([]);
  const [decisionReasonRows,setDecisionReasonRows]=useState<DecisionReasonAnalyticsRow[]>([]);
  const [decisionOnlyError,setDecisionOnlyError]=useState('');
  const [analytics,setAnalytics]=useState<AnalyticsSummary|null>(null);
  const [mistakeSummary,setMistakeSummary]=useState<MistakeSummary[]>([]);
  const [runtimeReadiness,setRuntimeReadiness]=useState<RuntimeReadiness|null>(null);
  const [quickShortcutReport,setQuickShortcutReport]=useState<{registered:boolean;error:string|null;trigger_count:number}|null>(null);
  const [showSafety,setShowSafety]=useState(false);
  const [betaSelfTest,setBetaSelfTest]=useState<BetaSelfTestResult|null>(null);
  const [betaSelfTestBusy,setBetaSelfTestBusy]=useState(false);

  useEffect(()=>{
    refresh();
    localApi.listInstruments().then(v=>{setInstruments(v);setInstrument(current=>v.some(x=>x.symbol===current)?current:(v[0]?.symbol??''));}).catch(()=>{});
    localApi.getFieldRequirementOverrides().then(setRequirementOverrides).catch(()=>{});
    localApi.getFieldVisibilityPreferences().then(setFieldVisibility).catch(()=>{});
    localApi.getFieldPlacementPreferences().then(setFieldPlacements).catch(()=>{});
    localApi.getCustomFieldPresentation().then(p=>{setCustomPresentation(p);setCustomPresentationReady(true);setCustomPresentationError('');}).catch(e=>{setCustomPresentationReady(false);setCustomPresentationError(String(e));});
    localApi.getFieldOrderPreferences().then(setFieldOrder).catch(()=>{});
    localApi.getFieldTextPreferences().then(setFieldText).catch(()=>{});
    localApi.getAppearancePreferences().then(v=>setAppearance(normalizeAppearance(v))).catch(()=>{});
    localApi.listLevelSources().then(setSources).catch(()=>{});
    localApi.listEvidenceTypes(true).then(setEvidenceTypes).catch(()=>{});
    localApi.listMistakeTypes().then(setMistakeTypes).catch(()=>{});
    localApi.listRules().then(setRules).catch(()=>{});
    localApi.runtimeReadiness().then(setRuntimeReadiness).catch(()=>{});
    void refreshQuickShortcutReport();
  },[]);

  useEffect(()=>{
    const media=window.matchMedia('(prefers-color-scheme: dark)');
    const sync=()=>setPrefersDark(media.matches);
    sync();
    media.addEventListener?.('change',sync);
    return ()=>media.removeEventListener?.('change',sync);
  },[]);

  async function refresh(){ try{setSessions(await localApi.listSessions());}catch(e){setMessage(String(e));} }
  async function refreshInstruments(){try{const v=await localApi.listInstruments();setInstruments(v);setInstrument(current=>v.some(x=>x.symbol===current)?current:(v[0]?.symbol??''));}catch(e){setMessage(String(e));}}
  async function refreshRequirements(){try{setRequirementOverrides(await localApi.getFieldRequirementOverrides());}catch(e){setMessage(String(e));}}
  async function saveAppearance(next:AppearancePreferences){
    try{
      const normalized=normalizeAppearance(next);
      setAppearance(normalized);
      await localApi.saveAppearancePreferences(normalized);
      setMessage('Appearance settings saved.');
    }catch(e){setMessage(String(e));}
  }
  function missingRequired(pairs:Array<[string,boolean]>):ValidationIssue[]{
    return pairs.filter(([id,present])=>isUserRequired(id,requirementOverrides)&&!present).map(([id])=>({id,label:FIELD_DEFINITION_BY_ID[id]?.label??id}));
  }
  function clearValidation(id:string){if(requiredFocusTargetRef.current===id)requiredFocusRequestRef.current++;setValidationErrors(v=>v.filter(x=>x!==id));}
  function invalidClass(id:string){return validationErrors.includes(id)?'validationFieldError':'';}
  const requiredFocusContext:RequiredFocusContext={sessionId:active?.session_id??null,generation:sessionLoadRequestRef.current,page:notebookPage,draftStep,draftPlanPage,draftZonePage,zoneId:quickZoneId,quickMode,evidenceId:evidenceCandidate?.candidate_id??null,decisionId:decisionCandidate?.candidate_id??null,tradeId:activeTrade?.metrics.trade_id??null,sessionReviewId:sessionReview?.review_id??null,reviewGeneration:reviewSelectionRequestRef.current};
  const requiredFocusContextRef=useRef(requiredFocusContext);
  requiredFocusContextRef.current=requiredFocusContext;
  useEffect(()=>()=>{requiredFocusRequestRef.current++;},[]);
  function jumpToRequiredField(id:string,preserveDecisionDraft=false){
    const request=++requiredFocusRequestRef.current;
    requiredFocusTargetRef.current=id;
    const route=quickValidationRoute(id,active?.status==='DRAFT',!!plan);
    // The shared router respects the actual Session/Plan lifecycle. Do not
    // override it for custom fields: a draft has no confirmed Execution/Review
    // pages, and a second route could navigate away from unsaved Quick inputs.
    const targetPage=route.notebookPage;
    if(targetPage!==null){
      if(preserveDecisionDraft&&targetPage==='PLAN'&&notebookPage==='DECISION')setNotebookPage('PLAN');
      else if(!navigateNotebookPage(targetPage))return;
    }
    // Quick renders one Zone at a time. A required field belonging to another
    // Zone cannot be focused until its canonical owner is selected.
    // Never guess an owner from an ambiguous concatenated ID or mutate data.
    const ownerZone=targetPage==='PLAN'?requiredQuickZoneOwner(id,plan?.candidates.map(c=>c.candidate_id)??[]):null;
    if(ownerZone)setQuickZoneId(ownerZone);
    if(route.draftStep!==null)setDraftStep(route.draftStep);
    if(route.draftPlanPage!==null)setDraftPlanPage(route.draftPlanPage);
    if(route.draftZonePage!==null)setDraftZonePage(route.draftZonePage);
    if(targetPage==='REVIEW')setShowSessionReview(true);
    const expected:RequiredFocusContext={...requiredFocusContext,page:targetPage??notebookPage,draftStep:route.draftStep??draftStep,draftPlanPage:route.draftPlanPage??draftPlanPage,draftZonePage:route.draftZonePage??draftZonePage,zoneId:ownerZone??quickZoneId,
      evidenceId:targetPage!==null&&targetPage!==notebookPage&&notebookPage==='EVIDENCE'?null:requiredFocusContext.evidenceId,
      decisionId:targetPage!==null&&targetPage!==notebookPage&&notebookPage==='DECISION'&&!preserveDecisionDraft?null:requiredFocusContext.decisionId};
    const focusVisible=(attempt:number)=>{
      if(!isCurrentRequiredFocus(request,requiredFocusRequestRef.current,expected,{...requiredFocusContextRef.current,generation:sessionLoadRequestRef.current,reviewGeneration:reviewSelectionRequestRef.current}))return;
      const candidates=[
        ...Array.from(document.querySelectorAll<HTMLElement>('[data-validation-id]')).filter(el=>el.dataset.validationId===id),
        ...Array.from(document.querySelectorAll<HTMLElement>('[id]')).filter(el=>el.id===id)
      ];
      const target=candidates.find(el=>el.getClientRects().length>0)??candidates.find(el=>{
        // Retained Quick pages can have matching field IDs while hidden.
        for(let container:HTMLElement|null=el;container;container=container.parentElement){
          if(container.hidden||window.getComputedStyle(container).display==='none')return false;
        }
        openRequiredFieldDisclosures(el);
        return el.getClientRects().length>0;
      });
      if(!target){
        if(attempt<12)window.setTimeout(()=>focusVisible(attempt+1),90);
        else setMessage(`Required field ${fieldText[id]?.label?.trim()||validationIssueLabels[id]||FIELD_DEFINITION_BY_ID[id]?.label||id} is still not visible in this view. Its validation is preserved; open the correct owner/stage before saving.`);
        return;
      }
      revealDestination(target,'center');
      requiredFieldControl(target)?.focus({preventScroll:true});
    };
    window.setTimeout(()=>focusVisible(0),90);
  }
  function blockMissing(issues:ValidationIssue[]){
    if(!issues.length){requiredFocusRequestRef.current++;setValidationErrors([]);return false;}
    const unique=issues.filter((issue,index,all)=>all.findIndex(x=>x.id===issue.id)===index);
    setValidationErrors(unique.map(x=>x.id));
    setValidationIssueLabels(v=>({...v,...Object.fromEntries(unique.map(x=>[x.id,x.label]))}));
    setMessage(`Missing required field${unique.length>1?'s':''}: ${unique.map(x=>fieldText[x.id]?.label?.trim()||x.label).join(', ')}.`);
    jumpToRequiredField(unique[0].id);
    return true;
  }
  async function refreshSafety(){try{setRuntimeReadiness(await localApi.runtimeReadiness());}catch(e){setMessage(String(e));}}
  async function refreshQuickShortcutReport(){
    try{
      const result=await invoke<{registered:boolean;error:string|null;trigger_count:number}>('quick_shortcut_report');
      setQuickShortcutReport(result);
    }catch(e){
      setQuickShortcutReport({registered:false,error:'Diagnostic unavailable: '+String(e),trigger_count:0});
    }
  }
  async function runBetaSelfTest(){
    try{
      setBetaSelfTestBusy(true);setBetaSelfTest(null);
      const r=await localApi.runBetaSelfTest();
      setBetaSelfTest(r);setMessage(r.passed?'Beta self-test passed.':'Beta self-test needs attention.');
    }catch(e){setMessage(String(e));setBetaSelfTest({passed:false,ran_at:new Date().toISOString(),schema_version:runtimeReadiness?.schema_version??0,steps:[String(e)],temporary_path:''});}
    finally{setBetaSelfTestBusy(false);}
  }
  async function refreshAnalytics(filter:JournalFilter=journalFilter,preserveLayout=false){
    if(!allowDecisionReviewLeave())return;
    const request=++analyticsRequestRef.current;
    const applied={...filter};
    setAppliedJournalFilter(applied);
    setAnalyticsLoading(true);setAnalyticsError('');setDecisionOnlyError('');
    // Fail closed: old filtered data must not remain visible during a new read.
    if(!preserveLayout){setJournalRows([]);setAnalytics(null);setMistakeSummary([]);setDecisionOnlyRows([]);setDecisionReasonRows([]);}
    setFilterCatalogRows([]);setFilterCatalogError('');
    const [tradeResult,decisionResult,catalogResult]=await Promise.allSettled([
      Promise.all([localApi.listJournalTrades(applied),localApi.getAnalyticsSummary(applied),localApi.listMistakeSummary(applied)]),
      Promise.all([localApi.listDecisionOnlyAnalytics(applied),localApi.listDecisionReasonAnalytics(applied)]),
      localApi.listJournalFilterCatalog(),
    ]);
    // Ignore responses from superseded filters, even when an older request fails.
    if(request!==analyticsRequestRef.current)return;
    if(tradeResult.status==='fulfilled'){
      const [rows,summary,mistakes]=tradeResult.value;
      setJournalRows(rows);setAnalytics(summary);setMistakeSummary(mistakes);
    }else{
      setJournalRows([]);setAnalytics(null);setMistakeSummary([]);
      setAnalyticsError('Trade analytics unavailable: '+String(tradeResult.reason));
    }
    if(catalogResult.status==='fulfilled'){setFilterCatalogRows(catalogResult.value);}else{setFilterCatalogError('Historical filter choices unavailable: '+String(catalogResult.reason));}
    if(decisionResult.status==='fulfilled'){
      const [decisions,reasons]=decisionResult.value;
      setDecisionOnlyRows(decisions);setDecisionReasonRows(reasons);
    }else{
      setDecisionOnlyRows([]);setDecisionReasonRows([]);
      setDecisionOnlyError('Decision-only records unavailable: '+String(decisionResult.reason));
    }
    setAnalyticsLoading(false);
  }
  function allowCustomEditorTransition(context:string):boolean{
    if(!allowCustomAdminLeave())return false;
    if(!hasUnsavedCustomEditors(dirtyCustomEditorsRef.current))return true;
    setMessage('Finish saving Custom Field answers or resolve their uncertain save outcome before '+context+'. Your current inputs have been retained.');
    return false;
  }
  const [setupNavigationRequest,setSetupNavigationRequest]=useState(0);
  useEffect(()=>{if(!showAnalysis||analyticsLoading||!setupNavigationRequest)return;const target=document.getElementById('setup-playbook-workspace');if(target){target.scrollIntoView({block:'start'});target.focus({preventScroll:true});setSetupNavigationRequest(0);}},[showAnalysis,analyticsLoading,setupNavigationRequest]);
  async function openAnalysis(destination:'analytics'|'setup'='analytics'){if(!allowCustomEditorTransition('opening Analyze'))return;setShowRoadmap(false);setShowSafety(false);setShowSettings(false);setAnalyticsMounted(true);setShowAnalysis(true);window.scrollTo(0,0);const scope=analyticsOpened.current?appliedJournalFilter:journalFilter;analyticsOpened.current=true;setAnalyticsReturn(null);analyticsReturnFocus.current=null;setSetupNavigationRequest(destination==='setup'?1:0);await refreshAnalytics(scope);}
  async function returnToAnalytics(){const target=analyticsReturn;if(!target||target.database!==(runtimeReadiness?.draft_namespace??'')||!allowCustomEditorTransition('returning to Analytics'))return;if(reviewSavingRef.current||fillSavingRef.current||stopSavingRef.current||fillHistoryVerifying||stopHistoryVerifying){setMessage('Finish the current save or verification before returning.');return;}if(unsavedEntryCapture()||unsavedManagementCapture()||unsavedReviewCapture()){setMessage('Finish or clear the unsaved Trade inputs before returning to Analytics.');return;}setShowRoadmap(false);setShowSafety(false);setShowSettings(false);setShowAnalysis(true);await refreshAnalytics(appliedJournalFilter,true);setAnalyticsReturn(null);window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{window.scrollTo(0,target.top);if(analyticsReturnFocus.current?.isConnected)analyticsReturnFocus.current.focus({preventScroll:true});analyticsReturnFocus.current=null;}));}
  function patchJournalFilter(p:Partial<JournalFilter>){if(!allowDecisionReviewLeave())return;setJournalFilter(v=>({...v,...p}));}
  function unsavedEntryCapture():boolean{
    return !!pendingTradeDecision&&(multiEntry!==null||hasUnsavedEntryInputs({
      entryPrice,stopPrice,quantity:tradeQty,target:plannedTarget,
      commission:entryCommissionInput,fees:entryFeesInput,orderType:entryOrderType,
    }));
  }
  function unsavedManagementCapture():boolean{
    return !!activeTrade&&hasUnsavedManagementInputs({
      fillPrice,fillQuantity:fillQty,fillReason,
      fillCommission:fillCommissionInput,fillFees:fillFeesInput,orderType:fillOrderType,
      newStop,stopReason,
    });
  }
  function unsavedReviewCapture():boolean{
    return !!activeTrade&&activeTrade.metrics.status==='CLOSED'
      &&reviewOwnerTradeId===activeTrade.metrics.trade_id
      &&reviewVerifiedTradeId===activeTrade.metrics.trade_id
      &&!isCompletedReviewForTrade(tradeReview,reviewOwnerTradeId,activeTrade.metrics.trade_id)
      &&hasUnsavedReviewChanges({
        decisionQuality:reviewDecisionQuality,executionQuality:reviewExecutionQuality,
        managementQuality:reviewManagementQuality,exitReason:reviewExitReason,
        exitNote:reviewExitNote,emotionAffected,psychologyState:psychState,
        psychologyIntensity:psychIntensity,psychologyStage:psychStage,
        mistakes:reviewMistakes,note:reviewNote,ruleViolationReported,
        violatedRuleIds,ruleNote,
      },tradeReview,tradeRuleCheck);
  }
  function resetManagementCapture(){
    setFillLegId('');setStopLegId('');legFillCapture.current=null;
    setFillAction('EXIT');setFillPrice(null);setFillQty(1);setFillReason('');
    setFillOrderType('');setFillCommissionInput('');setFillFeesInput('');
    setNewStop(null);setStopReason('');
  }
  function confirmDiscardUnsavedTradeCapture(context:string,includeEntry=true):boolean{
    if(!allowCustomEditorTransition('switching '+context))return false;
    if(includeEntry&&(tradeOpeningRef.current||entryHistoryVerifying)){setMessage('Finish entry save or verification before switching '+context+'.');return false;}
    if(hasUncertainWrite(fillSaveUncertainTradeId,activeTrade?.metrics.trade_id)||hasUncertainWrite(stopSaveUncertainTradeId,activeTrade?.metrics.trade_id)||(includeEntry&&hasUncertainWrite(entryOutcomeUncertainDecisionId,pendingTradeDecision?.decision_id))){
      setMessage('Resolve the UNKNOWN execution write in its original history before switching '+context+'.');return false;
    }
    if(reviewSavingRef.current||fillSavingRef.current||stopSavingRef.current||fillHistoryVerifying||stopHistoryVerifying){
      setMessage('A trade/Review save is still in progress. Finish it before switching '+context+'.');return false;
    }
    const parts:string[]=[];
    if(includeEntry&&unsavedEntryCapture())parts.push('unsubmitted entry price / stop / quantity / target / costs');
    if(unsavedManagementCapture())parts.push('unsubmitted fill or stop change');
    if(unsavedReviewCapture())parts.push('unsaved Review or rule answers');
    if(!parts.length)return true;
    return window.confirm('Switch '+context+'? The following UNSAVED inputs will be discarded: '+parts.join('; ')+'. Previously saved Decision, execution, risk and Review history will NOT be deleted. Continue?');
  }

  async function loadActive(s:SessionSummary, requestedTradeId?:string, fromAnalytics=false){
    if(!allowCustomAdminLeave())return;
    // A Recent session click is also navigation. Re-selecting the current session
    // must exit Roadmap/Analytics/Safety/Settings WITHOUT reloading or discarding drafts.
    if(s.session_id===active?.session_id && !requestedTradeId){
      setShowRoadmap(false);setShowAnalysis(false);setShowSafety(false);setShowSettings(false);
      window.scrollTo(0,0);
      return;
    }
    if(s.session_id===active?.session_id && requestedTradeId){
      if((fromAnalytics?findJournalTradeTarget:findClosedReviewTarget)(s.session_id,requestedTradeId,sessionTrades)){
        setShowRoadmap(false);setShowAnalysis(false);setShowSafety(false);setShowSettings(false);
        window.scrollTo(0,0);
        setRequestedReviewTarget({sessionId:s.session_id,tradeId:requestedTradeId,fromAnalytics});
      }else setMessage('The selected pending Review trade could not be verified in this session. Refresh the backlog.');
      return;
    }
    // Selecting the same Draft in the sidebar is not permission to discard
    // uncommitted Plan/Zone edits by reloading the last persisted draft.
    if(shouldKeepUnsavedActiveDraft(active?.session_id??null,s.session_id,active?.status??null,draftDirty,requestedTradeId)){
      setMessage('This Draft has unsaved Plan/Zone changes. Save the Draft before reloading it.');
      return;
    }
    if(active?.session_id!==s.session_id&&!allowCustomEditorTransition('switching sessions')){
      setMessage('Session switch cancelled. Save your unfinished Custom Field values first.');
      return;
    }
    if(draftDirty && active?.status==='DRAFT' && active.session_id!==s.session_id && !window.confirm('Current draft has unsaved changes. Switch sessions?'))return;
    if(active?.session_id!==s.session_id){
      if(evidenceCandidate&&!confirmCloseEvidenceEditor())return;
      if(decisionCandidate&&!confirmCloseDecisionEditor())return;
      if(!confirmDiscardUnsavedTradeCapture('sessions'))return;
      if(!allowSessionReviewSwitch())return;
      resetSessionReviewOwner();
      // Invalidate any in-flight Review fetch before changing the session owner.
      reviewSelectionRequestRef.current++;
      setRequestedReviewTarget(null);
      applyReview(null,null);applyRuleCheck(null);setReviewVerifiedTradeId(null);setReviewFeedback('');
      resetManagementCapture();
      setEntryPrice(null);setStopPrice(null);setTradeQty(1);setPlannedTarget(null);
      setEvidenceCandidate(null);setSelectedEvidenceIds([]);setEvidenceStances({});setAbsentEvidence([]);setSavedEvidenceIds([]);
      setEvidenceSaved(false);setEvidencePrice(null);setEvidenceDirection('');setEvidenceNote('');setEvidenceFeedback('');
      setNotebookPage('PLAN');setNotebookMaxPage(0);setDecisionCandidate(null);setPendingDecisionPage(null);setPendingDirectEvidenceZone(null);setDecisionClosePrompt(false);setQuickZoneId('');setHistoryOnlyZoneId(null);historyReadRequestRef.current++;setHistoryOnlyError('');setHistoryOnlyLoading(false);setPendingTradeDecision(null);setActiveTrade(null);setCandidateDecisions({});setEntryOrderType('');setEntryCommissionInput('');setEntryFeesInput('');setFillOrderType('');setFillCommissionInput('');setFillFeesInput('');
    }
    // Close overlay pages ONLY after all unsaved-input leave guards accept the switch.
    // Previously, the Session loaded while Roadmap stayed visible (invisible navigation).
    setShowRoadmap(false);setShowAnalysis(false);setShowSafety(false);setShowSettings(false);
    window.scrollTo(0,0);
    const loadRequest=++sessionLoadRequestRef.current;
    const stillCurrent=()=>isCurrentSessionLoad(loadRequest,sessionLoadRequestRef.current);
    setShowDraftSetup(false);setValidationErrors([]);
    setReviewQueue(null);setActive(s);rememberOpenedSession(s.session_id);
    if(s.status==='DRAFT'){
      setPlan(null);setTimeline([]);setConsistency(null);setSessionTrades([]);
      resetSessionInputState();setDraftDirty(false);
      setDate(s.session_date);
      setInstrument(s.instrument_symbol);
      setEnvironment(s.environment as 'REAL'|'DEMO'|'FORWARD_TEST');
      try {
        const raw=await localApi.getInitialPlanDraft(s.session_id);
        if(!stillCurrent())return;
        if(raw) {
          const d=JSON.parse(raw) as {version:number;step:number;bias:typeof bias;mainScenario:string;altScenario:string;preSessionState:string;preSessionStateIntensity:number|null;candidates:CandidateDraftInput[]};
          if(d.version!==1||!Array.isArray(d.candidates)) throw new Error('Unsupported or corrupt draft');
          setBias(d.bias);setMainScenario(d.mainScenario??'');setAltScenario(d.altScenario??'');
          setPreSessionState(d.preSessionState??'');setPreSessionStateIntensity(d.preSessionStateIntensity??null);
          setCandidates(d.candidates);setDraftZonePage(0);setDraftPlanPage(0);setDraftStep(Number.isInteger(d.step)&&d.step>=1&&d.step<=3?d.step:1);
        } else setDraftStep(1);
      } catch(e) { if(stillCurrent())setMessage('Could not restore draft fields: '+String(e)); }
      return;
    }
    try{
      const p=await localApi.getCurrentPlan(s.session_id);
      if(!stillCurrent())return;
      setPlan(p);
      const loadedTimeline=await localApi.listPlanTimeline(s.session_id);
      if(!stillCurrent())return;
      setTimeline(loadedTimeline);
      const loadedConsistency=await localApi.checkPlanConsistency(s.session_id);
      if(!stillCurrent())return;
      setConsistency(loadedConsistency);
      const restoredTrades=await localApi.listSessionTrades(s.session_id);
      if(!stillCurrent())return;
      setSessionTrades(restoredTrades);
      if(requestedTradeId){
        if((fromAnalytics?findJournalTradeTarget:findClosedReviewTarget)(s.session_id,requestedTradeId,restoredTrades)){
          setRequestedReviewTarget({sessionId:s.session_id,tradeId:requestedTradeId,fromAnalytics});
        }else setMessage('The selected pending Review trade is no longer a verified closed trade in this session. Refresh the backlog.');
      }
      // Quick page access is a view state, not evidence that earlier steps were incomplete.
      // Allow return to recorded trades and review after a full application restart.
      if(restoredTrades.length>0)setNotebookMaxPage(v=>Math.max(v,4));
      // Restore persisted Decision history independently of the plan/trade load.
      // Do not infer whether an earlier TRADE decision has an execution:
      // that requires an explicit decision_id-to-trade association.
      try{
        const histories=await Promise.all(p.candidates.map(async c=>[c.candidate_id,await localApi.listCandidateDecisions(c.candidate_id)] as const));
        if(!stillCurrent())return;
        setCandidateDecisions(Object.fromEntries(histories));
        if(histories.some(([,rows])=>rows.length>0))setNotebookMaxPage(v=>Math.max(v,2));
      }catch(e){if(stillCurrent()){setCandidateDecisions({});setMessage('Session loaded, but Decision history could not refresh: '+String(e));}}
    }catch(e){
      if(!stillCurrent())return;
      setPlan(null);setTimeline([]);setConsistency(null);setSessionTrades([]);
      setMessage(`Could not load the confirmed plan for this ${s.status.toLowerCase()} session: ${String(e)}`);
    }
  }
  // Open the exact persisted trade only after its session and trade list are loaded.
  // This must never carry a selected trade across sessions or bypass existing
  // unsaved-input and Review-verification guards in openTradeDetail.
  useEffect(()=>{
    if(!requestedReviewTarget||active?.session_id!==requestedReviewTarget.sessionId)return;
    const target=(requestedReviewTarget.fromAnalytics?findJournalTradeTarget:findClosedReviewTarget)(requestedReviewTarget.sessionId,requestedReviewTarget.tradeId,sessionTrades);
    if(!target)return;
    setRequestedReviewTarget(null);
    void openTradeDetail(target,!requestedReviewTarget.fromAnalytics);
  },[requestedReviewTarget,active?.session_id,sessionTrades]);

  async function refreshPlan(){
    if(!active)return;
    const sessionId=active.session_id;
    const p=await localApi.getCurrentPlan(sessionId);
    if(activeSessionIdRef.current!==sessionId)return;
    setPlan(p);
    // Confirmation changes the persisted Session status. Refresh the canonical
    // row BEFORE secondary timeline/trade reads, so a later ancillary failure
    // cannot leave Quick navigation incorrectly believing this is still DRAFT.
    const sessionsFromStorage=await localApi.listSessions();
    if(activeSessionIdRef.current!==sessionId)return;
    setSessions(sessionsFromStorage);
    setActive(current=>reconcileActiveSession(current,sessionsFromStorage,sessionId));
    if(!sessionsFromStorage.some(session=>session.session_id===sessionId))
      setMessage('Plan data refreshed, but the active Session could not be found in saved Sessions. Reopen the session to verify its status.');
    const timeline=await localApi.listPlanTimeline(sessionId);
    if(activeSessionIdRef.current!==sessionId)return;
    setTimeline(timeline);
    const currentConsistency=await localApi.checkPlanConsistency(sessionId);
    if(activeSessionIdRef.current!==sessionId)return;
    setConsistency(currentConsistency);
    const trades=await localApi.listSessionTrades(sessionId);
    if(activeSessionIdRef.current!==sessionId)return;
    setSessionTrades(trades);
  }
  async function start(){
    if(!allowSessionReviewSwitch())return;
    resetSessionReviewOwner();
    // Invalidate a prior Session reopen before committing to a new Draft.
    const loadRequest=++sessionLoadRequestRef.current;
    try{const s=await localApi.createDraftSession({session_date:date,instrument_symbol:instrument,environment}); if(loadRequest!==sessionLoadRequestRef.current)return; setActive(s); rememberOpenedSession(s.session_id); setPlan(null); setDraftDirty(false); setDraftStep(1); setMessage('Draft session created. Build the initial plan, then confirm it.'); await refresh();}
    catch(e){setMessage(String(e));}
  }

  async function saveAndAdvanceDraft(nextStep:number){
    if(!active||active.status!=='DRAFT'||draftSaveInFlightRef.current)return;
    const requestedGeneration=sessionLoadRequestRef.current;
    const saveSessionId=active.session_id;
    const stillCurrent=()=>isCurrentSessionLoad(requestedGeneration,sessionLoadRequestRef.current);
    draftSaveInFlightRef.current=true;setDraftBusy(true);
    setDraftSaveFeedback('');
    try {
      await localApi.saveInitialPlanDraft(saveSessionId,{
        version:1,step:nextStep,bias,mainScenario,altScenario,preSessionState,preSessionStateIntensity,candidates
      });
      if(!stillCurrent())return; // Previous Session save must not advance new Session's draft.
      setDraftStep(nextStep);setDraftDirty(false);
      setMessage('Draft saved to local database.');
      setDraftSaveFeedback('Draft saved successfully. You can safely continue; the initial plan is not yet confirmed.');
    }catch(e){if(stillCurrent()){setMessage('Draft not saved: '+String(e));setDraftSaveFeedback('Draft was NOT saved. Review the error in the header before retrying.');}}
    finally{draftSaveInFlightRef.current=false;setDraftBusy(false);}
  }

  async function saveDraftSessionSetup(){
    if(!active||active.status!=='DRAFT'||draftSetupSavingRef.current)return;
    const requestedGeneration=sessionLoadRequestRef.current;
    const saveSessionId=active.session_id;
    const stillCurrent=()=>isCurrentSessionLoad(requestedGeneration,sessionLoadRequestRef.current);
    draftSetupSavingRef.current=true;setDraftSetupSaving(true);setDraftSetupFeedback('Saving session settings…');
    try{
      const saved=await localApi.updateDraftSession({session_id:saveSessionId,session_date:date,instrument_symbol:instrument,environment});
      if(!stillCurrent())return; // Do not switch the user back after a delayed old-Session write.
      setActive(saved);setShowDraftSetup(false);setDraftStep(1);setMessage('Draft session setup updated.');
      setDraftSetupFeedback('Session settings saved.');
      try{await refresh();}catch(e){if(stillCurrent())setMessage('Settings saved, but list refresh failed: '+String(e));}
    }catch(e){if(stillCurrent()){setMessage(String(e));setDraftSetupFeedback('Save not confirmed. Inspect session settings before retrying.');}}
    finally{draftSetupSavingRef.current=false;setDraftSetupSaving(false);}
  }

  function beginEditDraftSetup(){
    if(!active||active.status!=='DRAFT')return;
    setDate(active.session_date);
    setInstrument(active.instrument_symbol);
    setEnvironment(active.environment as 'REAL'|'DEMO'|'FORWARD_TEST');
    setShowDraftSetup(true);
  }

  function resetSessionInputState(){
    setDate(sydneyToday());
    setBias('MIXED');
    setMainScenario('');
    setAltScenario('');
    setPreSessionState('');
    setPreSessionStateIntensity(null);
    setCandidates([emptyCandidate()]);

    setShowPlanUpdate(false);
    setNewBias('');
    setPlanReason('');
    setPlanEvidence('');
    setEditing(null);
    setEditIntent('LONG');
    setEditFrom(null);
    setEditTo(null);
    setEditSingle(null);
    setEditReason('');
    setEditSourceRows([]);

    setShowLiveCandidate(false);
    setLiveCandidate(emptyCandidate('DURING_SESSION'));
    setLiveCandidateReason('');
    setLiveCandidateEvidence('');

    setEvidenceCandidate(null);
    
    setEvidenceDirection('');
    setEvidencePrice(null);
    setEvidenceNote('');
    setCandidateEvidence({});

    setDecisionCandidate(null);setPendingDirectEvidenceZone(null);
    setDecisionType('TRADE');
    setDecisionDirection('');
    setDecisionInitialType('TRADE');
    setDecisionReason('');
    setDecisionNote('');
    setDecisionQuality('');
    setMismatchReason('');
    setCandidateDecisions({});setHistoryOnlyZoneId(null);historyReadRequestRef.current++;setHistoryOnlyError('');setHistoryOnlyLoading(false);
    setPendingTradeDecision(null);

    setEntryPrice(null);
    setStopPrice(null);
    setTradeQty(1);
    setPlannedTarget(null);
    setEntryOrderType('');setEntryCommissionInput('');setEntryFeesInput('');
    setActiveTrade(null);
    setSessionTrades([]);
    setFillAction('EXIT');
    setFillPrice(null);
    setFillQty(1);
    setFillReason('');
    setFillOrderType('');setFillCommissionInput('');setFillFeesInput('');
    setNewStop(null);
    setStopReason('');

    reviewSelectionRequestRef.current++;
    setReviewVerifiedTradeId(null);
    setReviewOwnerTradeId(null);setReviewFeedback('');
    setTradeReview(null);
    setReviewDecisionQuality('');
    setReviewExecutionQuality('');
    setReviewManagementQuality('');
    setReviewExitReason('');
    setReviewExitNote('');
    setEmotionAffected(null);
    setPsychState('');
    setPsychIntensity(null);
    setPsychStage('');
    setReviewMistakes([]);
    setReviewNote('');
    setTradeRuleCheck(null);
    setRuleViolationReported(null);
    setViolatedRuleIds([]);
    setRuleNote('');

    resetSessionReviewOwner();
    setSrWentWell('');
    setSrWentPoorly('');
    setSrBestDecision('');
    setSrBiggestMistake('');
    setSrMarketLearning('');
    setSrNextImprovement('');
    setSrOverall('');
    setSrPlanQuality('');
    setSrDiscipline('');

    setValidationErrors([]);
  }

  function newSession(){
    if(!allowCustomEditorTransition('starting another session')){
      setMessage('New Session cancelled. Save your unfinished Custom Fields first.');
      return;
    }
    if(draftDirty && !window.confirm('Current draft has unsaved changes. Leave without saving?'))return;
    if(evidenceCandidate&&!confirmCloseEvidenceEditor())return;
    if(decisionCandidate&&!confirmCloseDecisionEditor())return;
    if(!confirmDiscardUnsavedTradeCapture('to a new session'))return;
    if(!allowSessionReviewSwitch())return;
    resetSessionReviewOwner();
    sessionLoadRequestRef.current++;
    setShowAnalysis(false);setShowSafety(false);setShowSettings(false);setShowDraftSetup(false);
    setActive(null);setPlan(null);setTimeline([]);setConsistency(null);
    resetSessionInputState();setDraftDirty(false);setDraftStep(1);
    setMessage('Ready to start a new session.');
  }

  function patchCandidate(i:number,patch:Partial<CandidateDraftInput>){setDraftDirty(true);setCandidates(v=>v.map((c,n)=>n===i?{...c,...patch}:c));}
  function toggleSource(i:number,sourceId:string){setDraftDirty(true);setCandidates(v=>v.map((c,n)=>{if(n!==i)return c; const has=c.sources.some(s=>s.source_type_id===sourceId); return {...c,sources:has?c.sources.filter(s=>s.source_type_id!==sourceId):[...c.sources,{source_type_id:sourceId}]};}));}
  function toggleLiveSource(sourceId:string){setLiveCandidate(c=>{const has=c.sources.some(s=>s.source_type_id===sourceId);return {...c,sources:has?c.sources.filter(s=>s.source_type_id!==sourceId):[...c.sources,{source_type_id:sourceId}]};});}

  async function confirm(){
    if(!active||active.status!=='DRAFT'){setMessage('Initial plan can only be confirmed for a draft session.');return;}
    if(confirmingPlanRef.current||!allowCustomEditorTransition('confirming the plan'))return;
    const confirmGeneration=sessionLoadRequestRef.current;
    const confirmSessionId=active.session_id;
    const stillCurrent=()=>isCurrentSessionLoad(confirmGeneration,sessionLoadRequestRef.current);
    confirmingPlanRef.current=true;setConfirmingPlan(true);
    try {
    // Drafts remain freely editable. Only confirmed plans require persisted custom Session values.
    try{
      const [sessionMissing,planMissing]=await Promise.all([
        missingRequiredCustomValues(localApi,'session',confirmSessionId),
        missingRequiredCustomValues(localApi,'premarket-plan',confirmSessionId),
      ]);
      if(!stillCurrent())return; // Never focus the prior Session's required fields.
      if(sessionMissing.length||planMissing.length){
        setValidationErrors([...sessionMissing.map(x=>customFieldFocusId('session',active.session_id,x.fieldId)),...planMissing.map(x=>customFieldFocusId('premarket-plan',active.session_id,x.fieldId))]);
        setValidationIssueLabels(v=>({...v,...Object.fromEntries([...sessionMissing.map(x=>[customFieldFocusId('session',active.session_id,x.fieldId),x.label]),...planMissing.map(x=>[customFieldFocusId('premarket-plan',active.session_id,x.fieldId),x.label])])}));
        const first=sessionMissing[0]??planMissing[0];
        const stage=sessionMissing.length?'session':'premarket-plan';
        setMessage('Save required custom fields before confirming: '+[
          ...sessionMissing.map(x=>'Session: '+x.label),
          ...planMissing.map(x=>'Pre-market plan: '+x.label),
        ].join(', ')+'.');
        jumpToRequiredField(customFieldFocusId(stage,active.session_id,first.fieldId));
        return;
      }
    }catch(e){if(stillCurrent())setMessage('Plan not confirmed: could not verify required Session custom fields. '+String(e));return;}
    const configuredLabel=(id:string,fallback:string)=>fieldText[id]?.label?.trim()||fallback;
    const missing=missingRequired([
      ['plan.mainScenario',!!mainScenario.trim()],
      ['plan.alternativeScenario',!!altScenario.trim()],
      ['plan.preSessionState',!!preSessionState.trim()],
      ['plan.preSessionStateIntensity',preSessionStateIntensity!=null],
    ]).map(issue=>({...issue,label:configuredLabel(issue.id,issue.label)}));
    candidates.forEach((candidate,index)=>{
      const suffix=candidates.length>1?` (zone ${index+1})`:'';
      missing.push(...zoneRequiredIssues(candidate,`candidate-${index}`,requirementOverrides,suffix).map(issue=>({
        ...issue,
        label:configuredLabel('candidate.'+issue.id.split('.').pop(),issue.label.replace(suffix,''))+suffix,
      })));
    });
    if(missing.length){
      // Render the missing fields before scrolling to them; hidden steps cannot be focused.
      const first=missing[0];
      if(first.id.startsWith('candidate-')){
        const zoneIndex=Number(first.id.match(/^candidate-(\d+)/)?.[1]??0);
        setDraftStep(2);setDraftZonePage(Number.isFinite(zoneIndex)?zoneIndex:0);
      }else{
        setDraftStep(1);setDraftPlanPage(first.id==='plan.mainScenario'||first.id==='plan.alternativeScenario'?1:0);
      }
      blockMissing(missing);
      return;
    }
    const badZone=candidates.findIndex(c=>zoneRangeOrderIssue(c)!==null);
    if(badZone>=0){const c=candidates[badZone];setDraftStep(2);setDraftZonePage(badZone);setValidationErrors([`candidate-${badZone}.priceFrom`,`candidate-${badZone}.priceTo`]);setMessage(`Zone ${badZone+1} (${c.label||'Unnamed'}): ${zoneRangeOrderIssue(c)} Correct the highlighted range before confirming.`);window.setTimeout(()=>{const node=document.querySelector<HTMLElement>(`[data-validation-id="candidate-${badZone}.priceFrom"]`);revealDestination(node,'center');node?.querySelector<HTMLElement>('input')?.focus({preventScroll:true});},120);return;}
    if(!stillCurrent())return; // Selection changed during validation; do not confirm another Session.
    setValidationErrors([]);
    try{
      await localApi.confirmInitialPlan({session_id:confirmSessionId,initial_bias:bias,main_scenario:mainScenario||null,alternative_scenario:altScenario||null,expected_context:[],things_not_to_do:[],pre_session_state:preSessionState||null,pre_session_state_intensity:preSessionStateIntensity,candidates:candidates.map(cleanCandidate)});
      if(!stillCurrent())return; // Confirmed old Session; do not touch new Session UI.
      setMessage('Initial plan confirmed and locked into immutable history.'); await refreshPlan();
    }catch(e){if(stillCurrent())setMessage(String(e));}
    } finally {
      confirmingPlanRef.current=false;setConfirmingPlan(false);
    }
  }

  async function savePlanUpdate(){
    if(!active||!plan||planRevisionSavingRef.current)return;
    const issues:ValidationIssue[]=[...(!planReason.trim()?[{id:'planRevision.reason',label:'Reason for changing the plan'}]:[]),...planRevisionEvidenceIssues(requirementOverrides,planEvidence)];
    if(blockMissing(issues)){setPlanRevisionFeedback('Complete all highlighted required revision fields.');return;}
    planRevisionSavingRef.current=true;setPlanRevisionSaving(true);setPlanRevisionFeedback('Saving revision…');
    try{
      await localApi.createPlanRevision({session_id:active.session_id,initial_bias:newBias||null,why_changed:planReason,change_type:'MARKET_VIEW_UPDATE',new_evidence_summary:planEvidence||null});
      setShowPlanUpdate(false); setPlanReason('');setPlanEvidence('');setNewBias('');
      setMessage('New plan revision saved. Original plan remains unchanged.');setPlanRevisionFeedback('Revision saved.');
      try{await refreshPlan();}catch(e){setMessage('Revision saved, but plan history refresh failed: '+String(e));}
    }catch(e){setMessage(String(e));setPlanRevisionFeedback('Revision save not confirmed. Inspect plan history before retrying.');}
    finally{planRevisionSavingRef.current=false;setPlanRevisionSaving(false);}
  }

  function beginCandidateEdit(c:CurrentCandidate){setEditing(c);setEditIntent(c.directional_intent);setEditFrom(c.price_from??null);setEditTo(c.price_to??null);setEditSingle(c.reference_price??null);setEditReason('');setEditSourceRows(c.source_details??c.source_type_ids.map(source_type_id=>({source_type_id})));}
  function toggleEditSource(id:string){setEditSourceRows(v=>v.some(x=>x.source_type_id===id)?v.filter(x=>x.source_type_id!==id):[...v,{source_type_id:id}]);}
  async function saveCandidateRevision(){
    if(!editing||zoneRevisionSavingRef.current)return;
    if(blockMissing(!editReason.trim()?[{id:'zoneRevision.reason',label:'Reason for revision'}]:[])){setZoneRevisionFeedback('Complete highlighted required fields.');return;}
    zoneRevisionSavingRef.current=true;setZoneRevisionSaving(true);setZoneRevisionFeedback('Saving zone revision…');
    try{
      await localApi.reviseCandidate({candidate_id:editing.candidate_id,directional_intent:editIntent,trend_relationship:editing.trend_relationship??null,price_mode:editing.price_mode,price_from:editFrom,price_to:editTo,reference_price:editSingle,required_conditions:editing.required_conditions,invalidation_conditions:editing.invalidation_conditions,notes:editing.notes??null,change_type:'UPDATE',change_reason:editReason,sources:editSourceRows});
      setEditing(null);setMessage('Zone revision saved without overwriting the original.');setZoneRevisionFeedback('Zone revision saved.');
      try{await refreshPlan();}catch(e){setMessage('Revision saved, but plan refresh failed: '+String(e));}
    }catch(e){setMessage(String(e));setZoneRevisionFeedback('Revision not confirmed. Inspect zone history before retrying.');}
    finally{zoneRevisionSavingRef.current=false;setZoneRevisionSaving(false);}
  }

  async function setStatus(c:CurrentCandidate,status:string){
    if(zoneStatusSavingRef.current)return;
    let reason:string|null=null;
    if(['INVALIDATED','CANCELLED','EXPIRED'].includes(status))reason=window.prompt('Reason (optional)')||null;
    zoneStatusSavingRef.current=true;setZoneStatusSavingId(c.candidate_id);setZoneStatusFeedbackId(c.candidate_id);setZoneStatusFeedback('Saving zone status…');
    try{
      await localApi.addCandidateStatus(c.candidate_id,status,reason);
      setMessage(`${c.label||'Zone'} → ${status}`);setZoneStatusFeedback('Zone status saved: '+status+'.');
      try{await refreshPlan();}catch(e){setMessage('Status saved, but plan refresh failed: '+String(e));}
    }catch(e){setMessage(String(e));setZoneStatusFeedback('Status not confirmed. Inspect zone timeline before retrying.');}
    finally{zoneStatusSavingRef.current=false;setZoneStatusSavingId(null);}
  }

  async function addLiveZone(){
    if(!active||liveZoneSavingRef.current)return;
    const missingLiveZone:ValidationIssue[]=[
      ...(!liveCandidateReason.trim()?[{id:'liveZone.reason',label:'Reason for adding this zone'}]:[]),
      ...planRevisionEvidenceIssues(requirementOverrides,liveCandidateEvidence),
      ...zoneRequiredIssues(liveCandidate,'liveCandidate',requirementOverrides),
    ];
    if(blockMissing(missingLiveZone)){setLiveZoneFeedback('Complete all highlighted required fields.');return;}
    const rangeIssue=zoneRangeOrderIssue(liveCandidate);
    if(rangeIssue){
      setValidationErrors(['liveCandidate.priceFrom','liveCandidate.priceTo']);
      setValidationIssueLabels(v=>({...v,'liveCandidate.priceFrom':'Valid range start','liveCandidate.priceTo':'Valid range end'}));
      setMessage(rangeIssue);
      setLiveZoneFeedback(rangeIssue);
      jumpToRequiredField('liveCandidate.priceFrom');
      return;
    }
    liveZoneSavingRef.current=true;setLiveZoneSaving(true);setLiveZoneFeedback('Adding new zone…');
    try{
      await localApi.addLiveCandidate({session_id:active.session_id,why_changed:liveCandidateReason,new_evidence_summary:liveCandidateEvidence||null,candidate:cleanCandidate(liveCandidate)});
      setLiveCandidate(emptyCandidate('DURING_SESSION'));setLiveCandidateReason('');setLiveCandidateEvidence('');setShowLiveCandidate(false);
      setMessage('New live zone added through a new immutable plan revision.');setLiveZoneFeedback('New zone saved.');
      try{await refreshPlan();}catch(e){setMessage('Zone saved, but plan refresh failed: '+String(e));}
    }catch(e){setMessage(String(e));setLiveZoneFeedback('Zone not confirmed. Inspect plan timeline before retrying.');}
    finally{liveZoneSavingRef.current=false;setLiveZoneSaving(false);}
  }

  function confirmCloseEvidenceEditor():boolean{
    if(evidenceSavingRef.current){
      setEvidenceFeedback('Evidence save is still in progress. Finish it before changing the Zone or Session.');return false;
    }
    if(evidenceCandidate&&hasUncertainWrite(evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)){
      setEvidenceFeedback('Evidence save outcome UNKNOWN. Verify its original Zone history before leaving.');return false;
    }
    if(evidenceCandidate&&hasUnsavedEvidenceDraft({
      selectedIds:selectedEvidenceIds,stances:evidenceStances,direction:evidenceDirection,
      price:evidencePrice,note:evidenceNote,acknowledgedSaved:evidenceSaved,
    })){
      // Installed Windows WebView may suppress native confirm dialogs.
      // Never discard a real observed batch unless the user explicitly chooses
      // the destructive action in the app-owned visible confirmation.
      setNotebookPage('EVIDENCE');setEvidenceClosePrompt(true);
      setEvidenceFeedback('You have UNSAVED Evidence. Choose Keep editing or Discard and close below.');
      window.requestAnimationFrame(()=>revealDestination(document.getElementById('evidence-close-confirmation')));
      return false;
    }
    return true;
  }
  function discardEvidenceEditorDraft():boolean{
    if(evidenceSavingRef.current||(evidenceCandidate&&hasUncertainWrite(evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id))){
      setEvidenceFeedback('Cannot close: Evidence save is running or its outcome is UNKNOWN. Verify saved history first.');
      return false;
    }
    setPendingEvidencePage(null);setEvidenceClosePrompt(false);
    setEvidenceCandidate(null);setSelectedEvidenceIds([]);setEvidenceStances({});setAbsentEvidence([]);
    setSavedEvidenceIds([]);setEvidenceSaved(false);setEvidenceDirection('');
    setEvidencePrice(null);setEvidenceNote('');setEvidenceFeedback('');
    return true;
  }
  function closeEvidenceEditor():boolean{
    if(!confirmCloseEvidenceEditor())return false;
    return discardEvidenceEditorDraft();
  }
  function revealZoneEditor(id:string,zoneId:string){
    const owner=active?.session_id,generation=sessionLoadRequestRef.current;
    window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{
      if(!owner||activeSessionIdRef.current!==owner||sessionLoadRequestRef.current!==generation)return;
      const node=document.getElementById(id);
      if(node?.dataset.zoneId!==zoneId||!node.getClientRects().length)return;
      revealDestination(node,'start');
      if(!node.contains(document.activeElement))node.focus({preventScroll:true});
    }));
  }
  function openQuickZones(){
    if(!active)return;
    if(active.status==='DRAFT'){
      if(!draftBusy&&!showDraftSetup&&!draftSetupSaving&&!confirmingPlan)void saveAndAdvanceDraft(2);
      return;
    }
    if(!plan||!navigateNotebookPage('PLAN'))return;
    const owner=active.session_id,generation=sessionLoadRequestRef.current;
    window.requestAnimationFrame(()=>{
      if(activeSessionIdRef.current!==owner||sessionLoadRequestRef.current!==generation)return;
      const panel=document.getElementById('journal-zone-actions');
      revealDestination(panel);
    });
  }
  function continueQuickEntry(){
    if(!pendingTradeDecision||tradeOpening||!navigateNotebookPage('EXECUTION'))return;
    focusQuickEntryInput(pendingTradeDecision.decision_id);
  }
  function goToNotebookPage(page:'PLAN'|'EVIDENCE'|'DECISION'|'EXECUTION'|'REVIEW'){
    setNotebookPage(page);
    setNotebookMaxPage(v=>Math.max(v,['PLAN','EVIDENCE','DECISION','EXECUTION','REVIEW'].indexOf(page)));
    window.scrollTo({top:0,behavior:'auto'});
  }
  function navigateNotebookPage(page:'PLAN'|'EVIDENCE'|'DECISION'|'EXECUTION'|'REVIEW'):boolean{
    if(page===notebookPage)return true;
    if(!allowDecisionReviewLeave())return false;
    // Native confirm dialogs are not a reliable visible navigation gate on every
    // installed Windows WebView. Ask inside the app; never reset the draft here.
    if(notebookPage==='EVIDENCE'&&evidenceCandidate){
      if(evidenceSavingRef.current||hasUncertainWrite(evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)){
        setEvidenceFeedback('Finish or verify the Evidence save before switching pages.');return false;
      }
      if(shouldPromptEvidencePageLeave(notebookPage,page,!!evidenceCandidate,{
        selectedIds:selectedEvidenceIds,stances:evidenceStances,direction:evidenceDirection,
        price:evidencePrice,note:evidenceNote,acknowledgedSaved:evidenceSaved,
      })){
        setPendingEvidencePage(page);
        window.requestAnimationFrame(()=>revealDestination(document.getElementById('evidence-page-navigation-warning')));
        return false;
      }
      if(!closeEvidenceEditor())return false;
    }
    if(notebookPage==='DECISION'&&decisionCandidate){
      if(decisionSavingRef.current||hasUncertainWrite(decisionSaveUncertainZoneId,decisionCandidate.candidate_id)){
        setMessage('Finish or verify Decision save before switching pages.');return false;
      }
      if(decisionEditorHasUnsavedInput()){
        setPendingDecisionPage(page);
        window.requestAnimationFrame(()=>revealDestination(document.getElementById('decision-page-navigation-warning')));
        return false;
      }
      setDecisionCandidate(null);
    }
    setPendingEvidencePage(null);
    goToNotebookPage(page);
    return true;
  }
  function continueWithDecisionDraftPreserved(){
    const next=pendingDecisionPage;
    if(!next)return;
    // The Zone-card shortcut's intended Evidence owner must survive the
    // explicit user confirmation; otherwise the UI lands on an old/empty Zone.
    const selected=confirmedEvidenceZoneDestination(next,pendingDirectEvidenceZone?.candidate_id??null);
    const directTarget=selected?pendingDirectEvidenceZone:null;
    setPendingDecisionPage(null);setPendingDirectEvidenceZone(null);
    // Keep the unfinished Decision editor mounted and unchanged. No Decision
    // or Evidence event is created by confirming this navigation.
    goToNotebookPage(next);
    if(directTarget)void openEvidenceAfterDecisionGate(directTarget);
  }
  function continueWithEvidenceDraftPreserved(){
    const next=pendingEvidencePage;
    if(!next)return;
    setPendingEvidencePage(null);
    // Leave editor mounted, unmodified. Returning to Evidence resumes exactly
    // the same unsaved observations; no Capture/confirmation is fabricated.
    goToNotebookPage(next);
  }
  async function openEvidence(c:CurrentCandidate){
    // Direct Zone-card Evidence requests use the same app-visible Decision
    // navigation gate as notebook tabs; never discard or replace that draft.
    if(requiresDecisionLeaveGate(notebookPage,!!decisionCandidate,'EVIDENCE')){
      if(!navigateNotebookPage('EVIDENCE')){
        // Retain the requested destination only for an unsaved-Decision
        // confirmation. Unknown writes and in-flight saves remain blocked.
        if(decisionEditorHasUnsavedInput()&&!decisionSavingRef.current
          &&!(decisionCandidate&&hasUncertainWrite(decisionSaveUncertainZoneId,decisionCandidate.candidate_id)))
          setPendingDirectEvidenceZone(c);
        return;
      }
    }
    await openEvidenceAfterDecisionGate(c);
  }
  async function openEvidenceAfterDecisionGate(c:CurrentCandidate){
    if(evidenceCandidate?.candidate_id===c.candidate_id){
      setQuickZoneId(c.candidate_id);
      setNotebookPage('EVIDENCE');revealZoneEditor('journal-quick-evidence',c.candidate_id);return; // Do not erase a draft on reopening its own Zone.
    }
    if(evidenceCandidate&&!confirmCloseEvidenceEditor())return;
    // Quick Plan and Evidence must point to the same canonical owner Zone.
    // Only switch after the current unfinished Evidence draft allows navigation.
    setQuickZoneId(c.candidate_id);
    const ownerSessionId=active?.session_id;
    setNotebookPage('EVIDENCE');setNotebookMaxPage(v=>Math.max(v,1));setEvidenceCandidate(c);setValidationErrors([]);
    revealZoneEditor('journal-quick-evidence',c.candidate_id);
    // Do not discard the attempted batch while its durable outcome is UNKNOWN:
    // the trader needs its exact type/stance/price/note to compare with history.
    const uncertainAttempt=hasUncertainWrite(evidenceSaveUncertainZoneId,c.candidate_id)
      ?uncertainEvidenceAttemptsRef.current[c.candidate_id]:null;
    if(uncertainAttempt){
      setSelectedEvidenceIds(uncertainAttempt.ids);setEvidenceStances(uncertainAttempt.stances);setAbsentEvidence(uncertainAttempt.absent);
      setEvidenceDirection(uncertainAttempt.direction);setEvidencePrice(uncertainAttempt.price);
      setEvidenceNote(uncertainAttempt.note);setSavedEvidenceIds([]);setEvidenceSaved(false);
      setEvidenceFeedback('Previous Evidence batch outcome UNKNOWN. Refresh history and compare these attempted values before retrying.');
    }else{
      setSelectedEvidenceIds([]);setEvidenceStances({});setAbsentEvidence([]);setSavedEvidenceIds([]);setEvidenceSaved(false);
      setEvidenceFeedback('');setEvidencePrice(null);setEvidenceNote('');setEvidenceDirection('');
    } 
    try{
      const rows = await localApi.listCandidateEvidence(c.candidate_id);
      if(activeSessionIdRef.current===ownerSessionId)
        setCandidateEvidence(v=>({...v,[c.candidate_id]:rows}));
    }catch{}
  }
  async function saveEvidence(){
    if(!active||!evidenceCandidate||evidenceSavingRef.current||evidenceSaved||hasUncertainWrite(evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id))return;
    if(blockMissing([...evidenceSelectionIssues(selectedEvidenceIds,evidenceTypes.map(type=>type.evidence_type_id)),...evidenceRequiredIssues(requirementOverrides,evidencePrice,evidenceNote,evidenceDirection)])){setEvidenceFeedback('Complete the highlighted evidence fields before capture.');return;}
    evidenceSavingRef.current=true;setEvidenceSaving(true);setEvidenceFeedback('');
    try {
      const inputs=selectedEvidenceIds.map(id=>({
        session_id:active.session_id,candidate_id:evidenceCandidate.candidate_id,
        evidence_type_id:id,present:!absentEvidence.includes(id),role:evidenceStances[id]??'GENERAL_OBSERVATION',
        direction:evidenceDirection||'NEUTRAL',price:evidencePrice,note:evidenceNote||null
      }));
      const capturedLabels=Object.fromEntries(inputs.map(input=>[input.evidence_type_id,allEvidenceTypes.find(type=>type.evidence_type_id===input.evidence_type_id)?.label??'Unknown evidence type']));
      const capturedIds=await localApi.addEvidenceObservationsAtomic(inputs);
      setSavedEvidenceLabels(capturedLabels);
      setEvidenceClosePrompt(false);setPendingEvidencePage(null);
      setEvidenceSaved(true);delete uncertainEvidenceAttemptsRef.current[evidenceCandidate.candidate_id];
      setEvidenceSaveUncertainZoneId(null);setEvidenceHistoryCheckedZoneId(null);
      setSavedEvidenceIds([...selectedEvidenceIds]);
      setEvidenceFeedback(inputs.length+' observations saved together. The captured values remain visible, read-only, until you choose Record another.');
      try{
        const rows=await localApi.listCandidateEvidence(evidenceCandidate.candidate_id);
        setCandidateEvidence(v=>({...v,[evidenceCandidate.candidate_id]:rows}));
        const actualLabels=Object.fromEntries(rows.filter(row=>capturedIds.includes(row.evidence_id)).map(row=>[row.evidence_type_id,row.evidence_label]));
        setSavedEvidenceLabels(previous=>({...previous,...actualLabels}));
        setTimeline(await localApi.listPlanTimeline(active.session_id));
      }catch(e){setMessage('Evidence saved, but history refresh failed: '+String(e));}
    }catch(e){
      // The atomic batch might have committed before its response was lost.
      // Never promise no write occurred or allow a blind repeated batch.
      uncertainEvidenceAttemptsRef.current[evidenceCandidate.candidate_id]={ids:[...selectedEvidenceIds],absent:[...absentEvidence],stances:{...evidenceStances},direction:evidenceDirection,price:evidencePrice,note:evidenceNote};
      setEvidenceSaveUncertainZoneId(evidenceCandidate.candidate_id);
      setEvidenceHistoryCheckedZoneId(null);
      setEvidenceFeedback('Evidence batch outcome UNKNOWN. Do not repeat capture until checking the saved observations. '+String(e));
    }
    finally{evidenceSavingRef.current=false;setEvidenceSaving(false);}
  }


  async function verifyEvidenceWriteOutcome(){
    if(!evidenceCandidate||evidenceHistoryVerifying||evidenceSavingRef.current)return;
    const candidateId=evidenceCandidate.candidate_id;
    setEvidenceHistoryVerifying(true);
    try{
      const records=await localApi.listCandidateEvidence(candidateId);
      setCandidateEvidence(v=>({...v,[candidateId]:records}));
      setEvidenceHistoryCheckedZoneId(candidateId);
      setEvidenceFeedback('Evidence history refreshed. Compare the attempted type(s), presence, classification, price, note, and exact timestamps below. If the batch is present, do NOT capture it again.');
    }catch(e){
      setEvidenceHistoryCheckedZoneId(null);
      setEvidenceFeedback('Could not verify persisted Evidence history. Repeat capture remains blocked: '+String(e));
    }finally{setEvidenceHistoryVerifying(false);}
  }

  async function inspectSavedZoneDecisions(candidateId:string){
    if(decisionCandidate&&!confirmCloseDecisionEditor())return;
    const owner=active?.session_id;
    if(!owner)return;
    const request=++historyReadRequestRef.current;
    setNotebookPage('DECISION');setNotebookMaxPage(v=>Math.max(v,2));
    setHistoryOnlyZoneId(candidateId);setHistoryOnlyLoading(true);setHistoryOnlyError('');
    try{
      const rows=await localApi.listCandidateDecisions(candidateId);
      if(activeSessionIdRef.current!==owner||request!==historyReadRequestRef.current)return;
      setCandidateDecisions(v=>({...v,[candidateId]:rows}));
      try{const evidence=await localApi.listCandidateEvidence(candidateId);if(activeSessionIdRef.current===owner&&request===historyReadRequestRef.current)setCandidateEvidence(v=>({...v,[candidateId]:evidence}));}catch{if(activeSessionIdRef.current===owner&&request===historyReadRequestRef.current)setCandidateEvidence(v=>{const next={...v};delete next[candidateId];return next;});}
    }catch(e){
      if(activeSessionIdRef.current===owner&&request===historyReadRequestRef.current)setHistoryOnlyError('Could not load saved Decisions: '+String(e));
    }finally{
      if(activeSessionIdRef.current===owner&&request===historyReadRequestRef.current)setHistoryOnlyLoading(false);
    }
  }
  function decisionDraftKey(candidateId:string,type:string,priorTradeId=reentryFromTradeId):string{
    return scopedQuickDraftKey(active?.session_id??'', priorTradeId?'REENTRY':'DECISION', candidateId, type, priorTradeId);
  }
  function requestCloseDecisionEditor(){
    if(decisionSavingRef.current||decisionSaving){setMessage('Decision save is in progress.');return;}
    if(decisionCandidate&&hasUncertainWrite(decisionSaveUncertainZoneId,decisionCandidate.candidate_id)){
      setMessage('Decision save outcome UNKNOWN. Verify saved history before closing.');return;
    }
    if(decisionEditorHasUnsavedInput()){setDecisionClosePrompt(true);return;}
    setDecisionCandidate(null);setDecisionClosePrompt(false);setPendingDecisionPage(null);
  }
  function resolveDecisionClose(keep:boolean){
    if(!decisionCandidate||decisionSavingRef.current||decisionSaving
       ||hasUncertainWrite(decisionSaveUncertainZoneId,decisionCandidate.candidate_id))return;
    const key=decisionDraftKey(decisionCandidate.candidate_id,decisionType);
    if(keep){
      decisionDraftsRef.current[key]={
        decisionType,direction:decisionDirection,reason:decisionReason,note:decisionNote,
        quality:decisionQuality,mismatchReason,evidenceIds:decisionEvidenceIds,
      };
      setMessage('Unsaved Decision draft kept in memory for this running app; it was NOT saved to the journal database.');
    }else{
      delete decisionDraftsRef.current[key];
      setMessage('Unsaved Decision draft discarded. Previously saved Decisions were not changed.');
    }
    setDecisionCandidate(null);setDecisionClosePrompt(false);setPendingDecisionPage(null);
  }
  function decisionEditorHasUnsavedInput():boolean{
    return !!decisionCandidate&&hasUnsavedDecisionCapture({
      note:decisionNote,reason:decisionReason,quality:decisionQuality,mismatchReason,evidenceIds:decisionEvidenceIds,
      direction:decisionDirection,defaultDirection:directionFromZoneIntent(decisionCandidate.directional_intent),
      decisionType,initialType:decisionInitialType,
    });
  }
  function confirmCloseDecisionEditor():boolean{
    if(decisionSavingRef.current){setMessage('Finish the Decision save before leaving this editor.');return false;}
    if(decisionCandidate&&hasUncertainWrite(decisionSaveUncertainZoneId,decisionCandidate.candidate_id)){
      setMessage('Decision save outcome is UNKNOWN. Refresh and verify saved history before leaving this editor.');
      return false;
    }
    return !decisionEditorHasUnsavedInput()||window.confirm('Discard UN-SAVED Decision details? The existing saved Decision history will remain intact.');
  }
  function openDecision(c:CurrentCandidate,type:'TRADE'|'NO_TRADE'|'MISSED'='TRADE',priorTradeId:string|null=null):boolean{
    // Evidence-to-Decision buttons also navigate away; protect unfinished capture.
    if(notebookPage==='EVIDENCE'&&evidenceCandidate&&!closeEvidenceEditor())return false;
    if(!confirmCloseDecisionEditor())return false;
    requiredFocusRequestRef.current++;
    setValidationErrors(v=>v.filter(id=>!id.startsWith('decision.')));
    setMessage(v=>v.startsWith('Missing required field')?'':v);
    const savedDraft=decisionDraftsRef.current[decisionDraftKey(c.candidate_id,type,priorTradeId)];
    setReentryFromTradeId(priorTradeId);
    setDecisionClosePrompt(false);setPendingDecisionPage(null);
    setDecisionSaveFeedback('');setLastDecisionNotice('');setNotebookPage('DECISION');setNotebookMaxPage(v=>Math.max(v,2));setQuickZoneId(c.candidate_id);setDecisionCandidate(c);
    revealZoneEditor('journal-quick-decision',c.candidate_id);
    setDecisionType(savedDraft?.decisionType??type);setDecisionInitialType(type);
    setDecisionReason(savedDraft?.reason??'');setDecisionNote(savedDraft?.note??'');
    setDecisionQuality(savedDraft?.quality??'');setMismatchReason(savedDraft?.mismatchReason??'');
    setDecisionEvidenceIds(savedDraft?.evidenceIds??[]);
    setDecisionDirection(savedDraft?.direction??directionFromZoneIntent(c.directional_intent));
    const generation=sessionLoadRequestRef.current;
    void localApi.listCandidateDecisions(c.candidate_id).then(rows=>{
      if(sessionLoadRequestRef.current===generation)setCandidateDecisions(v=>({...v,[c.candidate_id]:rows}));
    }).catch(()=>{}); // History can be refreshed from the Zone without affecting the draft.
    void localApi.listCandidateEvidence(c.candidate_id).then(rows=>{if(sessionLoadRequestRef.current===generation)setCandidateEvidence(v=>({...v,[c.candidate_id]:rows}));}).catch(()=>{if(sessionLoadRequestRef.current===generation)setCandidateEvidence(v=>{const next={...v};delete next[c.candidate_id];return next;});});
    return true;
  }
  async function saveDecision(){
    if(!active||!decisionCandidate||decisionSavingRef.current||hasUncertainWrite(decisionSaveUncertainZoneId,decisionCandidate.candidate_id))return;
    const isTrade=decisionType==='TRADE';
    if(isTrade&&pendingTradeDecision){
      setDecisionSaveFeedback('An earlier TRADE decision is still open for entry. Use Continue trade entry to finish it or close the entry editor. This decision draft stays available.');
      return;
    }
    const eligible=selectableDecisionEvidence(candidateEvidence[decisionCandidate.candidate_id]??[],decisionCandidate.candidate_id,Date.now());
    if(decisionEvidenceIds.some(id=>!eligible.some(item=>item.evidence_id===id))){
      setDecisionSaveFeedback('Remove any unavailable Evidence selections or refresh saved history before saving.');
      return;
    }
    const decisionMissing:ValidationIssue[]=[];
    if(missingTradeDirection(decisionDirection,decisionType))decisionMissing.push({id:'decision.direction',label:'Choose the actual LONG or SHORT direction for this trade decision'});
    if(!isTrade&&!decisionReason.trim()&&!decisionNote.trim())decisionMissing.push({id:'decision.reason',label:'Decision reason'});
    if(isUserRequired('decision.quality',requirementOverrides)&&!decisionQuality)decisionMissing.push({id:'decision.quality',label:FIELD_DEFINITION_BY_ID['decision.quality'].label});
    if(isUserRequired('decision.note',requirementOverrides)&&!decisionNote.trim())decisionMissing.push({id:'decision.note',label:'Decision note'});
    const opposite=isTrade && !!decisionDirection && ['LONG','SHORT'].includes(decisionCandidate.directional_intent) && decisionDirection!==decisionCandidate.directional_intent;
    if(opposite&&!mismatchReason.trim())decisionMissing.push({id:'decision.mismatchReason',label:'Reason for trading opposite to the Zone plan'});
    if(blockMissing(decisionMissing))return;
    // Lock before the awaited custom-field read to prevent duplicate decisions on rapid clicks.
    decisionSavingRef.current=true;setDecisionSaving(true);setDecisionSaveFeedback('');setLastDecisionNotice('');
    // A Zone may be revisited repeatedly. Check its persisted required custom answers before EACH decision.
    try{
      const [candidateMissing,zoneMissing]=await Promise.all([
        missingRequiredCustomValues(localApi,'candidate',decisionCandidate.candidate_id),
        missingRequiredCustomValues(localApi,'zone',decisionCandidate.candidate_id),
      ]);
      if(candidateMissing.length||zoneMissing.length){
        setValidationErrors([...candidateMissing.map(x=>customFieldFocusId('candidate',decisionCandidate.candidate_id,x.fieldId)),...zoneMissing.map(x=>customFieldFocusId('zone',decisionCandidate.candidate_id,x.fieldId))]);
        setValidationIssueLabels(v=>({...v,...Object.fromEntries([...candidateMissing.map(x=>[customFieldFocusId('candidate',decisionCandidate.candidate_id,x.fieldId),x.label]),...zoneMissing.map(x=>[customFieldFocusId('zone',decisionCandidate.candidate_id,x.fieldId),x.label])])}));
        const first=candidateMissing[0]??zoneMissing[0];
        const firstStage:CustomFieldOwnerStage=candidateMissing.length?'candidate':'zone';
        setMessage('Save required Candidate/Zone custom fields before recording a decision: '+[
          ...candidateMissing.map(x=>'Candidate: '+x.label),
          ...zoneMissing.map(x=>'Zone: '+x.label),
        ].join(', ')+'.');
        jumpToRequiredField(customFieldFocusId(firstStage,decisionCandidate.candidate_id,first.fieldId),true);
        decisionSavingRef.current=false;setDecisionSaving(false);
        return;
      }
    }catch(e){
      setMessage('Decision not saved: could not verify required Zone custom fields. '+String(e));
      decisionSavingRef.current=false;setDecisionSaving(false);
      return;
    }
    try{
      const saved=await localApi.createCandidateDecision({session_id:active.session_id,candidate_id:decisionCandidate.candidate_id,decision_type:decisionType,intended_direction:isTrade?(decisionDirection||null):null,reason_code:decisionReason||null,reason_note:decisionNote||null,decision_quality:decisionQuality||null,decision_quality_note:null,plan_mismatch_reason:opposite?(mismatchReason||null):null,evidence_ids:decisionEvidenceIds,reentry_from_trade_id:reentryFromTradeId});
      if((saved.reentry_from_trade_id??null)!==reentryFromTradeId)throw new Error("Decision Re-entry provenance could not be verified.");
      // Once the backend acknowledges a decision, do not report a later history-refresh
      // failure as a failed save: retrying could create a duplicate decision.
      try {
        const rows=await localApi.listCandidateDecisions(decisionCandidate.candidate_id);
        setCandidateDecisions(v=>({...v,[decisionCandidate.candidate_id]:rows}));
      } catch (refreshError) {
        setCandidateDecisions(v=>({...v,[decisionCandidate.candidate_id]:[saved,...(v[decisionCandidate.candidate_id]??[]).filter(d=>d.decision_id!==saved.decision_id)]}));
        setMessage('Decision saved, but decision history could not refresh: '+String(refreshError));
      }
      try { setTimeline(await localApi.listPlanTimeline(active.session_id)); }
      catch (refreshError) { setMessage('Decision saved, but timeline could not refresh: '+String(refreshError)); }
      delete decisionDraftsRef.current[decisionDraftKey(decisionCandidate.candidate_id,decisionType)];
      setDecisionEvidenceIds([]);
      setDecisionClosePrompt(false);setPendingDecisionPage(null);
      if(isTrade){ clearPreviousEntryValidation(); setUnexecutedRefreshToken(v=>v+1);setNotebookPage('EXECUTION'); setPendingTradeDecision(saved); setMultiEntry(null); setEntryPrice(null); setStopPrice(null); setTradeQty(1); setPlannedTarget(null); setEntryOrderType('');setEntryCommissionInput('');setEntryFeesInput(''); setMessage('Trade decision saved. Record only entry, stop and quantity now.'); focusQuickEntryInput(saved.decision_id); }
      else {const notice=`${decisionType.replace('_','-')} saved for this Zone. You can record another decision if the Zone is revisited.`;setMessage(notice);setLastDecisionNotice(notice);}
      setDecisionCandidate(null);
    }catch(e){
      // A transport error does not prove the durable write failed. Do not encourage
      // a repeat click that could create a second, independent Decision event.
      setDecisionSaveUncertainZoneId(decisionCandidate.candidate_id);setDecisionHistoryCheckedZoneId(null);
      setDecisionSaveFeedback('Decision save outcome UNKNOWN. Do not retry until checking the saved decision history. '+String(e));
    }
    finally{decisionSavingRef.current=false;setDecisionSaving(false);}
  }


  async function verifyDecisionWriteOutcome(){
    if(!decisionCandidate||decisionHistoryVerifying||decisionSavingRef.current)return;
    const candidateId=decisionCandidate.candidate_id;
    setDecisionHistoryVerifying(true);
    try {
      const existing=await localApi.listCandidateDecisions(candidateId);
      setCandidateDecisions(v=>({...v,[candidateId]:existing}));
      setDecisionHistoryCheckedZoneId(candidateId);
      setDecisionSaveFeedback('History refreshed. Inspect the saved Decision type, direction, reason and timestamp below. If the attempted Decision already exists, do not retry. If it is absent and you have verified that, you may enable a new attempt.');
    } catch(e) {
      setDecisionHistoryCheckedZoneId(null);
      setDecisionSaveFeedback('Could not verify saved Decision history. Retry remains blocked. '+String(e));
    } finally {setDecisionHistoryVerifying(false);}
  }
  function entryDraftKey(decisionId:string):string{
    return scopedQuickDraftKey(active?.session_id??'', 'ENTRY', decisionId);
  }
  function clearPreviousEntryValidation(){
    if(entryValidationIds.has(requiredFocusTargetRef.current))requiredFocusRequestRef.current++;
    setValidationErrors(removeEntryValidation);
    setMessage(previous=>previous.startsWith('Missing required field')&&validationErrors.length>0&&validationErrors.every(id=>entryValidationIds.has(id))?'':previous);
  }
  function resetPendingEntryEditor(){
    setMultiEntry(null);
    clearPreviousEntryValidation();
    setDecisionSaveFeedback(previous=>previous.startsWith('An earlier TRADE decision is still open for entry.')?'':previous);
    setPendingTradeDecision(null);
    setEntryPrice(null);setStopPrice(null);setTradeQty(1);setPlannedTarget(null);
    setEntryOrderType('');setEntryCommissionInput('');setEntryFeesInput('');
    setEntryClosePrompt(false);
  }
  function keepEntryDraft(decisionId:string){
    entryDraftsRef.current[entryDraftKey(decisionId)]={
      entryPrice,stopPrice,quantity:tradeQty,target:plannedTarget,
      commission:entryCommissionInput,fees:entryFeesInput,orderType:entryOrderType,multiEntry,
    };
  }
  function resolveEntryClose(keep:boolean){
    if(!pendingTradeDecision||tradeOpeningRef.current||tradeOpening
       ||hasUncertainWrite(entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id))return;
    const key=entryDraftKey(pendingTradeDecision.decision_id);
    if(keep){
      keepEntryDraft(pendingTradeDecision.decision_id);
      setTradeOpeningFeedback('Entry draft kept in memory for this running app, linked to the saved original Decision. No Trade or Fill was created.');
    }else{
      delete entryDraftsRef.current[key];
      setTradeOpeningFeedback('Unsaved entry draft discarded. The original saved Decision remains available.');
    }
    resetPendingEntryEditor();
  }
  function closePendingEntry(){
    if(!pendingTradeDecision||tradeOpeningRef.current)return;
    if(hasUncertainWrite(entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)){
      setTradeOpeningFeedback('Entry write outcome is UNKNOWN. Verify the saved Decision / Trade association before closing.');
      return;
    }
    if(unsavedEntryCapture()){setEntryClosePrompt(true);return;}
    resetPendingEntryEditor();
    setTradeOpeningFeedback('Entry editor closed. The saved Decision remains available to resume.');
  }
  function effectiveLegs(draft:MultiEntryDraft){
    return draft.legs.map(leg=>({...leg,
      entry:draft.entry?draft.legs[0].entry:leg.entry,
      stop:draft.stop?draft.legs[0].stop:leg.stop,
      target:draft.target?draft.legs[0].target:leg.target,
    }));
  }
  function updateLeg(id:number, patch:Partial<LegDraft>){
    setMultiEntry(draft=>draft&&({...draft,legs:draft.legs.map(leg=>leg.id===id?{...leg,...patch}:leg)}));
  }
  async function createExecutedTrade(){
    if(!active||!pendingTradeDecision||entryHistoryVerifying||tradeOpeningRef.current||hasUncertainWrite(entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id))return;
    const entrySessionId=active.session_id;
    const entryCommission=parseOptionalFillCost(entryCommissionInput);
    const entryFees=parseOptionalFillCost(entryFeesInput);
    const preflight=previewEntryRisk({entry:entryPrice,stop:stopPrice,quantity:tradeQty,
      tickSize:active?.instrument_tick_size??NaN,pointValue:active?.instrument_point_value??NaN,
      direction:pendingTradeDecision.intended_direction,target:plannedTarget});
    const missing:ValidationIssue[]=[
      ...tradeEntryIssues(entryPrice,stopPrice,tradeQty,plannedTarget,isUserRequired('trade.plannedTarget',requirementOverrides)),
      ...preflight.problems,
      ...(!entryCommission.valid?[{id:'trade.entryCommission',label:'Entry commission (non-negative total)'}]:[]),
      ...(!entryFees.valid?[{id:'trade.entryFees',label:'Entry fees (non-negative total)'}]:[]),
    ];
    const legs=multiEntry?effectiveLegs(multiEntry):null;
    const costValue=(raw:string)=>{const cost=parseOptionalFillCost(raw);return cost.valid?cost.value:null;};
    const invalidLeg=legs?.findIndex(leg=>
      tradeEntryIssues(leg.entry,leg.stop,leg.quantity,leg.target,isUserRequired('trade.plannedTarget',requirementOverrides)).length>0||
      previewEntryRisk({entry:leg.entry,stop:leg.stop,quantity:leg.quantity,target:leg.target,
        tickSize:active.instrument_tick_size??NaN,pointValue:active.instrument_point_value??NaN,
        direction:pendingTradeDecision.intended_direction}).problems.length>0||
      !parseOptionalFillCost(leg.commission).valid||!parseOptionalFillCost(leg.fees).valid)??-1;
    if(legs&&invalidLeg>=0){setTradeOpeningFeedback(`Check entry, stop, quantity, target and costs for Leg ${invalidLeg+1}.`);return;}
    if(!legs&&blockMissing(missing)){setTradeOpeningFeedback('Complete the highlighted trade-entry fields.');return;}
    if(!legs&&(entryPrice==null||stopPrice==null||!entryCommission.valid||!entryFees.valid))return;
    // Another trade's unsubmitted Review or management inputs must never be
    // silently reassigned when this Decision becomes a real execution.
    if(!confirmDiscardUnsavedTradeCapture('to the newly recorded trade',false))return;
    tradeOpeningRef.current=true;setTradeOpening(true);setTradeOpeningFeedback('Recording entry and initial risk…');
    try{
      const detail=legs?await localApi.createMultiLegTrade({decision_id:pendingTradeDecision.decision_id,
        legs:legs.map(leg=>({entry_price:leg.entry!,stop_price:leg.stop!,quantity:leg.quantity,planned_target_price:leg.target,
          commission:costValue(leg.commission),fees:costValue(leg.fees)}))}):
        await localApi.createTradeWithEntry({decision_id:pendingTradeDecision.decision_id,entry_price:entryPrice!,stop_price:stopPrice!,quantity:tradeQty,order_type:entryOrderType||null,planned_target_price:plannedTarget,commission:entryCommission.valid?entryCommission.value:null,fees:entryFees.valid?entryFees.value:null});
      if(!executionReceiptMatches(detail.metrics,{sessionId:entrySessionId,decisionId:pendingTradeDecision.decision_id},activeSessionIdRef.current))throw new Error('Entry receipt does not match the original Decision and Session.');
      reviewSelectionRequestRef.current++;
      resetManagementCapture();
      setActiveTrade(detail);applyReview(null,detail.metrics.trade_id);applyRuleCheck(null);
      setDecisionSaveFeedback(previous=>previous.startsWith('An earlier TRADE decision is still open for entry.')?'':previous);
      window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{const destination=document.getElementById('journal-add-fill');if(destination?.dataset.tradeId===detail.metrics.trade_id)revealDestination(destination,'start');}));
      setReviewVerifiedTradeId(detail.metrics.trade_id);setReviewFeedback('');
      setEntryOutcomeUncertainDecisionId(null);setEntryHistoryCheckedDecisionId(null);
      delete entryDraftsRef.current[entryDraftKey(pendingTradeDecision.decision_id)];
      setEntryClosePrompt(false);
      setPendingTradeDecision(null);setMultiEntry(null);setUnexecutedRefreshToken(v=>v+1);setReviewQueue(null);setEntryOrderType('');setEntryCommissionInput('');setEntryFeesInput('');
      setMessage('Trade opened. Entry and initial risk are recorded with timestamps.');setTradeOpeningFeedback('Entry and initial risk saved.');
      if(active)try{setSessionTrades(await localApi.listSessionTrades(active.session_id));}
      catch(e){setMessage('Trade created, but trade list refresh failed: '+String(e));}
    }catch(e){
      setEntryOutcomeUncertainDecisionId(pendingTradeDecision.decision_id);
      setEntryHistoryCheckedDecisionId(null);
      setUnexecutedRefreshToken(v=>v+1);
      setMessage('Entry save outcome UNKNOWN. Check the original Decision-to-Trade association before retrying: '+String(e));
      setTradeOpeningFeedback('Trade opening outcome UNKNOWN. Refresh the saved Decision and Trade history before any retry.');
    }
    finally{tradeOpeningRef.current=false;setTradeOpening(false);}
  }
  async function verifyTradeEntryWriteOutcome(){
    if(!active||!pendingTradeDecision||entryHistoryVerifying||tradeOpeningRef.current)return;
    const sessionId=active.session_id;
    const decisionId=pendingTradeDecision.decision_id;
    setEntryHistoryVerifying(true);
    try{
      // First resolve an exact immutable Decision-to-Trade link, rather than
      // infer successful execution from a Zone, timestamp or missing pending row.
      const linkedTrade=await localApi.getTradeForDecision(sessionId,decisionId);
      if(activeSessionIdRef.current!==sessionId)return;
      if(linkedTrade){
        if(!executionReceiptMatches(linkedTrade.metrics,{sessionId,decisionId},activeSessionIdRef.current))throw new Error('Recovered Trade does not match the original Decision and Session.');
        delete entryDraftsRef.current[entryDraftKey(decisionId)];
        setEntryOutcomeUncertainDecisionId(null);
        setEntryHistoryCheckedDecisionId(null);
        setPendingTradeDecision(null);
        setUnexecutedRefreshToken(v=>v+1);
        setTradeOpeningFeedback('Original Decision already has a saved Trade. Opened its persisted execution instead of creating another.');
        setMessage('Recovered the existing Trade linked to Decision '+decisionId+'; no duplicate was created.');
        void openTradeDetail(linkedTrade.metrics);
        return;
      }
      const pending=await localApi.listUnexecutedTradeDecisions(sessionId);
      if(activeSessionIdRef.current!==sessionId)return;
      if(pending.some(d=>d.decision_id===decisionId)){
        setEntryHistoryCheckedDecisionId(decisionId);
        setTradeOpeningFeedback('Exact Decision-to-Trade lookup found no Trade. The original Decision remains unexecuted. Review the saved decision before manually enabling retry.');
      }else{
        // If the two reads disagree or the Decision disappeared, fail closed.
        setEntryHistoryCheckedDecisionId(null);
        setTradeOpeningFeedback('Persisted Decision status could not be reconciled. Retry remains blocked; inspect saved history.');
      }
      setUnexecutedRefreshToken(v=>v+1);
    }catch(e){
      if(activeSessionIdRef.current===sessionId){
        setEntryHistoryCheckedDecisionId(null);
        setTradeOpeningFeedback('Cannot verify this exact Decision-to-Trade link. Entry retry remains blocked: '+String(e));
      }
    }finally{
      setEntryHistoryVerifying(false);
    }
  }
  async function loadReviewAfterExit(tradeId:string){
    const request=++reviewSelectionRequestRef.current;
    applyReview(null,tradeId);applyRuleCheck(null);setReviewVerifiedTradeId(null);setReviewFeedback('');
    try{
      const {review,ruleCheck}=await readVerifiedTradeReview(localApi,tradeId,tradeId);
      if(reviewSelectionRequestRef.current!==request)return;
      applyReview(review,tradeId);applyRuleCheck(ruleCheck);setReviewVerifiedTradeId(tradeId);
    }catch(e){
      if(reviewSelectionRequestRef.current===request)
        setReviewFeedback('Exit is recorded. Review and rule check could not be verified. Reopen the trade before saving Review. '+String(e));
    }
  }
  function reflectSavedTradeInSession(metrics:TradeMetrics){
    if(activeSessionIdRef.current!==metrics.session_id)return;
    setSessionTrades(rows=>rows.some(row=>row.trade_id===metrics.trade_id)
      ? rows.map(row=>row.trade_id===metrics.trade_id?metrics:row)
      : [metrics,...rows]);
  }
  async function addFill(){
    if(fillSavingRef.current||stopSavingRef.current||fillHistoryVerifying||stopHistoryVerifying||
       !activeTrade||managementCaptureLocked(false,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id))return;
    const selectedLeg=activeTrade.legs?.find(leg=>leg.leg_id===fillLegId&&leg.open_quantity>0);
    if(activeTrade.legs?.length&&!selectedLeg){setFillFeedback('Select an open leg.');return;}
    const fillCommission=parseOptionalFillCost(fillCommissionInput);
    const fillFees=parseOptionalFillCost(fillFeesInput);
    const fillIssues:ValidationIssue[]=[
      ...manualFillIssues({action:fillAction,price:fillPrice,quantity:fillQty,
        openQuantity:selectedLeg?.open_quantity??activeTrade.metrics.open_quantity,
        tickSize:active?.instrument_tick_size??NaN}),
      ...missingRequired([['fill.reason',!!fillReason.trim()]]),
      ...(!fillCommission.valid?[{id:'fill.commission',label:'Fill commission (non-negative total)'}]:[]),
      ...(!fillFees.valid?[{id:'fill.fees',label:'Fill fees (non-negative total)'}]:[]),
    ];
    if(blockMissing(fillIssues)){setFillFeedback('Complete the highlighted required fill fields.');return;}
    if(!fillCommission.valid||!fillFees.valid)return;
    fillSavingRef.current=true;setFillSaving(true);setFillFeedback('');
    try{
      const fill:AddTradeFillInput={trade_id:activeTrade.metrics.trade_id,action:fillAction,price:fillPrice!,quantity:fillQty,order_type:fillOrderType||null,commission:fillCommission.value,fees:fillFees.value,note:fillReason||null};
      const payload=JSON.stringify([selectedLeg?.leg_id,fill]);
      if(selectedLeg&&legFillCapture.current?.payload!==payload){
        legFillCapture.current={payload,id:crypto.randomUUID()};
      }
      const detail=selectedLeg
        ?await localApi.addLegFill({capture_id:legFillCapture.current!.id,leg_id:selectedLeg.leg_id,fill})
        :await localApi.addTradeFill(fill);
      if(!executionReceiptMatches(detail.metrics,{sessionId:activeTrade.metrics.session_id,tradeId:activeTrade.metrics.trade_id},activeSessionIdRef.current))
        throw new Error('Fill receipt does not match the original Trade and Session.');
      setActiveTrade(detail);legFillCapture.current=null;setFillSaveUncertainTradeId(null);setFillHistoryCheckedTradeId(null);setReviewQueue(null);setFillPrice(null);setFillQty(1);setFillReason('');setFillOrderType('');setFillCommissionInput('');setFillFeesInput('');
      reflectSavedTradeInSession(detail.metrics);
      const closed=detail.metrics.status==='CLOSED';
      const success=closed?'Exit recorded. Trade is closed and available for Review.':fillAction==='EXIT'?'Partial exit recorded.':'Additional entry fill recorded.';
      setMessage(success);setFillFeedback(success);
      if(closed)await loadReviewAfterExit(detail.metrics.trade_id);
    }catch(e){
      setFillSaveUncertainTradeId(activeTrade.metrics.trade_id);setFillHistoryCheckedTradeId(null);
      setMessage('Fill outcome UNKNOWN. Inspect saved executions before any retry: '+String(e));
      setFillFeedback('Fill save outcome UNKNOWN. Automatic retry is blocked until you verify the execution timeline.');
    }
    finally{fillSavingRef.current=false;setFillSaving(false);}
  }
  async function verifyFillWriteOutcome(){
    if(!activeTrade||fillHistoryVerifying||stopHistoryVerifying||fillSavingRef.current||stopSavingRef.current)return;
    const {trade_id:id,session_id:sessionId,status}=activeTrade.metrics;
    setFillHistoryVerifying(true);
    try{
      const current=await localApi.getTradeDetail(id);
      if(activeSessionIdRef.current!==sessionId)return;
      if(!executionReceiptMatches(current.metrics,{sessionId,tradeId:id},activeSessionIdRef.current))
        throw new Error('Loaded execution does not match the original Trade and Session.');
      setActiveTrade(v=>v?.metrics.trade_id===id?current:v);
      reflectSavedTradeInSession(current.metrics);
      if(status!=='CLOSED'&&current.metrics.status==='CLOSED')await loadReviewAfterExit(id);
      setFillHistoryCheckedTradeId(id);
      setFillFeedback('Execution timeline refreshed. Compare the attempted fill action, price, quantity and costs with the persisted rows below. If the fill exists, do NOT retry.');
    }catch(e){setFillHistoryCheckedTradeId(null);setFillFeedback('Could not verify the saved execution timeline. Retry remains blocked: '+String(e));}
    finally{setFillHistoryVerifying(false);}
  }
  async function moveStop(){
    if(stopSavingRef.current||fillSavingRef.current||fillHistoryVerifying||stopHistoryVerifying||
       !activeTrade||managementCaptureLocked(false,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id))return;
    if(blockMissing([...manualStopRevisionIssues(newStop,active?.instrument_tick_size??NaN),...missingRequired([['management.reason',!!stopReason.trim()]])])){setStopFeedback('Complete the highlighted required stop fields.');return;}
    if(activeTrade.legs?.length&&!stopLegId){setStopFeedback('Select an open leg or All open legs.');return;}
    stopSavingRef.current=true;setStopSaving(true);setStopFeedback('Saving stop change…');
    try{
      const stop={trade_id:activeTrade.metrics.trade_id,stop_price:newStop!,reason:stopReason||null};
      const detail=activeTrade.legs?.length
        ?stopLegId==='all'?await localApi.moveSharedLegStop(stop):await localApi.moveLegStop({leg_id:stopLegId,stop})
        :await localApi.moveTradeStop(stop);
      if(!executionReceiptMatches(detail.metrics,{sessionId:activeTrade.metrics.session_id,tradeId:activeTrade.metrics.trade_id},activeSessionIdRef.current))throw new Error('Stop receipt does not match the original Trade and Session.');
      setActiveTrade(detail);setStopSaveUncertainTradeId(null);setStopHistoryCheckedTradeId(null);
      setNewStop(null);setStopReason('');
      setMessage('Stop change saved as a new immutable risk snapshot.');
      setStopFeedback('Stop change saved.');
      if(active)try{setSessionTrades(await localApi.listSessionTrades(active.session_id));}
      catch(e){setMessage('Stop saved, but trade list refresh failed: '+String(e));}
    }catch(e){
      setStopSaveUncertainTradeId(activeTrade.metrics.trade_id);setStopHistoryCheckedTradeId(null);
      setMessage('Stop write outcome UNKNOWN; compare the immutable risk history before retrying. '+String(e));
      setStopFeedback('Stop change outcome UNKNOWN. Do not attempt another snapshot until checking Risk history.');
    }
    finally{stopSavingRef.current=false;setStopSaving(false);}
  }
  async function verifyStopWriteOutcome(){
    if(!activeTrade||stopHistoryVerifying||fillHistoryVerifying||stopSavingRef.current||fillSavingRef.current)return;
    const tradeId=activeTrade.metrics.trade_id,sessionId=activeTrade.metrics.session_id;
    setStopHistoryVerifying(true);
    try{
      const detail=await localApi.getTradeDetail(tradeId);
      if(!executionReceiptMatches(detail.metrics,{sessionId,tradeId},activeSessionIdRef.current))throw new Error('Risk history does not match the original Trade and Session.');
      setActiveTrade(previous=>previous?.metrics.trade_id===tradeId?detail:previous);
      setStopHistoryCheckedTradeId(tradeId);
      setStopFeedback('Risk history refreshed. Compare the attempted stop price and reason with timestamped snapshots. If your change is present, do NOT retry.');
    }catch(e){
      setStopHistoryCheckedTradeId(null);
      setStopFeedback('Risk history could not be verified. Retry remains blocked: '+String(e));
    }finally{setStopHistoryVerifying(false);}
  }
  function applyReview(r:TradeReview|null,ownerId:string|null=activeTrade?.metrics.trade_id??null){
    setReviewOwnerTradeId(ownerId);
    setTradeReview(r);
    setReviewDecisionQuality((r?.decision_quality as any)||'');
    setReviewExecutionQuality((r?.execution_quality as any)||'');
    setReviewManagementQuality((r?.management_quality as any)||'');
    setReviewExitReason(r?.exit_reason_code||''); setReviewExitNote(r?.exit_reason_note||'');
    setEmotionAffected(r?.emotion_affected??null); setPsychState(r?.psychology_state||''); setPsychIntensity(r?.psychology_intensity??null);
    setPsychStage((r?.psychology_stage as any)||''); setReviewMistakes(r?.mistake_type_ids||[]); setReviewNote(r?.note||'');
  }
  function loadReviewPending(){setReviewQueueRefreshToken(v=>v+1);}
  function focusQuickEntryInput(decisionId:string){
    const owner=active?.session_id,generation=sessionLoadRequestRef.current;
    window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{
      if(!owner||activeSessionIdRef.current!==owner||sessionLoadRequestRef.current!==generation)return;
      const panel=document.getElementById('journal-quick-entry');
      if(panel?.dataset.decisionId!==decisionId||!panel.getClientRects().length)return;
      const input=panel.querySelector<HTMLInputElement>('[data-validation-id="trade.entryPrice"] input');
      if(!input||input.disabled)return;
      // Avoid stealing focus from a user who already started editing this panel.
      if(panel.contains(document.activeElement))return;
      revealDestination(panel,'start');
      input.focus({preventScroll:true});
    }));
  }
  function resumeUnexecutedTradeDecision(decision:CandidateDecision){
    if(decisionSavingRef.current){
      setMessage('Wait for the current Decision save before opening a saved trade entry.');
      return;
    }
    if(!active||active.status!=='ACTIVE'||decision.decision_type!=='TRADE'||!['LONG','SHORT'].includes(decision.intended_direction??'')){
      setMessage('This saved Decision cannot be resumed as an active trade entry. Inspect its history.');
      return;
    }
    if(unexecutedSessionId!==active.session_id||!unexecutedTradeDecisions.some(d=>d.decision_id===decision.decision_id)){
      setMessage('The saved Decision is not in the verified unexecuted list. Refresh before resuming.');
      return;
    }
    if(pendingTradeDecision?.decision_id===decision.decision_id){
      continueQuickEntry();
      return;
    }
    if(tradeOpeningRef.current||entryHistoryVerifying||
       (pendingTradeDecision&&hasUncertainWrite(entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id))){
      setTradeOpeningFeedback('Finish or verify the current entry save before opening another saved Decision.');
      return;
    }
    if(!confirmDiscardUnsavedTradeCapture('to the saved TRADE Decision',false))return;
    if(!navigateNotebookPage('EXECUTION'))return;
    clearPreviousEntryValidation();
    const keepPrevious=!!pendingTradeDecision&&unsavedEntryCapture();
    if(keepPrevious)keepEntryDraft(pendingTradeDecision.decision_id);
    reviewSelectionRequestRef.current++;
    resetManagementCapture();applyReview(null,null);applyRuleCheck(null);setReviewVerifiedTradeId(null);
    const savedDraft=entryDraftsRef.current[entryDraftKey(decision.decision_id)];
    setEntryClosePrompt(false);
    setPendingTradeDecision(decision);
    setActiveTrade(null);setNotebookPage('EXECUTION');setNotebookMaxPage(v=>Math.max(v,3));
    setMultiEntry(savedDraft?.multiEntry??null);
    setEntryPrice(savedDraft?.entryPrice??null);setStopPrice(savedDraft?.stopPrice??null);
    setTradeQty(savedDraft?.quantity??1);setPlannedTarget(savedDraft?.target??null);
    setEntryOrderType(savedDraft?.orderType??'');setEntryCommissionInput(savedDraft?.commission??'');setEntryFeesInput(savedDraft?.fees??'');
    setTradeOpeningFeedback(savedDraft?'Restored in-memory unsaved entry draft; no trade or fill has been saved.':'');
    setMessage(keepPrevious?'Previous entry draft kept for this app session. Resumed the selected saved Decision.':'Resumed the selected saved Decision. Record actual entry only.');
    focusQuickEntryInput(decision.decision_id);
  }
  function beginSameZoneReentry(t:TradeMetrics){
    const zone=plan?.candidates.find(c=>c.candidate_id===t.candidate_id);
    const issue=sameZoneReentryIssue({
      sessionId:active?.session_id??null,sessionStatus:active?.status??null,
      tradeSessionId:t.session_id,tradeStatus:t.status,
      tradeZoneId:t.candidate_id,zoneId:zone?.candidate_id,zoneStatus:zone?.current_status,
    });
    if(issue){setMessage(issue);return;}
    if(!zone)return;
    if(pendingTradeDecision){setMessage('A saved TRADE decision is awaiting execution. Finish or inspect it before creating another.');return;}
    if(decisionCandidate){
      setMessage('Finish or cancel the current Decision editor before starting a new same-Zone attempt.');
      return;
    }
    if(!confirmDiscardUnsavedTradeCapture('to a same-Zone re-entry'))return;
    if(!openDecision(zone,'TRADE',t.trade_id))return;
    resetManagementCapture();
    reviewSelectionRequestRef.current++;
    setActiveTrade(null);applyReview(null,null);applyRuleCheck(null);setReviewVerifiedTradeId(null);setReviewFeedback('');
  }
  function revealVerifiedPostTradeReview(tradeId:string,request:number){
    // React must mount the newly selected Trade before scrolling. The second
    // frame waits for conditional Review markup; the request and DOM trade ID
    // guards prevent focusing a Review that belongs to a previous selection.
    window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{
      if(request!==reviewSelectionRequestRef.current)return;
      const review=document.getElementById('journal-quick-post-trade-review');
      if(review?.getAttribute('data-trade-id')!==tradeId)return;
      revealDestination(review,'start');
      review.focus({preventScroll:true});
    }));
  }
  async function openTradeDetail(t:TradeMetrics,openReview=false){
    if(!active||t.session_id!==active.session_id){
      setMessage('This Trade does not belong to the selected Session. Reopen the correct Session.');return;
    }
    if(!confirmDiscardUnsavedTradeCapture('trades / refresh Review',false))return;
    if(!navigateNotebookPage('EXECUTION'))return;
    resetManagementCapture();
    const request=++reviewSelectionRequestRef.current;
    setNotebookPage('EXECUTION');setNotebookMaxPage(v=>Math.max(v,3));
    setReviewPendingOpenNotice(openReview?'Opening saved Review for this closed Trade…':'');
    setActiveTrade(null);applyReview(null,t.trade_id);applyRuleCheck(null);setReviewVerifiedTradeId(null);setReviewFeedback('');
    try{
      const detail=await localApi.getTradeDetail(t.trade_id);
      if(reviewSelectionRequestRef.current!==request)return;
      if(detail.metrics.session_id!==t.session_id||detail.metrics.trade_id!==t.trade_id)
        throw new Error('Loaded Trade does not match its original Session and Trade ID.');
      setActiveTrade(detail);
      if(!openReview&&detail.metrics.status!=='CLOSED')window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{if(reviewSelectionRequestRef.current!==request)return;const destination=document.getElementById('journal-add-fill');if(destination?.dataset.tradeId===t.trade_id)revealDestination(destination,'start');}));
      const {review,ruleCheck}=await readVerifiedTradeReview(localApi,t.trade_id,detail.metrics.trade_id);
      if(reviewSelectionRequestRef.current!==request)return;
      applyReview(review,t.trade_id);setReviewVerifiedTradeId(t.trade_id);applyRuleCheck(ruleCheck);
      if(openReview){
        setReviewPendingOpenNotice(review?.status==='COMPLETED'?'Completed Review loaded for the selected Trade (read-only).':'Saved Review loaded for the selected Trade.');
        revealVerifiedPostTradeReview(t.trade_id,request);
      }
    }catch(e){if(reviewSelectionRequestRef.current===request){applyReview(null,t.trade_id);applyRuleCheck(null);setReviewVerifiedTradeId(null);setReviewFeedback('Review and rule-check ownership could not be verified. Reopen trade before saving.');if(openReview)setReviewPendingOpenNotice('Could not open Review: '+String(e));setMessage(String(e));}}
  }
  function toggleReviewMistake(id:string){setReviewMistakes(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);clearValidation('review.mistakes');}

  function applyRuleCheck(r:TradeRuleCheck|null){
    setTradeRuleCheck(r);
    setRuleViolationReported(r?.any_violation??null);
    setViolatedRuleIds(r?.violated_rule_version_ids||[]);
    setRuleNote(r?.note||'');
  }
  function toggleRuleViolation(id:string){setViolatedRuleIds(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);clearValidation('rule.violatedIds');}
  function sessionReviewAnswers(){return {what_went_well:srWentWell,what_went_poorly:srWentPoorly,best_decision:srBestDecision,biggest_mistake:srBiggestMistake,market_learning:srMarketLearning,next_improvement:srNextImprovement,overall_assessment:srOverall,plan_quality:srPlanQuality,discipline:srDiscipline};}
  function sessionReviewDirty(){return sessionReviewOwner===active?.session_id&&hasUnsavedSessionReview(sessionReviewAnswers(),sessionReview);}
  function allowSessionReviewSwitch(){
    if(sessionReviewSavingRef.current){setMessage('Finish the Session Review save before switching sessions.');return false;}
    if(sessionReviewDirty()){setMessage('Save the unfinished Session Review draft before switching sessions.');return false;}
    return true;
  }
  function resetSessionReviewOwner(){sessionReviewRequestRef.current++;setSessionReviewOwner(null);setSessionReviewLoading(false);setShowSessionReview(false);setSessionReviewSummary(null);setSessionReviewFeedback('');applySessionReview(null);}
  function applySessionReview(r:SessionReview|null){
    setSessionReview(r); setSrWentWell(r?.what_went_well||''); setSrWentPoorly(r?.what_went_poorly||''); setSrBestDecision(r?.best_decision||'');
    setSrBiggestMistake(r?.biggest_mistake||''); setSrMarketLearning(r?.market_learning||''); setSrNextImprovement(r?.next_improvement||'');
    setSrOverall((r?.overall_assessment as any)||''); setSrPlanQuality((r?.plan_quality as any)||''); setSrDiscipline((r?.discipline as any)||'');
  }
  async function openSessionReview(){
    if(!active||sessionReviewSavingRef.current||sessionReviewLoading)return;
    if(!allowCustomEditorTransition('refreshing Session Review'))return;
    if(sessionReviewDirty()&&!window.confirm('Reload saved Session Review and discard only the unsaved answers?'))return;
    const owner=active.session_id, generation=sessionLoadRequestRef.current, request=++sessionReviewRequestRef.current;
    const current=()=>activeSessionIdRef.current===owner&&sessionLoadRequestRef.current===generation&&sessionReviewRequestRef.current===request;
    setShowSessionReview(true);setSessionReviewLoading(true);setSessionReviewOwner(null);setSessionReviewFeedback('Checking saved Session Review…');
    try{
      const [summary,review]=await Promise.all([localApi.getSessionReviewSummary(owner),localApi.getSessionReview(owner)]);
      if(!current())return;
      const issue=sessionReviewOwnerIssue(owner,summary,review);if(issue)throw Error(issue);
      setSessionReviewSummary(summary);applySessionReview(review);setSessionReviewOwner(owner);setSessionReviewFeedback('');
    }catch(e){if(current()){setSessionReviewFeedback('Session Review unavailable. Refresh before editing: '+String(e));}}
    finally{if(current())setSessionReviewLoading(false);}
  }
  async function saveSessionReview(finalize=false){
    if(!active||sessionReviewSavingRef.current||sessionReviewLoading)return;
    if(sessionReviewOwner!==active.session_id||sessionReview?.status==='COMPLETED'){setSessionReviewFeedback('Verify the editable Session Review before saving.');return;}
    if(!allowCustomEditorTransition('saving the session review'))return;
    if(finalize && blockMissing(sessionReviewRequiredIssues(requirementOverrides,{
      'sessionReview.wentWell':srWentWell,
      'sessionReview.nextImprovement':srNextImprovement,
      'sessionReview.wentPoorly':srWentPoorly,
      'sessionReview.bestDecision':srBestDecision,
      'sessionReview.biggestMistake':srBiggestMistake,
      'sessionReview.marketLearning':srMarketLearning,
      'sessionReview.overall':srOverall,
      'sessionReview.planQuality':srPlanQuality,
      'sessionReview.discipline':srDiscipline,
    }))){setSessionReviewFeedback('Complete highlighted required fields before closing the session.');return;}
    const owner=active.session_id, generation=sessionLoadRequestRef.current;
    sessionReviewSavingRef.current=true;setSessionReviewSaving(true);setSessionReviewFeedback('Checking required fields…');
    try{
    if(finalize){
      // Session Review custom data are owned by the persisted review_id, never the session ID.
      // First save a draft to establish the canonical owner; do not create an unreviewable
      // or partly finalized record simply to satisfy a custom field.
      try{
        if(!sessionReview?.review_id){
          const definitions=await localApi.listCustomFieldDefinitions();
          if(definitions.some(field=>field.active&&field.stage==='session-review'&&field.required)){
            setSessionReviewFeedback('Save the Session Review draft first, then fill its required custom fields before completing.');
            return;
          }
        }else{
          const issues=await missingRequiredCustomValues(localApi,'session-review',sessionReview.review_id);
          if(issues.length){
            const ids=issues.map(issue=>customFieldFocusId('session-review',sessionReview.review_id,issue.fieldId));
            setValidationErrors(ids);
            setValidationIssueLabels(v=>({...v,...Object.fromEntries(issues.map((issue,index)=>[ids[index],issue.label]))}));
            setSessionReviewFeedback('Save required Session Review custom values: '+issues.map(issue=>issue.label).join(', ')+'.');
            jumpToRequiredField(customFieldFocusId('session-review',sessionReview.review_id,issues[0].fieldId));
            return;
          }
        }
      }catch(e){
        setSessionReviewFeedback('Session Review not completed: could not verify required custom values. '+String(e));
        return;
      }
    }
    setSessionReviewFeedback(finalize?'Completing session review…':'Saving session review draft…');
    const input={session_id:owner,what_went_well:srWentWell||null,what_went_poorly:srWentPoorly||null,best_decision:srBestDecision||null,biggest_mistake:srBiggestMistake||null,market_learning:srMarketLearning||null,next_improvement:srNextImprovement||null,plan_quality:srPlanQuality||null,discipline:srDiscipline||null,overall_assessment:srOverall||null,setup_selection:sessionReview?.setup_selection??null,execution:sessionReview?.execution??null,risk_management:sessionReview?.risk_management??null,trade_management:sessionReview?.trade_management??null,notes:sessionReview?.notes??null,finalize};
    try{
      const receipt=await localApi.saveSessionReview(input);
      const saved=await localApi.getSessionReview(owner);
      const issue=sessionReviewReceiptIssue(input,receipt,saved,sessionReview?.review_id);if(issue)throw Error(issue);
      if(activeSessionIdRef.current!==owner||sessionLoadRequestRef.current!==generation)return;
      applySessionReview(saved);setSessionReviewFeedback(finalize?'Session review completed and locked.':'Session review draft saved.');
      setMessage(finalize?'Session review completed and session closed.':'Session review draft saved.');
      if(finalize)setActive(a=>a?.session_id===owner?{...a,status:'CLOSED'}:a);
      await refresh();
    }catch(e){setSessionReviewOwner(null);setSessionReviewFeedback('Save not confirmed. Refresh saved Session Review before retrying: '+String(e));setMessage(String(e));}
    }finally{sessionReviewSavingRef.current=false;setSessionReviewSaving(false);}
  }
  async function saveReview(finalize=false){
    if(!activeTrade||reviewSavingRef.current)return;
    if(!allowCustomEditorTransition('saving the trade review'))return;
    if(reviewOwnerTradeId!==activeTrade.metrics.trade_id||reviewVerifiedTradeId!==activeTrade.metrics.trade_id){setReviewFeedback('Review status is not verified. Reopen this trade before saving.');return;}
    if(isCompletedReviewForTrade(tradeReview,reviewOwnerTradeId,activeTrade.metrics.trade_id)){setReviewFeedback('Review already completed and locked.');return;}
    const savingTradeId=activeTrade.metrics.trade_id;
    const reviewRequestAtStart=reviewSelectionRequestRef.current;
    reviewSavingRef.current=true;setReviewSaving(true);setReviewFeedback('Checking required fields…');
    try{
    const missing=reviewCompletionIssues(finalize,requirementOverrides,{
      decisionQuality:reviewDecisionQuality,
      executionQuality:reviewExecutionQuality,
      managementQuality:reviewManagementQuality,
      exitReason:reviewExitReason,
      exitNote:reviewExitNote,
      reviewNote,
      ruleNote,
      ruleViolationReported,
      violatedRuleIds,
      emotionAffected,
      psychologyState:psychState,
      psychologyStage:psychStage,
      psychologyIntensity:psychIntensity,
    });
    if(blockMissing(missing)){setReviewFeedback('Complete highlighted required fields before saving.');return;}
    if(finalize){
      try{
        const [tradeMissing,reviewMissing]=await Promise.all([
          missingRequiredCustomValues(localApi,'trade',activeTrade.metrics.trade_id),
          missingRequiredCustomValues(localApi,'post-trade-review',activeTrade.metrics.trade_id),
        ]);
        if(tradeMissing.length||reviewMissing.length){
          setValidationErrors([...tradeMissing.map(x=>customFieldFocusId('trade',activeTrade.metrics.trade_id,x.fieldId)),...reviewMissing.map(x=>customFieldFocusId('post-trade-review',activeTrade.metrics.trade_id,x.fieldId))]);
          setValidationIssueLabels(v=>({...v,...Object.fromEntries([...tradeMissing.map(x=>[customFieldFocusId('trade',activeTrade.metrics.trade_id,x.fieldId),x.label]),...reviewMissing.map(x=>[customFieldFocusId('post-trade-review',activeTrade.metrics.trade_id,x.fieldId),x.label])])}));
          const first=tradeMissing[0]??reviewMissing[0];
          const firstStage:CustomFieldOwnerStage=tradeMissing.length?'trade':'post-trade-review';
          setMessage('Save required Trade/Review custom fields before completing: '+[
            ...tradeMissing.map(x=>'Trade: '+x.label),
            ...reviewMissing.map(x=>'Post-trade review: '+x.label),
          ].join(', ')+'.');
          setReviewFeedback('Save the named required custom fields before completing.');
          jumpToRequiredField(customFieldFocusId(firstStage,savingTradeId,first.fieldId));
          return;
        }
      }catch(e){setReviewFeedback('Required field check failed. Verify existing values before retrying.');setMessage('Review not completed: required custom fields could not be verified. '+String(e));return;}
    }
    setReviewFeedback(finalize?'Completing review…':'Saving draft…');
    try{
      const ruleSelection = ruleViolationReported ? violatedRuleIds : [];
      const ruleChanged = !tradeRuleCheck || tradeRuleCheck.any_violation !== ruleViolationReported
        || (tradeRuleCheck.note || '') !== ruleNote
        || tradeRuleCheck.violated_rule_version_ids.length !== ruleSelection.length
        || ruleSelection.some(id => !tradeRuleCheck.violated_rule_version_ids.includes(id));
      const ruleInput=ruleViolationReported===null?null:{trade_id:savingTradeId,any_violation:ruleViolationReported,violated_rule_version_ids:ruleSelection,note:ruleNote||null};
      if(ruleInput && ruleChanged){
        const rc=await localApi.saveTradeRuleCheck(ruleInput);
        const persisted=await localApi.getTradeRuleCheck(savingTradeId);
        const issue=ruleCheckReceiptIssue(ruleInput,rc,persisted,tradeRuleCheck?.trade_rule_check_id);if(issue)throw Error(issue);
        applyRuleCheck(persisted);
      }
      const input={trade_id:activeTrade.metrics.trade_id,decision_quality:reviewDecisionQuality||null,execution_quality:reviewExecutionQuality||null,management_quality:reviewManagementQuality||null,exit_reason_code:reviewExitReason||null,exit_reason_note:reviewExitNote||null,emotion_affected:emotionAffected,psychology_state:emotionAffected?psychState||null:null,psychology_intensity:emotionAffected?psychIntensity:null,psychology_stage:emotionAffected?(psychStage||null):null,mistake_type_ids:reviewMistakes,note:reviewNote||null,finalize};
      const receipt=await localApi.saveTradeReview(input);
      const {review:r,ruleCheck:verifiedRules}=await readVerifiedTradeReview(localApi,savingTradeId,savingTradeId);
      const issue=tradeReviewReceiptIssue(input,receipt,r,tradeReview?.review_id)||ruleCheckReceiptIssue(ruleInput,verifiedRules,verifiedRules,tradeRuleCheck?.trade_rule_check_id);if(issue)throw Error(issue);
      if(reviewSelectionRequestRef.current===reviewRequestAtStart){applyRuleCheck(verifiedRules);applyReview(r,savingTradeId);setReviewQueueRefreshToken(v=>v+1);setReviewPendingOpenNotice('');setReviewFeedback(finalize?'Review completed and locked.':'Review draft saved.');}
      setMessage(finalize?'Post-trade review completed and locked.':'Review draft saved.');
    }catch(e){setReviewVerifiedTradeId(null);setReviewFeedback('Save not confirmed. Reopen this Trade to verify the saved Review before retrying.');setMessage(String(e));}
    }finally{reviewSavingRef.current=false;setReviewSaving(false);}
  }

  const verifiedUnexecutedTradeDecisions=unexecutedSessionId===active?.session_id?unexecutedTradeDecisions:[];
  const tickStep=active?.instrument_tick_size??instruments.find(x=>x.symbol===instrument)?.tick_size??0.01;
  const entryRiskPreview=previewEntryRisk({entry:entryPrice,stop:stopPrice,quantity:tradeQty,
    tickSize:active?.instrument_tick_size??NaN,pointValue:active?.instrument_point_value??NaN,
    direction:pendingTradeDecision?.intended_direction,target:plannedTarget});

  const groupedSources=useMemo(()=>groupLevelSourcesForDisplay(sources),[sources]);
  async function createSourceInPicker(label:string,group:string){
    const item=await localApi.createLevelSource({label,source_group:group});
    setSources(old=>[...old.filter(x=>x.source_type_id!==item.source_type_id),item]);
    return item;
  }
  async function refreshStandardOptions(){
    const [evidence, mistakes, nextRules] = await Promise.all([
      localApi.listEvidenceTypes(true), localApi.listMistakeTypes(), localApi.listRules(),
    ]);
    setEvidenceTypes(evidence);setMistakeTypes(mistakes);setRules(nextRules);
  }
  const groupedEvidence=useMemo(()=>groupOrderedOptions(evidenceTypes,item=>item.family),[evidenceTypes]);
  const timeLabel=(iso:string)=>{try{return new Date(iso).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});}catch{return iso;}};
  const activeCandidates=plan?.candidates.filter(c=>ACTIVE_STATES.has(c.current_status))??[];
  const longZones=activeCandidates.filter(c=>c.directional_intent==='LONG');
  const shortZones=activeCandidates.filter(c=>c.directional_intent==='SHORT');
  const conditionalZones=activeCandidates.filter(c=>!['LONG','SHORT'].includes(c.directional_intent));
  const activeTheme=resolvedTheme(appearance.theme,prefersDark);

  return <FieldGuidanceProvider><main className="appShell" data-theme={activeTheme.toLowerCase()} data-font-size={appearance.fontSize.toLowerCase()} data-font-family={appearance.fontFamily.toLowerCase()} data-background-tone={appearance.backgroundTone.toLowerCase()} data-accent={appearance.accent.toLowerCase()} data-visual-mode={appearance.visualMode.toLowerCase()}>
    <header className="topbar"><div><p className="eyebrow">Personal Trading Journal</p><h1>Planning + Decisions + Execution</h1></div><div className="topActions"><button onClick={()=>setShowGuide(true)}><JournalIcon name="help"/>Guide</button><button className={quickMode?'modeButton activeMode':'modeButton'} onClick={()=>setQuickMode(true)}>Quick</button><button className={!quickMode?'modeButton activeMode':'modeButton'} onClick={()=>setQuickMode(false)}>Detailed</button><span className="statusText">{message}</span>{quickShortcutReport&&<small role="status" title={quickShortcutReport.error??'Registered with Windows'}>{quickShortcutReport.registered?'Ctrl+Alt+J registered':'Ctrl+Alt+J unavailable — use the Taskbar (check for key conflicts)'}</small>}</div></header>
    {draftNavigationWarning&&reviewDraftBlocked&&<section id="journal-draft-navigation-guard" className="draftNavigationGuard" role="alert"><strong><JournalIcon name="stop"/>Navigation paused — unfinished local draft</strong><p>Nothing has been discarded. Resolve the draft, then retry your navigation. If a write is uncertain, verify saved history first.</p><div className="rowActions">{Array.from(decisionReviewDrafts.current).some(key=>key.startsWith('context:'))&&<button type="button" onClick={()=>{const node=document.getElementById('journal-market-context-capture');if(node instanceof HTMLDetailsElement)node.open=true;revealDestination(node);}}>Go to context draft: keep, edit or discard</button>}{Array.from(decisionReviewDrafts.current).some(key=>key.startsWith('weekly:'))&&<button type="button" onClick={()=>{const node=document.getElementById('journal-weekly-action');if(node instanceof HTMLDetailsElement)node.open=true;revealDestination(node);}}>Go to weekly draft</button>}<button type="button" onClick={()=>setDraftNavigationWarning(false)}>Stay and continue editing</button></div></section>}
    {validationErrors.length>0&&!showAnalysis&&!showSettings&&<section className="panel requiredNavigator" role="alert" aria-label="Required fields to complete">
      <div className="panelTitle"><strong>Complete {validationErrors.length} highlighted required field{validationErrors.length===1?'':'s'}</strong><button type="button" onClick={()=>{requiredFocusRequestRef.current++;setValidationErrors([]);setMessage(v=>v.startsWith('Missing required field')?'':v);}}>Dismiss</button></div>
      <div className="rowActions">{validationErrors.map(id=><button key={id} type="button" className="requiredJump" onClick={()=>jumpToRequiredField(id)}>{fieldText[id]?.label?.trim()||validationIssueLabels[id]||FIELD_DEFINITION_BY_ID[id]?.label||id}</button>)}</div>
      <p className="subtle">Select an item to open its page and focus the missing field. Fixing a field removes its highlight; saved custom values must be confirmed before completing.</p>
    </section>}
    {!showAnalysis && !showSettings && <div className="journeyStrip" aria-label="Trading journal workflow">
      <div className="journeyHeading"><strong>YOUR WORKFLOW</strong><span>{active ? `${active.session_date} · ${active.instrument_symbol} · ${active.environment}` : 'Start a DEMO session to begin'}</span></div>
      <div className="journeySteps">
        <div className={active ? 'journeyStep journeyDone' : 'journeyStep journeyCurrent'}><span>01</span><b><JournalIcon name="session"/>Session</b><small>{active ? 'Selected' : 'Start here'}</small></div>
        <div className={plan ? 'journeyStep journeyDone'+(notebookPage==='PLAN'?' journeyActivePage':'') : active ? 'journeyStep journeyCurrent' : 'journeyStep'}><span>02</span><b><JournalIcon name="zone"/>Planning</b><small>{plan ? 'Confirmed' : active ? 'Draft / confirm' : 'Next'}</small>{active?.status==='DRAFT' && !plan && <div className="journeyDraftLinks"><button type="button" disabled={draftBusy} onClick={()=>saveAndAdvanceDraft(1)}>Plan</button><button type="button" disabled={draftBusy} onClick={()=>saveAndAdvanceDraft(2)}>Opportunity Zones</button><button type="button" disabled={draftBusy} onClick={()=>saveAndAdvanceDraft(3)}>Review</button></div>}</div>
        <div className={plan ? 'journeyStep journeyAvailable'+(notebookPage==='EVIDENCE'?' journeyActivePage':'') : 'journeyStep'}><span>03</span><b><JournalIcon name="evidence"/>Evidence</b><small>{plan ? (sessionEvidenceCount?.plan===plan&&sessionEvidenceCount.count!==null ? `${sessionEvidenceCount.count} Zone observations` : 'Zone evidence count unavailable') : 'Record what happened'}</small>{plan && plan.candidates.length>0 && <button type="button" className="journeyJump" onClick={openQuickZones}>Select zone ↓</button>}</div>
        <div className={plan ? 'journeyStep journeyAvailable'+(notebookPage==='DECISION'?' journeyActivePage':'') : 'journeyStep'}><span>04</span><b><JournalIcon name="checklist"/>Decision</b><small>{plan ? `${Object.values(candidateDecisions).reduce((n,items)=>n+items.length,0)} decisions` : 'Trade / No-trade / Missed'}</small>{plan && plan.candidates.length>0 && <button type="button" className="journeyJump" onClick={openQuickZones}>Select zone ↓</button>}</div>
        <div className={plan ? 'journeyStep journeyAvailable'+(notebookPage==='EXECUTION'?' journeyActivePage':'') : 'journeyStep'}><span>05</span><b><JournalIcon name="entry"/>Execution</b><small>{plan ? `${sessionTrades.length} actual trade(s)` : 'Actual fills & risk'}</small>{plan && sessionTrades.length>0 && <button type="button" className="journeyJump" onClick={()=>{if(navigateNotebookPage('EXECUTION'))window.requestAnimationFrame(()=>revealDestination(document.getElementById('journal-session-trades')));}}>View trades ↓</button>}</div>
        <div className={plan ? 'journeyStep journeyAvailable'+(notebookPage==='REVIEW'?' journeyActivePage':'') : 'journeyStep'}><span>06</span><b><JournalIcon name="review"/>Review</b><small>{sessionReview?.status==='COMPLETED' ? 'Session review completed' : 'Process & learning'}</small>{plan && <button type="button" className="journeyJump" onClick={()=>{if(navigateNotebookPage('REVIEW')){if(!showSessionReview)void openSessionReview();window.requestAnimationFrame(()=>revealDestination(document.getElementById('journal-session-review')));}}}>Session review ↓</button>}</div>
      </div>
      <p className="journeyNote">Session selected and Planning confirmed refer to saved milestones. Evidence, Decision and Execution can repeat. The highlighted notebook tab identifies the current page; available stages are not permanently complete.</p>
    </div>}
    <div className="layout">
      <aside className="sidebar">
        <button onClick={newSession}><JournalIcon name="session"/>New session</button>
        <button onClick={()=>{if(!allowDecisionReviewLeave())return;setShowAnalysis(false);refresh()}}><JournalIcon name="refresh"/>Refresh sessions</button>
        <button className={showAnalysis?'activeMode':''} onClick={()=>void openAnalysis()}><JournalIcon name="analytics"/>Analyze</button>
        <button type="button" onClick={()=>void openAnalysis('setup')}><JournalIcon name="plan"/>Setup Playbook</button>
        
        <button className={showSettings?'activeMode':''} onClick={()=>{if(!allowCustomAdminLeave())return;setShowAnalysis(false);setShowSafety(false);setSettingsSection('APPEARANCE');setShowSettings(true);window.scrollTo(0,0)}}><JournalIcon name="settings"/>Settings</button>
        <button onClick={async()=>{if(!allowCustomEditorTransition('opening Backup'))return;setShowRoadmap(false);setShowAnalysis(false);setShowSettings(false);setShowSafety(true);window.scrollTo(0,0);await refreshSafety();}} disabled={backupBusy}><JournalIcon name="backup"/>Backup &amp; Safety</button>
        <details className="panel" aria-label="Windows quick shortcut diagnosis" style={{padding:9,overflowWrap:'anywhere'}}>
          <summary>Quick shortcut · Ctrl+Alt+J</summary>
          <p className="subtle">{quickShortcutReport===null?'Checking Windows registration…':quickShortcutReport.registered?'Ctrl+Alt+J: registered with Windows':'Ctrl+Alt+J: unavailable'}</p>
          {quickShortcutReport&&<p className="subtle">Detected key presses: {quickShortcutReport.trigger_count}{quickShortcutReport.error?' · '+quickShortcutReport.error:''}</p>}
          <button type="button" onClick={()=>void refreshQuickShortcutReport()}><JournalIcon name="help"/>Check shortcut status</button>
        </details>

        {isPackageCDemo&&<button className={showRoadmap?'activeMode':''} onClick={()=>{if(!allowCustomEditorTransition('opening Feature Roadmap'))return;setShowRoadmap(true);setShowSettings(false);setShowAnalysis(false);setShowSafety(false);window.scrollTo(0,0);}}><JournalIcon name="plan"/>Feature Roadmap</button>}
        <div className="recent"><strong id="ptj-recent-heading">Recent</strong><div className="recentList" role="region" aria-labelledby="ptj-recent-heading" tabIndex={0}>{lastOpenedSessionId&&sessions.some(s=>s.session_id===lastOpenedSessionId)&&<button type="button" className="sessionLink" onClick={()=>{const previous=sessions.find(s=>s.session_id===lastOpenedSessionId);if(previous)void loadActive(previous);}}>{active?.session_id===lastOpenedSessionId?"Current session":"Resume last opened session"}<small>{sessions.find(s=>s.session_id===lastOpenedSessionId)?.session_date} · {sessions.find(s=>s.session_id===lastOpenedSessionId)?.instrument_symbol} · {lastOpenedSessionId.slice(-6)}</small></button>}{sessions.map(s=><button className={active?.session_id===s.session_id?'sessionLink activeMode':'sessionLink'} key={s.session_id} aria-current={active?.session_id===s.session_id?'true':undefined} onClick={()=>loadActive(s)}>{s.session_date} · {s.instrument_symbol}<small>{s.status} · {s.session_id.slice(-6)}{active?.session_id===s.session_id?' · OPEN NOW':lastOpenedSessionId===s.session_id?' · LAST OPENED':''}</small></button>)}</div></div>
        <details className="guidedMore" aria-label="Reviews pending across sessions">
          <summary><JournalIcon name="pending"/>Review backlog {crossSessionReviewQueue!==null?'· '+crossSessionReviewQueue.length+(crossSessionReviewQueue.length===250?'+':''):''}</summary>
          <p className="subtle">Closed trades awaiting Review across sessions. Select a trade to open its saved session and exact Review. This does not block new entries; unsaved-input guards still apply.</p>
          <button type="button" disabled={crossSessionReviewLoading} onClick={loadReviewPending}>{crossSessionReviewLoading?'Checking…':'Refresh backlog'}</button>
          {crossSessionReviewError&&<p role="alert" className="warningBox">{crossSessionReviewError}</p>}
          {crossSessionReviewLoading&&<p role="status">Checking saved Review status…</p>}
          {crossSessionReviewQueue!==null&&!crossSessionReviewLoading&&<>
            <label>Find session or instrument<input type="search" value={crossSessionReviewSearch} onChange={e=>setCrossSessionReviewSearch(e.target.value)} placeholder="Instrument, date, Zone, note or ID"/></label>
            {crossSessionReviewQueue.length===0&&<p className="subtle" role="status">No closed trades awaiting Review in the journal.</p>}
            {filterCrossSessionPendingReviews(crossSessionReviewQueue,crossSessionReviewSearch,12).map(item=>
              <button type="button" key={item.trade_id} className="sessionLink" onClick={()=>void loadActive(item.session,item.trade_id)}>
                {item.session.session_date} · {item.session.instrument_symbol} · {item.session.environment} · {item.direction}
                <small>{item.review_status==='DRAFT'?'Resume draft Review':'Review not started'} · Open Review</small>
                <small className="recordIdentity">{tradeDecisionContext(item.identity)}</small>
              </button>)}
            {crossSessionReviewQueue.length===250&&<p className="subtle">Showing at most 250 recent pending trades. Older records remain in their sessions.</p>}
          </>}
        </details>
      </aside>

      <section className={showAnalysis?"workspace analyticsWorkspace":"workspace"}>
        {showGuide&&<div className="guideOverlay" onClick={()=>setShowGuide(false)}><div className="guideCard" onClick={e=>e.stopPropagation()}><div className="panelTitle"><div><h2><JournalIcon name="help"/>Quick workflow guide</h2><p className="subtle">Follow the journal from plan to review. Optional fields can stay empty.</p></div><button onClick={()=>setShowGuide(false)}>Close</button></div><ol className="guideSteps"><li><b>Start session</b> — choose date, instrument, and environment.</li><li><b>Initial plan</b> — set market outlook, scenarios and opportunity zones. Need to see = confirmation; Abandon if = invalidation.</li><li><b>Confirm plan</b> — the original plan is locked; later changes become revisions.</li><li><b>Live session</b> — update zone status, add evidence, or add a live zone.</li><li><b>Decision</b> — record Trade, No-trade, or Missed.</li><li><b>Execution</b> — add fills, partial exits, and stop changes.</li><li><b>Review</b> — decision quality, exceptions, session review, then backup.</li></ol><p className="guideTip"><b>Quick</b> for normal use; <b>Detailed</b> only when you need extra research detail.</p></div></div>}
        {showSettings&&(settingsSection==='APPEARANCE'
          ?<AppearanceManager onClose={()=>setShowSettings(false)} onInstruments={()=>setSettingsSection('INSTRUMENTS')} onSources={()=>setSettingsSection('SOURCES')} onRequirements={()=>setSettingsSection('REQUIREMENTS')} value={appearance} onSave={saveAppearance}/>
          :settingsSection==='INSTRUMENTS'
            ?<InstrumentManager onClose={()=>setShowSettings(false)} onSwitch={()=>setSettingsSection('SOURCES')} onRequirements={()=>setSettingsSection('REQUIREMENTS')} onAppearance={()=>setSettingsSection('APPEARANCE')} onChanged={refreshInstruments}/>
            :settingsSection==='SOURCES'
              ?<LevelSourceManager onClose={()=>setShowSettings(false)} onSwitch={()=>setSettingsSection('INSTRUMENTS')} onRequirements={()=>setSettingsSection('REQUIREMENTS')} onAppearance={()=>setSettingsSection('APPEARANCE')} onChanged={async()=>setSources(await localApi.listLevelSources())}/>
               :<FieldRequirementManager onStandardOptionsChanged={refreshStandardOptions} onCustomAdminLockChanged={locked=>{customAdminLockedRef.current=locked;}} onClose={()=>{if(allowCustomAdminLeave())setShowSettings(false)}} onInstruments={()=>{if(allowCustomAdminLeave())setSettingsSection('INSTRUMENTS')}} onSources={()=>{if(allowCustomAdminLeave())setSettingsSection('SOURCES')}} onAppearance={()=>{if(allowCustomAdminLeave())setSettingsSection('APPEARANCE')}} overrides={requirementOverrides} visibility={fieldVisibility} placements={fieldPlacements} order={fieldOrder} fieldText={fieldText} onFieldTextChanged={async()=>setFieldText(await localApi.getFieldTextPreferences())} onOrderChanged={async()=>setFieldOrder(await localApi.getFieldOrderPreferences())} onPlacementChanged={async()=>setFieldPlacements(await localApi.getFieldPlacementPreferences())} onVisibilityChanged={async()=>setFieldVisibility(await localApi.getFieldVisibilityPreferences())} customPresentation={customPresentation} customPresentationReady={customPresentationReady} customPresentationError={customPresentationError} customCatalogBlocked={customCatalogBlocked} onCustomPresentationChanged={async()=>{const p=await localApi.getCustomFieldPresentation();setCustomPresentation(p);setCustomPresentationReady(true);setCustomPresentationError('');if(!dirtyCustomEditorsRef.current.size)setCustomCatalogRevision(v=>v+1);}} onChanged={refreshRequirements}/>)}
        
        {active&&<>
          {/* The owner is the Session ID, not the currently open overlay/page.
              Keep both saved and unsaved in-memory Custom Field drafts mounted
              through Settings/Analysis/Safety/Roadmap and Quick page switches. */}
          <div style={{display:!showRoadmap&&!showSettings&&!showAnalysis&&!showSafety&&showSessionCustomFieldsOnPage(quickMode,!!plan,notebookPage)?'block':'none'}}>
            <OwnerCustomFields onDraftDirtyChange={reportCustomEditorDraft} key={"session-select-"+active.session_id+'-catalog-'+customCatalogRevision} ownerId={active.session_id} ownerStage="session" quickMode={quickMode} presentation={customPresentation} presentationReady={customPresentationReady} validationErrors={validationErrors} onSaved={clearValidation}/>
            <CustomFieldHistoryPanel key={'plan-custom-history-'+active.session_id} ownerId={active.session_id} scope="plan"/>
          </div>
          {active.status==='DRAFT'&&!plan&&
            <div style={{display:!showRoadmap&&!showSettings&&!showAnalysis&&!showSafety?'block':'none'}}>
              <OwnerCustomFields onDraftDirtyChange={reportCustomEditorDraft} key={"premarket-plan-select-"+active.session_id+'-catalog-'+customCatalogRevision} ownerId={active.session_id} ownerStage="premarket-plan" quickMode={quickMode} presentation={customPresentation} presentationReady={customPresentationReady} validationErrors={validationErrors} onSaved={clearValidation}/>
            </div>}
        </>}
        
        {active&&!showRoadmap&&!showSettings&&!showAnalysis&&!showSafety&&plan&&(!quickMode||notebookPage==='DECISION')&&<section className="panel" aria-label="Quick capture" style={{padding:16,marginBottom:16}}>
          <div className="panelTitle"><div><h2><JournalIcon name="entry"/>Quick capture</h2><p className="subtle">Current session · choose a Zone, then record a decision. Execution is separate.</p>{quickShortcutReport&&<p className="subtle" role="status">Windows shortcut: {quickShortcutReport.registered?'Ctrl+Alt+J registered':'Ctrl+Alt+J unavailable (another app may own it)'}</p>}</div></div>
          <div className="rowActions" style={{display:'flex',flexWrap:'wrap',gap:8,alignItems:'center'}}>
            <button type="button" onClick={openQuickZones} disabled={active.status==='DRAFT'?(draftBusy||showDraftSetup||draftSetupSaving||confirmingPlan):!plan}>View Zones</button>
            {active.status!=='DRAFT'&&plan&&<>
              <label htmlFor="quick-zone-choice">Zone</label>
              <select id="quick-zone-choice" aria-label="Choose current session Zone" value={quickZoneId} onChange={e=>{
                // Never silently discard a Decision editor, including direction/type-only drafts.
                const disposition=quickDecisionSwitchDisposition(decisionCandidate?.candidate_id??null,decisionCandidate?decisionType:null,e.target.value,null,decisionEditorHasUnsavedInput());
                if(disposition==='SAME')return;
                if(disposition==='PROMPT'){requestCloseDecisionEditor();return;}
                if(decisionCandidate){
                  if(!confirmCloseDecisionEditor())return;
                  setDecisionCandidate(null);
                }
                setQuickZoneId(e.target.value);
              }}><option value="">Choose Zone</option>{plan.candidates.map(c=><option key={c.candidate_id} value={c.candidate_id}>{c.label||'Unnamed zone'} · {c.directional_intent}</option>)}</select>
              <button type="button" disabled={!quickZoneId||evidenceSaving||decisionSaving} onClick={()=>{
                const zone=plan.candidates.find(c=>c.candidate_id===quickZoneId);if(!zone)return;
                // openEvidence owns the visible Decision leave gate and any pending target.
                // Clearing Decision here would bypass that gate and lose its draft.
                void openEvidence(zone);
              }}><JournalIcon name="evidence"/>Record evidence</button>
              {(['TRADE','NO_TRADE','MISSED'] as const).map(type=><button key={type} type="button" disabled={!quickZoneId} onClick={()=>{
                const zone=plan.candidates.find(c=>c.candidate_id===quickZoneId);if(!zone)return;
                const disposition=quickDecisionSwitchDisposition(decisionCandidate?.candidate_id??null,decisionCandidate?decisionType:null,zone.candidate_id,type,decisionEditorHasUnsavedInput());
                if(disposition==='PROMPT'){requestCloseDecisionEditor();return;}
                if(disposition==='SWITCH')void openDecision(zone,type);
                window.requestAnimationFrame(()=>revealDestination(document.getElementById('journal-quick-decision')));
              }}>{type==='NO_TRADE'?'NO TRADE':type}</button>)}
            </>}
            {pendingTradeDecision&&<button type="button" className="primary" onClick={continueQuickEntry} disabled={tradeOpening}>Continue trade entry</button>}
          </div>
          <small className="subtle">Selecting a decision does not create an entry or fill; save it in the decision form.</small>
        </section>}
        {active&&<div className="sessionContextBar"><span><b><JournalIcon name="session"/>Session</b>{active.session_date}</span><span><b><JournalIcon name="zone"/>Instrument</b>{active.instrument_symbol}</span><span><b><JournalIcon name="settings"/>Environment</b>{active.environment.replaceAll('_',' ')}</span><small>{active.status==='DRAFT'?'Draft: session setup can still be edited before plan confirmation.':'Confirmed session: identity is preserved in history; plan changes use revisions.'}</small></div>}
        {analyticsMounted&&<div key={runtimeReadiness?.draft_namespace??''} hidden={!showAnalysis} className="analyticsRetained"><div hidden={analyticsLoading}><AnalyticsPanel databasePath={runtimeReadiness?.draft_namespace??''} selectedWeek={analyticsWeek} setSelectedWeek={setAnalyticsWeek} reviewDraftBlocked={reviewDraftBlocked} onReviewVerified={updateVerifiedDecisionReview} onReviewDraft={reportDecisionReviewDraft} filter={journalFilter} appliedFilter={appliedJournalFilter} analyticsLoading={analyticsLoading} analyticsError={analyticsError} patchFilter={patchJournalFilter} apply={()=>refreshAnalytics()} rows={journalRows} filterCatalogRows={filterCatalogRows} filterCatalogError={filterCatalogError} instruments={instruments} decisionOnlyRows={decisionOnlyRows} decisionReasonRows={decisionReasonRows} decisionOnlyError={decisionOnlyError} summary={analytics} mistakes={mistakeSummary} sources={sources} evidenceTypes={allEvidenceTypes} openTrade={async(id)=>{if(!allowDecisionReviewLeave())return;try{const d=await localApi.getTradeDetail(id);const sess=sessions.find(x=>x.session_id===d.metrics.session_id);if(!sess)throw new Error('Trade journal owner Session not found. Refresh sessions before opening the Trade.');const origin={top:window.scrollY,tradeId:id,database:runtimeReadiness?.draft_namespace??''};analyticsReturnFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setAnalyticsReturn(origin);await loadActive(sess,d.metrics.trade_id,true);}catch(e){setMessage(String(e));}}} quickMode={quickMode} fieldVisibility={fieldVisibility} fieldPlacements={fieldPlacements} fieldText={fieldText} fieldOrder={fieldOrder} requirementOverrides={requirementOverrides}/></div>{showAnalysis&&analyticsLoading&&<p role="status">Reading current journal analytics…</p>}</div>}
        {!showAnalysis&&analyticsReturn&&<div className="panel analyticsReturnBar"><button type="button" onClick={()=>void returnToAnalytics()}>← Back to previous Analytics location</button><span>Return to selected week, filters and chart view after refreshing recorded results.</span></div>}
        {showRoadmap ? <FeatureRoadmapPanel onClose={()=>setShowRoadmap(false)}/> : showAnalysis ? null : showSafety ? (<>{<div className="panel" aria-label="Backup location and drive selection">
        <div className="panelTitle"><div><h2><JournalIcon name="backup"/>Backup folder and drive</h2>
          <p className="subtle">Choose any existing accessible folder on C:, D:, E: or an external drive. Each backup also retains a separate internal recovery copy.</p></div></div>
        <p style={{overflowWrap:'anywhere'}}><strong>Saved destination:</strong> {backupDestination??'App-managed default'}.</p>
        <label>Choose a different folder / full Windows path
          <input type="text" value={backupPathDraft} disabled={backupFolderBusy||backupBusy}
            onChange={e=>{setBackupPathDraft(e.target.value);setBackupLocationFeedback('');}}
            placeholder="e.g. D:\\Trading Journal Backups" style={{width:'100%'}}/>
        </label>
        <div className="rowActions">
          <button type="button" onClick={chooseBackupFolder} disabled={backupFolderBusy||backupBusy}><JournalIcon name="backup"/>Browse drives / folders…</button>
          <button type="button" onClick={()=>void saveBackupLocation(backupPathDraft)} disabled={backupFolderBusy||backupBusy||!backupPathDraft.trim()}>Save this folder</button>
          <button type="button" onClick={resetBackupFolder} disabled={backupFolderBusy||backupBusy}>Use default</button>
          <button type="button" className="primary" onClick={createBackupWithFeedback} disabled={backupFolderBusy||backupBusy}>{backupBusy?'Creating…':'Create backup now'}</button>
        </div>
        {backupLocationFeedback&&<p role="status" aria-live="polite">{backupLocationFeedback}</p>}
        {backupResult&&<p role="status" aria-live="polite" style={{overflowWrap:'anywhere'}}>{backupResult}</p>}
        <p className="subtle">Folder selection is saved for future backups. No existing backup file will be overwritten. If a selected drive becomes unavailable, the app reports the failure and keeps its verified internal copy.</p>
      </div>}{runtimeReadiness ? <SafetyPanel readiness={runtimeReadiness} selfTest={betaSelfTest} selfTestBusy={betaSelfTestBusy} onSelfTest={runBetaSelfTest} onRefresh={refreshSafety}/> : <div className="panel"><h2><JournalIcon name="safety"/>Local Safety Check</h2><p>Loading safety status…</p></div>}<PackageCTransferPanel databasePath={runtimeReadiness?.draft_namespace??''}/></>) : <>
        {backupResult&&<div role="status" aria-live="polite" className={backupResult.startsWith('Backup failed')?'warningBox':'okBox'} style={{position:'fixed',right:24,top:72,zIndex:1000,maxWidth:480,boxShadow:'0 8px 28px #0008'}}><strong>{backupResult.startsWith('Backup failed')?'Backup failed':'Backup created successfully'}</strong><p style={{overflowWrap:'anywhere'}}>{backupResult}</p><button onClick={()=>setBackupResult('')}>Dismiss</button></div>}
        {!active && runtimeReadiness && !runtimeReadiness.ready_for_live_data && <div className="warningBox"><strong>Local safety check needs attention.</strong> {runtimeReadiness.warnings[0]||'Create a verified backup before recording real-money data.'} <button onClick={()=>{if(allowDecisionReviewLeave())setShowSafety(true)}}>Review</button></div>}
        {!active && <div className="panel"><h2><JournalIcon name="session"/>Start session</h2><div className="formGrid">{orderFieldIdsWithinSection(["session.date","session.instrument","session.environment"],fieldOrder).map(id=><div key={id} style={{display:'contents'}}>{id==='session.date'?(<label>{fieldText['session.date']?.label?.trim()||'Date'} <FieldHelp id="session.date" text={fieldText['session.date']}/><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>):id==='session.instrument'?(<label>{fieldText['session.instrument']?.label?.trim()||'Instrument'} <FieldHelp id="session.instrument" text={fieldText['session.instrument']} value={instrument}/><select value={instrument} onChange={e=>setInstrument(e.target.value)}>{['FUTURES','STOCK','OTHER'].map(group=>{
    const members=instruments.filter(x=>group==='OTHER'?x.market_type!=='FUTURES'&&x.market_type!=='STOCK':x.market_type===group);
    return members.length>0?<optgroup key={group} label={group==='FUTURES'?'Futures contracts':group==='STOCK'?'US shares':'Other instruments'}>{members.map(x=><option key={x.instrument_id} value={x.symbol}>{x.symbol}{x.display_name?` — ${x.display_name}`:''}</option>)}</optgroup>:null;
  })}</select></label>):(<label>{fieldText['session.environment']?.label?.trim()||'Environment'} <FieldHelp id="session.environment" text={fieldText['session.environment']} value={environment}/><select value={environment} onChange={e=>setEnvironment(e.target.value as any)}><option value="DEMO">Demo</option><option value="FORWARD_TEST">Forward test</option><option value="REAL">Real</option></select></label>)}</div>)}</div><button className="primary" onClick={start}><JournalIcon name="plus"/>Create draft session</button></div>}

        {active && active.status!=='DRAFT' && !plan && <div className="warningBox"><strong>Confirmed session state detected.</strong> The draft editor is intentionally unavailable because this session is {active.status}. Use another session or reload if its confirmed plan should be visible.</div>}
        {active && active.status==='DRAFT' && !plan && <>
          <div className="stageNav"><strong>Planning: {['','Initial Plan','Opportunity Zones','Review & Confirm'][draftStep]}</strong><button onClick={beginEditDraftSetup}>Edit session setup</button><button onClick={newSession}>Start another session</button><span>Draft: Save & Continue persists changes locally.</span></div>
          {!quickMode&&<div className="rowActions"><button onClick={()=>saveAndAdvanceDraft(1)} disabled={draftBusy}>1. Plan</button><button onClick={()=>saveAndAdvanceDraft(2)} disabled={draftBusy}>2. Opportunity Zones</button><button onClick={()=>saveAndAdvanceDraft(3)} disabled={draftBusy}>3. Review</button></div>}
          {showDraftSetup&&<div className="panel"><div className="panelTitle"><div><h2><JournalIcon name="settings"/>Edit session setup</h2><p className="subtle">Available only while the session is still a draft.</p></div><button onClick={()=>setShowDraftSetup(false)}>Close</button></div><div className="formGrid"><label>{fieldText['session.date']?.label?.trim()||'Date'} <FieldHelp id="session.date" text={fieldText['session.date']}/><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label>{fieldText['session.instrument']?.label?.trim()||'Instrument'} <FieldHelp id="session.instrument" text={fieldText['session.instrument']} value={instrument}/><select value={instrument} onChange={e=>setInstrument(e.target.value)}>{['FUTURES','STOCK','OTHER'].map(group=>{
    const members=instruments.filter(x=>group==='OTHER'?x.market_type!=='FUTURES'&&x.market_type!=='STOCK':x.market_type===group);
    return members.length>0?<optgroup key={group} label={group==='FUTURES'?'Futures contracts':group==='STOCK'?'US shares':'Other instruments'}>{members.map(x=><option key={x.instrument_id} value={x.symbol}>{x.symbol}{x.display_name?` — ${x.display_name}`:''}</option>)}</optgroup>:null;
  })}</select></label><label>{fieldText['session.environment']?.label?.trim()||'Environment'} <FieldHelp id="session.environment" text={fieldText['session.environment']} value={environment}/><select value={environment} onChange={e=>setEnvironment(e.target.value as any)}><option value="DEMO">Demo</option><option value="FORWARD_TEST">Forward test</option><option value="REAL">Real</option></select></label></div><div className="rowActions"><button onClick={()=>setShowDraftSetup(false)}>Cancel</button><button className="primary" disabled={draftSetupSaving} aria-busy={draftSetupSaving} onClick={saveDraftSessionSetup}>{draftSetupSaving?'Saving…':'Save changes & return to plan'}</button><span role="status" aria-live="polite">{draftSetupFeedback}</span></div></div>}
          {!showDraftSetup&&draftSetupFeedback&&<p role="status" aria-live="polite" className="draftSaveFeedback">{draftSetupFeedback}</p>}
          <div onChangeCapture={()=>{setDraftDirty(true);setDraftSaveFeedback('')}}>
          {draftSaveFeedback&&<p role="status" aria-live="polite" className="draftSaveFeedback">{draftSaveFeedback}</p>}
          {validationErrors.some(id=>id.startsWith('candidate-'))&&draftStep===2&&<p role="alert" className="validationSummary">Required Zone fields are missing or invalid. Check the highlighted price/conditions below before confirming the plan.</p>}
          {draftStep===1&&<><div className="panel"><strong>Plan page {draftPlanPage+1} of 2</strong><div className="rowActions"><button type="button" disabled={draftPlanPage===0} onClick={()=>setDraftPlanPage(0)}>← Market outlook</button><button type="button" disabled={draftPlanPage===1} onClick={()=>setDraftPlanPage(1)}>Scenarios →</button></div></div><div className="panel" style={{display:!quickMode||draftPlanPage===0?'block':'none'}}><h2><JournalIcon name="plan"/>Your market plan</h2><p className="subtle">Your expectations before trading — observed market evidence is recorded later.</p><div className="formGrid"><label>{fieldText['plan.bias']?.label?.trim()||'What is your current market outlook?'} {fieldText['plan.bias']?.help&&<small title={fieldText['plan.bias'].help}>ⓘ</small>} <small>Market direction, not trade direction</small> <RequirementBadge id="plan.bias" overrides={requirementOverrides}/> <FieldHelp id="plan.bias" value={bias}/><select value={bias} onChange={e=>setBias(e.target.value as any)}>{MARKET_OUTLOOK_VALUES.map(x=><option key={x} value={x}>{marketOutlookLabel(x)}</option>)}</select></label>{isFieldPresented('plan.preSessionState',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:10+orderFieldIdsWithinSection(['plan.preSessionState','plan.preSessionStateIntensity'],fieldOrder).indexOf('plan.preSessionState')}} data-validation-id="plan.preSessionState" className={invalidClass('plan.preSessionState')}>{fieldText['plan.preSessionState']?.label?.trim()||'How do you feel before trading?'} <small>Pre-session state</small>{fieldText['plan.preSessionState']?.help&&<small title={fieldText['plan.preSessionState'].help}>ⓘ</small>} <RequirementBadge id="plan.preSessionState" overrides={requirementOverrides}/> <FieldHelp id="plan.preSessionState" value={preSessionState}/><small>one quick check</small><select value={preSessionState} onChange={e=>{setPreSessionState(e.target.value);clearValidation('plan.preSessionState')}}><option value="">—</option>{['CALM','FOCUSED','TIRED','FRUSTRATED','DISTRACTED','HESITANT','OVERCONFIDENT','OTHER'].map(x=><option key={x}>{x}</option>)}</select></label>}{isFieldPresented('plan.preSessionStateIntensity',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:10+orderFieldIdsWithinSection(['plan.preSessionState','plan.preSessionStateIntensity'],fieldOrder).indexOf('plan.preSessionStateIntensity')}} data-validation-id="plan.preSessionStateIntensity" className={invalidClass('plan.preSessionStateIntensity')}>{fieldText['plan.preSessionStateIntensity']?.label?.trim()||'Pre-session intensity'} <small>{requirementLabel('plan.preSessionStateIntensity',requirementOverrides)}</small>{fieldText['plan.preSessionStateIntensity']?.help&&<small title={fieldText['plan.preSessionStateIntensity'].help}>ⓘ</small>}<select value={preSessionStateIntensity??''} onChange={e=>{setPreSessionStateIntensity(e.target.value?Number(e.target.value):null);clearValidation('plan.preSessionStateIntensity')}}><option value="">—</option>{[1,2,3,4,5].map(x=><option key={x}>{x}</option>)}</select></label>}</div></div><div className="panel" style={{display:!quickMode||draftPlanPage===1?'block':'none'}}><h2><JournalIcon name="zone"/>Market scenarios</h2><div className="formGrid">{isFieldPresented('plan.mainScenario',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:10+orderFieldIdsWithinSection(['plan.mainScenario','plan.alternativeScenario'],fieldOrder).indexOf('plan.mainScenario')}} data-validation-id="plan.mainScenario" className={invalidClass('plan.mainScenario')}>{fieldText['plan.mainScenario']?.label?.trim()||'What do you think price may do?'} {fieldText['plan.mainScenario']?.help&&<small title={fieldText['plan.mainScenario'].help}>ⓘ</small>} <small>Main scenario</small> <RequirementBadge id="plan.mainScenario" overrides={requirementOverrides}/> <FieldHelp id="plan.mainScenario"/><textarea value={mainScenario} onChange={e=>{setMainScenario(e.target.value);clearValidation('plan.mainScenario')}} placeholder={isUserRequired('plan.mainScenario',requirementOverrides)?'Required by you':'Optional'}/></label>}{isFieldPresented('plan.alternativeScenario',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&(isUserRequired('plan.alternativeScenario',requirementOverrides)?<label style={{order:10+orderFieldIdsWithinSection(['plan.mainScenario','plan.alternativeScenario'],fieldOrder).indexOf('plan.alternativeScenario')}} data-validation-id="plan.alternativeScenario" className={invalidClass('plan.alternativeScenario')}>{fieldText['plan.alternativeScenario']?.label?.trim()||'What is your backup scenario?'} {fieldText['plan.alternativeScenario']?.help&&<small title={fieldText['plan.alternativeScenario'].help}>ⓘ</small>} <small>Alternative scenario</small> <RequirementBadge id="plan.alternativeScenario" overrides={requirementOverrides}/> <FieldHelp id="plan.alternativeScenario"/><textarea value={altScenario} onChange={e=>{setAltScenario(e.target.value);clearValidation('plan.alternativeScenario')}} placeholder={isUserRequired('plan.alternativeScenario',requirementOverrides)?'Required by you':'Optional'}/></label>:<details style={{order:10+orderFieldIdsWithinSection(['plan.mainScenario','plan.alternativeScenario'],fieldOrder).indexOf('plan.alternativeScenario')}} className="guidedMore"><summary><JournalIcon name="plan"/>Optional — backup scenario {altScenario.trim()?'(saved)':'(not set)'}</summary><label data-validation-id="plan.alternativeScenario" className={invalidClass('plan.alternativeScenario')}>{fieldText['plan.alternativeScenario']?.label?.trim()||'What is your backup scenario?'} {fieldText['plan.alternativeScenario']?.help&&<small title={fieldText['plan.alternativeScenario'].help}>ⓘ</small>} <small>Alternative scenario</small> <RequirementBadge id="plan.alternativeScenario" overrides={requirementOverrides}/> <FieldHelp id="plan.alternativeScenario"/><textarea value={altScenario} onChange={e=>{setAltScenario(e.target.value);clearValidation('plan.alternativeScenario')}} placeholder={isUserRequired('plan.alternativeScenario',requirementOverrides)?'Required by you':'Optional'}/></label></details>)}</div></div>
          <details className="guidedMore"><summary><JournalIcon name="screenshot"/>Optional — pre-market screenshot</summary><AttachmentPanel fieldOrder={fieldOrder} ownerType="SESSION" ownerId={active.session_id} defaultStage="PRE_MARKET" title="Pre-market screenshot" compact quickMode={quickMode} fieldVisibility={fieldVisibility} fieldPlacements={fieldPlacements} requirementOverrides={requirementOverrides} fieldText={fieldText}/></details>
          <div className="rowActions">{quickMode&&draftPlanPage===0?<button className="primary" type="button" onClick={()=>setDraftPlanPage(1)}>Next: Scenarios →</button>:<button className="primary" onClick={()=>saveAndAdvanceDraft(2)} disabled={draftBusy}>Save & Continue to Opportunity Zones →</button>}</div></>}
          {draftStep===2&&<>
          {quickMode&&<p className="subtle" aria-live="polite">Zone {Math.min(draftZonePage+1,candidates.length)} of {candidates.length} · Only this Zone is shown; other draft Zones are retained.</p>}
          {candidates.map((c,i)=><div style={{display:!quickMode||draftZonePage===i?'block':'none'}} className="panel" key={i}><div className="panelTitle"><h2><JournalIcon name="zone"/>Zone {i+1} — opportunity location</h2>{quickMode&&candidates.length>1&&<div className="rowActions"><button type="button" disabled={i===0} onClick={()=>setDraftZonePage(i-1)}>← Previous</button><button type="button" disabled={i===candidates.length-1} onClick={()=>setDraftZonePage(i+1)}>Next Zone →</button></div>}{candidates.length>1&&<button onClick={()=>{setDraftDirty(true);setValidationErrors([]);setCandidates(v=>v.filter((_,n)=>n!==i));setDraftZonePage(v=>Math.max(0,Math.min(v,candidates.length-2)))}}>Remove</button>}</div><CandidateEditor candidate={c} patch={p=>patchCandidate(i,p)} groupedSources={groupedSources} onCreateSource={createSourceInPicker} selected={c.sources.map(s=>s.source_type_id)} toggleSource={id=>toggleSource(i,id)} tickStep={tickStep} requirementOverrides={requirementOverrides} fieldVisibility={fieldVisibility} fieldPlacements={fieldPlacements} fieldText={fieldText} fieldOrder={fieldOrder} quickMode={quickMode} validationPrefix={`candidate-${i}`} validationErrors={validationErrors} clearValidation={clearValidation}/></div>)}
          <div className="rowActions"><button onClick={()=>{setDraftDirty(true);setCandidates(v=>[...v,emptyCandidate()]);setDraftZonePage(candidates.length)}}>+ Add zone</button><button onClick={()=>saveAndAdvanceDraft(1)} disabled={draftBusy}>← Back</button><button className="primary" disabled={draftBusy} onClick={()=>saveAndAdvanceDraft(3)}>Save & Continue →</button></div></>}
          {draftStep===3&&<div className="panel"><h2><JournalIcon name="checklist"/>Review & Confirm</h2><p>Review your initial plan before creating immutable history.</p>
            <p><strong>Session:</strong> {active.session_date} · {active.instrument_symbol} · {active.environment}</p>
            <p><strong>Market Outlook:</strong> {marketOutlookLabel(bias)}</p>
            <p><strong>Main scenario:</strong> {mainScenario||'Not set'}</p><p><strong>Alternative:</strong> {altScenario||'Not set'}</p>
            <p><strong>Pre-session state:</strong> {preSessionState||'Not set'}{preSessionStateIntensity!=null?` · Intensity ${preSessionStateIntensity}/5`:''}</p>
            <div className="rowActions"><button onClick={()=>saveAndAdvanceDraft(1)} disabled={draftBusy}>Edit Plan</button><button onClick={()=>saveAndAdvanceDraft(2)} disabled={draftBusy}>Edit Opportunity Zones</button></div>
            {candidates.map((c,i)=><div key={i} className="panel"><div className="summaryStrip"><span><b>Zone {i+1}</b>{c.label||'Unnamed'}</span><span><b>Planned trade direction</b>{c.directional_intent}</span><span><b><JournalIcon name="entry"/>Price</b>{c.price_mode==='RANGE'?`${c.price_from??'—'} – ${c.price_to??'—'}`:c.price_mode==='SINGLE'?String(c.reference_price??'—'):'Unspecified'}</span><span><b><JournalIcon name="level"/>Sources</b>{c.sources.length}</span></div>{c.trend_relationship&&c.trend_relationship!=='UNCLEAR'&&<p><strong>Trend context:</strong> {c.trend_relationship.replaceAll('_',' ')}</p>}{c.sources.length>0&&<p><strong>Level sources:</strong> {c.sources.map(source=>groupedSources.flatMap(([,items])=>items).find(item=>item.source_type_id===source.source_type_id)?.label??source.source_type_id).join(', ')}</p>}{cleanLines(c.required_conditions).length>0&&<p><strong>Planned entry conditions:</strong> {cleanLines(c.required_conditions).join('; ')}</p>}{cleanLines(c.invalidation_conditions).length>0&&<p><strong>Abandon idea when:</strong> {cleanLines(c.invalidation_conditions).join('; ')}</p>}</div>)}
            <div className="rowActions"><button onClick={()=>saveAndAdvanceDraft(2)} disabled={draftBusy}>← Back</button><button className="primary" disabled={draftBusy||confirmingPlan} onClick={confirm}>{confirmingPlan?'Confirming…':'Confirm initial plan'}</button></div>
          </div>}
          </div>
        </>}

        {active&&plan&&<>
          <MarketContextCapture databasePath={runtimeReadiness?.draft_namespace??''} key={(runtimeReadiness?.draft_namespace??'unavailable')+':'+active.session_id} sessionId={active.session_id} active={active.status==='ACTIVE'} onDraft={reportDecisionReviewDraft} quickMode={quickMode} fieldVisibility={fieldVisibility} fieldPlacements={fieldPlacements} fieldText={fieldText} fieldOrder={fieldOrder} requirementOverrides={requirementOverrides}/>
          {quickMode&&<nav className="panel" aria-label="Quick notebook pages" style={{padding:12,marginBottom:12}}>
            <strong>Journal pages</strong><p className="subtle">One page at a time. Previously entered values stay in place.</p>{verifiedUnexecutedTradeDecisions.length>0&&<div className="rowActions"><span role="status">{verifiedUnexecutedTradeDecisions.length} saved TRADE decision(s) awaiting execution entry</span><button type="button" onClick={()=>navigateNotebookPage('EXECUTION')}>Review saved decisions</button></div>}
            <div className="rowActions" style={{display:'flex',gap:6,flexWrap:'wrap'}}>
              {(['PLAN','EVIDENCE','DECISION','EXECUTION','REVIEW'] as const).map(page=><button key={page} type="button" className={notebookPage===page?'primary':''} aria-current={notebookPage===page?'page':undefined} onClick={()=>navigateNotebookPage(page)}>{page==='PLAN'?'Planning':page==='DECISION'?'Decision':page==='EVIDENCE'?'Evidence':page==='EXECUTION'?'Trade':'Review'}</button>)}
            </div>
            <div className="rowActions"><button type="button" disabled={notebookPage==='PLAN'} onClick={()=>{const pages=['PLAN','EVIDENCE','DECISION','EXECUTION','REVIEW'] as const;navigateNotebookPage(pages[Math.max(0,pages.indexOf(notebookPage)-1)]);}}>← Previous</button><button type="button" disabled={notebookPage==='REVIEW'} onClick={()=>{const pages=['PLAN','EVIDENCE','DECISION','EXECUTION','REVIEW'] as const;const nextIndex=Math.min(4,pages.indexOf(notebookPage)+1);navigateNotebookPage(pages[nextIndex]);}}>Next page →</button></div>
            {pendingEvidencePage&&<div id="evidence-page-navigation-warning" className="warningBox" role="alertdialog" aria-label="Unsaved Evidence navigation" aria-modal="false">
              <strong>UNSAVED Evidence — not captured yet</strong>
              <p>Keep the observed selections, classification, price and note when changing pages. Nothing will be recorded until you select Capture.</p>
              <div className="rowActions"><button className="primary" type="button" onClick={()=>setPendingEvidencePage(null)}>Stay on Evidence</button><button type="button" onClick={continueWithEvidenceDraftPreserved}>Continue — keep draft</button></div>
            </div>}
          </nav>}
          <div style={{display:!quickMode||notebookPage==='PLAN'?'block':'none'}}>
          <div id="journal-current-plan" className="panel"><div className="panelTitle"><div><h2><JournalIcon name="plan"/>Current plan</h2><p className="subtle">Revision {plan.revision_number} · updated {timeLabel(plan.created_at)}</p></div><div className="headerActions"><button onClick={()=>setShowLiveCandidate(v=>!v)}>+ Add live zone</button><button className="primary" onClick={()=>setShowPlanUpdate(v=>!v)}>Revise plan</button></div></div>
            <div className="summaryStrip"><span><b><JournalIcon name="plan"/>Market Outlook</b>{marketOutlookLabel(plan.initial_bias)}</span><span><b><JournalIcon name="zone"/>Active zones</b>{consistency?.active_candidate_count??activeCandidates.length}</span><span><b><JournalIcon name="cancel"/>Inactive</b>{consistency?.cancelled_candidate_count??0}</span><span className={consistency?.warning_codes.length?'warningCell':'okCell'}><b>Consistency</b>{consistency?.warning_codes.length?`${consistency.warning_codes.length} warning(s)`:'OK'}</span></div>
            {plan.main_scenario&&<p><strong>Main:</strong> {plan.main_scenario}</p>}{plan.alternative_scenario&&<p><strong>Alternative:</strong> {plan.alternative_scenario}</p>}
            <CompletedCustomFieldAnswers ownerId={active.session_id} scope="plan"/>
            {consistency&&consistency.warning_codes.length>0&&<details className="warningBox"><summary><JournalIcon name="stop"/>Plan consistency warnings</summary>{consistency.warning_codes.map(x=><div key={x}>{x}</div>)}</details>}

            {showPlanUpdate&&<div className="inlineEditor"><h3>New plan revision</h3><div className="formGrid">{orderFieldIdsWithinSection(["planRevision.bias","planRevision.reason","planRevision.evidence"],fieldOrder).map(id=><div key={id} style={{display:'contents'}}>{id==='planRevision.bias'?(<label>{fieldText['planRevision.bias']?.label?.trim()||"Market outlook change"} {fieldText['planRevision.bias']?.help&&<small title={fieldText['planRevision.bias'].help}>ⓘ</small>}<select value={newBias} onChange={e=>setNewBias(e.target.value)}><option value="">Keep current</option>{MARKET_OUTLOOK_VALUES.map(x=><option key={x} value={x}>{marketOutlookLabel(x)}</option>)}</select></label>):id==='planRevision.reason'?(<label data-validation-id="planRevision.reason" className={invalidClass("planRevision.reason")}>{fieldText['planRevision.reason']?.label?.trim()||"Why did the plan change?"} {fieldText['planRevision.reason']?.help&&<small title={fieldText['planRevision.reason'].help}>ⓘ</small>} <textarea value={planReason} onChange={e=>{setPlanReason(e.target.value);clearValidation("planRevision.reason")}} placeholder="Required"/></label>):(isFieldPresented('planRevision.evidence',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id="planRevision.evidence" className={invalidClass('planRevision.evidence')}>{fieldText['planRevision.evidence']?.label?.trim()||'New evidence summary'} <small>{requirementLabel('planRevision.evidence',requirementOverrides)}</small>{fieldText['planRevision.evidence']?.help&&<small title={fieldText['planRevision.evidence'].help}>ⓘ</small>}<textarea value={planEvidence} onChange={e=>{setPlanEvidence(e.target.value);clearValidation('planRevision.evidence')}} placeholder="Observed context for this revision"/></label>)}</div>)}</div><div className="rowActions"><button onClick={()=>setShowPlanUpdate(false)}>Cancel</button><button className="primary" disabled={planRevisionSaving} aria-busy={planRevisionSaving} onClick={savePlanUpdate}>{planRevisionSaving?'Saving…':'Create revision'}</button><span role="status" aria-live="polite">{planRevisionFeedback}</span></div></div>}

            {showLiveCandidate&&<div className="inlineEditor"><h3>Add a new zone during the live session</h3><CandidateEditor candidate={liveCandidate} patch={p=>setLiveCandidate(c=>({...c,...p}))} groupedSources={groupedSources} onCreateSource={createSourceInPicker} selected={liveCandidate.sources.map(s=>s.source_type_id)} toggleSource={toggleLiveSource} tickStep={tickStep} requirementOverrides={requirementOverrides} fieldVisibility={fieldVisibility} fieldPlacements={fieldPlacements} fieldText={fieldText} fieldOrder={fieldOrder} quickMode={quickMode} validationPrefix="liveCandidate" validationErrors={validationErrors} clearValidation={clearValidation}/><div className="formGrid"><label data-validation-id="liveZone.reason" className={invalidClass('liveZone.reason')}>{fieldText['liveZone.reason']?.label?.trim()||"Why is this new zone being added?"} {fieldText['liveZone.reason']?.help&&<small title={fieldText['liveZone.reason'].help}>ⓘ</small>}<textarea value={liveCandidateReason} onChange={e=>{setLiveCandidateReason(e.target.value);clearValidation('liveZone.reason');}} placeholder="Required — e.g. new structure / new liquidity information"/></label>{isFieldPresented('planRevision.evidence',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id="planRevision.evidence" className={invalidClass('planRevision.evidence')}>{fieldText['planRevision.evidence']?.label?.trim()||'New evidence summary'} <small>{requirementLabel('planRevision.evidence',requirementOverrides)}</small>{fieldText['planRevision.evidence']?.help&&<small title={fieldText['planRevision.evidence'].help}>ⓘ</small>}<textarea value={liveCandidateEvidence} onChange={e=>{setLiveCandidateEvidence(e.target.value);clearValidation('planRevision.evidence')}} placeholder="Observed context for adding this Zone"/></label>}</div><div className="rowActions"><button onClick={()=>setShowLiveCandidate(false)}>Cancel</button><button className="primary" disabled={liveZoneSaving} aria-busy={liveZoneSaving} onClick={addLiveZone}>{liveZoneSaving?'Adding…':'Add through new plan revision'}</button><span role="status" aria-live="polite">{liveZoneFeedback}</span></div></div>}
            {!showLiveCandidate&&liveZoneFeedback&&<p role="status" aria-live="polite">{liveZoneFeedback}</p>}

            <div id="journal-zone-actions">{quickMode&&plan.candidates.length>1&&<div className="rowActions"><label htmlFor="notebook-zone">Zone on this page</label><select id="notebook-zone" value={quickZoneId||plan.candidates[0]?.candidate_id||""} onChange={e=>setQuickZoneId(e.target.value)}>{plan.candidates.map(c=><option key={c.candidate_id} value={c.candidate_id}>{c.label||"Unnamed zone"} · {c.directional_intent}</option>)}</select></div>}<div className="planCards">{plan.candidates.filter(c=>!quickMode||c.candidate_id===(quickZoneId||plan.candidates[0]?.candidate_id)||hasUnsavedCustomZoneInputs(dirtyCustomEditorsRef.current,c.candidate_id)).map(c=><article className={`zoneSummary intent-${c.directional_intent.toLowerCase()}`} key={c.candidate_id} style={{display:quickMode&&c.candidate_id!==(quickZoneId||plan.candidates[0]?.candidate_id)?'none':undefined}}><div className="zoneHead"><strong>{c.directional_intent} · {c.label||'Unnamed zone'}</strong><span className={`statusPill status-${c.current_status.toLowerCase()}`}>{c.current_status}</span></div><span>{c.price_mode==='RANGE'?`${c.price_from} – ${c.price_to}`:c.price_mode==='SINGLE'?c.reference_price:'Price not fixed'}</span><p>{c.sources.join(' · ')||'No source recorded'}</p>{c.required_conditions.length>0&&<small>Need: {c.required_conditions.join(' · ')}</small>}<ZoneSetupGuide candidateId={c.candidate_id} currentVersionId={c.setup_version_id} onAssigned={async()=>{await refreshPlan();}}/>
              <OwnerCustomFields onDraftDirtyChange={reportCustomEditorDraft} key={'candidate-options-'+c.candidate_id+'-catalog-'+customCatalogRevision} ownerId={c.candidate_id} ownerStage="candidate" quickMode={quickMode} presentation={customPresentation} presentationReady={customPresentationReady} validationErrors={validationErrors} onSaved={clearValidation}/>
              <OwnerCustomFields onDraftDirtyChange={reportCustomEditorDraft} key={'zone-options-'+c.candidate_id+'-catalog-'+customCatalogRevision} ownerId={c.candidate_id} ownerStage="zone" quickMode={quickMode} presentation={customPresentation} presentationReady={customPresentationReady} validationErrors={validationErrors} onSaved={clearValidation}/>
               <CustomFieldHistoryPanel key={'zone-custom-history-'+c.candidate_id} ownerId={c.candidate_id} scope="zone"/>
              <div className="quickStatus"><span>{fieldText['candidate.status']?.label?.trim()||"Zone status"} {fieldText['candidate.status']?.help&&<small title={fieldText['candidate.status'].help}>ⓘ</small>}</span><button disabled={zoneStatusSavingId!==null} aria-busy={zoneStatusSavingId===c.candidate_id} onClick={()=>setStatus(c,'WATCHING')}>Watching</button><button disabled={zoneStatusSavingId!==null} onClick={()=>setStatus(c,'REACHED')}>Reached</button><button disabled={zoneStatusSavingId!==null} onClick={()=>setStatus(c,'VALID')}>Valid</button><button disabled={zoneStatusSavingId!==null} onClick={()=>setStatus(c,'INVALIDATED')}>Invalid</button><button disabled={zoneStatusSavingId!==null} onClick={()=>setStatus(c,'CANCELLED')}>Cancel</button>{['INVALIDATED','CANCELLED','EXPIRED'].includes(c.current_status)&&<button disabled={zoneStatusSavingId!==null} onClick={()=>setStatus(c,'PLANNED')}>Reactivate</button>}{zoneStatusFeedbackId===c.candidate_id&&<span role="status" aria-live="polite">{zoneStatusFeedback}</span>}</div><div className="zoneActions"><button onClick={()=>openDecision(c,'TRADE')} className="decisionTrade">Trade</button><button onClick={()=>openDecision(c,'NO_TRADE')}>No-trade</button><button onClick={()=>openDecision(c,'MISSED')}>Missed</button><button onClick={()=>openEvidence(c)}>+ Evidence</button>{!quickMode&&<button onClick={()=>beginCandidateEdit(c)}>Revise zone</button>}</div>{(candidateDecisions[c.candidate_id]?.length??0)>0&&<small className="decisionCount">{candidateDecisions[c.candidate_id].length} decision(s) recorded</small>}</article>)}</div></div>
            <p className="locked">Confirmed records are never overwritten. Updates create new immutable revisions or timestamped events.</p>
          </div>

          {editing&&<div className="panel"><div className="panelTitle"><h2>Revise {editing.label||'zone'}</h2><button onClick={()=>setEditing(null)}>Close</button></div><div className="formGrid"><label>Intent<select value={editIntent} onChange={e=>setEditIntent(e.target.value)}>{['LONG','SHORT','CONDITIONAL','WATCH','UNKNOWN'].map(x=><option key={x}>{x}</option>)}</select></label>{editing.price_mode==='RANGE'&&<><label>From<input type="number" step={tickStep} value={editFrom??''} onChange={e=>setEditFrom(e.target.value?Number(e.target.value):null)}/></label><label>To<input type="number" step={tickStep} value={editTo??''} onChange={e=>setEditTo(e.target.value?Number(e.target.value):null)}/></label></>}{editing.price_mode==='SINGLE'&&<label>Price<input type="number" step={tickStep} value={editSingle??''} onChange={e=>setEditSingle(e.target.value?Number(e.target.value):null)}/></label>}<label data-validation-id="zoneRevision.reason" className={invalidClass('zoneRevision.reason')}>{fieldText['candidateRevision.reason']?.label?.trim()||"Reason for revision"} {fieldText['candidateRevision.reason']?.help&&<small title={fieldText['candidateRevision.reason'].help}>ⓘ</small>}<textarea value={editReason} onChange={e=>{setEditReason(e.target.value);clearValidation('zoneRevision.reason');}} placeholder="Required"/></label></div><SourcePicker grouped={groupedSources} onCreateSource={createSourceInPicker} selected={editSourceIds} toggle={toggleEditSource} onCreateZoneSource={(label,group)=>setEditSourceRows(appendZoneSource(editSourceRows,label,group))}/><LevelOriginRows rows={editSourceRows} onChange={setEditSourceRows} grouped={groupedSources}/><button className="primary" disabled={zoneRevisionSaving} aria-busy={zoneRevisionSaving} onClick={saveCandidateRevision}>{zoneRevisionSaving?'Saving…':'Save new zone revision'}</button><span role="status" aria-live="polite">{zoneRevisionFeedback}</span></div>}
          {!editing&&zoneRevisionFeedback&&<p role="status" aria-live="polite">{zoneRevisionFeedback}</p>}

          </div>
          <div style={{display:!quickMode||notebookPage==='DECISION'?'block':'none'}}>
          {!decisionCandidate&&<div className="panel" id="journal-read-only-decisions">
            <div className="panelTitle"><div><h2><JournalIcon name="review"/>Saved Decisions · read-only</h2><p className="subtle">Inspect existing TRADE, NO_TRADE and MISSED decisions without starting another Decision.</p></div></div>
            <div className="rowActions decisionHistoryControls">
              <label htmlFor="saved-decision-zone">Zone</label>
              <select id="saved-decision-zone" value={historyOnlyZoneId??''} onChange={e=>{historyReadRequestRef.current++;setHistoryOnlyZoneId(e.target.value||null);setHistoryOnlyLoading(false);setHistoryOnlyError('');}}>
                <option value="">Choose Zone</option>{plan.candidates.map(c=><option key={c.candidate_id} value={c.candidate_id}>{c.label||'Unnamed zone'} · {c.directional_intent}</option>)}
              </select>
              <button type="button" disabled={!historyOnlyZoneId||historyOnlyLoading} onClick={()=>{if(historyOnlyZoneId)void inspectSavedZoneDecisions(historyOnlyZoneId);}}>{historyOnlyLoading?'Loading…':'View saved decisions'}</button>
            </div>
            {historyOnlyError&&<p role="alert" className="warningBox">{historyOnlyError}</p>}
            {!historyOnlyLoading&&historyOnlyZoneId&&!historyOnlyError&&candidateDecisions[historyOnlyZoneId]&&<DecisionHistoryList rows={candidateDecisions[historyOnlyZoneId]} evidence={candidateEvidence[historyOnlyZoneId]}/>}
          </div>}
          {lastDecisionNotice&&!decisionCandidate&&<p role="status" className="okBox">{lastDecisionNotice}</p>}
          {decisionCandidate&&<div className="panel decisionPanel" id="journal-quick-decision" data-zone-id={decisionCandidate.candidate_id} tabIndex={-1}><StagePrompt stage="decision"/>{decisionCandidate.setup_version_id&&<SetupCaptureGuide key={'decision-setup-'+decisionCandidate.candidate_id+'-'+decisionCandidate.setup_version_id} versionId={decisionCandidate.setup_version_id} zoneId={decisionCandidate.candidate_id} rows={candidateEvidence[decisionCandidate.candidate_id]} selectedIds={decisionEvidenceIds} priorTradeId={reentryFromTradeId} sessionId={active?.session_id} stage="decision"/>}<div className="panelTitle"><div><h2><JournalIcon name="checklist"/>{reentryFromTradeId?'New attempt':'Decision'} · {decisionCandidate.label||'Zone'}</h2><p className="subtle">Quick mode records only what matters now. Detailed review can be completed later.</p></div><button type="button" onClick={requestCloseDecisionEditor}>Close</button></div>
            <div className="fieldHelpLine"><b>{fieldText['decision.type']?.label?.trim()||'Decision'}</b><FieldHelp id="decision.type" text={fieldText['decision.type']} value={decisionType}/></div><div className="decisionChoice"><button disabled={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)} className={decisionType==='TRADE'?'decisionBig selectedDecision':'decisionBig'} onClick={()=>{if(decisionType!=='TRADE'){setDecisionType('TRADE');setDecisionReason('');setMismatchReason('');clearValidation('decision.reason');clearValidation('decision.mismatchReason');}}}><JournalIcon name="open"/>TRADE</button><button disabled={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)} className={decisionType==='NO_TRADE'?'decisionBig selectedDecision':'decisionBig'} onClick={()=>{if(decisionType!=='NO_TRADE'){setDecisionType('NO_TRADE');setDecisionReason('');setMismatchReason('');clearValidation('decision.reason');clearValidation('decision.mismatchReason');}}}><JournalIcon name="noTrade"/>NO-TRADE</button><button disabled={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)} className={decisionType==='MISSED'?'decisionBig selectedDecision':'decisionBig'} onClick={()=>{if(decisionType!=='MISSED'){setDecisionType('MISSED');setDecisionReason('');setMismatchReason('');clearValidation('decision.reason');clearValidation('decision.mismatchReason');}}}><JournalIcon name="missed"/>MISSED</button></div>
            {decisionType==='TRADE'&&<div className="formGrid">{orderFieldIdsWithinSection(TRADE_DECISION_ORDER,fieldOrder).map(id=>
              id==='decision.direction' ? <label key={id} data-validation-id="decision.direction" className={invalidClass('decision.direction')}>{fieldText['decision.direction']?.label?.trim()||"Direction"} {fieldText['decision.direction']?.help&&<small title={fieldText['decision.direction'].help}>ⓘ</small>} <small>{decisionCandidate.directional_intent==='LONG'||decisionCandidate.directional_intent==='SHORT'?'From the saved Zone intent; change only if you intend the opposite side.':'Choose explicitly — the Zone has no committed LONG/SHORT direction.'}</small><select disabled={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)} value={decisionDirection} onChange={e=>{setDecisionDirection(e.target.value as ExplicitTradeDirection);setMismatchReason('');clearValidation('decision.mismatchReason');clearValidation('decision.direction');}}><option value="">Choose direction</option><option value="LONG">LONG</option><option value="SHORT">SHORT</option></select></label>
                : ['LONG','SHORT'].includes(decisionCandidate.directional_intent)&&!!decisionDirection&&decisionDirection!==decisionCandidate.directional_intent&&<label key={id} data-validation-id="decision.mismatchReason" className={`warningField ${invalidClass('decision.mismatchReason')}`}>{fieldText['decision.mismatchReason']?.label?.trim()||"Why are you going opposite to the plan?"} {fieldText['decision.mismatchReason']?.help&&<small title={fieldText['decision.mismatchReason'].help}>ⓘ</small>}<select disabled={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)} value={mismatchReason} onChange={e=>{setMismatchReason(e.target.value);clearValidation('decision.mismatchReason')}}><option value="">Select</option><option value="NEW_EVIDENCE">New evidence</option><option value="SCENARIO_INVALIDATED">Original scenario invalidated</option><option value="PLANNED_COUNTERTREND">Planned counter-trend setup</option><option value="PLAN_NOT_UPDATED">Plan not updated yet</option><option value="UNPLANNED_IMPULSE">Unplanned / impulsive</option><option value="OTHER">Other</option></select>{validationErrors.includes('decision.mismatchReason')&&<small role="alert">Required: choose a reason for trading opposite to this Zone's planned direction.</small>}</label>)}
            </div>}
            {decisionType==='NO_TRADE'&&<div data-validation-id="decision.reason" className={`quickReasons ${invalidClass('decision.reason')}`}><span>{fieldText['decision.reason']?.label?.trim()||'Why no trade?'} <FieldHelp id="decision.reason" text={fieldText['decision.reason']}/></span>{['MISSING_CONFIRMATION','CONTRADICTING_EVIDENCE','INVALIDATION','RISK_UNACCEPTABLE','CONTEXT_WRONG','RULE_PREVENTED','OTHER'].map(x=><button disabled={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)} key={x} className={decisionReason===x?'chip selected':'chip'} onClick={()=>{setDecisionReason(x);clearValidation('decision.reason')}}>{x.replaceAll('_',' ')}</button>)}</div>}
            {decisionType==='MISSED'&&<div data-validation-id="decision.reason" className={`quickReasons ${invalidClass('decision.reason')}`}><span>{fieldText['decision.reason']?.label?.trim()||'Why missed?'} <FieldHelp id="decision.reason" text={fieldText['decision.reason']}/></span>{['HESITATION','DID_NOT_NOTICE','TOO_LATE','OPERATIONAL_ISSUE','DISTRACTED','RISK_LIMIT_REACHED','PLATFORM_ISSUE','OTHER'].map(x=><button disabled={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)} key={x} className={decisionReason===x?'chip selected':'chip'} onClick={()=>{setDecisionReason(x);clearValidation('decision.reason')}}>{x.replaceAll('_',' ')}</button>)}</div>}
            <div className="formGrid" aria-label="Decision details">{visibleOrderedDecisionFields(quickMode,fieldOrder,fieldVisibility,fieldPlacements,requirementOverrides).map(id=><div className="orderedDecisionField" key={id}>{id==='decision.quality'?<label data-validation-id="decision.quality" className={invalidClass('decision.quality')}>{fieldText['decision.quality']?.label?.trim()||FIELD_DEFINITION_BY_ID['decision.quality'].label} <small>{requirementLabel('decision.quality',requirementOverrides)}</small><FieldHelp id="decision.quality" text={fieldText['decision.quality']} value={decisionQuality}/><select disabled={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)} value={decisionQuality} onChange={e=>{setDecisionQuality(e.target.value as any);clearValidation('decision.quality')}}><option value="">Complete later</option>{['A','B','C','INVALID','UNCLEAR'].map(x=><option key={x}>{x}</option>)}</select></label>:<label data-validation-id="decision.note" className={invalidClass('decision.note')}>{fieldText['decision.note']?.label?.trim()||'Decision note'}{isUserRequired('decision.note',requirementOverrides)?' (Required)':' (Optional)'}{fieldText['decision.note']?.help&&<small title={fieldText['decision.note'].help}>ⓘ</small>}<textarea disabled={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)} value={decisionNote} onChange={e=>{setDecisionNote(e.target.value);clearValidation('decision.note')}} placeholder={isUserRequired('decision.note',requirementOverrides)?'Explain why this decision was made':'Optional: add useful decision context'}/></label>}</div>)}</div>
            <div className="decisionSnapshot"><span><b><JournalIcon name="plan"/>Planned intent</b>{decisionCandidate.directional_intent}</span><span><b><JournalIcon name="details"/>Status</b>{decisionCandidate.current_status}</span><span><b><JournalIcon name="level"/>Sources</b>{decisionCandidate.sources.slice(0,3).join(' · ')||'—'}</span></div>
            {decisionClosePrompt&&<div className="warningBox" id="decision-unsaved-close-warning" role="alertdialog" aria-label="Unsaved Decision" aria-modal="false"><strong>UNSAVED Decision — not recorded</strong><p>Closing without keeping this draft loses your current inputs. Existing saved Decisions will not be changed.</p><div className="rowActions"><button type="button" className="primary" onClick={()=>setDecisionClosePrompt(false)}>Keep editing</button><button type="button" onClick={()=>resolveDecisionClose(true)}>Close and keep draft</button><button type="button" onClick={()=>resolveDecisionClose(false)}>Discard draft and close</button></div></div>}
            {pendingDecisionPage&&<div className="warningBox" id="decision-page-navigation-warning" role="alertdialog" aria-label="Unsaved Decision navigation" aria-modal="false"><strong>UNSAVED Decision — not recorded</strong><p>Go to another page without recording a Decision? This draft stays in the editor; return to Decision to continue.</p><div className="rowActions"><button type="button" className="primary" onClick={()=>{setPendingDecisionPage(null);setPendingDirectEvidenceZone(null);}}>Keep editing</button><button type="button" onClick={continueWithDecisionDraftPreserved}>Continue and keep draft</button></div></div>}
            <DecisionEvidencePicker
              eligible={candidateEvidence[decisionCandidate.candidate_id]&&selectableDecisionEvidence(candidateEvidence[decisionCandidate.candidate_id],decisionCandidate.candidate_id,Date.now())}
              selected={decisionEvidenceIds} locked={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)}
              onToggle={id=>setDecisionEvidenceIds(ids=>ids.includes(id)?ids.filter(value=>value!==id):ids.length<32?[...ids,id]:ids)}/>
            <div className="rowActions"><button type="button" disabled={decisionSaving} onClick={requestCloseDecisionEditor}>Cancel</button><button className="primary" disabled={captureInputsLocked(decisionSaving,decisionSaveUncertainZoneId,decisionCandidate.candidate_id)} onClick={saveDecision}>{decisionSaving?'Saving…':'Save decision'}</button></div>{decisionSaveFeedback&&<p role="alert" className="warningBox">{decisionSaveFeedback}</p>}{hasUncertainWrite(decisionSaveUncertainZoneId,decisionCandidate.candidate_id)&&<div className="rowActions"><button type="button" disabled={decisionHistoryVerifying} onClick={verifyDecisionWriteOutcome}>{decisionHistoryVerifying?'Checking…':'Refresh saved decisions'}</button><button type="button" disabled={!canAcknowledgeVerifiedHistory(decisionSaveUncertainZoneId,decisionHistoryCheckedZoneId,decisionCandidate.candidate_id)} onClick={()=>{setDecisionSaveUncertainZoneId(null);setDecisionHistoryCheckedZoneId(null);setDecisionSaveFeedback('Retry enabled by manual acknowledgement. Ensure the attempted Decision is absent from history before saving again.');}}>I checked history — enable retry</button></div>}
            {(candidateDecisions[decisionCandidate.candidate_id]??[]).length>0&&<details><summary><JournalIcon name="restore"/>Previous decisions at this zone</summary><DecisionHistoryList rows={candidateDecisions[decisionCandidate.candidate_id]??[]} evidence={candidateEvidence[decisionCandidate.candidate_id]}/></details>}
          </div>}

          </div>
          <div style={{display:!quickMode||notebookPage==='EVIDENCE'?'block':'none'}}>
          {quickMode&&!evidenceCandidate&&<div className="panel"><h2><JournalIcon name="evidence"/>Evidence for this Zone</h2><p className="subtle">Only record observations that actually happened. Skip if none.</p>{plan.candidates.length>0&&<button type="button" onClick={()=>{const c=plan.candidates.find(x=>x.candidate_id===quickZoneId)??plan.candidates[0];void openEvidence(c);}}><JournalIcon name="evidence"/>Record evidence</button>}</div>}
          {evidenceCandidate&&<div className="panel" id="journal-quick-evidence" data-zone-id={evidenceCandidate.candidate_id} tabIndex={-1}><StagePrompt stage="evidence"/>{evidenceCandidate.setup_version_id&&<SetupCaptureGuide key={'evidence-setup-'+evidenceCandidate.candidate_id+'-'+evidenceCandidate.setup_version_id} versionId={evidenceCandidate.setup_version_id} zoneId={evidenceCandidate.candidate_id} rows={candidateEvidence[evidenceCandidate.candidate_id]} stage="evidence"/>}<div className="panelTitle"><div><h2><JournalIcon name="evidence"/>Quick evidence · {evidenceCandidate.label||'Zone'}</h2><p className="subtle">Capture what appeared now. Level provenance remains separate.</p></div><button type="button" disabled={evidenceSaving} onClick={closeEvidenceEditor}>Close</button></div>
          <div className={evidenceSaved?'okBox':hasUncertainWrite(evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)?'warningBox':'subtle'} role="status" aria-live="polite" data-testid="evidence-persistence-state">
            <strong>{evidenceSaving?'SAVING — please do not navigate':evidenceSaved?'SAVED — confirmed by journal database':hasUncertainWrite(evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)?'SAVE OUTCOME UNKNOWN — verify history':hasUnsavedEvidenceDraft({selectedIds:selectedEvidenceIds,stances:evidenceStances,direction:evidenceDirection,price:evidencePrice,note:evidenceNote,acknowledgedSaved:false})?'NOT SAVED — Capture is required':'NOT SAVED — choose an observation'}</strong>
            {evidenceSaved&&<p>Recorded {savedEvidenceIds.length} observation(s). Saved details are shown in Recent evidence below. Capture another observation only when actually observed.</p>}
          </div>
          {evidenceClosePrompt&&<div id="evidence-close-confirmation" className="warningBox" role="alertdialog" aria-label="Confirm discarding unsaved Evidence" aria-modal="false"><strong>Unsaved Evidence will be lost if discarded</strong><p>Selected observations, classifications, price and note have NOT been captured. This action does not delete any saved Evidence.</p><div className="rowActions"><button type="button" className="primary" onClick={()=>{setEvidenceClosePrompt(false);setEvidenceFeedback('Evidence draft preserved.');}}>Keep editing</button><button type="button" disabled={captureInputsLocked(evidenceSaving,evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)} onClick={discardEvidenceEditorDraft}>Discard draft and close</button></div></div>}<div className={'evidencePicker '+invalidClass('evidence.selection')} data-validation-id="evidence.selection"><strong>{fieldText['evidence.type']?.label?.trim()||"Observed evidence type"} {fieldText['evidence.type']?.help&&<small title={fieldText['evidence.type'].help}>ⓘ</small>}</strong><p className="subtle">Select observations actually checked. For each selected type choose Present or Explicitly absent; unselected types remain not recorded. Classification is separate.</p>{groupedEvidence.map(([group,items],index)=><div className="sourceGroup" key={group+index}><strong>{group.replaceAll('_',' ')}</strong><div className="chips">{items.map(e=><button type="button" key={e.evidence_type_id} disabled={captureInputsLocked(evidenceSaving,evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)||evidenceSaved||savedEvidenceIds.length>0} aria-pressed={selectedEvidenceIds.includes(e.evidence_type_id)} className={selectedEvidenceIds.includes(e.evidence_type_id)?'chip selected':'chip'} onClick={()=>{setSelectedEvidenceIds(v=>v.includes(e.evidence_type_id)?v.filter(x=>x!==e.evidence_type_id):[...v,e.evidence_type_id]);setAbsentEvidence(v=>v.filter(id=>id!==e.evidence_type_id));clearValidation('evidence.selection')}}>{e.label}</button>)}</div></div>)}</div>{selectedEvidenceIds.length>0&&<div className="panel"><strong>{fieldText['evidence.role']?.label?.trim()||"Evidence classification"} {fieldText['evidence.role']?.help&&<small title={fieldText['evidence.role'].help}>ⓘ</small>} · Selected ({selectedEvidenceIds.length})</strong>{selectedEvidenceIds.map(id=>{const display=evidenceSelectionDisplay(id,allEvidenceTypes,evidenceSaved?savedEvidenceLabels[id]:undefined);const uncertain=hasUncertainWrite(evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id);return <div className="rowActions" key={id}><span>{display.label}{!evidenceSaved&&!display.available&&<small> · unavailable for new capture</small>}</span>{!evidenceSaved&&!display.available&&<button type="button" disabled={evidenceSaving||uncertain} onClick={()=>{setSelectedEvidenceIds(v=>v.filter(x=>x!==id));setAbsentEvidence(v=>v.filter(x=>x!==id));setEvidenceStances(v=>Object.fromEntries(Object.entries(v).filter(([key])=>key!==id)));clearValidation('evidence.selection');}}>Remove unavailable selection</button>}<select aria-label={'Presence for '+display.label} disabled={captureInputsLocked(evidenceSaving,evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)||evidenceSaved||savedEvidenceIds.includes(id)} value={absentEvidence.includes(id)?'ABSENT':'PRESENT'} onChange={e=>setAbsentEvidence(v=>e.target.value==='ABSENT'?[...v.filter(x=>x!==id),id]:v.filter(x=>x!==id))}><option value="PRESENT">Present</option><option value="ABSENT">Explicitly absent</option></select><select aria-label={'Classification for '+display.label} disabled={captureInputsLocked(evidenceSaving,evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)||evidenceSaved||savedEvidenceIds.includes(id)} value={evidenceStances[id]??'GENERAL_OBSERVATION'} onChange={e=>setEvidenceStances(v=>({...v,[id]:e.target.value as 'GENERAL_OBSERVATION'|'SETUP_SUPPORT'|'CONTRADICTING_EVIDENCE'|'ENTRY_CONFIRMATION'|'INVALIDATION'|'LEVEL_SOURCE'|'MANAGEMENT_SIGNAL'|'EXIT_SIGNAL'}))}><option value="GENERAL_OBSERVATION">Unclassified</option><option value="SETUP_SUPPORT">Supporting</option><option value="CONTRADICTING_EVIDENCE">Contradicting</option>{showAdvancedEvidenceRole(quickMode,evidenceStances[id]??'GENERAL_OBSERVATION','LEVEL_SOURCE')&&<option value="LEVEL_SOURCE">Level source (observed)</option>}{showAdvancedEvidenceRole(quickMode,evidenceStances[id]??'GENERAL_OBSERVATION','MANAGEMENT_SIGNAL')&&<option value="MANAGEMENT_SIGNAL">Management signal</option>}{showAdvancedEvidenceRole(quickMode,evidenceStances[id]??'GENERAL_OBSERVATION','EXIT_SIGNAL')&&<option value="EXIT_SIGNAL">Exit signal</option>}{showAdvancedEvidenceRole(quickMode,evidenceStances[id]??'GENERAL_OBSERVATION','ENTRY_CONFIRMATION')&&<option value="ENTRY_CONFIRMATION">Entry confirmation</option>}{showAdvancedEvidenceRole(quickMode,evidenceStances[id]??'GENERAL_OBSERVATION','INVALIDATION')&&<option value="INVALIDATION">Invalidation</option>}</select></div>;})}</div>}<div className="formGrid" aria-label="Observed Evidence details">{visibleOrderedEvidenceFields(quickMode,fieldOrder,fieldVisibility,fieldPlacements,requirementOverrides).map(id=><div key={id} className="orderedEvidenceField">{id==='evidence.direction'?(isFieldPresented('evidence.direction',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id="evidence.direction" className={invalidClass("evidence.direction")}>{fieldText["evidence.direction"]?.label?.trim()||"Observed direction"} <small>{requirementLabel("evidence.direction",requirementOverrides)}</small>{fieldText["evidence.direction"]?.help?<small title={fieldText["evidence.direction"].help}>ⓘ</small>:<FieldHelp id="evidence.direction"/>}<select disabled={captureInputsLocked(evidenceSaving,evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)||evidenceSaved} value={evidenceDirection} onChange={e=>{setEvidenceDirection(e.target.value as any);clearValidation("evidence.direction")}}><option value="">Not selected (saves Neutral)</option><option value="NEUTRAL">Neutral (explicit)</option><option value="BUY">Buy</option><option value="SELL">Sell</option></select></label>):id==='evidence.price'?(isFieldPresented('evidence.price',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id="evidence.price" className={invalidClass('evidence.price')}>{fieldText['evidence.price']?.label?.trim()||'Observed price'} <small>{isUserRequired('evidence.price',requirementOverrides)?'Required':'Optional'}</small>{fieldText['evidence.price']?.help?<small title={fieldText['evidence.price'].help}>ⓘ</small>:<FieldHelp id="evidence.price"/>}<input type="number" step={tickStep} disabled={captureInputsLocked(evidenceSaving,evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)||evidenceSaved} value={evidencePrice??''} onChange={e=>{setEvidencePrice(e.target.value===''?null:Number(e.target.value));clearValidation('evidence.price')}}/></label>):(isFieldPresented('evidence.note',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id="evidence.note" className={invalidClass('evidence.note')}>{fieldText['evidence.note']?.label?.trim()||'Evidence note'} <small>{isUserRequired('evidence.note',requirementOverrides)?'Required':'Optional'}</small>{fieldText['evidence.note']?.help?<small title={fieldText['evidence.note'].help}>ⓘ</small>:<FieldHelp id="evidence.note"/>}<textarea disabled={captureInputsLocked(evidenceSaving,evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)||evidenceSaved} value={evidenceNote} onChange={e=>{setEvidenceNote(e.target.value);clearValidation('evidence.note')}} placeholder={isUserRequired('evidence.note',requirementOverrides)?'Describe the observed evidence':'Optional'}/></label>)}</div>)}</div><div className="rowActions">{evidenceSaved?<button className="primary" type="button" onClick={()=>{setEvidenceSaved(false);setEvidenceFeedback("");setSelectedEvidenceIds([]);setSavedEvidenceIds([]);setEvidenceStances({});setAbsentEvidence([]);setEvidenceDirection("");setEvidencePrice(null);setEvidenceNote("");}}>Record another observation</button>:<button className="primary" type="button" disabled={captureInputsLocked(evidenceSaving,evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)} onClick={saveEvidence}>{evidenceSaving?"Saving…":'Capture '+selectedEvidenceIds.length+' observation(s)'}</button>}</div>{evidenceSaved&&<div className="rowActions" aria-label="Continue to a decision for this Zone"><span>Next: decide for this Zone</span>{(['TRADE','NO_TRADE','MISSED'] as const).map(type=><button key={type} type="button" disabled={!!pendingTradeDecision||decisionSaving||evidenceSaving} onClick={()=>{void openDecision(evidenceCandidate,type);}}>{type==='NO_TRADE'?'NO TRADE':type}</button>)}{pendingTradeDecision&&<small>Complete the already saved trade decision first.</small>}<small>Choose an intent; review and save the decision separately. No execution is created here.</small></div>}{evidenceFeedback&&<p role="status" aria-live="polite" className={evidenceSaved?"okBox":"warningBox"}>{evidenceFeedback}</p>}{hasUncertainWrite(evidenceSaveUncertainZoneId,evidenceCandidate.candidate_id)&&<div className="rowActions"><button type="button" disabled={evidenceHistoryVerifying} onClick={verifyEvidenceWriteOutcome}>{evidenceHistoryVerifying?'Checking…':'Refresh saved evidence'}</button><button type="button" disabled={!canAcknowledgeVerifiedHistory(evidenceSaveUncertainZoneId,evidenceHistoryCheckedZoneId,evidenceCandidate.candidate_id)} onClick={()=>{delete uncertainEvidenceAttemptsRef.current[evidenceCandidate.candidate_id];setEvidenceSaveUncertainZoneId(null);setEvidenceHistoryCheckedZoneId(null);setEvidenceFeedback('Manual retry enabled. Verify the attempted observations are absent from history before capturing again.');}}>I inspected evidence — enable retry</button></div>}<div className="evidenceHistory"><h3>Recent evidence</h3>{(candidateEvidence[evidenceCandidate.candidate_id]??[]).slice(0,20).map(ev=><div className="evidenceRow" key={ev.evidence_id}><time dateTime={ev.occurred_at} title={ev.occurred_at}>{new Date(ev.occurred_at).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</time><div><b>{ev.evidence_label}</b><small>{ev.present===false?'Explicitly absent':ev.present===true?'Present':'Presence unknown'} · {ev.role} · {ev.direction||'—'}{ev.price!=null?` · ${ev.price}`:''}</small>{ev.note&&<span>{ev.note}</span>}</div></div>)}</div></div>}

          </div>
          <div style={{display:!quickMode||notebookPage==='EXECUTION'?'block':'none'}}>
          {active?.status==='ACTIVE'&&<div className="panel" aria-label="Saved decisions awaiting trade entry"><div className="panelTitle"><div><h2><JournalIcon name="pending"/>Saved TRADE decisions awaiting entry</h2><p className="subtle">These are decisions already stored in SQLite but not attached to any Trade. Resume the original decision; never create another one to replace it.</p></div><button type="button" disabled={unexecutedLoading} onClick={()=>setUnexecutedRefreshToken(v=>v+1)}>{unexecutedLoading?'Checking…':'Refresh'}</button></div>{unexecutedError&&<p className="warningBox" role="alert">{unexecutedError}</p>}{unexecutedLoading&&<p role="status">Checking persisted decision-to-trade links…</p>}{!unexecutedLoading&&!unexecutedError&&verifiedUnexecutedTradeDecisions.length===0&&<p className="subtle">No saved TRADE decisions currently awaiting execution entry.</p>}{!unexecutedLoading&&!unexecutedError&&verifiedUnexecutedTradeDecisions.map(d=><PendingTradeDecisionRow key={d.decision_id} decision={d} zoneLabel={plan?.candidates.find(c=>c.candidate_id===d.candidate_id)?.label} current={pendingTradeDecision?.decision_id===d.decision_id} disabled={tradeOpening} onResume={()=>resumeUnexecutedTradeDecision(d)}/>)}</div>}
          {quickMode&&!pendingTradeDecision&&!activeTrade&&sessionTrades.length===0&&!unexecutedLoading&&!unexecutedError&&verifiedUnexecutedTradeDecisions.length===0&&<div className="panel"><h2><JournalIcon name="entry"/>Trade entry</h2><p className="subtle">No trade entry yet. Record a TRADE decision first; a decision alone does not create a fill.</p></div>}
          {pendingTradeDecision&&<div className="panel executionPanel" id="journal-quick-entry" data-decision-id={pendingTradeDecision.decision_id}><div className="panelTitle"><div><h2><JournalIcon name="entry"/>Quick trade entry</h2><p className="recordIdentity" title={pendingTradeDecision.decision_id}>TRADE decision · {zoneIdentity(pendingTradeDecision.candidate_id,plan?.candidates.find(c=>c.candidate_id===pendingTradeDecision.candidate_id)?.label)} · {pendingTradeDecision.intended_direction??"Direction unknown"} · {pendingTradeDecision.decision_quality?'Quality '+pendingTradeDecision.decision_quality:'Quality not recorded'} · {readableDecisionTime(pendingTradeDecision.occurred_at)}</p><TechnicalReferences entries={{Decision:pendingTradeDecision.decision_id,Zone:pendingTradeDecision.candidate_id,'Recorded time':pendingTradeDecision.occurred_at}}/>{pendingTradeDecision.reason_note&&<p className="recordIdentity">{pendingTradeDecision.reason_note}</p>}<p className="subtle">Only the essentials now. Review can be completed later.</p></div><button type="button" disabled={tradeOpening} onClick={closePendingEntry}>Close</button></div>{entryClosePrompt&&<div className="warningBox" id="entry-unsaved-close-warning" role="alertdialog" aria-label="Unsaved Trade entry" aria-modal="false"><strong>UNSAVED trade entry — no Trade or Fill recorded</strong><p>Entry, stop, quantity, target and cost values are not saved. Keep this draft for this running app or explicitly discard it. Your original saved Decision remains unchanged.</p><div className="rowActions"><button type="button" className="primary" onClick={()=>setEntryClosePrompt(false)}>Keep editing</button><button type="button" onClick={()=>resolveEntryClose(true)}>Close and keep draft</button><button type="button" onClick={()=>resolveEntryClose(false)}>Discard draft and close</button></div></div>}<label>Entry mode <select disabled={captureInputsLocked(tradeOpening||entryHistoryVerifying,entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)} value={multiEntry?'multi':'single'} onChange={e=>setMultiEntry(e.target.value==='multi'?{legs:[{...newLeg(),entry:entryPrice,stop:stopPrice,target:plannedTarget,quantity:tradeQty,commission:entryCommissionInput,fees:entryFeesInput},newLeg()],entry:true,stop:true,target:true}:null)}><option value="single">Single Entry</option><option value="multi">Multi-Leg Entry</option></select></label>
          {multiEntry?<fieldset disabled={captureInputsLocked(tradeOpening||entryHistoryVerifying,entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)}>
            <legend>Execution legs</legend>
            <div className="rowActions">{(['entry','stop','target'] as const).map(field=><label key={field}><input type="checkbox" checked={multiEntry[field]} onChange={e=>{const shared=e.target.checked;setMultiEntry(draft=>draft&&({...draft,[field]:shared,legs:draft[field]&&!shared?draft.legs.map(leg=>({...leg,[field]:draft.legs[0][field]})):draft.legs}));}}/>Same {field}</label>)}</div>
            {multiEntry.legs.map((leg,index)=><fieldset key={leg.id}><legend>Leg {index+1}</legend>
              <div className="formGrid">
                {(['entry','stop','target'] as const).filter(field=>index===0||!multiEntry[field]).map(field=><label key={field}>{field==='entry'?'Entry price':field==='stop'?'Stop price':'Target price'}{multiEntry[field]?' (all legs)':''}<input type="number" step={tickStep} value={leg[field]??''} onChange={e=>updateLeg(leg.id,{[field]:e.target.value===''?null:Number(e.target.value)})}/></label>)}
                <label>Quantity<input type="number" min={1} step={1} value={leg.quantity||''} onChange={e=>updateLeg(leg.id,{quantity:Number(e.target.value)})}/></label>
              </div>
              <details><summary>Fill costs</summary><label>Commission<input value={leg.commission} inputMode="decimal" onChange={e=>updateLeg(leg.id,{commission:e.target.value})}/></label><label>Fees<input value={leg.fees} inputMode="decimal" onChange={e=>updateLeg(leg.id,{fees:e.target.value})}/></label></details>
              <button type="button" disabled={multiEntry.legs.length<=2} onClick={()=>setMultiEntry(draft=>draft&&({...draft,legs:draft.legs.filter(row=>row.id!==leg.id).map((row,i)=>i===0&&index===0?{...row,...Object.fromEntries((['entry','stop','target'] as const).filter(f=>draft[f]).map(f=>[f,draft.legs[0][f]]))}:row)}))}>Remove Leg {index+1}</button>
            </fieldset>)}
            <button type="button" onClick={()=>{const leg=newLeg();setMultiEntry(draft=>draft&&({...draft,legs:[...draft.legs,leg]}));}}>Add Leg</button>
            <p role="status">{(()=>{const risks=effectiveLegs(multiEntry).map(leg=>previewEntryRisk({entry:leg.entry,stop:leg.stop,quantity:leg.quantity,target:leg.target,tickSize:active?.instrument_tick_size??NaN,pointValue:active?.instrument_point_value??NaN,direction:pendingTradeDecision.intended_direction}).riskDollars);return risks.every(r=>r!==null)?`Total initial risk ${risks.reduce<number>((sum,r)=>sum+(r??0),0).toFixed(2)} ${active?.instrument_currency??''}`:'Enter valid prices and quantities to preview total initial risk.';})()}</p>
          </fieldset>:<><div className="formGrid">{orderFieldIdsWithinSection(["trade.entryPrice","trade.stopPrice","trade.quantity","trade.plannedTarget"],fieldOrder).map(id=><div key={id} style={{display:'contents'}}>{id==='trade.entryPrice'?(<label data-validation-id="trade.entryPrice" className={invalidClass('trade.entryPrice')}>{fieldText['trade.entryPrice']?.label?.trim()||'Entry price'} <FieldHelp id="trade.entryPrice" text={fieldText['trade.entryPrice']}/> <small>Full market price</small><input type="number" step={tickStep} disabled={captureInputsLocked(tradeOpening||entryHistoryVerifying,entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)} value={entryPrice??''} onChange={e=>{setEntryPrice(e.target.value?Number(e.target.value):null);clearValidation('trade.entryPrice')}} placeholder="e.g. 6025.25"/></label>):id==='trade.stopPrice'?(<label data-validation-id="trade.stopPrice" className={invalidClass('trade.stopPrice')}>{fieldText['trade.stopPrice']?.label?.trim()||'Initial stop price'} <FieldHelp id="trade.stopPrice" text={fieldText['trade.stopPrice']}/> <small>Full market price</small><input type="number" step={tickStep} disabled={captureInputsLocked(tradeOpening||entryHistoryVerifying,entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)} value={stopPrice??''} onChange={e=>{setStopPrice(e.target.value?Number(e.target.value):null);clearValidation('trade.stopPrice')}} placeholder="e.g. 6022.25"/></label>):id==='trade.quantity'?(<label data-validation-id="trade.quantity" className={invalidClass('trade.quantity')}>{fieldText['trade.quantity']?.label?.trim()||'Quantity'} <FieldHelp id="trade.quantity" text={fieldText['trade.quantity']}/><input type="number" min="1" step="1" disabled={captureInputsLocked(tradeOpening||entryHistoryVerifying,entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)} value={tradeQty} onChange={e=>{setTradeQty(e.target.value===''?0:Number(e.target.value));clearValidation('trade.quantity')}}/></label>):(isFieldPresented('trade.plannedTarget',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id="trade.plannedTarget" className={invalidClass('trade.plannedTarget')}>{fieldText['trade.plannedTarget']?.label?.trim()||'Planned target'} <RequirementBadge id="trade.plannedTarget" overrides={requirementOverrides}/><FieldHelp id="trade.plannedTarget" text={fieldText['trade.plannedTarget']}/><input type="number" step={tickStep} disabled={captureInputsLocked(tradeOpening||entryHistoryVerifying,entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)} value={plannedTarget??''} onChange={e=>{setPlannedTarget(e.target.value?Number(e.target.value):null);clearValidation('trade.plannedTarget')}}/></label>)}</div>)}</div><div className="summaryStrip" role="status" aria-live="polite">
            <span><b><JournalIcon name="risk"/>Initial risk (gross)</b>{entryRiskPreview.riskDollars===null?'Enter valid entry, stop and quantity':`${entryRiskPreview.riskDollars.toFixed(2)} ${active?.instrument_currency??''}`}</span>
            <span><b><JournalIcon name="distance"/>Stop distance</b>{entryRiskPreview.riskTicks===null?'—':`${entryRiskPreview.riskTicks.toFixed(0)} ticks`}</span>
            <span><b><JournalIcon name="reward"/>Planned reward (gross)</b>{entryRiskPreview.targetRewardDollars===null?'Not entered':`${entryRiskPreview.targetRewardDollars.toFixed(2)} ${active?.instrument_currency??''}`}</span>
            <span><b><JournalIcon name="ratio"/>Planned gross R</b>{entryRiskPreview.targetGrossR===null?'—':`${entryRiskPreview.targetGrossR.toFixed(2)}R`}</span>
          </div>{entryRiskPreview.problems.length>0&&<p className="warningBox" role="alert">{entryRiskPreview.problems.map(x=>x.label).join(' · ')}</p>}
          <p className="subtle">Calculated from this Session's saved tick size and point value. This is planned price risk before commissions, fees, slippage or a future outcome; it is not a proven trade edge.</p>
          <details className="guidedMore"><summary><JournalIcon name="risk"/>Entry order type and costs (optional)</summary>
            <OrderTypeSelect value={entryOrderType} onChange={setEntryOrderType} disabled={captureInputsLocked(tradeOpening||entryHistoryVerifying,entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)}/>
            <p className="subtle">Total amounts for this entry fill in the instrument currency, not per contract. Blank means unknown; enter 0 only when confirmed zero. Recorded values cannot be silently edited.</p>
            <div className="formGrid">{orderFieldIdsWithinSection(["trade.entryCommission","trade.entryFees"],fieldOrder).map(id=><div key={id} style={{display:'contents'}}>{id==='trade.entryCommission'?(<label data-validation-id="trade.entryCommission" className={invalidClass('trade.entryCommission')}>{fieldText['trade.entryCommission']?.label?.trim()||"Commission (total)"} {fieldText['trade.entryCommission']?.help&&<small title={fieldText['trade.entryCommission'].help}>ⓘ</small>}<input type="number" min="0" step="any" disabled={captureInputsLocked(tradeOpening||entryHistoryVerifying,entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)} value={entryCommissionInput} onChange={e=>{setEntryCommissionInput(e.target.value);clearValidation('trade.entryCommission')}} placeholder="Unknown"/></label>):(<label data-validation-id="trade.entryFees" className={invalidClass('trade.entryFees')}>{fieldText['trade.entryFees']?.label?.trim()||"Other fees (total)"} {fieldText['trade.entryFees']?.help&&<small title={fieldText['trade.entryFees'].help}>ⓘ</small>}<input type="number" min="0" step="any" disabled={captureInputsLocked(tradeOpening||entryHistoryVerifying,entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)} value={entryFeesInput} onChange={e=>{setEntryFeesInput(e.target.value);clearValidation('trade.entryFees')}} placeholder="Unknown"/></label>)}</div>)}</div>
          </details></>}<button className="primary" disabled={captureInputsLocked(tradeOpening||entryHistoryVerifying,entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)} aria-busy={tradeOpening} onClick={createExecutedTrade}>{tradeOpening?'Opening…':'Open trade'}</button><span role="status" aria-live="polite">{tradeOpeningFeedback}</span>{hasUncertainWrite(entryOutcomeUncertainDecisionId,pendingTradeDecision.decision_id)&&<div className="rowActions"><button type="button" disabled={entryHistoryVerifying} onClick={verifyTradeEntryWriteOutcome}>{entryHistoryVerifying?'Checking…':'Verify saved Decision / Trades'}</button><button type="button" disabled={!canAcknowledgeVerifiedHistory(entryOutcomeUncertainDecisionId,entryHistoryCheckedDecisionId,pendingTradeDecision.decision_id)} onClick={()=>{setEntryOutcomeUncertainDecisionId(null);setEntryHistoryCheckedDecisionId(null);setTradeOpeningFeedback('Retry manually enabled. Confirm no Trade was saved for this Decision before opening again.');}}>I verified no Trade exists — enable retry</button></div>}</div>}

          {sessionTrades.some(t=>t.status==='CLOSED')&&<div className="panel"><div className="panelTitle"><div><h2><JournalIcon name="pending"/>Review Pending</h2><p className="subtle">Closed trades can be reviewed later. This does not block a new trade.</p></div><button disabled={reviewQueueLoading} onClick={loadReviewPending}>{reviewQueueLoading?'Checking…':'Refresh reviews'}</button></div><p className="subtle">Automatically checked against saved trade reviews. Closing a trade does not block another entry.</p>{reviewQueueError&&<p role="alert" className="warningBox">{reviewQueueError}</p>}{reviewQueueLoading&&<p role="status">Checking saved reviews…</p>}{!reviewQueueLoading&&reviewQueueSessionId===active.session_id&&reviewQueue!==null&&<div className="tradeList">{reviewQueue.length===0?<p role="status">All closed trades in this session have completed reviews.</p>:reviewQueue.map(t=><button className="tradeRow" key={t.trade_id} onClick={()=>void openTradeDetail(t,true)}><b title={t.trade_id}>{tradeIdentity(t)}<small className="recordIdentity">{tradeDecisionContext(t.identity)}</small></b><span>Review pending</span><span>{t.realized_r==null?'R —':`${t.realized_r.toFixed(2)}R`}</span><span>Open review</span></button>)}</div>}{reviewPendingOpenNotice&&<p role="status" className="subtle">{reviewPendingOpenNotice}</p>}</div>}
          {sessionTrades.length>0&&<div id="journal-session-trades" className="panel"><div className="panelTitle"><div><h2><JournalIcon name="analytics"/>Trades this session</h2><p className="subtle">Quick operational view — detailed review stays separate.</p></div></div>{(()=>{const pulse=summarizeSessionTradeExecution(sessionTrades);return <div className="summaryStrip" aria-label="Saved execution summary">
  <span><b><JournalIcon name="result"/>Recorded trades</b>{pulse.totalTrades}</span>
  <span><b><JournalIcon name="open"/>Open / partially closed</b>{pulse.activeTrades}</span>
  <span><b><JournalIcon name="closed"/>Closed</b>{pulse.closedTrades}</span>
  <span title="Number of trades with an exit fill and remaining open quantity. Fully closed trades with earlier partial exits are not included."><b><JournalIcon name="partial"/>Currently partly exited</b>{pulse.partialExitTrades}</span>
  <span><b><JournalIcon name="ratio"/>Net R known</b>{pulse.knownRTrades} / {pulse.closedTrades} closed</span>
  <span><b>Net R of known closed trades</b>{pulse.knownRTrades?pulse.sumKnownR.toFixed(2)+' R':'—'}</span>
</div>})()}
  {(()=>{const pulse=summarizeSessionTradeExecution(sessionTrades);return pulse.unknownRClosedTrades>0?<p className="subtle" role="status">{pulse.unknownRClosedTrades} closed trade(s) have unknown net R due to missing cost, initial risk, or accounting evidence; excluded from known-R sum. This is not a zero result.</p>:null})()}
  <div className="tradeList">{sessionTrades.map(t=><button className="tradeRow" key={t.trade_id} onClick={()=>void openTradeDetail(t,t.status==='CLOSED')}><b title={t.trade_id}>{tradeIdentity(t)}<small className="recordIdentity">{tradeDecisionContext(t.identity)}</small></b><span>{t.status}{t.status==='CLOSED'?' · Open review':''}</span><span>Qty open {t.open_quantity}</span><span>{t.realized_r==null?'R —':`${t.realized_r.toFixed(2)}R`}</span></button>)}</div></div>}

          {activeTrade&&<div className="panel executionPanel"><div className="panelTitle"><div><h2><JournalIcon name="closed"/>Open trade / execution</h2><p className="recordIdentity" title={activeTrade.metrics.trade_id}>{tradeIdentity(activeTrade.metrics)} · {activeTrade.metrics.status}</p><p className="recordIdentity">{tradeDecisionContext(activeTrade.metrics.identity)}</p><TechnicalReferences entries={{Trade:activeTrade.metrics.trade_id,Decision:activeTrade.metrics.identity?.decision_id,Zone:activeTrade.metrics.identity?.candidate_id,'Prior Trade':activeTrade.metrics.identity?.reentry_from_trade_id,'Recorded time':activeTrade.metrics.identity?.decision_occurred_at}}/><p className="subtle" role="note"><strong>Setup at decision (read-only): </strong>{activeTrade.setup_at_decision ? (activeTrade.setup_at_decision.name??'Historical Setup')+' · '+(activeTrade.setup_at_decision.version_number==null?'version unknown':'v'+activeTrade.setup_at_decision.version_number) : 'No Setup version recorded at decision'}<small> · Historical Trade snapshot, not the current Zone Setup.</small></p></div><button onClick={()=>{if(!confirmDiscardUnsavedTradeCapture('away from this trade',false))return;reviewSelectionRequestRef.current++;setActiveTrade(null);}}>Close</button></div>{activeTrade.metrics.status==='CLOSED'&&activeTrade.metrics.candidate_id&&plan?.candidates.some(c=>c.candidate_id===activeTrade.metrics.candidate_id)&&<div className="rowActions">{(()=>{const zone=plan?.candidates.find(c=>c.candidate_id===activeTrade.metrics.candidate_id);const issue=sameZoneReentryIssue({sessionId:active?.session_id??null,sessionStatus:active?.status??null,tradeSessionId:activeTrade.metrics.session_id,tradeStatus:activeTrade.metrics.status,tradeZoneId:activeTrade.metrics.candidate_id,zoneId:zone?.candidate_id,zoneStatus:zone?.current_status});return <><button type="button" disabled={!!issue} title={issue??'Start a separate Decision'} onClick={()=>beginSameZoneReentry(activeTrade.metrics)}>New independent decision in this Zone</button><small>{issue??'Creates a separate decision; the previous trade and review stay unchanged.'}</small></>;})()}</div>}<div className="summaryStrip"><span><b><JournalIcon name="entry"/>Avg entry</b>{activeTrade.metrics.average_entry?.toFixed(2)??'—'}</span><span><b><JournalIcon name="quantity"/>Open qty</b>{activeTrade.metrics.open_quantity}</span><span><b><JournalIcon name="stop"/>Stop</b>{activeTrade.metrics.latest_stop_price?.toFixed(2)??'—'}</span><span><b><JournalIcon name="risk"/>Initial risk</b>{activeTrade.metrics.initial_risk_dollars==null?'—':`$${activeTrade.metrics.initial_risk_dollars.toFixed(2)}`}</span><span><b>Maximum actual stop exposure</b>{activeTrade.maximum_stop_exposure==null?'Unknown':`${activeTrade.maximum_stop_exposure.toFixed(2)} ${active?.instrument_currency??''}`}</span><span><b><JournalIcon name="ratio"/>Net R (verified costs)</b>{verifiedRealizedMetrics(activeTrade.fills,activeTrade.metrics.total_exit_quantity,activeTrade.metrics.net_realized_pnl,activeTrade.metrics.realized_r).r===null?'Unknown / not yet realized':`${verifiedRealizedMetrics(activeTrade.fills,activeTrade.metrics.total_exit_quantity,activeTrade.metrics.net_realized_pnl,activeTrade.metrics.realized_r).r!.toFixed(2)}R`}</span><span><b>Cost entries</b>{fillCostCoverage(activeTrade.fills).completeFillCount}/{fillCostCoverage(activeTrade.fills).fillCount} complete</span><span><b><JournalIcon name="result"/>Gross realized P&amp;L</b>{activeTrade.metrics.gross_realized_pnl==null?'—':`${activeTrade.metrics.gross_realized_pnl.toFixed(2)} ${active?.instrument_currency??''}`}</span><span><b>All recorded fill costs to date</b>{verifiedFillCostSummary(activeTrade.fills).verifiedTotal===null?'Unknown / unverified':`${verifiedFillCostSummary(activeTrade.fills).verifiedTotal!.toFixed(2)} ${active?.instrument_currency??''}`}</span><span><b>{tradePositionDisclosure(activeTrade.metrics.open_quantity,activeTrade.metrics.total_exit_quantity).label}</b>{verifiedRealizedMetrics(activeTrade.fills,activeTrade.metrics.total_exit_quantity,activeTrade.metrics.net_realized_pnl,activeTrade.metrics.realized_r).net===null?'Unknown / not yet realized':`${verifiedRealizedMetrics(activeTrade.fills,activeTrade.metrics.total_exit_quantity,activeTrade.metrics.net_realized_pnl,activeTrade.metrics.realized_r).net!.toFixed(2)} ${active?.instrument_currency??''}`}</span></div>{tradePositionDisclosure(activeTrade.metrics.open_quantity,activeTrade.metrics.total_exit_quantity).explanation&&<p role="note" className="subtle">{tradePositionDisclosure(activeTrade.metrics.open_quantity,activeTrade.metrics.total_exit_quantity).explanation}</p>}{activeTrade.metrics.total_exit_quantity>0&&verifiedFillCostSummary(activeTrade.fills).verifiedTotal===null&&<p role="status" className="warningBox">Net P&amp;L and R are UNKNOWN and excluded from R-based analysis: {verifiedFillCostSummary(activeTrade.fills).missingFields} missing and {verifiedFillCostSummary(activeTrade.fills).invalidFields} invalid/unrepresentable commission or fee values. Gross P&amp;L remains available. Recording 0 means confirmed zero, not a default.</p>}{executionAccountingCautions(activeTrade.fills).map(caution=><p key={caution} role="alert" className="warningBox">{caution}</p>)}{activeTrade.legs?.length?<table><caption>Execution legs</caption><thead><tr><th>Leg</th><th>Entry</th><th>Initial qty</th><th>Open qty</th><th>Stop</th><th>Target</th><th>Open risk</th><th>Status</th></tr></thead><tbody>{activeTrade.legs.map(leg=><tr key={leg.leg_id}><th>{leg.leg_number}</th><td>{leg.initial_entry_price}</td><td>{leg.initial_quantity}</td><td>{leg.open_quantity}</td><td>{leg.latest_stop_price}</td><td>{leg.initial_target_price??'—'}</td><td>{leg.open_quantity===0?'0':leg.average_entry==null||!active?.instrument_point_value?'Unknown':(Math.max(0,(leg.average_entry-leg.latest_stop_price)*(activeTrade.metrics.direction==='LONG'?1:-1))*active.instrument_point_value*leg.open_quantity).toFixed(2)}</td><td>{leg.open_quantity===0?'Closed':activeTrade.fills.some(f=>f.action==='EXIT'&&leg.execution_ids.includes(f.execution_id))?'Partially closed':'Open'}</td></tr>)}</tbody></table>:null}{activeTrade.legs?.length?<details><summary>Leg stop history</summary>{activeTrade.legs.flatMap(leg=>leg.stop_events.map(event=><div key={event.event_id}>Leg {leg.leg_number} · {timeLabel(event.occurred_at)} · {event.stop_price}{event.reason?' · '+event.reason:''}</div>))}</details>:null}{activeTrade.metrics.status!=='CLOSED'&&<><div className="executionActions"><div id="journal-add-fill" data-trade-id={activeTrade.metrics.trade_id}><h3>Add fill</h3>{activeTrade.legs?.length?<label>Leg<select disabled={fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying} value={fillLegId} onChange={e=>setFillLegId(e.target.value)}><option value="">Select open leg</option>{activeTrade.legs.filter(leg=>leg.open_quantity>0).map(leg=><option key={leg.leg_id} value={leg.leg_id}>Leg {leg.leg_number} · {leg.open_quantity} open</option>)}</select></label>:null}<div className="formGrid">{orderFieldIdsWithinSection(["fill.action","fill.price","fill.quantity","fill.reason"],fieldOrder).map(id=><div key={id} style={{display:'contents'}}>{id==='fill.action'?(<label>{fieldText['fill.action']?.label?.trim()||"Action"} {fieldText['fill.action']?.help&&<small title={fieldText['fill.action'].help}>ⓘ</small>}<select disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)} value={fillAction} onChange={e=>setFillAction(e.target.value as 'ENTRY'|'EXIT')}><option value="EXIT">Partial / full exit</option><option value="ENTRY">Additional entry</option></select></label>):id==='fill.price'?(<label data-validation-id="fill.price" className={invalidClass('fill.price')}>{fieldText['fill.price']?.label?.trim()||"Price"} {fieldText['fill.price']?.help&&<small title={fieldText['fill.price'].help}>ⓘ</small>}<input type="number" step={tickStep} disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)} value={fillPrice??''} onChange={e=>{setFillPrice(e.target.value===''?null:Number(e.target.value));clearValidation('fill.price')}}/></label>):id==='fill.quantity'?(<div><label data-validation-id="fill.quantity" className={invalidClass('fill.quantity')}>{fieldText['fill.quantity']?.label?.trim()||"Qty"} {fieldText['fill.quantity']?.help&&<small title={fieldText['fill.quantity'].help}>ⓘ</small>}<input type="number" min="1" step="1" disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)} value={fillQty} onChange={e=>{setFillQty(e.target.value===''?0:Number(e.target.value));clearValidation('fill.quantity')}}/></label>{fillAction==='EXIT'&&!activeTrade.legs?.length&&<button type="button" disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)||activeTrade.metrics.open_quantity<=0} onClick={()=>{setFillQty(activeTrade.metrics.open_quantity);clearValidation('fill.quantity')}}>Use full remaining qty ({activeTrade.metrics.open_quantity})</button>}</div>):(isFieldPresented('fill.reason',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id="fill.reason" className={invalidClass('fill.reason')}>{fieldText['fill.reason']?.label?.trim()||'Fill reason'} <small>{requirementLabel('fill.reason',requirementOverrides)}</small>{fieldText['fill.reason']?.help&&<small title={fieldText['fill.reason'].help}>ⓘ</small>}<input disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)} value={fillReason} onChange={e=>{setFillReason(e.target.value);clearValidation('fill.reason')}} placeholder="Target / risk reduction / other"/></label>)}</div>)}</div><details className="guidedMore"><summary><JournalIcon name="risk"/>Fill order type and costs (optional)</summary>
            <OrderTypeSelect value={fillOrderType} onChange={setFillOrderType} disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)}/>
            <p className="subtle">Total amounts for this particular fill, not per contract. Blank means unknown; 0 means confirmed zero. These amounts affect net P&L and net R.</p>
            <div className="formGrid">{orderFieldIdsWithinSection(["fill.commission","fill.fees"],fieldOrder).map(id=><div key={id} style={{display:'contents'}}>{id==='fill.commission'?(<label data-validation-id="fill.commission" className={invalidClass('fill.commission')}>{fieldText['fill.commission']?.label?.trim()||"Commission (total)"} {fieldText['fill.commission']?.help&&<small title={fieldText['fill.commission'].help}>ⓘ</small>}<input type="number" min="0" step="any" disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)} value={fillCommissionInput} onChange={e=>{setFillCommissionInput(e.target.value);clearValidation('fill.commission')}} placeholder="Unknown"/></label>):(<label data-validation-id="fill.fees" className={invalidClass('fill.fees')}>{fieldText['fill.fees']?.label?.trim()||"Other fees (total)"} {fieldText['fill.fees']?.help&&<small title={fieldText['fill.fees'].help}>ⓘ</small>}<input type="number" min="0" step="any" disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)} value={fillFeesInput} onChange={e=>{setFillFeesInput(e.target.value);clearValidation('fill.fees')}} placeholder="Unknown"/></label>)}</div>)}</div>
          </details><button disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)} aria-busy={fillSaving} onClick={addFill}>{fillSaving?'Saving fill…':'Save fill'}</button>{fillFeedback&&<p role="status" aria-live="polite" className="exportMessage">{fillFeedback}</p>}{hasUncertainWrite(fillSaveUncertainTradeId,activeTrade.metrics.trade_id)&&<div className="rowActions"><button type="button" disabled={fillHistoryVerifying||stopHistoryVerifying||fillSaving||stopSaving} onClick={verifyFillWriteOutcome}>{fillHistoryVerifying?'Checking…':'Refresh execution timeline'}</button><button type="button" disabled={!canAcknowledgeVerifiedHistory(fillSaveUncertainTradeId,fillHistoryCheckedTradeId,activeTrade.metrics.trade_id)} onClick={()=>{setFillSaveUncertainTradeId(null);setFillHistoryCheckedTradeId(null);setFillFeedback('Retry manually enabled. Confirm the attempted fill is absent from the execution timeline before saving.');}}>I checked — enable retry</button></div>}</div><div><h3>Move stop</h3>{activeTrade.legs?.length?<label>Leg<select disabled={fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying} value={stopLegId} onChange={e=>setStopLegId(e.target.value)}><option value="">Select open leg</option><option value="all">All open legs</option>{activeTrade.legs.filter(leg=>leg.open_quantity>0).map(leg=><option key={leg.leg_id} value={leg.leg_id}>Leg {leg.leg_number} · {leg.open_quantity} open</option>)}</select></label>:null}<div className="formGrid">{orderFieldIdsWithinSection(["management.newStop","management.reason"],fieldOrder).map(id=><div key={id} style={{display:'contents'}}>{id==='management.newStop'?(<label data-validation-id="management.stop" className={invalidClass('management.stop')}>{fieldText['management.newStop']?.label?.trim()||"New stop"} {fieldText['management.newStop']?.help&&<small title={fieldText['management.newStop'].help}>ⓘ</small>}<input type="number" step={tickStep} disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)} value={newStop??''} onChange={e=>{setNewStop(e.target.value===''?null:Number(e.target.value));clearValidation('management.stop')}}/></label>):(isFieldPresented('management.reason',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id="management.reason" className={invalidClass('management.reason')}>{fieldText['management.reason']?.label?.trim()||'Stop management reason'} <small>{requirementLabel('management.reason',requirementOverrides)}</small>{fieldText['management.reason']?.help&&<small title={fieldText['management.reason'].help}>ⓘ</small>}<input disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)} value={stopReason} onChange={e=>{setStopReason(e.target.value);clearValidation('management.reason')}} placeholder="BE / structure / trail / other"/></label>)}</div>)}</div><button disabled={managementCaptureLocked(fillSaving||stopSaving||fillHistoryVerifying||stopHistoryVerifying,fillSaveUncertainTradeId,stopSaveUncertainTradeId,activeTrade.metrics.trade_id)} aria-busy={stopSaving} onClick={moveStop}>{stopSaving?'Saving…':'Save stop change'}</button><span role="status" aria-live="polite">{stopFeedback}</span>{hasUncertainWrite(stopSaveUncertainTradeId,activeTrade.metrics.trade_id)&&<div className="rowActions"><button type="button" disabled={stopHistoryVerifying||fillHistoryVerifying||fillSaving||stopSaving} onClick={verifyStopWriteOutcome}>{stopHistoryVerifying?'Checking…':'Refresh risk history'}</button><button type="button" disabled={!canAcknowledgeVerifiedHistory(stopSaveUncertainTradeId,stopHistoryCheckedTradeId,activeTrade.metrics.trade_id)} onClick={()=>{setStopSaveUncertainTradeId(null);setStopHistoryCheckedTradeId(null);setStopFeedback('Retry enabled after manual acknowledgement. Verify the attempted stop snapshot is absent before saving.');}}>I inspected risk history — enable retry</button></div>}</div></div></>}{!isCompletedReviewForTrade(tradeReview,reviewOwnerTradeId,activeTrade.metrics.trade_id)&&<><OwnerCustomFields onDraftDirtyChange={reportCustomEditorDraft} key={'trade-options-'+activeTrade.metrics.trade_id+'-catalog-'+customCatalogRevision} ownerId={activeTrade.metrics.trade_id} ownerStage="trade" locked={reviewSaving} quickMode={quickMode} presentation={customPresentation} presentationReady={customPresentationReady} validationErrors={validationErrors} onSaved={clearValidation}/></>}<CustomFieldHistoryPanel key={'trade-custom-history-'+activeTrade.metrics.trade_id} ownerId={activeTrade.metrics.trade_id} scope="trade"/><AttachmentPanel fieldOrder={fieldOrder} ownerType="TRADE" ownerId={activeTrade.metrics.trade_id} defaultStage={activeTrade.metrics.status==='CLOSED'?'POST_EXIT':'DURING'} title={activeTrade.metrics.status==='CLOSED'?'Post-exit screenshot':'Trade screenshot'} compact quickMode={quickMode} fieldVisibility={fieldVisibility} fieldPlacements={fieldPlacements} requirementOverrides={requirementOverrides} fieldText={fieldText}/><details open><summary><JournalIcon name="pending"/>Execution timeline</summary>{activeTrade.fills.map(f=><div className="executionTimelineRow" key={f.execution_id}><time>{f.occurred_at?timeLabel(f.occurred_at):'—'}</time><b>{activeTrade.legs?.find(leg=>leg.execution_ids.includes(f.execution_id))?.leg_number ? `Leg ${activeTrade.legs.find(leg=>leg.execution_ids.includes(f.execution_id))!.leg_number} · ` : ''}{f.action} · {f.side} · {f.order_type??'Order type unknown'}</b><small>{f.quantity} @ {f.price.toFixed(2)} · commission {f.commission==null?'unknown':f.commission.toFixed(2)} · fees {f.fees==null?'unknown':f.fees.toFixed(2)}{f.note?` · ${f.note}`:''}</small></div>)}</details>{activeTrade.metrics.status==='CLOSED'&&
          <AuditedFillCorrectionPanel fieldText={fieldText} key={activeTrade.metrics.trade_id}
            trade={activeTrade}
            readOnly={reviewVerifiedTradeId!==activeTrade.metrics.trade_id||
                      reviewOwnerTradeId!==activeTrade.metrics.trade_id||
                      isCompletedReviewForTrade(tradeReview,reviewOwnerTradeId,activeTrade.metrics.trade_id)||
                      unsavedReviewCapture()}
            onApplied={updated=>{
              setActiveTrade(previous=>previous?.metrics.trade_id===updated.metrics.trade_id?updated:previous);
              setSessionTrades(previous=>previous.map(t=>t.trade_id===updated.metrics.trade_id?updated.metrics:t));
            }}/>}
          {activeTrade.metrics.status==='CLOSED'&&
            <AuditedInitialRiskCorrectionPanel fieldText={fieldText} key={'initial-risk-'+activeTrade.metrics.trade_id}
              trade={activeTrade}
              readOnly={reviewVerifiedTradeId!==activeTrade.metrics.trade_id||
                        reviewOwnerTradeId!==activeTrade.metrics.trade_id||
                        unsavedReviewCapture()}
              onApplied={updated=>{
                setActiveTrade(previous=>previous?.metrics.trade_id===updated.metrics.trade_id?updated:previous);
                setSessionTrades(previous=>previous.map(t=>t.trade_id===updated.metrics.trade_id?updated.metrics:t));
              }}/>}
          {activeTrade.metrics.status==='CLOSED'&&
            <AuditedSourceCorrectionPanel fieldText={fieldText}
              key={'source-correction-'+activeTrade.metrics.trade_id}
              tradeId={activeTrade.metrics.trade_id}
              readOnly={reviewVerifiedTradeId!==activeTrade.metrics.trade_id||
                        reviewOwnerTradeId!==activeTrade.metrics.trade_id||
                        unsavedReviewCapture()}
              onApplied={()=>{if(active){void localApi.listSessionTrades(active.session_id).then(setSessionTrades).catch(()=>{});}}}/>}
          {activeTrade.metrics.status==='CLOSED'&&
            <AuditedSourcePriceCorrectionPanel fieldText={fieldText}
              key={'source-price-correction-'+activeTrade.metrics.trade_id}
              tradeId={activeTrade.metrics.trade_id}
              readOnly={reviewVerifiedTradeId!==activeTrade.metrics.trade_id||
                        reviewOwnerTradeId!==activeTrade.metrics.trade_id||
                        unsavedReviewCapture()}
              onApplied={()=>{if(active){void localApi.listSessionTrades(active.session_id).then(setSessionTrades).catch(()=>{});}}}/>}
          <details><summary><JournalIcon name="stop"/>Risk / stop history ({activeTrade.risk_snapshots.length})</summary><p className="subtle">Immutable risk snapshots, including initial stop, position-size changes and manual stop moves. Risk dollars are snapshots, not realized P&amp;L.</p>{activeTrade.risk_snapshots.length===0?<p>No historical risk snapshots recorded.</p>:activeTrade.risk_snapshots.map(r=><div className="decisionHistory" key={r.risk_snapshot_id}><time>{r.occurred_at}</time><b>{r.snapshot_type} · Stop {r.stop_price??'Unknown'}</b><small>Open qty {r.quantity??'Unknown'} · Risk {r.risk_dollars==null?'Unknown':r.risk_dollars.toFixed(2)}{r.change_reason?(' · '+r.change_reason):''}{r.was_rule_compliant===null?'':(r.was_rule_compliant?' · Rule compliant':' · Rule compliance: No')}</small></div>)}</details>{activeTrade.metrics.status==='CLOSED'&&<div className="postReview" id="journal-quick-post-trade-review" data-trade-id={activeTrade.metrics.trade_id} role="region" aria-label="Quick post-trade review" tabIndex={-1}><h3>Quick post-trade review</h3>{activeTrade.metrics.candidate_id&&plan?.candidates.some(c=>c.candidate_id===activeTrade.metrics.candidate_id)&&<div className="rowActions">{(()=>{const zone=plan.candidates.find(c=>c.candidate_id===activeTrade.metrics.candidate_id);const issue=sameZoneReentryIssue({sessionId:active?.session_id??null,sessionStatus:active?.status??null,tradeSessionId:activeTrade.metrics.session_id,tradeStatus:activeTrade.metrics.status,tradeZoneId:activeTrade.metrics.candidate_id,zoneId:zone?.candidate_id,zoneStatus:zone?.current_status});return <><button type="button" disabled={!!issue} title={issue??'Start a separate Decision'} onClick={()=>beginSameZoneReentry(activeTrade.metrics)}>New independent decision in this Zone</button><small>{issue??'Previous trade and review remain unchanged.'}</small></>;})()}</div>}<div className="reviewTradeIdentity" title={activeTrade.metrics.trade_id}><strong>{tradeIdentity(activeTrade.metrics)}</strong><p>{tradeDecisionContext(activeTrade.metrics.identity)}</p><p>{active?.instrument_symbol} · {activeTrade.metrics.status} · {activeTrade.fills.length} fills</p>{activeTrade.fills.map(f=><p key={f.execution_id}>{f.action} · {f.quantity} @ {f.price.toFixed(2)} · {f.order_type??'Order type unknown'} · {f.occurred_at?timeLabel(f.occurred_at):"Time unknown"}</p>)}</div><p className="subtle">Keep it short. Detailed fields only open when useful.</p>{(reviewVerifiedTradeId!==activeTrade.metrics.trade_id||reviewOwnerTradeId!==activeTrade.metrics.trade_id)?<p role="status" className="subtle">Checking saved Review and rule history before editing. Reopen this trade if verification failed.</p>:isCompletedReviewForTrade(tradeReview,reviewOwnerTradeId,activeTrade.metrics.trade_id)?<div className="locked"><LockedTradeReviewSnapshot review={tradeReview!} ruleCheck={tradeRuleCheck} rules={rules} mistakes={mistakeTypes}/><CompletedCustomFieldAnswers ownerId={activeTrade.metrics.trade_id} scope="trade"/></div>:<><div className="formGrid">{isFieldPresented('review.decisionQuality',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:-4+orderFieldIdsWithinSection(['review.decisionQuality','review.executionQuality','review.managementQuality','review.exitReason'],fieldOrder).indexOf('review.decisionQuality')}} data-validation-id="review.decisionQuality" className={invalidClass('review.decisionQuality')}>{fieldText['review.decisionQuality']?.label?.trim()||FIELD_DEFINITION_BY_ID['review.decisionQuality'].label} <FieldHelp id="review.decisionQuality" text={fieldText['review.decisionQuality']} value={reviewDecisionQuality}/><select disabled={reviewSaving} value={reviewDecisionQuality} onChange={e=>{setReviewDecisionQuality(e.target.value as any);clearValidation('review.decisionQuality')}}><option value="">Complete later</option>{['A','B','C','INVALID','UNCLEAR'].map(x=><option key={x}>{x}</option>)}</select></label>}{isFieldPresented('review.executionQuality',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:-4+orderFieldIdsWithinSection(['review.decisionQuality','review.executionQuality','review.managementQuality','review.exitReason'],fieldOrder).indexOf('review.executionQuality')}} data-validation-id="review.executionQuality" className={invalidClass('review.executionQuality')}>{fieldText['review.executionQuality']?.label?.trim()||'Execution'} <FieldHelp id="review.executionQuality" text={fieldText['review.executionQuality']} value={reviewExecutionQuality}/><select disabled={reviewSaving} value={reviewExecutionQuality} onChange={e=>{setReviewExecutionQuality(e.target.value as any);clearValidation('review.executionQuality')}}><option value="">Optional</option><option value="GOOD">Good</option><option value="ACCEPTABLE">Acceptable</option><option value="NEEDS_IMPROVEMENT">Needs improvement</option><option value="UNCLEAR">Unclear</option></select></label>}{isFieldPresented('review.managementQuality',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:-4+orderFieldIdsWithinSection(['review.decisionQuality','review.executionQuality','review.managementQuality','review.exitReason'],fieldOrder).indexOf('review.managementQuality')}} data-validation-id="review.managementQuality" className={invalidClass('review.managementQuality')}>{fieldText['review.managementQuality']?.label?.trim()||'Management'} <FieldHelp id="review.managementQuality" text={fieldText['review.managementQuality']} value={reviewManagementQuality}/><select disabled={reviewSaving} value={reviewManagementQuality} onChange={e=>{setReviewManagementQuality(e.target.value as any);clearValidation('review.managementQuality')}}><option value="">Optional</option><option value="GOOD">Good</option><option value="ACCEPTABLE">Acceptable</option><option value="NEEDS_IMPROVEMENT">Needs improvement</option><option value="UNCLEAR">Unclear</option></select></label>}{isFieldPresented('review.exitReason',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:-4+orderFieldIdsWithinSection(['review.decisionQuality','review.executionQuality','review.managementQuality','review.exitReason'],fieldOrder).indexOf('review.exitReason')}} data-validation-id="review.exitReason" className={invalidClass('review.exitReason')}>{fieldText['review.exitReason']?.label?.trim()||'Exit reason'} {fieldText['review.exitReason']?.help&&<small title={fieldText['review.exitReason'].help}>ⓘ</small>} <small>{requirementLabel('review.exitReason',requirementOverrides)}</small><select disabled={reviewSaving} value={reviewExitReason} onChange={e=>{setReviewExitReason(e.target.value);clearValidation('review.exitReason')}}><option value="">—</option>{['TARGET','STOP','SETUP_INVALIDATED','PRICE_ACTION_CHANGED','RISK_REDUCTION','EARLY_EXIT','FEAR','TIME_BASED','OTHER'].map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label>}</div><div data-validation-id="psychology.emotionAffected" className={`psychQuick ${invalidClass('psychology.emotionAffected')}`}><strong>{fieldText['psychology.emotionAffected']?.label?.trim()||'Did emotion affect this trade?'} <FieldHelp id="psychology.emotionAffected" text={fieldText['psychology.emotionAffected']} value={emotionAffected===true?'YES':emotionAffected===false?'NO':''}/></strong><div className="rowActions"><button disabled={reviewSaving} className={emotionAffected===false?'selectedButton':''} onClick={()=>{setEmotionAffected(false);setPsychState('');setPsychIntensity(null);setPsychStage('');clearValidation('psychology.emotionAffected');clearValidation('psychology.state');clearValidation('psychology.stage');clearValidation('psychology.intensity')}}>No</button><button disabled={reviewSaving} className={emotionAffected===true?'selectedButton':''} onClick={()=>{setEmotionAffected(true);clearValidation('psychology.emotionAffected')}}>Yes</button></div>{emotionAffected===true&&<div className="formGrid">{orderFieldIdsWithinSection(["psychology.state","psychology.stage","psychology.intensity"],fieldOrder).map(id=><div key={id} style={{display:'contents'}}>{id==='psychology.state'?(<label data-validation-id="psychology.state" className={invalidClass('psychology.state')}>{fieldText['psychology.state']?.label?.trim()||'Main state'} <FieldHelp id="psychology.state" text={fieldText['psychology.state']} value={psychState}/><select disabled={reviewSaving} value={psychState} onChange={e=>{setPsychState(e.target.value);clearValidation('psychology.state')}}><option value="">Choose</option>{['FEAR','FOMO','FRUSTRATION','REVENGE','HESITATION','OVERCONFIDENCE','OTHER'].map(x=><option key={x}>{x}</option>)}</select></label>):id==='psychology.stage'?(<label data-validation-id="psychology.stage" className={invalidClass('psychology.stage')}>{fieldText['psychology.stage']?.label?.trim()||'Affected stage'} <FieldHelp id="psychology.stage" text={fieldText['psychology.stage']} value={psychStage}/><select disabled={reviewSaving} value={psychStage} onChange={e=>{setPsychStage(e.target.value as any);clearValidation('psychology.stage')}}><option value="">Choose</option><option>ENTRY</option><option>MANAGEMENT</option><option>EXIT</option><option>MULTIPLE</option></select></label>):(isFieldPresented('psychology.intensity',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id="psychology.intensity" className={invalidClass('psychology.intensity')}>{fieldText['psychology.intensity']?.label?.trim()||'Emotion intensity'} <small>{requirementLabel('psychology.intensity',requirementOverrides)}</small>{fieldText['psychology.intensity']?.help&&<small title={fieldText['psychology.intensity'].help}>ⓘ</small>}<select disabled={reviewSaving} value={psychIntensity??''} onChange={e=>{setPsychIntensity(e.target.value?Number(e.target.value):null);clearValidation('psychology.intensity')}}><option value="">—</option>{[1,2,3,4,5].map(x=><option key={x}>{x}</option>)}</select></label>)}</div>)}</div>}</div><div className="psychQuick"><strong>{fieldText['rule.violationReported']?.label?.trim()||"Any rule broken?"} {fieldText['rule.violationReported']?.help&&<small title={fieldText['rule.violationReported'].help}>ⓘ</small>}</strong><div className="rowActions"><button disabled={reviewSaving} className={ruleViolationReported===false?'selectedButton':''} onClick={()=>{setRuleViolationReported(false);setViolatedRuleIds([])}}>No</button><button disabled={reviewSaving} className={ruleViolationReported===true?'selectedButton':''} onClick={()=>setRuleViolationReported(true)}>Yes</button></div>{ruleViolationReported===true&&<><div data-validation-id="rule.violatedIds" tabIndex={-1} className={invalidClass('rule.violatedIds')}><strong>{fieldText['rule.violatedIds']?.label?.trim()||"Violated rules"} {fieldText['rule.violatedIds']?.help&&<small title={fieldText['rule.violatedIds'].help}>ⓘ</small>}</strong><div className="chips">{rules.filter(r=>r.scope==='TRADE'||r.scope==='BOTH').map(r=><button disabled={reviewSaving} type="button" key={r.rule_version_id} className={violatedRuleIds.includes(r.rule_version_id)?'chip selected':'chip'} onClick={()=>toggleRuleViolation(r.rule_version_id)}>{violatedRuleIds.includes(r.rule_version_id)?tradeRuleCheck?.violated_rule_labels?.[r.rule_version_id]??r.label:r.label}</button>)}</div>{violatedRuleIds.filter(id=>!rules.some(rule=>rule.rule_version_id===id)).map(id=><button disabled={reviewSaving} key={id} type="button" className="chip selected" onClick={()=>toggleRuleViolation(id)}>{tradeRuleCheck?.violated_rule_labels?.[id]??id} · Archived · Remove</button>)}{validationErrors.includes('rule.violatedIds')&&<small role="alert" className="validationInlineError">Choose at least one violated rule before completing Review.</small>}</div>{isFieldPresented('rule.note',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id="rule.note" className={invalidClass('rule.note')}>{fieldText['rule.note']?.label?.trim()||'Rule note'} <small>{requirementLabel('rule.note',requirementOverrides)}</small><input disabled={reviewSaving} value={ruleNote} onChange={e=>{setRuleNote(e.target.value);clearValidation('rule.note')}} placeholder="Only if useful"/></label>}</>}</div><details open={['review.exitNote','review.note','review.mistakes'].some(id=>isUserRequired(id,requirementOverrides)||validationErrors.includes(id))}><summary><JournalIcon name="checklist"/>Mistakes / advanced review</summary>{isFieldPresented('review.mistakes',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<div className="sourceGroups" data-validation-id="review.mistakes" tabIndex={-1}><strong className={invalidClass('review.mistakes')}>{fieldText['review.mistakes']?.label?.trim()||'Recorded mistakes'} · {requirementLabel('review.mistakes',requirementOverrides)}</strong><FieldHelp id="review.mistakes" text={fieldText['review.mistakes']}/>{reviewMistakes.filter(id=>!mistakeTypes.some(item=>item.mistake_type_id===id)).map(id=><button disabled={reviewSaving} key={id} type="button" className="chip selected" onClick={()=>toggleReviewMistake(id)}>{tradeReview?.mistake_labels?.[id]??id} · Archived · Remove</button>)}{groupOrderedOptions(mistakeTypes,item=>item.mistake_group).map(([g,items],index)=><div className="sourceGroup" key={g+index}><strong>{g}</strong><div className="chips">{items.map(m=><button disabled={reviewSaving} type="button" className={reviewMistakes.includes(m.mistake_type_id)?'chip selected':'chip'} onClick={()=>toggleReviewMistake(m.mistake_type_id)} key={m.mistake_type_id}>{reviewMistakes.includes(m.mistake_type_id)?tradeReview?.mistake_labels?.[m.mistake_type_id]??m.label:m.label}</button>)}</div></div>)}</div>}<div className="formGrid">{isFieldPresented('review.exitNote',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:orderFieldIdsWithinSection(['review.exitNote','review.note'],fieldOrder).indexOf('review.exitNote')}} data-validation-id="review.exitNote" className={invalidClass('review.exitNote')}>{fieldText['review.exitNote']?.label?.trim()||'Exit note'} {fieldText['review.exitNote']?.help&&<small title={fieldText['review.exitNote'].help}>ⓘ</small>} <small>{requirementLabel('review.exitNote',requirementOverrides)}</small><textarea disabled={reviewSaving} value={reviewExitNote} onChange={e=>{setReviewExitNote(e.target.value);clearValidation('review.exitNote')}} placeholder="Only if useful"/></label>}{isFieldPresented('review.note',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:orderFieldIdsWithinSection(['review.exitNote','review.note'],fieldOrder).indexOf('review.note')}} data-validation-id="review.note" className={invalidClass('review.note')}>{fieldText['review.note']?.label?.trim()||'Review note'} {fieldText['review.note']?.help&&<small title={fieldText['review.note'].help}>ⓘ</small>} <small>{requirementLabel('review.note',requirementOverrides)}</small><textarea disabled={reviewSaving} value={reviewNote} onChange={e=>{setReviewNote(e.target.value);clearValidation('review.note')}} placeholder="Only if useful"/></label>}</div></details><OwnerCustomFields onDraftDirtyChange={reportCustomEditorDraft} key={'review-select-'+activeTrade.metrics.trade_id+'-catalog-'+customCatalogRevision} ownerId={activeTrade.metrics.trade_id} ownerStage="post-trade-review" locked={reviewSaving} quickMode={quickMode} presentation={customPresentation} presentationReady={customPresentationReady} validationErrors={validationErrors} onSaved={clearValidation}/><div className="rowActions"><button disabled={reviewSaving} aria-busy={reviewSaving} onClick={()=>saveReview(false)}>{reviewSaving?'Saving…':'Save draft'}</button><button className="primary" disabled={reviewSaving} aria-busy={reviewSaving} onClick={()=>saveReview(true)}>{reviewSaving?'Saving…':'Complete review'}</button><span role="status" aria-live="polite">{reviewFeedback}</span></div></>}</div>}</div>}

          </div>
          <div style={{display:!quickMode||notebookPage==='REVIEW'?'block':'none'}}>
          <div id="journal-session-review" className="panel"><div className="panelTitle"><div><h2><JournalIcon name="review"/>Session review</h2><p className="subtle">Mostly derived. Only add the lessons that are worth remembering. Trade reviews can remain pending after the Session closes.</p></div><button disabled={sessionReviewSaving||sessionReviewLoading} onClick={openSessionReview}>{showSessionReview?'Refresh saved review':'End session / review'}</button></div>{showSessionReview&&<>{sessionReviewOwner!==active?.session_id?<p role="status">{sessionReviewFeedback||'Refresh saved review to verify this Session before editing.'}</p>:<>{sessionReviewSummary&&<div className="summaryStrip"><span><b><JournalIcon name="result"/>Trades</b>{sessionReviewSummary.trade_count}</span><span><b><JournalIcon name="ratio"/>Net R</b>{sessionReviewSummary.net_r==null?'—':`${sessionReviewSummary.net_r.toFixed(2)}R`}</span><span><b><JournalIcon name="noTrade"/>No-trade</b>{sessionReviewSummary.no_trade_count}</span><span><b><JournalIcon name="missed"/>Missed</b>{sessionReviewSummary.missed_count}</span><span><b><JournalIcon name="safety"/>Rule violations</b>{sessionReviewSummary.rule_violation_count}</span><span><b>Review pending</b>{!reviewQueueLoading&&reviewQueueSessionId===active?.session_id&&reviewQueue!==null?reviewQueue.length:'Unknown'}</span><span><b>Recorded mistakes</b>{sessionReviewSummary.mistake_count}</span></div>}{sessionReview?.status==='COMPLETED'?<div className="locked"><strong>Session review completed and locked.</strong><p>Saved review answers (read-only):</p>{([['What went well?',sessionReview.what_went_well],['One thing to improve next session',sessionReview.next_improvement],['Overall',sessionReview.overall_assessment],['What went poorly?',sessionReview.what_went_poorly],['Best decision',sessionReview.best_decision],['Biggest mistake',sessionReview.biggest_mistake],['Market learning',sessionReview.market_learning],['Plan quality',sessionReview.plan_quality],['Discipline',sessionReview.discipline],['Setup selection',sessionReview.setup_selection],['Execution',sessionReview.execution],['Risk management',sessionReview.risk_management],['Trade management',sessionReview.trade_management],['Notes',sessionReview.notes]] as Array<[string,string|null|undefined]>).filter(([,v])=>Boolean(v)).map(([k,v])=><p key={k}><b>{k}</b>: {v}</p>)}<CompletedCustomFieldAnswers ownerId={sessionReview.review_id} scope="session"/><CustomFieldHistoryPanel key={'completed-session-custom-history-'+sessionReview.review_id} ownerId={sessionReview.review_id} scope="session-review"/></div>:<><p role="status" className="subtle">{sessionReview?.status==='DRAFT'?'Saved draft — not completed':'Not yet saved'}</p><div className="formGrid">{orderFieldIdsWithinSection(SESSION_REVIEW_REFLECTION_ORDER,fieldOrder).map(id=>
  id==='sessionReview.wentWell'
    ?(isFieldPresented(id,quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label key={id} data-validation-id={id} className={invalidClass(id)}>{fieldText['sessionReview.wentWell']?.label?.trim()||'What went well?'} <small>{requirementLabel('sessionReview.wentWell',requirementOverrides)}</small>{fieldText['sessionReview.wentWell']?.help&&<small title={fieldText['sessionReview.wentWell'].help}>ⓘ</small>}<textarea disabled={sessionReviewSaving} value={srWentWell} onChange={e=>setSrWentWell(e.target.value)} /></label>)
    :id==='sessionReview.nextImprovement'?(isFieldPresented(id,quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label key={id} data-validation-id={id} className={invalidClass(id)}>{fieldText['sessionReview.nextImprovement']?.label?.trim()||'One thing to improve next session'} <small>{requirementLabel('sessionReview.nextImprovement',requirementOverrides)}</small>{fieldText['sessionReview.nextImprovement']?.help&&<small title={fieldText['sessionReview.nextImprovement'].help}>ⓘ</small>}<textarea disabled={sessionReviewSaving} value={srNextImprovement} onChange={e=>setSrNextImprovement(e.target.value)} /></label>)
    :(isFieldPresented('sessionReview.overall',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label key={id} data-validation-id="sessionReview.overall" className={invalidClass('sessionReview.overall')}>{fieldText['sessionReview.overall']?.label?.trim()||'Overall session assessment'} <small>{requirementLabel('sessionReview.overall',requirementOverrides)}</small>{fieldText['sessionReview.overall']?.help&&<small title={fieldText['sessionReview.overall'].help}>ⓘ</small>}<select disabled={sessionReviewSaving} value={srOverall} onChange={e=>setSrOverall(e.target.value as any)}><option value="">—</option><option value="GOOD">Good</option><option value="ACCEPTABLE">Acceptable</option><option value="NEEDS_IMPROVEMENT">Needs improvement</option><option value="NA">N/A</option></select></label>))}</div><details open={['sessionReview.wentPoorly','sessionReview.bestDecision','sessionReview.biggestMistake','sessionReview.marketLearning','sessionReview.planQuality','sessionReview.discipline'].some(id=>isUserRequired(id,requirementOverrides)||validationErrors.includes(id))}><summary><JournalIcon name="review"/>Detailed daily review · optional unless marked Required</summary><div className="formGrid">{orderFieldIdsWithinSection(['sessionReview.wentPoorly','sessionReview.bestDecision','sessionReview.biggestMistake','sessionReview.marketLearning'],fieldOrder).map(id=>
  isFieldPresented(id,quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&(
    id==='sessionReview.wentPoorly'?<label key={id} data-validation-id={id} className={invalidClass(id)}>{fieldText['sessionReview.wentPoorly']?.label?.trim()||'What went poorly?'} <small>{requirementLabel('sessionReview.wentPoorly',requirementOverrides)}</small>{fieldText['sessionReview.wentPoorly']?.help&&<small title={fieldText['sessionReview.wentPoorly'].help}>ⓘ</small>}<textarea disabled={sessionReviewSaving} value={srWentPoorly} onChange={e=>setSrWentPoorly(e.target.value)} /></label>:
    id==='sessionReview.bestDecision'?<label key={id} data-validation-id={id} className={invalidClass(id)}>{fieldText['sessionReview.bestDecision']?.label?.trim()||'Best decision'} <small>{requirementLabel('sessionReview.bestDecision',requirementOverrides)}</small>{fieldText['sessionReview.bestDecision']?.help&&<small title={fieldText['sessionReview.bestDecision'].help}>ⓘ</small>}<textarea disabled={sessionReviewSaving} value={srBestDecision} onChange={e=>setSrBestDecision(e.target.value)} /></label>:
    id==='sessionReview.biggestMistake'?<label key={id} data-validation-id={id} className={invalidClass(id)}>{fieldText['sessionReview.biggestMistake']?.label?.trim()||'Biggest mistake'} <small>{requirementLabel('sessionReview.biggestMistake',requirementOverrides)}</small>{fieldText['sessionReview.biggestMistake']?.help&&<small title={fieldText['sessionReview.biggestMistake'].help}>ⓘ</small>}<textarea disabled={sessionReviewSaving} value={srBiggestMistake} onChange={e=>setSrBiggestMistake(e.target.value)} /></label>:
    <label key={id} data-validation-id={id} className={invalidClass(id)}>{fieldText['sessionReview.marketLearning']?.label?.trim()||'What did the market teach me?'} <small>{requirementLabel('sessionReview.marketLearning',requirementOverrides)}</small>{fieldText['sessionReview.marketLearning']?.help&&<small title={fieldText['sessionReview.marketLearning'].help}>ⓘ</small>}<textarea disabled={sessionReviewSaving} value={srMarketLearning} onChange={e=>setSrMarketLearning(e.target.value)} /></label>
  )
 )}{isFieldPresented('sessionReview.planQuality',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:10+orderFieldIdsWithinSection(['sessionReview.planQuality','sessionReview.discipline'],fieldOrder).indexOf('sessionReview.planQuality')}} data-validation-id="sessionReview.planQuality" className={invalidClass('sessionReview.planQuality')}>{fieldText['sessionReview.planQuality']?.label?.trim()||'Plan quality'} <small>{requirementLabel('sessionReview.planQuality',requirementOverrides)}</small>{fieldText['sessionReview.planQuality']?.help&&<small title={fieldText['sessionReview.planQuality'].help}>ⓘ</small>}<select disabled={sessionReviewSaving} value={srPlanQuality} onChange={e=>setSrPlanQuality(e.target.value as any)}><option value="">—</option><option value="GOOD">Good</option><option value="ACCEPTABLE">Acceptable</option><option value="NEEDS_IMPROVEMENT">Needs improvement</option><option value="NA">N/A</option></select></label>}{isFieldPresented('sessionReview.discipline',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label style={{order:10+orderFieldIdsWithinSection(['sessionReview.planQuality','sessionReview.discipline'],fieldOrder).indexOf('sessionReview.discipline')}} data-validation-id="sessionReview.discipline" className={invalidClass('sessionReview.discipline')}>{fieldText['sessionReview.discipline']?.label?.trim()||'Discipline'} <small>{requirementLabel('sessionReview.discipline',requirementOverrides)}</small>{fieldText['sessionReview.discipline']?.help&&<small title={fieldText['sessionReview.discipline'].help}>ⓘ</small>}<select disabled={sessionReviewSaving} value={srDiscipline} onChange={e=>setSrDiscipline(e.target.value as any)}><option value="">—</option><option value="GOOD">Good</option><option value="ACCEPTABLE">Acceptable</option><option value="NEEDS_IMPROVEMENT">Needs improvement</option><option value="NA">N/A</option></select></label>}</div></details>{sessionReview?.review_id&&<>
            <OwnerCustomFields onDraftDirtyChange={reportCustomEditorDraft} key={'session-review-options-'+sessionReview.review_id+'-catalog-'+customCatalogRevision} ownerId={sessionReview.review_id} ownerStage="session-review" locked={sessionReviewSaving} quickMode={quickMode} presentation={customPresentation} presentationReady={customPresentationReady} validationErrors={validationErrors} onSaved={clearValidation}/>
             <CustomFieldHistoryPanel key={'session-review-custom-history-'+sessionReview.review_id} ownerId={sessionReview.review_id} scope="session-review"/>
          </>}{!sessionReview?.review_id&&<p className="subtle">Save a Session Review draft to enable custom answers linked to this review. Saving a draft does not close the session.</p>}<div className="rowActions"><button disabled={sessionReviewSaving} aria-busy={sessionReviewSaving} onClick={()=>saveSessionReview(false)}>{sessionReviewSaving?'Saving…':'Save draft'}</button><button className="primary" disabled={sessionReviewSaving||(sessionReviewSummary?.open_trade_count??0)>0} aria-busy={sessionReviewSaving} onClick={()=>saveSessionReview(true)}>{sessionReviewSaving?'Saving…':'Complete & close session'}</button><span role="status" aria-live="polite">{sessionReviewFeedback}</span></div>{(sessionReviewSummary?.open_trade_count??0)>0&&<p className="subtle">Close or resolve open trades before completing the session.</p>}</>}</>}</>}</div>

          <div className="panel"><h2><JournalIcon name="plan"/>Plan history</h2><div className="timeline">{timeline.length===0?<p className="subtle">No events yet.</p>:timeline.map((e,i)=><div className="timelineRow" key={`${e.occurred_at}-${i}`}><time>{timeLabel(e.occurred_at)}</time><div><strong>{e.title}</strong>{e.detail&&<p>{e.detail}</p>}<small>{e.event_type}</small></div></div>)}</div></div>
          </div>
        </>}
        </>}
      </section>

      {!showAnalysis&&!showRoadmap&&<aside className="currentPanel"><strong>CURRENT PLAN</strong>{plan?<><span>{marketOutlookLabel(plan.initial_bias)} · Rev {plan.revision_number}</span>{longZones.length>0&&<div className="miniGroup"><b>BUY</b>{longZones.map(c=><MiniZone key={c.candidate_id} c={c}/>)}</div>}{shortZones.length>0&&<div className="miniGroup"><b>SHORT</b>{shortZones.map(c=><MiniZone key={c.candidate_id} c={c}/>)}</div>}{conditionalZones.length>0&&<div className="miniGroup"><b>CONDITIONAL / WATCH</b>{conditionalZones.map(c=><MiniZone key={c.candidate_id} c={c}/>)}</div>}<small>Updated {timeLabel(plan.created_at)}</small></>:<span>No confirmed plan</span>}</aside>}
    </div>
  </main></FieldGuidanceProvider>;
}


/** Local, keyboard-accessible chart and table share the same metric rows. */
function WeeklyMetricChart({title,metrics,scope,rows,openTrade,unit,ordered=false,lossMagnitude=false}:{title:string;metrics:readonly WeeklyInteractiveMetric[];scope:string;rows:readonly JournalTradeRow[];openTrade:(id:string)=>void;unit:string;ordered?:boolean;lossMagnitude?:boolean}){
  const [view,setView]=useState<'chart'|'table'>('chart');
  const [selection,setSelection]=useState<{scope:string;key:string}|null>(null);
  const selected=selection?.scope===scope?metrics.find(g=>g.key===selection.key):undefined;
  const maximum=Math.max(1e-9,...metrics.map(g=>Math.abs(g.value??0)));
  const signed=unit==='R'&&!lossMagnitude;
  const color=(g:WeeklyInteractiveMetric)=>g.value===null?'var(--chart-neutral)':lossMagnitude?'var(--chart-negative)':signed?(g.value<0?'var(--chart-negative)':g.value>0?'var(--chart-positive)':'var(--chart-neutral)'):`var(--chart-category-${Array.from(g.key).reduce((n,c)=>(n*31+c.charCodeAt(0))%6,0)})`;
  const display=(v:number|null)=>v===null?'UNKNOWN':unit==='R'?v.toFixed(2)+'R':String(v);
  const byId=new Map(rows.map(row=>[row.trade_id,row]));
  return <section className="analyticsChart" aria-label={title}>
    <h3>{title}</h3>
    <div className="headerActions"><button aria-pressed={view==='chart'} onClick={()=>setView('chart')}>Chart</button><button aria-pressed={view==='table'} onClick={()=>setView('table')}>Table</button></div>
    {metrics.length===0?<p>No matching recorded groups.</p>:view==='chart'?<><p className="subtle">Shared scale: {signed?`−${display(maximum)} to +${display(maximum)}`:`0 to ${display(maximum)}`} · missing values have no bar.</p><div className={ordered?"analyticsOrdered":"analyticsBars"}>{metrics.map(g=><button className="analyticsBarItem" key={g.key} aria-pressed={selected===g} onClick={()=>setSelection({scope,key:g.key})}>
      <span>{g.label}<small style={{display:'block'}}>{g.sample}</small></span>
      <span aria-hidden="true" className="analyticsBarTrack">
        {g.value!==null&&<span className="analyticsBarFill" style={ordered?{bottom:signed?(g.value<0?50-50*Math.abs(g.value)/maximum:50)+'%':'0',height:((signed?50:100)*Math.abs(g.value)/maximum)+'%',background:color(g)}:{left:signed?(g.value<0?50-50*Math.abs(g.value)/maximum:50)+'%':'0',width:((signed?50:100)*Math.abs(g.value)/maximum)+'%',background:color(g)}}/>}
        <span className="analyticsZero" style={ordered?{bottom:signed?'50%':'0'}:{left:signed?'50%':'0'}}/>
      </span><strong>{display(g.value)}</strong><span className="analyticsInspect">Inspect</span>
    </button>)}</div></>:<table><thead><tr><th>Group</th><th>Sample</th><th>Value</th></tr></thead><tbody>{metrics.map(g=><tr key={g.key}><td>{g.label}</td><td>{g.sample}</td><td><button aria-pressed={selected===g} onClick={()=>setSelection({scope,key:g.key})}>{display(g.value)} · Inspect</button></td></tr>)}</tbody></table>}
    {selected&&<div className="weeklyBreakdown" aria-label={title+' contributing Trades'}>
      <h4>{selected.label} · {display(selected.value)}</h4><p>{selected.sample} · {selected.tradeIds.length} contributing Trades</p><button onClick={()=>setSelection(null)}>Clear selection</button>
      {selected.tradeIds.length===0?<p>No eligible contributing Trades for this value.</p>:selected.tradeIds.map(id=>{const trade=byId.get(id);return trade?<div className="weeklyBreakdownRow" key={id}><strong>{trade.session_date} · {trade.instrument_symbol} · {trade.session_trade_number==null?'Trade number unknown':'Trade #'+trade.session_trade_number} · {trade.direction}</strong><span>{trade.candidate_label||'No Zone label'} · Net R {trade.realized_r==null?'UNKNOWN':trade.realized_r.toFixed(2)}</span><button onClick={()=>openTrade(id)}>Open original Trade</button></div>:<p key={id}>Original Trade unavailable.</p>})}
    </div>}
  </section>;
}

function RealizedRLine({title,points,mode,scope,rows,openTrade}:{title:string;points:NonNullable<ReturnType<typeof realizedRChartSequence>>;mode:'cumulativeR'|'drawdownR';scope:string;rows:readonly JournalTradeRow[];openTrade:(id:string)=>void}){
  const [view,setView]=useState<'chart'|'table'>('chart');
  const [selection,setSelection]=useState<{scope:string;tradeId:string}|null>(null);
  const selected=selection?.scope===scope?realizedRPointContributors(points,selection.tradeId,mode):null;
  const select=(tradeId:string)=>setSelection({scope,tradeId});
  const byId=new Map(rows.map(row=>[row.trade_id,row]));
  const values=[0,...points.map(p=>p[mode])];
  const lo=values.reduce((a,v)=>Math.min(a,v),0),hi=values.reduce((a,v)=>Math.max(a,v),0),range=hi-lo||1;
  const x=(i:number)=>24+552*i/Math.max(1,points.length);
  const y=(v:number)=>150-126*(v-lo)/range;
  return <section className="analyticsChart"><h3>{title}</h3><p className="subtle">Complete filtered closed sequence, ordered by final actual Exit. Not account equity. Select a point to inspect {mode==='cumulativeR'?'every contributing result through that point':'the outstanding decline interval since the most recent peak, including partial recoveries'}.</p>
    <div className="headerActions"><button aria-pressed={view==='chart'} onClick={()=>setView('chart')}>Chart</button><button aria-pressed={view==='table'} onClick={()=>setView('table')}>Table</button></div>
    {view==='chart'&&<svg viewBox="0 0 600 174" width="100%" role="img" aria-label={title}><line x1="24" x2="576" y1={y(0)} y2={y(0)} stroke="currentColor" opacity=".4"/><polyline points={values.map((v,i)=>x(i)+','+y(v)).join(' ')} fill="none" stroke={mode==='drawdownR'?'var(--chart-negative)':'var(--chart-category-0)'} strokeWidth="2"/>{points.map((p,i)=><circle key={p.tradeId} cx={x(i+1)} cy={y(p[mode])} r={selected?.point.tradeId===p.tradeId?7:4} fill={mode==='drawdownR'?'var(--chart-negative)':'var(--chart-category-0)'} onClick={()=>select(p.tradeId)}><title>{p.at} · {p[mode].toFixed(2)}R</title></circle>)}</svg>}
    <p>Final value: {values[values.length-1].toFixed(2)}R · {points.length} closed Trades{mode==='drawdownR'?' · Maximum drawdown '+hi.toFixed(2)+'R':''}</p>
    <details open={view==='table'}><summary><JournalIcon name="analytics"/>Exact chronological values / accessible point selection</summary><table><thead><tr><th>Final exit UTC</th><th>Value</th><th>Inspect</th></tr></thead><tbody>{points.map(p=><tr key={p.tradeId}><td>{p.at}</td><td>{p[mode].toFixed(2)}R</td><td><button aria-pressed={selected?.point.tradeId===p.tradeId} onClick={()=>select(p.tradeId)}>Inspect point</button></td></tr>)}</tbody></table></details>
    {selected&&<div className="weeklyBreakdown" aria-label={title+' selected point'}>
      <h4>{selected.point[mode].toFixed(2)}R · {selected.tradeIds.length} contributing Trades</h4>
      <p>Selected final exit: {selected.point.at}</p>
      <div className="headerActions"><button onClick={()=>openTrade(selected.point.tradeId)}>Open selected Trade</button><button onClick={()=>setSelection(null)}>Clear selection</button></div>
      {mode==='drawdownR'&&<p>{selected.peakTradeId?'The decline is measured from the last attained peak.':'The decline is measured from the initial 0R baseline.'}{selected.peakTradeId&&<button onClick={()=>openTrade(selected.peakTradeId!)}>Open peak Trade</button>}</p>}
      {selected.tradeIds.length===0?<p>No outstanding decline interval at this point.</p>:selected.tradeIds.map(id=>{const trade=byId.get(id);return <div className="weeklyBreakdownRow" key={id}><strong>{trade?.session_date} · {trade?.instrument_symbol} · {trade?.session_trade_number==null?'Trade number unknown':'Trade #'+trade.session_trade_number} · {trade?.direction}</strong><span>{trade?.candidate_label||'No Zone label'} · Net R {trade?.realized_r==null?'UNKNOWN':trade.realized_r.toFixed(2)}</span><button onClick={()=>openTrade(id)}>Open original Trade</button></div>})}
    </div>}
  </section>;
}
function MistakeTrendChart({series,scope,rows,openTrade}:{series:ReturnType<typeof mistakeTrendSeries>;scope:string;rows:readonly JournalTradeRow[];openTrade:(id:string)=>void}){
  const [selectedKey,setSelectedKey]=useState('');
  const [view,setView]=useState<'chart'|'table'>('chart');
  const [selection,setSelection]=useState<{scope:string;key:string;week:string}|null>(null);
  const current=series.find(g=>g.key===selectedKey)||series[0];
  const selected=selection?.scope===scope&&selection.key===current?.key?current?.points.find(p=>p.week===selection.week):undefined;
  const byId=new Map(rows.map(row=>[row.trade_id,row]));
  const points=current?.points||[];
  const max=points.reduce((n,p)=>Math.max(n,p.count??0),1);
  const x=(i:number)=>30+540*i/Math.max(1,points.length-1);
  const y=(n:number)=>148-120*n/max;
  const segments:string[][]=[];
  for(let i=0;i<points.length;i++){
    const p=points[i];if(p.count===null)continue;
    if(i===0||points[i-1].count===null)segments.push([]);
    segments[segments.length-1].push(x(i)+','+y(p.count));
  }
  const select=(week:string)=>current&&setSelection({scope,key:current.key,week});
  return <section className="analyticsChart"><h3>Weekly recorded mistake trend</h3>
    <p className="subtle">All applied Trade filters. Choose a recorded mistake. Zero means no recorded tag among a nonempty sample, not proof of mistake-free trading. No matching Trades means unknown; gaps are not joined.</p>
    {!current?<p>No recorded mistake tags in these filtered Trades.</p>:<>
      <label>Recorded mistake<select value={current.key} onChange={e=>{setSelectedKey(e.target.value);setSelection(null);}}>{series.map(g=><option key={g.key} value={g.key}>{g.label}</option>)}</select></label>
      <div className="headerActions"><button aria-pressed={view==='chart'} onClick={()=>setView('chart')}>Chart</button><button aria-pressed={view==='table'} onClick={()=>setView('table')}>Table</button></div>
      {view==='chart'&&<svg viewBox="0 0 600 174" width="100%" role="img" aria-label="Weekly recorded mistake counts, gaps indicate no filtered Trades">
        <line x1="30" x2="570" y1={y(0)} y2={y(0)} stroke="currentColor" opacity=".4"/>
        <text x="4" y={y(0)} fill="currentColor" fontSize="11">0</text><text x="4" y={y(max)} fill="currentColor" fontSize="11">{max}</text>
        {segments.map((segment,i)=><polyline key={i} points={segment.join(' ')} fill="none" stroke="var(--chart-category-3)" strokeWidth="2"/>)}
        {points.map((p,i)=>p.count===null?null:<circle key={p.week} cx={x(i)} cy={y(p.count)} r="5" fill="var(--chart-category-3)" onClick={()=>select(p.week)}><title>{p.week}: {p.count}/{p.tradeCount} tagged Trades</title></circle>)}
        {points.length>0&&<text x="30" y="170" fill="currentColor" fontSize="10">{points[0].week}</text>}
        {points.length>1&&<text x="570" y="170" textAnchor="end" fill="currentColor" fontSize="10">{points[points.length-1].week}</text>}
      </svg>}
      <details open={view==='table'}><summary><JournalIcon name="session"/>Weekly counts and denominators · accessible selection</summary><table><thead><tr><th>Week starting</th><th>Tagged / filtered Trades</th><th>Inspect</th></tr></thead><tbody>{points.map(p=><tr key={p.week}><td>{p.week}</td><td>{p.count===null?'UNKNOWN · no filtered Trades':p.count+'/'+p.tradeCount}</td><td><button aria-pressed={selected===p} onClick={()=>select(p.week)}>Inspect week</button></td></tr>)}</tbody></table></details>
      {selected&&<div className="weeklyBreakdown"><h4>{current.label} · {selected.week}</h4><p>{selected.count===null?'No filtered Trades; count unknown.':selected.count+'/'+selected.tradeCount+' recorded tagged Trades'}</p><button onClick={()=>setSelection(null)}>Clear selection</button>{selected.tradeIds.map(id=>{const trade=byId.get(id);return <div key={id}><button onClick={()=>openTrade(id)}>{trade?.session_date} · {trade?.instrument_symbol} · {trade?.session_trade_number==null?'Trade number unknown':'Trade #'+trade.session_trade_number} · Open original Trade</button></div>})}</div>}
    </>}
  </section>;
}
function DecisionHeatmap({metrics,scope,rows,openTrade}:{metrics:readonly WeeklyInteractiveMetric[];scope:string;rows:readonly JournalTradeRow[];openTrade:(id:string)=>void}){
  const [selection,setSelection]=useState<{scope:string;key:string}|null>(null);
  const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const cells=metrics.filter(g=>g.key!=='UNKNOWN').map(g=>({g,parts:JSON.parse(g.key) as string[]}));
  const zones=[...new Set(cells.map(c=>c.parts[0]))].sort();
  const byKey=new Map(metrics.map(g=>[g.key,g]));
  const selected=selection?.scope===scope?byKey.get(selection.key):undefined;
  const byId=new Map(rows.map(row=>[row.trade_id,row]));
  return <section className="analyticsChart"><h3>Session weekday × original Decision hour</h3><p className="subtle">Average eligible R; separate saved timezones. Empty cells are not zero. Numbers and sign supplement color.</p>
    {zones.map(zone=><div key={zone} style={{overflowX:'auto'}}><h4>{zone}</h4><table><thead><tr><th>Day</th>{Array.from({length:24},(_,i)=><th key={i}>{String(i).padStart(2,'0')}</th>)}</tr></thead><tbody>{days.map(day=><tr key={day}><th>{day}</th>{Array.from({length:24},(_,i)=>{const key=JSON.stringify([zone,day,String(i).padStart(2,'0')]);const g=byKey.get(key);return <td key={i}>{g?<button title={g.sample} aria-label={g.label+' '+(g.value===null?'UNKNOWN':g.value.toFixed(2)+'R')+' '+g.sample} aria-pressed={selected===g} onClick={()=>setSelection({scope,key})} style={{background:g.value===null?'transparent':g.value<0?'#a63c3c':g.value>0?'#276b49':'#556273',color:g.value===null?undefined:'#fff',padding:4}}>{g.value===null?'?':g.value.toFixed(2)}</button>:'—'}</td>})}</tr>)}</tbody></table></div>)}
    {byKey.has('UNKNOWN')&&<p>Unknown Session day / Decision clock: {byKey.get('UNKNOWN')?.sample}; no attributed R.</p>}
    {selected&&<div><h4>{selected.label}</h4><p>{selected.sample}</p><button onClick={()=>setSelection(null)}>Clear selection</button>{selected.tradeIds.map(id=>{const row=byId.get(id);return <div key={id}><button onClick={()=>openTrade(id)}>{row?.session_date} · {row?.instrument_symbol} · {row?.session_trade_number==null?'Trade number unknown':'Trade #'+row.session_trade_number} · Open original Trade</button></div>})}</div>}
    <details><summary><JournalIcon name="analytics"/>Accessible chart/table equivalent</summary><WeeklyMetricChart title="Day/hour eligible R" metrics={metrics} scope={scope} rows={rows} openTrade={openTrade} unit="R"/></details>
  </section>;
}

function DecisionCaseAttachments({decisionId,candidateId,sessionId}:{decisionId:string;candidateId?:string|null;sessionId:string}){
  const [owner,setOwner]=useState<'DECISION'|'CANDIDATE'|'SESSION'>('DECISION');
  const ownerId=owner==='DECISION'?decisionId:owner==='CANDIDATE'?candidateId:sessionId;
  const scope=JSON.stringify([owner,ownerId]);
  const [state,setState]=useState<{scope:string;items:import('./services/localApi').Attachment[];error:string}|null>(null);
  const [preview,setPreview]=useState<{scope:string;id:string;url:string}|null>(null);
  const [busy,setBusy]=useState(false);
  const current=state?.scope===scope?state:null;
  async function load(){
    if(!ownerId||busy)return;
    setBusy(true);setPreview(null);
    try{const items=await localApi.listAttachments(owner,ownerId);
      if(items.some(a=>a.owner_type!==owner||a.owner_id!==ownerId))throw Error('Attachment owner mismatch');
      setState({scope,items,error:''});}
    catch(e){setState({scope,items:[],error:String(e)});}
    finally{setBusy(false);}
  }
  async function show(id:string){
    if(!current?.items.some(a=>a.attachment_id===id)||busy)return;
    setBusy(true);
    try{setPreview({scope,id,url:await localApi.attachmentDataUrl(id)});}
    catch(e){setState(prev=>prev?.scope===scope?{...prev,error:String(e)}:prev);}
    finally{setBusy(false);}
  }
  return <details><summary><JournalIcon name="screenshot"/>Related attachments (read-only)</summary>
    <p className="subtle">Decision files belong directly to this Decision; Zone and Session files are shared context, not proof of decision-time evidence. Attachment stage alone does not establish observation time.</p>
    <label>Attachment owner<select disabled={busy} value={owner} onChange={e=>{setOwner(e.target.value as typeof owner);setPreview(null);}}><option value="DECISION">Original Decision</option><option value="CANDIDATE" disabled={!candidateId}>Related Zone</option><option value="SESSION">Related Session</option></select></label>
    <button disabled={busy||!ownerId} onClick={()=>void load()}>{busy?'Loading…':'Load saved attachments'}</button>
    {current?.error&&<p role="alert">{current.error}</p>}
    {current&&!current.error&&current.items.length===0&&<p>No files recorded for this owner.</p>}
    {current?.items.map(a=><div className="weeklyBreakdownRow" key={a.attachment_id}><strong>{a.original_filename||'Saved attachment'} · {a.stage}</strong><span>{a.owner_type} · {a.occurred_at||'Observation time unknown'} · {a.caption||'No caption'}</span>{a.media_type?.startsWith('image/')&&<button disabled={busy} onClick={()=>void show(a.attachment_id)}>View image</button>}{preview?.scope===scope&&preview.id===a.attachment_id&&<><img src={preview.url} alt={a.caption||a.original_filename||'Saved attachment'} style={{maxWidth:'100%',maxHeight:'70vh',objectFit:'contain'}}/><button onClick={()=>setPreview(null)}>Close image</button></>}</div>)}
  </details>;
}
function IndependentDecisionReview({item,onVerified,onDraft,databasePath,direct=false,fieldText={},quickMode=false,fieldVisibility={},fieldPlacements={},requirementOverrides={}}:{direct?:boolean;fieldText?:Record<string,{label?:string;help?:string}>;quickMode?:boolean;fieldVisibility?:Record<string,boolean>;fieldPlacements?:Record<string,FieldPlacement>;requirementOverrides?:RequirementOverrides;databasePath:string;item:import('./services/localApi').DecisionReasonCaseRef;onVerified:(id:string,history:import('./services/localApi').DecisionReviewEvent[])=>void;onDraft:(id:string,dirty:boolean)=>void}){
  const labelFor=(id:string,fallback:string)=>fieldText[id]?.label?.trim()||fallback;
  const helpFor=(id:string)=>fieldText[id]?.help?<small title={fieldText[id].help}> ⓘ</small>:null;
  const [missingContext,setMissingContext]=useState(false);
  type Event=import('./services/localApi').DecisionReviewEvent;
  const [restored]=useState(()=>{try{const key=journalDraftKey(databasePath,'review',item.decision_id);const raw=window.localStorage.getItem(key);return {key,draft:raw===null?null:parseReviewDraft(raw,item.decision_id),error:''};}catch(e){return {key:'',draft:null,error:String(e)};}});
  const [storageError,setStorageError]=useState(restored.error);const invalidStorage=useRef(!!restored.error);
  const [history,setHistory]=useState<Event[]|null>(null);
  const [validity,setValidity]=useState<''|'VALID'|'INVALID'|'UNKNOWN'>(restored.draft?.validity??'');
  const [reason,setReason]=useState(restored.draft?.reason??'');const [context,setContext]=useState(restored.draft?.context??'');const [at,setAt]=useState(restored.draft?.at??'');const [offset,setOffset]=useState(restored.draft?.offset??'');
  const [evidence,setEvidence]=useState<string[]>(restored.draft?.evidence??[]);const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
  const saving=useRef(false);const uncertain=useRef(!!restored.draft?.pending);
  const attempt=useRef<ReviewDraft['pending']>(restored.draft?.pending??null);
  function clearInputs(){setValidity('');setReason('');setContext('');setAt('');setOffset('');setEvidence([]);}
  function changeDraft(patch:Partial<ReviewDraft>){setMissingContext(false);onDraft('review:'+databasePath+':'+item.decision_id,true);const next={validity,reason,context,at,offset,evidence,pending:attempt.current,...patch};try{if(invalidStorage.current||!restored.key)throw Error('Draft storage unavailable');window.localStorage.setItem(restored.key,JSON.stringify(next));setStorageError('');}catch(e){setStorageError(String(e));}setValidity(next.validity);setReason(next.reason);setContext(next.context);setAt(next.at);setOffset(next.offset);setEvidence(next.evidence);}
  const dirty=!!(validity||reason||context||at||offset||evidence.length);
  const draftPresentation=reviewDraftPresentation({validity,reason,context,at,offset});
  const draftConflict=reviewDraftConflict({validity,reason,context,at,offset});
  function persist(){if(invalidStorage.current||!restored.key)throw Error(restored.error||'Draft storage unavailable');if(dirty||attempt.current)window.localStorage.setItem(restored.key,JSON.stringify({validity,reason,context,at,offset,evidence,pending:attempt.current}));else window.localStorage.removeItem(restored.key);}
  useEffect(()=>{try{persist();setStorageError('');}catch(e){setStorageError(String(e));}},[validity,reason,context,at,offset,evidence,busy]);
  useEffect(()=>{const key='review:'+databasePath+':'+item.decision_id;onDraft(key,dirty||busy||uncertain.current||!!storageError);return ()=>onDraft(key,false);},[dirty,busy,storageError,databasePath,item.decision_id,onDraft]);
  async function load(){if(saving.current)return; saving.current=true;onDraft('review:'+databasePath+':'+item.decision_id,true);setBusy(true);try{const fresh=await localApi.listDecisionReviews(item.decision_id);setHistory(fresh);onVerified(item.decision_id,fresh);if(uncertain.current&&attempt.current){const status=reviewRecoveryStatus(fresh,attempt.current.base,attempt.current.receipt);if(status==='VERIFIED'){clearInputs();uncertain.current=false;attempt.current=null;setMessage('Saved event independently verified on reload.');}else if(status==='UNCHANGED'){uncertain.current=false;attempt.current=null;setMessage('Saved chain unchanged. Retained draft can now be submitted.');}else setMessage('History changed or receipt is missing. Inspect saved events and explicitly discard the retained draft before a new review.');}else setMessage('');}catch(e){setHistory(null);setMessage(String(e));}finally{saving.current=false;setBusy(false);}}
  function discard(){if(busy)return;if(!window.confirm('Discard only the unsaved review inputs? Saved history is retained.'))return;try{const key=journalDraftKey(databasePath,'review',item.decision_id);window.localStorage.removeItem(key);if(!restored.key){window.location.reload();return;}}catch(e){setStorageError(String(e));return;}invalidStorage.current=false;setStorageError('');uncertain.current=false;attempt.current=null;setValidity('');setReason('');setContext('');setAt('');setOffset('');setEvidence([]);setMessage('Draft discarded; saved history unchanged.');onDraft('review:'+databasePath+':'+item.decision_id,false);}
  async function save(){if(!history||busy||saving.current||uncertain.current||storageError)return;
    if(isUserRequired('independent.context',requirementOverrides)&&!context.trim()){setMissingContext(true);setMessage('Complete the required field: '+labelFor('independent.context','Actually observed market context'));const target=document.getElementById('independent-context-'+item.decision_id);revealDestination(target);target?.focus({preventScroll:true});return;}
    if(draftConflict){setMessage(draftConflict.message);const target=document.getElementById('independent-'+draftConflict.field+'-'+item.decision_id);revealDestination(target);target?.focus({preventScroll:true});return;}
    const observation=reviewObservation({at,offset},Date.now());if(observation.issue){setMessage(observation.issue.message);const target=document.getElementById('independent-'+observation.issue.field+'-'+item.decision_id);revealDestination(target);target?.focus({preventScroll:true});return;}const observedAt=observation.observedAt;
    attempt.current={base:history[history.length-1]?.review_event_id??null,receipt:null};try{persist();}catch(e){attempt.current=null;setStorageError(String(e));return;}saving.current=true;setBusy(true);onDraft('review:'+databasePath+':'+item.decision_id,true);try{
    const event=await localApi.saveDecisionReview({decision_id:item.decision_id,validity:validity||null,validity_reason:validity?(reason.trim()||null):null,observed_context:context.trim()||null,observed_at:observedAt,evidence_ids:evidence,based_on_event_id:history.length?history[history.length-1].review_event_id:null});
    if(attempt.current)attempt.current.receipt=event;persist();
    const fresh=await localApi.listDecisionReviews(item.decision_id);
    const saved=fresh.find(e=>e.review_event_id===event.review_event_id);
    if(!reviewReceiptMatches(saved,event))throw new Error('Saved event readback did not match the receipt');
    setHistory(fresh);onVerified(item.decision_id,fresh);uncertain.current=false;attempt.current=null;setValidity('');setReason('');setContext('');setAt('');setOffset('');setEvidence([]);setMessage('Saved and independently read back. Original Decision unchanged.');
  }catch(e){uncertain.current=true;setHistory(null);setMessage('Save outcome not verified. Reload and inspect history; discard the retained draft if already saved. '+String(e));}finally{saving.current=false;setBusy(false);}}
  const latest=history?.slice().reverse().find(e=>e.validity!==null);
  useEffect(()=>{if(direct)void load();},[]);
  return <details open={direct||undefined} className={direct?"directReviewForm":undefined}><summary><JournalIcon name="review"/>Independent opportunity assessment and observed market context</summary>
    <p className="subtle">Retrospective user assessment, not a prediction or actual trade result. Only classify an opportunity on documented criteria; observed context is not the planned scenario.</p>
    <button disabled={busy} onClick={()=>void load()}>{busy?'Working…':'Load / refresh saved review history'}</button>
    {storageError&&<p role="alert">Review draft storage unavailable: {storageError}. <button disabled={busy} onClick={discard}>Discard retained review draft</button></p>}
    {restored.draft&&(dirty||uncertain.current)&&<p>Recovered review draft. Refresh history before appending.</p>}
    {message&&<p role="status">{message}</p>}
    {history!==null&&<>
      <strong>Latest recorded assessment: {latest?.validity||'UNASSESSED'}</strong>
      {history.map(e=><div className="weeklyBreakdownRow" key={e.review_event_id}><strong>{e.validity||'Context observation'} · {e.recorded_at_utc}</strong>{e.validity_reason&&<span>{e.validity_reason}</span>}{e.observed_context&&<span>Observed context: {e.observed_context} · {e.observed_at||'Observation time unknown'}</span>}<small>Linked evidence: {e.evidence_ids.map(id=>item.candidate_evidence?.find(v=>v.evidence_id===id)?.label||'Historical reference').join(' · ')||'None linked'}</small></div>)}
      <label>{labelFor('independent.validity',"Independent validity")}{helpFor('independent.validity')}<select value={validity} disabled={busy} onChange={e=>changeDraft({validity:e.target.value as typeof validity})}><option value="">No new validity assessment</option><option value="VALID">Valid opportunity</option><option value="INVALID">Invalid opportunity</option><option value="UNKNOWN">Unknown / insufficient evidence</option></select></label>
      {draftPresentation.reason&&<label>{labelFor('independent.reason',"Assessment reason")}{helpFor('independent.reason')}<textarea id={'independent-reason-'+item.decision_id} value={reason} maxLength={2000} disabled={busy} onChange={e=>changeDraft({reason:e.target.value})}/></label>}
      {(!!context||!!at||!!offset||isFieldPresented('independent.context',quickMode,fieldVisibility,fieldPlacements,requirementOverrides))&&<label className={missingContext?'validationFieldError':''}>{labelFor('independent.context','Actually observed market context')}{isUserRequired('independent.context',requirementOverrides)&&<small> · Required by you</small>}{helpFor('independent.context')}<textarea id={'independent-context-'+item.decision_id} aria-required={isUserRequired('independent.context',requirementOverrides)} aria-invalid={missingContext} value={context} maxLength={2000} disabled={busy} onChange={e=>changeDraft({context:e.target.value})}/></label>}
      {draftPresentation.clock&&<div className="formGrid"><label>{labelFor('independent.clock',"Observation date and time (optional)")}{helpFor('independent.clock')}<input id={'independent-clock-'+item.decision_id} type="datetime-local" value={at} disabled={busy} onChange={e=>changeDraft({at:e.target.value})}/></label><label>{labelFor('independent.offset',"UTC offset at observation (required if time entered)")}{helpFor('independent.offset')}<input id={'independent-offset-'+item.decision_id} value={offset} disabled={busy} placeholder="+11:00" onChange={e=>changeDraft({offset:e.target.value})}/></label></div>}
      <details><summary><JournalIcon name="evidence"/>{labelFor('independent.evidence','Link saved supporting or contrary evidence')}{helpFor('independent.evidence')}</summary>{item.candidate_evidence?.map(e=><label key={e.evidence_id}><input type="checkbox" disabled={busy} checked={evidence.includes(e.evidence_id)} onChange={v=>changeDraft({evidence:v.target.checked?[...evidence,e.evidence_id]:evidence.filter(id=>id!==e.evidence_id)})}/>{e.label} · {e.role} · {e.timing} · {e.present?'Present':'Absent'}</label>)}</details>
      {draftConflict&&<p role="alert">{draftConflict.message}</p>}
      <button disabled={busy||!!storageError||uncertain.current||(!validity&&!context.trim()&&!draftConflict)} onClick={()=>void save()}>Save independent review</button>
      <button disabled={busy||(!dirty&&!uncertain.current)} onClick={discard}>Discard unsaved review inputs</button>
    </>}
  </details>;
}
function DecisionOnlyCaseCard({item,index,date,symbol,kind,onVerified,onDraft,databasePath,direct=false,fieldText={},quickMode=false,fieldVisibility={},fieldPlacements={},requirementOverrides={}}:{direct?:boolean;fieldText?:Record<string,{label?:string;help?:string}>;quickMode?:boolean;fieldVisibility?:Record<string,boolean>;fieldPlacements?:Record<string,FieldPlacement>;requirementOverrides?:RequirementOverrides;item:import('./services/localApi').DecisionReasonCaseRef;index:number;date:string;symbol:string;kind:string;databasePath?:string;onVerified?:(id:string,history:import('./services/localApi').DecisionReviewEvent[])=>void;onDraft?:(id:string,dirty:boolean)=>void}){
  return <div className="weeklyBreakdownRow">
    <strong>{date} · {symbol} · {kind} · Recorded case {index+1}</strong>
    <span>Independent assessment: {item.latest_validity??'UNASSESSED'} · No execution outcome or hypothetical P&amp;L assigned.</span>
    {item.latest_observed_context&&<span>Latest recorded observed context: {item.latest_observed_context} · {item.latest_observed_at||'Time unknown'}</span>}
    <details open={direct||undefined}><summary><JournalIcon name="details"/>Original saved Decision · read-only</summary>
      <div className="weeklyBreakdownRow">
        <span>Original decision time: {item.occurred_at||'UNKNOWN'}</span>
        <span>Recorded decision quality: {item.decision_quality||'Not recorded'}</span>
        <span>Recorded plan alignment: {item.plan_alignment||'Not recorded'}</span>
        <span>Original reason note: {item.reason_note?.trim()?item.reason_note:'Not recorded'}</span>
        <small>These are saved decision attributes, not a retrospective assessment of opportunity validity.</small>
        <details><summary><JournalIcon name="plan"/>Historical Plan at Decision</summary>
          {item.historical_plan?<div className="weeklyBreakdownRow"><strong>Plan revision {item.historical_plan.revision_number}</strong><span>Planned bias: {item.historical_plan.initial_bias||'UNKNOWN'} · Planned posture: {item.historical_plan.market_posture||'Not recorded'}</span><span>Main scenario: {item.historical_plan.main_scenario||'Not recorded'}</span><span>Alternative scenario: {item.historical_plan.alternative_scenario||'Not recorded'}</span></div>:<p>Decision-time Plan revision unavailable; current Plan is not substituted.</p>}
        </details>
        <details><summary><JournalIcon name="zone"/>Historical Zone at Decision</summary>
          {item.historical_zone?<div className="weeklyBreakdownRow"><strong>Zone revision {item.historical_zone.revision_number} · {item.historical_zone.directional_intent||'UNKNOWN'}</strong><span>Price: {item.historical_zone.price_mode==='RANGE'?(item.historical_zone.price_from??'UNKNOWN')+' – '+(item.historical_zone.price_to??'UNKNOWN'):item.historical_zone.price_mode==='SINGLE'?(item.historical_zone.reference_price??'UNKNOWN'):'UNKNOWN price mode'}</span><span>Level sources: {item.historical_zone.level_sources.map(x=>x.label).join(' · ')||'Not recorded'}</span><span>Zone notes: {item.historical_zone.notes||'Not recorded'}</span></div>:<p>Decision-time Zone revision unavailable; current Zone is not substituted.</p>}
        </details>
        <details><summary><JournalIcon name="evidence"/>Recorded Zone evidence · {item.candidate_evidence?.length??'UNKNOWN'}</summary>
          <p className="subtle">Candidate-scoped observations only. Later or unknown clocks are not decision-time confirmation. Trade-owned evidence is excluded.</p>
          {item.candidate_evidence===undefined?<p>Evidence unavailable.</p>:item.candidate_evidence.length===0?<p>No candidate-scoped evidence recorded.</p>:item.candidate_evidence.map(e=><div className="weeklyBreakdownRow" key={e.evidence_id}><strong>{e.label} · {e.role}</strong><span>{e.present?'Present':'Explicitly absent'} · {e.timing==='AT_DECISION'?'At/before Decision':e.timing==='AFTER_DECISION'?'After Decision':'Timing unknown'}</span><span>{e.occurred_at||'Unknown clock'} · {e.note||'No note'}</span></div>)}
        </details>
        <DecisionCaseAttachments decisionId={item.decision_id} candidateId={item.candidate_id} sessionId={item.session_id}/>
        {!direct&&onVerified&&onDraft?<IndependentDecisionReview databasePath={databasePath??''} key={(databasePath??'')+':'+item.decision_id} item={item} onVerified={onVerified} onDraft={onDraft} fieldText={fieldText} quickMode={quickMode} fieldVisibility={fieldVisibility} fieldPlacements={fieldPlacements} requirementOverrides={requirementOverrides}/>:!direct?<p className="subtle">To append a review, open this decision in Recorded decision reasons below.</p>:null}
      </div>
      <details><summary><JournalIcon name="restore"/>Original record and revision references</summary><span>Decision ID: {item.decision_id}</span><br/><span>Session ID: {item.session_id}</span><br/><span>Zone ID: {item.candidate_id||'Not recorded'}</span><br/><span>Decision-time Zone revision: {item.based_on_candidate_revision_id||'Not recorded'}</span><br/><span>Decision-time Plan revision: {item.based_on_plan_revision_id||'Not recorded'}</span></details>
    </details>
  </div>;
}
function DecisionAssessmentSummary({reasons,expected}:{reasons:DecisionReasonAnalyticsRow[];expected:number}){
  const cases=assessmentCases(reasons,expected);
  if(!cases)return <p role="alert" className="warningBox">Independent assessment coverage unavailable; original case membership does not reconcile.</p>;
  const states=assessmentStates;
  return <details className="guidedMore"><summary><JournalIcon name="review"/>Independent opportunity assessments and observed context · {expected} decisions</summary>
    <p className="subtle">Latest recorded independent validity per original decision; context-only updates do not erase assessments. Retrospective user judgments, not verified profitability. Counts use the selected week and date/instrument scope. Verified saved review history updates these counts automatically.</p>
    {['NO_TRADE','MISSED'].map(kind=>{const members=cases.filter(c=>c.group.decision_type===kind);return <div key={kind} className="weeklyBreakdownRow"><strong>{kind} · {members.length} original decisions</strong>{states.map(state=>{const selected=members.filter(c=>(c.item.latest_validity??'UNASSESSED')===state);return <details key={state}><summary>{state} · {selected.length}/{members.length}</summary>{selected.map(({item,group},index)=><DecisionOnlyCaseCard key={item.decision_id} item={item} index={index} date={group.session_date} symbol={group.instrument_symbol} kind={kind}/>)}</details>})}<span>Observed context recorded: {members.filter(c=>!!c.item.latest_observed_context).length}/{members.length}</span><details><summary><JournalIcon name="evidence"/>Observed context cases (verbatim, not inferred categories)</summary>{members.filter(c=>!!c.item.latest_observed_context).map(({item,group},index)=><DecisionOnlyCaseCard key={item.decision_id} item={item} index={index} date={group.session_date} symbol={group.instrument_symbol} kind={kind}/>)}</details></div>})}
  </details>;
}
function AnalyticsPanel({databasePath,selectedWeek,setSelectedWeek,reviewDraftBlocked,onReviewVerified,onReviewDraft,filter,appliedFilter,analyticsLoading,analyticsError,patchFilter,apply,rows,filterCatalogRows,filterCatalogError,instruments,decisionOnlyRows,decisionReasonRows,decisionOnlyError,summary,mistakes,sources,evidenceTypes,openTrade,quickMode,fieldVisibility,fieldPlacements,fieldText,fieldOrder,requirementOverrides}:{databasePath:string;selectedWeek:string;setSelectedWeek:(week:string)=>void;reviewDraftBlocked:boolean;onReviewVerified:(id:string,history:import('./services/localApi').DecisionReviewEvent[])=>void;onReviewDraft:(id:string,dirty:boolean)=>void;filter:JournalFilter;appliedFilter:JournalFilter;analyticsLoading:boolean;analyticsError:string;patchFilter:(p:Partial<JournalFilter>)=>void;apply:()=>void;rows:JournalTradeRow[];filterCatalogRows:JournalFilterCatalogRow[];filterCatalogError:string;instruments:Instrument[];decisionOnlyRows:DecisionOnlyAnalyticsRow[];decisionReasonRows:DecisionReasonAnalyticsRow[];decisionOnlyError:string;summary:AnalyticsSummary|null;mistakes:MistakeSummary[];sources:LevelSourceType[];evidenceTypes:EvidenceType[];openTrade:(id:string)=>void;quickMode:boolean;fieldVisibility:Record<string,boolean>;fieldPlacements:Record<string,FieldPlacement>;fieldText:Record<string,{label?:string;help?:string}>;fieldOrder:Record<string,number>;requirementOverrides:RequirementOverrides}){
  const [exportMessage,setExportMessage]=useState('');
  const [directDecisionId,setDirectDecisionId]=useState<string|null>(null);
  const decisionReturn=useRef<{top:number;id:string}|null>(null);
  const filtersPending=JSON.stringify(filter)!==JSON.stringify(appliedFilter);
  const weeks=[...new Set([...journalWeeks(rows),...decisionOnlyRows.map(item=>journalWeekStart(item.session_date)).filter((week):week is string=>week!==null)])].sort().reverse();
  const activeWeek=weeks.includes(selectedWeek)?selectedWeek:(weeks[0]??'');
  const weekly=activeWeek?weeklyLearningSnapshot(rows,activeWeek,mistakes):null;
  const weeklyMoney=activeWeek?weeklyMoneyBreakdown(rows,activeWeek):[];
  const decisionWeekRows=activeWeek?decisionOnlyRows.filter(item=>journalWeekStart(item.session_date)===activeWeek):[];
  const weeklyReasons=activeWeek?decisionReasonRows.filter(item=>journalWeekStart(item.session_date)===activeWeek):[];
  const directReason=weeklyReasons.find(g=>g.cases?.some(c=>c.decision_id===directDecisionId));
  const directItem=directReason?.cases?.find(c=>c.decision_id===directDecisionId);
  function openIndependent(id:string){if(reviewDraftBlocked)return;decisionReturn.current={top:window.scrollY,id};setDirectDecisionId(id);window.scrollTo(0,0);}
  function returnIndependent(){if(reviewDraftBlocked)return;setDirectDecisionId(null);const target=decisionReturn.current;decisionReturn.current=null;window.requestAnimationFrame(()=>{if(target){window.scrollTo(0,target.top);document.getElementById("review-decision-"+target.id)?.focus({preventScroll:true});}});}
  const decisionWeekSummary=decisionWeekRows.reduce((acc,item)=>({noTrade:acc.noTrade+item.no_trade_count,missed:acc.missed+item.missed_count,missingReason:acc.missingReason+item.reason_missing_count}),{noTrade:0,missed:0,missingReason:0});
  const decisionCoverageIssue=decisionOnlyError||decisionOutcomeCoverageIssue(decisionWeekRows,weeklyReasons);
  const weeklyAction=weekly?(decisionCoverageIssue?weekly.action:weeklyDecisionAwareAction(weekly,decisionWeekSummary.missed,weeklyReasons)):'';
  const instrumentBreakdown=activeWeek?weeklyTradeBreakdown(rows,activeWeek,'instrument_symbol'):[];
  const directionBreakdown=activeWeek?weeklyTradeBreakdown(rows,activeWeek,'direction'):[];
  const sessionBreakdown=activeWeek?weeklySessionBreakdown(rows,activeWeek):[];
  const tradeNumberBreakdown=activeWeek?weeklyTradeNumberBreakdown(rows,activeWeek):[];
  const mistakeOutcomes=activeWeek?weeklyMistakeOutcomes(rows,activeWeek):[];
  const mistakeFrequencyMetrics=activeWeek?weeklyMistakeChartMetrics(rows,activeWeek,'frequency'):[];
  const mistakeLossMetrics=activeWeek?weeklyMistakeChartMetrics(rows,activeWeek,'loss'):[];
  const tradeNumberMetrics=activeWeek?weeklyTradeNumberChartMetrics(rows,activeWeek):[];
  const instrumentMetrics=activeWeek?weeklyContextChartMetrics(rows,activeWeek,'instrument'):[];
  const weekdayMetrics=activeWeek?weeklyContextChartMetrics(rows,activeWeek,'weekday'):[];
  const hourMetrics=activeWeek?weeklyContextChartMetrics(rows,activeWeek,'hour'):[];
  const ruleMetrics=activeWeek?weeklyContextChartMetrics(rows,activeWeek,'rules'):[];
  const setupMetrics=activeWeek?weeklyProvenanceChartMetrics(rows,activeWeek,'setup'):[];
  const sourceMetrics=activeWeek?weeklyProvenanceChartMetrics(rows,activeWeek,'source'):[];
  const evidenceMetrics=activeWeek?weeklyProvenanceChartMetrics(rows,activeWeek,'evidence'):[];
  const realizedSequence=realizedRChartSequence(rows);
  const distributionMetrics=realizedRDistribution(rows);
  const mistakeSeries=mistakeTrendSeries(rows);
  const heatmapMetrics=dayHourHeatmapMetrics(rows);
  const historyScope=JSON.stringify(appliedFilter);
  const badDecisionWins=activeWeek?weeklyBadDecisionWins(rows,activeWeek):[];
  const outcomeGroups=activeWeek?weeklyDecisionOutcomeGroups(rows,activeWeek):[];
  const [outcomeView,setOutcomeView]=useState<'chart'|'table'>('chart');
  const [outcomeSelection,setOutcomeSelection]=useState<{scope:string;key:string}|null>(null);
  const outcomeScope=JSON.stringify([activeWeek,appliedFilter]);
  const outcomeKey=(g:{quality:string;outcome:string})=>JSON.stringify([g.quality,g.outcome]);
  const selectedOutcome=outcomeSelection?.scope===outcomeScope?outcomeGroups.find(g=>outcomeKey(g)===outcomeSelection.key):undefined;
  const maxOutcomeCount=Math.max(1,...outcomeGroups.map(g=>g.count));
  const weekdayBreakdown=activeWeek?weeklyWeekdayBreakdown(rows,activeWeek):[];
  const decisionHourBreakdown=activeWeek?weeklyDecisionHourBreakdown(rows,activeWeek):[];
  const levelSourceBreakdown=activeWeek?weeklyLevelSourceBreakdown(rows,activeWeek):[];
  const levelOriginBreakdown=activeWeek?weeklyLevelOriginBreakdown(rows,activeWeek,weeklyReasons):[];
  const observedEvidenceBreakdown=activeWeek?weeklyObservedEvidenceBreakdown(rows,activeWeek):[];
  const setupVersionBreakdown=activeWeek?weeklySetupVersionBreakdown(rows,activeWeek):[];
  const definedContextBreakdown=activeWeek?weeklyDefinedContextBreakdown(rows,activeWeek):[];
  const weeklyThreePart=weekly?weeklyThreePartReview(weekly,setupVersionBreakdown,decisionCoverageIssue?null:decisionWeekSummary.missed,weeklyAction):null;
  const decisionBreakdown=activeWeek?weeklyTradeBreakdown(rows,activeWeek,'decision_quality'):[];
  const fmt=(v:number|null|undefined,d=2)=>v==null?'—':v.toFixed(d);
  return <>{directDecisionId&&<section className="panel directDecisionReview" aria-label="Independent Decision review"><div className="panelTitle"><h2><JournalIcon name="review"/>Independent Decision review</h2><button disabled={reviewDraftBlocked} onClick={returnIndependent}>← Back to previous Analytics location</button></div>{reviewDraftBlocked&&<p role="status" className="warningBox">Save and verify or discard the unfinished review before returning.</p>}{directItem&&directReason?<><p><strong>{directReason.decision_type} · {directReason.instrument_symbol} · {directReason.session_date}</strong></p><TechnicalReferences entries={{Decision:directItem.decision_id,Zone:directItem.candidate_id,'Recorded time':directItem.occurred_at}}/><IndependentDecisionReview direct key={databasePath+":"+directItem.decision_id} databasePath={databasePath} item={directItem} onVerified={onReviewVerified} onDraft={onReviewDraft} fieldText={fieldText} quickMode={quickMode} fieldVisibility={fieldVisibility} fieldPlacements={fieldPlacements} requirementOverrides={requirementOverrides}/><DecisionOnlyCaseCard direct item={directItem} index={directReason.cases?.findIndex(c=>c.decision_id===directItem.decision_id)??0} date={directReason.session_date} symbol={directReason.instrument_symbol} kind={directReason.decision_type}/></>:<p role="alert">Original Decision unavailable for the current scope. No substitute record is used.</p>}</section>}<div hidden={directDecisionId!==null}><div className="panel"><div className="panelTitle"><div><h2><JournalIcon name="analytics"/>Analyze</h2><p className="subtle">Separate from live trading. Filters use structured journal data only.</p></div><div className="headerActions"><button disabled={analyticsLoading||!!analyticsError||!summary} title={analyticsError?'Resolve the analytics loading error before exporting':undefined} onClick={async()=>{try{const r=await localApi.exportJournalHtml(appliedFilter);setExportMessage(`Readable report saved: ${r.path}`)}catch(e){setExportMessage(String(e))}}}>Readable report</button><button disabled={analyticsLoading||!!analyticsError||!summary} title={analyticsError?'Resolve the analytics loading error before exporting':undefined} onClick={async()=>{try{const r=await localApi.exportJournalCsv(appliedFilter);setExportMessage(`CSV saved: ${r.path}`)}catch(e){setExportMessage(String(e))}}}>Trade CSV</button><button disabled={analyticsLoading||!!analyticsError||!summary} title="Separate NO_TRADE/MISSED records; date and instrument filters only" onClick={async()=>{try{const r=await localApi.exportJournalDecisionsCsv(appliedFilter);setExportMessage(`Decision CSV saved: ${r.path}`)}catch(e){setExportMessage(String(e))}}}>Decision CSV</button><button onClick={async()=>{try{await localApi.openExportFolder()}catch(e){setExportMessage(`Could not open export folder: ${String(e)}`)}}}>Open export folder</button><button className="primary" disabled={analyticsLoading} aria-busy={analyticsLoading} onClick={apply}>{analyticsLoading?'Loading…':'Apply filters'}</button></div></div>{exportMessage&&<p className="subtle exportMessage">{exportMessage}</p>}<div className="formGrid"><label>From<input type="date" value={filter.date_from??''} onChange={e=>patchFilter({date_from:e.target.value||null})}/></label><label>To<input type="date" value={filter.date_to??''} onChange={e=>patchFilter({date_to:e.target.value||null})}/></label><label>Instrument<select value={filter.instrument_symbol??''} onChange={e=>patchFilter({instrument_symbol:e.target.value||null})}><option value="">All</option>{analyticsInstrumentOptions(instruments.map(item=>item.symbol),rows.map(item=>item.instrument_symbol),decisionOnlyRows.map(item=>item.instrument_symbol),filter.instrument_symbol).map(x=><option key={x}>{x}</option>)}</select></label><label>Direction<select value={filter.direction??''} onChange={e=>patchFilter({direction:e.target.value||null})}><option value="">All</option><option>LONG</option><option>SHORT</option></select></label><label>Decision quality<select value={filter.decision_quality??''} onChange={e=>patchFilter({decision_quality:e.target.value||null})}><option value="">All</option>{['A','B','C','INVALID','UNCLEAR'].map(x=><option key={x}>{x}</option>)}</select></label><label>Rule status<select value={filter.rule_status??''} onChange={e=>patchFilter({rule_status:(e.target.value||null) as any})}><option value="">All</option><option value="FOLLOWED">No violation recorded</option><option value="VIOLATED">Violation</option><option value="UNCHECKED">Unchecked</option></select></label><label>Level source<select value={filter.level_source_type_id??''} onChange={e=>patchFilter({level_source_type_id:e.target.value||null})}><option value="">All</option>{sources.map(x=><option value={x.source_type_id} key={x.source_type_id}>{x.label}</option>)}</select></label><label>Evidence type<select value={filter.evidence_type_id??''} onChange={e=>patchFilter({evidence_type_id:e.target.value||null,...(!e.target.value?{evidence_presence:null}:{})})}><option value="">All</option>{evidenceTypes.map(x=><option value={x.evidence_type_id} key={x.evidence_type_id}>{x.label}{x.active===false?' (inactive)':''}</option>)}</select></label>{filter.evidence_type_id&&<label>Evidence timing<select aria-label="Evidence timing relative to decision" value={filter.evidence_timing??'ANY_RECORDED'} onChange={e=>patchFilter({evidence_timing:e.target.value as 'ANY_RECORDED'|'AT_DECISION'})}><option value="ANY_RECORDED">Any recorded time (including after decision)</option><option value="AT_DECISION">Known at decision time only</option></select></label>}</div><details className="guidedMore" open={!quickMode||undefined}><summary>Advanced Trade filters</summary><p className="subtle">These filters combine with the main filters. Independent NO_TRADE and MISSED counts retain date/instrument scope. Exact IDs refer to saved records; choices come from all recorded Trades, independent of current filters.</p>{filterCatalogError&&<p role="alert">{filterCatalogError} Selected values remain available; retry Apply filters.</p>}<div className="formGrid">
<label>Session<select value={filter.session_id??''} onChange={e=>patchFilter({session_id:e.target.value||null})}><option value="">All</option>{[...new Set([filter.session_id,...filterCatalogRows.map(r=>r.session_id)].filter((v):v is string=>!!v))].map(id=><option value={id} key={id}>{filterCatalogRows.find(r=>r.session_id===id)?.session_date??'Saved Session'} · {filterCatalogRows.find(r=>r.session_id===id)?.instrument_symbol??''} · {shortRecordId(id)}</option>)}</select></label>
<label>Setup version<select value={filter.setup_version_id??''} onChange={e=>patchFilter({setup_version_id:e.target.value||null})}><option value="">All</option>{[...new Set([filter.setup_version_id,...filterCatalogRows.map(r=>r.setup_version_id)].filter((v):v is string=>!!v))].map(id=><option value={id} key={id}>{filterCatalogRows.find(r=>r.setup_version_id===id)?.setup_version_name??'Saved Setup'} · {shortRecordId(id)}</option>)}</select></label>
<label>Setup attribution<select value={filter.setup_attribution??''} onChange={e=>patchFilter({setup_attribution:e.target.value||null})}><option value="">All</option>{['AT_ENTRY','RETROSPECTIVE','NOT_RECORDED'].map(v=><option key={v}>{v}</option>)}</select></label>
<label>Recorded mistake<select value={filter.mistake_type_id??''} onChange={e=>patchFilter({mistake_type_id:e.target.value||null})}><option value="">All</option>{[...new Set([filter.mistake_type_id,...filterCatalogRows.flatMap(r=>(r.mistake_refs??[]).map(m=>m.mistake_type_id))].filter((v):v is string=>!!v))].map(id=><option value={id} key={id}>{filterCatalogRows.flatMap(r=>r.mistake_refs??[]).find(m=>m.mistake_type_id===id)?.label??'Saved mistake · '+shortRecordId(id)}</option>)}</select></label>
<label>Original Decision hour<select value={filter.decision_hour??''} onChange={e=>patchFilter({decision_hour:e.target.value||null})}><option value="">All</option>{Array.from({length:24},(_,i)=>String(i).padStart(2,'0')).map(v=><option key={v} value={v}>{v}:00–{v}:59 (saved timezone)</option>)}</select></label>
<label>Original Session Trade number<input value={filter.session_trade_number??''} placeholder="e.g. 2 or UNKNOWN" onChange={e=>patchFilter({session_trade_number:e.target.value||null})}/></label>
{(['structure','volatility','phase','news'] as const).map(key=>{const field=('context_'+key) as 'context_structure'|'context_volatility'|'context_phase'|'context_news';return <label key={key}>Observed {key}<select value={filter[field]??''} onChange={e=>patchFilter({[field]:e.target.value||null})}><option value="">All</option>{[...new Set([filter[field],...filterCatalogRows.map(r=>r.observed_market_context?.[key])].filter((v):v is string=>!!v))].map(v=><option value={v} key={v}>{filterCatalogRows.find(r=>r.observed_market_context?.[key]===v)?.observed_market_context?.labels?.[key]??(v.startsWith('CUSTOM')?'Saved context':v)}</option>)}</select></label>})}
{filter.evidence_type_id&&<label>Evidence presence<select value={filter.evidence_presence??''} onChange={e=>patchFilter({evidence_presence:e.target.value||null})}><option value="">Present (legacy default)</option><option value="PRESENT">Explicitly present</option><option value="ABSENT">Explicitly absent</option><option value="NOT_RECORDED">No matching recorded observation in selected timing scope</option></select></label>}
</div><button type="button" onClick={()=>patchFilter({session_id:null,setup_version_id:null,setup_attribution:null,mistake_type_id:null,context_structure:null,context_volatility:null,context_phase:null,context_news:null,decision_hour:null,session_trade_number:null,evidence_presence:null})}>Clear advanced filters</button></details></div>
  {filtersPending&&<p role="status" className="warningBox">Filters have changed but are not applied. Results and exports use the last applied filters until you select Apply filters.</p>}
  {analyticsLoading&&<p role="status" className="subtle">Reading journal analytics… Previous results are hidden until the current query completes.</p>}
  {analyticsError&&<p role="alert" className="warningBox">{analyticsError} · Trade results are unavailable, not zero.</p>}
  {summary&&<div className="panel"><div className="panelTitle"><div><h2><JournalIcon name="result"/>Performance summary</h2><p className="subtle">Metrics use only trades with sufficient data for each calculation.</p></div></div><p className="subtle">Cost integrity: only closed trades with known commission/fees and a valid initial-risk denominator contribute to R-based performance statistics. Trades with unknown costs remain in the trade count, but are excluded from Net P&amp;L, Net R, win rate, expectancy and profit factor. Gross realized P&amp;L remains viewable in Execution; old fills are never silently rewritten.</p>{summary.small_sample&&<div className="warningBox">Small sample: only {summary.eligible_r_count} trade(s) have valid R. Interpret results cautiously.</div>}{summary.eligible_net_pnl_count>0&&summary.pnl_currency_status!=='SINGLE_CURRENCY'&&<div className="warningBox" role="status">Currency integrity: {summary.pnl_currency_status==='MIXED_CURRENCIES'?'filtered trades have different recorded currencies':'one or more eligible trades lack a trustworthy original currency snapshot'}. Combined monetary net P&amp;L and monetary expectancy are unavailable (UNKNOWN), not zero. Apply an instrument filter or use R-based statistics; no exchange conversion is inferred.</div>}<div className="summaryStrip"><span><b>N</b>{summary.trade_count}</span><span><b><JournalIcon name="ratio"/>R-eligible</b>{summary.eligible_r_count} / {rows.filter(r=>r.status==='CLOSED').length} closed</span><span><b><JournalIcon name="result"/>Win rate</b>{summary.win_rate==null?'—':`${fmt(summary.win_rate,1)}%`}</span><span><b><JournalIcon name="ratio"/>Avg R</b>{fmt(summary.average_r)}R</span><span title="Only closed trades with both verified costs and valid initial risk"><b><JournalIcon name="ratio"/>Net R of known trades</b>{fmt(summary.net_r)}R</span><span><b><JournalIcon name="analytics"/>Expectancy</b>{fmt(summary.expectancy_r)}R</span><span><b><JournalIcon name="analytics"/>Profit factor</b>{fmt(summary.profit_factor_r)}</span><span title="Mean positive R divided by absolute mean negative R, using only closed R-eligible Trades. Unknown if either side has no recorded sample."><b>Avg win / avg loss (R)</b>{summary.win_loss_payoff_r==null?'—':fmt(summary.win_loss_payoff_r)}</span><span title="Known closed net P&L divided by number of closed Trades with known net P&L. Excludes missing costs; same units/currency as reported P&L. Mixed currencies must not be interpreted as one currency."><b>Expectancy per known P&L trade ({summary.eligible_net_pnl_count}/{summary.closed_trade_count} closed)</b>{summary.expectancy_pnl==null?'—':`${summary.pnl_currency??'Currency unknown'} ${fmt(summary.expectancy_pnl)}`}</span><span title="Total of verified closed-trade net results only; unknown costs are excluded, never treated as zero."><b><JournalIcon name="result"/>Known Net P&L ({summary.eligible_net_pnl_count}/{summary.closed_trade_count} closed)</b>{summary.net_pnl==null?'—':`${summary.pnl_currency??'Currency unknown'} ${fmt(summary.net_pnl)}`}</span></div><div className="summaryStrip"><span><b><JournalIcon name="reward"/>Avg winner</b>{fmt(summary.average_winner_r)}R</span><span><b><JournalIcon name="risk"/>Avg loser</b>{fmt(summary.average_loser_r)}R</span><span><b>Largest winner (R)</b>{summary.largest_winner_r==null?'—':fmt(summary.largest_winner_r)+'R'}</span><span><b>Largest loser (R)</b>{summary.largest_loser_r==null?'—':fmt(summary.largest_loser_r)+'R'}</span><span><b><JournalIcon name="ratio"/>Median R</b>{fmt(summary.median_r)}R</span><span title="Largest sequence of positive closed net-R outcomes. Requires all filtered CLOSED trades to have known R and unambiguous recorded exit timestamps; breakeven breaks streaks."><b>Max winning streak (verified closes)</b>{summary.max_winning_streak==null?'—':summary.max_winning_streak}</span><span title="Largest sequence of negative closed net-R outcomes. Unknown if any filtered CLOSED trade has missing R, exit time or ambiguous tied closure."><b>Max losing streak (verified closes)</b>{summary.max_losing_streak==null?'—':summary.max_losing_streak}</span><span title="Max peak-to-trough drop of cumulative realized net R for the complete chronologically ordered closed-trade sample. This is NOT account equity drawdown; unknown if ordering or R is incomplete."><b>Max realized-R drawdown (not equity)</b>{summary.max_realized_r_drawdown==null?'—':fmt(summary.max_realized_r_drawdown)+'R'}</span><span><b><JournalIcon name="safety"/>Rule violation trades</b>{summary.rule_violation_trades}</span><span className={summary.bad_decision_win_count>0?'warningCell':''}><b>Bad decision + win</b>{summary.bad_decision_win_count}</span></div></div>}
  {!analyticsError&&summary&&<CustomTradeAnalyticsPanel key={JSON.stringify(appliedFilter)} filter={appliedFilter} openTrade={openTrade}/>}
  {!analyticsError&&summary&&activeWeek&&<div className="panel"><MarketContextAnalytics rows={rows} week={activeWeek} reasons={weeklyReasons} decisionError={decisionCoverageIssue||''} expectedNoTrade={decisionWeekSummary.noTrade} expectedMissed={decisionWeekSummary.missed} openTrade={openTrade}/></div>}
  <section className="panel" aria-label="Weekly learning summary">
    <div className="panelTitle"><div><h2><JournalIcon name="analytics"/>Weekly learning · recorded trades</h2><p className="subtle">A short process review from the currently applied journal filters. No manual re-entry or speculative signals.</p></div></div>
    {weeklyTradeReadiness(false,analyticsError,weeks.length)==='LOADING'?<p className="subtle">Loading weekly records…</p>:weeklyTradeReadiness(false,analyticsError,weeks.length)==='TRADE_UNAVAILABLE'?<p role="alert" className="warningBox">Weekly Trade metrics and action commitments are unavailable because the Trade read failed. This is UNKNOWN, not zero; independently loaded NO_TRADE/MISSED decisions remain visible in their separate section below.</p>:weeklyTradeReadiness(false,analyticsError,weeks.length)==='EMPTY'?<p className="subtle">No recorded trades or decision-only records under the currently applied filters.</p>:<>
      <div className="formGrid"><label>Week beginning (Monday)<select aria-label="Select journal week" value={activeWeek} disabled={reviewDraftBlocked} onChange={e=>setSelectedWeek(e.target.value)}>{weeks.map(week=><option value={week} key={week}>{week}</option>)}</select></label></div>
      {weekly&&<>
        <p className="subtle">{weekly.observation}</p>
        <div className="summaryStrip">
          <span><b><JournalIcon name="result"/>Trades</b>{weekly.tradeCount}</span>
          <span><b><JournalIcon name="closed"/>Closed</b>{weekly.closedCount}</span>
          <span><b><JournalIcon name="ratio"/>R eligible</b>{weekly.eligibleRCount} / {weekly.closedCount}</span>
          <span><b><JournalIcon name="help"/>Unknown R</b>{weekly.missingRCount}</span>
          <span><b><JournalIcon name="ratio"/>Eligible net R</b>{weekly.netR==null?'—':weekly.netR.toFixed(2)+'R'}</span>
          <span title="Observed mean net R per eligible closed Trade, not a forecast."><b>Average R / observed expectancy</b>{weekly.averageR==null?'—':weekly.averageR.toFixed(2)+'R'}</span>
          <span title="Largest positive net R among R-eligible closed Trades only; unknown outcomes excluded."><b>Largest known winner</b>{weekly.largestWinnerR==null?'—':weekly.largestWinnerR.toFixed(2)+'R'}</span>
          <span title="Largest negative net R among R-eligible closed Trades only; unknown outcomes excluded."><b>Largest known loser</b>{weekly.largestLoserR==null?'—':weekly.largestLoserR.toFixed(2)+'R'}</span>
          <span><b><JournalIcon name="safety"/>Rule violations</b>{weekly.ruleViolationCount}</span>
          <span><b><JournalIcon name="checklist"/>Unchecked rules</b>{weekly.uncheckedRuleCount}</span>
        </div>
        <div className="weeklyBreakdown" aria-label="Weekly monetary outcomes by original currency">
          <h3>Gross P&amp;L, costs and net P&amp;L</h3>
          <p className="subtle">Closed trades only. Each total has its own known-value sample count; costs use paired gross and net values. Different currencies are never added together. Unknown currency totals are withheld.</p>
          {weeklyMoney.length===0?<p className="subtle">No closed trades in this week.</p>:weeklyMoney.map(g=><div className="weeklyBreakdownRow" key={g.currency??'UNKNOWN'}>
            <strong>{g.currency??'Unknown historical currency'} · {g.closedCount} closed</strong>
            <span>Gross {fmt(g.gross)} · {g.grossCount}/{g.closedCount} known</span>
            <span>Costs {fmt(g.costs)} · {g.costCount}/{g.closedCount} paired</span>
            <span>Net {fmt(g.net)} · {g.netCount}/{g.closedCount} known</span>
          </div>)}
        </div>
        <nav className="analyticsSectionNav" aria-label="Analytics sections">
          {([['analytics-performance','Performance','analytics'],['analytics-setup','Setup & Evidence','evidence'],['analytics-market','Market & Timing','pending'],['analytics-discipline','Discipline','safety'],['analytics-learning','Weekly Learning','review']] as const).map(([id,label,icon])=><button key={id} type="button" onClick={()=>{const node=document.getElementById(id);if(node instanceof HTMLDetailsElement)node.open=true;node?.scrollIntoView({block:'start'});node?.querySelector('summary')?.focus({preventScroll:true});}}><JournalIcon name={icon}/>{label}</button>)}
        </nav>
        <p className="subtle">Open a section to compare charts and inspect exact contributing Trades. History charts use all applied filters; weekly charts use the selected week.</p>
        <details id="analytics-performance" className="guidedMore analyticsGroup"><summary><JournalIcon name="analytics"/>Performance · history and time heatmap</summary>
          <p className="subtle">These history charts use all applied Trade filters, not just the selected week. Unknown chronology or missing R blocks the complete sequence rather than fabricating a curve.</p>
          {realizedSequence?<><RealizedRLine title="Cumulative realized net R" points={realizedSequence} mode="cumulativeR" scope={historyScope} rows={rows} openTrade={openTrade}/><RealizedRLine title="Realized R drawdown magnitude" points={realizedSequence} mode="drawdownR" scope={historyScope} rows={rows} openTrade={openTrade}/></>:<p>Complete cumulative R / drawdown unavailable: no closed Trades, missing R, missing or ambiguous final exit chronology.</p>}
          <WeeklyMetricChart ordered title="Distribution of realized R" metrics={distributionMetrics} scope={historyScope} rows={rows} openTrade={openTrade} unit="count"/>
          <MistakeTrendChart series={mistakeSeries} scope={historyScope} rows={rows} openTrade={openTrade}/>
          <DecisionHeatmap metrics={heatmapMetrics} scope={historyScope} rows={rows} openTrade={openTrade}/>
        </details>
        <details id="analytics-setup" className="guidedMore analyticsGroup"><summary><JournalIcon name="evidence"/>Setup & Evidence</summary>
          <p className="subtle">Selected week and applied filters. Average R uses eligible closed Trades. Setup versions and attribution are separate; definitions are not observed market context. Level Sources use decision-time provenance. Evidence groups distinguish recorded roles and timing coverage; later or unknown timing is not entry confirmation. Source and evidence memberships may overlap; associations do not establish causation or an edge.</p>
          <WeeklyMetricChart title="Average eligible R by Setup version and attribution" metrics={setupMetrics} scope={outcomeScope} rows={rows} openTrade={openTrade} unit="R"/>
          <WeeklyMetricChart title="Average eligible R by decision-time Level Source" metrics={sourceMetrics} scope={outcomeScope} rows={rows} openTrade={openTrade} unit="R"/>
          <WeeklyMetricChart title="Average eligible R by recorded Evidence and timing coverage" metrics={evidenceMetrics} scope={outcomeScope} rows={rows} openTrade={openTrade} unit="R"/>
        </details>
        <details id="analytics-market" className="guidedMore analyticsGroup"><summary><JournalIcon name="pending"/>Market & Timing · rule adherence</summary>
          <p className="subtle">Average R uses eligible closed Trades only. Weekday is the recorded Session date; hour is the original Decision in the saved Session timezone, not the Entry hour. Unknown clocks have no attributed R. Rule counts describe recorded status, not verified compliance or a trading edge.</p>
          <WeeklyMetricChart title="Average eligible R by instrument" metrics={instrumentMetrics} scope={outcomeScope} rows={rows} openTrade={openTrade} unit="R"/>
          <WeeklyMetricChart ordered title="Average eligible R by Session weekday" metrics={weekdayMetrics} scope={outcomeScope} rows={rows} openTrade={openTrade} unit="R"/>
          <WeeklyMetricChart ordered title="Average eligible R by original Decision hour" metrics={hourMetrics} scope={outcomeScope} rows={rows} openTrade={openTrade} unit="R"/>
          <WeeklyMetricChart title="Recorded rule adherence" metrics={ruleMetrics} scope={outcomeScope} rows={rows} openTrade={openTrade} unit="count"/>
        </details>
        <details id="analytics-discipline" className="guidedMore analyticsGroup"><summary><JournalIcon name="safety"/>Discipline · mistakes and trade number</summary>
          <p className="subtle">Selected week and applied filters. Counts and R use the same underlying weekly groups; associated loss is not causal cost. Mistake groups may overlap. Unknown values are not zero. Chart selection shows exact contributing Trades, not unrelated tagged records.</p>
          <WeeklyMetricChart title="Recorded mistake frequency" metrics={mistakeFrequencyMetrics} scope={outcomeScope} rows={rows} openTrade={openTrade} unit="count"/>
          <WeeklyMetricChart lossMagnitude title="Recorded mistake associated negative R magnitude" metrics={mistakeLossMetrics} scope={outcomeScope} rows={rows} openTrade={openTrade} unit="R"/>
          <WeeklyMetricChart ordered title="Average eligible R by original Session Trade number" metrics={tradeNumberMetrics} scope={outcomeScope} rows={rows} openTrade={openTrade} unit="R"/>
        </details>
        <details className="guidedMore"><summary><JournalIcon name="analytics"/>Instrument breakdown · sample sizes (ES / GC / others)</summary>
          <p className="subtle">Descriptive comparison within this selected week and applied filters. Missing cost or initial-risk records are not counted as zero R.</p>
          <div className="weeklyBreakdown">{instrumentBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} trades · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} recorded rule violation(s)</small>
          </div>)}</div>
        </details>
        <details className="guidedMore"><summary><JournalIcon name="session"/>Day of week · recorded Session date</summary>
          <p className="subtle">Weekday comes from the saved Session date, not the trade execution time or current device timezone. Trade-level filters apply; no day-of-week trading edge is inferred.</p>
          {weekdayBreakdown.length===0?<p className="subtle">No executed Trades in this selected week.</p>:<div className="weeklyBreakdown">{weekdayBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} trade(s) · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} recorded rule violation(s)</small>
          </div>)}</div>}
        </details>
        <details className="guidedMore"><summary><JournalIcon name="pending"/>Decision hour · Session timezone (DST-aware)</summary>
          <p className="subtle">Grouped by the original saved TRADE Decision timestamp in each Session's recorded IANA timezone. This is not Entry, Fill, market opening time or Session phase. Different timezones remain separate. Missing/ambiguous event times are UNKNOWN, never assigned to an hour or treated as zero. No trading edge inferred.</p>
          {decisionHourBreakdown.length===0?<p className="subtle">No executed Trades in the selected week.</p>:<div className="weeklyBreakdown">{decisionHourBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} trade(s) · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown/not attributable':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} recorded rule violation(s)</small>
          </div>)}</div>}
        </details>
        <details className="guidedMore"><summary><JournalIcon name="session"/>Session breakdown · distinct recorded session IDs</summary>
          <p className="subtle">Separate journal sessions are not combined even if they share a date. Only current-filter executed Trades are counted; no decision-only records or missing R are fabricated.</p>
          {sessionBreakdown.length===0?<p className="subtle">No executed Trades in this week.</p>:<div className="weeklyBreakdown">{sessionBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} trade(s) · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} recorded rule violation(s)</small>
          </div>)}</div>}
        </details>
        <details className="guidedMore"><summary><JournalIcon name="quantity"/>Trade number within Session · actual entry order</summary>
          <p className="subtle">Numbers come from the complete Session history before filters. Additional fills do not create a new Trade number. Missing or tied entry chronology remains unknown. These are descriptive samples, not a proven trading edge.</p>
          {tradeNumberBreakdown.length===0?<p className="subtle">No trades in this selected week.</p>:<div className="weeklyBreakdown">{tradeNumberBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} trade(s) · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} recorded rule violation(s)</small>
          </div>)}</div>}
        </details>
        <details className="guidedMore"><summary><JournalIcon name="distance"/>Direction breakdown · LONG / SHORT</summary>
          <p className="subtle">Recorded execution direction only. Descriptive trade samples within current filters; no prediction or inferred directional edge. Missing net R remains unknown.</p>
          {directionBreakdown.length===0?<p className="subtle">No executed Trades in this selected week.</p>:<div className="weeklyBreakdown">{directionBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} trade(s) · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} recorded rule violation(s)</small>
          </div>)}</div>}
        </details>
        <details className="guidedMore"><summary><JournalIcon name="setup"/>Setup / version breakdown · saved attribution</summary>
          <p className="subtle">Descriptive only. At-entry means the Setup version ID was stored with the execution, while Retrospective means a later closed-Trade classification; retrospective knowledge is never attributed to the original decision. Equal names with different immutable version IDs stay separate. Each group reports the number of R-eligible closed trades; missing R is not zero.</p>
          {setupVersionBreakdown.length===0?<p className="subtle">No trade Setup groups in this selected week.</p>:<div className="weeklyBreakdown">{setupVersionBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} trade(s) · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} rule violation(s) recorded</small>
          </div>)}</div>}
        </details>
        <details className="guidedMore"><summary><JournalIcon name="plan"/>Setup-defined market context · NOT observed market context</summary>
          <p className="subtle">These are version-definition labels only, not automatically observed conditions on each Trade. At-entry and retrospective links are separated. Do not infer profitable market regimes or confirmations from a setup description.</p>
          {definedContextBreakdown.length===0?<p className="subtle">No linked Setup context groups in this selected week.</p>:<div className="weeklyBreakdown">{definedContextBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} trade(s) · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} recorded rule violation(s)</small>
          </div>)}</div>}
        </details>
        <details className="guidedMore"><summary><JournalIcon name="evidence"/>Actually observed Evidence by original Decision time · sample sizes</summary>
          <p className="subtle">Verified evidence roles include only timestamp-valid, persisted observations at or before the original Decision. Later and unknown-timing records are shown separately for coverage. A saved plan, a Setup definition or a later observation is NOT historical confirmation. Groups also overlap across verified, later and unknown-timing records; do not sum them as independent trades. Later or unknown-timing observations are not confirmations at Decision. Empty or unknown timing is not proof that evidence was absent in the market.</p>
          {observedEvidenceBreakdown.length===0?<p className="subtle">No trades in selected week.</p>:<div className="weeklyBreakdown">{observedEvidenceBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} trade(s) · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} recorded rule violation(s)</small>
          </div>)}</div>}
          <p className="subtle">Other timing (present evidence only; Trade-linked counts, not unique observations): {rows.filter(r=>journalWeekStart(r.session_date)===activeWeek).reduce((sum,row)=>sum+(row.evidence_post_decision_count??0),0)} recorded after a Decision; {rows.filter(r=>journalWeekStart(r.session_date)===activeWeek).reduce((sum,row)=>sum+(row.evidence_unknown_timing_count??0),0)} with unknown timing. Explicit absence is retained in evidence details but excluded from these counts. Neither later nor unknown timing establishes at-Decision confirmation.</p>
        </details>
        <details className="guidedMore"><summary><JournalIcon name="level"/>Decision-time Level Source breakdown · sample sizes</summary>
          <p className="subtle">These groups use recorded decision-time level provenance, not later confirmation signals. A trade can have several sources, so group counts and R overlap and must not be summed. Unknown historical snapshots are not classified as no source. This is descriptive, not evidence of a profitable edge.</p>
          {levelSourceBreakdown.length===0?<p className="subtle">No saved trade source groups for this selected week.</p>:<div className="weeklyBreakdown">{levelSourceBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} linked trade(s) · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} recorded violation(s) · overlapping source groups</small>
          </div>)}</div>}
        </details>
        <details className="guidedMore"><summary><JournalIcon name="level"/>Decision-time Level Origin breakdown</summary>
          <p className="subtle">Source and origin at the recorded decision revision. Trades and decisions may appear in several groups. The weekly totals count each record once.</p>
          {levelOriginBreakdown.length===0?<p className="subtle">No recorded origin groups for this week.</p>:<div className="weeklyBreakdown">{levelOriginBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.key}><strong>{group.label}</strong><span>{group.tradeCount} trades · {group.closedCount} closed · {group.noTradeCount} NO TRADE · {group.missedCount} MISSED</span>{group.tradeCount>0&&<><span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span><span>{weeklyMoneyText(group.money)}</span><span>Execution quality {group.executionQuality.map(([quality,count])=>quality+' '+count).join(' · ')} · {group.ruleViolationCount} rule violations</span></>}</div>)}</div>}
        </details>
        <section className="analyticsChart" aria-label="Interactive decision quality and outcome chart">
          <h3>Decision quality × financial outcome</h3>
          <p className="subtle">Selected week and applied Trade filters. Financial outcome uses known net P&amp;L sign for closed Trades; R eligibility is separate. Open/other status and unknown closed outcomes have distinct groups. Click a group to inspect its original Trades.</p>
          <div className="headerActions"><button aria-pressed={outcomeView==='chart'} onClick={()=>setOutcomeView('chart')}>Chart</button><button aria-pressed={outcomeView==='table'} onClick={()=>setOutcomeView('table')}>Table</button></div>
          {outcomeGroups.length===0?<p>No matching Trades.</p>:outcomeView==='chart'?outcomeGroups.map(g=><button key={outcomeKey(g)} aria-pressed={selectedOutcome===g} onClick={()=>setOutcomeSelection({scope:outcomeScope,key:outcomeKey(g)})} className="analyticsOutcomeRow">
            <span>{g.quality} · {g.outcome}</span><span aria-hidden="true" style={{display:'block',height:12,width:(100*g.count/maxOutcomeCount)+'%',background:g.outcome==='WIN'?'#27875c':g.outcome==='LOSS'?'#b84b4b':'#8794a3',borderRadius:3}}/><strong>{g.count}</strong><span className="analyticsInspect">Inspect</span>
          </button>):<table><thead><tr><th>Quality</th><th>Outcome</th><th>Trades</th></tr></thead><tbody>{outcomeGroups.map(g=><tr key={outcomeKey(g)}><td>{g.quality}</td><td>{g.outcome}</td><td><button aria-pressed={selectedOutcome===g} onClick={()=>setOutcomeSelection({scope:outcomeScope,key:outcomeKey(g)})}>{g.count} · Inspect</button></td></tr>)}</tbody></table>}
          {selectedOutcome&&<div className="weeklyBreakdown" aria-label="Selected outcome contributing Trades"><h4>{selectedOutcome.quality} · {selectedOutcome.outcome} · {selectedOutcome.count} Trades</h4><button onClick={()=>setOutcomeSelection(null)}>Clear selection</button>{selectedOutcome.tradeIds.map(id=>{const trade=rows.find(row=>row.trade_id===id);return <div key={id} className="weeklyBreakdownRow"><strong>{trade?.session_date} · {trade?.instrument_symbol} · {trade?.session_trade_number==null?'Trade number unknown':'Trade #'+trade.session_trade_number} · {trade?.direction}</strong><span>{trade?.candidate_label||'No Zone label'} · Net R {fmt(trade?.realized_r)}</span><button onClick={()=>openTrade(id)}>Open original Trade</button></div>})}</div>}
        </section>
        <details className="guidedMore"><summary><JournalIcon name="ratio"/>Decision quality vs outcome · descriptive only</summary>
          <p className="subtle">A winning trade does not prove a good decision; A/B/C and unreviewed groups are based on saved decision-quality records. No causal inference.</p>
          <div className="weeklyBreakdown">{decisionBreakdown.map(group=><div className="weeklyBreakdownRow" key={group.label}>
            <strong>{group.label}</strong><span>{group.tradeCount} trade(s) · {group.closedCount} closed</span>
            <span>R eligible {group.eligibleRCount}/{group.closedCount} · {group.netR==null?'Net R unknown':group.netR.toFixed(2)+'R'}</span>
            <small>{group.ruleViolationCount} recorded violation(s)</small>
          </div>)}</div>
        </details>
        <details className="guidedMore"><summary>Execution and management quality · independent recorded ratings</summary><p className="subtle">Saved ratings, including draft Reviews, are not inferred from financial results. Each dimension counts each Trade once; do not add dimensions.</p>{weeklyProcessQualityGroups(rows,activeWeek).map(d=><div key={d.dimension}><h3>{d.dimension==='execution_quality'?'Execution quality':'Management quality'}</h3>{d.groups.map(g=><details key={JSON.stringify([g.rating,g.reviewStatus])}><summary>{g.rating} · {g.reviewStatus} · {g.count} Trades · {g.eligible}/{g.closed} closed R eligible · {g.netR===null?'R unknown':g.netR.toFixed(2)+'R'}</summary>{g.tradeIds.map(id=>{const trade=rows.find(r=>r.trade_id===id);return <button key={id} onClick={()=>openTrade(id)}>{trade?.session_date} · {trade?.instrument_symbol} · {trade?.direction} · {trade?.session_trade_number==null?'Saved Trade':'Trade #'+trade.session_trade_number}{trade?.candidate_label?' · '+trade.candidate_label:''}</button>})}</details>)}</div>)}</details>
        <details className="guidedMore"><summary><JournalIcon name="stop"/>Recorded mistakes · frequency and associated losses</summary>
          <p className="subtle">Counts use distinct tagged Trades within this week's filters. Negative R sums only known losing closed Trades; this is not the causal cost of a mistake. Tags may overlap; never add groups. Missing R is not zero, and untagged Trades are not necessarily mistake-free.</p>
          {mistakeOutcomes.length===0?<p>No mistake tags recorded.</p>:mistakeOutcomes.map(g=><div className="weeklyBreakdownRow" key={g.identityKey??g.label}>
            <strong>{g.label}{mistakeOutcomes.filter(other=>other.label===g.label).length>1?` · ${g.identityKey??"legacy label"}`:""}</strong><span>{g.tradeCount}/{g.weekTradeCount} tagged · {g.eligibleRCount}/{g.closedCount} closed R eligible</span>
            <span>Known losing Trades {g.lossCount} · negative R sum {fmt(g.lossR)} · net R {fmt(g.netR)}</span>
            <div>{g.tradeIds.map(id=>{const trade=rows.find(row=>row.trade_id===id);return <button key={id} onClick={()=>openTrade(id)}>{trade?.session_date} · {trade?.instrument_symbol} · {trade?.session_trade_number==null?'Trade number unknown':'Trade #'+trade.session_trade_number} · {trade?.direction} · {trade?.candidate_label||'No Zone label'}</button>})}</div>
          </div>)}
        </details>
        <details className="guidedMore"><summary><JournalIcon name="rule"/>Bad decision + winning outcome · {badDecisionWins.length} recorded cases</summary>
          <p className="subtle">Closed Trades with saved C/INVALID quality and positive known net P&amp;L, matching the performance summary. A win is not proof of sound process; missing financial results are excluded.</p>
          {badDecisionWins.length===0?<p>No qualifying recorded cases.</p>:badDecisionWins.map(trade=><div className="weeklyBreakdownRow" key={trade.trade_id}>
            <strong>{trade.session_date} · {trade.instrument_symbol} · {trade.session_trade_number==null?'Trade number unknown':'Trade #'+trade.session_trade_number} · {trade.direction}</strong>
            <span>Quality {trade.decision_quality} · R {fmt(trade.realized_r)} · {trade.candidate_label||'No Zone label'}</span><button onClick={()=>openTrade(trade.trade_id)}>Open original Trade</button>
          </div>)}
        </details>
        {weeklyThreePart&&<div className="weeklyBreakdown" aria-label="Three-part weekly review">
          <div className="weeklyBreakdownRow"><strong>1 · Setup to evaluate (not a proven edge)</strong><span>{weeklyThreePart.setupCandidate}</span></div>
          <div className="weeklyBreakdownRow"><strong>2 · Recorded concern to investigate</strong><span>{weeklyThreePart.recordedConcern}</span></div>
          <div className="weeklyBreakdownRow"><strong>3 · One actionable next-week experiment</strong><span>{weeklyThreePart.nextAction}</span></div>
        </div>}
        <div className="weeklyBreakdown" aria-label="Descriptive weekly group comparisons"><h3>Observed Setup and market-context comparisons</h3><p>{weeklyAtEntrySetupComparison(rows,activeWeek)}</p>{contextComparisonText(rows,activeWeek).split('\n').map((line,index)=><p key={index}>{line}</p>)}<p className="subtle">Only known at-entry Setup versions and recorded context categories are compared. These are descriptive sample means, not trade recommendations.</p></div>
        <div id="analytics-learning"><h3><JournalIcon name="review"/>Weekly Learning · action and follow-up</h3><WeeklyActionWorkspace weekStart={activeWeek} appliedFilter={appliedFilter} suggestedAction={weeklyAction} databasePath={databasePath} onDraft={onReviewDraft} quickMode={quickMode} fieldVisibility={fieldVisibility} fieldPlacements={fieldPlacements} fieldText={fieldText} requirementOverrides={requirementOverrides}/></div>
        <label className="weeklyLearningCopy">Review summary to copy<textarea aria-label="Weekly summary, read-only" rows={9} value={weeklyLearningText(weekly,levelSourceBreakdown,decisionCoverageIssue?undefined:{noTrade:decisionWeekSummary.noTrade,missed:decisionWeekSummary.missed,action:weeklyAction},{setups:setupVersionBreakdown,definedContexts:definedContextBreakdown},observedEvidenceBreakdown)+'\nWeekly monetary outcomes (separate currencies, known/closed): '+weeklyMoneyText(weeklyMoney)+'\nRecorded execution and management quality:\n'+weeklyProcessQualityText(rows,activeWeek)+'\nMistake-associated outcomes (overlapping, not causal cost): '+weeklyMistakeOutcomeText(mistakeOutcomes)+'\nDecision quality / known financial outcome: '+weeklyDecisionOutcomeText(outcomeGroups)+'\nBad decision + winning outcome: '+badDecisionWins.length+' recorded cases.'+'\nTrade number within complete Session (filtered samples): '+tradeNumberBreakdown.map(g=>g.label+': '+g.tradeCount+' trades, '+g.eligibleRCount+'/'+g.closedCount+' R eligible, '+(g.netR==null?'Net R unknown':g.netR.toFixed(2)+'R')).join(' | ')+'\nAt-entry Setup comparison: '+weeklyAtEntrySetupComparison(rows,activeWeek)+'\nObserved context comparisons:\n'+contextComparisonText(rows,activeWeek)+'\nObserved market context at original Decision:\n'+contextSummaryText(rows,activeWeek)+'\nIndependent opportunity assessments (date/instrument only): '+(decisionCoverageIssue?'Unavailable':assessmentSummaryText(weeklyReasons,decisionWeekSummary.noTrade+decisionWeekSummary.missed))} readOnly/></label>
        <p className="subtle">Only trades in the current filters are counted. NO_TRADE and MISSED decisions without executions are not included here; this is not a complete missed-opportunity analysis. A displayed action is a suggestion, not a proven trading edge, and is not saved as a journal event.</p>
      </>}
    </>}
  </section>
  <section className="panel" aria-label="Decision-only weekly review">
    <h2><JournalIcon name="missed"/>NO_TRADE / MISSED · recorded decisions</h2>
    <p className="subtle">Counts come from original decision events, including decisions with no trade or Fill. Weekly date and instrument filters apply. Trade-only filters (direction, quality, rules, level source and evidence) do NOT constrain these decision counts; they are shown separately to avoid false comparisons.</p>
    {decisionCoverageIssue?<p role="alert" className="warningBox">{decisionCoverageIssue} · Counts are unavailable, not zero.</p>
    :!activeWeek?<p className="subtle">No week with recorded trades or decision-only events under the selected date/instrument filters.</p>:<>
      <p className="subtle">Week of {activeWeek} (Monday) · {decisionWeekRows.length} date/instrument group(s)</p>
      <div className="summaryStrip">
        <span><b><JournalIcon name="noTrade"/>No trade decisions</b>{decisionWeekSummary.noTrade}</span>
        <span><b><JournalIcon name="missed"/>Missed decisions</b>{decisionWeekSummary.missed}</span>
        <span><b><JournalIcon name="help"/>Reason missing</b>{decisionWeekSummary.missingReason}</span>
      </div>
      <div className="weeklyBreakdown">{decisionWeekRows.map(item=><div className="weeklyBreakdownRow" key={item.session_date+':'+item.instrument_symbol}>
        <strong>{item.session_date} · {item.instrument_symbol}</strong>
        <span>{item.no_trade_count} NO_TRADE · {item.missed_count} MISSED</span>
        {item.reason_missing_count>0&&<small>{item.reason_missing_count} decision(s) missing an explicit reason</small>}
      </div>)}</div>
      {reviewDraftBlocked&&<p role="status" className="warningBox">An independent review is unfinished. Save and verify it, or reload and explicitly discard the draft, before switching views or weeks.</p>}
      <div className="directDecisionList"><h3><JournalIcon name="review"/>Open an original Decision for independent review</h3>{weeklyReasons.flatMap(reason=>(reason.cases??[]).map(item=><button className="directDecisionLink" id={"review-decision-"+item.decision_id} key={item.decision_id} disabled={reviewDraftBlocked} onClick={()=>openIndependent(item.decision_id)}><strong>{reason.decision_type} · {reason.instrument_symbol} · {reason.session_date}</strong><span>{item.reason_note||reason.reason_code} · {item.latest_validity??"UNASSESSED"} · {readableDecisionTime(item.occurred_at)}</span><span>Open independent review →</span></button>))}</div>
      <DecisionAssessmentSummary reasons={weeklyReasons} expected={decisionWeekSummary.noTrade+decisionWeekSummary.missed}/>
      <details className="guidedMore"><summary><JournalIcon name="checklist"/>Recorded decision reasons · {weeklyReasons.length} group(s)</summary>
        <p className="subtle">Only original structured reason codes are grouped. Free-text-only explanations remain a separate uncoded category; the program does not infer or invent their meaning.</p>
        {weeklyReasons.length===0?<p className="subtle">No decision reasons recorded for this week and these date/instrument filters.</p>:<div className="weeklyBreakdown">
          {weeklyReasons.map(reason=><div className="weeklyBreakdownRow" key={[reason.session_date,reason.instrument_symbol,reason.decision_type,reason.reason_code].join(':')}>
            <strong>{reason.decision_type} · {reason.reason_code==='[FREE_TEXT_ONLY]'?'Free-text reason (not classified)':reason.reason_code==='[NO_REASON]'?'Reason not recorded':reason.reason_code}</strong>
            <span>{reason.instrument_symbol} · {reason.session_date}</span>
            <span>{reason.decision_count} recorded decision(s)</span>
            {reason.cases&&<details><summary><JournalIcon name="details"/>Inspect contributing original decisions · {reason.cases.length}</summary>
              {reason.cases.map((item,index)=><DecisionOnlyCaseCard key={item.decision_id} item={item} index={index} date={reason.session_date} symbol={reason.instrument_symbol} kind={reason.decision_type} databasePath={databasePath}/>)}
            </details>}
          </div>)}
        </div>}
      </details>
      <p className="subtle">MISSED is a recorded decision category, not proof that the missed opportunity was valid or profitable. There is no counterfactual P&amp;L assigned to these records. Every decision remains separate from execution and outcome.</p>
    </>}
  </section>
  <div className="panel"><div className="panelTitle"><div><h2><JournalIcon name="session"/>Trade journal</h2><p className="subtle">Click a row to open the underlying trade. Analysis never edits historical records.</p></div></div>{analyticsLoading?<p className="subtle">Loading trade rows…</p>:analyticsError?<p role="alert" className="subtle">Trade journal rows unavailable; retry Apply filters.</p>:rows.length===0?<p className="subtle">No trades match the applied filters.</p>:<div className="tradeList">{rows.map(r=><button className="tradeRow analyticsRow" key={r.trade_id} onClick={()=>openTrade(r.trade_id)}><b>{r.session_date} · {r.instrument_symbol} · {r.direction}</b><span>{r.candidate_label||'Unplanned / unlabeled'}</span><span>{r.decision_quality?`DQ ${r.decision_quality}`:'DQ —'} · {r.rule_status}</span><span>{r.level_source_snapshot_missing?'Level provenance unknown (decision snapshot missing)':(r.level_sources.slice(0,3).join(' · ')||'No level source recorded at decision')}</span><span>{r.realized_r==null?'R —':`${r.realized_r.toFixed(2)}R`}</span></button>)}</div>}</div>
  <section id="setup-playbook-workspace" tabIndex={-1} aria-label="Setup Playbook"><SetupPlaybookWorkspace rows={rows} quickMode={quickMode} visibility={fieldVisibility} placements={fieldPlacements} fieldText={fieldText} fieldOrder={fieldOrder}/></section>
  {/* Group 11 intentionally held until user tests and accepts Group 10. */}
  {mistakes.length>0&&<div className="panel"><h2><JournalIcon name="safety"/>Most frequent mistakes</h2><div className="tradeList">{mistakes.slice(0,8).map(m=><div className="tradeRow" key={m.mistake_type_id}><b>{m.label}</b><span>{m.count}</span></div>)}</div></div>}
  </div></>;
}

function SafetyPanel({readiness,selfTest,selfTestBusy,onSelfTest,onRefresh}:{readiness:RuntimeReadiness;selfTest:BetaSelfTestResult|null;selfTestBusy:boolean;onSelfTest:()=>Promise<void>;onRefresh:()=>Promise<void>}){
  const [validation,setValidation]=useState('');
  const [validating,setValidating]=useState(false);
  const [staging,setStaging]=useState(false);
  async function prepareRecovery(){
    if(validating||staging)return;
    setStaging(true);setValidation('');
    try{const selected=await open({title:'Select backup to prepare a separate recovery copy',multiple:false,filters:[{name:'Journal backup',extensions:['zip']}]});if(typeof selected!=='string')return;const path=await localApi.restoreBackupToStaging(selected);setValidation('Verified recovery copy prepared at: '+path+'. Current journal has not been replaced.');}catch(e){setValidation('Recovery preparation failed: '+String(e));}finally{setStaging(false);}
  }
  async function validateSelectedBackup(){
    const selected=await open({title:'Select Trading Journal backup to validate (read-only)',multiple:false,filters:[{name:'Journal backup',extensions:['zip']}]});
    if(!selected||typeof selected!=='string')return;
    setValidating(true);setValidation('Checking backup integrity…');
    try{const info=await localApi.validateBackup(selected);setValidation(`Backup valid · ${info.created_at_utc} · database schema ${info.schema_version} · ${info.attachment_count} attachment(s). No data restored.`)}
    catch(e){setValidation(`Backup validation failed: ${String(e)}`)}finally{setValidating(false)}
  }
  const fmtBytes=(n:number)=>n<1024?`${n} B`:n<1024*1024?`${(n/1024).toFixed(1)} KB`:`${(n/1024/1024).toFixed(1)} MB`;
  const backupAge=readiness.latest_backup_age_hours==null?'No backup':readiness.latest_backup_age_hours<1?'< 1 hour':`${readiness.latest_backup_age_hours.toFixed(1)} h ago`;
  return <div className="panel safetyPanel"><div className="panelTitle"><div><h2><JournalIcon name="safety"/>Local Safety Check</h2><p className="subtle">Fast health check for the personal desktop journal. It does not add trading steps.</p></div><div className="headerActions"><button onClick={onRefresh}>Refresh</button><button disabled={selfTestBusy} onClick={onSelfTest}>{selfTestBusy?'Testing…':'Run diagnostic self-test'}</button></div></div>
    <div className="summaryStrip"><span className={readiness.integrity==='ok'?'okCell':'warningCell'}><b>Database</b>{readiness.integrity==='ok'?'OK':readiness.integrity}</span><span className={readiness.foreign_key_violations===0?'okCell':'warningCell'}><b>Relations</b>{readiness.foreign_key_violations===0?'OK':`${readiness.foreign_key_violations} issue(s)`}</span><span><b><JournalIcon name="backup"/>Schema</b>v{readiness.schema_version}</span><span><b><JournalIcon name="backup"/>DB size</b>{fmtBytes(readiness.database_size_bytes)}</span><span><b><JournalIcon name="screenshot"/>Attachments</b>{readiness.attachment_file_count}</span><span className={readiness.backup_count>0?'okCell':'warningCell'}><b>Backup</b>{backupAge}</span></div>
    <div className={readiness.ready_for_live_data?'okBox':'warningBox'}>{readiness.ready_for_live_data?'Ready for local journal data.':'Not yet cleared for real-money journal data. No trading action is blocked, but fix the items below first.'}</div>
    {readiness.warnings.length>0&&<ul className="safetyWarnings">{readiness.warnings.map(w=><li key={w}>{w}</li>)}</ul>}
    {selfTest&&<div className={selfTest.passed?'okBox':'warningBox'}><strong>{selfTest.passed?'Isolated beta self-test passed.':'Beta self-test failed.'}</strong><div className="selfTestSteps">{selfTest.steps.map((x,i)=><div key={`${i}-${x}`}>{x}</div>)}</div><small>Runs only in a temporary folder; it does not modify the live journal.</small></div>}
    <DemoDataTransferPanel/>
    <div className="panel"><h3>Validate existing backup</h3><p className="subtle">Read-only integrity check. This does not replace or modify your journal. You can also prepare a separate verified recovery copy without replacing the current journal.</p><button disabled={validating||staging} onClick={validateSelectedBackup}>{validating?"Validating…":"Select ZIP and validate backup"}</button> <button disabled={validating||staging} onClick={()=>void prepareRecovery()}>{staging?"Preparing…":"Prepare separate recovery copy"}</button>{validation&&<p role="status" aria-live="polite">{validation}</p>}</div>
    <details><summary><JournalIcon name="backup"/>Storage paths</summary><div className="pathList"><code>{readiness.database_path}</code><code>{readiness.attachments_path}</code><code>{readiness.backups_path}</code><code>{readiness.exports_path}</code></div></details>
  </div>;
}

function TechnicalReferences({entries}:{entries:Record<string,string|null|undefined>}){
  return <details className="guidedMore"><summary>Technical references</summary>{Object.entries(entries).map(([label,value])=><div key={label} className="recordIdentity"><b>{label}: </b><code style={{overflowWrap:'anywhere'}}>{value??'Not recorded'}</code></div>)}</details>;
}

function FieldHelp({id,value,text}:{id:string;value?:string|null;text?:{label?:string;help?:string}}){
  const def=FIELD_DEFINITION_BY_ID[id];
  const [open,setOpen]=useState(false);
  if(!def)return null;
  const label=text?.label?.trim()||def.label;
  const help=text?.help?.trim();
  const optionText=value?def.optionHelp?.[value]:undefined;
  return <span className="fieldHelpWrap">
    <button type="button" className="fieldHelpButton" aria-label={`Help for ${label}`} aria-expanded={open} title={help||def.helpShort} onClick={e=>{e.preventDefault();e.stopPropagation();setOpen(v=>!v)}}>?</button>
    {open&&<span className="fieldHelpPopover" role="dialog" aria-label={`${label} help`} onClick={e=>e.stopPropagation()}>
      <span className="fieldHelpHead"><b>{label}</b><button type="button" aria-label="Close help" onClick={()=>setOpen(false)}>×</button></span>
      {help&&<span>{help}</span>}
      <span>{def.helpShort}</span>
      {(['decision.quality','review.decisionQuality'].includes(id))&&def.optionHelp?<span className="fieldHelpOption">{Object.entries(def.optionHelp).map(([key,description])=><span key={key} style={{display:'block',marginBottom:4}}><b>{key}</b> — {description}</span>)}</span>:optionText&&<span className="fieldHelpOption"><b>{id==='plan.bias'?marketOutlookLabel(value):value?.replaceAll('_',' ')}</b> — {optionText}</span>}
      <span className="fieldHelpExample"><b>Example:</b> {def.helpExample}</span>
      {def.helpLong&&<details><summary><JournalIcon name="help"/>Learn more</summary><span>{def.helpLong}</span></details>}
    </span>}
  </span>;
}

function RequirementBadge({id,overrides}:{id:string;overrides:RequirementOverrides}){
  const label=requirementLabel(id,overrides);
  return <small className={label==='Optional'?'reqBadge optional':label==='Conditional'?'reqBadge conditional':'reqBadge required'}>{label}</small>;
}

function AppearanceManager({onClose,onInstruments,onSources,onRequirements,value,onSave}:{onClose:()=>void;onInstruments:()=>void;onSources:()=>void;onRequirements:()=>void;value:AppearancePreferences;onSave:(next:AppearancePreferences)=>Promise<void>}){
  const [draft,setDraft]=useState<AppearancePreferences>(value);
  const [msg,setMsg]=useState('');
  useEffect(()=>setDraft(value),[value]);

  async function patch<K extends keyof AppearancePreferences>(key:K,next:AppearancePreferences[K]){
    const updated={...draft,[key]:next};
    setDraft(updated);
    try{await onSave(updated);setMsg('Saved.');}catch(e){setMsg(String(e));}
  }
  async function reset(){
    setDraft(DEFAULT_APPEARANCE);
    try{await onSave(DEFAULT_APPEARANCE);setMsg('Appearance reset to defaults.');}catch(e){setMsg(String(e));}
  }

  return <div className="guideOverlay" onClick={onClose}><div className="guideCard sourceManagerCard appearanceManagerCard" onClick={e=>e.stopPropagation()}>
    <div className="panelTitle"><div><h2><JournalIcon name="appearance"/>Appearance</h2><p className="subtle">Comfort and readability only. These settings never change journal data.</p></div><div className="headerActions"><button onClick={onInstruments}>Instruments</button><button onClick={onSources}>Level sources</button><button onClick={onRequirements}>Field requirements</button><button onClick={onClose}>Close</button></div></div>
    {msg&&<p className="subtle">{msg}</p>}
    <section className="appearanceGroup visualModeSettings" aria-label="Visual display mode">
      <h3>Visual display mode</h3>
      <p className="subtle">Choose across the entire journal. Basic uses the standard journal design; only presentation changes, never saved trading records or workflow.</p>
      <div className="visualModeChoices" role="group" aria-label="Visual display mode">
        {(['BASIC','HIGHLIGHT','COLORFUL'] as const).map(mode=><button key={mode} type="button" aria-pressed={draft.visualMode===mode} className={'visualModeChoice visualModeChoice-'+mode.toLowerCase()+(draft.visualMode===mode?' selectedButton':'')} onClick={()=>patch('visualMode',mode)}>
          <span className="visualModeChoiceIcon" aria-hidden="true">{mode==='BASIC'?'▤':mode==='HIGHLIGHT'?'◆':'✦'}</span>
          <strong>{mode==='BASIC'?'Basic':mode==='HIGHLIGHT'?'Highlight':'Colorful'}</strong>
          <small>{mode==='BASIC'?'Standard journal':mode==='HIGHLIGHT'?'Balanced emphasis and clearer cards':'Vivid glass cards, colored information groups and luminous accents'}</small>
        </button>)}
      </div>
    </section>
    <div className="appearanceGrid">
      <section className="appearanceGroup"><h3>Theme</h3><p className="subtle">System follows Windows light/dark mode.</p><div className="appearanceChoices">{(['SYSTEM','LIGHT','DARK'] as const).map(x=><button key={x} className={draft.theme===x?'selectedButton':''} onClick={()=>patch('theme',x)}>{x[0]+x.slice(1).toLowerCase()}</button>)}</div></section>
      <section className="appearanceGroup"><h3>Font size</h3><div className="appearanceChoices">{(['COMPACT','DEFAULT','LARGE'] as const).map(x=><button key={x} className={draft.fontSize===x?'selectedButton':''} onClick={()=>patch('fontSize',x)}>{x==='DEFAULT'?'Default':x[0]+x.slice(1).toLowerCase()}</button>)}</div></section>
      <section className="appearanceGroup"><h3>Font family</h3><div className="appearanceChoices">{(['SYSTEM','SEGOE','SERIF'] as const).map(x=><button key={x} className={draft.fontFamily===x?'selectedButton':''} onClick={()=>patch('fontFamily',x)}>{x==='SEGOE'?'Segoe UI':x[0]+x.slice(1).toLowerCase()}</button>)}</div></section>
      <section className="appearanceGroup"><h3>Background tone</h3><div className="appearanceChoices">{(['NEUTRAL','COOL','WARM'] as const).map(x=><button key={x} className={draft.backgroundTone===x?'selectedButton':''} onClick={()=>patch('backgroundTone',x)}>{x[0]+x.slice(1).toLowerCase()}</button>)}</div></section>
      <section className="appearanceGroup"><h3>Accent color</h3><p className="subtle">Highlight navigation and selected controls. Default keeps the familiar appearance.</p><div className="appearanceChoices" role="group" aria-label="Accent color">{(['DEFAULT','BLUE','TEAL','PURPLE','AMBER'] as const).map(x=><button key={x} type="button" aria-pressed={draft.accent===x} className={draft.accent===x?'selectedButton':''} onClick={()=>patch('accent',x)}>{x[0]+x.slice(1).toLowerCase()}</button>)}</div></section>
    </div>
    <div className="appearancePreview"><b>Live preview</b><span>Readable text, form controls, panels and validation highlights update immediately.</span><label>Example field<input value="Sample journal text" readOnly/></label></div>
    <div className="rowActions"><button onClick={reset}><JournalIcon name="refresh"/>Reset appearance</button></div>
  </div></div>;
}

function focusRequiredCustomField(fieldId:string,ownerStage:CustomFieldOwnerStage,ownerId:string){
  const target=document.getElementById(customFieldFocusId(ownerStage,ownerId,fieldId));
  if(!target)return;
  openRequiredFieldDisclosures(target);
  if(!target.getClientRects().length)return;
  revealDestination(target,'center');
  target.querySelector<HTMLElement>('input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')?.focus({preventScroll:true});
}
type OwnerCustomFieldProps = {locked?:boolean;ownerId:string;ownerStage:CustomFieldOwnerStage;quickMode:boolean;presentation:CustomFieldPresentationMap;presentationReady:boolean;validationErrors:readonly string[];onSaved:(id:string)=>void;onDraftDirtyChange?:(key:string,dirty:boolean)=>void};

function useOwnerCustomSelections({ownerId,ownerStage,quickMode,presentation,presentationReady,validationErrors,onSaved,onDraftDirtyChange}:OwnerCustomFieldProps){
  const defaults=useFieldGuidance()?.defaults;
  const [fields,setFields]=useState<import('./services/localApi').CustomFieldDefinition[]>([]);
  const [options,setOptions]=useState<Record<string,import('./services/localApi').CustomFieldOption[]>>({});
  const [selected,setSelected]=useState<Record<string,string[]>>({});
  const [notice,setNotice]=useState('');
  const [original,setOriginal]=useState<Record<string,string[]>>({});
  const [persistedValid,setPersistedValid]=useState<Record<string,boolean>>({});
  const [historicalLabels,setHistoricalLabels]=useState<Record<string,string>>({});
  const [selectionHistory,setSelectionHistory]=useState<Record<string,import('./services/localApi').HistoricalCustomSelection[]>>({});
  const [historyError,setHistoryError]=useState<Record<string,string>>({});
  const [historyBusy,setHistoryBusy]=useState<string[]>([]);

  const [busy,setBusy]=useState(false);
  const busyRef=useRef(false);
  const [fieldFeedback,setFieldFeedback]=useState<Record<string,string>>({});
  const [localErrors,setLocalErrors]=useState<string[]>([]);
  const [uncertainWrites,setUncertainWrites]=useState<string[]>([]);
  useEffect(()=>{
    let live=true;
    setFields([]);setOptions({});setSelected({});setOriginal({});setPersistedValid({});setHistoricalLabels({});setSelectionHistory({});setHistoryError({});setHistoryBusy([]);setNotice('');setFieldFeedback({});setLocalErrors([]);setUncertainWrites([]);
    localApi.listCustomFieldDefinitions().then(async defs=>{
      const eligible=eligibleCustomFields(defs,ownerStage,'select');
      const pairs=await Promise.all(eligible.map(async f=>{
        const [opts,current]=await Promise.all([localApi.listCustomFieldOptions(f.field_id),localApi.currentCustomFieldSelection(ownerStage,ownerId,f.field_id)]);
        return {id:f.field_id,opts,value:current?.options.slice().sort((a,b)=>a.ordinal-b.ordinal).map(o=>o.option_id)||[],
          valid:isUsableCustomSelection(current,f.field_type as 'SINGLE_SELECT'|'MULTI_SELECT'),
          historical:current?.options.slice().sort((a,b)=>a.ordinal-b.ordinal).map(o=>o.label_at_selection).join(', ')||''};
      }));
      if(live){setFields(eligible);setOptions(Object.fromEntries(pairs.map(p=>[p.id,p.opts])));setSelected(Object.fromEntries(pairs.map(p=>[p.id,p.value])));setOriginal(Object.fromEntries(pairs.map(p=>[p.id,p.value])));setPersistedValid(Object.fromEntries(pairs.map(p=>[p.id,p.valid])));setHistoricalLabels(Object.fromEntries(pairs.map(p=>[p.id,p.historical])));}
    }).catch(e=>{if(live)setNotice('Custom fields unavailable: '+String(e));});
    return ()=>{live=false;};
  },[ownerId,ownerStage]);
  // Report only unsubmitted local changes for this exact owner. Keep immutable
  // historical selections untouched; switching Session must not silently lose them.
  useEffect(()=>{
    const key=customEditorKey('select',ownerStage,ownerId);
    const dirty=hasUnsubmittedCustomSelectionDraft(selected,original,fields.map(f=>f.field_id));
    onDraftDirtyChange?.(key,dirty||busy||uncertainWrites.length>0);
    return ()=>onDraftDirtyChange?.(key,false);
  },[selected,original,fields,ownerStage,ownerId,busy,uncertainWrites]);
  async function loadSelectionHistory(fieldId:string){
    if(historyBusy.includes(fieldId))return;
    setHistoryBusy(v=>[...v,fieldId]);
    setHistoryError(v=>({...v,[fieldId]:''}));
    try{
      const history=await localApi.listCustomFieldSelectionHistory(ownerStage,ownerId,fieldId);
      setSelectionHistory(v=>({...v,[fieldId]:history}));
    }catch(error){
      setHistoryError(v=>({...v,[fieldId]:'Historical selections unavailable: '+String(error)}));
    }finally{
      setHistoryBusy(v=>v.filter(id=>id!==fieldId));
    }
  }
  async function reloadSavedSelection(fieldId:string){
    if(busyRef.current)return;
    const field=fields.find(f=>f.field_id===fieldId);
    if(!field)return;
    busyRef.current=true;setBusy(true);onDraftDirtyChange?.(customEditorKey('select',ownerStage,ownerId),true);
    try{
      const current=await localApi.currentCustomFieldSelection(ownerStage,ownerId,fieldId);
      const restored=current?.options.slice().sort((a,b)=>a.ordinal-b.ordinal).map(o=>o.option_id)||[];
      setSelected(v=>({...v,[fieldId]:restored}));setOriginal(v=>({...v,[fieldId]:restored}));
      setPersistedValid(v=>({...v,[fieldId]:isUsableCustomSelection(current,field.field_type as 'SINGLE_SELECT'|'MULTI_SELECT')}));
      setHistoricalLabels(v=>({...v,[fieldId]:current?.options.slice().sort((a,b)=>a.ordinal-b.ordinal).map(o=>o.label_at_selection).join(', ')||''}));
      setUncertainWrites(v=>v.filter(id=>id!==fieldId));setLocalErrors(v=>v.filter(id=>id!==fieldId));
      setFieldFeedback(v=>({...v,[fieldId]:'Saved selection reloaded. Local draft discarded; no new event was written.'}));
    }catch(e){setFieldFeedback(v=>({...v,[fieldId]:'Reload failed; local draft and save lock retained. '+String(e)}));}
    finally{busyRef.current=false;setBusy(false);}
  }
  async function save(fieldId:string){
    if(busyRef.current||uncertainWrites.includes(fieldId))return;
    const values=selected[fieldId]||[];
    const available=options[fieldId]||[];
    const field=fields.find(f=>f.field_id===fieldId);
    if(!field||!validCustomSelectionDraft(field.field_type,values,available)){
      setLocalErrors(v=>v.includes(fieldId)?v:[...v,fieldId]);
      setFieldFeedback(v=>({...v,[fieldId]:'Select a valid set of distinct active options (exactly one for Single Select) before saving.'}));
      return;
    }
    if(persistedValid[fieldId]&&!hasUnsubmittedCustomSelectionDraft(selected,original,[fieldId])){setFieldFeedback(v=>({...v,[fieldId]:'No change to save.'}));return;}
    busyRef.current=true;setBusy(true);onDraftDirtyChange?.(customEditorKey('select',ownerStage,ownerId),true);setFieldFeedback(v=>({...v,[fieldId]:'Saving selection…'}));
    const request={event_id:crypto.randomUUID(),field_id:fieldId,owner_stage:ownerStage,owner_id:ownerId,option_ids:[...values]};
    let writeAttempted=false;
    try {
      writeAttempted=true;
      await localApi.recordCustomFieldSelection(request);
      const current=await localApi.currentCustomFieldSelection(ownerStage,ownerId,fieldId);
      if(!verifiedCustomSelectionEvent(request,current)||!isUsableCustomSelection(current,field.field_type as 'SINGLE_SELECT'|'MULTI_SELECT'))
        throw new Error('Stored event, option IDs, historical labels or selection cardinality did not match the submitted selection.');
      setOriginal(v=>({...v,[fieldId]:[...values]}));
      setPersistedValid(v=>({...v,[fieldId]:true}));
      setHistoricalLabels(v=>({...v,[fieldId]:current!.options.slice().sort((a,b)=>a.ordinal-b.ordinal).map(o=>o.label_at_selection).join(', ')}));
      onSaved(customFieldFocusId(ownerStage,ownerId,fieldId));
      setLocalErrors(v=>v.filter(x=>x!==fieldId));
      setFieldFeedback(v=>({...v,[fieldId]:'Selection saved and verified.'}));
      setNotice('Saved with historical option labels: '+current!.options.map(o=>o.label_at_selection).join(', '));
    }catch(e){
      if(writeAttempted)setUncertainWrites(v=>v.includes(fieldId)?v:[...v,fieldId]);
      setNotice('Selection write could not be verified: '+String(e));
      setFieldFeedback(v=>({...v,[fieldId]:'Save outcome uncertain. Use Reload saved answer to inspect the persisted selection without writing another event.'}));
    }
    finally{busyRef.current=false;setBusy(false);}
  }
  const visibleFields=safeVisibleCustomFields(fields,quickMode,presentation,presentationReady,id=>uncertainWrites.includes(id)||hasUnsubmittedCustomSelectionDraft(selected,original,[id]));
  const missing=visibleFields.filter(f=>f.required&&!persistedValid[f.field_id]);
  const entries=visibleFields.map(field=>{
      const values=selected[field.field_id]||[];
      const available=options[field.field_id]||[];
      const same=!hasUnsubmittedCustomSelectionDraft(selected,original,[field.field_id]);
      const suggested=defaults?.[field.field_id];
      const valid=(!same||!persistedValid[field.field_id])&&validCustomSelectionDraft(field.field_type,values,available);
      return {field, content:<div id={customFieldFocusId(ownerStage,ownerId,field.field_id)} key={field.field_id} className={'requirementGroup '+(validationErrors.includes(customFieldFocusId(ownerStage,ownerId,field.field_id))||localErrors.includes(field.field_id)?'validationFieldError':'')}>
        <b>{field.label}{field.required?' · Required':''}</b>{field.help_text&&<p className="subtle">{field.help_text}</p>}
        {historicalLabels[field.field_id]&&<p className="subtle" data-testid={'custom-selection-historical-'+field.field_id}>Saved historical selection labels: {historicalLabels[field.field_id]}. The current options shown below may have been renamed or deactivated since that event.</p>}
        {historicalLabels[field.field_id]&&<details className="guidedMore">
          <summary onClick={()=>{if(!selectionHistory[field.field_id]&&!historyBusy.includes(field.field_id))void loadSelectionHistory(field.field_id);}}>Read-only selection history (up to 100 recent events)</summary>
          <button type="button" disabled={historyBusy.includes(field.field_id)} onClick={()=>void loadSelectionHistory(field.field_id)}>{historyBusy.includes(field.field_id)?'Loading history…':'Refresh selection history'}</button>
          {historyError[field.field_id]&&<p role="alert">{historyError[field.field_id]}</p>}
          {(selectionHistory[field.field_id]||[]).map(event=><p key={event.event_id} className="subtle">
            {event.recorded_at} · {event.options.slice().sort((a,b)=>a.ordinal-b.ordinal).map(option=>option.label_at_selection).join(', ')}
          </p>)}
        </details>}
        {field.field_type==='SINGLE_SELECT'
          ? <select aria-label={field.label} disabled={busy||uncertainWrites.includes(field.field_id)} value={values[0]||''} onChange={e=>{setSelected(v=>({...v,[field.field_id]:e.target.value?[e.target.value]:[]}));setLocalErrors(v=>v.filter(x=>x!==field.field_id));setFieldFeedback(v=>({...v,[field.field_id]:''}));}}>
            <option value="">Select an option</option>
            {available.filter(o=>o.active||values.includes(o.option_id)).map(o=><option value={o.option_id} key={o.option_id}>{o.label}{o.active?'':' (inactive)'}</option>)}
          </select>
          : <div>{available.filter(o=>o.active||values.includes(o.option_id)).map(o=><label key={o.option_id}>
            <input type="checkbox" checked={values.includes(o.option_id)} disabled={busy||uncertainWrites.includes(field.field_id)||(!o.active&&!values.includes(o.option_id))}
              onChange={e=>{setSelected(v=>({...v,[field.field_id]:e.target.checked?[...values,o.option_id]:values.filter(id=>id!==o.option_id)}));setLocalErrors(v=>v.filter(x=>x!==field.field_id));setFieldFeedback(v=>({...v,[field.field_id]:''}));}}/>
            {o.label}{o.active?'':' (inactive)'}
          </label>)}</div>}
        {same&&!values.length&&!persistedValid[field.field_id]&&Array.isArray(suggested)&&validCustomSelectionDraft(field.field_type,suggested,available)&&
          <button type="button" disabled={busy||uncertainWrites.includes(field.field_id)} onClick={()=>setSelected(current=>({...current,[field.field_id]:[...suggested]}))}>Use default</button>}
        <button type="button" disabled={busy||uncertainWrites.includes(field.field_id)||(same&&values.length>0&&persistedValid[field.field_id])||!valid} aria-busy={busy} onClick={()=>save(field.field_id)}>{busy?'Saving…':'Save selection'}</button>
        {(uncertainWrites.includes(field.field_id)||!same)&&<button type="button" disabled={busy} onClick={()=>void reloadSavedSelection(field.field_id)}>Reload saved answer (discard local draft)</button>}
        {fieldFeedback[field.field_id]&&<small role="status" aria-live="polite">{fieldFeedback[field.field_id]}</small>}
      </div>};
  });
  return {entries,missing,message:notice};
}


function useOwnerTypedCustomFields({ownerId,ownerStage,quickMode,presentation,presentationReady,validationErrors,onSaved,onDraftDirtyChange}:OwnerCustomFieldProps){
  const defaults=useFieldGuidance()?.defaults;
  const [fields,setFields]=useState<import('./services/localApi').CustomFieldDefinition[]>([]);
  const [values,setValues]=useState<Record<string,string>>({});
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const busyRef=useRef(false);
  const [localErrors,setLocalErrors]=useState<string[]>([]);
  const [fieldFeedback,setFieldFeedback]=useState<Record<string,string>>({});
  const [original,setOriginal]=useState<Record<string,string>>({});
  const [persistedValid,setPersistedValid]=useState<Record<string,boolean>>({});
  const [uncertainWrites,setUncertainWrites]=useState<string[]>([]);
  useEffect(()=>{
    let current=true;
    setFields([]);setValues({});setOriginal({});setPersistedValid({});setMessage('');setLocalErrors([]);setFieldFeedback({});setUncertainWrites([]);
    localApi.listCustomFieldDefinitions().then(async all=>{
      const eligible=eligibleCustomFields(all,ownerStage,'typed');
      const entries=await Promise.all(eligible.map(async f=>{
        const value=await localApi.currentCustomFieldTypedValue(ownerStage,ownerId,f.field_id);
        const display=value?.value_type!==f.field_type ? '' : value?.value_type==='BOOLEAN' ? (value.boolean_value===true?'true':value.boolean_value===false?'false':'') :
          value?.value_type==='NUMBER' ? (value.number_value==null?'':String(value.number_value)) :
          value?.value_type==='DATE' ? (value.date_value||'') : (value?.text_value||'');
        return {id:f.field_id,display,valid:isUsableCustomTypedValue(f.field_type,value)};
      }));
      if(current){setFields(eligible);setValues(Object.fromEntries(entries.map(e=>[e.id,e.display])));setOriginal(Object.fromEntries(entries.map(e=>[e.id,e.display])));setPersistedValid(Object.fromEntries(entries.map(e=>[e.id,e.valid])));}
    }).catch(e=>{if(current)setMessage('Typed fields unavailable: '+String(e));});
    return ()=>{current=false;};
  },[ownerId,ownerStage]);
  useEffect(()=>{
    const key=customEditorKey('typed',ownerStage,ownerId);
    const dirty=hasUnsubmittedCustomTypedDraft(values,original,fields.map(f=>f.field_id));
    onDraftDirtyChange?.(key,dirty||busy||uncertainWrites.length>0);
    return ()=>onDraftDirtyChange?.(key,false);
  },[values,original,fields,ownerStage,ownerId,busy,uncertainWrites]);
  async function reloadSavedValue(field:import('./services/localApi').CustomFieldDefinition){
    if(busyRef.current)return;
    const id=field.field_id;
    busyRef.current=true;setBusy(true);onDraftDirtyChange?.(customEditorKey('typed',ownerStage,ownerId),true);
    try{
      const value=await localApi.currentCustomFieldTypedValue(ownerStage,ownerId,id);
      const restored=value?.value_type!==field.field_type?'':value?.value_type==='BOOLEAN'?(value.boolean_value===true?'true':value.boolean_value===false?'false':''):value?.value_type==='NUMBER'?(value.number_value==null?'':String(value.number_value)):value?.value_type==='DATE'?(value.date_value||''):(value?.text_value||'');
      setValues(v=>({...v,[id]:restored}));setOriginal(v=>({...v,[id]:restored}));
      setPersistedValid(v=>({...v,[id]:isUsableCustomTypedValue(field.field_type,value)}));
      setUncertainWrites(v=>v.filter(x=>x!==id));setLocalErrors(v=>v.filter(x=>x!==id));
      setFieldFeedback(v=>({...v,[id]:'Saved answer reloaded. Local draft discarded; no new event was written.'}));
    }catch(e){setFieldFeedback(v=>({...v,[id]:'Reload failed; local draft and save lock retained. '+String(e)}));}
    finally{busyRef.current=false;setBusy(false);}
  }
  async function save(field:import('./services/localApi').CustomFieldDefinition){
    if(busyRef.current||uncertainWrites.includes(field.field_id))return;
    const raw=values[field.field_id]??'';
    if(persistedValid[field.field_id]&&raw===original[field.field_id]&&raw.trim()){setFieldFeedback(v=>({...v,[field.field_id]:'No change to save.'}));return;}
    const number=field.field_type==='NUMBER'?Number(raw):null;
    if(!isValidCustomTypedDraft(field.field_type,raw)){
      setLocalErrors(v=>v.includes(field.field_id)?v:[...v,field.field_id]);
      setFieldFeedback(v=>({...v,[field.field_id]:'Enter a valid value before saving.'}));
      return;
    }
    busyRef.current=true;setBusy(true);onDraftDirtyChange?.(customEditorKey('typed',ownerStage,ownerId),true);setFieldFeedback(v=>({...v,[field.field_id]:'Saving value…'}));
    const request={
      event_id:crypto.randomUUID(),field_id:field.field_id,owner_stage:ownerStage,owner_id:ownerId,
      text_value:field.field_type==='TEXT'?raw:null,
      number_value:field.field_type==='NUMBER'?number:null,
      date_value:field.field_type==='DATE'?raw:null,
      boolean_value:field.field_type==='BOOLEAN'?raw==='true':null
    };
    let writeAttempted=false;
    try{
      writeAttempted=true;
      await localApi.recordCustomFieldTypedValue(request);
      const persisted=await localApi.currentCustomFieldTypedValue(ownerStage,ownerId,field.field_id);
      if(!verifiedCustomTypedEvent(request,persisted))
        throw new Error('Saved event identity or typed value differed from the requested value.');
      setOriginal(v=>({...v,[field.field_id]:raw}));
      setPersistedValid(v=>({...v,[field.field_id]:true}));
      onSaved(customFieldFocusId(ownerStage,ownerId,field.field_id));
      setLocalErrors(v=>v.filter(x=>x!==field.field_id));
      setFieldFeedback(v=>({...v,[field.field_id]:'Value saved and verified.'}));
      setMessage(field.label+' saved and verified; earlier values remain in history.');
    }catch(e){
      if(writeAttempted)setUncertainWrites(v=>v.includes(field.field_id)?v:[...v,field.field_id]);
      setMessage('Custom value write could not be verified: '+String(e));
      setFieldFeedback(v=>({...v,[field.field_id]:'Save outcome uncertain. Use Reload saved answer to inspect the persisted value without writing another event.'}));
    }
    finally{busyRef.current=false;setBusy(false);}
  }
  const visibleFields=safeVisibleCustomFields(fields,quickMode,presentation,presentationReady,id=>uncertainWrites.includes(id)||hasUnsubmittedCustomTypedDraft(values,original,[id]));
  const missing=visibleFields.filter(f=>f.required&&!persistedValid[f.field_id]);
  const entries=visibleFields.map(f=>{const suggested=defaults?.[f.field_id];return {field:f, content:<div id={customFieldFocusId(ownerStage,ownerId,f.field_id)} className={'requirementGroup '+(validationErrors.includes(customFieldFocusId(ownerStage,ownerId,f.field_id))||localErrors.includes(f.field_id)?'validationFieldError':'')} key={f.field_id}>
      <label>{f.label}{f.required?' · Required':''}
        {f.field_type==='BOOLEAN'
          ?<select disabled={busy||uncertainWrites.includes(f.field_id)} value={values[f.field_id]??''} onChange={e=>{setValues(v=>({...v,[f.field_id]:e.target.value}));setLocalErrors(v=>v.filter(x=>x!==f.field_id));setFieldFeedback(v=>({...v,[f.field_id]:''}));}}><option value="">Choose</option><option value="true">Yes</option><option value="false">No</option></select>
          :<input disabled={busy||uncertainWrites.includes(f.field_id)} type={f.field_type==='DATE'?'date':f.field_type==='NUMBER'?'number':'text'} maxLength={f.field_type==='TEXT'?4000:undefined} value={values[f.field_id]??''} onChange={e=>{setValues(v=>({...v,[f.field_id]:e.target.value}));setLocalErrors(v=>v.filter(x=>x!==f.field_id));setFieldFeedback(v=>({...v,[f.field_id]:''}));}}/>}
      </label>
      {f.help_text&&<p className="subtle">{f.help_text}</p>}
      {!values[f.field_id]&&!original[f.field_id]&&!persistedValid[f.field_id]&&typeof suggested==='string'&&isValidCustomTypedDraft(f.field_type,suggested)&&
        <button type="button" disabled={busy||uncertainWrites.includes(f.field_id)} onClick={()=>setValues(current=>({...current,[f.field_id]:suggested}))}>Use default</button>}
      <button type="button" disabled={busy||uncertainWrites.includes(f.field_id)||((values[f.field_id]??'').trim()!==''&&(values[f.field_id]??'')===(original[f.field_id]??'')&&persistedValid[f.field_id])} aria-busy={busy} onClick={()=>save(f)}>{busy?'Saving…':'Save value'}</button>
      {(uncertainWrites.includes(f.field_id)||(values[f.field_id]??'')!==(original[f.field_id]??''))&&<button type="button" disabled={busy} onClick={()=>void reloadSavedValue(f)}>Reload saved answer (discard local draft)</button>}
      {fieldFeedback[f.field_id]&&<small role="status" aria-live="polite">{fieldFeedback[f.field_id]}</small>}
    </div>};});
  return {entries,missing,message};
}


const CUSTOM_STAGE_LABELS: Record<CustomFieldOwnerStage,string> = {
  session:'Session',
  'premarket-plan':'Pre-market plan',
  candidate:'Candidate',
  zone:'Zone',
  trade:'Trade',
  'post-trade-review':'Post-trade review',
  'session-review':'Session review',
};

function OwnerCustomFields(props:OwnerCustomFieldProps){
  const choices=useOwnerCustomSelections(props);
  const typed=useOwnerTypedCustomFields(props);
  const entries=orderCustomFieldEntries([...choices.entries,...typed.entries]);
  const missingIds=new Set([...choices.missing,...typed.missing].map(field=>field.field_id));
  const missing=entries.filter(({field})=>missingIds.has(field.field_id));
  const {ownerStage,ownerId,presentationReady,quickMode,validationErrors}=props;
  if(!entries.length&&!choices.message&&!typed.message)return <StagePrompt stage={ownerStage}/>;
  const needsAttention=entries.some(({field})=>validationErrors.includes(customFieldFocusId(ownerStage,ownerId,field.field_id)));
  const showRequired=(!presentationReady&&entries.some(({field})=>field.required))||(quickMode&&missing.length>0);
  return <><StagePrompt stage={ownerStage}/><details className="guidedMore" data-field-group={ownerStage} open={showRequired||needsAttention}>
    <summary>{CUSTOM_STAGE_LABELS[ownerStage]} custom fields {missing.length>0?`· ${missing.length} required missing`:''}</summary>
    {!presentationReady&&<p role="status" className="warningBox">Custom Field display preferences are unavailable. Required fields and unfinished answers are still available.</p>}
    <p className="subtle">Save required answers before completing this stage.</p>
    {missing.length>0&&<div role="status" className="subtle">Required, not saved: {missing.map(({field})=>
      <button type="button" key={field.field_id} onClick={()=>focusRequiredCustomField(field.field_id,ownerStage,ownerId)}>{field.label}</button>
    )}</div>}
    <fieldset disabled={props.locked} style={{border:0,padding:0,margin:0,minWidth:0}}>{entries.map(({content})=>content)}</fieldset>
    {choices.message&&<p role="status" className="subtle">{choices.message}</p>}
    {typed.message&&<p role="status" className="subtle">{typed.message}</p>}
  </details></>;
}

/** Completed reviews must remain readable without permitting a new custom value event.
 * Always retrieve persisted owner-scoped values, including retired definitions and stored
 * historical option labels. This is intentionally not a correction/edit interface. */
function CompletedCustomFieldAnswers({ownerId,scope}:{ownerId:string;scope:'trade'|'session'|'plan'}){
  const [rows,setRows]=useState<ReadOnlyCustomRow[]>([]);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let live=true;
    setLoading(true);setError('');setRows([]);
    const stages:readonly CustomFieldOwnerStage[]=scope==='trade'?['trade','post-trade-review']:scope==='plan'?['session','premarket-plan']:['session-review'];
    localApi.listCustomFieldDefinitions().then(async definitions=>{
      const eligible=definitions.filter(f=>stages.includes(f.stage as CustomFieldOwnerStage));
      const items=await Promise.all(eligible.map(async field=>{
        const selected=field.field_type==='SINGLE_SELECT'||field.field_type==='MULTI_SELECT';
        const [typed,selection]=await Promise.all([
          selected?Promise.resolve(null):localApi.currentCustomFieldTypedValue(field.stage,ownerId,field.field_id),
          selected?localApi.currentCustomFieldSelection(field.stage,ownerId,field.field_id):Promise.resolve(null),
        ]);
        return readOnlyCustomRow(field,typed,selection);
      }));
      if(live)setRows(orderedReadOnlyCustomRows(items.filter((row):row is ReadOnlyCustomRow=>row!==null)));
    }).catch(e=>{if(live)setError('Saved custom answers unavailable: '+String(e));})
      .finally(()=>{if(live)setLoading(false);});
    return ()=>{live=false;};
  },[ownerId,scope]);
  if(!rows.length&&!error&&!loading)return null;
  return <details className="guidedMore" data-field-group={scope==='trade'?'post-trade-review':scope==='plan'?'premarket-plan':'session-review'}>
    <summary><JournalIcon name="save"/>Saved custom answers (read-only){rows.length?' · '+rows.length:''}</summary>
    {loading&&<p className="subtle">Reading saved answers…</p>}
    {error&&<p role="status" className="subtle">{error}</p>}
    {rows.map(row=><div key={row.stage+':'+row.id} className="requirementGroup">
      <strong>{row.label}</strong> {row.retired&&<small>(field now inactive)</small>}
      <p>{row.display}</p>
    </div>)}
  </details>;
}

function CustomFieldDiscovery({presentation,onPresentationChanged,onAdminLockChanged}:{presentation:CustomFieldPresentationMap;onPresentationChanged:()=>Promise<void>;onAdminLockChanged:(locked:boolean)=>void}){
  const [fields,setFields]=useState<import('./services/localApi').CustomFieldDefinition[]>([]);
  const [options,setOptions]=useState<Record<string,import('./services/localApi').CustomFieldOption[]>>({});
  const [notice,setNotice]=useState('Refresh to load definitions. Changes require an existing schema v9 database.');
  const [createFeedback,setCreateFeedback]=useState<{kind:'working'|'success'|'error';message:string}|null>(null);
  const [busy,setBusy]=useState(false);
  const customAdminBusyRef=useRef(false);
  const [uncertainAdmin,setUncertainAdmin]=useState(false);
  const uncertainAdminRef=useRef(false);
  function beginAdmin(){customAdminBusyRef.current=true;onAdminLockChanged(true);setBusy(true);}
  function finishAdmin(){customAdminBusyRef.current=false;setBusy(false);onAdminLockChanged(uncertainAdminRef.current);}
  const [filter,setFilter]=useState('');
  const [showInactive,setShowInactive]=useState(false);
  const [newField,setNewField]=useState({label:'',stage:'session',field_type:'SINGLE_SELECT',help_text:''});
  const [newOption,setNewOption]=useState<Record<string,string>>({});
  const [optionExpanded,setOptionExpanded]=useState<Record<string,boolean>>({});
  const [optionFeedback,setOptionFeedback]=useState<Record<string,{kind:'working'|'success'|'error';message:string}>>({});
  function optionNotice(id:string,kind:'working'|'success'|'error',message:string){setOptionFeedback(v=>({...v,[id]:{kind,message}}));}
  async function toggleOptionList(id:string){if(customAdminBusyRef.current||uncertainAdminRef.current)return;if(optionExpanded[id]){setOptionExpanded(v=>({...v,[id]:false}));return;}beginAdmin();setOptionExpanded(v=>({...v,[id]:true}));optionNotice(id,'working','Reading saved options…');try{const saved=await localApi.listCustomFieldOptions(id);setOptions(v=>({...v,[id]:saved}));optionNotice(id,'success',saved.length+' saved option(s) · '+saved.filter(o=>o.active).length+' active.');}catch(e){optionNotice(id,'error','Options could not be refreshed: '+String(e));}finally{finishAdmin();}}
  const [renameFieldDraft,setRenameFieldDraft]=useState<Record<string,string>>({});
  const [fieldHelpDraft,setFieldHelpDraft]=useState<Record<string,string>>({});
  const fieldTextOpeningRef=useRef<Record<string,CustomFieldTextSnapshot>>({});
  const [renameOptionDraft,setRenameOptionDraft]=useState<Record<string,string>>({});
  const [cleanupPreflight,setCleanupPreflight]=useState<import('./services/localApi').CustomFieldCleanupPreflight|null>(null);
  const [cleanupConfirmText,setCleanupConfirmText]=useState('');
  const visibleFields=fields.filter(field=>(showInactive||field.active)&&
    [field.label,field.field_id,field.stage,field.field_type].some(value=>value.toLowerCase().includes(filter.toLowerCase().trim())));
  async function refresh(){
    if(customAdminBusyRef.current)return;
    beginAdmin();
    try{
      const definitions=await localApi.listCustomFieldDefinitions();
      const currentOptionGroups=optionBearingFieldIds(definitions);
      const refreshed=await Promise.all(currentOptionGroups.map(async id=>
        [id,await localApi.listCustomFieldOptions(id)] as const));
      await onPresentationChanged();
      setFields(definitions);setOptions(Object.fromEntries(refreshed));
      uncertainAdminRef.current=false;setUncertainAdmin(false);
      setNotice('Definitions and displayed options reloaded from saved data. Confirm the expected state before continuing.');
    }catch(e){setNotice('Refresh unsuccessful: '+String(e)+' — changes remain blocked until successfully reloaded.');}
    finally{finishAdmin();}
  }
  async function runChange(action:()=>Promise<void>,verify?:()=>Promise<boolean>,refreshOptionsFor?:string,onVerified?:()=>void,onFailed?:(message:string)=>void){
    if(customAdminBusyRef.current||uncertainAdminRef.current)return;
    beginAdmin();setNotice('Saving custom field settings…');
    let attempted=false;
    try{
      attempted=true;
      await action();
      const updated=await localApi.listCustomFieldDefinitions();
      // Never equate successful IPC return with verified custom-field persistence.
      const verified=verify?await verify():false;
      setFields(updated);
      if(refreshOptionsFor){
        const updatedOptions=await localApi.listCustomFieldOptions(refreshOptionsFor);
        setOptions(v=>({...v,[refreshOptionsFor]:updatedOptions}));
      }
      if(verified){await onPresentationChanged();onVerified?.();}
      else{uncertainAdminRef.current=true;setUncertainAdmin(true);onFailed?.('Creation could not be verified. Refresh and inspect before retrying.');}
      setNotice(verified
        ?'Custom field change saved and verified. Previously recorded events remain unchanged.'
        :'Save outcome uncertain: further custom-field changes are blocked. Refresh saved definitions/options, then inspect before repeating.');
    }catch(e){
      const validation=isPreWriteCustomAdminValidation(e);
      if(attempted&&!validation){uncertainAdminRef.current=true;setUncertainAdmin(true);}
      const feedback=validation?e.message:(attempted?'Save outcome uncertain; edits blocked until Refresh and inspection: ':'Change not performed: ')+String(e);
      setNotice(feedback);onFailed?.(feedback);
    }finally{finishAdmin();}
  }
  async function moveOption(fieldId:string,optionId:string,direction:-1|1){
    if(customAdminBusyRef.current||uncertainAdminRef.current)return;
    beginAdmin();
    try{
      const original=await localApi.listCustomFieldOptions(fieldId);
      const before=original.map(o=>o.option_id);
      if(!before.includes(optionId)||before.indexOf(optionId)+direction<0||before.indexOf(optionId)+direction>=before.length)
        throw new Error('Move is not valid for current saved option order.');
      await localApi.moveCustomFieldOption(fieldId,optionId,direction);
      const [defs,opts]=await Promise.all([
        localApi.listCustomFieldDefinitions(),localApi.listCustomFieldOptions(fieldId),
      ]);
      setFields(defs);setOptions(v=>({...v,[fieldId]:opts}));
      const confirmed=verifiedAdjacentMove(before,opts.map(o=>o.option_id),optionId,direction);
      if(!confirmed){uncertainAdminRef.current=true;setUncertainAdmin(true);}
      else await onPresentationChanged();
      setNotice(confirmed
        ?'Option order saved and independently verified. Historical selection labels are unchanged.'
        :'Option order could not be verified. Changes are blocked until Refresh and inspection.');
    }catch(e){uncertainAdminRef.current=true;setUncertainAdmin(true);setNotice('Option order uncertain; changes are blocked until Refresh and inspection: '+String(e));}
    finally{finishAdmin();}
  }
  async function setPresentation(field:import('./services/localApi').CustomFieldDefinition,property:'visible'|'placement'){
    if(customAdminBusyRef.current||uncertainAdminRef.current||!canEditCustomFieldPresentation(field))return;
    const next=compactCustomPresentation(nextCustomPresentation(field,presentation,property),fields);
    beginAdmin();
    let attempted=false;
    try{
      attempted=true;
      await localApi.saveCustomFieldPresentation(next);
      const actual=await localApi.getCustomFieldPresentation();
      if(JSON.stringify(Object.entries(actual).sort())!==JSON.stringify(Object.entries(next).sort()))
        throw Error('Custom Fields presentation read-back does not match requested settings');
      await onPresentationChanged();
      setNotice('Custom Field visibility and Quick/Detailed placement saved and independently verified. Existing values remain unchanged.');
    }catch(e){
      if(attempted){uncertainAdminRef.current=true;setUncertainAdmin(true);}
      setNotice('Custom Field presentation result not verified: '+String(e)+'. Refresh and inspect settings before retrying.');
    }finally{finishAdmin();}
  }
  function newId(){return crypto.randomUUID();}
  return <details className="guidedMore"><summary><JournalIcon name="settings"/>Custom Fields & Options — management (beta)</summary>
    <p className="subtle">Changes affect field definitions and future selections, not old values. Schema v9 is required. Use a DEMO journal for testing this beta.</p>
    <button type="button" disabled={customAdminRefreshDisabled(busy)} onClick={refresh}>Refresh custom fields</button>
    {uncertainAdmin&&<p role="alert" className="warningBox">A previous custom-field operation was not verified. Create, edit, reorder and cleanup actions are locked until Refresh succeeds. Review the returned saved values before taking another action.</p>}
    <p className="subtle" role="status">{notice}</p>
    <div className="requirementGroup">
      <h3>Create custom field</h3>
      <p className="subtle">New fields can be created in the supported stages listed below, including Session Review. Choose Trade for custom answers recorded during trade execution and management. Legacy Execution definitions remain available for historical review; they are not a separate new capture stage. Existing definitions and values are retained.</p>
      <label>Label<input value={newField.label} maxLength={240} onChange={e=>setNewField(v=>({...v,label:e.target.value}))}/></label>
      <label>Stage<select value={newField.stage} onChange={e=>setNewField(v=>({...v,stage:e.target.value}))}>{CAPTURABLE_CUSTOM_FIELD_STAGES.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
      <label>Type<select value={newField.field_type} onChange={e=>setNewField(v=>({...v,field_type:e.target.value}))}>{['TEXT','NUMBER','DATE','BOOLEAN','SINGLE_SELECT','MULTI_SELECT'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Help text<input value={newField.help_text} maxLength={240} onChange={e=>setNewField(v=>({...v,help_text:e.target.value}))}/></label>
      <button type="button" disabled={customAdminEditDisabled(busy,uncertainAdmin)||!newField.label.trim()||!canCaptureCustomFieldStage(newField.stage)} onClick={()=>{
        const id=newId(),snapshot={...newField};
        setCreateFeedback({kind:'working',message:'Creating '+snapshot.label+'…'});
        let savedOrder:number|undefined;
        void runChange(async()=>{
          if(!canCaptureCustomFieldStage(snapshot.stage))throw Error('Stage has no supported capture editor');
          const current=await localApi.listCustomFieldDefinitions();
          const siblings=current.filter(f=>f.stage===snapshot.stage);
          if(!isUniqueActiveCustomLabel(snapshot.label,siblings.map(f=>({id:f.field_id,label:f.label,active:f.active}))))
            throw new CustomAdminValidationError('An active custom field with the same label already exists in this stage.');
          savedOrder=nextCustomDisplayOrder(siblings);
          const input={field_id:id,...snapshot,required:false,display_order:savedOrder};
          validateNewCustomFieldDefinition(input);
          await localApi.createCustomFieldDefinition(input);
        },async()=>{const current=(await localApi.listCustomFieldDefinitions()).find(f=>f.field_id===id);
          return !!current&&current.active&&isSavedCustomFieldLabel(snapshot.label,current.label)&&current.stage===snapshot.stage&&current.field_type===snapshot.field_type
            &&current.help_text===snapshot.help_text&&!current.required&&current.display_order===savedOrder;
        },undefined,()=>{setNewField(v=>({...v,label:'',help_text:''}));setCreateFeedback({kind:'success',message:'Field '+snapshot.label+' created and verified in '+snapshot.stage+'.'});},message=>setCreateFeedback({kind:'error',message}));
      }}>Create field</button>
      {createFeedback&&<p className={createFeedback.kind==='error'?'warningBox':'customCreateFeedback'} role={createFeedback.kind==='error'?'alert':'status'}>{createFeedback.message}</p>}
    </div>
    <label>Search fields<input type="search" value={filter} onChange={e=>setFilter(e.target.value)}/></label>
    <label><input type="checkbox" checked={showInactive} onChange={e=>setShowInactive(e.target.checked)}/> Show inactive</label>
    {visibleFields.map(field=><div className="requirementGroup" key={field.field_id}>
      <b>{field.label}</b> <small>({field.field_type} · {field.stage} · {field.active?'Active':'Inactive'})</small>
      <span className="rowActions">
        <button type="button" disabled={busy||uncertainAdmin||fields.filter(f=>f.stage===field.stage).findIndex(f=>f.field_id===field.field_id)===0} onClick={()=>{
          const before=fields.filter(f=>f.stage===field.stage).map(f=>f.field_id);
          void runChange(()=>localApi.moveCustomField(field.field_id,-1),
            async()=>verifiedAdjacentMove(before,(await localApi.listCustomFieldDefinitions()).filter(f=>f.stage===field.stage).map(f=>f.field_id),field.field_id,-1));
        }} aria-label={'Move field '+field.label+' earlier'}>↑ Earlier</button>
        <button type="button" disabled={busy||uncertainAdmin||fields.filter(f=>f.stage===field.stage).findIndex(f=>f.field_id===field.field_id)===fields.filter(f=>f.stage===field.stage).length-1} onClick={()=>{
          const before=fields.filter(f=>f.stage===field.stage).map(f=>f.field_id);
          void runChange(()=>localApi.moveCustomField(field.field_id,1),
            async()=>verifiedAdjacentMove(before,(await localApi.listCustomFieldDefinitions()).filter(f=>f.stage===field.stage).map(f=>f.field_id),field.field_id,1));
        }} aria-label={'Move field '+field.label+' later'}>↓ Later</button>
      </span>
      {canCaptureCustomFieldStage(field.stage)?<div className="rowActions"><label><input type="checkbox" checked={effectiveCustomPresentation(field,presentation).visible} disabled={busy||uncertainAdmin||!canEditCustomFieldPresentation(field)} onChange={()=>void setPresentation(field,'visible')}/> Show custom field</label><label>Quick/Detailed <select value={effectiveCustomPresentation(field,presentation).placement} disabled={busy||uncertainAdmin||!canEditCustomFieldPresentation(field)} onChange={()=>void setPresentation(field,'placement')}><option value="QUICK_AND_DETAILED">Quick + Detailed</option><option value="DETAILED_ONLY">Detailed only</option></select></label>{field.required&&<small>Required fields always appear in both modes.</small>}</div> : <p className="subtle">Historical stage — capture display settings are unavailable. Saved values and preferences are retained.</p>}
      <p className="subtle">ID: {field.field_id} · {field.help_text||'No help text'} · {field.required?'Required':'Optional'}{!canCaptureCustomFieldStage(field.stage)?' · No capture editor for this legacy stage; cannot newly require it':''}</p>
      <label><input type="checkbox" checked={field.required} disabled={busy||uncertainAdmin||!field.active||(!field.required&&!canCaptureCustomFieldStage(field.stage))} onChange={e=>{if(e.target.checked&&!canCaptureCustomFieldStage(field.stage)){setNotice('Cannot require an unsupported capture stage.');return;}const wanted=e.target.checked;void runChange(
        async()=>{
          // Native requires a live choice before a select definition can become Required.
          // Verify the current persisted options, not a potentially stale UI cache.
          if(wanted&&(field.field_type==='SINGLE_SELECT'||field.field_type==='MULTI_SELECT')){
            const savedOptions=await localApi.listCustomFieldOptions(field.field_id);
            setOptions(v=>({...v,[field.field_id]:savedOptions}));
            assertSelectCanBecomeRequired(field.field_type,wanted,savedOptions);
          }
          await localApi.editCustomFieldDefinition(field.field_id,field.label,field.help_text,wanted,field.active,field.display_order);
        },
        async()=>{const current=(await localApi.listCustomFieldDefinitions()).find(f=>f.field_id===field.field_id);return !!current&&current.required===wanted&&current.active===field.active;}
      );}}/> Required at this stage</label>
      <button type="button" disabled={busy||uncertainAdmin||(!field.active&&field.required&&!canCaptureCustomFieldStage(field.stage))} onClick={()=>{const wanted=!field.active;void runChange(
        async()=>{
          if(wanted){
            const defs=await localApi.listCustomFieldDefinitions();
            if(!isUniqueActiveCustomLabel(field.label,defs.filter(f=>f.stage===field.stage).map(f=>({id:f.field_id,label:f.label,active:f.active})),field.field_id))
              throw new CustomAdminValidationError('An active field in this stage already uses this label; rename before reactivating.');
          }
          await localApi.editCustomFieldDefinition(field.field_id,field.label,field.help_text,field.required,wanted,field.display_order);
        },
        async()=>{const current=(await localApi.listCustomFieldDefinitions()).find(f=>f.field_id===field.field_id);return !!current&&current.active===wanted&&current.required===field.required;}
      );}}>{field.active?'Deactivate':'Reactivate'}</button>
      <button type="button" disabled={busy||uncertainAdmin} onClick={async()=>{
        if(customAdminBusyRef.current||uncertainAdminRef.current)return;
        beginAdmin();
        setCleanupPreflight(null);setCleanupConfirmText('');
        try{
          const report=await localApi.customFieldCleanupPreflight(field.field_id);
          if(!report.eligible_unused_definition){
            setNotice('Controlled cleanup BLOCKED for '+report.label+': '+report.event_count+' events and '+report.snapshot_count+' snapshots. Saved history must remain intact; deactivate instead.');
          }else if(report.event_count!==0||report.snapshot_count!==0){
            setNotice('Cleanup BLOCKED: expected unused definition, but historical events/snapshots were found.');
          }else{
            setCleanupPreflight(report);
            setNotice('Cleanup preflight passed for an unused definition only. Review the details and type DELETE to approve a new checked operation.');
          }
        }catch(e){setNotice('Cleanup preflight unavailable: '+String(e));}
        finally{finishAdmin();}
      }}>Controlled cleanup</button>
      {cleanupPreflight?.field_id===field.field_id&&<div className="requirementGroup" role="group" aria-label={'Permanent cleanup confirmation for '+field.label}>
        <strong>Permanent deletion: unused custom field and its options</strong>
        <p className="subtle">Field: {cleanupPreflight.label} · ID: {cleanupPreflight.field_id} · Stage: {cleanupPreflight.stage}. Options: {cleanupPreflight.option_count}; historical events: {cleanupPreflight.event_count}; snapshots: {cleanupPreflight.snapshot_count}. The backend must perform and validate its safety backup before deletion. This operation cannot be undone in the journal.</p>
        <label>Type DELETE to authorize this specific field cleanup
          <input autoComplete="off" value={cleanupConfirmText} onChange={e=>setCleanupConfirmText(e.target.value)} />
        </label>
        <div className="rowActions">
          <button type="button" disabled={busy} onClick={()=>{setCleanupPreflight(null);setCleanupConfirmText('');setNotice('Controlled cleanup cancelled; no data was deleted.');}}>Cancel</button>
          <button type="button" disabled={busy||uncertainAdmin||cleanupConfirmText!=='DELETE'} onClick={async()=>{
            if(customAdminBusyRef.current||uncertainAdminRef.current||cleanupConfirmText!=='DELETE')return;
            const snapshot=cleanupPreflight;
            if(!snapshot)return;
            beginAdmin();
            setCleanupPreflight(null);setCleanupConfirmText('');
            let attempted=false;
            try{
              const latest=await localApi.customFieldCleanupPreflight(snapshot.field_id);
              if(!latest.eligible_unused_definition||latest.event_count!==0||latest.snapshot_count!==0
                ||latest.field_id!==snapshot.field_id||latest.option_count!==snapshot.option_count
                ||latest.stage!==snapshot.stage||latest.label!==snapshot.label){
                setNotice('Cleanup cancelled: the independent preflight changed or historical data exists. No deletion request was sent.');
                return;
              }
              attempted=true;
              const backupPath=await localApi.cleanupUnusedCustomField(snapshot.field_id,'DELETE');
              const current=await localApi.listCustomFieldDefinitions();
              if(current.some(item=>item.field_id===snapshot.field_id))
                throw new Error('Cleanup returned but definition still exists; inspect storage before retrying.');
              setFields(current);
              setOptions(v=>{const next={...v};delete next[snapshot.field_id];return next;});
              await onPresentationChanged();
              setNotice('Cleanup confirmed for unused field '+snapshot.label+'. Backend reported safety backup: '+backupPath);
            }catch(e){
              if(attempted){uncertainAdminRef.current=true;setUncertainAdmin(true);}
              setNotice('Controlled cleanup not confirmed. Do not retry before reloading saved records and inspecting the backup: '+String(e));
            }finally{finishAdmin();}
          }}>Confirm permanent cleanup</button>
        </div>
      </div>}
      <button type="button" disabled={busy||uncertainAdmin} onClick={()=>{if(!fieldTextOpeningRef.current[field.field_id])fieldTextOpeningRef.current[field.field_id]={field_id:field.field_id,label:field.label,help_text:field.help_text};setRenameFieldDraft(v=>({...v,[field.field_id]:v[field.field_id]??field.label}));setFieldHelpDraft(v=>({...v,[field.field_id]:v[field.field_id]??field.help_text}));}}>Edit label and help</button>
      {renameFieldDraft[field.field_id]!==undefined&&<div className="rowActions">
        <label>New field label <input maxLength={240} value={renameFieldDraft[field.field_id]}
          onChange={e=>setRenameFieldDraft(v=>({...v,[field.field_id]:e.target.value}))}/></label>
        <label>Contextual help <input maxLength={240} value={fieldHelpDraft[field.field_id]??field.help_text} onChange={e=>setFieldHelpDraft(v=>({...v,[field.field_id]:e.target.value}))}/></label>
        <button type="button" disabled={busy||uncertainAdmin||!renameFieldDraft[field.field_id].trim()} onClick={()=>{
          const label=renameFieldDraft[field.field_id].trim();
          const help=fieldHelpDraft[field.field_id]??field.help_text;
          let expected:import('./services/localApi').CustomFieldDefinition|undefined;
          void runChange(
            async()=>{
              const current=await localApi.listCustomFieldDefinitions();
              if(!isUniqueActiveCustomLabel(label,current.filter(f=>f.stage===field.stage).map(f=>({id:f.field_id,label:f.label,active:f.active})),field.field_id))
                throw new CustomAdminValidationError('Another active field in this stage already uses this label.');
              const latest=current.find(f=>f.field_id===field.field_id);
              if(!latest)throw new CustomAdminValidationError('Field no longer exists; refresh definitions.');
              assertCustomFieldTextUnchanged(fieldTextOpeningRef.current[field.field_id],latest);
              expected={...latest,label,help_text:help};
              validateNewCustomFieldDefinition({...latest,label,help_text:help});
              await localApi.editCustomFieldDefinition(latest.field_id,label,help,latest.required,latest.active,latest.display_order);
            },
            async()=>{const current=(await localApi.listCustomFieldDefinitions()).find(f=>f.field_id===field.field_id);return !!expected&&customFieldTextReadbackMatches(expected,current);},
            undefined,
            ()=>{delete fieldTextOpeningRef.current[field.field_id];setRenameFieldDraft(v=>{const next={...v};delete next[field.field_id];return next;});setFieldHelpDraft(v=>{const next={...v};delete next[field.field_id];return next;});}
          );
        }}>Save label and help</button>
        <button type="button" disabled={busy||uncertainAdmin} onClick={()=>{delete fieldTextOpeningRef.current[field.field_id];setRenameFieldDraft(v=>{const next={...v};delete next[field.field_id];return next;});setFieldHelpDraft(v=>{const next={...v};delete next[field.field_id];return next;});}}>Cancel</button>
      </div>}
      {['SINGLE_SELECT','MULTI_SELECT'].includes(field.field_type)&&<>
        <p className="subtle">Step 1: Create this optional select field. Step 2: Add at least one active option below. Step 3: Mark Required if needed. Existing saved selections retain their historical option labels.</p>
        {field.required&&!(options[field.field_id]||[]).some(option=>option.active)&&<p role="status" className="warningBox">This Required select field has no loaded active option. Refresh options and verify before completing this stage.</p>}
        <button type="button" aria-expanded={!!optionExpanded[field.field_id]} aria-controls={"custom-options-"+field.field_id} disabled={busy||uncertainAdmin} onClick={()=>void toggleOptionList(field.field_id)}><JournalIcon name="checklist"/>{optionExpanded[field.field_id]?"Hide options":"View options"} · {options[field.field_id]?.length??0}</button>
        <label>New option<input aria-describedby={"option-feedback-"+field.field_id} value={newOption[field.field_id]||''} onChange={e=>{setNewOption(v=>({...v,[field.field_id]:e.target.value}));setOptionFeedback(v=>{const next={...v};delete next[field.field_id];return next;});}}/></label>
        <button type="button" disabled={busy||uncertainAdmin||!field.active||!(newOption[field.field_id]||'').trim()} onClick={()=>{
          const id=newId(),label=newOption[field.field_id],fieldId=field.field_id;
          let savedOrder:number|undefined;
          optionNotice(fieldId,'working','Checking existing options and saving…');
          void runChange(
            async()=>{
              const current=await localApi.listCustomFieldOptions(fieldId);
              if(!isUniqueActiveCustomLabel(label,current.map(o=>({id:o.option_id,label:o.label,active:o.active}))))
                throw new CustomAdminValidationError('This option already exists. No duplicate was added. Use the existing option or enter a different name.');
              savedOrder=nextCustomDisplayOrder(current);
              validateNewCustomOptionInput(id,fieldId,label,savedOrder);
              await localApi.createCustomFieldOption({option_id:id,field_id:fieldId,label,display_order:savedOrder});
            },
            async()=>{const all=await localApi.listCustomFieldOptions(fieldId);return all.some(o=>o.option_id===id&&isSavedCustomFieldLabel(label,o.label)&&o.active&&o.display_order===savedOrder);},
            fieldId,
            ()=>{setNewOption(v=>({...v,[fieldId]:''}));setOptionExpanded(v=>({...v,[fieldId]:true}));optionNotice(fieldId,'success','New option saved and independently verified.');},
            message=>optionNotice(fieldId,'error',message)
          );
        }}>Add option</button>
        <div id={"option-feedback-"+field.field_id} aria-live="polite">{optionFeedback[field.field_id]&&<p role={optionFeedback[field.field_id].kind==='error'?'alert':'status'} className={'optionFeedback optionFeedback-'+optionFeedback[field.field_id].kind}>{optionFeedback[field.field_id].message}</p>}</div>
        <div id={"custom-options-"+field.field_id} hidden={!optionExpanded[field.field_id]} className="customOptionList">{optionExpanded[field.field_id]&&options[field.field_id]?.length===0&&<p>No saved options yet. Add an option above.</p>}
        {options[field.field_id]?.map((option,optionIndex)=><p key={option.option_id} className="subtle">
          {option.label} · {option.active?'Active':'Inactive'} · ID: {option.option_id}
          <button type="button" disabled={busy||uncertainAdmin||optionIndex===0} onClick={()=>void moveOption(field.field_id,option.option_id,-1)} aria-label={'Move option '+option.label+' earlier'}>↑ Earlier</button>
          <button type="button" disabled={busy||uncertainAdmin||optionIndex===((options[field.field_id]?.length??0)-1)} onClick={()=>void moveOption(field.field_id,option.option_id,1)} aria-label={'Move option '+option.label+' later'}>↓ Later</button>
          <button type="button" disabled={busy||uncertainAdmin} onClick={()=>{const wanted=!option.active;void runChange(
            async()=>{
              const savedOptions=await localApi.listCustomFieldOptions(field.field_id);
              if(wanted){
                if(!isUniqueActiveCustomLabel(option.label,savedOptions.map(o=>({id:o.option_id,label:o.label,active:o.active})),option.option_id))
                  throw new CustomAdminValidationError('Another active option uses this name; rename before reactivating.');
              }else{
                assertCanDeactivateSelectOption(field.required,option.option_id,savedOptions);
              }
              await localApi.editCustomFieldOption(field.field_id,option.option_id,option.label,wanted,option.display_order);
            },
            async()=>{const all=await localApi.listCustomFieldOptions(field.field_id);return all.some(o=>o.option_id===option.option_id&&o.active===wanted&&o.label===option.label);},
            field.field_id
          );}}>{option.active?'Deactivate':'Reactivate'}</button>
          <button type="button" disabled={busy||uncertainAdmin} onClick={()=>setRenameOptionDraft(v=>({...v,[option.option_id]:v[option.option_id]??option.label}))}>Rename</button>
          {renameOptionDraft[option.option_id]!==undefined&&<span className="rowActions">
            <label>New option label <input maxLength={240} value={renameOptionDraft[option.option_id]}
              onChange={e=>setRenameOptionDraft(v=>({...v,[option.option_id]:e.target.value}))}/></label>
            <button type="button" disabled={busy||uncertainAdmin||!renameOptionDraft[option.option_id].trim()} onClick={()=>{
              const label=renameOptionDraft[option.option_id].trim();
              void runChange(
                async()=>{
                  const current=await localApi.listCustomFieldOptions(field.field_id);
                  if(!isUniqueActiveCustomLabel(label,current.map(o=>({id:o.option_id,label:o.label,active:o.active})),option.option_id))
                    throw new CustomAdminValidationError('Another active option already uses this name.');
                  await localApi.editCustomFieldOption(field.field_id,option.option_id,label,option.active,option.display_order);
                },
                async()=>{const all=await localApi.listCustomFieldOptions(field.field_id);return all.some(o=>o.option_id===option.option_id&&o.label===label&&o.active===option.active);},
                field.field_id,
                ()=>setRenameOptionDraft(v=>{const next={...v};delete next[option.option_id];return next;})
              );
            }}>Save option name</button>
            <button type="button" disabled={busy||uncertainAdmin} onClick={()=>setRenameOptionDraft(v=>{const next={...v};delete next[option.option_id];return next;})}>Cancel</button>
          </span>}
        </p>)}</div>
      </>}
    </div>)}
  </details>;
}

function FieldRequirementManager({onStandardOptionsChanged,onClose,onInstruments,onSources,onAppearance,overrides,visibility,placements,order,fieldText,onFieldTextChanged,onOrderChanged,onPlacementChanged,onVisibilityChanged,customPresentation,customPresentationReady,customPresentationError,customCatalogBlocked,onCustomPresentationChanged,onCustomAdminLockChanged,onChanged}:{onStandardOptionsChanged:()=>Promise<void>;onClose:()=>void;onInstruments:()=>void;onSources:()=>void;onAppearance:()=>void;overrides:RequirementOverrides;visibility:Record<string,boolean>;placements:Record<string,FieldPlacement>;order:Record<string,number>;fieldText:Record<string,{label?:string;help?:string}>;onFieldTextChanged:()=>Promise<void>;onOrderChanged:()=>Promise<void>;onPlacementChanged:()=>Promise<void>;onVisibilityChanged:()=>Promise<void>;customPresentation:CustomFieldPresentationMap;customPresentationReady:boolean;customPresentationError:string;customCatalogBlocked:boolean;onCustomPresentationChanged:()=>Promise<void>;onCustomAdminLockChanged:(locked:boolean)=>void;onChanged:()=>Promise<void>}){
  const [draft,setDraft]=useState<RequirementOverrides>(overrides);
  const [msg,setMsg]=useState('');
  const [fieldSearch,setFieldSearch]=useState('');
  const [inventoryFilter,setInventoryFilter]=useState<'ALL'|'EDITABLE'|'PROTECTED'|'OPEN'|'REQUIRED'|'CONDITIONAL'>('ALL');
  const [stageFilter,setStageFilter]=useState<'ALL'|InventoryStage>('ALL');
  const settingsSaveRef=useRef(false);
  const [settingsSaving,setSettingsSaving]=useState(false);
  const [resetConfirmationOpen,setResetConfirmationOpen]=useState(false);
  const [rowSaveFeedback,setRowSaveFeedback]=useState<Record<string,{ok:boolean;message:string}>>({});
  const [resetFeedback,setResetFeedback]=useState<{kind:'success'|'cancel'|'error'|'working';message:string}|null>(null);
  async function persistSetting(label:string, write:()=>Promise<unknown>, refresh:()=>Promise<void>, verify:()=>Promise<boolean>):Promise<boolean>{
    if(settingsSaveRef.current){setMsg('A Field Manager change is already being saved.');return false;}
    settingsSaveRef.current=true;setSettingsSaving(true);setMsg('Saving '+label+'…');
    try {
      await write();
      if(!(await verify())){
        setMsg(label+' save not confirmed: stored preferences did not match the requested values. Reopen Settings and inspect them before retrying.');
        return false;
      }
      setMsg(label+' saved and independently verified. Existing journal history is unchanged.');
      try{await refresh();}catch(e){setMsg(label+' verified in storage, but the display could not refresh: '+String(e));}
      return true;
    }catch(e){
      setMsg(label+' save not confirmed. Reload settings and inspect the current value before retrying: '+String(e));
      return false;
    }finally{settingsSaveRef.current=false;setSettingsSaving(false);}
  }
  const [textDraft,setTextDraft]=useState<Record<string,{label?:string;help?:string}>>(fieldText);
  const [textSaveFeedback,setTextSaveFeedback]=useState<{status:'dirty'|'working'|'success'|'error';message:string}|null>(null);
  const textEditorDetailsRef=useRef<HTMLDetailsElement|null>(null);
  function openFieldTextEditor(id:string){
    if(!RENDERED_FIELD_TEXT_IDS.some(fieldId=>fieldId===id))return;
    setFieldSearch(id);
    if(textEditorDetailsRef.current)textEditorDetailsRef.current.open=true;
    window.requestAnimationFrame(()=>{
      const editor=document.getElementById('field-label-'+id.replaceAll('.','-'));
      revealDestination(editor,'center');
      editor?.focus({preventScroll:true});
    });
  }
  useEffect(()=>setTextDraft(fieldText),[fieldText]);
  useEffect(()=>setDraft(overrides),[overrides]);

  async function save(next:RequirementOverrides):Promise<boolean>{
    const saved=await persistSetting('Field requirements',()=>localApi.saveFieldRequirementOverrides(next),onChanged,async()=>matchesPersistedPreferences('REQUIREMENTS',next,await localApi.getFieldRequirementOverrides()));
    if(saved)setDraft(next);
    return saved;
  }
  async function toggle(id:string){
    if(settingsSaveRef.current)return;
    const def=FIELD_DEFINITION_BY_ID[id];
    if(!def||def.systemLocked)return;
    setRowSaveFeedback(v=>{const copy={...v};delete copy[id];return copy;});
    const next={...draft,[id]:!draft[id]};
    if(!next[id])delete next[id];
    const ok=await save(next);
    setRowSaveFeedback(v=>({...v,[id]:{ok,message:ok?'Required/Optional saved and verified.':'Required/Optional save not verified; reopen Settings before retrying.'}}));
  }
  async function reset(){
    if(settingsSaveRef.current)return;
    setResetConfirmationOpen(false);
    setResetFeedback({kind:'working',message:'Resetting Required/Optional selections…'});
    const saved=await save({});
    if(!saved){
      setResetFeedback({kind:'error',message:'Reset not confirmed. Please check the error above before trying again.'});
      return;
    }
    try{
      const persisted=await localApi.getFieldRequirementOverrides();
      const stillRequired=Object.entries(persisted).filter(([,value])=>value===true).map(([id])=>id);
      if(stillRequired.length){
        setResetFeedback({kind:'error',message:'Reset could not be verified. These overrides are still required: '+stillRequired.join(', ')});
        return;
      }
      setDraft(persisted);
      setResetFeedback({kind:'success',message:'Required/Optional settings successfully reset to defaults. Verified against saved settings. Other preferences and journal history were not changed.'});
    }catch(e){
      setResetFeedback({kind:'error',message:'The reset was sent, but saved settings could not be verified. Reopen Field Requirements before retrying. '+String(e)});
    }
  }
  function effectivePlacement(id:string):FieldPlacement {
    return effectiveFieldPlacement(id,placements);
  }
  async function togglePlacement(id:string){
    if(!isActiveVisibilityControl(id)||isUserRequired(id,draft)||settingsSaveRef.current)return;
    setRowSaveFeedback(v=>{const copy={...v};delete copy[id];return copy;});
    const next:Record<string,FieldPlacement>={...placements,[id]:effectivePlacement(id)==='DETAILED_ONLY'?'QUICK_AND_DETAILED':'DETAILED_ONLY'};
    const ok=await persistSetting('Quick/Detailed placement',()=>localApi.saveFieldPlacementPreferences(next),onPlacementChanged,async()=>matchesPersistedPreferences('PLACEMENT',next,await localApi.getFieldPlacementPreferences()));
    setRowSaveFeedback(v=>({...v,[id]:{ok,message:ok?'Quick/Detailed placement saved and verified.':'Quick/Detailed placement not verified; reopen Settings before retrying.'}}));
  }
  async function toggleVisible(id:string){
    if(!isActiveVisibilityControl(id)||isUserRequired(id,draft)||settingsSaveRef.current)return;
    setRowSaveFeedback(v=>{const copy={...v};delete copy[id];return copy;});
    const next={...visibility,[id]:!isFieldShown(id,visibility,draft)};
    const ok=await persistSetting('Field visibility',()=>localApi.saveFieldVisibilityPreferences(next),onVisibilityChanged,async()=>matchesPersistedPreferences('VISIBILITY',next,await localApi.getFieldVisibilityPreferences()));
    setRowSaveFeedback(v=>({...v,[id]:{ok,message:ok?'Visibility saved and verified.':'Visibility save not verified; reopen Settings before retrying.'}}));
  }
  async function saveTextSettings(){
    if(settingsSaveRef.current)return;
    const requested={...textDraft};
    setTextSaveFeedback({status:'working',message:'Saving labels and help…'});
    const confirmed=await persistSetting('Field labels and help',()=>localApi.saveFieldTextPreferences(requested),onFieldTextChanged,async()=>matchesPersistedPreferences('TEXT',requested as PreferenceMap,await localApi.getFieldTextPreferences()));
    setTextSaveFeedback(confirmed
      ? {status:'success',message:'Labels and help saved and verified. Updated labels will appear in the corresponding journal forms.'}
      : {status:'error',message:'Labels and help save could not be verified. Review the error above and reopen settings before trying again.'});
  }
  async function moveFieldOrder(id:string,direction:-1|1,section:readonly string[],label:string){
    if(settingsSaveRef.current)return;
    const ids=orderFieldIdsWithinSection([...section],order);
    const at=ids.indexOf(id),target=at+direction;
    if(at<0||target<0||target>=ids.length)return;
    [ids[at],ids[target]]=[ids[target],ids[at]];
    const next={...order,...Object.fromEntries(ids.map((field,index)=>[field,index]))};
    await persistSetting(label,()=>localApi.saveFieldOrderPreferences(next),onOrderChanged,async()=>matchesPersistedPreferences('ORDER',next,await localApi.getFieldOrderPreferences()));
  }
  async function moveSessionReflection(id:string,direction:-1|1){
    const section=SESSION_REVIEW_REFLECTION_ORDER.some(field=>field===id)
      ? SESSION_REVIEW_REFLECTION_ORDER
      : ['sessionReview.wentPoorly','sessionReview.bestDecision','sessionReview.biggestMistake','sessionReview.marketLearning'];
    await moveFieldOrder(id,direction,section,'Session review order');
  }
  async function movePreSessionReadiness(id:string,direction:-1|1){
    await moveFieldOrder(id,direction,['plan.preSessionState','plan.preSessionStateIntensity'],'Pre-session readiness order');
  }
  async function moveSessionReviewAssessment(id:string,direction:-1|1){
    await moveFieldOrder(id,direction,['sessionReview.planQuality','sessionReview.discipline'],'Session review assessment order');
  }
  async function movePlanScenario(id:string,direction:-1|1){
    await moveFieldOrder(id,direction,['plan.mainScenario','plan.alternativeScenario'],'Plan scenario order');
  }
  async function moveZoneCondition(id:string,direction:-1|1){
    await moveFieldOrder(id,direction,['candidate.requiredConditions','candidate.invalidationConditions'],'Zone condition order');
  }
  async function moveDecisionField(id:string,direction:-1|1){
    await moveFieldOrder(id,direction,DECISION_DETAILS_ORDER,'Decision details order');
  }
  async function moveEvidenceField(id:string,direction:-1|1){
    await moveFieldOrder(id,direction,EVIDENCE_DETAILS_ORDER,'Evidence field order');
  }
  async function moveTradeReviewQualityField(id:string,direction:-1|1){
    await moveFieldOrder(id,direction,['review.decisionQuality','review.executionQuality','review.managementQuality','review.exitReason'],'Trade review quality order');
  }
  async function moveTradeReviewNoteField(id:string,direction:-1|1){
    await moveFieldOrder(id,direction,['review.exitNote','review.note'],'Trade review notes order');
  }
  const groups=['Session','Plan','Candidate','Evidence','Decision','Trade','Review','Psychology','SessionReview','Attachment','MarketContext','WeeklyLearning'] as const;
  const coverageReport=fieldConnectionReport();
  const coverageSummary=fieldConnectionSummary();
  const requiredPresentationGaps=requiredPresentationIssues(draft,visibility,placements,
    new Set(FIELD_CONTROL_INVENTORY.filter(item=>item.category==='conditional-journal-field').map(item=>item.id)));
  const stageOptions=[...new Set(FIELD_CONTROL_INVENTORY.map(item=>item.stage))];
  return <div className="guideOverlay" onClick={onClose}><div className="guideCard sourceManagerCard" onClick={e=>e.stopPropagation()}>
    <div className="panelTitle"><div><h2><JournalIcon name="checklist"/>Field Requirements</h2><p className="subtle">Choose which optional fields must be completed. System and conditional requirements are locked to protect workflow integrity.</p></div><div className="headerActions"><button onClick={onAppearance}>Appearance</button><button onClick={onInstruments}>Instruments</button><button onClick={onSources}>Level sources</button><button onClick={onClose}>Close</button></div></div>
    {msg&&<p role="status" aria-live="polite" className="subtle">{msg}</p>}
    {customCatalogBlocked?<div className="warningBox" role="status">Save or resolve unfinished custom answers in the journal before changing Custom Fields &amp; Options. Existing drafts remain open and are not discarded.</div>:customPresentationReady
      ?<CustomFieldDiscovery presentation={customPresentation} onPresentationChanged={onCustomPresentationChanged} onAdminLockChanged={onCustomAdminLockChanged}/>
      :<div className="warningBox" role="alert">Custom Field presentation settings are not loaded. Editing is blocked until read-back succeeds. {customPresentationError}<button type="button" onClick={()=>void onCustomPresentationChanged()}>Reload saved settings</button></div>}
    <StandardOptionManager onChanged={onStandardOptionsChanged}/>
    <FieldGuidanceSettings/>
    {requiredPresentationGaps.length>0&&<p role="alert" className="warningBox">Required fields are not visible in both input modes: {requiredPresentationGaps.join(', ')}. Review your settings; these fields must remain accessible in Quick and Detailed.</p>}
    <details className="guidedMore" open><summary><JournalIcon name="checklist"/>All-input Field Manager · search and configure ({FIELD_CONTROL_INVENTORY.length} inputs)</summary>
      <p className="subtle">Manage connected inputs in one place. Protected fields and unresolved connections remain visible for audit, but cannot be silently changed. Only confirmed settings persist; saved historical field values stay intact.</p>
      <div className="rowActions"><label>Find an input <input type="search" value={fieldSearch} onChange={e=>setFieldSearch(e.target.value)} placeholder="Field, stage or ID"/></label>
        <label>Stage <select aria-label="Input lifecycle stage filter" value={stageFilter} onChange={e=>setStageFilter(e.target.value as 'ALL'|InventoryStage)}><option value="ALL">All stages</option>{stageOptions.map(stage=><option key={stage} value={stage}>{stage.replaceAll('-',' ')}</option>)}</select></label>
        <label>Show <select aria-label="Input coverage filter" value={inventoryFilter} onChange={e=>setInventoryFilter(e.target.value as 'ALL'|'EDITABLE'|'PROTECTED'|'OPEN'|'REQUIRED'|'CONDITIONAL')}>
          <option value="ALL">All inputs</option><option value="EDITABLE">Connected & editable</option><option value="PROTECTED">Protected</option><option value="OPEN">Unfinished connections</option><option value="REQUIRED">System / user required</option><option value="CONDITIONAL">Conditional fields</option>
        </select></label></div>
      <div className="requirementGroups">{FIELD_CONTROL_INVENTORY.filter(item=>{
        const status=coverageReport.find(row=>row.id===item.id)?.status??'PENDING';
        const definition=item.formalFieldId?FIELD_DEFINITION_BY_ID[item.formalFieldId]:undefined;
        const capabilities=fieldManagerCapabilities(item.id);
        const configuredRequired=definition?.defaultRequirement==='SYSTEM_REQUIRED'||(!!item.formalFieldId&&isUserRequired(item.formalFieldId,draft));
        const matchesFilter=inventoryFilter==='ALL'||(inventoryFilter==='EDITABLE'&&capabilities.editable)||(inventoryFilter==='PROTECTED'&&status==='PROTECTED')||(inventoryFilter==='OPEN'&&capabilities.pending)||(inventoryFilter==='REQUIRED'&&configuredRequired)||(inventoryFilter==='CONDITIONAL'&&(definition?.defaultRequirement==='CONDITIONAL'||item.category==='conditional-journal-field'));
        return matchesFilter&&(stageFilter==='ALL'||item.stage===stageFilter)&&(!fieldSearch.trim()||`${fieldText[item.id]?.label??''} ${item.label} ${item.id} ${item.stage} ${item.category}`.toLowerCase().includes(fieldSearch.trim().toLowerCase()));
      }).map(item=>{
        const def=item.formalFieldId?FIELD_DEFINITION_BY_ID[item.formalFieldId]:undefined;
        const capabilities=fieldManagerCapabilities(item.id);
        const connected=capabilities.visibility;
        const optionalRequirement=capabilities.requirement;
        const required=!!def&&isUserRequired(item.id,draft);
        const ordering=managerOrderPosition(item.id,order);
        return <div className="requirementRow" key={item.id}>
          <div><b>{fieldText[item.id]?.label?.trim()||item.label}</b><span>{item.stage} · {item.id}</span><small>{capabilities.editable?'Editable settings':capabilities.protected?'Protected':'Connection pending'}{def?.defaultRequirement==='SYSTEM_REQUIRED'?' · System required':def?.defaultRequirement==='CONDITIONAL'?' · Conditional':''}</small></div>
          <div className="requirementControl">
            {optionalRequirement&&<button type="button" disabled={settingsSaving} aria-label={`Toggle required for ${item.label}`} onClick={()=>toggle(item.id)}>{required?'Required by you':'Optional'}</button>}
            {connected&&<button type="button" disabled={settingsSaving||required} aria-label={`Toggle visibility for ${item.label}`} onClick={()=>toggleVisible(item.id)}>{isFieldShown(item.id,visibility,draft)?'Visible':'Hidden'}</button>}
            {connected&&<button type="button" disabled={settingsSaving||required} aria-label={`Toggle Quick placement for ${item.label}`} onClick={()=>togglePlacement(item.id)}>{effectivePlacement(item.id)==='DETAILED_ONLY'?'Detailed only':'Quick + Detailed'}</button>}
            {capabilities.text&&<button type="button" disabled={settingsSaving} onClick={()=>openFieldTextEditor(item.id)} aria-label={`Edit label and help for ${item.label}`}>Edit label/help</button>}
            {ordering&&<div className="rowActions" role="group" aria-label={`Order ${item.label} within ${ordering.label}`}>
              <small>Position {ordering.position+1}/{ordering.ids.length} · {ordering.label}</small>
              <button type="button" disabled={settingsSaving||ordering.position===0} aria-label={`Move ${item.label} up within ${ordering.label}`} onClick={()=>void moveFieldOrder(item.id,-1,ordering.ids,ordering.label+' order')}>Up</button>
              <button type="button" disabled={settingsSaving||ordering.position===ordering.ids.length-1} aria-label={`Move ${item.label} down within ${ordering.label}`} onClick={()=>void moveFieldOrder(item.id,1,ordering.ids,ordering.label+' order')}>Down</button>
            </div>}
            {optionalRequirement&&!connected&&<small>Visibility and Quick placement protected</small>}
            {!optionalRequirement&&!connected&&<small>{capabilities.protected?'Required status, visibility and placement protected':'Required status, visibility and placement not editable'}</small>}
            {capabilities.editable&&<small>Available: {[capabilities.requirement?'Required/Optional':null,capabilities.visibility?'Visibility':null,capabilities.placement?'Quick/Detailed':null,capabilities.text?'Label/help':null,capabilities.order?'Order':null].filter(Boolean).join(' · ')}</small>}
            {rowSaveFeedback[item.id]&&<small role={rowSaveFeedback[item.id].ok?'status':'alert'} aria-live="polite" data-testid={'field-row-save-'+item.id.replaceAll('.','-')}>{rowSaveFeedback[item.id].message}</small>}
          </div>
        </div>;
      })}</div>
      <p className="subtle">Connected: {coverageSummary.CONNECTED} · Required-only: {coverageSummary.REQUIREMENT_ONLY} · Visibility-only: {coverageSummary.VISIBILITY_ONLY} · Protected: {coverageSummary.PROTECTED} · Pending: {coverageSummary.PENDING}. Legacy coverage counts describe bindings, not complete customization. Each row lists its actual available settings.</p>
    </details>
    <details className="guidedMore" ref={textEditorDetailsRef}><summary><JournalIcon name="settings"/>Field ordering, labels and contextual help</summary><p className="subtle">Field visibility, required status and Quick/Detailed placement are managed in the searchable All-inputs panel above. Existing saved values remain unchanged.</p><label>Find a connected field<input type="search" value={fieldSearch} onChange={e=>setFieldSearch(e.target.value)} placeholder="Search by field name or stage"/></label><div className="requirementGroup"><h3>Pre-session readiness order</h3><p className="subtle">Reorder only the two existing readiness answers inside the same Plan page. Neither value is changed.</p>{orderFieldIdsWithinSection(['plan.preSessionState','plan.preSessionStateIntensity'],order).map((id,index,ids)=><div className="requirementRow" key={id}><span>{index+1}. {FIELD_DEFINITION_BY_ID[id]?.label??id}</span><div className="requirementControl"><button disabled={settingsSaving||index===0} onClick={()=>movePreSessionReadiness(id,-1)}>Up</button><button disabled={settingsSaving||index===ids.length-1} onClick={()=>movePreSessionReadiness(id,1)}>Down</button></div></div>)}</div><div className="requirementGroup"><h3>Plan scenario order</h3><p className="subtle">Change the position of the existing main and alternative scenario prompts.</p>{orderFieldIdsWithinSection(['plan.mainScenario','plan.alternativeScenario'],order).map((id,index)=><div className="requirementRow" key={id}><span>{index+1}. {id==='plan.mainScenario'?'Main scenario':'Alternative scenario'}</span><div className="requirementControl"><button disabled={settingsSaving||index===0} onClick={()=>movePlanScenario(id,-1)}>Up</button><button disabled={settingsSaving||index===1} onClick={()=>movePlanScenario(id,1)}>Down</button></div></div>)}</div><div className="requirementGroup"><h3>Zone condition order</h3><p className="subtle">Reorder only the two connected planned-condition prompts.</p>{orderFieldIdsWithinSection(['candidate.requiredConditions','candidate.invalidationConditions'],order).map((id,index)=><div className="requirementRow" key={id}><span>{index+1}. {id==='candidate.requiredConditions'?'Entry conditions':'Abandon conditions'}</span><div className="requirementControl"><button disabled={settingsSaving||index===0} onClick={()=>moveZoneCondition(id,-1)}>Up</button><button disabled={settingsSaving||index===1} onClick={()=>moveZoneCondition(id,1)}>Down</button></div></div>)}</div><div className="requirementGroup"><h3>Trade Review summary order</h3><p className="subtle">Reorder decision, execution, management quality, and the actual exit reason in the saved Review form. Labels and help remain configurable; previous Review answers do not change.</p>{orderFieldIdsWithinSection(['review.decisionQuality','review.executionQuality','review.managementQuality','review.exitReason'],order).map((id,index,items)=><div className="requirementRow" key={id}><span>{index+1}. {fieldText[id]?.label?.trim()||FIELD_DEFINITION_BY_ID[id]?.label||id}</span><div className="requirementControl"><button disabled={settingsSaving||index===0} onClick={()=>moveTradeReviewQualityField(id,-1)}>Up</button><button disabled={settingsSaving||index===items.length-1} onClick={()=>moveTradeReviewQualityField(id,1)}>Down</button></div></div>)}</div><div className="requirementGroup"><h3>Trade Review notes order</h3><p className="subtle">Arrange the two existing notes in the Review details section. This changes display order, not historical answers.</p>{orderFieldIdsWithinSection(['review.exitNote','review.note'],order).map((id,index,items)=><div className="requirementRow" key={id}><span>{index+1}. {fieldText[id]?.label?.trim()||FIELD_DEFINITION_BY_ID[id]?.label||id}</span><div className="requirementControl"><button disabled={settingsSaving||index===0} onClick={()=>moveTradeReviewNoteField(id,-1)}>Up</button><button disabled={settingsSaving||index===items.length-1} onClick={()=>moveTradeReviewNoteField(id,1)}>Down</button></div></div>)}</div><div className="requirementGroup"><h3>Decision details field order</h3><p className="subtle">Reorder recorded Decision quality and note inputs. Decision type, reasons and direction remain protected. Optional Decision quality stays Detailed-only by default, unless you select Quick or make it required.</p>{orderFieldIdsWithinSection(DECISION_DETAILS_ORDER,order).map((id,index,ids)=><div className="requirementRow" key={id}><span>{index+1}. {fieldText[id]?.label?.trim()||FIELD_DEFINITION_BY_ID[id]?.label||id}</span><div className="requirementControl"><button type="button" disabled={settingsSaving||index===0} onClick={()=>moveDecisionField(id,-1)}>Up</button><button type="button" disabled={settingsSaving||index===ids.length-1} onClick={()=>moveDecisionField(id,1)}>Down</button></div></div>)}</div><div className="requirementGroup"><h3>Live Evidence field order</h3><p className="subtle">Move optional observation details without changing historical Evidence records.</p>{orderFieldIdsWithinSection(EVIDENCE_DETAILS_ORDER,order).map((id,index)=><div className="requirementRow" key={id}><span>{index+1}. {FIELD_DEFINITION_BY_ID[id]?.label??id}</span><div className="requirementControl"><button disabled={settingsSaving||index===0} onClick={()=>moveEvidenceField(id,-1)}>Up</button><button disabled={settingsSaving||index===2} onClick={()=>moveEvidenceField(id,1)}>Down</button></div></div>)}</div><div className="requirementGroup"><h3>Session Review field order</h3><p className="subtle">Move the three connected main reflection fields without editing recorded answers. Order persists across restarts.</p>{orderFieldIdsWithinSection(SESSION_REVIEW_REFLECTION_ORDER,order).map((id,index)=><div className="requirementRow" key={id}><span>{index+1}. {id==='sessionReview.wentWell'?'What went well?':id==='sessionReview.nextImprovement'?'One thing to improve next session':'Overall session assessment'}</span><div className="requirementControl"><button disabled={settingsSaving||index===0} onClick={()=>moveSessionReflection(id,-1)}>Up</button><button disabled={settingsSaving||index===SESSION_REVIEW_REFLECTION_ORDER.length-1} onClick={()=>moveSessionReflection(id,1)}>Down</button></div></div>)}</div><div className="requirementGroup"><h3>Session Review assessment order</h3><p className="subtle">Reorder only Plan quality and Discipline within the existing detailed review panel.</p>{orderFieldIdsWithinSection(['sessionReview.planQuality','sessionReview.discipline'],order).map((id,index,ids)=><div className="requirementRow" key={id}><span>{index+1}. {FIELD_DEFINITION_BY_ID[id]?.label??id}</span><div className="requirementControl"><button disabled={settingsSaving||index===0} onClick={()=>moveSessionReviewAssessment(id,-1)}>Up</button><button disabled={settingsSaving||index===ids.length-1} onClick={()=>moveSessionReviewAssessment(id,1)}>Down</button></div></div>)}</div><div className="requirementGroup"><h3>Detailed Session Review field order</h3>{orderFieldIdsWithinSection(['sessionReview.wentPoorly','sessionReview.bestDecision','sessionReview.biggestMistake','sessionReview.marketLearning'],order).map((id,index,ids)=><div className="requirementRow" key={id}><span>{index+1}. {FIELD_CONTROL_INVENTORY.find(x=>x.id===id)?.label??id}</span><div className="requirementControl"><button disabled={settingsSaving||index===0} onClick={()=>moveSessionReflection(id,-1)}>Up</button><button disabled={settingsSaving||index===ids.length-1} onClick={()=>moveSessionReflection(id,1)}>Down</button></div></div>)}</div><div className="requirementGroup"><h3>Field labels and help</h3><p className="subtle">Optional wording only. Original field IDs and saved answers do not change.</p>{RENDERED_FIELD_TEXT_IDS.filter(id=>!fieldSearch.trim()||`${FIELD_CONTROL_INVENTORY.find(x=>x.id===id)?.label??id} ${id}`.toLowerCase().includes(fieldSearch.trim().toLowerCase())).map(id=><div className="requirementRow" key={id}><label>{FIELD_CONTROL_INVENTORY.find(x=>x.id===id)?.label??id} — label<input id={'field-label-'+id.replaceAll('.','-')} maxLength={100} value={textDraft[id]?.label??''} placeholder={FIELD_CONTROL_INVENTORY.find(x=>x.id===id)?.label??id} onChange={e=>{setTextDraft(d=>({...d,[id]:{...d[id],label:e.target.value}}));setTextSaveFeedback({status:'dirty',message:'Unsaved label/help changes.'});}}/></label><label>Help text<input maxLength={240} value={textDraft[id]?.help??''} placeholder="Optional short explanation" onChange={e=>{setTextDraft(d=>({...d,[id]:{...d[id],help:e.target.value}}));setTextSaveFeedback({status:'dirty',message:'Unsaved label/help changes.'});}}/></label></div>)}<button disabled={settingsSaving} aria-busy={settingsSaving} onClick={saveTextSettings}>{settingsSaving?'Saving settings…':'Save labels and help'}</button>{textSaveFeedback&&<p role={textSaveFeedback.status==='error'?'alert':'status'} aria-live="polite" className={textSaveFeedback.status==='error'?'warningBox':'subtle'} data-testid="field-label-help-save-result">{textSaveFeedback.message}</p>}</div></details>
    <div className="requirementGroups">{groups.map(group=><section className="requirementGroup" key={group}><h3>{group}</h3>
      {FIELD_DEFINITIONS.filter(x=>x.group===group&&x.requirementManaged!==false).map(def=><div className="requirementRow" key={def.id}>
        <div><b>{def.label}</b>{def.conditionalText&&<span>{def.conditionalText}</span>}</div>
        <div className="requirementControl">
          <RequirementBadge id={def.id} overrides={draft}/>
          {def.systemLocked?<button disabled>Locked</button>:<button disabled={settingsSaving} className={draft[def.id]?'selectedButton':''} onClick={()=>toggle(def.id)}>{draft[def.id]?'Required':'Optional'}</button>}
        </div>
      </div>)}
    </section>)}</div>
    <div className="rowActions"><button type="button" disabled={settingsSaving} onClick={()=>{setResetConfirmationOpen(true);setResetFeedback(null);setMsg('');}}>Reset to defaults</button></div>
    {resetConfirmationOpen&&<div role="alertdialog" aria-labelledby="field-reset-title" aria-describedby="field-reset-description" className="requirementGroup">
      <h3 id="field-reset-title">Confirm resetting Required/Optional settings</h3>
      <p id="field-reset-description">This resets your field Required/Optional selections to the journal defaults. It does not reset field visibility, ordering, Quick/Detailed placement, custom labels or previously saved journal entries.</p>
      <div className="rowActions"><button type="button" disabled={settingsSaving} onClick={()=>{setResetConfirmationOpen(false);setResetFeedback({kind:'cancel',message:'Reset cancelled. Your settings were not changed.'});}}>Cancel</button><button type="button" disabled={settingsSaving} aria-busy={settingsSaving} onClick={()=>void reset()}>Confirm reset</button></div>
    </div>}
    {resetFeedback&&<p role={resetFeedback.kind==='error'?'alert':'status'} aria-live="polite" className={resetFeedback.kind==='error'?'warningBox':'subtle'} data-testid="field-requirement-reset-result">{resetFeedback.message}</p>}
    <p className="guideTip">Conditional requirements are enforced only when their triggering workflow condition is active (such as No-trade/Missed or emotion affecting a trade). They cannot be switched off. These settings affect future saves and edits only. Existing historical records are never invalidated retroactively.</p>
  </div></div>;
}

const INSTRUMENT_MARKET_TYPES = ['FUTURES','STOCK','CFD','FOREX','CRYPTO','OTHER'] as const;

function InstrumentManager({onClose,onSwitch,onRequirements,onAppearance,onChanged}:{onClose:()=>void;onSwitch:()=>void;onRequirements:()=>void;onAppearance:()=>void;onChanged:()=>Promise<void>}){
  const [items,setItems]=useState<Instrument[]>([]);
  const [msg,setMsg]=useState('');
  const [newSymbol,setNewSymbol]=useState('');
  const [newName,setNewName]=useState('');
  const [newTick,setNewTick]=useState<number|null>(null);
  const [newPoint,setNewPoint]=useState<number|null>(null);
  const [newCurrency,setNewCurrency]=useState('USD');
  const [newMarket,setNewMarket]=useState('FUTURES');
  const [editingId,setEditingId]=useState<string|null>(null);
  const [editSymbol,setEditSymbol]=useState('');
  const [editName,setEditName]=useState('');
  const [editTick,setEditTick]=useState<number|null>(null);
  const [editPoint,setEditPoint]=useState<number|null>(null);
  const [editCurrency,setEditCurrency]=useState('USD');
  const [editMarket,setEditMarket]=useState('');

  async function load(){try{setItems(await localApi.listAllInstruments());}catch(e){setMsg(String(e));}}
  useEffect(()=>{void load();},[]);

  async function add(){
    if(!newSymbol.trim()||newTick==null||newPoint==null)return;
    try{
      await localApi.createInstrument({symbol:newSymbol.trim(),display_name:newName.trim()||null,tick_size:newTick,point_value:newPoint,currency:newCurrency.trim()||'USD',market_type:newMarket||null});
      setNewSymbol('');setNewName('');setNewTick(null);setNewPoint(null);setNewCurrency('USD');setNewMarket('FUTURES');setMsg('Instrument added.');
      await load();await onChanged();
    }catch(e){setMsg(String(e));}
  }

  function beginEdit(x:Instrument){
    setEditingId(x.instrument_id);setEditSymbol(x.symbol);setEditName(x.display_name||'');setEditTick(x.tick_size);setEditPoint(x.point_value);setEditCurrency(x.currency);setEditMarket(x.market_type||'');
  }

  async function saveEdit(x:Instrument){
    if(!editSymbol.trim()||editTick==null||editPoint==null)return;
    try{
      await localApi.updateInstrument({instrument_id:x.instrument_id,symbol:editSymbol.trim(),display_name:editName.trim()||null,tick_size:editTick,point_value:editPoint,currency:editCurrency.trim()||'USD',market_type:editMarket||null,active:x.active,display_order:x.display_order});
      setEditingId(null);setMsg('Instrument updated. Historical session snapshots were not rewritten.');
      await load();await onChanged();
    }catch(e){setMsg(String(e));}
  }

  async function toggleActive(x:Instrument){
    try{
      await localApi.updateInstrument({instrument_id:x.instrument_id,symbol:x.symbol,display_name:x.display_name??null,tick_size:x.tick_size,point_value:x.point_value,currency:x.currency,market_type:x.market_type??null,active:!x.active,display_order:x.display_order});
      setMsg(x.active?'Instrument deactivated for new sessions. Historical sessions are preserved.':'Instrument activated.');
      await load();await onChanged();
    }catch(e){setMsg(String(e));}
  }

  async function move(id:string,delta:number){
    const i=items.findIndex(x=>x.instrument_id===id);const j=i+delta;
    if(i<0||j<0||j>=items.length)return;
    const next=[...items];[next[i],next[j]]=[next[j],next[i]];
    try{
      const saved=await localApi.reorderInstruments(next.map(x=>x.instrument_id));setItems(saved);setMsg('Instrument order saved.');await onChanged();
    }catch(e){setMsg(String(e));}
  }

  return <div className="guideOverlay" onClick={onClose}><div className="guideCard sourceManagerCard" onClick={e=>e.stopPropagation()}>
    <div className="panelTitle"><div><h2><JournalIcon name="settings"/>Instrument Manager</h2><p className="subtle">Active instruments are available for new sessions. Confirmed sessions keep their own historical symbol and contract specification snapshot.</p></div><div className="headerActions"><button onClick={onAppearance}>Appearance</button><button onClick={onRequirements}>Field requirements</button><button onClick={onSwitch}>Level sources</button><button onClick={onClose}>Close</button></div></div>
    <div className="inlineEditor"><h3>Add instrument</h3><div className="formGrid">
      <label>Symbol<input value={newSymbol} onChange={e=>setNewSymbol(e.target.value.toUpperCase())} placeholder="e.g. NQ"/></label>
      <label>Display name<input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="e.g. E-mini Nasdaq 100"/></label>
      <label>Tick size<input type="number" min="0" step="any" value={newTick??''} onChange={e=>setNewTick(e.target.value?Number(e.target.value):null)}/></label>
      <label>Point value<input type="number" min="0" step="any" value={newPoint??''} onChange={e=>setNewPoint(e.target.value?Number(e.target.value):null)}/></label>
      <label>Currency<input value={newCurrency} onChange={e=>setNewCurrency(e.target.value.toUpperCase())}/></label>
      <label>Market type<select value={newMarket} onChange={e=>setNewMarket(e.target.value)}>{INSTRUMENT_MARKET_TYPES.map(x=><option key={x}>{x}</option>)}</select></label>
    </div><div className="rowActions"><button className="primary" disabled={!newSymbol.trim()||newTick==null||newPoint==null} onClick={add}>Add instrument</button></div></div>
    {msg&&<p className="subtle">{msg}</p>}
    <div className="tradeList sourceManagerList">{items.map((x,i)=><div className="tradeRow sourceManagerRow" key={x.instrument_id}>
      {editingId===x.instrument_id?<div className="sourceManagerEdit"><div className="formGrid">
        <label>Symbol<input value={editSymbol} onChange={e=>setEditSymbol(e.target.value.toUpperCase())}/></label>
        <label>Display name<input value={editName} onChange={e=>setEditName(e.target.value)}/></label>
        <label>Tick size<input type="number" min="0" step="any" value={editTick??''} onChange={e=>setEditTick(e.target.value?Number(e.target.value):null)}/></label>
        <label>Point value<input type="number" min="0" step="any" value={editPoint??''} onChange={e=>setEditPoint(e.target.value?Number(e.target.value):null)}/></label>
        <label>Currency<input value={editCurrency} onChange={e=>setEditCurrency(e.target.value.toUpperCase())}/></label>
        <label>Market type<select value={editMarket} onChange={e=>setEditMarket(e.target.value)}><option value="">Unspecified</option>{INSTRUMENT_MARKET_TYPES.map(v=><option key={v}>{v}</option>)}</select></label>
      </div><div className="rowActions"><button onClick={()=>setEditingId(null)}>Cancel</button><button className="primary" disabled={!editSymbol.trim()||editTick==null||editPoint==null} onClick={()=>saveEdit(x)}>Save</button></div></div>:<>
        <div><b>{x.symbol}{x.display_name?` · ${x.display_name}`:''}</b><small>Tick {x.tick_size} · Point value {x.point_value} {x.currency} · Tick value {(x.tick_size*x.point_value).toLocaleString(undefined,{maximumFractionDigits:4})} {x.currency} · {x.market_type||'Unspecified'} · {x.active?'Active':'Inactive'}</small></div>
        <div className="rowActions"><button disabled={i===0} onClick={()=>move(x.instrument_id,-1)}>↑</button><button disabled={i===items.length-1} onClick={()=>move(x.instrument_id,1)}>↓</button><button onClick={()=>beginEdit(x)}>Edit</button><button onClick={()=>toggleActive(x)}>{x.active?'Deactivate':'Activate'}</button></div>
      </>}
    </div>)}</div>
    <p className="guideTip">Futures defaults use the full-sized root contracts (not Micro contracts); U.S. share defaults use 1 USD per $1 share-price change and a 0.01 USD quoting increment. Verify contract month and broker-specific execution specifications before trading. Adding a stock to the catalog does not activate a stock-trading strategy. Changing a registry instrument affects future sessions only; existing sessions retain their captured symbol, tick size, point value and currency.</p>
  </div></div>;
}

const LEVEL_SOURCE_GROUPS = [
  ['PRICE_AUCTION','Price / Auction'],
  ['STRUCTURE','Structure'],
  ['VOLUME','Executed Volume'],
  ['ORDER_BOOK','Order Book'],
  ['HEATMAP','Heatmap'],
  ['CUSTOM','Custom'],
] as const;

function LevelSourceManager({onClose,onSwitch,onRequirements,onAppearance,onChanged}:{onClose:()=>void;onSwitch:()=>void;onRequirements:()=>void;onAppearance:()=>void;onChanged:()=>Promise<void>}){
  const [items,setItems]=useState<LevelSourceType[]>([]);
  const [msg,setMsg]=useState('');
  const [newLabel,setNewLabel]=useState('');
  const [newGroup,setNewGroup]=useState('CUSTOM');
  const [newDescription,setNewDescription]=useState('');
  const [editingId,setEditingId]=useState<string|null>(null);
  const [editLabel,setEditLabel]=useState('');
  const [editGroup,setEditGroup]=useState('');
  const [editDescription,setEditDescription]=useState('');

  async function load(){try{setItems(await localApi.listAllLevelSources());}catch(e){setMsg(String(e));}}
  useEffect(()=>{void load();},[]);

  async function add(){
    if(!newLabel.trim())return;
    try{
      await localApi.createLevelSource({label:newLabel.trim(),source_group:newGroup,description:newDescription.trim()||null});
      setNewLabel('');setNewGroup('CUSTOM');setNewDescription('');setMsg('Level source added.');
      await load();await onChanged();
    }catch(e){setMsg(String(e));}
  }

  function beginEdit(x:LevelSourceType){
    setEditingId(x.source_type_id);setEditLabel(x.label);setEditGroup(x.source_group);setEditDescription(x.description||'');setMsg('');
  }

  async function saveEdit(x:LevelSourceType){
    try{
      await localApi.updateLevelSource({
        source_type_id:x.source_type_id,label:editLabel.trim(),source_group:editGroup,
        description:editDescription.trim()||null,active:x.active,display_order:x.display_order
      });
      setEditingId(null);setMsg('Level source updated. Stable source ID preserved.');
      await load();await onChanged();
    }catch(e){setMsg(String(e));}
  }

  async function toggleActive(x:LevelSourceType){
    try{
      await localApi.updateLevelSource({
        source_type_id:x.source_type_id,label:x.label,source_group:x.source_group,
        description:x.description??null,active:!x.active,display_order:x.display_order
      });
      setMsg(x.active?'Level source deactivated. Historical references are preserved.':'Level source activated.');
      await load();await onChanged();
    }catch(e){setMsg(String(e));}
  }

  async function move(id:string,delta:number){
    const i=items.findIndex(x=>x.source_type_id===id);const j=i+delta;
    if(i<0||j<0||j>=items.length)return;
    const next=[...items];[next[i],next[j]]=[next[j],next[i]];
    try{
      const saved=await localApi.reorderLevelSources(next.map(x=>x.source_type_id));
      setItems(saved);setMsg('Display order saved.');await onChanged();
    }catch(e){setMsg(String(e));}
  }

  const groupLabel=(v:string)=>LEVEL_SOURCE_GROUPS.find(x=>x[0]===v)?.[1]??v.replaceAll('_',' ');
  return <div className="guideOverlay" onClick={onClose}><div className="guideCard sourceManagerCard" onClick={e=>e.stopPropagation()}>
    <div className="panelTitle"><div><h2><JournalIcon name="level"/>Level Source Manager</h2><p className="subtle">Controls the provenance choices under “Why is this level important?”. IDs stay stable for analytics and history.</p></div><div className="headerActions"><button onClick={onAppearance}>Appearance</button><button onClick={onRequirements}>Field requirements</button><button onClick={onSwitch}>Instruments</button><button onClick={onClose}>Close</button></div></div>
    <div className="inlineEditor"><h3>Add source</h3><div className="formGrid">
      <label>Name<input value={newLabel} onChange={e=>setNewLabel(e.target.value)} placeholder="e.g. Weekly POC"/></label>
      <label>Category<select value={newGroup} onChange={e=>setNewGroup(e.target.value)}>{LEVEL_SOURCE_GROUPS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      <label>Description <small>Optional</small><input value={newDescription} onChange={e=>setNewDescription(e.target.value)} placeholder="Short definition for future reference"/></label>
    </div><div className="rowActions"><button className="primary" disabled={!newLabel.trim()} onClick={add}>Add source</button></div></div>
    {msg&&<p className="subtle">{msg}</p>}
    <div className="tradeList sourceManagerList">{items.map((x,i)=>{
      const protectedSource=x.code==='MANUAL'||x.code==='OTHER';
      return <div className="tradeRow sourceManagerRow" key={x.source_type_id}>
        {editingId===x.source_type_id?<div className="sourceManagerEdit"><div className="formGrid">
          <label>Name<input value={editLabel} onChange={e=>setEditLabel(e.target.value)}/></label>
          <label>Category<select disabled={protectedSource} value={editGroup} onChange={e=>setEditGroup(e.target.value)}>{protectedSource?<option value={x.source_group}>{groupLabel(x.source_group)}</option>:LEVEL_SOURCE_GROUPS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
          <label>Description<input value={editDescription} onChange={e=>setEditDescription(e.target.value)}/></label>
        </div><div className="rowActions"><button onClick={()=>setEditingId(null)}>Cancel</button><button className="primary" disabled={!editLabel.trim()} onClick={()=>saveEdit(x)}>Save</button></div></div>:<>
          <div><b>{x.label}</b><small>{groupLabel(x.source_group)} · {x.user_defined?'Custom source':'Built-in'} · {x.active?'Active':'Inactive'}</small>{x.description&&<span>{x.description}</span>}</div>
          <div className="rowActions"><button disabled={i===0} onClick={()=>move(x.source_type_id,-1)}>↑</button><button disabled={i===items.length-1} onClick={()=>move(x.source_type_id,1)}>↓</button><button onClick={()=>beginEdit(x)}>Edit</button><button disabled={protectedSource} onClick={()=>toggleActive(x)}>{x.active?'Deactivate':'Activate'}</button></div>
        </>}
      </div>;
    })}</div>
    <p className="guideTip">Manual and Other stay active by design. Deactivation affects future pickers only; historical candidate references are not deleted.</p>
  </div></div>;
}

function MiniZone({c}:{c:CurrentCandidate}){
  return <div className="miniZone"><b>{c.label||'Zone'}</b><small>{c.current_status}</small><small>{c.price_mode==='RANGE'?`${c.price_from}–${c.price_to}`:c.reference_price??'No fixed price'}</small></div>;
}

// Presentation only: never change the persisted source ID or category.
function groupLevelSourcesForDisplay(sources:LevelSourceType[]):[string,LevelSourceType[]][]{
  const groups:Record<string,LevelSourceType[]>={};
  const order=['Price Action & Reference Levels','Market Structure','Volume Profile & Auction','Executed Volume & Order Flow','Order Book & Liquidity','Custom & Other'];
  const profileCodes=new Set(['VAH','VAL','POC','HOURLY_POC','HVN','LVN','VWAP','TWAP','VWAP_UPPER','VWAP_LOWER','DEVELOPING_POC','NAKED_POC']);
  for(const source of sources){
    const group=source.source_group;
    const label=group==='PRICE_AUCTION'?(profileCodes.has(source.code)?order[2]:order[0]):group==='STRUCTURE'?order[1]:group==='VOLUME'?order[3]:group==='ORDER_BOOK'||group==='HEATMAP'?order[4]:['CUSTOM','MANUAL','OTHER'].includes(group)?order[5]:group;
    (groups[label]??=[]).push(source);
  }
  const known=order.slice(0,-1).filter(g=>groups[g]);
  const extra=Object.keys(groups).filter(g=>!order.includes(g));
  return [...known,...extra,...(groups[order[5]]?[order[5]]:[])].map(g=>[g,[...groups[g]].sort((a,b)=>Number(a.code==='OTHER')-Number(b.code==='OTHER'))]);
}

function SourcePicker({grouped,selected,toggle,onCreateSource,onCreateZoneSource,compact=false}:{grouped:[string,LevelSourceType[]][];onCreateSource?:(label:string,group:string)=>Promise<LevelSourceType>;onCreateZoneSource?:(label:string,group:string)=>void;selected:string[];toggle:(id:string)=>void;compact?:boolean}){
  const [query,setQuery]=useState('');
  const [adding,setAdding]=useState(false);
  const [newName,setNewName]=useState('');
  const [newGroup,setNewGroup]=useState('CUSTOM');
  const [addBusy,setAddBusy]=useState(false);
  const addLock=useRef(false);
  const [addError,setAddError]=useState('');
  async function addSource(zoneOnly=false){
    if(!onCreateSource||addLock.current||!newName.trim())return;
    if(grouped.some(([,items])=>items.some(x=>x.label.trim().toLowerCase()===newName.trim().toLowerCase()))){setAddError('A source with this name already exists.');return;}
    addLock.current=true;setAddBusy(true);setAddError('');
    try{
      if(zoneOnly&&onCreateZoneSource)onCreateZoneSource(newName.trim(),newGroup);
      else {const item=await onCreateSource(newName.trim(),newGroup);toggle(item.source_type_id);}
      setNewName('');setAdding(false);setQuery('');
    }
    catch(e){setAddError(String(e));}finally{addLock.current=false;setAddBusy(false);}
  }
  const [favoriteIds,setFavoriteIds]=useState<string[]>([]);
  const [editFavorites,setEditFavorites]=useState(false);
  const [favoriteError,setFavoriteError]=useState('');
  const favoriteBusy=useRef(false);
  useEffect(()=>{
    let current=true;
    let legacy:string[]=[];
    try {
      const value:unknown=JSON.parse(localStorage.getItem('ptj.levelSourceFavorites.v1')??'[]');
      if(Array.isArray(value))legacy=value.filter((item):item is string=>typeof item==='string');
    }catch{}
    const reload=()=>void localApi.levelSourceFavorites(legacy).then(ids=>{
      if(current){setFavoriteIds(ids);setFavoriteError('');}
    }).catch(error=>{if(current)setFavoriteError(String(error));});
    reload();
    window.addEventListener('ptj-level-source-favorites',reload);
    return ()=>{current=false;window.removeEventListener('ptj-level-source-favorites',reload);};
  },[]);
  const favorites=grouped.flatMap(([,items])=>items).filter(s=>favoriteIds.includes(s.source_type_id));
  async function toggleFavorite(id:string){
    if(favoriteBusy.current)return;
    favoriteBusy.current=true;
    try{
      setFavoriteIds(await localApi.levelSourceFavorites([],id));
      setFavoriteError('');
      window.dispatchEvent(new Event('ptj-level-source-favorites'));
    }catch(error){setFavoriteError(String(error));}
    finally{favoriteBusy.current=false;}
  }
  const q=query.trim().toLowerCase();
  const chosen=grouped.flatMap(([,items])=>items).filter(s=>selected.includes(s.source_type_id));
  const chip=(s:LevelSourceType)=><button type="button" aria-pressed={selected.includes(s.source_type_id)} className={selected.includes(s.source_type_id)?'chip selected':'chip'} key={s.source_type_id} onClick={()=>editFavorites?toggleFavorite(s.source_type_id):toggle(s.source_type_id)}>{editFavorites?(favoriteIds.includes(s.source_type_id)?"★ ":"☆ "):""}{s.label}</button>;
  return <details key={compact?'compact':'expanded'} open={!compact?true:undefined}><summary><JournalIcon name="level"/>Why does this location matter? <small>Level sources, not live evidence</small> {selected.length>0&&<small>({selected.length} selected)</small>} <FieldHelp id="candidate.sources"/></summary>
    {onCreateSource&&<div className="rowActions"><button type="button" disabled={addBusy} onClick={()=>{setAdding(v=>!v);setAddError('')}}>{adding?'Cancel':'+ Add source'}</button></div>}
    {adding&&<div className="inlineEditor"><label>Source name<input value={newName} onChange={e=>setNewName(e.target.value)} disabled={addBusy}/></label><label>Category<select value={newGroup} onChange={e=>setNewGroup(e.target.value)} disabled={addBusy}>{LEVEL_SOURCE_GROUPS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><button type="button" disabled={addBusy||!newName.trim()} onClick={()=>void addSource()}>Save to library &amp; select</button>{onCreateZoneSource&&<button type="button" disabled={addBusy||!newName.trim()} onClick={()=>void addSource(true)}>Add to this Zone only</button>}{addError&&<p role="alert">{addError}</p>}<p className="subtle">Zone-only sources are saved with the Zone.</p></div>}
    <label>Search level sources<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name or category"/></label>
    <div className="sourceGroup"><div className="rowActions"><strong>Favorites</strong><button type="button" onClick={()=>setEditFavorites(v=>!v)}>{editFavorites?'Done':'Edit favorites'}</button></div>{favoriteError&&<p role="alert">{favoriteError}</p>}{editFavorites&&<p className="subtle">Select sources below to add or remove favorites. Zone selections are unchanged.</p>}{favorites.length>0?<div className="chips">{favorites.map(chip)}</div>:<p className="subtle">No favorites yet.</p>}</div>
    {chosen.length>0&&<div className="sourceGroup"><strong>Selected sources</strong><div className="chips">{chosen.map(chip)}</div></div>}
    {grouped.map(([group,items])=>{
      const visible=items.filter(s=>!q||group.toLowerCase().includes(q)||s.label.toLowerCase().includes(q)||s.code.toLowerCase().includes(q));
      return visible.length>0?<details className="sourceGroup" key={group} open={q||items.some(s=>selected.includes(s.source_type_id))?true:undefined}><summary><strong>{group.replaceAll('_',' ')}</strong> <small>({items.filter(s=>selected.includes(s.source_type_id)).length} selected)</small></summary><div className="chips">{visible.map(chip)}</div></details>:null;
    })}
    {q&&!grouped.some(([group,items])=>items.some(s=>group.toLowerCase().includes(q)||s.label.toLowerCase().includes(q)||s.code.toLowerCase().includes(q)))&&<p className="subtle">No matching level sources.</p>}
  </details>;
}

function appendZoneSource(rows:CandidateSourceInput[],label:string,group:string):CandidateSourceInput[]{
  if(rows.some(row=>(row.zone_source?.label??row.source_label)?.trim().toLowerCase()===label.toLowerCase())){
    throw new Error('A source with this name is already selected.');
  }
  return [...rows,{source_type_id:crypto.randomUUID(),zone_source:{label,group}}];
}

function LevelOriginRows({rows,onChange,grouped}:{rows:CandidateSourceInput[];onChange:(rows:CandidateSourceInput[])=>void;grouped:[string,LevelSourceType[]][]}){
  const options=['Current Session','Prior Session','Overnight Session','Daily','Prior Day','Weekly','Prior Week','Monthly','Prior Month','H4','H1','M30','M15','M5','M1','Range Chart','Not Applicable'];
  const all=grouped.flatMap(([,items])=>items);
  if(!rows.length)return null;
  return <div className="sourceGroup"><strong>Selected sources — Origin / Reference</strong><p className="subtle">Optional provenance of each level, not the chart used for execution.</p>{rows.map((row,i)=><div className="rowActions" key={i}><label>{row.zone_source?.label??row.source_label??all.find(x=>x.source_type_id===row.source_type_id)?.label??row.source_type_id}<select value={row.level_origin??''} onChange={e=>onChange(rows.map((x,n)=>n===i?{...x,level_origin:e.target.value||null}:x))}><option value="">Unknown / not recorded</option>{[...new Set([...options,...(row.level_origin?[row.level_origin]:[])])].map(x=><option key={x}>{x}</option>)}</select></label><button type="button" onClick={()=>onChange([...rows,{source_type_id:row.source_type_id,zone_source:row.zone_source,source_label:row.source_label}])}>+ Origin</button><button type="button" onClick={()=>onChange(rows.filter((_,n)=>n!==i))}>Remove</button></div>)}</div>;
}

function CandidateEditor({candidate,patch,groupedSources,onCreateSource,selected,toggleSource,tickStep,requirementOverrides,fieldVisibility,fieldPlacements,fieldText,fieldOrder,quickMode,validationPrefix,validationErrors,clearValidation}:{candidate:CandidateDraftInput;patch:(p:Partial<CandidateDraftInput>)=>void;groupedSources:[string,LevelSourceType[]][];onCreateSource:(label:string,group:string)=>Promise<LevelSourceType>;selected:string[];toggleSource:(id:string)=>void;tickStep:number;requirementOverrides:RequirementOverrides;fieldVisibility:Record<string,boolean>;fieldPlacements:Record<string,FieldPlacement>;fieldText:Record<string,{label?:string;help?:string}>;fieldOrder:Record<string,number>;quickMode:boolean;validationPrefix:string;validationErrors:string[];clearValidation:(id:string)=>void}){
  const err=(suffix:string)=>validationErrors.includes(`${validationPrefix}.${suffix}`)?'validationFieldError':'';
  const errorText=(suffix:string)=>validationErrors.includes(`${validationPrefix}.${suffix}`)?<small role="alert" className="validationInlineError">Required: enter a valid {suffix==='priceFrom'?'range start price':suffix==='priceTo'?'range end price':'single price'}.</small>:null;
  const clear=(suffix:string)=>clearValidation(`${validationPrefix}.${suffix}`);
  return <><p className="subtle">Where are you watching, what must happen before entry, and what cancels the idea?</p><div className="formGrid">{orderFieldIdsWithinSection(["candidate.label","candidate.intent","candidate.trendRelationship"],fieldOrder).map(id=><div key={id} style={{display:'contents'}}>{id==='candidate.label'?(isFieldPresented('candidate.label',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label data-validation-id={`${validationPrefix}.label`} className={err('label')}>{fieldText['candidate.label']?.label?.trim()||'Name this zone'} <small>{isUserRequired('candidate.label',requirementOverrides)?'Required by you':'Optional'}</small>{fieldText['candidate.label']?.help&&<small title={fieldText['candidate.label'].help}>ⓘ</small>}<input value={candidate.label??''} onChange={e=>{patch({label:e.target.value});clear('label')}} placeholder="e.g. Upper High"/></label>):id==='candidate.intent'?(<label>{fieldText['candidate.intent']?.label?.trim()||'What trade direction are you planning here?'} {fieldText['candidate.intent']?.help&&<small title={fieldText['candidate.intent'].help}>ⓘ</small>} <small>Planned trade direction, not market outlook</small> <FieldHelp id="candidate.intent" value={candidate.directional_intent}/><select value={candidate.directional_intent} onChange={e=>patch({directional_intent:e.target.value as CandidateDraftInput['directional_intent']})}>{['LONG','SHORT','CONDITIONAL','WATCH','UNKNOWN'].map(x=><option key={x}>{x}</option>)}</select></label>):(<details className="guidedMore"><summary><JournalIcon name="analytics"/>More details — trend context</summary><label>{fieldText['candidate.trendRelationship']?.label?.trim()||'How does this idea relate to the trend?'} <small>Role vs trend</small> <FieldHelp id="candidate.trendRelationship" text={fieldText['candidate.trendRelationship']} value={candidate.trend_relationship??'UNCLEAR'}/><select value={candidate.trend_relationship??'UNCLEAR'} onChange={e=>patch({trend_relationship:e.target.value as CandidateDraftInput['trend_relationship']})}>{['WITH_TREND','COUNTERTREND','CONTINUATION_AFTER_CORRECTION','REVERSAL','NA','UNCLEAR'].map(x=><option key={x}>{x}</option>)}</select></label></details>)}</div>)}<label>{fieldText['candidate.priceMode']?.label?.trim()||'At what price?'} {fieldText['candidate.priceMode']?.help&&<small title={fieldText['candidate.priceMode'].help}>ⓘ</small>} <small>Single price, range or not fixed yet</small> <FieldHelp id="candidate.priceMode" value={candidate.price_mode}/><select value={candidate.price_mode} onChange={e=>{patch({price_mode:e.target.value as CandidateDraftInput['price_mode']});clear('price');clear('priceFrom');clear('priceTo')}}><option value="RANGE">Price range</option><option value="SINGLE">Single price</option><option value="UNSPECIFIED">No fixed price yet</option></select></label>{candidate.price_mode==='RANGE'&&<><label data-validation-id={`${validationPrefix}.priceFrom`} className={err('priceFrom')}>{fieldText['candidate.price']?.label?.trim()?fieldText['candidate.price'].label+' — From':'From'} <FieldHelp id="candidate.price" text={fieldText['candidate.price']}/><input type="number" step={tickStep} value={candidate.price_from??''} onChange={e=>{patch({price_from:e.target.value?Number(e.target.value):null});clear('priceFrom')}}/>{errorText('priceFrom')}</label><label data-validation-id={`${validationPrefix}.priceTo`} className={err('priceTo')}>{fieldText['candidate.price']?.label?.trim()?fieldText['candidate.price'].label+' — To':'To'} <FieldHelp id="candidate.price" text={fieldText['candidate.price']}/><input type="number" step={tickStep} value={candidate.price_to??''} onChange={e=>{patch({price_to:e.target.value?Number(e.target.value):null});clear('priceTo')}}/>{errorText('priceTo')}</label></>}{candidate.price_mode==='SINGLE'&&<label data-validation-id={`${validationPrefix}.price`} className={err('price')}>{fieldText['candidate.price']?.label?.trim()||'Price'} <FieldHelp id="candidate.price" text={fieldText['candidate.price']}/><input type="number" step={tickStep} value={candidate.reference_price??''} onChange={e=>{patch({reference_price:e.target.value?Number(e.target.value):null});clear('price')}}/>{errorText('price')}</label>}{isFieldPresented('candidate.requiredConditions',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<details style={{order:10+orderFieldIdsWithinSection(['candidate.requiredConditions','candidate.invalidationConditions'],fieldOrder).indexOf('candidate.requiredConditions')}} className="guidedMore" open={isUserRequired('candidate.requiredConditions',requirementOverrides)||validationErrors.includes(`${validationPrefix}.requiredConditions`)||candidate.required_conditions.some(v=>v.trim())?true:undefined} ><summary>{fieldText['candidate.requiredConditions']?.label?.trim()||'Entry conditions'} {isUserRequired('candidate.requiredConditions',requirementOverrides)?'— Required by you':'— Optional'} {fieldText['candidate.requiredConditions']?.help&&<small title={fieldText['candidate.requiredConditions'].help}>ⓘ</small>}</summary><label data-validation-id={`${validationPrefix}.requiredConditions`} className={err('requiredConditions')}>What must you see before entry? <small>Planned conditions, not observed evidence</small> <RequirementBadge id="candidate.requiredConditions" overrides={requirementOverrides}/> <FieldHelp id="candidate.requiredConditions"/><textarea value={candidate.required_conditions.join('\n')} onChange={e=>{patch({required_conditions:e.currentTarget.value.split(/\r?\n/)});clear('requiredConditions')}} placeholder={isUserRequired('candidate.requiredConditions',requirementOverrides)?'Required by you — one condition per line':'One condition per line'}/></label></details>}{isFieldPresented('candidate.invalidationConditions',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<details style={{order:10+orderFieldIdsWithinSection(['candidate.requiredConditions','candidate.invalidationConditions'],fieldOrder).indexOf('candidate.invalidationConditions')}} className="guidedMore" open={isUserRequired('candidate.invalidationConditions',requirementOverrides)||validationErrors.includes(`${validationPrefix}.invalidationConditions`)||candidate.invalidation_conditions.some(v=>v.trim())?true:undefined} ><summary>{fieldText['candidate.invalidationConditions']?.label?.trim()||'Abandon conditions'} {isUserRequired('candidate.invalidationConditions',requirementOverrides)?'— Required by you':'— Optional'} {fieldText['candidate.invalidationConditions']?.help&&<small title={fieldText['candidate.invalidationConditions'].help}>ⓘ</small>}</summary><label data-validation-id={`${validationPrefix}.invalidationConditions`} className={err('invalidationConditions')}>When would you abandon this idea? <small>Thesis invalidation, not the stop order</small> <RequirementBadge id="candidate.invalidationConditions" overrides={requirementOverrides}/> <FieldHelp id="candidate.invalidationConditions"/><textarea value={candidate.invalidation_conditions.join('\n')} onChange={e=>{patch({invalidation_conditions:e.currentTarget.value.split(/\r?\n/)});clear('invalidationConditions')}} placeholder={isUserRequired('candidate.invalidationConditions',requirementOverrides)?'Required by you — one condition per line':'One condition per line'}/></label></details>}</div>{isFieldPresented('candidate.sources',quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<div data-validation-id={`${validationPrefix}.sources`} className={err('sources')}><p className="subtle">{fieldText['candidate.sources']?.label?.trim()||'Level sources'}{isUserRequired('candidate.sources',requirementOverrides)?' — Required by you':''}{fieldText['candidate.sources']?.help&&<small title={fieldText['candidate.sources'].help}> ⓘ</small>}</p><SourcePicker grouped={groupedSources} onCreateSource={onCreateSource} selected={selected} toggle={id=>{toggleSource(id);clear('sources')}} compact={!isUserRequired('candidate.sources',requirementOverrides)&&!validationErrors.includes(`${validationPrefix}.sources`)} onCreateZoneSource={(label,group)=>patch({sources:appendZoneSource(candidate.sources,label,group)})}/><LevelOriginRows rows={candidate.sources} onChange={sources=>{patch({sources});clear('sources')}} grouped={groupedSources}/></div>}</>;
}


function AttachmentPanel({fieldOrder,ownerType,ownerId,defaultStage,title,compact=false,quickMode,fieldVisibility,fieldPlacements,requirementOverrides,fieldText}:{fieldOrder:Record<string,number>;ownerType:'SESSION'|'CANDIDATE'|'DECISION'|'TRADE'|'REVIEW';ownerId:string;defaultStage:typeof ATTACHMENT_STAGES[number];title:string;compact?:boolean;quickMode:boolean;fieldVisibility:Record<string,boolean>;fieldPlacements:Record<string,FieldPlacement>;requirementOverrides:RequirementOverrides;fieldText:Record<string,{label?:string;help?:string}>}){
  const [items,setItems]=useState<Attachment[]>([]);
  const [stage,setStage]=useState<typeof ATTACHMENT_STAGES[number]>(defaultStage);
  const [caption,setCaption]=useState('');
  const editCaptionInputRef=useRef<HTMLInputElement>(null);
  const [editCaptionMissing,setEditCaptionMissing]=useState(false);
  const captionInputRef=useRef<HTMLInputElement>(null);
  const [preview,setPreview]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState(false);
  const [msg,setMsg]=useState('');
  const [lightboxId,setLightboxId]=useState<string|null>(null);
  const [editingId,setEditingId]=useState<string|null>(null);
  const [editStage,setEditStage]=useState<typeof ATTACHMENT_STAGES[number]>('OTHER');
  const [editCaption,setEditCaption]=useState('');
  async function refresh(){try{setItems(await localApi.listAttachments(ownerType,ownerId));}catch(e){setMsg(String(e))}}
  useEffect(()=>{refresh()},[ownerType,ownerId]);
  useEffect(()=>{setStage(defaultStage)},[defaultStage]);
  useEffect(()=>{
    if(!lightboxId)return;
    const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setLightboxId(null); if(e.key==='ArrowLeft')stepLightbox(-1); if(e.key==='ArrowRight')stepLightbox(1);}
    window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);
  },[lightboxId,items]);
  async function add(){
    // A screenshot has no required caption until the trader actually chooses to add one.
    const captionIssue=attachmentCaptionIssue(requirementOverrides,caption);
    if(captionIssue){
      setMsg('Missing required field: '+captionIssue.label+'.');
      revealDestination(captionInputRef.current,'center');
      captionInputRef.current?.focus({preventScroll:true});
      return;
    }
    try{
      const picked=await open({multiple:false,filters:[{name:'Screenshots',extensions:['png','jpg','jpeg','webp']}]});
      if(!picked||Array.isArray(picked))return;
      setBusy(true);setMsg('');
      await localApi.importAttachment({owner_type:ownerType,owner_id:ownerId,stage,source_path:picked,caption:caption||null});
      setCaption('');await refresh();setMsg('Screenshot saved locally.');
    }catch(e){setMsg(String(e))}finally{setBusy(false)}
  }
  async function ensurePreview(a:Attachment){
    if(preview[a.attachment_id])return preview[a.attachment_id];
    const u=await localApi.attachmentDataUrl(a.attachment_id);setPreview(p=>({...p,[a.attachment_id]:u}));return u;
  }
  async function show(a:Attachment){
    try{await ensurePreview(a);setLightboxId(a.attachment_id)}catch(e){setMsg(String(e))}
  }
  function stepLightbox(delta:number){
    if(!lightboxId||items.length<2)return;
    const i=items.findIndex(x=>x.attachment_id===lightboxId);
    const next=items[(i+delta+items.length)%items.length];
    if(next)void show(next);
  }
  function beginEdit(a:Attachment){
    setEditingId(a.attachment_id);setEditStage(a.stage as typeof ATTACHMENT_STAGES[number]);setEditCaption(a.caption||'');setEditCaptionMissing(false);setMsg('');
  }
  async function saveEdit(a:Attachment){
    const captionIssue=attachmentCaptionIssue(requirementOverrides,editCaption);
    if(captionIssue){
      setEditCaptionMissing(true);
      setMsg('Missing required field: '+(fieldText['attachment.caption']?.label?.trim()||captionIssue.label)+'.');
      const input=editCaptionInputRef.current;
      revealDestination(input?.closest('label'));input?.focus({preventScroll:true});
      return;
    }
    try{
      setBusy(true);await localApi.updateAttachment({attachment_id:a.attachment_id,stage:editStage,caption:editCaption||null});
      setEditingId(null);await refresh();setMsg('Screenshot details updated.');
    }catch(e){setMsg(String(e))}finally{setBusy(false)}
  }
  async function replaceFile(a:Attachment){
    try{
      const picked=await open({multiple:false,filters:[{name:'Screenshots',extensions:['png','jpg','jpeg','webp']}]});
      if(!picked||Array.isArray(picked))return;
      setBusy(true);await localApi.replaceAttachmentFile({attachment_id:a.attachment_id,source_path:picked});
      setPreview(p=>{const n={...p};delete n[a.attachment_id];return n});await refresh();setMsg('Screenshot file replaced.');
    }catch(e){setMsg(String(e))}finally{setBusy(false)}
  }
  async function remove(a:Attachment){
    if(!window.confirm('Delete this screenshot from the journal and local attachment storage?'))return;
    try{
      setBusy(true);await localApi.deleteAttachment(a.attachment_id);
      setPreview(p=>{const n={...p};delete n[a.attachment_id];return n});if(lightboxId===a.attachment_id)setLightboxId(null);await refresh();setMsg('Screenshot deleted.');
    }catch(e){setMsg(String(e))}finally{setBusy(false)}
  }
  const lightboxItem=items.find(x=>x.attachment_id===lightboxId)??null;
  return <div className={compact?'attachmentBox compact':'panel attachmentBox'}>
    <div className="panelTitle"><div><h3>{title}</h3><p className="subtle">Optional · stored locally and included in full backup.</p></div><button disabled={busy} onClick={add}>{busy?'Saving…':'+ Screenshot'}</button></div>
    <div className="attachmentControls">{orderFieldIdsWithinSection(ATTACHMENT_METADATA_ORDER,fieldOrder).map(id=>
      id==='attachment.stage' ? <label key={id}>{fieldText['attachment.stage']?.label?.trim()||"Stage"} {fieldText['attachment.stage']?.help&&<small title={fieldText['attachment.stage'].help}>ⓘ</small>}<select value={stage} onChange={e=>setStage(e.target.value as typeof ATTACHMENT_STAGES[number])}>{ATTACHMENT_STAGES.map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label>
        : isFieldPresented("attachment.caption",quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label key={id} data-validation-id="attachment.caption">{fieldText["attachment.caption"]?.label?.trim()||"Caption"} <small>{requirementLabel("attachment.caption",requirementOverrides)}</small>{fieldText["attachment.caption"]?.help&&<small title={fieldText["attachment.caption"].help}>ⓘ</small>}<input ref={captionInputRef} value={caption} onChange={e=>{setCaption(e.target.value);setMsg("")}} placeholder="Only if useful"/></label>)}
    </div>
    {msg&&<p className="subtle">{msg}</p>}
    {items.length>0&&<div className="attachmentGrid">{items.map(a=><div className="attachmentCard" key={a.attachment_id}>
      {preview[a.attachment_id]?<button className="thumbButton" onClick={()=>show(a)}><img src={preview[a.attachment_id]} alt={a.caption||a.original_filename||'Trading screenshot'}/></button>:<button className="previewButton" onClick={()=>show(a)}>Preview</button>}
      <small>{a.stage.replaceAll('_',' ')} · {a.original_filename||'image'}</small>{a.caption&&<span>{a.caption}</span>}
      {editingId===a.attachment_id?<div className="attachmentEdit">{orderFieldIdsWithinSection(ATTACHMENT_METADATA_ORDER,fieldOrder).map(id=>id==='attachment.stage'?<label key={id}>{fieldText['attachment.stage']?.label?.trim()||'Stage'} {fieldText['attachment.stage']?.help&&<small title={fieldText['attachment.stage'].help}>ⓘ</small>}<select value={editStage} onChange={e=>setEditStage(e.target.value as typeof ATTACHMENT_STAGES[number])}>{ATTACHMENT_STAGES.map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label>:<label key={id} className={editCaptionMissing?'validationFieldError':''}>{fieldText['attachment.caption']?.label?.trim()||'Caption'} <small>{requirementLabel('attachment.caption',requirementOverrides)}</small>{fieldText['attachment.caption']?.help&&<small title={fieldText['attachment.caption'].help}>ⓘ</small>}<input ref={editCaptionInputRef} aria-invalid={editCaptionMissing} value={editCaption} onChange={e=>{setEditCaption(e.target.value);setEditCaptionMissing(false);setMsg('')}}/></label> )}<div className="attachmentActions"><button onClick={()=>setEditingId(null)}>Cancel</button><button className="primary" disabled={busy} onClick={()=>saveEdit(a)}>Save</button></div></div>:<div className="attachmentActions"><button onClick={()=>show(a)}>Open</button><button onClick={()=>beginEdit(a)}>Edit</button><button disabled={busy} onClick={()=>replaceFile(a)}>Replace</button><button className="dangerButton" disabled={busy} onClick={()=>remove(a)}>Delete</button></div>}
    </div>)}</div>}
    {lightboxItem&&preview[lightboxItem.attachment_id]&&<div className="imageLightbox" onClick={()=>setLightboxId(null)}><div className="imageLightboxCard" onClick={e=>e.stopPropagation()}><div className="imageLightboxHead"><div><b>{lightboxItem.stage.replaceAll('_',' ')}</b><span>{lightboxItem.caption||lightboxItem.original_filename||'Screenshot'}</span></div><button onClick={()=>setLightboxId(null)}>Close</button></div><img src={preview[lightboxItem.attachment_id]} alt={lightboxItem.caption||lightboxItem.original_filename||'Trading screenshot'}/>{items.length>1&&<div className="lightboxNav"><button onClick={()=>stepLightbox(-1)}>← Previous</button><button onClick={()=>stepLightbox(1)}>Next →</button></div>}</div></div>}
  </div>
}

