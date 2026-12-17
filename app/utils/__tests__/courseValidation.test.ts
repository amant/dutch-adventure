import { describe, it, expect } from 'vitest';
import { pathway, followUps, observed, validValidation, type Placement } from '../courseValidation';
import { dayMs } from '../pilotEvidence';
import { cohort, validationReport } from '../../../scripts/course/validation';

const start = 1_800_000_000_000;
const week = start + 7 * dayMs;
const month = start + 30 * dayMs;
function attempt(fields: Partial<Placement> = {}): Placement {
  return {
    version: 1,
    level: 'A2',
    skill: 'Reading',
    stage: 'entry',
    at: start,
    mode: 'typed',
    answer: 'Private answer',
    seconds: 40,
    result: 'match',
    support: [],
    accommodation: 'Private note',
    ...fields,
  };
}
const baseline = [attempt(), attempt({ level: 'B1', result: 'repair' })];
describe('cross-level placement', () => {
  it('steps down to A1 and finishes without a loop', () => {
    const records = [attempt({ result: 'repair' })];
    expect(pathway(records, 'Reading', start).taskLevel).toBe('A1');
    records.push(attempt({ level: 'A1' }));
    expect(pathway(records, 'Reading', start)).toMatchObject({
      level: 'A1',
      stage: 'week',
      due: week,
    });
  });
  it('steps up to B2 independently for each skill and never awards assessment credit', () => {
    const records = [attempt(), attempt({ level: 'B1' })];
    expect(pathway(records, 'Reading', start).taskLevel).toBe('B2');
    records.push(attempt({ level: 'B2' }));
    expect(pathway(records, 'Reading', start)).toMatchObject({ level: 'B2', stage: 'week' });
    expect(pathway(records, 'Speaking', start)).toMatchObject({ hasEntry: false, taskLevel: 'A2' });
    expect(pathway(baseline, 'Reading', start)).toMatchObject({
      level: 'A2',
      needsPractice: true,
      stage: 'week',
    });
  });
  it('separates help from accommodation and alternative modes', () => {
    for (const skill of ['Speaking', 'Interaction', 'Listening'] as const)
      expect(observed(attempt({ skill }))).toBe(false);
    expect(observed(attempt({ skill: 'Interaction', mode: 'spoken' }))).toBe(false);
    expect(observed(attempt({ skill: 'Listening', mode: 'audio', support: ['transcript'] }))).toBe(
      false,
    );
    expect(pathway([attempt({ support: ['previously seen'] })], 'Reading', start).taskLevel).toBe(
      'A1',
    );
    expect(pathway([attempt()], 'Reading', start).taskLevel).toBe('B1');
  });
  it('only offers the next due form, on the placed level, and marks a missed week', () => {
    expect(followUps(baseline, week - 1)).toHaveLength(0);
    expect(followUps(baseline, week)[0]).toMatchObject({ stage: 'week', taskLevel: 'A2' });
    const records = [...baseline, attempt({ at: week, stage: 'week' })];
    expect(followUps(records, month - 1)).toHaveLength(0);
    expect(followUps(records, month)[0]).toMatchObject({ stage: 'month', missedWeek: false });
    expect(followUps(baseline, month)[0]).toMatchObject({ stage: 'month', missedWeek: true });
    expect(followUps([...records, attempt({ at: month, stage: 'month' })], month)).toHaveLength(0);
  });
  it('rejects broken validation records', () => {
    expect(validValidation({ placement: [attempt()], exams: [] })).toBe(true);
    expect(validValidation({ placement: [attempt({ seconds: -1 })], exams: [] })).toBe(false);
    expect(
      validValidation({
        placement: [],
        exams: [
          {
            ...attempt(),
            level: 'B1',
            skill: 'Listening',
            timed: false,
            overTime: false,
            index: 100,
          },
        ],
      }),
    ).toBe(false);
  });
  it('publishes draft coverage without inventing human evidence', () => {
    const report = validationReport();
    expect(report).toMatchObject({
      publication: 'blocked',
      placementTasks: 72,
      examTasks: 19,
      listeningScriptsWithTranscript: 16,
    });
    expect(report.skills.every((s) => s.verifiedOutcomes === null)).toBe(true);
  });
  it('counts paired results once, keeps missing follow-ups in the denominator and excludes private text', () => {
    const data = cohort(
      [
        [
          ...baseline,
          attempt({ stage: 'week', at: week }),
          attempt({ stage: 'week', at: week + 1 }),
          attempt({ stage: 'month', at: month, support: ['help'] }),
        ],
        baseline,
      ],
      month,
    );
    expect(JSON.stringify(data)).not.toContain('Private');
    const group = data[0]!.byLevel[1]!;
    expect(group.entry).toMatchObject({ due: 2, completed: 2, unaidedKeyMatches: 2 });
    expect(group.week).toMatchObject({
      due: 2,
      completed: 1,
      positiveAtEntryAndFollowUpWithoutHelp: 1,
    });
    expect(group.month).toMatchObject({ supported: 1, positiveAtEntryAndFollowUpWithoutHelp: 0 });
  });
});
