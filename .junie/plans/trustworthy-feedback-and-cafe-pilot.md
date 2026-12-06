---
sessionId: session-261206-214420-155p
---

# Requirements

**Fix the feedback learners rely on, then make one A1 lesson worth copying.** Start with `koffie-bestellen`: it promises ordering a drink, asking the price, and paying, but currently ends after ordering.

- **Honest progress:** distinguish encountering an item, practising it, and recalling it successfully. Repeated failures must never establish mastery. Learners can finish open practice without the app pretending to have graded it.
- **Reliable sessions:** show corrections against the submitted sentence. Resume safely after lesson edits, preserve attempt history, and reflect completion or restart without a reload.
- **A reference lesson:** teach all three café goals through a plausible exchange, accept natural alternatives, and end with an unrehearsed follow-up. Correct the specific misleading rules and examples identified elsewhere in the review.
- **Scope limit:** no curriculum-wide rewrite, paid AI grader, or model switch in this release. Use the reference lesson to judge whether broader changes are worth the cost.

# Technical Design

### One decision for feedback and progress
As selected, the **evaluator decides** what an answer demonstrates. Extend `Feedback` in `app/types/learning.ts` with optional evidence identifying the skills and items actually verified; absent evidence earns no mastery credit. Keep `outcome` for interaction flow. `useChapterSession.submit` stores the decision on the attempt; `useLearnerMemory.record` logs practice but awards mastery credit only for verified success. Do not infer successful recall from historical aggregate points; preserve them as legacy practice data.

```mermaid
graph LR
  C[Chapter exercise] --> E[Response evaluator]
  E --> S[Chapter session]
  S --> F[Feedback view]
  S --> M[Learner memory]
  S --> P[Saved attempt and position]
```

### File and behavior changes
- **Grading:** in `app/utils/evaluateFallback.ts` and `evaluateGuidedExercise.ts`, replace length, chance, and keyword-only verdicts for open work with observations, model answers, and a self-check. A transcript match says nothing about pronunciation or rhythm. Audit callers of `useLearnerMemory.record` so no alternate path awards credit by default. In `evaluationHelpers.ts`, constrain pragmatic corrections to contexts where they apply.
- **Persistence and display:** extend `PersistedSession` with stable stage/exercise IDs. In `app/composables/useChapterSession.ts`, prefer matching IDs, accept valid legacy indexes, otherwise resume at a valid exercise; leave attempts and completed sessions intact. Keep `useChapterCompletion.ts` synchronized on finish/reset. In `app/pages/chapter/[slug].vue`, pass the relevant saved `Attempt.answer` to `TeacherRedline`, not the cleared textbox.
- **Exercise contracts:** start narrowing the broad `Exercise` type with listening cloze, where missing answers can currently pass. Require valid gap data at authoring time and exact answer cardinality at grading time. Extend the existing curriculum checks in `app/data/__tests__/chapters.test.ts` rather than converting every exercise kind at once.
- **Lesson and editorial changes:** revise `coffeeChapter` in `app/data/chapters.ts`, retaining existing IDs where the task remains equivalent. Use prompt-specific accepted variants for constrained tasks; unfamiliar open wording gets a self-check, not an automatic rejection. In the same data file, qualify the `geen` and infinitive-fronting rules and correct the recipient label. Fix the decision word family in `wordFamilies.ts`, the BRP compound in `articles.ts`, and the circular icebreaker definition in `idioms.ts`.
- **Reusable authoring brief:** add `docs/lesson-quality.md` with the café goals, register, accepted variants, instructive mistakes, and transfer task. Invite an NT2 teacher to review the pilot before treating it as a standard. If comparing models later, use the same brief and blind rubric; compare valid answers rejected, errors missed, and editing time, not output length.

# Testing

| Regression scenario | Expected result |
|---|---|
| Record 41 failed production attempts on a fresh word, then a verified success | Failures remain visible but never establish mastery; only the verified item gains recall credit. |
| Submit unrelated personal prose, a contradictory keyword-rich summary, or a matching shadowing transcript | Repeated runs give consistent feedback; no unsupported semantic or rhythm claims. |
| Submit empty, short, extra, and complete listening-cloze answer lists | Only a complete set of correct answers passes. Run data checks on shipped chapters as well as synthetic invalid examples. |
| Submit a sentence with one error, then clear the input | The correction still shows the original sentence and the change. |
| Load an index-only save, reorder or remove its exercise, then finish and restart | The chapter remains usable; history survives recovery; the completion indicator updates immediately on finish/reset. |
| Try `Een koffie, graag` and `Mag ik een koffie?` for a plain coffee order, then an unrelated sentence containing `graag` | Both orders earn credit; the unrelated sentence does not. Neither plain order satisfies a prompt that explicitly requires milk. |
| Run `Ik ben goed in wiskunde` through pragmatic feedback | No wellbeing correction. Café content covers price, payment, and a new follow-up, not just drink vocabulary. |

# Delivery Steps

### ✓ Step 1: Separate practice from verified recall
Failed and unverified attempts remain in history without creating mastery.
- Extend the feedback contract and propagate verified evidence through the session to learner memory.
- Mark successful constrained checks explicitly; keep legacy data without treating it as verified evidence.
- Test repeated retries, verified successes, and an old save without evidence.

### ✓ Step 2: Make grading match what each exercise measures
Open practice offers useful feedback without guessing, and incomplete listening answers cannot pass.
- Replace unsupported verdicts in the fallback, summary, and shadowing paths; allow self-checked practice to advance.
- Narrow the cloze data contract, validate shipped exercises, and check every expected gap.
- Add evaluator regressions for contradictory summaries, unrelated text, transcript matches, and answer cardinality.

### ✓ Step 3: Repair correction and resume behavior
Learners see their original sentence and can continue after a chapter revision.
- Bind the correction view to the submitted attempt.
- Save stable IDs, recover legacy or removed positions, and synchronize completion on finish/reset.
- Exercise these flows with saved-state fixtures and a submission-to-redline interaction test.

### ✓ Step 4: Build the A1 café reference lesson
The café lesson teaches and practises ordering, asking the price, and paying.
- Replace the vocabulary-only opening with a short exchange; add price and payment practice plus an unfamiliar follow-up.
- Pair each constrained prompt with valid variants and near misses; check the difference between a plain order and one requiring milk.
- Capture the lesson brief and NT2 review rubric in `docs/lesson-quality.md` for reuse and optional model comparison.

### ✓ Step 5: Correct the audited Dutch content
The known misleading explanations and corrections are removed without rewriting unrelated chapters.
- Teach ordinary negation and infinitive fronting with contrast pairs; consistently label the recipient phrase.
- Correct the decision word family, BRP spelling, and icebreaker definition.
- Scope the wellbeing correction and add the valid maths sentence as a regression; run the affected evaluator, content, and session suites together.