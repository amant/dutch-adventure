import { beginners } from './a1';
import { cafe } from './cafe';
import { cycling } from './a2';
import { repair } from './b1';
import { board } from './b2';
import type { PilotLesson } from '../../types/learning';

export const lessons = [...beginners, cafe, cycling, repair, board];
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
      !l.models.length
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
