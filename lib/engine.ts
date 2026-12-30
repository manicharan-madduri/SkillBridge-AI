import { questions, type Question } from "./questions";
import {
  careers,
  coursesFor,
  paths,
  skills,
  extract,
  type Career,
} from "./skills";

export { questions, careers, coursesFor, paths, skills, extract };
export type { Career, Question };

export type Profile = {
  name: string;
  career: Career;
  hours: number;
  declared: Record<string, number>;
  answers: { id: string; choice: number; at: number }[];
  done: string[];
};

export type Row = {
  key: string;
  score: number | null;
  target: number;
  weight: number;
  count: number;
};

export type Step = {
  key: string;
  hours: number;
  start: number;
  end: number;
};

export type Project = {
  title: string;
  problem: string;
  skills: string[];
  stack: string[];
  objectives: string[];
  difficulty: string;
  criteria: string;
};

export function blank(): Profile {
  return {
    name: "",
    career: "full",
    hours: 6,
    declared: {},
    answers: [],
    done: [],
  };
}

const byId = new Map(questions.map((q) => [q.id, q]));

export function sample(): Profile {
  const observations = [
    ["html1", true],
    ["css1", true],
    ["js1", true],
    ["js2", true],
    ["api1", true],
    ["java1", false],
    ["react1", true],
    ["react2", true],
    ["sql1", false],
    ["git1", true],
    ["css2", true],
    ["testing1", false],
  ] as const;
  return {
    name: "Maya",
    career: "full",
    hours: 8,
    done: ["git"],
    declared: { html: 2, css: 2, js: 3, react: 2, api: 2, java: 1, git: 2 },
    answers: observations.map(([id, right], index) => {
      const q = byId.get(id)!;
      return {
        id,
        choice: right ? q.correct : (q.correct + 1) % q.options.length,
        at: Date.UTC(2026, 0, 15, 9, index),
      };
    }),
  };
}

export const defaults = { prior: 0.36, guess: 0.25, slip: 0.1, learn: 0.08 };
export type ModelParameters = typeof defaults;
const bound = (n: number, fallback: number) =>
  Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback;

// A contradictory observation under a degenerate model has no defined posterior.
export function update(
  previous: number,
  correct: boolean,
  settings: Partial<ModelParameters> = {},
  learningOpportunity = false,
) {
  const prior = bound(
    previous,
    bound(settings.prior ?? defaults.prior, defaults.prior),
  );
  const slip = bound(settings.slip ?? defaults.slip, defaults.slip);
  const guess = bound(settings.guess ?? defaults.guess, defaults.guess);
  const known = prior * (correct ? 1 - slip : slip);
  const unknown = (1 - prior) * (correct ? guess : 1 - guess);
  const posterior = known + unknown > 0 ? known / (known + unknown) : prior;
  const learn = learningOpportunity
    ? bound(settings.learn ?? defaults.learn, defaults.learn)
    : 0;
  return bound(posterior + (1 - posterior) * learn, prior);
}

function estimateSkills(
  p: Profile,
  settings: Partial<ModelParameters> = {},
) {
  const estimates = new Map<string, { probability: number; count: number }>();
  for (const answer of p.answers) {
    const q = byId.get(answer.id);
    if (
      !q ||
      !Number.isInteger(answer.choice) ||
      answer.choice < -1 ||
      answer.choice >= q.options.length
    )
      continue;
    const prev = estimates.get(q.skill);
    // A prior question displayed feedback. Apply its transition only upon further practice.
    let prior =
      prev?.probability ??
      bound(settings.prior ?? defaults.prior, defaults.prior);
    if (prev)
      prior +=
        (1 - prior) * bound(settings.learn ?? defaults.learn, defaults.learn);
    estimates.set(q.skill, {
      probability: update(prior, q.correct === answer.choice, settings),
      count: (prev?.count ?? 0) + 1,
    });
  }
  return estimates;
}

function buildRows(
  estimates: Map<string, { probability: number; count: number }>,
  spec: Record<string, [number, number]>,
): Row[] {
  return Object.entries(spec)
    .map(([key, [weight, target]]) => {
      const estimate = estimates.get(key);
      return {
        key,
        weight,
        target,
        count: estimate?.count ?? 0,
        score: estimate ? Math.round(estimate.probability * 100) : null,
      };
    })
    .sort((a, b) => deficit(b) - deficit(a));
}

function rowsFor(p: Profile, settings: Partial<ModelParameters> = {}): Row[] {
  return buildRows(estimateSkills(p, settings), paths[p.career]);
}

