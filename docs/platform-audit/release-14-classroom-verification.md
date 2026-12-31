# Release 14 — ReliabilityWorks classroom infrastructure

## Status and boundary

**Local authenticated service, security hardening and synthetic acceptance verified. Production classroom activation remains blocked by the owner's authorized host and operating/privacy decisions.** This is not a live-cloud release.

Anonymous production recheck, 2026-12-31 UTC:
- `https://praisekoobee.com/reliabilityworks/api/health` — HTTP **404**, not the compatible JSON classroom API.
- `https://praisekoobee.com/reliabilityworks/classroom-host.json` — HTTP **200**, `{"url":null,"status":"unconfigured"}`.
- Public GitHub Pages is static and cannot execute the Node service or persist SQLite. No authorized classroom origin is configured. No hosting purchase, external account, DNS change, credentials, storage or production student data was created. The configuration file and all public simulation/engine/learner-progress files are unchanged.

## Existing architecture reviewed and verified

`reliabilityworks-server/` contains the existing optional Node 24+ HTTP application and SQLite service. It serves the same ReliabilityWorks application and versioned health/API boundary. Users have hashed salted passwords and expiring hashed sessions. Instructors own their classes, enroll students via scoped, rotatable invite codes and can invite instructors using a one-time expiring token. Class assignments persist a seed, starting hour, scenario and deadline. A learner explicitly opens the assigned campaign, retains an archive of the previous local campaign and syncs only assigned state. Private cross-device campaigns are separately owner-scoped and explicitly enabled. Optimistic revisions prevent concurrent overwrite. Instructors can queue targeted training events, view last synchronized hour, provisional score and evidence, download individual reports, review submissions; final submission is locked and review requires submission. The simulator computes provisional scores, not a tamper-proof remotely proctored examination. Local classroom/campaign behavior remains independent.

The account/session, enrollment and role boundaries can support future adapters. Course-specific validation, scoring and scenario structures remain ReliabilityWorks v1-specific: a future course must explicitly use its own versioned course ID and validation/scoring adapter, course-scoped permissions, migrations and tests rather than upload browser-wide state or reuse mismatched scoring. This does not introduce paid hosting or unavailable future UI.

## Independently reproduced edge cases and scoped fixes

1. **Misconfigured database under the public static root:** on an isolated baseline with only synthetic data, an anonymous GET returned HTTP 200 and SQLite header bytes for a DB inadvertently placed under the served directory. The backend now rejects database, data directory and backup paths under the served root before any files are created, including symlink-resolved descendants. CLI requires an owner-only POSIX data directory (0700); DB and backups use 0600. A previously misconfigured production host would still require an operator data/access review (none is configured here).
2. **Malformed input:** JSON `null` on the original baseline auth endpoint returned HTTP 500. JSON request bodies must now be objects; malformed campaign checks return 400, wrong content type 415, the existing 24 MiB sync cap returns 413. Invalid data was shown not to create class or assignment records. Production secure mode additionally requires an HTTPS Origin when supplied; foreign origins are rejected.
3. **Classroom auth through a common socket address:** 21 valid logins after synthetic setup yielded only 19 successful logins and 2 HTTP 429 responses on the previous global address throttle. Behind a private reverse proxy an entire cohort can share one socket address. Failure-based, bounded-window quotas now apply to unsuccessful authentications (10 per identity/address, 60 per broad address per minute) rather than consuming the cohort's budget on successful sign-ins. Verified 25 synthetic learners register and sign in through one socket, a repeatedly failing account still receives 429, and another learner can log in. A production edge must still enforce total throughput, per-client abuse protection, timeouts and quotas; no claim of DoS immunity or external load/security certification.
4. **Compact standalone container navigation:** the existing Dockerfile only copies the simulator and its static dependencies, not the Engineering Lab landing. The backend now redirects the existing return link to the verified canonical public Engineering Lab if that local landing is absent. Verified using the identical copied file subset, HTTP 302 with exact canonical Location; root simulator, app module, shared CSS, font and API loaded. Docker daemon/container build itself was not available.
5. **Host preflight:** the existing anonymous host-check has been strengthened to require uncached compatible service JSON, working module/CSS/font resources with expected MIME, and 401 uncached JSON for account, classes and private campaign endpoints, on the one supplied authorized HTTPS origin. A host may be activated only after authenticated end-to-end production checks as well.

All code changes are confined to `reliabilityworks-server/`, not the existing public simulation.

