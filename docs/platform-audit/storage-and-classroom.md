# Platform audit: browser persistence, assessments, certificates and classroom

**Release 1 baseline:** commit `58e9d8a06b3e3310a1088f0efaf11c60b1c4dc17`, reviewed 2026-12-31 UTC. This is source inspection and a local backend acceptance test, **not a migration or production data read**. No real learner storage was accessed or written. All paths below are relative to `praisekoobee-github-pages/` unless noted.

## 1. Local-first contract

These applications use origin-local browser storage. There is no web-wide identity, no synchronization between browser profiles or devices on the static site, and no evidence of a public authenticated learning dashboard. A valid absence of a key means no known saved evidence, not zero competency or a failed class. Private browsing, quota failures, blocked storage, malformed data and legacy schemas require graceful handling. Do not automatically initialize, normalize, reset, delete, migrate or write any existing application's keys when displaying a dashboard. The existing app remains the authority on progress and format; use explicit, read-only adapters scoped by schema. Do not infer completion from a page visit or from the existence of a file.

### Lean Sensei: durable progress

All 12 actual course engines have a separate version-1 localStorage object, initialized by `ls/ls-store.js` (config key in `ls/cfg.js`, `tp-cfg.js`, or `tc-cfg.js`) or `jd/jd-store.js` / `lb/lb-store.js`. Older alias destinations route to their canonical course and should not be counted twice.

| Course (route under /lean-sensei/) | Exact durable key | Session review flag |
|---|---|---|
| 5s-visual-management | `fs.progress.v1` | `fs.review` |
| eight-wastes-and-flow | `wf.progress.v1` | `wf.review` |
| jidoka | `jd.progress.v1` | `jd.review` |
| line-balancing | `lb.progress.v1` | `lb.review` |
| jishuken | `jk.progress.v1` | `jk.review` |
| kaizen-and-sustainment | `kz.progress.v1` | `kz.review` |
| pull-kanban-and-heijunka | `pk.progress.v1` | `pk.review` |
| value-stream-mapping | `vm.progress.v1` | `vm.review` |
| standard-work | `sw.progress.v1` | `sw.review` |
| oee-ooe-and-teep | `oee.progress.v1` | `oee.review` |
| total-productive-maintenance | `tpm.progress.v1` | `tpm.review` |
| theory-of-constraints | `toc.progress.v1` | `toc.review` |

Durable schema: `{v:1,lessons:{[lessonId]:epochMs},levels:{[level]:{best,attempts,passed,last,history,weak}},mastery:{...},activities:{[id]:boolean},practice:{[id]:boolean},capstone:null|{best,attempts,passed,last,parts},scenarios:[],created:epochMs}`. Lesson completion records are timestamped; levels and capstone represent actual assessment evidence. Progress UI combines course-defined lesson, assessment and capstone weightings; use authoritative course curriculum denominator, not 12 identical assumed totals. Session drafts: normal engines use `<progressKey>.att.<level>` (assessment attempt) and `<progressKey>.cap` (capstone answers); Jidoka uses `jd.att.<level>`, `jd.cap`, line balancing uses `lb.att.<level>` only (capstone working inputs are not session-stored). These are tab-session drafts, not durable completion. Review flags are not a learner's achievement. Source: course `*store.js`, `*ui.js`, `*ui2.js`.

Other durable course workspaces (do **not** import these into a dashboard as completed coursework):

