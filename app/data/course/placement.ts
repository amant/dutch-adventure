import type { CEFR } from '../../types/learning';

export const skills = [
  'Reading',
  'Listening',
  'Writing',
  'Speaking',
  'Interaction',
  'Mediation',
] as const;
export type Skill = (typeof skills)[number];
export type Stage = 'entry' | 'week' | 'month';
export interface Task {
  prompt: string;
  source?: string;
  choices?: string[];
  model: string;
  check: string;
}
export function choice(
  source: string,
  prompt: string,
  options: [string, string, string],
  key: 0 | 1 | 2,
  check: string,
): Task {
  return { source, prompt, choices: options, model: options[key], check };
}
export function produce(prompt: string, model: string, check: string): Task {
  return { prompt, model, check };
}

type Series = [lesson: string, entry: Task, week: Task, month: Task];
const series: Record<Skill, Record<CEFR, Series>> = {
  Reading: {
    A1: [
      'a1-17',
      choice(
        'Dansles op maandag. Deze week in zaal drie.',
        'Waar dans je deze week?',
        ['Zaal één', 'Zaal drie', 'Zaal twee'],
        1,
        'Look for the room after in.',
      ),
      choice(
        'De bibliotheek is op dinsdag dicht. Woensdag open vanaf tien uur.',
        'Wanneer kun je een boek halen?',
        ['Dinsdag om tien uur', 'Woensdag om negen uur', 'Woensdag om elf uur'],
        2,
        'Vanaf marks the start of opening hours.',
      ),
      choice(
        'Bus acht stopt vandaag bij de kerk. De halte bij de markt is dicht.',
        'Waar wacht je op bus acht?',
        ['Bij de kerk', 'Bij de markt', 'Bij het station'],
        0,
        'Dicht rules out the market stop.',
      ),
    ],
    A2: [
      'a2-21',
      choice(
        'De proefles is gratis. Wil je daarna blijven sporten? Betaal dan vóór de tweede les bij de balie.',
        'Wanneer moet een nieuw lid betalen?',
        ['Voor de proefles', 'Na twee lessen', 'Na de proefles en voor les twee'],
        2,
        'Daarna refers to the free trial. Check the deadline marked by vóór.',
      ),
      choice(
        'Je kunt de boormachine tot vrijdag houden. Wil je hem langer lenen? Bel ons dan uiterlijk donderdag.',
        'Je wilt zaterdag nog boren. Wat doe je?',
        ['Donderdag bellen', 'Vrijdag bellen', 'Zaterdag langskomen'],
        0,
        'Uiterlijk marks the last day to call.',
      ),
      choice(
        'De fietsenstalling gaat om zes uur dicht. Wie later vertrekt, kan bij de portier een sleutel halen.',
        'Je werkt tot zeven uur. Hoe kom je bij je fiets?',
        ['Via de open deur', 'Met een sleutel van de portier', 'Alleen de volgende ochtend'],
        1,
        'Wie later vertrekt introduces the exception.',
      ),
    ],
    B1: [
      'b1-11',
      choice(
        'De opleiding reserveert een werkplek zodra je stagecontract binnen is. Ook als je al een mondeling akkoord hebt, blijft je aanvraag tot die tijd in behandeling.',
        'Wanneer is de plek gereserveerd?',
        ['Na het gesprek', 'Na ontvangst van het contract', 'Na de aanvraag'],
        1,
        'Connect tot die tijd to the condition after zodra.',
      ),
      choice(
        'Deelnemers die een laptop meebrengen, mogen direct naar de zaal. De overige deelnemers melden zich eerst bij de uitleenbalie, ook als zij online hebben gereserveerd.',
        'Je hebt een laptop gereserveerd. Waar ga je eerst heen?',
        ['De zaal', 'De website', 'De uitleenbalie'],
        2,
        'A reservation does not remove the collection step.',
      ),
      choice(
        'Wie al een pas heeft, krijgt automatisch toegang tot de nieuwe vestiging. Alleen voor de werkplaatsen blijft een aparte instructie verplicht.',
        'Wat mag een pashouder zonder instructie?',
        ['De vestiging bezoeken', 'De werkplaats gebruiken', 'Machines bedienen'],
        0,
        'Distinguish general access from the workshop exception.',
      ),
    ],
    B2: [
      'b2-17',
      choice(
        'Volgens de aanbieder nam de uitval af dankzij coaching. De evaluatie bevestigt de daling, maar wijst erop dat tegelijk de toelatingseisen zijn aangescherpt. Het aandeel van beide ingrepen valt niet te bepalen.',
        'Welke conclusie steunt de evaluatie?',
        [
          'De uitval daalde, de oorzaak blijft onzeker.',
          'Vooral coaching hielp.',
          'De toelatingseisen hadden geen effect.',
        ],
        0,
        'Separate the provider’s causal claim from the measured change.',
      ),
      choice(
        'De directie noemt het draagvlak breed. Van de medewerkers die de enquête invulden, steunde driekwart het plan. De nachtdienst had echter geen toegang tot het formulier.',
        'Welke formulering doet recht aan het voorbehoud?',
        [
          'Het hele personeel is voor.',
          'Onder respondenten is veel steun.',
          'De nachtdienst is tegen.',
        ],
        1,
        'Limit the claim to the group surveyed.',
      ),
      choice(
        'De stichting verwacht dat de subsidie structureel wordt. De raad heeft alleen het eerste jaar gedekt en wil pas na een onafhankelijke evaluatie over verlenging stemmen.',
        'Wat kan de stichting nu toezeggen?',
        ['Verlenging na elk onderzoek', 'Een vaste subsidie', 'Financiering voor het eerste jaar'],
        2,
        'Distinguish the expectation from the council’s commitment.',
      ),
    ],
  },
  Listening: {
    A1: [
      'a1-18',
      choice(
        'Hallo, met Saïd. Ik sta bij de rode deur. Zie je me?',
        'Waar staat Saïd?',
        ['Bij de rode deur', 'Bij de blauwe deur', 'Bij de lift'],
        0,
        'Listen for the colour before deur.',
      ),
      choice(
        'Goedemorgen. De les begint om half negen in de grote zaal.',
        'Hoe laat begint de les?',
        ['09.30', '09.00', '08.30'],
        2,
        'Half negen is halfway to nine.',
      ),
      choice(
        'Met Roos. Je jas ligt hier op de bank, naast mijn tas.',
        'Waar ligt de jas?',
        ['In de tas', 'Op de bank', 'Op de stoel'],
        1,
        'Listen for op followed by the place.',
      ),
    ],
    A2: [
      'a2-31',
      choice(
        'Met de fietsenmaker. De band is binnen, maar we zijn vandaag al dicht. U kunt uw fiets morgen vanaf elf uur ophalen.',
        'Wanneer kan de fiets mee?',
        ['Vandaag om elf uur', 'Morgen om twaalf uur', 'Morgen om tien uur'],
        1,
        'The part has arrived. Listen for when collection starts.',
      ),
      choice(
        'Hier is de trainer. Het veld staat onder water. Neem dus je zaalschoenen mee, we oefenen in de sporthal naast de school.',
        'Wat verandert er?',
        ['De training begint later.', 'De training vervalt.', 'We trainen binnen.'],
        2,
        'Connect the shoes to the new venue.',
      ),
      choice(
        'Hallo, ik werk vanavond langer door. Kun jij de hond uitlaten? Dan doe ik morgen de boodschappen wel.',
        'Wat vraagt de spreker?',
        ['Vanavond met de hond lopen', 'Morgen boodschappen doen', 'Langer werken'],
        0,
        'Separate the request from the offer.',
      ),
    ],
    B1: [
      'b1-27',
      choice(
        'Ik dacht dat we de keuken meteen konden gebruiken. De schilder is inderdaad klaar, maar de vloer moet nog drogen. Tot vrijdag eten we daarom in de vergaderzaal.',
        'Waarom blijft de keuken dicht?',
        ['De verf is op.', 'Er is een vergadering.', 'De vloer is nog nat.'],
        2,
        'Listen for the unresolved problem after maar.',
      ),
      choice(
        'We hebben genoeg mensen voor de ochtend. Mocht je alleen dan kunnen, dan hoef je dus niet te komen. Juist bij het opruimen na de lunch kunnen we hulp gebruiken.',
        'Wanneer is er hulp nodig?',
        ['Na de lunch', 'Voor de lunch', 'De hele dag'],
        0,
        'Juist highlights the remaining need.',
      ),
      choice(
        'De bus rijdt weer, maar slaat onze halte nog over. Ik loop naar het plein. Als je daar ook instapt, hoeven we geen taxi te delen.',
        'Wat stelt de spreker voor?',
        ['Samen een taxi nemen', 'Op het plein instappen', 'Bij de oude halte wachten'],
        1,
        'Listen for the alternative introduced by als.',
      ),
    ],
    B2: [
      'b2-31',
      choice(
        'Die kortere wachtrij klinkt mooi. Alleen tellen we sinds januari pas vanaf de eerste afspraak. De weken tussen aanmelding en afspraak verdwijnen zo uit beeld. Ik zou de oude cijfers er dus nog niet naast leggen.',
        'Waar twijfelt de spreker aan?',
        [
          'Het aantal aanmeldingen',
          'De vergelijkbaarheid van de cijfers',
          'De noodzaak van afspraken',
        ],
        1,
        'The start of measurement changed. Listen for the effect on comparisons.',
      ),
      choice(
        'Ik gun de proef echt een vervolg. Maar zolang we alleen de mensen horen die zijn gebleven, weten we weinig over de drempels. Laten we eerst eens met de afhakers praten.',
        'Wat wil de spreker vóór een vervolg?',
        [
          'Redenen van uitval onderzoeken',
          'De proef definitief stoppen',
          'Alle deelnemers opnieuw inschrijven',
        ],
        0,
        'Separate willingness to continue from the condition attached.',
      ),
      choice(
        'Op papier besparen we flink door de balie te sluiten. Maar als dezelfde vragen straks telefonisch binnenkomen, verschuift het werk alleen maar. Ik mis een raming van die extra uren.',
        'Wat ontbreekt volgens de spreker?',
        [
          'De huur van de balie',
          'Het aantal vestigingen',
          'Een schatting van de extra telefoontijd',
        ],
        2,
        'Follow the work from the desk to the phone.',
      ),
    ],
  },
  Writing: {
    A1: [
      'a1-20',
      produce(
        'Invite Kim to swim on Sunday at two.',
        'Hoi Kim, gaan we zondag om twee uur zwemmen?',
        'Address Kim and invite her with both day and time.',
      ),
      produce(
        'Ask Jo to have tea on Monday at four.',
        'Hoi Jo, zullen we maandag om vier uur thee drinken?',
        'Include the drink, day and time in a question.',
      ),
      produce(
        'Invite Mo to walk on Friday at six.',
        'Hoi Mo, wil je vrijdag om zes uur wandelen?',
        'Check the activity, day and time.',
      ),
    ],
    A2: [
      'a2-28',
      produce(
        'Your bus is late. Text a friend to move lunch from twelve to one and ask for confirmation.',
        'Mijn bus heeft vertraging. Kunnen we om één uur lunchen in plaats van om twaalf uur?',
        'Give the reason, replace noon with one and ask.',
      ),
      produce(
        'You work on Saturday. Move a shopping trip to Sunday morning and ask if that works.',
        'Ik moet zaterdag werken. Komt zondagochtend uit om te winkelen?',
        'State the conflict and check the new morning.',
      ),
      produce(
        'It is raining. Ask to meet in the café instead of the park at the same time.',
        'Het regent. Zullen we op dezelfde tijd in het café afspreken in plaats van in het park?',
        'Change only the place and explain why.',
      ),
    ],
    B1: [
      'b1-25',
      produce(
        'U kreeg vier stoelen in plaats van zes. Mail de winkel, leg het probleem uit en vraag om een oplossing vóór vrijdag.',
        'Beste medewerker, ik bestelde zes stoelen maar ontving er vier. Kunt u de twee ontbrekende stoelen vóór vrijdag bezorgen? Alvast bedankt!',
        'Preserve both numbers and ask for a specific remedy with a deadline.',
      ),
      produce(
        'Uw cursus start maandag. U hebt betaald maar nog geen toegangscode. Mail de school en vraag tijdig om hulp.',
        'Beste medewerker, ik heb al betaald, maar de toegangscode ontbreekt. Wilt u die vóór de eerste les op maandag sturen? Alvast bedankt!',
        'Connect payment, missing access and the deadline.',
      ),
      produce(
        'Uw kamer had geen verwarming. U meldde dit twee keer zonder resultaat. Schrijf het hotel en vraag om een gedeeltelijke terugbetaling.',
        'Geachte heer of mevrouw, ondanks twee meldingen bleef mijn kamer onverwarmd. Kunt u daarom een deel van de kamerprijs terugbetalen? Met vriendelijke groet, Sam',
        'Link both unsuccessful reports to a proportionate request.',
      ),
    ],
    B2: [
      'b2-35',
      produce(
        'Schrijf het bestuur. Thuiswerk bespaart reistijd, maar starters missen begeleiding. Erken beide belangen en stel een toetsbare proef voor.',
        'Geacht bestuur, thuiswerken scheelt reistijd, maar starters missen begeleiding. Ik stel voor om zes weken één vaste kantoordag te testen en daarna starters te vragen of ze voldoende hulp krijgen.',
        'Balance both interests and specify duration and an evaluation criterion.',
      ),
      produce(
        'Adviseer de raad. Langere openingstijden helpen studenten, maar vrijwilligers vrezen overbelasting. Geef een voorwaardelijk advies en een meetpunt.',
        'Geachte raadsleden, een extra avond helpt studenten, mits vrijwilligers geen extra diensten hoeven te draaien. Registreer tijdens een proefmaand de uren per persoon en vergelijk die met de vorige maand.',
        'Address the council, qualify the benefit and measure workload.',
      ),
      produce(
        'Adviseer de directie. Een digitaal loket is goedkoper, maar sommige bezoekers hebben geen computer. Verbind een besluit aan een concrete waarborg en evaluatie.',
        'Geachte directie, gezien de besparing adviseer ik een digitaal loket, mits bezoekers zonder computer aan de balie terechtkunnen. Evalueer na drie maanden hoeveel mensen daar nog hulp nodig hebben.',
        'Protect access, acknowledge costs and identify a review point.',
      ),
    ],
  },
  Speaking: {
    A1: [
      'a1-02',
      produce(
        'Introduce yourself as Lio, spell the name and say you live in Delft.',
        'Ik heet Lio. L-I-O. Ik woon in Delft.',
        'Could a listener write Lio and Delft?',
      ),
      produce(
        'Say your name is Fien, spell it and say you come from Breda.',
        'Ik ben Fien. F-I-E-N. Ik kom uit Breda.',
        'Could a listener note Fien and Breda?',
      ),
      produce(
        'Introduce yourself as Bas, spell it and say you work in Leiden.',
        'Mijn naam is Bas. B-A-S. Ik werk in Leiden.',
        'Check the spelling and workplace.',
      ),
    ],
    A2: [
      'a2-18',
      produce(
        'Tell a friend you missed the tram yesterday and walked home as a result.',
        'Gisteren heb ik de tram gemist. Daarom ben ik naar huis gelopen.',
        'Link two past events and give the destination.',
      ),
      produce(
        'Tell a neighbour why you took the bus yesterday after your bike broke.',
        'Gisteren ging mijn fiets kapot. Toen heb ik de bus genomen.',
        'Keep the breakdown before the bus ride.',
      ),
      produce(
        'Explain that the shop was closed yesterday so you borrowed milk.',
        'De winkel was gisteren dicht. Daarom heb ik melk geleend.',
        'Say what happened and how you solved it.',
      ),
    ],
    B1: [
      'b1-38',
      produce(
        'Vergelijk fietsen met de trein nemen voor een teamuitje. Het gaat regenen en de trein is duur. Licht je keuze toe.',
        'Fietsen kost minder, maar het gaat regenen. Ik kies toch voor de trein, want dan komen we droog aan.',
        'Compare cost and weather and justify one choice.',
      ),
      produce(
        'Kies voor de groep tussen een rustig café ver weg en een druk café dichtbij. Leg uit wat voor jou telt.',
        'Het café om de hoek is handig, maar daar is het druk. Ik reis liever wat verder zodat we elkaar kunnen verstaan.',
        'Compare distance and noise and explain your priority.',
      ),
      produce(
        'Er is een snelle bus met overstap en een trage rechtstreekse bus. Adviseer een groep met veel bagage.',
        'Met een overstap zijn we sneller, maar dan moeten we alle koffers verplaatsen. Daarom raad ik de rechtstreekse bus aan.',
        'Relate the choice to the baggage and mention the cost in time.',
      ),
    ],
    B2: [
      'b2-20',
      produce(
        'De verkoop steeg na een campagne met tien procent. Tegelijk daalden de prijzen. Presenteer de uitkomst en een manier om de invloed van de campagne te toetsen.',
        'De verkoop steeg met tien procent, maar ook de prijsverlaging kan een rol spelen. Vergelijk met winkels die dezelfde korting gaven zonder campagne.',
        'Keep the figure, qualify causation and isolate one factor.',
      ),
      produce(
        'Na een roosterwijziging daalde het verzuim met vier procent. Het griepseizoen liep ook af. Brief het team en stel een vergelijking voor.',
        'Het verzuim daalde met vier procent. Omdat het griepseizoen afliep, zou ik dezelfde periode bekijken bij teams met het oude rooster.',
        'Keep the figure, caveat and a plausible comparison.',
      ),
      produce(
        'Na de invoering van een app verdubbelde het aantal meldingen. Ook werd er meer reclame gemaakt. Bespreek de onzekerheid en een passende toets.',
        'Het aantal meldingen verdubbelde, al kan de reclame daaraan hebben bijgedragen. Vergelijk wijken met evenveel reclame waar de app pas later beschikbaar kwam.',
        'Preserve the scale and distinguish publicity from uptake of the app.',
      ),
    ],
  },
  Interaction: {
    A1: [
      'a1-12',
      produce(
        'Order tea. Your partner offers milk. Decline and ask the price.',
        'Een thee, graag. Nee, dank u. Hoeveel kost de thee?',
        'Listen for an offer, decline it and ask back.',
      ),
      produce(
        'Order soup. Your partner offers bread. Accept and ask the total.',
        'Graag een soep. Ja, graag. Hoeveel is het samen?',
        'Accept the extra item and check the total.',
      ),
      produce(
        'Ask for a roll. Your partner offers cheese. Decline and ask for butter.',
        'Mag ik een broodje? Nee, geen kaas. Heeft u boter?',
        'Decline cheese and request the alternative.',
      ),
    ],
    A2: [
      'a2-30',
      produce(
        'Call to move a haircut. Your partner offers a morning. You work mornings. Agree on an afternoon and repeat the time.',
        'Kan ik mijn afspraak verzetten? Ik werk elke ochtend. Kan het ook in de middag? Dus dinsdag om drie uur?',
        'Check the final time against what the partner actually offered.',
      ),
      produce(
        'Change a tennis lesson. Your partner offers Saturday. You are away all weekend. Agree on a weekday and repeat the time.',
        'Ik ben het weekend weg. Kan de les doordeweeks? Dan zie ik u woensdag om vier uur.',
        'Explain the weekend conflict and confirm the agreed slot.',
      ),
      produce(
        'Arrange delivery. Your partner suggests tonight. You are out tonight. Agree on another day and repeat the time.',
        'Vanavond ben ik weg. Kan het morgen? Prima, morgen om twee uur dus.',
        'Confirm a new day and the actual time offered.',
      ),
    ],
    B1: [
      'b1-35',
      produce(
        'Plan een buurtmaaltijd. Je partner noemt een dieetwens. Vraag door en spreek af wie wat meeneemt.',
        'Wat mag je precies eten? Dan maak ik een soep zonder room. Neem jij het brood mee?',
        'Clarify the actual restriction and confirm both contributions.',
      ),
      produce(
        'Regel een excursie. Je partner noemt een probleem met vervoer. Vraag door en verdeel de taken.',
        'Welke aansluiting mis je? Dan zoek ik een latere trein. Kun jij de rondleiding verzetten?',
        'Respond to the actual transport issue and agree on two actions.',
      ),
      produce(
        'Plan een workshop. Je partner meldt een probleem met de zaal. Vraag om uitleg en verdeel de taken.',
        'Hoeveel plekken komen we tekort? Ik bel de beheerder. Kun jij een andere zaal zoeken?',
        'Clarify the problem and negotiate who does what.',
      ),
    ],
    B2: [
      'b2-34',
      produce(
        'Verdedig een autovrij plein. Laat je partner een bezwaar inbrengen. Vat het samen, pas je voorstel aan en toets of er overeenstemming is.',
        'U vreest dat leveranciers niet kunnen lossen. Als we tot tien uur bezorging toestaan, kunt u dan instemmen met de afsluiting daarna?',
        'Represent the actual objection fairly and check a specific compromise.',
      ),
      produce(
        'Bepleit een gedeelde werkruimte. Je partner maakt bezwaar. Controleer je interpretatie en onderhandel over een uitzondering.',
        'Begrijp ik goed dat vertrouwelijke gesprekken het knelpunt zijn? Zou een afsluitbare kamer daarvoor voldoende zijn?',
        'Clarify the actual risk and test the exception.',
      ),
      produce(
        'Stel een kortere vergadering voor. Je partner heeft bedenkingen. Vat die samen en zoek een voorwaarde waaronder het wel kan.',
        'U wilt voorkomen dat vragen blijven liggen. Zouden we korter kunnen vergaderen als we vooraf schriftelijk reageren?',
        'Reflect the concern and negotiate a condition.',
      ),
    ],
  },
  Mediation: {
    A1: [
      'a1-24',
      produce(
        'Text a friend the details from this sign in Dutch. “Venlo • 12.10 • spoor 5”',
        'De trein naar Venlo gaat om tien over twaalf van spoor vijf.',
        'Check destination, time and platform.',
      ),
      produce(
        'Relay this notice in a Dutch message. “Yoga • 18.00 • zaal C”',
        'Yoga is om zes uur vanavond in zaal C.',
        'Keep the activity, time and room.',
      ),
      produce(
        'Pass on this note in Dutch. “Zwemles • dinsdag • 15.00”',
        'Zwemles is dinsdag om drie uur.',
        'Keep the lesson, day and time.',
      ),
    ],
    A2: [
      'a2-34',
      produce(
        'Tell a friend in Dutch what to do. “Weg dicht. Bus 4 vertrekt vandaag bij de molen in plaats van bij de school.”',
        'De weg is dicht. Neem bus vier vandaag bij de molen, niet bij de school.',
        'Preserve the reason, bus and replacement stop.',
      ),
      produce(
        'Relay this to a classmate. “Lift kapot. Groep B heeft vandaag beneden les in lokaal 8.”',
        'De lift is kapot, dus groep B moet vandaag beneden in lokaal acht zijn.',
        'Keep the reason, group and new room.',
      ),
      produce(
        'Message a teammate. “Door de hitte trainen we om 20.00 in plaats van 18.00. Neem extra water mee.”',
        'Door de hitte beginnen we pas om acht uur vanavond. Neem extra water mee.',
        'Keep the reason, revised time and action.',
      ),
    ],
    B1: [
      'b1-30',
      produce(
        'Informeer een afwezige collega. “Cursus vol. Wachtlijst open tot maandag. Pas bij uitval krijgt de eerste op de lijst bericht.”',
        'Je kunt je tot maandag op de wachtlijst zetten. De cursus zit vol, dus alleen als iemand afzegt krijgt de eerste bericht.',
        'Explain the deadline and conditional nature of the offer.',
      ),
      produce(
        'Leg een buur de regeling uit. “Reparaties gratis voor leden. Onderdelen altijd voor eigen rekening. Aanmelden vóór donderdag.”',
        'Meld je vóór donderdag aan. Als lid betaal je alleen voor onderdelen.',
        'Keep the membership condition, cost and deadline.',
      ),
      produce(
        'Vat voor je team samen. “Zaal gereserveerd tot 16.00. Uitloop alleen na overleg met de beheerder vóór 12.00.”',
        'We hebben de zaal tot vier uur. Willen we langer blijven, dan moeten we vóór twaalf uur met de beheerder overleggen.',
        'Keep both times and the condition for staying longer.',
      ),
    ],
    B2: [
      'b2-05',
      produce(
        'Brief bewoners. De krant meldt dat de brug dichtgaat. De gemeente bevestigt slechts een onderzoek naar sluiting en belooft in mei een besluit.',
        'Volgens de krant gaat de brug dicht. De gemeente onderzoekt dat nog en neemt pas in mei een besluit.',
        'Attribute both positions and preserve the decision date.',
      ),
      produce(
        'Informeer studenten. De bond noemt de beurs zeker. De instelling wacht nog op financiering en geeft in juni uitsluitsel.',
        'De bond gaat uit van een beurs, maar volgens de instelling is de financiering nog onzeker. In juni komt er duidelijkheid.',
        'Keep both sources, the funding condition and timing.',
      ),
      produce(
        'Informeer ouders. De wijkraad verwacht kleinere klassen. De school zegt dat dit alleen lukt bij twee nieuwe aanstellingen en beslist in juli.',
        'De wijkraad verwacht kleinere klassen. De school benadrukt dat hiervoor twee nieuwe collega’s nodig zijn en beslist pas in juli.',
        'Distinguish expectation from decision and retain both conditions.',
      ),
    ],
  },
};

export function sample(skill: Skill, level: CEFR, stage: Stage) {
  const [lesson, entry, week, month] = series[skill][level];
  return { lesson, ...{ entry, week, month }[stage] };
}
