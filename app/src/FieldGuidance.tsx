import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { localApi, type CustomFieldDefinition, type CustomFieldOption } from './services/localApi';
import { canCaptureCustomFieldStage, CAPTURABLE_CUSTOM_FIELD_STAGES } from './customFieldStage';
import { isValidCustomTypedDraft } from './customTypedDraftSafety';

type SuggestedValue = string | string[];
type Guidance = { prompts: Record<string, string>; defaults: Record<string, SuggestedValue> };
export type GuidanceEdit =
  | { action: 'prompt'; stage: string; text: string }
  | { action: 'default'; field_id: string; value: SuggestedValue | null };
export type { Guidance };

type PromptAppearance = { foreground:string; background:string; size:'normal'|'large'|'extra-large' };
const defaultPromptAppearance:PromptAppearance={foreground:'#8b1e16',background:'#fff3a3',size:'large'};
const promptAppearanceKey='ptj.stagePromptAppearance.v1';
function luminance(hex:string){
  const channels=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=0.04045?x/12.92:Math.pow((x+0.055)/1.055,2.4));
  return 0.2126*channels[0]+0.7152*channels[1]+0.0722*channels[2];
}
function validPromptAppearance(value:unknown):value is PromptAppearance{
  if(!value||typeof value!=='object')return false;
  const v=value as Partial<PromptAppearance>;
  if(typeof v.foreground!=='string'||typeof v.background!=='string'||!/^#[0-9a-f]{6}$/i.test(v.foreground)||!/^#[0-9a-f]{6}$/i.test(v.background)||!['normal','large','extra-large'].includes(v.size??''))return false;
  const a=luminance(v.foreground),b=luminance(v.background);
  return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)>=4.5;
}
function loadPromptAppearance():PromptAppearance{
  try{const value:unknown=JSON.parse(window.localStorage.getItem(promptAppearanceKey)??'null');return validPromptAppearance(value)?value:defaultPromptAppearance;}catch{return defaultPromptAppearance;}
}
function PromptNote({prompt,appearance}:{prompt:string;appearance:PromptAppearance}){
  if(!prompt.trim())return null;
  return <aside aria-label="Stage reminder" style={{color:appearance.foreground,background:appearance.background,fontSize:appearance.size==='extra-large'?'1.65rem':appearance.size==='large'?'1.35rem':'1.1rem',fontWeight:700,padding:'0.8rem 1rem',borderRadius:'0.5rem',border:'2px solid currentColor',margin:'0.5rem 0',whiteSpace:'pre-wrap',overflowWrap:'anywhere',lineHeight:1.5}}>{prompt}</aside>;
}

const stages = [...CAPTURABLE_CUSTOM_FIELD_STAGES, 'evidence', 'decision'];
const Context = createContext<{
  promptAppearance:PromptAppearance;
  savePromptAppearance:(value:PromptAppearance)=>void;
  guidance: Guidance | null;
  error: string;
  refresh: () => Promise<void>;
  save: (edit: GuidanceEdit) => Promise<void>;
}>({ promptAppearance:defaultPromptAppearance,savePromptAppearance:()=>{},guidance: null, error: '', refresh: async () => {}, save: async () => {} });

export function FieldGuidanceProvider({ children }: { children: ReactNode }) {
  const [promptAppearance,setPromptAppearance]=useState(loadPromptAppearance);
  function savePromptAppearance(value:PromptAppearance){
    if(!validPromptAppearance(value))throw Error('Choose colors with at least 4.5:1 text contrast.');
    const serialized=JSON.stringify(value);
    window.localStorage.setItem(promptAppearanceKey,serialized);
    if(window.localStorage.getItem(promptAppearanceKey)!==serialized)throw Error('Reminder appearance could not be verified.');
    setPromptAppearance(value);
  }
  const [guidance, setGuidance] = useState<Guidance | null>(null);
  const [error, setError] = useState('');
  async function refresh() {
    try { setGuidance(await localApi.getFieldGuidance()); setError(''); }
    catch (error) { setError(String(error)); setGuidance(null); }
  }
  useEffect(() => { void refresh(); }, []);
  async function save(edit: GuidanceEdit) {
    await localApi.saveFieldGuidance(edit);
    const stored = await localApi.getFieldGuidance().catch(error => {
      setGuidance(null);
      setError(String(error));
      throw new Error('Save could not be verified. Reload field guidance before trying again.');
    });
    setGuidance(stored);
    const actual = edit.action === 'prompt' ? stored.prompts[edit.stage] ?? '' : stored.defaults[edit.field_id] ?? null;
    const expected = edit.action === 'prompt' ? edit.text.trim() : edit.value;
    if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error('Saved guidance differs from the requested value.');
  }
  return <Context.Provider value={{ promptAppearance,savePromptAppearance,guidance, error, refresh, save }}>{children}</Context.Provider>;
}

