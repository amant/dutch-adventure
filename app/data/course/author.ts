import type { PilotLesson, PilotPrompt } from '../../types/learning';
export function task(
  prompt: string,
  models: string[],
  repair: string,
  near?: Record<string, string>,
): PilotPrompt {
  return { prompt, models, repair, near };
}
export function lesson(
  input: Omit<PilotLesson, 'audience' | 'version' | 'source' | 'forms'> & {
    productive: string[];
    receptive: string[];
    optional: string[];
  },
): PilotLesson {
  const { productive, receptive, optional, ...fields } = input;
  return {
    ...fields,
    forms: { productive, receptive, optional },
    audience: 'learner',
    version: 1,
    source: 'Dutch Adventure • December 2026 • ' + input.id,
  };
}
