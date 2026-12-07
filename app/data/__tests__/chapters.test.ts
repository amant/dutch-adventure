import { describe, expect, it } from 'vitest';
import { chapters, coffeeChapter, introductionChapter, opinionChapter } from '~/data/chapters';
import { isValidListeningCloze } from '~/utils/listeningCloze';
import { evaluateResponse } from '~/utils/evaluateResponse';

describe('A1 café lesson', () => {
  const exercises = coffeeChapter.stages.flatMap(stage => stage.exercises);
  const exercise = (id: string) => exercises.find(item => item.id === id)!;

  it.each([
    ['coffee-plain-order', 'Een koffie, graag', 'Mag ik een koffie?', 'Ik lees graag.'],
    ['coffee-2', 'Een koffie met melk, graag.', 'Mag ik een koffie met melk?', 'Een koffie, graag'],
    ['coffee-price', 'Wat kost die?', 'Hoeveel kost de koffie?', 'Wat kost?'],
    ['coffee-payment', 'Kan ik pinnen?', 'Kan ik met mijn pinpas betalen?', 'Kan ik contant betalen?'],
  ])('credits alternatives and rejects the known near miss for %s', (id, first, second, nearMiss) => {
    for (const answer of [first, second]) {
      expect(evaluateResponse(exercise(id), answer)).toMatchObject({ outcome: 'correct', evidence: { skills: ['production'] } });
    }
    const feedback = evaluateResponse(exercise(id), nearMiss);
    expect(feedback.outcome).toBe('retry');
    expect(feedback.evidence).toBeUndefined();
  });

  it('does not confuse a plain order with one that asks for milk', () => {
    const feedback = evaluateResponse(exercise('coffee-2'), 'Mag ik een koffie?');
    expect(feedback.outcome).toBe('retry');
    expect(feedback.message).toContain('melk');
  });

  it('uses self-check for unfamiliar wording and the final transfer scenario', () => {
    const unmatched = evaluateResponse(exercise('coffee-plain-order'), 'Voor mij graag een kopje koffie.');
    const transfer = exercises.at(-1)!;
    expect(transfer.id).toBe('coffee-transfer');
    const open = evaluateResponse(transfer, 'Voor mij thee zonder melk. Wat kost dat? Mag ik pinnen?');
    for (const feedback of [unmatched, open]) {
      expect(feedback).toMatchObject({ outcome: 'acceptable', selfCheck: true });
      expect(feedback.target).toBeTruthy();
      expect(feedback.evidence).toBeUndefined();
    }
  });
});

describe('A1 introduction transfer', () => {
  const exercises = introductionChapter.stages.flatMap(stage => stage.exercises);
  const exercise = (id: string) => exercises.find(item => item.id === id)!;

  it.each([
    'Ik woon in Utrecht.',
    'Ik woon in de stad Utrecht.',
    'In Utrecht woon ik.',
  ])('credits natural ways to say where I live: %s', (answer) => {
    expect(evaluateResponse(exercise('intro-2'), answer)).toMatchObject({
      outcome: 'correct',
      evidence: { skills: expect.arrayContaining(['production']) },
    });
  });

  it('gives targeted feedback when the city changes', () => {
    const feedback = evaluateResponse(exercise('intro-2'), 'Ik woon in Amsterdam.');

    expect(feedback.outcome).toBe('retry');
    expect(feedback.message).toContain('Utrecht');
    expect(feedback.evidence).toBeUndefined();
  });

  it('checks a colleague introduction using audio-supported, undisclosed information', () => {
    const listening = exercise('intro-listen-1');
    const listenStage = introductionChapter.stages.find(stage => stage.id === 'listen')!;

    expect(listening.kind).toBe('listening');
    expect(listening.transcript).toContain('Ik ben kok.');
    expect(listenStage.intro).not.toMatch(/kok|cook/i);
    expect(listening.placeholder).not.toMatch(/kok|cook/i);
    expect(listening.listeningQuestion).toBeUndefined();
    expect(listening.listeningOptions).toBeUndefined();

    for (const answer of ['Tom is kok.', 'Hij is kok.', 'Hij werkt als kok.']) {
      expect(evaluateResponse(listening, answer)).toMatchObject({
        outcome: 'correct',
        evidence: { skills: ['listening', 'meaning'] },
      });
    }

    const feedback = evaluateResponse(listening, 'Eva is verpleegkundige.');
    expect(feedback.outcome).toBe('retry');
    expect(feedback.message).toContain('job');
    expect(feedback.evidence).toBeUndefined();
  });

  it('asks for name, home, and occupation in a different encounter without grading personal facts', () => {
    const open = exercise('intro-3');
    const response = 'Ik heet Sam, ik woon in Leiden en ik werk als verpleegkundige.';

    expect(open.prompt).toContain('name, where you live, and your job or what you study');
    expect(open.prompt).toContain('different colleague');
    expect(evaluateResponse(open, response)).toMatchObject({
      outcome: 'acceptable',
      selfCheck: true,
      target: expect.any(String),
    });
    expect(evaluateResponse(open, response).evidence).toBeUndefined();
  });
});

