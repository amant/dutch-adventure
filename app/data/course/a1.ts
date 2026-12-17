import { lesson, task } from './author';
import tracks from './tracks.json';

const start = {
  level: 'A1' as const,
  baseline: 'introduceer-jezelf',
  review: 'a1-afspraak-bibliotheek',
  support: 'Slow cooperative speech, a repeat and invented details',
  scales: ['Conversation', 'Information exchange'],
};
export const beginners = [
  lesson({
    ...start,
    id: 'a1-01',
    title: 'Dag buur!',
    minutes: 15,
    prerequisites: [],
    outcome: 'Greet a neighbour, introduce yourself and ask back.',
    bridge:
      'First time? Point to yourself for ik (I), then to the other person for jij (you). Say Hoi! If reading Latin letters is hard, start with a partner who can point and read aloud.',
    required: ['Hoi, ik ben …', 'En jij?'],
    productive: ['Hoi, ik ben …', 'En jij?'],
    receptive: ['de buurman · neighbour', 'dag · hello or goodbye'],
    optional: ['Goedemorgen · good morning'],
    sound:
      'Close your lips for b in ben. Hold the vowel in maan longer than in man. Say Dag, man! then Dag, maan!',
    grammar:
      'Ik ben Eva. Jij bent Tom. Switch the order to check a name. Ben jij Tom? With u (polite you), say Bent u Tom?',
    text: 'Dag! Ik ben Rosa. Ik ben je nieuwe buurvrouw. • I am your new neighbour.',
    track: 'A: Hoi! Ik ben Eva. En jij?\nB: Dag Eva, ik ben Tom.\nA: Dag Tom!',
    entry: task(
      'You meet someone at your door. Say hello in Dutch.',
      ['Hoi!', 'Dag!', 'Hallo!', 'Goedemorgen!'],
      'Try a short greeting.',
    ),
    gist: task(
      'Are they meeting or shopping? Use one English word.',
      ['meeting'],
      'Listen for names.',
    ),
    detail: task('Write the second person’s name.', ['Tom'], 'Listen after the question.'),
    build: task(
      'Put this greeting in order • Ali / ben / Hoi, ik. Ask back with En jij?',
      ['Hoi, ik ben Ali. En jij?'],
      'Start with Hoi, then put ben after ik.',
    ),
    personal:
      'Use an invented name. Introduce yourself twice, once to a friend and once to an older neighbour.',
    exchange: 'Start at a new door. Give a name and ask who lives here.',
    write: 'Leave your neighbour a two-line greeting. Include your own name and check theirs.',
    models: ['Hoi Eva! Ik ben Mo. Ben jij Eva?', 'Dag! Ik ben Jo. Bent u Eva?'],
    rubric: ['You greet the other person', 'They know your name', 'You check their name'],
    transfer: 'In a waiting room, greet someone and ask if they are Jo.',
    reviewPrompts: [
      'Greet a new classmate.',
      'Introduce a different name at the door.',
      'Greet a colleague politely.',
      'Start a chat with a new neighbour.',
    ],
  }),
  lesson({
    ...start,
    id: 'a1-02',
    title: 'Hoe spel je dat?',
    minutes: 25,
    prerequisites: ['a1-01'],
    outcome: 'Leave the desk with a correct badge and learn the volunteer’s name.',
    bridge:
      'Say Hoi, ik ben Kim. Read Sam de Wit and San de Wit. Letter names in order • aa, bee, see, dee, ee, ef, gee, haa, ie, jee, kaa, el, em, en, oo, pee, kuu, er, es, tee, uu, vee, wee, iks, i-grec, zet.',
    required: ['Hoe spel je dat?', 'Nee, met een m.'],
    productive: [
      'Ik heet …',
      'Hoe heet je?',
      'Hoe spel je dat?',
      'Kun je dat herhalen?',
      'Nee, met een m.',
      'Ja, dat klopt.',
    ],
    receptive: ['het naamkaartje · badge', 'de achternaam · surname', 'bij de deur · at the door'],
    optional: ['Met een m van maan.'],
    sound:
      'Lips meet for m in maan. Touch behind your top teeth for n in naam. Hold the ends of Sam and San. Spell Sam as es, aa, em. Have someone read track A1b and write four letters.',
    grammar:
      'Je heet Sam states a name. Hoe heet je? asks it. Ik ben and Ik heet both work for introductions. Ask how to spell Roos, then change roles.',
    text: 'Hoi! Ik heet San. Mijn broer heet Sam. Hij is bij de deur. Groetjes, San',
    track: tracks.A1,
    entry: task(
      'Greet someone as Kim.',
      ['Hoi, ik ben Kim.', 'Dag, ik heet Kim.', 'Hallo, ik ben Kim.'],
      'Use ik plus a name.',
    ),
    gist: task(
      'Name or order? Give one English word.',
      ['name'],
      'Listen for the question after Hoi.',
    ),
    detail: task(
      'Write the visitor’s full name, then the volunteer’s first name. What last letter did the volunteer hear instead?',
      ['Sam de Wit, Roos, n'],
      'Listen for the corrected consonant.',
      { 'San de Wit, Roos, m': 'You kept the first guess. Listen for Nee.' },
    ),
    build: task(
      'Make a question from je / hoe / heet.',
      ['Hoe heet je?'],
      'Put the verb before je.',
      { 'Je heet hoe?': 'Start this question with Hoe.' },
    ),
    personal:
      'Who is at the door in the note? Greet the writer, give a made-up name and ask how to spell theirs.',
    exchange:
      'Your first name is Kim. Start at the desk. Ask back, repair the badge and check what was written.',
    write:
      'Write the finished badge and a short greeting to the volunteer by name. Add how you checked the letter.',
    models: [
      'Kim • Hoi Noor! Nee, met een m. Ja, dat klopt.',
      'Kim • Dag Noor, ik heet Kim. Met een m van maan.',
    ],
    rubric: [
      'Your partner writes Kim',
      'You check the correction',
      'You ask back and remember Noor',
    ],
    transfer:
      'At a club, ask the receptionist to spell their name. Correct your own badge from Jan to Jam.',
    reviewPrompts: [
      'Ask a new neighbour’s name and ask for a repeat.',
      'Write back to San and say where Sam is.',
      'Spell a name for a new class list.',
      'Check a misheard family name at a desk.',
    ],
  }),
  lesson({
    ...start,
    id: 'a1-03',
    title: 'Waar woon je?',
    minutes: 20,
    prerequisites: ['a1-02'],
    outcome: 'Tell someone where you live and where you come from.',
    bridge: 'Ask Hoe heet je? Then ask someone to repeat a city name. Waar means where.',
    required: ['Ik woon in …', 'Ik kom uit …', 'Waar woon je?'],
    productive: ['Ik woon in …', 'Ik kom uit …', 'Waar woon je?', 'Waar kom je vandaan?'],
    receptive: ['de stad · city', 'nu · now'],
    optional: ['vlak bij · near'],
    sound:
      'Round your lips for oo in woon. Start with short o in kom. Say Ik kom uit Oss. Ik woon in Hoorn.',
    grammar:
      'Use in for home and uit for origin. Ik woon in Delft gives a home. Ik kom uit Delft gives an origin. Drop the t of woont in Woon je hier?',
    text: 'Hoi! Ik ben Noor. Ik kom uit België. Nu woon ik in Breda.',
    track:
      'A: Waar kom je vandaan, Rosa?\nB: Ik kom uit Spanje. Ik woon nu in Leiden. En jij?\nA: Ik woon in Delft.',
    entry: task(
      'Ask someone’s name informally.',
      ['Hoe heet je?', 'Hoe heet jij?'],
      'Start with Hoe.',
    ),
    gist: task('Which topic do you hear • places or jobs?', ['places'], 'Listen for city names.'),
    detail: task(
      'Where does Rosa live now?',
      ['Leiden', 'In Leiden', 'Ze woont in Leiden.'],
      'Listen for nu.',
      { Spanje: 'That is where she comes from.' },
    ),
    build: task(
      'You live in Breda and come from Peru. Use two sentences.',
      ['Ik woon in Breda. Ik kom uit Peru.', 'Ik kom uit Peru. Ik woon in Breda.'],
      'Use in for home and uit for origin.',
    ),
    personal: 'Answer Noor’s note with two invented places. Ask where she lives now.',
    exchange: 'Give a city and country of origin. Ask where your neighbour lives.',
    write:
      'Your home is Utrecht and you come from Polen. Correct a contact card that reverses them. Ask back.',
    models: [
      'Ik woon in Utrecht. Ik kom uit Polen. En jij?',
      'Ik kom uit Polen. Nu woon ik in Utrecht. Waar woon jij?',
    ],
    rubric: ['Home is Utrecht', 'Origin is Poland', 'You ask back'],
    transfer:
      'A host family thinks you still live in your country of origin. Clarify and ask their town.',
    reviewPrompts: [
      'Ask where Eva is from.',
      'Spell a town for a driver.',
      'Write a profile with two places.',
      'Explain your new home to a classmate.',
    ],
  }),
  lesson({
    ...start,
    id: 'a1-04',
    title: 'Wat doe je?',
    minutes: 20,
    prerequisites: ['a1-03'],
    outcome: 'Exchange details about work or study.',
    bridge: 'Recall a name and town. Ik werk means I work. Ik studeer means I study.',
    required: ['Ik werk als …', 'Wat doe je?'],
    productive: ['Ik ben kok.', 'Ik werk als …', 'Ik studeer.', 'Wat doe je?'],
    receptive: ['de kok · cook', 'de student · student', 'de docent · teacher'],
    optional: ['En u?'],
    sound:
      'Stress the last part of studeer. Clap once on deer. Contrast kok and kook in Ik ben kok. Ik kook.',
    grammar:
      'For an ordinary job title say Ik ben kok, without een. With a description you can say Ik ben een goede kok. Ik werk als kok also names a job.',
    text: 'Ik heet Jan. Ik woon in Haarlem. Ik studeer en ik werk als kok.',
    track: 'A: Ik ben student. Wat doe jij, Eva?\nB: Ik ben docent. Ik werk in Gouda.',
    entry: task('Say you live in Gouda.', ['Ik woon in Gouda.'], 'Use woon plus a place.'),
    gist: task('Travel or work?', ['work'], 'Listen for a profession.'),
    detail: task(
      'Write Eva’s job in Dutch.',
      ['Docent', 'Ze is docent.', 'Eva is docent.'],
      'Listen to the second speaker.',
      { Student: 'That is the first speaker.' },
    ),
    build: task(
      'Introduce yourself as a cook in one sentence.',
      ['Ik ben kok.', 'Ik werk als kok.'],
      'Use a bare job title here.',
    ),
    personal:
      'Read Jan’s profile. Which two things does he do? Give a different job or course and ask back.',
    exchange: 'Tell a new colleague about work or study. Ask what they do.',
    write: 'Send a profile as Jo, a student who works as a cook. Ask your reader what they do.',
    models: [
      'Hoi, ik ben Jo. Ik studeer en ik werk als kok. Wat doe jij?',
      'Ik heet Jo. Ik ben student en kok. En jij?',
    ],
    rubric: ['Jo is identified', 'Both work and study survive', 'The reader can answer a question'],
    transfer: 'At an evening class introduce a teacher to a cook and ask about work.',
    reviewPrompts: [
      'Give a job without een.',
      'Ask a student where they live.',
      'Describe a second job.',
      'Meet a new colleague in a lift.',
    ],
  }),
  lesson({
    ...start,
    id: 'a1-05',
    title: 'De eerste werkdag',
    minutes: 25,
    prerequisites: ['a1-04'],
    outcome: 'Meet a colleague, exchange details and correct a badge.',
    bridge: 'Recall Hoe spel je dat? and Wat doe je? Ask for a repeat before you write.',
    required: ['Ik heet …', 'Nee, met een n.', 'En jij?'],
    productive: ['Ik heet …', 'Ik woon in …', 'Ik werk als …', 'En jij?', 'Nee, met een n.'],
    receptive: ['de collega · colleague', 'het werk · work'],
    optional: ['Aangenaam · pleased to meet you'],
    sound: 'Compare maan and man. Spell their vowels aloud. Pause between your name, home and job.',
    grammar:
      'Use jij for emphasis in En jij? Compare Jij bent kok with Ben jij kok? With polite u the t stays in Bent u kok?',
    text: 'Welkom! Naam • Lin. Woonplaats • Delft. Werk • docent.',
    track:
      'A: Welkom! Ben jij Sam?\nB: Nee, San, met een n. Ik ben kok. En jij?\nA: Ik ben Eli. Ik studeer.',
    entry: task(
      'Ask a new colleague what they do.',
      ['Wat doe je?', 'Wat doe jij?', 'Wat doet u?'],
      'Use Wat plus a verb.',
    ),
    gist: task('Greeting or payment?', ['Greeting'], 'What happens after Welkom?'),
    detail: task(
      'Give the cook’s correct name and the student’s name in order.',
      ['San, Eli'],
      'Separate the correction from the first guess.',
    ),
    build: task(
      'Politely ask if someone is a teacher.',
      ['Bent u docent?', 'Werkt u als docent?'],
      'Keep the t before u.',
    ),
    personal: 'Read the welcome card. Give the same three details about a fictional colleague.',
    exchange:
      'You are Lin from Delft, a teacher. Introduce yourself, ask about your colleague and correct the badge.',
    write:
      'Write your corrected badge with city and job. Greet your colleague and check their details.',
    models: [
      'Lin • Delft • docent. Hoi Eva, ben jij kok?',
      'Ik heet Lin. Ik woon in Delft en ik ben docent. Wat doe jij, Eva?',
    ],
    rubric: [
      'Lin is spelt correctly',
      'Delft and docent appear',
      'You ask the colleague a question',
    ],
    transfer:
      'At a volunteer event you are Min, a student from Oss. Your badge says Mim. Resolve it and write a new badge for both people.',
    reviewPrompts: [
      'Check a colleague’s spelling.',
      'Make a short staff profile.',
      'Introduce yourself to a new team.',
      'Exchange work and home details by phone.',
    ],
  }),
];