function deficit(row: Row) {
  return row.weight * Math.max(0, 1 - (row.score ?? 0) / row.target);
}

export function nextQuestion(p: Profile, currentIds: string[]): Question {
  const rows = rowsFor(p);
  const last = byId.get(currentIds[currentIds.length - 1]);
  const response = p.answers[p.answers.length - 1];
  const success = last && response?.choice === last.correct;
  const preferred =
    last && Math.min(3, Math.max(1, last.difficulty + (success ? 1 : -1)));
  const seen = new Map<string, number>();
  for (const id of currentIds) {
    const skill = byId.get(id)?.skill;
    if (skill) seen.set(skill, (seen.get(skill) ?? 0) + 1);
  }
  const history = new Map(p.answers.map((answer, i) => [answer.id, i]));
  const candidates = questions.flatMap((q) => {
    const row = rows.find((r) => r.key === q.skill);
    if (!row || currentIds.includes(q.id)) return [];
    const exposures = seen.get(q.skill) ?? 0;
    const declared = p.declared[q.skill] ?? 0;
    const follow = q.skill === last?.skill && exposures === 1;
    const openingProbe =
      follow && currentIds.length === 1 && q.difficulty === preferred;
    const level = follow
      ? preferred!
      : row.count
        ? row.score! >= row.target
          ? 3
          : row.score! >= 45
            ? 2
            : 1
        : Math.max(1, declared);
    const age = history.get(q.id);
    const repeatCost =
      age === undefined ? 0 : 8 + (4 * (age + 1)) / p.answers.length;
    const rank =
      deficit(row) +
      row.weight * 0.3 +
      (declared ? 5 : 0) +
      (openingProbe ? 64 : follow ? (success ? 24 : 14) : 0) +
      (p.done.includes(q.skill) && deficit(row) > 0 ? 4 : 0) -
      exposures * 14 -
      Math.abs(q.difficulty - level) * 6 -
      repeatCost;
    return [{ q, rank }];
  });
  candidates.sort((a, b) => b.rank - a.rank);
  if (!candidates.length)
    throw new Error("No unused questions remain in this assessment.");
  return candidates[0].q;
}

function roadmap(rows: Row[], p: Profile) {
  const plan: Step[] = [];
  const visited = new Set<string>();
  const capacity = Number.isFinite(p.hours)
    ? Math.max(1, Math.floor(p.hours))
    : 1;
  let scheduled = 0;
  let remaining = 0;
  function visit(key: string) {
    const row = rows.find((r) => r.key === key);
    if (!row || visited.has(key)) return;
    visited.add(key);
    const done = p.done.includes(key);
    const fraction = deficit(row) / row.weight;
    if (!fraction && !done) return;
    for (const prereq of skills[key].prereqs) visit(prereq);
    const hours = Math.ceil(skills[key].hours * Math.max(0.25, fraction));
    const start = 1 + Math.floor(scheduled / capacity);
    scheduled += hours;
    if (!done) remaining += hours;
    plan.push({ key, hours, start, end: Math.ceil(scheduled / capacity) });
  }
  rows.forEach((row) => visit(row.key));
  return { plan, hours: remaining };
}

