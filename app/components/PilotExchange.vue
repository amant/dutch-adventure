<script setup lang="ts">
import { cost, choices, intentLabels, turn, type Exchange } from '~/utils/pilotDialogue';
const props = defineProps<{ id: string; state: Exchange; interruption?: string }>();
const emit = defineEmits<{ change: [state: Exchange]; support: [label: string] }>();
const line = ref('');
const numbers = ref<[number, number]>(props.state.initial ? [...props.state.initial] : [0, 0]);
const error = ref('');
const available = computed(() => {
  if (!props.interruption) return choices(props.id, props.state);
  if (props.state.step === 'start') return { open: props.interruption };
  return {
    agree: 'Ik noteer de aangepaste afspraak zoals jij die net hebt samengevat.',
    defer: 'Dan blijft het open tot we een oplossing hebben.',
  };
});
function reply(intent: string) {
  const next = props.interruption
    ? {
        ...props.state,
        step: intent === 'open' ? 'changed' : 'done',
        slot: intent === 'open' ? undefined : intent,
        lines: [...props.state.lines, line.value.trim(), available.value[intent]!],
      }
    : turn(props.id, props.state, intent, line.value, numbers.value);
  if (next === props.state) {
    error.value = 'Controleer het budget en gebruik hele aantallen van 0 tot 8.';
    return;
  }
  error.value = '';
  line.value = '';
  emit('change', next);
}
</script>
<template>
  <section>
    <p>
      Write your turn in Dutch, then choose its purpose. The reply follows your selection. A
      reviewer can check your wording.
    </p>
    <div aria-live="polite">
      <p v-for="(lineText, i) in state.lines" :key="i" lang="nl">
        <strong>{{ i % 2 ? 'Partner' : 'Jij' }} · </strong>{{ lineText }}
      </p>
    </div>
    <template v-if="state.step !== 'done'">
      <div v-if="id === 'b2-40' && state.step !== 'propose'">
        <label
          >Donderdagavonden
          <input name="quantity" v-model.number="numbers[0]" type="number" min="0" max="8"
        /></label>
        <label
          >Zaterdagmiddagen
          <input name="quantity" v-model.number="numbers[1]" type="number" min="0" max="8"
        /></label>
        <p>
          € {{ cost(numbers) }} / € {{ state.initial ? 3200 : 5000 }} · Bij uitstel, noem een
          concrete volgende stap.
        </p>
      </div>
      <label>My turn<textarea name="utterance" v-model="line" lang="nl" rows="2" /></label>
      <div class="actions">
        <button
          v-for="(_, intent) in available"
          :key="intent"
          :disabled="!line.trim()"
          @click="reply(String(intent))"
        >
          {{
            intentLabels[intent] ??
            {
              open: 'Open the conversation',
              agree: 'Confirm the revised agreement',
              defer: 'Leave it open and explain the next step',
            }[intent]
          }}
        </button>
      </div>
      <p v-if="error" role="alert">{{ error }}</p>
      <details
        @toggle="($event.target as HTMLDetailsElement).open && emit('support', 'clarification')"
      >
        <summary>Ask for clarification</summary>
        <p lang="nl">Kunt u dat herhalen? Kunt u het anders zeggen? Wat betekent dat?</p>
        <p>{{ state.lines.at(-1) }}</p>
      </details>
    </template>
  </section>
</template>
