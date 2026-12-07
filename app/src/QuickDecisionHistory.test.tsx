import {describe,expect,it,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import type {CandidateDecision} from './services/localApi';
import {DecisionHistoryList,PendingTradeDecisionRow} from './QuickDecisionHistory';

const decision:CandidateDecision={
  decision_id:'long-id/with many symbols and a 00000000-0000-0000-0000-123456789012',
  candidate_id:'zone-1',occurred_at:'2026-11-12T10:45:01.123456789+11:00',
  decision_type:'MISSED',intended_direction:null,reason_code:'HESITATION',
  reason_note:'Test missed opportunity',decision_quality:null,
};
describe('read-only Decision history / pending execution rows',()=>{
  it('shows timestamp, immutable id and original persisted note without a write control',()=>{
    const html=renderToStaticMarkup(<DecisionHistoryList rows={[decision]}/>);
    expect(html).toContain('class="savedDecisionRecord"');
    expect(html).toContain('2026-11-12T10:45:01.123456789+11:00');
    expect(html).toContain('Test missed opportunity');
    expect(html).toContain('HESITATION');
    expect(html).toContain('Decision ID:');
    expect(html).not.toContain('Save decision');
    expect(html).not.toContain('create_candidate_decision');
  });
  it('keeps honest empty and incomplete historical values',()=>{
    const html=renderToStaticMarkup(<DecisionHistoryList rows={[{...decision,reason_code:null,reason_note:null,decision_quality:null}]}/>);
    expect(html).toContain('No note recorded');
    expect(html).toContain('Not recorded');
    expect(renderToStaticMarkup(<DecisionHistoryList rows={[]}/>)).toContain('No saved Decisions');
  });
  it('lists a saved TRADE decision as pending, not as an executed fill',()=>{
    const handler=vi.fn();
    const row={...decision,decision_type:'TRADE',intended_direction:'LONG'};
    const html=renderToStaticMarkup(<PendingTradeDecisionRow decision={row} zoneLabel="Test Zone" current={false} onResume={handler}/>);
    expect(html).toContain('pendingDecisionRecord');
    expect(html).toContain('Resume original Decision');
    expect(html).toContain('Test Zone');
    expect(html).toContain('Awaiting entry');
    expect(html).toContain('Test missed opportunity');
    expect(html).toContain('Decision ID:');
    expect(html).not.toContain('Fill saved');
    expect(handler).not.toHaveBeenCalled();
  });
  it('prevents duplicate entry action when same Decision is current',()=>{
    const html=renderToStaticMarkup(<PendingTradeDecisionRow decision={decision} current={true} onResume={()=>{}}/>);
    expect(html).toContain('Current entry');
    expect(html).toContain('disabled=""');
  });
});

it('renders explicit capture links separately from temporal context and legacy unknown',()=>{
  const evidence = [
    { evidence_id:'explicit', candidate_id:'zone-1', occurred_at:'2026-11-12T10:30:00+11:00', evidence_type_id:'x', evidence_label:'Failed reclaim', role:'INVALIDATION', present:false },
    { evidence_id:'nearby', candidate_id:'zone-1', occurred_at:'2026-11-12T10:40:00+11:00', evidence_type_id:'x', evidence_label:'Nearby only', role:'ENTRY_CONFIRMATION', present:true },
  ];
  const html=renderToStaticMarkup(<DecisionHistoryList rows={[{...decision,capture_evidence_ids:['explicit']}]} evidence={evidence}/>);
  const capture=html.split('aria-label="Evidence linked when decision was saved"')[1].split('</section>')[0];
  expect(capture).toContain('Failed reclaim');
  expect(capture).toContain('Explicitly absent');
  expect(capture).not.toContain('Nearby only');
  expect(html).toContain('Observed Zone evidence');
  expect(renderToStaticMarkup(<DecisionHistoryList rows={[decision]}/>)).toContain('Capture linkage was not recorded');
  expect(renderToStaticMarkup(<DecisionHistoryList rows={[{...decision,capture_evidence_ids:[]}]}/>)).toContain('No Evidence was linked at capture');
});

it('shows saved Re-entry provenance in history and pending entry without inferring legacy links',()=>{
  const repeat={...decision,reentry_from_trade_id:'prior-trade-stable-id'};
  const html=renderToStaticMarkup(<DecisionHistoryList rows={[repeat]}/>);
  expect(html).toContain('Re-entry from Trade');
  expect(html).toContain('prior-trade-stable-id');
  expect(renderToStaticMarkup(<PendingTradeDecisionRow decision={repeat} current={false} onResume={()=>{}}/>)).toContain('Re-entry from Trade');
  expect(renderToStaticMarkup(<DecisionHistoryList rows={[decision]}/>)).not.toContain('Re-entry from Trade');
});

it('keeps raw identifiers in closed technical references, not normal decision text',()=>{
  const html=renderToStaticMarkup(<PendingTradeDecisionRow decision={{...decision,decision_quality:'A',reentry_from_trade_id:'previous-private-ref'}} zoneLabel="Test Zone" current={false} onResume={()=>{}}/>);
  const main=html.split('<details><summary>Technical references</summary>')[0];
  expect(main).toContain('Quality A');expect(main).toContain('Independent re-entry');expect(main).not.toContain('Decision ID:');expect(main).not.toContain('previous-private-ref');expect(main).not.toContain('UTC ');
  expect(html).toContain('previous-private-ref');expect(html).toContain('<details><summary>Technical references</summary>');
});
