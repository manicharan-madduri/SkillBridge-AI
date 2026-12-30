import { PanelsTopLeft, Database, Layers3, X } from "lucide-react";
import { useRef, useEffect } from "react";
import { type Career, type Profile, careers } from "../lib/engine";
export type Page =
  | "home"
  | "login"
  | "signup"
  | "career"
  | "skills"
  | "quiz"
  | "dashboard"
  | "compare"
  | "roadmap"
  | "projects"
  | "profile"
  | "gaps";
export type Mode = "guest" | "demo" | "account";
export type Tools = {
  accounts: boolean;
  gemini: boolean;
  p: Profile;
  save: (p: Profile) => void;
  go: (page: Page, mode?: Mode) => void;
  mode: Mode;
  email: string;
  logout: () => void;
  page: Page;
};
export const careerKeys = Object.keys(careers) as Career[];
export const roles = {
  java: {
    icon: Database,
    desc: "Design reliable services, model data and build APIs with Java and Spring Boot.",
  },
  front: {
    icon: PanelsTopLeft,
    desc: "Build accessible, responsive interfaces with TypeScript, React and the web platform.",
  },
  full: {
    icon: Layers3,
    desc: "Connect a React interface to Java services and a relational database.",
  },
};
export const levels = ["", "Beginner", "Intermediate", "Advanced"];
export function Logo({ home }: { home: () => void }) {
  return (
    <button className="logo" onClick={home} aria-label="SkillBridge AI home">
      <svg width="40" height="40" viewBox="0 0 44 44" aria-hidden>
        <defs>
          <linearGradient id="a" x1="0" y1="1" x2="1" y2="0">
            <stop stopColor="#7161ff" />
            <stop offset=".52" stopColor="#a389ff" />
            <stop offset="1" stopColor="#32ebff" />
          </linearGradient>
        </defs>
        <path
          fill="url(#a)"
          d="M1 32 17 4h10L11 32zm12 7 19-33 11 19h-9l-2-4-10 18zM29 29h12l-5 9H24z"
        />
      </svg>
      SkillBridge<span>AI</span>
    </button>
  );
}
export function RoleSelect({
  career,
  change,
}: {
  career: Career;
  change: (c: Career) => void;
}) {
  return (
    <select
      aria-label="Target career"
      value={career}
      onChange={(e) => change(e.target.value as Career)}
    >
      {careerKeys.map((c) => (
        <option key={c} value={c}>
          {careers[c]}
        </option>
      ))}
    </select>
  );
}
export function Modal({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      aria-label="Details"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogInner">
        <button className="x" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export async function request(
  url: string,
  body?: unknown,
  method = "POST",
  email = "",
) {
  const res = await fetch("/api/" + url, {
    method: body ? method : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(email ? { "X-SkillBridge-Account": encodeURIComponent(email) } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(22000),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Unable to complete this request.");
  return data;
}
export function errorText(err: unknown) {
  return err instanceof Error
    ? err.message
    : "Connection failed. Please try again.";
}
