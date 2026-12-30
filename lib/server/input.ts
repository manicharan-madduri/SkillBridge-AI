import { z } from "zod";
import { questions, skills } from "../engine";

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
  career: z.enum(["java", "front", "full"]),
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
export const accountInput = z.strictObject({ profile: profileInput });
export const aiInput = z.union([
  z.strictObject({
    profile: profileInput,
    skill: skill.optional(),
  }),
  z.strictObject({ text: z.string().trim().min(1).max(8000) }),
]);
export const extracted = z.strictObject({
  skills: z.array(skill).max(Object.keys(skills).length),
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
