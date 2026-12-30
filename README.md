# SkillBridge AI

**Discover your gaps. Prove your skills. Build your career.**

HackNova 2026 · Anurag University · PS 1

SkillBridge AI compares a student's evidence with the competencies for Java backend, frontend and full-stack development. Six adaptive questions lead to an explainable estimate, a prerequisite-aware weekly plan and two project briefs. The same assessment history can be applied to all three roles.

## Try the local build

Open [SkillBridge AI](http://127.0.0.1:3100) or jump to the [interactive sample](http://127.0.0.1:3100/#demo/dashboard) while the production server is running.

1. Choose **Explore Live Demo** and **Reset demo** to start with Maya's original 12 responses. Full-stack readiness is 58% with 90% assessment coverage.
2. Select **Why this score?** and inspect a contribution. The radar and **Skill gaps** show target knowledge, weight, evidence and prerequisites.
3. In **Compare**, preview frontend at 81% and Java backend at 25%. The preview does not alter Maya's target until you switch.
4. Switch to Java backend. Complete a roadmap activity and return to Overview. Remaining hours decrease and readiness stays at 25%.
5. Reassess, review the explanation for each answer and compare the new estimates. The latest six answers are the comparison window.
6. Choose **Exit demo** or return home and select **Analyze My Skills**. Guest and sample histories are isolated. Account creation offers an explicit guest import.

These numbers describe a synthetic student, not product accuracy. The catalog covers 11 competencies with 33 original questions. Repeated practice can revisit earlier items.

## Run on Windows

Use Node 24, npm and Git. Chrome is needed for the included browser tests. The repository includes a lockfile. From the project root on a new checkout run

```powershell
npm ci
npm run dev
```

Open [the development server](http://127.0.0.1:3000). The demo and guest analysis work with no environment variables. Browser storage is scoped to the exact origin. Switching port or using localhost in place of 127.0.0.1 gives a separate guest history.

### Local accounts

The original Windows installation has a private environment file and an isolated MongoDB data directory. No background service is installed. After reboot, if using the local database, run the following from the project root in a separate terminal. Skip this step if the project instance is already listening on 27186 or you use Atlas.

```powershell
New-Item -Force -ItemType Directory -Path .local\db | Out-Null
mongod --dbpath .local\db --bind_ip 127.0.0.1 --port 27186 --wiredTigerCacheSizeGB 0.25 --logpath .local\mongo.log --logappend
```

This loopback-only development instance does not authenticate database clients. Use synthetic data on a trusted local computer. Never expose it to a network. App users still sign in with salted password hashes and revocable sessions. Use Atlas with restricted credentials for hosting.

On a **new checkout only**, make an ignored configuration file without replacing an existing one.

```powershell
if (-not (Test-Path .env.local)) {
  $key = node -p "require('node:crypto').randomBytes(48).toString('hex')"
  (Get-Content .env.example) -replace '^AUTH_SECRET=$', "AUTH_SECRET=$key" -replace '^MONGODB_URI=$', 'MONGODB_URI=mongodb://127.0.0.1:27186' | Set-Content -Encoding utf8 .env.local
}
```

### Atlas and optional Gemini

Edit `.env.local` privately. Replace the local URI with an Atlas URI for a database user limited to `skillbridge_ai`. Keep `MONGODB_DB=skillbridge_ai`. A database change starts a separate account store. It does not migrate any local records. Add `GEMINI_API_KEY` only when access and quota are available. The configured model is `gemini-3.1-flash-lite`. Restart Next.js after changing configuration. No API credentials belong in source code, chat or a NEXT_PUBLIC variable.

Local extraction uses a curated vocabulary. The résumé text is discarded when the editor closes. If Gemini is configured, choosing its extraction control sends the entered text to Google. Coaching sends a minimized profile summary. Only the local engine computes scores. No external model is contacted by the default demonstration.

### Production and tests

```powershell
npm run typecheck
npm test
npm run build
npm start -- -H 127.0.0.1 -p 3100
```

Use a second terminal for browser and HTTP verification. The following commands assume an isolated local database and no Gemini key. Test accounts use synthetic unique addresses. Do not run this configuration against a shared or production database.

```powershell
$env:SERVER_TEST_URL = 'http://127.0.0.1:3100'
$env:SERVER_TEST_MONGO = 'mongodb://127.0.0.1:27186'
$env:TEST_LOCAL_AUTH = '1'
$env:TEST_NO_KEY = '1'
npm run integration
npm run e2e
node tests/rendering.mjs
```

## Engineering notes

- [Architecture and deployment](docs/ARCHITECTURE.md)
- [BKT equations, selection and planning](docs/SCORING.md)
- [Database schema, session privacy, Gemini and API contracts](docs/SERVER.md)
- [Test report and release limitations](docs/TESTING.md)

Two original architectural images are bundled as local WebP assets. The bridge supports perspective motion, a career selector and keyboard-accessible markers. Manrope is bundled locally alongside system serif typography. No WebGL or external asset service is required.
