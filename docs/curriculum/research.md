# What the course needs to teach next

**Recommendation** — Keep the 150-chapter sequence. Change the unit of review. For every new expression, follow a learner from hearing it to using it with someone who has a reason to respond. Start by testing the [four lessons](lessons.md) with the [teacher pack](teacher.md). Use the [module syllabus](syllabus.md) when expanding the [implementation plan](../professional-course-plan.md).

## Evidence and limits

I sampled the supplied editions in docs/books. Numbers below are PDF viewer pages, important because the In gang scan shows two printed pages per image. I visually inspected the scans and used the text layer and page images for In actie. This is a targeted comparison of teaching sequences. I did not review each page, publisher audio, paid supplements or learner recordings. No book pages, vocabulary lists or publisher exercises are distributed here. New lesson scripts and scenarios are original. Treat public resources as references and verify reuse rights before importing media.

| Source and sample | What the learner actually does | Design decision and example |
|---|---|---|
| Nederlands nu, lessons 1–3, PDF 4, 16, 22 | A second listen without reading leads into giving one's own answers. A visual contrast anchors definite and indefinite reference. The contents interleave sounds, spelling, reading, review and tests. | A1 hears a name, distinguishes two badges, corrects the listener and writes a reply. In the next module show two bags, introduce *een tas*, then identify *de tas van Sam*. |
| Nederlands in gang, PDF 4, 8, 12, 22, especially printed 24–25 and 44–45 | Verb and pronoun practice sits alongside personally useful numbers. A chapter ends with sound practice, an outside task, personal word collection and reflection. Later units revisit grammar in travel and medical contexts. | End each module with a practical exchange and a learner-selected phrase. Give a simulated equivalent for people outside the Netherlands. Reuse dates and times in A2 calls and B1 deadlines. |
| Nederlands in actie, PDF 6–17, 45, 192–193 | The A2–B1 guide distinguishes productive vocabulary from receptive and lower-priority items. Later tasks move word stress from words into connected text and prompted replies. Pair review leads to external practice and reflection. | Store vocabulary status per sense and level. A2 must use a scheduling phrase but may recognise *hek*. B1 moves from hearing *tot/vanaf* to correcting a real availability mismatch. Never grade an unfamiliar context word as required production. |

These books supply different pieces of the progression. The supplied In actie explicitly works towards B1. The B2 design below draws on public performance examples and the CEFR, without extrapolating a textbook chapter or claiming equivalence to a B2 publisher course.

## Public benchmarks and resulting decisions

