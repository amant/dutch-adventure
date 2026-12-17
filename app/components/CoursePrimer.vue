<script setup lang="ts">
const sounds = {
  track: [
    'A: aa, bee, cee, dee, ee, ef, gee, haa, ie, jee, kaa, el, em, en, oo, pee, kuu, er, es, tee, uu, vee, wee, iks, i-grec, zet.',
    'A: man, maan. bed, beet. bom, boom. vis, vies. bus, buur.',
    'A: boek, neus, huis, ijs, trein, koud, blauw, graag, school.',
    'A: Mijn naam is Kim. Met een em. Hoe spel je jouw naam?',
  ].join('\n'),
};
</script>

<template>
  <details class="paper">
    <summary>Sound and letter primer</summary>
    <p>
      Use this before A1 01 if you are new to Dutch sounds. If reading the Latin alphabet is new to
      you, listen and point to each letter with a partner before writing. Practise with a fictional
      name.
    </p>
    <ol>
      <li>
        <span lang="nl">A B C D E F G H I J K L M N O P Q R S T U V W X Y Z</span>. Point to each
        letter as you hear it. Ask someone to spell a name and read it back.
      </li>
      <li>
        Compare <span lang="nl">man/maan, bed/beet, bom/boom, vis/vies, bus/buur</span>. Listen
        first. Say each pair and let a partner point to what they heard.
      </li>
      <li>
        Round your lips for <span lang="nl">oe</span> in <span lang="nl">boek</span> and
        <span lang="nl">eu</span> in <span lang="nl">neus</span>. Glide in
        <span lang="nl">ui</span> in <span lang="nl">huis</span>. Hear the shared sounds in
        <span lang="nl">ijs/trein</span> and <span lang="nl">koud/blauw</span>.
      </li>
      <li>
        Compare <span lang="nl">graag</span> and <span lang="nl">school</span>. Tap the strongest
        syllable in <span lang="nl">kun je het herhalen?</span> Practise asking back and correcting
        the last letter.
      </li>
    </ol>
    <PilotAudio :lesson="sounds" />
    <PilotRecorder />
  </details>
</template>
