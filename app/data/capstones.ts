import type { Chapter } from '../types/learning';
import { check, listen, reply, scene } from './communicativeTasks';

export const a1Capstone: Chapter = {
  slug: 'a1-survival-mission', level: 'A1', title: 'A first day in Amsterdam', isCapstone: true,
  capability: 'Meet a neighbour, find a shop and agree when to meet again.',
  description: 'Listen to a neighbour and a shop assistant, then confirm a plan by text.', estimatedMinutes: 12,
  stages: [
    scene('mission', 'Meet your neighbour',
      reply('a1-cap-1', 'Hoi, ik ben Rosa. Ben je hier nieuw?', 'Introduce yourself. Give a name, where you live and what you do. Invented details are welcome.', 'Hoi, ik heet Ali. Ik woon hier in de straat en ik studeer.', 'Can Rosa tell who you are, where you live and what you do?'),
      listen('a1-cap-time', 'Zullen we woensdag bij het station afspreken? Om half drie?', 'Welke afspraak zet je in je agenda?', ['Woensdag 13.30', 'Woensdag 14.30', 'Donderdag 14.30'], 1, 'Half drie is half an hour before three.')),
    scene('street', 'Ask a passer-by',
      reply('a1-cap-directions', 'Je zoekt de supermarkt.', 'Ask a passer-by for directions. Ask them to repeat if necessary.', 'Pardon, weet u waar de supermarkt is?', 'Did you ask where the supermarket is?'),
      listen('a1-cap-route', 'Bij de brug gaat u links. De supermarkt is naast de apotheek.', 'Wat zie je naast de supermarkt?', ['Een station', 'Een bakker', 'Een apotheek'], 2, 'Listen for the place after naast.')),
    scene('checkout', 'At the counter',
      check('a1-cap-order', 'De medewerker vraagt wat je wilt. Bestel twee croissants.', 'Twee croissants, graag.', ['Mag ik twee croissants?', 'Ik wil graag twee croissants.', 'Twee croissants, alstublieft.'], { 'Ik wil geen croissants.': 'You declined the croissants. Ask the assistant for two.', 'Ik heb twee katten.': 'Tell the assistant what you want to buy.', ['Eén croissant, graag.']: 'Your shopping list says two.' }, 'Check both the product and the quantity.'),
      reply('a1-cap-text', 'Stuur Rosa een berichtje over jullie afspraak.', 'Confirm the day, time and meeting place from her invitation.', 'Tot woensdag om half drie bij het station!', 'Did your message confirm Wednesday at 14.30 at the station?', 'writing')),
  ],
};

export const a2Capstone: Chapter = {
  slug: 'a2-verhuisdag-capstone', level: 'A2', title: 'Moving day in Utrecht', isCapstone: true,
  capability: 'Use travel information to reschedule and confirm a viewing.',
  description: 'A train delay affects your viewing. Tell your companion, contact the agent and confirm the new time.', estimatedMinutes: 15,
  stages: [
    scene('mission', 'On the platform',
      listen('a2-cap-platform', 'Beste reizigers, de trein naar Utrecht vertrekt vandaag van spoor vier in plaats van spoor twee. Door vertraging komt deze trein om tien over drie aan in Utrecht.', 'Waar moet je instappen en hoe laat kom je aan?', ['Spoor twee, 15.10', 'Spoor vier, 15.10', 'Spoor vier, 15.50'], 1, 'Listen for the new platform and the arrival time.'),
      reply('a2-cap-1', 'Je reisgenoot staat nog op het oude perron. Bel haar.', 'Tell her where to go and when you will arrive. Ask whether she heard the announcement.', 'We moeten naar spoor vier. We komen om tien over drie aan. Heb je het gehoord?', 'Did your companion hear the new platform and the arrival time?')),
    scene('viewing', 'Call the letting agent',
      reply('a2-cap-reschedule', 'Je bezichtiging is om drie uur. Bel de makelaar.', 'Explain why you are late, ask for a later viewing and check the time.', 'Mijn trein heeft vertraging. Kan ik iets later komen? Hoe laat zou het u uitkomen?', 'Did your request explain the delay and ask for a new slot?'),
      listen('a2-cap-slot', 'Om half vier heb ik al een afspraak. U kunt om kwart voor vier komen. Het adres is Marktstraat acht.', 'Welke afspraak is vrij?', ['15.15, Marktstraat 8', '15.30, Marktstraat 8', '15.45, Marktstraat 8'], 2, 'The earlier slot is already booked.'),
      reply('a2-cap-confirm', 'Bevestig het bezoek per bericht.', 'Tell the agent where and when you will meet.', 'Dank u wel! Tot kwart voor vier in de Marktstraat, op nummer acht.', 'Compare the final time and house number with the offer.', 'writing')),
    scene('neighbour', 'Tell your neighbour',
      reply('a2-cap-story', 'Je buurvrouw vraagt hoe je dag was.', 'Tell her how you usually travel, what happened today and whether you made the viewing.', 'Meestal fiets ik. Vandaag ging ik met de trein. Ik kwam later aan, maar de makelaar kon op me wachten.', 'Can she tell a routine apart from what happened today?')),
  ],
};