const builds: Record<Career, [string, string, string[], string, string][]> = {
  java: [
    [
      "Campus seat allocator",
      "Two students can request the same final seat in a workshop.",
      ["Java", "Spring Boot", "PostgreSQL", "JUnit"],
      "Reserve seats transactionally and return a clear conflict response when full.",
      "When 20 requests compete for 10 seats, exactly 10 reservations persist.",
    ],
    [
      "Borrowing ledger",
      "The equipment desk loses track of who has a laptop and which returns are overdue.",
      ["Java", "Spring Data JPA", "PostgreSQL"],
      "Record issues and returns and add a date-filtered overdue report.",
      "Five seeded overdue loans appear exactly once. Returning one reduces that count to four.",
    ],
  ],
  front: [
    [
      "Conflict-aware timetable",
      "Students cannot see overlapping labs while choosing electives.",
      ["React", "TypeScript", "CSS Grid", "Playwright"],
      "Load a mock catalog, select courses, flag conflicts and show total credits.",
      "Three overlapping course pairs are flagged. Removing a conflict updates the total and the alert.",
    ],
    [
      "Accessible study finder",
      "Students who use a keyboard need to locate open study rooms on a small screen.",
      ["React", "TypeScript", "HTML", "CSS"],
      "Filter a room directory by opening hours and amenities and announce the result count.",
      "Search, clear and select a room at 320px with only a keyboard. Recover from a failed request.",
    ],
  ],
  full: [
    [
      "Lab booking queue",
      "Students queue in person for shared equipment with no way to see cancellations.",
      ["React", "Spring Boot", "PostgreSQL"],
      "Build a booking interface backed by a service that promotes the oldest waiting entry when a slot opens.",
      "Fill two slots, queue two students and cancel one booking. Refresh and verify only the first waiting student moved up.",
    ],
    [
      "Mentor match desk",
      "Peer mentors need a reliable way to claim requests without duplicating work.",
      ["React", "Java", "Spring Boot", "PostgreSQL"],
      "Persist requests by topic and let mentors filter and claim open tickets.",
      "Two browsers claiming the same ticket yield a single owner. A reload preserves the decision.",
    ],
  ],
  dsa: [
    [
      "Prerequisite schedule planner",
      "Students pick advanced electives before checking prerequisite cycles.",
      ["Java", "Python", "Topological Sort", "Hash Maps"],
      "Model course edges as a directed graph, detect cycles, and emit a valid semester order.",
      "Cyclic prerequisites return a clear conflict list. Valid DAGs sort in O(V + E) time.",
    ],
    [
      "LRU campus cache",
      "Repeated catalog lookups overload the database during registration rush.",
      ["DSA", "HashMap", "Doubly Linked List"],
      "Implement an O(1) capacity-bounded LRU cache with hit/miss metrics.",
      "100k mixed get/put operations run in under 50ms and evict the oldest unused key.",
    ],
  ],
  sysdesign: [
    [
      "Rate-limited URL shortener",
      "Burst traffic slows redirects and lets duplicate aliases overwrite active links.",
      ["REST APIs", "Redis", "PostgreSQL", "Load Balancer"],
      "Design short-code generation, read-through Redis caching and atomic sliding-window rate limits.",
      "Read hits serve from cache under 10ms. Excess bursts return 429 without dropping valid reads.",
    ],
    [
      "Event notification fan-out",
      "Synchronous email sends stall checkout requests when downstream providers slow down.",
      ["Queues", "Microservices", "Idempotency Keys", "Redis"],
      "Decouple producers from delivery workers with retries, dead-letter storage and deduplication.",
      "Simulated downstream outages retry cleanly and duplicate triggers send exactly one alert.",
    ],
  ],
  linux: [
    [
      "Log triage & alert CLI",
      "On-call engineers spend too long grepping rotated nginx and app logs during outages.",
      ["Bash", "Linux", "grep/awk", "systemd"],
      "Build a strict-mode shell tool that summarizes 5xx endpoints and returns exit code 2 above threshold.",
      "Handles filenames with spaces, runs under shellcheck cleanly, and triggers non-zero exits on spikes.",
    ],
    [
      "Isolated service runner",
      "Shared dev scripts leave orphan processes and loose file permissions behind.",
      ["Linux", "systemd", "Docker", "SSH"],
      "Package a service unit with least-privilege permissions, log rotation and health checks.",
      "Non-root user owns runtime files and crashes restart automatically within 5 seconds.",
    ],
  ],
  oops: [
    [
      "Extensible billing engine",
      "Adding new discount rules requires editing nested if/else blocks across checkout.",
      ["Java", "Design Patterns", "JUnit", "SOLID"],
      "Refactor pricing rules into Strategy and Composite specifications with unit tests.",
      "Adding a seasonal discount class passes all existing suites without modifying the calculator.",
    ],
    [
      "Plugin workflow dispatcher",
      "Notification channels are tightly coupled to core order services.",
      ["OOP", "Factory Pattern", "Observer", "Git"],
      "Separate domain events from channel adapters behind typed interfaces.",
      "Mock channel doubles swap in via constructor injection and verify dispatch counts.",
    ],
  ],
  genai: [
    [
      "Grounded handbook assistant",
      "Generic chatbots invent policy answers instead of citing university guidelines.",
      ["Python", "Gemini API", "Vector DB", "REST APIs"],
      "Build a RAG endpoint that retrieves top-k handbook passages and returns schema-validated citations.",
      "Out-of-scope prompts return an explicit 'not found' response and ignore injected instructions.",
    ],
    [
      "Structured triage agent",
      "Support tickets arrive as messy free text with missing priority tags.",
      ["Python", "LLM", "JSON Schema", "MongoDB"],
      "Extract validated categories, severity and suggested next steps with strict Zod/Pydantic checks.",
      "Malformed model outputs are rejected safely and never overwrite ticket status.",
    ],
  ],
  aiml: [
    [
      "Student dropout early-warning",
      "Advisors spot at-risk students too late in the semester.",
      ["Python", "Scikit-learn", "Pandas", "REST APIs"],
      "Train a leak-free classification pipeline with calibrated probabilities and feature importance.",
      "Cross-validation fits preprocessing inside each fold and beats majority-class baseline recall.",
    ],
    [
      "Defect image classifier",
      "Manual lab sample inspection slows down quality screening.",
      ["PyTorch", "Python", "Evaluation Metrics"],
      "Fine-tune a vision classifier and expose an inference endpoint with confidence thresholds.",
      "Low-confidence predictions route to human review instead of guessing silently.",
    ],
  ],
  datascience: [
    [
      "Cohort retention explorer",
      "Course teams cannot tell which week causes the sharpest drop in student activity.",
      ["Python", "Pandas", "SQL", "Matplotlib"],
      "Join SQL activity logs, compute cohort retention curves and test statistical significance.",
      "Reproducible notebook produces identical summary tables from synthetic seed data.",
    ],
    [
      "Demand forecast model",
      "Workshop seat demand swings wildly between exam weeks and holidays.",
      ["Python", "Scikit-learn", "SQL"],
      "Compare seasonal baselines against gradient-boosted regression on time-ordered splits.",
      "Evaluates strictly on future holdout weeks with lower MAE than the naive baseline.",
    ],
  ],
  dataeng: [
    [
      "Idempotent clickstream ETL",
      "Retries duplicate daily analytics rows and skew dashboard totals.",
      ["Python", "Apache Spark", "Airflow", "PostgreSQL"],
      "Build a partitioned daily pipeline with schema validation and upsert/merge semantics.",
      "Re-running yesterday's DAG twice yields identical row counts and zero duplicate event IDs.",
    ],
    [
      "Warehouse star-schema loader",
      "Reporting queries scan raw JSON blobs and time out during peak hours.",
      ["SQL", "Python", "MongoDB", "Linux"],
      "Transform nested JSON events into indexed fact and dimension tables.",
      "Top five reporting queries drop below 150ms and null keys route to an explicit quarantine table.",
    ],
  ],
  mlops: [
    [
      "Versioned inference service",
      "Model updates break production responses with mismatched feature schemas.",
      ["Python", "Docker", "MLflow", "GitHub Actions"],
      "Package a version-pinned model container with readiness probes and schema checks.",
      "Traffic waits until weights finish loading and invalid feature payloads return 400.",
    ],
    [
      "Drift & latency monitor",
      "Silent input distribution shifts degrade accuracy weeks after deployment.",
      ["MLOps", "Docker", "CI/CD", "Linux"],
      "Log prediction latency and feature summary stats to trigger alerts on distribution drift.",
      "Injected out-of-distribution test batch triggers a drift alert within one evaluation window.",
    ],
  ],
  devops: [
    [
      "Zero-downtime container rollout",
      "Manual server deploys drop active user requests during restarts.",
      ["Docker", "Kubernetes", "GitHub Actions", "Linux"],
      "Author a multi-stage Dockerfile, readiness probes and an automated CI build-and-deploy pipeline.",
      "Rolling update swaps pods with zero 5xx responses under continuous load.",
    ],
    [
      "Reproducible Terraform stack",
      "Staging and production cloud settings drift after ad-hoc dashboard edits.",
      ["Terraform", "GitHub Actions", "Linux", "Security"],
      "Define VPC, database and app resources as code with remote state locking and PR plan checks.",
      "Pull requests comment exact infrastructure diffs and concurrent applies lock safely.",
    ],
  ],
  cyber: [
    [
      "API security audit harness",
      "Endpoints trust client-supplied IDs and lack brute-force rate limiting.",
      ["OWASP", "Python", "Linux", "REST APIs"],
      "Write automated security checks for IDOR, SQL injection, XSS headers and login throttling.",
      "Cross-user access returns 403 and repeated failed logins trigger 429.",
    ],
    [
      "Network triage & hardening",
      "Exposed debug ports and weak TLS ciphers leave lab hosts vulnerable.",
      ["Linux", "TCP/IP", "Firewall", "Python"],
      "Audit listening sockets, enforce UFW rules, and parse SSH auth logs for brute-force IPs.",
      "Only ports 80/443 remain reachable externally and repeated auth failures trigger alerts.",
    ],
  ],
  dbeng: [
    [
      "Query tuning & index lab",
      "Reporting endpoints stall on sequential scans as enrollment grows past 1M rows.",
      ["PostgreSQL", "EXPLAIN ANALYZE", "Redis"],
      "Profile slow joins with EXPLAIN ANALYZE, add composite indexes and cache hot aggregates in Redis.",
      "P95 query latency drops by >80% and cache invalidates cleanly on new writes.",
    ],
    [
      "Hybrid SQL + MongoDB ledger",
      "User sessions expire unevenly while transactional orders need ACID guarantees.",
      ["PostgreSQL", "MongoDB", "TTL Indexes", "Python"],
      "Keep financial orders in PostgreSQL and store high-churn sessions with TTL indexes in MongoDB.",
      "Concurrent order conflicts roll back atomically and expired sessions purge automatically.",
    ],
  ],
  mobile: [
    [
      "Offline-first campus feed",
      "Students lose draft notes and scroll state when Wi-Fi drops between buildings.",
      ["React Native", "TypeScript", "REST APIs", "Testing"],
      "Build a virtualized list-detail app with local persistence and optimistic retry queue.",
      "Rapid double-taps send one idempotent request and offline drafts sync once online.",
    ],
    [
      "Accessible mobile check-in",
      "Small touch targets and missing screen-reader labels block quick event check-in.",
      ["Flutter / React Native", "UI/UX", "TypeScript"],
      "Create a responsive 320dp-friendly check-in flow with large targets and clear error states.",
      "All interactive controls meet 44px minimum target size and announce validation errors.",
    ],
  ],
  qa: [
    [
      "Full-stack E2E regression",
      "Manual pre-release checks miss broken signup flows and mobile layout overflows.",
      ["Playwright", "TypeScript", "REST APIs", "SQL"],
      "Automate signup, reload persistence, API error recovery and 320px–1440px viewport checks.",
      "Suite passes repeatedly with zero fixed sleeps and isolated synthetic test accounts.",
    ],
    [
      "API & ETL contract gate",
      "Backend schema tweaks break frontend consumers silently.",
      ["Postman / Playwright", "SQL", "Git"],
      "Validate status codes, strict JSON schemas and boundary row reconciliations in CI.",
      "Removing a required field fails the contract suite immediately.",
    ],
  ],
  uiux: [
    [
      "Accessible design token kit",
      "Components drift in spacing, contrast and focus visibility across pages.",
      ["Figma", "HTML", "CSS", "WCAG AA"],
      "Define semantic color, type and spacing tokens and build interactive states in CSS.",
      "All text/background pairs pass 4.5:1 contrast and keyboard focus remains clearly visible.",
    ],
    [
      "Responsive dashboard audit",
      "Dense data tables overflow horizontally on 320px phones.",
      ["Figma", "HTML", "CSS Grid", "React"],
      "Redesign multi-column cards to stack cleanly from 1440px down to 320px.",
      "Every breakpoint preserves readability with zero horizontal scroll.",
    ],
  ],
  web3: [
    [
      "Reentrancy-safe escrow",
      "External payout callbacks let attackers withdraw funds twice before balances update.",
      ["Solidity", "JavaScript", "Hardhat / Foundry", "Security"],
      "Implement checks-effects-interactions escrow with role checks and event logs.",
      "Automated reentrancy exploit test reverts cleanly and balances stay conserved.",
    ],
    [
      "Verifiable credential registry",
      "Paper workshop certificates are slow to verify externally.",
      ["Solidity", "EVM", "JavaScript", "Linux"],
      "Store hashed credential proofs on-chain with issuer revocation and minimal gas footprint.",
      "Revoked proofs verify false while valid hashes verify in a single read call.",
    ],
  ],
  iot: [
    [
      "Buffered MQTT weather node",
      "Campus sensors lose readings whenever gateway Wi-Fi drops briefly.",
      ["Linux", "MQTT", "Python", "REST APIs"],
      "Buffer timestamped readings locally and publish with QoS 1 + exponential backoff.",
      "10-minute simulated disconnect drops zero readings and flushes in chronological order.",
    ],
    [
      "Edge threshold watchdog",
      "Streaming raw noise wastes bandwidth instead of flagging real anomalies locally.",
      ["Python", "Linux", "TCP/IP", "MQTT"],
      "Compute rolling averages on the edge node and emit alerts only on sustained threshold breaches.",
      "Transient single-sample spikes do not page; sustained breaches trigger an alert within 5s.",
    ],
  ],
};

