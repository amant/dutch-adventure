<script setup lang="ts">
import { skills, sample, type Skill, type Stage } from '~/data/course/placement';
import { pathway, type Placement, type ResponseRecord } from '~/utils/courseValidation';
import type { CEFR } from '~/types/learning';
const props = defineProps<{ records: Placement[]; now: number; seen: string[] }>();
const emit = defineEmits<{ seen: [id: string]; save: [record: Placement]; open: [id: string] }>();
const paths = computed(() => skills.map((skill) => pathway(props.records, skill, props.now)));
const active = ref<{ skill: Skill; level: CEFR; stage: Stage }>();
const repeated = ref(false);
const heading = ref<HTMLElement>();
const notice = ref('');
const labels = { entry: 'Entry', week: 'Day 7', month: 'Day 30' };
function select(item?: typeof active.value) {
  if (item) {
    const id = [item.skill, item.level, item.stage].join('/');
    repeated.value =
      props.seen.includes(id) ||
      props.records.some(
        (r) => r.skill === item.skill && r.level === item.level && r.stage === item.stage,
      );
    if (!repeated.value) emit('seen', id);
  }
  active.value = item;
  nextTick(() => heading.value?.focus());
}
function save(record: ResponseRecord) {
  if (!active.value) return;
  emit('save', {
    ...active.value,
    ...record,
    support: repeated.value ? [...record.support, 'previously seen'] : record.support,
  });
  notice.value =
    active.value.skill +
    ' · ' +
    (record.result === 'unobserved'
      ? 'Alternative recorded. Try the original skill when ready.'
      : 'Saved for review.');
  select();
}
</script>
<template>
  <h2 ref="heading" tabindex="-1">
    {{
      active
        ? active.skill + ' · ' + active.level + ' · ' + labels[active.stage]
        : 'Find your starting point'
    }}
  </h2>
  <template v-if="active">
    <p>Use Dutch. Check your answer before saving. Only saved responses stay on this device.</p>
    <p v-if="repeated">Previously seen · this retry counts as supported practice.</p>
    <ValidationTask
      :task="sample(active.skill, active.level, active.stage)"
      :skill="active.skill"
      :dutch="active.level.startsWith('B')"
      @save="save"
    />
    <button @click="select()">Leave without saving</button>
  </template>
  <template v-else>
    <p>
      Try one skill at a time. Start at A2 and work up or down. Try a new situation after 7 and 30
      days. Each suggestion is provisional and all lessons stay open.
    </p>
    <button @click="emit('open', 'a1-01')">New to Dutch? Start A1 directly</button>
    <p role="status">{{ notice }}</p>
    <p>
      Listening uses device speech. Speaking is self-reported. Interaction needs a live partner.
      Mediation means passing information on to someone else. No results are certified.
    </p>
    <section class="row" v-for="p in paths" :key="p.skill">
      <div class="line">
        <h3>{{ p.skill }}</h3>
        <strong>{{ p.hasEntry ? 'Suggested start · ' + p.level : 'No entry sample' }}</strong>
      </div>
      <p v-if="p.needsPractice">
        Practise the difficult step in the suggested lesson. Try it without help next time.
      </p>
      <p v-if="p.missedWeek">Week sample missed.</p>
      <p v-if="p.stage && p.due > now">
        {{ labels[p.stage] }} follow-up opens {{ new Date(p.due).toLocaleString() }}.
      </p>
      <p v-if="!p.stage">Follow-up complete · independent review pending.</p>
      <div class="actions">
        <button
          v-if="p.stage && now >= p.due"
          class="primary"
          @click="select({ skill: p.skill, level: p.taskLevel, stage: p.stage })"
        >
          {{
            p.stage === 'entry'
              ? 'Try ' + p.skill.toLowerCase() + ' · ' + p.taskLevel
              : labels[p.stage] + ' follow-up · ' + p.skill
          }}
        </button>
        <button v-if="p.hasEntry" @click="emit('open', p.lesson)">
          Practise {{ p.lesson.toUpperCase() }}
        </button>
      </div>
      <details v-if="p.history.length">
        <summary>{{ p.history.length }} saved · awaiting review</summary>
        <div v-for="r in p.history" :key="r.at" class="row">
          <strong
            >{{ labels[r.stage] }} · {{ r.level }} ·
            {{ new Date(r.at).toLocaleDateString() }}</strong
          >
          <p>
            {{ r.mode }} · {{ r.result }} · {{ r.support.join(', ') || 'no reported help' }} ·
            {{ r.accommodation || 'no accommodation recorded' }}
          </p>
          <p>{{ r.answer }}</p>
        </div>
      </details>
    </section>
  </template>
</template>
