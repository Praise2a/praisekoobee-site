# ReliabilityWorks authenticated classroom service

This optional Node.js 24+ service runs the **same simulator** and a durable SQLite classroom database. It does not modify the public GitHub Pages deployment or its local browser saves. No third-party authentication, paid account, hosted database, or secret is required to test it locally.

## Local acceptance test (no external accounts)
From the repository root:

```sh
node reliabilityworks-server/test.mjs
RW_LOCAL_HTTP=1 node reliabilityworks-server/server.mjs
```

Open `http://127.0.0.1:8787/reliabilityworks/` and navigate to Instructor. Copy the one-time initial setup key printed by the server **privately**; create the first instructor with a unique password at least 12 characters long. Create a class, publish a scenario, register a student using the class code in a separate browser context, start the assignment, sync, inject a simulated event, submit, and review. The instructor can privately invite another instructor with a single-use 24-hour invitation.

## Production hosting (requires the owner's chosen authorized host)
GitHub Pages serves static files only; it cannot execute Node or maintain the SQLite database. Run this service on an authorized persistent Node 24+ server or container. Use HTTPS on a subdomain or dedicated path with a reverse proxy on the same origin. Configure:

- `RW_DATA_DIR`: a **private persistent directory** (not within the public static site).
- `RW_SETUP_KEY`: generate a strong random secret using the hosting secret manager (first initialization only); do not commit or share it publicly.
- `PORT`: internal HTTP listener port; default 8787.
- `RW_BIND`: use loopback behind a reverse proxy; use a private container interface only when required.
- Do **not** set `RW_LOCAL_HTTP=1` in production. Secure, HttpOnly, SameSite=Strict session cookies are enabled by default. Forward the original HTTPS Host header, keep the Node port private. An HTTPS reverse proxy is mandatory.
- Back up the database using SQLite's online backup facility or an orderly stopped-service snapshot; retain and protect the database and credentials. Restrict and monitor host access and configure TLS, firewall, rate limits, retention, recovery, and school privacy requirements before admitting actual learners.

The service implements role-based access, password hashing with independent salts, hashed sessions, class codes and rotation, instructor invitation, assignment publishing, central snapshots with optimistic concurrency, event injection, server-calculated provisional assessment, deadline and final-submission enforcement, rankings, review and individual report downloads. Exam mode enforces deadlines and locks final uploaded submissions, but this browser-based simulator is **not tamper-proof or remotely proctored**. The instructor must review recorded practical evidence; learner-generated simulation records are not trusted proof of professional competence. Monitoring is explicit when a learner opens an assigned campaign; private unassigned campaigns are not uploaded.

The classroom server is not live on the public website until an authorized production host is configured. Do not use the public GitHub Pages host for passwords or actual student records.

### Container alternative
Build from repository root: `docker build -f reliabilityworks-server/Dockerfile -t reliabilityworks-classroom .`.
Mount a private persistent data volume at /data, inject a secure setup key from the host secret manager, and attach the container only to the private reverse-proxy network. Do not publish its plain HTTP port directly to the internet. The container serves the standalone simulator; if the broader Engineering Lab isn't served by the same HTTPS proxy, use the existing public Learning Hub link separately. The container recipe is provided for the selected production host; local acceptance uses the identical Node service without Docker.

### Database backup
Run `node reliabilityworks-server/backup.mjs /private/data/classroom.sqlite /private/backups/classroom-YYYY-MM-DD.sqlite` on an authorized host. The script performs the SQLite online backup, writes a private file and checks its integrity. Restore only during a controlled maintenance window with the service stopped, and preserve the previous database.

### Activate the public website link after secure hosting
A production startup requires a 32+ character RW_SETUP_KEY from the host secret manager; the server does not log it. Use a separate authorized HTTPS classroom origin (or reverse proxy same-origin /reliabilityworks/ and /reliabilityworks/api/). Before inviting anyone to sign in, run:

    node reliabilityworks-server/host-check.mjs https://your-authorized-host/reliabilityworks/

If using a separate origin, update the existing static classroom-host.json to contain "url": "https://your-authorized-host/reliabilityworks/" and "status": "verified" only after preflight succeeds. The existing site's Instructor screen will show an explicit link. Passwords and sessions remain on the classroom host; the public GitHub Pages site never transmits them across origins. Do not set up an unaudited substitute API or publish real student data as static files.

No persistent production server, DNS record, account or paid service has been selected or activated in this repository.
