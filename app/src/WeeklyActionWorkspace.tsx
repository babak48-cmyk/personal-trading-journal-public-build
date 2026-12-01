import {JournalIcon} from './JournalIcon';
import {isUserRequired,type RequirementOverrides} from './fieldDefinitions';
import {workflowRequiredMissing} from './fieldInventory';
import {revealDestination} from './workflowDestination';
import {isWorkflowDraftFieldPresented,type FieldPlacement} from './fieldInventory';
import {useEffect,useRef,useState} from 'react';
import {localApi,type JournalFilter,type WeeklyActionEvent,type SaveWeeklyActionInput} from './services/localApi';

/** Deliberately optional post-session learning. Never shown during live entry. */
export function WeeklyActionWorkspace(props:{weekStart:string;appliedFilter:JournalFilter;suggestedAction:string;onDraft:(id:string,dirty:boolean)=>void;databasePath:string;quickMode:boolean;fieldVisibility:Record<string,boolean>;fieldPlacements:Record<string,FieldPlacement>;fieldText:Record<string,{label?:string;help?:string}>;requirementOverrides:RequirementOverrides}){
  return <WeeklyActionWorkspaceScope key={JSON.stringify([props.databasePath,props.weekStart,props.appliedFilter])} {...props}/>;
}
function WeeklyActionWorkspaceScope({weekStart,appliedFilter,suggestedAction,onDraft,databasePath,quickMode,fieldVisibility,fieldPlacements,fieldText,requirementOverrides}:{
  weekStart:string;appliedFilter:JournalFilter;suggestedAction:string;onDraft:(id:string,dirty:boolean)=>void;databasePath:string;quickMode:boolean;fieldVisibility:Record<string,boolean>;fieldPlacements:Record<string,FieldPlacement>;fieldText:Record<string,{label?:string;help?:string}>;requirementOverrides:RequirementOverrides;
}){
  const labelFor=(id:string,fallback:string)=>fieldText[id]?.label?.trim()||fallback;
  const helpFor=(id:string)=>fieldText[id]?.help?<small title={fieldText[id].help}> ⓘ</small>:null;
  const filterSnapshot=JSON.stringify(appliedFilter);
  const [history,setHistory]=useState<WeeklyActionEvent[]|null>(null);
  const [weekHistory,setWeekHistory]=useState<WeeklyActionEvent[]|null>(null);
  const [recoveryScope,setRecoveryScope]=useState<string|null>(null);
  const activeSnapshot=recoveryScope??filterSnapshot;
  const [allowSeparateCommitment,setAllowSeparateCommitment]=useState(false);
  const [draft,setDraft]=useState('');
  const [followUp,setFollowUp]=useState('');
  const [note,setNote]=useState('');
  const [missingNote,setMissingNote]=useState(false);
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [uncertain,setUncertain]=useState(false);
  const [edited,setEdited]=useState(false);
  const [scopeWarning,setScopeWarning]=useState(false);
  const pendingInput=useRef<SaveWeeklyActionInput|null>(null);
  const pendingReceipt=useRef<string|null>(null);
  const currentRequest=useRef(0);
  const saveLock=useRef(false);
  const latestScope=useRef('');
  const scope=weekStart+'|'+activeSnapshot;
  const draftOwner='weekly:'+JSON.stringify([databasePath,weekStart,activeSnapshot]);
  const draftBlocked=edited||busy||uncertain;
  useEffect(()=>{onDraft(draftOwner,draftBlocked);return()=>onDraft(draftOwner,false);},[draftOwner,draftBlocked,onDraft]);
  function markEdited(){setEdited(true);onDraft(draftOwner,true);}
  function selectHistory(snapshot:string|null){if(saveLock.current||busy||uncertain||edited){setScopeWarning(true);return;}setRecoveryScope(snapshot);}
  function matchesInput(row:WeeklyActionEvent,input:SaveWeeklyActionInput){return row.week_start===input.week_start&&row.filter_snapshot_json===input.filter_snapshot_json&&row.event_kind===input.event_kind&&row.action_text===input.action_text&&row.note===input.note&&row.based_on_event_id===input.based_on_event_id;}
  function discardDraft(){if(saveLock.current||busy||uncertain)return;setDraft(suggestedAction);setFollowUp('');setNote('');setEdited(false);setScopeWarning(false);setNotice('Unsaved inputs discarded; saved history unchanged.');onDraft(draftOwner,false);}
  const commitments=history?.filter(event=>event.event_kind==='COMMITMENT')??[];
  const commitment=commitments[0]??null;
  const ambiguous=commitments.length>1;
  const otherCommitments=weekHistory?.filter(event=>event.event_kind==='COMMITMENT'&&!history?.some(row=>row.action_event_id===event.action_event_id))??[];
  const recoveryRequired=history!==null&&!commitment&&otherCommitments.length>0;
  const writingBlocked=!databasePath||busy||uncertain||ambiguous||history===null||weekHistory===null||(recoveryRequired&&!allowSeparateCommitment)||(recoveryScope!==null&&!commitment);

  useEffect(()=>{
    const request=++currentRequest.current;
    latestScope.current=scope;
    setHistory(null);setWeekHistory(null);setBusy(false);setAllowSeparateCommitment(false);setDraft(suggestedAction);setFollowUp('');setNote('');
    setNotice('');setUncertain(false);setEdited(false);setScopeWarning(false);pendingInput.current=null;pendingReceipt.current=null;
    Promise.all([localApi.listWeeklyActions(weekStart,activeSnapshot),localApi.listWeeklyHistory(weekStart)]).then(([rows,all])=>{
      if(request===currentRequest.current){setHistory(rows);setWeekHistory(all);}
    }).catch(e=>{
      if(request===currentRequest.current){
        setUncertain(true);
        setNotice('Could not read saved weekly actions; saving is blocked: '+String(e));
      }
    });
    return ()=>{currentRequest.current++;};
    // The suggested action is initial draft text; changes in data after load must
    // never erase a user's manually typed unfinished improvement.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[scope]);

  async function reread(){
    const request=++currentRequest.current;
    setBusy(true);
    try{
      const [rows,all]=await Promise.all([localApi.listWeeklyActions(weekStart,activeSnapshot),localApi.listWeeklyHistory(weekStart)]);
      if(request!==currentRequest.current)return;
      setHistory(rows);setWeekHistory(all);
      if(pendingInput.current){const input=pendingInput.current;const receipt=pendingReceipt.current;const matches=rows.filter(row=>matchesInput(row,input));if(receipt&&matches.some(row=>row.action_event_id===receipt)){pendingInput.current=null;pendingReceipt.current=null;setEdited(false);setFollowUp('');setNote('');setUncertain(false);setNotice('Original save independently verified. No additional event created.');return;}setUncertain(true);setNotice('Original save outcome remains uncertain. Inspect the read-only history; do not retry or change scope.');return;}
      setUncertain(false);setNotice(rows.length>0
        ? `Verified ${rows.length} saved weekly event(s) for this week and selected history scope.`
        : 'Read completed: no saved weekly events match this week and applied filter scope. This does not mean events saved under other filters were deleted. Do not create a replacement until the original scope is checked.');
    }catch(e){if(request===currentRequest.current){setUncertain(true);setNotice('Read-back failed: '+String(e));}}
    finally{if(request===currentRequest.current)setBusy(false);}
  }

  async function save(){
    if(writingBlocked||saveLock.current||!weekStart)return;
    const isFollowUp=!!commitment;
    const text=isFollowUp?followUp.trim():draft.trim();
    if(!text){setNotice('Enter one concrete improvement or follow-up first.');return;}
    const missing=workflowRequiredMissing(['weekly.note'],{'weekly.note':note},requirementOverrides);setMissingNote(missing.length>0);if(missing.length){setNotice('Complete the required field: '+labelFor('weekly.note','Factual weekly observation'));const target=document.getElementById('workflow-weekly.note');revealDestination(target);target?.focus({preventScroll:true});return;}
    if(text.length>500||note.length>1000){setNotice('Weekly action exceeds text length limit.');return;}
    const input:SaveWeeklyActionInput={
      week_start:weekStart,filter_snapshot_json:activeSnapshot,action_text:text,
      event_kind:isFollowUp?'FOLLOW_UP':'COMMITMENT',
      based_on_event_id:commitment?.action_event_id??null,note:note.trim()||null,
    };
    saveLock.current=true;pendingInput.current=input;pendingReceipt.current=null;onDraft(draftOwner,true);setBusy(true);setNotice('');
    const request=++currentRequest.current;
    try{
      const result=await localApi.saveWeeklyAction(input);pendingReceipt.current=result.action_event_id;
      const [persisted,all]=await Promise.all([localApi.listWeeklyActions(weekStart,activeSnapshot),localApi.listWeeklyHistory(weekStart)]);
      if(request!==currentRequest.current||latestScope.current!==scope)return;
      if(!persisted.some(row=>row.action_event_id===result.action_event_id&&
        matchesInput(row,input)&&all.some(event=>event.action_event_id===row.action_event_id&&matchesInput(event,input)))){
        throw new Error('New weekly action event could not be independently read back.');
      }
      setHistory(persisted);setWeekHistory(all);setFollowUp('');setNote('');setEdited(false);pendingInput.current=null;pendingReceipt.current=null;
      setNotice('Weekly action saved and independently verified. Prior events remain immutable.');
    }catch(e){
      if(request===currentRequest.current){
        setUncertain(true);
        setNotice('Save outcome UNKNOWN. Do not retry; re-read the saved history first: '+String(e));
      }
    }finally{
      saveLock.current=false;if(request===currentRequest.current)setBusy(false);
    }
  }
  if(!weekStart)return null;
  return <details id="journal-weekly-action" className="guidedMore" aria-label="Saved weekly action and follow-up">
    <summary><JournalIcon name="review"/>Save one weekly improvement and check it next week · optional</summary>
    <p className="subtle">One explicit personal commitment for the selected Monday week and applied filters. Follow-ups append new events; saved decisions are never overwritten. Suggestions are not validated trading edges.</p>
    <p className="subtle">Week {weekStart} · history is scoped to the currently applied filters. Changing filters may show a different commitment without deleting the original.</p>
    <p><strong>{recoveryScope===null?'Current applied filter history':'Recovered original history (analytics filters unchanged)'}</strong></p>
    <details><summary><JournalIcon name="details"/>Show exact history scope</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{activeSnapshot}</pre></details>
    {recoveryScope!==null&&<button type="button" disabled={busy} onClick={()=>selectHistory(null)}>Return to current applied filter history</button>}
    {otherCommitments.length>0&&<div className="weeklyBreakdown"><strong>Other saved commitments for this week</strong>
      {otherCommitments.map(event=><div className="weeklyBreakdownRow" key={event.action_event_id}>
        <strong>{event.action_text}</strong><span>{event.recorded_at_utc}</span>
        <span style={{overflowWrap:'anywhere'}}>{event.filter_snapshot_json}</span>
        <button type="button" disabled={busy} onClick={()=>selectHistory(event.filter_snapshot_json)}>Open original commitment history</button>
      </div>)}</div>}
    {(edited||scopeWarning||uncertain)&&<div className="contextDraftNotice" role="status"><strong>{uncertain?"Weekly action needs verification":"Unsaved weekly action"}</strong><p>{uncertain?"Re-read saved history before any retry.":"Save or explicitly discard the draft before changing week, filter or history scope."}</p><button type="button" disabled={busy||uncertain} onClick={discardDraft}>Discard unsaved weekly inputs</button><button type="button" disabled={busy} onClick={()=>void reread()}>Verify saved history</button></div>}
    {recoveryRequired&&recoveryScope===null&&<label><input type="checkbox" checked={allowSeparateCommitment} disabled={busy} onChange={e=>setAllowSeparateCommitment(e.target.checked)}/>{labelFor('weekly.separateScope','Create a separate commitment for the current filter scope, not a replacement for another saved commitment.')}{helpFor('weekly.separateScope')}</label>}
    {ambiguous&&<p role="alert" className="warningBox">Multiple original commitments match this scope. All remain preserved; follow-up writing is blocked until the ambiguity is resolved.</p>}
    {history===null?<div><p role="status">{uncertain?"Saved weekly actions could not be verified. Writes remain blocked.":"Reading saved weekly actions…"}</p><button type="button" disabled={busy} onClick={()=>void reread()}>Re-read saved history</button></div>:<>
      {history.length===0&&<p role="status">No saved events match the selected history scope. Check the other saved commitments above before creating a separate one.</p>}
      {history.length>0&&<div className="weeklyBreakdown">{history.map(event=><div className="weeklyBreakdownRow" key={event.action_event_id}>
        <strong>{event.event_kind==='COMMITMENT'?'Committed improvement':'Follow-up'} · {event.recorded_at_utc}</strong>
        <span>{event.action_text}</span>{event.note&&<small>{event.note}</small>}
        <small>Read-only audit ID {event.action_event_id}</small>
      </div>)}</div>}
      {!uncertain&&!ambiguous&&<label>{commitment?labelFor('weekly.followUp','Record factual next-week follow-up'):labelFor('weekly.commitment','Your weekly improvement (edit the suggestion before saving if needed)')}{helpFor(commitment?'weekly.followUp':'weekly.commitment')}
        <textarea rows={2} maxLength={500} value={commitment?followUp:draft} disabled={busy}
          onChange={e=>{markEdited();if(commitment)setFollowUp(e.target.value);else setDraft(e.target.value);}}/>
      </label>}
      {!uncertain&&!ambiguous&&isWorkflowDraftFieldPresented('weekly.note',!!note,quickMode,fieldVisibility,fieldPlacements,requirementOverrides)&&<label className={missingNote?'validationFieldError':''}>{labelFor('weekly.note','Factual observation (separate from your improvement)')}{isUserRequired('weekly.note',requirementOverrides)&&<small> · Required by you</small>}{helpFor('weekly.note')}
        <textarea id="workflow-weekly.note" aria-required={isUserRequired('weekly.note',requirementOverrides)} aria-invalid={missingNote} rows={2} maxLength={1000} value={note} disabled={busy} onChange={e=>{markEdited();setMissingNote(false);setNote(e.target.value);}}/>
      </label>}
      <div className="rowActions">
        <button type="button" disabled={writingBlocked||!(commitment?followUp.trim():draft.trim())}
          onClick={()=>void save()}>{busy?'Saving…':commitment?'Save follow-up (append to history)':'Save weekly improvement'}</button>
        <button type="button" disabled={busy} onClick={()=>void reread()}>Re-read saved history</button>
      </div>
    </>}
    {notice&&<p role="status" aria-live="polite">{notice}</p>}
  </details>;
}
