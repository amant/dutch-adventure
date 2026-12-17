import { a1Modules } from './sequence/a1';
import { a2Modules } from './sequence/a2';
import { b1Modules } from './sequence/b1';
import { b2Modules } from './sequence/b2';
import type { PilotLesson } from '../../types/learning';

export const modules = [...a1Modules, ...a2Modules, ...b1Modules, ...b2Modules];
export const levels = ['A1', 'A2', 'B1', 'B2'] as const;
export const lessons = modules
  .flatMap((module) => module.lessons)
  .map((lesson, index, sequence) => {
    const previous = sequence[index - 1];
    return { ...lesson, prerequisites: previous?.level === lesson.level ? [previous.id] : [] };
  });
const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));
export const courseModules = modules.map((module) => ({
  ...module,
  lessons: module.lessons.map(({ id }) => byId.get(id)!),
}));

export function validateLessons(entries: PilotLesson[], slugs: string[]) {
  const seen = new Set<string>();
  const visiting = new Set<string>();
  function visit(l: PilotLesson) {
    if (visiting.has(l.id)) throw Error('Cycle ' + l.id);
    if (seen.has(l.id)) return;
    visiting.add(l.id);
    for (const id of l.prerequisites) {
      const dep = entries.find((x) => x.id === id);
      if (!dep) throw Error('Missing prerequisite ' + id);
      visit(dep);
    }
    if (!slugs.includes(l.baseline) || !slugs.includes(l.review))
      throw Error('Broken link ' + l.id);
    if (l.required.some((form) => !l.forms.productive.includes(form)))
      throw Error('Unsupported transfer ' + l.id);
    if (
      !l.track.trim() ||
      !l.scales.length ||
      !l.rubric.length ||
      l.audience !== 'learner' ||
      !l.models.length ||
      !l.entry.prompt ||
      !l.detail.models[0] ||
      !l.build.models[0] ||
      !l.transfer
    )
      throw Error('Incomplete lesson ' + l.id);
    if (l.recording) {
      const { regions, rights, consent, approvedOn, speakers } = l.recording;
      if (
        !rights ||
        !consent ||
        !approvedOn ||
        !speakers.length ||
        regions.length !== l.track.split('\n').length ||
        regions.some(([a, b], i) => a < 0 || b <= a || a < (regions[i - 1]?.[1] ?? 0))
      )
        throw Error('Unapproved audio ' + l.id);
    }
    visiting.delete(l.id);
    seen.add(l.id);
  }
  for (const l of entries) visit(l);
  if (seen.size !== entries.length) throw Error('Duplicate lesson');
}
