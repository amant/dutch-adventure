<script setup lang="ts">
import { followUps, type Validation } from '~/utils/courseValidation';
import { checkpoints } from '~/data/course/assessment';
import { courseSenses } from '~/data/course/lexicon';
import { practiceByChapter } from '~/data/course/practice';
import type { PracticeSet, PracticeWork } from '~/data/course/practice/author';
import { workshops } from '~/data/course/workshops';
import { lessons, levels, courseModules } from '~/data/course';
import { getChapter } from '~/data/chapters';
import { readSession, backups, restoreLegacy } from '~/utils/courseSave';
import { due, days, dayMs, completedLesson, activitySummary } from '~/utils/pilotEvidence';
import type { PilotLesson as Lesson, PilotPhase, Attempt } from '~/types/learning';

const { journal, now, loaded, error, recommendation, begin, clear, key } = usePilot();
function saveValidation(update: Partial<Validation>) {
  journal.value.validation = { placement: [], exams: [], ...journal.value.validation, ...update };
}
const placements = computed(() => journal.value.validation?.placement ?? []);
const seen = computed(() => journal.value.validation?.seen ?? []);
const dueSkills = computed(() => followUps(placements.value, now.value));
const rehearsals = computed(() => journal.value.validation?.exams ?? []);
const tab = ref('lessons');
const level = ref<(typeof levels)[number]>('A1');
const heading = ref<HTMLElement>();
const visibleModules = computed(() =>
  courseModules.filter((module) => module.level === level.value),
);
const visibleChecks = computed(() => checkpoints.filter((check) => check.level === level.value));
const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
const titles = new Map(lessons.map((lesson) => [lesson.id, lesson.title]));
const senses = new Map(courseSenses.map((sense) => [sense.introduced, sense]));
const activeSense = computed(() => selected.value && senses.get(selected.value.id));
const route = useRoute();
function followQuery() {
  tab.value = route.query.placement
    ? 'placement'
    : route.query.exams
      ? 'exams'
      : route.query.library
        ? 'library'
        : route.query.evidence
          ? 'evidence'
          : 'lessons';
}
watch(() => JSON.stringify(route.query), followQuery);
const selected = ref<Lesson>();
const selectedPractice = ref<PracticeSet>();
function openPractice(id: string) {
  selectedPractice.value = practiceByChapter.get(id);
  window.scrollTo(0, 0);
}
function savePractice(record: PracticeWork) {
  if (!selectedPractice.value) return;
  journal.value.practice = { ...journal.value.practice, [selectedPractice.value.chapter]: record };
}
function practiceProgress(id: string) {
  return Object.values(journal.value.practice?.[id]?.items ?? {}).filter(
    (item) => item.attempts.length,
  ).length;
}
const work = computed(() => journal.value.work);
const summaries = computed(() =>
  Object.fromEntries(Object.entries(work.value).map(([id, w]) => [id, activitySummary(w)])),
);
const current = computed(() => selected.value && work.value[selected.value.id]);
const legacy = ref<string[]>([]);
const baseline = ref<Record<string, Attempt[]>>({});
const confirmAction = ref('');
onMounted(() => {
  // Static hosting serves the same initial HTML for all preview query strings.
  followQuery();
  try {
    legacy.value = backups();
    const originalAttempts = new Map(
      [...new Set(lessons.map((l) => l.baseline))].map((slug) => [
        slug,
        readSession(getChapter(slug)!)?.attempts ?? [],
      ]),
    );
    for (const l of lessons) baseline.value[l.id] = originalAttempts.get(l.baseline) ?? [];
  } catch {
    /* Local storage may be disabled. */
  }
});
function open(l: Lesson, phase?: PilotPhase) {
  level.value = l.level;
  begin(l);
  const w = work.value[l.id]!;
  w.baseline ??= baseline.value[l.id] ?? [];
  const day = due(w, now.value)[0];
  const target =
    phase ??
    (w.finished && w.phase === 'reflect'
      ? day
        ? (('day' + day) as PilotPhase)
        : 'transfer'
      : w.phase);
  if (target !== w.phase) {
    w.phaseDrafts ??= {};
    w.phaseDrafts[w.phase] = w.draft;
    w.draft = w.phaseDrafts[target] ?? '';
    delete w.phaseDrafts[target];
    w.support = [];
  }
  w.phase = target;
  selected.value = l;
  window.scrollTo(0, 0);
}
function expose(l: Lesson) {
  begin(l);
  work.value[l.id]!.exposed = true;
  if (!work.value[l.id]!.support.includes('library')) work.value[l.id]!.support.push('library');
}
function close() {
  selected.value = undefined;
  selectedPractice.value = undefined;
  nextTick(() => heading.value?.focus());
  window.scrollTo(0, 0);
}
function download() {
  const data = {
    preview: journal.value,
    baseline: Object.fromEntries(
      lessons
        .filter((l, i) => lessons.findIndex((entry) => entry.baseline === l.baseline) === i)
        .map((l) => [l.baseline, baseline.value[l.id] ?? []]),
    ),
    damaged: error.value ? localStorage.getItem(key) : undefined,
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dutch-practice.json';
  a.click();
  URL.revokeObjectURL(url);
}
function confirm() {
  if (confirmAction.value === 'restore') {
    restoreLegacy();
    window.location.reload();
  } else clear();
  confirmAction.value = '';
}
</script>
<template>
  <div class="preview">
    <p v-if="error" role="alert">{{ error }}</p>
    <PilotLesson
      v-if="selected && current"
      :lesson="selected"
      :work="current"
      :vocabulary="activeSense"
      @close="close"
    />
    <CoursePractice
      v-else-if="selectedPractice"
      :key="selectedPractice.chapter"
      :set="selectedPractice"
      :work="journal.practice?.[selectedPractice.chapter]"
      @save="savePractice"
      @close="close"
    />
    <template v-else>
      <div class="eyebrow">Course preview · A1 to B2</div>
      <h1 ref="heading" tabindex="-1">Dutch in practice</h1>
      <p>
        Choose a situation, try it in Dutch and come back a week later. These draft lessons are for
        practice. Your course progress stays separate.
      </p>
      <nav class="actions" aria-label="Preview">
        <button
          v-for="name in ['lessons', 'placement', 'checkpoints', 'library', 'exams', 'evidence']"
          :key="name"
          :aria-pressed="tab === name"
          @click="tab = name"
        >
          {{ name }}
        </button>
      </nav>
      <label v-if="loaded && tab !== 'placement' && tab !== 'exams'">
        Course level
        <select v-model="level">
          <option v-for="item in levels" :key="item">{{ item }}</option>
        </select>
      </label>
      <template v-if="loaded">
        <template v-if="tab === 'lessons'">
          <button v-if="dueSkills.length" class="primary" @click="tab = 'placement'">
            Follow-up due · {{ dueSkills.map((p) => p.skill).join(', ') }}
          </button>
          <aside>
            <strong>{{ recommendation.reason }} · {{ recommendation.lesson.minutes }} min</strong>
            <h2>{{ recommendation.lesson.title }}</h2>
            <p>{{ recommendation.lesson.outcome }}</p>
            <button class="primary" @click="open(recommendation.lesson)">Open lesson →</button>
          </aside>
          <CoursePrimer v-if="level === 'A1'" />
          <h2>{{ level }} lessons</h2>
          <p>
            New to Dutch? Start with A1 01. Returning learners can take the entry check in any
            lesson. For a baseline, try the linked original chapter first.
          </p>
        </template>
        <template v-if="tab === 'evidence'">
          <h2>Practice record</h2>
          <div class="actions">
            <button @click="tab = 'placement'">
              Placement and follow-up · {{ placements.length }} samples
            </button>
            <button @click="tab = 'exams'">Exam rehearsals · {{ rehearsals.length }}</button>
          </div>
          <p>
            Completion records activity. A checked response only matches a specific exercise. Typed
            work gives no spoken credit. All broader skill judgements await review.
          </p>
          <p>
            The download includes the written responses in your preview and linked original
            chapters, placement and follow-up responses, access notes and exam rehearsals. Keep your
            file private.
          </p>
          <button @click="download">Export drafts and baseline attempts</button>
          <button @click="confirmAction = 'clear'">Delete preview data</button>
          <button v-if="legacy.length" @click="confirmAction = 'restore'">
            Restore original course saves
          </button>
          <aside v-if="confirmAction">
            <p>
              {{
                confirmAction === 'restore'
                  ? 'Replace updated course records with their pre-migration copies? Newer changes to those records will be lost.'
                  : 'Delete preview work on this device? Your original course is unaffected.'
              }}
            </p>
            <button @click="confirm">Confirm</button
            ><button @click="confirmAction = ''">Cancel</button>
          </aside>
        </template>
        <template v-if="tab === 'library'"
          ><h2>{{ level }} language in context</h2>
          <p>
            Opening a lesson here exposes study material. Practise the phrases again in a new
            situation.
          </p></template
        >
        <CoursePlacement
          v-if="tab === 'placement'"
          :records="placements"
          :seen="seen"
          @seen="saveValidation({ seen: [...seen, $event] })"
          :now="now"
          @save="saveValidation({ placement: [...placements, $event] })"
          @open="open(lessonById.get($event)!)"
        />
        <CourseExams
          v-else-if="tab === 'exams'"
          :records="rehearsals"
          @save="saveValidation({ exams: [...rehearsals, $event] })"
        />
        <template v-else-if="tab === 'checkpoints'">
          <h2>{{ level }} checkpoints</h2>
          <p>
            After the first task, repair one issue and try a parallel form. Return a week later for
            a different task. Records are local and unverified.
          </p>
          <details v-for="check in visibleChecks" :key="check.id" class="row">
            <summary>
              {{ check.kind }} · after {{ check.after.toUpperCase() }} ·
              {{ titles.get(check.after) }}
            </summary>
            <CourseCheckpoint
              :key="check.id"
              :checkpoint="check"
              :work="journal.checkpoints?.[check.id]"
              :now="now"
              :repair-title="titles.get(check.after)!"
              @save="
                (record) => (journal.checkpoints = { ...journal.checkpoints, [check.id]: record })
              "
              @repair="open(lessonById.get(check.after)!, 'build')"
            />
          </details>
        </template>
        <template v-else>
          <section v-for="module in visibleModules" :key="module.id">
            <h3>{{ module.title }}</h3>
            <template v-if="tab === 'library' && senses.get(module.id)">
              <p>
                <strong lang="nl">{{ senses.get(module.id)!.form }}</strong> ·
                {{ senses.get(module.id)!.status }}
              </p>
              <p>
                {{ senses.get(module.id)!.meaning }} ·
                <span lang="nl">{{ senses.get(module.id)!.example }}</span>
              </p>
              <div class="actions">
                Revisit the phrase
                <button
                  v-for="id in senses.get(module.id)!.practice"
                  :key="id"
                  @click="open(lessonById.get(id)!)"
                >
                  {{ id.toUpperCase() }} · {{ titles.get(id) }}
                </button>
              </div>
            </template>
            <section v-for="l in module.lessons" :key="l.id" class="row">
              <div class="line">
                <strong>{{ l.id.toUpperCase() }} · {{ l.title }}</strong
                ><span>{{ l.minutes }} min</span>
              </div>
              <p>{{ l.outcome }}</p>
              <template v-if="tab === 'lessons'">
                <div class="actions">
                  <button v-if="!work[l.id]?.finished" @click="open(l)">
                    {{ work[l.id] ? 'Resume' : 'Start' }}
                  </button>
                  <template v-else>
                    <strong>{{
                      completedLesson(work[l.id]) ? 'Completed' : 'Entry shortcut taken'
                    }}</strong>
                    <button
                      v-for="day in due(work[l.id]!, now)"
                      :key="day"
                      @click="open(l, ('day' + day) as PilotPhase)"
                    >
                      Day {{ day }} review
                    </button>
                    <button @click="open(l, 'transfer')">Retry independently</button>
                    <button v-if="work[l.id]?.phase !== 'reflect'" @click="open(l)">Resume</button>
                    <button @click="open(l, 'entry')">Revisit lesson</button>
                  </template>
                  <button @click="openPractice(l.id)">
                    Extra practice<span v-if="practiceProgress(l.id)">
                      · {{ practiceProgress(l.id) }} attempted</span
                    >
                  </button>
                  <NuxtLink v-if="l.id === 'a1-20'" to="/chapter/een-dagje-uit"
                    >Read the Thomas story and practise a new invitation</NuxtLink
                  >
                  <NuxtLink :to="'/chapter/' + l.baseline"
                    >Original chapter · {{ baseline[l.id]?.length ?? 0 }}
                    {{ baseline[l.id]?.length === 1 ? 'attempt' : 'attempts' }}</NuxtLink
                  >
                </div>
                <p v-if="work[l.id]?.finished">
                  Week card available
                  {{ new Date(work[l.id]!.finished! + 7 * dayMs).toLocaleDateString() }} with a
                  partner.
                </p>
              </template>
              <details
                v-else-if="tab === 'library'"
                @toggle="($event.target as HTMLDetailsElement).open && expose(l)"
              >
                <summary>Sounds, phrases and reading</summary>
                <blockquote>{{ l.text }}</blockquote>
                <p>{{ l.bridge }}</p>
                <p>{{ l.sound }}</p>
                <p>{{ l.grammar }}</p>
                <p v-for="(forms, status) in l.forms" :key="status">
                  <strong>{{ status }}</strong> · {{ forms.join(' • ') }}
                </p>
                <PilotAudio
                  :lesson="l"
                  @support="
                    (kind) => {
                      begin(l);
                      work[l.id]!.support.push(kind);
                    }
                  "
                />
                <NuxtLink :to="'/chapter/' + l.review">Further practice</NuxtLink>
              </details>
              <template v-else>
                <p>
                  Original chapter · {{ baseline[l.id]?.length ?? 0 }}
                  {{ baseline[l.id]?.length === 1 ? 'attempt' : 'attempts' }} ·
                  {{
                    completedLesson(work[l.id])
                      ? 'Lesson completed'
                      : work[l.id]?.finished
                        ? 'Entry shortcut taken'
                        : 'Pending'
                  }}
                </p>
                <button v-if="practiceProgress(l.id)" @click="openPractice(l.id)">
                  Review extra practice · {{ practiceProgress(l.id) }} attempted
                </button>
                <p v-if="summaries[l.id]">
                  {{ summaries[l.id]!.firstAttempts }} first responses ·
                  {{ summaries[l.id]!.supported }} with help ·
                  {{ summaries[l.id]!.revisions }} revisions ·
                  {{ summaries[l.id]!.flagged }} flagged ·
                  {{ summaries[l.id]!.activeSeconds }} active seconds
                </p>
                <details v-if="work[l.id]?.baseline?.length">
                  <summary>Original attempts before the preview</summary>
                  <p v-for="a in work[l.id]?.baseline" :key="a.createdAt">
                    {{ a.exerciseId }} · {{ a.answer }} · {{ a.feedback.outcome }} ·
                    {{ a.modality ?? 'mode unknown' }}
                  </p>
                </details>
                <p>
                  Reviews ·
                  {{
                    days
                      .map(
                        (d) =>
                          d +
                          'd ' +
                          (work[l.id]?.reviews.some((r) => r === 'day' + d) ? 'done' : 'pending'),
                      )
                      .join(' · ')
                  }}
                </p>
                <details v-for="s in work[l.id]?.samples" :key="s.at">
                  <summary>
                    {{ s.phase }} · {{ s.revision ? 'revision' : 'first response' }} ·
                    {{ s.result }} ·
                    {{ s.support.join(', ') || 'no reported help' }}
                  </summary>
                  <p v-for="(line, index) in s.exchange?.lines" :key="index">{{ line }}</p>
                  <p>{{ s.answer }}</p>
                  <p>{{ s.feedback }}</p>
                  <p>
                    {{ s.mode }} · input {{ s.input }} ·
                    {{ s.priorExposure ? 'previously exposed' : 'first encounter' }} ·
                    {{ s.seconds }} active seconds · {{ s.reviewer }}
                    {{ s.challenged ? '· flagged' : '' }}
                  </p>
                  <p v-for="(rating, goal) in s.ratings" :key="goal">{{ goal }} · {{ rating }}</p>
                  <p>{{ s.notes }}</p>
                </details>
              </template>
            </section>
          </section>
          <section v-if="level === 'B2' && tab === 'library'">
            <h2>Workshops and cultural electives</h2>
            <div v-for="item in workshops" :key="item.slug" class="row">
              <NuxtLink :to="'/chapter/' + item.slug">{{ getChapter(item.slug)?.title }}</NuxtLink>
              <p>
                {{ item.elective ? 'Cultural elective' : 'After ' + item.after.toUpperCase() }} ·
                {{ item.task }}
              </p>
            </div>
          </section>
        </template>
      </template>
      <NuxtLink to="/">← Return to the full course</NuxtLink>
    </template>
  </div>
</template>
<style lang="scss">
.preview {
  max-width: 48rem;
  margin: auto;
  padding: 1rem 0 4rem;
  color: $ink-navy;
  overflow-wrap: anywhere;
  h1 {
    text-transform: none;
    font-size: clamp(2rem, 5vw, 3rem);
  }
  h2 {
    font-size: 1.55rem;
    margin: 1rem 0;
  }
  .eyebrow {
    display: flex;
    color: $ocean-dark;
    margin: 1.25rem 0 0.65rem;
  }
  .paper,
  aside {
    padding: clamp(1rem, 4vw, 2rem);
    background: white;
    border: 1px solid $ocean-border;
    border-radius: $radius-md;
    margin: 1rem 0;
    box-shadow: $shadow-sm;
  }
  aside {
    border-top: 4px solid $ocean-primary;
    white-space: pre-line;
  }
  .row {
    padding: 1.2rem 0;
    border-top: 1px solid $ocean-border;
  }
  .line,
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1rem;
    margin: 0.5rem 0;
  }
  .line {
    justify-content: space-between;
    color: $ocean-dark;
    font-size: 1.1rem;
  }
  a,
  summary {
    color: $ocean-dark;
    text-decoration: underline;
    text-underline-offset: 0.2em;
    cursor: pointer;
    font-weight: 700;
    padding: 0.65rem 0;
  }
  button,
  textarea,
  input,
  select {
    font: inherit;
    max-width: 100%;
    border: 1px solid $ocean-primary;
    border-radius: $radius-sm;
    padding: 0.55rem 0.85rem;
    color: $ocean-dark;
    background: white;
  }
  button {
    cursor: pointer;
    min-height: 44px;
    font-weight: 700;
    margin: 0.25rem 0;
  }
  button:hover {
    background: $ocean-light;
  }
  button.primary,
  button[aria-pressed='true'] {
    background: $ocean-primary;
    color: white;
  }
  button:disabled {
    opacity: 0.55;
    cursor: default;
  }
  nav button {
    text-transform: capitalize;
  }
  label,
  textarea,
  select {
    display: block;
    margin: 0.6rem 0;
  }
  textarea {
    width: 100%;
    resize: vertical;
    color: $ink-dark;
  }
  audio {
    max-width: 100%;
    display: block;
  }
  blockquote {
    margin: 1rem 0;
    white-space: pre-line;
    background: $parchment-bg;
    border-left: 4px solid $gold-bright;
    padding: 1rem;
  }
  .question {
    font-size: 1.15rem;
    font-weight: 700;
    margin-top: 1.25rem;
  }
  .meter {
    display: flex;
    gap: 0.25rem;
    i {
      height: 5px;
      background: $ocean-border;
      flex: 1;
    }
    .reached {
      background: $ocean-primary;
    }
  }
  :focus {
    scroll-margin-block: 7rem;
  }
  :focus-visible {
    outline: 3px solid $gold-dark;
    outline-offset: 3px;
  }
}
</style>
