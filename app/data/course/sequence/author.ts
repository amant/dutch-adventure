import type { CEFR, PilotLesson } from '../../../types/learning';
import { lesson, task } from '../author';

export interface CourseModule {
  id: string;
  level: CEFR;
  title: string;
  focus: string;
  sound: string;
  lessons: PilotLesson[];
}

const duration: Record<CEFR, number> = { A1: 20, A2: 25, B1: 35, B2: 45 };
const scales: Record<CEFR, string[]> = {
  A1: ['Information exchange'],
  A2: ['Information exchange', 'Correspondence'],
  B1: ['Information exchange', 'Relaying specific information in writing'],
  B2: ['Formal discussion (meetings)', 'Relaying specific information in writing'],
};

// Each row is an authored chapter. Tildes split speaker turns and the arrow separates
// the guided form prompt from its checked model.
export function courseModule(
  level: CEFR,
  title: string,
  baseline: string,
  focus: string,
  sound: string,
  rows: string,
  pilots: PilotLesson[] = [],
): CourseModule {
  const chapters = rows
    .trim()
    .split('\n')
    .map((row): PilotLesson => {
      const [
        number,
        chapterTitle,
        source,
        entryPrompt,
        entryAnswer,
        script,
        question,
        answer,
        form,
        goal,
        objection,
        model,
        transfer,
      ] = row.trim().split('|');
      const id = level.toLowerCase() + '-' + number;
      const existing = pilots.find((p) => p.id === id);
      if (existing) return existing;
      const [buildPrompt, buildAnswer] = form!.split(' → ');
      const track = script!
        .split('~')
        .map((line, index) => (index % 2 ? 'B: ' : 'A: ') + line)
        .join('\n');
      return lesson({
        id,
        level,
        title: chapterTitle!,
        minutes: duration[level],
        prerequisites: [],
        baseline,
        review: id === 'a1-20' ? 'een-dagje-uit' : baseline,
        scales: scales[level],
        outcome: goal!,
        support:
          level === 'A1'
            ? 'Use the card, gesture or ask for repetition'
            : 'Gebruik de bron. Vraag zo nodig om verduidelijking',
        bridge: focus,
        productive: [buildAnswer!],
        receptive: [],
        optional: [],
        required: [],
        sound,
        grammar: focus,
        text: source!,
        track,
        entry: task(entryPrompt!, [entryAnswer!], 'Check the details on the card.'),
        gist: task(
          level === 'A1'
            ? 'What is happening? Say it in a few words.'
            : 'Vat de situatie en het doel van het gesprek in één zin samen.',
          [],
          'Keep the speaker’s purpose separate from any numbers or names.',
        ),
        detail: task(question!, [answer!], 'Listen for what changes and who says it.'),
        build: task(
          buildPrompt!,
          [buildAnswer!],
          'Compare word order and meaning with the example after your revision.',
        ),
        personal:
          level === 'A1'
            ? 'Change one detail in the example. Ask a question and answer it aloud.'
            : 'Verander één gegeven. Stel een vervolgvraag, luister naar het antwoord en reageer.',
        exchange: goal!,
        interruption: objection!,
        write:
          level === 'A1'
            ? 'Write what you would tell your partner or the person waiting for you. Include the latest information and ask them to check it.'
            : 'Leg de uitkomst schriftelijk vast voor iemand die het gesprek miste. Verwerk de wending en geef aan welke actie of bevestiging nog nodig is.',
        models: [model!],
        rubric: [
          'The recipient can act on the information',
          'The response addresses the change',
          'Open questions and confirmed facts are distinguishable',
        ],
        transfer: transfer!,
        reviewPrompts: [
          'Cover your notes. Recreate your key phrase with a different name, object or time.',
          transfer!,
          'Ask someone to give you one new constraint. Say what you would change, and check that they understood.',
          'Explain your decision again to a different person. Ask what they would do next.',
        ],
      });
    });
  const start = chapters[0]!.id;
  return { id: start, level, title, focus, sound, lessons: chapters };
}
