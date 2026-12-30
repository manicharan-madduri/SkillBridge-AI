import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  CircleHelp,
  Sparkles,
} from "lucide-react";
import {
  skills,
  analyze,
  questions,
  type Row,
  type Profile,
} from "../lib/engine";
import { type Tools, levels, Modal, request, errorText } from "./Common";

export function Meter({ value }: { value: number }) {
  return (
    <div className="track">
      <i style={{ width: value + "%" }} />
    </div>
  );
}
const display = (r: Row) => (r.score === null ? "Unassessed" : r.score + "%");
const tone = (r: Row) =>
  r.score === null ? "muted" : r.score >= r.target ? "good" : "amber";
const names = (keys: string[]) => keys.map((k) => skills[k].name).join(", ");
export function Radar({ rows }: { rows: Row[] }) {
  const [key, pick] = useState(rows[0].key),
    active = rows.find((r) => r.key === key) || rows[0];
  const point = (i: number, v: number) => [
    218 + v * Math.sin((2 * Math.PI * i) / rows.length),
    145 - v * Math.cos((2 * Math.PI * i) / rows.length),
  ];
  const poly = (value: (r: Row) => number) =>
    rows.map((r, i) => point(i, value(r)).join(",")).join(" ");
  return (
    <section className="radar">
      <div className="flex">
        <h3>Skill map</h3>
        <small>
          <i /> Estimate <i /> Target
        </small>
      </div>
      <svg
        viewBox="0 0 436 290"
        aria-label="Interactive radar. Select a skill to see the estimated knowledge and target."
      >
        {[25, 50, 75, 100].map((v) => (
          <polygon
            key={v}
            fill="none"
            stroke="#c7bead"
            points={poly(() => v)}
          />
        ))}
        {rows.map((r, i) => {
          const [x, y] = point(i, 100);
          return (
            <path key={r.key} d={"M218 145 L" + x + " " + y} stroke="#c7bead" />
          );
        })}
        <polygon
          stroke="#171714"
          strokeWidth="2"
          strokeDasharray="5 4"
          fill="#a8a39824"
          points={poly((r) => r.target)}
        />
        <polygon
          stroke="#c74616"
          strokeWidth="2.2"
          fill="#c7461630"
          points={poly((r) => r.score ?? 0)}
        />
        {rows.map((r, i) => {
          const [x, y] = point(i, 122),
            [cx, cy] = point(i, r.score ?? 0);
          return (
            <g
              role="button"
              aria-label={
                skills[r.key].name +
                ", " +
                display(r) +
                ", target " +
                r.target +
                "%"
              }
              tabIndex={0}
              key={r.key}
              onClick={() => pick(r.key)}
              onFocus={() => pick(r.key)}
              onMouseEnter={() => pick(r.key)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  pick(r.key);
                }
              }}
            >
              <circle
                cx={cx}
                cy={cy}
                r={active === r ? 5 : 3.5}
                fill={r.score === null ? "#73685d" : "#c74616"}
              />
              <text
                x={x}
                y={y + 4}
                fontWeight="650"
                fontSize="13"
                textAnchor={x > 230 ? "start" : x < 206 ? "end" : "middle"}
                fill={active === r ? "#c74616" : "#171714"}
              >
                {skills[r.key].name}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="radarText" aria-live="polite">
        {skills[active.key].name}{" "}
        <strong className={tone(active)}>{display(active)}</strong> · Target{" "}
        {active.target}%
      </div>
    </section>
  );
}
export function Score({ p }: { p: Profile }) {
  const [open, show] = useState(false);
  const { readiness, rows, coverage } = analyze(p);
  const previous =
    p.answers.length > 6
      ? analyze({ ...p, answers: p.answers.slice(0, -6) })
      : null;
  const diff = previous ? readiness - previous.readiness : 0;
  return (
    <div className="score">
      <div className="ring">
        <svg viewBox="0 0 200 200" aria-hidden>
          <defs>
            <linearGradient id="arc">
              <stop stopColor="#c74616" />
              <stop offset="1" stopColor="#c74616" />
            </linearGradient>
          </defs>
          <circle
            cx="100"
            cy="100"
            r="96"
            stroke="#a8a398"
            strokeWidth="4"
            strokeDasharray="1.4 4.63"
          />
          <circle cx="100" cy="100" r="82" strokeWidth="12" stroke="#e9e4da" />
          <circle
            className="arc"
            pathLength={100}
            cx="100"
            cy="100"
            r="82"
            strokeLinecap="round"
            strokeWidth="12"
            stroke="url(#arc)"
            strokeDasharray={readiness + " 100"}
            transform="rotate(-90 100 100)"
          />
        </svg>
        <strong>
          {readiness}
          <small>%</small>
        </strong>
        <span>Readiness</span>
      </div>
      <div className="summary">
        <button className="link" onClick={() => show(true)}>
          <CircleHelp /> Why this score?
        </button>
        {previous && (
          <p>
            <b className={diff >= 0 ? "good" : "amber"}>
              {diff > 0 ? "+" : ""}
              {diff} pts
            </b>{" "}
            since six answers ago
          </p>
        )}
        <div className="flex">
          <span>Coverage</span>
          <b>{coverage}%</b>
        </div>
        <Meter value={coverage} />
        <small>
          {rows.filter((r) => r.count).length} of {rows.length} skills assessed
        </small>
      </div>
      {open && (
        <Modal close={() => show(false)}>
          <div className="label">Bayesian Knowledge Tracing</div>
          <h2>Why {readiness}%?</h2>
          <p>
            Each skill earns its weight multiplied by the fraction of its target
            reached, capped at the full weight. We add the contributions and
            round once. Unassessed skills contribute zero.
          </p>
          {rows.map((r) => (
            <div className="math flex" key={r.key}>
              <b>{skills[r.key].name}</b>
              <span>
                {r.score === null ? "Unassessed" : r.score + " / " + r.target} ×{" "}
                {r.weight}
              </span>
              <em>
                {(Math.min(1, (r.score ?? 0) / r.target) * r.weight).toFixed(1)}{" "}
                pts
              </em>
            </div>
          ))}
          <p>
            The model starts at 36% prior knowledge and assumes a 25% chance of
            guessing and a 10% chance of slipping. It allows an 8% learning
            transition before repeat practice after feedback.
          </p>
          <small>
            These are illustrative assumptions. A short quiz samples knowledge
            and cannot certify job readiness. Your self-ratings and completed
            exercises add no points.
          </small>
        </Modal>
      )}
    </div>
  );
}
export function GapList({ p, limit }: { p: Profile; limit?: number }) {
  const { rows } = analyze(p);
  const prev = analyze({ ...p, answers: p.answers.slice(0, -6) });
  return (
    <div className="gaplist">
      {rows.slice(0, limit).map((r) => {
        const skill = skills[r.key],
          before = prev.rows.find((old) => old.key === r.key)!;
        return (
          <details key={r.key}>
            <summary>
              <span>{skill.name}</span>
              <span className="comparebar">
                <span style={{ width: (r.score || 0) + "%" }} />
                <b style={{ left: r.target + "%" }} />
              </span>
              <strong className={tone(r)}>{display(r)}</strong>
              <small>Target {r.target}%</small>
              <ChevronDown />
            </summary>
            <div className="expanded">
              <p>{skill.objective}</p>
              <div className="tags">
                <span>Weight {r.weight}%</span>
                <span>{r.count} answers</span>
                <span>Self-rating · {levels[p.declared[r.key]] || "None"}</span>
                {p.answers.length > 6 && (
                  <span>Six answers ago · {display(before)}</span>
                )}
              </div>
              <p>
                Prerequisites · {names(skill.prereqs) || "None"}
                <br />
                Practice · {skill.exercise}
              </p>
              <a
                href={skill.resource}
                className="link"
                target="_blank"
                rel="noreferrer"
              >
                Study {skill.name} <ArrowUpRight />
              </a>
            </div>
          </details>
        );
      })}
    </div>
  );
}
type Guidance = {
  analysis: string;
  priorities: string[];
  weekly: string[];
  exercises: string[];
  projects: string[];
  objectives: string[];
};
export function Coaching({ p, go, gemini }: Tools) {
  const [ai, result] = useState<Guidance>(),
    [loading, wait] = useState(false),
    [error, report] = useState("");
  const { plan, rows } = analyze(p),
    next = plan.find((s) => !p.done.includes(s.key)),
    topic = next ? skills[next.key] : null;
  const gap = rows.find((r) => r.key === next?.key);
  async function run() {
    wait(true);
    report("");
    try {
      result(await request("analyze", { profile: { ...p, name: "" } }));
    } catch (e) {
      report(errorText(e));
    } finally {
      wait(false);
    }
  }
  return (
    <section className="coaching panel">
      <div className="label">
        <Sparkles size={15} />{" "}
        {ai ? "Gemini guidance" : "Local intelligence engine"}
      </div>
      <h3>
        {ai
          ? "Your coaching notes"
          : topic
            ? "Practice " + topic.name
            : "Check your progress"}
      </h3>
      {ai ? (
        <>
          <p>{ai.analysis}</p>
          {(
            [
              "priorities",
              "weekly",
              "exercises",
              "projects",
              "objectives",
            ] as const
          ).map((field, i) => (
            <details key={field}>
              <summary>
                {
                  [
                    "Skill priorities",
                    "Weekly plan",
                    "Exercises",
                    "Capstone ideas",
                    "Completion criteria",
                  ][i]
                }
              </summary>
              <ul>
                {ai[field].map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            </details>
          ))}
        </>
      ) : (
        <p>
          {topic && gap
            ? (gap.score === null
                ? "We haven’t checked this skill yet. "
                : gap.score +
                  "% estimated against a " +
                  gap.target +
                  "% target. ") + topic.exercise
            : "Take another assessment to see whether practice has changed your estimates."}
        </p>
      )}
      <button className="link" onClick={() => go(next ? "roadmap" : "quiz")}>
        {next ? "Open roadmap" : "Reassess skills"}
        <ArrowRight />
      </button>
      {!ai && (
        <details>
          <summary>Optional Gemini coaching</summary>
          {gemini ? (
            <>
              <p>
                This sends your target role, reported levels, assessment
                summary, practice status and schedule to Google. Your name and
                email stay out of the request. Advice cannot change your scores.
              </p>
              <button className="outline" onClick={run} disabled={loading}>
                {loading ? "Generating…" : "Send to Gemini"}
              </button>
              {error && (
                <p role="status" className="notice">
                  {error}
                </p>
              )}
            </>
          ) : (
            <p>
              Gemini is not configured. Your skill analysis, weekly plan and
              project recommendations use the local engine.
            </p>
          )}
        </details>
      )}
    </section>
  );
}
export function Evidence({ p }: { p: Profile }) {
  const items = p.answers
    .map((a) => ({ ...a, q: questions.find((q) => q.id === a.id)! }))
    .reverse();
  return (
    <details className="history">
      <summary>
        Assessment history ·{" "}
        {items.filter((a) => a.q.correct === a.choice).length} correct out of{" "}
        {items.length} answers
      </summary>
      {items.map(({ q, choice, at }, i) => (
        <div key={i}>
          <small>
            {new Date(at).toLocaleDateString()} · {skills[q.skill].name}
          </small>
          <p>{q.prompt}</p>
          {q.code && <pre>{q.code}</pre>}
          <b className={choice === q.correct ? "good" : "amber"}>
            {q.options[choice] ?? "I don’t know"}
          </b>
          <p>{q.explanation}</p>
        </div>
      ))}
    </details>
  );
}
