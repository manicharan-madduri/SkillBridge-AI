# SkillBridge AI verification report

Local Windows verification · 30 December 2026 · HackNova PS 1

## Result

The optimized build ran at [127.0.0.1:3100](http://127.0.0.1:3100). The live sample is available at [the demo dashboard](http://127.0.0.1:3100/#demo/dashboard). The test database was an independent MongoDB process on loopback port 27186 with its own files under the ignored project directory. The tests used synthetic account details. No remote deployment or paid API action was performed.

| Check | Observed result |
| --- | --- |
| Environment | Windows 11 Home Single Language, Core i5-1235U, Intel Iris Xe, about 16 GB memory and 247.57 GB free on D at setup |
| Runtime | Node 24.18.0, npm 11.16.0, Git 2.55.0.windows.2, MongoDB 8.3.4 |
| Dependencies | npm ping returned 626 ms. A network reset interrupted dev dependencies. A retry succeeded. npm reported zero known vulnerabilities during installation. |
| Development | Next.js development server started on loopback port 3000. The home route returned 200. |
| TypeScript and production | Strict tsc passed. Next.js 16.5.3 with Turbopack compiled, completed its TypeScript checks and generated the production routes. |
| Unit tests | 18 passed, zero failures. Eleven local engine checks and seven server checks. |
| HTTP and MongoDB | One integration suite passed with direct database inspection against both development and production servers. |
| Playwright | Nine browser cases passed in headless desktop Chrome against the production server. The suite used a single worker. |
| Rendering | Two Chrome runs passed. WebGL was available in the first and disabled in the second. Both rendered the procedural bridge and supported the React marker, dialog dismissal and demo radar. |

## What the checks covered

- Verified Bayesian updates for both response outcomes and a learning transition, boundary handling, item identifiers, difficulty coverage, adaptive selection, no duplicate questions within a round, null estimates, capped credit, role changes, roadmap ordering and local extraction.
- Checked malformed data, unsupported response choices, size and origin rejection, missing provider key and mocked Gemini responses. Mocks exercised valid recommendations, extraction, invalid structures, unexpected score fields, truncation, HTTP errors and timeout cancellation.
- Used actual signup and login endpoints, duplicate email normalization, wrong passwords, session cookies, valid session restoration, signed-out requests, owner isolation, forged ownership rejection, profile save, logout and revocation. Queried MongoDB to compare the stored profile and the full recomputed snapshot, including answers, estimates, roadmap, projects and progress.
- Completed six questions with correct, incorrect and unknown responses. Reviewed immediate explanations, saved guest progress through reload, imported it with explicit opt-in, logged in again and confirmed persistence. Tested Maya's sample separately, previewed and applied a role switch, checked off a task, reloaded, reassessed and reset the demo.
- Exercised the skill map and modal by keyboard, Escape, the role picker, profile controls and main navigation. Checked horizontal overflow on landing, dashboard, comparison, skill gaps, roadmap, projects, settings and quiz at 320, 390, 768, 1024 and 1440 CSS pixels with reduced motion. The final browser suite treats console errors and uncaught page errors as failures.
- Visually inspected desktop, tablet and mobile screenshots plus the authentication, assessment, roadmap and comparison views. Refined the bridge endpoint, button spacing and text separation. An independent pointer test identified continuous motion on a skill button. The animation now runs inside a stable target and both rendering checks passed after rebuilding.

## Performance observation

The production rendering script sampled 90 requestAnimationFrame intervals after warmup at 1440 × 960 in each headless Chrome run. Both observed a 16.7 ms median and a 16.9 ms 95th percentile. Resource Timing reported 163,423 transferred bytes for resources whose names included .js at the landing-page sample. These are local browser scheduling observations. They do not measure GPU frame completion, guarantee 60 rendered frames per second or represent a network benchmark. The moving light layer deliberately uses a lower update rate.

## Open verification and limitations

- The Atlas cluster and a live Gemini request remain untested. Neither credential was configured. A successful local MongoDB run verifies the driver and data model. It does not verify Atlas networking or permissions.
- GitHub and Vercel remain unpublished. Hosted cookies, network access, production quotas and cloud runtime behavior require a separate authorized deployment check.
- Chrome viewport emulation does not establish physical phone performance or compatibility with Safari and Firefox. No external accessibility audit, full screen-reader session, extended load test, penetration test or learner calibration study was conducted.
- The initial catalog has three roles and three questions per competency. Self-study evidence can be edited by the user and prior answers can be memorized. Readiness is a weighted practice estimate. It cannot certify professional mastery.
- Guest state belongs to one browser origin. Account saves are last-write-wins across devices. A partial quiz preserves submitted answers and starts a new round when reopened. The current storage limit is 2,000 answers per profile. Optional model text is transient.
- The local MongoDB process accepts loopback clients without database-level authentication. Use only synthetic data in that development instance. Test records remain in the ignored database and are excluded from the source archive.

The repository README contains reproducible commands. The source archive deliberately omits node_modules, build output, logs, databases, session secrets and .env.local.
