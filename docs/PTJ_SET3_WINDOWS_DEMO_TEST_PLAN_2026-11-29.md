# Personal Trading Journal — Set 3 Windows DEMO Test Plan

Purpose: focused Windows tests for the exact Package C DEMO below. This plan includes changed, newly implemented and previously unverified behavior only. It excludes previously successful tests unless a named regression depends on them.

## Exact build

| Item | Value |
|---|---|
| DEMO | Personal Trading Journal — Package C Isolated DEMO |
| Installer in ZIP | Personal Trading Journal Package C DEMO_1.9.6-beta.1_x64-setup.exe |
| Public source branch | feature/ptj-c-transfer-integrity-2026-11-23 |
| Exact source commit | e1a9f6b0e2c790499d5e1cc6e6824b434adb7325 |
| PR | #17, open, draft, unmerged |
| CI | Run 46243107390; frontend, Rust and package-c-demo all SUCCESS |
| Artifact | 15303066715, PTJ-PACKAGE-C-ISOLATED-DEMO-UNTESTED.zip |
| ZIP SHA-256 | b768d013b888dcbca744ee7abc771bd38b60dd4a57298bfd419e945da1eb5fc3 |

The SHA is for the ZIP, not the EXE. User reported that download completed and the DEMO is running. This is not independent proof of installation identity or feature-level Windows PASS. The user confirms the current DEMO data are disposable and may be reused.

## Status rules

Start every case as NOT RUN. Record the visible result and screenshot when possible.

- PASS: every expected result is observed on this installed build.
- FAIL: an expected result is contradicted, a value is lost/misattributed, or the UI reports success without matching saved history.
- BLOCKED: required record, control, source archive or target is unavailable; state exactly what is missing.
- NOT RUN: not attempted.
- CI/source tests do not count as Windows PASS.

Use existing disposable records first. Do not rebuild a large dataset or redo prior full scenarios to populate one chart. If a representative record is absent, add only the minimum clearly labeled synthetic record needed, otherwise mark that assertion BLOCKED.

## Previously passed — do not repeat without a specific regression reason

The 2026-11-28 Package C checkpoint records scoped PASS for app isolation/health on schema v15; basic Field Manager text/single-select/order/required Quick and Detailed behavior and historical labels; incomplete-entry blocking; prior ES entry/exit arithmetic; completed Review routing; backlog routing; restart counts/status; one Sydney Decision-hour example; and earlier navigation/backup validation. Package A/B01–B25 and Package C C-W01–07, W10–11, W14–17 evidence remains valid within its stated scope.

Do not repeat ordinary custom-field creation, initial Entry Price autofocus, completed Review routing, the previous full ES entry/exit flow, or basic backup-health smoke. The tests below target the unresolved UX/integrity issues, new C9 Analytics/Market Context/Decision Review scope, and explicitly unknown Windows paths.

---

## Test cases

### ENV-01 — Running build and Package C identity
**Goal:** Confirm the installed app is the Package C DEMO under test.
**Location:** Running app window; main navigation → Safety/runtime readiness if the active database path is displayed.
**Steps:** Capture the app title and displayed version/build. Open Safety and inspect the environment/database path if shown. Confirm it belongs to Package C DEMO; the previously observed path ended with com.personaltradingjournal.desktop.demo.packagec/data/journal.db. Return to the same app; do not reinstall.
**Expected:** Package C DEMO identity and its own data path; existing test records may remain.
**PASS:** Identity/path are consistent with Package C DEMO.
**FAIL:** Normal production identity/path, or a mismatched path.
**BLOCKED:** UI shows neither identity nor path; report what is visible and do not infer.

### NAV-UX-01 — Correct execution destination, focus and short highlight
**Goal:** Check the corrected destination/Add Fill behavior; ordinary Entry Price autofocus already passed.
**Location:** Active Session → Quick notebook/saved TRADE Decision → execution or Add Fill action.
**Steps:** Open a saved unexecuted TRADE Decision. Use the action that moves to execution/Add Fill. Observe destination, scroll, focus and highlight. If Windows reduced-motion is already enabled, observe that once; do not change settings unless desired.
**Expected:** Correct Decision/Trade owner, Add Fill area revealed, brief non-repeating highlight, appropriate focus and no unnecessary page jump. Reduced-motion preference is respected when checked.
**PASS:** Correct destination and usable focus/highlight.
**FAIL:** Wrong record/section, Add Fill routes only to an unrelated card, no meaningful reveal/focus, or distracting repeated pulse.

