import type { ChapterStage, Exercise, SkillDimension } from '../types/learning';

export function listen(
  id: string, transcript: string, question: string, choices: string[], answerIndex: number, explanation: string,
): Exercise {
  return {
    id, kind: 'listening', prompt: question, transcript, listeningQuestion: question,
    listeningOptions: choices.map((text, index) => ({ text, isCorrect: index === answerIndex })),
    explanation, skills: ['listening', 'meaning'],
  };
}

export function reply(
  id: string, prompt: string, context: string, model: string, selfCheck: string,
  mode: 'speaking' | 'writing' = 'speaking',
): Exercise {
  return {
    id, kind: 'personalise', prompt, context, target: model, explanation: selfCheck,
    skills: [mode, 'production'], independent: true,
  };
}

export function check(
  id: string, prompt: string, target: string, alternatives: string[],
  nearMisses: Record<string, string>, explanation: string, skills: SkillDimension[] = ['production'],
): Exercise {
  return { id, kind: 'typed', prompt, target, acceptedAnswers: alternatives, answerCheck: { nearMisses }, explanation, skills };
}

export function scene(id: string, title: string, ...exercises: Exercise[]): ChapterStage {
  return { id, title, kind: 'challenge', exercises };
}
