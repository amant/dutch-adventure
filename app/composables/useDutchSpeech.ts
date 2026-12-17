export interface DutchSpeechOptions {
  rate?: number;
  dialogue?: boolean;
  onError?: () => void;
}

/**
 * Shared Dutch text-to-speech helper built on the browser's Web Speech API.
 * Prefers a Netherlands Dutch voice and uses the selected voice's Dutch locale,
 * and exposes a simple speak / stop / toggle interface.
 */
export function useDutchSpeech() {
  const isSupported = ref(false);
  const isSpeaking = ref(false);
  const voices = shallowRef<SpeechSynthesisVoice[]>([]);

  // Monotonic id that invalidates in-flight utterance callbacks whenever speech
  // is restarted or stopped, so stale `onend` handlers can't flip `isSpeaking`.
  let sessionId = 0;
  let turnTimer: ReturnType<typeof setTimeout> | undefined;

  const getSpeechSynthesis = (): SpeechSynthesis | null => {
    if (typeof window === 'undefined') return null;
    if (!window.speechSynthesis) return null;
    return window.speechSynthesis;
  };

  const loadVoices = () => {
    const synth = getSpeechSynthesis();
    if (!synth) return;
    voices.value = synth.getVoices().filter(v => /^nl(?:[-_]|$)/i.test(v.lang));
  };

  const pickVoice = (): SpeechSynthesisVoice | null => {
    const nlNl = voices.value.find(v => /^nl[-_]nl$/i.test(v.lang));
    return nlNl || voices.value[0] || null;
  };

  // Chrome truncates long utterances (~15s), so split into sentences first.
  const splitIntoSentences = (text: string): string[] => {
    const parts = text
      .replace(/\n+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .map(sentence => sentence.trim())
      .filter(Boolean);
    return parts.length ? parts : [text.trim()].filter(Boolean);
  };

  const stop = () => {
    sessionId += 1;
    clearTimeout(turnTimer);
    const synth = getSpeechSynthesis();
    if (synth) synth.cancel();
    isSpeaking.value = false;
  };

  const speak = (text: string, options: DutchSpeechOptions = {}) => {
    const synth = getSpeechSynthesis();
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined' || !text?.trim()) {
      options.onError?.();
      return;
    }

    stop();
    loadVoices();
    const mySession = sessionId;
    const primary = pickVoice();
    if (!primary && options.onError && synth.getVoices().length) {
      options.onError();
      return;
    }
    const secondary = voices.value.find(v => v.voiceURI !== primary?.voiceURI && v.lang === primary?.lang)
      ?? voices.value.find(v => v.voiceURI !== primary?.voiceURI);
    const turns: { speaker: string; text: string }[] = [];
    if (options.dialogue) {
      for (const line of text.split('\n').map(line => line.trim()).filter(Boolean)) {
        const label = /^([ABC]):\s*/.exec(line);
        const content = label ? line.slice(label[0].length) : line;
        const previous = turns.at(-1);
        if (previous && (!label || previous.speaker === label[1])) previous.text += ' ' + content;
        else turns.push({ speaker: label?.[1] ?? 'A', text: content });
      }
    } else {
      turns.push({ speaker: 'A', text });
    }
    const rate = options.rate ?? 0.95;
    const playTurn = (index: number) => {
      if (mySession !== sessionId) return;
      const turn = turns[index];
      if (!turn) {
        isSpeaking.value = false;
        return;
      }
      const sentences = splitIntoSentences(turn.text);
      if (!sentences.length) {
        playTurn(index + 1);
        return;
      }
      const isSecondSpeaker = turn.speaker === 'B';
      const third = voices.value.find(v => v.voiceURI !== primary?.voiceURI && v.voiceURI !== secondary?.voiceURI);
      const voice = (turn.speaker === 'C' && third) || (isSecondSpeaker && secondary) || primary;
      let pending = sentences.length;
      for (const sentence of sentences) {
        const utterance = new SpeechSynthesisUtterance(sentence);
        utterance.voice = voice;
        utterance.lang = voice?.lang.replace('_', '-') ?? 'nl-NL';
        utterance.rate = rate;
        utterance.pitch = turn.speaker === 'C' && !third ? 0.88 : isSecondSpeaker && !secondary ? 1.12 : 1;
        const onDone = () => {
          if (mySession !== sessionId || --pending > 0) return;
          if (index + 1 < turns.length) turnTimer = setTimeout(() => playTurn(index + 1), 300);
          else isSpeaking.value = false;
        };
        utterance.onend = onDone;
        utterance.onerror = (event) => {
          if (mySession !== sessionId) return;
          if (event.error === 'canceled' || event.error === 'interrupted') {
            sessionId += 1;
            clearTimeout(turnTimer);
            isSpeaking.value = false;
          } else if (options.onError) {
            stop();
            options.onError();
          } else {
            onDone();
          }
        };
        synth.speak(utterance);
      }
    }
    isSpeaking.value = true;
    playTurn(0);
  };

  const toggle = (text: string, options: DutchSpeechOptions = {}) => {
    if (isSpeaking.value) {
      stop();
    } else {
      speak(text, options);
    }
  };

  onMounted(() => {
    const synth = getSpeechSynthesis();
    isSupported.value = !!synth;
    if (!synth) return;
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
  });

  onBeforeUnmount(() => {
    getSpeechSynthesis()?.removeEventListener?.('voiceschanged', loadVoices);
    if (isSpeaking.value) stop();
  });

  return {
    isSupported,
    isSpeaking,
    voices,
    speak,
    stop,
    toggle,
    loadVoices,
  };
}
