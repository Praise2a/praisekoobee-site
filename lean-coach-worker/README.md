# Ask Praise — activation and operations

A general-purpose conversational AI assistant with no site-content restrictions. It is not an FAQ responder; it accepts ordinary questions outside the website and sends a bounded multi-turn conversation to Cloudflare Workers AI. Only on explicit site-resource queries, optional curated site references are verified against the current site's search catalog; the assistant is not limited to them. It has no web browsing, tools, student-data access, or permission to make real-world changes.

## Production status

As of 31 December 2026, Ask Praise is configured for the authorized owner’s Cloudflare Workers Free account at the HTTPS endpoint in the site host configuration. The default in checked-in Wrangler config stays disabled as a deliberate safety gate; an authorized production deploy explicitly uses `wrangler deploy --var ENABLED:true`. The Worker was deployed with a randomly generated server-only RATE_SALT, AI and SQLite quota bindings, and disabled observability. Do not change the plan or increase caps without owner consent.

## Initial pre-activation

The static UI is published as an explicitly inactive preview at `/learning-hub/ask-praise/`. Its host configuration is `host.json`, originally `{"status":"unconfigured","url":null}`. The floating button, menu link and Learning Hub card are hidden until activation, so existing learners are not given a broken chat service. No paid account or public AI endpoint is created automatically.

The recommended initial configuration is the owner's **Cloudflare Workers Free** account with Workers AI and SQLite Durable Objects (use the current plan details before proceeding), the default Gemma 4 26B model and a hard site-wide daily limit of 80 requests, 12/hour and 2/minute per daily pseudonymous IP. Workers AI's free allocation is subject to provider quotas and can be exhausted; nothing should auto-upgrade or buy credits. Check:
- https://developers.cloudflare.com/workers-ai/platform/pricing/
- https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/
- https://developers.cloudflare.com/durable-objects/platform/pricing/

## Owner-approved deployment

1. Sign in to the authorized Cloudflare account on the owner's secured browser/CLI. Confirm the plan and free model access; do not request a payment or upgrade without permission. No external API key is needed: the AI binding is server-side.
2. Install current Wrangler using the official package and run `npx wrangler login` if not already signed in. Run commands from `lean-coach-worker/`. Test bundling with `npx wrangler deploy --dry-run`. Deploy with ENABLED false first.
3. Use `npx wrangler secret put RATE_SALT` and enter a unique randomly generated secret of at least 32 characters through the CLI's secure input. Never commit, paste into public site or expose this value. Cloudflare's Worker secret is used for a daily HMAC of the edge-provided client IP, not a browser credential. Confirm the `AI` and `QUOTA` bindings, quota class migration, disabled observation logs and account tier.
4. Set the Worker variable ENABLED to true (owner-authorized actual model use). Check HTTPS `/health` (available true) and the `/chat` API using the exact authorized site origin. Test actual unrelated questions, multi-turn follow-ups, Lean examples/units, a long answer, malformed inputs, safety boundaries, actual output schema, quota failure and model failure. The actual model quality and live provider behavior have not yet been verified by the mock tests. Never count mock output as a successful model test.
5. After verification, change `host.json` to `{"status":"active","url":"https://<verified-worker>.workers.dev"}`, publish the exact tested static release (cache version bump for shared nav if necessary), mark the page indexed only after activation and regenerate sitemap/search with appropriate listing. Verify production in desktop/mobile light/dark, native fullscreen and Takt Time exclusion. Do not open a public endpoint with unbounded spending or replace existing site services.
6. To suspend, set ENABLED=false and restore host.json to unconfigured; these changes do not delete learner data. Review real usage before raising caps. The model can be changed only by an authorized operator using environment configuration and a new actual-response validation.

## Privacy and limits

The website uses tab-scoped sessionStorage only for the chat; New chat clears it. No changes to other browser keys. The Worker receives only bounded recent messages, no page history, student records, plant data or files. No transcript is stored by application; quota storage contains counters and daily HMAC identifiers, reset on UTC day turnover as requests arrive. No raw IP or transcript in quota. Cloudflare processing/operational policies apply; the UI warns not to enter sensitive or proprietary material. AI answer rendered as text, not executable HTML; optional related links restricted to site-relative routes. No raw provider errors or reasoning fields returned. CORS is not authentication: shared global quotas, per-client rate limits, strict body sizes and fixed token caps limit exposure. Harden with provider WAF/Turnstile if real traffic requires it, after owner approval. Free plan limits may make the service temporarily unavailable; no unlimited usage claim. No live lookup, citations to new research or certification claims.

## Checks

`node --test lean-coach-worker/worker.test.mjs` from repo root.
`python lean-coach-worker/browser.test.py` from repo root with Python Playwright and Chromium at `../browser-bin/chromium` (or change executable path for local installation). Transport/model calls are mocked; no account or real inference is used in tests.
