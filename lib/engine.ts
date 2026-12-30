import { questions, type Question } from "./questions";
import { careers, paths, skills, extract, type Career } from "./skills";

export { questions, careers, skills, extract };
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

function rowsFor(p: Profile, settings: Partial<ModelParameters> = {}): Row[] {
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
  return Object.entries(paths[p.career])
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
