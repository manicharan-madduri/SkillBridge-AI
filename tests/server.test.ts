import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { sample } from "../lib/engine";
import { generate, guidance } from "../lib/server/gemini";
import { profileInput, signupInput } from "../lib/server/input";
import { secureHost } from "../lib/server/http";

const endpoint = "http://localhost:3000";
const jsonHeaders = {
  "Content-Type": "application/json",
  origin: endpoint,
  host: "localhost:3000",
};
const request = (body: unknown, origin = endpoint) =>
  new NextRequest(endpoint + "/api/analyze", {
    method: "POST",
    headers: { ...jsonHeaders, origin },
    body: JSON.stringify(body),
  });
const valid = {
  analysis: "Focus on SQL before the reporting task.",
  priorities: ["Practice constraints."],
  weekly: ["Week 1: implement constraints."],
  exercises: ["Reject a duplicate booking."],
  projects: ["Booking ledger"],
  objectives: ["Two tests pass."],
};
function mockAnswer(value: unknown) {
  return Response.json({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(value) }] },
      },
    ],
  });
}
const profile = sample();

test("only known skills, questions and response choices can enter a profile", () => {
  assert.ok(profileInput.safeParse(profile).success);
  for (const edit of [
    { owner: "somebody" },
    { done: ["java", "java"] },
    { declared: { fake: 1 } },
    { declared: { sql: 4 } },
    { hours: -1 },
    { career: "other" },
    { answers: [{ id: "unknown", choice: 1, at: 0 }] },
    { answers: [{ id: "java1", choice: 500, at: 0 }] },
  ])
    assert.equal(
      profileInput.safeParse({ ...profile, ...edit }).success,
      false,
    );
  assert.equal(
    signupInput.safeParse({
      name: "Ada",
      email: "ada@example.org",
      password: "short",
    }).success,
    false,
  );
});

test("cross-origin, oversize, malformed and missing-key requests fail safely", async () => {
  delete process.env.GEMINI_API_KEY;
  assert.equal(
    (await guidance(request({ profile }, "https://example.org"))).status,
    403,
  );
  assert.equal(
    (await guidance(request({ text: "x".repeat(200000) }))).status,
    413,
  );
  assert.equal(
    (await guidance(request({ text: "x".repeat(8001) }))).status,
    400,
  );
  assert.equal((await guidance(request({ text: "x", profile }))).status, 400);
  assert.equal((await guidance(request({ profile }))).status, 503);
  assert.equal(secureHost(request({})), false);
  assert.equal(
    secureHost(
      new NextRequest("https://demo.example.org", {
        headers: { host: "demo.example.org" },
      }),
    ),
    true,
  );
});

test("Gemini HTTP adapter with a mock provider", async (t) => {
  process.env.GEMINI_API_KEY = "unit-test-token";
  process.env.GEMINI_MODEL = "gemini-3.1-flash-lite";
  await t.test(
    "valid guidance, minimal payload and no personal identity in model input",
    async () => {
      let requestBody = "";
      const value = await generate({ profile }, async (url, init) => {
        requestBody = String(init?.body);
        assert.equal(String(url).includes("unit-test-token"), false);
        assert.equal(
          new Headers(init?.headers).get("x-goog-api-key"),
          "unit-test-token",
        );
        return mockAnswer(valid);
      });
      assert.deepEqual(value, valid);
      assert.ok(requestBody.includes("competencies"));
      assert.ok(!requestBody.includes(profile.name));
      assert.ok(!requestBody.includes("answers"));
    },
  );
  await t.test(
    "skill-focused guidance targets the selected skill without leaking identity",
    async () => {
      let requestBody = "";
      const value = await generate(
        { profile, skill: "spring" },
        async (_, init) => {
          requestBody = String(init?.body);
          return mockAnswer(valid);
        },
      );
      assert.deepEqual(value, valid);
      assert.ok(requestBody.includes("focusSkill"));
      assert.ok(requestBody.includes("Spring Boot"));
      assert.ok(!requestBody.includes(profile.name));
      assert.ok(!requestBody.includes("answers"));
    },
  );
  await t.test(
    "resume returns only deduplicated recognized skill keys",
    async () => {
      const text = "Implemented SQL and Java.";
      assert.deepEqual(
        await generate({ text }, async () =>
          mockAnswer({ skills: ["java", "java", "sql"] }),
        ),
        { skills: ["java", "sql"] },
      );
      await assert.rejects(
        generate({ text }, async () => mockAnswer({ skills: ["unsupported"] })),
        { status: 502 },
      );
    },
  );
  await t.test(
    "jd extraction and mock interview validate payloads without leaking identity",
    async () => {
      assert.deepEqual(
        await generate({ jd: "Need Java, Spring Boot, and SQL" }, async () =>
          mockAnswer({
            title: "Backend Engineer",
            skills: ["java", "spring", "java", "sql"],
          }),
        ),
        { title: "Backend Engineer", skills: ["java", "spring", "sql"] },
      );
      let interviewBody = "";
      const turn = await generate(
        {
          interview: {
            profile,
            focusSkill: "sql",
            turn: {
              question: "How do LEFT JOIN and COUNT interact?",
              answer: "Count a non-null right-table primary key.",
            },
          },
        },
        async (_, init) => {
          interviewBody = String(init?.body);
          return mockAnswer({
            targetSkill: "sql",
            nextQuestion: "When would you add a composite index?",
            verdict: "Strong",
            strengths: "Correctly identified nullable right-side rows.",
            missing: "Mentioned grouping behavior briefly.",
            takeaway: "Use COUNT(right.id) on outer joins.",
          });
        },
      );
      assert.ok("verdict" in turn && "targetSkill" in turn);
      assert.equal(turn.verdict, "Strong");
      assert.equal(turn.targetSkill, "sql");
      assert.ok(!interviewBody.includes(profile.name));
      assert.ok(!interviewBody.includes('"answers"'));
    },
  );
  await t.test(
    "reject malformed, truncated and score-bearing results and upstream errors",
    async () => {
      for (const response of [
        mockAnswer({ ...valid, readiness: 100 }),
        mockAnswer({ analysis: "Incomplete" }),
        new Response("bad"),
        new Response("throttled", { status: 429 }),
        Response.json({ candidates: [{ finishReason: "MAX_TOKENS" }] }),
      ])
        await assert.rejects(
          generate({ profile }, async () => response),
          { status: 502 },
        );
    },
  );
  await t.test("abort a pending call at its deadline", async () => {
    await assert.rejects(
      generate(
        { profile },
        async (_, init) =>
          new Promise<Response>((resolve, reject) => {
            const timer = setTimeout(() => resolve(mockAnswer(valid)), 200);
            init?.signal?.addEventListener("abort", () => {
              clearTimeout(timer);
              reject(new Error());
            });
          }),
        10,
      ),
      { status: 504 },
    );
  });
  delete process.env.GEMINI_API_KEY;
});
