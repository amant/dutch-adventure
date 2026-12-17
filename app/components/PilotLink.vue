<script setup lang="ts">
import { followUps } from '~/utils/courseValidation';
import { completedLesson } from '~/utils/pilotEvidence';
defineProps<{ resources?: boolean; progress?: boolean }>();
const { journal, recommendation, now } = usePilot();
const dueSkills = computed(() => followUps(journal.value.validation?.placement ?? [], now.value));
const finished = computed(() => Object.values(journal.value.work).filter(completedLesson).length);
</script>
<template>
  <NuxtLink
    class="pilot-link"
    :to="
      resources
        ? '/preview?library=1'
        : progress
          ? '/preview?evidence=1'
          : dueSkills.length
            ? '/preview?placement=1'
            : '/preview'
    "
  >
    <strong>Course preview</strong>
    <span v-if="resources">Explore sounds, phrases and texts in context</span>
    <span v-else-if="progress"
      >{{ finished }} lessons completed · View practice and delayed evidence separately</span
    >
    <span v-else-if="dueSkills.length"
      >Follow-up due · {{ dueSkills.map((p) => p.skill).join(', ') }}</span
    >
    <span v-else
      >{{ recommendation.reason }} · {{ recommendation.lesson.title }} ·
      {{ recommendation.lesson.minutes }} min</span
    >
    <span aria-hidden="true">→</span>
  </NuxtLink>
</template>
<style scoped lang="scss">
.pilot-link {
  display: flex;
  align-items: center;
  gap: 0.5rem 1rem;
  flex-wrap: wrap;
  text-align: left;
  background: $ocean-ice;
  border-left: 4px solid $ocean-primary;
  color: $ocean-dark;
  padding: 1rem;
  margin: 1rem 0;
  font-size: 1rem;
  line-height: 1.55;
  strong {
    font-weight: 800;
  }
  span:last-child {
    margin-left: auto;
  }
}
.pilot-link:hover strong {
  text-decoration: underline;
}
</style>
