<script setup lang="ts">
import type { CourseSense } from '~/data/course/lexicon';
import type { PilotLesson, PilotPhase } from '~/types/learning';
import { steps, assess, promptFor, hasEntryText, type Work } from '~/utils/pilotEvidence';
import { startExchange } from '~/utils/pilotDialogue';
const props = defineProps<{ lesson: PilotLesson; work: Work; vocabulary?: CourseSense }>();
const emit = defineEmits<{ close: [] }>();
const w = computed(() => props.work);
const phase = computed(() => w.value.phase);
const question = computed(() => promptFor(props.lesson, phase.value));
const samples = computed(() => w.value.samples.filter((s) => s.phase === phase.value));
const last = computed(() => samples.value.at(-1));
const isListening = computed(() => phase.value === 'gist' || phase.value === 'detail');
const delayed = computed(() => phase.value.startsWith('day'));
const partner = ref(
  (phase.value === 'exchange' || phase.value === 'day7') && last.value?.mode === 'partner',
);
const heading = ref<HTMLElement>();
const title = ref<HTMLElement>();
const labels: Record<string, string> = {
  entry: 'Start here',
  gist: 'Listen for the main idea',
  detail: 'Listen for details',
  build: 'Build a sentence',
  exchange: 'Take turns',
  write: 'Write and revise',
  transfer: 'Try a new situation',
  reflect: 'Look back',
};
const textVisible = computed(
  () =>
    phase.value === 'build' ||
    (['entry', 'exchange', 'write'].includes(phase.value) && hasEntryText(props.lesson)),
);
function support(label: string) {
  if (!w.value.support.includes(label)) w.value.support.push(label);
}
let active = 0;
let tick = 0;
function activity() {
  const now = Date.now();
  if (tick && now - tick < 60000) active += now - tick;
  tick = now;
}
onMounted(() => {
  tick = Date.now();
  title.value?.focus();
});
function save() {
  const work = w.value;
  const answer = work.draft.trim();
  if (!answer) return;
  activity();
  const p = phase.value;
  if (p === 'exchange' && partner.value)
    work.exchange = { ...startExchange(), slot: work.exchange.slot };
  const input =
    isListening.value && work.support.includes('transcript')
      ? 'reading'
      : partner.value
        ? 'live'
        : isListening.value
          ? work.support.includes('device audio') || work.support.includes('recorded audio')
            ? 'audio'
            : 'unobserved'
          : 'unobserved';
  const result = assess(props.lesson, p, answer, work.exchange);
  work.samples.push({
    input,
    priorExposure: !!work.exposed || !!last.value,
    assessed: false,
    itemId: props.lesson.id + '/' + p,
    phase: p,
    version: props.lesson.version,
    at: Date.now(),
    answer,
    mode: partner.value ? 'partner' : 'typed',
    seconds: Math.round(active / 1000),
    support: [...work.support],
    revision: !!last.value,
    ...result,
    ratings: {},
    reviewer: partner.value ? 'partner' : 'self',
    exchange: p === 'exchange' ? JSON.parse(JSON.stringify(work.exchange)) : undefined,
  });
  active = 0;
  work.draft = '';
}
function next(skip = false) {
  const work = w.value;
  const current = phase.value;
  if (delayed.value) {
    work.reviews.push(current);
    work.phase = 'reflect';
  } else if (current === 'reflect') {
    work.finished ??= Date.now();
  } else {
    const nextStep = steps[steps.indexOf(current) + 1]!;
    work.phase = skip ? 'transfer' : nextStep;
  }
  work.support = current === 'gist' ? [...work.support] : skip ? ['entry skip'] : [];
  if (work.phase === 'exchange') work.exchange = startExchange();

  work.draft = '';
  partner.value = false;
  active = 0;
  tick = Date.now();
  if (current.startsWith('day') || current === 'reflect') {
    emit('close');
    return;
  }
  nextTick(() => heading.value?.focus());
}
const showModels = computed(() => samples.value.length >= 2 && question.value.models.length);
const canAdvance = computed(
  () => last.value && (phase.value !== 'write' || last.value.revision) && !w.value.draft.trim(),
);
const chosenModels = computed(() => {
  const models = question.value.models;
  if (phase.value === 'write' && props.lesson.id === 'a2-34' && w.value.exchange.slot)
    return [models[w.value.exchange.slot === 'thursday' ? 1 : 0]];
  return models;
});
</script>
<template>
  <article @keydown="activity" @click="activity">
    <button @click="emit('close')">← All lessons</button>
    <p class="eyebrow">{{ lesson.id }} · {{ lesson.minutes }} min</p>
    <h1 ref="title" tabindex="-1" lang="nl">{{ lesson.title }}</h1>
    <p>{{ lesson.outcome }}</p>
    <div v-if="!delayed" class="meter" aria-hidden="true">
      <i v-for="(step, i) in steps" :key="step" :class="{ reached: i <= steps.indexOf(phase) }" />
    </div>
    <section :key="phase" class="paper">
      <h2 ref="heading" tabindex="-1">
        {{
          delayed
            ? 'Review · ' + phase.slice(3) + ' days'
            : steps.indexOf(phase) + 1 + ' / 8 · ' + labels[phase]
        }}
      </h2>
      <p v-if="phase === 'entry'">
        {{ lesson.support }}. Use fictional details. Text and feedback stay on this device.
      </p>
      <blockquote v-if="textVisible">{{ lesson.text }}</blockquote>
      <details
        v-if="phase === 'entry' || phase === 'build'"
        @toggle="($event.target as HTMLDetailsElement).open && support('bridge')"
      >
        <summary>Need a starting point?</summary>
        {{ lesson.bridge }}
      </details>
      <PilotAudio v-if="isListening" :lesson="lesson" @support="support" />
      <div v-if="phase === 'build'">
        <p>{{ lesson.grammar }}</p>
        <p>{{ lesson.sound }}</p>
        <template v-if="vocabulary">
          <p>
            <strong lang="nl">{{ vocabulary.form }}</strong> · {{ vocabulary.status }} ·
            {{ vocabulary.meaning }}
          </p>
          <p lang="nl">{{ vocabulary.example }}</p>
        </template>
        <p lang="nl">{{ lesson.forms.productive.join(' · ') }}</p>
        <p>{{ lesson.forms.receptive.join(' • ') }}</p>
        <p>{{ lesson.personal }}</p>
        <PilotAudio :lesson="lesson" @support="support" />
      </div>
      <PilotRecorder v-if="phase === 'build' || phase === 'exchange'" />
      <p class="question">{{ question.prompt }}</p>
      <p v-if="partner && lesson.interruption && phase === 'exchange'">
        Give your partner the facilitator card for {{ lesson.id }}. Let them choose when to
        introduce the change.
      </p>
      <label v-if="phase === 'exchange' || phase === 'day7' || isListening"
        ><input name="partner" v-model="partner" type="checkbox" /> I am working with a partner and
        their separate card</label
      >
      <label v-if="partner && phase === 'exchange' && lesson.id === 'a2-34'"
        >Afgesproken dag
        <select v-model="w.exchange.slot" name="day">
          <option :value="undefined">Nog open</option>
          <option value="wednesday">Woensdag</option>
          <option value="thursday">Donderdag</option>
        </select></label
      >
      <PilotExchange
        v-if="phase === 'exchange' && !partner"
        :state="w.exchange"
        :id="lesson.id"
        :interruption="lesson.interruption"
        @change="w.exchange = $event"
        @support="support"
      />
      <details
        v-if="phase === 'write' && w.exchange.lines.length"
        @toggle="($event.target as HTMLDetailsElement).open && support('conversation notes')"
      >
        <summary>Review the conversation</summary>
        <p v-for="(line, i) in w.exchange.lines" :key="i">{{ line }}</p>
      </details>
      <template
        v-if="
          (phase !== 'exchange' || partner || w.exchange.step === 'done') &&
          (phase !== 'day7' || partner)
        "
      >
        <aside v-if="last" aria-live="polite">
          <strong>{{
            last.result === 'match'
              ? 'Checked response'
              : last.result === 'repair'
                ? 'Check the meaning'
                : 'For comparison · ungraded'
          }}</strong>
          <p v-if="isListening">Input · {{ last.input }} · no assessed credit</p>
          <p>{{ last.answer }}</p>
          <p>{{ last.feedback }}</p>
          <p v-if="!showModels && question.models.length && last.result !== 'match'">
            Try a second version to see an example.
          </p>
          <p v-if="last.support.length">Support · {{ last.support.join(', ') }}</p>
          <p v-if="phase === 'entry' && last.result !== 'match'">{{ lesson.bridge }}</p>
          <template v-if="showModels"
            ><strong>Possible answers</strong>
            <p v-for="model in chosenModels" :key="model" lang="nl">{{ model }}</p></template
          >
          <label
            ><input name="challenge" v-model="last.challenged" type="checkbox" /> Flag feedback for
            review</label
          >
          <details v-if="last.ratings">
            <summary>Record observations · {{ last.reviewer }}</summary>
            <p>Self-check and partner notes are unverified. Only rate what you observed.</p>
            <label
              v-for="goal in [
                ...lesson.rubric,
                'Comprehension',
                'Intelligibility',
                'Interaction',
                'Written outcome',
              ]"
              :key="goal"
              >{{ goal }}
              <select :name="goal" v-model="last.ratings[goal]">
                <option :value="undefined">Unobserved</option>
                <option>Supported</option>
                <option>Independent</option>
                <option>Transferred</option>
              </select>
            </label>
            <label
              >What did the listener write? What changed?<textarea
                name="observations"
                v-model="last.notes"
              />
            </label>
          </details>
        </aside>
        <label
          >{{
            last
              ? 'Revise or try again'
              : phase === 'exchange'
                ? 'Record the agreement and what the listener understood'
                : 'Your response'
          }}
          <textarea name="response" v-model="w.draft" :rows="phase === 'write' ? 7 : 3" lang="nl" />
        </label>
        <p v-if="phase === 'write'">
          First draft and revision are saved separately.
          {{ w.draft.trim() ? w.draft.trim().split(/\s+/).length : 0 }} words
        </p>
        <label
          ><input
            name="help"
            type="checkbox"
            :checked="w.support.includes('other help')"
            @change="
              ($event.target as HTMLInputElement).checked
                ? support('other help')
                : (w.support = w.support.filter((x) => x !== 'other help'))
            "
          />
          I used other help</label
        >
        <div class="actions">
          <button :disabled="!w.draft.trim()" :class="{ primary: !canAdvance }" @click="save">
            {{ last ? 'Save revision' : 'Save response' }}
          </button>
          <button v-if="last" @click="w.draft = last.answer">Edit my answer</button>
          <button v-if="canAdvance" class="primary" @click="next()">
            {{ delayed || phase === 'reflect' ? 'Finish' : 'Continue' }}
          </button>
          <button
            v-if="phase === 'entry' && last?.result === 'match' && !last.support.length"
            @click="next(true)"
          >
            Try independent task now
          </button>
        </div>
      </template>
      <button
        v-if="phase === 'exchange' && !partner"
        @click="
          w.exchange = startExchange();
          support('rehearsal');
        "
      >
        Restart conversation
      </button>
    </section>
  </article>
</template>
