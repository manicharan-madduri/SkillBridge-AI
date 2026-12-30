export type Career =
  | "java"
  | "front"
  | "full"
  | "dsa"
  | "sysdesign"
  | "linux"
  | "oops"
  | "genai"
  | "aiml"
  | "datascience"
  | "dataeng"
  | "mlops"
  | "devops"
  | "cyber"
  | "dbeng"
  | "mobile"
  | "qa"
  | "uiux"
  | "web3"
  | "iot";

export const careers: Record<Career, string> = {
  java: "Java Backend Developer",
  front: "Frontend Developer",
  full: "Full-Stack Developer",
  dsa: "Data Structures & Algorithms (DSA)",
  sysdesign: "System Design (HLD & LLD)",
  linux: "Linux & Shell Scripting",
  oops: "OOPs & Software Engineering",
  genai: "Generative AI & Agentic AI",
  aiml: "AI & Machine Learning (AI/ML)",
  datascience: "Data Science",
  dataeng: "Data Engineering",
  mlops: "MLOps",
  devops: "DevOps & SRE",
  cyber: "Cybersecurity & Ethical Hacking",
  dbeng: "Database Engineering (SQL & NoSQL)",
  mobile: "Mobile App Development",
  qa: "Software Testing & QA Automation",
  uiux: "UI/UX Design",
  web3: "Blockchain & Web3",
  iot: "IoT & Edge Computing",
};

// Each tuple contains [share of readiness, target knowledge estimate], in percent.
export const paths: Record<Career, Record<string, [number, number]>> = {
  java: {
    java: [25, 85],
    spring: [22, 80],
    sql: [18, 80],
    api: [16, 80],
    testing: [12, 75],
    git: [7, 65],
  },
  front: {
    js: [23, 85],
    react: [20, 80],
    css: [15, 80],
    html: [12, 80],
    ts: [10, 75],
    api: [8, 70],
    testing: [7, 70],
    git: [5, 65],
  },
  full: {
    js: [15, 80],
    java: [14, 80],
    react: [13, 75],
    api: [13, 80],
    sql: [11, 75],
    spring: [11, 75],
    css: [7, 70],
    html: [6, 70],
    testing: [6, 70],
    git: [4, 65],
  },
  dsa: {
    dsa: [35, 85],
    oops: [20, 80],
    python: [15, 75],
    java: [15, 75],
    sysdesign: [10, 70],
    git: [5, 65],
  },
  sysdesign: {
    sysdesign: [30, 85],
    oops: [20, 80],
    api: [16, 80],
    sql: [12, 75],
    nosql: [12, 75],
    dsa: [10, 75],
  },
  linux: {
    linux: [35, 85],
    os_dcn: [25, 80],
    docker: [16, 75],
    git: [14, 70],
    security: [10, 70],
  },
  oops: {
    oops: [32, 85],
    java: [20, 80],
    dsa: [16, 75],
    testing: [14, 75],
    sysdesign: [10, 70],
    git: [8, 70],
  },
  genai: {
    genai: [32, 85],
    python: [20, 80],
    api: [15, 80],
    ml: [15, 75],
    sql: [10, 70],
    nosql: [8, 70],
  },
  aiml: {
    ml: [34, 85],
    python: [24, 85],
    dsa: [14, 75],
    sql: [10, 70],
    genai: [10, 70],
    api: [8, 70],
  },
  datascience: {
    python: [28, 85],
    ml: [28, 80],
    sql: [20, 80],
    dataeng: [14, 75],
    git: [10, 65],
  },
  dataeng: {
    dataeng: [32, 85],
    sql: [22, 85],
    python: [18, 80],
    nosql: [12, 75],
    linux: [10, 70],
    git: [6, 65],
  },
  mlops: {
    mlops: [28, 85],
    ml: [18, 75],
    python: [14, 80],
    docker: [14, 80],
    cicd: [10, 75],
    linux: [10, 75],
    git: [6, 65],
  },
  devops: {
    docker: [26, 85],
    cicd: [24, 85],
    linux: [20, 85],
    os_dcn: [12, 75],
    git: [10, 75],
    security: [8, 70],
  },
  cyber: {
    security: [34, 85],
    os_dcn: [24, 85],
    linux: [20, 80],
    api: [12, 75],
    python: [10, 70],
  },
  dbeng: {
    sql: [30, 85],
    nosql: [28, 85],
    dataeng: [14, 75],
    sysdesign: [12, 75],
    python: [8, 70],
    dsa: [8, 70],
  },
  mobile: {
    mobile: [32, 85],
    ts: [20, 80],
    js: [16, 80],
    api: [14, 75],
    uiux: [10, 75],
    testing: [8, 70],
  },
  qa: {
    qa_auto: [30, 85],
    testing: [24, 85],
    api: [16, 80],
    sql: [12, 75],
    js: [10, 70],
    git: [8, 65],
  },
  uiux: {
    uiux: [36, 85],
    html: [22, 80],
    css: [22, 80],
    react: [12, 70],
    js: [8, 65],
  },
  web3: {
    solidity: [34, 85],
    security: [20, 80],
    js: [16, 75],
    os_dcn: [12, 70],
    linux: [10, 70],
    testing: [8, 70],
  },
  iot: {
    iot: [34, 85],
    os_dcn: [22, 80],
    linux: [18, 80],
    python: [14, 75],
    api: [12, 70],
  },
};