### DEC-UX-02 — Readable Decision/Trade/Review identity
**Goal:** Verify recognizable identity without conflating Decision, Trade or Fill.
**Location:** Active Decision editor; saved awaiting-entry list; Session Trades; execution; Review Pending/backlog.
**Steps:** Follow one existing synthetic TRADE Decision and one completed Trade through applicable views. Compare Zone label, decision note/time, short stable reference, direction and status; open Review for the same Trade.
**Expected:** The same saved records remain recognizable across views; decision, trade and fill identities remain distinct.
**PASS:** Records can be followed unambiguously to the correct Review.
**FAIL:** Wrong record, identity changes, or Decision/Trade/Fill are conflated.
**BLOCKED:** Needed record type is absent.

### FM-UI-01 / FM-UI-02 — Field Manager layout and invalid-input feedback
**Goal:** Check only previously unverified overlap and actionable feedback; ordinary field creation already passed.
**Location:** Settings → All-inputs Field Manager/custom-field area.
**Steps:** Inspect labels, controls, help and validation text at normal size; resize narrower and increase font if practical. Trigger one safe duplicate/invalid custom-option case on disposable data. Do not recreate an ordinary valid field.
**Expected:** No overlap; invalid action explains the correction; existing values remain.
**PASS:** Layout is readable and error feedback actionable.
**FAIL:** Overlap, unexplained error or data loss.

### DEC-UI-01 / VAL-UI-01 — Stale warning and validation owner
**Goal:** Verify warning/error state belongs to the active Decision.
**Location:** Quick capture → Decision and execution pages.
**Steps:** If two disposable pending TRADE Decisions A and B exist, open/close A, open B, and inspect any earlier-TRADE-open warning. Trigger a required-field error on B only; inspect which fields are highlighted and whether the banner is current. Dismiss, then revisit A and B.
**Expected:** No stale A warning misdescribes B; validation highlights B’s actual invalid fields; dismissal does not save/discard.
**PASS:** Warning/error follows the active owner and clears appropriately.
**FAIL:** Stale warning, wrong owner highlighted, or dismissal changes saved data.
**BLOCKED:** Two pending Decisions are unavailable; record which assertion cannot be made.

### REV-UX-01 / REV-UI-02 — Review identity and readable execution timeline
**Goal:** Verify new Review summary/timeline; correct Review routing already passed.
**Location:** Review Pending → open one existing Review.
**Steps:** Inspect Trade/fill summary, then timeline at normal and narrower practical width. Compare times/quantities/fills to that Trade.
**Expected:** Correct identity is prominent; timeline wraps/adapts rather than shrinking into unreadable text.
**PASS:** Readable and correctly associated.
**FAIL:** Ambiguous owner, overlap, truncation of important values or unreadable timeline.

### WF-UX-01 — Repeatable workflow-stage state
**Goal:** Verify stage colors/labels do not imply repeatable work is permanently complete.
**Location:** Session/Plan/Zone/Decision/Execution notebook stages.
**Steps:** Inspect stage state before and after opening a saved Decision and returning from execution. Compare pending and completed stages if present; try returning to a repeatable stage.
**Expected:** Current/pending/completed meaning is clear, while valid return to repeatable work remains possible.
**PASS:** Display matches actual saved state and does not block a valid return.
**FAIL:** State implies false completion or blocks valid navigation.
**BLOCKED:** No suitable saved/pending stage exists.

### COST-01 — Explicit zero commission and fees readback
**Goal:** Resolve the prior unknown: intended zero-cost inputs on C were not individually read back. D nonzero costs already passed.
**Location:** Execution → Add Fill/exit fill → Fill history → Analyze.
**Steps:** Use existing disposable C if suitable, or one clearly marked synthetic Trade. Enter entry commission 0 and fees 0 separately; save and inspect. Enter explicit zeros on each test exit, save and inspect each Fill. Restart and inspect those same values. Check Analyze eligibility; do not change formulas.
**Expected:** Explicit zero remains 0, not blank/null. Unknown remains unknown. Cost-dependent metrics include the Trade only if all other cost and risk requirements are satisfied.
**PASS:** Each tested zero survives reload and eligibility follows saved known values.
**FAIL:** Zero becomes blank/unknown, missing value is treated as zero, or metric eligibility contradicts visible inputs.
**BLOCKED:** No safe closed/test Trade and no practical minimal synthetic Trade.