export const b1Capstone: Chapter = {
  slug: 'b1-reparatie-regelen', level: 'B1', title: 'Arrange a repair', isCapstone: true,
  capability: 'Negotiate a practical solution and confirm the agreement in writing.',
  description: 'Listen to a repair service, explain a scheduling conflict and write to the landlord.', estimatedMinutes: 18,
  stages: [
    scene('call', 'A voicemail from the repair service',
      listen('b1-cap-offer', 'Met Van Rijn Techniek. We kunnen vrijdag tussen acht en tien naar uw verwarming kijken. Als dat niet lukt, belt u ons dan vandaag voor vijf uur terug.', 'Wat moet je doen als vrijdag niet lukt?', ['Vrijdag om acht uur bellen', 'Vandaag voor vijf uur terugbellen', 'Morgen een bericht sturen'], 1, 'The deadline for calling back differs from the time of the visit.'),
      reply('b1-cap-counter', 'Vrijdag lukt niet. Bel de monteur terug.', 'Explain the problem and your reason, suggest an alternative and ask whether it works.', 'De verwarming valt steeds uit. Vrijdagochtend werk ik. Kunt u maandag na twee uur komen?', 'Could the mechanic identify the problem, your constraint and a possible solution?')),
    scene('agreement', 'Agree a new time',
      listen('b1-cap-change', 'Maandagmiddag zitten we vol. Dinsdag kan ik om elf uur komen. Dan moet er wel iemand thuis zijn om de deur open te doen.', 'Welke voorwaarde stelt de monteur?', ['Je moet maandag thuis zijn.', 'Je moet de sleutel opsturen.', 'Iemand moet dinsdag om elf uur opendoen.'], 2, 'Listen for the condition attached to Tuesday.'),
      reply('b1-cap-repair', 'Bevestig de afspraak of regel wie er opendoet.', 'Check the new day and time with the mechanic, and explain how they can get in.', 'Begrijp ik goed dat u dinsdag om elf uur komt? Mijn buurvrouw is dan thuis en doet open.', 'Did you respond to the condition about access?')),
    scene('writing', 'Bring the landlord up to date',
      reply('b1-cap-mail', 'Mail de huisbaas over de definitieve afspraak.', 'Describe the fault, the agreed visit and who will open the door.', 'Beste meneer De Vries,\n\nDe verwarming valt steeds uit. De monteur komt dinsdag om elf uur. Mijn buurvrouw doet open.\n\nMet vriendelijke groet,\nNoor', 'Does the message reflect the final agreement and explain who will open the door?', 'writing')),
  ],
};

