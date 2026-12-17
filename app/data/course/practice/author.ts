import type { Exchange } from '../../../utils/pilotDialogue';
import type { CEFR } from '../../../types/learning';

export interface PracticeActivity {
  id: string;
  kind:
    | 'listening'
    | 'reading'
    | 'language'
    | 'speaking'
    | 'conversation'
    | 'writing'
    | 'reasoning';
  prompt: string;
  answers?: string[];
  source?: string;
  criteria?: string;
  interruption?: string;
}
export interface PracticeSet {
  chapter: string;
  version: 1;
  title: string;
  track: string;
  activities: PracticeActivity[];
}
export interface PracticeAttempt {
  response: string;
  version: number;
  seconds: number;
  at: number;
  support: string[];
  turns?: string[];
}
export interface PracticeItemWork {
  draft?: string;
  attempts: PracticeAttempt[];
  support?: string[];
  exchange?: Exchange;
}
export interface PracticeWork {
  active?: string;
  transcriptSeen?: boolean;
  items: Record<string, PracticeItemWork>;
}

export function matchesPracticeAnswer(response: string, answers: string[]) {
  // Preserve embedded separators, negation, amounts and clock times.
  const normalize = (value: string) =>
    value
      .toLocaleLowerCase('nl')
      .trim()
      .replace(/[.!?]+$/, '')
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, ' ');
  return answers.some((answer) => normalize(answer) === normalize(response));
}

const counts: Record<CEFR, [listening: number, extensions: number]> = {
  A1: [2, 0],
  A2: [3, 2],
  B1: [3, 4],
  B2: [4, 5],
};

function parts(value: string, separator: string, count: number, chapter: string) {
  const values = value.split(separator).map((part) => part.trim());
  if (values.length !== count || values.some((part) => !part))
    throw new Error('Incomplete practice data for ' + chapter + ' (' + separator + ')');
  return values;
}

/** Each row is an independently authored case with its own sources and response targets.
 * The two conversation prompts put the learner in different situations. The text pair
 * supplies documents from two issuers, each with its own checked reading question.
 */
export function practice(level: CEFR, rows: string): PracticeSet[] {
  const [listeningCount, extensionCount] = counts[level];
  return rows
    .trim()
    .split('\n')
    .map((line) => {
      const chapter = level.toLowerCase() + '-' + line.split('|')[0];
      const [
        ,
        title,
        track,
        listening,
        textA,
        textB,
        language,
        comparison,
        pronunciation,
        mediation,
        conversation,
        writing,
        transfer,
        extensions,
      ] = parts(line, '|', level === 'A1' ? 13 : 14, chapter);
      const activities: PracticeActivity[] = [];
      function add(id: string, activity: Omit<PracticeActivity, 'id'>) {
        activities.push({ ...activity, id: chapter + '/practice/' + id });
      }
      function check(
        id: string,
        kind: PracticeActivity['kind'],
        question: string,
        source?: string,
      ) {
        const [prompt, models] = parts(question, '>', 2, chapter);
        add(id, {
          kind,
          prompt: prompt!,
          answers: models!.split('/').map((answer) => answer.trim()),
          source,
        });
      }
      function open(id: string, kind: PracticeActivity['kind'], question: string) {
        const [prompt, condition] = parts(question, '>', 2, chapter);
        add(
          id,
          kind === 'conversation'
            ? { kind, prompt: prompt!, interruption: condition! }
            : { kind, prompt: prompt!, criteria: condition! },
        );
      }
      parts(listening!, '~', listeningCount, chapter).forEach((question, i) =>
        check('listen-' + (i + 1), 'listening', question),
      );
      for (const [id, text] of [
        ['read-a', textA!],
        ['read-b', textB!],
      ] as const) {
        const [source, question] = parts(text, '~', 2, chapter);
        check(id, 'reading', question!, source);
      }
      check(
        'compare',
        'reasoning',
        comparison!,
        textA!.split('~')[0] + '\n\n' + textB!.split('~')[0],
      );
      parts(language!, '~', 3, chapter).forEach((question, i) =>
        check('form-' + (i + 1), 'language', question),
      );
      const enoughEnglish = level === 'A1';
      add('pronounce', {
        kind: 'speaking',
        prompt: enoughEnglish
          ? 'Listen to this phrase, then record it. Ask someone to repeat the stressed detail.'
          : 'Luister naar de zin. Neem hem op met nadruk op het belangrijkste gegeven. Vraag wat de luisteraar meteen hoorde.',
        source: pronunciation!,
        criteria: enoughEnglish
          ? 'The stressed detail is easy to hear.'
          : 'Het belangrijkste gegeven is duidelijk verstaanbaar.',
      });
      open('relay', 'speaking', mediation!);
      open('interact', 'conversation', conversation!);
      open('write', 'writing', writing!);
      open('transfer', 'conversation', transfer!);
      if (extensionCount) {
        const kinds = ['speaking', 'language', 'reasoning', 'writing', 'reasoning'] as const;
        const ids = ['retell', 'register', 'evaluate', 'write-other', 'decide'];
        parts(extensions!, '~', extensionCount, chapter).forEach((question, i) =>
          i === 1 ? check(ids[i]!, kinds[i]!, question) : open(ids[i]!, kinds[i]!, question),
        );
      }
      return {
        chapter,
        version: 1,
        title: title!,
        track: track!
          .split('~')
          .map((turn, i) => (i % 2 ? 'B: ' : 'A: ') + turn.trim())
          .join('\n'),
        activities,
      };
    });
}