const practice: Record<string, string> = {
  html: "Connect visible labels to inputs and verify keyboard submission.",
  css: "Test the busiest view at 320px and 1280px with long names.",
  js: "Prevent late API responses from replacing newer results.",
  react: "Derive totals from shared state and verify updates across two views.",
  ts: "Use a discriminated union for loading, success and failure.",
  api: "Document success and failure responses with runnable requests.",
  git: "Merge two feature branches and record the integration decisions.",
  java: "Model the domain with immutable records and test duplicate input.",
  sql: "Add database constraints and verify them using invalid inserts.",
  spring: "Separate controller and service logic and test a failure response.",
  testing: "Automate a successful flow and two boundary cases.",
  python: "Use comprehensions and avoid mutable default arguments.",
  dsa: "Verify time complexity on worst-case inputs and edge graphs.",
  oops: "Extend behavior via interfaces without editing existing switch blocks.",
  sysdesign: "Identify bottlenecks, caching TTLs and failure fallbacks.",
  linux: "Guard scripts with strict mode and least-privilege file modes.",
  os_dcn: "Trace socket states, lock ordering and request latencies end to end.",
  ml: "Keep preprocessing inside cross-validation pipelines to prevent leakage.",
  genai: "Validate structured outputs and isolate untrusted prompt text.",
  dataeng: "Ensure partition backfills are idempotent on repeated runs.",
  mlops: "Separate readiness from liveness probes and log input drift.",
  docker: "Use multi-stage builds with non-root runtime users.",
  cicd: "Gate merges on automated tests and preview Terraform plans first.",
  security: "Enforce server-side ownership checks and parameterized queries.",
  nosql: "Use TTL indexes for expiry and atomic increments for counters.",
  mobile: "Use virtualized lists and idempotency keys on rapid taps.",
  qa_auto: "Use accessible role/label locators and synthetic boundary fixtures.",
  uiux: "Verify WCAG AA contrast and zero overflow at 320px.",
  solidity: "Follow checks-effects-interactions and test exploit reverts.",
  iot: "Buffer offline readings locally and reconnect with backoff.",
};

