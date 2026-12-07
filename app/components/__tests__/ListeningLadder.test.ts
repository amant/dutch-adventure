import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import ListeningLadder from '~/components/ListeningLadder.vue';
import { listeningLadderExercise, correctFeedback, resetLearnerMemory } from './helpers';
import type { Exercise } from '~/types/learning';

const clozeExercise: Exercise = {
  ...listeningLadderExercise,
  id: 'listening-cloze-test',
  kind: 'listening-cloze',
  listeningQuestion: undefined,
  listeningOptions: undefined,
  clozeData: {
    textWithGaps: 'Ik [..] naar huis.',
    answers: ['ga'],
  },
};

const hintedExercise: Exercise = {
  ...listeningLadderExercise,
  listeningQuestion: undefined,
  listeningOptions: undefined,
  wordHints: {
    goedemorgen: { meaning: 'Good morning', category: 'greeting' },
  },
};

const dialogueExercise: Exercise = {
  ...listeningLadderExercise,
  audioUrl: undefined,
  transcript: 'A: Goedemorgen.\nB: Hallo!',
};

const typedComprehensionExercise: Exercise = {
  ...listeningLadderExercise,
  kind: 'listening',
  listeningQuestion: undefined,
  listeningOptions: undefined,
  placeholder: 'What did the speaker say?',
};

const speakMock = vi.fn();
const cancelMock = vi.fn();
const getVoicesMock = vi.fn<() => SpeechSynthesisVoice[]>(() => []);
let lastUtterance: any;

