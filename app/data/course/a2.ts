import { lesson, task } from './author';
import tracks from './tracks.json';
export const cycling = lesson({
  id: 'a2-34',
  level: 'A2',
  title: 'Kan ik nog mee?',
  minutes: 35,
  prerequisites: [],
  baseline: 'a2-verhuisdag-capstone',
  review: 'a2-afspraak-verzetten',
  outcome: 'Een les verzetten en de juiste ophaaltijd doorgeven.',
  scales: [
    'Obtaining goods and services',
    'Information exchange',
    'Relaying specific information in writing',
  ],
  support: 'Agenda, replay and clarification',
  bridge:
    'Half drie = 14.30. Tien over half drie = 14.40. De hoofdingang is the main entrance. Mijn bus heeft vertraging means my bus is delayed. Kan ik …? asks politely.',
  required: ['Dus om … bij …, klopt dat?'],
  productive: [
    'Ik red het niet.',
    'Mijn bus heeft vertraging.',
    'Kan ik met de volgende groep mee?',
    'Hoe laat moet ik er zijn?',
    'Dus om … bij …, klopt dat?',
  ],
  receptive: ['het hek · gate', 'het sportveld · sports field', 'de brug · bridge'],
  optional: ['Dat lukt.'],
  sound:
    'Leg nadruk op vóór en óver in kwart voor vier en kwart over vier. Laat iemand beide tijden opschrijven.',
  grammar:
    'Ik red het wel betekent dat het lukt. Ik kom later omdat mijn bus vertraging heeft. Begin met de reden en wissel kom en ik om. Omdat mijn bus vertraging heeft, kom ik later.',
  text: 'Fietsles • woensdag 14 mei • 14.30–15.30. Start bij de hoofdingang van het park. Kom tien minuten eerder. Kun je niet komen? Bel de docent. Je lesfiets staat klaar.',
  track: tracks.A2,
  entry: task(
    'Hoe laat moet je er volgens de agenda zijn? Gebruik cijfers. Moet je een fiets meenemen?',
    ['14.20 nee', '14:20 nee', '14.20 uur, nee'],
    'Trek de extra minuten van de begintijd af.',
  ),
  gist: task(
    'Kan Lina nog fietsen? Antwoord met ja of nee.',
    ['Ja'],
    'Luister naar de tweede mogelijkheid.',
  ),
  detail: task(
    'Noteer de reden, de aankomst van de bus, de verzamelplek, de verzameltijd en de starttijd.',
    ['Vertraging, 14.40, hek naast het sportveld, 15.45, 16.00.'],
    'Wat doen ze vóór de les? Let op de verbetering van Lina.',
  ),
  build: task(
    'Verbind Ik bel en Mijn fiets is kapot met omdat.',
    ['Ik bel omdat mijn fiets kapot is.', 'Omdat mijn fiets kapot is, bel ik.'],
    'Zet is achteraan in de bijzin.',
  ),
  personal:
    'Begin met Omdat en vertel waarom je later komt als de trein niet rijdt. Corrigeer daarna de plek en de tijd in “Dus om vier uur bij de hoofdingang?”',
  exchange:
    'Woensdag. Door vertraging ben je pas om 14.40 bij het park. Je kunt tot 17.30 blijven. Bel de docent. Vraag naar een andere groep en controleer waar en wanneer je er moet zijn.',
  write:
    'Schrijf drie of vier zinnen aan je vriendin. Leg de verandering uit. Waar en wanneer haalt ze je na afloop op? Vraag haar om antwoord.',
  models: [
    'Mijn bus is te laat. Ik ga vandaag met een andere groep mee. Kun je me om kwart over vijf bij de hoofdingang ophalen?',
    'Mijn bus had vertraging. Ik ga donderdag naar de les. Kun je me dan om half vier bij de hoofdingang ophalen?',
  ],
  rubric: [
    'De reden en dag kloppen',
    'De eindtijd past bij de gekozen groep',
    'De vriendin weet waar ze moet zijn',
  ],
  transfer:
    'Je zwemles verhuist naar vrijdag, 12.30–13.30. Verzamelen bij de balie, ophalen bij de zijdeur. Vertel je broer wat hij moet doen.',
  reviewPrompts: [
    'Vertel in de verleden tijd wat er met de bus gebeurde.',
    'Verzet een afspraak om half drie.',
    'Geef de gewijzigde eindtijd van een training door.',
    'Vraag bij een loket naar een andere groep.',
  ],
});
