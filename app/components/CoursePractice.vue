<script setup lang="ts">
import {
  matchesPracticeAnswer,
  type PracticeSet,
  type PracticeWork,
  type PracticeItemWork,
} from '~/data/course/practice/author';
import { startExchange, type Exchange } from '~/utils/pilotDialogue';

const props = defineProps<{ set: PracticeSet; work?: PracticeWork }>();
const emit = defineEmits<{ close: []; save: [work: PracticeWork] }>();
const empty: PracticeWork = { items: {} };
const work = computed(() => props.work ?? empty);
const active = computed(
  () => props.set.activities.find(({ id }) => id === work.value.active) ?? props.set.activities[0]!,
);
const current = computed(() => work.value.items[active.value.id] ?? { attempts: [] });
const latest = computed(() => current.value.attempts.at(-1));
const completed = computed(
  () => props.set.activities.filter(({ id }) => work.value.items[id]?.attempts.length).length,
);
const next = computed(() => props.set.activities[props.set.activities.indexOf(active.value) + 1]);
const title = ref<HTMLElement>();
const activityHeading = ref<HTMLElement>();
const listening = computed(() => active.value.kind === 'listening');
const conversation = computed(() => active.value.kind === 'conversation');
const exchange = computed(() => current.value.exchange ?? startExchange());
const canSubmit = computed(() => !conversation.value || exchange.value.step === 'done');
const track = computed(() => ({
  track: listening.value ? props.set.track : 'A: ' + active.value.source,
}));
const drafts = computed({
  get: () => current.value.draft ?? '',
  set: (draft: string) => update({ draft }),
});
let lastAction = 0;
let activeTime = 0;
function activity() {
  const now = Date.now();
  if (lastAction && now - lastAction < 60000) activeTime += now - lastAction;
  lastAction = now;
}
onMounted(() => {
  lastAction = Date.now();
  title.value?.focus();
});

function change(id: string) {
  emit('save', { ...work.value, active: id });
  activeTime = 0;
  lastAction = Date.now();
  nextTick(() => activityHeading.value?.focus());
}
function update(fields: Partial<PracticeItemWork>, transcriptSeen = work.value.transcriptSeen) {
  emit('save', {
    ...work.value,
    transcriptSeen,
    active: active.value.id,
    items: { ...work.value.items, [active.value.id]: { ...current.value, ...fields } },
  });
}
function recordSupport(kind: string) {
  const support = [...new Set([...(current.value.support ?? []), kind])];
  update({ support }, work.value.transcriptSeen || (listening.value && kind === 'transcript'));
}
function updateExchange(value: Exchange) {
  update({ exchange: value });
}
function save() {
  const response = drafts.value.trim();
  if (!canSubmit.value || !response) return;
  const support = new Set(current.value.support ?? []);
  if (listening.value && work.value.transcriptSeen && !support.has('transcript'))
    support.add('transcript seen');
  update({
    draft: '',
    attempts: [
      ...current.value.attempts,
      {
        response,
        version: props.set.version,
        seconds: Math.round(activeTime / 1000),
        at: Date.now(),
        support: [...support],
        turns: conversation.value ? [...exchange.value.lines] : undefined,
      },
    ],
  });
  activeTime = 0;
}
</script>

<template>
  <article @click="activity" @keydown="activity">
    <button @click="emit('close')">← All lessons</button>
    <p class="eyebrow">{{ set.chapter.toUpperCase() }} · Additional practice</p>
    <h1 ref="title" tabindex="-1" lang="nl">{{ set.title }}</h1>
    <p>{{ completed }} of {{ set.activities.length }} activities attempted</p>
    <label>
      Choose an activity
      <select :value="active.id" @change="change(($event.target as HTMLSelectElement).value)">
        <option v-for="(item, index) in set.activities" :key="item.id" :value="item.id">
          {{ index + 1 }} · {{ item.kind }}{{ work.items[item.id]?.attempts.length ? ' ✓' : '' }}
        </option>
      </select>
    </label>
    <section :key="active.id" class="paper">
      <h2 ref="activityHeading" tabindex="-1">{{ active.kind }}</h2>
      <blockquote v-if="active.source" lang="nl">{{ active.source }}</blockquote>
      <PilotAudio
        v-if="listening || (active.kind === 'speaking' && active.source)"
        :lesson="track"
        @support="recordSupport"
      />
      <PilotRecorder v-if="active.kind === 'speaking'" />
      <p class="question">{{ active.prompt }}</p>
      <PilotExchange
        v-if="conversation"
        :id="active.id"
        :state="exchange"
        :interruption="active.interruption"
        @change="updateExchange"
        @support="recordSupport"
      />
      <button
        v-if="conversation && exchange.step !== 'start'"
        @click="
          update({
            exchange: startExchange(),
            support: [...new Set([...(current.support ?? []), 'rehearsal'])],
          })
        "
      >
        Restart conversation
      </button>
      <p v-if="active.kind === 'speaking'">
        Save a short note about what you practised. Recordings stay in this session.
      </p>
      <p v-else-if="conversation && canSubmit">
        Record the agreement or what still needs to happen.
      </p>
      <aside v-if="latest" aria-live="polite">
        <p>{{ latest.response }}</p>
        <template v-if="active.answers">
          <strong>{{
            matchesPracticeAnswer(latest.response, active.answers)
              ? 'Matches an example'
              : 'Compare your answer'
          }}</strong>
          <p>
            Possible answer · <span lang="nl">{{ active.answers[0] }}</span>
          </p>
        </template>
        <template v-else>
          <strong>For self-review</strong>
          <p v-if="active.criteria" lang="nl">{{ active.criteria }}</p>
          <p v-else>Check that your reply addresses the change and makes the next action clear.</p>
        </template>
        <p v-if="latest.support.length">Support · {{ latest.support.join(', ') }}</p>
        <details v-if="current.attempts.length > 1">
          <summary>Earlier responses</summary>
          <p v-for="(attempt, index) in current.attempts.slice(0, -1)" :key="index">
            {{ attempt.response }}
          </p>
        </details>
      </aside>
      <form v-if="canSubmit" @submit.prevent="save">
        <label>
          {{ latest ? 'Revise your response' : 'Your response' }}
          <textarea v-model="drafts" name="practice-response" rows="3" required lang="nl" />
        </label>
        <div class="actions">
          <button type="submit" class="primary" :disabled="!drafts.trim()">
            {{ latest ? 'Save revision' : 'Save response' }}
          </button>
          <button v-if="latest" type="button" @click="drafts = latest.response">
            Edit my answer
          </button>
          <button v-if="latest && next" type="button" @click="change(next.id)">
            Next activity
          </button>
        </div>
      </form>
    </section>
  </article>
</template>

<style scoped>
h2 {
  text-transform: capitalize;
}
</style>
