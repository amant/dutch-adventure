import type { ListeningClozeData } from '~/types/learning';
import { normalizeAnswer } from './evaluationHelpers';

export function isValidListeningCloze(data: ListeningClozeData | undefined): boolean {
  return !!data && data.answers.length > 0
    && data.textWithGaps.split('[..]').length - 1 === data.answers.length
    && data.answers.every(answer => !!normalizeAnswer(answer));
}