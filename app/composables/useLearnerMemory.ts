import { version, saveVersioned } from '~/utils/courseSave';
import type { LearnerMemory, SkillDimension, ConceptState, Feedback } from '~/types/learning';

const storageKey = 'dutch-adventure-memory';

const emptyConcept = (): ConceptState => ({
  recognition: 0,
  meaning: 0,
  production: 0,
  automaticity: 0,
  listening: 0,
  speaking: 0,
  spelling: 0,
  pragmatic: 0,
  coherence: 0,
  idiomatic: 0,
  grammar: 0,
  writing: 0,
  reading: 0,
  flexibility: 0,
  interaction: 0,
  analysis: 0,
  encounters: 0,
  practices: 0,
  successes: 0,
  verifiedSuccesses: 0,
  verifiedRecalls: 0,
});

const emptyMemory = (): LearnerMemory => ({
  ...version,
  overall: {
    recognition: 0,
    meaning: 0,
    production: 0,
    automaticity: 0,
    listening: 0,
    speaking: 0,
    spelling: 0,
    pragmatic: 0,
    coherence: 0,
    idiomatic: 0,
    grammar: 0,
    writing: 0,
    reading: 0,
    flexibility: 0,
    interaction: 0,
    analysis: 0,
  },
  vocabulary: {},
  grammar: {},
  idioms: {},
  recentRedlines: [],
});

