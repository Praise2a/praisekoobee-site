# ReliabilityWorks authenticated classroom service

This optional Node.js 24+ service runs the **same simulator** and a durable SQLite classroom database. It does not modify the public GitHub Pages deployment or its local browser saves. No third-party authentication, paid account, hosted database, or secret is required to test it locally.

## Local acceptance test (no external accounts)
From the repository root:

```sh
node reliabilityworks-server/test.mjs
node reliabilityworks-server/hardening_test.mjs
BROWSER=/path/to/local/chromium python reliabilityworks-server/classroom_acceptance.py
RW_LOCAL_HTTP=1 node reliabilityworks-server/server.mjs
```

The automated browser acceptance creates temporary synthetic data behind a loopback HTTPS proxy with a short-lived local certificate, exercises the real desktop/mobile instructor and learner UI, restarts the service, and removes all test data on exit. It requires Node 24+, OpenSSL, Python Playwright and a Chromium executable. Never point the synthetic tests at a public classroom.

Open `http://127.0.0.1:8787/reliabilityworks/` and navigate to Instructor. Copy the one-time initial setup key printed by the server **privately**; create the first instructor with a unique password at least 12 characters long. Create a class, publish a scenario, register a student using the class code in a separate browser context, start the assignment, sync, inject a simulated event, submit, and review. The instructor can privately invite another instructor with a single-use 24-hour invitation.

## Production hosting (requires the owner's chosen authorized host)
GitHub Pages serves static files only; it cannot execute Node or maintain the SQLite database. Run this service on an authorized persistent Node 24+ server or container. Use HTTPS on a subdomain or dedicated path with a reverse proxy on the same origin. Configure:

- `RW_DATA_DIR`: a **private persistent directory** outside the public static site. On POSIX hosts it must be owner-only (mode 0700); database mode is 0600. The server rejects public paths, including symlink-resolved paths, before creating a database.
- `RW_SETUP_KEY`: generate a strong random secret using the hosting secret manager (first initialization only); do not commit or share it publicly.
- `PORT`: internal HTTP listener port; default 8787.
- `RW_BIND`: use loopback behind a reverse proxy; use a private container interface only when required.
- Do **not** set `RW_LOCAL_HTTP=1` in production. Secure, HttpOnly, SameSite=Strict session cookies are enabled by default. Forward the original HTTPS Host header, keep the Node port private. An HTTPS reverse proxy is mandatory. JSON POST operations reject foreign origins, require HTTPS when an Origin header is present in secure mode, and reject non-JSON bodies. Browser cookies use Secure, HttpOnly and SameSite=Strict.
- Back up the database using SQLite's online backup facility or an orderly stopped-service snapshot; retain and protect the database and credentials. Restrict and monitor host access and configure TLS, firewall, rate limits, retention, recovery, and school privacy requirements before admitting actual learners. The service limits a request body to 24 MiB and unsuccessful authentications to 10 per identity/address and 60 per socket address per minute; successful logins do not exhaust an entire cohort's shared reverse-proxy budget. Configure the HTTPS edge to enforce total authentication and request throughput, connection and body timeouts, a 24 MiB request-body cap compatible with the service, and trustworthy per-client rate limits. Monitor persistent disk capacity, SQLite backup durability and the classroom's 30-second synchronization workload. These local guards do not constitute an externally validated security or load audit.

The service implements role-based access, password hashing with independent salts, hashed sessions, class codes and rotation, instructor invitation, assignment publishing, central snapshots with optimistic concurrency, event injection, server-calculated provisional assessment, deadline and final-submission enforcement, rankings, review and individual report downloads. Exam mode enforces deadlines and locks final uploaded submissions, but this browser-based simulator is **not tamper-proof or remotely proctored**. The instructor must review recorded practical evidence; learner-generated simulation records are not trusted proof of professional competence. Monitoring is explicit when a learner opens an assigned campaign; private unassigned campaigns are not uploaded.

The classroom server is not live on the public website until an authorized production host is configured. Do not use the public GitHub Pages host for passwords or actual student records.

### Container alternative
Build from repository root: `docker build -f reliabilityworks-server/Dockerfile -t reliabilityworks-classroom .`.
Mount a private persistent data volume at /data, inject a secure setup key from the host secret manager, and attach the container only to the private reverse-proxy network. Do not publish its plain HTTP port directly to the internet. The container serves the standalone simulator; if the broader Engineering Lab isn't served by the same HTTPS proxy, the existing Engineering Lab return link redirects to the canonical public page. The compact container mounts /data as a private owner-only volume. The Node process must be able to write there. The container recipe is provided for the selected production host; local acceptance uses the identical Node service without Docker.

### Database backup
Run `node reliabilityworks-server/backup.mjs /private/data/classroom.sqlite /private/backups/classroom-YYYY-MM-DD.sqlite` on an authorized host. The script performs the SQLite online backup, writes a private mode-0600 file outside the public root (including symlink checks) and checks its integrity. Restore only during a controlled maintenance window with the service stopped, and preserve the previous database.

### Activate the public website link after secure hosting
A production startup requires a 32+ character RW_SETUP_KEY from the host secret manager; the server does not log it. Use a separate authorized HTTPS classroom origin (or reverse proxy same-origin /reliabilityworks/ and /reliabilityworks/api/). Before inviting anyone to sign in, run:

    node reliabilityworks-server/host-check.mjs https://your-authorized-host/reliabilityworks/

The anonymous preflight verifies HTTPS with normal certificate validation, uncached compatible service JSON, actual simulator module, stylesheet and font assets, and rejection of unauthenticated account/class/private-campaign requests. It does **not** prove authenticated production behavior. Before activation, test with synthetic instructor + student accounts on the authorized host: class isolation, enrolment, publication, monitoring, revision sync, event injection, final submission lock, instructor review, report download and service restart with persistent data; verify cookie flags, rate limits, backup restore and monitoring. Ensure no real learner credentials or campaign data are used until the host and policy are approved.

If using a separate origin, update the existing static classroom-host.json to contain "url": "https://your-authorized-host/reliabilityworks/" and "status": "verified" only after preflight **and** authenticated synthetic production acceptance succeed. The existing site's Instructor screen will show an explicit link. Passwords and sessions remain on the classroom host; the public GitHub Pages site never transmits them across origins. Do not set up an unaudited substitute API or publish real student data as static files.

No persistent production server, DNS record, account or paid service has been selected or activated in this repository.

## Reusable boundary for future learning integrations

Account identity and hashed sessions, instructor invitations, class ownership/enrollment and assignment/progress/event/audit records are independent from the public website and local simulator saves. The HTTP API is versioned by its classroom health response. ReliabilityWorks v1 currently binds campaign validation, provisional score derivation and scenario records to the existing simulation engine; it is **not** a universal multi-course grading service. A future course can reuse the role/enrollment/session layer with an explicit course identifier and versioned course adapter (scenario/answer validation, allowed state transition, scoring, and report projection), plus course-scoped ownership and migration tests. Do not upload an entire student's browser local storage, change existing keys, or reuse ReliabilityWorks scoring for incompatible course records.

Activation remains a deployment decision: the public static host cannot execute this service. Choose an authorized persistent HTTPS host, approve operating cost if any, decide retention/backup/recovery and applicable classroom privacy policy, and complete production acceptance before changing classroom-host.json. Until then keep the publicly visible host configuration unconfigured; local classroom remains usable.