function projectsFor(career: Career, rows: Row[]): Project[] {
  const gaps = rows.filter((r) => deficit(r) > 0);
  const pool = gaps.length
    ? gaps
    : rows.slice().sort((a, b) => b.weight - a.weight);
  return builds[career].map(
    ([title, problem, stack, objective, criteria], i) => {
      const offset = i === 0 ? 0 : Math.min(2, Math.max(0, pool.length - 2));
      const focus = pool.slice(offset, offset + 3).map((row) => row.key);
      return {
        title,
        problem,
        stack,
        skills: focus,
        criteria,
        difficulty: career === "full" || i ? "Advanced" : "Intermediate",
        objectives: [objective, ...focus.map((k) => practice[k])],
      };
    },
  );
}

export function analyze(p: Profile, settings: Partial<ModelParameters> = {}) {
  const rows = rowsFor(p, settings);
  const readiness = Math.round(
    rows.reduce((sum, row) => sum + row.weight - deficit(row), 0),
  );
  const coverage = Math.round(
    (100 * rows.filter((r) => r.count).length) / rows.length,
  );
  return {
    rows,
    readiness,
    coverage,
    ...roadmap(rows, p),
    projects: projectsFor(p.career, rows),
  };
}

export function analyzeJob(
  p: Profile,
  requiredKeys: string[],
  title = "Target Job Description",
  settings: Partial<ModelParameters> = {},
) {
  const keys = [...new Set(requiredKeys)].filter((k) =>
    Object.hasOwn(skills, k),
  );
  if (!keys.length) {
    return {
      title,
      rows: [] as Row[],
      readiness: 0,
      coverage: 0,
      plan: [] as Step[],
      hours: 0,
    };
  }
  const base = Math.floor(100 / keys.length);
  const extra = 100 % keys.length;
  const spec: Record<string, [number, number]> = {};
  keys.forEach((key, index) => {
    spec[key] = [base + (index < extra ? 1 : 0), index < 3 ? 80 : 75];
  });
  const rows = buildRows(estimateSkills(p, settings), spec);
  const readiness = Math.round(
    rows.reduce((sum, row) => sum + row.weight - deficit(row), 0),
  );
  const coverage = Math.round(
    (100 * rows.filter((r) => r.count).length) / rows.length,
  );
  return {
    title,
    rows,
    readiness,
    coverage,
    ...roadmap(rows, p),
  };
}