type Skill = {
  name: string;
  prereqs: string[];
  resource: string;
  objective: string;
  exercise: string;
  criteria: string;
  hours: number;
  aliases: RegExp;
};

export const skills: Record<string, Skill> = {
  html: {
    name: "HTML",
    prereqs: [],
    hours: 6,
    aliases: /\b(?:html5?|semantic markup)\b/i,
    resource:
      "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content",
    objective: "Build a form that works with a keyboard and a screen reader.",
    exercise:
      "Mark up a workshop signup with a named date group, email validation and a clear submit action.",
    criteria:
      "Tab through every field, activate each label and submit a valid entry using only the keyboard.",
  },
  css: {
    name: "CSS",
    prereqs: ["html"],
    hours: 10,
    aliases: /\b(?:css3?|scss|sass|tailwind(?:css)?|flexbox)\b/i,
    resource:
      "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout",
    objective: "Keep a schedule readable on phones and laptops.",
    exercise:
      "Use Grid to switch a timetable from one column to three. Include a title longer than the available width.",
    criteria:
      "At 320, 768 and 1280 pixels, every title wraps and the page has no horizontal scroll.",
  },
  js: {
    name: "JavaScript",
    prereqs: [],
    hours: 15,
    aliases: /\b(?:java\s?script|js|es6|ecmascript|node\.?js)\b/i,
    resource:
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises",
    objective: "Handle asynchronous data without losing user input.",
    exercise:
      "Fetch matching courses as a student types. Simulate a slow first request and a failed request.",
    criteria:
      "Only results for the last query appear. Failed searches show a working retry action.",
  },
  react: {
    name: "React",
    prereqs: ["html", "js"],
    hours: 14,
    aliases: /\b(?:react(?:\.?js)?|next\.?js)\b/i,
    resource: "https://react.dev/learn/sharing-state-between-components",
    objective: "Keep related components in sync with one source of state.",
    exercise:
      "Build a course picker and a separate credits panel. Derive credits from selected course IDs.",
    criteria:
      "Selecting and removing courses updates both panels. Filtering the list preserves selections.",
  },
  ts: {
    name: "TypeScript",
    prereqs: ["js"],
    hours: 8,
    aliases: /\b(?:typescript|tsx|ts)\b/i,
    resource: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
    objective: "Model request states with a discriminated union.",
    exercise:
      "Type a search response as loading, failure or success. Render each state with an exhaustive switch.",
    criteria:
      "Strict compilation passes without casts. Adding a fourth state forces a compiler error until handled.",
  },
  git: {
    name: "Git",
    prereqs: [],
    hours: 5,
    aliases: /\b(?:git|github|gitlab)\b/i,
    resource:
      "https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging",
    objective: "Integrate two branches while preserving both changes.",
    exercise:
      "Edit one line of a course outline in two local branches and reconcile the conflict in a merge.",
    criteria:
      "The final line includes both edits, both histories are visible and the working tree is clean.",
  },
  api: {
    name: "REST APIs",
    prereqs: [],
    hours: 10,
    aliases:
      /\b(?:rest(?:ful)?(?:\s*apis?)?|http\s+apis?|web\s+apis?|apis?)\b/i,
    resource:
      "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods",
    objective: "Design predictable HTTP operations for a booking service.",
    exercise:
      "Implement create, read and cancel operations in a mock service. Repeat a cancellation and request an unknown ID.",
    criteria:
      "Creation returns 201 and a location, unknown reads return 404 and repeated cancellations leave no duplicate changes.",
  },
  java: {
    name: "Java",
    prereqs: [],
    hours: 16,
    aliases: /\bjava(?!\s*script)\b|\bjdk\b/i,
    resource:
      "https://docs.oracle.com/javase/tutorial/collections/interfaces/map.html",
    objective: "Use Java collections to aggregate registrations.",
    exercise:
      "Group a list of student and event pairs in a Map of Sets, then print the number of distinct students per event.",
    criteria:
      "Duplicate pairs count once, separate events stay independent and an empty list returns an empty map.",
  },
  sql: {
    name: "SQL",
    prereqs: [],
    hours: 12,
    aliases: /\b(?:sql|mysql|postgres(?:ql)?|sqlite|mariadb|t-sql)\b/i,
    resource: "https://www.postgresql.org/docs/current/tutorial-join.html",
    objective: "Report attendance without dropping empty events.",
    exercise:
      "Join events to check-ins and group by event ID. Include two events with the same title and one with no check-ins.",
    criteria:
      "Every event has exactly one result row. The empty event has a count of zero.",
  },
  spring: {
    name: "Spring Boot",
    prereqs: ["java", "api"],
    hours: 15,
    aliases: /\bspring(?:\s*boot|\s+mvc|\s+framework)?\b/i,
    resource: "https://spring.io/guides/gs/rest-service",
    objective:
      "Connect a Spring controller to a service using constructor injection.",
    exercise:
      "Expose GET /events/{id}. Return an event from an in-memory service and map missing records to a clear error.",
    criteria:
      "A known ID returns JSON with status 200. An unknown ID returns 404. The service can be replaced by a test double.",
  },
  testing: {
    name: "Testing",
    prereqs: [],
    hours: 8,
    aliases:
      /\b(?:testing|unit tests?|integration tests?|junit\d?|jest|vitest|playwright|cypress|selenium)\b/i,
    resource: "https://playwright.dev/docs/writing-tests",
    objective: "Write repeatable tests for a student workflow.",
    exercise:
      "Check successful enrollment, an invalid student ID and a full course. Set up fresh test data per case.",
    criteria:
      "Each test passes alone and in a different order. Removing the capacity check breaks the full-course test.",
  },
  python: {
    name: "Python",
    prereqs: [],
    hours: 12,
    aliases: /\b(?:python3?|pandas|numpy)\b/i,
    resource: "https://docs.python.org/3/tutorial/datastructures.html",
    objective: "Write clean, idiomatic Python data transformations.",
    exercise:
      "Aggregate student quiz scores by topic using defaultdict and list comprehensions.",
    criteria:
      "Handles empty records cleanly and computes per-topic averages without mutating inputs.",
  },
  dsa: {
    name: "Data Structures & Algorithms",
    prereqs: [],
    hours: 20,
    aliases:
      /\b(?:dsa|data\s+structures?|algorithms?|leetcode|trees?|graphs?|dynamic\s+programming)\b/i,
    resource: "https://cp-algorithms.com/",
    objective: "Choose data structures and algorithms with optimal time complexity.",
    exercise:
      "Implement a sliding-window rate check and a topological sort over course prerequisites.",
    criteria:
      "Runs in O(V + E) time and detects cycles in prerequisite graphs reliably.",
  },
  oops: {
    name: "OOP & Design Patterns",
    prereqs: [],
    hours: 12,
    aliases:
      /\b(?:oops?|object[- ]oriented|solid\s+principles|design\s+patterns|uml|sdlc)\b/i,
    resource: "https://refactoring.guru/design-patterns",
    objective: "Model extensible domain behavior with SOLID principles.",
    exercise:
      "Refactor a multi-branch notification dispatcher using Strategy and Factory patterns.",
    criteria:
      "Adding a new channel requires zero edits to existing dispatcher code.",
  },
  sysdesign: {
    name: "System Design",
    prereqs: ["dsa"],
    hours: 16,
    aliases:
      /\b(?:system\s+design|hld|lld|microservices?|load\s+balanc(?:ing|ers?)|caching)\b/i,
    resource: "https://learn.microsoft.com/en-us/azure/architecture/patterns/",
    objective: "Design scalable, fault-tolerant distributed architectures.",
    exercise:
      "Draft an HLD/LLD for a URL shortener with read-through caching and rate limiting.",
    criteria:
      "Identifies bottlenecks, single points of failure, sharding keys and cache invalidation strategy.",
  },
  linux: {
    name: "Linux & Shell",
    prereqs: [],
    hours: 10,
    aliases: /\b(?:linux|bash|shell\s+script(?:ing)?|ubuntu|cli|systemd)\b/i,
    resource: "https://tldp.org/LDP/Bash-Beginners-Guide/html/",
    objective: "Automate server diagnostics and log processing in Bash.",
    exercise:
      "Write a shell script that parses access logs, counts 5xx responses and exits non-zero on threshold breach.",
    criteria:
      "Uses set -euo pipefail, handles spaces in filenames and passes shellcheck cleanly.",
  },
  os_dcn: {
    name: "OS & Networking",
    prereqs: [],
    hours: 14,
    aliases:
      /\b(?:operating\s+systems?|dcn|tcp\/ip|http\/2|dns|sockets?|concurrency|threads?)\b/i,
    resource: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview",
    objective: "Reason about processes, memory, sockets and network layers.",
    exercise:
      "Trace a full HTTPS request from DNS resolution and TCP handshake through TLS termination.",
    criteria:
      "Explains port binding, socket states, deadlock conditions and virtual memory paging.",
  },
  ml: {
    name: "Machine Learning",
    prereqs: ["python"],
    hours: 18,
    aliases:
      /\b(?:machine\s+learning|scikit[- ]?learn|tensorflow|pytorch|deep\s+learning|neural\s+networks?)\b/i,
    resource: "https://scikit-learn.org/stable/user_guide.html",
    objective: "Train, validate and evaluate predictive models without data leakage.",
    exercise:
      "Build a cross-validated classification pipeline with proper train/test scaling split.",
    criteria:
      "Reports precision/recall on a held-out split and fits scalers strictly on training folds.",
  },
  genai: {
    name: "Generative & Agentic AI",
    prereqs: ["python", "api"],
    hours: 16,
    aliases:
      /\b(?:gen(?:erative)?\s*ai|llms?|rag|langchain|vector\s+databases?|agentic\s*ai|embeddings?)\b/i,
    resource: "https://ai.google.dev/gemini-api/docs",
    objective: "Build grounded LLM workflows with structured outputs and retrieval.",
    exercise:
      "Create a RAG pipeline that retrieves top-k chunks and returns schema-validated citations.",
    criteria:
      "Rejects malformed outputs, handles empty retrieval results and isolates untrusted prompt input.",
  },
  dataeng: {
    name: "Data Pipelines & ETL",
    prereqs: ["python", "sql"],
    hours: 16,
    aliases:
      /\b(?:data\s+engineering|etl|apache\s+spark|pyspark|airflow|kafka|data\s+warehouse)\b/i,
    resource: "https://airflow.apache.org/docs/",
    objective: "Author idempotent batch and streaming ETL pipelines.",
    exercise:
      "Build a partitioned daily ETL job that deduplicates late events into an analytics table.",
    criteria:
      "Re-running the same partition produces identical row counts with zero duplicates.",
  },
  mlops: {
    name: "MLOps & Model Serving",
    prereqs: ["ml", "docker"],
    hours: 14,
    aliases: /\b(?:mlops|mlflow|model\s+serving|feature\s+store|drift)\b/i,
    resource: "https://mlflow.org/docs/latest/index.html",
    objective: "Package, version and monitor machine learning services in production.",
    exercise:
      "Containerize a model inference endpoint with version tags and latency/drift logging.",
    criteria:
      "Model artifacts load deterministically by version and readiness probes gate traffic.",
  },
  docker: {
    name: "Docker & Kubernetes",
    prereqs: ["linux"],
    hours: 15,
    aliases:
      /\b(?:docker|kubernetes|k8s|containers?|helm|compose)\b/i,
    resource: "https://docs.docker.com/get-started/",
    objective: "Package multi-stage containers and orchestrate resilient deployments.",
    exercise:
      "Write a multi-stage Dockerfile and a Kubernetes Deployment with liveness and readiness probes.",
    criteria:
      "Image runs as a non-root user and rolling updates complete with zero dropped requests.",
  },
  cicd: {
    name: "CI/CD & Terraform",
    prereqs: ["git", "linux"],
    hours: 14,
    aliases:
      /\b(?:ci\/cd|jenkins|github\s+actions|terraform|ansible|iac|sre)\b/i,
    resource: "https://docs.github.com/en/actions",
    objective: "Automate testing, releases and reproducible infrastructure as code.",
    exercise:
      "Create a CI workflow that runs typechecks, unit tests and Terraform plan on pull requests.",
    criteria:
      "Failing checks block merges and remote state locking prevents concurrent drift.",
  },
  security: {
    name: "App & Network Security",
    prereqs: ["os_dcn", "linux"],
    hours: 16,
    aliases:
      /\b(?:cyber\s*security|ethical\s+hacking|owasp|penetration\s+testing|kali|soc|xss|csrf)\b/i,
    resource: "https://owasp.org/www-project-top-ten/",
    objective: "Identify and mitigate common web, API and network vulnerabilities.",
    exercise:
      "Audit an endpoint for broken access control, injection and missing rate limits.",
    criteria:
      "Unauthorized cross-tenant reads fail with 403 and parameterized queries block injection.",
  },
  nosql: {
    name: "NoSQL & Redis",
    prereqs: ["sql"],
    hours: 12,
    aliases:
      /\b(?:mongodb|redis|cassandra|dynamodb|pl\/sql|oracle\s+db|document\s+db)\b/i,
    resource: "https://www.mongodb.com/docs/manual/core/data-modeling-introduction/",
    objective: "Design document schemas, TTL indexes and cache patterns.",
    exercise:
      "Model a session store with TTL expiry and an atomic rate-limiter in MongoDB or Redis.",
    criteria:
      "Expired keys purge automatically and concurrent increments remain atomic.",
  },
  mobile: {
    name: "Mobile App Development",
    prereqs: ["ts"],
    hours: 16,
    aliases:
      /\b(?:flutter|react\s+native|kotlin|swift|android|ios|mobile\s+dev(?:elopment)?)\b/i,
    resource: "https://reactnative.dev/docs/getting-started",
    objective: "Build responsive, offline-friendly mobile screens and navigation.",
    exercise:
      "Build a two-screen list-to-detail app with persistent state and pull-to-refresh.",
    criteria:
      "Handles slow networks, empty states and back-navigation without losing scroll position.",
  },
  qa_auto: {
    name: "QA & E2E Automation",
    prereqs: ["testing", "api"],
    hours: 12,
    aliases:
      /\b(?:qa\s+automation|postman|etl\s+testing|e2e|test\s+automation|regression)\b/i,
    resource: "https://playwright.dev/docs/best-practices",
    objective: "Automate UI, API contract and data-pipeline regression suites.",
    exercise:
      "Write an automated API + UI journey verifying signup, error recovery and reload persistence.",
    criteria:
      "Zero fixed sleeps, deterministic test fixtures and clear failure diagnostics.",
  },
  uiux: {
    name: "UI/UX & Design Systems",
    prereqs: [],
    hours: 12,
    aliases:
      /\b(?:ui\/ux|figma|wirefram(?:e|ing)|prototyp(?:e|ing)|design\s+systems?|usability)\b/i,
    resource: "https://www.w3.org/WAI/WCAG22/quickref/",
    objective: "Design accessible flows, design tokens and responsive hierarchies.",
    exercise:
      "Create a reusable component token sheet with hover, focus, disabled and error states.",
    criteria:
      "Text contrast meets WCAG AA (4.5:1) and interactive states remain distinct without color alone.",
  },
  solidity: {
    name: "Solidity & Web3",
    prereqs: ["js", "security"],
    hours: 16,
    aliases:
      /\b(?:blockchain|web3|solidity|ethereum|smart\s+contracts?|evm)\b/i,
    resource: "https://docs.soliditylang.org/en/latest/security-considerations.html",
    objective: "Write gas-aware smart contracts guarded against reentrancy.",
    exercise:
      "Implement an escrow contract following checks-effects-interactions and test edge reverts.",
    criteria:
      "Reentrancy attack tests revert cleanly and events emit on every state transition.",
  },
  iot: {
    name: "IoT & Edge Computing",
    prereqs: ["linux", "os_dcn"],
    hours: 14,
    aliases:
      /\b(?:iot|internet\s+of\s+things|edge\s+computing|raspberry\s+pi|arduino|mqtt|embedded)\b/i,
    resource: "https://mqtt.org/getting-started/",
    objective: "Connect sensor nodes reliably to edge gateways and cloud brokers.",
    exercise:
      "Publish buffered telemetry over MQTT with QoS 1 and reconnect backoff on link drop.",
    criteria:
      "Offline readings buffer locally and flush in order once connectivity returns.",
  },
};

