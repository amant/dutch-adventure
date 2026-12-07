import type { Chapter } from '../types/learning';
import { listen, reply, scene } from './communicativeTasks';

export const parallelPractice: Chapter[] = [
  {
    slug: 'a1-afspraak-bibliotheek', reviewOf: 'a1-survival-mission', title: 'Meet at the library', level: 'A1',
    capability: 'Agree on a different time and place.', description: 'Receive a new invitation.', estimatedMinutes: 5,
    stages: [scene('invitation', 'A different invitation',
      listen('parallel-a1-time', 'Het station is zo druk. Zullen we donderdag bij de bibliotheek afspreken, om half vier?', 'Wat zet je in je agenda?', ['Donderdag 15.30, bibliotheek', 'Donderdag 14.30, station', 'Woensdag 15.30, bibliotheek'], 0, 'Listen again for the day, the new place and half vier.'),
      reply('parallel-a1-confirm', 'Je ontmoet een nieuw lid van je leesclub.', 'Introduce yourself briefly and text the meeting details to the new member.', 'Hoi, ik ben Sara. Ik woon in Delft. Tot donderdag om half vier bij de bibliotheek!', 'Can the reader identify you and find the meeting?', 'writing'))],
  },
  {
    slug: 'a2-afspraak-verzetten', reviewOf: 'a2-verhuisdag-capstone', title: 'Reschedule a different appointment', level: 'A2',
    capability: 'Transfer a scheduling strategy to a phone call.', description: 'Change an appointment at a practice.', estimatedMinutes: 6,
    stages: [scene('appointment', 'Call the practice',
      reply('parallel-a2-call', 'Je bus rijdt niet. Bel de praktijk over je afspraak van elf uur.', 'Explain the delay, ask to come later and request repetition if needed.', 'Mijn bus rijdt niet en ik haal elf uur niet. Kan ik vanmiddag komen?', 'Did you explain what happened and request another time?'),
      listen('parallel-a2-slot', 'Vanmiddag is er geen plek meer. U kunt morgen om tien voor tien komen. Meld u dan eerst even bij de balie.', 'Wanneer en waar meld je je?', ['Vanmiddag 16.10 bij de balie','Morgen 09.50 bij de balie','Morgen 10.10 in de wachtkamer'], 1, 'Tien voor tien is 09.50.'),
      reply('parallel-a2-note', 'Zet de nieuwe afspraak in een bericht aan je partner.', 'Give the time and what you must do when you arrive.', 'Ik ga morgen om tien voor tien naar de praktijk en meld me bij de balie.', 'Are the new day, time and place clear?', 'writing'))],
  },
  {
    slug: 'b1-vrijwilligersdienst', reviewOf: 'b1-reparatie-regelen', title: 'Change a volunteer shift', level: 'B1',
    capability: 'Negotiate a change outside the home and confirm the arrangement.', description: 'Help a club cover a changed shift.', estimatedMinutes: 8,
    stages: [scene('club', 'A request from the organiser',
      listen('parallel-b1-need', 'Kun je zaterdagmiddag de bar doen? De vrijwilliger van twee tot vier is ziek. De ochtenddienst is al geregeld.', 'Voor welke dienst zoekt de organisator iemand?', ['Zaterdag 10–12','Zondag 14–16','Zaterdag 14–16'], 2, 'The organiser already has cover in the morning.'),
      reply('parallel-b1-counter', 'Je kunt pas om drie uur beginnen.', 'Explain why, suggest how to cover the full shift, and check whether the organiser agrees.', 'Ik werk tot half drie. Kan iemand het eerste uur overnemen? Dan doe ik de bar van drie tot vier. Zou dat lukken?', 'Did you address the full two-hour shift?'),
      listen('parallel-b1-agreement', 'Goed, dan zet ik Sam van twee tot drie in. Jij komt om drie uur. Kun je na afloop ook afsluiten?', 'Wat is jouw extra taak?', ['De bar afsluiten','Sam om twee uur bellen','De ochtenddienst overnemen'], 0, 'The last question adds a closing duty.'),
      reply('parallel-b1-confirm', 'Stuur Sam en de organisator een bevestiging.', 'State who does each hour and answer the request about closing.', 'Sam doet de bar van twee tot drie. Ik neem het dan over tot vier uur en sluit daarna af.', 'Does the written agreement match the last exchange?', 'writing'))],
  },
  {
    slug: 'b2-advies-herzien', reviewOf: 'b2-buurtbesluit', level: 'B2', title: 'Revise a library proposal',
    capability: 'Reconcile competing priorities in a new public decision.', description: 'Revise advice after a resident raises a new constraint.', estimatedMinutes: 9,
    stages: [scene('board', 'An extra evening at the library',
      { id: 'parallel-b2-brief', kind: 'reading', prompt: 'Welke belangen spelen mee?', skills: ['reading'], readingContent: 'De bibliotheek wil één avond per week langer openblijven voor studenten. De personeelsraad steunt het idee als de extra uren worden betaald. De gemeenteraad heeft alleen voor een proef van zes weken budget.' },
      listen('parallel-b2-voice', 'Ik ben slechtziend. Als de balie ’s avonds dicht is, kan ik de automaat niet gebruiken. Langer open is voor mij alleen zinvol als er ook iemand is om te helpen.', 'Welke aanname stelt de bezoeker ter discussie?', ['Dat studenten ’s avonds willen komen','Dat toegang tot het gebouw voldoende is','Dat er budget voor zes weken is'], 1, 'The visitor distinguishes an open door from usable service.'),
      reply('parallel-b2-advice', 'Adviseer het bestuur na de reactie van de bezoeker.', 'Attribute the three concerns, propose a trial within the budget and name the evidence you would collect.', 'Studenten willen ’s avonds langer kunnen studeren. De personeelsraad wil dat de extra uren worden betaald en bezoekers moeten hulp kunnen krijgen bij de automaat. Probeer daarom zes weken lang één extra avond per week met een betaalde medewerker aan de balie. Houd het aantal bezoekers en hulpvragen bij voordat de raad over verlenging beslist.', 'Can the board act on your advice and evaluate its impact?', 'writing'))],
  },
  {
    slug: 'b2-onderhandel-opnieuw', reviewOf: 'b2-professional-integration', level: 'B2', title: 'Negotiate training leave',
    capability: 'Adapt a professional counteroffer to a new constraint.', description: 'Negotiate time for training during a busy month.', estimatedMinutes: 7,
    stages: [scene('training', 'Training during peak hours',
      listen('parallel-b2-work', 'De cursus zelf kunnen we betalen. Op woensdagochtend hebben we je aan de telefoon nodig. De opleider biedt ook een avondgroep aan. Wat zou voor jou werken?', 'Welke beperking stelt de werkgever?', ['Het cursusgeld','De dag van het examen','Bezetting op woensdagochtend'], 2, 'The employer accepts the fee and asks for morning coverage.'),
      reply('parallel-b2-work-response', 'Je hebt op twee cursusavonden al zorgtaken. Doe een tegenvoorstel.', 'Balance your obligations with the team’s needs and suggest how the arrangement will be reviewed.', 'Ik kan de meeste avonden, maar twee avonden zorg ik voor mijn vader. Kunnen we de opleider vragen of ik die twee lessen op vrijdag kan inhalen? Dan blijf ik op woensdagochtend beschikbaar voor de telefoon. Laten we het na de eerste maand evalueren.', 'Did you identify the conflict, propose a realistic option and check the terms?'))],
  },
];
