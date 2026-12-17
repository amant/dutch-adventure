import { validationReport } from './course/validation';
import { practiceCoverage } from './course/practice-coverage';
import { coursePractice, practiceByChapter } from '../app/data/course/practice';
import { courseSenses } from '../app/data/course/lexicon';
import { checkpoints, forms } from '../app/data/course/assessment';
import { workshops } from '../app/data/course/workshops';
import { courseModules, lessons, validateLessons } from '../app/data/course';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { chapters } from '../app/data/chapters';
import { parallelPractice } from '../app/data/parallelPractice';
import { articles } from '../app/data/articles';
import type { Chapter, Exercise } from '../app/types/learning';

const output = (file: string, value: unknown) =>
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
function item(e: Exercise, parent: string) {
  const script = e.transcript;
  const decision =
    e.kind === 'listening' && e.listeningOptions
      ? 'extend'
      : parent === 'een-dagje-uit' && e.independent
        ? 'relocate'
        : 'keep';
  return {
    id: e.id,
    kind: e.kind,
    skills: e.skills,
    decision,
    ...(decision === 'relocate' ? { destination: 'A1 after chapter 20' } : {}),
    ...(decision === 'extend'
      ? { followUp: 'Add a separate response that acts on the recording' }
      : {}),
    ...(script ? { script: { id: e.id + '.script', text: script, decision } } : {}),
  };
}
function chapter(c: Chapter) {
  const decision = c.route === 'extension' ? 'relocate' : 'keep';
  return {
    id: c.slug,
    level: c.level,
    route: c.route ?? 'core',
    capstone: !!c.isCapstone,
    reviewOf: c.reviewOf,
    decision,
    stages: c.stages.map((s) => ({
      id: s.id,
      decision,
      items: s.exercises.map((e) => item(e, c.slug)),
    })),
  };
}
const totals = ['A1', 'A2', 'B1', 'B2'].map((level) => {
  const group = chapters.filter((c) => c.level === level);
  const exercises = group.flatMap((c) => c.stages.flatMap((s) => s.exercises));
  const graded = exercises.filter(
    (e) => e.kind === 'listening' && (e.answerCheck || e.listeningOptions),
  );
  return {
    level,
    chapters: group.length,
    core: group.filter((c) => c.route !== 'extension').length,
    exercises: exercises.length,
    listening: graded.length,
    choice: graded.filter((e) => e.listeningOptions).length,
  };
});
console.table(totals);
output('docs/curriculum/inventory.json', {
  version: 1,
  totals,
  chapters: chapters.map(chapter),
  parallel: parallelPractice.map(chapter),
  articles: articles.map((a) => ({
    id: a.id,
    level: a.level,
    decision: 'keep',
    challenge: a.challenge && item(a.challenge, a.id),
  })),
  generatedReviews: {
    decision: 'keep',
    counted: false,
    reason: 'Generated from individual practice history',
  },
});

const all = [...chapters, ...parallelPractice];
const unique = (ids: string[]) =>
  assert.equal(new Set(ids).size, ids.length, 'Duplicate IDs: ' + ids.join(', '));
unique(all.map((c) => c.slug));
unique(articles.map((a) => a.id));
for (const c of all) {
  unique(c.stages.map((s) => s.id));
  unique(c.stages.flatMap((s) => s.exercises.map((e) => e.id)));
  if (c.reviewOf) assert(chapters.some((base) => base.slug === c.reviewOf));
  if (c.relatedArticleSlug) assert(articles.some((a) => a.id === c.relatedArticleSlug));
}
validateLessons(
  lessons,
  all.map((c) => c.slug),
);
const guide = readFileSync('docs/curriculum/teacher.md', 'utf8');
const source = 'https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4';
const pages: Record<string, number> = {
  Conversation: 74,
  'Information exchange': 79,
  'Obtaining goods and services': 78,
  'Formal discussion (meetings)': 76,
  Correspondence: 83,
  'Relaying specific information in writing': 94,
  'Reports and essays': 68,
  'Understanding conversation between other people': 49,
  'Overall phonological control': 134,
};
const log = lessons.map((l) => {
  if (['a1-02', 'a2-34', 'b1-10', 'b2-40'].includes(l.id)) {
    for (const line of l.track.split('\n'))
      assert(guide.includes(line.slice(3)), 'Track mismatch ' + l.id);
  }
  if (l.recording) assert(existsSync('public/' + l.recording.src));
  return {
    id: l.id,
    version: l.version,
    level: l.level,
    status: 'authored',
    source: l.source,
    descriptorReferences: [
      ...l.scales,
      'Understanding conversation between other people',
      'Overall phonological control',
    ].map((scale) => {
      assert(pages[scale], scale);
      return { level: l.level, scale, url: source + '#page=' + pages[scale] };
    }),
    goal: l.outcome,
    entry: l.entry.prompt,
    permittedSupport: l.support,
    task: l.exchange,
    observableConditions: l.rubric,
    forms: l.forms,
    prerequisites: l.prerequisites,
    required: l.required,
    audience: l.audience,
    teaching: l.grammar,
    sound: l.sound,
    stages: ['entry', 'gist', 'detail', 'build', 'exchange', 'write', 'transfer', 'reflect'].map(
      (step) => l.id + '/' + step,
    ),
    transfer: l.transfer,
    baseline: l.baseline,
    followUp: l.review,
    recording: l.recording?.approvedOn ?? 'pending',
    independentReview: 'pending',
    learnerTrial: 'pending',
    observedBreakdowns: null,
    revisedExamples: [],
    delayedOutcome: null,
    assessorNotes: null,
  };
});
output('docs/curriculum/preview-report.json', {
  date: '2026-12-17',
  source,
  publication: 'blocked',
  lessons: log,
});

