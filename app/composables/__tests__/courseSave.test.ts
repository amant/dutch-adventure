import { describe, it, expect, beforeEach } from 'vitest';
import { getChapter } from '~/data/chapters';
import { sessionKey, readSession, saveVersioned, restoreLegacy, backups } from '~/utils/courseSave';
const chapter = getChapter('introduceer-jezelf')!;
const key = sessionKey(chapter.slug);
const legacy = {
  chapterSlug: chapter.slug,
  stageIndex: 1,
  exerciseIndex: 0,
  attempts: [{ exerciseId: 'old', answer: 'Hoi', feedback: { skills: [], outcome: 'acceptable' } }],
};
describe('versioned profiles', () => {
  beforeEach(() => localStorage.clear());
  it('maps interrupted index saves across removed stages and repeated migration', () => {
    localStorage.setItem(key, JSON.stringify(legacy));
    const moved = { ...chapter, stages: chapter.stages.slice(1) };
    const first = readSession(moved)!;
    expect(first.stageIndex).toBe(0);
    expect(first.exerciseId).toBe('intro-listen-1');
    expect(first.attempts?.[0]?.itemId).toBe(chapter.slug + '/old');
    saveVersioned(key, first);
    expect(readSession(moved)).toEqual(first);
    saveVersioned(key, first);
    expect(backups()).toHaveLength(1);
    restoreLegacy();
    expect(localStorage.getItem(key)).toBe(JSON.stringify(legacy));
  });
  it('keeps newly inserted tasks pending for old completers', () => {
    localStorage.setItem(key, JSON.stringify({ ...legacy, completed: true }));
    const stage = chapter.stages[0]!;
    const added = { ...stage, id: 'added', exercises: [{ ...stage.exercises[0]!, id: 'new' }] };
    const next = readSession({ ...chapter, stages: [added, ...chapter.stages] })!;
    expect(next.completed).toBe(false);
    expect(next.exerciseId).toBe('new');
    expect(next.completedStages).toContain('discover');
  });
  it('ignores corrupted saves, preserving the bytes on subsequent writes', () => {
    localStorage.setItem(key, 'broken');
    expect(readSession(chapter)).toBeUndefined();
    saveVersioned(key, legacy);
    restoreLegacy();
    expect(localStorage.getItem(key)).toBe('broken');
  });
});
