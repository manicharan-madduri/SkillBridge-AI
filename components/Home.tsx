import dynamic from "next/dynamic";
import { useState, useRef, useEffect, type CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  Database,
  ChevronDown,
  Menu,
  X,
  GitBranch,
  Orbit,
  Code2,
  Target,
  Route,
  GitFork,
  BrainCircuit,
  ScanLine,
  Atom,
  Coffee,
  Layers,
  ShieldCheck,
  Terminal,
  Cpu,
  Shield,
  Sparkles,
  Smartphone,
  Palette,
  Radio,
  Link2,
  Workflow,
  ServerCog,
  Network,
  Boxes,
  FlaskConical,
  Gauge,
} from "lucide-react";
import { analyze, careers, paths, skills, type Career, blank } from "../lib/engine";
import {
  Logo,
  Modal,
  roles,
  careerKeys,
  careerGroups,
  type Tools,
} from "./Common";
const Bridge = dynamic(() => import("./Bridge"), { ssr: false });
const baseNodes: Partial<Record<Career, string[]>> = {
  full: ["js", "react", "sql", "java", "git"],
  front: ["html", "react", "ts", "css", "git"],
  java: ["java", "spring", "sql", "api", "git"],
};
const nodesFor = (c: Career) =>
  baseNodes[c] ?? Object.keys(paths[c]).slice(0, 5);