describe('B1 opinions transfer', () => {
  const exercises = opinionChapter.stages.flatMap(stage => stage.exercises);
  const exercise = (id: string) => exercises.find(item => item.id === id)!;

  it.each([
    'Ik denk dat thuiswerken handig is, omdat ik meer tijd heb.',
    'Ik vind thuiswerken handig omdat ik meer tijd heb.',
    'Ik vind het handig om thuis te werken, omdat ik meer tijd heb.',
  ])('credits natural ways to state the bounded opinion and reason: %s', (answer) => {
    expect(evaluateResponse(exercise('retrieve-1'), answer)).toMatchObject({
      outcome: 'correct',
      evidence: { skills: expect.arrayContaining(['production']) },
    });
  });

  it('gives targeted feedback when the opinion is reversed', () => {
    const feedback = evaluateResponse(
      exercise('retrieve-1'),
      'Ik denk dat thuiswerken niet handig is, omdat ik meer tijd heb.',
    );

    expect(feedback.outcome).toBe('retry');
    expect(feedback.message).toContain('opinion');
    expect(feedback.evidence).toBeUndefined();
  });

  it('checks a colleague’s preference and reason using the dialogue, not the question wording', () => {
    const listening = exercise('opinion-listen-1');

    expect(listening.kind).toBe('listening');
    expect(listening.transcript).toContain('Ik werk liever thuis');
    expect(listening.transcript).toContain('me beter concentreren');
    expect(listening.placeholder).not.toMatch(/thuis|home|concentrat|reizen/i);
    expect(listening.listeningQuestion).toBeUndefined();
    expect(listening.listeningOptions).toBeUndefined();

    for (const answer of [
      'Noor werkt liever thuis omdat ze minder hoeft te reizen en zich beter kan concentreren.',
      'Noor werkt liever thuis, want ze hoeft dan niet te reizen en kan zich beter concentreren.',
      'Noor kiest voor thuiswerken omdat ze dan minder reistijd heeft en zich beter concentreert.',
    ]) {
      expect(evaluateResponse(listening, answer)).toMatchObject({
        outcome: 'correct',
        evidence: { skills: ['listening', 'meaning'] },
      });
    }

    const feedback = evaluateResponse(
      listening,
      'Sam werkt liever op kantoor omdat hij daar snel met zijn collega’s kan overleggen.',
    );
    expect(feedback.outcome).toBe('retry');
    expect(feedback.message).toContain('Noor');
    expect(feedback.evidence).toBeUndefined();
  });

  it('requires a changed-proposal response but self-checks either personal opinion without mastery credit', () => {
    const open = exercise('personalise-1');
    expect(open.prompt).toContain('Friday');
    expect(open.prompt).toContain('online');
    expect(open.prompt).toContain('own reason');

    for (const response of [
      'Ik vind online vergaderen op vrijdag handig, omdat ik dan thuis kan blijven.',
      'Ik vind het niet handig om op vrijdag online te vergaderen, want ik heb dan een afspraak op kantoor.',
    ]) {
      expect(evaluateResponse(open, response)).toMatchObject({
        outcome: 'acceptable',
        selfCheck: true,
        target: expect.any(String),
      });
      expect(evaluateResponse(open, response).evidence).toBeUndefined();
    }
  });
});

it('authors one nonempty answer per gap for every listening cloze', () => {
  const exercises = chapters.flatMap(chapter => chapter.stages.flatMap(stage => stage.exercises))
    .filter(exercise => exercise.kind === 'listening-cloze');
  expect(exercises.length).toBeGreaterThan(0);
  expect(exercises.filter(exercise => !isValidListeningCloze(exercise.clozeData)).map(exercise => exercise.id)).toEqual([]);
  expect(isValidListeningCloze({ textWithGaps: 'Ik [..] naar huis [..].', answers: ['ga'] })).toBe(false);
  expect(isValidListeningCloze({ textWithGaps: 'Ik [..] naar huis.', answers: [' '] })).toBe(false);
});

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
    expect(blocksFor('personalise-1').map(block => block.label)).toEqual(expect.arrayContaining(['online', 'vergaderen', 'vrijdag', 'omdat']));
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

