import { levels } from '../data/course';
import { skills, sample, type Skill, type Stage } from '../data/course/placement';
import { exams, examSkills, type ExamLevel, type ExamSkill } from '../data/course/exams';
import type { CEFR } from '../types/learning';
import { dayMs } from './pilotEvidence';

export interface ResponseRecord {
  version: 1;
  at: number;
  answer: string;
  support: string[];
  accommodation: string;
  mode: 'typed' | 'audio' | 'spoken' | 'partner' | 'transcript';
  result: 'match' | 'repair' | 'self-check' | 'partner-check' | 'unobserved';
  seconds: number;
}
export interface Placement extends ResponseRecord {
  level: CEFR;
  skill: Skill;
  stage: Stage;
}
export interface Rehearsal extends ResponseRecord {
  level: ExamLevel;
  skill: ExamSkill;
  index: number;
  timed: boolean;
  overTime: boolean;
}
export interface Validation {
  placement: Placement[];
  exams: Rehearsal[];
  seen?: string[];
}

export function validValidation(record: Validation) {
  const valid = (r: ResponseRecord) =>
    r?.version === 1 &&
    Number.isFinite(r.at) &&
    r.at > 0 &&
    typeof r.answer === 'string' &&
    !!r.answer.trim() &&
    typeof r.accommodation === 'string' &&
    Array.isArray(r.support) &&
    r.support.every((s) => typeof s === 'string') &&
    ['match', 'repair', 'self-check', 'partner-check', 'unobserved'].includes(r.result) &&
    ['typed', 'audio', 'spoken', 'partner', 'transcript'].includes(r.mode) &&
    Number.isFinite(r.seconds) &&
    r.seconds >= 0;
  return (
    Array.isArray(record?.placement) &&
    Array.isArray(record.exams) &&
    (record.seen === undefined ||
      (Array.isArray(record.seen) && record.seen.every((id) => typeof id === 'string'))) &&
    record.placement.every(
      (r) =>
        valid(r) &&
        skills.includes(r.skill) &&
        levels.includes(r.level) &&
        ['entry', 'week', 'month'].includes(r.stage),
    ) &&
    record.exams.every(
      (r) =>
        valid(r) &&
        (r.level === 'B1' || r.level === 'B2') &&
        examSkills.includes(r.skill) &&
        Number.isInteger(r.index) &&
        exams[r.level][r.skill][r.index] &&
        typeof r.timed === 'boolean' &&
        typeof r.overTime === 'boolean',
    )
  );
}

export function observed(r: Placement) {
  if (r.result === 'unobserved') return false;
  switch (r.skill) {
    case 'Listening':
      return r.mode === 'audio' && !r.support.includes('transcript');
    case 'Speaking':
      return r.mode === 'spoken' || r.mode === 'partner';
    case 'Interaction':
      return r.mode === 'partner';
    default:
      return r.mode === 'typed';
  }
}
export function readyToTryHigher(r: Placement) {
  return (
    observed(r) && !r.support.length && ['match', 'self-check', 'partner-check'].includes(r.result)
  );
}

export function pathway(records: Placement[], skill: Skill, now: number) {
  const history = records.filter((r) => r.skill === skill);
  const entries = history.filter((r) => r.stage === 'entry' && observed(r));
  const last = entries.at(-1);
  const best = entries.filter(readyToTryHigher).at(-1);
  const level = best?.level ?? 'A1';
  // Start in the middle. Move up until the first difficulty, or down once to A1.
  const next: CEFR | undefined = !last
    ? 'A2'
    : last.level === 'A1'
      ? undefined
      : readyToTryHigher(last)
        ? levels[levels.indexOf(last.level) + 1]
        : !best && last.level === 'A2'
          ? 'A1'
          : undefined;
  const start = last?.at ?? 0;
  const week = start + 7 * dayMs;
  const month = start + 30 * dayMs;
  const missing = (stage: Stage) =>
    !history.some(
      (r) =>
        r.level === level &&
        r.stage === stage &&
        observed(r) &&
        (stage === 'week' ? r.at >= week && r.at < month : r.at >= month),
    );
  const stage: Stage | undefined = next
    ? 'entry'
    : now >= month
      ? missing('month')
        ? 'month'
        : undefined
      : missing('week')
        ? 'week'
        : 'month';
  const due = stage === 'week' ? week : stage === 'month' ? month : 0;
  const latest = history.filter(observed).at(-1);
  return {
    skill,
    history,
    level,
    stage,
    due,
    taskLevel: next ?? level,
    lesson: sample(skill, level, 'entry').lesson,
    hasEntry: !!last,
    needsPractice: !!latest && !readyToTryHigher(latest),
    missedWeek: !next && now >= month && missing('week'),
  };
}

export function followUps(records: Placement[], now: number) {
  return skills
    .map((s) => pathway(records, s, now))
    .filter((p) => p.stage && p.stage !== 'entry' && p.due <= now);
}
