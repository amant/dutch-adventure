import { describe, expect, it } from 'vitest';
import { chapters } from '~/data/chapters';

const interactiveExercises = chapters.flatMap(chapter => chapter.stages.flatMap(stage => stage.exercises))
  .filter(exercise => ['personalise', 'conversation', 'debate'].includes(exercise.kind));

const blocksFor = (id: string) => interactiveExercises.find(exercise => exercise.id === id)?.buildingBlocks || [];

describe('chapter building blocks', () => {
  it('provides contextual blocks for every interactive chapter exercise', () => {
    expect(interactiveExercises.length).toBeGreaterThan(50);
    const missing = interactiveExercises.filter(exercise => !exercise.buildingBlocks?.length).map(exercise => exercise.id);

    expect(missing).toEqual([]);
  });

  it('keeps blocks relevant to the exercise context', () => {
    expect(blocksFor('personalise-1').map(block => block.label)).toEqual(expect.arrayContaining(['thuiswerken', 'omdat']));
    expect(blocksFor('work-4').map(block => block.label)).toEqual(expect.arrayContaining(['thuiswerken', 'productiever']));
    expect(blocksFor('debate-1').map(block => block.label)).toEqual(expect.arrayContaining(['bovendien', 'daarentegen', 'kortom']));
    expect(blocksFor('day-4').map(block => block.label)).toEqual(expect.arrayContaining(['vanochtend', 'opgestaan', 'schoongemaakt']));
  });

  it('does not expose grammar identifiers as contextual block labels', () => {
    const grammarIdentifiers = new Set(interactiveExercises.flatMap(exercise => exercise.grammar || [])
      .filter(identifier => identifier.includes('-')));

    const collisions = interactiveExercises.flatMap(exercise => exercise.buildingBlocks || [])
      .filter(block => grammarIdentifiers.has(block.label));

    expect(collisions).toEqual([]);
  });
});