const workshopSlugs = chapters
  .filter((existing) => existing.route === 'extension')
  .map((existing) => existing.slug);
unique(workshops.map((workshop) => workshop.slug));
assert.deepEqual(workshops.map((workshop) => workshop.slug).sort(), workshopSlugs.sort());
for (const workshop of workshops)
  assert(
    lessons.some((l) => l.id === workshop.after),
    workshop.after,
  );

const formRows = readFileSync('scripts/course/checkpoint-forms.txt', 'utf8')
  .trim()
  .split('\n')
  .map((row) => row.split('|'));
assert.deepEqual(
  formRows.map(([id]) => id),
  checkpoints.map(({ id }) => id),
);
const lessonMaterial = JSON.stringify([lessons, coursePractice]);
const cards = [
  '# Facilitator pack for Releases 2–5',
  'Keep these cards outside the deployed site. Use fictional details. Hand over only the current learner brief. Read or play the listening material before sharing text, and keep the change to yourself until the learner has responded. For B1 and B2, expand briefings into a natural exchange with pauses and listener questions; save the exact words used for the reviewer.',
  'For each form, record what the listener understood, the action taken, any critical detail that changed, and the support used. Require a live conversation for each exit. Rate only dimensions observed. Keep the written attempt and later revision separate. At Form A identify one repair; use the associated chapter to practise it. Use Form B in a different setting and Form C at least seven days later.',
  'Self-study records and partner observations are provisional. An independent NT2 reviewer needs the source, prompt, learner response and accommodations. Record which critical facts the listener acted on and where a meaning error would change the outcome.',
];
for (const [index, check] of checkpoints.entries()) {
  const [, ...prompts] = formRows[index]!;
  assert(prompts.length === 3 && new Set(prompts).size === 3);
  assert(prompts.every((prompt) => prompt.trim().length > 0 && !lessonMaterial.includes(prompt)));
  cards.push(
    '## ' + check.id.toUpperCase() + ' • ' + check.kind + ' after ' + check.after.toUpperCase(),
  );
  for (const [formIndex, form] of forms.entries())
    cards.push('**Form ' + form + '** — ' + prompts[formIndex]);
}
cards.push(
  '## Chapter conversation cards',
  'For each chapter, share the learner goal first. Reveal the facilitator turn only after the learner initiates a request, explanation or proposal. Use a clarification request before confirming any ambiguous detail. For a chapter’s week card outside a checkpoint, prepare a new encounter with a different partner, two new facts and a fresh complication. Write it down before beginning and retain it with the observation. Use the existing pilot cards for the nine pilot chapters.',
);
for (const l of lessons.filter((lesson) => lesson.interruption)) {
  cards.push(
    '### ' + l.id.toUpperCase() + ' • ' + l.title,
    '**Learner brief** — ' + l.exchange,
    '**Facilitator turn** — ' + l.interruption,
    '**Compare after the attempt** — ' + l.models[0],
  );
}
writeFileSync('docs/curriculum/facilitator-pack.md', cards.join('\n\n') + '\n');

assert.deepEqual(
  courseSenses.map((sense) => sense.introduced),
  courseModules.map(({ id }) => id),
);
for (const sense of courseSenses) {
  const introduced = lessons.findIndex((l) => l.id === sense.introduced);
  assert(
    sense.practice.length >= 2 &&
      sense.practice.every((id) => lessons.findIndex((l) => l.id === id) > introduced),
  );
}
const practiceReport = practiceCoverage();
const releaseCoverage = courseModules.map((module, index) => {
  const next = courseModules[index + 1];
  assert.equal(module.lessons.length, 5);
  const scripts = module.lessons.flatMap(({ id, track }) => [
    { id, track },
    { id: id + '/practice', track: practiceByChapter.get(id)!.track },
  ]);
  return {
    id: module.id,
    level: module.level,
    title: module.title,
    chapters: module.lessons.map(({ id }) => id),
    checkpoints: checkpoints
      .filter(({ after }) => module.lessons.some(({ id }) => id === after))
      .map(({ id }) => id),
    teachingFocus: module.focus,
    laterReview: next?.level === module.level ? next.id : 'delayed review',
    authoredListeningScripts: scripts.length,
    shortScripts: scripts
      .filter(
        ({ track }) =>
          track.split(/\s+/).length < { A1: 25, A2: 50, B1: 105, B2: 315 }[module.level],
      )
      .map(({ id }) => id),
    volume: practiceReport.byModule.get(module.id),
    teachingStatus: 'authored',
    approvedHumanRecordings: module.lessons.filter(({ recording }) => recording).length,
  };
});
output('docs/curriculum/release-coverage.json', {
  publication: 'blocked',
  counting: {
    coreLessonPhases: ['entry', 'gist', 'detail', 'build', 'exchange', 'write', 'transfer'],
    excludes: [
      'reflection',
      'replay',
      'revision of the same task',
      'model answer',
      'generated or delayed review',
      'legacy or workshop exercise',
      'sealed assessment form',
    ],
    gradedText:
      'A distinct source with at least one bounded reading check. A comparison activity does not add another source.',
    conversation:
      'One activity per distinct situation with a facilitator or simulated turn; individual turns are not counted.',
    listening: 'One comprehension task. Pronunciation shadowing and replay are excluded.',
    writing: 'One authored prompt for a written artefact. Subsequent revisions are excluded.',
  },
  totals: practiceReport.totals,
  modules: releaseCoverage,
  checkpoints,
  workshops,
});
output('docs/curriculum/validation-report.json', validationReport());
