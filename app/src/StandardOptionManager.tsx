import { useEffect, useRef, useState } from 'react';
import { localApi, type StandardCatalog, type StandardOption, type StandardOptionEdit } from './services/localApi';

const catalogs: ReadonlyArray<{ id: StandardCatalog; label: string }> = [
  { id: 'evidence', label: 'Evidence Type' },
  { id: 'mistake', label: 'Mistake Type' },
  { id: 'rule', label: 'Rule' },
];

export function StandardOptionManager({ onChanged }: { onChanged: () => Promise<void> }) {
  const [catalog, setCatalog] = useState<StandardCatalog>('evidence');
  const [rows, setRows] = useState<StandardOption[] | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState('');
  const [scope, setScope] = useState('TRADE');
  const [definition, setDefinition] = useState('');
  const [rename, setRename] = useState<{ id: string; label: string } | null>(null);
  const [refresh, setRefresh] = useState(0);
  const saving = useRef(false);

  useEffect(() => {
    let current = true;
    readStandardOptionState(() => localApi.listStandardOptions(catalog), onChanged).then(items => {
      if (current) setRows(items);
    }).catch(reason => {
      if (current) { setRows(null); setError(true); setNotice(String(reason)); }
    });
    return () => { current = false; };
  }, [catalog, refresh]);

  async function apply(edit: StandardOptionEdit) {
    if (saving.current || !rows) return;
    saving.current = true;
    setBusy(true);
    setError(false);
    setNotice('');
    let saved = false;
    try {
      const expected = await localApi.editStandardOption(catalog, edit);
      saved = true;
      const confirmed = await localApi.listStandardOptions(catalog);
      if (JSON.stringify(confirmed) !== JSON.stringify(expected)) {
        throw new Error('The catalog changed during verification. Refresh to see the saved options.');
      }
      setRows(confirmed);
      if (edit.action === 'add') { setLabel(''); setDefinition(''); }
      if (edit.action === 'rename') setRename(null);
      await onChanged();
      setNotice('Saved and verified.');
    } catch (reason) {
      setError(true);
      setNotice(saved ? 'The write returned success, but refresh or verification failed. Refresh before making another change. ' + String(reason) : String(reason));
      // A rejected transport response can also follow a committed native write.
      // Reconcile both the catalog and capture choices before permitting another edit.
      try {
        const current = await readStandardOptionState(() => localApi.listStandardOptions(catalog), onChanged);
        setRows(current);
      } catch {
        setRows(null);
        setNotice(previous => previous + ' Catalog refresh required before editing again.');
      }
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  function selectCatalog(value: StandardCatalog) {
    setCatalog(value);
    setRows(null);
    setLabel('');
    setDefinition('');
    setRename(null);
    setNotice('');
    setError(false);
  }

  return <details className="guidedMore">
    <summary>Standard options · Evidence Type, Mistake Type and Rule</summary>
    <p>Change available choices and their order. Saved journal records retain their recorded label. Rule definitions, scopes and versions are fixed after creation.</p>
    <div className="rowActions">
      <label>Option list <select value={catalog} disabled={busy} onChange={e => selectCatalog(e.target.value as StandardCatalog)}>
        {catalogs.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label>
      <button type="button" disabled={busy} onClick={() => { setRows(null); setError(false); setNotice(''); setRefresh(value => value + 1); }}>Refresh options</button>
    </div>
    {notice && <p role={error ? 'alert' : 'status'} className={error ? 'warningBox' : 'subtle'}>{notice}</p>}
    {!rows && !error && <p role="status">Loading saved options…</p>}
    {rows && <>
      <form className="requirementGroup" onSubmit={e => {
        e.preventDefault();
        void apply({ action: 'add', label, ...(catalog === 'rule' ? { scope, definition } : {}) });
      }}>
        <h3>Add option</h3>
        <label>New label <input value={label} onChange={e => setLabel(e.target.value)} maxLength={240} disabled={busy} required /></label>
        {catalog === 'rule' && <>
          <label>Rule scope <select value={scope} onChange={e => setScope(e.target.value)} disabled={busy}>
            <option value="TRADE">Trade</option><option value="SESSION">Session</option><option value="BOTH">Both</option>
          </select></label>
          <label>Rule definition <textarea value={definition} onChange={e => setDefinition(e.target.value)} maxLength={2000} disabled={busy} required /></label>
        </>}
        <button type="submit" disabled={busy || !label.trim() || (catalog === 'rule' && !definition.trim())}>Add option</button>
      </form>
      <ol className="customOptionList">
        {rows.map((row, index) => <li className="requirementGroup" key={row.id}>
          <strong>{row.label}</strong> · {row.group.replaceAll('_', ' ')} · {row.active ? 'Active' : 'Inactive'}
          <div className="rowActions">
            <button type="button" disabled={busy} onClick={() => setRename({ id: row.id, label: row.label })}>Rename</button>
            <button type="button" aria-label={'Move up ' + row.label} disabled={busy || index === 0} onClick={() => void apply({ action: 'move', id: row.id, earlier: true })}>Up</button>
            <button type="button" aria-label={'Move down ' + row.label} disabled={busy || index === rows.length - 1} onClick={() => void apply({ action: 'move', id: row.id, earlier: false })}>Down</button>
            <button type="button" disabled={busy} onClick={() => void apply({ action: 'set_active', id: row.id, active: !row.active })}>{row.active ? 'Deactivate' : 'Reactivate'}</button>
          </div>
          {rename?.id === row.id && <form className="rowActions" onSubmit={e => {
            e.preventDefault();
            void apply({ action: 'rename', id: row.id, label: rename.label });
          }}>
            <label>New name for {row.label} <input value={rename.label} maxLength={240} disabled={busy} onChange={e => setRename({ id: row.id, label: e.target.value })} required /></label>
            <button type="submit" disabled={busy || !rename.label.trim()}>Save name</button>
            <button type="button" disabled={busy} onClick={() => setRename(null)}>Cancel</button>
          </form>}
        </li>)}
      </ol>
    </>}
  </details>;
}

/** Preserve catalog ordering when adjacent entries have different classifications. */
export function groupOrderedOptions<T>(items: readonly T[], groupOf: (item: T) => string): [string, T[]][] {
  const groups: [string, T[]][] = [];
  for (const item of items) {
    const group = groupOf(item);
    const prior = groups.at(-1);
    if (prior?.[0] === group) prior[1].push(item);
    else groups.push([group, [item]]);
  }
  return groups;
}

/** A refreshed admin catalog must not unlock editing while capture choices are stale. */
export async function readStandardOptionState<T>(read:()=>Promise<T>,refreshCapture:()=>Promise<void>):Promise<T>{
  const items=await read();
  await refreshCapture();
  return items;
}
