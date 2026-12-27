# MatchPaws simulated gift service

## Run locally

Use Node.js 24 (tested with 24.19.0) and a built React client.

```powershell
npm.cmd ci
$env:VITE_LEDGER="server"
npm.cmd run build
node --test server-check.cjs
node server.cjs
```

Open http://127.0.0.1:4187. The Node process serves only the built client from dist and the API below. An offline HTML copy or a static web host cannot enforce these server controls.

## What the service enforces

- A simulated donor can give RM10 to each of Food, Vet care and Foster care once per demo. There is at most one RM10 sponsor match. Donor and sponsor amounts are calculated on the server. Requests cannot specify money, eligibility or account balances.
- The first gift locks the pet and match choice. A transaction serializes changes. Unique SQLite indexes enforce one gift per need, one use per request ID and one match per session. A repeated ID with the same gift returns the current state. Reusing that ID for another gift returns HTTP 409.
- The browser gets an opaque HttpOnly SameSite=Strict session cookie. The API checks the host, origin when present, session-bound CSRF token, JSON type, 2 KiB request size and allowed fields. The server rejects requests from a different site. It never trusts X-Forwarded-For by default.
- State survives refresh and restart when a persistent database is configured. Reset deletes that session's gifts and issues a new cookie and token. Sessions expire after six hours. Expired rows are purged on API activity in a new minute. IP counters are kept in process memory only.
- Default limits are 35 API writes and 100 state requests per socket IP per clock minute, 10,000 active sessions and 10,000 IP entries per minute. Rate limits return HTTP 429. The service does not log names, cookies or request bodies. Never use real donor information in this demo.

## Client contract

GET /api/state returns an object with paid, name, match, donor, sponsor and csrf. Use the returned csrf value for the X-CSRF-Token header. POST /api/gift takes JSON with exactly id (UUID v4), name (pet alias up to 30 UTF-16 units), need and match. Generate one ID per intent and retain it across retries. POST /api/reset takes the empty JSON object. Both successful writes return current state. Errors return a JSON object with an error message. On 409 refresh state. On 403 reload the page. Do not queue offline gifts for replay after reset.

## Deployment boundary

HOST and PORT default to 127.0.0.1 and 4187. MATCHPAWS_DB defaults to .matchpaws.sqlite near server.cjs. Put the database outside the web root on a private writable volume. Exclude it and all -wal and -shm files from release archives, repositories and notebooks. Use MATCHPAWS_DB=:memory: only for disposable tests. Set PUBLIC_ORIGIN to the exact external HTTPS origin without a trailing slash when behind a TLS proxy, preserve the Host header and enable edge rate limiting. HTTPS mode issues a Secure cookie. Never expose the local database or the project directory as static files.

This is a sandbox, not a payment or sponsor authorization service. New sessions and explicit resets intentionally get a fresh demo allowance. The simulation does not prove donor identity, block distributed bots or enforce a real campaign-wide pool. A reverse proxy can combine visitors into one IP bucket. Real funds require a verified sponsor agreement, authenticated users, durable campaign-level budgets, verified processor events, reconciliation and refunds, privacy review and abuse monitoring. No real charge is attempted.