### AUD-01 — Safe audited correction preview/readback
**Goal:** Verify the Windows flow for the four safe correction families.
**Location:** Safety/journal correction controls for Fill, Initial Risk, Level Source type and Level Source price.
**Steps:** For each family with a suitable disposable record, inspect preview owner and old/proposed values. Cancel one preview and confirm no change. For remaining cases enter a reason, confirm, refresh/reopen, and inspect effective value, old value, reason and audit history after restart. Keep unknown values unknown.
**Expected:** Confirmed edits append auditable corrections; originals remain. Cancel changes nothing.
**PASS:** Exact owner, reason, effective value and retained original read back.
**FAIL:** Original overwritten/deleted, wrong owner changed, reason/history absent, or canceled edit persisted.
**BLOCKED:** Identify any family lacking a safe record; do not alter another record.

### EVIDENCE-01 — Explicit absence vs not recorded
**Goal:** Verify new explicit-absence evidence persistence.
**Location:** Active Session → Quick notebook → Evidence for this Zone → Record evidence.
**Steps:** Select one evidence type and mark Explicitly absent; capture. Leave a different type unselected. Inspect Recent evidence/saved Decision evidence and Analyze timing/role breakdown; refresh/reopen.
**Expected:** Selected absence is a saved observation with owner/time/role. Unselected means not recorded, not absent. Later/unknown-time evidence is not attributed at Decision time.
**PASS:** Absence and not-recorded remain distinct after reload/analytics.
**FAIL:** Absence disappears/becomes positive or unselected type is treated as absent.
**BLOCKED:** No suitable Zone/Decision and no minimal synthetic observation.

### CTX-01 — Independent observed-context snapshots and timestamps
**Goal:** Verify structured market-context capture/history and strict time behavior.
**Location:** Active Session with a Plan → expand “Observed market context · independent snapshots”.
**Steps:** Load/refresh context history. Capture a snapshot with structure, volatility, phase, news and note, leaving time blank. Capture a second snapshot with a changed field; select explicit Unknown for one dimension and leave another blank. Refresh and verify both independent snapshots and Session ownership. Enter time plus UTC offset and capture. Try a future time; confirm it is rejected and history unchanged. Compare Plan and observed context.
**Expected:** Unknown differs from Not recorded; no carry-forward; capture-now records an actual time; explicit time needs offset; future/invalid time rejected; Plan is not rewritten.
**PASS:** All values/history/ownership read back as expected.
**FAIL:** Prior values silently carried forward, wrong Session owner, bad time saved, or observed values overwrite Plan.
**BLOCKED:** No active Session/Plan or history cannot load.

### CTX-02 — Custom context option catalog and historical labels
**Goal:** Verify add/deactivate/reactivate preserves history.
**Location:** Context panel → “Manage market context options”.
**Steps:** Choose a dimension, add one uniquely named synthetic option, select it and capture. Refresh; deactivate it; verify it is unavailable for new snapshots but still readable in saved history. Reactivate it. Confirm built-ins are Protected and have no deactivate control.
**Expected:** Identity is stable; deactivation is non-destructive; historical label remains.
**PASS:** Current active state and old snapshot label both read correctly.
**FAIL:** Historical label disappears/changes, inactive option accepted for new capture, or built-in can be deactivated.

### CTX-03 — Local context draft recovery and guard
**Goal:** Verify database-scoped draft recovery newly added to the context editor.
**Location:** Active Session → observed-context panel; close/reopen app → same Session.
**Steps:** Enter context/note but do not capture. Attempt navigation and verify safe keep/discard guard. Close/reopen DEMO and return to same Session. Inspect restored draft and saved history. Refresh history before any retry after an uncertain save.
**Expected:** Draft belongs to same Session/database and recovers; no saved snapshot changes; uncertain save does not silently duplicate.
**PASS:** Recovery/guard behaves as stated.
**FAIL:** Draft crosses Session/database, disappears without warning, or retry duplicates an uncertain save.

