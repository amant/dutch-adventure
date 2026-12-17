import type { CEFR } from '../../types/learning';

export type Form = 'A' | 'B' | 'C';
export const forms = ['A', 'B', 'C'] as const;
export const dimensions = [
  'Purpose',
  'Comprehension',
  'Interaction',
  'Intelligibility',
  'Coherence',
  'Accuracy',
  'Range',
  'Fluency',
  'Register',
] as const;
export const ratings = [
  'Insufficient evidence',
  'Needs support',
  'Independent on this task',
  'Independent in a changed context',
] as const;

export interface Checkpoint {
  id: string;
  level: CEFR;
  after: string;
  kind: 'Module' | 'Cumulative' | 'Exit';
  version: 1;
}

const schedule: Record<CEFR, readonly number[]> = {
  A1: [5, 10, 15, 20, 25, 30],
  A2: [5, 10, 15, 15, 20, 25, 30, 35],
  B1: [5, 10, 15, 15, 20, 25, 30, 30, 35, 40],
  B2: [5, 10, 10, 15, 20, 20, 25, 30, 35, 35, 40, 45],
};

export const checkpoints = (Object.entries(schedule) as [CEFR, readonly number[]][]).flatMap(
  ([level, positions]) =>
    positions.map(
      (after, index): Checkpoint => ({
        id: level.toLowerCase() + '-check-' + String(index + 1).padStart(2, '0'),
        level,
        after: level.toLowerCase() + '-' + String(after).padStart(2, '0'),
        kind:
          index === positions.length - 1
            ? 'Exit'
            : positions[index - 1] === after
              ? 'Cumulative'
              : 'Module',
        version: 1,
      }),
    ),
);

export interface Observation {
  version: number;
  form: Form;
  at: number;
  response: string;
  support: string;
  mode: 'self' | 'partner';
  ratings: Partial<Record<(typeof dimensions)[number], (typeof ratings)[number]>>;
}

export interface CheckpointWork {
  observations: Observation[];
  repairedAt?: number;
}
