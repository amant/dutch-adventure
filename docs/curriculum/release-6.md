# Release 6 • Course validation preview

17 December 2026 · content version 1 · authored · **publication blocked**

[Coverage and review status](validation-report.json) · [Earlier releases](releases-2-5.md) · [Course plan](../professional-course-plan.md)

## Where to start

Choose **Placement** at `/preview?placement=1` or start A1 directly. All levels remain open. Each skill starts with A2. A positive first response without reported help leads to B1, then B2. Difficulty on A2 leads to A1. The highest positive unaided sample suggests a starting lesson, with A1 as the fallback. Learners can stop early and continue another day. Reading and listening use keyed choices. Open responses use a checklist after submission. A partner checks a live interaction. These are provisional teaching suggestions. There is no overall level, verified readiness, exam prediction or certificate.

After the final entry response for a skill, a different task at the suggested level opens after seven days. The month task replaces it at day 30. A missed week stays visible. The home preview link and lesson list surface due work. The original course, course checkpoints, placement and optional exam rehearsals keep separate records. The schedule measures time from placement, so it cannot establish that a learner completed any particular instruction in between.

Practice stays in the existing device journal. Opening a task records exposure even if the response is abandoned. Repeated tasks, hints, slow playback and replays count as supported. Record accommodations separately. Transcript use and typed oral rehearsals leave the intended skill open. Only explicitly saved responses persist. Optional microphone recordings stay in the tab until deleted or the task closes. Device speech can use browser services for supplied scripts. **Evidence** exports or deletes the preview, including its access notes. The export can also contain original-course work. Treat it as private.

## Evidence by skill

No learner cohort or independently assessed results were supplied. Missing results are unknown. All 72 tasks are original practice samples with three situations per skill and level. The public bundle contains these tasks and examples. Keep the separate facilitator forms sealed for independent assessment.

| Skill | Available observation | Limitation and next check |
|---|---|---|
| Reading | One keyed detail, condition or inference | A guess can match. Check sustained reading and evidence selection. |
| Listening | Keyed comprehension after learner-reported audio or a read-aloud | Check natural voices and speaker changes with an unfamiliar recording. |
| Writing | Saved Dutch response and self-check | Rate meaning, organisation, form and audience independently. |
| Speaking | Learner reports speaking and records notes | Notes cannot establish fluency or intelligibility. Observe a live performance. |
| Interaction | Partner checks a changed detail in a spoken exchange | Verify spontaneous turns, clarification and repair with an independent assessor. |
| Mediation | Written relay of facts, sources and conditions | Check accuracy with the recipient and sample spoken mediation separately. |

## Optional exam familiarisation

Choose **Exams** at `/preview?exams=1`. Programme I (B1) and Programme II (B2) each include reading, listening, writing and speaking. The 19 tasks are short original examples. The [official format](https://www.staatsexamensnt2.nl/voorbereiden/hoe-ziet-het-examen-eruit) was checked on 17 December 2026. Recheck before each release. The [official practice environment](https://nt2-oefenomgeving.facet.onl/facet-openbaar-portaal/oefenen/opdrachten) redirected to a maintenance page during review.

The optional timer uses practice budgets for individual items and 20 or 30 seconds for short or medium spoken turns, plus a two-minute task for Programme II. Preparation and speaking notes are outside the speaking timer when the learner uses the start and stop controls. Overtime is recorded without locking out the response. The full official exam has more items and different administration. No official questions or recordings were imported. Draft exemplars need teacher review. Continue live exchanges in the core course.

## Cohort review procedure

1. Obtain informed consent and keep one current export per participant in a private location outside the repository. Avoid identifying information in practice. Run `pnpm course:cohort /private/cohort/*.json > /private/summary.json` locally. Keep the output outside the input directory. The tool reads the placement section and emits aggregate counts without responses, file names or accommodation text. Suppress small groups before sharing.
2. Report the date, recruitment, exposure to instruction and missing data. Compare completed placements by suggested level and skill. The entry row uses the first observed task at the suggested level. The clock starts on the last entry task, which may be a harder sample. Count only the first observed response in each eligible window. Compare completion with the number due. Paired positive results require no help at both points and can include self-checks. Keep keyed, partner and self results distinct. Do not treat missing follow-ups as failed responses.
3. Review flagged lessons, reported support and missing follow-ups. Inspect consented examples separately. Record the breakdown, owner, lesson version, proposed revision, new comparison task and next cohort date. Retest recurring issues with different situations. The aggregate cannot identify false acceptance or rejection. Compare initial and revised work against two independent NT2 ratings, record disagreements, and retain assessor notes separately.
4. Publish only reviewed aggregates with limitations. Record observed baseline, week and month outcomes alongside the version and changes. Run `pnpm course:report` for the authored inventory and publication checks. It does not import private learner data.

## Rights and accessibility review

- The preview uses authored text and linked official resources. No external exam media, bundled recordings or new fonts were added. The shared shell still requests Google Fonts. Review existing branding, font delivery, source provenance and applicable permissions before publication. No rights or speaker consent sign-off is on file. The report checks task uniqueness, keys, transcripts and lesson links. Core recording checks cover local files, timing and approval metadata. Metadata alone cannot establish rights.
- The 16 new listening scripts have optional transcripts. Browser playback and cancellation were exercised in Chrome. The author listened to local Xander synthesis of all scripts and rechecked two revised greetings. Production takes, independent listening checks on headphones and phone speakers, and rights clearance are outstanding.
- Desktop and emulated phone checks covered keyboard skip navigation, placement, a timed item, transcript fallback, original preview work after reload and a 320-pixel layout. Generated placement and exam snapshots scored 100 for Lighthouse accessibility. Automated tests cover microphone refusal, cancellation and successful recording cleanup using simulated devices. Physical microphone and assistive technology trials, independent accessibility review, and observed learner trials remain open.
- No qualified NT2 sign-off, human recordings or calibration data are claimed. Keep the preview and original course available while these checks are pending.
