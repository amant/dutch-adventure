// Named intents make the rehearsal reproducible. The free Dutch turn is
// preserved for review, never interpreted as proof of the selected intent.
export interface Exchange {
  step: string;
  slot?: string;
  plan?: [number, number];
  initial?: [number, number];
  lines: string[];
}
export function startExchange(): Exchange {
  return { step: 'start', lines: [] };
}
export function cost([evenings, afternoons]: [number, number]) {
  return evenings * 600 + afternoons * 500;
}
export function choices(id: string, state: Exchange): Record<string, string> {
  if (state.step === 'done') return {};
  switch (id) {
    case 'a1-02':
      return (
        (
          {
            start: { greet: 'Hoi! Ik ben Noor. Je naam?' },
            greet: { give: 'Kin? Klopt dat?', spell: 'En, oo, oo, er. En jij?' },
            spell: { give: 'Kin? Klopt dat?' },
            give: {
              confirm: 'Op je kaartje staat Kin. Klopt dat echt?',
              deny: 'Met een n of een m?',
              correct: 'Dus Kim, met een m?',
            },
            confirm: { correct: 'Kim, met een m?' },
            deny: { correct: 'Kim, met een m?' },
            correct: { check: 'Ja, Kim. Alsjeblieft!' },
          } as Record<string, Record<string, string>>
        )[state.step] ?? {}
      );
    case 'a1-13':
      if (state.step === 'start')
        return { coffee: 'De koffie is op. Wilt u thee?', tea: 'Thee. Met melk?' };
      if (state.step === 'coffee') return { tea: 'Thee. Met melk?' };
      if (state.step === 'tea')
        return { without: 'Dus twee thee zonder melk?', milk: 'Met melk. Of toch liever zonder?' };
      if (state.step === 'milk') return { without: 'Dus twee thee zonder melk?' };
      if (state.step === 'without') return { correct: 'Eén thee zonder melk. Verder nog iets?' };
      if (state.step === 'correct') return { price: 'Twee euro tachtig.' };
      if (state.step === 'price') return { card: 'De automaat werkt niet. Kan het contant?' };
      return { cash: 'Dank u. Bon • 1 thee zonder melk • € 2,80 • contant.' };
    case 'a2-34':
      if (state.step === 'start')
        return { change: 'Om vier uur zitten we vol. Er is wel een korte les om half vijf.' };
      if (state.step === 'change')
        return {
          details:
            'Woensdag om tien over vier bij de brug. We stoppen om kwart over vijf bij de hoofdingang.',
          decline:
            'Donderdag om half drie kan ook. Om tien voor half drie bij de hoofdingang. Daar stoppen we om half vier.',
        };
      if (state.step === 'gate')
        return { details: 'Vandaag om 16.10 bij de brug. Na afloop om 17.15 bij de hoofdingang.' };
      if (state.step === 'decline')
        return { thursday: 'Tot donderdag. De les duurt van 14.30 tot 15.30.' };
      return {
        wednesday: 'Tot woensdag. De les duurt van 16.30 tot 17.15.',
        gate: 'Nee, het hek is voor een andere groep.',
        decline:
          'Donderdag kan ook. Om 14.20 bij de hoofdingang, les van 14.30 tot 15.30. Daar eindigen we ook.',
      };
    case 'b1-10':
      if (state.step === 'start') return { reference: 'Wat is uw meldingsnummer?' };
      if (state.step === 'reference') return { give: 'Melding 482. Welke dag komt u uit?' };
      if (state.step === 'give' || state.step === 'thursday')
        return {
          friday: 'De monteur kan misschien al om half één komen. Kan dat?',
          thursday:
            'Wie doet er dan tussen tien en twaalf open? Zonder toegang blijft dit verzoek open.',
        };
      if (state.step === 'friday' || state.step === 'early')
        return {
          early: 'U bent er toch pas om één uur? Wie doet er dan open?',
          boundary: 'Dus u doet vrijdag tussen twaalf en vijf zelf open?',
        };
      return {
        correctWindow:
          'Juist, vrijdag tussen één en vijf. U doet zelf open. Ik stuur u nog een bevestiging.',
      };
    case 'b2-40': {
      const [e, a] = state.initial ?? [0, 0];
      if (!state.initial) return { propose: 'Er is nog maar € 3.200. Wat vervalt er?' };
      if (state.step === 'propose')
        return {
          object:
            e && a
              ? 'Is de vergelijking eerlijk als alleen op donderdag workshops plaatsvinden?'
              : e
                ? 'Hoe bereiken we scholieren?'
                : a
                  ? 'Wat doen we voor mensen in ploegendienst?'
                  : 'Wat doet u vóór het volgende overleg?',
        };
      return {
        revise: 'Welke conclusie is nog onzeker? Wie controleert de resultaten en wanneer?',
      };
    }
    default:
      if (state.step === 'start')
        return {
          greet: (
            {
              'a1-01': 'Hoi, ik ben Eva. Ben jij Sam?',
              'a1-03': 'Ik woon in Delft. Kom jij daar ook vandaan?',
              'a1-04': 'Ik ben kok. Studeer je ook?',
              'a1-05': 'Ik ben Eva, ik ben kok. Hier staat Lim. Klopt dat?',
            } as Record<string, string>
          )[id]!,
        };
      return {
        check:
          id === 'a1-05'
            ? 'Dus Lin, uit Delft. Je bent docent. Tot straks!'
            : 'Dank je! Tot morgen.',
      };
  }
}
export const intentLabels: Record<string, string> = {
  greet: 'Introduce yourself and ask back',
  spell: 'Ask for spelling',
  give: 'Give the details',
  deny: 'Say no',
  confirm: 'Accept',
  correct: 'Correct the mistake',
  check: 'Reply and check',
  coffee: 'Order coffee',
  tea: 'Order tea',
  milk: 'With milk',
  without: 'Without milk',
  price: 'Ask the price',
  card: 'Try your card',
  cash: 'Pay cash',
  change: 'Leg uit en vraag om een andere groep',
  details: 'Vraag naar tijd en plek',
  decline: 'Vraag om een andere dag',
  gate: 'Controleer het hek',
  wednesday: 'Bevestig woensdag',
  thursday: 'Stel donderdag voor',
  reference: 'Beschrijf het probleem',
  friday: 'Stel vrijdag voor',
  early: 'Ga akkoord met eerder',
  boundary: 'Geef je grens aan',
  correctWindow: 'Verbeter de werkbon',
  propose: 'Doe een voorstel',
  object: 'Vraag naar een bezwaar',
  revise: 'Herzie het advies',
};
export function turn(
  id: string,
  state: Exchange,
  intent: string,
  answer: string,
  plan?: [number, number],
): Exchange {
  const reply = choices(id, state)[intent];
  if (!reply || !answer.trim()) return state;
  const next = { ...state, lines: [...state.lines, answer, reply], step: intent };
  if (id === 'b2-40' && intent !== 'object') {
    if (
      !plan ||
      plan.some((n) => !Number.isInteger(n) || n < 0 || n > 8) ||
      cost(plan) > (state.initial ? 3200 : 5000)
    )
      return state;
    if (intent === 'propose') next.initial = [...plan];
    else next.plan = [...plan];
  }
  if (['wednesday', 'thursday'].includes(intent) && id === 'a2-34') next.slot = intent;
  if (intent === 'correctWindow') next.slot = 'vrijdag 13.00–17.00';
  if (intent === 'cash') next.slot = 'thee € 2,80';
  if (
    ['check', 'cash', 'correctWindow', 'wednesday', 'revise'].includes(intent) ||
    (id === 'a2-34' && intent === 'thursday')
  )
    next.step = 'done';
  return next;
}
