import type { Attempt, Chapter, Feedback, PersistedSession, PracticeCriterion, PracticeRating } from '~/types/learning';
import { evaluateResponse, type EvaluationContext } from '~/utils/evaluateResponse';
import { useLearnerMemory } from '~/composables/useLearnerMemory';
import { useChapterCompletion } from '~/composables/useChapterCompletion';
import { version, readSession, saveVersioned, sessionKey } from '~/utils/courseSave';

const firstStage = (chapter: Chapter) => chapter.stages.findIndex(stage => stage.exercises.length > 0);
const fresh = (chapter: Chapter): PersistedSession => ({
  ...version,
  completedItems: [],
  completedStages: [],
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
      saveVersioned(sessionKey(chapter.slug), state.value);
    }
  }
  function hydrate() {
    learnerMemory.hydrate();
    if (hydrated.value || !import.meta.client) return;
    try {
      const saved = readSession(chapter);
      if (saved) {
        state.value = { ...fresh(chapter), ...saved };
        if (!saved.completed) persist();
        completion.setCompleted(chapter.slug, state.value.completed);
      }
    } catch { /* Corrupt sessions are discarded. */ }
    hydrated.value = true;
  }
  function submit(answer = response.value, context?: EvaluationContext): Feedback | undefined {
    if (!exercise.value) return;
    const responseTime = (Date.now() - startTime.value) / 1000;
    const feedback = evaluateResponse(exercise.value, answer, context);
    const attempt: Attempt = {
      ...version,
      itemId: chapter.slug + '/' + exercise.value.id,
      modality: exercise.value.listeningOptions ? 'choice' : context?.isSpeaking ? 'voice' : 'typed',
      support: context?.usedTranscript ? ['transcript'] : [],
      responseSeconds: responseTime,
      exerciseId: exercise.value.id,
      answer,
      feedback,
      createdAt: new Date().toISOString(),
    };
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
    const done = new Set(state.value.completedItems);
    if (exercise.value) done.add(exercise.value.id);
    state.value.completedItems = [...done];
    state.value.completedStages = chapter.stages
      .filter(s => s.exercises.length && s.exercises.every(e => done.has(e.id)))
      .map(s => s.id);
    // Finish the current sequence before returning to newly inserted material.
    const pending = chapter.stages.flatMap((s, stageIndex) =>
      s.exercises.map((e, exerciseIndex) => ({ stageIndex, exerciseIndex, id: e.id })),
    ).filter(item => !done.has(item.id));
    const next = pending.find(item => item.stageIndex > state.value.stageIndex ||
      (item.stageIndex === state.value.stageIndex && item.exerciseIndex > state.value.exerciseIndex),
    ) ?? pending[0];
    if (next) {
      state.value.stageIndex = next.stageIndex;
      state.value.exerciseIndex = next.exerciseIndex;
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
