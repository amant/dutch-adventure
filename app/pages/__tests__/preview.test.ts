import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import Preview from '~/pages/preview.vue';
import PilotRecorder from '~/components/PilotRecorder.vue';
import { lessons } from '~/data/course';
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
  it.each(lessons)(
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
      await page.findAll('.row')[lessons.indexOf(l)]!.get('button').trigger('click');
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
