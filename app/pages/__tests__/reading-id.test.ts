import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mountSuspended, mockNuxtImport } from '@nuxt/test-utils/runtime';
import ReadingArticlePage from '~/pages/reading/[id].vue';
import { resetLearnerMemory } from './helpers';
import { useLearnerMemory } from '~/composables/useLearnerMemory';

const { routeMock, navigateMock } = vi.hoisted(() => ({ routeMock: vi.fn(), navigateMock: vi.fn() }));
mockNuxtImport('useRoute', () => routeMock);
mockNuxtImport('navigateTo', () => navigateMock);

describe('reading article page', () => {
  beforeEach(() => {
    resetLearnerMemory();
    navigateMock.mockClear();
    routeMock.mockReset();
    routeMock.mockReturnValue({ params: { id: 'a1-weer' }, matched: [] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the article title, source and interactable words', async () => {
    const wrapper = await mountSuspended(ReadingArticlePage);

    expect(wrapper.text()).toContain('Naar het park');
    expect(wrapper.text()).toContain('Dutch Adventure · oefentekst');
    expect(wrapper.findAll('.word').length).toBeGreaterThan(0);
  });

  it('shows a hint and records exposure when a hintable word is clicked', async () => {
    const { memory } = useLearnerMemory();
    const wrapper = await mountSuspended(ReadingArticlePage);

    const hintWord = wrapper.findAll('.word').find(w => w.text() === 'schijnt')!;
    await hintWord.trigger('click');

    expect(wrapper.find('.word-card').exists()).toBe(true);
    expect(wrapper.text()).toContain('shines');
    expect(memory.value.vocabulary['schijnt'].encounters).toBe(1);
  });

  it('finishes reading and reveals the post-reading challenge', async () => {
    const wrapper = await mountSuspended(ReadingArticlePage);

    await wrapper.findAll('button').find(b => b.text().includes('Finish Reading'))!.trigger('click');

    expect(wrapper.text()).toContain('Finished!');
    expect(wrapper.text()).toContain('Wanneer wil je naar het park? Nodig een vriend uit.');
    expect(wrapper.find('.post-reading-challenge').exists()).toBe(true);
  });

  it('lets the learner self-check the reading challenge and return to the article', async () => {
    const { memory } = useLearnerMemory();
    const wrapper = await mountSuspended(ReadingArticlePage);

    await wrapper.findAll('button').find(b => b.text().includes('Finish Reading'))!.trigger('click');
    await wrapper.find('textarea').setValue('Vandaag schijnt de zon en het is warm.');
    await wrapper.findAll('button').find(b => b.text() === 'Submit Answer')!.trigger('click');

    expect(wrapper.find('.feedback').exists()).toBe(true);
    expect(wrapper.get('.feedback').text()).toContain('Self-check');
    expect(wrapper.get('.feedback').text()).toContain('Example:');
    expect(memory.value.overall.production).toBe(0);
    await wrapper.findAll('button').find(b => b.text() === 'Back to reading')!.trigger('click');
    expect(wrapper.find('.post-reading-challenge').exists()).toBe(false);
  });

  it('shows the not-found state for an unknown article id', async () => {
    routeMock.mockReturnValue({ params: { id: 'unknown-article' }, matched: [] });

    const wrapper = await mountSuspended(ReadingArticlePage);

    expect(wrapper.text()).toContain('Article not found.');
  });

  it('offers a read-aloud toggle that speaks the article in Dutch', async () => {
    const speakMock = vi.fn();
    vi.stubGlobal('speechSynthesis', {
      cancel: vi.fn(),
      speak: speakMock,
      getVoices: vi.fn(() => []),
    });
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      text = '';
      lang = '';
      rate = 1;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) { this.text = text; }
    });

    const wrapper = await mountSuspended(ReadingArticlePage);

    expect(wrapper.text()).toContain('Lees voor');
    await wrapper.findAll('button').find(b => b.text().includes('Lees voor'))!.trigger('click');

    expect(speakMock).toHaveBeenCalled();
  });
});
