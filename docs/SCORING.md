# How SkillBridge estimates readiness

The score summarizes responses to a short practice assessment. Use it to decide what to study next. It is neither a certification nor a predicted chance of employment. The question bank, targets, priors and workload estimates are editorial choices for this demonstration. They have not been fitted to a learner population.

## Evidence and question selection

- The bank contains 33 original questions across 11 skills, with foundation, applied and advanced questions for each skill. All have four options and an explanation. The response index is zero-based. An explicit “I don't know” is recorded as −1 and supplies the same negative evidence as an incorrect choice.
- A declaration affects question selection only. The local text matcher looks for a small vocabulary of skill names and aliases, including tools associated with a skill. For example, a PostgreSQL mention suggests SQL. Students should review all suggestions because keywords alone cannot establish proficiency.
- Each six-item round stays within the selected career. The rank favors weighted knowledge gaps, role importance, declarations and recent practice on incomplete competencies. The first probe seeks a harder item after a correct answer or an easier item after a miss when that level exists. Later probes balance difficulty progression with topic breadth. Current-round repeats are excluded. Across rounds, previously seen items receive a penalty weighted by recency.
- Evidence is attached to a skill through a stable question ID. Changing careers recomputes the weighted result using the same answers. A skill absent from a career can reappear with its old evidence when switching back. There is no time decay.
- Answer keys ship with the browser application to allow local grading. This is a practice tool. Repeated exposure, selective self-reporting and local changes to a profile can affect results. There is no proctoring.

## Bayesian Knowledge Tracing

Each skill has a separate hidden binary state. Its current knowledge probability is p. The default prior is 0.36, slip s is 0.10, guess g is 0.25 and learn t is 0.08. All four can be overridden for sensitivity tests in the engine. A uniform guess probability approximates random selection from four options. The other values are illustrative.

For each response, update only the associated skill in submission order. The correct-response and incorrect-response posteriors are

```
p_correct   = p(1 − s) / [p(1 − s) + (1 − p)g]
p_incorrect = ps       / [ps       + (1 − p)(1 − g)]
```

Every submitted response is followed by an explanation. When a learner practices that skill again, the previous feedback represents one learning opportunity. Apply the transition below to the prior posterior immediately before grading that next response. This convention leaves the latest displayed estimate grounded in the latest observation. The first response has no transition. Opening a dashboard, changing careers and checking off an exercise never trigger learning credit.

```
p_next = p_posterior + (1 − p_posterior)t
```

Calculations use full floating-point precision until the skill estimate is rounded for display. Probabilities are bounded to [0,1], nonfinite model parameters fall back to defaults and a zero likelihood denominator leaves the prior unchanged. The model assumes conditional independence, a common slip and guess rate across difficulties and no forgetting. These assumptions can overstate confidence after repeated or memorized responses.

## Readiness and assessment coverage

Each career sets a target T and a weight W for each relevant skill. See [the career definitions](../lib/skills.ts) for the exact tuples in **weight, target** order. Weights sum to 100 for every career. A skill with no observations has a null estimate. Its prior never contributes to readiness.

```
S = round(100 × current posterior)
credit = W × min(S / T, 1) for assessed skills, 0 otherwise
readiness = round(sum of credit across the career)
coverage = round(100 × assessed skill count / required skill count)
priority = W − credit
```

For example, in Full-Stack Developer, JavaScript has weight 15 and target 80. One correct answer from the default prior gives 0.324 / 0.484, displayed as 67%. With no other answers, readiness rounds to 13% and coverage is 10%. A second correct JavaScript answer after feedback raises the display to 89%. Its contribution caps at 15 points. Coverage stays at 10%. A miss can leave a small positive estimate because the model allows a knowledgeable learner to slip.

The score cannot distinguish an untested skill from a confirmed deficit on its own. Always look at coverage and the unassessed labels alongside readiness. One or two observations are weak evidence even when they meet a target.

## Workload, projects and activity

1. Sort skills by descending weighted shortfall. Visit prerequisites before each gap and include a skill once. Keep previously checked steps visible for the selected career.
2. Multiply the curated base hours by the unmet share of that skill target. Use at least 25% of base effort for a retained review and round up to whole hours. These times describe practice exercises, with no guarantee of reaching proficiency.
3. Allocate hours sequentially from week one using the weekly budget. A step can span weeks. Checking an activity leaves the original week allocation intact while reducing remaining hours. New evidence, a changed career or a different time budget regenerates the schedule.
4. Choose two role-specific project briefs and add implementation objectives for their highest-priority gaps. If all targets have evidence at or above target, recommend consolidation using high-weight skills.

The deterministic engine never calls Gemini. Optional text recommendations cannot revise these scores. The sample profile uses the same question IDs, grading rules and scheduler as any other learner. Its responses are illustrative.

## Reproduce

Run `node --import tsx --test tests/engine.test.ts` after dependency installation. The tests cover the question bank, evidence boundaries, opening adaptation, repeated rounds, career changes, project targeting, roadmap order, progress and local extraction.

