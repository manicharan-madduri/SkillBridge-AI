# Architecture and release guide

## Runtime

Next.js App Router serves a statically rendered landing shell. React hydrates it and loads the bridge and workspace on demand. Hash-based view URLs preserve browser Back, Forward and reload behavior under one application route. Examples include `/#demo/dashboard`, `/#guest/career` and `/#account/roadmap`. A fragment is a navigation hint. The account API independently enforces access from the session cookie.

| Area | Responsibilities |
| --- | --- |
| app/page.tsx | Session bootstrap, navigation, isolated profile state, ordered save queue and retry feedback |
| components/Home.tsx and Bridge.tsx | Role-dependent skill exploration, projective geometry, labeled HTML actions and atmospheric rendering |
| components/Setup.tsx | Registration, sign-in, skill extraction and review, preferences and adaptive assessment |
| components/Insights.tsx and Studio.tsx | Readiness breakdown, evidence, radar, role comparison, learning plan, projects and coaching |
| lib/skills.ts and questions.ts | Competency requirements, skill dependencies, resource URLs, local matching and question bank |
| lib/engine.ts | Pure evidence replay, Bayesian updates, selection, role weights, scheduling and project targeting |
| app/api and lib/server | Node route handlers, request limits, Zod schemas, scrypt, MongoDB, secure session lookup and Gemini REST |

## Data boundaries

The browser keeps guest and demo profiles in distinct versioned localStorage entries. An account profile stays in memory in the client and persists in MongoDB. Only opt-in registration copies guest evidence. The original guest copy remains on that device. On shared computers, clear site data after using guest mode. The browser holds pasted text only while editing the profile. Model suggestions are transient. The server persists deterministic recommendations and scores alongside the submitted evidence.

Each submitted answer records a question ID, selected index and timestamp. Reloading a partially completed quiz keeps submitted evidence and begins a new six-question round. A calibration comparison uses six answers ago, including partial rounds. Completing a practice item changes activity counts and hours. It cannot add assessment evidence.

Guest data is local to one browser. Account saves are serialized within a tab and use an owner guard. The most recent successful save wins across devices. Wait for Saved before closing the page. A failed save exposes a retry control.

## Graphics

The bridge projects span distance, deck width and height into a perspective view. The scene includes two towers, trusses, sagging cables, a procedural water point field and skill-linked HTML markers. The expensive geometry is drawn once into a canvas. A separate transparent canvas updates traveling lights and rising points. The device pixel ratio is capped at 1.6 on desktop and 1.1 on small screens. The effects loop pauses offscreen, on hidden documents and for reduced motion. Pointer movement changes scene perspective through a layered CSS transform. Users can inspect the same objectives through the career selector and accessible buttons independently of rendering support.

## GitHub and Vercel handoff

No external publication is part of this build. When authorized, use the repository root as the deployment root.

1. Run the checks in the README. Verify `git status --short` and `git ls-files .env.local .local` are empty. Keep database files, logs and private configuration out of Git.
2. Create the authorized GitHub repository, add its remote and push the reviewed main branch. Review repository visibility before sharing.
3. Import the repository using the [Vercel Next.js preset](https://vercel.com/docs/frameworks/full-stack/nextjs). Use Node 24, npm ci, npm run build and the default Next.js output. The API handlers require a Node runtime. A static-only export cannot run them.
4. Create a dedicated Atlas database user with read/write scope limited to skillbridge_ai. Use a deployment network arrangement compatible with the [Atlas IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/). Keep access restricted to trusted infrastructure. If the platform cannot provide a suitable trusted route, resolve network access before enabling hosted accounts.
5. Add the server-only settings in [Vercel environment variables](https://vercel.com/docs/projects/environment-variables). Generate a fresh AUTH_SECRET for hosting. Use separate credentials and isolated clusters for preview and production or keep previews guest-only. The database name is fixed. Never deploy the loopback URI.
6. Configure Gemini only with explicit approval for the chosen API project and quota. Validate the model, free-tier eligibility, terms for student data, upstream usage limits and budget safeguards before public access. Omit the key to keep the local analysis experience.
7. After an authorized deployment, check HTTPS cookie flags, create a disposable account, verify ownership with a second account, test persistence after sign-out and revisit the role simulator. Review the live network path and server logs. Do not run the local-only integration harness against a shared cluster.

## Follow-up before broad use

Calibrate the assessment against observed outcomes, expand the item pool and arrange expert review. Provide an account recovery and deletion process, a retention policy and an institutional privacy review. The current content security policy permits inline scripts for framework hydration. Consider a nonce-based policy for a future dynamic render. Use a distributed gateway quota for heavy public traffic and monitor external model usage. These operational steps have not been applied to any external service.
