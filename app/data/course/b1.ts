import { lesson, task } from './author';
import tracks from './tracks.json';
export const repair = lesson({
  id: 'b1-10',
  level: 'B1',
  title: 'Wie laat de monteur binnen?',
  minutes: 45,
  prerequisites: [],
  baseline: 'b1-reparatie-regelen',
  review: 'b1-vrijwilligersdienst',
  outcome: 'Een misverstand over een reparatie oplossen en de afspraak per mail vastleggen.',
  scales: ['Information exchange', 'Correspondence', 'Relaying specific information in writing'],
  support: 'Melding, twee luisterbeurten en een vraag om uitleg',
  bridge:
    'Uiterlijk betekent niet later dan. Vooraf betekent van tevoren. Tot geeft een einde aan, vanaf een begin. Henk zegt dat hij komt. Kunt u zeggen of dat klopt?',
  required: ['Kunt u bevestigen dat …?', 'Ik ben er vanaf …'],
  productive: [
    'Ik geef zijn naam door.',
    'Kunt u bevestigen dat …?',
    'Ik ben er vanaf …',
    'Toen ik belde, …',
  ],
  receptive: [
    'de melding · bericht over een probleem',
    'het tijdvak · periode',
    'de werkbon · opdracht voor de monteur',
  ],
  optional: ['doorkrijgen · informatie ontvangen'],
  sound:
    'Benadruk tot en vanaf in Ik ben er tot tien uur en Ik ben er vanaf tien uur. Laat iemand beide perioden tekenen.',
  grammar:
    'Toen hij kwam, was ik weg. Eén gebeurtenis. Als hij kwam, deed ik open. Een gewoonte. Als hij kan, bel ik. Een voorwaarde. Ik geef het door. Kunt u bevestigen dat u het hebt doorgekregen?',
  text: 'Woonservice • Lekkende kraan, melding 482. Beste mevrouw Smit, de monteur kan donderdag tussen 8.00 en 12.00 uur langskomen. We kunnen geen precies tijdstip beloven. Als iemand anders opendoet, ontvangen we graag vooraf de naam van die persoon. Geef wijzigingen uiterlijk woensdag om 16.00 uur door. Zonder uw bevestiging reserveren we geen tijdvak.',
  track: tracks.B1,
  entry: task(
    'Is de afspraak zeker? Citeer de zin die dat bewijst.',
    ['Nee. Zonder uw bevestiging reserveren we geen tijdvak.'],
    'Zoek de voorwaarde voor een reservering.',
  ),
  gist: task(
    'Wie biedt een ander tijdvak aan?',
    ['Sara', 'De planner', 'Planner Sara'],
    'Houd de buurman en de planner apart.',
  ),
  detail: task(
    'Waarom is donderdag riskant? Noem de twee deadlines en het alternatief.',
    [
      'Henk vertrekt om tien uur. De route is onzeker. Voor vrijdag 13.00–17.00 moet ik woensdag voor twaalf uur reageren. Voor gewone wijzigingen geldt woensdag 16.00.',
    ],
    'Wie heeft een sleutel? Vergelijk de termijn voor wijzigingen met het aanbod van Sara.',
  ),
  build: task(
    'Maak “Wanneer komt de monteur?” indirect met “Kunt u mij vertellen …”.',
    ['Kunt u mij vertellen wanneer de monteur komt?'],
    'Zet het werkwoord achteraan in de indirecte vraag.',
  ),
  personal:
    'Vul toen of als in bij “Elke keer … ik belde” en “… ik gisteren belde”. Leg uit waarom “De monteur komt donderdag om acht uur” riskant is.',
  exchange:
    'Woensdag 11.30. Vorige week was je op je werk. Donderdag ben je weg. Vrijdag ben je vanaf 13.00 thuis. Bel de planner, geef de melding door, doe een voorstel en controleer de werkbon.',
  write:
    'Schrijf Sara 70–100 woorden. Vermeld melding, oude en gewenste afspraak, toegang en wat zij nog moet bevestigen. Laat iemand de werkbon invullen en verbeter je mail.',
  models: [
    'Beste Sara, dank voor uw telefoontje over melding 482. Donderdag tussen acht en twaalf kan ik helaas geen toegang regelen. Zoals besproken wil ik de afspraak graag verplaatsen naar vrijdag tussen 13.00 en 17.00 uur. Ik ben dan zelf thuis en doe de deur open. Eerder lukt helaas niet. Wilt u per e-mail bevestigen dat de afspraak voor donderdag vervalt en dat de monteur vrijdagmiddag komt? Met vriendelijke groet, Noor Smit',
    'Wilt u laten weten of u de wijziging hebt doorgekregen?',
  ],
  rubric: [
    'Melding en oude afspraak zijn duidelijk',
    'Het hele tijdvak is gedekt',
    'Geen vast tijdstip beloofd en bevestiging gevraagd',
  ],
  transfer:
    'Een schilder komt dinsdag tussen 9 en 12 uur. Je vertrekt om 11 uur. Jo heeft een sleutel en kan vanaf 10 uur. Schrijf de overdracht en vraag om bevestiging.',
  reviewPrompts: [
    'Vraag beleefd naar de route.',
    'Vertel je buurman of hij thuis moet blijven.',
    'Bevestig wie een pakket kan aannemen.',
    'Leg een tijdvak uit aan een nieuwe bewoner.',
  ],
});
