import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Check,
  Code2,
  Download,
  FileUp,
  GitCompare,
  LayoutDashboard,
  MessagesSquare,
  Printer,
  Route,
  Sparkles,
  UserRound,
} from "lucide-react";
import {
  analyze,
  analyzeJob,
  careers,
  coursesFor,
  extract,
  skills,
  sample,
  type Career,
  type Profile,
} from "../lib/engine";
import { downloadReadinessReport } from "../lib/report";
import {
  careerKeys,
  careerGroups,
  roles,
  RoleSelect,
  Logo,
  errorText,
  request,
  type Tools,
  type Page,
} from "./Common";
import { Meter, Radar, Score, GapList, Coaching, Evidence } from "./Insights";
import MockInterview from "./Interview";

const nav = [
  ["dashboard", "Overview", LayoutDashboard],
  ["compare", "Compare", GitCompare],
  ["roadmap", "Roadmap", Route],
  ["projects", "Projects", Code2],
  ["interview", "Interview", MessagesSquare],
] as const;
function Progress({ p }: { p: Profile }) {
  const { hours, plan } = analyze(p);
  const count = plan.filter((s) => p.done.includes(s.key)).length;
  return (
    <div className="progress">
      <div className="flex">
        <strong>Learning progress</strong>
        <small>
          {count} / {plan.length} milestones
        </small>
      </div>
      <Meter value={plan.length ? (count / plan.length) * 100 : 100} />
      <small>
        {hours}h left · {p.hours}h per week · about {Math.ceil(hours / p.hours)}{" "}
        weeks remaining
      </small>
    </div>
  );
}
function Journey({ p, save, go }: Tools) {
  const { plan } = analyze(p);
  return (
    <>
      <Progress p={p} />
      <p>
        Check off practice as you finish. Only a new assessment can change your
        knowledge estimates.
      </p>
      <div className="timeline">
        {plan.map(({ key, hours, start, end }, i) => {
          const s = skills[key],
            done = p.done.includes(key);
          return (
            <article className={done ? "finished" : ""} key={key}>
              <span className="pin">{done ? <Check size={17} /> : i + 1}</span>
              <div className="label">
                Week {start}
                {start !== end ? "–" + end : ""} &nbsp; · &nbsp; {hours}h
              </div>
              <h3>{s.name}</h3>
              <p>{s.objective}</p>
              <small>
                Prerequisites ·{" "}
                {s.prereqs.map((k) => skills[k].name).join(", ") || "None"}
              </small>
              <details>
                <summary>Exercise & completion criteria</summary>
                <p>{s.exercise}</p>
                <strong>Finish when</strong>
                <p>{s.criteria}</p>
                <div className="courseLinks">
                  {coursesFor(key).map((course) => (
                    <a
                      key={course.url}
                      className="link"
                      href={course.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <BookOpen /> {course.title} ({course.provider}){" "}
                      <ArrowUpRight />
                    </a>
                  ))}
                </div>
              </details>
              <label className="check">
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() =>
                    save({
                      ...p,
                      done: done
                        ? p.done.filter((k) => k !== key)
                        : [...p.done, key],
                    })
                  }
                />
                {done ? "Practice complete" : "Mark practice complete"}
              </label>
            </article>
          );
        })}
      </div>
      {!plan.length && (
        <p>
          You’ve reached all current targets. Try a project to practice across
          skills.
        </p>
      )}
      <div className="actions">
        <button className="primary" onClick={() => go("quiz")}>
          Reassess skills <ArrowRight />
        </button>
        <button className="outline" onClick={() => go("projects")}>
          Explore projects
        </button>
      </div>
    </>
  );
}
function Projects({ p, go }: Tools) {
  const { projects } = analyze(p);
  return (
    <>
      <p>
        Apply your highest-priority skills in a practical build. Use the
        acceptance test to decide when it’s ready.
      </p>
      {projects.map((project, i) => (
        <article className="project panel" key={project.title}>
          <div>
            <div className="label">
              0{i + 1} · {project.difficulty}
            </div>
            <h2>{project.title}</h2>
            <p>{project.problem}</p>
            <small>Skills to practice</small>
            <div className="tags">
              {project.skills.map((k) => (
                <span key={k}>{skills[k].name}</span>
              ))}
            </div>
            <small>Suggested stack</small>
            <p>{project.stack.join(" · ")}</p>
          </div>
          <div>
            <h3>Implementation goals</h3>
            <ul>
              {project.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
            <div className="notice">
              <b>Acceptance test</b>
              <br />
              {project.criteria}
            </div>
          </div>
        </article>
      ))}
      <button className="link" onClick={() => go("roadmap")}>
        View learning roadmap <ArrowRight />
      </button>
    </>
  );
}
function JobMatch({ p, gemini, go }: Tools) {
  const [jd, setJd] = useState(""),
    [title, setTitle] = useState("Target Job Description"),
    [matched, setMatched] = useState<string[]>([]),
    [loading, setLoading] = useState(false),
    [status, setStatus] = useState("");
  const sampleJd =
    "Backend / AI Engineer: Build scalable REST APIs using Java, Spring Boot, or Python. Design PostgreSQL and MongoDB databases with Redis caching, containerize services with Docker and Kubernetes on Linux, and integrate LLM RAG workflows with automated Playwright or JUnit testing.";

  async function runMatch(useAi: boolean) {
    if (!jd.trim()) {
      setMatched([]);
      setStatus("Paste a job description above first.");
      return;
    }
    if (!useAi) {
      const keys = extract(jd);
      setTitle("Custom Job Description");
      setMatched(keys);
      setStatus(
        keys.length
          ? `Matched ${keys.length} competencies locally against your profile.`
          : "No supported skills found locally. Try Analyze JD with Gemini.",
      );
      return;
    }
    setLoading(true);
    setStatus("");
    try {
      const res = (await request("analyze", { jd })) as {
        title: string;
        skills: string[];
      };
      setTitle(res.title || "Target Job Description");
      setMatched(res.skills);
      setStatus(
        res.skills.length
          ? `Gemini extracted ${res.skills.length} target skills for "${res.title}".`
          : "No supported competencies matched this posting.",
      );
    } catch (e) {
      const fallback = extract(jd);
      setTitle("Custom Job Description");
      setMatched(fallback);
      setStatus(errorText(e) + " Used local keyword matching.");
    } finally {
      setLoading(false);
    }
  }

  const jdResult = analyzeJob(p, matched, title);
  const atTarget = jdResult.rows.filter(
    (r) => r.score !== null && r.score >= r.target,
  );
  const below = jdResult.rows.filter(
    (r) => r.score !== null && r.score < r.target,
  );
  const unassessed = jdResult.rows.filter((r) => r.score === null);

  return (
    <div className="jdBox">
      <div className="panel">
        <label>
          Paste job description
          <textarea
            aria-label="Job description"
            placeholder="Paste a real job posting (title, responsibilities, required skills)…"
            maxLength={8000}
            value={jd}
            disabled={loading}
            onChange={(e) => {
              setJd(e.target.value);
              setStatus("");
            }}
          />
        </label>
        <div className="actions bottom">
          <button
            type="button"
            className="outline"
            disabled={loading}
            onClick={() => runMatch(false)}
          >
            Match locally
          </button>
          {gemini && (
            <button
              type="button"
              className="primary"
              disabled={loading}
              onClick={() => runMatch(true)}
            >
              <Sparkles size={16} />
              {loading ? "Analyzing JD…" : "Analyze JD with Gemini"}
            </button>
          )}
          <button
            type="button"
            className="link mutedLink"
            disabled={loading}
            onClick={() => {
              setJd(sampleJd);
              setStatus("Sample job description loaded. Click Match locally or Analyze JD with Gemini.");
            }}
          >
            Try sample JD
          </button>
        </div>
        {status && (
          <p role="status" className="notice">
            {status}
          </p>
        )}
      </div>

      {jdResult.rows.length > 0 && (
        <div className="preview">
          <section className="panel report">
            <div>
              <div className="label">Job description match</div>
              <h2>{jdResult.title}</h2>
              <p>
                <strong>{jdResult.readiness}% match</strong> ·{" "}
                {jdResult.coverage}% skills assessed · {jdResult.hours}h
                estimated study left
              </p>
              <strong className="good">At target</strong>
              <p>
                {atTarget.map((r) => skills[r.key].name).join(", ") ||
                  "None at target yet"}
              </p>
              <strong className="amber">Below target</strong>
              <p>
                {below.map((r) => skills[r.key].name).join(", ") ||
                  "None observed"}
              </p>
              <strong>Unassessed</strong>
              <p>
                {unassessed.map((r) => skills[r.key].name).join(", ") ||
                  "All required JD skills assessed"}
              </p>
              <div className="actions">
                <button className="primary" onClick={() => go("interview")}>
                  Practice gaps in Interview <ArrowRight />
                </button>
                <button className="outline" onClick={() => go("quiz")}>
                  Take assessment
                </button>
              </div>
            </div>
            <Radar rows={jdResult.rows} />
          </section>
          <h3>Recommended study order for this job</h3>
          <div className="tags">
            {jdResult.plan.map((s) => (
              <span key={s.key}>
                {p.done.includes(s.key) ? "Done" : "Week " + s.start} ·{" "}
                {skills[s.key].name} ({s.hours}h)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Comparison(
  props: Tools & { initialTab?: "roles" | "jd" },
) {
  const { p, save, go, initialTab = "roles" } = props;
  const [tab, setTab] = useState<"roles" | "jd">(initialTab),
    [c, select] = useState(p.career),
    [group, setGroup] = useState("");
  const visible = group
    ? (careerGroups.find((g) => g.short === group)?.keys ?? careerKeys)
    : careerKeys;
  const draft = { ...p, career: c },
    data = analyze(draft);
  const strengths = data.rows.filter(
      (r) => r.score !== null && r.score >= r.target,
    ),
    missing = data.rows.filter((r) => !r.count);
  return (
    <>
      <p>
        Preview how the same {p.answers.length} answers fit each role or compare
        against a custom job description.
      </p>
      <div className="tags selectable" role="tablist" aria-label="Compare mode">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "roles"}
          aria-pressed={tab === "roles"}
          onClick={() => setTab("roles")}
        >
          Preset career tracks ({careerKeys.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "jd"}
          aria-pressed={tab === "jd"}
          onClick={() => setTab("jd")}
        >
          Job description vs. profile
        </button>
      </div>
      {tab === "jd" ? (
        <JobMatch {...props} />
      ) : (
        <>
          <div className="tags selectable" role="group" aria-label="Filter roles">
            <button
              type="button"
              aria-pressed={group === ""}
              onClick={() => setGroup("")}
            >
              All ({careerKeys.length})
            </button>
            {careerGroups.map((g) => (
              <button
                key={g.short}
                type="button"
                aria-pressed={group === g.short}
                onClick={() => setGroup(g.short)}
              >
                {g.short}
              </button>
            ))}
          </div>
          <div className="choices">
            {visible.map((k) => {
              const d = analyze({ ...p, career: k }),
                Icon = roles[k].icon;
              return (
                <button key={k} aria-pressed={c === k} onClick={() => select(k)}>
                  <Icon />
                  <span>{careers[k]}</span>
                  <strong>{d.readiness}%</strong>
                  <small>
                    {d.coverage}% covered · {d.hours}h left
                  </small>
                </button>
              );
            })}
          </div>
          <div key={c} className="preview">
            <section className="panel report">
              <div>
                <div className="label">Role preview</div>
                <h2>{careers[c]}</h2>
                <strong className="good">At target</strong>
                <p>
                  {strengths.map((r) => skills[r.key].name).join(", ") ||
                    "No skills at target yet"}
                </p>
                <strong className="amber">Below target</strong>
                <p>
                  {data.rows
                    .filter((r) => r.count && r.score! < r.target)
                    .map((r) => skills[r.key].name)
                    .join(", ") || "None observed"}
                </p>
                <strong>Unassessed</strong>
                <p>
                  {missing.map((r) => skills[r.key].name).join(", ") ||
                    "All skills sampled"}
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    if (c !== p.career) save(draft);
                    go("roadmap");
                  }}
                >
                  {c === p.career ? "View roadmap" : "Switch to this career"}{" "}
                  <ArrowRight />
                </button>
              </div>
              <Radar rows={data.rows} />
            </section>
            <h3>Projected roadmap</h3>
            <div className="tags">
              {data.plan.map((s) => (
                <span key={s.key}>
                  {p.done.includes(s.key) ? "Done" : "Week " + s.start} ·{" "}
                  {skills[s.key].name}
                </span>
              ))}
            </div>
            <GapList p={draft} />
          </div>
        </>
      )}
    </>
  );
}
function Overview(props: Tools & { openJd: () => void }) {
  const { p, go, openJd } = props;
  const [all, setAll] = useState(false);
  const { rows } = analyze(p),
    weakest = rows.find((r) => r.score === null || r.score < r.target);
  return (
    <>
      <section className="panel report" key={p.career}>
        <Score p={p} />
        <Radar rows={rows} />
      </section>
      <div className="overviewTools">
        <article className="panel toolCard">
          <div className="label">
            <FileUp size={14} /> Résumé & skills
          </div>
          <h3>Extract skills from résumé</h3>
          <p>
            Upload a PDF, DOCX, or TXT résumé to auto-detect skills locally or
            with Gemini.
          </p>
          <button className="link" onClick={() => go("profile")}>
            Upload résumé / edit skills <ArrowRight />
          </button>
        </article>
        <article className="panel toolCard">
          <div className="label">
            <Briefcase size={14} /> Job description match
          </div>
          <h3>Compare against a job post</h3>
          <p>
            Paste any real job description to calculate your JD Match % and
            missing skills.
          </p>
          <button className="link" onClick={openJd}>
            Match a job description <ArrowRight />
          </button>
        </article>
        <article className="panel toolCard">
          <div className="label">
            <MessagesSquare size={14} /> Interview & report
          </div>
          <h3>
            Practice{" "}
            {weakest ? skills[weakest.key].name : "technical answers"}
          </h3>
          <p>
            Run a gap-targeted AI mock interview or export your career-readiness
            report.
          </p>
          <div className="toolActions">
            <button className="link" onClick={() => go("interview")}>
              Start mock interview <ArrowRight />
            </button>
            <button
              type="button"
              className="link mutedLink"
              onClick={() => downloadReadinessReport(p)}
            >
              <Download size={15} /> Report
            </button>
          </div>
        </article>
      </div>
      <div className="reports">
        <section>
          <div className="flex">
            <h3>{all ? "All competencies" : "Priority skills"}</h3>
            {rows.length > 4 && (
              <button
                type="button"
                className="link"
                onClick={() => setAll((v) => !v)}
              >
                {all ? "Show top 4" : "All skills (" + rows.length + ")"}{" "}
                <ArrowRight />
              </button>
            )}
          </div>
          <p>
            Ordered by weighted shortfall. Select a row for evidence,
            prerequisites, and free courses.
          </p>
          <GapList p={p} limit={all ? undefined : 4} />
          <div className="strength">
            <strong>At target</strong>
            <div className="tags">
              {rows
                .filter((r) => r.score !== null && r.score >= r.target)
                .map((r) => (
                  <span className="good" key={r.key}>
                    {skills[r.key].name} · {r.score}%
                  </span>
                ))}
              {!rows.some((r) => r.score !== null && r.score >= r.target) && (
                <small>No estimates at target yet.</small>
              )}
            </div>
          </div>
          <Evidence p={p} />
        </section>
        <aside>
          <Coaching key={p.career} {...props} />
          <Progress p={p} />
        </aside>
      </div>
    </>
  );
}
export default function Studio(props: Tools) {
  const { p, save, page, mode, go, email, accounts } = props;
  const [compareTab, setCompareTab] = useState<"roles" | "jd">("roles");
  return (
    <div className="workspace">
      <header className="wrap flex bar">
        <Logo home={() => go("home")} />
        <nav>
          {nav.map(([id, name, Icon]) => (
            <button
              key={id}
              aria-current={page === id ? "page" : undefined}
              onClick={() => {
                if (id === "compare") setCompareTab("roles");
                go(id);
              }}
            >
              <Icon />
              {name}
            </button>
          ))}
        </nav>
        <button
          aria-label="Profile and settings"
          onClick={() => go("profile")}
          className="avatar"
        >
          <UserRound size={19} />
        </button>
      </header>
      <main className="wrap studio">
        {mode === "demo" ? (
          <div className="banner">
            <strong>Live demo · Sample profile</strong>
            <button onClick={() => save(sample())}>Reset demo</button>
            <button
              onClick={() =>
                go(email ? "dashboard" : "career", email ? "account" : "guest")
              }
            >
              Exit demo <ArrowRight size={15} />
            </button>
          </div>
        ) : mode === "guest" && !email ? (
          <div className="banner">
            <span>Guest mode · Saved on this device</span>
            {accounts && (
              <button onClick={() => go("signup")}>
                Save across devices <ArrowUpRight size={15} />
              </button>
            )}
          </div>
        ) : null}
        <div className="flex heading">
          <div>
            <div className="label">
              {page === "dashboard" ? "Career intelligence" : careers[p.career]}
            </div>
            <h1>
              {page === "dashboard"
                ? "Welcome" + (p.name ? ", " + p.name : "") + "."
                : page === "compare"
                  ? "What if I switch careers?"
                  : page === "roadmap"
                    ? "Your learning roadmap"
                    : page === "interview"
                      ? "AI mock interview"
                      : "Project studio"}
            </h1>
          </div>
          {page !== "compare" && (
            <div className="actions">
              <RoleSelect
                career={p.career}
                change={(career) => save({ ...p, career })}
              />
              <button className="primary" onClick={() => go("quiz")}>
                {p.answers.length ? "Reassess skills" : "Take assessment"}
                <ArrowRight />
              </button>
              <button
                type="button"
                className="outline reportBtn"
                onClick={() => downloadReadinessReport(p)}
                title="Download standalone HTML career-readiness report"
              >
                <Download size={16} />
                Report
              </button>
              <button
                type="button"
                className="outline reportBtn"
                onClick={() => window.print()}
                title="Print or save as PDF"
              >
                <Printer size={16} />
                PDF
              </button>
            </div>
          )}
        </div>
        {page === "compare" ? (
          <Comparison key={compareTab} initialTab={compareTab} {...props} />
        ) : page === "projects" ? (
          <Projects {...props} />
        ) : page === "roadmap" ? (
          <Journey {...props} />
        ) : page === "interview" ? (
          <MockInterview p={p} gemini={props.gemini} go={go} />
        ) : (
          <Overview
            {...props}
            openJd={() => {
              setCompareTab("jd");
              go("compare");
            }}
          />
        )}
      </main>
    </div>
  );
}
