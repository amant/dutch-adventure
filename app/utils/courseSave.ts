import type { Chapter, PersistedSession } from '~/types/learning';
import layout from '~/data/course/layout.json';

export const version = { schemaVersion: 1, contentVersion: 1 };
const backup = 'dutch-adventure-pre-v1:';
export const sessionKey = (slug: string) => 'dutch-adventure-session-' + slug;

// Snapshot the last legacy value before the first write. A completed legacy
// record can stay byte-for-byte unchanged until the learner uses it again.
export function saveVersioned(key: string, value: unknown) {
  const previous = localStorage.getItem(key);
  if (previous !== null && localStorage.getItem(backup + key) === null) {
    let legacy = true;
    try {
      legacy = !JSON.parse(previous)?.schemaVersion;
    } catch {
      /* retain damaged originals too */
    }
    if (legacy) localStorage.setItem(backup + key, previous);
  }
  localStorage.setItem(key, JSON.stringify(value));
}

export function backups() {
  return Object.keys(localStorage).filter(
    (key) =>
      key.startsWith(backup + 'dutch-adventure-session-') ||
      key === backup + 'dutch-adventure-memory',
  );
}
export function restoreLegacy() {
  for (const key of backups())
    localStorage.setItem(key.slice(backup.length), localStorage.getItem(key)!);
}

export function readSession(chapter: Chapter): Partial<PersistedSession> | undefined {
  const raw = localStorage.getItem(sessionKey(chapter.slug));
  if (!raw) return;
  try {
    return migrateSession(chapter, JSON.parse(raw));
  } catch {
    return;
  }
}

export function migrateSession(
  chapter: Chapter,
  saved: PersistedSession,
): Partial<PersistedSession> | undefined {
  if (
    saved?.chapterSlug !== chapter.slug ||
    !Array.isArray(saved.attempts) ||
    (saved.schemaVersion ?? 0) > version.schemaVersion
  )
    return;
  const current = chapter.stages.map((s) => ({ id: s.id, items: s.exercises.map((e) => e.id) }));
  const original = (layout as Record<string, typeof current>)[chapter.slug] ?? current;
  const oldStage = original[saved.stageIndex];
  const id =
    saved.exerciseId ??
    (saved.stageId ? original.find((s) => s.id === saved.stageId) : oldStage)?.items[
      saved.exerciseIndex
    ];
  const oldItems = original.flatMap((s) => s.items);
  const done = new Set<string>(
    Array.isArray(saved.completedItems) && (saved.completedItems.length || !saved.completed)
      ? saved.completedItems.filter((i) => typeof i === 'string')
      : oldItems.slice(
          0,
          saved.completed === true ? oldItems.length : Math.max(0, oldItems.indexOf(id!)),
        ),
  );
  for (const stage of original)
    if (
      Array.isArray(saved.completedStages) &&
      saved.completedStages.includes(stage.id) &&
      !saved.completedItems
    )
      stage.items.forEach((i) => done.add(i));
  const pending = current.flatMap((s) => s.items).filter((i) => !done.has(i));
  const completed = saved.completed === true && !pending.length;
  const target =
    id && pending.includes(id)
      ? id
      : (current.find((s) => s.id === saved.stageId)?.items.find((i) => pending.includes(i)) ??
        pending[0]);
  const stageIndex = target ? current.findIndex((s) => s.items.includes(target)) : 0;
  const exerciseIndex = target ? current[stageIndex]!.items.indexOf(target) : 0;
  const attempts = saved.attempts
    .filter(
      (a) =>
        typeof a?.exerciseId === 'string' &&
        typeof a.answer === 'string' &&
        a.feedback &&
        Array.isArray(a.feedback.skills),
    )
    .map((a) => ({
      ...a,
      itemId: chapter.slug + '/' + a.exerciseId,
      contentVersion: a.contentVersion ?? 0,
      schemaVersion: 1,
    }));
  return {
    ...version,
    chapterSlug: chapter.slug,
    ...(saved.memory?.overall ? { memory: saved.memory } : {}),
    attempts,
    completed,
    completedAt: saved.completedAt,
    stageIndex,
    exerciseIndex,
    stageId: current[stageIndex]?.id,
    exerciseId: current[stageIndex]?.items[exerciseIndex],
    completedItems: [...done],
    completedStages: current
      .filter((s) => s.items.length && s.items.every((i) => done.has(i)))
      .map((s) => s.id),
  };
}
