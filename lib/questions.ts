export type Question = {
  id: string;
  skill: string;
  prompt: string;
  code?: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty: number;
};

function item(skill: string, difficulty: number, prompt: string, options: [string, string, string, string], correct: number, explanation: string, code?: string): Question {
  return { id: skill + difficulty, skill, difficulty, prompt, options, correct, explanation, ...(code ? { code } : {}) };
}

export const questions: Question[] = [
  item("html", 1, "Which element gives a keyboard user a native action to open a dialog?",
    ["<div>", "<button type=\"button\">", "<span>", "<section>"], 1,
    "A native button receives focus and supports Enter and Space without extra key handlers."),
  item("html", 2, "Clicking the label does not focus this field. What is the smallest fix?",
    ["Set for=\"email\"", "Set name=\"mail\"", "Set type=\"email\"", "Add a placeholder"], 0,
    "An explicit label references a control by its id. The name identifies submitted form data.",
    '<label for="mail">Email</label>\n<input id="email" name="address">'),
  item("html", 3, "Which values are included in the native form submission?",
    ["a=1 and b=2", "b=2 only", "a=1 only", "Neither value"], 2,
    "Read-only text fields still submit their values. Disabled controls are omitted.",
    '<form>\n  <input name="a" value="1" readonly>\n  <input name="b" value="2" disabled>\n  <button>Send</button>\n</form>'),

  item("css", 1, "Which declaration turns the direct children of a container into grid items?",
    ["position: grid", "display: block", "flex-flow: row", "display: grid"], 3,
    "Setting display to grid creates a grid formatting context for the children."),
  item("css", 2, "What is this block’s total border-box width in a wide parent?",
    ["200px", "224px", "228px", "214px"], 2,
    "The content is 200px wide. Both sides add 12px of padding and 2px of border each.",
    ".panel { box-sizing: content-box; width: 200px; padding: 12px; border: 2px solid; }"),
  item("css", 3, "A long unbroken token forces the second grid track wider than the available space. Which track definition explicitly permits a zero minimum?",
    ["240px auto", "240px minmax(0, 1fr)", "240px max-content", "240px min-content"], 1,
    "A bare 1fr has an automatic minimum. A zero minimum permits shrinking the track. Handle wrapping or overflow on the content separately.",
    ".page { display: grid; grid-template-columns: 240px 1fr; }"),

  item("js", 1, "What value does this expression return?",
    ["[4, 6]", "[2, 3]", "[2, 4, 6]", "10"], 0,
    "filter keeps the values above 1. map then doubles each remaining value.",
    "[1, 2, 3].filter(n => n > 1).map(n => n * 2)"),
  item("js", 2, "In a browser, which letters appear in order?",
    ["A B C", "B A C", "A C B", "C B A"], 2,
    "The promise handler waits in the microtask queue until the current synchronous code finishes.",
    'console.log("A");\nPromise.resolve().then(() => console.log("B"));\nconsole.log("C");'),
  item("js", 3, "save returns a promise per row. Which replacement waits for every write to succeed and propagates a rejection?",
    ["await rows.map(save)", "return rows.forEach(save)", "await Promise.resolve(rows.map(r => save(r)))", "await Promise.all(rows.map(r => save(r)))"], 3,
    "forEach discards callback return values. Promise.all observes each mapped promise and rejects when a write fails.",
    "async function persist(rows) {\n  await rows.forEach(async row => save(row));\n}"),

  item("react", 1, "Two sibling selectors must always show the same selected course. Where is the simplest place to hold their shared state?",
    ["Separate state inside each selector", "Their nearest common parent", "A new variable in each render", "A key on each selector"], 1,
    "The parent can pass the value and change handler to both selectors, keeping one source of truth."),
  item("react", 2, "After this single click, what count appears in the next render?",
    ["0", "2", "3", "1"], 3,
    "Both calls read the same snapshot and enqueue 1. Use two functional updates to increment twice.",
    "const [count, setCount] = useState(0);\nfunction onClick() {\n  setCount(count + 1);\n  setCount(count + 1);\n}"),
  item("react", 3, "After sorting, unsaved text in a row appears beside another student. Each Row stores draft text in local state. Which fix keeps the draft with its owner?",
    ["Use student.id as the stable key", "Generate a new random key on each render", "Remove all keys", "Wrap Row in React.memo and keep index keys"], 0,
    "React tracks children by key and type. An index names the position, so its state can follow the position after sorting.",
    "students.map((student, i) => <Row key={i} student={student} />)"),

  item("ts", 1, "With strict null checking, which test safely permits value.toUpperCase() inside its true branch?",
    ["typeof value === 'object'", "value === undefined", "typeof value === 'string'", "value !== ''"], 2,
    "The typeof check narrows this union to string, including an empty string.",
    "declare const value: string | undefined;"),
  item("ts", 2, "Which test narrows result to the variant that has data?",
    ["result.kind === 'ok'", "typeof result === 'object'", "result !== null", "'kind' in result"], 0,
    "The literal kind distinguishes members of the union. Both variants are objects with a kind.",
    'type Result = { kind: "ok"; data: string } | { kind: "error"; message: string };\ndeclare const result: Result;'),
  item("ts", 3, "What type belongs on remaining so the compiler flags a newly added unhandled case?",
    ["unknown", "string", "any", "never"], 3,
    "A fully narrowed union leaves no possible values. A new unhandled member cannot be assigned to never.",
    'function code(x: "a" | "b") {\n  switch (x) {\n    case "a": return 1;\n    case "b": return 2;\n    default: const remaining: /* type */ = x;\n  }\n}'),

  item("git", 1, "Which command stages just the change to the tracked file notes.md for a normal commit?",
    ["git fetch", "git status", "git add notes.md", "git log notes.md"], 2,
    "git add copies the current file content to the index, which is used by a normal commit."),
  item("git", 2, "You are on main and want to bring the local branch catalog into it. Which command does that directly?",
    ["git switch catalog", "git merge catalog", "git branch catalog", "git fetch origin"], 1,
    "merge integrates the named branch into the current branch. Switching would only change your working branch."),
  item("git", 3, "The team wants to undo a single published, non-merge commit while preserving shared history. Which operation creates a new inverse commit?",
    ["git revert <commit>", "git show <commit>", "git diff <commit>", "git branch fix <commit>"], 0,
    "revert records the inverse change as a new commit so collaborators retain the existing history."),

  item("api", 1, "A client needs a read-only representation of a course. Which HTTP method requests its body without intending a state change?",
    ["DELETE", "PATCH", "POST", "GET"], 3,
    "GET retrieves a representation and is defined as a safe method."),
  item("api", 2, "A POST finishes creating a new booking. Which status explicitly communicates resource creation?",
    ["202 Accepted", "201 Created", "204 No Content", "304 Not Modified"], 1,
    "201 signals that creation completed. A Location header can identify the new booking. 202 leaves completion pending."),
  item("api", 3, "A DELETE succeeds, but the response is lost. Retrying returns 404 because the record is gone. How does this fit HTTP idempotence?",
    ["It violates idempotence because status codes differ", "DELETE is a safe read", "It is consistent because the intended final state is unchanged", "It is valid only if the retry creates a replacement"], 2,
    "Idempotence concerns the intended effect on the server. Both executions leave the record absent."),

  item("java", 1, "Which standard Java collection provides unique student IDs without requiring sorted order?",
    ["HashSet<String>", "ArrayList<String>", "LinkedList<String>", "ArrayDeque<String>"], 0,
    "HashSet uses equality and hashing to keep at most one copy of each value."),
  item("java", 2, "What does this Java snippet print?",
    ["2:3", "1:2", "2:2", "1:3"], 3,
    "A map stores one value per key. The second put replaces 2 with 3.",
    'Map<String,Integer> counts = new HashMap<>();\ncounts.put("lab", 2);\ncounts.put("lab", 3);\nSystem.out.println(counts.size() + ":" + counts.get("lab"));'),
  item("java", 3, "Two distinct ID instances compare equal by value but sometimes fail a HashMap lookup. The class overrides equals only. Which contract should the implementation enforce?",
    ["All objects must have unique hash codes", "Equal objects must have equal hash codes", "All keys must implement Comparable", "Equality must compare object identity"], 1,
    "Override hashCode using the same stable value fields as equals so equal keys reach the same bucket."),

  item("sql", 1, "Which clause filters individual registrations by date before grouping them by course?",
    ["ORDER BY", "HAVING", "WHERE", "LIMIT"], 2,
    "WHERE filters input rows. HAVING filters groups after aggregation."),
  item("sql", 2, "Which join preserves courses that have zero registrations?",
    ["courses LEFT JOIN registrations ON courses.id = registrations.course_id", "courses INNER JOIN registrations ON courses.id = registrations.course_id", "courses CROSS JOIN registrations", "courses RIGHT JOIN registrations ON courses.id = registrations.course_id"], 0,
    "A left join retains each course and supplies null registration columns when there is no match."),
  item("sql", 3, "A course has no registrations but this report counts one. The registration primary key is r.id. Which aggregate fixes the result?",
    ["COUNT(c.id)", "SUM(1)", "COUNT(*) + 1", "COUNT(r.id)"], 3,
    "The left join produces a row with null registration fields. Counting a non-nullable key from the right table skips that row.",
    "SELECT c.id, COUNT(*)\nFROM courses c LEFT JOIN registrations r ON r.course_id = c.id\nGROUP BY c.id;"),

  item("spring", 1, "Which Spring annotation combines a controller with response-body semantics for its handler methods?",
    ["@Service", "@RestController", "@Configuration", "@Repository"], 1,
    "@RestController combines @Controller and @ResponseBody, allowing return values to be serialized into HTTP responses."),
  item("spring", 2, "Which parameter annotation binds id from the path segment in GET /events/42?",
    ["@RequestBody", "@RequestParam(\"id\")", "@PathVariable(\"id\")", "@RequestHeader(\"id\")"], 2,
    "@PathVariable binds the URI template variable. A query parameter would be supplied after a question mark.",
    '@GetMapping("/events/{id}")\nEvent find(/* annotation */ long id) { return events.find(id); }'),
  item("spring", 3, "Two Spring beans implement EventStore and neither has priority. Which change explicitly selects the bean named archiveStore at this injection point?",
    ["Annotate the parameter with @Qualifier(\"archiveStore\")", "Add @Autowired to the constructor alone", "Make the field static", "Add @RequestBody to the parameter"], 0,
    "A qualifier narrows the candidates for that dependency. Constructor injection by type alone remains ambiguous here.",
    "EventService(EventStore store) { this.store = store; }"),

  item("testing", 1, "A course permits at most 30 students. Which counts most directly test the boundary for accepting one additional student?",
    ["0 and 1", "1 and 15", "10 and 20", "29 and 30"], 3,
    "At 29 the next student fits. At 30 the next student exceeds capacity. The adjacent cases catch off-by-one errors."),
  item("testing", 2, "A test passes only when the previous test created a course. Which change makes it independent?",
    ["Always run the previous test first", "Create a fresh fixture for each test and clean it up", "Increase the timeout", "Disable assertions on the course"], 1,
    "An isolated fixture gives the test known inputs, so test order no longer determines success."),
  item("testing", 3, "A browser test waits one second, then checks a status that appears after a variable network delay. Which replacement both waits for and verifies the desired outcome in Playwright?",
    ["await page.waitForTimeout(3000)", "await status.isVisible()", "await expect(status).toHaveText('Saved')", "expect(status).toBeDefined()"], 2,
    "The web assertion retries until the status has the expected text or times out. An existing locator alone says nothing about its text."),
];

