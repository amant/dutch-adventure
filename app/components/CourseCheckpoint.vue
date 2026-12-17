<script setup lang="ts">
import {
  dimensions,
  ratings,
  type Checkpoint,
  type CheckpointWork,
  type Form,
  type Observation,
} from '~/data/course/assessment';
import { dayMs } from '~/utils/pilotEvidence';

const props = defineProps<{
  checkpoint: Checkpoint;
  work?: CheckpointWork;
  now: number;
  repairTitle: string;
}>();
const emit = defineEmits<{ save: [work: CheckpointWork]; repair: [] }>();
const response = ref('');
const support = ref('');
const mode = ref<Observation['mode']>('self');
const observations = computed(() => props.work?.observations ?? []);
const first = computed(() => observations.value.find((entry) => entry.form === 'A'));
const second = computed(() => observations.value.find((entry) => entry.form === 'B'));
const third = computed(() => observations.value.find((entry) => entry.form === 'C'));
const availableAt = computed(() => (second.value?.at ?? 0) + 7 * dayMs);
const form = computed<Form | undefined>(() => {
  if (!first.value) return 'A';
  if (!props.work?.repairedAt) return;
  if (!second.value) return 'B';
  if (!third.value && props.now >= availableAt.value) return 'C';
});
const selectedRatings = ref<Observation['ratings']>({});
function save() {
  if (!form.value || !response.value.trim()) return;
  const entry: Observation = {
    form: form.value,
    version: props.checkpoint.version,
    at: Date.now(),
    response: response.value.trim(),
    support: support.value.trim(),
    mode: mode.value,
    ratings: mode.value === 'partner' ? { ...selectedRatings.value } : {},
  };
  emit('save', { ...props.work, observations: [...observations.value, entry] });
  response.value = '';
  support.value = '';
  selectedRatings.value = {};
  mode.value = 'self';
}
</script>

<template>
  <div>
    <p>
      Use the separate facilitator pack for {{ checkpoint.id }}. Keep each form sealed until the
      attempt starts.
    </p>
    <p v-if="checkpoint.kind === 'Exit'">
      Arrange a live conversation with a partner. Independent speaking evidence requires assessor
      review.
    </p>
    <template v-if="first && !work?.repairedAt">
      <p>
        Use the feedback from Form A to revisit {{ repairTitle }} and correct one breakdown before
        Form B.
      </p>
      <div class="actions">
        <button @click="emit('repair')">Open repair lesson</button>
        <button @click="emit('save', { observations, repairedAt: Date.now() })">
          I practised the repair
        </button>
      </div>
    </template>
    <p v-if="second && !third && !form" role="status">
      Form C opens {{ new Date(availableAt).toLocaleString() }}, seven days after Form B.
    </p>
    <p v-if="third" role="status">Three forms recorded. Skill ratings await independent review.</p>
    <form v-if="form" @submit.prevent="save">
      <h3>Form {{ form }}</h3>
      <label>Response or observation notes<textarea v-model="response" rows="4" required /></label>
      <label>Help or accommodations used<input v-model="support" type="text" /></label>
      <label
        >Recorded by
        <select v-model="mode">
          <option value="self">Learner</option>
          <option value="partner">Partner who observed the task</option>
        </select>
      </label>
      <details v-if="mode === 'partner'">
        <summary>Record observed dimensions</summary>
        <p>
          Leave dimensions blank where you did not observe them. Record the evidence in your notes.
        </p>
        <label v-for="dimension in dimensions" :key="dimension">
          {{ dimension }}
          <select v-model="selectedRatings[dimension]">
            <option :value="undefined">Unobserved</option>
            <option v-for="rating in ratings" :key="rating">{{ rating }}</option>
          </select>
        </label>
      </details>
      <button class="primary" type="submit" :disabled="!response.trim()">
        Save Form {{ form }}
      </button>
    </form>
    <details v-for="entry in observations" :key="entry.form">
      <summary>
        Form {{ entry.form }} · {{ entry.mode === 'self' ? 'self-study' : 'partner observation' }} ·
        awaiting review
      </summary>
      <p>{{ entry.response }}</p>
      <p v-if="entry.support">Support and accommodations · {{ entry.support }}</p>
      <p v-for="(rating, dimension) in entry.ratings" :key="dimension">
        {{ dimension }} · {{ rating }}
      </p>
    </details>
  </div>
</template>
