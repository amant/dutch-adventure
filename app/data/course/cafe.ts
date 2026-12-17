import { lesson, task } from './author';
export const cafe = lesson({
  id: 'a1-13',
  level: 'A1',
  title: 'In het café',
  minutes: 25,
  prerequisites: ['a1-05'],
  baseline: 'koffie-bestellen',
  review: 'a1-afspraak-bibliotheek',
  outcome: 'Change an unavailable order, check the price and pay.',
  scales: ['Obtaining goods and services', 'Relaying specific information in writing'],
  support: 'Menu, cooperative server and one repeat',
  bridge:
    'Een, twee • one, two. Koffie • coffee. Thee • tea. Melk • milk. € 2,50 is twee euro vijftig. Met means with and zonder means without. Kunt u dat herhalen? asks for a repeat.',
  required: ['Zonder melk', 'Wat kost die?', 'Kan ik pinnen?'],
  productive: [
    'Een …, graag.',
    'Mag ik …?',
    'Zonder melk',
    'Wat kost die?',
    'Kan ik pinnen?',
    'Ik betaal contant.',
  ],
  receptive: [
    'de kassabon · receipt',
    'de suiker · sugar',
    'de melk · milk',
    'de koffie · coffee',
    'de thee · tea',
  ],
  optional: ['Alstublieft'],
  sound:
    'Compare graag in Thee, graag with vraag in Ik heb een vraag. Round your lips as you glide through ui in suiker.',
  grammar:
    'Geen koffie declines coffee. Zonder melk changes only the milk. Say Mag ik twee koffie? then remove the frame and order tea.',
  text: 'Menu • koffie € 3,20 • thee € 2,80 • melk gratis. Kassa • pin of contant.',
  track:
    'A: Wat mag het zijn?\nB: Een koffie, graag.\nA: Met melk?\nB: Ja, graag. Wat kost die?\nA: Drie euro twintig.\nB: Kan ik pinnen?',
  entry: task(
    'Order one coffee without milk.',
    [
      'Een koffie zonder melk, graag.',
      'Mag ik een koffie zonder melk?',
      'Een koffie graag, zonder melk.',
    ],
    'Use zonder to leave something out.',
    { 'Ik wil geen koffie.': 'You declined the drink. Only leave out the milk.' },
  ),
  gist: task('Ordering or meeting?', ['Ordering'], 'Listen for a drink.'),
  detail: task(
    'Give the drink, milk preference and price in Dutch, using digits for the price.',
    ['Koffie met melk € 3,20', 'Koffie met melk 3,20', 'Koffie met melk 3.20'],
    'Check the answer to Met melk?',
  ),
  build: task(
    'Ask to pay by card.',
    [
      'Kan ik pinnen?',
      'Kan ik met mijn pinpas betalen?',
      'Mag ik pinnen?',
      'Kan ik met de pin betalen?',
    ],
    'Use a question with kan or mag.',
    { 'Kan ik contant betalen?': 'Contant means cash.' },
  ),
  personal: 'Order two different drinks and ask what each costs.',
  exchange:
    'Order one drink without milk. Correct the quantity, ask the price, then try your card. You also have cash.',
  write:
    'Text a friend what you finally bought and how much you paid. Check the receipt against your order.',
  models: [
    'Ik heb één thee zonder melk genomen. Ik heb € 2,80 contant betaald.',
    'Een thee zonder melk voor mij. Dat was twee euro tachtig.',
  ],
  rubric: ['One tea without milk', 'The total matches the receipt', 'You arrange payment'],
  transfer:
    'At a kiosk coffee has run out. Tea costs € 2,40. Order it without milk, ask the price and ask to pay by card.',
  reviewPrompts: [
    'Check the cost of two teas.',
    'Order breakfast at a hotel.',
    'Correct a quantity at the market.',
    'Ask to pay for lunch in cash.',
  ],
});
