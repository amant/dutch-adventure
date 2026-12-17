<script setup lang="ts">
import type { Skill, Task } from '~/data/course/placement';
import type { ResponseRecord } from '~/utils/courseValidation';

const props = defineProps<{ task: Task; skill: Skill; limit?: number; dutch?: boolean }>();
const emit = defineEmits<{ save: [record: ResponseRecord] }>();
const answer = ref('');
const spoken = ref(false);
const heard = ref(false);
const help = ref(false);
const accommodation = ref('');
const support = ref<string[]>([]);
const oral = computed(() => props.skill === 'Speaking' || props.skill === 'Interaction');
const listening = props.skill === 'Listening';
const transcript = computed(() => support.value.includes('transcript'));
const started = ref(!props.limit);
const feedback = ref<HTMLElement>();
const prompt = ref<HTMLElement>();
const submitted = ref(false);
const stopped = ref(false);
function finishTiming() {
  if (stopped.value) return;
  clearInterval(timer);
  tick();
  stopped.value = true;
}
const elapsed = ref(0);
let start = Date.now();
let timer: ReturnType<typeof setInterval>;
function tick() {
  elapsed.value = Math.max(0, Math.floor((Date.now() - start) / 1000));
}
function begin() {
  start = Date.now();
  started.value = true;
  nextTick(() => prompt.value?.focus());
  timer = setInterval(tick, 500);
}
onBeforeUnmount(() => clearInterval(timer));
function note(kind: string) {
  if (!submitted.value && kind !== 'device audio' && !support.value.includes(kind))
    support.value.push(kind);
}
const mode = computed<ResponseRecord['mode']>(() => {
  if (listening) return transcript.value ? 'transcript' : 'audio';
  if (!spoken.value) return 'typed';
  return props.skill === 'Interaction' ? 'partner' : 'spoken';
});
const alternative = computed(() => transcript.value || (oral.value && !spoken.value));
const canSubmit = computed(
  () => started.value && !!answer.value.trim() && (!listening || transcript.value || heard.value),
);
function submit() {
  if (!canSubmit.value || submitted.value) return;
  finishTiming();
  submitted.value = true;
  nextTick(() => feedback.value?.focus());
}
function save(success: boolean) {
  if (!submitted.value) return;
  const result = alternative.value
    ? 'unobserved'
    : !success
      ? 'repair'
      : props.task.choices
        ? 'match'
        : mode.value === 'partner'
          ? 'partner-check'
          : 'self-check';
  emit('save', {
    version: 1,
    at: Date.now(),
    answer: answer.value.trim(),
    result,
    seconds: elapsed.value,
    support: [...support.value, ...(help.value ? ['help'] : [])],
    accommodation: accommodation.value.trim(),
    mode: mode.value,
  });
}
</script>
<template>
  <section class="paper">
    <template v-if="limit">
      <p v-if="!started">
        You have {{ limit }} seconds. Start when ready. You can finish after time runs out.
      </p>
      <button v-if="!started" class="primary" @click="begin">Start timer</button>
      <p v-else-if="stopped">{{ elapsed }} seconds recorded</p>
      <p v-else-if="elapsed < limit" role="timer">{{ limit - elapsed }} seconds left</p>
      <p v-else role="status">Time is up. Finish at your own pace.</p>
    </template>
    <template v-if="started || skill === 'Speaking'">
      <blockquote v-if="task.source && !listening" lang="nl">{{ task.source }}</blockquote>
      <p
        ref="prompt"
        tabindex="-1"
        class="question"
        :lang="task.choices || dutch ? 'nl' : undefined"
      >
        {{ task.prompt }}
      </p>
    </template>
    <template v-if="started">
      <PilotAudio
        v-if="listening && !submitted"
        :lesson="{ track: task.source! }"
        @support="note"
      />
      <template v-if="oral && !submitted">
        <p v-if="skill === 'Interaction'">
          Take turns with a partner. Ask them to vary one detail and check your reply against what
          they said.
        </p>
        <p v-else>
          Speak aloud. Recording is optional. Write a short note afterwards so you can compare your
          response.
        </p>
        <button v-if="limit && !stopped" @click="finishTiming">Stop timer</button>
        <PilotRecorder v-if="skill === 'Speaking'" />
      </template>
      <form v-if="!submitted" @submit.prevent="submit">
        <label v-if="listening && !transcript"
          ><input type="checkbox" v-model="heard" /> I heard the Dutch audio or a partner read it
          aloud.</label
        >
        <label v-if="oral"
          ><input type="checkbox" v-model="spoken" />
          {{
            skill === 'Speaking'
              ? 'I gave my answer aloud.'
              : 'My partner and I spoke and will check the exchange together.'
          }}</label
        >
        <p v-if="alternative">
          {{ transcript ? 'Reading the transcript' : 'Typing a rehearsal' }} is useful practice.
          This skill will remain open.
        </p>
        <fieldset v-if="task.choices">
          <legend>Choose one answer</legend>
          <label v-for="option in task.choices" :key="option"
            ><input v-model="answer" type="radio" name="choice" :value="option" />
            <span lang="nl">{{ option }}</span></label
          >
        </fieldset>
        <label v-else
          >{{ spoken ? 'Notes on what was said' : 'Your response in Dutch'
          }}<textarea v-model="answer" rows="4" lang="nl" required />
        </label>
        <label><input v-model="help" type="checkbox" /> I used hints, a model or other help.</label>
        <label>Access accommodations (optional)<input v-model="accommodation" type="text" /></label>
        <button class="primary" :disabled="!canSubmit" type="submit">Check response</button>
      </form>
      <div v-else>
        <h3 ref="feedback" tabindex="-1">
          {{
            task.choices
              ? answer === task.model
                ? 'Answer matches'
                : 'Check this detail'
              : 'Compare your response'
          }}
        </h3>
        <p>Your response · {{ answer }}</p>
        <blockquote v-if="listening" lang="nl">{{ task.source }}</blockquote>
        <p>
          {{ task.choices ? 'Key' : 'One possible answer' }} ·
          <span lang="nl">{{ task.model }}</span>
        </p>
        <p>{{ task.check }}</p>
        <button
          v-if="task.choices || alternative"
          class="primary"
          @click="save(answer === task.model)"
        >
          Save practice
        </button>
        <div v-else class="actions">
          <button class="primary" @click="save(true)">
            {{
              spoken && skill === 'Interaction' ? 'Partner confirmed the goal' : 'I met the goal'
            }}
          </button>
          <button @click="save(false)">I need more practice</button>
        </div>
      </div>
    </template>
  </section>
</template>
<style scoped lang="scss">
fieldset {
  margin: 1rem 0;
  border: 1px solid $ocean-border;
  padding: 0 1rem;
}
input[type='radio'],
input[type='checkbox'] {
  width: 1.2rem;
  height: 1.2rem;
  vertical-align: middle;
  accent-color: $ocean-primary;
}
input[type='text'] {
  display: block;
  width: 100%;
}
label {
  cursor: pointer;
  padding: 0.3rem 0;
}
</style>
