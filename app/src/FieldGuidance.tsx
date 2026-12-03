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

const stages = [...CAPTURABLE_CUSTOM_FIELD_STAGES, 'evidence', 'decision'];
const Context = createContext<{
  guidance: Guidance | null;
  error: string;
  refresh: () => Promise<void>;
  save: (edit: GuidanceEdit) => Promise<void>;
}>({ guidance: null, error: '', refresh: async () => {}, save: async () => {} });

export function FieldGuidanceProvider({ children }: { children: ReactNode }) {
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
  return <Context.Provider value={{ guidance, error, refresh, save }}>{children}</Context.Provider>;
}

export function useFieldGuidance() { return useContext(Context).guidance; }

export function StagePrompt({ stage }: { stage: string }) {
  const prompt = useFieldGuidance()?.prompts[stage];
  return prompt ? <p className="requirementGroup" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{prompt}</p> : null;
}

export function FieldGuidanceSettings() {
  const { guidance, error, refresh, save } = useContext(Context);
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
