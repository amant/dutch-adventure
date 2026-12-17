import { lessons, validateLessons } from '../app/data/course';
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