export const b2Capstone: Chapter = {
  slug: 'b2-professional-integration', level: 'B2', title: 'Negotiate a job offer', isCapstone: true,
  capability: 'Present relevant experience, respond to an objection and negotiate workable terms.',
  description: 'Make a proposal and adapt it when the employer explains the budget and team constraints.', estimatedMinutes: 20,
  stages: [
    scene('mission', 'The interview',
      reply('b2-cap-1', 'Waarom past deze functie bij u?', 'The role includes training new staff. Give a relevant example and explain how it prepared you.', 'Bij mijn vorige werkgever begeleidde ik nieuwe collega’s. Ik maakte een korte handleiding, waardoor ze sneller zelfstandig konden werken.', 'Did you link a specific example to this role? Fictional experience is fine.'),
      listen('b2-cap-objection', 'Uw ervaring spreekt ons aan. Over het salaris valt dit kwartaal weinig te onderhandelen. Werktijden en thuiswerkdagen zijn bespreekbaar. Wel hebben we op donderdag iemand op kantoor nodig om nieuwe collega’s in te werken.', 'Waar zit onderhandelingsruimte en onder welke voorwaarde?', ['Een hoger salaris bij langere werkdagen', 'Flexibiliteit in werktijden en werkplek, met begeleiding op donderdag', 'Thuiswerken zonder vaste kantoordagen'], 1, 'Separate the fixed budget from the flexible arrangement.')),
    scene('offer', 'Negotiate and reply',
      reply('b2-cap-proposal', 'Doe een tegenvoorstel dat ook het team helpt.', 'Acknowledge the budget, propose a concrete arrangement and explain the trade-off.', 'Ik begrijp dat het salaris nu vaststaat. Als ik donderdag op kantoor ben om collega’s in te werken, kan ik dan dinsdag vanuit huis werken?', 'Did your proposal respect the budget and protect Thursday training?'),
      listen('b2-cap-revise', 'Een hele dinsdag thuis lukt de eerste maand niet. De nieuwe medewerkers hebben dan ook ’s ochtends begeleiding nodig. Na de lunch kunt u thuis werken. Zullen we het na vier weken evalueren?', 'Wat is er veranderd?', ['De eerste maand kan de kandidaat op dinsdag pas na de lunch thuiswerken.', 'Training verhuist naar de donderdagmiddag.', 'De werkgever schrapt de evaluatie.'], 0, 'The employer changes the first month and offers a review.'),
      reply('b2-cap-summary', 'Stuur de werkgever een korte reactie per mail.', 'Record what you can agree to, what changes after lunch and when the arrangement will be reviewed. You may also give a reasoned counteroffer.', 'Ik kan de eerste maand op dinsdagochtend en donderdag op kantoor zijn. Dinsdagmiddag werk ik thuis. Zullen we over vier weken bespreken hoe dit voor het team uitpakt?', 'Can the employer distinguish the agreed terms, any open point and the review date?', 'writing')),
  ],
};

export const civicCapstone: Chapter = {
  slug: 'b2-buurtbesluit', level: 'B2', title: 'Advise a neighbourhood council', isCapstone: true,
  capability: 'Compare sources, respond to a resident and revise a recommendation.',
  description: 'Bring two viewpoints to the council and explain how a budget change affects your advice.', estimatedMinutes: 20,
  stages: [
    scene('brief', 'Two contributions to a public meeting',
      { id: 'civic-sources', kind: 'reading', prompt: 'Wat willen deze twee groepen bereiken?', skills: ['reading'], readingContent: 'Verkeerscommissie — Wij stellen voor om de Schoolstraat tijdens de ochtendspits een halfuur af te sluiten. Kinderen kunnen dan veilig oversteken. De proef kost 6.000 euro.\n\nWinkeliersvereniging — We steunen veilig verkeer, maar onze leveranciers komen juist in dat halfuur. Wij zouden de laadplaats graag naar de zijstraat verplaatsen. Dat kost nog eens 2.000 euro.' },
      listen('civic-resident', 'Ik woon boven de bakker. Voor mij is die veilige oversteek belangrijk, maar mijn moeder kan slecht lopen. Als de taxibus haar niet meer voor de deur kan ophalen, komt ze niet bij de dagopvang.', 'Welke zorg voegt deze bewoner toe?', ['De bevoorrading van de bakker', 'Toegang voor vervoer naar de dagopvang', 'De prijs van de oversteekplaats'], 1, 'The resident raises a concern about access to care.'),
      reply('civic-position', 'De voorzitter geeft je het woord. Welk voorstel steun je?', 'Attribute the two written views, account for the resident and recommend an option. Explain a disadvantage of your choice.', 'De commissie wil kinderen veilig laten oversteken. De winkeliers vrezen problemen bij het lossen. Ik steun de proef, al wordt de bevoorrading lastiger. De proef kan alleen doorgaan als de taxibus toegang houdt en de leveranciers met een ander tijdstip instemmen.', 'Did you distinguish the three voices and weigh a drawback?')),
    scene('budget', 'The chair changes the budget',
      reply('civic-decision', 'Er is maar 6.000 euro. Schrijf je definitieve advies aan de voorzitter.', 'The council can afford the trial or commission another proposal. Explain how the limit changes your recommendation and how you would check the effect on residents.', 'Met dit budget kunnen we de proef betalen, maar geen nieuwe laadplaats. Ik stel voor eerst andere levertijden af te spreken en de taxibus toegang te geven. Vraag de bewoners en winkeliers na een maand naar hun ervaringen.', 'Can the chair see what fits the budget, whose concern remains and how you will evaluate the decision?', 'writing')),
  ],
};
