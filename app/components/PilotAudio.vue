<script setup lang="ts">
import type { PilotLesson } from '~/types/learning';
const props = defineProps<{ lesson: Pick<PilotLesson, 'track' | 'recording'> }>();
const emit = defineEmits<{ support: [kind: string] }>();
const { speak, stop, voices, isSpeaking } = useDutchSpeech();
const audio = ref<HTMLAudioElement>();
const failed = ref(false);
const playing = ref(false);
const transcript = ref(false);
let end = Infinity;
let plays = 0;
function cancel() {
  if (isSpeaking.value) stop();
  audio.value?.pause();
  playing.value = false;
}
function play(rate = 1, line?: number) {
  cancel();
  const recording = props.lesson.recording;
  const el = audio.value;
  if (plays++) emit('support', 'replay');
  if (rate < 1) emit('support', 'slow');
  if (line !== undefined) emit('support', 'line replay');
  if (recording && el && !failed.value) {
    const region = line === undefined ? undefined : recording.regions[line];
    el.currentTime = region?.[0] ?? 0;
    end = region?.[1] ?? Infinity;
    el.playbackRate = rate;
    emit('support', 'recorded audio');
    playing.value = true;
    el.play().catch(() => {
      failed.value = true;
      cancel();
    });
    return;
  }
  if (!voices.value.length) {
    failed.value = true;
    return;
  }
  const track = props.lesson.track;
  emit('support', 'device audio');
  speak(line === undefined ? track : track.split('\n')[line]!, {
    dialogue: true,
    rate: rate * 0.95,
    onError: () => (failed.value = true),
  });
}
onBeforeUnmount(cancel);
</script>
<template>
  <div>
    <audio
      v-if="lesson.recording"
      ref="audio"
      :src="lesson.recording.src"
      @timeupdate="audio && audio.currentTime >= end && cancel()"
      @ended="playing = false"
      @error="failed = true"
    />
    <p>
      {{
        lesson.recording && !failed
          ? 'Recorded Dutch'
          : 'Device speech · browser voices may use online services. Only the lesson script is read.'
      }}
    </p>
    <div class="actions">
      <button @click="play()">Play</button><button @click="play(0.78)">Slow</button>
      <button v-if="playing || isSpeaking" @click="cancel">Stop</button>
      <button
        :aria-expanded="transcript"
        @click="
          transcript = !transcript;
          if (transcript) emit('support', 'transcript');
        "
      >
        {{ transcript ? 'Hide' : 'Show' }} transcript
      </button>
    </div>
    <p v-if="failed || (!lesson.recording && !voices.length)" role="status">
      No reliable playback? Ask a partner to read the track or use the transcript for reading
      practice.
    </p>
    <ol v-if="transcript">
      <li v-for="(line, i) in lesson.track.split('\n')" :key="i">
        <span lang="nl">{{ line }}</span> <button @click="play(1, i)">Replay {{ i + 1 }}</button>
      </li>
    </ol>
  </div>
</template>