| Course | Existing localStorage keys / contents |
|---|---|
| 5S | `fs.designs.v1` saved design map; `fs.scen.v1` scenarios; `fs.audits.v1` audit array |
| Jishuken | `jk.studio.v1` studio case object, `jk.docs.v1` {docs:[]}, `jk.comp.planner`, `jk.comp.hxb`, `jk.comp.program` composite document arrays, `jk.think.v1` scientific-thinking state |
| Kaizen | `kz.scen.v1` scenarios |
| Pull/Kanban | `pk.scen.v1` scenarios |
| VSM | `vm.maps.v1` map object, `vm.plan.v1` improvement plan array |
| Standard work | `sw.scen.v1` cases |
| TPM | `tpm.docs.v1` {docs:[]}, `tpm.plan.v1` intervention plan, `tpm.tool.crit` criticality rows, `tpm.tool.skills` skills matrix, `tpm.tool.planner` planner, `tpm.tool.deploy` deployment state |
| TOC | `toc.docs.v1` and `toc.tp.v1` {docs:[]}, `toc.tool.bn` bottleneck, `toc.tool.bm` buffer, `toc.tool.mix` product mix, `toc.tool.cc` critical chain, `toc.tool.mg` management flight simulator |

### Six Sigma Sensei

Two separate completion systems must be preserved, not conflated:

| Key | Data and dashboard interpretation | Source |
|---|---|---|
| `pk-ssl-v1` | `{v:1,lessons:{[id]:epochMs|0},migrated:boolean}`. This is **visible lesson completion**, where 0 denotes explicitly unmarked. Count known released lesson IDs in `ss-data.js` only; progress per belt is count of truthy saved IDs / released lessons. | `six-sigma-sensei/ss.js` |
| `pk-ssz-v1` | `{v:1,lessons:{[id]:{id,started,contentVersion,status,updated,...work/evidence}},last:{...},hist:{...}}`. Contains legacy typed work and assessment records. Existing once-only migration sets new timestamps from legacy `status==='complete'` where necessary; do not re-run migration or set flags from a dashboard. | `ss.js`, `ss-lab.js` |
| `pk-ssp-v1:yellow`, `pk-ssp-v1:green`, `pk-ssp-v1:black`, `pk-ssp-v1:master` | `{v:1,hist,cur,past:[]}`. `cur` contains bank/form IDs, answers, flags, elapsed and result/submission state. Each `past` record has `at,label,mode,correct,total,byDomain,full`. Display only valid past submitted attempts (correct/total), not answer keys or an unfinished exam. Do not overwrite practice or exposure histories. | `ss-practice.js`, `ss-engine.js` |
| `pk-ssz-cert-name` | Name typed for downloadable certificate, private personal data; not needed for dashboard summaries. | `ss-cert.js` |
| `pk-ss-toc` | UI preference off/on; not learning data. | `ss-lab.js` |

**Existing certificate inconsistency identified:** `ss-cert.js:19–26` computes eligibility from all released lessons having `SSCore.rec(id).status==='complete'` (legacy `pk-ssz-v1`), whereas current course counts and completion buttons check `pk-ssl-v1`. A learner can therefore have visible lesson-completion status and different certificate eligibility. Preserve both stores and present the actual existing certificate rule as a distinct condition; reconcile deliberately in Six Sigma release with a focused compatibility test rather than silently changing existing certificates, fabricating marks, or destroying legacy work. Certificates are canvas print/download PNG generated from name + completion status, not a central credential record. They explicitly do not confer an accredited professional qualification. No independent Lean Sensei certificate store was identified. **Synthetic browser verification:** on isolated local deployment, all 26 Yellow Belt IDs set to completed in `pk-ssl-v1` with an empty legacy store gave a locked certificate (0 of 26 complete). Adding equivalent synthetic `status:complete` evidence in `pk-ssz-v1` gave an unlocked certificate (26 of 26). The test used a fresh browser profile and no real names or learner records.

### Engineering Lab and Lean Games

