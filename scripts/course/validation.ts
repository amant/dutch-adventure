import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';
import { levels, lessons } from '../../app/data/course';
import { sample, skills, type Stage, type Task } from '../../app/data/course/placement';
import { exams, examSkills, formatUrl, practiceUrl } from '../../app/data/course/exams';
import {
  observed,
  pathway,
  readyToTryHigher,
  type Placement,
} from '../../app/utils/courseValidation';
import { dayMs } from '../../app/utils/pilotEvidence';

const limitations = {
  Reading: 'A single keyed choice per task can be guessed. Longer texts need independent review.',
  Listening: 'Device speech or partner reading is self-reported. No calibrated listening score.',
  Writing: 'Self-check only. Accuracy, cohesion and register await assessment.',
  Speaking: 'Self-report only. Voice is not saved or rated for fluency or intelligibility.',
  Interaction: 'Partner observations require independent review of a live exchange.',
  Mediation: 'Written relay only. Source fidelity needs human review.',
};
export function cohort(profiles: Placement[][], now: number) {
  return skills.map((skill) => {
    const paths = profiles.map((records) => pathway(records, skill, now));
    return {
      skill,
      limitation: limitations[skill],
      verifiedOutcomes: null,
      noObservedEntry: paths.filter((p) => !p.hasEntry).length,
      incompletePlacement: paths.filter((p) => p.hasEntry && p.stage === 'entry').length,
      alternatives: paths.flatMap((p) => p.history).filter((r) => !observed(r)).length,
      byLevel: levels.map((level) => {
        const group = paths.filter((p) => p.hasEntry && p.stage !== 'entry' && p.level === level);
        const baseline = group.map(
          (p) => p.history.find((r) => r.stage === 'entry' && r.level === level && observed(r))!,
        );
        function summary(stage: Stage) {
          const days = { entry: 0, week: 7, month: 30 }[stage];
          let due = 0,
            paired = 0;
          const records: Placement[] = [];
          group.forEach((p, i) => {
            const start = p.history.filter((r) => r.stage === 'entry' && observed(r)).at(-1)!.at;
            if (now < start + days * dayMs) return;
            due++;
            const record =
              stage === 'entry'
                ? baseline[i]
                : p.history.find(
                    (r) =>
                      r.stage === stage &&
                      r.level === level &&
                      observed(r) &&
                      r.at >= start + days * dayMs &&
                      r.at <= now &&
                      (stage !== 'week' || r.at < start + 30 * dayMs),
                  );
            if (!record) return;
            records.push(record);
            if (readyToTryHigher(baseline[i]!) && readyToTryHigher(record)) paired++;
          });
          return {
            due,
            completed: records.length,
            supported: records.filter((r) => r.support.length).length,
            accommodated: records.filter((r) => r.accommodation).length,
            needsPractice: records.filter((r) => r.result === 'repair').length,
            unaidedKeyMatches: records.filter((r) => readyToTryHigher(r) && r.result === 'match')
              .length,
            unaidedSelfChecks: records.filter(
              (r) => readyToTryHigher(r) && r.result === 'self-check',
            ).length,
            unaidedPartnerChecks: records.filter(
              (r) => readyToTryHigher(r) && r.result === 'partner-check',
            ).length,
            ...(stage === 'entry' ? {} : { positiveAtEntryAndFollowUpWithoutHelp: paired }),
          };
        }
        const entry = summary('entry');
        const week = summary('week');
        const month = summary('month');
        const review: string[] = [];
        if ([entry, week, month].some((s) => s.needsPractice || s.supported))
          review.push(
            'Inspect breakdowns and help used. Revise the linked lesson and trial a new form.',
          );
        if ([week, month].some((s) => s.completed < s.due))
          review.push('Investigate missing follow-ups before interpreting retention.');
        return { level, lesson: sample(skill, level, 'entry').lesson, entry, week, month, review };
      }),
    };
  });
}

export function validationReport() {
  const tasks = new Set<string>();
  const scripts = new Set<string>();
  function check(task: Task, listening: boolean) {
    assert(task.prompt.trim() && task.model.trim() && task.check.trim());
    if (task.choices) {
      assert(
        task.source?.trim() &&
          task.choices.includes(task.model) &&
          new Set(task.choices).size === 3,
      );
    }
    const content = task.source ?? task.prompt;
    assert(!tasks.has(content), 'Repeated stimulus: ' + content);
    tasks.add(content);
    if (listening) {
      assert(task.source?.trim());
      scripts.add(task.source);
    }
  }
  for (const skill of skills)
    for (const level of levels)
      for (const stage of ['entry', 'week', 'month'] as const) {
        const task = sample(skill, level, stage);
        assert(lessons.some((l) => l.id === task.lesson && l.level === level));
        check(task, skill === 'Listening');
      }
  const placementTasks = tasks.size;
  for (const level of ['B1', 'B2'] as const)
    for (const skill of examSkills) {
      assert(exams[level][skill].length >= 2);
      for (const [seconds, task] of exams[level][skill]) {
        assert(seconds > 0);
        check(task, skill === 'Listening');
      }
    }
  // validateLessons already checks approval, consent and timing metadata.
  for (const { recording } of lessons)
    if (recording) {
      assert(
        /^\/[\w/.-]+$/.test(recording.src) &&
          !recording.src.includes('..') &&
          existsSync('public' + recording.src),
        'Missing local recording',
      );
    }
  return {
    publication: 'blocked',
    reviewDate: '2026-12-17',
    version: 1,
    placementTasks,
    examTasks: tasks.size - placementTasks,
    listeningScriptsWithTranscript: scripts.size,
    coreRecordings: lessons.filter((l) => l.recording).length,
    sources: [formatUrl, practiceUrl],
    pending: [
      'Rights and speaker consent sign-off',
      'Human recordings and listening review',
      'Independent accessibility testing',
      'NT2 review of exemplars and anchors',
      'Observed cohorts and delayed outcomes',
    ],
    skills: skills.map((skill) => ({
      skill,
      limitation: limitations[skill],
      observedLearners: null,
      verifiedOutcomes: null,
    })),
  };
}
