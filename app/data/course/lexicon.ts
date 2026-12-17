export interface CourseSense {
  status: 'Productive' | 'Receptive' | 'Optional';
  form: string;
  meaning: string;
  example: string;
  introduced: string;
  practice: string[];
}

// One lexical teaching anchor per module, with the sense scoped to its example.
export const courseSenses: CourseSense[] = `
a1-01|Productive|heten · ik heet, jij heet|to be called|Ik heet Sam. Hoe heet jij?|a1-02 a1-05
a1-06|Productive|de zus · de zussen|sister|Noor is mijn zus.|a1-09 a1-10
a1-11|Productive|kosten · kost, kosten|to cost (of an item)|De beker kost twee euro.|a1-14 a1-15
a1-16|Productive|de afspraak · de afspraken|appointment or arrangement|Ik heb morgen een afspraak.|a1-19 a1-20
a1-21|Productive|de halte · de haltes|stop for a bus or tram|Waar is de halte?|a1-24 a1-25
a1-26|Productive|regenen · het regent|to rain|Neem een jas mee, want het regent.|a1-28 a1-30
a2-01|Productive|ópstaan · staat op, is opgestaan|uit bed komen|Maandag sta ik vroeg op.|a2-02 a2-05
a2-06|Productive|ruilen · ruilt, heeft geruild|een product terugbrengen en iets anders krijgen|Kan ik dit overhemd ruilen?|a2-09 a2-10
a2-11|Productive|last hebben van · heeft last gehad van|een klacht of hinder ervaren|Ik heb sinds maandag last van mijn keel.|a2-13 a2-15
a2-16|Productive|kwíjtraken · raakt kwijt, is kwijtgeraakt|iets verliezen|Ik ben mijn sleutel kwijtgeraakt.|a2-19 a2-20
a2-21|Receptive|de borg · de borgen|bedrag dat je tijdelijk als zekerheid betaalt|Bij het huren betaal je één maand huur als borg.|a2-24 a2-25
a2-26|Productive|verzétten · verzet, heeft verzet|een afspraak naar een ander tijdstip verplaatsen|Kan ik mijn afspraak verzetten?|a2-29 a2-30
a2-31|Productive|vertraging hebben · heeft vertraging gehad|later zijn dan gepland|Mijn bus heeft vertraging.|a2-34 a2-35
b1-01|Productive|de gewoonte · de gewoonten|iets wat iemand geregeld doet|Eenmaal per week bakken werd onze gewoonte.|b1-04 b1-05
b1-06|Productive|het tijdvak · de tijdvakken|afgesproken periode waarin iets kan gebeuren|De monteur kan binnen het tijdvak langskomen.|b1-09 b1-10
b1-11|Receptive|het bewijsstuk · de bewijsstukken|document dat iets aantoont|In uw dossier ontbreekt een bewijsstuk.|b1-14 b1-15
b1-16|Productive|ervaring hebben met · heeft ervaring met iets gehad|iets eerder gedaan hebben|Ik heb ervaring met het helpen van bezoekers.|b1-17 b1-20
b1-21|Productive|de vergoeding · de vergoedingen|bedrag waarmee kosten worden goedgemaakt|Ik vraag een vergoeding voor de bezorgkosten.|b1-23 b1-25
b1-26|Productive|volgens · volgens iemand of iets|bron van een bewering aangeven|Volgens de woordvoerder vervalt de route vandaag.|b1-28 b1-30
b1-31|Productive|het misverstand · de misverstanden|verschil in wat mensen hebben begrepen|Er was een misverstand over de tijd.|b1-32 b1-35
b1-36|Productive|een afspraak nakomen · komt na, is nagekomen|doen wat je hebt afgesproken|Ik kan onze afspraak helaas niet nakomen.|b1-39 b1-40
b2-01|Productive|de raming · de ramingen|berekende schatting met aannames|De maandraming geldt voor een gewone maand.|b2-05 b2-36
b2-06|Productive|ínhaken op · haakt in op, heeft ingehaakt op|een beurt verbinden met wat iemand net zei|Mag ik op dat bezwaar inhaken?|b2-08 b2-09
b2-11|Productive|instémmen met · stemt in met, heeft ingestemd met|akkoord gaan met een voorstel|Ik stem in met de startdatum.|b2-14 b2-15
b2-16|Productive|de steekproef · de steekproeven|deel van een populatie dat wordt onderzocht|De steekproef bevat alleen middagbezoekers.|b2-17 b2-20
b2-21|Productive|verantwoordelijk voor · verantwoordelijkheid dragen voor|de taak hebben een bepaalde stap te regelen|Wie is verantwoordelijk voor de herbeoordeling?|b2-23 b2-25
b2-26|Optional|een slag om de arm houden · houdt, heeft gehouden|iets nog niet definitief toezeggen|Tot de offerte er is, houden we een slag om de arm.|b2-29 b2-30
b2-31|Productive|daar staat tegenover dat · staat, heeft gestaan|een tweede gewicht in een afweging toevoegen|Daar staat tegenover dat de laatste bus vroeg vertrekt.|b2-33 b2-35
b2-36|Productive|de dekking · geen meervoud in deze betekenis|beschikbaar geld voor uitgaven|Voor de hogere transportkosten is nog geen dekking.|b2-39 b2-40
b2-41|Productive|onder voorbehoud · een voorbehoud maken bij|alleen geldig als aan een open voorwaarde is voldaan|De tweede locatie blijft onder voorbehoud van extra budget.|b2-44 b2-45
`
  .trim()
  .split('\n')
  .map((row) => {
    const [introduced, status, form, meaning, example, practice] = row.split('|');
    return {
      introduced: introduced!,
      status: status as CourseSense['status'],
      form: form!,
      meaning: meaning!,
      example: example!,
      practice: practice!.split(' '),
    };
  });
