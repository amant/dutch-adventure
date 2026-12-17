import { validValidation, type Validation } from '~/utils/courseValidation';
import type { CheckpointWork } from '~/data/course/assessment';
import type { PracticeWork } from '~/data/course/practice/author';
import { lessons } from '~/data/course';
import { startExchange } from '~/utils/pilotDialogue';
import { due, phases, type Work } from '~/utils/pilotEvidence';
import type { PilotLesson } from '~/types/learning';

const key = 'dutch-adventure-preview-v1';
interface Journal {
  schemaVersion: 1;
  work: Record<string, Work>;
  last?: string;
  validation?: Validation;
  checkpoints?: Record<string, CheckpointWork>;
  practice?: Record<string, PracticeWork>;
}
function empty(): Journal {
  return { schemaVersion: 1, work: {} };
}
export function usePilot() {
  const journal = useState<Journal>('preview-journal', empty);
  const loaded = useState('preview-loaded', () => false);
  const error = useState('preview-error', () => '');
  const now = ref(0);
  let timer: ReturnType<typeof setInterval>;
  onMounted(() => {
    now.value = Date.now();
    timer = setInterval(() => (now.value = Date.now()), 60000);
    if (loaded.value) return;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const data = JSON.parse(raw) as Journal;
        if (
          data.schemaVersion !== 1 ||
          !data.work ||
          typeof data.work !== 'object' ||
          Array.isArray(data.work)
        )
          throw Error();
        for (const w of Object.values(data.work)) {
          if (
            !phases.includes(w.phase) ||
            !Array.isArray(w.samples) ||
            !Array.isArray(w.reviews) ||
            !Array.isArray(w.support) ||
            !Array.isArray(w.exchange?.lines) ||
            typeof w.draft !== 'string' ||
            w.samples.some(
              (s) =>
                !s ||
                !Array.isArray(s.support) ||
                typeof s.answer !== 'string' ||
                typeof s.seconds !== 'number' ||
                !phases.includes(s.phase),
            )
          )
            throw Error();
        }
        if (
          data.checkpoints &&
          (typeof data.checkpoints !== 'object' ||
            Array.isArray(data.checkpoints) ||
            Object.values(data.checkpoints).some(
              (item) =>
                !Array.isArray(item?.observations) ||
                item.observations.some(
                  (entry) =>
                    !entry ||
                    !['A', 'B', 'C'].includes(entry.form) ||
                    typeof entry.response !== 'string' ||
                    typeof entry.at !== 'number',
                ),
            ))
        )
          throw Error();
        if (
          data.practice &&
          (typeof data.practice !== 'object' ||
            Array.isArray(data.practice) ||
            Object.values(data.practice).some(
              (set) =>
                !set?.items ||
                typeof set.items !== 'object' ||
                Array.isArray(set.items) ||
                Object.values(set.items).some(
                  (item) =>
                    !Array.isArray(item?.attempts) ||
                    (item.draft !== undefined && typeof item.draft !== 'string') ||
                    (item.support !== undefined && !Array.isArray(item.support)) ||
                    (item.exchange !== undefined && !Array.isArray(item.exchange.lines)) ||
                    item.attempts.some(
                      (attempt) =>
                        !attempt ||
                        typeof attempt.response !== 'string' ||
                        typeof attempt.at !== 'number' ||
                        !Array.isArray(attempt.support),
                    ),
                ),
            ))
        )
          throw Error();
        if (data.validation !== undefined && !validValidation(data.validation)) throw Error();
        journal.value = data;
      }
    } catch {
      error.value =
        'Cannot open the saved preview. Its original data remains on this device. Export it before clearing.';
    }
    loaded.value = true;
  });
  onBeforeUnmount(() => clearInterval(timer));
  watch(
    journal,
    () => {
      if (!loaded.value || error.value) return;
      try {
        localStorage.setItem(key, JSON.stringify(journal.value));
      } catch {
        error.value = 'Could not save. Export your work before leaving.';
      }
    },
    { deep: true, flush: 'sync' },
  );
  function begin(l: PilotLesson) {
    journal.value.last = l.id;
    journal.value.work[l.id] ??= {
      phase: 'entry',
      support: [],
      draft: '',
      exchange: startExchange(),
      reviews: [],
      samples: [],
    };
  }
  const recommendation = computed(() => {
    const { last, work } = journal.value;
    const review = lessons.find((l) => work[l.id] && due(work[l.id]!, now.value).length);
    const active = lessons.find(
      (l) =>
        l.id === last && work[l.id] && (!work[l.id]!.finished || work[l.id]!.phase !== 'reflect'),
    );
    const next = lessons.find((l) => !work[l.id]?.finished);
    return {
      lesson: review ?? active ?? next ?? lessons[0]!,
      reason: review
        ? 'Spaced review due'
        : active
          ? 'Continue where you paused'
          : next
            ? 'Next lesson'
            : 'Practise again',
    };
  });
  function clear() {
    localStorage.removeItem(key);
    loaded.value = false;
    journal.value = empty();
    error.value = '';
    loaded.value = true;
  }
  return { journal, now, loaded, error, recommendation, begin, clear, key };
}