## Reproducible acceptance

Run `node reliabilityworks-server/test.mjs`, `node reliabilityworks-server/hardening_test.mjs`, and `BROWSER=/path/to/local/chromium python reliabilityworks-server/classroom_acceptance.py`. The last runner starts a temporary loopback HTTPS proxy and real SQLite backend, trusts only its locally generated one-day synthetic test certificate, and exercises actual browser UI in independent account contexts. Temporary credentials, database, certificate, and reports are not committed and are deleted with the temporary test data. The browser test is restricted to loopback; no public endpoint accepts test accounts from this runner.

| Evidence | Result |
|---|---|
| Existing API tests: onboarding, enrolment, RBAC/class isolation, invite replay/rotation, private campaign ownership, concurrent revision, seed/clock checks, server score, assignment finalization, event targeting, review/report, CSRF, database reopen | PASS |
| Additional hardening: private-path/symlink guard, 400/415 input, 413 body cap, database permissions, Secure/HttpOnly/SameSite cookie, HTTPS Origin rejection, failure rate limiting, 25-learner shared socket, online backup integrity and restored final submission/report | PASS |
| Trusted synthetic HTTPS preflight (normal Node certificate verification) | PASS |
| Actual desktop instructor / mobile learner browser: login, private cross-device campaign management, classroom publish/join, event, sync, working learner monitor, submission, feedback, JSON download; independent unrelated instructor and learner denied cross-class and report access; secure cookie inspection; controlled service process restart restores sessions, review, campaign hour/fault and report | PASS |
| Compact-container equivalent static file dependency subset and return link | PASS |
| Existing PM/maintenance metric regression: 50% PM compliance, 16/20 planned crew-hours = 80%, 4/20 emergency = 20% | PASS |
| Existing annual-budget regression: year-two approved $900,000, actual $1,000,000, overrun $100,000, percentage overrun 1/9 = 11.11%; year allocation/transfer/recovery; financial statement reconciliation | PASS |
| Existing finance acceptance: month/quarter operations and restores, 15 financial factor families | PASS |
| Actual production class host / TLS / durable restart / authenticated multi-user acceptance | BLOCKED — no authorized host, still 404/unconfigured |

The local browser used WebGL-disabled fallback and a synthetic HTTPS test proxy; trusted-certificate preflight used its local self-signed certificate explicitly added to Node's test trust. This is not a production certificate or deployed host. No formal privacy/security accreditation, peak-load certification, independently proctored exam assurance or cross-device campaign privacy policy acceptance is asserted.

## Exact activation gate for owner-authorized infrastructure

1. Owner selects and explicitly authorizes a persistent Node 24+ runtime/container and any associated cost, with an HTTPS origin/reverse proxy, persistent private SQLite volume, controlled backups, applicable classroom/student data policy, retention and access responsibilities. The public static site remains unchanged meanwhile.
2. Configure `RW_DATA_DIR` outside all public assets (owner-only 0700); provision an externally generated 32+ character `RW_SETUP_KEY` from the authorized host's secret manager, not source; use HTTPS reverse proxy with original Host, private listener and no `RW_LOCAL_HTTP=1`. Do not expose plain Node port or publish database, backup, invite, password or setup data. Configure edge request/body/timeouts, firewall, total request/auth limits and monitoring for expected cohort load, SQLite disk growth, backups and restoration.
3. Preserve an existing DB backup before any server deployment. Deploy the actual reviewed backend, run `node reliabilityworks-server/host-check.mjs https://AUTHORIZED-HOST/reliabilityworks/` to verify certificate, module/assets and unauthorized API behavior.
4. With **synthetic** instructor and student accounts on the authorized HTTPS host, repeat browser login, class isolation, assignment, monitoring, event injection, concurrency, submission lock, review/report, secure cookie, origin rejection, backup restoration and backend restart/durable DB checks. Validate environment-specific proxy and retention/recovery, test capacity against actual planned classroom size. Never involve actual student credentials until approved.
5. Only after these gates pass set the existing static `classroom-host.json` to the exact verified HTTPS URL and status `verified`, deploy through the authorized workflow, confirm the public Instructor control forwards to that HTTPS origin, and keep passwords/sessions there. Until then state clearly that the server is not configured; retain local classroom functionality. No paid host or subscription is authorized by this release.

More operator guidance: [backend README](../../reliabilityworks-server/README.md).
