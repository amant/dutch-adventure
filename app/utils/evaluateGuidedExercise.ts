import type { Feedback } from '~/types/learning';
import type { EvaluationInput } from './evaluateExercise';
import * as helpers from './evaluationHelpers';
import { inferenceOptions } from './inferenceOptions';
import { isValidListeningCloze } from './listeningCloze';

export function evaluateGuidedExercise(input: EvaluationInput): Feedback | undefined {
  const { exercise, normalized, context, target, base } = input;
  const { normalizeAnswer } = helpers;

  if (context?.isShadowing) {
    const reference = exercise.transcript || target;
    const matches = !!normalized && normalized === normalizeAnswer(reference || '');
    return {
      ...base,
      outcome: 'acceptable',
      selfCheck: true,
      isShadowing: true,
      target: reference,
      message: matches ? 'The transcript matches the reference.' : normalized
        ? 'The transcript differs from the reference.' : 'No words were captured in the transcript.',
      explanation: 'This compares words, not pronunciation or rhythm. Replay the reference and listen for stress, pace, and pauses.',
    };
  }

  if (exercise.kind === 'inference-challenge') {
    const choice = inferenceOptions(exercise).find(option => normalizeAnswer(option.text) === normalized);
    if (!choice?.isCorrect) {
      return { ...base, outcome: 'retry', message: choice?.explanation || 'Look again for the detail supporting this interpretation.' };
    }
    return {
      ...base, outcome: 'correct', message: choice.explanation || 'That interpretation fits the situation.',
      evidence: { skills: ['reading', 'meaning'] },
    };
  }

  if (exercise.kind === 'induction' && exercise.inductionData) {
    const selectedOption = exercise.inductionData.options.find(
      option => normalizeAnswer(option.text) === normalized,
    );

    if (selectedOption?.isCorrect) {
      return {
        ...base,
        outcome: 'correct',
        message: 'Correct! You identified the pattern.',
        evidence: { skills: base.skills.filter(skill => skill !== 'production' && skill !== 'speaking' && skill !== 'automaticity'), grammar: exercise.grammar },
        changeModifier: (base.changeModifier || 0) + 3,
      };
    }

    return {
      ...base,
      outcome: 'retry',
      message: 'Not quite. Check the examples and try again.',
      explanation: 'Look for the word or structure that appears in the relevant examples.',
    };
  }

  // Morphing Drill Evaluation
  if (exercise.kind === 'morphing-drill' && exercise.morphingData) {
    const stepIndex = context?.morphingStepIndex ?? 0;
    const step = exercise.morphingData.steps[stepIndex];
    if (step) {
      const stepTarget = normalizeAnswer(step.target);

      if (normalized === stepTarget) {
        const isFinalStep = stepIndex === exercise.morphingData.steps.length - 1;
        return {
          ...base,
          outcome: 'correct',
          message: isFinalStep ? 'Final morph complete! You successfully evolved the sentence.' : 'Step correct! Now for the next change.',
          evidence: isFinalStep ? { skills: base.skills.filter(skill => skill !== 'speaking' && skill !== 'automaticity') } : undefined,
          changeModifier: (base.changeModifier || 0) + 2,
        };
      } else {
        return {
          ...base,
          outcome: 'retry',
          message: 'That change doesn\'t look quite right.',
          explanation: step.hint || `Try to focus on: ${step.instruction}`,
        };
      }
    }
  }

  // Listening Cloze Evaluation
  if (exercise.kind === 'listening-cloze') {
    if (!isValidListeningCloze(exercise.clozeData)) {
      return { ...base, outcome: 'retry', message: 'This exercise is missing valid gap answers.' };
    }
    const userAnswers = context?.clozeAnswers || [];
    const correctAnswers = exercise.clozeData.answers;

    if (userAnswers.length !== correctAnswers.length) {
      return { ...base, outcome: 'retry', message: 'Enter one answer for each gap.' };
    }
    const mistakes = correctAnswers.filter((expected, idx) => normalizeAnswer(userAnswers[idx] ?? '') !== normalizeAnswer(expected));

    if (mistakes.length === 0) {
      return {
        ...base,
        outcome: 'correct',
        message: 'All gap answers match.',
        evidence: { skills: base.skills.filter(skill => skill === 'listening' || skill === 'spelling') },
        changeModifier: (base.changeModifier || 0) + 2,
      };
    } else {
      return {
        ...base,
        outcome: 'retry',
        message: `You missed ${mistakes.length} word${mistakes.length > 1 ? 's' : ''}. Listen again carefully!`,
        explanation: 'Focus on the words marked by the gaps.',
      };
    }
  }


  if (exercise.kind === 'mediation') {
    if (!normalized) return { ...base, outcome: 'retry', message: 'Explain the notice to your listener.' };
    const nearMiss = Object.entries(exercise.answerCheck?.nearMisses || {})
      .find(([answer]) => normalizeAnswer(answer) === normalized);
    if (nearMiss) return { ...base, outcome: 'retry', message: nearMiss[1] };
    return {
      ...base,
      outcome: 'acceptable',
      selfCheck: true,
      message: 'Compare your explanation with the notice.',
      explanation: exercise.explanation || exercise.mediationPoints?.map(point => point.label).join('. '),
    };
  }

  const comprehensionOptions = exercise.kind === 'reading' ? exercise.readingOptions
    : exercise.kind === 'listening' ? exercise.listeningOptions : undefined;
  if (comprehensionOptions?.length) {
    const reading = exercise.kind === 'reading';
    const selected = comprehensionOptions.find(option => normalizeAnswer(option.text) === normalized);
    return selected?.isCorrect
      ? { ...base, outcome: 'correct', message: reading ? 'That matches the passage.' : 'That matches the recording.', evidence: { skills: [reading ? 'reading' : 'listening', 'meaning'] } }
      : { ...base, outcome: 'retry', message: exercise.explanation || (reading ? 'Read the relevant sentence again.' : 'Listen again for the detail in the question.') };
  }

  // Correction Challenge check
  if (exercise.kind === 'correction-challenge' && exercise.correctionData) {
    const remainingMistakes = exercise.correctionData.mistakes.filter(m =>
      normalized.includes(normalizeAnswer(m.segment)) || !normalized.includes(normalizeAnswer(m.correction)),
    );

    if (remainingMistakes.length === 0) {
      return {
        ...base,
        outcome: 'correct',
        message: 'Excellent eye! You spotted and fixed all the errors in the text.',
        changeModifier: (base.changeModifier || 0) + 5,
      };
    } else {
      const foundFixed = exercise.correctionData.mistakes.length - remainingMistakes.length;
      return {
        ...base,
        outcome: 'retry',
        message: `You've fixed ${foundFixed} out of ${exercise.correctionData.mistakes.length} errors. Keep looking!`,
        explanation: remainingMistakes[0] ? `Focus on: ${remainingMistakes[0].explanation}` : undefined,
      };
    }
  }

  // Circumlocution Evaluation
  if (exercise.kind === 'circumlocution' && exercise.circumlocutionData) {
    const hasForbidden = exercise.forbiddenWords?.some(w => normalized.includes(w.toLowerCase()));
    if (hasForbidden) {
      const forbidden = exercise.forbiddenWords?.find(w => normalized.includes(w.toLowerCase()));
      return { ...base, outcome: 'retry', message: `Oops! You used a forbidden word: '${forbidden}'. Try to explain it without that word.` };
    }

    if (exercise.answerCheck) return undefined;

    const missingKeywords = exercise.circumlocutionData.requiredKeywords.filter(kw => !normalized.includes(kw.toLowerCase()));

    if (missingKeywords.length > 0) {
      return {
        ...base,
        outcome: 'retry',
        message: 'You\'re on the right track, but your description isn\'t quite clear enough yet.',
        explanation: 'Try to be more specific about the purpose or function of the concept.',
      };
    }

    if (exercise.minimumLength && normalized.length < exercise.minimumLength) {
      return {
        ...base,
        outcome: 'retry',
        message: 'Your description is a bit too short for a B2 level. Can you expand on it?',
        explanation: 'Use full sentences to explain the nuances.',
      };
    }

    return {
      ...base,
      outcome: 'correct',
      message: `Great description! You successfully explained '${exercise.circumlocutionData.concept}' without the easy terms.`,
      changeModifier: (base.changeModifier || 0) + 5,
    };
  }

  // Nuance Drill Evaluation
  if (exercise.kind === 'nuance-drill' && !exercise.answerCheck) {
    const particles = ['even', 'hoor', 'maar', 'toch', 'nou', 'eens', 'misschien', 'eigenlijk'];
    const usedParticles = particles.filter(p => normalized.includes(p));

    if (usedParticles.length === 0) {
      return {
        ...base,
        outcome: 'retry',
        message: 'Technically correct, but still a bit stiff. Can you add a modal particle to soften it?',
        explanation: 'Try adding \'even\', \'hoor\', or \'maar\' to sound more natural.',
      };
    }

    return {
      ...base,
      outcome: 'correct',
      message: `Nice! Adding '${usedParticles[0]}' makes the sentence sound much more natural.`,
      changeModifier: (base.changeModifier || 0) + 3,
      pragmaticScore: 85,
    };
  }

  // Collocation Drill Evaluation
  if (exercise.kind === 'collocation-drill') {
    if (exercise.target && normalized === normalizeAnswer(exercise.target)) {
      return {
        ...base,
        outcome: 'correct',
        message: 'Exactly! That\'s the most natural pairing.',
        evidence: { skills: base.skills.filter(skill => skill !== 'speaking' && skill !== 'automaticity'), vocabulary: exercise.vocabulary },
        changeModifier: (base.changeModifier || 0) + 2,
      };
    } else if (exercise.forbiddenWords?.some(w => normalized.includes(w.toLowerCase()))) {
      return {
        ...base,
        outcome: 'retry',
        message: 'That\'s an \'Anglicism\' or a literal translation. It\'s technically understandable, but not how a native speaker would say it.',
        explanation: 'In Dutch, we use specific verbs with certain nouns. For example, you \'take\' a decision (besluit nemen) rather than \'make\' it.',
      };
    }
    return { ...base, outcome: 'retry', message: 'Not quite the most natural word. Try another option!' };
  }

  // Cohesion Drill Evaluation
  if (exercise.kind === 'cohesion-drill') {
    const targetText = normalizeAnswer(exercise.target || '');
    if (targetText && normalized === targetText) {
      return {
        ...base,
        outcome: 'correct',
        message: 'Excellent! You reordered the sentences into a logical, coherent paragraph.',
        evidence: { skills: base.skills.filter(skill => skill === 'coherence' || skill === 'analysis') },
        changeModifier: (base.changeModifier || 0) + 4,
      };
    } else {
      return {
        ...base,
        outcome: 'retry',
        message: 'The logic isn\'t quite right yet. Look at the transitions between sentences.',
        explanation: exercise.explanation || 'Try to identify the introduction, the supporting points, and the conclusion.',
      };
    }
  }

  // Summary Challenge Evaluation
  if (exercise.kind === 'summary-challenge') {
    if (!normalized) return { ...base, outcome: 'retry', message: 'Write a summary before continuing.' };
    const labels = exercise.summaryPoints?.map(point => point.label).join('; ');
    return {
      ...base,
      outcome: 'acceptable',
      selfCheck: true,
      message: 'Summary saved for self-check. This app cannot verify what your summary means.',
      explanation: `Check that each statement agrees with the article and that you used your own words.${labels ? ` Compare these points: ${labels}.` : ''}`,
    };
  }

  return undefined;
}