| Existing application | Durable browser storage contract | Read-only dashboard evidence |
|---|---|---|
| Applied Statistics & Analytics Lab | `sel.progress` JSON array of method IDs (correct knowledge response); `sel.fieldnotes.v1` map keyed by curriculum item ID; `sel.assessments.v1` {history:[{level,name,date,results,score,pass}],active?}; `sel.workspace.v1` {first,digits,history} on explicit workspace save | Known method IDs, counts of saved field notes, completed exam score/history only, snapshot present. Never count an arbitrary fieldnote as competency. |
| DOE Lab | `doe1.mode` plain string, `doe1.current` plain mission key; `doe1.1A`, `1B`, `2A`, `2B`, `2C`, `2D`, `3A`, `3B`, `4A`, `4B`, `4C`, `5A`, `5B`, `6F` (all prefixed `doe1.`) JSON mission states including phase, seed, answers, checks, loss, opts, rows, graded, points | Count graded missions, retain current mission/mode; points only if graded. |
| Reliability Engineering Lab | `northline-reliability-v1` object of asset-keyed FMEA documents, e.g. A1 -> {meta,rows,sequence,selected}; saved in `records.js` | Number of known saved FMEA docs, not operational qualification. |
| RCA Lab | `northline-rca-v1` object keyed by case ID with investigation state, fields/rows and defined/hold/seen/proven/fixed/verified/closed flags | Count case records; closed means training review passed field-presence gate, not real-world approval. |
| Plant Manager Simulator | `erw.campaign.v1` canonical campaign object or segmented archive pointer; `erw.manager.v2` legacy manager state; `erw.fiscal.v1.0`, `erw.fiscal.v1.1` independent legacy fiscal states; `erw.study.<campaignId>.<mill>.<shift>.<lab>` current studies; `mill.study.<linkId>.<day>.<lab>` legacy study results {value,stamp} | Read small campaign summary or pointer metadata only. Existing app owns clocks, financials, career, studies and exports. Never merge or overwrite the saved legacy/current campaign. |
| 5S Workplace | `pk-5s-v1` {st,ts} active run; `pk-5s-hist` history array [{ts,level,total,pass,stages,...}] | Saved run present, submitted attempt history. |
| Heijunka | `hj-v1` {diff,done:{[round]:true},best:{[round]:score},saved:[...]} | Saved completed rounds and best recorded scores. |
| Poka-Yoke | `pcx-progress-v1` {best,done} | Best completed score; other current simulation decisions may be in memory. |
| Takt Time Challenge | `hk-progress-v1` {done:{...}} | Read-only compatibility note. Explicit freeze remains; no game edits or guide changes. |

The remaining catalog applications (MSA, SPC, inference/regression, Precision Launch, Supply Chain, Monte Carlo, OEE and Lean Games factory floor, one-piece flow, SMED, Jidoka at the Andon, VSM builder, Run the Funnel) expose interactive exercises/exports, but the source scan identified **no application-specific persistent local/session/IndexedDB key** in their shipped scripts. Their page visits and report downloads must not be represented as a stored completion. Source scan included all `.js/.mjs/.html` below the static tree and excluded tests and UI-only `pk-theme` inline snippets. OEE's bundled word-export library contains an unused/general browser localStorage compatibility reference, not a course store. Confirm newly introduced persistence on each later release, rather than assuming this list never changes.

Plant Manager archive storage: IndexedDB `erw-campaign-archive` v1, object store `revisions`. Canonical pointer `{format:'erw-idb-v1',uid,index,revision,archiveKey,previous,restoreBackup?}`; revision values may be individual snapshots or segment headers `format:'erw-segments-v1'` with ordered segment keys. Existing `campaign-storage.js` verifies uid/index/revision, reconstructs segmented records, protects optimistic concurrent edits and retains recovery copies. Do not read large register arrays for dashboard display or create a database if absent. Small metadata can use the canonical pointer alone.

### ReliabilityWorks