export function useLearnerMemory() {
  const memory = useState<LearnerMemory>('learner-memory', emptyMemory);
  const hydrated = useState('learner-memory-hydrated', () => false);

  function hydrate() {
    if (hydrated.value || !import.meta.client) return;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Migration/Sanitization
        const fresh = emptyMemory();
        if (parsed.overall) {
          for (const skill of Object.keys(fresh.overall) as SkillDimension[]) {
            if (typeof parsed.overall[skill] === 'number') {
              fresh.overall[skill] = Math.max(0, Math.min(100, parsed.overall[skill]));
            }
          }
        }
        const normalizeConcepts = (concepts: unknown): Record<string, ConceptState> => {
          if (!concepts || typeof concepts !== 'object') return {};
          return Object.fromEntries(Object.entries(concepts as Record<string, Partial<ConceptState>>).filter(([, item]) => item && typeof item === 'object').map(([key, concept]) => [
            key,
            {
              ...emptyConcept(),
              ...concept,
              practices: typeof concept.practices === 'number' ? concept.practices : 0,
              verifiedSuccesses: typeof concept.verifiedSuccesses === 'number' ? concept.verifiedSuccesses : 0,
              verifiedRecalls: typeof concept.verifiedRecalls === 'number' ? concept.verifiedRecalls : 0,
            },
          ]));
        };
        if (parsed.vocabulary) fresh.vocabulary = normalizeConcepts(parsed.vocabulary);
        if (parsed.grammar) fresh.grammar = normalizeConcepts(parsed.grammar);
        if (parsed.idioms) fresh.idioms = normalizeConcepts(parsed.idioms);
        if (Array.isArray(parsed.recentRedlines)) fresh.recentRedlines = parsed.recentRedlines;
        memory.value = fresh;
      }
    } catch { /* Fail safe */ }
    hydrated.value = true;
  }

  function record(
    skills: SkillDimension[],
    outcome: 'correct' | 'acceptable' | 'retry',
    vocabulary?: string[],
    grammar?: string[],
    idioms?: string[],
    changeModifier: number = 0,
    snippet?: string,
    prompt?: string,
    feedback?: Partial<Feedback>,
    responseTime?: number,
  ) {
    const evidence = outcome === 'retry' ? undefined : feedback?.evidence;
    const verifiedSkills = (evidence?.skills ?? []).filter(skill => skills.includes(skill));
    const verifiedVocabulary = verifiedSkills.length ? evidence?.vocabulary ?? [] : [];
    const verifiedGrammar = verifiedSkills.length ? evidence?.grammar ?? [] : [];
    const verifiedIdioms = verifiedSkills.length ? evidence?.idioms ?? [] : [];
    const baseChange = outcome === 'correct' ? 12 : 8;
    const change = verifiedSkills.length > 0 ? Math.max(1, baseChange + changeModifier) : 0;
    const next = JSON.parse(JSON.stringify(memory.value)) as LearnerMemory;

    // Update redlines if needed
    if (feedback && (outcome === 'acceptable' || outcome === 'retry') && (feedback.teacherCorrection || feedback.correction) && prompt && snippet) {
      const redline = {
        id: Math.random().toString(36).substr(2, 9),
        exerciseId: 'recorded-session',
        prompt,
        userAnswer: snippet,
        naturalCorrection: feedback.teacherCorrection?.natural || feedback.correction || '',
        explanation: feedback.teacherCorrection?.explanation || feedback.explanation || feedback.message || '',
        date: new Date().toISOString(),
        vocabulary,
        grammar,
      };
      if (!next.recentRedlines) next.recentRedlines = [];
      next.recentRedlines.unshift(redline);
      if (next.recentRedlines.length > 10) next.recentRedlines.pop();

      // Also add to concepts
      const addToConceptRedline = (key: string, dict: Record<string, ConceptState>) => {
        if (!dict[key]) dict[key] = emptyConcept();
        if (!dict[key].redlineHistory) dict[key].redlineHistory = [];
        dict[key].redlineHistory!.unshift({
          userAnswer: snippet,
          naturalCorrection: redline.naturalCorrection,
          date: redline.date,
        });
        if (dict[key].redlineHistory!.length > 5) dict[key].redlineHistory!.pop();
      };
      vocabulary?.forEach(v => addToConceptRedline(v, next.vocabulary));
      grammar?.forEach(g => addToConceptRedline(g, next.grammar));
      idioms?.forEach(i => addToConceptRedline(i, next.idioms));
    }

    // Update overall
    for (const skill of verifiedSkills) {
      next.overall[skill] = Math.min(100, (next.overall[skill] || 0) + change);
    }

    // Update concepts
    const updateConcept = (key: string, dict: Record<string, ConceptState>, isVerified: boolean) => {
      if (!dict[key]) dict[key] = emptyConcept();

      dict[key].encounters++;
      dict[key].practices = (dict[key].practices || 0) + 1;
      dict[key].lastEncountered = new Date().toISOString();

      if (responseTime !== undefined) {
        if (!dict[key].responseTimes) dict[key].responseTimes = [];
        dict[key].responseTimes!.unshift(responseTime);
        if (dict[key].responseTimes!.length > 10) dict[key].responseTimes!.pop();
      }

      if (snippet && isVerified) {
        if (!dict[key].usageHistory) dict[key].usageHistory = [];
        if (!dict[key].usageHistory!.some(u => u.snippet === snippet)) {
          dict[key].usageHistory!.unshift({
            snippet,
            prompt: prompt || '',
            date: new Date().toISOString(),
            pragmaticScore: feedback?.pragmaticScore,
          });
          if (dict[key].usageHistory!.length > 5) dict[key].usageHistory!.pop();
        }
      }

      if (isVerified) {
        dict[key].successes++;
        dict[key].verifiedSuccesses = (dict[key].verifiedSuccesses || 0) + 1;
        if (verifiedSkills.includes('production')) {
          dict[key].verifiedRecalls = (dict[key].verifiedRecalls || 0) + 1;
          dict[key].verifiedProduction = Math.min(100, (dict[key].verifiedProduction ?? 0) + change);
        }
      }

      if (isVerified) {
        for (const skill of verifiedSkills) {
          const currentVal = dict[key][skill];
          if (typeof currentVal === 'number') {
            dict[key][skill] = Math.min(100, currentVal + change);
          }
        }
      }
    };

    if (vocabulary) vocabulary.forEach(v => updateConcept(v, next.vocabulary, verifiedVocabulary.includes(v)));
    if (grammar) grammar.forEach(g => updateConcept(g, next.grammar, verifiedGrammar.includes(g)));
    if (idioms) idioms.forEach(i => updateConcept(i, next.idioms, verifiedIdioms.includes(i)));

    memory.value = next;
    if (import.meta.client) saveVersioned(storageKey, next);
  }

  function recordExposure(word: string) {
    const next = JSON.parse(JSON.stringify(memory.value)) as LearnerMemory;
    if (!next.vocabulary[word]) next.vocabulary[word] = emptyConcept();

    next.vocabulary[word].encounters++;
    next.vocabulary[word].lastEncountered = new Date().toISOString();
    memory.value = next;
    if (import.meta.client) saveVersioned(storageKey, next);
  }

  function reset() {
    memory.value = emptyMemory();
    if (import.meta.client) localStorage.removeItem(storageKey);
  }

  function getWeakConcepts(limit = 5) {
    const vList = Object.entries(memory.value.vocabulary)
      .map(([key, state]) => ({
        key,
        score: (state.production + state.automaticity) / 2,
        ratio: state.encounters > 0 ? (state.verifiedSuccesses || 0) / state.encounters : 1,
      }))
      .sort((a, b) => a.score - b.score || a.ratio - b.ratio)
      .slice(0, limit)
      .map(i => i.key);

    const gList = Object.entries(memory.value.grammar)
      .map(([key, state]) => ({
        key,
        score: (state.production + state.automaticity) / 2,
        ratio: state.encounters > 0 ? (state.verifiedSuccesses || 0) / state.encounters : 1,
      }))
      .sort((a, b) => a.score - b.score || a.ratio - b.ratio)
      .slice(0, Math.ceil(limit / 2))
      .map(i => i.key);

    return { vocabulary: vList, grammar: gList };
  }

  function getFrontierConcepts(limit = 3) {
    const vList = Object.entries(memory.value.vocabulary)
      .filter(([_, state]) => state.recognition > 60 && state.production < 30)
      .map(([key, state]) => ({
        key,
        kind: 'vocabulary' as const,
        passive: state.recognition,
        active: state.production,
      }));

    const gList = Object.entries(memory.value.grammar)
      .filter(([_, state]) => state.recognition > 60 && state.production < 30)
      .map(([key, state]) => ({
        key,
        kind: 'grammar' as const,
        passive: state.recognition,
        active: state.production,
      }));

    return [...vList, ...gList]
      .sort((a, b) => b.passive - a.passive)
      .slice(0, limit);
  }

  function getWordState(word: string) {
    const state = memory.value.vocabulary[word.toLowerCase().replace(/[.,!?;:()]/g, '').trim()];
    if (!state) return 'new';
    if ((state.verifiedProduction ?? 0) > 80) return 'mastered';
    if (state.recognition > 60 && state.production < 30) return 'frontier';
    if (state.recognition > 40) return 'recognized';
    return 'new';
  }

  return { memory, hydrated, hydrate, record, recordExposure, reset, getWeakConcepts, getFrontierConcepts, getWordState };
}
