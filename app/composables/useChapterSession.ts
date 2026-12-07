import type { Attempt, Chapter, Feedback, PersistedSession, PracticeCriterion, PracticeRating } from '~/types/learning';
import { evaluateResponse, type EvaluationContext } from '~/utils/evaluateResponse';
import { useLearnerMemory } from '~/composables/useLearnerMemory';
import { useChapterCompletion } from '~/composables/useChapterCompletion';

const key = (slug: string) => `dutch-adventure-session-${slug}`;
const firstStage = (chapter: Chapter) => chapter.stages.findIndex(stage => stage.exercises.length > 0);
const fresh = (chapter: Chapter): PersistedSession => ({
  chapterSlug: chapter.slug,
  stageIndex: Math.max(0, firstStage(chapter)),
  exerciseIndex: 0,
  attempts: [],
  completed: false,
  memory: {
    overall: {
      recognition: 0, meaning: 0, production: 0, automaticity: 0,
      listening: 0, speaking: 0, spelling: 0, pragmatic: 0,
      coherence: 0, idiomatic: 0, grammar: 0,
      writing: 0, reading: 0, flexibility: 0, interaction: 0, analysis: 0,
    },
    vocabulary: {},
    grammar: {},
    idioms: {},
  },
});

export function useChapterSession(chapter: Chapter) {
  const state = useState<PersistedSession>(`chapter-session-${chapter.slug}`, () => fresh(chapter));
  const response = ref('');
  const hydrated = useState(`chapter-session-hydrated-${chapter.slug}`, () => false);
  const learnerMemory = useLearnerMemory();
  const completion = useChapterCompletion();

  const stage = computed(() => chapter.stages[state.value.stageIndex]);
  const exercise = computed(() => stage.value?.exercises[state.value.exerciseIndex]);
  const lastAttempt = computed(() => state.value.attempts[state.value.attempts.length - 1]);

  const startTime = ref(Date.now());
  watch(() => exercise.value?.id, () => {
    startTime.value = Date.now();
  });

  function persist() {
    state.value.stageId = stage.value?.id;
    state.value.exerciseId = exercise.value?.id;
    if (import.meta.client) {
      localStorage.setItem(key(chapter.slug), JSON.stringify(state.value));
    }
  }
  function hydrate() {
    learnerMemory.hydrate();
    if (hydrated.value || !import.meta.client) return;
    try {
      const parsed = JSON.parse(localStorage.getItem(key(chapter.slug)) ?? '');
      if (parsed?.chapterSlug === chapter.slug && Array.isArray(parsed.attempts)) {
        state.value = { ...fresh(chapter), ...parsed, completed: parsed.completed === true };
        if (!state.value.completed) {
          const saved = state.value;
          const stageById = chapter.stages.findIndex(candidate => candidate.id === saved.stageId);
          const stageByExercise = chapter.stages.findIndex(candidate => candidate.exercises.some(item => item.id === saved.exerciseId));
          const sameStageExercise = chapter.stages[stageById]?.exercises.findIndex(item => item.id === saved.exerciseId) ?? -1;
          if (sameStageExercise >= 0) {
            saved.stageIndex = stageById;
            saved.exerciseIndex = sameStageExercise;
          } else if (stageByExercise >= 0) {
            saved.stageIndex = stageByExercise;
            saved.exerciseIndex = chapter.stages[stageByExercise]!.exercises.findIndex(item => item.id === saved.exerciseId);
          } else if (!saved.stageId && !saved.exerciseId && exercise.value) {
            // Keep a valid index-only save from an older version.
          } else {
            saved.stageIndex = chapter.stages[stageById]?.exercises.length ? stageById : Math.max(0, firstStage(chapter));
            saved.exerciseIndex = 0;
          }
          persist();
        }
        completion.setCompleted(chapter.slug, state.value.completed);
      }
    } catch { /* Corrupt sessions are discarded. */ }
    hydrated.value = true;
  }
  function submit(answer = response.value, context?: EvaluationContext): Feedback | undefined {
    if (!exercise.value) return;
    const responseTime = (Date.now() - startTime.value) / 1000;
    const feedback = evaluateResponse(exercise.value, answer, context);
    const attempt: Attempt = { exerciseId: exercise.value.id, answer, feedback, createdAt: new Date().toISOString() };
    state.value.attempts = [...state.value.attempts, attempt];
    learnerMemory.record(
      feedback.skills,
      feedback.outcome,
      feedback.vocabulary,
      feedback.grammar,
      feedback.idioms,
      feedback.changeModifier,
      answer,
      exercise.value.prompt,
      feedback,
      responseTime,
    );
    persist();
    response.value = '';
    return feedback;
  }
  function reflect(criterion: PracticeCriterion, rating: PracticeRating) {
    const attempt = lastAttempt.value;
    if (!attempt || attempt.exerciseId !== exercise.value?.id) return;
    attempt.reflection = { ...attempt.reflection, [criterion]: rating };
    persist();
  }
  function advance() {
    if (state.value.completed) return;
    const nextStage = chapter.stages.findIndex((candidate, index) => index > state.value.stageIndex && candidate.exercises.length > 0);
    if (stage.value && state.value.exerciseIndex < stage.value.exercises.length - 1) {
      state.value.exerciseIndex++;
    } else if (nextStage >= 0) {
      state.value.stageIndex = nextStage;
      state.value.exerciseIndex = 0;
    } else {
      state.value.completed = true;
      state.value.completedAt = new Date().toISOString();
      completion.setCompleted(chapter.slug, true);
    }
    persist();
  }
  function reset() {
    state.value = fresh(chapter);
    response.value = '';
    completion.setCompleted(chapter.slug, false);
    persist();
  }
  return { state, response, hydrated, stage, exercise, lastAttempt, hydrate, submit, reflect, advance, reset, memory: learnerMemory.memory };
}