export function extract(text: string): string[] {
  return Object.keys(skills).filter((key) => skills[key].aliases.test(text));
}

export type CourseLink = { title: string; provider: string; url: string };

const extraCourses: Record<string, CourseLink[]> = {
  html: [
    {
      title: "Responsive Web Design",
      provider: "freeCodeCamp",
      url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
    },
  ],
  css: [
    {
      title: "Learn CSS",
      provider: "web.dev",
      url: "https://web.dev/learn/css/",
    },
  ],
  js: [
    {
      title: "JavaScript Algorithms & Data Structures",
      provider: "freeCodeCamp",
      url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/",
    },
  ],
  react: [
    {
      title: "Full Stack Open — React",
      provider: "University of Helsinki",
      url: "https://fullstackopen.com/en/part1",
    },
  ],
  ts: [
    {
      title: "TypeScript for JS Programmers",
      provider: "TypeScript",
      url: "https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html",
    },
  ],
  java: [
    {
      title: "Java Programming MOOC",
      provider: "University of Helsinki",
      url: "https://java-programming.mooc.fi/",
    },
  ],
  spring: [
    {
      title: "Spring Academy Free Courses",
      provider: "Spring",
      url: "https://spring.academy/courses",
    },
  ],
  sql: [
    {
      title: "SQLBolt Interactive Lessons",
      provider: "SQLBolt",
      url: "https://sqlbolt.com/",
    },
  ],
  python: [
    {
      title: "CS50's Introduction to Programming with Python",
      provider: "Harvard CS50",
      url: "https://cs50.harvard.edu/python/",
    },
  ],
  dsa: [
    {
      title: "NeetCode / DSA Practice Roadmap",
      provider: "NeetCode",
      url: "https://neetcode.io/roadmap",
    },
  ],
  sysdesign: [
    {
      title: "System Design Primer",
      provider: "GitHub Open Source",
      url: "https://github.com/donnemartin/system-design-primer",
    },
  ],
  linux: [
    {
      title: "Missing Semester of Your CS Education",
      provider: "MIT",
      url: "https://missing.csail.mit.edu/",
    },
  ],
  os_dcn: [
    {
      title: "Operating Systems: Three Easy Pieces",
      provider: "OSTEP",
      url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
    },
  ],
  ml: [
    {
      title: "Machine Learning Crash Course",
      provider: "Google",
      url: "https://developers.google.com/machine-learning/crash-course",
    },
  ],
  genai: [
    {
      title: "Prompt Engineering & Gemini Cookbook",
      provider: "Google AI",
      url: "https://ai.google.dev/gemini-api/docs/prompting-strategies",
    },
  ],
  dataeng: [
    {
      title: "Data Engineering Zoomcamp",
      provider: "DataTalksClub",
      url: "https://github.com/DataTalksClub/data-engineering-zoomcamp",
    },
  ],
  mlops: [
    {
      title: "MLOps Zoomcamp",
      provider: "DataTalksClub",
      url: "https://github.com/DataTalksClub/mlops-zoomcamp",
    },
  ],
  docker: [
    {
      title: "Kubernetes Basics Interactive Tutorial",
      provider: "Kubernetes",
      url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
    },
  ],
  cicd: [
    {
      title: "HashiCorp Terraform Tutorials",
      provider: "HashiCorp",
      url: "https://developer.hashicorp.com/terraform/tutorials",
    },
  ],
  security: [
    {
      title: "Web Security Academy",
      provider: "PortSwigger",
      url: "https://portswigger.net/web-security",
    },
  ],
  nosql: [
    {
      title: "MongoDB University Free Courses",
      provider: "MongoDB",
      url: "https://learn.mongodb.com/",
    },
  ],
  mobile: [
    {
      title: "Android & Kotlin Basics",
      provider: "Google",
      url: "https://developer.android.com/courses",
    },
  ],
  qa_auto: [
    {
      title: "Test Automation University",
      provider: "Applitools",
      url: "https://testautomationu.applitools.com/",
    },
  ],
  uiux: [
    {
      title: "Figma Design Basics",
      provider: "Figma",
      url: "https://help.figma.com/hc/en-us/sections/4405269443991-Figma-for-Beginners",
    },
  ],
  solidity: [
    {
      title: "CryptoZombies Solidity Course",
      provider: "CryptoZombies",
      url: "https://cryptozombies.io/",
    },
  ],
  iot: [
    {
      title: "Introduction to IoT",
      provider: "Microsoft Learn",
      url: "https://learn.microsoft.com/en-us/training/paths/iot-fundamentals/",
    },
  ],
};

export function coursesFor(skillKey: string): CourseLink[] {
  const s = skills[skillKey];
  if (!s) return [];
  return [
    { title: "Official guide: " + s.name, provider: "Docs", url: s.resource },
    ...(extraCourses[skillKey] ?? []),
  ];
}
