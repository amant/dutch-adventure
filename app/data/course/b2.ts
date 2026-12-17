import { lesson, task } from './author';
import tracks from './tracks.json';
import models from './board.json';
export const board = lesson({
  id: 'b2-40',
  level: 'B2',
  title: 'Wat besluiten we eigenlijk?',
  minutes: 70,
  prerequisites: [],
  baseline: 'b2-buurtbesluit',
  review: 'b2-advies-herzien',
  outcome: 'Bronnen afwegen, een voorstel bijstellen en het publiek zorgvuldig informeren.',
  scales: [
    'Formal discussion (meetings)',
    'Reports and essays',
    'Relaying specific information in writing',
  ],
  support: 'Dossier, notities en rekenmachine',
  bridge:
    'Onderscheid telling, steekproef en verwachting. Deel het totaal door het aantal avonden. Volgens de manager … geeft de bron aan. Een voorwaarde begrenst je advies.',
  required: ['Uit … blijkt dat …', 'Ik stel voor …, mits …'],
  productive: [
    'Uit … blijkt dat …',
    'Dit wijst op …',
    'Dat hangt af van …',
    'Ik stel voor …, mits …',
  ],
  receptive: [
    'de peiling · onderzoek naar voorkeuren',
    'de dekking · beschikbaar geld',
    'de aanname · onbewezen uitgangspunt',
  ],
  optional: ['onder voorbehoud van'],
  sound:
    'Benadruk eerst vier en dan avonden in Vier avonden zijn haalbaar. Contrasteer met acht of met middagen.',
  grammar:
    'We starten mits er dekking is stelt een eis. We starten tenzij de financiering wegvalt noemt een uitzondering. Vermijd “bewijst” bij een onvolledige steekproef.',
  text: 'Locatiemanager • In april bleef de bibliotheek vier donderdagen tot 21.00 in plaats van 18.00 open. Na zessen telden we 240 bezoeken, zonder onderscheid tussen nieuwe en terugkerende bezoekers. Twee avonden was er een gratis workshop. We verwachten ook zonder programma bezoekers. Acht avonden kosten € 4.800 inclusief beveiliging. De kosten zijn evenredig.\n\nJongerenraad • Van 52 respondenten kozen er 39 voor een rustige studieplek op zaterdag. De link ging vooral naar twee scholen. Wij willen acht middagen à € 500. Over werkende volwassenen weten we weinig. Hoeveel mensen komen alleen voor een activiteit?',
  track: tracks.B2,
  entry: task(
    'Bereken het gemiddelde per avond. Hoeveel unieke bezoekers waren er?',
    ['60, onbekend', '60 bezoeken, onbekend'],
    'Kun je iemand meer dan eens tellen?',
  ),
  gist: task(
    'Wie herziet het eigen voorstel voor acht zaterdagen?',
    ['Sofie'],
    'Wie vergelijkt vorige week met nu?',
  ),
  detail: task(
    'Scheid per bron waarneming en verwachting. Noteer de aantallen met en zonder workshop, een harde eis, een voorkeur en een open vraag.',
    [
      'Amir noemt 170 en 70 bezoeken. Betaald personeel is verplicht. Sofie wil vier middagen voor de toetsweek. Hoe bereiken we thuisblijvers?',
    ],
    'Wie mag zelfstandig openen? Welke termijn geldt alleen voor hulp bij brieven?',
  ),
  build: task(
    'Verbind “De peiling is beperkt” en “Ik neem de uitkomst serieus” met hoewel.',
    [
      'Hoewel de peiling beperkt is, neem ik de uitkomst serieus.',
      'Ik neem de uitkomst serieus hoewel de peiling beperkt is.',
    ],
    'Let op de volgorde na de vooropgeplaatste bijzin.',
  ),
  personal:
    'Nu zonder hoewel. Nuanceer “De proef bewijst dat de hele wijk dit wil”. Leg structurele financiering in twee gewone zinnen uit.',
  exchange:
    'Verdedig in 90 seconden een voorstel binnen € 5.000. Weeg beide bronnen, noem een nadeel, vraag wat je mist en reageer op het bezwaar. Reken hardop.',
  write:
    'Schrijf een advies van 150–200 woorden met kosten, risico, verantwoordelijke en evaluatiemoment. Schrijf ook een publieksbericht van maximaal 45 woorden. Bewaak de status van het voorstel.',
  models,
  rubric: [
    'Bronnen en onzekerheid zijn herkenbaar',
    'Je beantwoordt het bezwaar en de kosten passen',
    'Eigenaar en meetmoment zijn duidelijk',
    'Het publiek leest een voorstel zonder toezegging',
  ],
  transfer:
    'Een buurthuis telt 80 bezoeken in twee avonden. Alleen vrijwilligers zijn bevraagd. Herzie een proef van € 900 nadat € 300 van het budget van € 1.000 vervalt. Een avond kost € 300. Schrijf een aangepaste mededeling.',
  reviewPrompts: [
    'Benoem een ontbrekende doelgroep.',
    'Leg het voorstel uit aan iemand die alleen de peiling kent.',
    'Vraag naar het bereik van een enquête.',
    'Herschrijf een voorbarig persbericht.',
  ],
});