const positions = [
  [15, 67],
  [32, 54],
  [55, 36],
  [73, 24],
  [88, 12],
];
function SymbolIcon({ k }: { k: string }) {
  if (k === "js" || k === "ts")
    return <b className="lang">{k.toUpperCase()}</b>;
  if (k === "react")
    return (
      <svg
        viewBox="-14 -14 28 28"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      >
        <circle r="2.25" fill="currentColor" stroke="none" />
        {[0, 60, 120].map((i) => (
          <ellipse key={i} rx={13} ry={5.2} transform={"rotate(" + i + ")"} />
        ))}
      </svg>
    );
  if (k === "git") return <GitBranch className="git" />;
  const Icon =
    (
      {
        java: Coffee,
        spring: Orbit,
        sql: Database,
        nosql: Database,
        html: Code2,
        css: Layers,
        api: GitFork,
        python: Code2,
        dsa: Cpu,
        oops: Boxes,
        sysdesign: Network,
        linux: Terminal,
        os_dcn: Cpu,
        ml: BrainCircuit,
        genai: Sparkles,
        dataeng: Workflow,
        mlops: Gauge,
        docker: ServerCog,
        cicd: Workflow,
        security: Shield,
        mobile: Smartphone,
        qa_auto: FlaskConical,
        testing: FlaskConical,
        uiux: Palette,
        solidity: Link2,
        iot: Radio,
      } as Record<string, typeof Coffee>
    )[k] || Atom;
  return <Icon />;
}
const steps = [
  {
    icon: BrainCircuit,
    title: "Adaptive assessment",
    short: "Questions that adapt to you",
    copy: "Choose a role and tell us what you’ve used. Six practical questions adapt to your answers, with an explanation after each one.",
    action: "Start assessment setup",
  },
  {
    icon: ScanLine,
    title: "Skill-gap analysis",
    short: "See exactly what’s missing",
    copy: "A certificate lists topics. Your profile separates the skills you report from the ones you demonstrate, then shows where you fall short of each role’s targets.",
    action: "Explore sample results",
  },
  {
    icon: Route,
    title: "Personalized roadmap",
    short: "A plan built around your goals",
    copy: "Turn gaps into weekly milestones, starting with prerequisites. Complete practical exercises and test yourself again to measure what changed.",
    action: "View sample roadmap",
  },
];
export default function Home({ go, p, email, save, accounts }: Tools) {
  const [career, set] = useState(p.career);
  useEffect(() => {
    set(p.career);
  }, [p.career]);
  const [open, menu] = useState(false),
    [detail, show] = useState(""),
    [tab, step] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const data = analyze({ ...blank(), career }),
    row = data.rows.find((r) => r.key === detail);
  const start = (c?: Career) => {
    if (c || career !== p.career) save({ ...p, career: c ?? career });
    go(c ? "skills" : "career");
  };
  const demo = () => go("dashboard", "demo");
  function move(x: number, y: number) {
    const el = stage.current;
    if (
      !el ||
      matchMedia("(prefers-reduced-motion: reduce), (pointer:coarse)").matches
    )
      return;
    el.style.transform =
      "perspective(1100px) rotateY(" +
      x * 2 +
      "deg) rotateX(" +
      -y * 2 +
      "deg) translate(" +
      x * 9 +
      "px," +
      y * 7 +
      "px)";
  }
  const links = (
    <>
      {[
        ["how", "How it works"],
        ["paths", "Career paths"],
        ["method", "Methodology"],
      ].map(([id, title]) => (
        <a
          key={id}
          href={"#" + id}
          onClick={(e) => {
            e.preventDefault();
            menu(false);
            document.getElementById(id)?.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            });
          }}
        >
          {title}
        </a>
      ))}
    </>
  );
  return (
    <div className="landing">
      <header className="top">
        <div className="wrap flex">
          <Logo home={() => go("home")} />
          <div className="edition">
            Intelligence for
            <br />
            career development
          </div>
          <nav className={open ? "open" : ""}>{links}</nav>
          <div className="actions">
            {email ? (
              <button
                className="outline"
                onClick={() => go("dashboard", "account")}
              >
                Dashboard <ArrowUpRight />
              </button>
            ) : accounts ? (
              <>
                <button className="login" onClick={() => go("login")}>
                  Log in
                </button>
                <button className="signup" onClick={() => go("signup")}>
                  Sign up <ArrowUpRight size={16} />
                </button>
              </>
            ) : (
              <button className="signup" onClick={() => go("dashboard", "guest")}>
                Continue as Guest
              </button>
            )}
            <button
              className="hamb"
              aria-expanded={open}
              aria-label="Menu"
              onClick={() => menu(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <div
          className="wrap hero"
          onPointerMove={(e) =>
            move(
              e.clientX / window.innerWidth - 0.5,
              e.clientY / window.innerHeight - 0.5,
            )
          }
          onPointerLeave={() => move(0, 0)}
        >
          <div className="pitch">
            <h1>
              Build <br />
              <i>your</i>
              <br />
              career.
            </h1>
            <p>
              Discover your skill gaps with an adaptive assessment and a
              personalized roadmap.
            </p>
            <div className="actions">
              <button className="primary" onClick={() => start()}>
                Analyze My Skills <ArrowRight />
              </button>
              <button className="outline" onClick={demo}>
                <Play size={17} />
                Explore Live Demo
              </button>
            </div>
            <div className="note">
              <ShieldCheck size={16} />
              {p.answers.length || p.done.length ? (
                <button className="link" onClick={() => go("dashboard")}>
                  Resume my dashboard <ArrowRight />
                </button>
              ) : email ? (
                "Signed in · Progress sync enabled"
              ) : (
                "No signup required"
              )}
            </div>
          </div>
          <div
            className="stage"
            ref={stage}
            role="group"
            aria-label="Interactive 3D skill bridge. Choose a role or select a skill to explore its target."
          >
            <Bridge />

            {nodesFor(career).map((k, i) => (
              <button
                key={k}
                aria-label={"Explore " + skills[k].name}
                className={"node n" + i}
                onClick={() => show(k)}
                style={
                  {
                    left: positions[i][0] + "%",
                    top: positions[i][1] + "%",
                  } as CSSProperties
                }
              >
                <SymbolIcon k={k} />
                <span>{skills[k].name}</span>
              </button>
            ))}
            <div className="destination">
              <Target size={16} />
              {careers[career]}
              <ChevronDown size={14} />
              <select
                aria-label="Explore career"
                value={career}
                onChange={(e) => set(e.target.value as Career)}
              >
                {careerGroups.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.keys.map((c) => (
                      <option key={c} value={c}>
                        {careers[c]}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="wrap folio">
          <div
            className="window"
            role="img"
            aria-label="Sunlit stone arcade overlooking a bridge"
          />
          <button
            onClick={() => document.getElementById("paths")?.scrollIntoView()}
          >
            <b>{String(careerKeys.length).padStart(2, "0")}</b>
            <small>Career paths</small>
          </button>
          <button onClick={() => start()}>
            <b>06</b>
            <small>Questions</small>
          </button>
          <div className="detail" aria-hidden />
        </div>
        <div className="wrap strip">
          {steps.map(({ icon: Icon, title, short }, i) => (
            <button
              key={title}
              onClick={() => {
                step(i);
                document.getElementById("how")?.scrollIntoView();
              }}
            >
              <Icon />
              <div>
                <strong>{title}</strong>
                <small>{short}</small>
              </div>
              <ArrowUpRight size={17} />
            </button>
          ))}
        </div>
        <section id="how" className="wrap block split">
          <div>
            <div className="label">How it works</div>
            <h2>
              From course credits
              <br />
              to career skills.
            </h2>
            <p>
              Finishing a course doesn’t tell you what you can build yet. Trace
              the distance between your experience and a job you want.
            </p>
          </div>
          <div>
            {steps.map(({ title, copy, action }, i) => (
              <div
                className={"fold " + (tab === i ? "active" : "")}
                key={title}
              >
                <button onClick={() => step(i)} aria-expanded={tab === i}>
                  <em>0{i + 1}</em>
                  {title}
                  <ChevronDown />
                </button>
                {tab === i && (
                  <div>
                    <p>{copy}</p>
                    <button
                      className="link"
                      onClick={() =>
                        i === 0
                          ? start()
                          : i === 1
                            ? demo()
                            : go("roadmap", "demo")
                      }
                    >
                      {action} <ArrowRight />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
        <section className="wrap block" id="paths">
          <div className="label">Career paths</div>
          <h2>Choose your destination.</h2>
          <div className="split panel paths">
            <div>
              {careerKeys.map((c) => {
                const Icon = roles[c].icon;
                return (
                  <button
                    key={c}
                    aria-pressed={c === career}
                    onClick={() => set(c)}
                  >
                    <Icon />
                    {careers[c]}
                    <ArrowRight />
                  </button>
                );
              })}
            </div>
            <div key={career}>
              <h3>{careers[career]}</h3>
              <p>{roles[career].desc}</p>
              <div className="tags">
                {data.rows.map((r) => (
                  <button key={r.key} onClick={() => show(r.key)}>
                    {skills[r.key].name}
                  </button>
                ))}
              </div>
              <button className="link" onClick={() => start(career)}>
                Analyze for this role <ArrowRight />
              </button>
            </div>
          </div>
        </section>
        <section id="method" className="wrap block split">
          <div>
            <div className="label">Methodology</div>
            <h2>
              Every point has
              <br />
              an explanation.
            </h2>
            <button className="outline" onClick={() => go("compare", "demo")}>
              Compare sample careers <ArrowRight />
            </button>
          </div>
          <div>
            <h3>Evidence before estimates</h3>
            <p>
              Bayesian Knowledge Tracing updates a skill estimate after each
              answer, allowing for guesses and mistakes. Unassessed skills earn
              no points. Coverage tells you how much we’ve checked.
            </p>
            <h3>One profile, three possible paths</h3>
            <p>
              Switching roles changes skill weights and targets while keeping
              your evidence. Optional Gemini coaching can suggest practice. Your
              score always comes from the local model.
            </p>
          </div>
        </section>
        <section className="wrap outro">
          <h2>What should you learn next?</h2>
          <button className="primary" onClick={() => start()}>
            Analyze My Skills <ArrowRight />
          </button>
        </section>
      </main>
      <footer className="wrap flex">
        <Logo home={() => window.scrollTo(0, 0)} />
        {links}
        <button onClick={demo}>Live demo</button>
      </footer>
      {row && (
        <Modal close={() => show("")}>
          <div className="label">{careers[career]}</div>
          <h2>{skills[row.key].name}</h2>
          <p>{skills[row.key].objective}</p>
          <p>
            Target {row.target}% · {row.weight}% of role readiness
          </p>
          <button className="primary" onClick={() => start(career)}>
            Build my profile <ArrowRight />
          </button>
        </Modal>
      )}
    </div>
  );
}