describe('course audit acceptance cases', () => {
  const exercises = chapters.flatMap(chapter => chapter.stages.flatMap(stage => stage.exercises));
  const exercise = (id: string) => exercises.find(item => item.id === id)!;

  it.each([
    ['work-2', 'Drie dagen', 'Twee dagen per week', 'fewer'],
    ['news-sum-1', 'De huur kan stijgen.', 'De energierekening gaat omlaag.', 'cooperative'],
  ])('checks transcript meaning in %s', (id, answer, miss, hint) => {
    const item = exercise(id);
    expect(item.listeningOptions).toBeUndefined();
    expect(evaluateResponse(item, answer).evidence?.skills).toEqual(['listening', 'meaning']);
    expect(evaluateResponse(item, answer, { usedTranscript: true }).evidence).toBeUndefined();
    const wrong = evaluateResponse(item, miss);
    expect(wrong.outcome).toBe('retry');
    expect(wrong.message).toContain(hint);
    expect(wrong.evidence).toBeUndefined();
    expect(evaluateResponse(item, 'Anders gezegd...').selfCheck).toBe(true);
  });

  it.each([
    ['a1-cap-order', 'Ik wil geen croissants.'],
    ['a2-cap-1', 'Ik ging niet met de trein, mijn verhuizing liep niet goed, ik werk niet, ik bel de huisarts niet, ik vraag naar de huur niet.'],
    ['b2-cap-1', 'Ik heb geen ervaring.'],
    ['work-mission-1', 'Het project is volgende week niet klaar.'],
  ])('withholds goal and mastery credit in %s', (id, answer) => {
    const feedback = evaluateResponse(exercise(id), answer);
    expect(feedback.achievedGoalIds ?? []).toEqual([]);
    expect(feedback.evidence).toBeUndefined();
  });

  it('recognises a checked alternative for proposing a timeline', () => {
    const result = evaluateResponse(exercise('work-mission-1'), 'We ronden het project volgende week af.');
    expect(result.achievedGoalIds).toEqual(['solution']);
    expect(result.evidence).toBeUndefined();
  });

  it.each(['A1', 'A2', 'B1', 'B2'])('has multiple comprehension contexts at %s', level => {
    const contexts = chapters.filter(chapter => chapter.level === level && chapter.stages.some(stage =>
      stage.exercises.some(item => item.kind === 'listening' && item.transcript &&
        (item.listeningOptions?.some(option => option.isCorrect) || item.answerCheck)),
    ));
    expect(contexts.length).toBeGreaterThan(1);
  });

  it.each([
    ['news-decision', 'besluit', 'voorstel'],
    ['coll-decision-process', 'besluitvorming', 'besluit'],
  ])('retrieves a specific member of the besluit family in %s', (id, answer, miss) => {
    expect(evaluateResponse(exercise(id), answer).evidence?.vocabulary).toContain(answer);
    expect(evaluateResponse(exercise(id), miss).outcome).toBe('retry');
  });
});

describe('NT2 editorial review examples', () => {
  const exercises = chapters.flatMap(chapter => chapter.stages.flatMap(stage => stage.exercises));
  it.each([
    ['intro-listen-1', 'Kok.', 'Tom is verpleegkundige.'],
    ['intro-2', 'Daar woon ik ook.', 'Ik werk in Utrecht.'],
    ['work-2', 'Drie dagen in de week.', 'Drie dagen per maand.'],
    ['news-sum-1', 'Ze zijn bang voor een huurverhoging.', 'De bewoners hopen dat de huur omhooggaat.'],
    ['under-2', 'Je presentatie was niet verkeerd.', 'De presentatie viel tegen.'],
    ['under-3', 'Het eten was best lekker.', 'Het eten was slecht.'],
    ['mar-6', 'Er zijn kapers op de kust, dus we moeten het roer omgooien.', 'We hoeven het roer niet om te gooien want er zijn geen kapers op de kust.'],
    ['cruyff-6', 'Ieder nadeel heeft zijn voordeel.', 'Elk nadeel heb zijn voordeel.'],
    ['story-detail', 'Thomas gaat naar Amsterdam en koopt een kaartje voor de trein.', 'Hij gaat naar Amsterdam en koopt een broodje.'],
    ['dir-3', 'Pardon, weet u waar het centraal station is?', 'Pardon, waar is het busstation?'],
    ['sup-4', 'Mag ik een pak melk en een brood?', 'Een fles melk en een brood, graag.'],
    ['doc-4', 'Omdat ik buikpijn heb, wil ik graag een afspraak maken.', 'Ik wil graag een afspraak maken omdat ik geen buikpijn heb.'],
  ])('grades the reviewed alternative and explains the specific miss for %s', (id, variant, miss) => {
    const exercise = exercises.find(item => item.id === id)!;
    expect(evaluateResponse(exercise, variant).outcome).toBe('correct');
    const retry = evaluateResponse(exercise, miss);
    expect(retry.outcome).toBe('retry');
    expect(retry.message).toBe(exercise.answerCheck!.nearMisses[miss]);
    expect(retry.evidence).toBeUndefined();
  });
});
