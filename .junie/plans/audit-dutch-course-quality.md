---
sessionId: session-261206-222819-116m
---

# Outcome

Deliver a **whole-course audit**, a ranked repair list, and two playable before-and-after examples. Use Busuu as a bar for practical learning, not as a source to copy or a claim of equivalent outcomes. The learner-facing test is: **Can I understand what someone wants, respond in natural Dutch, and do it again when one detail changes?**

Cover every published chapter, mission, capstone, and article challenge. Check supporting vocabulary, idioms, and word families where lessons rely on them. This release does not rewrite the full catalog, commission recordings, or change the lesson player.

# Audit and design

**Deliverable:** Add `docs/course-quality-audit.md`. Give each chapter slug and article ID a row with its level, can-do goal, and findings on four dimensions: realistic interaction, fair feedback, progression, and listening for meaning. Mark each dimension *demonstrated*, *partial*, *missing*, or *not applicable* with a reason. A reading task need not contain audio; the question is whether its level offers enough listening elsewhere.

**Evidence:** Use `app/data/chapters.ts` and `app/data/articles.ts` as the inventory. Cite exercise IDs and an example of what the learner sees or submits. Trace representative high-risk answers through `evaluateResponse`; a skill tag alone is not evidence of learning. Map where capabilities are introduced, practised, and later used without the model. Check Dutch accuracy, register, prompt clarity, and the fit between articles and their linked lessons. For example, `introduceer-jezelf` promises name, home, and occupation, but its final prompt asks only for name and home; its linked reading is about the weather.

**Prioritization:** Rank misleading Dutch, valid answers marked wrong, and incorrect mastery credit above missing enrichment. For each priority repair, give the affected lessons, learner impact, proposed fix, and observable acceptance example. Separate content fixes from player limitations and questions requiring a Dutch-as-a-second-language (NT2) reviewer.

**Worked examples:** Revise the A1 introduction and B1 opinions chapters in `app/data/chapters.ts`, retaining chapter slugs and existing exercise IDs where their purpose remains unchanged. Follow the café pattern in `docs/lesson-quality.md`, not a single script for every level. At A1, meet a new colleague, listen for what they do, and introduce yourself to a different person. At B1, hear a colleague’s preference, identify their reason, then respond to a changed proposal with your own reason. Reuse `ListeningLadder.vue` and the existing feedback contracts; do not grade opinions or personal facts by keyword. Link the rubric from `docs/lesson-quality.md` and retain its NT2 review caveat.

# Acceptance checks

- Reconcile audit rows against the exported chapter and article IDs; report coverage by level and distinguish untested judgments from verified behavior.
- For both rewrites, extend `app/data/__tests__/chapters.test.ts` using the café cases as precedent. Verify natural alternatives for bounded tasks, targeted feedback on meaning-changing mistakes, and model-based self-check without mastery credit for open responses.
- Check that each listening question has an answer supported by the spoken dialogue but not disclosed by the prompt, and that the final situation requires adapting rather than copying. Record the original weakness and the changed exercise IDs side by side.
- Report structural and grading results separately from linguistic judgments. Passing Vitest does not certify CEFR alignment, native naturalness, or parity with Busuu.

# Delivery Steps

### ✓ Step 1: Map course coverage and progression
The audit accounts for every published chapter and article and shows where each level builds toward independent use.
- Inventory the exports in `chapters.ts` and `articles.ts` by stable ID and level.
- Record stated capabilities, linked practice, listening opportunities, later reuse, and capstone demands.
- Reconcile counts and flag missing prerequisites or goals never assessed.

### ✓ Step 2: Publish evidence and rank repairs
The audit identifies which defects to fix first and how to tell when each is fixed.
- Apply the four quality dimensions, citing prompts, model replies, and exercise IDs.
- Probe representative grading cases with valid paraphrases and meaning-changing near misses.
- Rank findings by severity and reach; flag uncertain Dutch and issues that cannot be repaired through content alone.

### ✓ Step 3: Demonstrate an A1 introduction that transfers
The A1 learner understands a colleague’s introduction and can give their own in a new encounter.
- Align the dialogue, listening question, guided replies, and final task with the name, home, and occupation goal.
- Supply natural models and feedback that distinguishes a missing detail from a differently phrased answer.
- Add bounded-answer and open-response cases to `chapters.test.ts`.

### ✓ Step 4: Demonstrate B1 reasoning in conversation
The B1 learner can identify someone’s reason and respond to a changed proposal rather than repeat a sentence frame.
- Rewrite the opinions example around a plausible exchange, an audio-first comprehension prompt, and an independent response.
- Verify that grading does not require agreement with the model speaker; run the relevant Vitest suites.
- Document both before-and-after examples, the remaining backlog, and the items needing NT2 review.