export function useFieldGuidance() { return useContext(Context).guidance; }

export function StagePrompt({ stage }: { stage: string }) {
  const {guidance,promptAppearance}=useContext(Context);
  return <PromptNote prompt={guidance?.prompts[stage]??''} appearance={promptAppearance}/>;
}

export function FieldGuidanceSettings() {
  const { guidance, error, refresh, save,promptAppearance,savePromptAppearance } = useContext(Context);
  const [appearanceDraft,setAppearanceDraft]=useState<PromptAppearance|null>(null);
  const appearance=appearanceDraft??promptAppearance;
  function storeAppearance(){try{savePromptAppearance(appearance);setAppearanceDraft(null);setFailed(false);setNotice('Reminder appearance saved and verified.');}catch(e){setFailed(true);setNotice(String(e));}}
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState('session');
  const [fields, setFields] = useState<CustomFieldDefinition[]>([]);
  const [fieldId, setFieldId] = useState('');
  const [options, setOptions] = useState<CustomFieldOption[] | null>(null);
  const [promptDraft, setPromptDraft] = useState<string>();
  const [valueDraft, setValueDraft] = useState<SuggestedValue>();
  const [notice, setNotice] = useState('');
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) return;
    let live = true;
    localApi.listCustomFieldDefinitions().then(data => {
      if (live) setFields(data.filter(f => f.active && canCaptureCustomFieldStage(f.stage)));
    }).catch(error => { if (live) { setNotice(String(error)); setFailed(true); } });
    return () => { live = false; };
  }, [open]);
  const field = fields.find(f => f.field_id === fieldId);
  const isSelect = field?.field_type === 'SINGLE_SELECT' || field?.field_type === 'MULTI_SELECT';
  useEffect(() => {
    if (!open || !fieldId || !isSelect) return;
    let live = true;
    localApi.listCustomFieldOptions(fieldId).then(data => {
      if (live) setOptions(data.filter(option => option.active));
    }).catch(error => { if (live) { setNotice(String(error)); setFailed(true); } });
    return () => { live = false; };
  }, [open, fieldId, isSelect]);
  async function write(edit: GuidanceEdit) {
    setBusy(true); setFailed(false); setNotice('');
    try {
      await save(edit);
      if (edit.action === 'prompt') setPromptDraft(undefined); else setValueDraft(undefined);
      setNotice('Saved and verified.');
    } catch (error) {
      setFailed(true); setNotice(String(error));
    } finally { setBusy(false); }
  }
  const prompt = promptDraft ?? guidance?.prompts[stage] ?? '';
  const value = valueDraft ?? guidance?.defaults[fieldId] ?? '';
  const selected = Array.isArray(value) ? value : [];
  const typed = typeof value === 'string' ? value : '';
  return <details className="guidedMore" open={open} onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>Stage prompts and custom field defaults</summary>
    <p>Prompts appear at capture. A default can be applied to an empty editor, then saved explicitly as a journal answer.</p>
    {open && !guidance && <p role="status">{error || 'Loading saved guidance…'} <button type="button" onClick={() => void refresh()}>Reload field guidance</button></p>}
    {open && guidance && <>
      <div className="requirementGroup">
        <h3>Stage prompts</h3>
        <label>Stage <select value={stage} disabled={busy} onChange={e => { setStage(e.target.value); setPromptDraft(undefined); }}>
          {stages.map(stage => <option key={stage} value={stage}>{stage.replaceAll('-', ' ')}</option>)}
        </select></label>
        <label>Prompt <textarea value={prompt} maxLength={1000} disabled={busy} onChange={e => setPromptDraft(e.target.value)} /></label>
        <button type="button" disabled={busy} onClick={() => void write({ action: 'prompt', stage, text: prompt })}>{prompt.trim() ? 'Save prompt' : 'Clear prompt'}</button>
        <h3>Reminder appearance</h3>
        <div><span>Text color </span><input aria-label="Text color" style={{display:'inline-block',width:48,cursor:'pointer'}} type="color" value={appearance.foreground} onChange={e=>setAppearanceDraft({...appearance,foreground:e.target.value})}/></div>
        <div><span>Background color </span><input aria-label="Background color" style={{display:'inline-block',width:48,cursor:'pointer'}} type="color" value={appearance.background} onChange={e=>setAppearanceDraft({...appearance,background:e.target.value})}/></div>
        <label>Text size <select value={appearance.size} onChange={e=>setAppearanceDraft({...appearance,size:e.target.value as PromptAppearance['size']})}><option value="normal">Normal</option><option value="large">Large</option><option value="extra-large">Extra large</option></select></label>
        {validPromptAppearance(appearance)?<PromptNote prompt={prompt.trim()||'Reminder preview'} appearance={appearance}/>:<p role="alert">Choose colors with at least 4.5:1 contrast to keep the reminder readable.</p>}
        <button type="button" disabled={busy||!validPromptAppearance(appearance)} onClick={storeAppearance}>Save reminder appearance</button>
        <button type="button" onClick={()=>setAppearanceDraft({...defaultPromptAppearance})}>Reset preview to defaults</button>
      </div>
      <div className="requirementGroup">
        <h3>Custom field defaults</h3>
        <label>Field <select disabled={busy} value={fieldId} onChange={e => { setOptions(null); setValueDraft(undefined); setFieldId(e.target.value); }}>
          <option value="">Choose a field</option>
          {fields.map(f => <option key={f.field_id} value={f.field_id}>{f.label} · {f.stage}</option>)}
        </select></label>
        {field && <>
          {field.field_type === 'BOOLEAN' && <label>Default value <select value={typed} disabled={busy} onChange={e => setValueDraft(e.target.value)}>
            <option value="">Choose</option><option value="true">Yes</option><option value="false">No</option>
          </select></label>}
          {isSelect && <label>Default options <select aria-label="Default options" multiple={field.field_type === 'MULTI_SELECT'}
            value={field.field_type === 'MULTI_SELECT' ? selected : selected[0] ?? ''} disabled={busy || !options}
            onChange={e => setValueDraft(Array.from(e.target.selectedOptions, item => item.value).filter(Boolean))}>
            {field.field_type === 'SINGLE_SELECT' && <option value="">Choose</option>}
            {options?.map(option => <option key={option.option_id} value={option.option_id}>{option.label}</option>)}
          </select></label>}
          {!isSelect && field.field_type !== 'BOOLEAN' && <label>Default value <input
            type={field.field_type === 'DATE' ? 'date' : field.field_type === 'NUMBER' ? 'number' : 'text'}
            step="any" maxLength={4000} value={typed} disabled={busy} onChange={e => setValueDraft(e.target.value)} /></label>}
          {isSelect && options && selected.some(id => !options.some(item => item.option_id === id)) &&
            <p role="status">A saved default uses an unavailable option. Choose active options or clear the default.</p>}
          <button type="button" disabled={busy || !(isSelect ? selected.length > 0 && selected.every(id => options?.some(o => o.option_id === id)) : isValidCustomTypedDraft(field.field_type, typed))}
            onClick={() => void write({ action: 'default', field_id: fieldId, value })}>Save default</button>
          <button type="button" disabled={busy || guidance.defaults[fieldId] === undefined}
            onClick={() => void write({ action: 'default', field_id: fieldId, value: null })}>Clear default</button>
        </>}
      </div>
    </>}
    {notice && <p role={failed ? 'alert' : 'status'}>{notice}</p>}
  </details>;
}
