import { choice, produce, type Task } from './placement';

export const examSkills = ['Reading', 'Listening', 'Writing', 'Speaking'] as const;
export type ExamSkill = (typeof examSkills)[number];
export type ExamLevel = 'B1' | 'B2';
export const formatUrl = 'https://www.staatsexamensnt2.nl/voorbereiden/hoe-ziet-het-examen-eruit';
export const practiceUrl =
  'https://nt2-oefenomgeving.facet.onl/facet-openbaar-portaal/oefenen/opdrachten';

type Set = [seconds: number, task: Task][];
export const exams: Record<ExamLevel, Record<ExamSkill, Set>> = {
  B1: {
    Reading: [
      [
        120,
        choice(
          'Aan alle stagiairs. De personeelskantine is vanaf april alleen toegankelijk met een pas. Tot je pas klaar is, kun je bij de receptie een dagkaart halen op vertoon van je stagecontract.',
          'Wat laat je zien voor een dagkaart?',
          ['Een lunchbon', 'Een stagecontract', 'Een personeelspas'],
          1,
          'Op vertoon van names the document you need.',
        ),
      ],
      [
        120,
        choice(
          'De bibliotheek verlengt uw boeken automatisch, behalve als een andere lezer ze heeft aangevraagd. In dat geval sturen we u drie dagen voor de inleverdatum een bericht.',
          'Wanneer krijg je bericht?',
          ['Bij elke verlenging', 'Na het inleveren', 'Als iemand het boek wil lenen'],
          2,
          'In dat geval points back to the exception.',
        ),
      ],
    ],
    Listening: [
      [
        90,
        choice(
          'Goedemorgen, met de werkplaats. De cursus begint wel gewoon om negen uur, maar kom een kwartier eerder om je werkschoenen te passen.',
          'Hoe laat moet u er zijn?',
          ['08.45', '09.00', '09.15'],
          0,
          'Subtract the fitting time from the start time.',
        ),
      ],
      [
        90,
        choice(
          'De printer doet het weer. Laat de oude opdrachten maar staan, die komen er vanzelf uit. Als je nu opnieuw op afdrukken klikt, krijg je alles dubbel.',
          'Wat raadt de collega aan?',
          ['Opnieuw afdrukken', 'Even wachten', 'De opdrachten verwijderen'],
          1,
          'Listen for what happens automatically.',
        ),
      ],
    ],
    Writing: [
      [
        60,
        produce(
          'Maak de zin af met een reden. Ik ruil mijn dienst omdat …',
          'Ik ruil mijn dienst omdat ik vrijdag naar de tandarts moet.',
          'Give a reason with the verb group at the end.',
        ),
      ],
      [
        180,
        produce(
          'Vul de overdracht aan. “De laatste bestelling is nog niet klaar.” Noteer wat ontbreekt en wie er morgen iets moet doen.',
          'Er ontbreken drie dozen. Wil jij morgenochtend de leverancier bellen?',
          'Identify a missing item and assign an action for tomorrow.',
        ),
      ],
      [
        300,
        produce(
          'Mail uw docent. U kunt de presentatie niet op tijd geven. Leg uit waarom, stel een andere datum voor en vraag om een reactie.',
          'Beste docent, door een storing kan ik mijn gegevens vandaag niet ophalen. Mag ik de presentatie op 12 mei geven? Ik hoor graag of dat lukt. Met vriendelijke groet, Ali',
          'Use a polite opening, a cause, a date and a request.',
        ),
      ],
    ],
    Speaking: [
      [
        20,
        produce(
          'Een collega vraagt waar de sleutel is. Zeg waar hij ligt en wanneer u hem nodig hebt.',
          'Hij ligt in de bovenste la. Ik heb hem straks om vier uur nodig.',
          'Give both location and time.',
        ),
      ],
      [
        30,
        produce(
          'Een nieuwe collega moet een pakket versturen. Leg uit hoe dat gaat in drie stappen.',
          'Weeg het pakket eerst. Print daarna een etiket en plak het op de doos. Zet het pakket ten slotte bij de uitgang.',
          'Give three ordered, usable instructions.',
        ),
      ],
    ],
  },
  B2: {
    Reading: [
      [
        120,
        choice(
          'Een hogeschool wil de studiebegeleiding digitaliseren. De studentenraad onderschrijft het doel om wachttijden te verkorten, maar betwijfelt of een portaal juist de studenten bereikt die nu al geen hulp vragen.',
          'Wat is de kern van het bezwaar?',
          [
            'De wachttijden zijn al kort.',
            'Het doel is onduidelijk.',
            'Het middel bereikt mogelijk een kwetsbare groep niet.',
          ],
          2,
          'Distinguish support for the aim from doubt about the means.',
        ),
      ],
      [
        120,
        choice(
          'De projectgroep adviseert uitbreiding, voor zover bestaande locaties die kunnen opvangen. Nieuwbouw zou volgens haar pas aan de orde zijn als de bezetting twee jaar op rij boven de negentig procent ligt.',
          'Wat adviseert de groep nu?',
          [
            'Uitbreiden binnen de huidige capaciteit',
            'Meteen nieuwe locaties bouwen',
            'Twee jaar geen enkele uitbreiding',
          ],
          0,
          'Voor zover restricts the current recommendation.',
        ),
      ],
    ],
    Listening: [
      [
        90,
        choice(
          'Die extra spreekuren zaten inderdaad meteen vol. Of we daarmee meer mensen hebben bereikt? Nou, ik zie vooral dezelfde namen terugkomen. Voorlopig zou ik het dus bij die ene extra ochtend laten.',
          'Wat stelt de spreker voor?',
          [
            'Alle spreekuren schrappen',
            'Voorlopig niet verder uitbreiden',
            'Meer ochtenden aanbieden',
          ],
          1,
          'Full slots need not mean a wider reach.',
        ),
      ],
      [
        90,
        choice(
          'Mijn bezwaar zit hem niet in het bedrag. Als dat geld echt naar begeleiding gaat, ben ik de eerste die tekent. Alleen staat er nergens wie controleert hoe het besteed wordt.',
          'Wat mist de spreker?',
          ['Een hoger bedrag', 'Een handtekening', 'Toezicht op de besteding'],
          2,
          'Listen to the qualification introduced by alleen.',
        ),
      ],
    ],
    Writing: [
      [
        60,
        produce(
          'Vul aan met een voorwaarde. De opleiding vergoedt de reiskosten mits …',
          'De opleiding vergoedt de reiskosten mits u de originele kaartjes bewaart.',
          'State a specific condition after mits.',
        ),
      ],
      [
        240,
        produce(
          'Een externe spreker wil uw interne cijfers publiceren. Schrijf een korte, tactvolle weigering en bied een alternatief.',
          'Geachte mevrouw Bakker, helaas zijn de voorlopige cijfers uitsluitend voor intern gebruik. Ik stuur u graag de openbare samenvatting zodra die beschikbaar is. Met vriendelijke groet, Sam',
          'Make the limit clear and offer a realistic alternative.',
        ),
      ],
      [
        600,
        produce(
          'Schrijf een voorstel aan de directie over avondonderwijs. Maandag heeft 48 aanmeldingen en 30 plaatsen, donderdag 16 aanmeldingen en 30 plaatsen. Onderbouw een oplossing, benoem een risico en beschrijf de uitvoering.',
          'Geachte directie, maandag komen we achttien plaatsen tekort, terwijl er donderdag nog veertien vrij zijn. Vraag eerst wie vrijwillig wil overstappen. Zelfs als alle vrije plaatsen worden benut, blijven er vier mensen over. Omdat niet iedereen op donderdag kan, adviseer ik ook een wachtlijst en een extra docent zodra er voldoende belangstelling is.',
          'Quantify both gaps, account for the remainder and address feasibility.',
        ),
      ],
    ],
    Speaking: [
      [
        20,
        produce(
          'U leidt een overleg. Onderbreek een uitweiding beleefd en keer terug naar het besluit.',
          'Mag ik u even onderbreken? Gezien de tijd wil ik graag terug naar het besluit over de planning.',
          'Acknowledge the speaker and redirect the discussion.',
        ),
      ],
      [
        30,
        produce(
          'Een collega wil alle trainingen verplicht stellen. Erken een voordeel en stel een uitzondering voor.',
          'Dan heeft iedereen dezelfde basis. Toch zou ik ervaren collega’s vrijstelling geven als ze de eindtoets al halen.',
          'Concede a point and specify the exception.',
        ),
      ],
      [
        120,
        produce(
          'Houd een betoog voor de opleidingscommissie over betaalde stages. Weeg toegankelijkheid af tegen kosten voor kleine bedrijven. Bespreek een tegenargument en sluit af met een uitvoerbaar advies.',
          'Een vergoeding maakt stages bereikbaar voor studenten die anders betaald werk nodig hebben. Kleine bedrijven kunnen daardoor wel minder plekken aanbieden. Sommigen pleiten daarom voor vrijwillige vergoedingen, maar dan blijft toegang afhankelijk van het bedrijf. Ik adviseer een minimumvergoeding met een gezamenlijk fonds voor kleine werkgevers. Begin met één opleiding en vergelijk na een jaar het aantal plekken en de deelname van studenten met een bijbaan.',
          'Develop both sides, answer an objection and close with a concrete next step. Expand the example with supporting detail.',
        ),
      ],
    ],
  },
};
