import { describe, it, expect } from 'vitest';
import { checkpoints } from '~/data/course/assessment';
import { workshops } from '~/data/course/workshops';
import { levels, courseModules, lessons, validateLessons } from '~/data/course';
import { chapters } from '~/data/chapters';
import { parallelPractice } from '~/data/parallelPractice';
import { startExchange, turn, cost, choices } from '~/utils/pilotDialogue';
import { assess, due, dayMs, promptFor, type Work } from '~/utils/pilotEvidence';
import inventory from '../../../docs/curriculum/inventory.json';
const byId = (id: string) => lessons.find((l) => l.id === id)!;
const path = (id: string, ...actions: string[]) =>
  actions.reduce((s, action) => turn(id, s, action, 'test'), startExchange());
describe('release inventory and preview contracts', () => {
  it('reconciles item IDs, separate practice, listening and articles', () => {
    expect(inventory.chapters).toHaveLength(74);
    expect(inventory.chapters.filter((c) => c.route === 'core')).toHaveLength(34);
    expect(
      inventory.chapters.flatMap((c) => c.stages.flatMap((s) => s.items.map((item) => item.id))),
    ).toHaveLength(564);
    expect(inventory.totals.map((l) => l.listening)).toEqual([8, 8, 6, 10]);
    expect(inventory.articles).toHaveLength(10);
    expect(inventory.parallel).toHaveLength(5);
    for (const c of [...chapters, ...parallelPractice]) {
      const row = [...inventory.chapters, ...inventory.parallel].find((r) => r.id === c.slug)!;
      expect(row.stages.map((s) => [s.id, s.items.map((i) => i.id)])).toEqual(
        c.stages.map((s) => [s.id, s.exercises.map((i) => i.id)]),
      );
    }
  });
  it('covers the four sequences and accounts for every original B2 workshop', () => {
    expect(levels.map((level) => courseModules.filter((m) => m.level === level).length)).toEqual([
      6, 7, 8, 9,
    ]);
    expect(levels.map((level) => lessons.filter((l) => l.level === level).length)).toEqual([
      30, 35, 40, 45,
    ]);
    expect(levels.map((level) => checkpoints.filter((c) => c.level === level).length)).toEqual([
      6, 8, 10, 12,
    ]);
    expect(checkpoints.filter(({ kind }) => kind === 'Exit').map(({ after }) => after)).toEqual([
      'a1-30',
      'a2-35',
      'b1-40',
      'b2-45',
    ]);
    expect(workshops.map((w) => w.slug).sort()).toEqual(
      chapters
        .filter((c) => c.route === 'extension')
        .map((c) => c.slug)
        .sort(),
    );
  });
  it('rejects duplicate IDs, broken links, cycles and receptive-only transfer', () => {
    const slugs = [...chapters, ...parallelPractice].map((c) => c.slug);
    validateLessons(lessons, slugs);
    const first = lessons[0]!;
    for (const patch of [
      { id: lessons[1]!.id },
      { baseline: 'removed' },
      { prerequisites: ['a1-05'] },
      { prerequisites: ['missing'] },
      { required: first.forms.receptive },
    ])
      expect(() => validateLessons([{ ...first, ...patch }, ...lessons.slice(1)], slugs)).toThrow();
  });
  it.each(lessons)('keeps delayed cards outside $id and accepts authored variants', (l) => {
    expect(promptFor(l, 'day7').models).toEqual([]);
    if (!l.interruption)
      expect(JSON.stringify(l)).not.toMatch(/Tin\b|tandarts|sporthal|staffed pickup|€ 1\.200/);
    for (const p of ['entry', 'gist', 'detail', 'build'] as const)
      for (const m of l[p].models) expect(assess(l, p, m, startExchange()).result).toBe('match');
    for (const p of ['write', 'transfer', 'day7'] as const)
      expect(assess(l, p, 'onbekend', startExchange()).result).toBe('review');
  });
  it('keeps the delayed sample closed until seven elapsed days', () => {
    const work = { finished: 1, reviews: ['day1', 'day3'] } as Work;
    expect(due(work, 7 * dayMs)).toEqual([]);
    expect(due(work, 7 * dayMs + 1)).toEqual([7]);
  });
});
describe('purpose and meaning', () => {
  it('recovers after the learner accepts Kin and never advances on an unknown intent', () => {
    const s = path('a1-02', 'greet', 'spell', 'give', 'confirm');
    expect(turn('a1-02', s, 'unknown', 'Kim')).toBe(s);
    expect(turn('a1-02', s, 'correct', 'Nee').lines.at(-1)).toContain('Kim');
    expect(assess(byId('a1-04'), 'detail', 'Student', s).result).toBe('repair');
  });
  it('keeps tea-first, changed drinks, declined orders and cash distinct', () => {
    for (const first of [[], ['coffee']]) {
      const s = path('a1-13', ...first, 'tea', 'without', 'correct', 'price', 'card', 'cash');
      expect(s.step).toBe('done');
      expect(s.slot).toContain('2,80');
      expect(assess(byId('a1-13'), 'entry', 'Ik wil geen koffie.', s).result).toBe('repair');
      expect(assess(byId('a1-13'), 'build', 'Kan ik contant betalen?', s).result).toBe('repair');
    }
  });
  it('keys pickup to the negotiated group, keeping paraphrases ungraded', () => {
    const l = byId('a2-34');
    const wed = path(l.id, 'change', 'details', 'gate', 'details', 'wednesday');
    const thu = path(l.id, 'change', 'decline', 'thursday');
    expect(assess(l, 'write', l.models[0]!, wed).result).toBe('review');
    expect(assess(l, 'write', l.models[0]!, thu).result).toBe('repair');
    expect(assess(l, 'write', l.models[1]!, thu).result).toBe('review');
    expect(assess(l, 'write', 'Kom bij de brug', wed).result).toBe('repair');
  });
  it('rejects an early arrival and requires correction of the work order', () => {
    const s = path('b1-10', 'reference', 'give', 'thursday', 'friday', 'early');
    expect(s.slot).toBeUndefined();
    expect(choices('b1-10', s)).toHaveProperty('boundary');
    expect(
      turn('b1-10', turn('b1-10', s, 'boundary', 'vanaf één'), 'correctWindow', 'één tot vijf')
        .slot,
    ).toContain('13.00');
  });
  it.each([
    [4, 4, 'eerlijk'],
    [8, 0, 'scholieren'],
    [0, 8, 'ploegendienst'],
    [0, 0, 'overleg'],
  ] as const)('challenges %s evenings and %s afternoons', (e, a, objection) => {
    const id = 'b2-40';
    const s = turn(
      id,
      turn(id, startExchange(), 'propose', 'advies', [e, a]),
      'object',
      'wat mis ik?',
    );
    expect(s.lines.at(-1)).toContain(objection);
    expect(turn(id, s, 'revise', 'advies', [4, 4])).toBe(s);
    expect(turn(id, s, 'revise', 'advies', [-1, 0])).toBe(s);
    expect(cost(turn(id, s, 'revise', 'advies', [2, 4]).plan!)).toBe(3200);
    expect(
      assess(byId(id), 'write', 'We openen morgen.', turn(id, s, 'revise', 'advies', [2, 4]))
        .result,
    ).toBe('repair');
  });
});
