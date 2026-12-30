export type Career = "java" | "front" | "full";
export const careers: Record<Career, string> = {
  java: "Java Backend Developer",
  front: "Frontend Developer",
  full: "Full-Stack Developer",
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
};

export function extract(text: string): string[] {
  return Object.keys(skills).filter((key) => skills[key].aliases.test(text));
}
