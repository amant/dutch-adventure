import { strict as assert } from 'node:assert';
import { checkpoints } from '../../app/data/course/assessment';
import { courseModules, lessons, levels } from '../../app/data/course';
import { coursePractice, practiceByChapter } from '../../app/data/course/practice';
import type { PracticeActivity, PracticeSet } from '../../app/data/course/practice/author';
import { hasEntryText } from '../../app/utils/pilotEvidence';
import type { PilotLesson } from '../../app/types/learning';

const targets = {
  A1: {
    chapters: 30,
    activities: 600,
    listening: 100,
    gradedTexts: 40,
    conversations: 40,
    writing: 25,
    checkpoints: 6,
  },
  A2: {
    chapters: 35,
    activities: 800,
    listening: 150,
    gradedTexts: 60,
    conversations: 60,
    writing: 40,
    checkpoints: 8,
  },
  B1: {
    chapters: 40,
    activities: 1000,
    listening: 200,
    gradedTexts: 80,
    conversations: 80,
    writing: 60,
    checkpoints: 10,
  },
  B2: {
    chapters: 45,
    activities: 1200,
    listening: 250,
    gradedTexts: 100,
    conversations: 100,
    writing: 80,
    checkpoints: 12,
  },
};
const authoredPhases = ['entry', 'gist', 'detail', 'build', 'exchange', 'write', 'transfer'];
function contains(records: PracticeActivity[], kind: PracticeActivity['kind']) {
  return records.filter((activity) => activity.kind === kind);
}
function count(group: PilotLesson[], sets: PracticeSet[]) {
  const activities = sets.flatMap((set) => set.activities);
  const reading = contains(activities, 'reading');
  const listening = contains(activities, 'listening').length;
  const conversations = contains(activities, 'conversation').length;
  const writing = contains(activities, 'writing').length;
  const gradedTexts = new Set([
    ...group
      .filter((lesson) => hasEntryText(lesson) && lesson.entry.models.length)
      .map((lesson) => lesson.text),
    ...reading.filter((activity) => activity.answers?.length).map((activity) => activity.source),
  ]).size;
  return {
    chapters: group.length,
    activities: group.length * authoredPhases.length + activities.length,
    listening: group.length * 2 + listening,
    gradedTexts,
    conversations: group.length + conversations,
    writing: group.length + writing,
    checkpoints: checkpoints.filter(({ after }) => group.some(({ id }) => id === after)).length,
    extraPractice: {
      sets: sets.length,
      activities: activities.length,
      listening,
      listeningTracks: sets.length,
      gradedTexts: new Set(reading.map((activity) => activity.source)).size,
      conversations,
      writing,
    },
  };
}

export function practiceCoverage() {
  assert.deepEqual(
    coursePractice.map(({ chapter }) => chapter),
    lessons.map(({ id }) => id),
  );
  const newActivities = coursePractice.flatMap(({ activities }) => activities);
  assert.equal(new Set(newActivities.map(({ id }) => id)).size, newActivities.length);
  const references = new Set(lessons.map(({ text }) => text));
  const tracks = new Set(lessons.map(({ track }) => track));
  const scenes = new Set(lessons.map(({ exchange }) => exchange));
  for (const set of coursePractice) {
    assert(!tracks.has(set.track), 'Duplicate practice track ' + set.chapter);
    tracks.add(set.track);
    const audioQuestions = contains(set.activities, 'listening').map(({ prompt }) => prompt);
    assert.equal(new Set(audioQuestions).size, audioQuestions.length, set.chapter);
    for (const activity of set.activities) {
      if (activity.kind === 'reading') {
        assert(activity.source && activity.answers?.length, activity.id);
        assert(!references.has(activity.source), 'Repeated reading source ' + activity.id);
        references.add(activity.source);
      }
      if (activity.kind === 'conversation') {
        assert(
          activity.interruption && !scenes.has(activity.prompt),
          'Repeated situation ' + activity.id,
        );
        scenes.add(activity.prompt);
      }
    }
  }
  const totals = levels.map((level) => {
    const actual = count(
      lessons.filter((lesson) => lesson.level === level),
      coursePractice.filter((set) => set.chapter.startsWith(level.toLowerCase())),
    );
    const target = targets[level];
    const remaining = Object.fromEntries(
      (Object.keys(target) as (keyof typeof target)[]).map((key) => [
        key,
        Math.max(0, target[key] - actual[key]),
      ]),
    );
    assert(
      Object.values(remaining).every((gap) => gap === 0),
      'Practice volume gap at ' + level,
    );
    return { level, target, actual, remaining };
  });
  const byModule = new Map(
    courseModules.map((module) => [
      module.id,
      count(
        module.lessons,
        module.lessons.map(({ id }) => practiceByChapter.get(id)!),
      ),
    ]),
  );
  return { totals, byModule };
}
