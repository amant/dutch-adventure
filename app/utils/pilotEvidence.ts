import type { Attempt, PilotLesson, PilotPhase, PilotPrompt } from '../types/learning';
import { cost, type Exchange } from './pilotDialogue';
export const steps: PilotPhase[] = [
  'entry',
  'gist',
  'detail',
  'build',
  'exchange',
  'write',
  'transfer',
  'reflect',
];
export const days = [1, 3, 7, 14, 30] as const;
export const phases = [...steps, ...days.map((d) => ('day' + d) as PilotPhase)];
export const dayMs = 86400000;
export interface Sample {
  itemId: string;
  version: number;
  phase: PilotPhase;
  at: number;
  answer: string;
  support: string[];
  seconds: number;
  mode: 'typed' | 'partner';
  input: 'reading' | 'audio' | 'live' | 'unobserved';
  priorExposure: boolean;
  assessed: false;
  feedback: string;
  result: 'match' | 'repair' | 'review';
  revision: boolean;
  challenged?: boolean;
  ratings?: Record<string, string>;
  reviewer?: 'self' | 'partner';
  notes?: string;
  exchange?: Exchange;
}
export interface Work {
  phase: PilotPhase;
  baseline?: Attempt[];
  exposed?: boolean;
  phaseDrafts?: Partial<Record<PilotPhase, string>>;
  samples: Sample[];
  support: string[];
  draft: string;
  exchange: Exchange;
  finished?: number;
  reviews: PilotPhase[];
}
export function completedLesson(work?: Work) {
  return !!work?.finished && steps.every((phase) => work.samples.some((s) => s.phase === phase));
}
export function activitySummary(work: Work) {
  const first = work.samples.filter((s) => !s.revision);
  return {
    firstAttempts: first.length,
    revisions: work.samples.length - first.length,
    supported: first.filter((s) =>
      s.support.some((kind) => !['device audio', 'recorded audio'].includes(kind)),
    ).length,
    flagged: work.samples.filter((s) => s.challenged).length,
    activeSeconds: work.samples.reduce((sum, s) => sum + s.seconds, 0),
    daySeven: work.samples.find((s) => s.phase === 'day7')?.at,
  };
}
export function due(work: Work, now: number) {
  const start = work.finished;
  if (!start) return [];
  return days.filter(
    (day) => now >= start + day * dayMs && !work.reviews.includes(('day' + day) as PilotPhase),
  );
}
export function hasEntryText(lesson: PilotLesson) {
  return !!lesson.interruption || ['a2-34', 'b1-10', 'b2-40'].includes(lesson.id);
}
export function promptFor(l: PilotLesson, p: PilotPhase): PilotPrompt {
  if (p === 'entry' || p === 'build' || p === 'gist' || p === 'detail') return l[p];
  const [one, three, fourteen, thirty] = l.reviewPrompts;
  const prompt = {
    exchange: l.exchange,
    write: l.write,
    transfer: l.transfer,
    reflect:
      'Save a useful phrase. Where could you use it this week? Try it with someone or simulate it. What changed after feedback?',
    day1: one,
    day3: three,
    day7: 'Ask a partner for the sealed week card for this lesson. Record your answer and the listener’s action. Without a partner, leave this pending and choose another review.',
    day14: fourteen,
    day30: thirty,
  }[p];
  return { prompt, models: p === 'write' ? l.models : [], repair: l.rubric.join(' • ') };
}
const normalize = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[.!?]+$/, '')
    .replace(/,\s+/g, ' ')
    .replace(/\s+/g, ' ');
export function assess(
  l: PilotLesson,
  p: PilotPhase,
  answer: string,
  exchange: Exchange,
): Pick<Sample, 'feedback' | 'result'> {
  const rule = promptFor(l, p);
  const a = normalize(answer);
  const repair = (feedback: string) => ({ result: 'repair' as const, feedback });
  const near = Object.entries(rule.near ?? {}).find(([text]) => normalize(text) === a);
  if (near) return repair(near[1]);
  if (p === 'write') {
    if (l.id === 'a1-02' && /\bkin\b/.test(a))
      return repair('Compare the last consonant with your card. Did you accept the first badge?');
    if (l.id === 'a1-13' && /koffie|3[.,]20|twee thee/.test(a))
      return repair('Compare the final drink, quantity and price with the receipt.');

    if (l.id === 'a2-34' && exchange.slot) {
      const thu = exchange.slot === 'thursday';
      if (/\b(hek|brug)\b/.test(a))
        return repair('Waar eindigt de les? Controleer of je de verzamelplek hebt overgenomen.');
      if (
        thu ? /woensdag|17[.:]15|kwart over vijf/.test(a) : /donderdag|15[.:]30|half vier/.test(a)
      )
        return repair('Vergelijk de dag en de eindtijd met de gekozen groep.');
    }
    if (l.id === 'b1-10' && /om (?:13[.:]00|één uur)|12[.:]30|half één/.test(a))
      return repair('Is dit tijdstip echt toegezegd? Noem het hele tijdvak en wie opendoet.');
    if (l.id === 'b2-40' && exchange.plan) {
      if (/we (gaan|openen)|besloten/.test(a))
        return repair(
          'Kan een bezoeker dit als een definitief besluit lezen? Controleer de status.',
        );
      return {
        result: 'review',
        feedback:
          'Controleer je berekening (€ ' +
          cost(exchange.plan) +
          '), de bron van elk cijfer en de gevolgen voor de andere groep. Laat een lezer het voorstel navertellen.',
      };
    }
  }
  if (
    ['entry', 'gist', 'detail', 'build'].includes(p) &&
    rule.models.some((m) => normalize(m) === a)
  )
    return { result: 'match', feedback: 'Matches a checked answer for this exercise.' };
  return {
    result: 'review',
    feedback:
      p === 'reflect'
        ? 'Keep your phrase for the next exchange.'
        : p.startsWith('day')
          ? 'Ask the listener what they understood and record any help.'
          : rule.repair,
  };
}
