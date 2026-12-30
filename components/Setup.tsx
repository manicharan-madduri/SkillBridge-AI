import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  LogOut,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { parseResumeFile } from "../lib/resumeParser";
import {
  analyze,
  careers,
  extract,
  nextQuestion,
  skills,
  type Profile,
  type Question,
} from "../lib/engine";
import {
  careerKeys,
  careerGroups,
  roles,
  RoleSelect,
  Logo,
  request,
  errorText,
  levels,
  type Tools,
} from "./Common";
import Bridge from "./Bridge";

type Props = Tools & {
  enter: (data: { profile: Profile; email: string }) => void;
};
function Auth({ page, p, go, enter, accounts }: Props) {
  const join = page === "signup",
    [pending, wait] = useState(false),
    [error, warn] = useState(""),
    [visible, reveal] = useState(false);
  const transfer = !!(
    p.answers.length ||
    p.done.length ||
    Object.keys(p.declared).length ||
    p.name
  );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const { name, email, password, copy } = Object.fromEntries(form);
    wait(true);
    warn("");
    try {
      enter(
        await request(join ? "signup" : "login", {
          email,
          password,
          ...(join ? { name, ...(copy ? { profile: p } : {}) } : {}),
        }),
      );
    } catch (e) {
      warn(errorText(e));
      wait(false);
    }
  }
  if (!accounts)
    return (
      <main className="flow">
        <h1>Guest mode</h1>
        <p>
          This installation has no account storage. You can save progress in
          this browser.
        </p>
        <button className="primary" onClick={() => go("dashboard", "guest")}>
          Continue as Guest
        </button>
      </main>
    );
  return (
    <main className="auth wrap">
      <div className="art">
        <div className="stage">
          <Bridge />
        </div>
        <div className="quote">
          <div className="label">SkillBridge AI</div>
          <h2>
            Keep your progress.
            <br />
            Explore every path.
          </h2>
        </div>
      </div>
      <form onSubmit={submit} className="panel form">
        <div className="label">{join ? "Create account" : "Sign in"}</div>
        <h1>{join ? "Start your journey." : "Welcome back."}</h1>
        <p>
          {join
            ? "Take your skill profile and roadmap across devices."
            : "Continue your assessment or pick up your next milestone."}
        </p>
        {join && (
          <label>
            Display name
            <input
              name="name"
              maxLength={60}
              autoComplete="nickname"
              defaultValue={p.name}
              required
              pattern=".*\S.*"
            />
          </label>
        )}
        <label>
          Email
          <input
            type="email"
            name="email"
            maxLength={254}
            autoComplete="email"
            required
          />
        </label>
        <label>
          Password
          <div className="password">
            <input
              name="password"
              type={visible ? "text" : "password"}
              minLength={10}
              maxLength={128}
              required
              autoComplete={join ? "new-password" : "current-password"}
            />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => reveal(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </label>
        {join && <small>Use 10 to 128 characters.</small>}
        {join && transfer && (
          <label className="check">
            <input name="copy" type="checkbox" />
            Copy my guest skills, answers and roadmap into this account
          </label>
        )}
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        <button className="primary" disabled={pending}>
          {pending ? "Connecting…" : join ? "Create account" : "Log in"}
          <ArrowRight />
        </button>
        <button
          className="outline"
          type="button"
          onClick={() => go("dashboard", "guest")}
        >
          Continue as Guest
        </button>
        <small>
          {join ? "Already registered?" : "New to SkillBridge?"}{" "}
          <button
            type="button"
            className="link"
            onClick={() => go(join ? "login" : "signup", "guest")}
          >
            {join ? "Log in" : "Sign up"}
          </button>
        </small>
      </form>
    </main>
  );
}
function CareerPicker({ p, save, go }: Tools) {
  const [c, change] = useState(p.career),
    [group, setGroup] = useState("");
  const visible = group
    ? (careerGroups.find((g) => g.short === group)?.keys ?? careerKeys)
    : careerKeys;
  return (
    <main className="flow">
      <div className="label">01 / 03 &nbsp; · &nbsp; Career path</div>
      <h1>Where do you want to go?</h1>
      <p>
        Choose a target for your assessment. You can switch later without losing
        any skill evidence.
      </p>
      <div className="tags selectable" role="group" aria-label="Filter career tracks">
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
      <div className="options">
        {visible.map((k) => {
          const Icon = roles[k].icon;
          return (
            <button key={k} aria-pressed={c === k} onClick={() => change(k)}>
              <Icon />
              <span>
                <strong>{careers[k]}</strong>
                <small>{roles[k].desc}</small>
              </span>
              {c === k ? <Check /> : <ChevronRight />}
            </button>
          );
        })}
      </div>
      <div className="flex bottom">
        <small>
          {analyze({ ...p, career: c }).rows.length} target skills · 6 questions
        </small>
        <button
          className="primary"
          onClick={() => {
            save({ ...p, career: c });
            go("skills");
          }}
        >
          Build skill profile <ArrowRight />
        </button>
      </div>
    </main>
  );
}
function Skills({
  p,
  mode,
  email,
  go,
  save,
  page,
  logout,
  accounts,
  gemini,
}: Tools) {
  const settings = page === "profile";
  const [draft, edit] = useState(p),
    [search, filter] = useState(""),
    [text, paste] = useState(""),
    [pending, wait] = useState(false),
    [found, show] = useState<string[]>([]),
    [message, notify] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const { declared } = draft;
  const sampleResume =
    "Built REST APIs with Java, Spring Boot, and PostgreSQL, plus a React and TypeScript dashboard using HTML, CSS, Git, and Playwright tests. Deployed with Docker on Linux.";
  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    wait(true);
    try {
      const parsed = await parseResumeFile(file);
      paste(parsed.text);
      const keys = extract(parsed.text);
      show(keys);
      notify(
        `Loaded ${file.name}${parsed.truncated ? " (trimmed to 8,000 chars)" : ""} · ` +
          (keys.length
            ? `${keys.length} skill${keys.length === 1 ? "" : "s"} found locally. Review, add, or run Extract with Gemini.`
            : "No local keyword matches yet. Try Extract with Gemini or select manually below."),
      );
    } catch (err) {
      show([]);
      notify(errorText(err));
    } finally {
      wait(false);
    }
  }
  function toggle(k: string) {
    const copy = { ...declared };
    if (copy[k]) delete copy[k];
    else copy[k] = 1;
    edit({ ...draft, declared: copy });
  }
  const required = analyze(draft).rows.map((r) => r.key);
  const list = [
    ...required,
    ...Object.keys(skills).filter((k) => !required.includes(k)),
  ].filter(
    (k) =>
      skills[k].name.toLowerCase().includes(search.toLowerCase()) ||
      k.includes(search.toLowerCase()),
  );
  function addAllFound() {
    const copy = { ...declared };
    for (const k of found) {
      if (!copy[k]) copy[k] = 1;
    }
    edit({ ...draft, declared: copy });
  }
  async function scan(ai: boolean) {
    if (!text.trim()) {
      show([]);
      notify("Paste a résumé or project description above first.");
      return;
    }
    let keys = extract(text),
      source = "Local keyword match";
    if (ai) {
      wait(true);
      try {
        keys = (await request("analyze", { text })).skills;
        source = "Gemini extraction";
      } catch (e) {
        source = errorText(e) + " Using local keyword matching";
      } finally {
        wait(false);
      }
    }
    show(keys);
    notify(
      source +
        " · " +
        (keys.length
          ? keys.length +
            " skill" +
            (keys.length === 1 ? "" : "s") +
            " found. Review or add matches below."
          : "No supported skills detected. Choose skills manually below."),
    );
  }
  return (
    <main className="flow wider">
      <div className="label">
        {settings ? "Profile & settings" : "02 / 03  ·  Skill profile"}
      </div>
      <h1>
        {settings ? "Your learning preferences." : "What have you worked with?"}
      </h1>
      <p>
        {settings
          ? mode === "account"
            ? email
            : mode === "guest"
              ? "Guest profile · Stored on this device"
              : "Maya’s sample profile"
          : "Self-reported skills help us choose questions. Your answers determine the score."}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save({ ...draft, name: draft.name.trim() });
          go(settings ? "dashboard" : "quiz");
        }}
      >
        <div className="prefs">
          {settings && (
            <label>
              Display name
              <input
                required={mode === "account"}
                pattern={mode === "account" ? ".*\\S.*" : undefined}
                maxLength={60}
                value={draft.name}
                onChange={(e) => edit({ ...draft, name: e.target.value })}
              />
            </label>
          )}
          <label>
            Target career
            <RoleSelect
              career={draft.career}
              change={(career) => edit({ ...draft, career })}
            />
          </label>
          <label>
            Hours per week
            <input
              type="number"
              required
              min={1}
              max={80}
              value={draft.hours || ""}
              onChange={(e) => edit({ ...draft, hours: +e.target.value })}
            />
          </label>
        </div>
        <details className="resume">
          <summary>
            <FileText /> Find skills in a résumé or project description <Plus />
          </summary>
          <textarea
            aria-label="Résumé or project description"
            placeholder="Paste a short description of your work…"
            maxLength={8000}
            value={text}
            disabled={pending}
            onChange={(e) => {
              paste(e.target.value);
              show([]);
              notify("");
            }}
          />
          <p>
            Upload a .pdf, .docx, .txt, or .md file or paste text below. Local
            matching stays on this device.{" "}
            {gemini
              ? "Choosing Gemini sends this text to Google for extraction. Remove contact details and sensitive data first."
              : "Gemini is not configured. Review local matches before adding them."}
          </p>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            aria-label="Upload résumé file"
            hidden
            onChange={handleFile}
          />
          <div className="actions">
            <button
              type="button"
              className="outline"
              disabled={pending}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={16} />
              Upload résumé
            </button>
            <button
              type="button"
              className="outline"
              disabled={pending}
              onClick={() => scan(false)}
            >
              Find locally
            </button>
            {gemini && (
              <button
                type="button"
                className="link"
                disabled={pending}
                onClick={() => scan(true)}
              >
                <Sparkles />
                {pending ? "Checking…" : "Extract with Gemini"}
              </button>
            )}
            <button
              type="button"
              className="link mutedLink"
              disabled={pending}
              onClick={() => {
                paste(sampleResume);
                show([]);
                notify("Sample description loaded. Click Find locally or Extract with Gemini.");
              }}
            >
              Try sample text
            </button>
          </div>
          {message && (
            <div className="resumeStatus">
              <p role="status">{message}</p>
              {found.some((k) => !declared[k]) && (
                <button
                  type="button"
                  className="link"
                  onClick={addAllFound}
                >
                  <Plus size={15} /> Add all matches
                </button>
              )}
            </div>
          )}
          <div className="tags">
            {found.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => toggle(k)}
                aria-pressed={!!declared[k]}
              >
                {declared[k] ? <Check /> : <Plus />}
                {skills[k].name}
              </button>
            ))}
          </div>
        </details>
        <div className="search">
          <Search />
          <input
            type="search"
            aria-label="Search skills"
            placeholder="Search skills"
            value={search}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
            onChange={(e) => filter(e.target.value)}
          />
        </div>
        <div className="tags selectable">
          {list.map((k) => (
            <button
              type="button"
              aria-pressed={!!declared[k]}
              key={k}
              onClick={() => toggle(k)}
            >
              {declared[k] ? <Check /> : <Plus />}
              {skills[k].name}
            </button>
          ))}
          {!list.length && <small>No matches. Try a different skill.</small>}
        </div>
        {Object.keys(declared).length > 0 && (
          <>
            <div className="label">Your self-reported levels</div>
            {Object.entries(declared).map(([k, v]) => (
              <div className="rating flex" key={k}>
                <strong>{skills[k].name}</strong>
                <select
                  aria-label={skills[k].name + " proficiency"}
                  value={v}
                  onChange={(e) =>
                    edit({
                      ...draft,
                      declared: { ...declared, [k]: +e.target.value },
                    })
                  }
                >
                  {levels.slice(1).map((l, i) => (
                    <option key={l} value={i + 1}>
                      {l}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label={"Remove " + skills[k].name}
                  onClick={() => toggle(k)}
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </>
        )}
        <div className="flex bottom">
          <small>
            {Object.keys(declared).length
              ? Object.keys(declared).length + " selected"
              : "Starting from scratch is fine."}
          </small>
          <button className="primary" disabled={pending}>
            {settings ? "Save changes" : "Start assessment"} <ArrowRight />
          </button>
        </div>
      </form>
      {settings && (
        <div className="actions bottom">
          {mode === "account" ? (
            <button className="outline" onClick={logout}>
              <LogOut />
              Log out
            </button>
          ) : mode === "guest" && !email && accounts ? (
            <button className="outline" onClick={() => go("signup")}>
              Create account
            </button>
          ) : (
            <button className="outline" onClick={() => go("home")}>
              Return home
            </button>
          )}
        </div>
      )}
    </main>
  );
}
function Quiz({ p, save, go }: Tools) {
  const [q, ask] = useState<Question>(() => nextQuestion(p, [])),
    [ids, record] = useState<string[]>([]),
    [choice, pick] = useState<number | null>(null);
  if (p.answers.length >= 2000 && choice === null)
    return (
      <main className="flow">
        <h1>History full</h1>
        <p>
          This profile has reached the 2,000-answer limit. Your previous
          evidence is still available.
        </p>
        <button className="primary" onClick={() => go("dashboard")}>
          View results
        </button>
      </main>
    );
  const answered = choice !== null,
    right = choice === q.correct,
    step = ids.length + 1;
  function answer(i: number) {
    if (answered) return;
    requestAnimationFrame(() =>
      document.querySelector(".feedback")?.scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      }),
    );
    pick(i);
    save({
      ...p,
      answers: [...p.answers, { id: q.id, choice: i, at: Date.now() }],
    });
  }
  function next() {
    if (step === 6) {
      go("dashboard");
      return;
    }
    const nextIds = [...ids, q.id];
    record(nextIds);
    ask(nextQuestion(p, nextIds));
    pick(null);
    scrollTo(0, 0);
  }
  return (
    <main className="flow quiz">
      <div className="flex">
        <div className="label">03 / 03 · Adaptive assessment</div>
        <strong>{step} / 6</strong>
      </div>
      <div className="track">
        <i style={{ width: ((step - (answered ? 0 : 0.5)) / 6) * 100 + "%" }} />
      </div>
      <div key={q.id} className="question">
        <div className="tags">
          <span>{skills[q.skill].name}</span>
          <span>
            {["", "Foundation", "Intermediate", "Advanced"][q.difficulty]}
          </span>
        </div>
        <h1>{q.prompt}</h1>
        {q.code && <pre>{q.code}</pre>}
        <div className="options">
          {[...q.options, "I don’t know"].map((s, i) => {
            const value = i === q.options.length ? -1 : i;
            return (
              <button
                key={i}
                disabled={answered}
                className={
                  answered && q.correct === value
                    ? "correct"
                    : choice === value
                      ? "miss"
                      : ""
                }
                onClick={() => answer(value)}
              >
                <b>{value === -1 ? "?" : "ABCD"[i]}</b>
                <span>{s}</span>
                {answered && q.correct === value ? (
                  <Check />
                ) : choice === value ? (
                  <X />
                ) : null}
              </button>
            );
          })}
        </div>
        {answered && (
          <div className="feedback" role="status">
            <strong>
              {right
                ? "Correct"
                : choice === -1
                  ? "Here’s the reasoning"
                  : "Review this answer"}
            </strong>
            <p>{q.explanation}</p>
            <button className="primary" onClick={next}>
              {step === 6 ? "See my results" : "Next question"}
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
export default function Setup(props: Props) {
  const { mode, page, go, p } = props;
  const auth = page === "login" || page === "signup";
  return (
    <div className="workspace">
      <div className="wrap flex bar">
        <Logo home={() => go("home")} />
        {!auth && (
          <small>
            {mode === "demo"
              ? "Sample profile"
              : mode === "guest"
                ? "Guest mode"
                : p.name}
          </small>
        )}
        <button
          onClick={() =>
            go(
              auth
                ? "home"
                : page === "skills"
                  ? "career"
                  : page === "quiz" || p.answers.length || page === "profile"
                    ? "dashboard"
                    : "home",
            )
          }
        >
          <ArrowLeft size={16} />
          {auth ? "Home" : page === "quiz" ? "Exit quiz" : "Back"}
        </button>
      </div>
      {auth ? (
        <Auth {...props} />
      ) : page === "career" ? (
        <CareerPicker {...props} />
      ) : page === "quiz" ? (
        <Quiz {...props} />
      ) : (
        <Skills {...props} />
      )}
    </div>
  );
}