### DEC-REV-01 — Independent NO_TRADE/MISSED assessment
**Goal:** Verify retrospective validity/context and immutable original Decision.
**Location:** Analyze → selected week → “Independent opportunity assessments and observed context” → NO_TRADE/MISSED case → “Inspect saved Decision” → “Independent opportunity assessment and observed market context”.
**Steps:** Use existing synthetic NO_TRADE and MISSED cases where available. Load/refresh review history. Append one reasoned validity assessment, using UNKNOWN if evidence is insufficient; optionally add observed context/evidence only when supported by the record. If time is entered, supply UTC offset; try a future time and confirm pre-save rejection. Save, refresh, leave/return, and compare exact selected-week membership/counts. Confirm original Decision did not change and no Trade/hypothetical P&L was created. Compare UNKNOWN and UNASSESSED.
**Expected:** Append-only review tied to exact original Decision; validity distinct from decision quality, plan alignment and trade outcome; context-only event does not erase prior validity.
**PASS:** Assessment/reason/context/evidence and counts read back against the correct original Decision.
**FAIL:** Wrong case, original event changed, fabricated execution/outcome, erased assessment or duplicate membership.
**BLOCKED:** State which decision type is absent.

### ANA-01 — All 16 approved chart families render
**Goal:** Verify all newly approved families in installed Analyze; not part of prior Windows acceptance.
**Location:** Main navigation → Analyze → apply a date/instrument filter and select a week with available records.
**Steps:** Inspect chart and readable table for every family. Use existing synthetic records; if valid sample is absent, mark that family BLOCKED.

1. Cumulative realized net R by verified close chronology.
2. Drawdown of cumulative realized net R.
3. Realized R distribution, including Unknown R.
4. Average eligible R and sample by original Trade number within complete Session.
5. Recorded mistake frequency.
6. Negative R associated with each mistake, explicitly not causal cost.
7. Decision quality vs financial outcome; unknown/not-closed distinct.
8. Recorded Session weekday.
9. Original Decision hour in saved IANA timezone.
10. Day/hour heatmap with same definitions.
11. Instrument.
12. Setup version and attribution, unknown attribution distinct.
13. Decision-time Level Source provenance.
14. Evidence role/timing, plan vs observed, contemporaneous/later/unknown and explicit absence when recorded.
15. Rule adherence, unchecked/unknown distinct from no violation recorded.
16. Weekly recorded-mistake trend; empty weeks are unknown, not zero.

**Expected:** All 16 families are represented with readable labels, sample counts and eligible denominators; no mixed-currency sum or inferred edge.
**PASS:** Each renders with correct source/denominator on representative data; empty sample is clearly labeled.
**FAIL:** Missing family, wrong denominator, fabricated value or missing-as-zero.
**BLOCKED:** Name the family lacking required records/control.

### ANA-02 — Chart/table parity, exact members, filters and return
**Goal:** Verify selection/drilldown shares the same records as metrics/table.
**Location:** Analyze → chart sections → Chart/Table controls and meaningful bar/point/cell.
**Steps:** Record selected week and applied filters. For each family with data, switch Chart/Table and compare groups/values. Select a meaningful group and inspect exact contributing Trade or Decision. Open one original Trade and one Decision where available; return to Analyze. Change a pending filter without Apply and confirm results/exports retain old scope. Apply it, change week, and repeat one selection. Use keyboard navigation and accessible table equivalent.
**Expected:** Chart/table/summary/drilldown agree; filters/week explicit; NO_TRADE/MISSED denominator independent; return preserves scope where supported; selection is not color-only.
**PASS:** Exact members/values reconcile and return scope remains.
**FAIL:** Count/member/scope mismatch or inaccessible selection.
**BLOCKED:** Name chart with no eligible sample.

### ANA-03 — Unknown, chronology, timezone, currency and small sample
**Goal:** Check newly added analytics integrity edges.
**Location:** Analyze → Performance summary, weekly charts, date/instrument filters.
**Steps:** Inspect open, known closed and unknown-cost/R records if present. Verify missing costs exclude from cost-dependent metrics but not general trade count; explicit zero differs from unknown. Inspect mixed/unknown currency and confirm combined monetary totals are withheld. Check small-sample/eligible denominators. Compare cumulative R/drawdown against final exits; missing/tied/invalid chronology must be withheld as unknown. Check saved Decision-hour timezone/DST if fixture exists; otherwise BLOCKED. Verify Trade number uses complete Session entry order, not filtered row order; extra fills do not create Trade numbers.
**Expected:** Unknown never becomes zero; no fabricated chronology/time/FX; all metrics state their eligible sample.
**PASS:** All available cases match.
**FAIL:** Wrong ordering, missing-as-zero, inferred FX or misleading aggregate.
**BLOCKED:** Name the unavailable edge fixture.

