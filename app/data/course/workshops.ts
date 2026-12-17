interface Workshop {
  slug: string;
  after: string;
  task: string;
  elective: boolean;
}

// The original workshop routes remain usable for existing saves.
export const workshops: Workshop[] = `
formeel-vs-informeel|b2-30|Convert a chat correction into a short request to an external partner.
toekomst-speculeren|b2-05|Write a briefing with one forecast and one confirmed fact.
sociale-nuances|b2-28|Check whether a colleague's remark is reassurance or a request for change.
dutch-workplace|b2-08|Invite a participant who has yet to comment and summarise their objection.
logical-flow|b2-20|Connect a revised claim to the evidence that supports it.
synthesizing-dutch|b2-44|Combine two claims while preserving source and population.
sentence-morphing-agility|b2-21|Restate a technical notice for a customer waiting for a service.
the-art-of-persuasion|b2-33|Write a reply to the strongest objection to a street-use proposal.
advanced-paraphrasing|b2-34|Check an opposing speaker's argument before giving the floor back.
linguistic-register|b2-30|Rewrite a comment for a colleague and for a supervisor.
zelfcorrectie|b2-45|Repair an overclaim aloud after a listener challenges the data.
omschrijving-en-flexibiliteit|b2-41|Explain an unfamiliar rule without using the technical label.
precision-and-nuance|b2-20|Qualify a claim after learning that the sample covered only weekdays.
de-ziel-van-het-nederlands|b2-31|Check the meaning of an unfamiliar expression in its speaker's context.
native-mirroring-challenge|b2-32|Repeat a brief position with clear focal stress and ask what the listener understood.
professionele-precisie|b2-10|Turn a vague intention into an action with an owner and deadline.
reading-between-the-lines|b2-27|Test two credible readings of a remark with one clarification question.
the-art-of-understatement|b2-28|Explain the effect behind an understated complaint without escalating the tone.
the-art-of-logical-flow|b2-19|Reorder a presentation so the risk follows the proposal it modifies.
het-woordje-er|b2-06|Report how many options are available and how many still need approval.
formeel-nederlands-en-nominalisatie|b2-25|Rewrite an instruction that hides the person who has to act.
de-lijdende-vorm|b2-23|Identify when the responsible party is known and make that party explicit.
hypothetische-scenario-s|b2-14|Test a revised schedule if a mandatory day moves.
betrekkelijke-bijzinnen|b2-17|Specify which respondents are covered by each source.
om-te-infinitief|b2-18|Explain why the slide distinguishes counts from shares.
dubbele-infinitief-ipp|b2-24|Explain what a team should have checked before issuing a reply.
toegevende-verbanden-contrast|b2-35|Acknowledge the strongest counterargument and then defend a revision.
deelwoordconstructies-gerundivum|b2-21|Expand a compact notice into plain Dutch for a waiting customer.
correlatieve-voegwoorden-balans|b2-38|Compare two figures using the same denominator.
voorwaardelijke-beperkende-verbanden|b2-39|Write a budget recommendation with one explicit condition.
oorzaak-gevolg-doel|b2-20|Distinguish why something happened from what happened afterwards.
scheidbare-onscheidbare-werkwoorden|b2-06|Identify what has been uploaded, checked and approved in a project update.
middenveld-syntaxis-tmp|b2-10|Write how, when and where one action will take place.
vaste-voorzetsels-regimes|b2-23|Explain which party is responsible for a specified step.
pronominale-adverbia-splitsing|b2-08|Answer an objection while making the referent of er clear.
aspectuele-werkwoorden-duurconstructies|b2-06|Distinguish an ongoing test, a planned test and a completed test.
modale-partikels-schakering|b2-30|Compare a softer oral request with an explicit written action.
topicalisatie-en-focus|b2-09|Bring a disputed condition to the front of a spoken turn.
piraten-en-maritieme-zeevaart|b2-31|Summarise how a speaker distinguishes an authorised privateer from a pirate.|elective
totaalvoetbal-en-johan-cruijff|b2-32|Explain a football concept in ordinary Dutch to a listener who does not follow football.|elective
`
  .trim()
  .split('\n')
  .map((row) => {
    const [slug, after, task, elective] = row.split('|');
    return { slug: slug!, after: after!, task: task!, elective: elective === 'elective' };
  });
