# Account storage and optional AI

All handlers use the Node runtime in Next.js. The browser can explore the sample or analyze its own skills without an account. Registering a new account can import a guest profile when the student opts in. The account API returns only the normalized email and learning profile. Guest progress, the sample, and signed-in profiles use separate client state.

## Server environment

Keep the values in the untracked project file `.env.local` or a hosting provider's encrypted environment settings. Restart the server after changing them. Keep every value server-only, including in previews.

| Key | Configuration |
| --- | --- |
| MONGODB_URI | Local loopback address for development or a private Atlas connection URI. Use a dedicated Atlas identity with read/write access limited to `skillbridge_ai`. Restrict network access to the intended hosts. |
| MONGODB_DB | `skillbridge_ai` is the only accepted database. A conflicting value disables persistence. |
| AUTH_SECRET | A random secret at least 32 characters long. Use a password manager or 32 cryptographically random bytes encoded as hex. Changing it invalidates existing sessions. |
| GEMINI_API_KEY | Optional Google AI Studio API key for an eligible project. Restrict the key to the Gemini API. Leave blank to use only local guidance. |
| GEMINI_MODEL | Defaults to [gemini-3.1-flash-lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite). Choose a model supporting structured output with the generateContent endpoint. |

## Collections

The MongoDB driver caches one connection promise per running server process. The pool grows to eight sockets. Failed initialization clears the cached promise, so the next request can retry. Indexes are created during the first connection. All writes explicitly target `skillbridge_ai`.

| Collection | Fields and indexes |
| --- | --- |
| users | ObjectId, lowercased and trimmed unique email, random salt and derived hash, profile, snapshot, creation and update dates. A unique email index enforces duplicate prevention even under concurrent signups. |
| sessions | A keyed token digest as the primary key, owner ObjectId and absolute expiry date. A TTL index cleans expired records. Reads enforce expiration immediately. |
| rate_limits | A keyed digest of scope, minute and subject as the primary key, atomic request count and TTL expiry. Raw IPs and emails are absent from the counter collection. |

The profile stores a display name, career key, integer weekly hours, declared skill levels from 1 to 3, ordered responses and completed skill keys. Each response contains a question ID, choice index and client timestamp in milliseconds. The choice −1 records an unknown answer. The server checks submitted identifiers against the active catalog, then recomputes the BKT estimates, readiness, coverage, roadmap and projects. These derived values are embedded in the snapshot in the same atomic profile write. The client recalculates from the returned evidence using the current engine. Earlier responses remain available across career changes.

Saving replaces the current profile. If two devices save concurrently, the last successful save wins. The client may send the URL-encoded account email in `X-SkillBridge-Account` to reject writes from a tab that still displays a previous user's profile. The server always scopes the query to the authenticated owner's ID. User-submitted evidence is suitable for individual study. It cannot certify identity, exam integrity or hiring readiness.

## Endpoints

| Method and route | Behavior |
| --- | --- |
| POST /api/signup | Accepts email, password, name and an optional guest profile. Creates an account and starts a session. |
| POST /api/login | Checks email and password and issues a new independent session. |
| GET /api/account | Returns the signed-in profile and email, or 401. Appending `?optional=1` or using `/api/session` returns null values to anonymous visitors. |
| PUT /api/account | Accepts the profile object under `profile`. Requires an active session. |
| POST /api/logout | Revokes the current session in MongoDB and expires its cookie. |
| POST /api/analyze | Accepts either a profile for guidance or text for extraction. Returns the validated result or a safe error message for local fallback. |

Mutating calls require the exact same Origin as the Host. Browser fetch metadata must also agree when present. Request bodies use JSON, with a 192 KiB application limit. Account names have a 60-character limit, passwords 10–128 characters, weekly hours 1–80, response histories 2,000 entries and extraction text 8,000 characters.

Passwords use Node scrypt with a random 16-byte salt and [OWASP's N=2^17, r=8, p=1 parameters](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#scrypt). Login compares fixed-size hashes with timingSafeEqual. A random 32-byte session token lives in a host-only HttpOnly SameSite=Lax cookie for 14 days. Secure cookies require HTTPS except during loopback development. The database stores an HMAC-SHA256 digest of the token. Neither password hashes nor session records appear in application JSON.

Fixed minute windows permit 12 signup requests per visitor, 20 logins per visitor, six logins per normalized email, 120 saves per account and six AI requests per visitor. Vercel deployments use the [platform's client IP header](https://vercel.com/docs/headers/request-headers#x-real-ip). Standalone hosts share a single visitor limit. A guest-only install without MongoDB uses a per-process AI limit. Plan additional gateway controls before scaling a public deployment, particularly where multiple server processes share an API quota.

## Gemini data flow

The server calls Google's [generateContent REST endpoint](https://ai.google.dev/api/generate-content) with an API-key header and [structured output](https://ai.google.dev/gemini-api/docs/structured-output). Redirects are rejected. No external tools are enabled.

- For resume extraction, the pasted text and allowed skill catalog reach Google. Remove personal and confidential information first. Resume text is untrusted data. Returned keys must exist in the catalog and are deduplicated for student review.
- For guidance, the server computes an anonymized summary of career, availability, declared proficiency, question counts, gaps, prerequisites, completed practice and proposed schedule. It excludes account name, email, raw answer history and resume text.
- Guidance must supply an analysis plus bounded lists of priorities, weekly recommendations, exercises, projects and objectives. Extra fields, including numeric score overrides, are rejected. The authoritative readiness value always comes from the local engine. Model prose can still contain errors.
- The app does not persist raw resumes or model responses in MongoDB. Google processing depends on the selected [tier and terms](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.1-flash-lite). Check free-tier availability and data handling before supplying a key. Enabling a key allows requests from guest users as well as students with accounts.

A missing key yields 503, throttling yields 429, malformed or refused output yields 502 and an upstream timeout yields 504 after 15 seconds. The browser can still use the deterministic roadmap and local keyword extraction in all cases.

## Repeatable checks

Run `npx tsx --test tests/server.test.ts` to exercise validation, same-origin checks, mocked provider calls, timeouts and unavailable credentials. No model key is needed. For an isolated loopback server, use the following PowerShell commands after matching the ports to the running services.

```powershell
$env:SERVER_TEST_URL = 'http://127.0.0.1:3000'
$env:SERVER_TEST_MONGO = 'mongodb://127.0.0.1:27186'
npx tsx --test tests/server.integration.ts
```

The HTTP integration test creates two unique synthetic accounts in the server's configured database and logs them out. Run against a disposable local database. The optional loopback Mongo URI enables direct checks of persisted evidence, scores, projects, roadmaps and session revocation. Test account documents remain for inspection.
