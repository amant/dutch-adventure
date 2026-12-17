import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import type { VueWrapper } from '@vue/test-utils';
import Preview from '~/pages/preview.vue';
import { usePilot } from '~/composables/usePilot';
import { sample } from '~/data/course/placement';
import { exams } from '~/data/course/exams';

const key = 'dutch-adventure-preview-v1';
function reset() {
  useState<boolean>('preview-loaded').value = false;
  useState<ReturnType<typeof usePilot>['journal']['value']>('preview-journal').value = {
    schemaVersion: 1,
    work: {},
  };
  useState<string>('preview-error').value = '';
}
const saved = () => JSON.parse(localStorage.getItem(key)!);
async function click(page: VueWrapper, text: string) {
  const button = page.findAll('button').find((b) => b.text() === text);
  expect(button, text).toBeDefined();
  await button!.trigger('click');
}
describe('validation in the local preview journal', () => {
  beforeEach(() => {
    localStorage.clear();
    reset();
  });
  afterEach(() => vi.restoreAllMocks());
  it('preserves older checkpoint records, resumes by skill and clears the whole preview', async () => {
    const checkpoints = { 'a1-check-01': { observations: [], repairedAt: 1000 } };
    localStorage.setItem(key, JSON.stringify({ schemaVersion: 1, work: {}, checkpoints }));
    const page = await mountSuspended(Preview);
    await click(page, 'placement');
    await click(page, 'Try reading · A2');
    await page.findAll('input[type=radio]')[2]!.setValue(true);
    await page.get('form').trigger('submit');
    await click(page, 'Save practice');
    expect(saved().checkpoints).toEqual(checkpoints);
    expect(saved().validation.placement[0]).toMatchObject({
      result: 'match',
      stage: 'entry',
      support: [],
    });
    page.unmount();
    reset();
    const resumed = await mountSuspended(Preview);
    await click(resumed, 'placement');
    expect(resumed.text()).toContain('Try reading · B1');
    expect(resumed.text()).toContain('Try listening · A2');
    await click(resumed, 'evidence');
    await click(resumed, 'Delete preview data');
    await click(resumed, 'Confirm');
    expect(localStorage.getItem(key)).toBeNull();
    resumed.unmount();
  });
  it('keeps previously exposed answers and alternative modalities out of unaided observations', async () => {
    const page = await mountSuspended(Preview);
    await click(page, 'placement');
    await click(page, 'Try listening · A2');
    expect(page.text()).not.toContain(sample('Listening', 'A2', 'entry').source);
    await click(page, 'Show transcript');
    await page.findAll('input[type=radio]')[1]!.setValue(true);
    await page.get('form').trigger('submit');
    await click(page, 'Save practice');
    expect(saved().validation.placement[0]).toMatchObject({
      mode: 'transcript',
      result: 'unobserved',
    });
    await click(page, 'Try listening · A2');
    expect(page.text()).toContain('Previously seen');
    await click(page, 'Leave without saving');
    await click(page, 'Try speaking · A2');
    const task = sample('Speaking', 'A2', 'entry');
    expect(page.text()).not.toContain(task.model);
    await page.get('textarea').setValue('Rehearsal');
    await page.get('form').trigger('submit');
    expect(page.text()).toContain(task.model);
    await click(page, 'Save practice');
    expect(saved().validation.placement[1]).toMatchObject({ mode: 'typed', result: 'unobserved' });
    expect(page.text()).toContain('Try speaking · A2');
    page.unmount();
  });
  it('offers and persists the two delayed tasks at the suggested level', async () => {
    const page = await mountSuspended(Preview);
    await click(page, 'placement');
    await click(page, 'Try reading · A2');
    await page.findAll('input[type=radio]')[2]!.setValue(true);
    await page.get('form').trigger('submit');
    await click(page, 'Save practice');
    await click(page, 'Try reading · B1');
    await page.findAll('input[type=radio]')[0]!.setValue(true);
    await page.get('form').trigger('submit');
    await click(page, 'Save practice');
    expect(page.text()).toContain('Day 7 follow-up opens');
    expect(page.text()).not.toContain(sample('Reading', 'A2', 'week').source);
    page.unmount();
    const start = saved().validation.placement[1].at;
    const clock = vi.spyOn(Date, 'now');
    for (const [days, stage] of [
      [7, 'week'],
      [30, 'month'],
    ] as const) {
      clock.mockReturnValue(start + days * 86400000);
      reset();
      const visit = await mountSuspended(Preview);
      await click(visit, 'Follow-up due · Reading');
      await click(visit, 'Day ' + days + ' follow-up · Reading');
      const task = sample('Reading', 'A2', stage);
      expect(visit.text()).toContain(task.source);
      await visit.findAll('input[type=radio]')[task.choices!.indexOf(task.model)]!.setValue(true);
      await visit.get('form').trigger('submit');
      await click(visit, 'Save practice');
      expect(saved().validation.placement.at(-1)).toMatchObject({
        level: 'A2',
        stage,
        result: 'match',
      });
      visit.unmount();
    }
  });
  it('offers untimed practice and preserves overtime without changing placement', async () => {
    const page = await mountSuspended(Preview);
    await click(page, 'exams');
    await click(page, 'Start reading · 2 tasks');
    expect(page.text()).toContain(exams.B1.Reading[0]![1].prompt);
    await click(page, 'Leave this task without saving');
    await page.get('input[type=checkbox]').setValue(true);
    await click(page, 'Start reading · 2 tasks');
    expect(page.text()).not.toContain(exams.B1.Reading[0]![1].prompt);
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now);
    await click(page, 'Start timer');
    vi.spyOn(Date, 'now').mockReturnValue(now + 121000);
    await page.findAll('input[type=radio]')[1]!.setValue(true);
    await page.get('form').trigger('submit');
    await click(page, 'Save practice');
    expect(saved().validation.placement).toEqual([]);
    expect(saved().validation.exams[0]).toMatchObject({
      level: 'B1',
      timed: true,
      overTime: true,
      seconds: 121,
      result: 'match',
    });
    expect(page.text()).toContain('Reading · 2 of 2');
    page.unmount();
  });
});
