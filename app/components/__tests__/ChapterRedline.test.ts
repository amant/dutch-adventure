import { mountSuspended } from '@nuxt/test-utils/runtime';
import { expect, it, vi } from 'vitest';
import ChapterPage from '~/pages/chapter/[slug].vue';
import TeacherRedline from '~/components/TeacherRedline.vue';
import { useChapterSession } from '~/composables/useChapterSession';
import { getChapter } from '~/data/chapters';

vi.mock('~/data/chapters', async (importOriginal) => ({
  ...await importOriginal<typeof import('~/data/chapters')>(),
  getChapter: () => ({
    slug: 'redline-test', level: 'A1', title: 'Test', capability: 'Write a sentence.',
    description: 'Test chapter', estimatedMinutes: 1,
    stages: [{ id: 'retrieve', title: 'Retrieve', kind: 'retrieve', exercises: [{
      id: 'sentence', kind: 'typed', prompt: 'Write the sentence.', skills: ['production'],
      target: 'Ik woon in Amsterdam.', correction: 'Ik woon in Amsterdam.',
    }] }],
  }),
}));

it('shows the submitted sentence and the changed word after clearing the textbox', async () => {
  const wrapper = await mountSuspended(ChapterPage);
  const original = 'Ik woon in Amsterdan.';
  await wrapper.get('textarea').setValue(original);
  await wrapper.get('form').trigger('submit');

  const session = useChapterSession(getChapter('redline-test')!);
  expect(session.lastAttempt.value?.answer).toBe(original);
  const redline = wrapper.getComponent(TeacherRedline);
  expect(redline.props('original')).toBe(original);
  expect(redline.get('.removed').text()).toContain('Amsterdan.');
  expect(redline.get('.added').text()).toContain('Amsterdam.');
  expect(wrapper.find('textarea').exists()).toBe(false);
  wrapper.unmount();
  session.reset();
});