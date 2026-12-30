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
