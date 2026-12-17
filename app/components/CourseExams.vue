<script setup lang="ts">
import {
  exams,
  examSkills,
  formatUrl,
  practiceUrl,
  type ExamLevel,
  type ExamSkill,
} from '~/data/course/exams';
import type { Rehearsal, ResponseRecord } from '~/utils/courseValidation';
const props = defineProps<{ records: Rehearsal[] }>();
const emit = defineEmits<{ save: [record: Rehearsal] }>();
const level = ref<ExamLevel>('B1');
const skill = ref<ExamSkill>('Reading');
const timed = ref(false);
const index = ref<number>();
const heading = ref<HTMLElement>();
const set = computed(() => exams[level.value][skill.value]);
const current = computed(() => (index.value === undefined ? undefined : set.value[index.value]));
const history = computed(() =>
  props.records.filter((r) => r.level === level.value && r.skill === skill.value),
);
const info = computed(() => ({
  Reading:
    'Read a text and choose one answer. The full reading exam lasts ' +
    (level.value === 'B1' ? 110 : 100) +
    ' minutes.',
  Listening: 'Listen and choose one answer. The full listening exam lasts 90 minutes.',
  Writing: 'Type your answer in Dutch. The full writing exam lasts 100 minutes.',
  Speaking:
    'Read the prompt, then speak aloud. The full speaking exam lasts about 25 minutes.' +
    (timed.value ? ' Start the timer after preparation and stop it before writing notes.' : ''),
}));
function select(i?: number) {
  index.value = i;
  nextTick(() => heading.value?.focus());
}
function save(record: ResponseRecord) {
  if (!current.value || index.value === undefined) return;
  emit('save', {
    ...record,
    level: level.value,
    skill: skill.value,
    index: index.value,
    timed: timed.value,
    overTime: timed.value && record.seconds > current.value[0],
  });
  select(index.value + 1 < set.value.length ? index.value + 1 : undefined);
}
</script>
<template>
  <h2 tabindex="-1" ref="heading">
    {{
      current
        ? skill + ' · ' + ((index ?? 0) + 1) + ' of ' + set.length
        : 'Staatsexamen Nt2 practice'
    }}
  </h2>
  <template v-if="current">
    <p>{{ info[skill] }}</p>
    <ValidationTask
      dutch
      :key="index"
      :skill="skill"
      :task="current[1]"
      :limit="timed ? current[0] : undefined"
      @save="save"
    />
    <button @click="select()">Leave this task without saving</button>
  </template>
  <template v-else>
    <p>
      Optional short sets with original questions. These draft examples await teacher review.
      Practice has no effect on placement, course completion or assessment. Keep practising live
      conversations in your lessons.
    </p>
    <div class="actions">
      <a :href="formatUrl">Official format</a
      ><a :href="practiceUrl">Official practice environment</a>
    </div>
    <div class="paper">
      <label
        >Programme<select v-model="level">
          <option value="B1">Programme I · B1</option>
          <option value="B2">Programme II · B2</option>
        </select></label
      >
      <label
        >Exam skill<select v-model="skill">
          <option v-for="s in examSkills" :key="s">{{ s }}</option>
        </select></label
      >
      <p>{{ info[skill] }}</p>
      <label><input v-model="timed" type="checkbox" /> Use a timer for each task</label>
      <p v-if="timed">
        {{ set.map(([limit]) => limit + ' s').join(' · ') }}. These practice limits allow overtime.
      </p>
      <div class="actions">
        <button class="primary" @click="select(0)">
          Start {{ skill.toLowerCase() }} · {{ set.length }} tasks
        </button>
        <button v-for="(_, i) in set.slice(1)" :key="i" @click="select(i + 1)">
          From task {{ i + 2 }}
        </button>
      </div>
    </div>
    <h3>Saved rehearsals · {{ history.length }}</h3>
    <details v-for="r in history" :key="r.at" class="row">
      <summary>
        Task {{ r.index + 1 }} · {{ r.timed ? r.seconds + ' s' : 'untimed' }}
        {{ r.overTime ? '· overtime' : '' }} · {{ r.result }}
      </summary>
      <p>
        {{ new Date(r.at).toLocaleString() }} · {{ r.mode }} ·
        {{ r.support.join(', ') || 'no reported help' }} {{ r.accommodation }}
      </p>
      <p>{{ r.answer }}</p>
    </details>
  </template>
</template>
