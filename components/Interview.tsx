import { useState } from "react";
import { ArrowRight, MessagesSquare, RotateCcw, Sparkles } from "lucide-react";
import { analyze, skills, type Profile } from "../lib/engine";
import { errorText, request, type Page } from "./Common";

type Turn = {
  targetSkill: string;
  question: string;
  answer: string;
  verdict: "Strong" | "Developing" | "Needs work";
  strengths: string;
  missing: string;
  takeaway: string;
};

type InterviewPayload = {
  targetSkill: string;
  nextQuestion: string;
  verdict?: "Strong" | "Developing" | "Needs work";
  strengths?: string;
  missing?: string;
  takeaway?: string;
};

function localQuestion(p: Profile, focusSkill: string, index: number): InterviewPayload {
  const { rows } = analyze(p);
  const gaps = rows.filter((r) => r.score === null || r.score < r.target);
  const pool = focusSkill
    ? [focusSkill]
    : gaps.length
      ? gaps.map((r) => r.key)
      : rows.map((r) => r.key);
  const key = pool[index % pool.length] || rows[0]?.key || "java";
  const s = skills[key];
  return {
    targetSkill: key,
    nextQuestion: `How would you approach this ${s.name} task in production: ${s.exercise} What edge cases or verification criteria would you enforce?`,
  };
}

function localEvaluation(
  targetSkill: string,
  answer: string,
): Pick<Turn, "verdict" | "strengths" | "missing" | "takeaway"> {
  const words = answer.trim().split(/\s+/).length;
  const s = skills[targetSkill];
  const criteriaTokens = s.criteria
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 4);
  const answerLower = answer.toLowerCase();
  const hits = criteriaTokens.filter((w) => answerLower.includes(w));
  const verdict: Turn["verdict"] =
    words >= 28 && hits.length >= 2
      ? "Strong"
      : words >= 12
        ? "Developing"
        : "Needs work";
  return {
    verdict,
    strengths:
      words >= 12
        ? `You addressed ${s.name} directly (${words} words) and outlined a practical approach.`
        : "You provided an initial direction to build on.",
    missing:
      hits.length >= 2
        ? "Consider also walking through failure modes and performance/boundary constraints."
        : `Include concrete verification criteria for ${s.name}: ${s.criteria}`,
    takeaway: `${s.name} goal: ${s.objective}`,
  };
}

