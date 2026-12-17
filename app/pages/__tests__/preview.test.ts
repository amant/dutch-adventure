import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import Preview from '~/pages/preview.vue';
import PilotRecorder from '~/components/PilotRecorder.vue';
import { courseModules, lessons } from '~/data/course';
import { usePilot } from '~/composables/usePilot';
import { sessionKey } from '~/utils/courseSave';

describe('preview journal', () => {
  beforeEach(() => {
    localStorage.clear();
    const store = usePilotState();
    store.loaded.value = false;
    store.journal.value = { schemaVersion: 1, work: {} };
    store.error.value = '';
  });
  function usePilotState() {
    return {
      journal: useState<ReturnType<typeof usePilot>['journal']['value']>('preview-journal'),
      loaded: useState<boolean>('preview-loaded'),
      error: useState<string>('preview-error'),
    };
  }
  const authoredPilots = lessons.filter((lesson) => !lesson.interruption);
  const addedExits = lessons.filter((lesson) =>
    ['a1-30', 'a2-35', 'b1-40', 'b2-45'].includes(lesson.id),
  );
  it.each([...authoredPilots, ...addedExits])(
    'can complete $id with an ungraded partner and preserves the revision',
    async (l) => {
      const original = {
        chapterSlug: l.baseline,
        stageIndex: 0,
        exerciseIndex: 0,
        attempts: [
          { exerciseId: 'old', answer: 'before', feedback: { skills: [], outcome: 'acceptable' } },
        ],
      };
      localStorage.setItem(sessionKey(l.baseline), JSON.stringify(original));
      const page = await mountSuspended(Preview);
      const click = async (name: string) =>
        page
          .findAll('button')
          .find((b) => b.text() === name)!
          .trigger('click');
      const save = async (text: string, revision = false) => {
        await page.get('[name=response]').setValue(text);
        await click(revision ? 'Save revision' : 'Save response');
      };
      await page.get('select').setValue(l.level);
      const levelLessons = courseModules
        .filter((module) => module.level === l.level)
        .flatMap((module) => module.lessons);
      await page
        .findAll('.row')
        [levelLessons.findIndex(({ id }) => id === l.id)]!.get('button')
        .trigger('click');
      await save(l.entry.models[0]!);
      await click('Continue');
      expect(page.text()).not.toContain(l.track.split('\n')[0]);
      await click('Show transcript');
      await save('gist');
      await click('Continue');
      await save('detail');
      await click('Continue');
      await save('build');
      await click('Continue');
      await page.get('[name=partner]').setValue(true);
      await save('agreement');
      await click('Continue');
      await save('first draft');
      expect(page.text()).not.toContain(l.models[0]);
      expect(page.findAll('button').some((b) => b.text() === 'Continue')).toBe(false);
      await save('second draft', true);
      expect(page.text()).toContain(l.models[0]);
      await click('Continue');
      await save('new setting');
      await click('Continue');
      await save('reflect');
      await click('Finish');
      const entry = JSON.parse(localStorage.getItem('dutch-adventure-preview-v1')!).work[l.id];
      expect(entry.baseline[0].answer).toBe('before');
      expect(entry.samples[1].input).toBe('reading');
      expect(entry.samples[2].support).toContain('transcript');
      expect(entry.samples[5].answer).toBe('first draft');
      expect(entry.samples[6]).toMatchObject({
        revision: true,
        answer: 'second draft',
        assessed: false,
      });
      expect(entry.reviews).toEqual([]);
      expect(entry.finished).toBeTruthy();
      expect(JSON.parse(localStorage.getItem(sessionKey(l.baseline))!)).toEqual(original);
      page.unmount();
    },
  );
  it('requires a partner on the week card and leaves other reviews distinct', async () => {
    const finished = Date.now() - 7 * 86400000;
    localStorage.setItem(
      'dutch-adventure-preview-v1',
      JSON.stringify({
        schemaVersion: 1,
        work: {
          'a2-34': {
            finished,
            phase: 'reflect',
            reviews: ['day1', 'day3'],
            draft: '',
            exchange: { step: 'done', lines: [] },
            samples: [],
            support: [],
          },
        },
      }),
    );
    const page = await mountSuspended(Preview);
    const click = async (label: string) =>
      page
        .findAll('button')
        .find((b) => b.text() === label)!
        .trigger('click');
    await page.get('select').setValue('A2');
    await click('Day 7 review');
    expect(page.text()).toContain('sealed week card');
    expect(page.find('[name=response]').exists()).toBe(false);
    await page.get('[name=partner]').setValue(true);
    await page.get('[name=response]').setValue('Afgesproken!');
    await click('Save response');
    await click('Finish');
    const work = JSON.parse(localStorage.getItem('dutch-adventure-preview-v1')!).work['a2-34'];
    expect(work.reviews).toEqual(['day1', 'day3', 'day7']);
    expect(work.samples[0]).toMatchObject({ phase: 'day7', assessed: false, mode: 'partner' });
    expect(work.finished).toBe(finished);
    page.unmount();
  });
  it('stores the first two checkpoint forms separately and does not expose a delayed form early', async () => {
    const page = await mountSuspended(Preview);
    await page
      .findAll('nav button')
      .find((b) => b.text() === 'checkpoints')!
      .trigger('click');
    expect(page.findAll('.row')).toHaveLength(6);
    const checkpoint = page.findAll('.row').at(-1)!;
    expect(checkpoint.text()).toContain('live conversation');
    expect(checkpoint.text()).not.toContain('red door');
    const save = async (response: string) => {
      await checkpoint.get('textarea').setValue(response);
      await checkpoint.get('form').trigger('submit');
    };
    await save('Form A response');
    expect(checkpoint.find('form').exists()).toBe(false);
    await checkpoint
      .findAll('button')
      .find((b) => b.text() === 'I practised the repair')!
      .trigger('click');
    await save('Form B response');
    expect(checkpoint.text()).toContain('seven days after Form B');
    expect(checkpoint.text()).not.toContain('Save Form C');
    const journal = JSON.parse(localStorage.getItem('dutch-adventure-preview-v1')!);
    expect(journal.checkpoints['a1-check-06'].observations).toMatchObject([
      { form: 'A', response: 'Form A response', mode: 'self' },
      { form: 'B', response: 'Form B response', mode: 'self' },
    ]);
    page.unmount();
  });
  it('keeps the rehearsal complication out of sight until the learner initiates a turn', async () => {
    const l = lessons.find(({ id }) => id === 'a1-06')!;
    const store = usePilotState();
    store.journal.value.work[l.id] = {
      phase: 'exchange',
      draft: '',
      support: [],
      reviews: [],
      samples: [],
      exchange: { step: 'start', lines: [] },
    };
    const page = await mountSuspended(Preview);
    const row = page.findAll('.row')[5]!;
    await row.get('button').trigger('click');
    expect(page.text()).not.toContain(l.interruption);
    await page.get('[name=utterance]').setValue('Dit zijn mijn zus en broer.');
    await page
      .findAll('button')
      .find((b) => b.text() === 'Open the conversation')!
      .trigger('click');
    expect(page.text()).toContain(l.interruption);
    await page.get('[name=utterance]').setValue('Ik moet het nog navragen.');
    await page
      .findAll('button')
      .find((b) => b.text() === 'Leave it open and explain the next step')!
      .trigger('click');
    await page.get('[name=response]').setValue('We spreken later verder.');
    await page
      .findAll('button')
      .find((b) => b.text() === 'Save response')!
      .trigger('click');
    expect(store.journal.value.work[l.id]!.samples[0]).toMatchObject({
      result: 'review',
      assessed: false,
      exchange: { step: 'done', slot: 'defer' },
    });
    page.unmount();
  });
  it('opens extra practice from a chapter and restores drafts, transcript exposure and revisions', async () => {
    const page = await mountSuspended(Preview);
    const click = async (label: string) =>
      page
        .findAll('button')
        .find((button) => button.text() === label)!
        .trigger('click');
    await click('Extra practice');
    expect(page.text()).toContain('Bij de tuindeur');
    expect(page.text()).not.toContain('Possible answer');
    await click('Show transcript');
    await page.get('[name=practice-response]').setValue('Mo');
    await page.get('form').trigger('submit');
    expect(page.text()).toContain('Matches an example');
    await click('Next activity');
    await page.get('[name=practice-response]').setValue('in de tuin');
    await click('← All lessons');
    await click('Extra practice · 1 attempted');
    expect((page.get('[name=practice-response]').element as HTMLTextAreaElement).value).toBe(
      'in de tuin',
    );
    await page.get('form').trigger('submit');
    await click('Edit my answer');
    await page.get('form').trigger('submit');
    const saved = JSON.parse(localStorage.getItem('dutch-adventure-preview-v1')!);
    expect(saved.practice['a1-01'].items['a1-01/practice/listen-2'].attempts).toMatchObject([
      { response: 'in de tuin', support: ['transcript seen'], version: 1 },
      { response: 'in de tuin', support: ['transcript seen'], version: 1 },
    ]);
    expect(saved.work).toEqual({});
    page.unmount();
  });
  it('keeps the complication out of view until the first turn and saves both turns as rehearsal', async () => {
    const page = await mountSuspended(Preview);
    const click = async (label: string) =>
      page
        .findAll('button')
        .find((button) => button.text() === label)!
        .trigger('click');
    await click('Extra practice');
    await page.get('select').setValue('a1-01/practice/interact');
    expect(page.text()).not.toContain('Ik heet Pam');
    await page.get('[name=utterance]').setValue('Hoi, ik ben Eva. Hoe heet jij?');
    await click('Open the conversation');
    expect(page.text()).toContain('Ik heet Pam');
    await page.get('[name=utterance]').setValue('Ja, ik woon hier pas.');
    await click('Confirm the revised agreement');
    await page.get('[name=practice-response]').setValue('Ik heb Pam leren kennen.');
    await page.get('form').trigger('submit');
    expect(page.text()).toContain('For self-review');
    const saved = JSON.parse(localStorage.getItem('dutch-adventure-preview-v1')!);
    expect(saved.practice['a1-01'].items['a1-01/practice/interact'].attempts[0].turns).toHaveLength(
      4,
    );
    page.unmount();
  });
  it('keeps damaged journals intact', async () => {
    localStorage.setItem('dutch-adventure-preview-v1', 'broken');
    const page = await mountSuspended(Preview);
    expect(page.get('[role=alert]').text()).toContain('Cannot open');
    expect(localStorage.getItem('dutch-adventure-preview-v1')).toBe('broken');
    page.unmount();
  });
});
describe('recording privacy', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  it('cancels a slow permission request and stops a late stream', async () => {
    let grant!: (value: unknown) => void;
    const response = new Promise((resolve) => {
      grant = resolve;
    });
    const stop = vi.fn();
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: () => response } });
    const view = await mountSuspended(PilotRecorder);
    await view.get('button').trigger('click');
    expect(view.text()).toContain('Waiting for microphone');
    await view.get('button').trigger('click');
    grant({ getTracks: () => [{ stop }] });
    await flushPromises();
    expect(stop).toHaveBeenCalledOnce();
    expect(view.find('audio').exists()).toBe(false);
    view.unmount();
  });
  it('explains microphone refusal', async () => {
    vi.stubGlobal('navigator', {
      mediaDevices: { getUserMedia: vi.fn().mockRejectedValue(new Error('denied')) },
    });
    const view = await mountSuspended(PilotRecorder);
    await view.get('button').trigger('click');
    await flushPromises();
    expect(view.text()).toContain('Continue by typing');
    view.unmount();
  });
  it('stops the stream and deletes the recording on exit', async () => {
    const stop = vi.fn();
    const stream = { getTracks: () => [{ stop }] } as unknown as MediaStream;
    vi.stubGlobal('navigator', {
      mediaDevices: { getUserMedia: vi.fn().mockResolvedValue(stream) },
    });
    vi.stubGlobal(
      'MediaRecorder',
      class {
        stream = stream;
        state = 'inactive';
        onstop?: () => void;
        start() {
          this.state = 'recording';
        }
        stop() {
          this.state = 'inactive';
          this.onstop?.();
        }
      },
    );
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:local');
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const view = await mountSuspended(PilotRecorder);
    await view.get('button').trigger('click');
    await flushPromises();
    await view.get('button').trigger('click');
    expect(stop).toHaveBeenCalled();
    expect(view.get('audio').attributes('src')).toBe('blob:local');
    view.unmount();
    expect(revoke).toHaveBeenCalledWith('blob:local');
  });
});
