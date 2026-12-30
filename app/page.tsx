"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import Home from "../components/Home";
import {
  type Mode,
  type Page,
  type Tools,
  request,
  errorText,
} from "../components/Common";
import {
  blank,
  careers,
  sample,
  type Profile,
  questions,
  skills,
} from "../lib/engine";
const Studio = dynamic(() => import("../components/Studio"), {
  loading: () => <p className="load">Opening workspace…</p>,
});
const Setup = dynamic(() => import("../components/Setup"), {
  loading: () => <p className="load">Preparing your profile…</p>,
});
const pages = [
  "career",
  "skills",
  "quiz",
  "dashboard",
  "compare",
  "roadmap",
  "projects",
  "interview",
  "profile",
  "gaps",
  "login",
  "signup",
];
const storage = "skillbridge-v1-";
function readLocal(mode: "guest" | "demo") {
  const fallback = mode === "demo" ? sample() : blank();
  try {
    const p = JSON.parse(
      localStorage.getItem(storage + mode) || "null",
    ) as Profile;
    if (
      p &&
      typeof p.name === "string" &&
      Object.hasOwn(careers, p.career) &&
      Array.isArray(p.answers) &&
      Array.isArray(p.done) &&
      p.declared &&
      Number.isInteger(p.hours) &&
      p.hours > 0 &&
      Object.keys(p.declared).every((k) => Object.hasOwn(skills, k)) &&
      p.answers.every((a) => questions.some((q) => q.id === a.id))
    )
      return p;
  } catch {}
  return fallback;
}
export default function App() {
  const [profiles, set] = useState(() => ({
    guest: blank(),
    demo: sample(),
    account: blank(),
  }));
  const [email, identify] = useState(""),
    [ready, init] = useState(false),
    [route, to] = useState(""),
    [issue, warn] = useState(""),
    [sync, status] = useState("");
  const [capabilities, configure] = useState({ accounts: true, gemini: false });
  const queue = useRef(Promise.resolve()),
    version = useRef(0);
  useEffect(() => {
    let live = true;
    function pop() {
      to(location.hash.slice(1));
      scrollTo(0, 0);
    }
    window.addEventListener("popstate", pop);
    pop();
    request("session")
      .then((r) => {
        if (live) configure({ accounts: r.accounts, gemini: r.gemini });
        if (live && r.email) {
          identify(r.email);
          set((s) => ({ ...s, account: r.profile }));
        }
      })
      .catch(() => {
        if (live)
          warn(
            "Could not restore your account session. Guest mode is available.",
          );
      })
      .finally(() => {
        if (live) {
          set((s) => ({
            ...s,
            guest: readLocal("guest"),
            demo: readLocal("demo"),
          }));
          init(true);
        }
      });
    return () => {
      live = false;
      window.removeEventListener("popstate", pop);
    };
  }, []);
  const [slot, path] = route.split("/");
  const mode: Mode =
    email && (path === "login" || path === "signup")
      ? "account"
      : slot === "demo"
        ? "demo"
        : slot === "guest"
          ? "guest"
          : email
            ? "account"
            : "guest";
  let page: Page = pages.includes(path) ? (path as Page) : "home";
  if (page === "gaps") page = "dashboard";
  if (slot === "account" && !email) page = "login";
  if (email && (page === "login" || page === "signup")) page = "dashboard";
  const p = profiles[mode];
  function go(next: Page, m: Mode = mode) {
    const url =
      next === "home"
        ? ""
        : (next === "login" || next === "signup" ? "guest" : m) + "/" + next;
    if (url !== route)
      history.pushState(null, "", url ? "#" + url : location.pathname);
    to(url);
    scrollTo(0, 0);
    requestAnimationFrame(() => {
      scrollTo(0, 0);
      document.getElementById("view")?.focus({ preventScroll: true });
    });
  }
  function save(updated: Profile) {
    set((s) => ({ ...s, [mode]: updated }));
    if (mode !== "account") {
      try {
        localStorage.setItem(storage + mode, JSON.stringify(updated));
      } catch {
        warn("Storage unavailable. Progress will last until you reload.");
      }
      return;
    }
    status("Saving…");
    const n = ++version.current;
    queue.current = queue.current.then(async () => {
      try {
        await request("account", { profile: updated }, "PUT", email);
        if (n === version.current) status("Saved");
      } catch (e) {
        if (n === version.current) status("Unsaved · " + errorText(e));
      }
    });
  }
  function enter(data: { profile: Profile; email: string }) {
    set((s) => ({ ...s, account: data.profile }));
    identify(data.email);
    status("");
    warn("");
    go("dashboard", "account");
  }
  async function logout() {
    try {
      await queue.current;
      await request("logout", {});
      identify("");
      set((s) => ({ ...s, account: blank() }));
      status("");
      go("home", "guest");
    } catch (e) {
      warn(errorText(e));
    }
  }
  const tools: Tools = {
    ...capabilities,
    go,
    mode,
    page,
    p,
    save,
    email,
    logout,
  };
  return (
    <div id="view" tabIndex={-1} style={{ outline: 0 }}>
      {issue && (
        <div className="notice" role="alert">
          {issue} <button onClick={() => warn("")}>Dismiss</button>
        </div>
      )}
      {mode === "account" && sync && (
        <div
          className={"sync " + (sync.startsWith("Unsaved") ? "bad" : "")}
          role="status"
        >
          {sync}{" "}
          {sync.startsWith("Unsaved") && (
            <button onClick={() => save(p)}>Retry</button>
          )}
        </div>
      )}
      {page === "home" ? (
        <Home key={mode} {...tools} />
      ) : !ready ? (
        <p className="load">Restoring session…</p>
      ) : ["career", "skills", "login", "signup", "quiz", "profile"].includes(
          page,
        ) ? (
        <Setup {...tools} key={mode + page} enter={enter} />
      ) : (
        <Studio {...tools} key={mode + page} />
      )}
    </div>
  );
}