| Storage | Exact key/store/schema | Safe dashboard use |
|---|---|---|
| localStorage | `rw.campaign.1` JSON v1 active campaign; `rw.campaign.idb.2` string '1' selects IndexedDB active copy | Use marker-aware adapter. Do not trust older localStorage campaign as the current saved campaign if marker set; label unavailable if IDB read fails. |
| IndexedDB | `rw.active.campaign.2`, version 1, store `active`, key `campaign`, stringified campaign JSON | Prefer read-only route or aggregate on explicit consent. Do not import the app's persistence module, which may open/create a database. Large active snapshots may exceed 16 MB. |
| IndexedDB | `rw.campaign.vault.2`, version 1, store `campaigns` (keyPath `key`), records {key,name,at,seed,h,mode,state}; store `settings`, key `classroom` | Archives and local classroom are separate from active campaign. Dashboard may refer generally to campaigns and link to campaign screen; do not read/serialize full archived state or student records automatically. |
| Campaign academy | `done` array of completed numerical module indices 0–69; `academy` object keyed by module index containing concept/competency records | Label numerical passed vs mastered separately; source predicate `mastered(s,i)`: done includes i, conceptPassed true, evidence.notes present and evidence.competency.passed true. No global mastery inferred. |
| Local classroom | Vault settings value {classes:[],assignments:[],students:[],submissions:[]} | Do not display names, submissions or scenarios on personal dashboard. Program remains independent and private. |

Source: `reliabilityworks/persistence.mjs`, `management-ui.mjs`, `academy.mjs`, `academy-exam.mjs`, `academy-practicum.mjs`, `classroom-online.mjs`. Save logic chooses localStorage for <3.5M characters where possible and IDB when large or quota exceeded; preserves failing raw recovery data. Existing active/campaign/assignment/classroom JSON backup and restore flows are authoritative. Do not substitute the stale localStorage fallback for a current IDB save or copy enormous campaign states into dashboard storage.

### Other site storage

- `pk-theme` plain light/dark choice across site including ReliabilityWorks; preserve. No dashboard progression meaning.
- Glossary: `pk-gl-saved` and `pk-gl-recent` arrays of known concept IDs; sessionStorage `pk-gl-last` return hash. These are explicit resource favorites and recent reference visits, not learning completion.
- Industry Metrics: `km-dash-<id>` target preference object for metric dashboard. Preserve; not verified performance.
- Consulting: `cf.v1` private framework workspaces object, not assessment marks.
- Operational excellence maturity self-assessment (`assessment/assess.js`) computes private in-page result and provides copy and Print/PDF. No durable progress key identified; scores are indicative self-reports, not certification.

## 2. Dashboard and backup compatibility strategy (proposed; not implemented in this audit)

1. Use a read-only registry of explicit versioned adapters with shape checks and exception guards. Count only known course IDs and finite/valid score fields. Render normalized summaries with textContent or escaping. Missing, unsupported, malformed, inaccessible and not-yet-measured are distinct states. Never parse or display full student records, notes, or answers by default; only minimal counts/dates/scores.
2. Use site-specific new namespaced keys for future favorites, recent launches and user-curated learning portfolios; never write an existing key for recents. Cap growth, keep timestamps, allow delete/export of only those new keys, and avoid cross-origin collection. New tracking starts when the feature exists; past historical visits cannot be reconstructed reliably. Label guest/browser-only.
3. Prefer existing per-application export controls (Lean Sensei exports where exposed; ReliabilityWorks Campaigns; Plant Manager portable archive; FMEA/RCA JSON; lab exports; Six Sigma certificate print). Dashboard backup may export explicitly selected compact keys in a versioned allowlist envelope, excluding certificates' personal names, active answers, classroom student data and huge campaign contents by default. Include export timestamp, key, exact raw string, expected schema and origin.
4. Restore (later release) must be explicit, validated, previewed and backed up before writing. Reject unknown keys, duplicate keys, invalid schemas, prototype-pollution paths and oversize file; distinguish privacy-sensitive work. Never apply imported data as HTML. Offer fail-safe skip when a destination already has data; merge only when app semantics are tested. Preserve exact unrelated keys. No implicit cross-device sync. Do not use `localStorage.clear()` or global reinitialization. Do not alter IDB pointer directly; use existing campaign archive restore/validation for Plant Manager and ReliabilityWorks.
5. IDB dashboard reads: avoid new DB creation (`indexedDB.databases()` where supported, or an abort-on-upgrade/error pattern); no `getAll()` of huge records just to count, no unnecessary serialization. Use counts/keys where possible or link to application. Never read classroom records by default. Test synthetic empty, valid, corrupt, quota failure, permission denied, stale marker, existing IDB and multi-tab race; verify before/after raw bytes of existing keys identical on read-only dashboard.
6. Test actual completion and retained progress in isolated browser contexts, including all four belt practice keys and legacy/new certificate states. No real learner records may be used for regression. Test an explicit backup restore on generated fixtures, then compare app displays and native round trips. Formal competency, signed certificates and independent professional verification remain distinct.