### WEEK-01 — Weekly action and copyable summary
**Goal:** Verify updated Weekly Learning and persisted action.
**Location:** Analyze → selected week → WeeklyActionWorkspace and “Review summary to copy”.
**Steps:** Inspect setup/context, rule, mistake, decision/outcome and money summaries for available records. Check denominators/currencies. Enter one concise observable next-week action and follow-up if offered; save, refresh, navigate away/back, and reopen the same week. Compare copied summary to visible UI; confirm decision-only counts are separate and overlaps are disclosed.
**Expected:** Action persists in selected scope; copy matches visible values; no causal/proven-edge claims or invented data.
**PASS:** Action and summary read back consistently.
**FAIL:** Lost/misattributed action or conflicting summary.
**BLOCKED:** State which required sample is absent.

### EXP-01 — Readable report, Trade CSV and Decision CSV
**Goal:** Verify changed context/assessment output and separation of Trade vs decision-only records.
**Location:** Analyze → “Readable report”, “Trade CSV”, “Decision CSV”, “Open export folder”.
**Steps:** Generate all three for an applied date/instrument scope. Open outputs. Compare a context/evidence Trade and NO_TRADE/MISSED assessment with in-app source. Check IDs, readable labels, time, absence/unknown and selected scope. Confirm Trade CSV does not turn decision-only cases into Trades; Decision CSV keeps them separate and does not invent missing context.
**Expected:** Export content mirrors source records and preserves record type and unknown/absence semantics.
**PASS:** All outputs reconcile to visible records and scope.
**FAIL:** Wrong/missing attribution, unknown converted to zero, or Decision exported as Trade.
**BLOCKED:** Relevant source record absent.

### REST-01 — Windows backup/restore roundtrip for new history
**Goal:** Check new review/context/catalog history through installed backup/restore; native CI already passed.
**Location:** Safety / Backup location & create and supported DEMO restore flow.
**Steps:** On disposable DEMO, create app backup. Ensure a context snapshot, decision review and custom option (including inactive historical label) exist. Restore only through supported app flow from a DEMO backup. Reopen; inspect original IDs/history, audit chain and attachments if included. Verify an old local draft is not attached to restored DB; refresh history before editing.
**Expected:** Validated/staged restore, rollback on failure, retained original IDs/history/attachments and separate draft identity.
**PASS:** All included records/attachments read back and no stale draft appears.
**FAIL:** Partial restore reported successful, history/IDs/attachments lost, chain broken or draft crosses identity.
**BLOCKED:** No supported DEMO restore control/backup; do not improvise filesystem replacement.

### XFER-01 — True Package B → empty Package C transfer (conditional)
**Goal:** Complete prior open installed transfer/restart/rollback test.
**Location:** Package C DEMO → Safety → Package C transfer.
**Prerequisites:** Validated Package B DEMO backup ZIP and distinct confirmed-empty disposable Package C target. Otherwise BLOCKED; do not use current nonempty or production target.
**Steps:** Select B ZIP for read-only preview; verify source/hash/counts and no import before confirmation. Confirm that exact preview and transfer only into empty target. Reconcile counts/IDs/history, restart and compare. If rollback is tested, use only disposable target and separate test backup; use supported failure/recovery control. If testing nonempty-target rejection, use a second disposable profile.
**Expected:** Invalid/non-DEMO source and nonempty target rejected before writes; successful transfer matches preview and survives restart; failure rolls back.
**PASS:** Preview/import/restart/rollback reconcile.
**FAIL:** Wrong target/source accepted, counts/IDs differ, or failure leaves partial state.
**BLOCKED:** B archive or distinct empty C target unavailable.

## Final report
Return one ledger row per test ID with observed evidence and PASS/FAIL/BLOCKED/NOT RUN. Preserve earlier accepted scope. Set 3 and user acceptance remain open until supported Windows checks are evidenced. This plan authorizes no code change, PR merge, PRIVATE write or production-data operation.
