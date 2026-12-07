# PTJ 1.9.6 — Production candidate recovery guide

Status: candidate, not blanket closure of approved roadmap. Tested isolated baseline 902a28fd05719bcab0296af0fb529266caf05870; CI 47736751057. Windows scoped tests and final visual evidence recorded in continuity branch docs/ptj-continuity-recovery-2026-11-23, checkpoint cae25a9271305df2357d942aca0b4990ed55797a. Preserve that branch and all governance materials separately. This bundle includes build HEAD ancestry, not every remote branch.

## Safety / ایمنی
Before installing, close PTJ and back up any existing production profile (including journal.db, attachments and related files) to independent storage. Do not overwrite existing real data. Production identifier com.personaltradingjournal.desktop; isolated DEMO com.personaltradingjournal.desktop.demo.packagec. Do not copy DEMO settings or database into production. A pre-existing production profile is not guaranteed clean. Schema 24. Do not downgrade against migrated database. Verify SHA256SUMS with Get-FileHash in PowerShell. Never treat hash as backup.

## Build / ساخت
Use SOURCE.zip or clone REPOSITORY.bundle with git clone; checkout exact commit in BUILD.txt (if detached, create local branch from recorded commit). Windows x64, Node 22, npm 10+, Rust stable MSVC (minimum 1.90), Visual Studio C++ build tools, WebView2. In app: npm ci; npm test; npm run build; in app/src-tauri: cargo test --locked --lib; then in app: npm run tauri build -- --bundles nsis. Generate approved icon using pinned Pillow and app/scripts/build-approved-icon.py if required. Preserve both lockfiles. No automatic dependency upgrades.

## Daily workflow / گردش کار
Session → Planning → Evidence → Decision → Trade → Review → Analyze. Decisions and fills differ; NO-TRADE and MISSED are not executed trades. Decision Quality — Alignment with Your Plan: A strong alignment, B acceptable with weaker evidence, C weak with insufficient evidence, INVALID violates essential plan conditions, UNCLEAR insufficient information. Assess independently of outcome. Technical references preserves exact identifiers. Stage prompts configurable, blank on clean profile. Quick and Detailed use shared records. Use Backup & Safety to create and validate backup and prepare separate recovery copy, never overwrite without verified safeguards.

## Open gates
Integrated new-data recovery content and isolated transfer, broader leg configurations, linked entry/risk correction, full approved roadmap and actual installed production verification remain distinct from scoped Windows PASS. Do not claim all accepted. Comprehensive bilingual Help and full governance/history archive still required for final master package.
