// LSAT · Logical Reasoning · conditional logic drills: if, only if, unless, contrapositives and chains.
// Templated so every seed gives a new pair of everyday statements (all original, fibub).
import { int, choose, sample, shuffle5, cap, place } from './_util.js';
const F = { section: 'lr' };
const Q = 'If the statements above are true, which one of the following must also be true?';
const it = (id, level, sub, arg, options, answer, sol, trap) => place({ id, type: 'mcq', marks: 1, level, exams: ['lsat'], sub, facets: { ...F, qtype: sub === 'translate' ? 'conditional' : 'must-be-true' }, format: 'single', q: `<p>${arg}</p><p>${Q}</p>`, options, answer, sol, trap });

// Each statement with its natural negation.
const S = [
  ['the library is open', 'the library is not open'], ['Priya joins the debate team', 'Priya does not join the debate team'],
  ['the bridge is repaired', 'the bridge is not repaired'], ['the council approves the park', 'the council does not approve the park'],
  ['the shipment arrives on Monday', 'the shipment does not arrive on Monday'], ['Omar takes the train', 'Omar does not take the train'],
  ['the orchestra performs the symphony', 'the orchestra does not perform the symphony'], ['the store offers a discount', 'the store does not offer a discount'],
  ['the river floods', 'the river does not flood'], ['the senator votes for the bill', 'the senator does not vote for the bill'],
  ['the lab receives funding', 'the lab does not receive funding'], ['the festival is held outdoors', 'the festival is not held outdoors'],
  ['Lena is promoted', 'Lena is not promoted'], ['the museum extends its hours', 'the museum does not extend its hours'],
  ['the contract is signed', 'the contract is not signed'], ['the school adds a robotics class', 'the school does not add a robotics class'],
  ['the trial is delayed', 'the trial is not delayed'], ['the farm grows barley', 'the farm does not grow barley'],
  ['the mayor attends the opening', 'the mayor does not attend the opening'], ['the software update is released', 'the software update is not released'],
  ['the restaurant hires a new chef', 'the restaurant does not hire a new chef'], ['the witness testifies', 'the witness does not testify'],
  ['the hospital opens a new wing', 'the hospital does not open a new wing'], ['the team wins the semifinal', 'the team does not win the semifinal'],
  ['the tenants renew the lease', 'the tenants do not renew the lease'], ['the airport adds a night flight', 'the airport does not add a night flight'],
  ['the novel is translated', 'the novel is not translated'], ['the factory reduces its emissions', 'the factory does not reduce its emissions'],
  ['Kofi studies law', 'Kofi does not study law'], ['the garden is watered', 'the garden is not watered'],
];
const IF = (a, b) => `If ${a}, then ${b}.`;

// Ways to say "P → Q" in English.
const FORMS = [
  (P, Q) => `If ${P[0]}, then ${Q[0]}.`,
  (P, Q) => `${cap(P[0])} only if ${Q[0]}.`,
  (P, Q) => `${cap(Q[0])} if ${P[0]}.`,
  (P, Q) => `Unless ${Q[0]}, ${P[1]}.`,
  (P, Q) => `Whenever ${P[0]}, ${Q[0]}.`,
  (P, Q) => `Only if ${Q[0]} will it be the case that ${P[0]}.`,
];
const FORM_NOTE = [
  '"If P, then Q" is already in standard form.',
  '"P only if Q" means Q is necessary for P: if P, then Q. "Only if" introduces the necessary condition.',
  '"Q if P" means if P, then Q. Plain "if" introduces the sufficient condition, wherever it sits in the sentence.',
  '"Unless Q, not P" means: if not Q, then not P, which is the same as if P, then Q. A quick rule: "unless" means "if not".',
  '"Whenever P, Q" means every time P happens, Q happens: if P, then Q.',
  '"Only if Q, P" puts the necessary condition first: Q must happen for P to happen, so if P, then Q.',
];

