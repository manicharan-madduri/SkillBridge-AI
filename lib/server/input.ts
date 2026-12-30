import { z } from "zod";
import { careers, questions, skills, type Career } from "../engine";

const skill = z.enum(Object.keys(skills) as [string, ...string[]]);
const knownQuestions = new Map(questions.map((q) => [q.id, q]));
const answer = z
  .strictObject({
    id: z.string().max(100),
    choice: z.number().int().min(-1),
    at: z.number().int().min(0).max(8640000000000000),
  })
  .refine(({ id, choice }) => {
    const q = knownQuestions.get(id);
    return !!q && choice < q.options.length;
  });

const name = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .regex(/^[^\p{Cc}\p{Cf}]+$/u);
export const profileInput = z.strictObject({
  name: z.union([name, z.literal("")]),
  career: z.enum(Object.keys(careers) as [Career, ...Career[]]),
  declared: z.record(
    z.string().refine((key) => Object.hasOwn(skills, key)),
    z.number().int().min(1).max(3),
  ),
  hours: z.number().int().min(1).max(80),
  answers: z.array(answer).max(2000),
  done: z
    .array(skill)
    .max(Object.keys(skills).length)
    .refine((keys) => new Set(keys).size === keys.length),
});

export const loginInput = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z
    .string()
    .min(10)
    .max(128)
    .refine((s) => s.trim().length > 0),
});
export const signupInput = loginInput.extend({
  name,
  profile: profileInput.optional(),
});
const interviewTurn = z.strictObject({
  question: z.string().trim().min(1).max(600),
  answer: z.string().trim().min(1).max(1500),
});
export const interviewRequest = z.strictObject({
  profile: profileInput,
  focusSkill: skill.optional(),
  turn: interviewTurn.optional(),
  asked: z.array(z.string().trim().min(1).max(600)).max(12).optional(),
});

export const accountInput = z.strictObject({ profile: profileInput });
export const aiInput = z.union([
  z.strictObject({
    profile: profileInput,
    skill: skill.optional(),
  }),
  z.strictObject({ text: z.string().trim().min(1).max(8000) }),
  z.strictObject({ jd: z.string().trim().min(1).max(8000) }),
  z.strictObject({ interview: interviewRequest }),
]);
export const extracted = z.strictObject({
  skills: z.array(skill).max(Object.keys(skills).length),
});
export const extractedJd = z.strictObject({
  title: z.string().trim().min(1).max(120),
  skills: z.array(skill).max(Object.keys(skills).length),
});
export const interviewResult = z.strictObject({
  targetSkill: skill,
  nextQuestion: z.string().trim().min(1).max(600),
  verdict: z.enum(["Strong", "Developing", "Needs work"]).optional(),
  strengths: z.string().trim().min(1).max(400).optional(),
  missing: z.string().trim().min(1).max(400).optional(),
  takeaway: z.string().trim().min(1).max(400).optional(),
});
const points = z.array(z.string().trim().min(1).max(500)).min(1).max(6);
export const recommendations = z.strictObject({
  analysis: z.string().trim().min(1).max(1200),
  priorities: points,
  weekly: points,
  exercises: points,
  projects: points,
  objectives: points,
});