export default function MockInterview({
  p,
  gemini,
  go,
}: {
  p: Profile;
  gemini: boolean;
  go: (page: Page) => void;
}) {
  const { rows } = analyze(p);
  const gapRows = rows.filter((r) => r.score === null || r.score < r.target);
  const [focusSkill, setFocusSkill] = useState("");
  const [active, setActive] = useState<InterviewPayload | null>(null);
  const [draftAnswer, setDraftAnswer] = useState("");
  const [history, setHistory] = useState<Turn[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  async function startInterview() {
    setLoading(true);
    setNotice("");
    setHistory([]);
    setDraftAnswer("");
    try {
      if (gemini) {
        const res = (await request("analyze", {
          interview: {
            profile: { ...p, name: "" },
            ...(focusSkill ? { focusSkill } : {}),
          },
        })) as InterviewPayload;
        setActive(res);
      } else {
        setActive(localQuestion(p, focusSkill, 0));
        setNotice("Using local rubric mode (configure Gemini for live follow-ups).");
      }
    } catch (e) {
      setNotice(errorText(e) + " Switched to local rubric mode.");
      setActive(localQuestion(p, focusSkill, 0));
    } finally {
      setLoading(false);
    }
  }

  async function submitAnswer() {
    if (!active || !draftAnswer.trim() || loading) return;
    const currentAnswer = draftAnswer.trim();
    const asked = [...history.map((h) => h.question), active.nextQuestion];
    setLoading(true);
    setNotice("");

    try {
      let res: InterviewPayload;
      if (gemini) {
        res = (await request("analyze", {
          interview: {
            profile: { ...p, name: "" },
            ...(focusSkill ? { focusSkill } : {}),
            turn: { question: active.nextQuestion, answer: currentAnswer },
            asked: asked.slice(-10),
          },
        })) as InterviewPayload;
      } else {
        const fb = localEvaluation(active.targetSkill, currentAnswer);
        const nextQ = localQuestion(p, focusSkill, history.length + 1);
        res = { ...fb, ...nextQ };
      }
      setHistory((prev) => [
        ...prev,
        {
          targetSkill: active.targetSkill,
          question: active.nextQuestion,
          answer: currentAnswer,
          verdict: res.verdict ?? "Developing",
          strengths: res.strengths ?? "Clear technical reasoning.",
          missing: res.missing ?? "Review edge cases and testing criteria.",
          takeaway: res.takeaway ?? skills[active.targetSkill].objective,
        },
      ]);
      setActive({ targetSkill: res.targetSkill, nextQuestion: res.nextQuestion });
      setDraftAnswer("");
    } catch (e) {
      setNotice(errorText(e) + " Evaluated with local rubric.");
      const fb = localEvaluation(active.targetSkill, currentAnswer);
      const nextQ = localQuestion(p, focusSkill, history.length + 1);
      setHistory((prev) => [
        ...prev,
        {
          targetSkill: active.targetSkill,
          question: active.nextQuestion,
          answer: currentAnswer,
          ...fb,
        },
      ]);
      setActive(nextQ);
      setDraftAnswer("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="interview">
      <section className="panel interviewBar">
        <div>
          <div className="label">
            <MessagesSquare size={14} /> Gap-targeted mock interview
          </div>
          <p>
            Practice explaining solutions for your weakest competencies. Your
            mock answers build interview confidence without changing your
            verified quiz score.
          </p>
        </div>
        <div className="interviewControls">
          <label>
            Interview focus
            <select
              aria-label="Interview focus skill"
              value={focusSkill}
              disabled={loading}
              onChange={(e) => setFocusSkill(e.target.value)}
            >
              <option value="">
                Weakest gaps ({gapRows.slice(0, 2).map((r) => skills[r.key].name).join(", ") || "All"})
              </option>
              {rows.map((r) => (
                <option key={r.key} value={r.key}>
                  {skills[r.key].name} (
                  {r.score === null ? "Unassessed" : r.score + "%"})
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="primary"
            disabled={loading}
            onClick={startInterview}
          >
            {active ? <RotateCcw size={16} /> : <Sparkles size={16} />}
            {loading
              ? "Preparing…"
              : active
                ? "Restart session"
                : "Start mock interview"}
          </button>
        </div>
      </section>

      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}

      {active && (
        <section className="panel interviewPrompt">
          <div className="tags">
            <span>Question {history.length + 1}</span>
            <span>{skills[active.targetSkill]?.name || active.targetSkill}</span>
          </div>
          <h2>{active.nextQuestion}</h2>
          <label>
            Your answer
            <textarea
              aria-label="Mock interview answer"
              placeholder="Explain your architecture, trade-offs, edge cases, or code approach…"
              maxLength={1500}
              value={draftAnswer}
              disabled={loading}
              onChange={(e) => setDraftAnswer(e.target.value)}
            />
          </label>
          <div className="flex bottom">
            <small>{draftAnswer.length} / 1500 characters</small>
            <button
              type="button"
              className="primary"
              disabled={loading || !draftAnswer.trim()}
              onClick={submitAnswer}
            >
              {loading ? "Evaluating…" : "Submit answer"} <ArrowRight />
            </button>
          </div>
        </section>
      )}

      {history.length > 0 && (
        <section className="interviewHistory">
          <h3>Feedback log</h3>
          {[...history].reverse().map((turn, i) => (
            <article className="panel" key={history.length - i}>
              <div className="flex">
                <span className="label">
                  Q{history.length - i} ·{" "}
                  {skills[turn.targetSkill]?.name || turn.targetSkill}
                </span>
                <strong
                  className={
                    turn.verdict === "Strong"
                      ? "good"
                      : turn.verdict === "Developing"
                        ? "amber"
                        : "error"
                  }
                >
                  {turn.verdict}
                </strong>
              </div>
              <p>
                <strong>Question:</strong> {turn.question}
              </p>
              <p>
                <strong>Your answer:</strong> {turn.answer}
              </p>
              <div className="interviewFeedback">
                <p>
                  <strong className="good">Strengths:</strong> {turn.strengths}
                </p>
                <p>
                  <strong className="amber">Missing / improve:</strong>{" "}
                  {turn.missing}
                </p>
                <p>
                  <strong>Takeaway:</strong> {turn.takeaway}
                </p>
              </div>
            </article>
          ))}
        </section>
      )}

      <button className="link" onClick={() => go("roadmap")}>
        Practice these gaps in Roadmap <ArrowRight />
      </button>
    </div>
  );
}