export default {
  topic: 'conditional-logic',
  gens: [
    { id: 'lsat-cl-g01', type: 'mcq', marks: 1, level: 2, exams: ['lsat'], sub: 'contrapositive', facets: { ...F, qtype: 'must-be-true' }, format: 'single',
      make(r) {
        const [P, Q] = sample(r, S, 2), k = int(r, 0, FORMS.length - 1);
        const right = IF(Q[1], P[1]);
        const o = shuffle5(r, right, [IF(Q[0], P[0]), IF(P[1], Q[1]), IF(P[1], Q[0]), IF(Q[1], P[0]), IF(P[0], Q[1])]);
        return { q: `<p>${FORMS[k](P, Q)}</p><p>If the statement above is true, which one of the following must also be true?</p>`, ...o,
          sol: `<p>${FORM_NOTE[k]} So the rule is: ${P[0]} → ${Q[0]}.</p><p>The only statement that always follows is the <b>contrapositive</b>: reverse the order and negate both parts. ${cap(Q[1])} → ${P[1]}.</p><p>The <i>converse</i> (if ${Q[0]}, then ${P[0]}) and the <i>inverse</i> (if ${P[1]}, then ${Q[1]}) are the two classic traps: neither has to be true.</p>`,
          trap: 'Choosing the converse (just reversing) or the inverse (just negating).' };
      } },
    { id: 'lsat-cl-g02', type: 'mcq', marks: 1, level: 2, exams: ['lsat'], sub: 'what follows from a fact', facets: { ...F, qtype: 'must-be-true' }, format: 'single',
      make(r) {
        const [P, Q] = sample(r, S, 2), k = int(r, 0, FORMS.length - 1), fact = choose(r, ['P', 'notQ', 'Q', 'notP']);
        const given = { P: P[0], notQ: Q[1], Q: Q[0], notP: P[1] }[fact];
        const nothing = 'Nothing more can be concluded about either statement.';
        const right = fact === 'P' ? cap(Q[0]) + '.' : fact === 'notQ' ? cap(P[1]) + '.' : nothing;
        const o = shuffle5(r, right, [cap(Q[0]) + '.', cap(P[1]) + '.', cap(P[0]) + '.', cap(Q[1]) + '.', nothing]);
        return { q: `<p>${FORMS[k](P, Q)} In fact, ${given}.</p><p>Which one of the following must be true?</p>`, ...o,
          sol: `<p>${FORM_NOTE[k]} The rule is ${P[0]} → ${Q[0]}.</p><p>${fact === 'P' ? `The sufficient condition happened, so the necessary one must too: <b>${Q[0]}</b>.`
            : fact === 'notQ' ? `The necessary condition failed, so the sufficient one cannot have happened (the contrapositive): <b>${P[1]}</b>.`
              : fact === 'Q' ? `Knowing the necessary condition happened tells us nothing about the sufficient one. Concluding "${P[0]}" would be the converse error. <b>Nothing follows.</b>`
                : `Knowing the sufficient condition did not happen tells us nothing about the necessary one. Concluding "${Q[1]}" would be the inverse error. <b>Nothing follows.</b>`}</p>`,
          trap: 'Affirming the necessary condition or denying the sufficient one, and thinking something follows.' };
      } },
    { id: 'lsat-cl-g03', type: 'mcq', marks: 1, level: 3, exams: ['lsat'], sub: 'chains', facets: { ...F, qtype: 'must-be-true' }, format: 'single',
      make(r) {
        const [A, B, C] = sample(r, S, 3), fact = choose(r, ['A', 'notC']);
        const right = fact === 'A' ? cap(C[0]) + '.' : cap(A[1]) + '.';
        const o = shuffle5(r, right, [cap(C[0]) + '.', cap(A[1]) + '.', cap(A[0]) + '.', cap(C[1]) + '.', cap(B[1]) + '.', cap(B[0]) + '.']);
        return { q: `<p>If ${A[0]}, then ${B[0]}. Also, ${B[0]} only if ${C[0]}. As it turns out, ${fact === 'A' ? A[0] : C[1]}.</p><p>Which one of the following must be true?</p>`, ...o,
          sol: `<p>Link the rules into a chain: ${A[0]} → ${B[0]} → ${C[0]}.</p><p>${fact === 'A' ? `Starting at the front, every link fires: ${A[0]}, so ${B[0]}, so <b>${C[0]}</b>.` : `Starting from the end with a "no": ${C[1]}, so ${B[1]}, so <b>${A[1]}</b> (the contrapositive of the whole chain).`}</p>`,
          trap: 'Running the chain backwards from a "yes" at the end.' };
      } },
    { id: 'lsat-cl-g04', type: 'mcq', marks: 1, level: 3, exams: ['lsat'], sub: 'translate', facets: { ...F, qtype: 'conditional' }, format: 'single',
      make(r) {
        const [P, Q] = sample(r, S, 2), k = int(r, 1, FORMS.length - 1);
        const right = IF(P[0], Q[0]);
        const o = shuffle5(r, right, [IF(Q[0], P[0]), IF(P[1], Q[1]), IF(Q[1], P[0]), IF(P[0], Q[1]), IF(P[1], Q[0])]);
        return { q: `<p>${FORMS[k](P, Q)}</p><p>Which one of the following expresses the same rule?</p>`, ...o,
          sol: `<p>${FORM_NOTE[k]}</p><p>So the rule is <b>${right}</b> (Its contrapositive, "${IF(Q[1], P[1])}", says the same thing, but it is not among the options in that form.)</p>` };
      } },
  ],
  items: [
    it('lsat-cl-001', 2, 'only if', `Rosa will attend Thursday’s meeting only if the report is finished. The report is not finished.`,
      [`Rosa will not attend Thursday’s meeting.`, `Rosa will attend Thursday’s meeting.`, `The report will be finished by Thursday.`, `Rosa wants to avoid the meeting.`, `The meeting will be cancelled.`], 0,
      `<p>“Rosa attends only if the report is finished” means: if Rosa attends, the report is finished. The report is not finished, so (contrapositive) Rosa does not attend. {B} runs against that. {C}, {D} and {E} add things we are not told.</p>`),
    it('lsat-cl-002', 2, 'unless', `Unless it snows, the school will open on Monday. The school did not open on Monday.`,
      [`It snowed.`, `It did not snow.`, `The school will open on Tuesday.`, `Most of the teachers were absent.`, `The school opens every Monday.`], 0,
      `<p>“Unless it snows, the school opens” means: if it does not snow, the school opens. The school did not open, so (contrapositive) it must have snowed. {B} is the opposite. The rest are not supported.</p>`,
      `Treating “unless” as if it meant “only if”.`),
    it('lsat-cl-003', 3, 'chains', `If the grant is approved, the laboratory will hire an assistant. The laboratory will hire an assistant only if its budget is raised. The laboratory’s budget was not raised.`,
      [`The grant was not approved.`, `The laboratory did not hire an assistant, but the grant was approved.`, `The grant was approved.`, `The laboratory will hire an assistant next year.`, `The grant was refused because the budget was not raised.`], 0,
      `<p>Chain: grant approved → assistant hired → budget raised. The budget was not raised, so by the contrapositive, no assistant was hired, and so the grant was not approved. {B} contradicts the chain, {C} is the opposite, {D} is unsupported and {E} adds a reason not stated.</p>`),
    it('lsat-cl-004', 3, 'translate', `Nobody gets a refund unless they have their receipt. Ahmad got a refund.`,
      [`Ahmad had his receipt.`, `Ahmad did not have his receipt.`, `Everyone who has a receipt gets a refund.`, `Ahmad returned something that was faulty.`, `Ahmad was not the only person to get a refund.`], 0,
      `<p>“Nobody gets a refund unless they have a receipt” means: refund → receipt. Ahmad got a refund, so he had his receipt. {C} reverses the rule: having a receipt is necessary, not sufficient. {B} contradicts it. {D} and {E} are not stated.</p>`),
    it('lsat-cl-005', 3, 'chains', `Only students who passed the entry test may join the advanced class. Everyone in the advanced class is given a locker. Dev has no locker.`,
      [`Dev is not in the advanced class.`, `Dev did not pass the entry test.`, `Dev has not applied to the advanced class.`, `Every student who passed the entry test is in the advanced class.`, `Students without lockers cannot pass the entry test.`], 0,
      `<p>Advanced class → locker. Dev has no locker, so Dev is not in the advanced class. That does not tell us that he failed the test, since passing the test is necessary for joining, not sufficient ({B}). {D} reverses the first statement, and {C} and {E} are unsupported.</p>`,
      `Treating a necessary condition as if it were a sufficient one.`),
    it('lsat-cl-006', 4, 'only if', `The festival is held outdoors only if neither rain nor strong wind is forecast. The festival was held outdoors.`,
      [`No rain was forecast.`, `The weather was sunny during the festival.`, `Strong wind was forecast but no rain.`, `Either rain or strong wind was forecast.`, `The festival will be held outdoors next year.`], 0,
      `<p>Outdoors → no rain forecast and no strong wind forecast. The festival was outdoors, so no rain was forecast (and no wind either). {C} and {D} contradict this. {B} is about the actual weather, which can differ from the forecast.</p>`),
    it('lsat-cl-007', 4, 'chains', `If Kofi studies law, he will move to the capital. If he moves to the capital, he will sell his car or his apartment. Kofi has kept his car.`,
      [`If Kofi studies law, he will sell his apartment.`, `Kofi will sell his apartment.`, `Kofi will not study law.`, `Kofi will not move to the capital.`, `If Kofi sells his apartment, he will study law.`], 0,
      `<p>Chain: law → capital → sells car or apartment. If he keeps the car, the second statement leaves the apartment, so if he studies law, he will sell his apartment. {B} treats it as certain, but he may not study law at all. {C} and {D} deny the front of the chain without grounds. {E} reverses it.</p>`),
    it('lsat-cl-008', 4, 'chains', `The gallery opens on Sunday only if the shipment arrives by Friday. The gallery opens on Sunday if the curator is present.`,
      [`If the curator is present, the shipment arrives by Friday.`, `If the shipment arrives by Friday, the curator is present.`, `The curator is present.`, `If the gallery opens on Sunday, the curator is present.`, `If the curator is absent, the shipment does not arrive by Friday.`], 0,
      `<p>Curator present → gallery opens → shipment arrived. So the curator being present guarantees that the shipment arrived by Friday. {B} and {D} reverse arrows, {E} denies the front and the back, and {C} is not given.</p>`),
    it('lsat-cl-009', 3, 'or', `Nia will travel by either the early train or the late bus. If she takes the late bus, she will miss dinner. She did not miss dinner.`,
      [`Nia took the early train.`, `Nia took the late bus.`, `Nia ate dinner at home.`, `Nia took both the train and the bus.`, `The early train was on time.`], 0,
      `<p>Late bus → miss dinner. No missed dinner, so no late bus. She travels by the train or the bus, so she took the early train. {B} is the opposite. {C}, {D} and {E} are not supported.</p>`),
    it('lsat-cl-010', 5, 'and', `The park will be built if both the budget committee and the planning committee approve it. The park was not built.`,
      [`At least one of the two committees did not approve the park.`, `Neither committee approved the park.`, `The budget committee did not approve the park.`, `The planning committee approved the park, but the budget committee did not.`, `The park will be built next year.`], 0,
      `<p>Both approve → built. Not built, so it is not the case that both approved: at least one did not. We cannot say which, and we cannot say both refused. {B}, {C} and {D} each say more than that. {E} is a prediction.</p>`,
      `Going from “not both” to “neither”.`),
    it('lsat-cl-011', 5, 'unless', `Unless the contract is signed or the deposit is paid, the flat will be let to another tenant. The flat was not let to another tenant.`,
      [`The contract was signed or the deposit was paid, or both.`, `The contract was signed and the deposit was paid.`, `The contract was signed.`, `The deposit was paid.`, `Neither the contract was signed nor the deposit paid.`], 0,
      `<p>“Unless X or Y, the flat is let” means: if neither X nor Y, then the flat is let. The flat was not let, so it is not true that neither happened: at least one happened. {B}, {C} and {D} are stronger than the facts allow. {E} contradicts the rule.</p>`,
      `Reading “X or Y” as “both”.`),
    it('lsat-cl-012', 4, 'chains', `Ahmed will join the trip only if Beatriz joins. Beatriz will join if Carlos joins. Beatriz did not join the trip.`,
      [`Neither Ahmed nor Carlos joined the trip.`, `Carlos joined, but Ahmed did not.`, `Ahmed joined, but Carlos did not.`, `Ahmed did not join, but we cannot tell about Carlos.`, `Both Ahmed and Carlos joined the trip.`], 0,
      `<p>Ahmed → Beatriz, and Carlos → Beatriz. Beatriz did not join, so by contrapositive neither Ahmed nor Carlos did. {B}, {C} and {E} each contradict a contrapositive, and {D} understates what follows.</p>`),
    it('lsat-cl-013', 2, 'only if', `Mina will go to the beach only if the sun is out. Mina went to the beach.`,
      [`The sun was out.`, `The sun was out all day.`, `Mina went because the sun was out.`, `Mina will go to the beach whenever the sun is out.`, `Mina went to the beach with friends.`], 0,
      `<p>Beach → sun. Mina went, so the sun was out. {D} reverses the statement. {B}, {C} and {E} say more than is given.</p>`, `Reversing “only if”.`),
    it('lsat-cl-014', 2, 'unless', `The match will be played unless the pitch is flooded. The match was not played.`,
      [`The pitch was flooded.`, `The pitch was dry.`, `The match was cancelled by the referee.`, `The match will be played next week.`, `Rain fell during the night.`], 0,
      `<p>Not flooded → played. Not played, so the pitch was flooded. {B} is the opposite. The rest are not stated.</p>`),
    it('lsat-cl-015', 3, 'chains', `If the server crashes, the website goes offline. If the website goes offline, the shop loses sales. The shop did not lose sales.`,
      [`The server did not crash.`, `The server crashed, but the website stayed online.`, `The website went offline.`, `The shop made more sales than before.`, `The website crashed only because of the server.`], 0,
      `<p>Crash → offline → lost sales. No lost sales, so the website did not go offline, so the server did not crash. {B} and {C} contradict this. {D} and {E} are not stated.</p>`),
    it('lsat-cl-016', 3, 'translate', `Only members may borrow tools from the workshop. Efua borrowed tools from the workshop.`,
      [`Efua is a member.`, `Efua is not a member.`, `Every member borrows tools.`, `Efua borrowed a drill.`, `Non-members cannot enter the workshop.`], 0,
      `<p>“Only members may borrow” means borrow → member. Efua borrowed, so she is a member. {C} reverses the rule. {B} contradicts it. {D} and {E} are not stated.</p>`),
    it('lsat-cl-017', 3, 'or', `Either Tariq or Selma will present the report. If Selma presents it, the meeting will start late. The meeting did not start late.`,
      [`Tariq presented the report.`, `Selma presented the report.`, `Neither presented the report.`, `Both presented the report.`, `The meeting was cancelled.`], 0,
      `<p>Selma → late start. No late start, so Selma did not present, so Tariq did. {B} is the opposite. The others contradict or go beyond the statements.</p>`),
    it('lsat-cl-018', 4, 'only if', `A student can graduate only if she has completed both the thesis and the internship. Yuki graduated.`,
      [`Yuki completed the thesis and the internship.`, `Yuki completed the thesis but may not have completed the internship.`, `Anyone who completed both the thesis and the internship graduated.`, `Yuki completed the internship but may not have completed the thesis.`, `Yuki graduated with honours.`], 0,
      `<p>Graduate → thesis and internship. Yuki graduated, so she did both. {B} and {D} understate. {C} reverses the rule. {E} is not stated.</p>`),
    it('lsat-cl-019', 4, 'unless', `Unless Kofi finishes the report, the team will miss the deadline, and the team will not miss the deadline if Rosa helps. The team did not miss the deadline, and Rosa did not help.`,
      [`Kofi finished the report.`, `Kofi did not finish the report.`, `Rosa helped Kofi with the report.`, `The team would have missed the deadline if Kofi had not helped.`, `Nobody finished the report.`], 0,
      `<p>Not Kofi → missed deadline; the contrapositive says no missed deadline → Kofi finished. {A} follows. Rosa’s help is irrelevant to this inference (she did not help). The rest are not supported.</p>`),
    it('lsat-cl-020', 4, 'chains', `If the museum buys the painting, the council will raise the entry fee. The council will raise the entry fee only if visitor numbers have risen. Visitor numbers have not risen.`,
      [`The museum did not buy the painting.`, `The museum bought the painting, but the council did not raise the fee.`, `The council raised the entry fee.`, `Visitor numbers will rise next year.`, `The painting was too expensive.`], 0,
      `<p>Buy → fee raised → visitors up. Visitors not up, so no fee increase, so no purchase. {B} contradicts the first statement. {C}, {D} and {E} are not supported.</p>`),
    it('lsat-cl-021', 3, 'and', `The festival will go ahead if both the weather is fine and the permit is approved. The festival did not go ahead, but the permit was approved.`,
      [`The weather was not fine.`, `The weather was fine, but the festival was cancelled by the organisers.`, `The permit was withdrawn.`, `The weather was fine.`, `Nobody wanted the festival.`], 0,
      `<p>Not both → at least one failed. The permit was approved, so the weather was not fine. {B}, {C}, {D} and {E} do not follow.</p>`),
    it('lsat-cl-022', 5, 'or', `If Ola joins the club, then either Pia or Quinn will leave it. Pia will leave only if the president resigns. The president will not resign, and Ola joined the club.`,
      [`Quinn will leave the club.`, `Pia will leave the club.`, `Both Pia and Quinn will leave.`, `Neither Pia nor Quinn will leave.`, `The club will close.`], 0,
      `<p>Ola joined, so Pia or Quinn leaves. Pia leaves only if the president resigns, and he will not, so Pia stays. So Quinn leaves. {B}, {C} and {D} contradict this. {E} is not stated.</p>`),
    it('lsat-cl-023', 5, 'and', `Unless both the lights and the heating are on, the hall cannot be used. The hall was used.`,
      [`The lights and the heating were both on.`, `Only the lights were on.`, `Only the heating was on.`, `Either the lights or the heating was on.`, `The hall was used because it was warm.`], 0,
      `<p>Not (lights and heating) → cannot be used. The hall was used, so both were on. {B}, {C} and {D} are weaker or contradict this. {E} adds a reason.</p>`, `Reading “unless both” as “unless either”.`),
    it('lsat-cl-024', 5, 'chains', `Every athlete who qualifies for the final has trained for a year. Nobody who has trained for a year is allowed to enter the junior event. Sunil is in the junior event.`,
      [`Sunil has not qualified for the final.`, `Sunil has not trained for a year, but may have qualified for the final.`, `Sunil trained for a year.`, `Sunil is the best junior athlete.`, `Every junior athlete is allowed to enter the final.`], 0,
      `<p>Final → trained a year; trained a year → not junior. Sunil is in the junior event, so he has not trained a year, so he has not qualified for the final. {B} is wrong because he cannot have qualified. {C} contradicts the second statement. The rest are unsupported.</p>`),
  ],
};