## 3. ReliabilityWorks classroom infrastructure

**Live anonymous GET verification (2026-12-31 UTC):**
- `https://praisekoobee.com/reliabilityworks/api/health`: HTTP **404**, HTML (not a compatible JSON API).
- `https://praisekoobee.com/reliabilityworks/classroom-host.json`: HTTP **200** JSON `{"url":null,"status":"unconfigured"}`.
- No live classroom service currently verified. Public GitHub Pages deployment is static. Existing local classroom remains available; it is not a remote multi-user server.

Existing backend is **already implemented locally**, separate from static site. Repository root `reliabilityworks-server/` contains Node 24+ `server.mjs`, `test.mjs`, `browser_test.py`, `README.md`, `Dockerfile`, `backup.mjs`, `host-check.mjs`. It serves the same simulator and same-origin authenticated `/reliabilityworks/api/*`, with SQLite durable state in private `RW_DATA_DIR`. Existing source defines users, sessions, classes, members, assignments, progress, events, private cloud campaigns, instructor invites and audit tables. Password hashing uses scrypt with independent salts; sessions are hashed in SQLite and cookie is HttpOnly, SameSite=Strict and Secure by default (local HTTP test only). Setup creates first instructor; subsequent instructors via one-time invitation; student enrollment via class code. Role/ownership validation applies to all classroom records. Revision checks cover optimistic synchronization; final submission is locked, deadlines enforced, report/download and targeted training event injection supported. Provisional results are server-calculated from client-originated simulation data: not remote-proctored or tamper-proof.

Client `reliabilityworks/classroom-online.mjs` checks the same-origin health route and JSON version; no central sign-in form if unavailable, optionally links to verified separate classroom origin from host JSON. Credentials must remain on actual classroom origin. Assigned campaigns sync only after explicit opening; private unassigned campaigns are not transmitted automatically, except explicitly enabled private cloud sync. Local archives are retained before opening another central case.

**Local automated evidence:** `node reliabilityworks-server/test.mjs` executed successfully (2026-12-31). Output: “PASS: authentication, enrollment, instructor invitations, class isolation, assignment/scenario, event targeting, score, concurrency protection, one submission, review, report, CSRF, invitation rotation, durable database.” No production credentials or user records involved. Existing browser E2E file provides additional UI coverage but this audit did not rerun it; HTTPS/persistent host acceptance is still outstanding.

**Precise production dependency:** owner-approved Node 24+ runtime/container, private persistent SQLite disk, HTTPS reverse proxy/same-origin routes or separately authorized HTTPS subdomain, secret-manager provisioning of >32-character setup key, private listener configuration, retention/backup/recovery and student privacy controls. Repository has no authorized selected production host or verified deployed service. GitHub Pages cannot run this service. Do not expose credentials, accept real student records or configure a public classroom link until independent end-to-end verification passes. User's current scope explicitly prohibits paid hosting without separate authorization; do not assume prior estimates constitute approval.

Activation gate: configure host with production flags, persistent data dir and secret externally; verify with existing `node reliabilityworks-server/host-check.mjs https://<authorized-host>/reliabilityworks/`; test separate student/instructor guest contexts, session security, invitations, assignment, sync, event, one submission, review, class isolation, restart durability, backup/restore and authenticated report. Then and only then set verified classroom-host JSON. Current status **⚠️ blocked by authorized hosting dependency**; no changes required to existing simulator engines or local classroom to continue other integration releases.