- The [Taalunie ERK-Nederlands task bank](https://erk-nederlands.taalunie.org/voorbeelden-van-taken-en-prestaties/) separates spoken production from conversation. Its [informal discussion example](https://erk-nederlands.taalunie.org/beoordelingen/b20220216121314/) allows the learner to initiate and warns against generalising from one performance. Score initiating, following up and repairing separately. Use the [formal workplace discussion](https://erk-nederlands.taalunie.org/beoordelingen/b20220209034004/) as a second calibration context for B2. Compare the learner's response to a challenge in both contexts before making a broader judgement.
- The [CEFR Companion Volume](https://www.coe.int/en/web/education/-/common-european-framework-of-reference-for-languages-learning-teaching-assessment-14) expands mediation and phonology. In B2, require a board recommendation and a public version with the same decision status. In A1, a partner writing the intended name is stronger intelligibility evidence than a device transcript alone.
- [NT2 TaalMenu A2](https://nt2taalmenu.nl/nt2-a2-menu/) offers distinct practice routes for language skills and situations. Link the same A2 scheduling task from both the listening and everyday-language paths. Save one attempt and offer a targeted clock exercise if the learner confuses *voor* and *over*.
- [Zichtbaar Nederlands on sentence structure](https://zichtbaarnederlands.nl/nl/zinsbouw/zinsbouw) informs the three-way A2 contrast between a main clause, an omdat-clause and a sentence beginning with the reason. [Taaladvies on toen and als](https://taaladvies.net/toen-of-als-of-wanneer-en-verleden-tijd/) supports the B1 distinction between a specific past occasion and repeated occasions. Judge meaning in context before marking word order.
- [Groningen's B1–B2 course](https://language-centre.rug.nl/en/course-language-centre/dutch-b1-b2) emphasises speaking and understanding in increasingly complex situations. The [official Nt2 exam description](https://www.staatsexamensnt2.nl/voorbereiden/hoe-ziet-het-examen-eruit) distinguishes four computer-based components. Build a sustained listening sequence and separate reading, writing and speaking evidence. Keep spontaneous partner interaction in the main course even when practising computer-based tasks.

## Current application compared with the proposed lessons

Recounted the exported chapters in [chapters.ts](../../app/data/chapters.ts), including capstones. Flatten stages, filter kind listening with target or listeningOptions, count choices and split transcript on whitespace for maximum length. These counts exclude articles, standalone practice, cloze and shadowing. A space-delimited token count is an input-size proxy, not a duration or difficulty measure.

| Route | Chapters / exercises | Graded listening / choice | Longest graded script, tokens | Personalise prompts |
|---|---:|---:|---:|---:|
| A1 | 7 / 60 | 8 / 7 | 31 | 14 |
| A2 | 7 / 59 | 8 / 8 | 28 | 14 |
| B1 | 9 / 69 | 6 / 5 | 40 | 15 |
| B2 core | 11 / 55 | 8 / 6 | 44 | 17 |
| B2 extensions | 40 / 321 | 2 / 2 | 19 | 62 |

**28 of 32** graded listening tasks present choices. This counts response format, not teaching quality. Retain efficient detail checks. Add action after listening and test a different case later. The [fallback evaluator](../../app/utils/evaluateFallback.ts) returns self-check for personalisation and the [simulator](../../app/components/MissionSimulator.vue) can use a fixed reply. Therefore a completed activity alone cannot tell us whether the speaker reacted appropriately.

| First revision | Keep | Change | Evidence to collect |
|---|---|---|---|
| A1 introduceer-jezelf and een-dagje-uit | Personal details and short reading | Split greeting, spelling and profession. Move independent invitation behind time and question practice. | A new partner records the right name and learner asks back |
| A2 openbaar-vervoer-reizen and moving-day mission | Platform change and time pressure | Add another call with conflicting meeting and start times. Reuse the strategy in a different setting. | Partner can act on the message without seeing the timetable |
| B1 huisbaas-verwarming and b1-reparatie-regelen | Practical conflict and written outcome | Contrast an arrival window with a promise. Add two speakers and a competing deadline. | Work order agrees with the negotiated access plan |
| B2 b2-buurtbesluit and mediation | Distinct stakeholders and a budget change | Introduce sampling bias, role-dependent objections and audience change. Retain the original mission as separate practice. | Learner revises a feasible proposal and preserves uncertainty in both texts |

## Editorial standard before reuse

For each chapter, submit a learner page, facilitator page, source and recording log, prerequisite check, active and receptive expressions, examples with meaning contrasts, a branching information gap, two accepted variants where applicable, a plausible meaning error, a repair prompt, a revised model and an unseen parallel case. Label pre-taught versus new forms and optional enrichment. Keep compulsory facts out of hints until an attempt. Provide a solo reading path and a human-listening path with distinct evidence. Use actual listener actions and written artefacts to judge success.

Have a Dutch editor check idiomatic phrasing, register, sound and spelling examples. Have a second NT2 assessor judge borderline responses independently. In a cold trial ask learners to explain the task without coaching, then compare what the partner understood against the intended facts. Retest after a week with new details, capture support used and revise the teaching step responsible for repeated errors. These four lessons are drafts for that trial. No classroom results or independent approval are implied.
