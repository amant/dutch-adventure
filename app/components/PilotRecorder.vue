<script setup lang="ts">
const url = ref('');
const recording = ref(false);
const pending = ref(false);
let timeout: ReturnType<typeof setTimeout>;
const error = ref('');
let recorder: MediaRecorder | undefined;
let generation = 0;
function clear() {
  generation++;
  pending.value = false;
  clearTimeout(timeout);
  if (recorder?.state === 'recording') recorder.stop();
  recorder?.stream.getTracks().forEach((t) => t.stop());
  if (url.value) URL.revokeObjectURL(url.value);
  url.value = '';
  recording.value = false;
}
async function record() {
  clear();
  const current = generation;
  pending.value = true;
  timeout = setTimeout(() => {
    if (pending.value && current === generation) {
      clear();
      error.value = 'No microphone response. Try again or continue by typing.';
    }
  }, 15000);
  error.value = '';
  let stream: MediaStream | undefined;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (current !== generation) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const input = new MediaRecorder(stream);
    recorder = input;
    const parts: Blob[] = [];
    input.ondataavailable = (e) => parts.push(e.data);
    input.onstop = () => {
      input.stream.getTracks().forEach((t) => t.stop());
      if (current !== generation) return;
      recording.value = false;
      url.value = URL.createObjectURL(new Blob(parts, { type: input.mimeType }));
    };
    input.onerror = () => {
      clear();
      error.value = 'Recording interrupted. Continue by typing.';
    };
    input.start();
    recording.value = true;
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    if (current === generation)
      error.value = 'Microphone unavailable. Continue by typing or with a partner.';
  } finally {
    if (current === generation) {
      clearTimeout(timeout);
      pending.value = false;
    }
  }
}
onBeforeUnmount(clear);
</script>
<template>
  <div>
    <p>
      Optional pronunciation check. Compare your voice with the example. Audio stays in this tab and
      is deleted when you leave this step.
    </p>
    <button v-if="pending" @click="clear">Waiting for microphone · Cancel</button>
    <button v-else-if="!recording" @click="record">
      {{ url ? 'Record again' : 'Record my voice' }}
    </button>
    <button v-else @click="recorder?.stop()">Stop recording</button>
    <template v-if="url"
      ><audio controls :src="url" aria-label="Your voice" /><button @click="clear">
        Delete recording
      </button></template
    >
    <p v-if="error" role="status">{{ error }}</p>
  </div>
</template>
