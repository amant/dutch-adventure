import type { Exercise } from '~/types/learning';

export function inferenceOptions(exercise: Exercise): NonNullable<Exercise['inferenceData']>['options'] {
  if (exercise.inferenceData) return exercise.inferenceData.options;
  return (exercise.context || '').split('|').flatMap(entry => {
    const match = /^(.+):(true|false)$/.exec(entry);
    return match?.[1] ? [{ text: match[1], isCorrect: match[2] === 'true' }] : [];
  });
}
