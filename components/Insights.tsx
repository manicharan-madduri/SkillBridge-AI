import { useState, type CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  CircleHelp,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import {
  skills,
  analyze,
  coursesFor,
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
  const [key, pick] = useState(rows[0]?.key ?? ""),
    [paused, setPaused] = useState(false);
  if (!rows.length) return null;

  const orbits = [...rows].reverse(),
    active = rows.find((r) => r.key === key) || rows[0],
    cx = 218,
    cy = 160,
    rMin = 38,
    rMax = 120,
    count = orbits.length;

  return (
    <section className={"radar" + (paused ? " paused" : "")}>
      <div className="flex radarHead">
        <h3>Skill map</h3>
        <div className="radarControls">
          <small className="radarLegend">
            <span className="dotGap" /> Gap
            <span className="dotTarget" /> Target
            <span className="dotMuted" /> Unassessed
          </small>
          <button
            type="button"
            className="orbitToggle"
            aria-pressed={paused}
            aria-label={
              paused ? "Resume planetary rotation" : "Pause planetary rotation"
            }
            onClick={() => setPaused((v) => !v)}
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
            <span>{paused ? "Play" : "Pause"}</span>
          </button>
        </div>
      </div>
      <svg
        viewBox="0 0 436 320"
        aria-label="Interactive planetary skill map. Select an orbiting skill to see its estimated knowledge and target."
      >
        <line
          x1={cx}
          y1={24}
          x2={cx}
          y2={296}
          stroke="#ddd6c8"
          strokeWidth="0.9"
          strokeDasharray="2 4"
        />
        <line
          x1={82}
          y1={cy}
          x2={354}
          y2={cy}
          stroke="#ddd6c8"
          strokeWidth="0.9"
          strokeDasharray="2 4"
        />
        {orbits.map((r, i) => {
          const radius =
              count === 1 ? 78 : rMin + (i * (rMax - rMin)) / (count - 1),
            isActive = active.key === r.key;
          return (
            <circle
              key={"track-" + r.key}
              className="orbitTrack"
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={isActive ? "#c74616" : "#d6cfc1"}
              strokeWidth={isActive ? 1.4 : 0.95}
              strokeDasharray={r.score === null ? "3 4" : undefined}
              opacity={isActive ? 0.9 : 0.85}
            />
          );
        })}
        <circle
          className="sunHalo"
          cx={cx}
          cy={cy}
          r={21}
          fill="#c7461614"
          stroke="#c7461640"
          strokeWidth="0.9"
        />
        <circle cx={cx} cy={cy} r={10.5} fill="#c74616" />
        <circle
          cx={cx}
          cy={cy}
          r={6}
          fill="none"
          stroke="#fcf9f1"
          strokeWidth="1.2"
        />
        <circle cx={cx} cy={cy} r={2.3} fill="#171714" />
        {orbits.map((r, i) => {
          const radius =
              count === 1 ? 78 : rMin + (i * (rMax - rMin)) / (count - 1),
            startAngle = (i * 137.508 + 24) % 360,
            duration = 18 + (i / Math.max(1, count - 1)) * 34,
            isActive = active.key === r.key,
            unassessed = r.score === null,
            atTarget = r.score !== null && r.score >= r.target,
            progress = unassessed
              ? 0
              : Math.min(100, Math.round(((r.score ?? 0) / r.target) * 100)),
            planetR = 4.6 + Math.min(3.4, r.weight * 0.14),
            fill = unassessed
              ? "#f4f0e6"
              : atTarget
                ? "#485c38"
                : "#c74616",
            stroke = unassessed
              ? "#73685d"
              : atTarget
                ? "#485c38"
                : "#c74616",
            spinStyle = {
              "--orbit-duration": duration.toFixed(1) + "s",
            } as CSSProperties;

          return (
            <g
              key={r.key}
              transform={
                "translate(" +
                cx +
                " " +
                cy +
                ") rotate(" +
                startAngle.toFixed(2) +
                ")"
              }
            >
              <g className="orbitSpin" style={spinStyle}>
                <g
                  transform={
                    "translate(0 " +
                    -radius.toFixed(2) +
                    ") rotate(" +
                    (-startAngle).toFixed(2) +
                    ")"
                  }
                >
                  <g
                    className={"planetNode" + (isActive ? " active" : "")}
                    style={spinStyle}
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
                    <circle r={18} fill="transparent" />
                    {isActive && (
                      <circle
                        className="planetHalo"
                        r={planetR + 6.5}
                        fill="none"
                        stroke="#171714"
                        strokeWidth="1.25"
                        strokeDasharray="3 2.5"
                      />
                    )}
                    <circle
                      r={planetR + 3.2}
                      fill="none"
                      stroke="#ddd6c8"
                      strokeWidth="1.8"
                    />
                    {!unassessed && progress > 0 && (
                      <circle
                        r={planetR + 3.2}
                        fill="none"
                        stroke={atTarget ? "#485c38" : "#c74616"}
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        pathLength={100}
                        strokeDasharray={progress + " 100"}
                        transform="rotate(-90)"
                      />
                    )}
                    <circle
                      className="planetCore"
                      r={planetR}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={unassessed ? 1.6 : 0}
                    />
                    <text
                      className="planetLabel"
                      x={0}
                      y={planetR + 15}
                      fontWeight={isActive ? "750" : "650"}
                      fontSize="11.5"
                      textAnchor="middle"
                      fill={isActive ? "#c74616" : "#171714"}
                    >
                      {skills[r.key].name}
                    </text>
                  </g>
                </g>
              </g>
            </g>
          );
        })}
      </svg>
      <div className="radarText" aria-live="polite">
        {skills[active.key].name}{" "}
        <strong className={tone(active)}>{display(active)}</strong> · Target{" "}
        {active.target}% · Weight {active.weight}%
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
              <div className="courseLinks">
                {coursesFor(r.key).map((course) => (
                  <a
                    key={course.url}
                    href={course.url}
                    className="link"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {course.title} ({course.provider}) <ArrowUpRight />
                  </a>
                ))}
              </div>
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
  const [aiByKey, setAiByKey] = useState<Record<string, Guidance>>({}),
    [loading, wait] = useState(false),
    [error, report] = useState(""),
    [picked, setPicked] = useState("");
  const { plan, rows } = analyze(p),
    next = plan.find((s) => !p.done.includes(s.key)),
    focusKey =
      (picked && rows.some((r) => r.key === picked) ? picked : next?.key) ?? "",
    topic = focusKey ? skills[focusKey] : null;
  const gap = rows.find((r) => r.key === focusKey);
  const cacheKey =
    (focusKey || "all") +
    ":" +
    p.answers.length +
    ":" +
    p.done.join(",") +
    ":" +
    p.hours;
  const ai = aiByKey[cacheKey];

  async function run() {
    const targetCacheKey = cacheKey;
    const targetSkill = focusKey;
    wait(true);
    report("");
    try {
      const guidance = await request("analyze", {
        profile: { ...p, name: "" },
        ...(targetSkill ? { skill: targetSkill } : {}),
      });
      setAiByKey((prev) => ({ ...prev, [targetCacheKey]: guidance }));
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
          ? topic
            ? topic.name + " coaching notes"
            : "Your coaching notes"
          : topic
            ? "Practice " + topic.name
            : "Check your progress"}
      </h3>
      {rows.length > 0 && (
        <select
          className="coachPick"
          aria-label="Select skill to practice"
          value={focusKey}
          disabled={loading}
          onChange={(e) => {
            setPicked(e.target.value);
            report("");
          }}
        >
          {!focusKey && <option value="">Choose a skill to practice…</option>}
          {rows.map((r) => (
            <option key={r.key} value={r.key}>
              {skills[r.key].name}
              {r.key === next?.key ? " (Recommended)" : ""}
            </option>
          ))}
        </select>
      )}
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
      <div className="coachActions">
        <button className="link" onClick={() => go(next ? "roadmap" : "quiz")}>
          {next ? "Open roadmap" : "Reassess skills"}
          <ArrowRight />
        </button>
        {ai && (
          <button
            type="button"
            className="link mutedLink"
            onClick={() =>
              setAiByKey((prev) => {
                const copy = { ...prev };
                delete copy[cacheKey];
                return copy;
              })
            }
          >
            View local summary
          </button>
        )}
      </div>
      {!ai && (
        <details>
          <summary>Optional Gemini coaching</summary>
          {gemini ? (
            <>
              <p>
                This sends your target role
                {topic ? " (" + topic.name + " focus)" : ""}, reported levels,
                assessment summary, practice status and schedule to Google. Your
                name and email stay out of the request. Advice cannot change
                your scores.
              </p>
              <button className="outline" onClick={run} disabled={loading}>
                {loading
                  ? "Generating…"
                  : topic
                    ? "Ask Gemini about " + topic.name
                    : "Send to Gemini"}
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
