# A1–B2 preview implementation • 17 December 2026

The four paths are available at `/preview`. All levels can be browsed. The preview journal stores drafts, revisions, support, rehearsal turns, and delayed samples on the device. Learners can export or delete it through Evidence. Original chapters and their saves remain available.

| Release | Modules | Chapters | Checkpoints | Learner path |
|---|---:|---:|---:|---|
| 2 · A1 | 6 | 30 | 6 | Sound and letter primer, spelling, home, café in teaching order, directions, live exit and delayed follow-up |
| 3 · A2 | 7 | 35 | 8 | Routine changes, service calls, connected speech, past narration and a changed plan |
| 4 · B1 | 8 | 40 | 10 | Longer reports and team discussions, information gaps, partner objections and written revision |
| 5 · B2 | 9 | 45 | 12 | Competing sources, constrained recommendations, live objections, revised writing and delayed transfer |

The [coverage report](release-coverage.json) shows module and checkpoint links and short scripts. The [descriptor report](preview-report.json) records proposed descriptors and lesson versions. The [facilitator pack](facilitator-pack.md) has separate A/B/C forms and teaching role cards. Distribute it to facilitators only. For the earlier pilot activities use the [pilot cards](pilot-cards.md). Learners can record self-study and partner observations. Uploading or signing off results with an assessor is a separate process.

## Editorial and publication status

All entries are drafts. The authored activity totals now meet every volume target in the plan. Open **Extra practice** beside a chapter to work through the new set. One set per chapter adds two distinct written sources, a listening track, language checks, spoken practice, two conversation situations and written production. A2–B2 sets add longer retelling or register work, with evidence evaluation and additional writing at B1/B2.

| Level | Extra activities | Total activities | Listening tasks | Graded texts | Conversations | Writing tasks | Checkpoints |
|---|---:|---:|---:|---:|---:|---:|---:|
| A1 | 390 | 600 | 120 | 84 | 90 | 60 | 6 |
| A2 | 560 | 805 | 175 | 105 | 105 | 70 | 8 |
| B1 | 720 | 1,000 | 200 | 120 | 120 | 120 | 10 |
| B2 | 900 | 1,215 | 270 | 135 | 135 | 135 | 12 |

These counts include seven authored response activities in each core lesson and the distinct tasks in its extra practice set. They exclude repetition, models, revisions of the same task, delayed reviews, original course and workshop exercises, and sealed assessment forms. A conversation and its turns count once. Reading counts distinct texts with a bounded check, including source texts used by a core lesson’s entry activity. Listening counts comprehension tasks and excludes pronunciation work. Text comparisons add one activity without adding another source. Draft responses and revisions are saved separately.

Most learner audio scripts support short practice. Longer B1/B2 examples are available in the core lessons. Checkpoints supply scenario briefs for live facilitation. Production-ready recordings, timed transcripts and independently calibrated assessment exemplars still require commissioning and review. The vocabulary library provides a teaching anchor per module; a complete shared sense inventory and systematic recycling check remain open.

Publication still depends on independent NT2 review, approved human recordings and observed first-attempt and one-week evidence from level-matched learners. Level exits need a partner and independent review of the live sample. Practice completion, self-checks and partner notes are insufficient for a CEFR or spontaneous-speaking claim.

Regenerate the inventory, descriptor crosswalk and facilitator pack with `pnpm course:report`. The report checks lesson IDs, links, module sizes, workshop coverage, checkpoint sequences and that the private form text is absent from lesson data.

## Verification • 17 December 2026

Lint, typecheck, the course report, 953 tests across 90 files, the production build and static generation passed. Static generation produced 206 routes. The generated site contains none of the 108 facilitator form prompts. In an isolated Chrome profile, an older save exposed its original attempt and resumed an interrupted preview draft. A fresh profile saved checkpoint Forms A and B, reloaded at 390 px, and still showed Form C scheduled seven days later. The pronunciation primer entered device playback. Automated tests exercised microphone refusal and cancellation; human audio quality and physical microphone recording were outside this verification.

## Practice volume verification • 17 December 2026

The report reconciled the authored counts for all 150 practice sets with the four release targets. Lint, the production build, static generation and all 957 tests passed. Chrome verified that a submitted A1 response survived reload at 390 px and that the generated site opened B2 chapter 45's 20-activity practice set. The 108 facilitator forms remained outside the generated site. The practice is still at author-review status and uses device speech for the new tracks.