describe('ListeningLadder', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
    resetLearnerMemory();
    lastUtterance = undefined;
    speakMock.mockClear();
    cancelMock.mockClear();
    getVoicesMock.mockReturnValue([]);

    vi.stubGlobal('speechSynthesis', {
      cancel: cancelMock,
      speak: speakMock.mockImplementation((utterance: any) => {
        lastUtterance = utterance;
      }),
      getVoices: getVoicesMock,
    });
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      text = '';
      lang = '';
      rate = 1;
      pitch = 1;
      voice = null;
      onend: (() => void) | null = null;
      onerror: ((event: { error: string }) => void) | null = null;
      constructor(text: string) { this.text = text; }
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('renders the audio controls and the comprehension question', async () => {
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: listeningLadderExercise } });

    expect(wrapper.find('input[type=range]').exists()).toBe(true);
    expect(wrapper.findAll('button').some(b => b.text().includes('Play Audio'))).toBe(true);
    expect(wrapper.text()).toContain('Wie spreekt er?');
    expect(wrapper.findAll('.option-button')).toHaveLength(2);
  });

  it('changes the speed hint and noise overlay with the difficulty level', async () => {
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: listeningLadderExercise } });

    expect(wrapper.text()).toContain('0.8× on the next playback');
    expect(wrapper.find('.noise-overlay').exists()).toBe(false);

    await wrapper.find('input[type=range]').setValue('5');

    expect(wrapper.text()).toContain('1.2× on the next playback');
    expect(wrapper.find('.noise-overlay').exists()).toBe(true);

    await wrapper.find('input[type=range]').setValue('3');

    expect(wrapper.text()).toContain('1.0× on the next playback');
    expect(wrapper.find('.noise-overlay').exists()).toBe(false);
  });

  it('speaks the transcript through speech synthesis', async () => {
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: { ...listeningLadderExercise, audioUrl: undefined } } });

    await wrapper.findAll('button').find(b => b.text().includes('Play Audio'))!.trigger('click');

    expect(cancelMock).toHaveBeenCalledTimes(1);
    expect(speakMock).toHaveBeenCalledTimes(1);
    expect(lastUtterance.text).toBe('Goedemorgen, ik ben de docent.');
    expect(lastUtterance.lang).toBe('nl-NL');
  });

  it('keeps the replay speed and uses consistent voices across speaker changes', async () => {
    const ellen = { name: 'Ellen', voiceURI: 'ellen', lang: 'nl-BE' } as SpeechSynthesisVoice;
    const xander = { name: 'Xander', voiceURI: 'xander', lang: 'nl-NL' } as SpeechSynthesisVoice;
    getVoicesMock.mockReturnValue([ellen, xander]);
    const exercise = { ...dialogueExercise, transcript: ' A: Goedemorgen. Ik ben Eva.\n B: Hallo!\nA: Hoe gaat het?' };
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise } });
    vi.useFakeTimers();
    await wrapper.get('input[type=range]').setValue('3');
    await wrapper.get('.audio-button').trigger('click');
    const [opening, introduction] = speakMock.mock.calls.map(([utterance]) => utterance);
    expect(opening).toMatchObject({ text: 'Goedemorgen.', rate: 1, voice: xander, lang: 'nl-NL' });
    expect(introduction).toMatchObject({ text: 'Ik ben Eva.', rate: 1, voice: xander });
    await wrapper.get('input[type=range]').setValue('5');
    opening.onend();
    introduction.onend();
    await vi.advanceTimersByTimeAsync(299);
    expect(speakMock).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(lastUtterance).toMatchObject({ text: 'Hallo!', rate: 1, voice: ellen, lang: 'nl-BE' });
    lastUtterance.onend();
    await vi.advanceTimersByTimeAsync(300);
    expect(lastUtterance).toMatchObject({ text: 'Hoe gaat het?', rate: 1, voice: xander });
    wrapper.unmount();
  });

  it('cancels a pending speaker turn when playback is stopped and restarted', async () => {
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: dialogueExercise } });
    vi.useFakeTimers();
    const button = wrapper.get('.audio-button');
    await button.trigger('click');
    lastUtterance.onend();
    expect(button.text()).toContain('Stop Audio');
    await button.trigger('click');
    await button.trigger('click');
    await vi.advanceTimersByTimeAsync(300);
    expect(speakMock).toHaveBeenCalledTimes(2);
    expect(lastUtterance.text).toBe('Goedemorgen.');
    lastUtterance.onend();
    await vi.advanceTimersByTimeAsync(300);
    expect(lastUtterance).toMatchObject({ text: 'Hallo!', pitch: 1.12 });
    wrapper.unmount();
  });

  it('returns to Play Audio and shows a fallback prompt after a speech error', async () => {
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: dialogueExercise } });
    const button = wrapper.get('.audio-button');
    await button.trigger('click');
    lastUtterance.onerror({ error: 'language-unavailable' });
    await wrapper.vm.$nextTick();
    expect(button.text()).toContain('Play Audio');
    expect(wrapper.get('[role=status]').text()).toContain('Dutch audio is unavailable');
    wrapper.unmount();
  });

  it('shows the transcript fallback if the browser only lists non-Dutch voices', async () => {
    getVoicesMock.mockReturnValue([{ name: 'Samantha', voiceURI: 'samantha', lang: 'en-US' } as SpeechSynthesisVoice]);
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: dialogueExercise } });
    await wrapper.get('.audio-button').trigger('click');
    expect(speakMock).not.toHaveBeenCalled();
    expect(wrapper.get('[role=status]').text()).toContain('show the transcript');
  });

  it('emits submit with the selected comprehension option', async () => {
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: listeningLadderExercise } });

    await wrapper.findAll('.option-button')[1].trigger('click');
    await wrapper.findAll('button').find(b => b.text() === 'Check Answer')!.trigger('click');

    expect(wrapper.emitted('submit')).toHaveLength(1);
    expect(wrapper.emitted('submit')![0]).toEqual([{ answer: 'de student' }]);
  });

  it('submits typed listening comprehension through the response model', async () => {
    const wrapper = await mountSuspended(ListeningLadder, {
      props: { exercise: typedComprehensionExercise, modelValue: '' },
    });
    const answer = 'Ik ben de docent.';

    await wrapper.find('textarea').setValue(answer);
    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([answer]);
    expect(wrapper.emitted('submit')).toHaveLength(1);
    expect(wrapper.emitted('submit')![0]).toEqual([]);
  });

  it('toggles the transcript and shows word hints', async () => {
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: hintedExercise } });

    await wrapper.findAll('button').find(b => b.text().includes('Show Transcript'))!.trigger('click');

    expect(wrapper.find('.transcript-box').exists()).toBe(true);
    expect(wrapper.text()).toContain('Goedemorgen, ik ben de docent.');

    await wrapper.findAll('.word.interactable')[0].trigger('click');

    expect(wrapper.find('.hint-popup').exists()).toBe(true);
    expect(wrapper.text()).toContain('Good morning');

    await wrapper.find('.close-btn').trigger('click');

    expect(wrapper.find('.hint-popup').exists()).toBe(false);
  });

  it('renders cloze gaps and submits the filled answers', async () => {
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: clozeExercise } });

    const inputs = wrapper.findAll('input.cloze-input');
    expect(inputs).toHaveLength(1);

    await inputs[0].setValue('ga');
    await wrapper.findAll('button').find(b => b.text() === 'Check Transcription')!.trigger('click');

    expect(wrapper.emitted('submit')).toHaveLength(1);
    expect(wrapper.emitted('submit')![0]).toEqual([{ clozeAnswers: ['ga'] }]);
  });

  it('emits next after a correct comprehension attempt', async () => {
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: listeningLadderExercise } });

    await wrapper.findAll('.option-button')[0].trigger('click');
    await wrapper.findAll('button').find(b => b.text() === 'Check Answer')!.trigger('click');
    await wrapper.setProps({ feedback: correctFeedback });

    await wrapper.findAll('button').find(b => b.text() === 'Continue')!.trigger('click');

    expect(wrapper.emitted('next')).toHaveLength(1);
  });

  it('reveals shadowing after a correct comprehension attempt', async () => {
    const wrapper = await mountSuspended(ListeningLadder, { props: { exercise: listeningLadderExercise } });

    await wrapper.findAll('.option-button')[0].trigger('click');
    await wrapper.findAll('button').find(b => b.text() === 'Check Answer')!.trigger('click');
    await wrapper.setProps({ feedback: correctFeedback });

    expect(wrapper.find('.shadowing-promo').exists()).toBe(true);

    await wrapper.findAll('button').find(b => b.text() === 'Start Shadowing')!.trigger('click');

    expect(wrapper.find('.shadowing-area').exists()).toBe(true);
    expect(wrapper.text()).toContain('Shadowing Mode');
  });
});
