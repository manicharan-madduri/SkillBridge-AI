import {
  BarChart3,
  Boxes,
  BrainCircuit,
  Cpu,
  Database,
  FlaskConical,
  Gauge,
  Layers3,
  Link2,
  Network,
  Palette,
  PanelsTopLeft,
  Radio,
  ServerCog,
  Shield,
  Smartphone,
  Sparkles,
  Terminal,
  Workflow,
  X,
} from "lucide-react";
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
  | "interview"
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
export const careerGroups: { label: string; short: string; keys: Career[] }[] = [
  {
    label: "Software Engineering",
    short: "Software",
    keys: ["java", "front", "full"],
  },
  {
    label: "Core CS Fundamentals",
    short: "Core CS",
    keys: ["dsa", "sysdesign", "linux", "oops"],
  },
  {
    label: "AI & Data Tracks",
    short: "AI & Data",
    keys: ["genai", "aiml", "datascience", "dataeng", "mlops"],
  },
  {
    label: "Infrastructure, DevOps & Security",
    short: "Infra & Security",
    keys: ["devops", "cyber", "dbeng"],
  },
  {
    label: "Specialized Development & Testing",
    short: "Specialized",
    keys: ["mobile", "qa", "uiux", "web3", "iot"],
  },
];
export const roles: Record<Career, { icon: typeof Database; desc: string }> = {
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
  dsa: {
    icon: Cpu,
    desc: "Master data structures, algorithms and complexity analysis for product interviews.",
  },
  sysdesign: {
    icon: Network,
    desc: "Architect scalable HLD/LLD systems with load balancers, caching and microservices.",
  },
  linux: {
    icon: Terminal,
    desc: "Automate Linux administration, shell scripting, permissions and server diagnostics.",
  },
  oops: {
    icon: Boxes,
    desc: "Apply SOLID principles, design patterns, SDLC practices and clean architecture.",
  },
  genai: {
    icon: Sparkles,
    desc: "Build LLM applications with RAG pipelines, LangChain, vector databases and agents.",
  },
  aiml: {
    icon: BrainCircuit,
    desc: "Train neural networks and predictive models with Scikit-learn, TensorFlow and PyTorch.",
  },
  datascience: {
    icon: BarChart3,
    desc: "Analyze data with statistics, Python (Pandas, NumPy), ML and visualization.",
  },
  dataeng: {
    icon: Workflow,
    desc: "Build reliable ETL pipelines, Apache Spark jobs, Airflow DAGs and data warehouses.",
  },
  mlops: {
    icon: Gauge,
    desc: "Package, deploy, monitor and scale production ML models with CI/CD and drift checks.",
  },
  devops: {
    icon: ServerCog,
    desc: "Automate CI/CD (Jenkins, GitHub Actions), Docker, Kubernetes, Ansible and Terraform.",
  },
  cyber: {
    icon: Shield,
    desc: "Assess vulnerabilities, secure networks and APIs, and run SOC & ethical hacking checks.",
  },
  dbeng: {
    icon: Database,
    desc: "Optimize PostgreSQL, MySQL, Oracle PL/SQL, Redis caching and MongoDB schemas.",
  },
  mobile: {
    icon: Smartphone,
    desc: "Build cross-platform (Flutter, React Native) and native (Kotlin, Swift) mobile apps.",
  },
  qa: {
    icon: FlaskConical,
    desc: "Automate UI, API (Postman), Playwright/Selenium and ETL regression suites.",
  },
  uiux: {
    icon: Palette,
    desc: "Craft Figma wireframes, interactive prototypes and accessible design systems.",
  },
  web3: {
    icon: Link2,
    desc: "Write secure Solidity smart contracts, Ethereum dApps and distributed protocols.",
  },
  iot: {
    icon: Radio,
    desc: "Connect embedded sensors, Raspberry Pi/Arduino nodes and edge-cloud pipelines.",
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
