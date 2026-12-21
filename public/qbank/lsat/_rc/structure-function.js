// LSAT RC passages for rc-structure-function.js, bundled into one file (one request, fewer deploy files). Originals written for fibub.
import { rc } from './h.js';

// ---- sf-default-pensions ----
export const sf_default_pensions = (() => {
// LSAT RC passage (social science): defaults and retirement saving. Original, written for fibub.
const it = rc('p2');
return {
  group: 'p2',
  passage: { title: 'Passage: the power of the default option', passage: `<p>Standard economic theory assumes that people choose the option that best serves their interests, given what they know. On this assumption, the way a choice is presented should matter little: whether a retirement savings plan requires employees to sign up or enrols them automatically unless they decline, an employee who wants to save will save and one who does not will not. The default, the outcome that occurs if a person does nothing, should be a mere formality.</p>
<p>Evidence from workplace pension plans contradicts this prediction sharply. When some employers switched from requiring workers to opt in to enrolling them automatically, with the freedom to opt out at any time, participation among new employees rose dramatically, in some studies from well under half to more than four in five. Nothing about the plans’ costs or benefits had changed. Only the default had.</p>
<p>Several explanations have been offered. Choosing a savings rate and investment mix takes effort and can be confusing, and people tend to postpone tasks whose rewards lie far in the future. A default also carries an implied recommendation: employees may reason that the employer chose it because it suits most people. And for many people, simply staying with the status quo feels safer than making an active change.</p>
<p>The finding has been widely embraced by policymakers, and automatic enrolment has spread in several countries. But it has a less comfortable side. The same inertia that keeps employees enrolled also keeps them at whatever contribution rate and investment the default specifies. In some early programmes, the default rate was low, and many workers who would have chosen to save more on their own stayed at the low figure for years. A default, in other words, does not merely nudge people toward saving; it shapes how much they save and where the money goes. Designing one is therefore not a neutral administrative task but a decision with large consequences for people who may never notice it was made.</p>
<p>This does not argue against defaults, which are unavoidable: every plan must specify what happens to those who do nothing. It argues for choosing them with the same care as any other policy, and for revisiting them as evidence accumulates.</p>` },
  items: [
    it('lsat-rsf-201', 3, 'function of a paragraph', 'The first paragraph functions primarily to',
      ['state a theoretical prediction that the rest of the passage shows to be mistaken in an important case', 'present the author’s main conclusion', 'describe the results of studies of pension plans', 'explain why defaults are unavoidable', 'argue that employees should be required to opt in'],
      '<p>P1 sets out standard theory’s prediction that defaults "should be a mere formality"; P2 says the evidence "contradicts this prediction sharply". {A}.</p>'),
    it('lsat-rsf-202', 3, 'function', 'The sentence "Only the default had." serves mainly to',
      ['emphasise that the rise in participation cannot be explained by changes in the plans’ costs or benefits', 'suggest that employers changed the plans’ benefits', 'introduce an objection to automatic enrolment', 'show that participation fell after the change', 'summarise the explanations given in the third paragraph'],
      '<p>It follows "Nothing about the plans’ costs or benefits had changed", isolating the default as the cause. {A}.</p>'),
    it('lsat-rsf-203', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A prediction is stated, evidence against it is given, explanations are offered, a drawback is noted, and a recommendation follows.', 'Two policies are compared and the first is found superior.', 'A problem is described and several solutions are rejected.', 'A theory is defended against a series of objections.', 'A historical narrative is followed by a prediction about future policy.'],
      '<p>P1 prediction; P2 evidence; P3 explanations; P4 the "less comfortable side"; P5 recommendation. {A}.</p>'),
    it('lsat-rsf-204', 4, 'detail', 'Which one of the following is NOT offered in the passage as an explanation of the effect of defaults?',
      ['Employees distrust their employers’ recommendations.', 'Choosing a savings plan takes effort and can be confusing.', 'People postpone tasks whose rewards are far in the future.', 'A default carries an implied recommendation.', 'Staying with the status quo feels safer.'],
      '<p>Paragraph 3 gives the other four. {A} is the opposite of the implied-recommendation explanation, which assumes employees trust the employer’s choice.</p>', 'Not noticing the EXCEPT/NOT wording.'),
    it('lsat-rsf-205', 5, 'function', 'The author mentions early programmes with a low default rate primarily in order to',
      ['illustrate how inertia can hold people at a default that is worse than what they would have chosen', 'show that automatic enrolment does not raise participation', 'argue that defaults should be abolished', 'explain why standard economic theory is correct', 'suggest that employees prefer low contribution rates'],
      '<p>The example shows many workers "who would have chosen to save more on their own stayed at the low figure for years", the "less comfortable side". {A}. {C} is denied in the last paragraph.</p>'),
    it('lsat-rsf-206', 5, 'inference', 'The author would most likely agree with which one of the following?',
      ['The people who design a default bear responsibility for its effects on those who never actively choose.', 'Automatic enrolment should be replaced by required opt-in.', 'Most employees carefully review their default contribution rate.', 'The choice of default rarely matters once employees are enrolled.', 'Policymakers have been too slow to adopt automatic enrolment.'],
      '<p>Designing a default "is not a neutral administrative task but a decision with large consequences for people who may never notice it was made". {A}.</p>'),
  ],
};
})();

// ---- sf-rock-art ----
export const sf_rock_art = (() => {
// LSAT RC passage (natural science and archaeology): dating rock paintings. Original, written for fibub.
const it = rc('p3');
return {
  group: 'p3',
  passage: { title: 'Passage: how old is a painting on stone?', passage: `<p>Paintings on the walls of caves and rock shelters are among the oldest surviving works of human art, but determining their age has proved stubbornly difficult. Many were made with mineral pigments such as red ochre, which contain no carbon and so cannot be dated by the radiocarbon method that archaeologists use for bone, charcoal and wood. For a long time, the ages assigned to such paintings rested largely on style: images that resembled others of known age were assumed to be roughly contemporary with them.</p>
<p>Stylistic dating has obvious weaknesses. Styles can persist for long periods or be revived, and two images that look alike to modern eyes may have been made thousands of years apart. A more direct approach became possible when researchers began to exploit thin mineral crusts that form over some paintings as water seeps across the rock. These crusts, made largely of calcite, contain tiny amounts of uranium, which decays at a known rate into thorium. Because the crust starts with almost no thorium, the ratio of the two elements indicates how long ago the crust formed.</p>
<p>The method has an important limitation that its results must be read with: it dates the crust, not the paint. Since a crust can form only on top of a painting that already exists, its age gives a minimum age for the painting beneath it. The painting could be much older; the method cannot say by how much. A further complication is that water can wash uranium out of a crust after it forms, which would make the crust appear older than it is. Researchers try to guard against this by sampling several layers of a crust, expecting the ages to increase steadily from the outer layers to the inner ones; a sequence that does not do so suggests the crust has been disturbed.</p>
<p>Applied carefully, the method has produced surprising results. Some paintings once assumed, on stylistic grounds, to be relatively recent have proved to lie beneath crusts many tens of thousands of years old. These findings have unsettled the view that sophisticated cave art arose first in one region and spread outward. They suggest instead that the practice of painting on stone may be older and more widespread than was once believed, though, given the method’s limits, how much older remains an open question.</p>` },
  items: [
    it('lsat-rsf-301', 3, 'function of a paragraph', 'The third paragraph functions primarily to',
      ['explain the limits of the dating method and how researchers try to reduce one source of error', 'describe the chemistry of red ochre', 'present the surprising results of the method', 'argue that stylistic dating should be preferred', 'introduce the radiocarbon method'],
      '<p>P3: the method dates the crust, not the paint (a minimum age), and uranium can wash out, which multi-layer sampling checks. {A}. Results come in P4.</p>'),
    it('lsat-rsf-302', 3, 'detail', 'According to the passage, mineral pigments such as red ochre cannot be dated by radiocarbon because they',
      ['contain no carbon', 'are covered by crusts', 'contain uranium', 'were applied too recently', 'wash away in water'],
      '<p>Paragraph 1: they "contain no carbon and so cannot be dated by the radiocarbon method". {A}.</p>'),
    it('lsat-rsf-303', 4, 'inference', 'If a crust over a painting is dated to 40,000 years ago, which one of the following can be concluded from the passage?',
      ['The painting is at least about 40,000 years old, assuming the crust has not been disturbed.', 'The painting is exactly 40,000 years old.', 'The painting is less than 40,000 years old.', 'The painting was made with charcoal.', 'The painting’s style must be very old.'],
      '<p>A crust "can form only on top of a painting that already exists", so its age is a minimum. {A}. The painting "could be much older", so {B} and {C} fail.</p>'),
    it('lsat-rsf-304', 4, 'function', 'The author mentions that ages should increase steadily from outer to inner layers in order to',
      ['describe a check researchers use to detect crusts disturbed by water', 'show that the outer layers are older than the inner ones', 'explain why red ochre contains no carbon', 'argue that the method gives the exact age of paint', 'show that stylistic dating is unreliable'],
      '<p>"A sequence that does not do so suggests the crust has been disturbed." {A}. {B} reverses the order.</p>'),
    it('lsat-rsf-305', 5, 'author’s attitude', 'The author’s attitude toward the new findings in the last paragraph is best described as',
      ['interested in their implications while cautious about how precisely they date the art', 'certain that they prove cave art began in one region', 'dismissive, because the method has limits', 'indifferent to their significance', 'convinced they show the exact age of the earliest paintings'],
      '<p>The findings "unsettled" an older view and "suggest" art is older and more widespread, "though ... how much older remains an open question". {A}.</p>'),
    it('lsat-rsf-306', 5, 'weaken', 'Which one of the following, if true, would most undermine a conclusion drawn from a crust’s uranium-thorium date?',
      ['Samples from that crust gave ages that were older in the outer layers than in the inner layers.', 'The painting beneath the crust resembles paintings found elsewhere.', 'The painting was made with red ochre.', 'The crust is made largely of calcite.', 'The cave also contains charcoal that can be radiocarbon dated.'],
      '<p>Ages should increase toward the inner layers; a reversed sequence "suggests the crust has been disturbed", so the date is unreliable. {A}.</p>'),
  ],
};
})();

// ---- sf-class-actions ----
export const sf_class_actions = (() => {
// LSAT RC passage (law): class actions and small claims. Original, written for fibub.
const it = rc('p4');
return {
  group: 'p4',
  passage: { title: 'Passage: the small claim and the class action', passage: `<p>Suppose a company overcharges each of its two million customers by four dollars. Every customer has suffered a real, if tiny, loss, and the company has gained eight million dollars it was not entitled to. Yet no customer has any reason to sue. The cost of a lawyer, or even of a day spent in small-claims court, would exceed the four dollars many times over. Left to individual lawsuits, the wrong goes uncorrected, and the company keeps the money.</p>
<p>The class action was designed for exactly this situation. It allows one or a few plaintiffs to sue on behalf of everyone who suffered the same harm, so that thousands of small claims are combined into one large enough to be worth bringing. The lawyers who bring the case are typically paid a share of any recovery, which gives them a reason to take on cases that no individual client could afford.</p>
<p>Critics argue that this arrangement serves lawyers better than the people it claims to represent. In many settlements, individual class members receive a few dollars or a coupon, often after filling out a claim form that most never return, while the lawyers collect fees in the millions. Some critics add that the mere threat of a large class action pressures companies to settle even weak claims, since the cost of losing would be so great.</p>
<p>These criticisms identify real abuses, and courts have responded by scrutinising settlements and fees more closely. But they evaluate the class action by the wrong measure. Its main purpose is not to make each class member whole; four dollars per customer was never going to change anyone’s life. Its purpose is to make the wrong unprofitable. A company that knows it may be forced to return its eight million dollars has little reason to overcharge in the first place, and the customers of every company in the industry benefit from that deterrence, whether or not they ever file a claim form.</p>
<p>Seen this way, the low payments to individuals are not evidence that the class action has failed, and the reforms worth pursuing are those that improve deterrence, such as directing unclaimed money to purposes related to the harm rather than returning it to the defendant. Reforms that would simply make class actions harder to bring would leave the company in the opening example with its eight million dollars, and its customers with no remedy at all.</p>` },
  items: [
    it('lsat-rsf-401', 3, 'function of a paragraph', 'The first paragraph functions primarily to',
      ['present a hypothetical case that shows a problem the class action is meant to solve', 'describe a real lawsuit against a company', 'state the critics’ main objection', 'argue that small-claims courts should be abolished', 'give the author’s final recommendation'],
      '<p>The overcharging example shows a wrong that individual suits cannot fix; P2 says the class action "was designed for exactly this situation". {A}.</p>'),
    it('lsat-rsf-402', 3, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Class actions should be judged mainly by how well they deter wrongdoing, and reforms should strengthen rather than weaken that effect.', 'Class actions mainly enrich lawyers and should be restricted.', 'Every class member should receive full compensation.', 'Small-claims courts are the best remedy for small losses.', 'Companies always settle weak claims.'],
      '<p>The author says critics use "the wrong measure"; the purpose is "to make the wrong unprofitable", and reforms should "improve deterrence". {A}. {B} is the critics’ view.</p>'),
    it('lsat-rsf-403', 4, 'function', 'The phrase "four dollars per customer was never going to change anyone’s life" serves primarily to',
      ['support the claim that compensating individuals is not the class action’s main purpose', 'show that the overcharge did no harm', 'criticise customers for not filing claim forms', 'argue that lawyers’ fees are too high', 'suggest that the company should not have to return the money'],
      '<p>It follows "Its main purpose is not to make each class member whole". The tiny individual stake shows compensation was never the point. {A}. The author still calls it "a real ... loss", so {B} is wrong.</p>'),
    it('lsat-rsf-404', 4, 'detail', 'Which one of the following is mentioned in the passage as a criticism of class actions?',
      ['The threat of a large judgement can pressure companies to settle weak claims.', 'Class actions take too long to reach trial.', 'Judges lack the power to review settlements.', 'Plaintiffs must pay lawyers in advance.', 'Class actions cannot be brought for small losses.'],
      '<p>Paragraph 3 lists {A}. {C} contradicts paragraph 4 ("courts have responded by scrutinising settlements").</p>'),
    it('lsat-rsf-405', 5, 'inference', 'The author would most likely favour which one of the following reforms?',
      ['Requiring unclaimed settlement money to go to a consumer-protection fund rather than back to the company', 'Requiring each class member to prove their own loss in a separate hearing', 'Banning lawyers from being paid a share of the recovery', 'Raising the minimum loss needed to join a class action', 'Abolishing class actions for claims under one hundred dollars'],
      '<p>The author names "directing unclaimed money to purposes related to the harm rather than returning it to the defendant". {A}. The others make class actions harder to bring, which the author opposes.</p>'),
    it('lsat-rsf-406', 5, 'organisation', 'Which one of the following best describes the structure of the passage?',
      ['A problem is illustrated, an institution designed to solve it is described, criticisms are reported, and the author answers them by redefining the institution’s purpose.', 'An institution is described, criticised and finally rejected.', 'Two remedies for a problem are compared and both found inadequate.', 'A legal history is recounted in chronological order.', 'A principle is stated and then applied to several unrelated cases.'],
      '<p>P1 problem; P2 class action; P3 critics; P4-5 author’s reply: judge by deterrence. {A}.</p>'),
  ],
};
})();

// ---- sf-time-banks ----
export const sf_time_banks = (() => {
// LSAT RC passage (social science): time banks and the limits of volunteering. Original, written for fibub.
const it = rc('p5');
return {
  group: 'p5',
  passage: { title: 'Passage: an hour for an hour', passage: `<p>In a time bank, members earn credit by giving an hour of help to another member, whether that help is gardening, tutoring, cooking or driving someone to an appointment, and spend the credit by receiving an hour of help in return. Every hour is worth the same regardless of the task, so a retired lawyer’s hour of advice buys no more than a teenager’s hour of dog-walking. Time banks began in the 1980s in several countries as a response to unemployment and the thinning of neighbourly ties, and they have since appeared in housing estates, hospitals and small towns.</p>
<p>Supporters make a claim that goes beyond convenience. Conventional markets, they argue, assign value only to work that people will pay for, and charity assigns value only to the giver’s generosity. Both ignore a large supply of useful human effort: time that people would gladly give but that no market asks for. By recording every hour as equal, a time bank is said to recognise the worth of tasks, such as caring for a neighbour, that the economy undervalues, and to build relationships that money cannot.</p>
<p>The evidence for these claims is real but uneven. Participants frequently report that they feel less isolated, and several evaluations have found that members use health services somewhat less than similar non-members. Yet most time banks stay small, and many close within a few years. One difficulty is the balance of giving and receiving: people who are most in need of help are often least able to give it, and so a bank’s ledger can fill with credit that nobody wishes to spend while requests pile up unanswered. Organisers who try to repair this by paying staff or granting free credits to the frail find that they have blurred the principle of reciprocity on which the system depends.</p>
<p>A deeper challenge concerns the equal value of hours. The principle is attractive, but it can clash with the fact that some tasks require training and carry legal duties; a member who offers an hour of home nursing should not be treated like one who offers an hour of weeding. Most banks quietly handle this by excluding skilled tasks or by treating them separately, which in effect restores the distinction between kinds of work that the principle was meant to abolish.</p>
<p>Some organisers also report that members are reluctant to ask for help, since asking feels like admitting a need, so that even a balanced ledger can hide unmet demand. None of this shows that time banks are mistaken. It shows that they are best understood as supplements to existing services rather than substitutes for them, and that their strongest results may be in the connections they create rather than in the hours they exchange. A bank that treats its ledger as the goal risks missing what members value most.</p>` },
  items: [
    it('lsat-rsf-501', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A practice is described, its supporters’ claims are presented, evidence and difficulties are assessed, and a measured conclusion is drawn.', 'A practice is described and then shown to be a failure.', 'Two practices are compared and one is declared superior.', 'A law is explained and then applied to cases.', 'A history is given and a prediction is made.'],
      '<p>P1 how time banks work; P2 supporters’ claims; P3 and P4 evidence and difficulties; P5 conclusion. {A}.</p>'),
    it('lsat-rsf-502', 3, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['present the reasoning behind the claim that time banks do more than provide convenience', 'give statistics on time-bank membership', 'show that markets are unfair', 'describe how hospitals use time banks', 'criticise charitable giving'],
      '<p>It reports the supporters’ argument that markets and charity both ignore a supply of effort. {A}.</p>'),
    it('lsat-rsf-503', 4, 'function of a sentence', 'The author mentions organisers who pay staff or grant free credits in order to',
      ['show that attempts to fix the imbalance can undermine the principle of reciprocity', 'prove that time banks are profitable', 'argue that credits should never be spent', 'suggest that members prefer money', 'show that frail members cannot be helped'],
      '<p>The sentence says such repairs "blurred the principle of reciprocity on which the system depends". {A}.</p>'),
    it('lsat-rsf-504', 4, 'inference', 'The passage suggests that, in practice, many time banks',
      ['treat skilled tasks differently from other tasks, despite the principle that all hours are equal', 'charge members money for each hour', 'refuse to accept any new members', 'give the same credit for skilled and unskilled tasks without exception', 'have abandoned recording hours'],
      '<p>Paragraph 4: banks "quietly" exclude or separate skilled tasks. {A}. {D} is the principle, not the practice described.</p>'),
    it('lsat-rsf-505', 4, 'author’s view', 'The author would most likely agree that time banks are best viewed as',
      ['useful additions to existing services whose main value may lie in the connections they build', 'complete replacements for health services', 'schemes that have failed everywhere', 'markets in disguise', 'charities with no principles'],
      '<p>Last paragraph: "supplements ... rather than substitutes" and strongest results "in the connections". {A}.</p>'),
    it('lsat-rsf-506', 5, 'application', 'Which one of the following developments would pose the most direct difficulty for a time bank of the kind described in the third paragraph?',
      ['A bank whose members are mostly elderly and in need of help, with few able to offer it', 'A bank whose members are evenly mixed in age and ability', 'A bank that records hours carefully', 'A bank in which members meet at social events', 'A bank that uses volunteers to answer the phone'],
      '<p>Paragraph 3: those most in need are "least able to give", so credits pile up while requests go unanswered. {A}.</p>'),
  ],
};
})();

// ---- sf-mapmaking ----
export const sf_mapmaking = (() => {
// LSAT RC passage (humanities): maps as arguments. Original, written for fibub.
const it = rc('p6');
return {
  group: 'p6',
  passage: { title: 'Passage: maps are not mirrors', passage: `<p>A map is easily mistaken for a picture of the world, and the mistake is understandable, since the best maps are accurate to a degree no earlier generation could have imagined. Yet even the most accurate map is the product of choices. A mapmaker must decide what to show and what to leave out, how to flatten a curved surface onto a flat page, and which features deserve a bold line. These choices are not mistakes to be corrected by better technique; they are what makes a map useful. Even a street map that seems purely factual leaves out the steepness of hills and the state of the pavement. A map that recorded everything would be as large as the territory and as hard to read.</p>
<p>The best-known example of the consequences of such choices is the cylindrical projection devised in the sixteenth century for sailors. Its great virtue was that a line of constant compass bearing appears as a straight line, which made it invaluable for navigation. Its cost was that areas far from the equator are stretched, so that northern lands appear far larger than they are. For centuries the cost seemed trivial, since sailors were interested in direction rather than size. But as the projection moved from the chart-room to the classroom wall, its distortion came to shape how generations of students pictured the relative size of countries and continents.</p>
<p>The same is true of colour, symbols and labels: a road drawn thicker than a footpath tells the reader which routes count, and a name printed in one language rather than another tells the reader whose country it is. Historians of cartography have drawn a broader lesson from cases like this. Maps do not merely record places; they make arguments about them. A colonial survey that marks an area as "unoccupied" because no buildings are visible makes a claim about who has rights to the land. A tourist map that enlarges a city centre and shrinks the surrounding districts makes a claim about what matters. In neither case need the mapmaker have intended to mislead; the claim is built into the decisions about what to include.</p>
<p>It would be wrong to conclude that maps cannot be trusted. A map is reliable for the purpose it was made to serve, and a navigator’s chart is a better guide to a coastline than any verbal description. What the historians urge is a habit of asking, whenever we read a map, what it was for and whom it served. A reader who asks this will not be misled by the projection that exaggerates the north, and will recognise that a map that appears to show nothing in a region may simply have been drawn by someone who was not looking for what was there.</p>` },
  items: [
    it('lsat-rsf-601', 3, 'function of a paragraph', 'The primary function of the second paragraph is to',
      ['give a concrete example of how a mapmaker’s choice can have consequences beyond its original purpose', 'argue that sailors should not use charts', 'show that all maps are inaccurate', 'describe the history of the compass', 'criticise students for misreading maps'],
      '<p>It uses the cylindrical projection to show a useful choice later shaping what students picture. {A}.</p>'),
    it('lsat-rsf-602', 2, 'detail', 'According to the passage, the cylindrical projection',
      ['shows lines of constant compass bearing as straight lines', 'shows all areas at their true relative size', 'was invented for use in classrooms', 'was designed to mislead', 'shrinks northern lands'],
      '<p>Paragraph 2: "a line of constant compass bearing appears as a straight line". {A}. It stretches, not shrinks, northern areas.</p>'),
    it('lsat-rsf-603', 4, 'function of a sentence', 'The author’s mention of a map as large as the territory it shows serves primarily to',
      ['illustrate why leaving things out is necessary for a map to be useful', 'show that maps can be made too small', 'criticise modern mapmakers', 'argue for more accurate maps', 'suggest that maps are decorative'],
      '<p>It supports "what makes a map useful": a complete map would be "as hard to read". {A}.</p>'),
    it('lsat-rsf-604', 4, 'inference', 'The passage suggests which one of the following about a map that shows an area as “unoccupied”?',
      ['It may reflect the mapmaker’s criteria for what to look for rather than the actual absence of people.', 'It proves that nobody lived in the area.', 'It was drawn deliberately to deceive.', 'It is more reliable than a map that shows buildings.', 'It was made for sailors.'],
      '<p>The last sentence: such a map "may simply have been drawn by someone who was not looking for what was there". {A}. {C} is rejected by "need not have intended to mislead".</p>'),
    it('lsat-rsf-605', 4, 'organisation', 'Which one of the following best describes the structure of the passage?',
      ['A common misconception is corrected, an example is given, a general lesson is drawn, and a qualification is added.', 'A hypothesis is stated and then tested by experiment.', 'A history of mapmaking is given in order of date.', 'Two views are compared and one is shown to be wrong.', 'A problem is stated and several solutions are proposed.'],
      '<p>P1 maps are not mirrors; P2 the projection example; P3 maps make arguments; P4 qualification that maps remain reliable for their purpose. {A}.</p>'),
    it('lsat-rsf-606', 5, 'application', 'The final paragraph’s advice would most likely lead a reader of a tourist map that enlarges a city centre to',
      ['ask what the map was made for and recognise that its proportions serve that purpose', 'discard the map as useless', 'assume the map is a mirror of the city', 'conclude that the mapmaker intended to deceive', 'ignore the scale entirely'],
      '<p>The advice is to ask "what it was for and whom it served". {A}. {B} is rejected by paragraph 4’s "it would be wrong to conclude" sentence.</p>'),
  ],
};
})();

// ---- sf-eyewitness-memory ----
export const sf_eyewitness_memory = (() => {
// LSAT RC passage (law): eyewitness evidence and expert testimony. Original, written for fibub.
const it = rc('p7');
return {
  group: 'p7',
  passage: { title: 'Passage: should juries hear an expert on memory?', passage: `<p>Few kinds of evidence move a jury as strongly as a witness who points across the courtroom and says, "That is the person I saw." Yet psychologists who study memory have shown that confident identifications are sometimes wrong. Memory is not a recording; it is reconstructed each time it is recalled, and it can be altered by suggestive questioning, by the stress of the event and by what the witness learns afterward. Courts have therefore been asked to allow experts to explain these findings to juries. The question is whether they should.</p>
<p>The case against such testimony begins with the role of the jury. Jurors, the argument goes, are the ones who decide whether a witness is believable, and a trained expert who offers general conclusions about the reliability of memory intrudes on that role. Opponents add that the findings are probabilistic: the research shows that certain conditions, such as the presence of a weapon, make errors more likely, but it cannot say whether a particular witness is mistaken. An expert, they say, may therefore leave jurors with an impression of scientific certainty that the research does not support, and may take up time that the trial cannot spare.</p>
<p>These objections have some force, but each can be met. The point of the expert is not to tell the jury whether a witness is right; it is to supply background that jurors cannot draw from their own experience. Studies of mock juries repeatedly find that people overestimate the link between a witness’s confidence and accuracy, and assume that a vivid and detailed memory must be a correct one. Such beliefs are not harmless: they lead jurors to give the most weight to the testimony most likely to mislead. A judge can guard against overstatement by limiting the expert to the general findings and by ruling out any comment on the witness in the case.</p>
<p>A fair conclusion is that courts should usually admit such testimony but should shape it carefully. A blanket exclusion treats a lay belief that science has shown to be mistaken as though it were common knowledge, and it denies the defence a tool for testing the one kind of evidence on which many convictions rest. A cautious rule would require the trial judge to consider whether the conditions of the identification in the case, such as poor lighting, a long delay or a suggestive line-up, make the expert’s findings relevant. Where they do, a jury that hears the findings is better placed to give the identification the weight it deserves. Such a rule would not guarantee correct verdicts, but it would reduce the chance that a mistaken identification is believed merely because its owner is sure.</p>` },
  items: [
    it('lsat-rsf-701', 2, 'function', 'The first paragraph serves primarily to',
      ['introduce a problem with eyewitness evidence and the question of how courts should respond', 'argue that eyewitnesses are usually mistaken', 'defend the use of expert testimony against objections', 'describe how juries are selected', 'explain why memory is recorded accurately'],
      '<p>The paragraph describes the power of identification, the findings about memory, and ends with "The question is whether they should." {A}. The argument for admitting experts comes later.</p>'),
    it('lsat-rsf-702', 3, 'function', 'The author mentions the presence of a weapon in the second paragraph primarily in order to',
      ['give an example of a condition that research links to a higher chance of error', 'show that weapons are rarely used in crimes', 'argue that juries should ignore all identifications', 'explain why experts are costly', 'suggest that stress improves memory'],
      '<p>It is an example of conditions that "make errors more likely", offered to explain why the findings are probabilistic. {A}.</p>'),
    it('lsat-rsf-703', 3, 'function', 'The main purpose of the third paragraph is to',
      ['answer the objections to expert testimony by showing what it offers jurors', 'introduce a new objection to expert testimony', 'summarise the history of memory research', 'show that mock juries are unreliable', 'propose that experts decide whether a witness is correct'],
      '<p>It begins "each can be met" and explains that the expert provides background and can be limited to general findings. {A}. {E} contradicts the paragraph’s first claim.</p>'),
    it('lsat-rsf-704', 4, 'function', 'The reference to studies of mock juries primarily serves to',
      ['provide evidence that jurors hold mistaken beliefs about memory that an expert could correct', 'show that juries are biased against defendants', 'demonstrate that confidence always indicates accuracy', 'argue that expert testimony wastes time', 'illustrate the stress of the event'],
      '<p>The studies show that people "overestimate the link between a witness’s confidence and accuracy". {A}. {C} states the mistaken belief the studies expose.</p>'),
    it('lsat-rsf-705', 4, 'function', 'The author’s statement that a judge can "limit the expert to the general findings" serves primarily to',
      ['answer the concern that an expert might create an impression of scientific certainty', 'suggest that judges should decide the verdict', 'argue that experts should discuss the particular witness', 'support the claim that jurors cannot assess credibility', 'reject the use of research in court'],
      '<p>It addresses overstatement, raised in paragraph 2. {A}. {C} is the opposite of the proposal.</p>'),
    it('lsat-rsf-706', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is introduced, the case against a response is presented, the objections are answered, and a qualified conclusion is drawn.', 'Two cases are compared and a rule is derived.', 'A series of studies is summarised, followed by a recommendation to end eyewitness evidence.', 'A rule is stated and then shown to have no exceptions.', 'A hypothesis is advanced and tested against three examples.'],
      '<p>Paragraph 1 problem, 2 objections, 3 replies, 4 conclusion. {A}.</p>'),
    it('lsat-rsf-707', 5, 'function', 'The "cautious rule" described in the last paragraph is intended primarily to',
      ['link the admission of an expert to the conditions of the identification in the case', 'exclude all expert testimony on memory', 'let experts testify about any witness they choose', 'require every identification to be corroborated', 'prevent the defence from challenging identification'],
      '<p>The rule asks the judge to consider whether poor lighting, delay or suggestive line-ups make the findings relevant. {A}.</p>'),
  ],
};
})();

// ---- sf-crater-counting ----
export const sf_crater_counting = (() => {
// LSAT RC passage (natural science): dating planetary surfaces by craters. Original, written for fibub.
const it = rc('p8');
return {
  group: 'p8',
  passage: { title: 'Passage: counting craters to tell time', passage: `<p>No one has watched a planetary surface for more than a few decades, yet astronomers routinely claim that a plain on the Moon is three billion years old and that a region of Mars is much younger. Their tool is the simplest of observations: they count craters. The logic is that a freshly formed surface has none. As the millennia pass, impacts accumulate, so that a surface with many craters has been exposed for a long time and one with few has been renewed recently, perhaps by a flow of lava that buried older craters.</p>
<p>Turning this idea into a calendar requires a second step. Counting craters tells us only that one region is older than another; to assign numbers of years, scientists need to know how often impacts occur. For the Moon they have been able to calibrate the rate, because samples brought back from several landing sites were dated in the laboratory by measuring the decay of radioactive elements. By pairing each sampled site with the density of craters around it, researchers built a curve relating crater density to age. Once the curve exists, a count made from orbit on an unvisited region can be read against it to estimate how long ago that region solidified.</p>
<p>The method has several well-known weaknesses. The curve was built from a small number of sites, which are not scattered evenly in age, and there are few samples from surfaces between one and three billion years old, so that this stretch of the calendar rests on extrapolation. Extending the curve to other bodies adds a further assumption, since the rate of impacts depends on the number of objects in a planet’s neighbourhood and on its gravity. For Mars, scientists must scale the lunar rate by calculation, and independent confirmation from Martian rocks has so far been limited to a handful of meteorites whose origin on the planet cannot be fixed.</p>
<p>Even so, the technique is valuable, because it is the only way to date large parts of the solar system that have never been visited. It also has the useful feature that its uncertainties can be estimated honestly: a count of a few dozen craters carries a larger statistical error than a count of thousands, and scientists report this error alongside the age. Many researchers describe the resulting ages as best estimates rather than facts, and revise them as more samples and better counts arrive. The method’s authors would be the first to say that a crater count is not a clock but a ruler, whose markings have to be calibrated before it can measure anything at all. Each new sample returned from a planetary surface improves the markings, and the ages that result are firmer than they were a generation ago, though still open to correction.</p>` },
  items: [
    it('lsat-rsf-711', 2, 'function', 'The first paragraph serves primarily to',
      ['explain the basic reasoning by which crater counts indicate the age of a surface', 'argue that lunar plains are billions of years old', 'describe how lava flows are formed', 'criticise astronomers for relying on simple observations', 'compare the Moon with Mars in detail'],
      '<p>It sets out that more craters imply longer exposure and fewer imply renewal. {A}. The ages are mentioned as examples, not argued for.</p>'),
    it('lsat-rsf-712', 3, 'function', 'The second paragraph introduces the samples brought back from the Moon primarily in order to',
      ['explain how the relationship between crater density and age was calibrated', 'argue that the Moon is the oldest body in the solar system', 'show that radioactive decay cannot be measured', 'suggest that crater counts are unnecessary', 'describe the difficulty of landing on the Moon'],
      '<p>The samples were dated in the laboratory and paired with crater densities to "[build] a curve". {A}.</p>'),
    it('lsat-rsf-713', 3, 'function', 'The author’s description of the "stretch of the calendar" between one and three billion years serves to',
      ['illustrate a weakness caused by the uneven spread of dated samples', 'show that crater counts are accurate for every age', 'argue that Mars is older than the Moon', 'explain why craters form more often on the Moon', 'give a reason to reject the method entirely'],
      '<p>Few samples fall in that range, so it "rests on extrapolation". {A}. The author calls this a weakness, not a reason to abandon the method (paragraph 4).</p>'),
    it('lsat-rsf-714', 4, 'function', 'The reference to meteorites from Mars is included primarily to',
      ['show that independent confirmation of the Martian scale is so far limited', 'prove that Mars is younger than the Moon', 'suggest that meteorites are more accurate than crater counts', 'explain how lava buries craters', 'argue that Martian impacts are rare'],
      '<p>The meteorites are described as "a handful" whose origin "cannot be fixed", so confirmation is limited. {A}.</p>'),
    it('lsat-rsf-715', 4, 'function', 'In the final paragraph, the comparison of a count of a few dozen craters with a count of thousands primarily serves to',
      ['show that the uncertainty of an age can be estimated and depends on the size of the count', 'argue that small counts are more reliable', 'suggest that thousands of craters are always needed', 'demonstrate that scientists hide errors', 'explain why the Moon has more craters than Mars'],
      '<p>It illustrates that "its uncertainties can be estimated honestly". {A}.</p>'),
    it('lsat-rsf-716', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A method is introduced, its calibration is explained, its weaknesses are listed, and its value is defended.', 'A theory is proposed and then refuted by lunar samples.', 'Two methods of dating are compared and one is chosen.', 'A history of lunar exploration is presented in chronological order.', 'A series of examples leads to the conclusion that the method is unreliable.'],
      '<p>Paragraph 1 idea, 2 calibration, 3 weaknesses, 4 value and caution. {A}.</p>'),
    it('lsat-rsf-717', 5, 'function', 'The final sentence’s comparison of a crater count to "a ruler" rather than "a clock" serves primarily to',
      ['emphasise that the count measures only after it has been calibrated against dated samples', 'suggest that craters measure time without calibration', 'argue that rulers are more accurate than clocks', 'criticise scientists who date lunar rocks', 'show that crater counting is not scientific'],
      '<p>A ruler needs markings to be calibrated before it can measure; the passage has argued the count needs a calibrated curve. {A}.</p>'),
  ],
};
})();

// ---- sf-oral-history ----
export const sf_oral_history = (() => {
// LSAT RC passage (humanities): oral history as historical evidence. Original, written for fibub.
const it = rc('p9');
return {
  group: 'p9',
  passage: { title: 'Passage: can spoken memory be a source?', passage: `<p>For much of the last century, the historian’s trusted sources were documents: treaties, ledgers, letters, court records. These had the virtue of having been written near the time of the events they described, and they could be checked against one another. The people who left no documents, such as factory workers, farm labourers and many women, were consequently missing from the story, or appeared only as figures in the records of the people who governed them. A generation of historians, beginning in the 1960s, set out to remedy this by interviewing the living. The resulting method, oral history, brought into the record voices that archives had left out.</p>
<p>Critics objected that memory is unreliable. People forget, embellish and adjust their stories to fit what they now believe, and an interview conducted fifty years after the fact may say as much about the speaker’s present as about the past. Some early practitioners answered by treating the interview as a source of facts, to be tested against documents and discarded where it did not match. This defence conceded too much. A historian who uses oral testimony only to confirm what documents already say has not widened the evidence but merely decorated it.</p>
<p>A more productive response begins by asking what kind of evidence an interview supplies. Accuracy about dates and names is often poor, and it is also often beside the point. What interviews do reveal is how people understood their experience: why they remember a strike as a betrayal or a move to the city as an escape, which events they found worth retelling and which they left out. An error in an account can itself be informative. When a worker consistently recalls a factory closing a year earlier than the records show, the historian learns something about how that closing was felt, perhaps as the end of a way of life that began to fade long before the doors shut.</p>
<p>None of this means that oral history is free of risk. Interviewers shape what they hear by the questions they ask and by the signs of approval they give, and a community’s favoured story can harden over the years into a shared script, repeated by many speakers as though each had seen it. The best practitioners therefore treat the interview as one source among several, and record not only what was said but the circumstances in which it was said. Used in this way, spoken memory does not rival the written record but fills in what it cannot show, which is how the past felt to those who lived through it. Historians who ignore it risk a past that is accurate in its dates and silent about its people.</p>` },
  items: [
    it('lsat-rsf-721', 2, 'function', 'The first paragraph serves primarily to',
      ['explain why oral history arose as a response to the limits of document-based history', 'argue that documents are unreliable', 'describe how interviews should be conducted', 'criticise historians of the 1960s', 'show that workers refused to be interviewed'],
      '<p>It describes the document tradition, the people it left out, and the turn to interviews. {A}.</p>'),
    it('lsat-rsf-722', 3, 'function', 'The author’s remark that using oral testimony only to confirm documents "merely decorated" the evidence serves primarily to',
      ['criticise the early practitioners’ reply to the objection about unreliable memory', 'praise the early practitioners for their caution', 'argue that documents should not be used', 'show that interviews are always inaccurate', 'introduce a new objection to oral history'],
      '<p>The author says "This defence conceded too much". {A}.</p>'),
    it('lsat-rsf-723', 3, 'function', 'The example of the worker who recalls a closing a year too early primarily serves to',
      ['show that an apparent error in testimony can itself provide historical information', 'prove that workers cannot remember dates', 'argue that records are more reliable than interviews', 'illustrate the danger of shared scripts', 'show that factories closed gradually'],
      '<p>The author says the error teaches "how that closing was felt". {A}.</p>'),
    it('lsat-rsf-724', 4, 'function', 'The fourth paragraph’s discussion of interviewers and community scripts serves primarily to',
      ['qualify the preceding defence of oral history by noting its risks', 'reject the method as unreliable', 'repeat the criticisms of the second paragraph', 'argue that interviewers should not ask questions', 'show that communities refuse to share their stories'],
      '<p>It opens "None of this means that oral history is free of risk" and recommends using it with other sources. {A}.</p>'),
    it('lsat-rsf-725', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A tradition is described, a method and an objection to it are presented, a response is developed, and the response is qualified.', 'A theory is proposed and tested against three cases.', 'Two methods are compared and one is rejected.', 'A chronology of the discipline is followed by a prediction.', 'An anecdote is told and then generalised without qualification.'],
      '<p>Paragraph 1 background, 2 objection and weak response, 3 stronger response, 4 qualification. {A}.</p>'),
    it('lsat-rsf-726', 4, 'function', 'The phrase "which is how the past felt to those who lived through it" in the last sentence primarily serves to',
      ['identify the kind of evidence that spoken memory uniquely provides', 'suggest that feelings are more important than facts', 'argue that documents cannot record events', 'show that historians should avoid documents', 'criticise people who rely on shared scripts'],
      '<p>It names what oral history "fills in" that written records "cannot show". {A}.</p>'),
    it('lsat-rsf-727', 5, 'function', 'The author’s reference to "treaties, ledgers, letters, court records" in the first paragraph is primarily meant to',
      ['illustrate the kinds of documents on which historians relied, which tended to reflect the viewpoint of those who governed', 'show that such documents are unimportant', 'suggest that these documents were forged', 'argue that records written near the time are unreliable', 'list the sources oral history replaced entirely'],
      '<p>The list gives examples of the "trusted sources", which left many people out or showed them "only in the records of the people who governed them". {A}. The author never says they are replaced ({E}).</p>'),
  ],
};
})();

// ---- sf-dialect-levelling ----
export const sf_dialect_levelling = (() => {
// LSAT RC passage (social science): why regional dialects converge. Original, written for fibub.
const it = rc('p10');
return {
  group: 'p10',
  passage: { title: 'Passage: do regional accents disappear?', passage: `<p>It is often said that regional accents are fading, flattened by television and the mobility of modern life, and that within a few generations everyone will speak in much the same way. Linguists who have studied the matter have found the picture less simple. In many countries local features are indeed disappearing, but others are spreading, and new regional varieties are forming even as old ones decline. To understand why, it helps to separate two processes that are easily confused.</p>
<p>The first is levelling, the loss of marked local features. In villages where many generations once spoke in a distinctive way, young people now often use forms shared by a wider region. The cause is mostly the change in how people live. Where families once spent their lives within a few kilometres of their birthplace and met the same neighbours daily, people now move for work and study and meet people from many places. Features that identify a speaker as coming from a particular village are given up because they no longer serve a purpose within the new, larger group of acquaintances. A word or vowel that once told neighbours, correctly, that a speaker belonged to the village now tells strangers only that the speaker is an outsider, and the smoother form wins because it causes no confusion. Older speakers often keep the local features, so that a single household may contain three generations who speak differently.</p>
<p>The second process runs the other way. Linguists have documented cases in which the speech of large cities has grown more distinct from that of the surrounding countryside, with sounds that spread outward from the city to its suburbs. The new features are adopted not because people are forced to use them but because they signal a shared identity. Young speakers in a large city may favour particular vowels as a way of showing that they belong to it, and an accent that outsiders consider rough may be a source of pride. Thus a region’s speech can become more uniform within itself while becoming more different from its neighbours.</p>
<p>The influence of television, often blamed for the loss of accents, appears to be limited. Studies of children who watch a great deal of broadcast speech have found that they do not pick up the pronunciation of the presenters. What matters is conversation: the speech of friends and workmates, with whom one interacts and whom one wishes to resemble. A voice on a screen cannot respond to the viewer or be an object of loyalty, and so does not seem to shape how people talk.</p>
<p>The prediction of a single flat accent is therefore unlikely to come true. Language change is driven by social relationships, and as those relationships are reorganised, some distinctions fade while others emerge. The map of accents is being redrawn, not erased.</p>` },
  items: [
    it('lsat-rsf-801', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Accents are being redrawn and not simply erased, because language change follows social relationships.', 'Television is the main cause of the loss of regional accents.', 'Within a few generations everyone will speak the same way.', 'City dwellers speak more correctly than country dwellers.', 'Linguists cannot study accents scientifically.'],
      '<p>The thesis is in the last paragraph. {A}. {B} is the popular view the passage questions.</p>'),
    it('lsat-rsf-802', 2, 'detail', 'According to the passage, levelling is',
      ['the loss of marked local features of speech', 'the spread of a city accent to its suburbs', 'the effect of television on children', 'the creation of a new language', 'a deliberate government policy'],
      '<p>Paragraph 2. {A}. {B} describes the second process.</p>'),
    it('lsat-rsf-803', 3, 'function', 'The second paragraph serves primarily to',
      ['explain a cause of the first process by describing a change in how people live', 'introduce a rival theory about television', 'refute the existence of levelling', 'describe an experiment on children', 'give a history of one village’s dialect'],
      '<p>It explains levelling by greater mobility and wider acquaintance. {A}.</p>'),
    it('lsat-rsf-804', 3, 'function', 'The author mentions that young speakers in a city may take pride in an accent that outsiders consider rough in order to',
      ['illustrate that new features may spread because they signal belonging', 'show that outsiders speak better', 'argue that levelling never occurs', 'suggest that accents are not important', 'criticize city dwellers'],
      '<p>The point is that identity, not compulsion, drives adoption of new features. {A}.</p>'),
    it('lsat-rsf-805', 4, 'function', 'The fourth paragraph serves to',
      ['qualify a commonly cited cause of accent loss by presenting evidence of its limited influence', 'introduce a new cause of levelling', 'show that children cannot learn language', 'prove that television has no role in any society', 'summarize the first three paragraphs'],
      '<p>The paragraph takes the "often blamed" cause and shows the evidence against. {A}. {D} overstates: "appears to be limited".</p>', 'Reading "limited" as "none".'),
    it('lsat-rsf-806', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A common prediction is questioned, two processes are distinguished, a popular explanation is qualified, and a revised conclusion is offered.', 'A theory is stated and then proved by a single experiment.', 'A history of languages is followed by a call for action.', 'Two accents are compared in detail.', 'A series of definitions leads to a prediction.'],
      '<p>Paragraph 1 questions the prediction; 2 and 3 describe the processes; 4 qualifies television; 5 concludes. {A}.</p>'),
    it('lsat-rsf-807', 5, 'inference', 'The author would most likely agree that a region whose speech is becoming more uniform within itself',
      ['could at the same time be becoming more distinct from neighbouring regions', 'must be losing all its local features', 'is being influenced chiefly by broadcast speech', 'will soon share the accent of the nearest village', 'cannot create new features'],
      '<p>Paragraph 3 says exactly this. {A}.</p>'),
  ],
};
})();

// ---- sf-sediment-dna ----
export const sf_sediment_dna = (() => {
// LSAT RC passage (natural science): ancient DNA recovered from cave sediments. Original, written for fibub.
const it = rc('p11');
return {
  group: 'p11',
  passage: { title: 'Passage: reading the floor of a cave', passage: `<p>For decades the study of ancient human populations depended on the discovery of bones. A skeleton, or even a single tooth, could yield a sample of ancient DNA, and the handful of fossils that survive have been made to carry a great deal of weight. The method has an obvious limit, however: in most places and periods, bones were never preserved, and a site may hold plentiful traces of habitation, such as stone tools and hearths, without a single fragment of the people who made them. Recently researchers have found a way around this problem. They have discovered that DNA can be recovered not only from bones but from the sediment on the floors of caves.</p>
<p>The reason is that living things shed genetic material continually, in skin, hair, faeces and urine, and in some environments the material binds to mineral grains and is protected from decay. Cave floors, which are sheltered from sunlight and rain and often cool and dry, are good places for this to happen. By extracting the DNA from small samples of sediment and sorting it by its source, researchers have identified the animals that lived in a cave, including mammoths, cave bears and hyenas, and in a number of sites the DNA of hominins who had left no bones at all.</p>
<p>The technique offers several advantages. Because sediment is more abundant than bone, a layer may be sampled at many points, which makes it possible to study how the occupants of a site changed over time. It does less damage to a site than excavating for fossils, since only small samples are required. And it can reveal the presence of species whose remains are rare. In one cave, for example, the sediment contained the DNA of a group of ancient humans in layers where no bone had been found, showing that the group had been present in an area earlier than the fossil record had suggested.</p>
<p>The method also has limitations, and researchers are careful about what they claim. DNA can move through the sediment, carried by water or disturbed by burrowing animals, so that genetic material from an upper layer may drift down into an older one and give a false impression of the date. Samples are easily contaminated by the modern DNA of those who handle them. And the quantity recovered is small and fragmented, which limits what can be learned: the DNA in sediment can show that a species was present but usually not how many individuals there were, or how they were related to each other.</p>
<p>Despite these cautions, the technique has changed the questions that can be asked. A cave that once offered only stones can now be read as a record of who was there and when, and sites previously regarded as barren may be revisited. The floor of a cave, long dismissed as dirt to be removed in search of the real finds, has itself become one of the finds.</p>` },
  items: [
    it('lsat-rsf-811', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['DNA recovered from cave sediment allows researchers to detect species, including humans, that left no bones, though the method has limits.', 'Bones are the only reliable source of ancient DNA.', 'Cave floors should not be excavated.', 'Sediment DNA can show how many individuals lived in a cave.', 'Ancient humans never left bones in caves.'],
      '<p>The passage introduces the method, its basis, advantages, limits and significance. {A}. {D} contradicts paragraph 4.</p>'),
    it('lsat-rsf-812', 2, 'detail', 'According to the passage, DNA in sediment can be protected from decay because',
      ['it binds to mineral grains', 'it is stored in bones', 'it is frozen in all caves', 'it is covered by stone tools', 'it is absorbed into hearths'],
      '<p>Paragraph 2. {A}.</p>'),
    it('lsat-rsf-813', 3, 'function', 'The first paragraph serves primarily to',
      ['describe the limitation of an older method and introduce a way around it', 'prove that bones contain no DNA', 'criticize researchers who study fossils', 'explain how stone tools are made', 'summarize the findings of the passage'],
      '<p>It sets out the dependence on bones, its limit, and introduces sediment. {A}.</p>'),
    it('lsat-rsf-814', 3, 'function', 'The author mentions the cave where sediment held DNA of ancient humans in layers without bone in order to',
      ['give an example of the technique showing that a group arrived earlier than the fossils suggested', 'argue that all caves contain human DNA', 'show that bone is more reliable than sediment', 'explain how contamination occurs', 'prove that animals shed DNA'],
      '<p>The example illustrates the third advantage: revealing species whose remains are rare. {A}.</p>'),
    it('lsat-rsf-815', 4, 'function', 'The fourth paragraph serves primarily to',
      ['qualify the claims made for the technique by describing its weaknesses', 'introduce a rival technique', 'argue that the technique should be abandoned', 'give the history of the technique', 'show that contamination never happens'],
      '<p>It lists movement of DNA, contamination and small quantities. {A}. {C} overstates: the next paragraph calls the technique transformative.</p>'),
    it('lsat-rsf-816', 4, 'inference', 'The passage most strongly suggests that DNA moving down from an upper layer could cause researchers to',
      ['believe that a species was present earlier than it actually was', 'conclude that the cave was empty', 'miss the DNA of animals', 'overestimate the number of bones', 'doubt the usefulness of stone tools'],
      '<p>Paragraph 4: it could "give a false impression of the date" of an older layer. {A}.</p>'),
    it('lsat-rsf-817', 5, 'function', 'The final sentence of the passage serves to',
      ['sum up the change in the way cave floors are regarded', 'introduce a new advantage of the method', 'criticize earlier excavators', 'describe the equipment used', 'present a limitation of the method'],
      '<p>It repeats the theme in a figure: the floor "has itself become one of the finds". {A}.</p>'),
  ],
};
})();

// ---- sf-glacier-surges ----
export const sf_glacier_surges = (() => {
// LSAT RC passage (natural science): surging glaciers. Original, written for fibub.
const it = rc('p21');
return {
  group: 'p21',
  passage: { title: 'Passage: glaciers that sprint', passage: `<p>Most glaciers move slowly, advancing a few metres in a year and responding to changes in climate over decades. A small minority behave very differently. After many years of near stillness, a surging glacier abruptly speeds up to ten or a hundred times its normal pace, lurches forward for months or a few years, and then slows again. The surge can send the front of the ice kilometres down a valley, strewing it with crevasses, and can block rivers and flood roads. Because the behaviour does not seem to follow the weather, surges were for a long time attributed to unusual snowfall, and in some mountain regions they are still described in this way by local residents.</p>
<p>Two explanations now compete among glaciologists. The first, developed from studies in Alaska, focuses on water beneath the ice. During the quiet phase, meltwater drains through a system of efficient tunnels that carry it quickly to the glacier’s edge. As ice builds up in the upper reaches, however, the tunnels collapse and the water is forced into a network of narrow, linked cavities. The pressure of this trapped water lifts the ice and lets it slide with little friction; the surge ends when the pressure bursts through the ice and tunnels reform. The second explanation, developed from observations in Svalbard, stresses the base of the glacier itself. Where the ice rests on soft sediment rather than rock, heat generated by sliding and warmed by the ground can soften the sediment into a slurry, and the glacier moves on a bed that has the consistency of wet clay. The surge continues until the build-up of heat is lost.</p>
<p>These accounts are not mutually exclusive, but the evidence for each is stronger in some places than in others. Where measurements of water pressure exist, they tend to follow the pattern the first account predicts; where the bed is known to be soft sediment, the second seems to apply. A recent study of surging glaciers in the Pamir region of Central Asia suggests a third possibility: that in many cases both processes operate in turn, with the sediment softening during the long quiet phase and the water system switching during the transition to rapid movement.</p>
<p>Whatever the cause, surging glaciers are important for a reason that goes beyond their curiosity. Because they redistribute vast amounts of ice from high elevation to low, where it melts, they can alter the glacier’s response to warming in ways that simple models do not capture. A surge that carries a quantity of ice into warmer air may accelerate a glacier’s loss, while the long quiet phase can leave it looking deceptively stable. Prediction of glacier behaviour, in a world of rapid change, therefore requires an understanding of why a small minority of glaciers leap forward.</p>` },
  items: [
    it('lsat-rcs-901', 2, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Surging glaciers are explained by competing and possibly complementary accounts, and understanding them matters for predicting glacier behaviour.', 'Surging glaciers are caused by heavy snowfall.', 'Most glaciers surge once every few years.', 'The Alaska explanation has been proved correct and the Svalbard one false.', 'Surging glaciers can be ignored in models of climate change.'],
      '<p>The passage describes surges, presents two explanations and a third possibility, and ends with their importance. {A}. {B} is the older view, which the passage says explanations have moved beyond.</p>'),
    it('lsat-rcs-902', 3, 'function', 'The author mentions the explanation that surges are caused by unusual snowfall primarily in order to',
      ['note an older view that the behaviour of surging glaciers does not clearly support', 'prove that snowfall is the cause of most surges', 'introduce the first of the two current explanations', 'argue that glaciologists ignore local knowledge', 'show that surges are unrelated to weather in every case'],
      '<p>The sentence says surges do not seem to follow the weather, so the snowfall account is presented as an earlier explanation. {A}. {E} is too strong: the author says "do not seem to," and stops short of ruling out any link.</p>'),
    it('lsat-rcs-903', 3, 'function', 'The primary function of the second paragraph is to',
      ['present two proposed mechanisms for surges and the kind of evidence from which each arose', 'refute the claim that glaciers can surge', 'describe how water tunnels are constructed by engineers', 'argue that Svalbard is the best place to study glaciers', 'show that surges are unpredictable'],
      '<p>The paragraph sets out the Alaska account (water under the ice) and the Svalbard account (soft sediment). {A}.</p>'),
    it('lsat-rcs-904', 4, 'inference', 'It can be inferred from the passage that, according to the first explanation, a surge ends when',
      ['water pressure breaks through the ice and the tunnels re-form', 'all meltwater freezes', 'the sediment hardens', 'ice stops building up in the upper reaches for the first time', 'the glacier reaches the sea'],
      '<p>Paragraph 2: "the surge ends when the pressure bursts through the ice and tunnels reform." {A}. {C} is the Svalbard account’s ending, where heat is lost.</p>', 'Mixing up the two explanations.'),
    it('lsat-rcs-905', 4, 'function', 'The reference to the Pamir study in the third paragraph serves primarily to',
      ['introduce a possible reconciliation of the two accounts', 'show that the Alaska explanation is wrong', 'prove that surges occur only in Central Asia', 'argue that sediment cannot soften', 'describe a surge that blocked a river'],
      '<p>The study suggests "both processes operate in turn." {A}. The author says the accounts are "not mutually exclusive," so there is no refutation.</p>'),
    it('lsat-rcs-906', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A phenomenon is described, two explanations are set out, the evidence for them is assessed, and the wider importance of the phenomenon is noted.', 'A hypothesis is stated, tested and confirmed.', 'A history of glaciology is presented in order of date.', 'Two researchers’ careers are compared.', 'A problem is posed, and the author argues that it has no solution.'],
      '<p>Paragraph 1 describes surges, 2 gives the explanations, 3 weighs evidence, 4 explains why they matter. {A}.</p>'),
    it('lsat-rcs-907', 5, 'application', 'A study of a surging glacier finds that it rests on hard bedrock and that water pressure rises sharply before each surge. Based on the passage, which one of the following is most reasonable to conclude?',
      ['The study fits the first explanation and is hard to reconcile with the second, which depends on soft sediment.', 'The study confirms the second explanation.', 'The study shows that surges cannot occur on bedrock.', 'The study suggests that the glacier is not surging.', 'The study proves that snowfall causes the surges.'],
      '<p>Bedrock rules out the sediment slurry of the second account, and the rising pressure matches the first. {A}.</p>'),
  ],
};
})();

// ---- sf-regulatory-sandboxes ----
export const sf_regulatory_sandboxes = (() => {
// LSAT RC passage (law): regulatory sandboxes for new financial products. Original, written for fibub.
const it = rc('p22');
return {
  group: 'p22',
  passage: { title: 'Passage: a pen for new ideas', passage: `<p>A regulator who sees a new kind of financial service faces an unpleasant choice. If the rules are applied in full, a small company with an untried idea may be unable to afford the licences, capital reserves and reporting that the rules demand, and the idea will never reach the public. If the rules are waived, customers may lose money to a product that nobody has examined. Several countries have tried to escape this dilemma by creating a “regulatory sandbox”: a supervised space in which firms can test new products with a limited number of real customers, for a limited time, under relaxed rules and the close watch of the regulator.</p>
<p>The case for sandboxes rests on two claims. The first is that regulators learn from them. A regulator who has watched a payment app succeed or fail under supervision can write rules that fit the technology and not rules written in advance, which may be too loose or too strict. The second is that firms benefit from early contact: they are told, before they have spent their money, what the regulator expects. Some regulators add that the contact builds trust, so that firms are more willing to report problems early. Supporters argue that this reduces the cost of entry and so increases competition, which in turn benefits customers.</p>
<p>Critics offer three replies. The first is that a sandbox is selective. Regulators can admit only a handful of firms, and those they choose will be favoured, often by receiving an informal seal of approval that helps them to raise money. The second is that customers who take part in a test bear risks that they may not understand, however carefully the terms are written. The third, and the most serious, is that the claim of learning has seldom been checked. Few countries have published how many of the products that were tested went on to be sold, or how many lessons actually changed the rules.</p>
<p>The third criticism does not show that sandboxes are a mistake. It shows that the case for them is incomplete. A sandbox is an experiment in how to regulate, and like any experiment it should be designed so that its results can be read. This requires clear entry criteria that are published, limits on the number and kind of customers, an agreement on compensation if a test fails, and, above all, a duty on the regulator to report what it has learned and what it has changed as a result. Where these conditions are met, the sandbox may be an efficient way to test a new idea. Where they are not, it is likely to become an exercise in publicity.</p>` },
  items: [
    it('lsat-rcs-911', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Regulatory sandboxes may be a useful way to regulate new products, but their value depends on safeguards and on the regulator reporting what it learns.', 'Regulators should waive all rules for new financial products.', 'Sandboxes have been shown to reduce the cost of entering the market.', 'Sandboxes are a mistake and should be abolished.', 'Customers should never take part in tests of new products.'],
      '<p>The author sets out the case and the criticisms, then says the case is "incomplete" and lists conditions. {A}. {D} confuses the incompleteness of the case with its failure.</p>'),
    it('lsat-rcs-912', 3, 'function', 'The first paragraph serves primarily to',
      ['describe a dilemma that regulators face and introduce a response to it', 'argue that regulators should be abolished', 'give a history of financial regulation', 'criticise companies that develop new products', 'show that new products are always dangerous'],
      '<p>The paragraph presents the choice between full rules and waived rules and then introduces the sandbox as an attempt to escape it. {A}.</p>'),
    it('lsat-rcs-913', 3, 'function', 'The second paragraph is best described as',
      ['a statement of the reasons that supporters give for sandboxes', 'a rebuttal of the criticisms later in the passage', 'a description of how sandboxes are punished', 'an argument that regulators learn nothing', 'a proof that competition always rises'],
      '<p>The paragraph opens "The case for sandboxes rests on two claims" and sets them out. {A}. The author is not yet judging them.</p>'),
    it('lsat-rcs-914', 4, 'inference', 'Which one of the following can most reasonably be inferred from the passage about the “third criticism”?',
      ['It concerns the lack of evidence for a claim that supporters make about regulators learning.', 'It concerns the favouring of selected firms.', 'It concerns the risks to customers in a test.', 'It states that no firm has ever left a sandbox.', 'It argues that regulators should not publish anything.'],
      '<p>Paragraph 3 describes the third criticism as the claim of learning having "seldom been checked." {A}. {B} and {C} are the first and second criticisms.</p>', 'Mixing up the order of the three criticisms.'),
    it('lsat-rcs-915', 4, 'function', 'The author’s list of conditions in the final paragraph is intended primarily to',
      ['indicate how a sandbox could be designed so that its results can be judged', 'suggest that sandboxes are impossible to run', 'support the claim that the first criticism is false', 'show that regulators are not trustworthy', 'show that customers should pay for failed tests'],
      '<p>The author says a sandbox is an experiment "designed so that its results can be read" and lists what that requires. {A}.</p>'),
    it('lsat-rcs-916', 4, 'inference', 'It can be inferred that the author would regard a sandbox that never publishes any account of what the regulator learned as',
      ['at risk of becoming an exercise in publicity', 'a perfect example of good design', 'sure to harm customers', 'more reliable than one that reports', 'immune to the criticism that its selection is unfair'],
      '<p>The last sentence says that where conditions, including the duty to report, are not met, it "is likely to become an exercise in publicity." {A}.</p>'),
    it('lsat-rcs-917', 5, 'weaken', 'Which one of the following, if true, would most weaken the critics’ second reply?',
      ['Test customers in sandboxes are given plain-language terms, are guaranteed compensation for any loss, and may leave at any time.', 'Sandbox firms often raise money after being admitted.', 'Regulators admit only a handful of firms.', 'Some tested products later fail.', 'Sandbox rules are relaxed.'],
      '<p>The second reply is that test customers bear risks they may not understand. Plain terms, guaranteed compensation and a free exit reduce those risks. {A}. {B} and {C} bear on the first criticism instead.</p>'),
  ],
};
})();

// ---- sf-aquifer-recharge ----
export const sf_aquifer_recharge = (() => {
// LSAT RC passage (natural science): refilling underground water stores. Original, written for fibub.
const it = rc('p40');
return {
  group: 'p40',
  passage: { title: 'Passage: refilling the ground', passage: `<p>In many dry regions, farms and cities draw water from aquifers, layers of sand and gravel in which water collects over thousands of years. When pumping outpaces the natural refill, which can be a few millimetres of rain soaking down each year, the water table falls, wells must be drilled deeper, and in some places the ground itself sinks as emptied pores collapse. Because that collapse is largely permanent, a depleted aquifer cannot simply be restored to its former capacity. In parts of the world where whole cities rest on such layers, this loss has been measured in the lowering of streets by several metres over a lifetime, and the damage to pipes, foundations and canals has run to enormous sums. Rain that falls later cannot undo it, and the cost of repair is usually borne by people who had no part in the pumping. Farmers who once relied on a well that never failed now find it dry by midsummer, and they must either deepen it at their own cost or leave the land.</p>
<p>One response is managed aquifer recharge, in which surplus water is deliberately steered underground. In the simplest method, flood water or treated wastewater is spread over shallow basins of permeable soil and left to seep down. Where the soil is clay, which water crosses slowly, engineers instead drill injection wells that push water directly into the aquifer. Both methods treat the ground as a storage tank. Their appeal over surface reservoirs is considerable: water stored underground does not evaporate, does not need a dam, and is protected from many forms of pollution.</p>
<p>Recharge is not a cure for overuse, however, and it would be a mistake to treat it as one. The water going in has to come from somewhere, and in a region where rivers are already fully allocated, diverting flood flows may deprive downstream users or wetlands that depend on them. Nor is the stored water always recoverable. In a coastal aquifer, recharge may be lost if the water drifts toward the sea, and in one with poor water quality, injected water can mix with salty or contaminated layers and become unusable. Operators therefore monitor the water they recover, and some projects have been closed after finding that only a small fraction of what they put in could be pumped back out.</p>
<p>A fair judgment is that recharge is valuable where three conditions hold: a suitable aquifer, a dependable surplus to store, and a clear plan for what will be drawn out. The most successful programmes are in places that already had a firm limit on pumping. In such places recharge allows managers to bank wet years against dry ones. Without such limits, extra water simply encourages extra use, and the aquifer ends up as low as before.</p>` },
  items: [
    it('lsat-rcs-921', 2, 'function of a paragraph', 'The first paragraph functions primarily to',
      ['describe how aquifers become depleted and why the loss cannot easily be reversed', 'argue that wells should be drilled deeper', 'compare injection wells with infiltration basins', 'present the author’s conclusion about recharge', 'explain how treated wastewater is made'],
      '<p>It describes pumping that outpaces refill, falling water tables and collapse that is "largely permanent." {A}.</p>'),
    it('lsat-rcs-922', 3, 'function', 'The author mentions clay soil in the second paragraph in order to',
      ['explain why injection wells are used in some places instead of spreading basins', 'show that clay aquifers hold more water', 'argue that basins are always better than wells', 'illustrate how land sinks', 'suggest that clay prevents pollution'],
      '<p>"Where the soil is clay, which water crosses slowly, engineers instead drill injection wells." {A}.</p>'),
    it('lsat-rcs-923', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is presented, a response is described, its limits are identified, and conditions for its success are stated.', 'A theory is proposed and then replaced by another.', 'Two proposals are compared and one is rejected.', 'A history of well drilling is presented.', 'A single project is described from beginning to end.'],
      '<p>P1 problem; P2 managed recharge; P3 its limitations; P4 conditions for success. {A}.</p>'),
    it('lsat-rcs-924', 4, 'function of a paragraph', 'The third paragraph serves primarily to',
      ['qualify the case for recharge by pointing to its costs and failures', 'summarise the argument of the entire passage', 'introduce a new method of recharge', 'argue that recharge should never be attempted', 'give statistics on the number of aquifers'],
      '<p>It begins "Recharge is not a cure for overuse" and gives limits: diverted water, loss to the sea, mixing with poor water. {A}. {D} is too strong given the final paragraph.</p>'),
    it('lsat-rcs-925', 4, 'function', 'The last sentence of the passage ("Without such limits, extra water simply encourages extra use ...") primarily serves to',
      ['explain why recharge succeeds mainly where pumping is already limited', 'argue that aquifers cannot be refilled', 'recommend that pumping be unrestricted', 'describe a technical difficulty of injection wells', 'show that recharge has been abandoned'],
      '<p>It gives the reason for the previous claim that successful programmes are in places with a firm limit on pumping. {A}.</p>'),
    it('lsat-rcs-926', 3, 'attitude', 'The author’s attitude toward managed aquifer recharge is best described as',
      ['favourable but cautious, regarding it as useful under certain conditions', 'wholly negative', 'uncritically enthusiastic', 'neutral and uninterested', 'convinced that it replaces the need for limits on pumping'],
      '<p>The author lists advantages, limits and three conditions for value. {A}. {E} contradicts the final paragraph.</p>'),
    it('lsat-rcs-927', 5, 'inference', 'The passage most strongly supports which one of the following?',
      ['A region that expands recharge but allows unlimited pumping may find that groundwater levels are no higher than before.', 'Recharge always lowers the cost of water.', 'Sinking ground can be reversed by injection wells.', 'All coastal aquifers are unsuitable for recharge.', 'Evaporation is the main loss from underground water.'],
      '<p>Last paragraph: "extra water simply encourages extra use, and the aquifer ends up as low as before." {A}. {C} contradicts the first paragraph on the permanence of collapse. {D} overreaches: coastal aquifers may lose water, not all are unsuitable.</p>'),
  ],
};
})();

// ---- sf-census-undercount ----
export const sf_census_undercount = (() => {
// LSAT RC passage (social science): the census and who gets missed. Original, written for fibub.
const it = rc('p41');
return {
  group: 'p41',
  passage: { title: 'Passage: the people a census misses', passage: `<p>A national census is meant to count every resident once, and governments use the result to draw electoral districts, to divide public funds, and to plan schools and hospitals. Because so much follows from the count, any error carries consequences. Statisticians distinguish two kinds. Omissions occur when a person is missed altogether; erroneous inclusions occur when someone is counted twice or counted where he does not live. The difference between omissions and inclusions is the net undercount, and it is usually positive, meaning that more people are missed than are counted wrongly. The stakes explain why the census is often contested in courts and legislatures, where even a small shift in a figure can change who wins an election or how much money a district receives. Enumerators are therefore trained, supervised and checked, and the work of a census can occupy tens of thousands of temporary staff for several months.</p>
<p>The net figure conceals what matters most. Undercounts are not spread evenly across the population. In many countries the people most likely to be missed are young children, renters who move often, residents of crowded households with several families sharing a single address, and communities that distrust officials. Those most likely to be counted twice are people with two homes, such as students and retirees who divide the year between two cities. Since these groups differ in age, income and region, an error of one per cent nationally can mean an error of several per cent in particular neighbourhoods, and the neighbourhoods that lose are often those that already have the greatest need for public services.</p>
<p>How do we know the count is wrong at all? Demographers rely on two main checks. In demographic analysis, they compare the census with records of births, deaths and migration to see whether the population implied by those records is larger than the number counted. In a post-enumeration survey, an independent team re-interviews a sample of households and matches its findings with the census to estimate how many people the first count missed. Each method has limits: migration records are least reliable exactly where undercounts are likely to be highest, and a survey can miss the same hard-to-reach households that the census did.</p>
<p>Some propose that the census be adjusted statistically to correct for known undercounts. The case for adjustment is that it would give more accurate neighbourhood figures. The case against is practical and political: adjustments depend on modelling choices that can be disputed, and a number that depends on a model may be harder for the public to trust than a straightforward count. A common compromise is to publish the raw count as the official figure while releasing the survey’s estimates as a guide for those who allocate funds.</p>` },
  items: [
    it('lsat-rcs-931', 2, 'function of a paragraph', 'The primary function of the first paragraph is to',
      ['introduce the purpose of a census and distinguish two kinds of counting error', 'argue for statistical adjustment of the count', 'describe the post-enumeration survey', 'explain why renters move often', 'give the history of national censuses'],
      '<p>It states what the census is for and distinguishes omissions from erroneous inclusions. {A}.</p>'),
    it('lsat-rcs-932', 3, 'function', 'The author’s reference to students and retirees who divide the year between two cities serves to',
      ['give an example of people who are likely to be counted more than once', 'show that cities are growing', 'illustrate how omissions arise', 'argue that these groups should not be counted', 'explain how demographic analysis works'],
      '<p>"Those most likely to be counted twice are people with two homes, such as students and retirees." {A}. Omissions concern the groups in the sentence before.</p>'),
    it('lsat-rcs-933', 3, 'function of a paragraph', 'The second paragraph is primarily concerned with showing that',
      ['a small national net error can hide large errors that fall unevenly on particular groups and places', 'the census always overcounts', 'young children are counted twice', 'public funds are divided fairly', 'omissions and inclusions are equal in size'],
      '<p>It opens "The net figure conceals what matters most" and shows the uneven distribution. {A}.</p>'),
    it('lsat-rcs-934', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The kinds of error are defined, their uneven effects are described, methods of checking are explained, and a proposed correction is assessed.', 'A hypothesis is stated and then disproved by an experiment.', 'Two censuses are compared in detail.', 'A history of the census is followed by a prediction.', 'A policy is attacked and then defended.'],
      '<p>P1 defines errors; P2 their uneven effects; P3 checks; P4 the adjustment proposal. {A}.</p>'),
    it('lsat-rcs-935', 4, 'function', 'The author mentions that migration records are "least reliable exactly where undercounts are likely to be highest" primarily to',
      ['point out a limitation of one method of checking the census', 'show that surveys are better than demographic analysis', 'argue that migration should be ignored', 'suggest that undercounts are rare', 'explain why renters are missed'],
      '<p>The sentence follows "Each method has limits." {A}. It does not argue the survey is better, since it adds that surveys also miss hard-to-reach homes.</p>'),
    it('lsat-rcs-936', 4, 'attitude', 'The author’s attitude toward statistical adjustment of the census is best described as',
      ['balanced: it sets out an argument for and an argument against without endorsing either fully', 'strongly in favour', 'strongly opposed', 'dismissive of the whole question', 'unaware of its political implications'],
      '<p>The paragraph gives a case for and a case against, and ends with a compromise. {A}.</p>'),
    it('lsat-rcs-937', 5, 'inference', 'The passage most strongly supports which one of the following?',
      ['A neighbourhood with many crowded multi-family households could be undercounted by more than the national net rate.', 'The national net undercount is the same in every neighbourhood.', 'Statistical adjustment has been shown to produce perfectly accurate figures.', 'Students are undercounted more than any other group.', 'Surveys are always more reliable than demographic analysis.'],
      '<p>Paragraph 2 lists crowded households among those likely to be missed and says one per cent nationally can mean "several per cent in particular neighbourhoods." {A}.</p>'),
  ],
};
})();

// ---- sf-folk-song-collecting ----
export const sf_folk_song_collecting = (() => {
// LSAT RC passage (humanities): collectors of folk songs. Original, written for fibub.
const it = rc('p42');
return {
  group: 'p42',
  passage: { title: 'Passage: the collector and the singer', passage: `<p>In the decades around 1900, scholars across Europe and North America travelled to villages and farms with notebooks, and later with wax-cylinder recorders, to collect the songs of ordinary people. They believed that these songs, handed down by ear for generations, were an unspoiled expression of a community’s character that industrial life was about to destroy. The collections they made are now treasured archives, and many songs would have been lost without them. Some, such as the clergyman who set out to rescue the ballads of his own parish, worked for decades without pay, and their notebooks run to thousands of pages in a neat and careful hand. Others were professional musicians who saw the work as a way of enriching concert music with fresh tunes. Their enthusiasm was sincere, and so was their fear that a way of life they admired would vanish before anyone had written it down.</p>
<p>Later scholars have criticised the collectors’ methods and assumptions. The collectors frequently decided in advance what counted as "folk" music. Songs that were recently composed, that showed the influence of music halls or hymnals, or that were sung with a piano, were commonly dismissed as impure and left out. Singers who offered such songs were sometimes encouraged to search their memories for older material. The result was a body of work that fit the collectors’ notion of authentic tradition more closely than it fit the singers’ actual repertoire, which blended old and new without distinction.</p>
<p>The collectors also edited what they gathered. A verse judged vulgar might be dropped, a melody smoothed to fit a scale a trained musician recognised, a line repaired where a singer had misremembered it. In published volumes the results appeared as the song, with no hint that it had been shaped. To a modern reader, this practice looks like falsification. But it would be unfair to condemn the collectors without noting that their aims were not those of today’s archivists. Many were preparing songs for schools and choirs, where polished and decent versions were wanted, and some were quite open about the changes they made in their notes, which survive.</p>
<p>The criticism has had a useful consequence. Researchers now treat the notebooks and recordings as evidence about two things at once: the songs that people sang and the ideas of the people who recorded them. A published version that was altered can be compared with the original manuscript, and the differences reveal the collector’s tastes. Some scholars have gone further and returned to the descendants of the original singers, asking what the songs mean today, and finding that the tradition, far from dying out, has continued to change.</p>` },
  items: [
    it('lsat-rcs-941', 2, 'function of a paragraph', 'The primary function of the first paragraph is to',
      ['describe the collectors and their beliefs and acknowledge the value of their work', 'present the criticisms of later scholars', 'argue that folk songs were invented by collectors', 'explain how wax cylinders work', 'show that industrial life improved music'],
      '<p>P1 describes why collectors went out and ends by praising the archives. {A}. The criticisms begin in paragraph 2.</p>'),
    it('lsat-rcs-942', 3, 'function', 'The author mentions songs sung with a piano in the second paragraph in order to',
      ['give an example of material that collectors tended to exclude as impure', 'show that pianos were rare in villages', 'illustrate the collectors’ skill', 'argue that hymns are older than folk songs', 'suggest that collectors disliked singers'],
      '<p>The list of songs "commonly dismissed as impure" includes those "sung with a piano." {A}.</p>'),
    it('lsat-rcs-943', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['describe the editing that collectors performed and then qualify the criticism of it', 'recommend that songs be altered for choirs', 'show that collectors never changed what they heard', 'compare Europe and North America', 'argue that notes should be destroyed'],
      '<p>The paragraph describes editing, says it looks like falsification, then adds "it would be unfair to condemn" without noting their aims. {A}.</p>'),
    it('lsat-rcs-944', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An activity is described, criticisms of it are presented and partly answered, and a positive result of the criticism is noted.', 'A theory is advanced and then refuted by a collector.', 'Two collectors’ methods are compared point by point.', 'The history of music is told in order.', 'A single song is analysed verse by verse.'],
      '<p>P1 activity; P2 and P3 criticisms with a mitigating note; P4 the useful consequence. {A}.</p>'),
    it('lsat-rcs-945', 4, 'function', 'The reference in the final paragraph to returning to the descendants of the original singers serves to',
      ['illustrate how scholars have used the criticism to study the tradition as a living one', 'show that descendants wish to forget the songs', 'prove that the collectors’ versions were accurate', 'argue that the tradition had died out', 'suggest that the notebooks have been lost'],
      '<p>The scholars found that the tradition "has continued to change." {A}.</p>'),
    it('lsat-rcs-946', 4, 'attitude', 'The author’s attitude toward the early collectors is best described as',
      ['critical in some respects but fair-minded about their aims and about the value of their work', 'wholly admiring', 'contemptuous', 'indifferent', 'envious'],
      '<p>The author reports the criticisms, says condemning the collectors without noting their aims would be "unfair," and praises the archives. {A}.</p>'),
    it('lsat-rcs-947', 5, 'inference', 'The passage most strongly supports which one of the following?',
      ['A collector’s published version of a song may differ in important ways from what the singer actually sang.', 'All published folk songs are exact copies of what singers sang.', 'Singers refused to share songs with collectors.', 'Collectors never explained their changes.', 'Modern archivists share the collectors’ aims.'],
      '<p>Paragraph 3 says collectors edited verses, melodies and lines, and the results appeared with no hint of shaping. {A}. {D} is contradicted by "some were quite open about the changes they made in their notes."</p>'),
  ],
};
})();

// ---- sf-footnotes ----
export const sf_footnotes = (() => {
// LSAT RC passage (humanities): footnotes in historical writing. Original, written for fibub.
const it = rc('p61');
return {
  group: 'p61',
  passage: { title: 'Passage: the small print of history', passage: `<p>Readers of history books seldom think of the footnote as a literary form, yet it is one of the discipline’s defining inventions. Before the eighteenth century, historians usually named their sources in the body of the narrative, or not at all. The modern footnote, a numbered note at the foot of the page that directs the reader to a particular document, was developed to meet a new demand: that a claim about the past be open to checking by someone who has not read the author’s mind. A historian who writes that a king was poisoned and does not say where she found the story asks to be trusted; one who adds a note citing a letter in an archive asks to be tested.</p>
<p>It would be wrong, however, to think of the footnote as a simple instrument of honesty. A note can mislead as easily as it can verify. A citation to a rare manuscript that few readers could consult may impress without constraining, and a long string of references after a weak claim may give it an authority that the individual sources do not bear. Some scholars have also observed that footnotes can be used as a place to put the evidence that does not fit: material that complicates the argument is exiled to the bottom of the page, where fewer readers will look.</p>
<p>Another tradition regards the footnote as a form of conversation. In the hands of a historian who likes argument, notes become the place for asides, quarrels with other scholars and the dry jokes that would break the flow of the main text. A few writers have even constructed whole books in which the notes tell a second story, sometimes contradicting the first. These are exceptions, but they show that the footnote is more than a device for citation, since it creates a second voice that can qualify or undercut the first.</p>
<p>Defenders of the footnote note that its function is cumulative. Each citation records not only a source but a chain of previous scholars who have relied on it, and the chain allows later historians to see who first made a claim, where an error entered, and how a story grew. A case in which a famous remark was attributed to a general, repeated in biographies for a century and finally traced to a single novel, could be exposed only because someone followed the notes back to their origin.</p>
<p>Digital publication has begun to change the form. Notes can now link directly to scanned documents, and a reader can open the source with one click. But the change has revealed something that footnotes had hidden: how rarely readers once checked them. The value of a footnote has always lain less in the number of people who followed it than in the fact that anyone could, and that the author knew it. A discipline that makes its claims checkable keeps its authors honest even when no one checks, which is why the humble note, at the bottom of the page, has remained among history’s most important inventions.</p>` },
  items: [
    it('lsat-rsf-951', 2, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The footnote’s origin and purpose are presented, its limitations and alternative uses are discussed, and its enduring value is defended.', 'A history of printing is followed by a prediction.', 'Two theories are compared and one is rejected.', 'A series of examples is given with no conclusion.', 'The author criticises footnotes throughout.'],
      '<p>P1 origin; P2 limits; P3 alternative use; P4 value; P5 digital change and defence. {A}.</p>'),
    it('lsat-rsf-952', 3, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['qualify the claim that footnotes guarantee honesty by showing how they can mislead', 'prove that historians are dishonest', 'describe the history of the manuscript', 'argue that footnotes should be abolished', 'explain how digital notes work'],
      '<p>It opens by saying it would be “wrong ... to think of the footnote as a simple instrument of honesty”. {A}. The author does not call for abolition ({D}).</p>'),
    it('lsat-rsf-953', 3, 'function of an example', 'The author mentions the famous remark attributed to a general in order to',
      ['show how following notes back to their origin can expose an error', 'argue that generals invent quotations', 'criticise the use of novels', 'show that footnotes are entertaining', 'prove that biographies are unreliable'],
      '<p>It illustrates the cumulative function: tracing a remark back to a novel “could be exposed only because someone followed the notes”. {A}.</p>'),
    it('lsat-rsf-954', 4, 'function of a phrase', 'The author describes the footnote in the third paragraph as creating “a second voice” in order to',
      ['emphasise that it can qualify or contradict the main text', 'suggest it is written by someone else', 'prove that footnotes are mostly jokes', 'argue that they should be read first', 'dismiss them'],
      '<p>The sentence says the second voice “can qualify or undercut the first”. {A}.</p>'),
    it('lsat-rsf-955', 4, 'inference', 'The passage suggests that the author would agree with which one of the following?',
      ['A note’s power to keep authors honest does not depend on many readers actually checking it.', 'Footnotes are useful only when readers check them.', 'Digital links make footnotes unnecessary.', 'Historians before the eighteenth century used footnotes extensively.', 'Long strings of citations always strengthen an argument.'],
      '<p>Final paragraph: the value lies in “the fact that anyone could”. {A}. {E} is contradicted in paragraph 2.</p>'),
    it('lsat-rsf-956', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Although footnotes can mislead and be put to other uses, their central value lies in making historical claims checkable.', 'Footnotes were invented to hide evidence.', 'Digital links will replace all footnotes.', 'Footnotes are best used for jokes.', 'Historians should avoid citing rare manuscripts.'],
      '<p>The qualification in P2 and P3 lead to the defence in P4 and P5. {A}.</p>'),
    it('lsat-rsf-957', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the author’s claim in the final paragraph that making claims checkable keeps authors honest even when no one checks?',
      ['Authors who know that their sources will be listed publicly report being more careful in handling evidence than when no citations are required.', 'Many readers skip footnotes.', 'Digital notes are cheaper to print.', 'Some footnotes contain jokes.', 'Rare manuscripts are seldom consulted.'],
      '<p>The claim concerns the effect of the possibility of checking on authors’ behaviour; reported greater care supports it directly. {A}.</p>'),
  ],
};
})();

// ---- sf-parking ----
export const sf_parking = (() => {
// LSAT RC passage (social science): minimum parking requirements. Original, written for fibub.
const it = rc('p62');
return {
  group: 'p62',
  passage: { title: 'Passage: the hidden price of the parking space', passage: `<p>Many cities require developers to provide a minimum number of parking spaces with every new building: so many per apartment, so many per square metre of shop or office. The rules look like a technical matter of traffic management, and when they were first widely adopted in the middle of the twentieth century, they were justified in just those terms. Cars parked on the street obstructed traffic and caused arguments between neighbours; requiring each building to take care of its own cars was a simple way to keep the road clear.</p>
<p>The difficulty, which has attracted growing attention from economists and planners, is that the requirements are set by formulas whose basis is thin. Many cities adopted figures drawn from manuals that recorded the peak parking demand at suburban sites where parking was free and no alternative to driving existed. Applying those figures to a downtown block, where many residents walk or take transit, produces a requirement based on the demand at a place unlike the one being built. The result is a large amount of space that the building’s users do not need.</p>
<p>The costs of such space are borne by people who do not know that they are paying. A parking space in a garage can cost as much to build as a small flat, and because the developer must include it, the cost is passed on in rents and prices, so that a household that owns no car subsidises the spaces of those who do. Requirements also make some projects impossible: a small lot cannot hold a building and the required spaces, so the lot stays empty or holds a single-storey shop surrounded by asphalt. The effect is to spread the city outward, since buildings need more land, and to make walking and transit worse, since destinations grow farther apart.</p>
<p>Supporters of the requirements answer that removing them would simply push cars onto the street, and that neighbourhoods will suffer if residents cannot park. There is something to this, since an area with no rules and no pricing of street space can fill quickly. But the proper remedy for crowded streets is to price kerbside parking, not to oblige every private building to supply spaces whether or not they are wanted. Cities that have removed minimums, such as several that have done so in the past decade, have not seen buildings with no parking spring up everywhere; developers have continued to provide spaces where tenants want them, and have supplied fewer where they do not. Whether that experience would hold in cities with weak transit remains a fair question.</p>
<p>What the evidence does support is a shift in the question that the law asks. Rather than asking how many spaces a building must have, it can ask who should decide. A rule that leaves the number to the builder, the lender and the market, while the city prices the public street, assigns the cost to those who use the space. The traffic problem that the original rules aimed at is then solved by charging for the scarce resource instead of burying it in every building’s cost.</p>` },
  items: [
    it('lsat-rsf-961', 2, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A policy and its original rationale are described, criticised, answered by supporters, and an alternative approach is proposed.', 'A policy is defended throughout.', 'Two cities are compared in detail.', 'A history is given with no evaluation.', 'A policy is explained and a set of rules is listed.'],
      '<p>P1 policy and rationale; P2-3 problems; P4 supporters’ reply; P5 alternative. {A}.</p>'),
    it('lsat-rsf-962', 3, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['question the basis for the formulas that set minimum spaces', 'defend parking requirements', 'describe how garages are built', 'explain how transit works', 'give the history of cars'],
      '<p>“The requirements are set by formulas whose basis is thin.” {A}.</p>'),
    it('lsat-rsf-963', 3, 'detail', 'According to the passage, the figures used for many parking requirements came from',
      ['peak demand at suburban sites with free parking and no alternatives to driving', 'surveys of downtown residents', 'transit ridership counts', 'studies of garages', 'the cost of building spaces'],
      '<p>Paragraph 2. {A}.</p>'),
    it('lsat-rsf-964', 4, 'function of a sentence', 'The author’s point that a garage space can cost as much as a small flat is made in order to',
      ['show that the cost of required spaces is large and falls on people who may not use them', 'argue that flats are too expensive', 'prove that developers are dishonest', 'show that cars are cheap', 'suggest that garages should be taller'],
      '<p>It supports the claim that a household with no car “subsidises” spaces for those who do. {A}.</p>'),
    it('lsat-rsf-965', 4, 'inference', 'The author would most likely agree that the best response to crowded streets is to',
      ['charge for kerbside parking rather than require each building to provide spaces', 'build more garages', 'forbid car ownership', 'increase minimum requirements', 'ignore the problem'],
      '<p>Paragraph 4: “the proper remedy ... is to price kerbside parking”. {A}.</p>'),
    it('lsat-rsf-966', 5, 'qualification', 'The author’s remark in the fourth paragraph that it is “a fair question” whether the experience would hold in cities with weak transit serves to',
      ['acknowledge a limit on how far the evidence from other cities can be generalised', 'abandon the author’s argument', 'show that transit is irrelevant', 'prove that minimums are needed', 'describe the cities that removed the rules'],
      '<p>The author concedes uncertainty but does not retract the position. {A}.</p>'),
    it('lsat-rsf-967', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Minimum parking requirements rest on weak evidence and impose hidden costs, and the traffic problem would be better solved by pricing public parking and letting builders decide.', 'Cars should be banned from downtowns.', 'Parking requirements were invented to raise rents.', 'All cities should copy the same rule.', 'Garages are cheaper than flats.'],
      '<p>The final paragraph shifts the question to who decides and the use of pricing. {A}.</p>'),
  ],
};
})();

// ---- sf-restorative-justice ----
export const sf_restorative_justice = (() => {
// LSAT RC passage (law): restorative justice conferences. Original, written for fibub.
const it = rc('p69');
return {
  group: 'p69',
  passage: { title: 'Passage: a meeting instead of a sentence', passage: `<p>A criminal trial asks three questions: what law was broken, who broke it, and what punishment follows. The person harmed is, at most, a witness. Advocates of restorative justice argue that this order of questions leaves out the one that matters most to many victims, which is what the offence did to them and what could be done to repair it. Their answer is a conference, held after the offender has admitted responsibility, in which the victim, the offender, and often relatives or neighbours of both meet with a trained facilitator to talk about what happened and agree on what the offender will do to make amends.</p>
<p>The practice grew from the experience of indigenous communities in New Zealand and North America, where disputes had long been settled by gathering people affected rather than by sending a case to an outside authority. New Zealand adopted a form of the conference for most youth offending in 1989, and similar programmes have since spread to many countries. In the usual pattern, the conference produces a written plan, which may include an apology, payment, work for the victim or the community, or a course of treatment. A court or prosecutor generally keeps the power to approve the plan or to impose a sentence if the offender does not comply.</p>
<p>Evidence on results is encouraging but not conclusive. Several studies that assigned cases by lot, to a conference or to ordinary court processing, found that victims in conferences were more satisfied, less fearful of the offender and more likely to say that the offender had been held to account. Reoffending was lower in some trials, especially for violent offences, and no different in others. Researchers caution that offenders who accept a conference are volunteers, and that even a lot-based design cannot easily separate the effects of the meeting from those of the offender’s willingness to take part.</p>
<p>Critics raise two concerns. The first is that conferences may pressure victims to forgive, or to accept a settlement that suits others, in cases where the offender is in a stronger position, such as domestic violence. Programmes have responded by training facilitators to screen for coercion and by letting victims withdraw at any time. The second concern is that a conference may treat like cases unlike. Two offenders who commit the same act can receive different plans because their victims and communities differ, and this appears to cut against the principle that the law should treat equals equally. Supporters answer that a sentence also depends on circumstances, but they admit that the variation requires monitoring.</p>
<p>The question that the practice raises is not whether restorative justice can replace the criminal courts, which almost none of its advocates claim. It is whether the courts’ questions are sufficient. A system that asks only about guilt and penalty may be correct and yet leave the harmed person with nothing to say, and a conference is one way of giving her a voice without removing the safeguards that a trial provides.</p>` },
  items: [
    it('lsat-rsf-981', 2, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A practice is introduced and traced to its origins, evidence on it is reviewed, objections are considered, and a conclusion is drawn about what it asks of the courts.', 'A law is quoted, then repealed, then restored.', 'Two practices are compared and one is chosen.', 'A series of cases is listed in date order.', 'A practice is defended against every possible criticism.'],
      '<p>P1 introduces; P2 origins and form; P3 evidence; P4 objections; P5 conclusion. {A}. The author does not claim to answer every objection ({E}): supporters “admit that the variation requires monitoring”.</p>'),
    it('lsat-rsf-982', 3, 'function of a paragraph', 'The primary function of the third paragraph is to',
      ['report evidence on how conferences work and note why it is not conclusive', 'prove that conferences always reduce reoffending', 'describe the origin of the practice', 'object to conferences on grounds of equality', 'explain how facilitators are trained'],
      '<p>The paragraph opens “encouraging but not conclusive” and gives results and cautions. {A}. {B} is wrong because reoffending fell only in some trials.</p>'),
    it('lsat-rsf-983', 3, 'detail', 'According to the passage, a conference is held',
      ['after the offender has admitted responsibility', 'before any offence is reported', 'in place of any admission', 'only in New Zealand', 'with no facilitator'],
      '<p>Paragraph 1. {A}.</p>'),
    it('lsat-rsf-984', 4, 'function of a phrase', 'The author mentions studies that assigned cases “by lot” primarily in order to',
      ['describe a research design that makes the comparison fairer, while noting that it still has a limit', 'show that cases are decided by chance in court', 'argue that offenders should be chosen at random', 'prove that conferences cost less', 'criticise the use of volunteers in every study'],
      '<p>Assignment by lot compares like groups; the author then notes that willingness to take part still cannot be separated out. {A}.</p>'),
    it('lsat-rsf-985', 4, 'function of an example', 'The mention of domestic violence in the fourth paragraph primarily serves to',
      ['give an instance in which the offender’s stronger position may let pressure on the victim go unnoticed', 'show that conferences work best for such offences', 'argue that such cases should be tried by lot', 'prove that victims never forgive', 'describe how plans are written'],
      '<p>It illustrates “the offender is in a stronger position”, which is where coercion is a concern, and is followed by the responses of screening and withdrawal. {A}.</p>'),
    it('lsat-rsf-986', 5, 'inference', 'The passage suggests that, in the typical programme, a conference',
      ['does not remove the court’s power to impose a sentence if the plan is not followed', 'replaces the court entirely', 'is open only to adults', 'is held without the victim', 'always produces the same plan'],
      '<p>Paragraph 2: a court or prosecutor “generally keeps the power to approve the plan or to impose a sentence”. {A}. Plans differ ({E}), as paragraph 4 says.</p>'),
    it('lsat-rsf-987', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Restorative conferences give harmed people a voice that trials leave out, with encouraging but mixed evidence and real concerns, and so ask whether the courts’ questions are enough.', 'Restorative justice should replace criminal courts.', 'Conferences always lower reoffending.', 'Trials should ignore victims.', 'New Zealand invented all criminal justice.'],
      '<p>The final paragraph rejects replacement and poses the question about the courts’ questions. {A}. {B} is the view the author says almost none of its advocates hold.</p>'),
  ],
};
})();

// ---- sf-butterfly-mimicry ----
export const sf_butterfly_mimicry = (() => {
// LSAT RC passage (natural science): mimicry in butterflies. Original, written for fibub.
const it = rc('p70');
return {
  group: 'p70',
  passage: { title: 'Passage: the butterfly that wears a warning', passage: `<p>Birds that eat butterflies learn quickly which ones to avoid. A butterfly that is bitter or poisonous, because as a caterpillar it fed on toxic plants, gains protection by advertising the fact with bright colours, and a bird that has once been sickened by a species will leave it alone. In the nineteenth century, the English naturalist Henry Walter Bates noticed in the forests of the Amazon that some edible butterflies closely resemble toxic ones. He proposed that the resemblance is a defence: a palatable species that looks like an unpalatable one is attacked less often. This form of mimicry, now called Batesian, is a kind of bluff.</p>
<p>Bates’s idea explained one pattern, but a German naturalist, Fritz Müller, noticed another. Several toxic species in the same region often look alike, and Müller argued that this too is useful. A young bird must sacrifice a few butterflies in order to learn what to avoid. If each toxic species had its own pattern, each would lose the same number of individuals to this education. If they share a pattern, the cost is divided among them, and all are better off. Müllerian mimicry is therefore not a bluff but a form of cooperation, even though no species intends it.</p>
<p>The two kinds are not easy to tell apart without knowing which species are palatable, and the line between them may blur. A species that is mildly distasteful may mimic a more toxic one and benefit from both effects. Batesian mimicry also has an unusual requirement: it works only while mimics are fewer than the models. If edible mimics become common, birds will find many that are harmless and may learn that the pattern means nothing. Because of this, mimics tend to be rare in comparison with their models, and some species have evolved more than one pattern, so that no single form becomes too frequent.</p>
<p>The mechanism of the resemblance has been clarified in recent years. In several butterfly genera, wing patterns are controlled by a small number of genes, and a change in one of them can switch a pattern from one form to another. Genetic comparisons of species that look alike show that in some cases the mimic has borrowed the pattern genes from its model through occasional interbreeding, rather than evolving the same colours separately. This adds an unexpected twist to Müller’s idea: the benefit of sharing a pattern may be so great that natural selection favours the sharing of the genes themselves.</p>
<p>Mimicry has long been treated as one of the clearest demonstrations of natural selection, since the resemblance is too exact to be a coincidence and too useful to be an accident. The recent work suggests that it is also a window on how selection can draw on a shared stock of genetic material, rather than building each solution from nothing.</p>` },
  items: [
    it('lsat-rsf-991', 2, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['Two kinds of mimicry are explained in turn, a complication is noted, new genetic evidence is described, and a general lesson is drawn.', 'A single theory is described and then abandoned.', 'A list of species is given with their habitats.', 'Two naturalists are compared with regard to their nationality.', 'A problem is stated and left unresolved.'],
      '<p>P1 Batesian; P2 Müllerian; P3 complications; P4 genetics; P5 lesson. {A}.</p>'),
    it('lsat-rsf-992', 3, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['present a second form of mimicry and explain its benefit', 'refute Bates’s theory', 'describe how butterflies are poisoned', 'explain the genetics of wing patterns', 'argue that birds cannot learn'],
      '<p>Müller’s idea is introduced as “another” pattern, with the benefit of shared cost. {A}. It does not refute Bates ({B}); it adds to him.</p>'),
    it('lsat-rsf-993', 3, 'detail', 'According to the passage, Batesian mimicry works only while',
      ['mimics are fewer than the models they resemble', 'mimics are poisonous', 'models are rare', 'birds cannot see colour', 'all species share one pattern'],
      '<p>Paragraph 3 says so. {A}.</p>'),
    it('lsat-rsf-994', 4, 'function of a sentence', 'The author explains that a young bird “must sacrifice a few butterflies in order to learn” in order to',
      ['show why species that share a pattern split a cost that each would otherwise bear alone', 'prove that birds are cruel', 'argue that mimicry is a bluff', 'describe how toxins are stored', 'suggest that young birds are never fooled'],
      '<p>It supports the claim that a shared pattern divides the cost of educating predators. {A}. The bluff concerns Batesian mimicry ({C}).</p>'),
    it('lsat-rsf-995', 4, 'inference', 'The passage suggests that a species of edible butterfly that has evolved several different patterns, each resembling a different toxic model, is likely to',
      ['keep each pattern from becoming so common that birds learn the pattern is harmless', 'be less safe than a species with one pattern', 'be toxic itself', 'share its genes with birds', 'be common in every region'],
      '<p>Paragraph 3 says some species have more than one pattern “so that no single form becomes too frequent”. {A}.</p>'),
    it('lsat-rsf-996', 5, 'application', 'Which one of the following findings would most clearly support the passage’s claim that a pattern may spread between species through interbreeding?',
      ['A mimic’s pattern genes closely match those of its model and differ from those of its close non-mimicking relatives.', 'Two toxic species share a colour but have unrelated genes for it.', 'A mimic is edible.', 'Birds avoid brightly coloured butterflies.', 'A butterfly has wings of two colours.'],
      '<p>Borrowing by interbreeding predicts that the mimic’s genes resemble the model’s more than those of its own relatives. {A}. {B} would point to separate evolution of the same colours.</p>'),
    it('lsat-rsf-997', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Mimicry in butterflies takes two forms, Batesian and Müllerian, and recent genetic work shows that selection can use shared genes to produce it.', 'All butterflies are poisonous.', 'Bates was wrong and Müller was right.', 'Mimicry is a coincidence.', 'Birds cannot learn to avoid colours.'],
      '<p>The passage covers both kinds and the new genetics, ending on the shared stock of genes. {A}. It treats both men’s ideas as correct for different cases ({C}).</p>'),
  ],
};
})();

// ---- sf-commons-governance ----
export const sf_commons_governance = (() => {
// LSAT RC passage (social science): communities managing shared resources. Original, written for fibub.
const it = rc('p79');
return {
  group: 'p79',
  passage: { title: 'Passage: the pasture that nobody ruined', passage: `<p>In 1968 the ecologist Garrett Hardin published an essay called "The Tragedy of the Commons". He asked readers to imagine a pasture open to all herders. Each herder gains the full benefit of adding one more animal, but shares the cost of overgrazing with everyone else, so each has a reason to add animals until the pasture is ruined. Hardin concluded that shared resources must either be privatised or controlled by the state. The argument was elegant, widely taught, and used to justify policies that took forests, pastures and fisheries away from the communities that had used them.</p>
<p>The political scientist Elinor Ostrom spent decades asking whether the argument described what actually happens. She and her colleagues gathered studies of communities that had shared grazing land, forests, irrigation channels and fishing grounds, in places as different as the Swiss Alps, the Philippines, Japan and Spain, some for centuries. Many of these communities had avoided ruin without a private owner and without a distant government. In the Swiss village of Törbel, for example, villagers had since the thirteenth century limited the number of cows that each household could send to the high pasture to the number it could feed through the winter. The rule was written down, and rule-breakers were fined, so the arrangement rested on more than good feeling, and it lasted through centuries of changing populations and prices.</p>
<p>Ostrom did not argue that every commons succeeds, since many do not. Her aim was to learn what distinguishes those that survive. She found a set of features that recurred. Users knew who had the right to use the resource and where its boundaries lay. Rules were fitted to local conditions, and the people affected by the rules had a hand in making them. Someone, often a member of the community, watched whether the rules were followed, and punishments began mildly and grew with repeated offences. Disputes could be settled cheaply and quickly, and outside authorities left the community's right to organise itself alone.</p>
<p>Hardin's model contained a hidden assumption: the herders cannot talk to each other. Where they can, and where they can see each other's animals, the supposed tragedy is no longer a certainty but a possibility, and the outcome depends on the arrangements that people build. This helps explain why the model describes some cases well, such as open ocean fisheries where no community exists to set rules.</p>
<p>Ostrom was awarded the Nobel Prize in economics in 2009. Her work does not show that communities always manage resources better than markets or governments. It shows that the choice is not limited to those two, and that a policy that destroys a working local system in the name of preventing a tragedy may cause the very loss it claims to prevent.</p>` },
  items: [
    it('lsat-rsf-1001', 2, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A well-known argument is stated, evidence that challenges it is presented, features of successful cases are listed, a flaw in the argument is identified, and a conclusion is drawn.', 'A series of case studies is given, then a theory that explains none of them.', 'Two theories are compared and the passage declines to take sides.', 'A historical narrative is followed by a prediction.', 'A problem is posed and solved by a single policy.'],
      '<p>P1 Hardin; P2 Ostrom\'s evidence; P3 features; P4 the hidden assumption; P5 conclusion. {A}.</p>'),
    it('lsat-rsf-1002', 3, 'function of a paragraph', 'The primary function of the third paragraph is to',
      ['identify features that distinguish commons that survive', 'argue that every commons will succeed', 'describe the Swiss village of Törbel', 'explain Hardin\'s model', 'announce the Nobel Prize'],
      '<p>The paragraph begins by saying Ostrom wanted to "learn what distinguishes those that survive" and lists the features. {A}. It explicitly says that many commons do not succeed ({B}).</p>'),
    it('lsat-rsf-1003', 3, 'function of an example', 'The mention of Törbel primarily serves to',
      ['give an instance of a community that limited use of a shared resource for centuries without private ownership', 'show that herders cannot cooperate', 'support Hardin\'s argument', 'prove that all pastures are safe', 'describe the winter climate of the Alps'],
      '<p>Törbel is the example of a commons that avoided ruin by its own rules. {A}. It undercuts Hardin\'s argument ({C}).</p>'),
    it('lsat-rsf-1004', 4, 'function of a sentence', 'The statement that Hardin\'s model "contained a hidden assumption" primarily serves to',
      ['explain why the model fits some cases but not the communities Ostrom studied', 'show that Hardin was dishonest', 'prove that no tragedy of the commons can occur', 'introduce the Swiss example', 'describe how rules are enforced'],
      '<p>The assumption (herders cannot talk) explains both the model\'s failure with communities and its fit with open fisheries. {A}. The passage says the tragedy is "a possibility", not impossible ({C}).</p>'),
    it('lsat-rsf-1005', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['A commons whose users cannot identify one another or see one another\'s use is more likely to be overused.', 'Every commons that has rules will survive.', 'Privatisation always protects a resource.', 'Outside authorities should always make the rules.', 'Ostrom believed that markets never work.'],
      '<p>The passage says Hardin\'s model fits cases such as open ocean fisheries "where no community exists", and that the outcome depends on whether users can talk and see each other\'s use. {A}. Ostrom\'s work "does not show that communities always manage resources better" ({E} overstates).</p>'),
    it('lsat-rsf-1006', 5, 'application', 'Which one of the following arrangements most closely resembles a feature that the passage says is found in surviving commons?',
      ['A fishing village in which members choose a warden to check nets and fine rule-breakers at a modest rate that rises for repeat offenders', 'A distant ministry that sets a single quota for every fishing village in the country', 'A pasture open to anyone, with no records of who uses it', 'A forest owned by one family that excludes all others', 'A river from which anyone may take water without limit'],
      '<p>Paragraph 3 mentions monitoring by someone in or close to the community and graduated punishments. {A}. {B} fails the test of rules fitted to local conditions with the people affected involved.</p>'),
    it('lsat-rsf-1007', 5, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Communities can and often do manage shared resources successfully, so policies that assume the only choices are markets and states can cause harm.', 'Hardin\'s essay was entirely mistaken.', 'Only privately owned resources are ever protected.', 'The Nobel Prize was given for studying pastures.', 'Governments should never regulate fisheries.'],
      '<p>The last paragraph states this. {A}. The passage grants that Hardin\'s model describes some cases well ({B}), and it does not say governments should never regulate ({E}).</p>'),
  ],
};
})();

// ---- sf-arbitration-clauses ----
export const sf_arbitration_clauses = (() => {
// LSAT RC passage (law): mandatory arbitration clauses. Original, written for fibub.
const it = rc('p80');
return {
  group: 'p80',
  passage: { title: 'Passage: the clause that closes the courthouse door', passage: `<p>Many consumer and employment contracts contain a short clause, often several pages down, providing that any dispute will be settled by arbitration rather than in court. Arbitration is a private process in which a neutral person, chosen under rules set out in the contract, hears both sides and gives a decision that is binding and very hard to appeal. In commercial dealings between companies of similar size, it has long been popular because it is usually quicker than litigation and keeps business disputes out of the public record.</p>
<p>The spread of the clause into everyday contracts has led to a bitter argument. Supporters make three points. Arbitration is cheaper for the person with a small claim, since there are no court fees and little need for a lawyer. Its informality lets disputes be resolved in weeks rather than years. And because businesses save on the cost of defending lawsuits, they can offer lower prices. Several studies of employment disputes have found that employees who win in arbitration receive awards that are comparable to those in court, and that cases are resolved faster.</p>
<p>Critics reply that these virtues are exaggerated, and that the structure of the clause undermines them. Since a company writes the clause and uses it in thousands of contracts, it becomes a repeat customer of the arbitration provider, and the provider has a commercial interest in keeping that customer. Critics suspect, though it is difficult to prove, that arbitrators who rule too often for consumers find fewer appointments. Further, individual claims are so small that few people bring them at all, and the clause often forbids joining claims together in a group action, which is the only way that small harms of the same kind become worth pursuing. A company that overcharges a million customers by a few dollars each has nothing to fear from a procedure that requires each customer to claim separately.</p>
<p>The law has not settled the question. Courts in several countries have held that a clause is valid so long as the process is fair, while others have struck down clauses that bar group claims or that name a forum so costly or remote that the consumer could not realistically use it. Legislatures have prohibited the clause in some kinds of contract, such as those for personal loans or for claims of workplace harassment, while leaving it alone in others.</p>
<p>A fair assessment may be that arbitration is a legitimate procedure whose value depends on the conditions under which a person is bound to it. When both sides choose it freely, it can serve them well. When one side imposes it as the price of a service that the other can hardly refuse, the usual argument for enforcing contracts, that a bargain was freely made, has lost most of its force.</p>` },
  items: [
    it('lsat-rsf-1011', 2, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A practice is introduced, arguments for it and against it are set out, the state of the law is summarised, and a qualified conclusion is offered.', 'A statute is quoted and then applied to a hypothetical case.', 'The passage argues that arbitration should be abolished and gives no counterarguments.', 'The passage lists arbitrators in order of fairness.', 'A history of courts is followed by a plan for reform.'],
      '<p>P1 introduction; P2 supporters; P3 critics; P4 law; P5 conclusion. {A}. The conclusion is qualified, not an argument for abolition ({C}).</p>'),
    it('lsat-rsf-1012', 3, 'function of a paragraph', 'The primary function of the second paragraph is to',
      ['present the arguments made by supporters of arbitration clauses in consumer and employment contracts', 'criticise arbitration for its cost', 'explain the legal rule on group actions', 'describe the history of commercial arbitration', 'show that employees always lose'],
      '<p>The paragraph begins "Supporters make three points". {A}. Its last sentence is evidence for supporters, so {E} is wrong.</p>'),
    it('lsat-rsf-1013', 3, 'detail', 'According to the passage, in commercial disputes between companies of similar size arbitration has been favoured because it',
      ['is usually quicker than litigation and keeps disputes out of the public record', 'is free of all rules', 'always favours the larger company', 'was invented by legislatures', 'forbids group actions'],
      '<p>Paragraph 1. {A}.</p>'),
    it('lsat-rsf-1014', 4, 'function of an example', 'The example of a company that overcharges a million customers by a few dollars each serves primarily to',
      ['show how a ban on group claims can leave small, widespread harms without any practical remedy', 'prove that companies are dishonest', 'argue that customers should be paid for every error', 'describe how arbitrators are appointed', 'show that arbitration is quicker than a trial'],
      '<p>The example illustrates the sentence before it: group action is the only way small harms of one kind become worth pursuing. {A}. The author does not claim that companies are generally dishonest ({B}).</p>'),
    it('lsat-rsf-1015', 4, 'function of a sentence', 'The statement that critics suspect arbitrators who rule too often for consumers "find fewer appointments" serves primarily to',
      ['offer a possible bias that critics consider hard to prove', 'prove that arbitrators are corrupt', 'show that consumers win too often', 'describe the rules of the providers', 'support the supporters\' claim of speed'],
      '<p>The author adds "though it is difficult to prove", so this is a suspicion, not a finding. {A}. {B} overstates.</p>'),
    it('lsat-rsf-1016', 5, 'inference', 'The passage suggests that the author would regard an arbitration clause as most open to objection when',
      ['it is imposed in a take-it-or-leave-it contract for an essential service and also bars group claims', 'it is freely chosen by two businesses of similar size', 'it concerns a dispute that both sides want settled quickly and privately', 'it is used only in contracts that are negotiated line by line', 'it names a neutral and convenient forum'],
      '<p>The conclusion says the freely-made-bargain justification loses force when one side imposes the clause as the price of a service the other can hardly refuse, and paragraph 3 criticises the ban on group claims. {A}. The other options describe conditions the author thinks arbitration can serve well.</p>'),
    it('lsat-rsf-1017', 5, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Arbitration can be a legitimate procedure, but whether enforcing it is fair depends on whether the person bound by it had a real choice.', 'Arbitration is always cheaper than court.', 'Courts have banned arbitration everywhere.', 'Companies write clauses to hurt employees.', 'Arbitration should be limited to commercial disputes.'],
      '<p>The final paragraph states this. {A}. The passage says courts have upheld many clauses and legislatures banned them only in some contracts ({C}).</p>'),
  ],
};
})();

// ---- sf-language-nests ----
export const sf_language_nests = (() => {
// LSAT RC passage (social science): language nests for threatened languages. Original, written for fibub.
const it = rc('p199');
return {
  group: 'p199',
  passage: { title: 'Passage: raising a language in the nursery', passage: `<p>When the last fluent speakers of a language are grandparents, the usual response of governments is to offer classes. Children are taught vocabulary, grammar and songs for a few hours a week, and officials hope that a language lost at home can be rebuilt in the classroom. The results have been disappointing in a consistent way. Pupils pass examinations and can name the colours, yet they seldom use the language with one another, and as adults they pass it on to no one. A language is not preserved by being studied; it is preserved by being used to do things that matter to the speakers.</p>
<p>That insight lies behind a different approach, which began among the Māori people of New Zealand in the early 1980s and has since been copied in Hawaii, Finland and Canada. In a "language nest", very young children spend whole days in the care of older fluent speakers who talk to them only in the heritage language. The children are not taught the language; they are fed, comforted, scolded and amused in it, as any child acquires a first language. Within a few years a generation of children has emerged who speak the language as naturally as their grandparents did, and the nest has become a place where the old and the young are brought together.</p>
<p>Nests are no cure by themselves. A child who leaves the nest for a school conducted entirely in the majority language will often lose the heritage language within a few years, because it is no longer needed in the places where the child spends the day. Communities that have kept their gains have therefore extended the idea upward, building schools in the heritage language and training teachers to staff them. The strategy also depends on a resource that cannot be replaced: fluent elders. In many places the last elders are very old, and a nest can only begin while they are still able to take part, which gives the work a hard deadline that no budget can extend.</p>
<p>Critics have pointed out that nests reach only a small number of children and say little about the many languages that no longer have any fluent elders. This is true, but it shows the limit of the method rather than a fault in its principle. Where elders are available, the evidence suggests that no other measure has so reliably produced new speakers. Where they are not, communities must rely on recordings, written materials and adult learners who may one day take the elders’ place. Whatever the circumstances, the lesson of the nest remains that a language survives when children need it for their daily lives, and that policy should be judged by how much of a child’s day it fills, not by how many lessons it offers.</p>` },
  items: [
    it('lsat-rsf-1481', 2, 'function', 'The first paragraph primarily serves to',
      ['describe a common response to language loss and the reason it has been disappointing', 'argue that languages are not worth preserving', 'introduce the author’s account of a language nest', 'criticise elderly speakers', 'compare several countries’ education budgets'],
      '<p>The paragraph describes class-based efforts and their results, then states the lesson that use matters. {A}. The nest is introduced in paragraph 2 ({C}).</p>'),
    it('lsat-rsf-1482', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A familiar approach and its shortcomings are described, an alternative is explained, its limits are acknowledged, and an objection to it is answered.', 'A historical narrative is presented in date order with no evaluation.', 'Two methods are described and the author declines to compare them.', 'A theory is stated and then supported by a single detailed experiment.', 'A problem is posed and three unrelated solutions are listed.'],
      '<p>Paragraph 1: classes; 2: nests; 3: limits; 4: critics and the response. {A}.</p>'),
    it('lsat-rsf-1483', 3, 'function', 'The author mentions that children in language nests are "fed, comforted, scolded and amused" in the heritage language primarily to',
      ['illustrate that the children acquire the language by using it in daily life rather than by being taught it', 'suggest that nests are strict institutions', 'argue that care of children should be paid', 'show that elders dislike classrooms', 'prove that all children learn two languages equally well'],
      '<p>The sentence is paired with "The children are not taught the language". {A}.</p>'),
    it('lsat-rsf-1484', 4, 'function', 'The author’s discussion of children who leave the nest for a school in the majority language serves primarily to',
      ['show why the nest approach has to be extended beyond the early years', 'argue that nests should be abandoned', 'demonstrate that children cannot learn two languages', 'suggest that schools are unnecessary', 'criticise the Māori initiative'],
      '<p>The text says communities that kept their gains "extended the idea upward". {A}.</p>'),
    it('lsat-rsf-1485', 4, 'function', 'The reference to a "hard deadline that no budget can extend" most likely serves to',
      ['emphasise that the method depends on elders who are not a renewable resource', 'argue that nests are too costly', 'suggest that governments should spend less', 'criticise schools for being late', 'show that nests last only a few years'],
      '<p>The deadline arises because the "last elders are very old", so the nest "can only begin while they are still able". {A}.</p>'),
    it('lsat-rsf-1486', 4, 'function', 'The last paragraph’s treatment of the critics’ objection can best be described as',
      ['conceding that the objection identifies a limit, while denying that it undermines the principle', 'rejecting the objection as false', 'accepting that the method has failed', 'ignoring the objection', 'using the objection to argue for classroom teaching'],
      '<p>The author says "This is true, but it shows the limit of the method rather than a fault in its principle". {A}.</p>'),
    it('lsat-rsf-1487', 5, 'function', 'The final sentence of the passage serves primarily to',
      ['state a standard by which language policy should be judged', 'summarise the history of language nests', 'present a new objection to nests', 'introduce a fresh example from another country', 'argue that elders should be paid'],
      '<p>It generalises the lesson of the nest into a test for policy: how much of a child’s day it fills, not how many lessons it offers. {A}.</p>'),
  ],
};
})();

// ---- sf-res-ipsa ----
export const sf_res_ipsa = (() => {
// LSAT RC passage (law): res ipsa loquitur. Original, written for fibub.
const it = rc('p200');
return {
  group: 'p200',
  passage: { title: 'Passage: when the accident speaks for itself', passage: `<p>A claimant who sues for negligence must ordinarily prove what the defendant did wrong. Often that is impossible, because the person harmed was not in a position to see what went wrong and the evidence lies with the defendant. A patient who wakes from an operation with a surgical sponge inside her cannot say which member of the team left it there. A pedestrian struck by a barrel that rolls from a warehouse window cannot know how it was loaded. For such cases the law has long had a doctrine, known by its Latin name, <i>res ipsa loquitur</i>: the thing speaks for itself. When an accident is of a kind that does not normally happen without carelessness, and the cause was in the defendant’s control, a court may infer negligence from the accident alone.</p>
<p>The doctrine is easily misunderstood. It does not shift the whole burden to the defendant, nor does it make the defendant liable simply because something has gone wrong. What it does is permit a judge or jury to reason from ordinary experience: sponges do not wander into the bodies of patients when care has been taken, and barrels do not usually fall from windows in a well-run warehouse. The inference is one the defendant can answer. A defendant who shows that the barrel was stolen from the loading dock and thrown from the window by a stranger has given an explanation that removes the basis for the inference.</p>
<p>Courts have attached conditions to its use. The claimant must show that the event is of a type that ordinarily signals negligence, that the cause was within the control of the defendant, and that the claimant did not contribute to it. The second condition is the most contested. If two or more parties handled the thing in question, or if the defendant had passed it to others before the harm occurred, the argument that the defendant alone controlled the cause grows weaker. Some courts have responded by treating control broadly, as a matter of responsibility for the whole operation, and not narrowly, as physical possession at the moment of harm.</p>
<p>Critics fear that the doctrine rewards claimants for what they cannot prove and invites juries to punish defendants out of sympathy. The risk is real, yet it is smaller than it looks. The doctrine opens the door to a trial; it does not decide the result. A claimant who relies on it still faces a defendant free to call witnesses, produce records and explain what happened, and a jury free to be unconvinced. Properly confined, the doctrine does no more than recognise that a fair trial sometimes requires courts to draw conclusions from circumstances when direct evidence is held by only one side.</p>` },
  items: [
    it('lsat-rsf-1491', 2, 'function', 'The examples of the surgical sponge and the barrel in the first paragraph serve primarily to',
      ['illustrate cases in which the claimant cannot know what went wrong because the evidence lies with the defendant', 'show that surgeons are more careless than warehouse workers', 'argue that a defendant is always liable for accidents', 'define the Latin name of the doctrine', 'prove that negligence cannot be established'],
      '<p>The sentence before the examples states the problem: the person harmed "was not in a position to see what went wrong". {A}.</p>'),
    it('lsat-rsf-1492', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is presented, a legal doctrine that addresses it is explained, its conditions are discussed, and a criticism is answered.', 'A rule is stated and then repealed.', 'Two doctrines are contrasted and one is declared superior.', 'A series of cases is summarised without comment.', 'A criticism is stated at the outset and is not answered.'],
      '<p>Paragraph 1: problem and doctrine; 2: what it does and does not do; 3: conditions; 4: criticism and reply. {A}.</p>'),
    it('lsat-rsf-1493', 3, 'function', 'The author discusses a barrel stolen from the loading dock and thrown from a window primarily in order to',
      ['show that the inference of negligence can be answered by a defendant’s explanation', 'prove that warehouse owners are never responsible', 'illustrate a case in which the claimant contributed to the harm', 'argue that the doctrine should be abolished', 'explain why surgical sponges are left in patients'],
      '<p>The paragraph says "The inference is one the defendant can answer", and the stolen barrel is the example. {A}.</p>'),
    it('lsat-rsf-1494', 4, 'function', 'The author’s discussion of how courts treat "control" in the third paragraph serves primarily to',
      ['explain why one condition of the doctrine is the most contested and how courts have responded to the difficulty', 'show that the doctrine has been abandoned', 'argue that physical possession is irrelevant', 'prove that defendants never control anything', 'introduce the claimant’s own contribution'],
      '<p>The paragraph says the second condition "is the most contested" and describes broad and narrow readings. {A}. The author does not say possession is irrelevant ({C}), only that some courts read control more broadly.</p>'),
    it('lsat-rsf-1495', 4, 'function', 'The phrase "the doctrine opens the door to a trial; it does not decide the result" is intended primarily to',
      ['answer the critics’ concern by stressing that the defendant can still contest the case', 'suggest that trials are unnecessary', 'argue that juries are always sympathetic', 'show that the doctrine is complex', 'concede that the doctrine is unfair to defendants'],
      '<p>The sentence is followed by the point that the defendant can call witnesses and explain what happened. {A}.</p>'),
    it('lsat-rsf-1496', 4, 'function', 'The second paragraph primarily serves to',
      ['clarify what the doctrine permits a court to do and what it does not', 'criticise the doctrine for rewarding claimants', 'list the conditions courts have attached to the doctrine', 'give the history of the Latin name', 'argue that all accidents imply negligence'],
      '<p>The paragraph opens with "The doctrine is easily misunderstood" and explains its effect. The conditions come in paragraph 3 ({C}).</p>'),
    it('lsat-rsf-1497', 5, 'function', 'The final sentence of the passage serves primarily to',
      ['state the author’s overall justification for the doctrine when it is confined to proper limits', 'introduce a new condition for its use', 'call for the doctrine to be abolished', 'summarise the criticisms of the doctrine', 'give a further example of the doctrine in use'],
      '<p>"Properly confined" signals the author’s own conclusion: a fair trial sometimes needs inference when direct evidence is held by one side. {A}.</p>'),
  ],
};
})();

// ---- sf-school-start-times ----
export const sf_school_start_times = (() => {
// LSAT RC passage (social science): later school start times. Original, written for fibub.
const it = rc('p307');
return {
  group: 'p307',
  passage: { title: 'Passage: an hour more in bed', passage: `<p>Around the time of puberty, the body clock of an adolescent shifts later. Teenagers become sleepy later in the evening and wake later in the morning, a change that appears in many cultures and is not simply a matter of bad habits. Yet in many countries secondary schools open before eight o’clock, so that a student whose body wants to wake at nine is asked to be at a desk at half past seven. Sleep researchers have long argued that the result is a population of tired teenagers, and a growing number of school districts have responded by moving the first bell later.</p>
<p>The claims made for the change are broad. Advocates say that students who start later sleep longer, attend more regularly, concentrate better and are less likely to fall asleep in class. Some studies have also reported fewer car accidents among teenage drivers in districts that moved their start times. Such findings are encouraging, but they should be read with care. Most of the studies compare a district before and after a change, with no comparison group, so other changes in the same year may be responsible. The gains in test scores, where they appear, are usually small, and the extra sleep gained is often a good deal less than the hour by which the bell was moved, since many students simply go to bed later.</p>
<p>The costs are also real, though they are rarely counted in the research. Many districts run a single fleet of buses in successive waves, carrying older students first and younger ones afterward. Moving the high school later means moving the elementary school earlier, or buying more buses, and a family whose seven-year-old must now wait at a stop in the dark may judge the trade a poor one. After-school sports and jobs run later into the evening. Teachers with young children of their own must find different child care. Parents who start work early face a similar difficulty in getting younger children to school on time. None of these obstacles is insurmountable, but each falls on specific people, who may not be the ones who gain.</p>
<p>The right question, then, is not whether a later start helps sleepy teenagers, since on the whole it probably does, but who will bear the costs and whether they can be reduced. A district with spare buses and short routes may find the change cheap; one with long rural routes may find it very costly. For that reason the decision is best left to individual districts, which know their own roads and families, and not imposed by a single rule for a whole country. What a wise district will not do is to make the change on the strength of the research alone, ignoring the problems it will create.</p>` },
  items: [
    it('lsat-rcs-2001', 2, 'function of a paragraph', 'The first paragraph functions primarily to',
      ['describe a mismatch between adolescents’ body clocks and school schedules', 'argue that teenagers should sleep less', 'present the costs of a policy change', 'criticise the research on sleep', 'compare school districts'],
      '<p>It sets out the shift in the body clock and the early start of schools. {A}. The costs appear in paragraph 3.</p>'),
    it('lsat-rcs-2002', 3, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['report the benefits claimed for later start times and explain why the evidence for them should be treated cautiously', 'argue that later start times have no benefits', 'describe how buses are scheduled', 'compare teenage drivers with adult drivers', 'present the author’s final recommendation'],
      '<p>It lists the claims, then qualifies them: no comparison group, small gains, less extra sleep than expected. {A}. {B} overstates; the author later grants the change "probably" helps.</p>'),
    it('lsat-rcs-2003', 3, 'function', 'The author mentions "a family whose seven-year-old must now wait at a stop in the dark" primarily to',
      ['illustrate how the costs of a change may fall on people other than those who benefit', 'show that elementary schools should start later', 'argue that buses are unsafe', 'suggest that families dislike school', 'prove that later starts are impossible'],
      '<p>The example follows the point that the costs fall on people other than teenagers. The paragraph ends: "each falls on specific people, who may not be the ones who gain." {A}.</p>'),
    it('lsat-rcs-2004', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is described, claimed benefits are examined critically, overlooked costs are presented, and a conclusion is drawn about how to decide.', 'A theory is proposed and disproved.', 'Two school systems are compared in detail.', 'A history of bus routes is given in order.', 'An experiment is described step by step.'],
      '<p>P1 the mismatch; P2 the claims and their weakness; P3 the costs; P4 the conclusion on who decides. {A}.</p>'),
    it('lsat-rcs-2005', 4, 'function', 'The author’s observation that the extra sleep gained is often less than the hour by which the bell was moved serves primarily to',
      ['qualify the claim that later start times lead to much longer sleep', 'show that teenagers dislike mornings', 'prove that districts should not change their schedules', 'explain why buses run in waves', 'argue that sleep is unimportant'],
      '<p>It appears in the paragraph that urges care about the findings, and explains that many students go to bed later. {A}. The author does not oppose the change.</p>'),
    it('lsat-rcs-2006', 4, 'function of a paragraph', 'The final paragraph primarily serves to',
      ['state a conclusion about how the decision should be approached and by whom it should be made', 'introduce a new body of evidence', 'summarise the research on teenage driving', 'argue that national rules are best', 'reject the idea that sleep matters'],
      '<p>It reframes the question, says the decision is best left to districts and warns against relying on research alone. {A}. {D} contradicts it.</p>'),
    it('lsat-rcs-2007', 5, 'inference', 'The passage most strongly supports which one of the following?',
      ['A district with long rural bus routes may find a later high-school start more costly than a compact urban district would.', 'Later start times raise test scores in every district.', 'No district can afford to change its start times.', 'Teenagers who start later always sleep an extra hour.', 'The author thinks sleep research is worthless.'],
      '<p>Paragraph 4: one with long rural routes "may find it very costly". {A}. {D} contradicts paragraph 2.</p>'),
  ],
};
})();

// ---- sf-oral-formulae ----
export const sf_oral_formulae = (() => {
// LSAT RC passage (humanities): formulas in oral epic poetry. Original, written for fibub.
const it = rc('p308');
return {
  group: 'p308',
  passage: { title: 'Passage: the poet who never wrote it down', passage: `<p>Readers of the Greek epics attributed to Homer notice at once how often the same phrases return. Dawn is "rosy-fingered" again and again, the sea is "wine-dark", and Achilles is "swift-footed" even when he is sitting still. For a long time critics treated these epithets as ornaments, or as signs of a poet’s fondness for a favourite turn of phrase. In the 1920s a young American scholar, Milman Parry, proposed a different view. The phrases, he argued, were not decorations but tools. Each fitted a particular stretch of the poetic line, so that a singer composing aloud, with no time to revise, could always reach for a ready-made piece that scanned correctly and finished the thought.</p>
<p>To test the idea, Parry travelled in the 1930s to the Balkans, where singers still performed long narrative songs accompanied by a one-stringed instrument. He recorded them on discs and found that the singers did not memorise a fixed text. They rebuilt each song as they sang it, from stock phrases and stock scenes, so that two performances by the same man might differ by hundreds of lines. Yet the singers, asked whether they had sung the same song twice, said that they had. For them the song was not a particular string of words but a story and a way of telling it. Parry’s conclusion was that the repeated phrases of Homer were the traces of a similar tradition, handed down and refined over generations of singers before anyone wrote the poems down.</p>
<p>The consequences were large. If the epics grew out of such a tradition, the question "Who wrote the Iliad?" may be the wrong one, since no single author fixed the text on a page. Some scholars have also argued that the poems should be judged by the standards of live performance and not of literature composed at a desk. It has also prompted a further question: how much of any surviving poem belongs to the tradition, and how much to the particular singer whose performance happened to be taken down.</p>
<p>Parry’s theory has not gone unchallenged. Critics point out that the Balkan songs differ from the Greek epics in many ways, and that a comparison across three thousand years and a different language can prove only so much. Others protest that treating the formulas as mere tools makes the poet a kind of machine. Careful readers have noticed that Homeric poets sometimes bend a stock phrase at a moment of great feeling, and that an epithet can gain pathos from contrast, as when a "swift-footed" hero lies motionless. The more recent view is that the formulas are both a tool and an art: a framework that made composition in performance possible, and a language that skilled singers could use with great subtlety.</p>` },
  items: [
    it('lsat-rcs-2008', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['introduce a puzzle about repeated phrases in Homer and present Parry’s proposed answer', 'argue that Homer did not exist', 'describe the Balkan singers', 'criticise Parry’s theory', 'compare Greek poetry with modern verse'],
      '<p>It notes the repetition, says critics saw ornament, and sets out Parry’s view that the phrases were tools. {A}. The Balkan fieldwork is in paragraph 2.</p>'),
    it('lsat-rcs-2009', 3, 'function', 'The author mentions that Achilles is called "swift-footed" even when he is sitting still primarily in order to',
      ['give an example of a repeated phrase used without regard to the situation', 'show that Achilles was slow', 'argue that epithets are always accurate', 'suggest that the singers were inattentive', 'illustrate the one-stringed instrument'],
      '<p>It is one of the examples of repeated epithets that critics once took for ornament. {A}. In paragraph 4 the same hero is used for a different point: the epithet can gain pathos by contrast.</p>'),
    it('lsat-rcs-2010', 3, 'function', 'The reference to the singers’ view that they had sung "the same song" twice serves primarily to',
      ['show that the singers understood a song as a story and a way of telling it rather than as a fixed text', 'prove that singers memorised every word', 'argue that the singers were dishonest', 'show that the recordings were faulty', 'illustrate the length of Greek epics'],
      '<p>The author explains that "the song was not a particular string of words but a story and a way of telling it." {A}.</p>'),
    it('lsat-rcs-2011', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzle is presented with an explanation, the explanation is tested and its consequences are drawn, and objections and a refined view are given.', 'A theory is stated and then confirmed without objection.', 'Two poets are compared line by line.', 'A history of Greece is given in order.', 'A single formula is traced through the poems.'],
      '<p>P1 puzzle and Parry’s explanation; P2 the fieldwork test; P3 consequences; P4 criticisms and the more recent view. {A}.</p>'),
    it('lsat-rcs-2012', 4, 'function of a paragraph', 'The fourth paragraph functions primarily to',
      ['present objections to Parry’s theory and a view that combines its strengths with the critics’ points', 'repeat the evidence from the Balkans', 'reject the theory entirely', 'describe how the poems were written down', 'introduce a new theory unrelated to Parry'],
      '<p>It begins with "Parry’s theory has not gone unchallenged," gives objections, and ends with the "both a tool and an art" view. {A}.</p>'),
    it('lsat-rcs-2013', 4, 'function', 'The author’s reference to a "swift-footed" hero who "lies motionless" serves primarily to',
      ['illustrate that a stock epithet can take on added feeling from its context', 'show that the epithets were chosen by accident', 'argue that Achilles never moved', 'support the claim that formulas are mere ornament', 'criticise the Balkan singers'],
      '<p>The author says an epithet "can gain pathos from contrast" and gives this example. {A}.</p>'),
    it('lsat-rcs-2014', 5, 'inference', 'The passage most strongly supports which one of the following?',
      ['If the epics grew from a tradition of singing in performance, it may be misleading to look for a single author who fixed the text.', 'Parry’s theory has been abandoned by all scholars.', 'The Balkan singers memorised their songs word for word.', 'Homeric poets never varied stock phrases.', 'The Iliad was written down before it was performed.'],
      '<p>Paragraph 3 says exactly this. {A}. The others contradict paragraphs 2 and 4.</p>'),
  ],
};
})();

// ---- sf-judicial-notice ----
export const sf_judicial_notice = (() => {
// LSAT RC passage (law): judicial notice. Original, written for fibub.
const it = rc('p407');
return {
  group: 'p407',
  passage: { title: 'Passage: facts a court need not be shown', passage: `<p>A trial is, in large part, a contest over facts, and the party who asserts a fact is generally expected to prove it with witnesses or documents. But no court demands proof that the sun rises in the east, that Tuesday follows Monday, or that a particular city lies in a particular country. To insist on evidence of such matters would waste time and make the law look foolish. The doctrine of judicial notice permits a judge to treat certain facts as established without formal proof, and it is among the quietest of the law’s tools, seldom noticed except when it is misused.</p>
<p>The doctrine rests on two ideas, and the law usually recognises both. The first is that some facts are so widely known within the community that no reasonable person would dispute them. The second is that other facts, though not common knowledge, can be checked quickly and reliably against sources whose accuracy cannot be questioned, such as an official calendar or an established reference map. The first category saves the court from ceremony; the second saves it from needless disputes. In both, the rule that governs is that the fact must be beyond reasonable dispute. A judge may notice that an ordinary week has seven days, but not that a particular witness was probably tired.</p>
<p>Difficulties begin when the line between these categories and a judge’s private knowledge blurs. A judge who happens to know something about the trade at issue, or who sits on a case about a neighbourhood that she knows well, may feel that she is simply noticing a fact. In truth she is offering evidence that no party has had the chance to challenge. The law therefore requires that parties be told when a judge proposes to take notice of a matter, so that they can object or explain why the fact is open to doubt. The protection is modest, but it is the difference between a court that reasons from shared knowledge and one that decides on the strength of one person’s experience.</p>
<p>The internet has sharpened the problem. A judge can now check a fact in seconds, and the temptation to treat any online source as authoritative is strong. Yet the quality of such sources varies enormously. A mapping service may be reliable on the distance between two towns and quite unreliable on the cause of an illness. Some courts have accepted the content of well-established official websites while rejecting the claims of commercial or anonymous ones. That pragmatic approach seems right. The test has never been how easily a fact can be found, but whether, once found, it is beyond reasonable dispute, and the ease of searching does nothing to change that standard.</p>` },
  items: [
    it('lsat-rcs-2101', 2, 'function of a paragraph', 'The first paragraph functions primarily to',
      ['introduce the doctrine of judicial notice by describing the facts that courts do not require to be proved', 'argue that trials should be abolished', 'criticise judges who misuse the doctrine', 'describe the effect of the internet on courts', 'give the history of calendars'],
      '<p>Paragraph 1 states why courts do not demand proof of obvious facts and introduces the doctrine. {A}. The criticism of misuse comes later and is not developed here ({C}).</p>'),
    it('lsat-rcs-2102', 2, 'function of a phrase', 'The author mentions that a judge may notice that an ordinary week has seven days, but not that a particular witness was probably tired, in order to',
      ['contrast a fact beyond reasonable dispute with one that is open to doubt', 'show that witnesses are often tired', 'argue that weeks should be shorter', 'prove that judges are reliable', 'describe how calendars are made'],
      '<p>The two examples illustrate the rule that the fact must be beyond reasonable dispute. {A}.</p>'),
    it('lsat-rcs-2103', 3, 'structure', 'Which one of the following best describes the organisation of the second paragraph?',
      ['It describes two ideas on which the doctrine rests and then states the standard that governs both.', 'It states a rule and then lists several exceptions.', 'It criticises a doctrine and then offers an alternative.', 'It narrates a case and draws a moral.', 'It compares the law of two countries.'],
      '<p>The paragraph presents the "two ideas" and then says that in both the fact must be beyond reasonable dispute. {A}.</p>'),
    it('lsat-rcs-2104', 3, 'function of a sentence', 'The statement that a judge who notices a fact from private knowledge "is offering evidence that no party has had the chance to challenge" serves primarily to',
      ['explain why the blurring of notice and private knowledge is a problem', 'prove that judges are dishonest', 'argue that judges should never use their own knowledge of anything', 'show that parties should not object', 'describe how evidence is stored'],
      '<p>It explains the difficulty named at the start of the paragraph, which is that private knowledge can pass as notice. {A}. The author does not say judges are dishonest ({B}); she says the judge may feel she is merely noticing.</p>'),
    it('lsat-rcs-2105', 4, 'purpose of a requirement', 'The requirement that parties be told when a judge proposes to take notice of a matter is described in the passage primarily as a way of',
      ['giving parties the chance to object or to explain why the fact is open to doubt', 'speeding up trials by removing objections', 'preventing judges from using any reference source', 'limiting notice to facts known to the judge alone', 'replacing the rule that a fact must be beyond reasonable dispute'],
      '<p>Paragraph 3 says parties are told "so that they can object or explain why the fact is open to doubt". {A}. The requirement is called a modest protection, not a replacement for the standard ({E}).</p>'),
    it('lsat-rcs-2106', 4, 'structure', 'Which one of the following best describes the role of the fourth paragraph in the passage?',
      ['It shows how a new technology puts pressure on the doctrine and restates that the standard is unchanged.', 'It abandons the doctrine described earlier.', 'It introduces a second, unrelated doctrine.', 'It reports an experiment on judges.', 'It argues that the internet should replace evidence.'],
      '<p>Paragraph 4 describes the internet’s effect, the variation in quality of sources, and concludes that the test "has never been how easily a fact can be found". {A}.</p>'),
    it('lsat-rcs-2107', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Judicial notice lets courts treat facts beyond reasonable dispute as established, but it must be kept apart from a judge’s private knowledge and from the mere ease of finding information.', 'Judicial notice should be abolished because judges can search the internet.', 'Judges may notice any fact they happen to know well.', 'Only facts found in official websites may be proved at trial.', 'The doctrine of judicial notice applies only to calendars and maps.'],
      '<p>The passage states the doctrine, its standard, and two threats to it: private knowledge and easy online sources. {A}. {C} is the very mistake the author warns against; {D} and {E} are too narrow.</p>', 'Choosing a claim that is true of one paragraph but omits the warnings about misuse.'),
  ],
};
})();

// ---- sf-history-of-the-index ----
export const sf_history_of_the_index = (() => {
// LSAT RC passage (humanities): how the book index changed reading. Original, written for fibub.
const it = rc('p408');
return {
  group: 'p408',
  passage: { title: 'Passage: the index and the habits of readers', passage: `<p>To find a passage in a scroll, one had to unroll it. Readers of the ancient world, working with long rolls of papyrus, could hardly skip to the middle and glance at a line; they read from the beginning, or they remembered where something was. When the codex, a stack of bound pages, replaced the roll, jumping to a particular place became possible, but only if one knew where to look. The next step, a tool that told the reader where to look, took centuries to develop, and its progress was slower and less steady than the modern reader, for whom an index is a matter of course, might expect.</p>
<p>The earliest systematic aids appeared in the thirteenth century, in the hands of preachers and scholars who needed to find passages across enormous texts such as the Bible. Compilers produced lists of words, with references to where the words appeared, and these concordances were the product of years of labour by teams. They were not indexes in the modern sense, because the books they served had no page numbers, and so a reference had to be given by chapter and by a letter marking a division of the chapter. Even when alphabetical order was used, it was often applied only to the first letter of each word, because arranging a long list by all its letters was thought needless or pedantic.</p>
<p>The printing press, with its identical copies, made a crucial difference. Once every copy of a book had the same pages, a number printed on each page meant the same thing to every reader, and an index could point to it. Printers began to advertise the new feature, and a book that included a careful index could be sold as more useful than one without it. By the sixteenth century an index had become something that readers expected of a serious work, and scholars who failed to provide one were sometimes mocked for their carelessness.</p>
<p>The index changed what it meant to read. A reader with an index no longer had to proceed through a book from the first page to the last. She could consult it, taking from it what she needed and leaving the rest, in the way that people now use reference works. Dipping into books was not new, but the index made it routine. Some thinkers worried that the habit would make readers shallow, since a reader who looked up a single topic would miss the argument within which it sat. The worry was not groundless, but it overlooked what the index made possible: a reader could now compare what several books said on one subject, and test an author’s claim against another’s. A device that seemed a mere convenience had become a tool for criticism.</p>` },
  items: [
    it('lsat-rcs-2111', 2, 'function of a paragraph', 'The primary function of the first paragraph is to',
      ['describe the difficulty of finding a passage in early forms of the book and introduce the later development of the index', 'argue that scrolls were better than codices', 'describe the invention of printing', 'criticise modern readers', 'explain how papyrus was made'],
      '<p>Paragraph 1 moves from scrolls to codices to the need for a tool that tells the reader where to look. {A}. Printing is introduced later ({C}).</p>'),
    it('lsat-rcs-2112', 2, 'function of a sentence', 'The author mentions that books of the thirteenth century had no page numbers primarily in order to',
      ['explain why early concordances could not be indexes in the modern sense', 'argue that early books were poorly made', 'show that printers invented the concordance', 'suggest that concordances were unnecessary', 'describe the first printed books'],
      '<p>The sentence says concordances were not indexes "in the modern sense" because without page numbers references had to be given by chapter and division. {A}.</p>'),
    it('lsat-rcs-2113', 3, 'structure', 'Which one of the following best describes the organisation of the passage?',
      ['It traces a development in stages and ends by considering its effect on reading and a criticism of it.', 'It states a thesis and rejects it in the last paragraph.', 'It compares two modern reference works.', 'It lists the contents of a famous index.', 'It describes a single experiment and its results.'],
      '<p>Paragraphs 1-3 trace the stages (scroll, codex, concordance, printed index); paragraph 4 considers the effect on reading and a worry about it. {A}.</p>'),
    it('lsat-rcs-2114', 3, 'function of a phrase', 'The reference to arranging alphabetical lists by the first letter only serves primarily to',
      ['show that early indexing practice was less systematic than readers today might assume', 'prove that medieval scholars could not read', 'argue that alphabetical order is unnecessary today', 'describe how the printing press was built', 'suggest that concordances were useless'],
      '<p>The detail illustrates the slow and uneven progress mentioned in paragraph 1, and the view that full alphabetical order was "needless or pedantic". {A}.</p>'),
    it('lsat-rcs-2115', 4, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['explain why printing made a reliable index possible and how the index came to be expected of serious works', 'argue that printers were dishonest', 'describe the work of preachers', 'criticise scholars who wrote without indexes', 'show that page numbers are unnecessary'],
      '<p>Identical copies meant a page number meant the same thing to every reader; printers advertised the feature and it became expected. {A}. The mockery of careless scholars is a detail, not the purpose ({D}).</p>'),
    it('lsat-rcs-2116', 4, 'function of a sentence', 'The sentence beginning "The worry was not groundless" serves primarily to',
      ['grant that a criticism has some force before pointing to a benefit the critics overlooked', 'reject the criticism without qualification', 'accept the criticism and end the passage', 'introduce an unrelated topic', 'argue that readers were shallow'],
      '<p>The author concedes the worry and then adds "but it overlooked what the index made possible". {A}. It does not reject the criticism outright ({B}).</p>'),
    it('lsat-rcs-2117', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['The index developed slowly and, once supported by printing, changed reading from a sequential activity into one that could consult and compare books.', 'The index is a modern invention that has no history.', 'The codex made indexes unnecessary.', 'Readers who use indexes understand books less well than others.', 'Concordances were the same as modern indexes.'],
      '<p>The passage traces the slow development, the effect of printing, and the change in reading that the index brought. {A}. {D} is the worry the author partly answers, not the author’s own view.</p>', 'Choosing {D}: the author reports the worry but argues it overlooked what the index made possible.'),
  ],
};
})();

// ---- sf-precedent ----
export const sf_precedent = (() => {
// LSAT RC passage (law): why courts follow earlier decisions. Original, written for fibub.
const it = rc('p509');
return {
  group: 'p509',
  passage: { title: 'Passage: the weight of earlier decisions', passage: `<p>In the common-law tradition, a court faced with a dispute does not begin from a blank page. It looks for earlier decisions on similar facts and, in general, follows them. This habit, summed up in the Latin phrase stare decisis, "to stand by things decided", is so familiar to lawyers that its oddness is easily missed. A judge is not a scholar who can follow an argument wherever it leads, but an official who must often reach a result that she would not herself have chosen, because a judge in an earlier case chose otherwise.</p>
<p>The usual justifications are practical. Following precedent makes the law predictable: a business that has signed a contract on the strength of a settled rule can plan, and a person who is advised that a course of conduct is lawful can rely on that advice. It makes the law even-handed, since like cases are treated alike whoever the parties happen to be. And it saves effort, because courts need not reargue every principle in every dispute. A fourth justification is more modest and perhaps more telling: the judge in the earlier case may simply have been right, and a rule that has survived many challenges has been tested in a way that a fresh opinion has not.</p>
<p>These benefits come at a price, which is that mistakes can be preserved. A rule that was unwise when it was laid down, or that has become so as society has changed, may continue to govern because no litigant can persuade a court to depart from it. Most legal systems therefore allow some release. A higher court may overrule an earlier decision, usually only when the rule has proved unworkable, rests on reasoning that has since been discredited, or has been so widely contradicted by later cases that it no longer represents settled law. Lower courts, by contrast, are bound by the decisions of higher courts and generally cannot make that choice for themselves. They may, however, distinguish an earlier case, that is, point to a difference in the facts that makes the old rule inapplicable. Skilful distinguishing is one of the main ways in which the law changes by degrees.</p>
<p>The balance is delicate. If courts overruled too readily, the predictability that justifies the practice would be lost, and judges would be seen as writing the law according to their preferences. If they overruled too rarely, errors would harden into custom, and the law would fall behind the society it governs. Defenders of the system argue that this tension is not a defect to be removed but the means by which stability and growth are kept in a workable relationship. The rule that a court should follow what has been decided, unless it has good reason to do otherwise, is simple to state and demanding to apply, and the quality of a legal system may fairly be judged by how its judges handle that "unless".</p>` },
  items: [
    it('lsat-rcs-3001', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain why courts follow earlier decisions and how the practice is balanced against the need for change', 'argue that precedent should be abolished', 'describe the history of a single court', 'compare common law with civil law in detail', 'report the results of a survey of judges'],
      '<p>The passage gives the practice, its justifications, its costs, the means of release, and the balance. {A}. It defends neither abolition nor unlimited deference ({B}).</p>'),
    it('lsat-rcs-3002', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['present reasons commonly given for following precedent', 'criticise the practice of following precedent', 'describe how a court may overrule an earlier case', 'introduce an unrelated legal doctrine', 'define the Latin phrase for the first time'],
      '<p>It lists predictability, even-handedness, economy of effort and the chance that the earlier judge was right. {A}. The Latin phrase is defined in paragraph 1 ({E}); overruling is in paragraph 3 ({C}).</p>'),
    it('lsat-rcs-3003', 3, 'function of a sentence', 'The author’s statement that "the judge in the earlier case may simply have been right" serves primarily to',
      ['offer a justification for precedent that rests on the quality of the earlier decision rather than on convenience', 'argue that earlier judges were never mistaken', 'suggest that judges should not think for themselves', 'show that courts follow precedent only from laziness', 'introduce the idea of overruling'],
      '<p>The author calls it a "more modest" justification and notes that a rule that has survived many challenges has been tested. {A}. The author does not say earlier judges are never wrong; paragraph 3 begins with the danger of preserved mistakes ({B}).</p>'),
    it('lsat-rcs-3004', 3, 'function', 'The author’s reference to a business that has signed a contract on the strength of a settled rule is intended to illustrate',
      ['how precedent makes the law predictable so that people can plan', 'why contracts are unenforceable', 'how a higher court may overrule a lower court', 'why judges prefer commercial cases', 'how courts distinguish earlier cases'],
      '<p>The example follows "It makes the law predictable". {A}.</p>'),
    it('lsat-rcs-3005', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A practice is introduced, its justifications are given, its costs and the means of reducing them are described, and the need for balance is stated.', 'A thesis is stated and then refuted point by point.', 'Two courts are compared in detail.', 'A history of a rule is given in order of date.', 'A single case is described and analysed.'],
      '<p>P1 introduces the practice; P2 justifications; P3 costs, overruling and distinguishing; P4 balance. {A}.</p>'),
    it('lsat-rcs-3006', 4, 'function', 'The discussion of "distinguishing" an earlier case serves primarily to',
      ['show a way in which lower courts can contribute to gradual change in the law without overruling a higher court', 'argue that lower courts may ignore higher courts', 'explain why higher courts never overrule earlier cases', 'illustrate how a contract is formed', 'describe the effect of a discredited rule'],
      '<p>The author says lower courts are bound but may point to a difference in the facts, and that skilful distinguishing "is one of the main ways in which the law changes by degrees". {A}. Lower courts remain bound ({B}).</p>'),
    it('lsat-rcs-3007', 5, 'function of a phrase', 'The author’s closing remark that a legal system may be judged by "how its judges handle that \'unless\'" serves primarily to',
      ['emphasise that the difficult part of the rule is deciding when there is good reason to depart from earlier decisions', 'suggest that judges should never depart from precedent', 'show that the rule is simple to apply', 'argue that the word is badly chosen', 'indicate that the author prefers overruling in most cases'],
      '<p>The sentence calls the rule "simple to state and demanding to apply", and the demanding part lies in the exception. {A}. The author says it is demanding to apply, not simple ({C}), and stresses balance rather than a preference ({E}).</p>', 'Choosing {C}: the passage calls the rule demanding to apply.'),
  ],
};
})();

// ---- sf-varnish-cleaning ----
export const sf_varnish_cleaning = (() => {
// LSAT RC passage (humanities): cleaning old varnish from paintings. Original, written for fibub.
const it = rc('p510');
return {
  group: 'p510',
  passage: { title: 'Passage: the argument over a cleaned painting', passage: `<p>Few events in the life of a museum painting stir as much feeling as its cleaning. Oil paintings were traditionally finished with a coat of varnish, a clear resin that deepens the colours and protects the paint. Over the decades the varnish yellows and darkens, and dust and smoke settle in it, so that a picture painted in cool blues and silvery greens may come to look as if it were seen through tea. A conservator who removes the old varnish, with solvents applied to a small swab and tested patch by patch, can reveal colours that no living person has seen. The results are often startling, and they are sometimes denounced.</p>
<p>The critics’ complaints fall into two kinds. The first is practical: that cleaning may remove not only varnish but also thin, translucent layers of paint, called glazes, that the artist laid on top to modify a colour, so that a cleaned picture is flatter and brighter than the painter intended. The second is a matter of taste: that people have grown used to the mellow look of old paintings, and mistake the effects of age for the artist’s own sensibility. A viewer who has admired a golden landscape for forty years may feel that she has lost it.</p>
<p>Conservators answer the first charge with method. Modern practice relies on testing before cleaning, on solvents that dissolve varnish while leaving paint untouched, and on records, photographs and chemical analysis that document the surface at every stage. They answer the second with evidence. When varnish is removed, a painting often shows details that were obscured: a bird in a corner, the pattern of a dress, a distant figure on a hill. Documents also show that painters of earlier centuries often complained that their varnishes darkened, and some made allowance for it. A gold tone that comes from ageing is therefore not the painter’s signature but a stain over it.</p>
<p>Neither side, however, can claim complete certainty. No cleaning is perfectly reversible, since the varnish that is removed cannot be put back, and a judgement about how much to remove is always a judgement: a thin film of old varnish may be left in order to avoid risk to the glazes beneath it. The most defensible view is that the question is not whether to clean but how far, and by whose decision. The best museums now publish the reasoning for each major cleaning and invite scholars to comment before the work begins. This does not guarantee agreement. It does make plain that a cleaned painting is the result of a series of choices by informed people, and that anyone who asks to see the picture as the artist intended must first decide what that phrase means.</p>` },
  items: [
    it('lsat-rcs-3101', 2, 'function of a paragraph', 'The first paragraph functions primarily to',
      ['explain why old paintings darken and how cleaning can change their appearance', 'argue that varnish should never be used', 'describe the training of conservators', 'defend a particular museum', 'criticise the practice of cleaning'],
      '<p>Paragraph 1 explains varnish, its yellowing, and the effect of removing it, and notes that results are "sometimes denounced". {A}. The criticisms are developed in paragraph 2 ({E}).</p>'),
    it('lsat-rcs-3102', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['describe two kinds of objection to cleaning paintings', 'give conservators’ replies to critics', 'explain how solvents work', 'describe the history of varnish', 'argue that cleaning is always harmful'],
      '<p>It sets out the practical complaint about glazes and the complaint about taste. {A}. The replies are in paragraph 3 ({B}).</p>'),
    it('lsat-rcs-3103', 3, 'function', 'The author mentions a bird in a corner, the pattern of a dress and a distant figure on a hill in order to',
      ['give examples of details that cleaning can reveal', 'show that artists hid objects in their paintings', 'argue that landscapes are more valuable than portraits', 'prove that cleaning never removes paint', 'describe the solvents used in cleaning'],
      '<p>The examples support the conservators’ reply that a cleaned painting "often shows details that were obscured". {A}. They do not prove that cleaning never removes paint ({D}); the first charge is answered by method.</p>'),
    it('lsat-rcs-3104', 3, 'function of a sentence', 'The statement that earlier painters "often complained that their varnishes darkened" serves primarily to',
      ['support the claim that the golden tone of an old painting may not be what the artist intended', 'suggest that varnish was invented in the last century', 'show that painters disliked conservators', 'argue that glazes are unimportant', 'prove that cleaning is risk-free'],
      '<p>The author concludes: "A gold tone that comes from ageing is therefore not the painter’s signature but a stain over it." {A}.</p>'),
    it('lsat-rcs-3105', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A practice is described, objections to it are stated, replies are given, and the limits of both sides are acknowledged with a proposed way of proceeding.', 'A thesis is advanced and conclusively proved.', 'Two paintings are compared in detail.', 'A history of museums is given in order.', 'An experiment is described step by step.'],
      '<p>P1 the practice; P2 the objections; P3 the replies; P4 the limits and the proposal that museums publish their reasoning. {A}.</p>'),
    it('lsat-rcs-3106', 4, 'function', 'The author’s remark that "the varnish that is removed cannot be put back" serves primarily to',
      ['explain why cleaning involves a risk that cannot be fully undone, so that judgement is needed about how far to go', 'argue that cleaning should be forbidden', 'show that conservators are careless', 'suggest that varnish is worthless', 'prove that critics are mistaken'],
      '<p>The remark supports the point that no cleaning is perfectly reversible and that how much to remove is "always a judgement". {A}. The author’s conclusion is that the question is how far to clean, not whether ({B}).</p>'),
    it('lsat-rcs-3107', 5, 'function of a phrase', 'The author’s closing statement that anyone who asks to see the picture "as the artist intended" must first decide what that phrase means serves primarily to',
      ['show that the goal of cleaning is itself open to interpretation, since the artist’s intention may include effects of varnish or ageing the artist could not fully control', 'argue that the artist’s intention is unknowable and should be ignored', 'suggest that critics have no right to complain', 'prove that conservators agree on the meaning', 'indicate that the phrase has a single clear meaning'],
      '<p>The author has shown that artists made allowance for darkening, used glazes and varnish, and that museums make a series of choices. The phrase is therefore not self-explanatory. {A}. The author does not say the intention should be ignored ({B}) or that critics have no right to complain ({C}).</p>', 'Choosing {B}: the author asks for the phrase to be examined, not dropped.'),
  ],
};
})();

// ---- sf-coastal-fog ----
export const sf_coastal_fog = (() => {
// LSAT RC passage (natural science): coastal fog and the tallest trees. Original, written for fibub.
const it = rc('p609');
return {
  group: 'p609',
  passage: { title: 'Passage: the trees that drink from the air', passage: `<p>The tallest trees on Earth grow in a narrow belt along a cool coast where the summers are almost rainless. Winters there are wet, and the soil is well supplied for a few months, but from late spring to autumn the ground dries and the sky stays clear of rain. Yet trees more than a hundred metres tall keep their crowns green through the dry season, a habit that seems to belong to a wetter climate. The puzzle is a sharp one, because lifting water to such a height is hard work for a tree, and the demand is greatest in summer, when the air is warm and the leaves lose water fastest.</p>
<p>A large part of the answer is fog. Cold ocean currents chill the air above them, and on summer mornings a bank of fog drifts inland over the forest. The fog helps the trees in two ways. First, the dense, needle-like foliage acts as a comb, gathering the droplets, which merge and fall to the ground as a fine rain beneath the trees. In some places this fog drip has been measured at a substantial fraction of the water that reaches the soil in the dry months. Second, the leaves themselves can take up water. In experiments, branches sprayed with a mist of water gained weight and showed a flow of water moving toward the stem, a direction opposite to the usual one, in which water moves up from the roots and out through the leaves.</p>
<p>Some researchers have doubted that fog matters very much, pointing out that the amount of drip varies from one site to the next and is hard to measure over a whole forest. A different kind of evidence has therefore been sought. Water from fog and water from rain carry slightly different chemical signatures, and these can be read in the wood that a tree grows. Analyses of such traces suggest that fog supplied a large share of the water used by the trees in summer, and a larger share in dry years than in wet ones. This does not settle every question, but it gives a measure that does not depend on counting drops under a single tree.</p>
<p>The finding carries a warning. Records suggest that fog along parts of this coast has become less frequent over the last century, apparently as the warming of the inland valleys has weakened the flow of cool air from the sea. Trees that rely on fog may be more sensitive to such a change than their size suggests. It would also help explain why the tallest individuals tend to stand in the foggiest places, where the crowns, the points at which the water is hardest to deliver, are watered from above as well as from below.</p>` },
  items: [
    it('lsat-rcs-4001', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain how coastal trees survive dry summers and why this may be threatened', 'argue that tall trees should be cut down', 'describe how to measure rainfall', 'compare two species of tree', 'report that rainfall has increased'],
      '<p>The passage poses the puzzle, explains the role of fog, gives evidence, and closes with a warning about declining fog. {A}.</p>'),
    it('lsat-rcs-4002', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['describe two ways in which fog supplies water to the trees', 'question whether fog matters', 'give chemical evidence about the wood', 'warn about changes in the climate', 'describe the winter rains'],
      '<p>It names fog drip and direct uptake through the leaves. {A}. The chemical evidence is in paragraph 3 ({C}).</p>'),
    it('lsat-rcs-4003', 3, 'function of a sentence', 'The author mentions that the winters on this coast are wet primarily to',
      ['make clear that the puzzle concerns the dry summer months', 'show that the trees need no water in summer', 'argue that fog is unimportant', 'explain how fog forms', 'describe the chemical signature of rain'],
      '<p>The winter rains are granted so that the author can say that the problem arises "from late spring to autumn". {A}.</p>'),
    it('lsat-rcs-4004', 3, 'function of a sentence', 'The author describes the branches that were sprayed with mist and gained weight primarily to',
      ['show that leaves can take up water directly, a route different from fog drip', 'prove that trees do not need roots', 'illustrate how fog drip is measured', 'suggest that the experiment was unreliable', 'show that tall trees grow in cold water'],
      '<p>The experiment is offered for the second way fog helps, uptake through the leaves, and the flow toward the stem shows water entering from the leaves. {A}. It is not a measure of fog drip ({C}).</p>'),
    it('lsat-rcs-4005', 4, 'function of a paragraph', 'The third paragraph functions primarily to',
      ['answer a doubt about the importance of fog by offering a different kind of evidence', 'reject the idea that fog is important', 'introduce a second puzzle about winter rains', 'describe how fog drip is gathered under one tree', 'argue that the chemical evidence is useless'],
      '<p>It begins with the doubt of "some researchers" and then offers chemical evidence that does not depend on counting drops. {A}. The author reports the doubt without endorsing it ({B}).</p>'),
    it('lsat-rcs-4006', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzle is posed, an explanation is given in two parts, a doubt is answered with further evidence, and an implication is drawn.', 'A theory is stated and then abandoned.', 'Two forests are compared in detail.', 'A history of the trees is given in order of date.', 'A rule is given and several exceptions are listed.'],
      '<p>P1 the puzzle; P2 two ways fog helps; P3 doubt and chemical evidence; P4 the warning. {A}.</p>'),
    it('lsat-rcs-4007', 5, 'function of a sentence', 'The author’s observation that the tallest individuals tend to stand in the foggiest places serves primarily to',
      ['offer a further point that fits with the claim that fog matters most where water is hardest to deliver', 'prove that fog is the only source of water', 'argue that tall trees need no roots', 'show that fog drip is easy to measure', 'cast doubt on the chemical evidence'],
      '<p>The sentence begins "It would also help explain", presenting the pattern as consistent with the importance of fog for the crowns. {A}. The author does not claim that fog is the only source ({B}).</p>'),
  ],
};
})();

// ---- sf-attractive-nuisance ----
export const sf_attractive_nuisance = (() => {
// LSAT RC passage (law): the duty of landowners to child trespassers. Original, written for fibub.
const it = rc('p610');
return {
  group: 'p610',
  passage: { title: 'Passage: the landowner and the child who wandered in', passage: `<p>Under the traditional common law, the owner of land owed very little to a trespasser. The owner might not set a trap or injure an intruder on purpose, but beyond that, the trespasser took the land as he found it, and if he fell into an unmarked ditch, the loss lay where it fell. The reasoning was simple and rested on a view of ownership: a person who controls land should be free to use it as he chooses, and anyone who enters without leave has chosen the risk. For adults, the rule has seldom seemed unreasonable.</p>
<p>The rule looks harsher when the trespasser is a young child. Courts first faced the problem in the nineteenth century, in a case that involved a railway turntable left unlocked near a village. Children climbed onto it to ride as it spun, and one of them was badly injured. The court allowed the child’s claim, reasoning that the machine had lured the children onto the land, in the way that bait lures an animal. The idea took hold under the name of the attractive nuisance doctrine, and for decades courts asked whether the dangerous thing was tempting to children. The reasoning, however, was always shaky. Children trespass on dull things as well as interesting ones, and a pond that no child would call an attraction can be as dangerous as a turntable. The lure also seems to put the blame in the wrong place, by treating the owner as responsible for the child’s curiosity.</p>
<p>Modern courts have mostly replaced the idea of a lure with a weighing of costs. An owner may be held liable if he knew that children were likely to come onto the land, if the condition posed an unreasonable risk of serious harm, if the children, because of their youth, could not appreciate the danger, and if the burden of removing the danger was small beside the risk. The new test shifts the focus from what tempts the child to what the owner could cheaply have done. A lock on the turntable would have cost almost nothing, and the injury it would have prevented was grave.</p>
<p>The doctrine has its critics, who say that it makes landowners pay for failures of parental supervision. The answer is that the doctrine is narrow. It does not make the owner an insurer against every harm. An owner of a vast tract of woodland, or a natural pond far from any dwelling, is not required to fence the whole of it, because the burden is heavy and the likelihood of child visitors low. The rule is best understood as a compromise between two principles: that owners should be free to control their land, and that those who cannot protect themselves should not suffer for what they cannot understand.</p>` },
  items: [
    it('lsat-rcs-4011', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['trace how the law came to impose a limited duty on landowners toward child trespassers', 'argue that all trespassers should be liable for damage', 'describe how railway turntables were built', 'compare the law of two countries', 'argue that parents should never be responsible for their children'],
      '<p>The passage moves from the traditional rule through the lure idea to the modern weighing, and ends by calling the doctrine a compromise. {A}.</p>'),
    it('lsat-rcs-4012', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['state the traditional rule and its rationale, against which the later doctrine develops', 'argue that landowners should be abolished', 'describe a modern test', 'give the author’s final conclusion', 'criticise the attractive nuisance doctrine'],
      '<p>It states that an owner owed little to trespassers and explains why. {A}. The modern test comes in paragraph 3 ({C}).</p>'),
    it('lsat-rcs-4013', 3, 'function', 'The author discusses the railway turntable case primarily to',
      ['show how the attractive nuisance doctrine originated and to give an example for the later test', 'prove that turntables are the most dangerous machines', 'argue that children should not play outside', 'show that courts never allow claims by children', 'describe how trains are built'],
      '<p>Paragraph 2 uses the case to introduce the doctrine, and paragraph 3 returns to it ("A lock on the turntable would have cost almost nothing"). {A}.</p>'),
    it('lsat-rcs-4014', 3, 'function', 'The author’s observation that children trespass on dull things as well as interesting ones serves primarily to',
      ['show that the idea of a lure does not reliably identify the dangers for which owners should answer', 'prove that children are never tempted', 'argue that ponds are harmless', 'support the lure theory', 'explain why turntables are interesting'],
      '<p>The observation is a reason why the lure reasoning "was always shaky". {A}. It cuts against the lure theory, not for it ({D}).</p>'),
    it('lsat-rcs-4015', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A traditional rule is stated, a doctrine developed to soften it is described and criticised, a modern test replaces it, and the test is defended as a narrow compromise.', 'A thesis is stated and then refuted point by point.', 'Two cases are compared in detail.', 'A series of statutes is listed in order of date.', 'A problem is described and left unresolved.'],
      '<p>P1 the old rule; P2 the lure doctrine and its flaws; P3 the weighing test; P4 criticism answered. {A}.</p>'),
    it('lsat-rcs-4016', 4, 'function', 'The author mentions a vast tract of woodland and a natural pond far from any dwelling primarily to',
      ['show that the doctrine does not require owners to guard against every danger', 'argue that woodland should be fenced', 'suggest that ponds are more dangerous than turntables', 'prove that parents are never responsible', 'illustrate the traditional rule about ditches'],
      '<p>The examples support the claim that the doctrine is narrow: where the burden is heavy and child visitors unlikely, there is no duty to fence. {A}.</p>'),
    it('lsat-rcs-4017', 5, 'application', 'A landowner knows that children from the neighbourhood regularly cross his unfenced yard, where he has left an open, steep-sided pit several metres deep. A simple cover would cost little. Under the modern test described in the passage, the owner would most likely be',
      ['liable if a young child fell in and was seriously hurt', 'free of liability because the children were trespassers', 'liable only if the pit had been tempting to children', 'liable even if no child had ever entered the yard and none was likely to', 'free of liability because parents are responsible for supervising'],
      '<p>The owner knew children were likely to come, the pit poses a serious risk that young children cannot appreciate, and the cost of precaution is small. {A}. The modern test no longer turns on a lure ({C}), and it requires that children be likely to come ({D}).</p>'),
  ],
};
})();

// ---- sf-linear-perspective ----
export const sf_linear_perspective = (() => {
// LSAT RC passage (humanities, structure and function): the invention of linear perspective. Original, written for fibub.
const it = rc('p709');
return {
  group: 'p709',
  passage: { title: 'Passage: how painters learned to make a flat wall look deep', passage: `<p>Before the fifteenth century, European painters had many ways of suggesting space but no single method for organising it. They made distant figures smaller, overlapped one object with another, and used colour to push a background away. These devices were enough to tell a story, yet they left the picture’s space unsteady: a floor might tilt upward, and a building’s sides might lean in different directions. Viewers were not troubled by this, because the purpose of a painting was usually to present a sacred scene or the ranks of a court, and not to simulate what an eye would see through a window.</p>
<p>The change is traditionally associated with a Florentine architect, who is said to have shown that all the lines that recede from the viewer meet at a single point on the horizon, the vanishing point, and that the sizes of objects shrink in a fixed proportion as they move away. A painter who followed the rule could place a row of columns or a tiled floor with mathematical exactness. An early treatise soon set out the procedure for artists, who were advised to think of the picture as an open window through which the scene is viewed, and workshops took it up eagerly. It was a method that could be taught, which is part of why it spread so fast through Italy and then north across the Alps.</p>
<p>The new system had an influence beyond technique. By fixing a single viewpoint, it implied that a picture was seen by one spectator, standing in a particular place. Space in a painting thus became uniform and measurable, the same everywhere, which fits the interest in measurement and geometry in the period’s science and architecture. At the same time, the system placed new demands on the painter, who now had to decide where the viewer would stand, and it exposed any error in a way that the older methods did not. A building whose lines failed to meet at the right point looked wrong at once.</p>
<p>Perspective did not become the only way to paint, nor was it adopted everywhere. Artists in other traditions, including those of East Asia and the Islamic world, developed alternative ways of handling space, in which a scroll or a page might show a scene from several heights or from no fixed viewpoint, and these methods were not failed attempts at the European one. Even in Europe, painters later chose to bend or abandon the rule for expressive effect. The achievement of the early perspective painters was not to discover how the eye really sees, but to create a convention so persuasive that it has seemed natural to the many viewers who have grown up with it.</p>` },
  items: [
    it('lsat-rcs-5001', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['describe the development of linear perspective and assess its significance and limits', 'argue that linear perspective is the only correct way to paint', 'explain how to draw a vanishing point', 'compare two painters in detail', 'argue that early painters were unskilled'],
      'The passage covers the earlier devices, the invention, its influence, and its limits and alternatives. {A}. It rejects the claim that perspective is the only way ({B}).'),
    it('lsat-rcs-5002', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['describe how painters organised space before linear perspective', 'describe the vanishing point', 'argue that perspective is false', 'criticise East Asian painting', 'list the treatises of the period'],
      'It lists the earlier devices and their unsteady results. {A}. The vanishing point comes in paragraph 2 ({B}).'),
    it('lsat-rcs-5003', 3, 'function of a sentence', 'The author mentions that a floor might tilt upward and the sides of a building lean in different directions primarily to',
      ['show that the older methods left the picture’s space unsteady', 'prove that viewers disliked paintings', 'argue that floors were tilted in real buildings', 'show that colour was not used', 'describe the vanishing point'],
      'The sentence follows "left the picture’s space unsteady" and gives the examples. {A}. The author says viewers "were not troubled" ({B}).'),
    it('lsat-rcs-5004', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['explain how the new system affected how pictures were understood and made', 'trace the spread of perspective to other continents', 'describe the early treatise', 'argue that perspective is unnatural', 'give the biography of the Florentine architect'],
      'It says that perspective implied one spectator, made space uniform, and placed new demands on painters. {A}. Other traditions appear in paragraph 4 ({B}).'),
    it('lsat-rcs-5005', 4, 'function of a sentence', 'The author’s reference to scrolls and pages that show a scene from several heights serves primarily to',
      ['show that other traditions followed a different approach and were not failed versions of the European one', 'argue that scrolls are better than paintings', 'prove that perspective was never used outside Europe', 'support the claim that all painters used vanishing points', 'describe how treatises were written'],
      'The author adds that these methods "were not failed attempts at the European one". {A}. The claim in {C} goes too far, since the author says only that perspective was not adopted everywhere.'),
    it('lsat-rcs-5006', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The state of affairs before an innovation is described, the innovation and its spread are explained, its wider influence is examined, and its limits are noted.', 'A theory is stated and then abandoned.', 'A chronology of painters is given.', 'Two techniques are compared and one is preferred.', 'A problem is posed and left unresolved.'],
      'P1 before; P2 the innovation and its spread; P3 its influence; P4 its limits. {A}.'),
    it('lsat-rcs-5007', 5, 'function of a sentence', 'The author’s final sentence, about a convention that "has seemed natural", functions primarily to',
      ['sum up the author’s view that perspective is a persuasive convention and not a discovery of how the eye sees', 'introduce a new example', 'argue that perspective is incorrect', 'restate the first paragraph', 'claim that all viewers dislike perspective'],
      'It says the achievement "was not to discover how the eye really sees, but to create a convention". {A}. The author does not call perspective incorrect ({C}).'),
  ],
};
})();

// ---- sf-public-libraries ----
export const sf_public_libraries = (() => {
// LSAT RC passage (social science, structure and function): libraries as shared social space. Original, written for fibub.
const it = rc('p710');
return {
  group: 'p710',
  passage: { title: 'Passage: the library as a place and not only a store of books', passage: `<p>When cities began to build public libraries in the nineteenth century, the justification was educational. Books were costly, and a library gave working people access to what they could not afford to buy. By the end of the twentieth century this reasoning appeared to be fading. Books had become cheap, information was available on a screen at home, and councils facing tight budgets asked whether branch libraries were still worth their cost. Several closed them, in the belief that few people would notice.</p>
<p>People did notice, and the reaction surprised the planners. Researchers who studied the neighbourhoods that lost a branch found that the loss was felt less as a shortage of books than as the disappearance of a place. A sociologist who spent two years observing a busy urban branch described what happened there on an ordinary day: older people read newspapers and chatted with the staff, teenagers did homework at tables after school, new immigrants attended free language classes, and people without a home spent hours in the warmth. Many of these visitors did not borrow a single book. The library was a rare space that charged nothing, expected nothing of those who entered, and mixed people of different ages, incomes and backgrounds.</p>
<p>The sociologist called such places social infrastructure, a term that puts them alongside roads and drains. Social infrastructure is the set of buildings and spaces in which the casual contact that sustains a community can take place. When it is strong, neighbours meet and learn about one another; when it is weak, they may live for years on the same street without speaking. The evidence is not only anecdotal. Studies comparing neighbourhoods that were alike in income found that those with well-used libraries, parks and community centres had stronger networks of acquaintance and, in some cases, lower rates of isolation among older residents. Such studies cannot prove that the library caused the difference, since neighbourhoods that value libraries may also differ in other ways, but the pattern is consistent.</p>
<p>None of this means that the traditional role of the library has disappeared. Many readers still depend on the collection, and a growing number depend on public computers and a reliable internet connection. Branches that stayed open longer hours in poorer districts saw the sharpest rise in visits, which suggests unmet demand. The new argument adds to the old one without replacing it. If a library is judged only by the number of books lent, a council may decide that it is declining and cut it. If it is judged by the part it plays in holding a neighbourhood together, the same figures lead to a different conclusion. How a service is measured, in short, shapes what the public decides to do about it.</p>` },
  items: [
    it('lsat-rcs-5011', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['argue that public libraries serve a social function beyond lending books, which affects how they should be judged', 'explain how libraries buy books', 'report that all libraries have been closed', 'compare libraries in two countries', 'argue that books are no longer needed'],
      'The passage moves from the original educational purpose to the social role and ends by saying that how a service is measured shapes decisions. {A}.'),
    it('lsat-rcs-5012', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['explain the original justification for public libraries and why it seemed to weaken', 'describe the sociologist’s observations', 'define social infrastructure', 'argue that councils should close libraries', 'compare libraries with parks'],
      'It gives the educational justification and then the reasons for doubt, such as cheaper books and screens. {A}. The sociologist appears in paragraph 2 ({B}).'),
    it('lsat-rcs-5013', 3, 'function of a sentence', 'The author describes older people, teenagers, immigrants and people without a home in the library primarily to',
      ['illustrate that the library was a free space that mixed different kinds of people, often without borrowing books', 'prove that libraries are crowded', 'argue that teenagers should not use libraries', 'show that books are unpopular', 'support the claim that councils were right to close branches'],
      'The passage adds that "many of these visitors did not borrow a single book" and that the library "mixed people of different ages, incomes and backgrounds". {A}.'),
    it('lsat-rcs-5014', 3, 'function of a sentence', 'The author’s statement that such studies "cannot prove that the library caused the difference" serves primarily to',
      ['acknowledge a limit of the evidence while maintaining that the pattern is consistent with the claim', 'reject all the studies', 'argue that libraries have no effect', 'introduce a new theory', 'show that neighbourhoods are all identical'],
      'The author concedes that other differences may explain the pattern, but adds "the pattern is consistent". {A}. The author does not reject the studies ({B}).'),
    it('lsat-rcs-5015', 4, 'function of a paragraph', 'The third paragraph functions primarily to',
      ['introduce a concept that explains the observations and offer evidence for it, with a qualification', 'describe how books are lent', 'argue that roads are more important than libraries', 'reject the sociologist’s view', 'summarise the final conclusion of the passage'],
      'It names social infrastructure, cites comparisons of neighbourhoods, and notes that causation is not proved. {A}. The final conclusion is in paragraph 4 ({E}).'),
    it('lsat-rcs-5016', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An old justification and its apparent decline are described, an unexpected reaction is reported, a concept and evidence are offered, and a conclusion about measurement is drawn.', 'A theory is stated and then refuted point by point.', 'Two libraries are compared in detail.', 'A history of libraries is given in order of date.', 'A rule is stated and exceptions are listed.'],
      'P1 old reasoning and closures; P2 the reaction and the observed branch; P3 the concept and the evidence; P4 the conclusion. {A}.'),
    it('lsat-rcs-5017', 5, 'function of a sentence', 'The author’s final sentence, about how a service is measured, functions primarily to',
      ['state a general lesson that connects the passage’s example to how public decisions are made', 'repeat the first sentence of the passage', 'introduce an unrelated example', 'argue that numbers are always misleading', 'claim that libraries are declining'],
      'It follows the contrast between judging a library by books lent and by its social role, and generalises: "How a service is measured... shapes what the public decides to do". {A}. The author does not say numbers are always misleading ({D}).'),
  ],
};
})();

// ---- sf-survivorship-bias ----
export const sf_survivorship_bias = (() => {
// LSAT RC passage (social science, structure and function): survivorship bias. Original, written for fibub.
const it = rc('p811');
return {
  group: 'p811',
  passage: { title: 'Passage: the evidence that did not come back', passage: `<p>During the Second World War, a group of mathematicians was asked how to protect bombers better. The military had studied the aircraft that returned from missions and noted where they carried the most bullet holes. The obvious conclusion was to add armour to those places. One statistician argued the opposite: armour should go where the returning aircraft had no holes. His reasoning was that the sample consisted only of aircraft that had survived. Planes hit in the places that were undamaged on returning aircraft had not returned at all, which was why no one had seen them. The holes on the survivors showed where an aircraft could be hit and still fly.</p>
<p>The episode is often cited as an illustration of survivorship bias, the error of drawing conclusions from the cases that passed some selection while ignoring those that did not. The error is common, and easy to commit because the missing cases, by their nature, are invisible. A business magazine profiles successful founders who left university and concludes that dropping out helps; it does not mention the far larger number who left and failed, whose stories no one wrote, because failure is rarely profiled in glossy features. An observer admires old buildings and decides that older construction was better, forgetting that the poorly built houses of the same period have long since fallen down. A fund manager advertises the average return of the funds that are still open, which looks impressive until one remembers that the worst-performing funds were quietly closed and removed from the record.</p>
<p>Guarding against the bias is harder than defining it. The first step is to ask what process delivered the cases in front of us, and what might have removed the others. If the sample is the survivors of a test, one should ask how many entered. The second step is to seek out the lost cases: records of closed funds, of failed firms, of patients who left a study. The third is to design studies so that selection is accounted for, for instance by following everyone who started and not only those who finished. A drug trial that reported results only for patients who completed the course would flatter the drug if the sickest patients had dropped out.</p>
<p>Survivorship bias is not always a mistake to be avoided. Sometimes the survivors are exactly what we want to study: a person who wishes to know how a tree withstands storms might look only at the trees that remain. The error lies in drawing a conclusion about the whole group from a sample that selection has altered. Where the question is what caused survival, the survivors are a place to look, but they cannot be the only one.</p>` },
  items: [
    it('lsat-rcs-6071', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain survivorship bias, illustrate it, and indicate how to guard against it', 'argue that bombers should have less armour', 'criticise business magazines', 'compare two statisticians', 'describe the history of the Second World War'],
      '<p>The passage opens with an example, names the error, gives more examples, offers safeguards and adds a qualification. {A}. The bomber story is only the opening illustration ({B}).</p>'),
    it('lsat-rcs-6072', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['present an example that illustrates the idea named in the second paragraph', 'define the term survivorship bias', 'list the steps for avoiding the bias', 'argue that armour is useless', 'describe an error made by a fund manager'],
      '<p>It tells the bomber story, and paragraph 2 begins "The episode is often cited as an illustration of survivorship bias". {A}.</p>'),
    it('lsat-rcs-6073', 3, 'function of a sentence', 'The sentence “The holes on the survivors showed where an aircraft could be hit and still fly” primarily serves to',
      ['explain why the pattern of holes was not a guide to where armour was needed', 'prove that armour should be removed', 'describe how aircraft are built', 'argue that missions were too dangerous', 'show that statisticians disagree with each other'],
      '<p>It states what the holes on survivors actually show, supporting the statistician’s reversal. {A}.</p>'),
    it('lsat-rcs-6074', 3, 'function of a paragraph', 'The examples of founders, old buildings and funds in the second paragraph serve primarily to',
      ['show that the same error appears in several different fields', 'argue that founders should finish university', 'prove that old buildings are better', 'criticise all investment funds', 'show that missing cases are easy to see'],
      '<p>Each example involves ignoring the cases that failed or disappeared. {A}. The author says the missing cases are "invisible" ({E}).</p>'),
    it('lsat-rcs-6075', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An example is given, the error it illustrates is named and its further instances shown, ways to guard against it are set out, and a qualification is added.', 'A theory is stated and then abandoned.', 'Two rival explanations are compared and one is chosen.', 'A history of statistics is given in order of date.', 'A problem is posed and left unresolved.'],
      '<p>P1 bomber example; P2 name and further instances; P3 three safeguards; P4 qualification. {A}.</p>'),
    it('lsat-rcs-6076', 4, 'function of a paragraph', 'The final paragraph functions primarily to',
      ['qualify the preceding discussion by noting a case in which studying survivors is legitimate', 'reject the idea of survivorship bias', 'repeat the bomber example', 'give a fourth safeguard', 'argue that selection never matters'],
      '<p>It begins "Survivorship bias is not always a mistake" and limits the error to conclusions about the whole group. {A}. The author keeps the bias as an error where inference reaches beyond survivors ({B}).</p>'),
    it('lsat-rcs-6077', 5, 'function of a sentence', 'The author mentions a person who wishes to know how a tree withstands storms primarily to',
      ['give an example of a question for which looking only at survivors is reasonable', 'show that trees are better than aircraft', 'support the claim that old buildings were better built', 'illustrate the danger of ignoring failed funds', 'argue that storms are rare'],
      '<p>It illustrates "Sometimes the survivors are exactly what we want to study", since the question concerns what survivors have. {A}. {D} is the paragraph 2 point.</p>'),
  ],
};
})();

// ---- sf-decipherment ----
export const sf_decipherment = (() => {
// LSAT RC passage (humanities, structure and function): how lost scripts are deciphered. Original, written for fibub.
const it = rc('p812');
return {
  group: 'p812',
  passage: { title: 'Passage: reading a lost script', passage: `<p>Ancient scripts that no one can read are among the most tantalising puzzles of scholarship. Some have been solved, like Egyptian hieroglyphs and the Linear B tablets of Bronze Age Greece, and others, such as the script of the Indus Valley, resist every attempt, though enthusiasts regularly announce that the last of them has been read. What separates the cases is less cleverness than evidence, and the history of decipherment shows what kinds of evidence are needed.</p>
<p>The most powerful aid is a bilingual text, in which the same message appears in a known language and an unknown script. The famous stone that gave scholars the key to hieroglyphs carried a royal decree in three scripts, one of which was Greek. Even so, the key did not open the lock at once. For two decades scholars assumed that the signs were purely pictorial, each standing for an idea. The breakthrough came when a young French scholar noticed that the oval rings, or cartouches, around certain groups of signs held royal names, and that the signs in them stood for sounds. Using the Greek versions of the names, he worked out a set of sound values and found that the same values worked in other texts, which is exactly the kind of test that a genuine reading must pass.</p>
<p>A second kind of help is knowledge of the language behind the script. The writing on the Bronze Age tablets from Crete and mainland Greece was cracked, not through a bilingual, but by an architect and amateur who noticed that the tablets contained a set of words that appeared to be place names, and who guessed that the signs stood for syllables. He built a grid of syllable signs and, on filling it in, found that the underlying language was an early form of Greek, which no one had suspected, since many scholars had expected the tablets to record a different, local language. The result held because a known language supplied a check: the guessed sounds produced real words.</p>
<p>Where neither help is available, decipherment is much harder. Scripts with few surviving signs, such as the Indus seals, which are short and offer no bilingual, provide too little to test a guess against. Any proposed reading can be made to sound plausible, and there is nothing to refute it. Claims of decipherment therefore deserve suspicion unless they allow predictions: a true decipherment should make sense of new texts and not merely redescribe the old ones.</p>
<p>The lesson is that decipherment is less a flash of insight than a slow process of testing hypotheses against evidence. Bold guesses matter, as the architect’s did, but a guess becomes a result only when it can be checked.</p>` },
  items: [
    it('lsat-rcs-6078', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain what evidence makes decipherment of a lost script possible and how a guess becomes a result', 'argue that hieroglyphs were pictures', 'describe the life of one scholar', 'prove that the Indus script has been read', 'compare Egyptian and Greek art'],
      '<p>The passage opens with the role of evidence, gives two cases, a case where evidence is missing, and a lesson. {A}. The pictorial view was an error that the cartouches corrected ({B}).</p>'),
    it('lsat-rcs-6079', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['show the value of a bilingual text while noting that it did not solve the problem at once', 'argue that bilingual texts are useless', 'describe the Bronze Age tablets', 'explain why the Indus script resists reading', 'list the scripts of ancient Egypt'],
      '<p>It names the bilingual as "the most powerful aid" and then says "Even so, the key did not open the lock at once". {A}.</p>'),
    it('lsat-rcs-6080', 3, 'function of a sentence', 'The author mentions the oval rings, or cartouches, primarily to',
      ['identify the clue that showed some signs stood for sounds and not only for ideas', 'show that scholars always used pictures', 'describe the decree in three scripts', 'argue that royal names are always short', 'prove that Greek was the language of the tablets'],
      '<p>The cartouches held royal names whose signs "stood for sounds", the breakthrough. {A}.</p>'),
    it('lsat-rcs-6081', 3, 'function of a sentence', 'The final sentence of the third paragraph, “the guessed sounds produced real words”, serves primarily to',
      ['explain why the architect’s guess could be accepted as a result', 'argue that guessing is always reliable', 'describe the grid of signs', 'show that the language was unknown', 'compare the tablets with the stone'],
      '<p>It follows "a known language supplied a check", the reason the guess was confirmed. {A}. It does not say guessing is always reliable ({B}).</p>'),
    it('lsat-rcs-6082', 4, 'function of a paragraph', 'The fourth paragraph functions primarily to',
      ['show what happens when neither a bilingual nor a known language is available, and offer a test for claims', 'repeat the story of the stone', 'argue that the Indus script has been read', 'describe how seals were made', 'conclude the passage'],
      '<p>It describes the Indus case and then says claims should "allow predictions". {A}. The conclusion is paragraph 5 ({E}).</p>'),
    it('lsat-rcs-6083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The need for evidence is stated, two successful cases are used to show two kinds of help, a case without help is examined, and a general lesson is drawn.', 'A theory is stated and then abandoned.', 'Two scholars are compared in detail.', 'A chronological list of scripts is given.', 'A problem is posed and left unresolved.'],
      '<p>P1 need for evidence; P2 and P3 two successes; P4 the unsolved case and a test; P5 the lesson. {A}.</p>'),
    it('lsat-rcs-6084', 5, 'function of a sentence', 'The author’s final sentence, “a guess becomes a result only when it can be checked”, functions primarily to',
      ['sum up the passage by balancing the role of bold guesses with the need for evidence', 'introduce an unrelated example', 'argue that bold guesses are harmful', 'restate the first paragraph', 'claim that no script can be read'],
      '<p>It credits the architect’s bold guess and states the condition under which a guess counts. {A}. The author says bold guesses matter ({C}).</p>'),
  ],
};
})();

// ---- sf-origin-of-trust ----
export const sf_origin_of_trust = (() => {
// LSAT RC passage (law, structure and function): the origin of the trust. Original, written for fibub.
const it = rc('p911');
return {
  group: 'p911',
  passage: { title: 'Passage: ownership split in two', passage: `<p>Suppose that a knight, about to leave on a long journey, transfers his land to a trusted friend, asking him to manage it and to pay the income to the knight’s wife and children until he returns. The friend becomes the legal owner. The law of the time recognised only one owner of land, and if the friend refused to carry out the request, the family had no remedy in the ordinary courts. By the later Middle Ages, the arrangement was common, and the occasional betrayal was met by an unusual response. Petitioners went to the king’s chancellor, who was a churchman, and who decided cases not by rigid rules but by conscience. He held that a man who had promised to hold land for another’s benefit must do so, whatever the common law said.</p>
<p>From this response grew one of the most flexible institutions in the legal tradition: the trust. A trust divides ownership into two parts. The trustee holds the legal title, and may sell, lease or manage the property, but must do so for the benefit of the beneficiary, who has the right to enjoy it. If the trustee misuses it, the beneficiary can ask a court to compel performance, to recover the property from the trustee or from a third party who took it knowing of the breach, or to require the trustee to repay any profit he made. This division is the whole of the idea, and it explains why the trust has been put to so many uses.</p>
<p>Its uses are strikingly varied. A parent can leave money for a child who is too young to manage it, a charity can hold its funds separately from the personal affairs of its officers, and an investor can pool money with others under the management of a professional. A family can keep an estate together across generations without giving any one person the right to sell it. In each case, one person has the power over the property, and another has the benefit, and the law polices the gap between them.</p>
<p>The same flexibility has prompted worry. A trust can be used to put property beyond the reach of creditors or tax collectors, by placing it in the hands of a trustee while the person who created it keeps the benefit. Courts and legislatures have responded with rules to prevent a person from hiding behind a trust, such as the power to set aside transfers made to defeat existing debts. These rules concede that the trust’s flexibility cuts both ways. A tool devised to ensure that a promise made in trust was kept can also serve as a shield for a promise broken, and the law has had to learn to tell the one from the other.</p>` },
  items: [
    it('lsat-rcs-7071', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['describe how the trust arose, explain what it is, show its uses and note the abuses it invites', 'argue that trusts should be abolished', 'compare the trust with a lease', 'tell the life story of a chancellor', 'prove that knights were unreliable'],
      '<p>The passage tells the origin, explains the division of ownership, lists uses and ends with concerns. {A}. It does not argue for abolition ({B}).</p>'),
    it('lsat-rcs-7072', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['describe a situation in which the ordinary law gave no remedy and a response developed', 'list the uses of the modern trust', 'warn against hiding property from creditors', 'define the duties of a charity', 'argue that the chancellor was biased'],
      '<p>It sets out the knight’s arrangement, the gap in the law and the chancellor’s response. {A}. The uses are in paragraph 3 ({B}) and the abuses in paragraph 4 ({C}).</p>'),
    it('lsat-rcs-7073', 3, 'function of a sentence', 'The sentence “This division is the whole of the idea, and it explains why the trust has been put to so many uses” primarily serves to',
      ['connect the account of how a trust works to the variety of uses described next', 'introduce an objection to trusts', 'summarise the knight’s journey', 'show that the chancellor made no decisions', 'claim that trustees never act badly'],
      '<p>It follows the explanation of the two-part ownership and leads into the paragraph on uses. {A}.</p>'),
    it('lsat-rcs-7074', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['illustrate the range of purposes that the division of ownership can serve', 'explain how the chancellor came to hear petitions', 'argue that trusts are dangerous', 'compare common law and conscience', 'describe how creditors are paid'],
      '<p>It lists the parent, the charity, the investor and the family estate and states that in each case "one person has the power over the property, and another has the benefit". {A}.</p>'),
    it('lsat-rcs-7075', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An origin is narrated, the resulting institution is explained, its uses are illustrated, and its capacity for abuse and the legal response are noted.', 'A theory is stated and then abandoned.', 'Two legal systems are compared and one is preferred.', 'A list of cases is given in order of date.', 'A problem is posed and left unresolved.'],
      '<p>P1 origin; P2 what a trust is; P3 uses; P4 abuse and response. {A}.</p>'),
    it('lsat-rcs-7076', 4, 'function of a paragraph', 'The final paragraph functions primarily to',
      ['qualify the favourable account of the trust by noting how its flexibility can be misused and how the law has responded', 'reject the idea of the trust', 'repeat the story of the knight', 'list further uses of trusts', 'argue that creditors should not be paid'],
      '<p>It begins "The same flexibility has prompted worry" and describes rules that prevent misuse. {A}. It does not reject trusts ({B}), since it says the law has learned to tell good uses from bad.</p>'),
    it('lsat-rcs-7077', 5, 'function of a sentence', 'The author’s statement that a trust is “a tool devised to ensure that a promise made in trust was kept” that “can also serve as a shield for a promise broken” primarily serves to',
      ['sum up how the trust’s flexibility works both for and against good faith', 'argue that trusts were invented to defraud creditors', 'describe the duties of a trustee', 'show that the chancellor was a churchman', 'claim that rules against misuse are unnecessary'],
      '<p>It closes the paragraph by stating that the flexibility "cuts both ways". {A}. The author says trusts were devised to keep promises, not to defraud ({B}).</p>'),
  ],
};
})();

// ---- sf-island-biogeography ----
export const sf_island_biogeography = (() => {
// LSAT RC passage (natural science, structure and function): island biogeography. Original, written for fibub.
const it = rc('p912');
return {
  group: 'p912',
  passage: { title: 'Passage: why bigger islands hold more species', passage: `<p>A naturalist who counts the species of birds, plants or insects on islands soon notices two patterns. Large islands hold more species than small ones, and islands near a mainland hold more than those far out to sea. These regularities held across archipelagos with quite different climates, and they cried out for an explanation that did not depend on the peculiarities of any one place. In the 1960s two ecologists proposed one, and it has shaped the study of species ever since.</p>
<p>Their idea was that the number of species on an island is not fixed by history alone but reflects a balance between two processes. New species arrive by crossing the water, and species already present die out. The rate of arrival falls as the island fills, since each new arrival is more likely to be a species that is already there. The rate of extinction rises, since more species mean smaller populations for each, and small populations are fragile. Where the two rates meet, the number of species stays roughly constant, though the identities of the species change as some vanish and others arrive. Distance and size then enter naturally. A distant island receives fewer immigrants, so its arrival rate is lower, and a small island supports smaller populations, so its extinction rate is higher. Both effects lower the balance point.</p>
<p>The theory made predictions that could be tested, and a daring experiment tested them. Researchers surveyed the insects on several tiny mangrove islands, then covered some of them with tents and fumigated them, removing every animal. Within a year or two, the islands had been recolonised, and the number of species on each had returned to near its earlier figure, even though some of the species were different. The result supports the idea of balance, though it left open how much the balance depends on the type of animal and how long the islands had been isolated.</p>
<p>The theory has since been applied far from the sea. A mountain top surrounded by lowland, a pond in a field and a patch of forest surrounded by farmland are all islands in the relevant sense, and conservationists have used the theory to estimate how many species a fragment of habitat can keep and to argue that a few large reserves may hold more than many small ones, though this last claim remains disputed, since several small areas may protect a wider range of habitats. The theory is best treated as a baseline, which tells us what to expect if only size and distance matter, and so shows where something else must be at work.</p>` },
  items: [
    it('lsat-rcs-7078', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['present a theory that explains species numbers on islands, describe a test of it, and note how it has been extended', 'prove that large islands are always better for conservation', 'argue that mangrove islands are the best study sites', 'describe the climate of archipelagos', 'criticise naturalists for counting species'],
      '<p>P1 poses the patterns; P2 gives the theory; P3 the test; P4 the extensions and limits. {A}. The passage says the reserve claim is disputed ({B}).</p>'),
    it('lsat-rcs-7079', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['explain how a balance between arrival and extinction accounts for the patterns of size and distance', 'describe the experiment on mangrove islands', 'argue that history alone fixes species numbers', 'list conservation policies', 'present objections to the theory'],
      '<p>It sets out the two processes and shows how distance and size alter them. {A}. The experiment is in paragraph 3 ({B}).</p>'),
    it('lsat-rcs-7080', 3, 'function of a sentence', 'The author mentions that “the identities of the species change as some vanish and others arrive” primarily to',
      ['clarify that a constant number of species does not mean a fixed list of species', 'argue that no species ever dies out', 'show that islands are always empty', 'criticise the theory', 'describe how fumigation works'],
      '<p>It qualifies "the number of species stays roughly constant". {A}.</p>'),
    it('lsat-rcs-7081', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['report an experiment that tested the theory’s prediction that numbers would return to balance', 'introduce the two ecologists', 'argue that the theory is false', 'define the term island', 'describe how species cross water'],
      '<p>It describes the tents, the fumigation and the return to near the earlier figure. {A}. The two ecologists are mentioned in paragraph 1 ({B}).</p>'),
    it('lsat-rcs-7082', 4, 'function of a sentence', 'The final sentence of the passage, “The theory is best treated as a baseline, which tells us what to expect if only size and distance matter”, functions primarily to',
      ['suggest that departures from the theory’s predictions are themselves informative', 'claim that the theory explains every case', 'reject the theory', 'summarise the experiment', 'argue that small reserves are better than large ones'],
      '<p>It adds that a baseline "shows where something else must be at work", so a failure of the prediction is useful. {A}. The author does not say the theory explains every case ({B}).</p>'),
    it('lsat-rcs-7083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['Observed patterns are presented, a theory is offered to explain them, an experiment tests it, and its wider use and limits are discussed.', 'A theory is stated and then abandoned.', 'Two rival theories are compared and one is chosen.', 'A chronological history of ecology is given.', 'A problem is posed and left unresolved.'],
      '<p>P1 patterns; P2 theory; P3 experiment; P4 applications and limits. {A}.</p>'),
    it('lsat-rcs-7084', 5, 'function of a sentence', 'The author mentions that several small areas may protect a wider range of habitats primarily to',
      ['explain why the claim that a few large reserves are better remains disputed', 'prove that large reserves are always best', 'support the theory’s predictions about distance', 'describe the mangrove experiment', 'argue that mountains are not islands'],
      '<p>It follows the claim about large reserves and gives a reason that "this last claim remains disputed". {A}. The author does not say large reserves are always best ({B}).</p>'),
  ],
};
})();

// ---- sf-moot-cases ----
export const sf_moot_cases = (() => {
// LSAT RC passage (law, structure and function): mootness. Original, written for fibub.
const it = rc('p1011');
return {
  group: 'p1011',
  passage: { title: 'Passage: when a case ends before the court can decide it', passage: `<p>Imagine that a tenant sues her landlord over an order to leave her flat, and that while the appeal is pending the landlord withdraws the order and the tenant is allowed to stay. The dispute that brought the parties to court has gone. A court asked to rule on the appeal will usually decline, saying that the case is moot. The word comes from an old term for a debate that has no practical result, and the doctrine it names is simple: courts decide live controversies, and when the controversy has ended, there is nothing for them to decide.</p>
<p>The doctrine has two main supports. The first is constitutional in many systems, resting on the idea that the judicial power is the power to settle real disputes between parties, and not to give opinions on questions that happen to interest the judges. A court that rules in the absence of a dispute is acting like an adviser, and an adviser, the argument runs, can be consulted by anyone and has no check from the parties’ interest in the outcome. The second is practical. Parties who have nothing at stake have little reason to argue the case well, and the court may be misled by one-sided presentation. Courts are also busy, and the time spent on a question that no longer matters to anyone is time taken from questions that do.</p>
<p>But a rule that was applied without exception would produce odd results, and the courts have therefore recognised exceptions. The most famous concerns wrongs that are capable of repetition yet evading review. Some disputes are by nature too brief to be decided before they end: a pregnancy that will be over before an appeal is heard, an election campaign that will be won or lost before a court has ruled on its conduct. If such disputes were always moot, the courts could never decide them, and the questions they raise would be settled by default. Where there is a reasonable expectation that the same party will face the same wrong again, the court will therefore proceed.</p>
<p>A second exception concerns a defendant who stops the challenged conduct only after being sued. Were such a stop enough to end the case, a defendant could abandon a practice on the day of the hearing and resume it the day after. Courts have therefore held that voluntary cessation does not moot a case unless it is absolutely clear that the conduct cannot recur. Critics say that these exceptions are applied unevenly and invite judges to hear what they wish to hear. The answer is that the exceptions are themselves derived from the purposes of the doctrine, which is to ensure that disputes are real, and not to allow the machinery of the courts to be avoided by timing.</p>` },
  items: [
    it('lsat-rcs-8071', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain a doctrine that limits what courts will decide, give its reasons and describe its main exceptions', 'argue that courts should decide every case that is brought to them', 'tell the history of tenancy law', 'criticise landlords who withdraw orders', 'prove that elections cannot be reviewed'],
      '<p>P1 states the doctrine; P2 its supports; P3 and P4 its exceptions and the reply to critics. {A}. The passage does not argue that courts should hear every case ({B}).</p>'),
    it('lsat-rcs-8072', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['introduce the doctrine of mootness through an example and a definition', 'list the exceptions to the doctrine', 'criticise the doctrine', 'describe how elections are decided', 'compare the work of judges and advisers'],
      '<p>It gives the tenant example and says the word "moot" names the idea that courts decide live controversies. {A}. The exceptions come later ({B}).</p>'),
    it('lsat-rcs-8073', 3, 'function of a sentence', 'The author mentions that a court ruling in the absence of a dispute is “acting like an adviser” primarily to',
      ['state the constitutional reason that some systems give for the doctrine', 'argue that courts should become advisers', 'describe the practical costs of litigation', 'show that parties are always present', 'support the exception for repetition'],
      '<p>The sentence belongs to the first support, the constitutional one, and explains why deciding without a dispute exceeds the judicial role. {A}. Practical costs are the second support ({C}).</p>'),
    it('lsat-rcs-8074', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['present an exception for wrongs that recur yet end too quickly to be reviewed, and give its reason', 'argue that the doctrine is unconstitutional', 'describe the voluntary cessation exception', 'show that pregnancies are rare', 'repeat the tenant example'],
      '<p>It sets out the "capable of repetition yet evading review" exception and says that without it such questions "would be settled by default". {A}. The voluntary cessation exception is in paragraph 4 ({C}).</p>'),
    it('lsat-rcs-8075', 4, 'function of a sentence', 'The author mentions a defendant who could “abandon a practice on the day of the hearing and resume it the day after” primarily to',
      ['show why stopping the conduct after being sued does not by itself make a case moot', 'argue that defendants always resume their conduct', 'prove that cases are never moot', 'describe how hearings are scheduled', 'support the constitutional reasoning of paragraph 2'],
      '<p>The sentence explains why courts hold that voluntary cessation does not moot a case "unless it is absolutely clear that the conduct cannot recur". {A}. The author does not say defendants always resume ({B}).</p>'),
    it('lsat-rcs-8076', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A doctrine is introduced by example, the reasons for it are given, two exceptions are described, and a criticism of the exceptions is answered.', 'A theory is proposed and then refuted by a series of cases.', 'Two doctrines are contrasted and one is preferred.', 'A series of judgments is set out in order of date.', 'A problem is posed and left unresolved.'],
      '<p>P1 example and definition; P2 supports; P3 first exception; P4 second exception and reply to critics. {A}.</p>'),
    it('lsat-rcs-8077', 5, 'function of a sentence', 'The final sentence of the passage, which says the exceptions “are themselves derived from the purposes of the doctrine”, functions primarily to',
      ['answer the charge that the exceptions are arbitrary by tying them to the purposes that justify the rule', 'admit that the exceptions undermine the doctrine', 'argue that judges should hear whatever they wish', 'introduce a third exception', 'summarise the tenant example'],
      '<p>It replies to critics who say the exceptions are applied unevenly by saying that they serve the same aim as the rule: ensuring that disputes are real. {A}. The author does not concede that the exceptions undermine the rule ({B}).</p>'),
  ],
};
})();

// ---- sf-peppered-moths ----
export const sf_peppered_moths = (() => {
// LSAT RC passage (natural science, structure and function): the peppered moth story. Original, written for fibub.
const it = rc('p1012');
return {
  group: 'p1012',
  passage: { title: 'Passage: the moth that became a textbook', passage: `<p>Few examples of evolution by natural selection have been repeated as often as that of the peppered moth. In the early nineteenth century, nearly all of these moths in Britain were pale, with a peppering of dark flecks. As coal smoke darkened the trunks of trees in industrial regions, a black form, once a rarity, became common, and by the end of the century it made up nearly all the moths near some cities. The usual explanation is that birds were the agents: pale moths resting on soot-darkened bark were easier to see and were eaten more often, while black moths were better hidden. When air pollution was reduced in the twentieth century, the pale form recovered, as the explanation predicts.</p>
<p>The story was long supported by experiments done in the 1950s. A researcher released marked moths of both forms in a polluted wood and a clean one, and recaptured them later, finding that more of the black form survived in the polluted wood and more of the pale in the clean. Observers also watched birds taking moths from tree trunks. The result seemed to fit the theory so neatly that it became a standard illustration in textbooks, often accompanied by photographs of moths on bark.</p>
<p>Criticism came later and was not frivolous. The moths, it was pointed out, rarely rest on open trunks, but under branches and in the upper tree where they are harder to find. The photographs had been staged by placing the moths on bark. The released moths had been put out in numbers higher than any natural density, and during the day, when the moths would normally be hidden. Some writers went further and called the experiments a fraud, a charge that was repeated by opponents of evolution. The experiments were flawed, but those who found the flaws did not conclude, as some of their readers did, that the whole idea was baseless.</p>
<p>A new study was then undertaken to settle the matter, and its design avoided the earlier defects. Over six years, a researcher released moths at natural densities in a rural wood, let them rest where they chose, and recorded the survival of each form. Black moths were at a disadvantage wherever the wood was cleaner. Meanwhile, surveys across Britain and in North America showed the black form declining just as the air was cleaned, in the same direction in places that had never shared records. No single study proves the story, and the exact role of birds remains debated, since other factors, such as the moths’ own preference for resting places, may help. But the evidence now rests on many sources and not on one famous experiment, and the episode shows how a good idea can survive the discovery that an early test of it was poor.</p>` },
  items: [
    it('lsat-rcs-8078', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['trace how a well-known example of natural selection was explained, criticised and then retested', 'prove that evolution does not occur', 'describe how coal is mined', 'argue that textbooks should not use photographs', 'tell the life story of a researcher'],
      '<p>P1 explanation; P2 early experiments; P3 criticism; P4 new evidence and a conclusion. {A}. The passage says the flaws did not make the idea baseless ({B}).</p>'),
    it('lsat-rcs-8079', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['describe the experiments that were long taken to support the explanation', 'present the criticism of the experiments', 'report the new study', 'explain what causes air pollution', 'argue that birds do not eat moths'],
      '<p>It describes the release and recapture experiments and the watching of birds. {A}. The criticism comes in paragraph 3 ({B}).</p>'),
    it('lsat-rcs-8080', 3, 'function of a sentence', 'The author mentions that the photographs had been staged by placing moths on bark primarily to',
      ['give an example of a flaw that critics of the early presentation correctly identified', 'prove that the moths never rest on bark', 'show that the black form is rare', 'support the charge of fraud', 'argue that photography should be banned'],
      '<p>It is among the criticisms the author calls "not frivolous". {A}. The author says the experiments were flawed but does not endorse the charge of fraud ({D}).</p>'),
    it('lsat-rcs-8081', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['describe criticisms of the early evidence and the author’s view of how far they go', 'give the new study’s results', 'describe the first appearance of the black form', 'explain how birds find moths', 'argue that evolution is a fraud'],
      '<p>It lists the flaws and ends that "those who found the flaws did not conclude ... that the whole idea was baseless". {A}.</p>'),
    it('lsat-rcs-8082', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An explanation is presented, the evidence for it is described, the evidence is criticised, and fresh evidence is given with a qualified conclusion.', 'A theory is stated and then abandoned.', 'Two theories are compared and one is chosen.', 'A list of experiments is given in order of date with no comment.', 'A problem is posed and left unresolved.'],
      '<p>P1 explanation; P2 early evidence; P3 criticism; P4 new evidence and conclusion. {A}.</p>'),
    it('lsat-rcs-8083', 4, 'function of a sentence', 'The author’s statement that “the exact role of birds remains debated” primarily serves to',
      ['qualify the conclusion by acknowledging a question that the new evidence leaves open', 'deny that birds eat moths', 'reject the new study', 'argue that natural selection is false', 'introduce the first experiments'],
      '<p>It comes just after "no single study proves the story" and mentions other factors, such as the moths’ resting preferences. {A}. The author does not deny that predation matters ({B}).</p>'),
    it('lsat-rcs-8084', 5, 'function of a sentence', 'The final clause, that “the episode shows how a good idea can survive the discovery that an early test of it was poor”, functions primarily to',
      ['draw a general lesson from the history that has been told', 'repeat the early experiment', 'accuse the first researcher of fraud', 'admit that the idea has been refuted', 'introduce a new theory'],
      '<p>It closes the passage with a moral drawn from the sequence of explanation, flawed test, criticism and better evidence. {A}. The author does not say the idea was refuted ({D}).</p>'),
  ],
};
})();

// ---- sf-tides-and-day-length ----
export const sf_tides_and_day_length = (() => {
// LSAT RC passage (natural science, structure and function): how the Moon slows the Earth's spin. Original, written for fibub.
const it = rc('p1111');
return {
  group: 'p1111',
  passage: { title: 'Passage: the lengthening day', passage: `<p>Anyone who has watched the sea retreat from a beach and return hours later has seen the effect of the Moon’s pull. Its gravity draws the ocean toward it, raising a bulge in the water on the side of the Earth that faces the Moon. Because the Earth turns faster than the Moon circles it, the bulge is not exactly beneath the Moon but is carried slightly ahead of it by the planet’s rotation, and the oceans, crossing continents and shallow seas, lose energy to friction. This has two consequences that physicists have worked out from the laws of motion. The Earth’s rotation slows, so that the day grows longer, and the Moon, which gains the energy that the Earth loses, drifts outward, away from the planet. The Moon is measured to recede at a few centimetres a year, about as fast as a fingernail grows.</p>
<p>Such a slow change would seem impossible to test, but the past has left a record. Some corals deposit a thin band of skeleton each day, and their growth also varies with the seasons, so that a fossil coral can show how many daily bands lie in a year. Researchers who counted the bands in fossil corals from some four hundred million years ago reported that a year then contained noticeably more days than the three hundred and sixty-five of today, a figure of around four hundred. If the year was no longer then than now, it follows that each day was shorter, and by about the amount that the slowing of the Earth would require. Similar patterns have been found in other fossils and in layered rocks that record the rhythm of ancient tides.</p>
<p>The counts should be treated with care. Bands are sometimes unclear, a coral may skip a day in poor conditions, and the first reports were based on a small number of specimens, so that later workers have disputed some of the numbers. The rate of slowing has not been constant either. It depends on the shape of the oceans, which changes as continents drift, and calculations suggest that the present rate is unusually high, because the Atlantic Ocean’s size now sets it close to resonance with the tides. If the present rate had held throughout the past, the Moon would have been so near the Earth some billion and a half years ago that the story would be impossible.</p>
<p>The record thus fits the mechanism but does not by itself prove the details. What it shows is that two independent lines of evidence, a theory derived from gravity and a count of bands in fossils, point to the same conclusion: that the day has been lengthening, and that the Moon is a participant in the changes that the Earth undergoes, and not only a spectator.</p>` },
  items: [
    it('lsat-rcs-9071', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain how tides are thought to slow the Earth’s rotation and describe the fossil evidence and its limits', 'argue that the Moon has no effect on the Earth', 'describe how corals are collected', 'prove that the day has never changed', 'tell the history of the study of the Moon'],
      '<p>P1 the mechanism; P2 the fossil evidence; P3 cautions; P4 the conclusion. {A}. The passage says the Moon does affect the Earth ({B}).</p>'),
    it('lsat-rcs-9072', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['present evidence from fossils that bears on the slowing of the Earth’s rotation', 'describe the tidal bulge', 'warn of problems with the fossil counts', 'explain how continents drift', 'argue that corals cannot count days'],
      '<p>It reports the counts of daily bands in fossil corals. {A}. The warnings come in paragraph 3 ({C}).</p>'),
    it('lsat-rcs-9073', 3, 'function of a sentence', 'The author compares the Moon’s recession to “about as fast as a fingernail grows” primarily to',
      ['convey how small the yearly change is', 'argue that the Moon will soon leave', 'suggest that fingernails and the Moon are related', 'show that the effect is large', 'support the claim that tides are rare'],
      '<p>The comparison gives the rate a familiar scale and leads to the question of how such a slow change could be tested. {A}.</p>'),
    it('lsat-rcs-9074', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['qualify the fossil evidence by noting uncertainties in the counts and in the rate of slowing', 'introduce the mechanism of tidal friction', 'prove that the fossil counts are wrong', 'show that the Moon was once nearer', 'argue against the theory derived from gravity'],
      '<p>It lists problems with unclear bands and few specimens and says that the rate has varied. {A}. It does not say the counts are wrong, only that they should be treated with care ({C}).</p>'),
    it('lsat-rcs-9075', 4, 'function of a sentence', 'The author mentions that the present rate of slowing is unusually high primarily to',
      ['explain why simply extending the present rate back in time would give an impossible past', 'prove that the Atlantic is the largest ocean', 'argue that the Earth is spinning faster', 'show that corals grow faster today', 'suggest that the Moon is approaching'],
      '<p>The sentence is followed by "if the present rate had held throughout the past, the Moon would have been so near ... that the story would be impossible". {A}.</p>'),
    it('lsat-rcs-9076', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A mechanism is explained, evidence for it is presented, the evidence is qualified, and a measured conclusion is drawn.', 'A hypothesis is stated and then refuted.', 'Two theories are compared and one is chosen.', 'Fossil finds are listed in order of age with no comment.', 'A problem is raised and left unresolved.'],
      '<p>P1 mechanism; P2 fossil evidence; P3 qualifications; P4 conclusion. {A}.</p>'),
    it('lsat-rcs-9077', 5, 'function of a sentence', 'The final sentence, which says that the Moon is “a participant in the changes that the Earth undergoes, and not only a spectator”, functions primarily to',
      ['draw a general point from the agreement of two lines of evidence about the Earth and the Moon', 'introduce a new line of evidence', 'withdraw the earlier claims of the passage', 'accuse earlier researchers of error', 'describe the tides on a beach'],
      '<p>It follows the statement that theory and fossils point to the same conclusion and states what that conclusion means. {A}. The author does not withdraw any claim ({C}).</p>'),
  ],
};
})();

// ---- sf-peer-review ----
export const sf_peer_review = (() => {
// LSAT RC passage (social science, structure and function): the history of refereeing in scientific journals. Original, written for fibub.
const it = rc('p1112');
return {
  group: 'p1112',
  passage: { title: 'Passage: who decides what gets printed', passage: `<p>Scientists commonly speak of peer review as though it had always been the foundation of their work, a process in which experts judge a paper before it is published. The history is less tidy. The first scientific journals, founded in the seventeenth century, were run by editors who chose what to print largely on their own judgment, or on that of a small circle of friends, and who sometimes printed a paper simply because it was interesting or because its author was a person of standing. When editors asked for outside opinions, they did so as they saw fit. Nothing like a settled system of sending every paper to experts existed, and even in the early twentieth century some of the most celebrated papers in physics were published without it.</p>
<p>The spread of routine outside review came later, and it had mixed causes. One was growth. As the number of papers rose after the Second World War, and as research became more specialised, no editor could judge papers in every field, and the practice of asking specialists became a necessity and not a refinement. A second was money. Governments that began to pay for research on a large scale wanted a method for deciding who should receive grants, and the opinion of other scientists was the method that was politically and practically available. A third was a wish for a defence against criticism. A journal that could say that experts had examined a paper could answer an angry author by pointing to the report.</p>
<p>It would be wrong to conclude that the system is a sham because its history is untidy. Studies of reviewers’ reports show that they do catch errors, request clearer statements of method and, now and then, stop papers that are plainly unsound. Yet the same studies show limits. Reviewers often disagree with each other, more often than might be expected of a process that is supposed to measure quality. They rarely have time to repeat the analysis, and they are not well placed to detect fraud, since a falsified dataset looks like a true one. There is also evidence that reviewers favour work that agrees with their own and papers by authors from well-known institutions.</p>
<p>The right conclusion is that peer review is a useful filter, and not a guarantee. Understanding its history helps to place it correctly. A practice that arose for reasons of volume and money, and was only later given a reputation for certifying truth, should be valued for what it does well, which is to improve and screen papers, and not for what no process could do, which is to settle whether a result is right. That question is answered, if at all, by other scientists trying to repeat the work in the years afterward.</p>` },
  items: [
    it('lsat-rcs-9078', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['describe how peer review developed, assess what it does well and badly, and say what it should be taken to show', 'argue that scientific journals should be abolished', 'tell the life story of a famous editor', 'prove that peer review detects all fraud', 'compare science journals with newspapers'],
      '<p>P1 earlier practice; P2 causes of the spread; P3 strengths and limits; P4 conclusion. {A}. The author calls it a useful filter and does not seek to abolish it ({B}).</p>'),
    it('lsat-rcs-9079', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['give causes of the spread of routine outside review', 'describe how the first journals were run', 'list the failings of reviewers', 'argue that grants should be abolished', 'prove that physics papers were reviewed'],
      '<p>It names growth, money and defence against criticism. {A}. The first journals are described in paragraph 1 ({B}) and reviewers’ failings in paragraph 3 ({C}).</p>'),
    it('lsat-rcs-9080', 3, 'function of a sentence', 'The author mentions that “some of the most celebrated papers in physics were published without it” primarily to',
      ['show that important work has appeared without a settled system of outside review', 'prove that physics papers are unsound', 'argue that review should be forbidden', 'suggest that editors disliked physics', 'support the claim that review catches fraud'],
      '<p>It follows the statement that no settled system existed, and gives an example of the point. {A}.</p>'),
    it('lsat-rcs-9081', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['weigh the evidence of what peer review achieves against the evidence of its limits', 'show that peer review is a sham', 'explain the history of grants', 'describe the first journals', 'argue that reviewers are dishonest'],
      '<p>It begins with the caution that the system is not a sham, gives what reviewers do catch, and then gives limits. {A}. The paragraph says explicitly that it would be wrong to call the system a sham ({B}).</p>'),
    it('lsat-rcs-9082', 4, 'function of a sentence', 'The author mentions that “a falsified dataset looks like a true one” primarily to',
      ['explain why reviewers are poorly placed to detect fraud', 'prove that all datasets are false', 'argue that fraud is common', 'suggest that reviewers repeat every analysis', 'describe how grants are decided'],
      '<p>The clause follows "they are not well placed to detect fraud, since ..." and gives the reason. {A}. The author does not claim fraud is common ({C}).</p>'),
    it('lsat-rcs-9083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A common assumption is questioned by history, the causes of change are given, the practice is assessed, and a measured conclusion is drawn.', 'A theory is advanced and then abandoned.', 'Two systems are compared and one is condemned.', 'A list of journals is given in order of age.', 'A problem is posed and left unresolved.'],
      '<p>P1 the history that qualifies the assumption; P2 the causes; P3 the assessment; P4 the conclusion. {A}.</p>'),
    it('lsat-rcs-9084', 5, 'function of a sentence', 'The final sentence, which says that the question of whether a result is right is answered, “if at all, by other scientists trying to repeat the work”, functions primarily to',
      ['point to a process outside peer review that bears on the truth of results, so that review is not asked to do what it cannot', 'argue that peer review should be extended', 'admit that no results are ever right', 'introduce a new cause of the spread of review', 'accuse reviewers of favouring certain authors'],
      '<p>It follows the claim that no process could settle whether a result is right and says where the answer comes from. {A}. The author does not say that results are never right ({C}).</p>'),
  ],
};
})();

// ---- sf-palimpsests ----
export const sf_palimpsests = (() => {
// LSAT RC passage (humanities, structure and function): scraped manuscripts and the recovery of the text beneath. Original, written for fibub.
const it = rc('p1211');
return {
  group: 'p1211',
  passage: { title: 'Passage: the page written twice', passage: `<p>Parchment was expensive. It was made from the skin of sheep, goats or calves, which had to be soaked, scraped and stretched, and a single large book could take the skins of a whole flock, so that a monastery with a large library held a considerable part of its wealth in its books. In the early Middle Ages, a monastery whose old books were no longer wanted would sometimes scrape or wash the writing from the pages and write something new on the same sheets. The result is called a palimpsest, from a Greek word meaning “scraped again”. The practice was not vandalism by the standards of its time: the texts erased were often ones that the community no longer needed, such as a worn-out copy of a legal code or a work in a language few could read, and the new text was a prayer book or a commentary that it did.</p>
<p>The erasure was seldom perfect. Iron-gall ink bites into the surface of the parchment, and a faint trace of it stays after scraping, as a stain or a slight roughness. For centuries the underlying text was visible only as a ghost, and scholars who wished to read it applied chemicals, including infusions of oak galls, that darkened the traces and made them briefly legible before turning the page brown and, eventually, ruining it. The reagents were applied by scholars who could not know what they were doing to the leaf, and in some cases the underlying text was lost for good within a few years of being read. Some precious texts were damaged by the very efforts made to recover them.</p>
<p>Imaging has changed the work. A scholar may now photograph a page under light of many wavelengths, from ultraviolet to infrared, and compare the results by computer. Iron-based ink and parchment respond differently to some wavelengths, so that an image taken in the right band shows the old writing as a dark line on a pale ground, while the later text fades. In several famous cases this method has recovered works that were thought lost, including a mathematical treatise and portions of a speech by an ancient orator, without touching the page.</p>
<p>The method has limits. Where the old ink has been completely removed, or where the parchment was scraped deeply, there is nothing left to image, and the lost text stays lost. And a recovered text is not an unambiguous gift: the reader must still decide what letters a faint stroke represents, and different readers of the same image sometimes disagree. Even so, the palimpsest has turned a loss into an opportunity, since the very practice that destroyed a text also preserved the sheet on which its traces could be found.</p>` },
  items: [
    it('lsat-rcs-10071', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain why manuscripts were scraped and rewritten, and describe how the earlier writing is now recovered and with what limits', 'condemn medieval monasteries for destroying books', 'argue that chemical treatments are the best way to read old texts', 'describe how parchment is made', 'prove that all lost works will be recovered'],
      '<p>P1 explains the practice; P2 the early recovery efforts; P3 imaging; P4 limits. {A}. The author says the practice was "not vandalism" ({B}), and that some chemical methods ruined pages ({C}).</p>'),
    it('lsat-rcs-10072', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['explain what a palimpsest is and why such pages were made', 'describe modern imaging methods', 'argue that parchment was cheap', 'explain how iron-gall ink is made', 'list the works recovered'],
      '<p>It defines the term and gives the reasons for the practice, including the cost of parchment. {A}. Imaging is in paragraph 3 ({B}).</p>'),
    it('lsat-rcs-10073', 3, 'function of a sentence', 'The author mentions infusions of oak galls primarily to',
      ['give an example of an earlier recovery method that risked destroying the page', 'show that oak galls are rare', 'argue that iron ink should not be used', 'describe how the later text was written', 'support the claim that parchment was expensive'],
      '<p>The chemicals "made [the traces] briefly legible before turning the page brown and, eventually, ruining it". {A}.</p>'),
    it('lsat-rcs-10074', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['describe a recent method that recovers the earlier text without harming the page', 'argue that scholars should stop reading palimpsests', 'show that the later text is more valuable', 'explain why monasteries scraped pages', 'list the limits of recovery'],
      '<p>It describes multiwavelength imaging and its successes "without touching the page". {A}. Limits are in paragraph 4 ({E}).</p>'),
    it('lsat-rcs-10075', 4, 'function of a sentence', 'The author’s remark that the practice “was not vandalism by the standards of its time” serves primarily to',
      ['answer a likely objection by noting that the monks erased texts they no longer needed, in favour of ones they did', 'prove that all erased texts were worthless', 'blame modern scholars for the damage', 'argue that parchment should be reused today', 'suggest that monks did not read their books'],
      '<p>The sentence is followed by the explanation that the texts erased were often ones the community "no longer needed". {A}. The author does not say all erased texts were worthless ({B}); some are now prized.</p>'),
    it('lsat-rcs-10076', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A practice is explained, early efforts to undo it are described, a better method is presented, and the limits of that method are noted.', 'A theory is stated and then refuted.', 'Several monasteries are described in order of size.', 'A problem is raised and left unresolved.', 'Two methods are compared and one is rejected without explanation.'],
      '<p>P1 the practice; P2 early recovery attempts; P3 imaging; P4 limits. {A}.</p>'),
    it('lsat-rcs-10077', 5, 'function of a sentence', 'The final sentence, which says that the practice “turned a loss into an opportunity”, functions primarily to',
      ['draw an ironic conclusion from the fact that the scraping that destroyed a text also kept the page on which its traces survive', 'introduce a new method of imaging', 'withdraw the earlier point that recovery has limits', 'argue that more manuscripts should be scraped', 'blame earlier scholars for damaging pages'],
      '<p>The sentence gives the reason: "the very practice that destroyed a text also preserved the sheet". {A}. It follows the discussion of limits without withdrawing it ({C}).</p>'),
  ],
};
})();

// ---- sf-rogue-waves ----
export const sf_rogue_waves = (() => {
// LSAT RC passage (natural science, structure and function): the discovery that freak waves are real. Original, written for fibub.
const it = rc('p1212');
return {
  group: 'p1212',
  passage: { title: 'Passage: the wave that was not supposed to exist', passage: `<p>For centuries, sailors told of waves that rose out of an ordinary sea to a height far above those around them, walls of water that could break a ship and carry away the men on deck. Scientists treated these stories as exaggerations, and their reasoning was a good one. Ocean waves were described by a statistical model in which many small waves of different sizes pass through one another, and in this model a wave more than twice as high as the typical large wave in the surrounding sea should be vanishingly rare, perhaps one in many thousands. A ship that sailed for a lifetime might never meet one, and the model’s authority was such that a captain who reported one was often thought to have been frightened by an ordinary storm.</p>
<p>The model was overturned by a measurement. On a winter day, an instrument on a drilling platform in the North Sea recorded a single wave about twice the height of those around it, in a sea that was not otherwise extreme. The platform was damaged but stood. Since then, satellite radar surveys, and records from ships and platforms, have shown that such waves are less rare than the model predicted, though they remain uncommon.</p>
<p>Several explanations have been offered. In one, waves of different lengths that travel at slightly different speeds sometimes briefly line up, and their heights add, in the way that two ripples can combine into a larger one; this is possible within the old model, only more often than the model implied. In another, steep waves interact with each other: energy is drawn from neighbours into one wave, which grows at their expense, and the effect is stronger when waves of a similar length are moving in nearly the same direction. A third explanation looks to the currents: when waves run against a strong current, as off a coast where a current meets an oncoming swell, they shorten and steepen, so that those that are already tall are made taller.</p>
<p>It is unlikely that only one of these is correct. The accounts apply under different conditions, and a rogue wave in the open sea may have a different origin from one off a coast. What the finding does show is how a belief can persist in a profession’s lore while being dismissed by the profession’s science, and then be vindicated by a measurement. It also has a practical lesson. Ships and platforms are built to withstand the highest waves that the old model said to expect, and some waves are now known to exceed them, which is why design standards are being revised.</p>` },
  items: [
    it('lsat-rcs-10078', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['describe how the existence of unusually large ocean waves came to be accepted and outline proposed explanations for them', 'argue that sailors’ stories are always reliable', 'explain how drilling platforms are built', 'prove that one explanation of rogue waves is correct', 'describe the history of satellite radar'],
      '<p>P1 the scientists’ doubt; P2 the measurement; P3 explanations; P4 lessons. {A}. The author says it is unlikely that only one explanation is correct ({D}).</p>'),
    it('lsat-rcs-10079', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['explain why scientists had doubted the sailors’ accounts', 'describe a measurement made at sea', 'offer explanations of rogue waves', 'argue that design standards should change', 'describe the effect of currents'],
      '<p>It reports the sailors’ stories and the statistical model that made scientists treat them as exaggerations. {A}. The measurement comes in paragraph 2 ({B}).</p>'),
    it('lsat-rcs-10080', 3, 'function of a sentence', 'The author’s statement that the platform “was damaged but stood” serves primarily to',
      ['indicate that the wave recorded was large enough to be a danger, yet was survived', 'show that platforms are never harmed by waves', 'argue that the instrument was faulty', 'explain why the sea was otherwise calm', 'prove that currents caused the wave'],
      '<p>The detail gives the measured wave a real-world consequence. {A}. The author says the sea was "not otherwise extreme", not that it was calm ({D}).</p>'),
    it('lsat-rcs-10081', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['present several mechanisms that might produce unusually tall waves', 'show that the statistical model is correct', 'describe how ships avoid waves', 'argue that currents are unimportant', 'report the results of satellite surveys'],
      '<p>It sets out three explanations. {A}. The first is said to be compatible with the old model, but the paragraph as a whole does not defend that model ({B}).</p>'),
    it('lsat-rcs-10082', 4, 'function of a sentence', 'The author says that “it is unlikely that only one of these is correct” primarily to',
      ['suggest that the explanations may apply under different conditions and need not compete', 'argue that none of the explanations is plausible', 'show that the old model was right', 'withdraw the claim that rogue waves exist', 'describe how currents shorten waves'],
      '<p>The next sentence says "The accounts apply under different conditions". {A}.</p>'),
    it('lsat-rcs-10083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A doubted belief is presented with the reasons for doubt, a measurement that overturned the doubt is described, explanations are offered, and a general lesson and a practical consequence are drawn.', 'A theory is stated and then defended against all objections.', 'Three explanations are ranked from worst to best.', 'A history of ship design is given in order of date.', 'A problem is posed and said to be unanswerable.'],
      '<p>P1 belief and doubt; P2 measurement; P3 explanations; P4 lessons. {A}.</p>'),
    it('lsat-rcs-10084', 5, 'function of a sentence', 'The final sentence, about design standards being revised, functions primarily to',
      ['give a practical consequence of the finding that taller waves occur more often than the old model implied', 'argue that platforms should not be built at sea', 'withdraw the claim that rogue waves are uncommon', 'show that the old model was never used', 'introduce a new explanation of rogue waves'],
      '<p>It follows "It also has a practical lesson", and states that structures built to the old model’s limits are being revised. {A}. The passage still says such waves "remain uncommon" ({C}).</p>'),
  ],
};
})();

// ---- sf-double-jeopardy ----
export const sf_double_jeopardy = (() => {
// LSAT RC passage (law, structure and function): the rule against being tried twice. Original, written for fibub.
const it = rc('p1311');
return {
  group: 'p1311',
  passage: { title: 'Passage: once is enough', passage: `<p>A person who has been acquitted of a crime cannot, in most legal systems, be tried for it again. The rule is often called protection against double jeopardy, and it is so familiar that its purpose is easily overlooked. It is not mainly about fairness to the guilty, since an acquitted person may in fact have committed the crime. It exists because of what the state would be able to do without it. A government with unlimited power to retry could try a person again and again, with new juries and improved evidence, until it obtained the verdict it wanted. The accused, whose resources are small beside the state’s, would live under a permanent threat of prosecution, and every acquittal would be provisional.</p>
<p>The rule has a second justification, which concerns the value of a verdict. If a jury’s decision could be reversed whenever prosecutors were dissatisfied, the trial would be a mere rehearsal, and the public would have no reason to treat the outcome as final. Finality is useful to everyone: it allows a person to rebuild a life, a community to move on and witnesses to be released from the duty of reliving the event. A system that values the accuracy of verdicts might still accept some wrong acquittals as the price of this finality.</p>
<p>Yet the rule has costs, and they have become more visible. Advances in forensic science, such as the analysis of DNA, now allow evidence that was unavailable at the first trial to be tested years later, sometimes showing that an acquitted person was guilty of a grave offence. Several countries have responded by allowing a retrial for the most serious crimes, but only where there is new and compelling evidence and a senior court agrees that a retrial is in the interests of justice. Defenders of the traditional rule reply that such exceptions are never limited in practice, and that a rule which can be set aside for murder this year will be extended to lesser offences next.</p>
<p>The disagreement rests partly on a prediction about how far an exception would spread, which cannot be settled by argument alone, and partly on a choice between two goods. It is therefore unsurprising that systems differ, with some treating an acquittal as final without exception and others admitting a narrow route to retrial. What can be said is that whichever choice a system makes, it should make it knowingly: a rule against retrial protects people from the state, and any exception, however well meant, takes back a little of that protection.</p>` },
  items: [
    it('lsat-rcs-11071', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain the reasons for the rule against retrial after an acquittal and examine the argument over exceptions to it', 'argue that every acquitted person is innocent', 'describe the history of the jury', 'prove that DNA evidence is unreliable', 'argue that murder should be treated like lesser crimes'],
      '<p>The first two paragraphs give the reasons for the rule; the third and fourth consider exceptions. {A}. The author says an acquitted person may in fact have committed the crime ({B}).</p>'),
    it('lsat-rcs-11072', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['give a second justification for the rule, based on the value of a final verdict', 'describe the effects of forensic science', 'argue against any exception to the rule', 'show that juries are always correct', 'explain why prosecutors are dissatisfied'],
      '<p>It begins "The rule has a second justification". {A}. The effect of forensic science is discussed in the third paragraph ({B}).</p>'),
    it('lsat-rcs-11073', 3, 'function of a sentence', 'The author’s statement that the rule “is not mainly about fairness to the guilty” serves primarily to',
      ['direct attention to the rule’s purpose of limiting what the state can do', 'argue that guilty people should be freed', 'suggest that the rule is unfair', 'show that most acquitted people are guilty', 'introduce the topic of DNA analysis'],
      '<p>The next sentence says "It exists because of what the state would be able to do without it". {A}. The author notes that an acquitted person "may" be guilty, not that most are ({D}).</p>'),
    it('lsat-rcs-11074', 3, 'function of a sentence', 'The author mentions that witnesses would be released from “the duty of reliving the event” primarily to',
      ['give an example of a benefit of finality that extends beyond the accused', 'argue that witnesses should not testify', 'show that trials are painful for juries', 'prove that acquittals are always correct', 'explain why DNA is reliable'],
      '<p>The phrase is one of three beneficiaries of finality named in the sentence (the person, the community, the witnesses). {A}.</p>'),
    it('lsat-rcs-11075', 4, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['present a development that has led some countries to allow exceptions and the objection of the rule’s defenders', 'show that the rule has never been challenged', 'explain the rule’s origin', 'argue that exceptions should be extended to all offences', 'describe the work of a senior court'],
      '<p>It describes forensic advances, the exceptions that followed, and the defenders’ slippery-slope reply. {A}. The author does not argue for extension ({D}).</p>'),
    it('lsat-rcs-11076', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A rule is described and its reasons given, a development that challenges it is introduced along with the dispute it has produced, and a conclusion is drawn about how to approach the choice.', 'A rule is described and then shown to be a mistake.', 'Three rules are compared and ranked.', 'A history of trials is given in order of date.', 'A single case is described and its outcome explained.'],
      '<p>P1 and P2 give reasons for the rule; P3 describes the challenge and dispute; P4 reflects on the choice. {A}. The author does not call the rule a mistake ({B}).</p>'),
    it('lsat-rcs-11077', 5, 'function of a sentence', 'The final sentence, that any exception “takes back a little of that protection,” functions primarily to',
      ['remind the reader that exceptions have a cost even when they are justified', 'argue that exceptions are never justified', 'withdraw the earlier claim that the rule has costs', 'introduce a new justification for the rule', 'show that the author opposes DNA testing'],
      '<p>The author says a system should choose "knowingly", and the sentence reminds the reader that exceptions cost something, though the author does not condemn them. {A}. The author does not say they are never justified ({B}); the passage had said that systems differ and that the question depends on a choice between goods.</p>'),
  ],
};
})();

// ---- sf-living-fossils ----
export const sf_living_fossils = (() => {
// LSAT RC passage (natural science, structure and function): species said to be unchanged for ages. Original, written for fibub.
const it = rc('p1312');
return {
  group: 'p1312',
  passage: { title: 'Passage: the animal that time forgot', passage: `<p>In the 1930s a fisherman off the coast of South Africa hauled up a heavy blue fish that nobody could name. A museum curator recognised it as a coelacanth, a type of fish that was known from fossils some four hundred million years old and was thought to have died out with the dinosaurs. The press called it a living fossil, a creature that had survived unchanged since an ancient era, and the phrase has been applied since to horseshoe crabs, ginkgo trees and a handful of other organisms. It is vivid, and it has a certain truth. It is also misleading enough that many biologists would like to see it retired.</p>
<p>The first difficulty is that the phrase suggests that evolution stopped. Evolution does not run on a schedule, and a lineage continues to change as long as its members vary and some leave more offspring than others. Studies of the genes of modern coelacanths show that they have been changing at rates that are not unusually low. What has stayed similar is the general shape of the body, which has been kept in place, apparently, because it works well in the stable, deep habitat the animals occupy. A shape that is retained is not the same thing as a lineage that has stood still.</p>
<p>The second difficulty concerns what the fossils show. The living coelacanths belong to only two species, whereas the fossil record contains many more, which differed widely in size, form and habit. Some lived in shallow fresh water, and some were as long as a bus. The group, in other words, was once diverse, and the animals now alive are the remnant of a larger family, and not a sample from an unaltered past. To call them unchanged is to compare a surviving pair with a lost variety.</p>
<p>Nor is the name harmless: it invites visitors to a museum to see a coelacanth as a window on the Devonian, which it is not, since it has had the same four hundred million years of change as everything else. None of this reduces the interest of such creatures. A lineage that has survived mass extinctions with a body plan little altered can tell biologists about what makes a design durable. But the better way to use the examples is as questions, not as answers. Why did these forms persist when their relatives vanished? How much of their stability belongs to the animals, and how much to the quiet places in which they live? Treated in this way, the coelacanth ceases to be a relic and becomes a puzzle, which is a more useful thing for a scientist to be given.</p>` },
  items: [
    it('lsat-rcs-11078', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['criticise the idea of a “living fossil” and suggest a more useful way to study such creatures', 'prove that coelacanths are extinct', 'describe how fishermen find rare fish', 'argue that evolution has stopped', 'explain how fossils are dated'],
      '<p>The passage gives two difficulties with the phrase and ends by recommending that the animals be treated as questions. {A}. Evolution does not stop ({D}).</p>'),
    it('lsat-rcs-11079', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['introduce the discovery of the coelacanth and the phrase it inspired, along with the author’s reservation about it', 'describe the genes of modern coelacanths', 'compare coelacanths with ginkgo trees in detail', 'argue that the fisherman was mistaken', 'explain how fossils form'],
      '<p>It tells of the discovery, the phrase "living fossil", and says the phrase is misleading. {A}. The genes are discussed in paragraph 2 ({B}).</p>'),
    it('lsat-rcs-11080', 3, 'function of a sentence', 'The author mentions that studies of modern coelacanths’ genes show rates of change that are not unusually low primarily to',
      ['support the claim that the phrase wrongly suggests that evolution stopped', 'show that coelacanths are changing faster than other fish', 'prove that fossils are unreliable', 'argue that the body shape of the coelacanth has changed greatly', 'explain why coelacanths live in deep water'],
      '<p>It follows the statement that "a lineage continues to change", and supports it. {A}. The body shape has stayed similar ({D}), and the passage does not compare rates with other fish ({B}).</p>'),
    it('lsat-rcs-11081', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['present a second difficulty with the phrase, based on what the fossil record shows', 'argue that the coelacanth is not a fish', 'describe the habitat of living coelacanths', 'recommend a new name for the animals', 'show that all fossils are from deep water'],
      '<p>The paragraph begins "The second difficulty concerns what the fossils show". {A}.</p>'),
    it('lsat-rcs-11082', 4, 'function of a sentence', 'The author mentions that some fossil coelacanths “were as long as a bus” primarily to',
      ['illustrate how much more varied the group once was than its two living species are', 'suggest that the fossils were mistaken for buses', 'argue that coelacanths have grown smaller by choice', 'show that living coelacanths are unrelated to fossil ones', 'support the claim that body shape is retained'],
      '<p>The detail is one of the differences in "size, form and habit" that show the group was once diverse. {A}. The author says that living animals are the remnant of a larger family, not unrelated to it ({D}).</p>'),
    it('lsat-rcs-11083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A discovery and the phrase it produced are introduced, two objections to the phrase are given, and a more productive use of such creatures is proposed.', 'A theory is stated, tested and confirmed.', 'Several living fossils are described in turn without comment.', 'A debate between two scientists is reported and settled.', 'A single fossil is described and dated.'],
      '<p>P1 introduces the discovery and the phrase; P2 and P3 give two difficulties; P4 proposes a better approach. {A}.</p>'),
    it('lsat-rcs-11084', 5, 'function of a sentence', 'The final sentence, that being “a puzzle” is “a more useful thing for a scientist to be given,” functions primarily to',
      ['conclude that treating such animals as sources of questions is more productive than treating them as relics', 'argue that the coelacanth is a worthless subject for study', 'suggest that scientists dislike puzzles', 'show that the animals have no mysteries left', 'withdraw the earlier criticism of the phrase'],
      '<p>The paragraph recommends using examples "as questions, not as answers", and the last sentence sums this up. {A}. The author says that none of this reduces the interest of such creatures ({B}).</p>'),
  ],
};
})();

// ---- sf-public-comment ----
export const sf_public_comment = (() => {
// LSAT RC passage (law, structure and function): public comment before agencies make rules. Original, written for fibub.
const it = rc('p1411');
return {
  group: 'p1411',
  passage: { title: 'Passage: asking before the rule is made', passage: `<p>Most of the rules that govern daily life are not made by legislatures. A legislature passes a statute that states a goal, such as safe drinking water or fair labelling of food, and leaves an agency staffed by specialists to work out the details: how many parts per million of a metal a water supply may contain, or what a package must say about its contents. In many countries the law requires an agency, before it issues a binding rule of this kind, to publish a draft, invite the public to comment and consider what it receives. The procedure is usually called notice and comment, and it is one of the least noticed institutions of modern government.</p>
<p>Its purpose is two-fold. The first is information. Agency staff are experts, but they cannot know everything, and a draft rule on the handling of grain may contain a mistake that any miller would see at once. The comment period allows those who know the subject from experience to find such errors before they become law. The second purpose is fairness. People who will be bound by a rule are entitled to learn of it in advance and to say how it will affect them, and a requirement that the agency respond to their arguments makes it harder for the agency to act arbitrarily.</p>
<p>Critics have pointed to a gap between this picture and practice. Organisations with money and staff, such as industry associations, submit long and technical comments, often drafted by lawyers, while individual citizens, if they comment at all, send a few lines. An agency that is obliged to answer the arguments it receives will, naturally, answer the ones that are set out most carefully. The suspicion follows that the procedure serves those who are already well represented. Another complaint is delay: a rule may take years to complete, with the result that a problem has changed or worsened by the time the response arrives.</p>
<p>These criticisms are fair, but they do not support abandoning the procedure. Some of the remedies are already visible. Agencies increasingly publish drafts in plain language, offer summaries of long documents and set up online forms that make commenting easy for an ordinary person. Some courts have also begun to say that a rule is invalid if the agency ignored a serious objection, which gives all commenters, whatever their resources, a better reason to be heard. The alternative to notice and comment is not a purer democracy but a rule made in private, and an imperfect public process is better than none. Its defects are best seen as work to be done on a useful institution and not as proof that the institution has failed.</p>` },
  items: [
    it('lsat-rcs-12071', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['describe the notice-and-comment procedure, consider criticisms of it and argue that it should be improved and not abandoned', 'argue that legislatures should make all rules themselves', 'explain how drinking water is purified', 'prove that agencies are dishonest', 'describe the history of statutes in one country'],
      '<p>The passage explains the procedure, reports criticisms and defends it with remedies. {A}. The author says that the alternative is private rulemaking, not rulemaking by legislatures ({B}).</p>'),
    it('lsat-rcs-12072', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['explain why agencies make many rules and introduce the procedure of notice and comment', 'argue that notice and comment is useless', 'describe criticisms of agencies', 'present the author’s final recommendation', 'give a history of the labelling of food'],
      '<p>It says that legislatures leave details to agencies and then introduces the procedure. {A}. The criticisms come in paragraph 3 ({C}), and the recommendation in paragraph 4 ({D}).</p>'),
    it('lsat-rcs-12073', 3, 'function of a sentence', 'The author mentions that a miller would see at once a mistake in a draft rule on the handling of grain primarily to',
      ['illustrate how the comment period lets people with experience correct the experts’ errors', 'argue that millers should write rules', 'show that grain is dangerous', 'suggest that agency staff are careless', 'support the claim that delay is the main problem'],
      '<p>The example illustrates the "first purpose", information: those who know the subject from experience can find errors. {A}.</p>'),
    it('lsat-rcs-12074', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['present criticisms of the procedure that the author goes on to treat as fair but not decisive', 'describe the purposes of the procedure', 'argue that the procedure should be abolished', 'give examples of statutes', 'report the results of a court ruling'],
      '<p>The paragraph describes the gap between the picture and the practice, and the next paragraph opens "These criticisms are fair, but they do not support abandoning the procedure". {A}. The purposes are in paragraph 2 ({B}).</p>'),
    it('lsat-rcs-12075', 4, 'function of a sentence', 'The author mentions that agencies must answer “the ones that are set out most carefully” primarily to',
      ['explain how the procedure may end up favouring well-resourced participants', 'show that agencies ignore all comments', 'argue that long comments are always right', 'support the view that individuals never comment', 'describe how online forms work'],
      '<p>The remark leads to "The suspicion follows that the procedure serves those who are already well represented". {A}. The author says that individuals, "if they comment at all", send a few lines, which is not the same as never commenting ({D}).</p>'),
    it('lsat-rcs-12076', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A procedure is introduced, its purposes are explained, criticisms are presented, and reforms and a defence are offered.', 'A statute is described and then repealed.', 'Two procedures are compared and the second is preferred.', 'A series of court cases is discussed in order of date.', 'A procedure is described and then shown to be a failure.'],
      '<p>P1 introduces; P2 gives purposes; P3 gives criticisms; P4 gives reforms and defends the procedure. {A}. The author does not call it a failure ({E}).</p>'),
    it('lsat-rcs-12077', 5, 'function of a sentence', 'The author’s statement that “The alternative to notice and comment is not a purer democracy but a rule made in private” functions primarily to',
      ['support the conclusion that an imperfect public process is better than none', 'argue that the public should not be consulted', 'suggest that democracy is impure', 'introduce a new criticism of agencies', 'withdraw the earlier defence of the procedure'],
      '<p>The sentence is the reason offered for not abandoning the procedure, and it is followed by "an imperfect public process is better than none". {A}. It does not suggest that the public should not be consulted ({B}).</p>'),
  ],
};
})();

// ---- sf-panel-studies ----
export const sf_panel_studies = (() => {
// LSAT RC passage (social science, structure and function): following the same people over many years. Original, written for fibub.
const it = rc('p1412');
return {
  group: 'p1412',
  passage: { title: 'Passage: studying the same people for a lifetime', passage: `<p>Most surveys are snapshots. A pollster draws a sample of people, asks them questions on a single occasion and reports what they said. Such a survey can tell us that, in a given year, one adult in five lives alone, or that the young are more likely than the old to rent a home. What it cannot tell us is how any one person came to be where he is. To answer questions of that kind, social scientists have turned to a different design, in which the same individuals are interviewed again and again over many years. Several such panel studies, begun in the middle of the twentieth century, are still running, and some of their original participants are now in their eighties.</p>
<p>The advantage of the design is easily stated. A snapshot that finds that people with more education earn more cannot say whether education produced the earnings, or whether the kind of person who stays in school is also the kind who works hard in a job. A panel can follow children from school into work, observe what they were like before they left and compare those who stayed on with those who did not. It can also separate change from difference: the finding that older people are more cautious may reflect the fact that they grew up in a harsher time, and only a study that follows people as they age can show whether individuals grow more cautious or whether older cohorts were simply different from the start.</p>
<p>The design has its own difficulties. The first is cost: a study that continues for decades needs funding that outlasts the careers of its founders, and many have ended when the money did. The second is attrition. People move, lose interest, fall ill or die, and those who remain are rarely typical of those who started. A panel that began with a fair sample of the population may, after forty years, consist chiefly of the educated, the settled and the healthy, and conclusions drawn from it must allow for this. Researchers try to track down those who have left and to adjust their figures, but the correction is only partial.</p>
<p>Neither difficulty makes the design less valuable, and the findings from panels have been among the most influential in the social sciences. They have shown, for example, how the circumstances of early childhood echo through later life, and how often people recover from setbacks that statistics drawn from a single year would have made look permanent. But they should be read with the awareness that every study is a compromise, and that a long study gets its depth at the price of the very qualities, speed and breadth, in which the snapshot excels.</p>` },
  items: [
    it('lsat-rcs-12078', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['describe a research design that follows the same people over time, explaining its advantages and its difficulties', 'argue that surveys should be abolished', 'report the results of one particular panel study', 'prove that education causes higher earnings', 'explain how pollsters draw samples'],
      '<p>The passage contrasts snapshots with panels and sets out the strengths and the problems of panels. {A}. It uses education and earnings only as an example ({D}).</p>'),
    it('lsat-rcs-12079', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['contrast the usual kind of survey with a design that follows the same individuals over time', 'describe the difficulties of panel studies', 'argue that older people are cautious', 'give the results of a poll about rent', 'defend the use of snapshots'],
      '<p>It describes snapshot surveys, says what they cannot tell and introduces panels. {A}. The difficulties come in paragraph 3 ({B}).</p>'),
    it('lsat-rcs-12080', 3, 'function of a sentence', 'The author mentions the finding that people with more education earn more primarily to',
      ['illustrate a question that a snapshot cannot settle and a panel can help to answer', 'prove that education produces higher earnings', 'argue that hard work is useless', 'show that students are lazy', 'describe the funding of panel studies'],
      '<p>The author says a snapshot "cannot say whether education produced the earnings" or whether the same people would have worked hard anyway. {A}. The author does not say that education causes earnings ({B}).</p>'),
    it('lsat-rcs-12081', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['describe two difficulties of panel studies', 'argue that panel studies have no value', 'compare panel studies with snapshots', 'report a study of attrition', 'give examples of influential findings'],
      '<p>It names cost and attrition as the difficulties. {A}. The author says in paragraph 4 that neither makes the design less valuable ({B}), and influential findings are in paragraph 4 ({E}).</p>'),
    it('lsat-rcs-12082', 4, 'function of a sentence', 'The author mentions that older people may seem more cautious because they “grew up in a harsher time” primarily to',
      ['illustrate the difference between change within individuals and differences between groups born at different times', 'argue that older people are always cautious', 'show that the harsh times have ended', 'suggest that caution is a bad trait', 'support the claim that attrition is a problem'],
      '<p>The sentence is offered as an instance of separating "change from difference". {A}. It is an alternative explanation, not a claim that older people are always cautious ({B}).</p>'),
    it('lsat-rcs-12083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A familiar method is contrasted with another, the advantages of the second are given, its difficulties are described, and a balanced assessment is offered.', 'A theory is stated and then tested in a single experiment.', 'A history of surveys is given in order of date.', 'Two methods are compared and the first is shown to be superior.', 'A problem is described and a single solution is proposed.'],
      '<p>P1 contrasts snapshots and panels; P2 the advantages; P3 the difficulties; P4 the assessment. {A}.</p>'),
    it('lsat-rcs-12084', 5, 'function of a sentence', 'The final sentence, that a long study gets its depth “at the price of the very qualities, speed and breadth, in which the snapshot excels,” functions primarily to',
      ['conclude that each method has strengths the other lacks, so that every study involves a compromise', 'argue that snapshots are always superior', 'withdraw the earlier praise of panel studies', 'suggest that panel studies should be shortened', 'introduce a new difficulty of attrition'],
      '<p>It sums up the passage’s balance: the panel’s depth and the snapshot’s speed and breadth are traded against each other. {A}. The author says that the difficulties do not make the design less valuable ({C}).</p>'),
  ],
};
})();

// ---- sf-bank-runs ----
export const sf_bank_runs = (() => {
// LSAT RC passage (social science, structure and function): why panics at banks happen and how deposit insurance stops them. Original, written for fibub.
const it = rc('p1511');
return {
  group: 'p1511',
  passage: { title: 'Passage: the queue outside the bank', passage: `<p>A bank takes in money that depositors may withdraw at any time and lends most of it out for years. This is its business, and it is also its weakness. At any moment the bank holds only a fraction of its deposits in cash, so that it could not pay all depositors at once even if every loan were sound. In ordinary times this does not matter, because only a few people withdraw on any given day and new deposits arrive to replace the money they take. The arrangement works only so long as depositors believe that it will.</p>
<p>That dependence on belief explains a puzzling feature of bank panics, which is that they can strike institutions that were healthy a week before. Suppose that a rumour spreads that a bank is in difficulty. A depositor who doubts the rumour may nevertheless reason that others will believe it, and that if enough of them withdraw, the bank will fail whatever the truth was. The sensible course is then to withdraw early, before the cash runs out. Each person who acts on that thought makes the rumour more credible to the next, and a queue forms. The queue is not a symptom of an unsound bank so much as a cause of one. A bank that would have survived on its assets is brought down by the fear that it would not.</p>
<p>Economists in the nineteenth century described the remedy as a lender of last resort: a central bank that would lend freely to a solvent bank against good collateral, so that depositors could be paid on demand. Later governments added a second remedy, the insurance of deposits up to a stated sum. Once depositors know that their money is guaranteed, a person who hears a rumour has no reason to hurry, and so the rumour does not produce a queue. The effect has been striking: in countries that adopted insurance, the old pattern of repeated panics largely disappeared.</p>
<p>Insurance has a cost, however, and it is an old one in the study of insurance generally. A depositor who is certain of being repaid no longer has a reason to ask whether the bank is run prudently, and a bank that is not watched by its depositors may take more risk than it otherwise would. For that reason deposit insurance is nearly always accompanied by supervision: examiners who inspect the books, and rules that set limits on what the bank may lend. The remedy for one weakness thus depends on the vigilance of the regulators. If their attention lapses, the protection that ended the panics can become the encouragement of the recklessness that causes them.</p>` },
  items: [
    it('lsat-rcs-13071', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain why bank panics occur, how deposit insurance prevents them and what new problem insurance creates', 'argue that banks should hold no loans', 'describe the history of one central bank', 'prove that all bank rumours are true', 'compare two kinds of insurance'],
      '<p>Paragraphs 1 and 2 explain panics; 3 gives remedies; 4 identifies the cost of insurance. {A}.</p>'),
    it('lsat-rcs-13072', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['explain why a bank cannot pay all depositors at once and why its stability depends on belief', 'describe the remedies for panics', 'argue that banks are always unsound', 'give an example of a rumour', 'introduce deposit insurance'],
      '<p>The first paragraph sets out the bank\'s structure and the dependence on belief that the rest of the passage builds on. {A}. Insurance comes in paragraph 3.</p>'),
    it('lsat-rcs-13073', 3, 'function of a sentence', 'The author states that a queue “is not a symptom of an unsound bank so much as a cause of one” primarily to',
      ['argue that the fear of failure can bring about the failure of a bank that was sound', 'show that queues are always orderly', 'suggest that unsound banks never fail', 'support the claim that insurance is unnecessary', 'describe the lender of last resort'],
      '<p>The sentence makes the point that panic itself can cause failure. {A}.</p>'),
    it('lsat-rcs-13074', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['present two remedies for the weakness described and the evidence of their success', 'argue that central banks are unnecessary', 'describe the causes of the panic', 'introduce the problem of recklessness', 'report the history of one rumour'],
      '<p>The paragraph introduces the lender of last resort and deposit insurance, and notes that panics largely disappeared. {A}. The recklessness problem comes in the next paragraph.</p>'),
    it('lsat-rcs-13075', 4, 'function of a sentence', 'The author’s reference to “an old one in the study of insurance generally” serves primarily to',
      ['suggest that the cost of deposit insurance is an instance of a well-known problem and not a special flaw', 'argue that insurance is old-fashioned', 'show that depositors are careless', 'introduce the lender of last resort', 'defend the nineteenth-century economists'],
      '<p>The phrase links the problem of risk-taking to insurance in general, presenting it as a familiar difficulty. {A}.</p>'),
    it('lsat-rcs-13076', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A weakness is described, its consequence is explained, remedies are presented, and a limitation of the main remedy is discussed.', 'A theory is stated and then tested in a single experiment.', 'Two banks are compared and the second is preferred.', 'A history of banking is given in order of date.', 'A solution is proposed and then shown to be a complete success.'],
      '<p>Paragraph 1: weakness; 2: panic; 3: remedies; 4: limitation. {A}.</p>'),
    it('lsat-rcs-13077', 5, 'function of a sentence', 'The final sentence, that insurance “can become the encouragement of the recklessness that causes” panics, functions primarily to',
      ['warn that the remedy may bring back the very problem it solved if supervision lapses', 'withdraw the author’s support for deposit insurance altogether', 'argue that panics are caused by supervisors', 'introduce a new remedy', 'suggest that depositors should withdraw early'],
      '<p>The sentence closes the argument that the remedy depends on vigilance. It warns without withdrawing support ({B}). {A}.</p>'),
  ],
};
})();

// ---- sf-cave-climate-records ----
export const sf_cave_climate_records = (() => {
// LSAT RC passage (natural science, structure and function): mineral deposits in caves as records of past climate. Original, written for fibub.
const it = rc('p1512');
return {
  group: 'p1512',
  passage: { title: 'Passage: the archive in the stalagmite', passage: `<p>Anyone who has visited a limestone cave has seen the formations that grow from the floor and the ceiling, the pointed columns that hang down and the stout ones that rise to meet them. They are made of calcium carbonate, which water dissolves as it filters through the rock above and leaves behind when it drips into the open air of the cave. A stalagmite grows only a fraction of a millimetre a year, and it grows continuously for thousands of years if the drip continues. Scientists have come to regard such deposits as one of the best archives of the past climate of the continents.</p>
<p>The reasons are practical. Tree rings and ice cores are valuable, but trees live for only centuries and ice exists only in cold places, whereas caves are found on every continent, and a stalagmite may record several hundred thousand years. The calcium carbonate, moreover, can be dated with unusual precision. It contains traces of uranium, which decays at a known rate into other elements, and measuring the proportions in a thin slice gives the age of that layer, with an error that can be small enough to date events within a few decades. Few other climate records have an independent clock built in.</p>
<p>What the stalagmite records is chemical. The water that forms it carries a signature of the rain that fell above the cave, in the proportions of heavier and lighter forms of oxygen, and that proportion varies with the amount of rainfall and the temperature at which the rain formed. A stalagmite from a cave in a region with a seasonal monsoon, for instance, can show how the monsoon weakened and strengthened over many thousands of years, and by comparing records from several caves researchers have shown that droughts that brought down early societies occurred at the times when the stalagmites indicate that rains failed.</p>
<p>The method has its limits, and workers in the field are careful to say so. The signal in a stalagmite may reflect not only rainfall but also the path of the water through the rock, which can change if the cave is disturbed; and growth sometimes stops altogether when the drip dries up, leaving a gap in the record. For these reasons a single stalagmite is never accepted as proof. It is the agreement among many, taken from different caves and different continents, that has given the technique its authority. The technique is also, by its nature, a record of the past that is being read with care by those who wish to understand how the climate may change in the future.</p>` },
  items: [
    it('lsat-rcs-13078', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['describe how cave deposits are used as records of past climate, their advantages and their limits', 'argue that caves should be closed to visitors', 'explain how tree rings form', 'prove that monsoons have weakened', 'compare limestone with granite'],
      '<p>The passage describes the formations, what they record, the advantages and the limits. {A}.</p>'),
    it('lsat-rcs-13079', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['explain why stalagmites are especially valuable as climate records', 'describe the limits of the method', 'explain how the formations grow', 'argue that ice cores are useless', 'report the history of cave visits'],
      '<p>The second paragraph gives the reasons ("The reasons are practical") for their value: age range, worldwide occurrence and precise dating. {A}.</p>'),
    it('lsat-rcs-13080', 3, 'function of a sentence', 'The author mentions trees living for only centuries and ice existing only in cold places primarily to',
      ['show how cave deposits cover times and places that other records cannot', 'argue that trees are unimportant', 'suggest that ice cores are inaccurate', 'describe how uranium decays', 'support the claim that droughts brought down societies'],
      '<p>The contrast shows the advantage of stalagmites in time span and geography. {A}.</p>'),
    it('lsat-rcs-13081', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['explain what a stalagmite records and give an example of what it can reveal', 'describe the limits of the method', 'explain how uranium is dated', 'introduce the formation of columns', 'argue that monsoons are seasonal'],
      '<p>It says the record is chemical and gives the monsoon example. {A}.</p>'),
    it('lsat-rcs-13082', 4, 'function of a sentence', 'The statement that “a single stalagmite is never accepted as proof” serves primarily to',
      ['explain why researchers rely on agreement among many records', 'suggest that the method is worthless', 'argue that caves are rare', 'describe how drips dry up', 'introduce the role of uranium'],
      '<p>It leads straight into "It is the agreement among many ... that has given the technique its authority". {A}.</p>'),
    it('lsat-rcs-13083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A natural formation is described, the reasons for its value as a record are given, what it records is explained, and limits of the method are discussed.', 'A theory is proposed and then abandoned.', 'Several caves are described in order of age.', 'Two methods are compared and the second is preferred.', 'A problem is posed and solved in a single experiment.'],
      '<p>Paragraphs 1 to 4 do exactly this. {A}.</p>'),
    it('lsat-rcs-13084', 5, 'function of a sentence', 'The final sentence of the passage functions primarily to',
      ['place the technique in a wider purpose, which is understanding how climate may change', 'withdraw the earlier praise of the technique', 'introduce a new limit of the method', 'report the result of an experiment', 'argue that climate cannot change'],
      '<p>The last sentence connects the method to understanding future climate and does not add a limit or withdraw praise. {A}.</p>'),
  ],
};
})();

// ---- sf-cy-pres ----
export const sf_cy_pres = (() => {
// LSAT RC passage (law, structure and function): what a court does when a charitable gift can no longer be carried out. Original, written for fibub.
const it = rc('p1611');
return {
  group: 'p1611',
  passage: { title: 'Passage: when a charity’s purpose disappears', passage: `<p>A woman who leaves money in her will for a purpose that she cares about is, in a sense, trying to act after she is dead. Most such gifts raise no difficulty: the money goes to the school, hospital or society that she named and is spent as she wished. Occasionally, however, the purpose can no longer be carried out. A fund set aside to treat a disease may remain unspent after the disease has been wiped out; a gift to a hospital may be left with no one to receive it because the hospital has closed. The question for the law is what should happen to the money.</p>
<p>The ordinary rule for gifts that fail is that the property returns to the donor’s family. Applied to a charitable gift, the rule would take money out of public use for no better reason than a change that nobody could have foreseen. Courts of equity therefore developed an alternative, called the doctrine of cy-pres, from an old French phrase meaning “as near as possible”. Under this doctrine, if the original purpose has become impossible or impracticable, and the donor showed a general intention to benefit charity, the court may direct the money to a purpose that is as close as can be found to what the donor wished. A fund for a vanished disease might be redirected to research on a similar one.</p>
<p>The doctrine rests on a delicate judgment. A court cannot ask the donor what she would have wanted, and must rely on the words of her will and the circumstances in which she wrote it. If it finds that she cared only about the particular purpose, and would have preferred that the money return to her family than go to another cause, the doctrine does not apply, and the gift fails. Courts have therefore asked whether the donor’s intention was general or specific, a question to which the answer is seldom obvious. Drafting lawyers now often settle it in advance by providing for what should happen if the purpose fails.</p>
<p>Critics offer two objections. The first is that the doctrine lets judges substitute their own tastes for the donor’s, under the cover of finding her intention. The second, from the opposite direction, is that it keeps alive purposes that no longer serve the public, so that money stays locked up in a cause that has lost its point. The doctrine’s defenders reply that the standard of “as near as possible” limits the first danger, and that the second can be met by legislation allowing the courts to change a charity’s terms when a gift has become wasteful. In both replies the common thread is that charitable gifts, unlike private ones, are held for the public benefit, and that this gives the law an interest in seeing them used.</p>` },
  items: [
    it('lsat-rcs-14071', 2, 'purpose', 'The primary purpose of the passage is to',
      ['explain a legal doctrine for dealing with a charitable gift that cannot be carried out, and to discuss the judgment it requires and the objections to it', 'argue that charitable gifts should be forbidden', 'describe the history of one hospital', 'compare French and English law', 'argue that donors’ families should receive all failed gifts'],
      '<p>The passage describes the problem, the doctrine, its judgment and its criticisms. {A}. {B}, {C}, {D} and {E} are not the focus.</p>'),
    it('lsat-rcs-14072', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['present the problem that arises when the purpose of a charitable gift can no longer be carried out', 'introduce the doctrine of cy-pres by name', 'give the objections to the doctrine', 'describe how lawyers draft wills', 'argue that most gifts fail'],
      '<p>The first paragraph says most gifts raise no difficulty and then poses the problem with examples. {A}. {B} and {C} come later, {D} is in the third paragraph, and {E} contradicts the text.</p>'),
    it('lsat-rcs-14073', 3, 'sentence function', 'The author mentions the ordinary rule that a failed gift returns to the donor’s family primarily in order to',
      ['show why a different approach for charitable gifts was needed', 'argue that the family should always receive the gift', 'prove that charitable gifts are not enforced', 'describe how a court finds a donor’s intention', 'suggest that cy-pres is an old French rule of inheritance'],
      '<p>The ordinary rule would take money out of public use, which is why courts "therefore developed an alternative". {A}. {B}, {C} and {E} are not claimed, and {D} belongs to the third paragraph.</p>'),
    it('lsat-rcs-14074', 3, 'paragraph function', 'The third paragraph primarily serves to',
      ['explain that applying the doctrine depends on a hard judgment about the donor’s intention, and to mention a way of avoiding the difficulty', 'show that the doctrine is never applied', 'describe the closure of a hospital', 'argue that lawyers are unnecessary', 'present the two objections of the critics'],
      '<p>The paragraph covers the general-or-specific question and the drafting remedy. {A}. {B} contradicts the text, and {C} and {E} refer to other paragraphs, while {D} is not said.</p>'),
    it('lsat-rcs-14075', 4, 'sentence function', 'The author’s reference to the phrase “as near as possible” in the last paragraph serves primarily to',
      ['show how the doctrine’s own standard is said to answer the charge that judges will impose their tastes', 'argue that judges should do as they like', 'suggest that the standard is too vague to use', 'show that the doctrine comes from France', 'support the objection that purposes outlive their usefulness'],
      '<p>Defenders say the standard "limits the first danger", the substitution of the judge’s tastes. {A}. {B} and {C} are opposed to this, {D} is not the function, and {E} is the second objection, which the defenders answer another way.</p>'),
    it('lsat-rcs-14076', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is presented, the ordinary rule and its shortcoming are explained, a doctrine that meets the problem is described with the judgment it demands, and objections and replies are given.', 'A doctrine is stated, tested by an experiment and rejected.', 'Two courts’ decisions are compared and the later is preferred.', 'A history of charities is given in order of date.', 'A series of wills is described without comment.'],
      '<p>This tracks paragraphs 1 to 4. {A}. The rest do not fit.</p>'),
    it('lsat-rcs-14077', 5, 'sentence function', 'The final sentence of the passage, that charitable gifts are “held for the public benefit”, functions primarily to',
      ['identify a common principle underlying the defenders’ replies to both objections', 'introduce a new objection to the doctrine', 'show that private gifts are more important', 'argue that donors have no say in what happens to their gifts', 'conclude that the doctrine should be abolished'],
      '<p>The sentence says the "common thread" in both replies is the public interest in seeing such gifts used. {A}. {B} and {E} go against the passage’s tone, {C} is not said, and {D} overstates, since the doctrine turns on the donor’s intention.</p>'),
  ],
};
})();

// ---- sf-hot-spring-microbes ----
export const sf_hot_spring_microbes = (() => {
// LSAT RC passage (natural science, structure and function): life in near-boiling springs. Original, written for fibub.
const it = rc('p1612');
return {
  group: 'p1612',
  passage: { title: 'Passage: life in water that nearly boils', passage: `<p>Until the middle of the last century, biologists had no reason to expect life in a spring hot enough to cook an egg. Proteins, the working molecules of the cell, lose their shape when heated, much as the white of an egg turns solid, and it seemed plain that no living thing could survive above about fifty degrees Celsius. Then, in the 1960s, a researcher who scraped a pink film from the edge of a hot spring in a national park found microbes that grew happily at seventy degrees. Later searches turned up organisms that thrive in water only a little below boiling, and some that can multiply at above a hundred degrees in the deep sea, where pressure keeps the water from turning to steam.</p>
<p>How do such creatures avoid being cooked? No single trick has been found. In some, the proteins have extra chemical bonds that hold the molecule firmly in its shape, as rivets hold a structure that might otherwise sag. In others, the cell’s membranes are built of fats that stay firm when most would melt, and the genetic material is wrapped in proteins that protect it against unwinding. Special helper proteins also repair damaged molecules. These are not exotic inventions so much as variations on tools that all cells possess, tuned to work in heat.</p>
<p>The discovery proved to be practical as well as curious. A method used in laboratories to copy small pieces of genetic material by repeated heating and cooling had been slow, because the enzyme that did the copying was destroyed at each heating and had to be added again. When a researcher substituted the copying enzyme from a heat-loving microbe, which survives the heating, the process could be run automatically and without interruption. That change helped to make the method a routine tool in medicine and in the study of crime and ancestry.</p>
<p>The importance of hot-spring life is also philosophical. If life can flourish in places once thought sterile, the range of worlds on which it might arise is wider than had been imagined. Biologists now speak of habitable zones in more generous terms, and the search for living things beyond the Earth has been extended to the ice-covered oceans of distant moons and to the hot, deep rocks of other planets. It would be unwise to say that this makes the discovery of such life likely. It does show, though, that a limit that once seemed built into biology was a limit only on what had been looked for.</p>` },
  items: [
    it('lsat-rcs-14078', 2, 'purpose', 'The primary purpose of the passage is to',
      ['describe the discovery of life in very hot water, how it survives, and the practical and scientific consequences', 'argue that all life requires boiling water', 'describe how to cook an egg', 'report a dispute between two researchers', 'argue that life will certainly be found on other worlds'],
      '<p>The passage covers discovery, mechanisms, a practical use and a wider significance. {A}. {B} and {E} overstate, and {C} and {D} are not the focus.</p>'),
    it('lsat-rcs-14079', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['explain why life in hot water was once thought impossible and how this view was overturned', 'describe the repair of damaged molecules', 'introduce the use of the enzyme in laboratories', 'argue that moons have oceans', 'show that proteins are not important'],
      '<p>The paragraph gives the old belief (proteins lose shape) and the discovery. {A}. {B}, {C} and {D} refer to later paragraphs, and {E} contradicts the text.</p>'),
    it('lsat-rcs-14080', 3, 'sentence function', 'The author compares extra chemical bonds in proteins to rivets primarily in order to',
      ['illustrate how such bonds hold a molecule in its shape under heat', 'show that heat-loving microbes are made of metal', 'argue that proteins never change', 'suggest that rivets are used in laboratories', 'prove that all microbes use the same trick'],
      '<p>The image makes clear how bonds hold a structure that might otherwise sag. {A}. {B}, {C} and {D} are not meant, and {E} contradicts "no single trick".</p>'),
    it('lsat-rcs-14081', 3, 'paragraph function', 'The third paragraph primarily serves to',
      ['give an example of a practical benefit that came from studying heat-loving microbes', 'explain how membranes resist heat', 'argue that hot springs are dangerous', 'describe the search for life on other planets', 'present an objection to the discovery'],
      '<p>The paragraph shows the copying enzyme from a heat-loving microbe improving a laboratory method. {A}. {B} is in the second paragraph, {D} in the fourth, and {C} and {E} are not found.</p>'),
    it('lsat-rcs-14082', 4, 'sentence function', 'The statement that the microbes’ protective devices are “variations on tools that all cells possess” serves primarily to',
      ['suggest that heat-resisting life does not rest on entirely new mechanisms', 'argue that all cells can live in boiling water', 'show that the microbes are not living things', 'contrast the microbes with the proteins of an egg', 'introduce the laboratory method'],
      '<p>The sentence says the devices are "not exotic inventions" but tuned versions of ordinary tools. {A}. {B} overstates, and {C}, {D} and {E} do not fit.</p>'),
    it('lsat-rcs-14083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A belief is described and overturned, the means of survival are explained, a practical use is given, and a wider significance is considered with a caution.', 'A hypothesis is proposed and then abandoned for another.', 'Two organisms are compared and the second is preferred.', 'A series of experiments is reported in date order.', 'A criticism is stated and then rebutted point by point.'],
      '<p>The paragraphs run: old belief and discovery, mechanisms, practical use, wider significance and caution. {A}. The others do not fit.</p>'),
    it('lsat-rcs-14084', 5, 'sentence function', 'The final sentence, that the old limit “was a limit only on what had been looked for”, functions primarily to',
      ['sum up the lesson that the supposed limit reflected where biologists had searched and not the limits of life', 'claim that life has been found on other planets', 'argue that biologists never searched at all', 'urge that no more searching be done', 'show that hot springs are common on other moons'],
      '<p>The sentence closes the paragraph on the point that the limit lay in the search, not in biology. {A}. {B} contradicts "unwise to say ... likely", {C} overstates, {D} is opposed, and {E} is not said.</p>'),
  ],
};
})();

// ---- sf-autumn-leaves ----
export const sf_autumn_leaves = (() => {
// LSAT RC passage (natural science, structure and function): why leaves change colour in autumn. Original, written for fibub.
const it = rc('p1711');
return {
  group: 'p1711',
  passage: { title: 'Passage: the colours that were always there', passage: `<p>A visitor to a temperate forest in early October sees hillsides of yellow, orange and red, and the natural question is what has been added to the leaves to produce such colours. For some of them, the answer is nothing at all. A leaf is green because it is full of chlorophyll, the pigment that captures light for the tree’s food-making. But a leaf has other pigments too, among them the yellow and orange carotenoids, which are present all summer and are simply masked by the far larger amount of chlorophyll. As the days shorten and the nights cool, the tree stops making chlorophyll and begins to take back the useful materials from its leaves. The green fades, and the colours that were always there are revealed.</p>
<p>The reds are different. Red leaves owe their colour to anthocyanins, pigments that are made in the autumn, from sugars that remain in the leaf, and not merely uncovered. They are not present in all species, and in those that make them the amount varies from year to year. Bright, dry, cool autumns with sunny days and frosty nights produce the strongest reds, because the sugars accumulate in the leaf while the cold keeps them from flowing away. A cloudy, warm autumn gives dull colour.</p>
<p>Why would a tree spend resources on making a pigment in a leaf that it is about to lose? Two accounts have been proposed. According to the first, the red pigment acts as a kind of sunscreen. In cold, bright weather, a leaf that is breaking down its chlorophyll is vulnerable to damage from light, and the pigment shields it for the few weeks needed to recover the nitrogen. The second account proposes that the colour is a signal to insects, which prefer to lay eggs on healthy trees: a brilliantly red leaf could advertise that the tree is in good condition and well defended. Evidence for each exists, and the two are not exclusive. Trees that grow in places where insects are numerous, for example, do seem to turn red earlier, while experiments that shade the leaves of some species have found that shaded leaves make less pigment than leaves left in the light.</p>
<p>Neither account has been settled, and the debate shows how an apparently simple matter can hide difficult questions. The colours of autumn are the visible end of a process with a clear function, namely the recovery of valuable materials before the leaf falls. Whether the red adds to that function, or serves a quite different one, is not yet known.</p>` },
  items: [
    it('lsat-rcs-15071', 2, 'purpose', 'The primary purpose of the passage is to',
      ['explain the origins of the colours of autumn leaves and to present an unsettled question about the reds', 'prove that trees can see colour', 'argue that autumn is the best season', 'describe how to grow red-leaved trees', 'report the history of forestry'],
      '<p>The passage accounts for the yellows and oranges, the reds, and the two proposals about why trees make red pigment. {A}. {B}, {C}, {D} and {E} are not the purpose.</p>'),
    it('lsat-rcs-15072', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['explain that some autumn colours were present in the leaf all along and are revealed when the green fades', 'describe the making of anthocyanins', 'present two accounts of why trees make red pigment', 'argue that chlorophyll is harmful', 'show that colour depends on the weather'],
      '<p>The first paragraph says that carotenoids are "simply masked" by chlorophyll. {A}. {B}, {C} and {E} belong to later paragraphs, and {D} is not claimed.</p>'),
    it('lsat-rcs-15073', 3, 'function', 'The author mentions that bright, dry, cool autumns with frosty nights produce the strongest reds primarily in order to',
      ['show how the weather affects the sugars from which the red pigments are made', 'argue that yellow is the best colour', 'prove that trees never lose their leaves', 'suggest that red leaves are poisonous', 'introduce the account involving insects'],
      '<p>The sentence explains that sugars accumulate in sunny days and are kept in the leaf by the cold. {A}. {B}, {C}, {D} and {E} are not what the sentence does.</p>'),
    it('lsat-rcs-15074', 3, 'paragraph function', 'The third paragraph primarily serves to',
      ['present two proposed explanations of why a tree should make a pigment in a leaf it is about to lose', 'describe how the yellow pigments are made', 'argue that insects choose red leaves', 'prove that the sunscreen account is false', 'explain the effect of weather'],
      '<p>The third paragraph asks why a tree would spend resources on red pigment and gives two accounts. {A}. {B} and {E} belong to other paragraphs, and {C} and {D} overstate what the author says.</p>'),
    it('lsat-rcs-15075', 4, 'function', 'The author’s statement that “the two are not exclusive” serves primarily to',
      ['indicate that both accounts of the red pigment could be true together', 'prove that the sunscreen account is correct', 'show that insects have no effect on leaves', 'argue that neither account should be studied', 'suggest that the pigments are the same'],
      '<p>The sentence follows "Evidence for each exists" and says that accepting one does not rule out the other. {A}. {B}, {C}, {D} and {E} are not what it does.</p>'),
    it('lsat-rcs-15076', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzle is posed and answered for some colours, a different process is described for others, two explanations of its purpose are given, and the question is left open.', 'A theory is stated and then refuted.', 'Two kinds of trees are compared and one is preferred.', 'A series of experiments is reported in date order.', 'A claim is made and defended against several objections.'],
      '<p>Paragraph 1 answers the question for the yellows and oranges, paragraph 2 turns to the reds, paragraph 3 gives two accounts, and paragraph 4 says the matter is unsettled. {A}. The others do not match.</p>'),
    it('lsat-rcs-15077', 5, 'function', 'The last paragraph’s reference to “a process with a clear function” serves primarily to',
      ['separate what is well understood about autumn colour from the one aspect that remains in doubt', 'argue that the red pigment has no function', 'prove that the recovery of materials is a mistaken account', 'suggest that leaves fall before the nitrogen is recovered', 'introduce a third account of the red pigment'],
      '<p>The paragraph contrasts the clear function (recovery of materials) with the open question of the red. {A}. {B} and {C} contradict the passage, {D} reverses it, and {E} is not claimed.</p>'),
  ],
};
})();

// ---- sf-reasonable-person ----
export const sf_reasonable_person = (() => {
// LSAT RC passage (law, structure and function): the reasonable person in the law of negligence. Original, written for fibub.
const it = rc('p1712');
return {
  group: 'p1712',
  passage: { title: 'Passage: the person who does not exist', passage: `<p>When one person carelessly injures another, the law of negligence asks whether the injurer failed to take the care that was due. A rule that said “take care” and stopped there would be useless, for no one could tell in advance how much care was enough. The common law’s answer has been to invent a figure against whom conduct is measured: the reasonable person. A driver, a doctor or a shopkeeper is judged by what a reasonable person in the same position would have done, and a failure to match that conduct is negligence. The figure is a fiction, not an average of real people, and a jury is invited to ask not what most people do but what a careful and sensible person ought to do.</p>
<p>The standard has two features that explain its long life. It is objective: the defendant is not excused because he was by nature hasty, forgetful or clumsy, since otherwise the careless would be held to a lower standard than the careful, and the law would reward the very failing it seeks to discourage. It is also flexible. What a reasonable person does depends on the circumstances, including the risk, how serious the harm would be and how costly it would be to prevent it. A surgeon is measured against a reasonable surgeon, not a reasonable passer-by, and a child is generally measured against a reasonable child of the same age.</p>
<p>Critics raise two objections. The first is that the standard is too vague, since two juries may disagree about what a reasonable person would have done, and parties cannot predict the result. The second is that the figure is not neutral, for it reflects the habits of those who defined it, who were for many years almost all men of a particular class, and what one group thinks reasonable another may not. Defenders say that vagueness is the price of a rule that has to govern an endless range of situations, and that the standard has been adapted over time, as when courts began to ask what a reasonable woman, not a reasonable man, would have understood in cases of harassment.</p>
<p>These objections have not displaced the standard, and it is in force in nearly every common-law country. The reason is probably that no one has found a better way to turn a general duty of care into a judgment about a particular case. The reasonable person is not a person but a device, a way of asking a jury to apply the community’s own sense of what care requires, and for that purpose a fiction that everyone understands may serve better than a rule that nobody can apply.</p>` },
  items: [
    it('lsat-rcs-15078', 2, 'purpose', 'The primary purpose of the passage is to',
      ['explain the standard by which negligence is judged, describe the features that explain its use, and discuss objections to it', 'argue that negligence should be abolished', 'describe the career of a single surgeon', 'compare English and American juries', 'prove that most people are careless'],
      '<p>The passage explains the reasonable person standard, its two features, the objections and the reasons for its survival. {A}. {B}, {C}, {D} and {E} are not the purpose.</p>'),
    it('lsat-rcs-15079', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['explain why the law needs a standard against which care is measured and what that standard is', 'give the objections to the standard', 'argue that juries are unreliable', 'describe how courts treat children', 'show that the standard is an average of real people'],
      '<p>The first paragraph says "take care" alone would be useless and introduces the reasonable person. {A}. {B} and {D} belong to later paragraphs, and {C} and {E} are contradicted by the text.</p>'),
    it('lsat-rcs-15080', 3, 'function', 'The author mentions that the defendant is not excused because he was by nature hasty, forgetful or clumsy primarily in order to',
      ['explain why the standard is objective, so that the careless are not held to a lower standard than the careful', 'argue that hasty people should be punished', 'prove that juries never excuse anyone', 'suggest that clumsy people cannot be reasonable', 'introduce the standard for children'],
      '<p>The sentence gives the reason for objectivity: otherwise "the law would reward the very failing it seeks to discourage". {A}. {B}, {C}, {D} and {E} are not what the remark does.</p>'),
    it('lsat-rcs-15081', 3, 'paragraph function', 'The second paragraph primarily serves to',
      ['identify two features of the standard that help to explain why it has lasted', 'give the history of juries', 'argue that doctors need no standard', 'present the objections of the critics', 'show that the standard is vague'],
      '<p>The second paragraph names objectivity and flexibility as features that "explain its long life". {A}. {B}, {C} and {E} are not its job, and {D} describes the third paragraph.</p>'),
    it('lsat-rcs-15082', 4, 'function', 'The author’s reference to the change from a reasonable man to a reasonable woman in harassment cases serves primarily to',
      ['give an example of how the standard has been adapted in answer to the objection that it is not neutral', 'show that juries never disagree', 'argue that women are more reasonable than men', 'prove that the standard has been abolished', 'suggest that harassment is not a matter for the law'],
      '<p>The example comes after the objection about the figure’s origin and is offered as an adaptation. {A}. {B}, {C}, {D} and {E} are not what it does.</p>'),
    it('lsat-rcs-15083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is stated and the standard that meets it is introduced, its features are explained, two objections and replies are given, and a final reason for its survival is offered.', 'A history of negligence is given in order of date.', 'Two standards are compared and the second is preferred.', 'A rule is stated and then shown to have no exceptions.', 'A series of cases is described without comment.'],
      '<p>Paragraph 1 poses the problem and introduces the figure, paragraph 2 gives two features, paragraph 3 gives objections and replies, and paragraph 4 explains why it survives. {A}. The others do not match.</p>'),
    it('lsat-rcs-15084', 5, 'function', 'The final sentence, which calls the reasonable person “a device” by which a jury applies the community’s own sense of what care requires, functions primarily to',
      ['sum up the author’s view of why the fiction persists despite the objections to it', 'deny that the standard is a fiction', 'introduce a new objection', 'argue that juries should be replaced by rules', 'claim that the standard is precise'],
      '<p>The sentence follows "no one has found a better way" and explains why a fiction may serve better than a rule. {A}. {B} contradicts the text, {C} is not what it does, and {D} and {E} reverse the author’s point.</p>'),
  ],
};
})();

// ---- sf-radio-drama ----
export const sf_radio_drama = (() => {
// LSAT RC passage (humanities, structure and function): radio drama. Original, written for fibub.
const it = rc('p1811');
return {
  group: 'p1811',
  passage: { title: 'Passage: the theatre with no stage', passage: `<p>For about thirty years, from the late 1920s, the most popular form of drama in much of the world was one that nobody could see. Families gathered around a wireless set in the evening to hear plays, serials and adaptations of novels, and the characters of a long-running serial could become as familiar to a listener as the neighbours. Radio had no stage and no scenery, and its early practitioners treated this as a limit to be overcome. They found that it was also a freedom.</p>
<p>The central discovery was that sound alone can build a place. A door that creaks, a clock that ticks, a crowd that murmurs and falls silent can set a scene more swiftly than a painted backdrop, and a listener who is given only a few such cues supplies the rest. The craft of making those cues grew into a profession. Studios kept cupboards of gravel trays, door frames, coconut shells for the sound of hooves and sheets of thin metal that, shaken, gave thunder. A skilled effects operator could change the setting of a scene in a second, and could suggest a vast space, such as a cathedral or a desert, with a single well-chosen echo. The writer’s part was equally new. Without a picture, a character’s appearance and a change of place had to be conveyed through speech and noise, and playwrights learned to write lines that told the listener where they were without seeming to do so.</p>
<p>Many early critics doubted that so thin a medium could carry serious drama. Their doubt, it turned out, was misplaced, and some of the form’s admirers have argued that radio could do what the stage could not, because the picture in the listener’s mind is made by the listener and is therefore perfectly suited to that person. A monster that is only a sound in the dark is, on this account, more frightening than any costume. The claim is hard to prove, but it explains why some of the best radio plays dealt with fear, madness and dreams, places that are within a person’s head rather than in the world.</p>
<p>The arrival of television in the 1950s drew away the audience and the money, and radio drama declined in many countries. It did not die. In some places, public broadcasters kept a weekly play on the air for decades, and in the early twenty-first century, the spread of downloadable audio revived the form in the shape of podcasts, many of which use the same tools as the old studios. Listeners today who put on headphones to follow a story told entirely in sound are, whether they know it or not, the heirs of the families around the wireless.</p>` },
  items: [
    it('lsat-rcs-16071', 2, 'purpose', 'The primary purpose of the passage is to',
      ['describe the techniques and appeal of radio drama and to trace its decline and revival', 'argue that television is better than radio', 'prove that radio plays are more frightening than films', 'explain how a wireless set works', 'report the careers of several playwrights'],
      '<p>The passage describes the form, its craft, its claimed strengths, and its later history. {A}. {B} and {C} claim more than the author does, and {D} and {E} are not the purpose.</p>'),
    it('lsat-rcs-16072', 2, 'paragraph function', 'The second paragraph primarily serves to',
      ['explain how sound was used to create setting and how this affected the work of effects operators and writers', 'describe the decline of radio drama', 'present the doubts of early critics', 'argue that radio is better than the stage', 'introduce the revival of the form'],
      '<p>The second paragraph begins with the discovery that sound alone can build a place and goes on to describe the effects operator and the writer. {A}. {B}, {C}, {D} and {E} describe other paragraphs or go beyond what the paragraph says.</p>'),
    it('lsat-rcs-16073', 3, 'function', 'The author mentions coconut shells for the sound of hooves and sheets of thin metal for thunder primarily in order to',
      ['illustrate the ordinary materials with which effects were made in the studios', 'argue that horses were rarely used in drama', 'show that thunder cannot be imitated', 'suggest that the effects were unconvincing', 'prove that radio had a large budget'],
      '<p>They are examples from the cupboards of the studios, and show how modest means could suggest a place. {A}. {B}, {C}, {D} and {E} are not what the examples do.</p>'),
    it('lsat-rcs-16074', 3, 'paragraph function', 'The third paragraph primarily serves to',
      ['set a doubt about the medium against an argument that its lack of pictures is an advantage', 'describe the effects operator’s work', 'report the revival of radio drama', 'prove that listeners prefer fear to comedy', 'explain why television drew away the audience'],
      '<p>The third paragraph gives the early critics’ doubt and the admirers’ reply that the listener’s own picture suits that listener. {A}. {B} and {C} belong to other paragraphs, and {D} and {E} are not claimed.</p>'),
    it('lsat-rcs-16075', 4, 'function', 'The author’s remark that the admirers’ claim “is hard to prove” serves primarily to',
      ['signal that the author reports the claim as one view and does not simply endorse it', 'show that the author rejects the claim entirely', 'prove that radio plays are not frightening', 'introduce the revival of the form', 'argue that critics were right'],
      '<p>The author says the claim is hard to prove but also that it "explains" why many plays dealt with fear and dreams, so the claim is neither endorsed nor rejected. {A}. {B} and {E} go too far, {C} is not said, and {D} is not what the remark does.</p>'),
    it('lsat-rcs-16076', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A form is introduced, the central discovery and its craft are described, a doubt and a reply are considered, and the later history of the form is traced.', 'A theory is stated and refuted by experiment.', 'Two media are compared and the second is preferred.', 'A series of plays is reviewed in date order.', 'A problem is stated and several solutions are rejected.'],
      '<p>Paragraph 1 introduces radio drama, paragraph 2 describes the discovery and the craft, paragraph 3 gives the doubt and the reply, and paragraph 4 gives the decline and revival. {A}. The others do not match.</p>'),
    it('lsat-rcs-16077', 5, 'function', 'The last sentence’s description of today’s listeners as “the heirs of the families around the wireless” functions primarily to',
      ['connect the modern form of the art to the earlier one as its continuation', 'suggest that radio families disapproved of podcasts', 'argue that podcasts are inferior', 'deny that radio drama ever declined', 'introduce a new objection to the medium'],
      '<p>The sentence follows the account of podcasts that use "the same tools as the old studios" and draws the link of inheritance. {A}. {B} and {C} are not suggested, {D} contradicts the previous paragraph, and {E} is not what it does.</p>'),
  ],
};
})();

// ---- sf-riparian-rights ----
export const sf_riparian_rights = (() => {
// LSAT RC passage (law, structure and function): rights to use river water. Original, written for fibub.
const it = rc('p1812');
return {
  group: 'p1812',
  passage: { title: 'Passage: who may draw from the river', passage: `<p>A river has no owner as a field has one. The water that passes a landholder’s bank this morning will be a hundred kilometres downstream by evening, and a rule that gave each owner the right to do as he pleased with it would let the one farthest upstream take all of it. The law of water has therefore had to settle what rights a person has to use a stream, and the answers have differed with the climate of the places in which they arose.</p>
<p>In damp regions, where water was plentiful, the common law gave the right to use a stream to those who owned land beside it, called riparian owners, from the Latin word for a bank. Each had a right to make a reasonable use of the water, such as drinking, watering stock and driving a mill, and none had the right to use it so as to seriously diminish the flow for others. Early courts demanded that the stream reach the lower owner in its natural condition, undiminished and unpolluted, but this proved too strict for a world of mills and factories, and the rule softened into one that asked whether each use was reasonable in the circumstances. The test is flexible, and it favours neighbours who must share.</p>
<p>In dry regions, where water was scarce and the land beside a river was often not where the water was most needed, a different rule developed. Miners and farmers in the arid American West took water from streams and carried it long distances, and they needed to know that their investment in a ditch would not be undone by a later neighbour. The courts came to recognise a right acquired by use. The first person to divert water for a beneficial purpose held a right to that amount, and later users held rights that ranked below the earlier ones. In a dry year, those with the oldest rights took their full share, and those with the newest might receive nothing. The rule is put in four words: first in time, first in right.</p>
<p>The two systems solve different problems. The riparian rule suits a place in which the supply is rarely short and the main question is how neighbours should share, while the appropriation rule suits a place in which the supply is often short and users need certainty. Each also has costs. The riparian rule leaves users uncertain whether a court would find their use reasonable, and it ties water to the ownership of land beside it. The appropriation rule gives security to old rights even when they are used wastefully, and it takes little account of the needs of fish and wildlife, which have no right to a flow. Many places now combine the two, or add a public permit system, and ask the regulator to weigh the interests that the older rules ignored.</p>` },
  items: [
    it('lsat-rcs-16078', 2, 'purpose', 'The primary purpose of the passage is to',
      ['describe two legal systems for the use of river water, the conditions in which each arose, and the costs of each', 'argue that rivers should be owned by those at the source', 'prove that the riparian rule is better than the rule of appropriation', 'report the history of mining in the West', 'explain how mills drive machinery'],
      '<p>The passage describes the riparian rule and the rule of appropriation, why each suits its setting, and the costs of each. {A}. {B} and {C} claim positions the author does not take, and {D} and {E} are details.</p>'),
    it('lsat-rcs-16079', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['explain why the law needs rules about the use of river water', 'describe the rule of appropriation', 'give the costs of the two systems', 'argue that upstream owners should take all the water', 'describe how mills worked'],
      '<p>The first paragraph says that without a rule the owner farthest upstream could take all of it. {A}. {B} and {C} belong to later paragraphs, {D} is what the author warns against, and {E} is not discussed.</p>'),
    it('lsat-rcs-16080', 3, 'function', 'The author mentions that early courts demanded that the stream reach the lower owner undiminished and unpolluted primarily in order to',
      ['give an earlier and stricter form of the riparian rule that was later softened', 'argue that streams should never be used', 'show that mills were forbidden', 'introduce the rule of appropriation', 'prove that lower owners had no rights'],
      '<p>The next clause says the demand "proved too strict" for mills and factories and that the rule softened to a test of reasonableness. {A}. {B}, {C} and {E} are not claimed, and {D} belongs to the next paragraph.</p>'),
    it('lsat-rcs-16081', 3, 'paragraph function', 'The third paragraph primarily serves to',
      ['describe a rule that arose in dry regions and explain why the people there needed it', 'describe the rule of the damp regions', 'give the costs of both systems', 'argue that wasteful users should be rewarded', 'explain why fish need a flow'],
      '<p>The third paragraph tells how miners and farmers in arid land needed certainty for their ditches and how a right acquired by use arose. {A}. {B} describes the second paragraph, {C} and {E} are the fourth, and {D} is not argued.</p>'),
    it('lsat-rcs-16082', 4, 'function', 'The author’s statement that in a dry year “those with the newest might receive nothing” serves primarily to',
      ['illustrate the way in which rights under the rule of appropriation rank by date of use', 'show that old rights are never enforced', 'argue that new users should be preferred', 'explain why riparian owners have no rights', 'introduce the view that fish have rights'],
      '<p>The sentence follows the account of ranking by time and shows its effect in a shortage. {A}. {B} and {C} reverse the point, and {D} and {E} are not what it does.</p>'),
    it('lsat-rcs-16083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is stated, two rules answering it in different climates are described in turn, and the two are compared and their costs set out.', 'A theory is stated and then refuted by an example.', 'Two courts’ decisions are compared and the second is preferred.', 'A history of a single river is given in date order.', 'A rule is stated and then shown to apply in every case.'],
      '<p>Paragraph 1 states the problem, paragraph 2 gives the riparian rule, paragraph 3 the rule of appropriation, and paragraph 4 compares them and gives their costs. {A}. The others do not match.</p>'),
    it('lsat-rcs-16084', 5, 'function', 'The final sentence, which says that many places combine the two rules or add a permit system and ask the regulator to weigh the interests that the older rules ignored, functions primarily to',
      ['indicate how legal systems have responded to the costs of both rules', 'deny that either rule has costs', 'argue that regulators should be abolished', 'suggest that the older rules have always been enough', 'introduce a third rule that arose in damp regions'],
      '<p>The sentence follows the costs of each rule and says how many places have responded, by combination and by weighing the interests, such as those of fish, that the older rules ignored. {A}. {B} and {D} contradict the passage, and {C} and {E} are not what it does.</p>'),
  ],
};
})();

// ---- sf-aurora ----
export const sf_aurora = (() => {
// LSAT RC passage (natural science, structure and function): the polar lights. Original, written for fibub.
const it = rc('p1911');
return {
  group: 'p1911',
  passage: { title: 'Passage: what makes the polar lights', passage: `<p>For most of history, the curtains of green and red light that sometimes hang in the sky near the poles had no explanation, and many peoples told stories about them. The first useful clue came in the nineteenth century, when observers noticed that displays of the lights were most frequent when large dark spots appeared on the face of the Sun and that, on the same days, compass needles twitched and telegraph lines gave strange currents. Something that left the Sun was reaching the Earth and disturbing its magnetic field, and the lights were somehow part of the effect.</p>
<p>The modern account begins with the solar wind, a thin stream of charged particles that flows constantly outward from the Sun. The Earth’s magnetic field acts as a shield, bending most of these particles around the planet. The shield is not complete. When a gust of the wind is unusually strong, as after an eruption on the Sun’s surface, the magnetic field of the Earth is squeezed and stretched on its night side, and stores energy like a spring. When the strain is released, particles are flung down along the field lines toward the polar regions, which is why the lights are centred on rings around the magnetic poles and not on the poles of rotation.</p>
<p>The light itself is produced when these particles strike the upper atmosphere, some one hundred kilometres up. Atoms of oxygen and molecules of nitrogen are struck by the particles and raised to states of higher energy, and they give up the extra energy as light of particular colours. Oxygen, at moderate heights, gives the common green; at much greater heights, where the air is very thin, it glows red; and nitrogen contributes blue and purple edges at the bottom of the display. The colour a watcher sees therefore tells something about the height at which the energy was released and the gas that released it.</p>
<p>Understanding the lights has more than aesthetic use. The same disturbances that make the sky glow can induce currents in long wires, damage satellites and disrupt radio. A major storm in the nineteenth century set fire to telegraph paper and gave operators shocks; a modern storm of equal strength might damage electrical grids on a large scale. For this reason, space-weather forecasters now watch the Sun and issue warnings of coming storms, in much the way that meteorologists warn of gales. The lights that were once a mystery have become a signal, and one that societies that depend on electricity have good reason to read.</p>` },
  items: [
    it('lsat-rcs-17071', 2, 'purpose', 'The primary purpose of the passage is to',
      ['explain what causes the polar lights and why understanding them matters', 'argue that the Sun is dangerous', 'describe the stories that peoples tell about the lights', 'compare the lights near the north and south poles', 'report an expedition to the poles'],
      '<p>The passage traces the early clue, the modern explanation, the colours and the practical importance. {A}. {C} is mentioned only in the opening, and the others are not the purpose.</p>'),
    it('lsat-rcs-17072', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['describe the early observations that linked the lights to events on the Sun', 'explain how oxygen produces green light', 'warn about the damage to grids', 'describe the work of forecasters', 'argue that the Earth’s field is a shield'],
      '<p>The paragraph gives the connection with sunspots, compass needles and telegraph lines. {A}. The others belong to later paragraphs.</p>'),
    it('lsat-rcs-17073', 3, 'function', 'The author compares the Earth’s magnetic field on its night side to a spring primarily in order to',
      ['illustrate how energy can be stored in the field and released suddenly', 'show that the field is made of metal', 'argue that springs produce light', 'suggest that the field is weak', 'explain why the lights are green'],
      '<p>The spring image follows "stores energy" and the release of the strain. {A}. The others are not what the comparison does.</p>'),
    it('lsat-rcs-17074', 3, 'paragraph function', 'The third paragraph primarily serves to',
      ['explain how the lights’ light and colours are produced in the atmosphere', 'describe the first observations of the lights', 'report the damage of a nineteenth-century storm', 'explain the solar wind', 'give the stories of peoples'],
      '<p>The third paragraph describes the atoms, molecules and colours. {A}. The others belong to other paragraphs.</p>'),
    it('lsat-rcs-17075', 4, 'function', 'The author’s statement that the lights are centred on rings around the magnetic poles and not on the poles of rotation is offered primarily as',
      ['a consequence of the way particles are directed along the field lines', 'a proof that the Earth does not rotate', 'a description of the colours of the display', 'an argument against the existence of the solar wind', 'a warning about satellites'],
      '<p>The sentence begins "which is why", so it states a consequence of the particles being flung down the field lines. {A}. The others are not what it does.</p>'),
    it('lsat-rcs-17076', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An early observation is described, a modern explanation is built up in two steps, and the practical importance of the subject is then discussed.', 'A theory is stated and then refuted.', 'Two explanations of the lights are compared and the second is preferred.', 'A series of storms is described in order of date.', 'A problem is stated and several solutions are rejected.'],
      '<p>Paragraph 1 gives the early observation, paragraphs 2 and 3 give the account of the stream of particles and the light, and paragraph 4 turns to importance. {A}. The others do not fit.</p>'),
    it('lsat-rcs-17077', 5, 'function', 'The final sentence’s description of the lights as having become “a signal” functions primarily to',
      ['sum up the passage’s movement from mystery to a phenomenon that can be read and used', 'suggest that the lights are not real', 'introduce a new account of the colours', 'argue that forecasters are unnecessary', 'deny that the lights ever were a mystery'],
      '<p>The sentence contrasts "once a mystery" with "a signal", gathering up the passage’s course from the early stories to forecasting. {A}. {D} reverses the point, {E} contradicts the opening, and {B} and {C} are not suggested.</p>'),
  ],
};
})();

// ---- sf-street-vending ----
export const sf_street_vending = (() => {
// LSAT RC passage (social science and law, structure and function): licensing street vendors. Original, written for fibub.
const it = rc('p1912');
return {
  group: 'p1912',
  passage: { title: 'Passage: the licence for a cart', passage: `<p>In many large cities, a person who sells food or goods from a cart on the pavement needs a permit, and in many cities the permits are scarce. The number issued was often fixed decades ago and has barely moved while the population has doubled. A vendor who cannot get a permit has two choices: to give up the work or to work without one. A great many choose the second, and the result is a trade in which most of the people are, formally, breaking the law.</p>
<p>The traditional argument for strict limits is that vendors take up public space, compete unfairly with shops that pay rent and taxes, and may sell food that has not been inspected. Each of these concerns has some basis. A pavement can become so crowded that pedestrians are pushed into the road, and a cart with no access to clean water is a real risk to health. But the remedies chosen have often fitted the problems badly. A cap on the number of permits does nothing to improve the cleanliness of any cart; it only limits how many carts there are, and it pushes the rest of them out of sight of inspectors. Pavement width and hygiene are matters that can be dealt with directly, by rules on where a cart may stand, how large it may be and what facilities it must have.</p>
<p>The effects of the present system fall most heavily on those with the least money. Vendors without permits pay fines, or bribes to the officials who might issue them, and they live with the danger that a cart worth a month’s earnings will be seized. Where permits can be rented from those who hold them, a market has grown up in which an official licence is let out at many times its fee, the profit going to the holder and not to the public. A vendor who pays such rent has less to spend on clean water and good ingredients, which makes the very problem that the permit system is meant to solve worse.</p>
<p>Some cities have tried a different approach. They have set out zones where vending is allowed, charged a modest fee, inspected carts for hygiene and issued permits to anyone who meets the standards. Results are not uniformly good, and the new zones have sometimes been placed where there are few customers. But they point to the better question. Instead of asking how many vendors a city should allow, a city should ask what conditions a vendor must meet, and then admit all who meet them.</p>` },
  items: [
    it('lsat-rcs-17078', 2, 'purpose', 'The primary purpose of the passage is to',
      ['argue that cities should license street vending by conditions that vendors must meet and not by caps on numbers', 'describe the history of carts', 'argue that all vending should be banned', 'explain how permits are printed', 'report the incomes of shop owners'],
      '<p>The author criticises caps, explains their effects and proposes admitting all who meet standards. {A}. The others are not the purpose.</p>'),
    it('lsat-rcs-17079', 2, 'paragraph function', 'The second paragraph primarily serves to',
      ['state the usual reasons for strict limits and argue that the limits do not fit those reasons', 'describe the income of vendors', 'give the results of the zone experiments', 'argue that carts need no water', 'show that permits are rented'],
      '<p>The paragraph sets out the concerns, grants that they have some basis and argues that caps are the wrong remedy. {A}. The others belong to other paragraphs or are false.</p>'),
    it('lsat-rcs-17080', 3, 'function', 'The author mentions a cart “worth a month’s earnings” primarily in order to',
      ['show how heavy a loss falls on a vendor when a cart is seized', 'argue that carts are very expensive to make', 'suggest that officials never seize carts', 'prove that shops are unfair', 'explain how the zones were chosen'],
      '<p>The phrase illustrates the danger vendors live with, in the sentence about fines, bribes and seizure. {A}. The others are not what it does.</p>'),
    it('lsat-rcs-17081', 3, 'paragraph function', 'The third paragraph primarily serves to',
      ['describe the burdens that the present system places on vendors and the way it can worsen the problems it is meant to solve', 'propose zones for vending', 'defend the limits on permits', 'describe the traditional case for strict limits', 'report on the cities that have tried a new approach'],
      '<p>The paragraph covers fines, bribes, seizure and rented permits, ending with the point that rent leaves less for hygiene. {A}. {B} and {E} belong to the fourth paragraph, {D} to the second, and {C} contradicts the paragraph.</p>'),
    it('lsat-rcs-17082', 4, 'function', 'The author’s remark that zones have sometimes been placed where there are few customers serves primarily to',
      ['concede a weakness in some of the new schemes while keeping the point that the approach asks the better question', 'show that the approach has failed everywhere', 'argue that vending should be banned from zones', 'introduce the claim that carts are unhygienic', 'suggest that customers prefer shops'],
      '<p>The sentence says results "are not uniformly good", but "they point to the better question". The author concedes a flaw without giving up the approach. {A}. {B} overstates, and the others do not follow.</p>'),
    it('lsat-rcs-17083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A situation is described, the traditional justification is examined and found ill-fitted, the human costs are set out, and a different approach is proposed.', 'A theory is stated and tested by experiment.', 'Two cities are compared and the first is preferred.', 'A series of cases is listed in date order.', 'A rule is stated and defended against every objection.'],
      '<p>The four paragraphs follow this order. {A}. The others do not fit.</p>'),
    it('lsat-rcs-17084', 5, 'function', 'The author’s argument that a cap on permits “pushes the rest of them out of sight of inspectors” functions primarily to',
      ['show that the cap can make the very health problem it is meant to address harder to control', 'prove that inspectors are not needed', 'argue that carts should be larger', 'suggest that vendors prefer not to be seen', 'introduce the idea of renting permits'],
      '<p>The point is that a cap limits numbers but does nothing for cleanliness, and drives unlicensed carts out of inspectors’ reach. {A}. {D} is an unsupported guess about preference, and the others are not what the sentence does.</p>'),
  ],
};
})();

// ---- sf-free-indirect-style ----
export const sf_free_indirect_style = (() => {
// LSAT RC passage (humanities, structure and function): free indirect style in the novel. Original, written for fibub.
const it = rc('p2011');
return {
  group: 'p2011',
  passage: { title: 'Passage: two voices in one sentence', passage: `<p>Readers of novels are rarely aware that a character’s thoughts reach them in one of three ways. The first is direct speech: “I am tired,” she thought. The second is reported speech: she thought that she was tired. The third lies between the two and is called free indirect style. Here the narrator slips into the character’s mind without announcing it, and the sentence reads: She was tired. Why must the day be so long? The second sentence has the grammar of the narrator, in the third person and the past tense, but the voice of the character, who is complaining. Most readers take such a sentence in their stride, without stopping to ask whose voice it is.</p>
<p>The earliest writers to use it with confidence worked in the early nineteenth century, and Jane Austen is often named as the first to make it a habit. In her novels a sentence will begin in the plain manner of a narrator and then, without warning, take on the tone and prejudices of a character. The reader hears the character’s vanity or self-deception in the choice of words, and sees at the same time that the narrator does not share it. The effect is a double vision: we are inside the head and outside it. Irony becomes possible without the narrator ever stating an opinion. A reader who misses the shift misses the joke.</p>
<p>Later writers extended the technique in two directions. Some used it to come closer to consciousness. In novels of the early twentieth century, long passages move from the narrator’s report to the character’s stream of thought with no mark at all, so that the reader must work out who is speaking from the sense. Others used it for comedy, letting a pompous character’s phrases infect the narration until the narrator seems to speak in the character’s absurd terms. In both uses the sentences look ordinary, which is why the device can pass unnoticed through a whole chapter.</p>
<p>The technique has costs. Because the voices of character and narrator are no longer separate, the reader may be unsure whom to believe, and a translator or film adapter must find a way to carry the ambiguity into another medium. A film can show a face or play a voice-over, but neither quite reproduces a sentence that belongs to two minds at once. A translator may find that the target language has no tense that lets the narrator’s voice slide away so quietly. Some critics have seen in this ambiguity a loss of the narrator’s authority. Others see it as the very thing that made the modern novel able to represent how people actually think.</p>` },
  items: [
    it('lsat-rcs-18071', 2, 'purpose', 'The primary purpose of the passage is to',
      ['explain what free indirect style is and describe how writers have used it and what it costs', 'argue that films are better than novels', 'tell the life of Jane Austen', 'argue that direct speech should be abandoned', 'list the novels of the early twentieth century'],
      '<p>The passage defines the technique, traces its use and ends with costs. {A}. The others are not its purpose.</p>'),
    it('lsat-rcs-18072', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['define free indirect style by contrasting it with two other ways of presenting thought', 'describe the work of Jane Austen', 'warn about the loss of the narrator’s authority', 'discuss the problems of film adapters', 'argue that all novels should use direct speech'],
      '<p>The paragraph sets out direct speech, reported speech and the third way, and illustrates the third. {A}. The others belong to other paragraphs or are not claimed.</p>'),
    it('lsat-rcs-18073', 3, 'function', 'The author includes the sentence “Why must the day be so long?” primarily in order to',
      ['show a sentence that has the narrator’s grammar but the character’s voice', 'argue that days are long in novels', 'give an example of direct speech', 'illustrate reported speech', 'suggest that the character is the narrator'],
      '<p>The author explains that it has "the grammar of the narrator... but the voice of the character". {A}. {C} and {D} describe the other two methods, and {B} and {E} are not the point.</p>'),
    it('lsat-rcs-18074', 3, 'paragraph function', 'The second paragraph primarily serves to',
      ['show how an early master used the technique to create irony through a double vision', 'describe the costs of the technique', 'discuss its use in comedy', 'explain how translators work', 'argue that the technique began in the twentieth century'],
      '<p>The paragraph describes Austen’s habit and the double vision and irony that follow. {A}. {B} and {D} belong to the fourth paragraph, {C} to the third, and {E} contradicts it.</p>'),
    it('lsat-rcs-18075', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A technique is defined, its early use is described, later developments are distinguished, and its costs are weighed.', 'A theory is stated and tested by experiment.', 'Two authors are compared and the second is preferred.', 'A series of novels is described in order of date.', 'A problem is stated and several solutions are rejected.'],
      '<p>Paragraph 1 defines, paragraph 2 describes early use, paragraph 3 describes two directions of development, and paragraph 4 weighs costs. {A}. The others do not fit.</p>'),
    it('lsat-rcs-18076', 4, 'function', 'The author’s remark about a film showing a face or playing a voice-over serves primarily to',
      ['illustrate why the technique is hard to carry into another medium', 'prove that films never use voices', 'argue that novels are shorter than films', 'show that film adapters dislike novels', 'introduce the comic use of the technique'],
      '<p>The remark follows the claim that adapters must "carry the ambiguity" and ends with "neither quite reproduces". {A}. The others are not what it does.</p>'),
    it('lsat-rcs-18077', 5, 'function', 'The final two sentences, which report the views of two groups of critics, serve primarily to',
      ['show that the same ambiguity can be read as a loss or as a gain', 'argue that critics are always wrong', 'prove that the narrator has no authority', 'suggest that the technique should be abandoned', 'introduce a new technique'],
      '<p>One group sees "a loss of the narrator’s authority" and the other sees the quality that let the novel represent real thought. Both read the same feature. {A}. {B}, {C}, {D} and {E} go beyond the sentences or reverse them.</p>'),
  ],
};
})();

// ---- sf-starling-flocks ----
export const sf_starling_flocks = (() => {
// LSAT RC passage (natural science, structure and function): starling flocks. Original, written for fibub.
const it = rc('p2012');
return {
  group: 'p2012',
  passage: { title: 'Passage: a flock with no leader', passage: `<p>On winter evenings in parts of Europe, starlings gather in flocks of tens of thousands and, before settling to roost, perform a display that people travel to watch. The flock twists, stretches and folds like a dark cloud that has decided to become a single body. There is no leader. For a long time observers assumed that so coordinated an effect must depend on some means of signalling, and imagined that the birds somehow shared a plan.</p>
<p>The explanation now accepted is much simpler. Each bird responds to a small number of neighbours and to nothing else. Studies that photographed flocks from several positions at once and reconstructed the path of every bird found that each starling adjusts its flight to the movements of about seven of its nearest neighbours, however far away they are. Whether the flock is thick or thin makes no difference. By contrast, a rule based on distance, such as “stay within a metre of anyone you can see,” would make the flock lose its coherence whenever its density changed. A rule based on a count of neighbours keeps the flock together in both conditions. Seven is not a magic number; the studies found it by testing which count of neighbours best predicted each bird’s movement, and numbers a little higher or lower did less well.</p>
<p>The result shows how complex behaviour can arise from simple rules, with no one in charge. A change of direction by a few birds at the edge is passed from neighbour to neighbour faster than the birds themselves fly, so a wave of turning crosses the flock in a fraction of a second. The wave explains why the shapes seem to ripple. It also explains how flocks respond to predators. A falcon that attacks one side of the flock makes the birds there veer away, and the others, following their neighbours, veer in turn, so that the whole group swerves before most of its members have seen the danger.</p>
<p>The model has limits. It describes how starlings move once they are flying together, but not why they gather in such numbers. Roosting in crowds may help individuals keep warm or find food by following others, and the great size may be a defence against predators, since a falcon finds it hard to single out one bird in a swirling mass. The rules of motion and the reasons for gathering are separate questions, and a full account of the display needs both. A model that predicts the movement of a flock does not, by itself, explain why a bird joins one.</p>` },
  items: [
    it('lsat-rcs-18078', 2, 'purpose', 'The primary purpose of the passage is to',
      ['explain how a flock of starlings can move together without a leader and note what that explanation leaves open', 'argue that starlings are the most intelligent birds', 'describe the diet of falcons', 'compare starlings with other flocking birds', 'report an expedition to photograph birds'],
      '<p>The passage states the puzzle, gives the neighbour-count rule, extends it and notes limits. {A}. The others are not its purpose.</p>'),
    it('lsat-rcs-18079', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['present the puzzle of coordination without a leader and an earlier assumption about it', 'describe the work of researchers who photographed flocks', 'explain why falcons attack flocks', 'argue that flocks should be protected', 'give the rule of seven neighbours'],
      '<p>The paragraph describes the display, says there is no leader and mentions the assumption that signalling or a plan was needed. {A}. {B} and {E} belong to the second paragraph, and {C} and {D} are not its function.</p>'),
    it('lsat-rcs-18080', 3, 'function', 'The author mentions a rule such as “stay within a metre of anyone you can see” primarily in order to',
      ['show by contrast why a rule based on a count of neighbours works better', 'suggest that starlings use distances', 'argue that flocks lose all structure', 'describe the speed of a turning wave', 'explain how researchers measured density'],
      '<p>The distance rule "would make the flock lose its coherence whenever its density changed", while a count keeps it together. {A}. {B} is the opposite, and the others are not the purpose of the example.</p>'),
    it('lsat-rcs-18081', 3, 'paragraph function', 'The third paragraph primarily serves to',
      ['show consequences of the simple rule, namely the rippling shapes and the quick response to predators', 'raise doubts about the rule', 'give the history of the observation', 'describe the roosting habits of starlings', 'argue that falcons never attack flocks'],
      '<p>The paragraph explains how the passing of a turn from neighbour to neighbour produces the ripple and the swerve away from a falcon. {A}. {B} and {D} belong to the fourth paragraph or are not claimed, {C} is not discussed, and {E} contradicts the paragraph.</p>'),
    it('lsat-rcs-18082', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzle is posed, a simple explanation is given, its consequences are drawn out, and its limits are noted.', 'A theory is proposed and rejected by a single experiment.', 'Two kinds of bird are compared and one is preferred.', 'A series of observations is listed in order of date.', 'A problem is stated and several solutions are rejected in turn.'],
      '<p>Paragraph 1 poses the puzzle, paragraph 2 gives the rule, paragraph 3 draws out consequences, and paragraph 4 notes limits. {A}. The others do not fit.</p>'),
    it('lsat-rcs-18083', 4, 'function', 'The fourth paragraph primarily serves to',
      ['separate the question of how the flock moves from the question of why it gathers', 'repeat the rule of seven neighbours', 'prove that gathering has no benefit', 'argue that the model is false', 'describe the work of photographers'],
      '<p>The paragraph says the model explains movement "but not why they gather" and calls these "separate questions". {A}. {B} and {E} are not its function, {C} is contradicted by the possible benefits listed, and {D} overstates, since the model is described as limited and not false.</p>'),
    it('lsat-rcs-18084', 5, 'function', 'The author’s description of a falcon attacking one side of the flock functions primarily to',
      ['illustrate how a turn passed from bird to bird can move the whole group before most of its members have seen the danger', 'prove that falcons are slower than starlings', 'argue that starlings cannot see falcons', 'show that flocks always lose members', 'introduce the claim that flocks have leaders'],
      '<p>The example shows the wave of turning at work: birds near the attack veer, and the rest follow their neighbours. {A}. {B}, {C} and {D} are not claimed, and {E} contradicts the passage.</p>'),
  ],
};
})();

// ---- sf-insect-metamorphosis ----
export const sf_insect_metamorphosis = (() => {
// LSAT RC passage (natural science, structure and function): complete metamorphosis in insects. Original, written for fibub.
const it = rc('p2111');
return {
  group: 'p2111',
  passage: { title: 'Passage: the soup inside the chrysalis', passage: `<p>A caterpillar and the butterfly it becomes are so unlike that early naturalists classed them as different animals. The change between them, called complete metamorphosis, is more drastic than most people imagine. It is natural to suppose that the caterpillar’s body is rearranged inside the chrysalis, with legs shortened and wings unfolded, like a house being altered. In fact much of the larva is taken apart. Enzymes break down most of its tissues into a rich liquid of cells and nutrients, and the adult is built largely from small clusters of cells, called imaginal discs, that have been present since the embryo stage and lay dormant while the caterpillar fed and grew. Each disc is destined to become a particular part, such as a wing, an eye or a leg.</p>
<p>The reason for so costly an arrangement is usually put in terms of division of labour. The larva’s task is to eat and grow, and it is built for the purpose, with strong jaws, a long gut and little else. The adult’s tasks are to find a mate, lay eggs and spread to new places, and it is built for those, with wings, compound eyes and reproductive organs. Because the two stages feed on different things, a caterpillar on a leaf and a butterfly at a flower, they do not compete with one another for food. The price is a pupal stage during which the animal cannot flee, feed or fight, and in which it may be eaten or parasitised. Evolution does not give such a price without a return.</p>
<p>That the return is real is suggested by the numbers. Insects that undergo complete metamorphosis, among them beetles, flies, wasps and butterflies, make up the great majority of known insect species. It would be rash, however, to conclude that metamorphosis alone explains their success. These groups also share other features, such as the ability to fold their wings, and a number of them evolved their forms at much the same time, so that the fact that they are many tells us less about any single trait than about the whole bundle.</p>
<p>One question remains open. Some experiments have reported that moths trained as caterpillars to avoid a particular smell, by pairing it with a mild electric shock, kept the avoidance as adults, which would mean that a memory survived the dissolution of the nervous system. The result was received with interest and also with doubt. Critics note that traces of the smell may have lingered on the cocoon or on the adult’s body, so that the adult learned afresh. Until the matter is settled, the case stands as a reminder of how much about metamorphosis is still unknown.</p>` },
  items: [
    it('lsat-rcs-19071', 2, 'purpose', 'The primary purpose of the passage is to',
      ['describe what happens in complete metamorphosis, explain why it may have evolved, and note what remains uncertain', 'argue that caterpillars are a different species from butterflies', 'prove that beetles are more successful than moths', 'report an expedition to collect butterflies', 'argue that insects have no memory'],
      '<p>The passage describes the process, gives a likely reason, tests the evidence for it and ends with an open question. {A}. The others are not its purpose.</p>'),
    it('lsat-rcs-19072', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['contrast a common picture of metamorphosis with what happens in the chrysalis', 'argue that caterpillars never change', 'explain why butterflies are not eaten', 'give the history of insect classification', 'describe the results of an experiment on memory'],
      '<p>The paragraph sets the idea of rearrangement against the fact that much of the larva is broken down and the adult built from imaginal discs. {A}. {B} contradicts the passage, and {C}, {D} and {E} are not its main work.</p>'),
    it('lsat-rcs-19073', 3, 'function', 'The author’s comparison of the supposed rearrangement to “a house being altered” serves primarily to',
      ['illustrate a common but mistaken view of what happens inside the chrysalis', 'describe how the adult is actually built', 'argue that houses resemble insects', 'show that enzymes are harmful', 'introduce the idea of division of labour'],
      '<p>The passage says "it is natural to suppose" the body is rearranged, and then that "in fact much of the larva is taken apart". The house image stands for the mistaken view. {A}. {B} reverses its role, and the others are not what it does.</p>'),
    it('lsat-rcs-19074', 3, 'paragraph function', 'The second paragraph primarily serves to',
      ['offer an account of the benefit of the arrangement and acknowledge its cost', 'argue that the pupal stage is not dangerous', 'discuss the memory of moths', 'explain how imaginal discs form', 'prove that adults compete with larvae for food'],
      '<p>The paragraph explains division of labour as the likely benefit and then names the helpless pupal stage as the cost. {A}. {B} contradicts it, {C} belongs to the fourth paragraph, {D} to the first, and {E} reverses the point about not competing.</p>'),
    it('lsat-rcs-19075', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A phenomenon is described, a likely explanation is given, the evidence for it is qualified, and an unresolved question is raised.', 'A theory is proposed and confirmed by one experiment.', 'Two insects are compared and one is preferred.', 'A series of observations is listed in order of date.', 'A problem is stated and rejected without discussion.'],
      '<p>Paragraph 1 describes metamorphosis, paragraph 2 explains why it may have evolved, paragraph 3 qualifies the evidence from numbers, and paragraph 4 raises the open question of memory. {A}. The others do not fit.</p>'),
    it('lsat-rcs-19076', 4, 'function', 'The author’s remark that these groups also share other features, such as the ability to fold their wings, serves primarily to',
      ['suggest that the success of the groups may not be due to metamorphosis alone', 'prove that wing folding is the only cause of success', 'argue that metamorphosis is useless', 'show that wasps cannot fly', 'introduce the study of memory'],
      '<p>The remark follows "it would be rash to conclude that metamorphosis alone explains their success". It offers another feature that could account for it. {A}. {B} and {C} go too far, and {D} and {E} are not the point.</p>'),
    it('lsat-rcs-19077', 5, 'function', 'The author’s mention of traces of the smell on the cocoon or on the adult’s body functions primarily to',
      ['offer a way of explaining the moths’ avoidance without supposing that memory survived metamorphosis', 'prove that moths cannot smell', 'show that caterpillars never learn', 'argue that the experiment was never performed', 'demonstrate that enzymes break down smells'],
      '<p>The critics suggest the adult "learned afresh" from lingering traces, which would account for the result without a surviving memory. {A}. {B}, {C} and {D} go beyond the passage, and {E} is unrelated.</p>'),
  ],
};
})();

// ---- sf-severability-clauses ----
export const sf_severability_clauses = (() => {
// LSAT RC passage (law, structure and function): severability of statutes. Original, written for fibub.
const it = rc('p2112');
return {
  group: 'p2112',
  passage: { title: 'Passage: when one section falls', passage: `<p>A statute is rarely a single idea. A typical one runs to dozens of sections, each doing a different job, and when a court finds that one of them is invalid, because it exceeds the legislature’s powers or conflicts with a higher law, it faces an awkward choice. It can strike down the whole statute, which discards every valid section along with the bad one. Or it can cut out only the offending section and let the rest stand. The doctrine that governs this choice is called severability, and it has become one of the most closely watched questions in public law.</p>
<p>The usual rule asks two questions. Can what remains work as a law on its own? And would the legislature have passed the remainder without the invalid part? A bridge toll that survives the loss of a section about land purchase can plainly work alone; a section that sets a penalty for breaking rules that no longer exist cannot. The second question is harder, because it asks a court to guess the intentions of a body of many people who never considered the matter. To help, legislatures often add a severability clause, which states that if any provision is held invalid the rest shall remain in force. Courts treat such a clause as strong evidence of intention, but they do not treat it as binding, since a clause cannot make a statute work when its remaining parts do not fit together.</p>
<p>Courts that hesitate to sever give a reason rooted in the way laws are made. A statute is commonly a bargain: one group of legislators votes for a section it dislikes in order to secure another that it values. Cut out one half of the bargain and the other may be left standing alone, a law that no majority ever voted for. Judges who sever in such a case risk writing legislation themselves. Against this stands the cost of striking down everything. Valid provisions, which many citizens have relied on, vanish, and the legislature must begin again, often after a long delay.</p>
<p>The tension has produced a counter-move. Some legislatures now include a clause declaring the opposite: that if any key provision falls, the whole statute falls with it. The purpose is partly strategic. If a court knows that striking one section will bring down a popular statute, it may think twice before doing so. Courts have not agreed about how far to respect such clauses, and critics argue that they put the legislature’s wishes ahead of the court’s duty to decide each question on its merits. Whichever view prevails, the doctrine shows that deciding what is invalid in a law cannot be separated from deciding what the law is.</p>` },
  items: [
    it('lsat-rcs-19078', 2, 'purpose', 'The primary purpose of the passage is to',
      ['explain how courts decide whether to strike down only the invalid part of a statute and discuss the competing considerations', 'argue that legislatures should write shorter statutes', 'describe the history of bridge tolls', 'prove that courts never follow legislative clauses', 'recommend that all statutes be struck down when any part is invalid'],
      '<p>The passage explains the choice, the tests used, the reasons for hesitating and a counter-move. {A}. The others are not its purpose.</p>'),
    it('lsat-rcs-19079', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['set out the problem that severability addresses', 'argue that courts should never strike down a statute', 'describe the usual two-part rule', 'give the history of severability clauses', 'criticise legislatures for passing long statutes'],
      '<p>The paragraph describes the choice a court faces and names the doctrine. {A}. {C} belongs to the second paragraph, and {B}, {D} and {E} are not claimed.</p>'),
    it('lsat-rcs-19080', 3, 'function', 'The author’s example of a section that sets a penalty for breaking rules that no longer exist serves primarily to',
      ['illustrate a provision that could not work as law once the rest has been removed', 'show that penalties are always invalid', 'argue that legislatures should abolish penalties', 'illustrate the use of a severability clause', 'describe a bridge toll'],
      '<p>The example contrasts with the toll, which "can plainly work alone". The penalty section cannot function once the rules are gone. {A}. The others are not what the example does.</p>'),
    it('lsat-rcs-19081', 3, 'paragraph function', 'The third paragraph primarily serves to',
      ['explain why courts may hesitate to sever and set that hesitation against the cost of striking everything down', 'argue that statutes are never bargains', 'introduce the second question of the usual rule', 'describe the clauses that some legislatures now add', 'prove that severance is always justified'],
      '<p>The paragraph gives the bargain reasoning for hesitating and then "against this stands the cost of striking down everything". {A}. {B} and {E} contradict it, {C} belongs to paragraph 2, and {D} to paragraph 4.</p>'),
    it('lsat-rcs-19082', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is introduced, the usual way of answering it is set out, the reasoning for caution is given, and a recent response is described and weighed.', 'A theory is proposed and refuted in the last sentence.', 'Two courts are compared and one is preferred.', 'A series of cases is described in order of date.', 'A single case is analysed in detail.'],
      '<p>Paragraph 1 poses the choice, paragraph 2 gives the rule, paragraph 3 explains caution, and paragraph 4 describes the opposite clauses and their critics. {A}. The others do not fit.</p>'),
    it('lsat-rcs-19083', 4, 'function', 'The author’s statement that a severability clause cannot make a statute work when its remaining parts do not fit together serves primarily to',
      ['explain why courts treat such a clause as strong evidence but not as binding', 'argue that severability clauses should be banned', 'prove that statutes are always bargains', 'show that courts ignore legislatures', 'describe the opposite kind of clause'],
      '<p>The sentence follows "courts treat such a clause as strong evidence of intention, but they do not treat it as binding" and gives the reason. {A}. {B}, {C} and {D} go beyond the passage, and {E} belongs to paragraph 4.</p>'),
    it('lsat-rcs-19084', 5, 'function', 'The final sentence of the passage, that deciding what is invalid in a law “cannot be separated from deciding what the law is,” serves primarily to',
      ['draw a general lesson from the preceding discussion about what the severability question involves', 'repeat the two-part rule', 'introduce a new example of a bridge toll', 'argue that courts should obey every clause', 'claim that statutes are always valid'],
      '<p>The sentence follows the account of disagreement over clauses and states what the whole debate shows: to cut part of a law is to settle what the remaining law is. {A}. {B} and {C} are not its function, {D} is not said, since the sentence concerns what the question involves and not whether courts should obey clauses, and {E} contradicts the premise.</p>'),
  ],
};
})();

// ---- sf-salt-marshes ----
export const sf_salt_marshes = (() => {
// LSAT RC passage (natural science, structure and function): salt marshes. Original, written for fibub.
const it = rc('p2211');
return {
  group: 'p2211',
  passage: { title: 'Passage: land that grows with the sea', passage: `<p>A salt marsh is a flat stretch of grass and mud at the edge of a sheltered coast, covered by the tide at some hours and open to the air at others. Few plants can live there. The soil is soaked with salt water, it is flooded twice a day, and the mud holds so little oxygen that roots must find ways to breathe. The plants that manage are arranged in bands according to height. On the lowest ground, flooded for much of the day, a single tall cordgrass grows alone. Higher up come shorter grasses and rushes, and on the rarely flooded fringe, shrubs and ordinary meadow plants. The cause is a contest. The plants of the lower bands could probably grow higher up, but there they are crowded out by rivals that grow faster in drier soil; the plants of the upper bands are kept from the lower ground by the flooding that only the cordgrass can bear.</p>
<p>It would be natural to suppose that a marsh simply rests at the level the sea allows. In fact it builds itself. The stems of marsh plants slow the water that floods in with each tide, and the silt it carries settles among them. Roots and dead leaves add organic matter to the mud. A marsh can in this way raise its surface by a few millimetres a year, so that if the sea rises slowly, the marsh rises with it, and the bands of plants hold their places relative to the water.</p>
<p>The value of marshes was recognised late, and many were drained for farms and building land. They hold more carbon, per hectare, than most forests, because the waterlogged mud preserves dead plants that would decay in the open air. They shelter young fish and crabs. They also soften storms, since the grasses take the force out of waves before they reach the land behind.</p>
<p>All of this depends on the marsh’s ability to keep pace. If the sea rises faster than the marsh can build, the lower bands drown and the marsh shrinks from the seaward side. Normally it would retreat inland, taking up new ground as the bands move upslope, but a sea wall, a road or a town may stand in the way, and the marsh is then squeezed between the water and the barrier. Dams on rivers worsen the problem by holding back the silt that would have fed the marsh. The fate of a marsh is therefore a race between rising water and rising mud, and protecting it requires not only that the existing site be left alone but that sediment reach it and that room be left for it to move.</p>` },
  items: [
    it('lsat-rcs-20071', 2, 'purpose', 'The primary purpose of the passage is to',
      ['describe how salt marshes are organised and how they build themselves, and to explain what threatens them', 'argue that salt marshes should be drained for farms', 'compare marshes with forests', 'report the results of one experiment on cordgrass', 'show that sea level has never changed'],
      '<p>The passage describes the bands, explains the marsh’s growth, notes its value and sets out the threat of a rising sea. {A}. {B} contradicts the third paragraph, {C} is a minor point, and {D} and {E} are not its purpose.</p>'),
    it('lsat-rcs-20072', 2, 'paragraph function', 'The second paragraph primarily serves to',
      ['correct a natural supposition by showing that marshes build up their own surface', 'describe the bands of plants', 'argue that marshes should be drained', 'explain how dams damage marshes', 'list the animals that live in marshes'],
      '<p>The paragraph begins with "it would be natural to suppose" and then says "in fact it builds itself". {A}. {B} belongs to paragraph 1, {C} is not claimed and {E} is only touched on in paragraph 3, and {D} belongs to paragraph 4.</p>'),
    it('lsat-rcs-20073', 3, 'function', 'The author’s statement that the plants of the lower bands “could probably grow higher up” serves primarily to',
      ['show that the position of each band is set partly by competition and not only by the plant’s tolerance of flooding', 'prove that cordgrass cannot survive flooding', 'argue that the upper bands do not exist', 'suggest that marshes have no plants', 'explain how silt settles'],
      '<p>The sentence is part of "a contest": low plants are excluded from higher ground by faster rivals, and upper plants cannot bear flooding. {A}. {B} contradicts the text, and {C}, {D} and {E} are not what the sentence does.</p>'),
    it('lsat-rcs-20074', 3, 'paragraph function', 'The third paragraph primarily serves to',
      ['indicate why marshes are valuable and note that this was recognised late', 'describe the bands of plants', 'explain how marshes build their surface', 'argue that carbon is harmful', 'show that storms do no damage'],
      '<p>The paragraph lists carbon storage, shelter for young animals and protection from waves, and begins by noting that the value was recognised late. {A}. {B} belongs to paragraph 1, {C} to paragraph 2, and {D} and {E} contradict the text.</p>'),
    it('lsat-rcs-20075', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A feature of marshes is described, a common supposition about them is corrected, their value is noted, and a threat to them is analysed.', 'A theory is stated and then defended against two objections.', 'Two marshes are compared and one is preferred.', 'A series of dates is given in the order of marsh drainage.', 'A single marsh is described and no general claim is made.'],
      '<p>Paragraph 1 describes the bands, paragraph 2 corrects the supposition, paragraph 3 gives their value and paragraph 4 analyses the threat. {A}. The others do not fit.</p>'),
    it('lsat-rcs-20076', 4, 'function', 'The author’s mention of dams on rivers serves primarily to',
      ['give an example of a human action that worsens the threat to marshes by cutting off their supply of silt', 'suggest that rivers are harmful to all plants', 'argue that marshes should be dammed', 'explain why cordgrass grows tall', 'show that sea walls help marshes'],
      '<p>The sentence says dams "worsen the problem by holding back the silt that would have fed the marsh". {A}. {B}, {C} and {D} go beyond the text, and {E} contradicts the discussion of sea walls as barriers.</p>'),
    it('lsat-rcs-20077', 5, 'function', 'The author’s description of the fate of a marsh as “a race between rising water and rising mud” serves primarily to',
      ['sum up the earlier account of building and drowning and prepare for the recommendation that follows', 'introduce a new species of grass', 'argue that marshes cannot be saved', 'show that mud is always rising faster than water', 'give a date for the drowning of marshes'],
      '<p>The phrase gathers the marsh’s power to build, the threat of faster sea-level rise and the effect of dams, and leads directly to what protection requires. {A}. {B} and {E} are not in the text, {C} contradicts the recommendation, and {D} contradicts the possibility of drowning.</p>'),
  ],
};
})();

// ---- sf-calligraphy ----
export const sf_calligraphy = (() => {
// LSAT RC passage (humanities, structure and function): calligraphy and letterforms. Original, written for fibub.
const it = rc('p2212');
return {
  group: 'p2212',
  passage: { title: 'Passage: the pen behind the alphabet', passage: `<p>The letters in this book look as though a designer chose their shapes from nothing, but most of them are the sediment of tools and habits. Take a pen with a broad, flat tip, held at a steady angle to the line. A stroke drawn across the edge of the tip comes out thick; a stroke drawn in the direction of the edge comes out thin. The scribe need decide nothing: the contrast of thick and thin follows from the tool and the way it is held. Many alphabets that look planned owe their rhythm of heavy and light strokes to this accident of the nib.</p>
<p>Speed was the second shaper. The formal capitals of the ancient world were built from several separate strokes, and the pen had to be lifted between them. A scribe copying a long book, or a clerk writing a letter, had no time for this, and so the strokes were joined, corners were rounded and shapes were simplified, until the letters that we call lower case had emerged from the hurried forms of the capitals. The process had a limit, however. A script made too fast loses the differences that let the eye tell one letter from another, and a reader pays for the scribe’s haste. The scribes met the problem by lengthening some strokes upward and others downward, so that the outline of a word became more distinctive, and the habit of ascenders and descenders survives in nearly every modern typeface.</p>
<p>When printers began to cut metal type in the fifteenth century, they did not invent new letters. They imitated the best manuscript hands, partly because buyers expected a book to look like a book, and partly because the cutters were trained in the writing of their day. Even the abbreviations and joined pairs of letters that a scribe used to save time were reproduced in metal, where they saved nothing. Only later did designers free type from the pen, producing letters of even weight whose lines owe nothing to the angle of a nib. Yet the older pattern persists. In many of the faces in which books are still set, the thickest part of a round letter lies slightly off the upright, a trace of the pen held at a slant.</p>
<p>Almost no one now copies a book by hand, but calligraphy has not disappeared. It survives as an art practised for its own sake, and its admirers prize what machine-made letters lack: the small variations that show a living hand. These variations do not make the writing worse. They are the record of the movement that made it. A letter, one may say, remembers its origin, and the marks of the pen are still there in the printed page.</p>` },
  items: [
    it('lsat-rcs-20078', 2, 'purpose', 'The primary purpose of the passage is to',
      ['show how the shapes of letters were influenced by tools, speed and imitation and still bear traces of the pen', 'argue that handwriting should be taught in schools', 'prove that printers invented the alphabet', 'compare two modern typefaces', 'report the discovery of an ancient manuscript'],
      '<p>The passage traces the pen, speed and printers’ imitation, and ends on the letter remembering its origin. {A}. The others are not its purpose.</p>'),
    it('lsat-rcs-20079', 2, 'paragraph function', 'The first paragraph primarily serves to',
      ['show that the contrast of thick and thin strokes comes from the tool and not from a designer’s choice', 'argue that no alphabet was ever planned', 'describe the work of printers', 'explain the effect of speed on letter shapes', 'criticise scribes for carelessness'],
      '<p>The paragraph describes the broad pen and says "the scribe need decide nothing". {A}. {B} overstates ("many alphabets" is the claim), {C} and {D} belong to later paragraphs, and {E} is not said.</p>'),
    it('lsat-rcs-20080', 3, 'function', 'The author’s remark that a script made too fast loses the differences that let the eye tell letters apart serves primarily to',
      ['explain why simplification of letters had a limit and led scribes to lengthen some strokes', 'show that speed was unimportant to scribes', 'argue that capitals are better than lower case', 'introduce the work of printers', 'suggest that readers dislike handwriting'],
      '<p>The remark introduces "a limit" and the scribes’ answer of ascenders and descenders. {A}. {B} contradicts the paragraph, and {C}, {D} and {E} are not what the remark does.</p>'),
    it('lsat-rcs-20081', 3, 'paragraph function', 'The second paragraph primarily serves to',
      ['explain how haste reshaped letters and how the need to be read set a limit to it', 'describe the earliest printers', 'argue that the pen has no effect on letters', 'list the ancient capitals', 'show that readers never notice the shapes of letters'],
      '<p>The paragraph gives speed as the second shaper and then the limit that readability set. {A}. {B} belongs to paragraph 3, and {C}, {D} and {E} are not its work.</p>'),
    it('lsat-rcs-20082', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A tool’s influence is described, a second influence and its limit are added, the carrying over of both into print is traced, and a conclusion is drawn about the survival of the pen’s marks.', 'A theory is stated and then rejected in the last paragraph.', 'Two scripts are compared and one is judged better.', 'A series of printers is listed in order of date.', 'A problem is stated and several solutions are rejected in turn.'],
      '<p>Paragraph 1 describes the nib, paragraph 2 adds speed and its limit, paragraph 3 traces the effect on type, and paragraph 4 concludes with the survival of the pen’s traces. {A}. The others do not fit.</p>'),
    it('lsat-rcs-20083', 4, 'function', 'The author’s observation that abbreviations and joined pairs of letters were reproduced in metal, “where they saved nothing,” serves primarily to',
      ['show how closely early printers imitated manuscripts, even in features that had lost their purpose', 'prove that printers disliked scribes', 'argue that abbreviations are always useful', 'suggest that metal type was too costly', 'explain why modern typefaces have even weight'],
      '<p>The scribe’s abbreviations saved time but in metal saved nothing, yet they were copied. {A}. {B}, {C}, {D} and {E} are not what the remark shows.</p>'),
    it('lsat-rcs-20084', 5, 'function', 'The last sentence of the passage, that the marks of the pen “are still there in the printed page,” serves primarily to',
      ['support the claim that letters carry traces of the tool that shaped them even after the tool has gone', 'announce that printing will end', 'claim that all typefaces are identical', 'argue that the pen should be used for printing', 'introduce the subject of ancient capitals'],
      '<p>The sentence follows "A letter remembers its origin" and gives the evidence from the third paragraph of the slanted weight of round letters. {A}. {B}, {C}, {D} and {E} are not what it does.</p>'),
  ],
};
})();

// ---- sf-staff-notation ----
export const sf_staff_notation = (() => {
// LSAT RC passage (humanities, structure and function): how written music took its shape. Original, written for fibub.
const it = rc('p2311');
return {
  group: 'p2311',
  passage: { title: 'Passage: writing music down', passage: `<p>The earliest European music writing was not intended to be played from. The small marks written above the words of chants in the ninth century, called neumes, rose and fell with the voice and showed the shape of a melody, but they did not say how high or by how much. A singer who had never heard the tune could not have recovered it from the page. The marks were a reminder for those who already knew the chant, and a teacher’s memory was the true record of the music. What the notation recorded was the part that memory was most likely to lose.</p>
<p>The decisive change came when scribes began to draw one or more horizontal lines across the page and to place the marks on or between them. A mark now had a fixed height relative to a line, and the line itself was labelled with a letter or a colour to show its pitch. An eleventh-century teacher is credited with promoting the system; whatever its origin, it meant that a singer could learn an unknown chant from a page, and within a few generations the idea had spread to choirs across the continent. The result was a revolution in teaching. Training that had taken ten years by ear could be shortened, and a composer who was far away could send a piece to a choir that had never heard him.</p>
<p>A notation does not merely record music; it also shapes it. When scribes began to give notes distinct lengths, writing was able to hold several voices at once, and it became possible to compose music in which each voice moved independently and the parts had to fit together exactly. A composer working with a pen could now plan such music in advance, in a way that would have been impracticable for singers working from memory. At the same time, the page gave a strong preference to what could be written easily. Delicate shadings of pitch, the ornaments added by performers and the free speed of a singer’s phrase were difficult to express with the marks available, and traditions that depend upon them were often left unwritten, or were written in a stiff form that suggested the music more than it described it.</p>
<p>The lesson is not that notation is a mere servant of music, nor that it is a master. The signs on a page and the habits of those who read them developed together, each altering the other, and a performer who reads a score is always supplying what the page leaves out.</p>` },
  items: [
    it('lsat-rcs-21071', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['describe how systems of writing music developed and how they have influenced the music itself', 'argue that singers should not read music', 'prove that neumes were the best notation ever made', 'explain how to compose for several voices', 'report the discovery of a lost chant'],
      '<p>The passage traces neumes, then lines, then note lengths, and ends by saying notation and music shaped each other. {A}. The others are not the aim.</p>'),
    it('lsat-rcs-21072', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['show that early notation was a memory aid and not a full record of pitch', 'argue that chants were never sung', 'describe the invention of printing', 'compare chants with songs', 'criticise teachers'],
      '<p>The paragraph says neumes "did not say how high or by how much" and were "a reminder for those who already knew the chant". {A}.</p>'),
    it('lsat-rcs-21073', 3, 'function of a sentence', 'The author’s statement that “A singer who had never heard the tune could not have recovered it from the page” serves primarily to',
      ['illustrate a limit of neumes that the later system overcame', 'show that singers were poorly trained', 'prove that melodies were hard to sing', 'argue that tunes should not be written', 'introduce the subject of printing'],
      '<p>The sentence points out what neumes could not do; the second paragraph then says that with lines, "a singer could learn an unknown chant from a page". {A}.</p>'),
    it('lsat-rcs-21074', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An early practice is described, a key innovation and its effects are explained, a further consequence is discussed together with its limits, and a general conclusion is drawn.', 'A theory is proposed and each paragraph offers a new objection to it.', 'Two systems of notation are compared and one is judged better.', 'A problem is posed and solved in the first paragraph.', 'A list of composers is given in order of date.'],
      '<p>Paragraph 1 gives the early practice, paragraph 2 the innovation of lines and its effects, paragraph 3 the shaping of music and its limits, and paragraph 4 the conclusion. {A}.</p>'),
    it('lsat-rcs-21075', 4, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['show that notation can change the kind of music that is composed, while favouring what is easy to write down', 'argue that ornaments are the most important part of music', 'describe the training of singers', 'prove that polyphony was invented by accident', 'criticise composers who work with a pen'],
      '<p>The paragraph says notation "does not merely record music; it also shapes it", with music for several independent voices as the gain and unwritten shadings as the loss. {A}. The others are not its purpose.</p>'),
    it('lsat-rcs-21076', 4, 'function of a clause', 'The author mentions “delicate shadings of pitch, the ornaments added by performers and the free speed of a singer’s phrase” primarily in order to',
      ['give examples of musical qualities that were difficult to express in the available marks', 'argue that performers should stop adding ornaments', 'show that singing speed has never changed', 'illustrate the use of coloured lines', 'prove that composers disliked performers'],
      '<p>They are the examples the author gives of what notation favoured less: "difficult to express with the marks available". {A}.</p>'),
    it('lsat-rcs-21077', 5, 'function of the last paragraph', 'The final paragraph primarily serves to',
      ['qualify two simple views of notation by suggesting that signs and the habits of readers develop together', 'announce that notation has stopped changing', 'argue that music should not be written down', 'recommend that performers follow the page exactly', 'summarise the training of a composer'],
      '<p>It rejects both "a mere servant" and "a master" views and says the signs and the habits of readers "developed together". {A}. {D} is contradicted by "a performer ... is always supplying what the page leaves out".</p>'),
  ],
};
})();

// ---- sf-frost-patterns ----
export const sf_frost_patterns = (() => {
// LSAT RC passage (natural science, structure and function): stone circles made by frost. Original, written for fibub.
const it = rc('p2312');
return {
  group: 'p2312',
  passage: { title: 'Passage: stone circles with no builders', passage: `<p>On cold, treeless ground in Arctic and high mountain regions, travellers sometimes come upon rings of stones a metre or two across, laid out side by side like cells in a honeycomb, with fine soil in the middle of each ring. On slopes, the same stones are drawn out into parallel stripes that run downhill. The regularity is so striking that early visitors assumed that the rings were the work of people, but no one made them. They are produced by the freezing and thawing of the soil, and the process that produces them has been difficult to explain.</p>
<p>The first step is not in doubt. Water in the soil expands by about a tenth when it freezes, and ice in a layer of soil also draws in water from below, so that the surface rises, or heaves. Because stones conduct heat differently from the soil around them, the ground under and beside a stone freezes at a different rate from the soil elsewhere, and a stone tends to be lifted as the ice grows beneath it. When the ground thaws, the soil settles back, but the gap beneath the raised stone fills with fine particles, and the stone does not return to its former place. Repeated over many winters, this ratchet brings stones up and, as they move, sideways.</p>
<p>The puzzle is why the stones should end up in rings. One account holds that heaving is stronger in the fine, wet soil at the centre, which pushes outward and carries stones with it to the margin, where they come to rest and make a rim. Another focuses on the cooling of the surface, which makes the soil slump in a ring-shaped current, like a pot that is slowly stirred, with the stones left at the edge where the current turns downward. These accounts are not exclusive, and many researchers believe that both play a part.</p>
<p>Recent work has been done chiefly by building the pattern in a laboratory. A tray of soil mixed with pebbles, frozen and thawed several hundred times in a cold chamber, has been seen to produce a rough pattern of rings in the course of a few months. The experiments cannot reproduce the full scale and time of the field, and some of the details differ: the rings in the tray are smaller, and they change shape if the cycle is altered. But the results show that a simple mixture, subject to nothing but freezing and thawing, is enough, and that no builder and no outside organising force is required.</p>` },
  items: [
    it('lsat-rcs-21078', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['describe stone rings formed by freezing and thawing and discuss how their formation is explained', 'argue that early visitors were correct that people built the rings', 'report the construction of a laboratory', 'prove that stones conduct heat better than soil', 'compare Arctic with mountain regions'],
      '<p>The passage describes the rings, the freezing process, two accounts of how rings form, and laboratory work. {A}. The author rejects the claim that people built them ({B}).</p>'),
    it('lsat-rcs-21079', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['introduce a pattern in the ground and the puzzle of how it forms', 'describe the laboratory experiments', 'criticise travellers', 'prove that the rings are ancient', 'explain how soil expands'],
      '<p>It describes the rings and stripes, notes the mistaken belief that people made them, and says the process "has been difficult to explain". {A}.</p>'),
    it('lsat-rcs-21080', 3, 'function of a sentence', 'The author’s description of the process as a “ratchet” serves primarily to',
      ['convey that a stone moves in one direction because it does not return to its former place after each thaw', 'suggest that the rings are made of metal', 'argue that stones move on their own in summer', 'show that soil is always dry', 'compare the stones with a tool kept in a workshop'],
      '<p>The preceding sentence says the gap beneath the raised stone fills with fine particles, "and the stone does not return to its former place". A ratchet moves one way only. {A}.</p>'),
    it('lsat-rcs-21081', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A phenomenon is described, a mechanism that is not in doubt is explained, a remaining puzzle and competing accounts are presented, and recent experimental evidence is assessed.', 'A hypothesis is stated and then refuted in each paragraph.', 'A series of experiments is described in order of date.', 'A problem is stated in the first paragraph and solved by a single theory.', 'Two regions are compared and one is preferred.'],
      '<p>Paragraph 1 describes the rings, paragraph 2 explains the heaving that is not in doubt, paragraph 3 gives two accounts of the ring shape, and paragraph 4 weighs laboratory evidence. {A}.</p>'),
    it('lsat-rcs-21082', 4, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['present two proposed explanations of how stones come to form rings and indicate that they may both be partly right', 'prove that one explanation is false', 'describe the effect of heat on stones', 'argue that rings cannot form', 'introduce the work of travellers'],
      '<p>The paragraph gives the heaving-outward account and the slumping-current account and says "many researchers believe that both play a part". {A}. {B} contradicts it.</p>'),
    it('lsat-rcs-21083', 4, 'function of a sentence', 'The author’s mention that the rings in the tray are smaller and change shape if the cycle is altered serves primarily to',
      ['acknowledge limits of the laboratory evidence', 'prove that the experiments failed', 'argue that rings never form in the field', 'show that soil is not needed', 'suggest that the trays were too large'],
      '<p>The sentence is among those listing what the experiments cannot reproduce: "The experiments cannot reproduce the full scale and time of the field". The author goes on to say what the results still show. {A}.</p>'),
    it('lsat-rcs-21084', 5, 'function of the last paragraph', 'The last paragraph primarily serves to',
      ['argue that laboratory results, despite their limits, support the view that freezing and thawing alone can produce the pattern', 'announce that the question has been settled in every detail', 'dismiss laboratory work as useless', 'propose that people did build the rings', 'compare two kinds of cold chamber'],
      '<p>The paragraph describes the experiments, grants their limits, and then says they "show that a simple mixture, subject to nothing but freezing and thawing, is enough". {A}. {B} overstates it, since details differ; {C} and {D} contradict it.</p>'),
  ],
};
})();

// ---- sf-lithographic-poster ----
export const sf_lithographic_poster = (() => {
// LSAT RC passage (humanities, structure and function): how lithography made the poster. Original, written for fibub.
const it = rc('p2411');
return {
  group: 'p2411',
  passage: { title: 'Passage: the poster and the stone', passage: `<p>The street poster seems so natural a part of city life that it is surprising to learn how recently it became possible. Before the nineteenth century, a notice on a wall was usually text only, set in type and printed in black on a single sheet, because the available methods did not allow large, colourful images to be made cheaply. Woodcuts could be large, but they cracked and wore, and engraving on metal produced fine detail only on small plates. The commercial poster, with a bold picture and several colours, depended on a different technology, and that technology was lithography.</p>
<p>Lithography was invented in the 1790s by a playwright who wanted a cheap way to print his scripts. Its principle is chemical rather than mechanical. A drawing is made on a smooth slab of limestone with a greasy crayon; the stone is wetted, and the water clings only to the parts that are not greasy; and when an oily ink is rolled over the surface, it sticks to the drawing and is refused by the wet stone. A sheet pressed on the stone takes the image. Because nothing is cut or incised, the artist draws as freely as on paper, and the stone can yield thousands of impressions without much loss of quality.</p>
<p>The invention at first served maps, music and small illustrations. It was the development of colour printing from several stones, one for each colour, that changed its reach. In the middle of the century, printers in several European cities learned to build up rich pictures from layers of flat colour, and then, in the 1880s, a printer in Paris combined these methods with large sheets and commissioned work from painters. Artists who had once looked down on commercial printing discovered an audience that no gallery could provide. Posters for theatres, cabarets and bicycle makers covered the walls of the city, and collectors began to remove them from the walls.</p>
<p>The story illustrates a point that is easy to forget: an art form often waits not for an idea but for a process that makes it affordable. The painters who made the great posters were skilled at drawing and design, but those skills had existed for centuries. What changed was the cost of putting a large coloured picture before thousands of passers-by. When a later method, photographic offset printing, replaced the stone in the twentieth century, the poster did not vanish. It had acquired a form and an audience of its own, which survived the change of machinery that had called it into being.</p>` },
  items: [
    it('lsat-rcs-22001', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain how a printing process made the colour poster possible and draw a general point from the example', 'argue that lithography is better than all later methods', 'describe the life of a single poster artist', 'prove that woodcuts were never used', 'criticise collectors of posters'],
      '<p>The passage explains the limits before lithography, the process, its development and a general lesson about art forms and processes. {A}. The author does not claim superiority over later methods ({B}); offset printing is said to have replaced the stone, with the poster surviving.</p>'),
    it('lsat-rcs-22002', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['show what earlier methods could not do and so introduce the need for a new technology', 'describe the invention of lithography', 'give an account of poster collectors', 'argue that text-only notices were better', 'introduce photographic offset printing'],
      '<p>It lists why woodcuts and engraving could not produce cheap, large, coloured pictures and ends by naming lithography as the technology on which the poster depended. {A}.</p>'),
    it('lsat-rcs-22003', 3, 'function of a sentence', 'The author’s statement that lithography’s “principle is chemical rather than mechanical” serves primarily to',
      ['introduce an explanation of why an image can be printed without cutting the surface', 'argue that stone is the only suitable material', 'suggest that the process was dangerous', 'contrast lithography with the printing of music', 'show that the inventor was a chemist'],
      '<p>The sentence leads into the explanation of grease and water on the stone, ending with the point that "nothing is cut or incised". {A}. Nothing says the inventor was a chemist ({E}); he was a playwright.</p>'),
    it('lsat-rcs-22004', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['trace the developments that turned lithography into a means of making large coloured posters', 'argue that painters despised printing', 'describe the chemistry of the process', 'explain why maps were printed', 'show that collectors destroyed posters'],
      '<p>It moves from the early uses to multi-stone colour printing, large sheets, and commissions from painters. {A}. The chemistry is the second paragraph’s job.</p>'),
    it('lsat-rcs-22005', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A limitation is described, a solution is explained, its development is traced, and a general lesson is drawn from the case.', 'A hypothesis is stated and tested in four experiments.', 'Two printing methods are compared and one is rejected.', 'A biography is followed by a catalogue.', 'A series of arguments is presented, each refuted in turn.'],
      '<p>Paragraph 1: the limitation of earlier methods. Paragraph 2: the lithographic process. Paragraph 3: its development into the poster. Paragraph 4: the lesson. {A}.</p>'),
    it('lsat-rcs-22006', 4, 'function of a sentence', 'The author’s observation that the painters’ skills “had existed for centuries” serves primarily to',
      ['support the claim that a new process, not a new talent, was what changed', 'argue that the painters were ancient', 'show that posters were first made in the Middle Ages', 'dismiss the painters’ achievement', 'suggest that offset printing was invented by painters'],
      '<p>The sentence supports the point that art forms wait "not for an idea but for a process". {A}. It does not dismiss the painters’ achievement ({D}), whom the author calls skilled.</p>'),
    it('lsat-rcs-22007', 5, 'function of the last paragraph', 'The last paragraph primarily serves to',
      ['draw a general conclusion from the history and show that the form outlasted the process that created it', 'argue that offset printing was a failure', 'announce the end of poster art', 'describe the cost of stone', 'restate the first paragraph'],
      '<p>It states the general point about processes and affordability and notes that the poster survived the change to offset printing. {A}. {B} and {C} contradict the paragraph.</p>'),
  ],
};
})();

// ---- sf-lighthouse-dues ----
export const sf_lighthouse_dues = (() => {
// LSAT RC passage (social science, structure and function): lighthouses as a test case for public goods. Original, written for fibub.
const it = rc('p2412');
return {
  group: 'p2412',
  passage: { title: 'Passage: who pays for the light', passage: `<p>Economists distinguish ordinary goods from public goods. An ordinary good, such as a loaf of bread, can be withheld from anyone who does not pay, and one person’s eating of it leaves less for others. A public good has neither feature: once it exists, no one can easily be excluded from its benefits, and one person’s use does not reduce what is available to others. National defence is the usual example. The difficulty is plain: if people can enjoy a good without paying, many will wait for someone else to pay, and the good may never be supplied unless a government compels everyone to contribute through taxes.</p>
<p>For many years the lighthouse was the textbook illustration. A light on a rock warns every passing ship, whether or not its owner has paid; the keeper cannot sensibly turn off the beam for those who have not subscribed. It followed, as textbook after textbook said, that lighthouses must be provided by the state, since no private owner could collect payment. The example had the force of a settled fact, and it passed from one book to the next without anyone checking it.</p>
<p>When an economist finally looked at the history of British lighthouses, the picture proved more complicated. For a long period, many lights on the coast were built and kept by private persons, who held a grant from the Crown to charge dues. The dues were collected not at the light but in the ports, from ship owners who wished to enter, with the amount depending on the size of the vessel and the number of calls. A shipowner who declined to pay could be refused clearance. In effect, port officials, who were easy to find and already examined every ship, did the work of excluding those who had not paid. The state’s part was to grant and enforce the right, not to build the lights.</p>
<p>The finding does not show that lighthouses are not public goods, nor that governments have no role in providing them. The private lights were few and, in the view of some critics, charged high dues and were poorly placed. What it shows is something more modest and more useful: that a claim about what a market cannot do should be tested against the cases in which a market has tried. The textbooks’ confidence had been borrowed from other textbooks. Before declaring that no private arrangement could work, economists should have asked how people had actually arranged things when the money was theirs to lose.</p>` },
  items: [
    it('lsat-rcs-22008', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['show that a textbook example of a public good was assumed to be true without being checked against history', 'prove that all lighthouses should be private', 'describe how bread is baked', 'argue that governments should never tax', 'explain how ships are built'],
      '<p>The passage defines public goods, notes the lighthouse as a textbook illustration, shows the history differed, and draws a lesson about testing claims. {A}. The author denies that the finding proves {B}.</p>'),
    it('lsat-rcs-22009', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['define public goods and the difficulty they pose', 'describe the history of British ports', 'argue that bread should be free', 'introduce the economist who looked at lighthouses', 'criticise national defence'],
      '<p>It contrasts ordinary and public goods and states the difficulty of supplying the latter. {A}. National defence appears only as the usual example, not as an object of criticism.</p>'),
    it('lsat-rcs-22010', 3, 'function of a sentence', 'The author’s statement that the example “passed from one book to the next without anyone checking it” serves primarily to',
      ['suggest that the claim was accepted on the strength of repetition rather than evidence', 'prove that textbooks are always wrong', 'argue that books should not be copied', 'show that lighthouses were unimportant', 'describe how lights were built'],
      '<p>The sentence prepares the later complaint that "The textbooks’ confidence had been borrowed from other textbooks". {A}. {B} is too strong, since the author is criticising one claim.</p>'),
    it('lsat-rcs-22011', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A concept is defined, a standard example is presented, historical evidence complicates the example, and the author qualifies and draws a lesson from the finding.', 'A series of lighthouses is described one by one.', 'Two economic theories are compared and the older one is preferred.', 'A statistical table is presented and explained.', 'A problem is posed and left unsolved.'],
      '<p>Paragraph 1 defines the concept, paragraph 2 gives the textbook example, paragraph 3 reports the history, paragraph 4 limits what the finding shows and draws the lesson. {A}.</p>'),
    it('lsat-rcs-22012', 4, 'function of a detail', 'The author mentions that dues were collected in ports in order to',
      ['explain how those who had not paid could be excluded even though the light itself could not be withheld', 'suggest that ports were dangerous', 'argue that lights were unnecessary', 'show that ships were large', 'describe a tax on bread'],
      '<p>The paragraph says port officials "did the work of excluding those who had not paid", which answers the textbook claim that no one could collect payment. {A}.</p>'),
    it('lsat-rcs-22013', 4, 'function of a paragraph', 'The fourth paragraph primarily serves to',
      ['limit the conclusion that might be drawn from the history and state its more modest lesson', 'announce that governments should stop all involvement', 'criticise the economist who studied the lights', 'give a second example of a public good', 'describe the design of port offices'],
      '<p>It begins "The finding does not show ..." and then gives the narrower point about testing claims against actual cases. {A}. {B} is the overreach the paragraph denies.</p>'),
    it('lsat-rcs-22014', 5, 'application', 'Which one of the following describes a use of the passage’s final lesson?',
      ['An analyst who claims that no private firm could run a certain kind of service first studies the cases in which private firms have tried.', 'A shopkeeper copies a rival’s prices.', 'A teacher repeats a textbook’s statement in class.', 'A government raises a tax without any inquiry.', 'A sailor ignores a light.'],
      '<p>The lesson is that claims about what a market cannot do should be tested against cases where a market has tried. {A}. {B}, {C} and {D} repeat or ignore claims rather than testing them.</p>'),
  ],
};
})();

// ---- sf-stage-lighting ----
export const sf_stage_lighting = (() => {
// LSAT RC passage (humanities, structure and function): stage lighting and the style of acting. Original, written for fibub.
const it = rc('p2511');
return {
  group: 'p2511',
  passage: { title: 'Passage: how stage lighting changed acting', passage: `<p>A visitor to a European theatre of the early eighteenth century would have found it hard to see the stage clearly and harder still to see the faces of the actors. The only light came from candles and oil lamps, hung in chandeliers over the audience and set in a row along the front of the stage, and these burned throughout the performance, so that the audience was lit as much as the actors. Under such conditions, actors tended to stand close to the front, where they could be seen, and to speak and gesture in a broad manner that could be read from the back of the hall.</p>
<p>Each later development in lighting altered that arrangement. Gas, introduced in the early nineteenth century, could be turned up and down from a central control, and for the first time a theatre could change the brightness of the stage during a scene to suggest evening, a storm or a sudden fright. A little later, the limelight, a lump of heated lime that gave a small intense beam, made it possible to follow a single performer across the stage. Electric lighting followed. The Savoy Theatre in London, which in 1881 became the first public building in the world to be lit entirely by electricity, advertised the change as safer, since fires in gaslit theatres had killed many people; but its managers also noted the cleaner, whiter light and the ease with which the house lights could be lowered.</p>
<p>Darkening the auditorium was, in some ways, the most important change of all. Once the audience was in the dark, and attention was directed to a single lit stage, the viewer’s experience of the play began to resemble a private act of looking rather than a social event in a shared room. Audiences began to talk less, and an actor, who no longer had to project to the back of a lit hall, could use smaller gestures and a quieter voice. Playwrights, in turn, wrote scenes that depended on a glance or a pause. It is hard to imagine the realistic drama of the late nineteenth century in a theatre lit by candles.</p>
<p>It would nevertheless be too simple to say that lighting alone produced a new style of acting. The new technologies were adopted partly because audiences and writers already wanted a more intimate drama, and some companies were using the new lights in the old, broad ways for decades. Lighting made a quieter art possible, but it did not make that art inevitable. A fair account will say that the lamp and the stage changed together, each opening possibilities that the other then used.</p>` },
  items: [
    it('lsat-rcs-23001', 2, 'function of a paragraph', 'The first paragraph functions primarily to',
      ['describe conditions in the early theatre that the rest of the passage contrasts with later developments', 'argue that candles are better than electricity', 'present the author’s main conclusion', 'criticise actors for broad gestures', 'explain how limelight works'],
      'Paragraph 1 sets out the early theatre (candles, lit audience, broad acting) as a starting point. {A}. The author’s conclusion comes in the last paragraph ({C}).'),
    it('lsat-rcs-23002', 2, 'detail', 'According to the passage, the limelight made it possible to',
      ['follow a single performer across the stage with a small intense beam', 'light the whole auditorium evenly', 'remove the flame from the theatre', 'turn the lights up and down from a central control', 'darken the auditorium'],
      'Paragraph 2: the limelight "made it possible to follow a single performer across the stage". {A}. Central control belonged to gas ({D}).'),
    it('lsat-rcs-23003', 3, 'function of a sentence', 'The author mentions that the Savoy Theatre advertised electric light as safer most likely in order to',
      ['show that the reasons for adopting the new lighting were not limited to its effect on performance', 'prove that electric light caused no fires', 'argue that gas was never used in theatres', 'suggest that the Savoy had the best actors', 'criticise advertising'],
      'The author says the Savoy advertised safety but "also noted" the whiter light and dimming of house lights; safety was one motive among others. {A}. The author does not say that electric light never caused fires ({B}).'),
    it('lsat-rcs-23004', 3, 'structure', 'Which one of the following best describes the structure of the passage?',
      ['A situation is described, a series of changes is traced, an effect of the most important change is explained, and the resulting account is qualified.', 'Two theories are compared and one is rejected.', 'A hypothesis is tested with data.', 'A list of theatres is given in order of age.', 'A problem is stated and solved by a single invention.'],
      'Paragraph 1: the early theatre. Paragraph 2: successive technologies. Paragraph 3: the darkened auditorium and its effects. Paragraph 4: a qualification. {A}.'),
    it('lsat-rcs-23005', 4, 'function of a sentence', 'The statement that “It is hard to imagine the realistic drama of the late nineteenth century in a theatre lit by candles” serves primarily to',
      ['support the claim that changes in lighting and the new style of drama were closely connected', 'argue that realistic drama is the best kind of drama', 'show that candles were no longer made', 'prove that lighting alone caused realism', 'compare the Savoy with other theatres'],
      'The sentence ends the paragraph about how darkness enabled smaller gestures and glance-based scenes. It supports a close connection but does not claim sole causation, which the last paragraph denies. {A}. {D} overstates the claim.'),
    it('lsat-rcs-23006', 4, 'author’s view', 'The author’s view of the claim that lighting alone produced a new style of acting is best described as',
      ['it is too simple, because audiences and writers already wanted a more intimate drama', 'it is entirely correct', 'it has been proved by experiments', 'it is irrelevant to theatre history', 'it applies only to gas lighting'],
      'Paragraph 4 begins "It would nevertheless be too simple to say that lighting alone produced a new style of acting" and gives the reason. {A}.'),
    it('lsat-rcs-23007', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Developments in stage lighting made a quieter, more intimate style of acting possible, though lighting and changing tastes developed together rather than one causing the other.', 'Electric light was invented to make theatre safer.', 'Actors should always use broad gestures.', 'The limelight is the most important invention in theatre.', 'Audiences were quieter in the eighteenth century.'],
      'The passage traces how lighting enabled the new style and ends by saying the lamp and the stage changed together. {A}. {B} gives only one of the motives mentioned, and the limelight is only one development ({D}).'),
  ],
};
})();

// ---- sf-price-index ----
export const sf_price_index = (() => {
// LSAT RC passage (social science, structure and function): measuring changes in the cost of living. Original, written for fibub.
const it = rc('p2512');
return {
  group: 'p2512',
  passage: { title: 'Passage: how an index of prices is built', passage: `<p>When a government announces that prices rose by three per cent over the past year, the figure does not describe the price of any single thing. It is the change in a price index, which is built to answer a question that sounds simple: how much more does it cost this year to live as people lived last year? Pensions, wage agreements, rents and the interest on some government bonds are tied to the index in many countries, so that a small error in the figure moves large sums of money.</p>
<p>The method begins with a survey of households, which records what families spend their money on: rent, bread, bus fares, school supplies and much else. From this, statisticians assemble a “basket” of goods and services and give each item a weight in proportion to the share of the budget that families devote to it. Staff then collect prices for the items in the basket every month, and the index reports how the cost of the same basket has changed. A rise in the price of rent, which takes a large share of the budget, moves the index much more than an equal rise in the price of salt.</p>
<p>Three difficulties are well known. The first is substitution: if beef becomes expensive and shoppers switch to chicken, a fixed basket overstates the rise in the cost of living, because people have adapted. The second is new goods; a product that did not exist when the basket was drawn up, such as a smartphone, cannot be priced until it is added. The third is quality. If a computer costs the same as it did five years ago but is many times faster, the “same price” hides a real fall in what a buyer gets for the money, and statisticians must estimate how to adjust. Each of these problems is handled by methods that are published, debated and revised, but none can be removed entirely.</p>
<p>These difficulties do not make the index worthless, but they do show what kind of thing it is: an estimate with known limitations, not a reading from an instrument. They also show why there is no single answer to the question of how fast prices are rising. A retired couple who spend little on transport and a good deal on heating have a different basket from a student who rents a room and travels by bus, and when prices of different things rise at different speeds, their experiences of inflation differ. Several statistical agencies therefore publish variants of the index for groups such as pensioners and low-income households, along with the main figure, so that anyone can see which version best fits their own life.</p>` },
  items: [
    it('lsat-rcs-23008', 2, 'function of a paragraph', 'The primary function of the first paragraph is to',
      ['introduce the price index and explain why its accuracy matters', 'describe the survey method in detail', 'list the difficulties in measuring prices', 'argue that governments should not publish figures', 'recommend a new index'],
      'Paragraph 1 says what the figure is and that pensions, wages and bonds are tied to it, so errors move large sums. {A}. The method comes in paragraph 2 ({B}) and the difficulties in paragraph 3 ({C}).'),
    it('lsat-rcs-23009', 2, 'detail', 'According to the passage, the weight given to an item in the basket depends on',
      ['the share of the family budget that households spend on it', 'how expensive the item is in the shop', 'how recently the item was invented', 'whether the item is a food', 'how many shops sell it'],
      'Paragraph 2: items are weighted "in proportion to the share of the budget that families devote to it". {A}.'),
    it('lsat-rcs-23010', 3, 'function of a sentence', 'The author mentions a computer that costs the same as five years ago but is much faster primarily to',
      ['illustrate the difficulty of adjusting for changes in quality', 'argue that computers are too expensive', 'show that smartphones were once new', 'prove that prices never change', 'explain how households are surveyed'],
      'The author introduces the computer as the third difficulty, quality: "the same price" hides a real fall in what a buyer gets. {A}. The smartphone is the example for new goods ({C}).'),
    it('lsat-rcs-23011', 3, 'function of a sentence', 'The author’s example of beef and chicken serves to illustrate',
      ['how a fixed basket can overstate the rise in the cost of living when shoppers change what they buy', 'why meat is expensive', 'how new goods are added to the basket', 'why pensions are tied to the index', 'why salt has a small weight'],
      'The first difficulty, substitution, is explained with this example: a fixed basket overstates the rise because people have adapted. {A}.'),
    it('lsat-rcs-23012', 4, 'function of a paragraph', 'The fourth paragraph functions primarily to',
      ['draw a conclusion about the nature of the index and explain why more than one version is published', 'introduce a new method of survey', 'repeat the three difficulties without comment', 'argue that the index should be abolished', 'show that students are poorer than pensioners'],
      'The paragraph says the index is "an estimate with known limitations" and that different households have different experiences, hence variants. {A}. The difficulties are not abolished ({D}).'),
    it('lsat-rcs-23013', 4, 'structure', 'Which one of the following best describes the structure of the passage?',
      ['It introduces a measure, explains how it is built, describes its limits, and draws a conclusion about how to regard it.', 'It states a theory and tests it.', 'It compares two countries’ indices.', 'It narrates the history of money.', 'It states a problem and dismisses all solutions.'],
      'Paragraph 1: the measure and its importance. Paragraph 2: its construction. Paragraph 3: limits. Paragraph 4: a conclusion about its nature. {A}.'),
    it('lsat-rcs-23014', 5, 'application', 'A student who rents a room and buys no heating fuel finds that the published index rose by two per cent while rents rose by eight per cent. Which one of the following is most supported by the passage?',
      ['The student’s own cost of living may have risen faster than the headline index because rent takes a large share of the student’s budget.', 'The index has certainly been calculated incorrectly.', 'Rents are not included in any index.', 'The student’s experience cannot differ from that of any other household.', 'Statisticians publish only a single version of the index.'],
      'The index averages across households, with weights by budget shares; a household in which rent has a larger share than average will feel a rise in rents more strongly. The fourth paragraph says experiences differ. {A}. {B} does not follow, since the index is an average, and agencies publish variants ({E}).'),
  ],
};
})();

// ---- sf-gossip ----
export const sf_gossip = (() => {
// LSAT RC passage (social science, structure and function): what gossip is for. Original, written for fibub.
const it = rc('p2611');
return {
  group: 'p2611',
  passage: { title: 'Passage: what gossip is for', passage: `<p>Gossip has a poor name. Moralists in many cultures have condemned it as idle, malicious talk, and organisations often discourage it as a waste of time. Yet studies of everyday conversation, in which researchers recorded what people talked about when free to choose, find that a large share of it, perhaps two thirds in some samples, concerns other people who are not present: who is getting on with whom, who has been unreliable, who is in difficulty. Such a widespread habit invites the question of what it is for, since habits so common are seldom pointless.</p>
<p>One answer comes from the study of primates. Monkeys and apes maintain their alliances by grooming one another, an activity that takes time and can be done with only one animal at a time. In human groups of more than a few dozen, the argument runs, grooming of this kind would leave no time for anything else, and language took over the job. Talking lets a person keep up with several people at once and, more importantly, learn about the relations between people who are not in the room. On this view gossip is the human form of grooming, and its function is to maintain bonds.</p>
<p>A second explanation concerns enforcement. In groups where there is no police and no court, a person who cheats can be punished only if others know of the cheating, and gossip spreads that knowledge. In experiments in which participants played a sharing game, players who could pass remarks about one another were soon identified as selfish and received less in later rounds, and generosity increased. The threat of being talked about, it seems, restrains conduct nearly as well as a formal penalty, and in a small village or a small office it is often the only penalty there is.</p>
<p>Neither function makes gossip harmless. The channel that spreads a warning about a cheat can as easily spread an invented story, and unlike a formal accusation, a rumour gives its target no chance to reply. It is also unclear that the benefits are shared equally: a few people at the centre of a network hear more and have more influence over what is said. A fair assessment is that gossip is a tool, valuable in groups that depend on trust and dangerous when used to settle private quarrels. The reasonable policy for an organisation is not to forbid it, which is impossible, but to give members other ways to raise complaints so that rumour is not the only route.</p>` },
  items: [
    it('lsat-rcs-24001', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['raise the question of why gossip is so common despite its poor reputation', 'argue that gossip should be forbidden', 'describe the grooming of primates', 'report the results of a sharing game', 'recommend a policy for organisations'],
      '<p>The paragraph contrasts gossip’s bad name with its large share of everyday talk and ends "invites the question of what it is for". {A}. The other options belong to later paragraphs.</p>'),
    it('lsat-rcs-24002', 2, 'function', 'The author mentions the grooming of monkeys and apes primarily to',
      ['introduce an explanation in which gossip does for humans what grooming does for other primates', 'show that monkeys gossip', 'argue that language is unnecessary', 'prove that groups of dozens cannot exist', 'explain why gossip is condemned'],
      '<p>Grooming is the basis of the first explanation: "gossip is the human form of grooming, and its function is to maintain bonds". {A}.</p>'),
    it('lsat-rcs-24003', 3, 'function', 'The sharing-game experiments are mentioned primarily to',
      ['support the explanation that gossip helps enforce good conduct', 'show that people are always generous', 'prove that grooming and gossip are the same', 'argue that formal penalties are unnecessary in every group', 'illustrate how rumour harms its targets'],
      '<p>The experiments appear in the paragraph on enforcement and show that talk about players identified selfish players and raised generosity. {A}. The author says gossip works "nearly as well" as a formal penalty, not that penalties are never needed ({D}).</p>'),
    it('lsat-rcs-24004', 3, 'function of a paragraph', 'The fourth paragraph primarily serves to',
      ['qualify the two explanations by noting the risks of gossip and to recommend a policy', 'reject both explanations as false', 'introduce a third explanation', 'repeat the findings of the experiments', 'describe how gossip began'],
      '<p>The paragraph begins "Neither function makes gossip harmless", lists risks, and ends with a recommended policy. {A}. It does not reject the explanations ({B}).</p>'),
    it('lsat-rcs-24005', 4, 'structure', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzle is posed, two explanations are given in turn, and the author then notes their limits and draws a practical conclusion.', 'A theory is stated and then refuted by a single experiment.', 'Two rival theories are compared and one is selected.', 'A history of gossip is given in order of date.', 'A series of cases is described with no conclusion.'],
      '<p>Paragraph 1 poses the puzzle, paragraphs 2 and 3 give the bond-maintenance and enforcement explanations, and paragraph 4 gives limits and a policy. {A}. The explanations are not rivals, since the author accepts both as functions ({C}).</p>'),
    it('lsat-rcs-24006', 4, 'inference', 'The passage most strongly suggests that the author would expect an organisation that simply banned gossip, and offered no other way to raise complaints, to',
      ['fail to stop gossip and leave rumour as the only route for complaints', 'succeed in ending all rumour', 'improve the generosity of its members', 'become a group of more than a few dozen', 'replace gossip with grooming'],
      '<p>The author calls forbidding gossip "impossible" and says the remedy is to give members other ways to raise complaints "so that rumour is not the only route". {A}.</p>'),
    it('lsat-rcs-24007', 5, 'application', 'Which one of the following is the best example of the danger described in the fourth paragraph?',
      ['A colleague repeats an invented story that a co-worker pads expense claims, and the co-worker learns of it only months later when a promotion is refused.', 'Two friends discuss which neighbours will attend a party.', 'A player in a sharing game is known to be generous.', 'A group of monkeys grooms one another for an hour.', 'An organisation publishes a formal procedure for complaints.'],
      '<p>The danger is an invented story that spreads with no chance to reply, as with a rumour that "gives its target no chance to reply". {A}. {B} and {C} are harmless talk, and {E} is the remedy the author recommends.</p>'),
  ],
};
})();

// ---- sf-earthworms ----
export const sf_earthworms = (() => {
// LSAT RC passage (natural science, structure and function): earthworms, Darwin and invasive species. Original, written for fibub.
const it = rc('p2612');
return {
  group: 'p2612',
  passage: { title: 'Passage: the worm in the soil', passage: `<p>In 1881 Charles Darwin published his last book, which was not about evolution but about earthworms. He had worked on the subject for decades, keeping worms in pots on his study table and testing how they responded to light, to music and to the shape of leaves, and its central claim seemed to many readers almost comic: that the humble worm, by eating its way through soil, had moved more earth over the ages than any plough.</p>
<p>His evidence was patient rather than grand. He watched a stone laid on a field and measured how far it sank over the years as worms threw up fine castings around and beneath it. He weighed the castings gathered from a measured patch and estimated how much soil was brought to the surface across a hectare in a year, a figure of several tonnes. He examined the ruins of old Roman buildings, whose floors lay buried under earth although nobody had piled it there. In each case the same process was at work: worms swallow soil, extract what feeds them, and deposit the rest at the surface.</p>
<p>Modern research has largely confirmed his estimates and extended them. The channels worms dig let water drain into the ground, which reduces runoff, and carry air to roots. Their castings are richer in plant nutrients than the soil around them, and the leaf litter they pull down into their burrows is mixed with the mineral layers below far faster than it would be otherwise. Farmers have long known the result without knowing the cause: pasture that has been worked by worms is easier to dig and holds its water. In experiments in which worms were removed from soil, seedlings of many species grew less well than in soil with worms.</p>
<p>The same research has shown that the picture is not uniformly pleasant. In the forests of northern North America, where the last ice age removed the native earthworms, the species now present arrived with European settlers, in the soil around imported plants and in fishing bait. Where they invade, the thick layer of leaf litter on which the forest’s wildflowers, fungi and salamanders depend is consumed within a few years, leaving bare, compacted soil, and the seedlings of some trees decline. A creature that Darwin presented as a quiet benefactor of the land is, in the wrong place, a disturbance. Some forest managers now try to stop their spread by advising anglers not to discard unused bait. An animal’s role in an ecosystem, it seems, cannot be judged apart from where it lives.</p>` },
  items: [
    it('lsat-rcs-24008', 2, 'function of a paragraph', 'The first paragraph primarily serves to',
      ['introduce Darwin’s unexpected subject and the central claim of his book', 'describe the harm done by invasive worms', 'report modern experiments on seedlings', 'explain how worms digest soil', 'argue that Darwin’s earlier work was mistaken'],
      '<p>The paragraph names the book, its surprising subject and its claim that worms had moved more earth than any plough. {A}. The later options belong to paragraphs 3 and 4.</p>'),
    it('lsat-rcs-24009', 2, 'function', 'The author mentions the Roman ruins with floors buried under earth primarily to',
      ['give an example of evidence that worms bring soil to the surface over long periods', 'show that Romans built poorly', 'argue that nobody lived in the buildings', 'prove that worms live only in ruins', 'describe the weight of castings'],
      '<p>The ruins are one of Darwin’s three kinds of evidence, with floors buried "although nobody had piled it there". {A}.</p>'),
    it('lsat-rcs-24010', 3, 'function of a paragraph', 'The third paragraph primarily serves to',
      ['report that modern research supports Darwin’s view and adds to the benefits of worms', 'argue that Darwin’s estimates were far too high', 'describe the damage caused by worms in forests', 'introduce the author’s own experiment', 'compare worms with ploughs'],
      '<p>The paragraph begins "Modern research has largely confirmed his estimates and extended them" and goes on to the drainage, aeration, nutrients and mixing. {A}. The damage is described in paragraph 4 ({C}).</p>'),
    it('lsat-rcs-24011', 3, 'function', 'The experiments in which worms were removed from soil are mentioned primarily to',
      ['support the claim that worms benefit plant growth', 'show that seedlings prefer dry soil', 'argue that worms cause erosion', 'explain how the ice age removed worms', 'illustrate Darwin’s method'],
      '<p>The sentence reports that seedlings "grew less well" without worms, supporting the benefits just listed. {A}. They are modern experiments, not Darwin’s ({E}).</p>'),
    it('lsat-rcs-24012', 4, 'function of a paragraph', 'The fourth paragraph functions primarily to',
      ['complicate the favourable picture by showing that worms can harm ecosystems in places where they are not native', 'confirm that worms always help forests', 'summarise Darwin’s book', 'argue that no new species should ever be moved', 'show that salamanders eat worms'],
      '<p>The paragraph opens "the picture is not uniformly pleasant" and describes invasive worms consuming leaf litter. {A}. The author’s lesson is about where an animal lives, not a ban on moving species ({D}).</p>'),
    it('lsat-rcs-24013', 4, 'structure', 'Which one of the following best describes the organisation of the passage?',
      ['A surprising claim is presented, the evidence for it is described, modern work is reported as confirming it, and a complication is then introduced.', 'A theory is stated and then refuted.', 'A history of Darwin’s life is told in order of date.', 'Two rival experiments are compared.', 'A problem is described and a solution proposed.'],
      '<p>Paragraph 1 states the claim, paragraph 2 gives Darwin’s evidence, paragraph 3 reports confirming modern work, and paragraph 4 adds the complication of invasive worms. {A}.</p>'),
    it('lsat-rcs-24014', 5, 'inference', 'Which one of the following is most supported by the final sentence of the passage?',
      ['The same kind of worm might be a benefit in a pasture where it has long lived and a disturbance in a forest where it is newly arrived.', 'Worms should be removed from every pasture.', 'Worms are harmful everywhere.', 'Darwin’s estimates were wrong.', 'Salamanders benefit from worms in every forest.'],
      '<p>The sentence says a role "cannot be judged apart from where it lives", and the passage has shown worms helping soil in general but harming forests where they are invaders. {A}. {B} and {C} ignore the passage’s balance, and {E} contradicts paragraph 4.</p>'),
  ],
};
})();

// ---- sf-mangroves ----
export const sf_mangroves = (() => {
// LSAT RC passage (natural science, structure and function): mangroves. Original, written for fibub.
const it = rc('p2711');
return {
  group: 'p2711',
  passage: { title: 'Passage: trees that live in the tide', passage: `<p>Most trees die if their roots are flooded with salt water, yet mangroves make their living at the edge of tropical seas, standing in mud that is covered and uncovered by the tide twice a day. Their success is the result of a series of solutions to two problems that other trees cannot solve: how to keep out salt, and how to breathe in mud with no air in it.</p>
<p>Different mangrove species handle the salt in different ways. Some filter it at the roots, so that nearly all the salt in seawater is held back and only fresh water enters. Others let some salt in and then excrete it through glands on their leaves, where it dries into white crystals that can be tasted on a leaf. A third group stores salt in old leaves, which are then shed. For the second problem, many species send up from the mud breathing roots that stand like pencils or arch like knees, and the roots are pierced with small pores through which air enters when the tide is out. Their seedlings are equally unusual. The seed begins to grow while still on the parent tree, and the young plant drops as a long, heavy shoot that either sticks into the mud below or floats for weeks before settling elsewhere.</p>
<p>These adaptations have consequences beyond the trees. The tangle of roots slows moving water, so that silt settles and the mud builds up around it. Young fish and shrimp shelter in the roots from larger predators, which is why mangrove coasts are often described as nurseries for fisheries far offshore. Conservation groups have also stressed that mangroves protect coasts: a belt of trees reduces the height of waves, and coastal villages behind mangroves have often suffered less damage in storms.</p>
<p>This protective role is real but easily exaggerated. The reduction of wave height depends on the width and density of the belt, and a narrow strip does little against the long, high waves of a major tsunami or the surge of a very strong cyclone. The claim that mangroves "stop" such waves has been repeated more often than it has been tested. The reasonable claim is a more modest one: mangroves reduce the force of small and moderate waves, hold the shore in place, and provide a living that cannot be bought from a sea wall. To protect them for those reasons is sufficient, and it does not require inflated promises. A claim that is modest and true will survive the first disappointing storm; one that is large and false will not.</p>` },
  items: [
    it('lsat-rcs-25001', 2, 'function of a paragraph', 'The primary function of the second paragraph is to',
      ['describe the ways in which mangroves cope with salt and with mud that lacks air', 'argue that mangroves protect coasts', 'explain why mangroves are in danger', 'compare mangroves with sea walls', 'introduce the author’s main claim about conservation'],
      '<p>The first paragraph poses the two problems; the second describes the solutions (salt filtering, excretion, storage, breathing roots, floating seedlings). {A}. The protection argument belongs to paragraphs 3 and 4.</p>'),
    it('lsat-rcs-25002', 2, 'detail', 'According to the passage, some mangroves rid themselves of salt by',
      ['excreting it through glands on their leaves', 'drinking only salt water', 'burying it in the mud', 'shedding their roots', 'growing seeds on the tree'],
      '<p>The second paragraph says some species "excrete it through glands on their leaves, where it dries into white crystals". {A}.</p>'),
    it('lsat-rcs-25003', 3, 'function of a sentence', 'The author mentions seedlings that begin to grow while still on the parent tree primarily to',
      ['give a further example of a feature of mangroves that is unusual among trees', 'argue that mangroves cannot reproduce', 'show how salt is excreted', 'explain why roots stand like pencils', 'illustrate the danger of tsunamis'],
      '<p>The sentence is introduced with "equally unusual", so it adds another unusual feature. {A}.</p>'),
    it('lsat-rcs-25004', 3, 'structure', 'Which one of the following best describes the structure of the passage?',
      ['Two problems are posed, the trees’ solutions are described, wider effects are discussed, and a popular claim about those effects is qualified.', 'A theory is proposed and then confirmed by a series of experiments.', 'Two kinds of tree are compared and one is declared better.', 'A history of mangrove research is traced from its beginning.', 'A claim is stated and then defended against every objection.'],
      '<p>Paragraph 1 poses the problems, paragraph 2 gives the adaptations, paragraph 3 the wider effects, paragraph 4 qualifies the claim about protection. {A}.</p>'),
    it('lsat-rcs-25005', 4, 'function of a paragraph', 'The fourth paragraph functions primarily to',
      ['qualify a popular claim made in the third paragraph by showing its limits', 'reject the third paragraph entirely', 'introduce a new species of mangrove', 'restate the second paragraph', 'argue that mangroves should be cut down'],
      '<p>The fourth begins "This protective role is real but easily exaggerated" and goes on to set limits. {A}. It does not reject protection altogether; it calls for a more modest claim.</p>'),
    it('lsat-rcs-25006', 4, 'inference', 'The passage most strongly suggests that the author would regard which one of the following as the best reason for protecting mangroves?',
      ['They reduce the force of ordinary waves, hold the shore and shelter young fish.', 'They are certain to stop any tsunami.', 'They are the only trees that can live in the tide.', 'They are cheaper to plant than any other tree.', 'They produce salt crystals for sale.'],
      '<p>The final paragraph recommends protecting them "for those reasons": reducing small and moderate waves, holding the shore, and providing a living. The sheltering of young fish appears in the third paragraph. {A}. The passage warns against promises that mangroves stop a tsunami.</p>'),
    it('lsat-rcs-25007', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Mangroves have special adaptations to salt and mud, and their benefits to coasts are real but should be described modestly.', 'Mangroves protect coasts from every wave.', 'Salt crystals on leaves are the key to mangrove survival.', 'Mangrove seedlings float for weeks.', 'Conservation groups exaggerate everything.'],
      '<p>The passage describes the adaptations and the effects, then warns that the protection claim should be stated modestly. {A}. The other options are details or overstate the author’s warning.</p>')
  ],
};
})();

// ---- sf-archival-silence ----
export const sf_archival_silence = (() => {
// LSAT RC passage (humanities, structure and function): what archives leave out. Original, written for fibub.
const it = rc('p2712');
return {
  group: 'p2712',
  passage: { title: 'Passage: the people the records forgot', passage: `<p>An archive looks like a neutral store of the past, a room in which documents wait for the historian to read them. In fact every archive is a selection. Someone decided which papers to keep and which to throw away, and the decision followed the interests of those who kept the records: governments, churches, businesses and wealthy families. People who left little paper, such as itinerant labourers, servants and most women, appear in the record only on the few occasions on which they met an institution that wrote them down.</p>
<p>Consider the records of a market town in the eighteenth century. Its court registers record who was fined for selling short measures, and its tax lists record who owned a house. A woman who sold bread from a basket, owned no property and never quarrelled with an official would appear in none of them. Her absence from the page does not show that she did not exist, or that her work did not matter; it shows only that she did not cross the threshold at which the town’s clerks took notice. A historian who counts the bakers in the registers and concludes that the trade was small has mistaken the habits of the clerks for the facts of the town.</p>
<p>Historians have developed two responses. The first is to read the existing records "against the grain", using documents for purposes their authors never intended. A court case about a stolen loaf, written to prove a crime, can also show what a poor family ate and where they bought it. The second is to look for other kinds of evidence entirely: songs, recipes, objects dug from the ground, and spoken memory, which may preserve what the clerks ignored. Each response has its price. Reading against the grain depends on the records that survive, and so risks building a large picture from a few chance cases. Other sources are harder to date and to check.</p>
<p>The lesson is not that archives are worthless, nor that the past is beyond recovery. It is that a historian must ask, before asking what a record says, who made it and why, and what a record of this kind could never have said. A tax list cannot speak of friendship, and a court register, however full, cannot speak of what people did when they were not in trouble. That question does not remove the silences, but it keeps them from being read as evidence that nothing was there.</p>` },
  items: [
    it('lsat-rcs-25008', 2, 'function of a paragraph', 'The primary function of the first paragraph is to',
      ['state that archives are selections shaped by the interests of those who kept them', 'describe how a market town was governed', 'argue that archives should be destroyed', 'present two methods used by historians', 'give the author’s final advice to historians'],
      '<p>The first paragraph opens with the neutral-looking archive and then says "every archive is a selection". {A}. The two methods come in the third paragraph.</p>'),
    it('lsat-rcs-25009', 2, 'function of a sentence', 'The author mentions a woman who sold bread from a basket in order to',
      ['give an example of a person who would be missing from the town’s records', 'show that bread was the town’s chief trade', 'argue that tax lists are accurate', 'prove that she did not exist', 'show that clerks were careless'],
      '<p>She "would appear in none of them" (the court registers or tax lists), so she illustrates the claim about who is missing. {A}. The author says her absence does not show she did not exist.</p>'),
    it('lsat-rcs-25010', 3, 'structure', 'Which one of the following best describes the organisation of the passage?',
      ['A claim about archives is made and illustrated, two responses by historians are described with their costs, and a general lesson is drawn.', 'A theory is stated and then disproved by a single case.', 'Two archives are compared and the better one is chosen.', 'A series of historical events is given in order of date.', 'A problem is posed and shown to have no solution.'],
      '<p>Paragraph 1 makes the claim, paragraph 2 illustrates it with the market town, paragraph 3 gives two responses and their costs, paragraph 4 draws the lesson. {A}.</p>'),
    it('lsat-rcs-25011', 3, 'function of a sentence', 'The author’s statement that a historian who counts bakers in the registers "has mistaken the habits of the clerks for the facts of the town" serves primarily to',
      ['warn against treating the patterns of a record as the patterns of the world it records', 'argue that clerks were dishonest', 'show that bakers were rare', 'support the use of songs as evidence', 'explain how tax lists were made'],
      '<p>The sentence concludes the market-town example: the registers show what clerks noticed, not what the town contained. {A}.</p>'),
    it('lsat-rcs-25012', 4, 'function of a paragraph', 'The third paragraph functions primarily to',
      ['describe two ways of dealing with gaps in the records and note a limit of each', 'argue that historians should ignore archives', 'give a detailed history of one town', 'show that court cases are always accurate', 'introduce the claim that archives are selections'],
      '<p>The third paragraph describes reading against the grain and using other sources, and states the price of each. {A}. The selection claim comes in the first paragraph.</p>'),
    it('lsat-rcs-25013', 4, 'function of a sentence', 'The author mentions a court case about a stolen loaf primarily to',
      ['illustrate how a record made for one purpose can give evidence about something else', 'show that bread theft was common', 'argue that courts were unjust', 'give an example of an archive that was destroyed', 'show that poor families kept their own records'],
      '<p>The case was "written to prove a crime" but "can also show what a poor family ate", which is what reading against the grain means. {A}.</p>'),
    it('lsat-rcs-25014', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Archives are selections that leave out many people, so historians should ask who made a record and what it could not have said before using it as evidence.', 'Archives are worthless to historians.', 'Women never appear in any records.', 'Songs and recipes are better evidence than documents.', 'The past cannot be recovered.'],
      '<p>The final paragraph states the lesson: archives are not worthless and the past is not beyond recovery, but the historian must ask who made a record and what it could never have said. {A}.</p>')
  ],
};
})();

// ---- sf-sinkholes ----
export const sf_sinkholes = (() => {
// LSAT RC passage (natural science, structure and function): how sinkholes form. Original, written for fibub.
const it = rc('p2811');
return {
  group: 'p2811',
  passage: { title: 'Passage: the ground that gives way', passage: `<p>When a road in a quiet suburb suddenly drops into a hole large enough to swallow a car, news reports usually treat the event as a freak of nature. Geologists see it differently. A sinkhole is not a sudden event so much as the last stage of a slow one, and the places where sinkholes occur are well known. In Florida, central Europe and southern China, the ground beneath the soil is limestone, gypsum or salt, rock that slowly dissolves in water. Rainwater picks up carbon dioxide from the soil and becomes weakly acidic, and over thousands of years it enlarges cracks in the rock into passages and then into caves.</p>
<p>Two kinds of failure follow, and they differ in speed. In the first, the soil above a cavity is loose and sandy, and it trickles downward into the void as grains are carried away by water. The surface sags gradually, forming a shallow bowl over months or years, and the damage is usually modest. In the second, the soil is clay-rich and cohesive and can bridge a cavity like the roof of a tunnel. As the cavity grows below, the bridge looks unchanged from above, until it is too thin to bear its own weight and collapses without warning. These cover-collapse sinkholes are the dangerous ones, and the strength of the roof is exactly what hides the danger.</p>
<p>Human activity can tip the balance. Pumping groundwater lowers the water table, removing the support that water gave to the roof of a cavity, much as a balloon supports the thin skin of a bubble. A drought followed by a heavy storm can do the same, and so can a leaking water main, which carries soil away from below a street. Studies of sinkholes in several regions have found that many appeared within days of a sharp change in the level of groundwater.</p>
<p>It might seem that the lesson is to avoid building above soluble rock, but in some regions little else is available. Engineers therefore survey the ground with radar and by drilling before construction, fill known voids with grout and design foundations that can span a small hole. Householders in affected regions can also watch for warning signs, such as doors that jam, new cracks in walls or a slight dip in a lawn, and report them before the ground gives way. Such measures do not remove the hazard, but they turn an unpredictable event into a risk that can be managed, which is how most hazards of the natural world are met.</p>` },
  items: [
    it('lsat-rcs-26001', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Sinkholes are the end of slow processes in soluble rock, and although the hazard cannot be removed, it can be surveyed and managed.', 'Sinkholes are rare freaks of nature.', 'Limestone never dissolves.', 'Building above soluble rock is forbidden.', 'Groundwater should never be pumped.'],
      '<p>The passage opposes the freak-event view, explains the slow process, the two kinds of failure and human effects, and ends with management. {A}.</p>'),
    it('lsat-rcs-26002', 2, 'function', 'The author mentions carbon dioxide from the soil primarily to',
      ['explain how rainwater becomes acidic enough to dissolve rock', 'argue that soil is harmful to plants', 'show that sinkholes occur in cold regions only', 'describe how engineers fill voids', 'suggest that clay is soluble'],
      '<p>The sentence says rainwater "picks up carbon dioxide from the soil and becomes weakly acidic" and so enlarges cracks. {A}.</p>'),
    it('lsat-rcs-26003', 3, 'function', 'The second paragraph serves primarily to',
      ['distinguish two kinds of failure by speed and show why one is more dangerous', 'list regions where sinkholes occur', 'argue that sandy soil is the safest', 'describe how groundwater is pumped', 'show that sinkholes cannot be studied'],
      '<p>The second paragraph contrasts the gradual sag of sandy soil with the sudden cover collapse of cohesive soil, calling the latter dangerous. {A}.</p>'),
    it('lsat-rcs-26004', 3, 'function', 'The comparison to a balloon supporting the skin of a bubble serves primarily to',
      ['illustrate how groundwater helps hold up the roof of a cavity', 'show that sinkholes are filled with air', 'suggest that engineers use balloons', 'explain why rain is acidic', 'argue that bubbles are fragile'],
      '<p>The comparison follows the point that pumping removes "the support that water gave to the roof of a cavity". {A}.</p>'),
    it('lsat-rcs-26005', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A common view is rejected, a cause is explained, two kinds of failure are distinguished, human influences are described, and responses are discussed.', 'A theory is stated and then refuted by experiment.', 'Several regions are compared in turn.', 'A history of sinkholes is given from earliest records.', 'A problem is posed and left unanswered.'],
      '<p>Paragraph 1 rejects the freak view and explains dissolving rock, paragraph 2 distinguishes two failures, paragraph 3 describes human influences, and paragraph 4 discusses responses. {A}.</p>'),
    it('lsat-rcs-26006', 4, 'attitude', 'The last sentence of the passage serves primarily to',
      ['place the management of sinkhole risk alongside the way other natural hazards are handled', 'argue that sinkholes can be removed entirely', 'suggest that engineers have failed', 'introduce a new type of rock', 'retract the earlier claims'],
      '<p>The final sentence says that turning an unpredictable event into a managed risk "is how most hazards of the natural world are met". {A}. The author says that the measures do not remove the hazard.</p>'),
    it('lsat-rcs-26007', 5, 'inference', 'The passage most strongly supports which one of the following?',
      ['A clay-rich area with a large but unseen cavity may look safe from the surface until a collapse occurs.', 'A sandy area is more dangerous than a clay area.', 'A sinkhole never forms after a drought.', 'Leaking water mains reduce the risk of sinkholes.', 'Radar surveys have no value.'],
      '<p>The second paragraph says cover-collapse bridges "look unchanged from above" until they fail. {A}. The author calls the clay-type collapses the dangerous ones, and says leaks and drought can bring collapse.</p>')
  ],
};
})();

// ---- sf-jury-instructions ----
export const sf_jury_instructions = (() => {
// LSAT RC passage (law, structure and function): plain-language jury instructions. Original, written for fibub.
const it = rc('p2812');
return {
  group: 'p2812',
  passage: { title: 'Passage: telling a jury what the law is', passage: `<p>At the end of a trial, before the jury leaves the room to decide, the judge explains the law that it must apply. These directions, called jury instructions, are among the most carefully drafted texts in the legal system, since an error in them is one of the most common grounds of appeal. They tell the jury what the prosecution must prove, what the standard of proof is, how to treat different kinds of evidence and what the accused may say or not say. Their importance is easy to state: jurors are laypeople, and they will have no other source of guidance on the law.</p>
<p>For many years instructions were composed by judges, case by case, in language drawn from earlier decisions. The motive was caution. A phrase that had survived appeal could be repeated with some safety, while a new phrase might be challenged as an incorrect statement of law. The result was text that lawyers could defend but that jurors found hard to follow. Studies using mock juries found that a large share of jurors misunderstood such common terms as "reasonable doubt," "burden of proof" and "circumstantial evidence," and some believed that an accused person who did not testify must be hiding something, which is the opposite of what the instruction says.</p>
<p>Reformers responded by writing model instructions in plain language, tested on volunteers and revised until most understood them. These projects have been adopted in several jurisdictions. Defenders of the older style resist, arguing that plain language risks losing precision, and that an instruction altered from the wording approved by higher courts may invite an appeal. The risk is real, but the evidence suggests that it is smaller than it seems. Where plain-language instructions have been tested on appeal, courts have generally upheld them, and the number of retrials caused by confusion has fallen.</p>
<p>It would be wrong to expect plain language to cure every difficulty. Some legal ideas are hard in any wording, and a jury that hears a complex instruction once, read aloud at the end of a long trial, cannot be expected to remember all of it. Some courts now give jurors a written copy to take into the jury room, and a few allow instructions to be given at the start of the trial as well. Such steps are inexpensive and complement clearer wording, and together they make it more likely that a verdict rests on the law as the judge meant it.</p>` },
  items: [
    it('lsat-rcs-26008', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Jury instructions that jurors can understand matter greatly, and plain wording and written copies help, though they cannot cure every difficulty.', 'Jurors always understand the law.', 'Jury instructions should be abolished.', 'Judges should never explain the law.', 'Plain language always risks a retrial.'],
      '<p>The passage explains the importance of instructions, the problem with traditional wording, the reform and its limits. {A}.</p>'),
    it('lsat-rcs-26009', 2, 'function', 'The author mentions studies using mock juries primarily to',
      ['show that many jurors misunderstand the traditional wording of common terms', 'prove that the burden of proof is easy to understand', 'argue that judges draft instructions carelessly', 'suggest that mock juries are unreliable', 'describe how appeals are decided'],
      '<p>The studies found that "a large share of jurors misunderstood such common terms". {A}.</p>'),
    it('lsat-rcs-26010', 3, 'function', 'The second paragraph serves primarily to',
      ['explain why the traditional instructions were written as they were and why that is a problem', 'argue that jurors are not laypeople', 'describe how appeals are lost', 'show that cautious drafting is always best', 'introduce a new rule of evidence'],
      '<p>The paragraph gives the motive (caution) and the result (text jurors could not follow). {A}.</p>'),
    it('lsat-rcs-26011', 3, 'attitude', 'The author’s attitude toward the objection that plain language risks appeals is best described as',
      ['acknowledging that the risk is real while holding that the evidence shows it to be smaller than it seems', 'complete agreement', 'dismissal without argument', 'surprise that anyone raised it', 'fear of the result'],
      '<p>The author says "The risk is real, but the evidence suggests that it is smaller than it seems". {A}.</p>'),
    it('lsat-rcs-26012', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The role of instructions is described, a problem with their traditional form is shown, a reform and an objection to it are discussed, and the limits of the reform are noted.', 'Two systems of law are compared in detail.', 'A series of cases is summarised in date order.', 'A rule is stated and each exception is listed.', 'A reform is proposed and then rejected.'],
      '<p>Paragraph 1 describes the role, paragraph 2 the problem, paragraph 3 the reform and the objection, and paragraph 4 the limits. {A}.</p>'),
    it('lsat-rcs-26013', 4, 'function', 'The last paragraph serves primarily to',
      ['qualify the case for plain language by noting its limits and adding inexpensive supplements', 'reverse the author’s earlier support for reform', 'argue that jurors should never receive written copies', 'show that plain language has failed', 'introduce an unrelated topic'],
      '<p>The last paragraph says plain language will not cure everything and mentions written copies and early instructions as complements. {A}.</p>'),
    it('lsat-rcs-26014', 5, 'inference', 'The passage most strongly supports which one of the following?',
      ['A juror who believes that an accused person who stays silent must be hiding something has misunderstood the instruction.', 'Mock juries always understand every instruction.', 'Courts have never upheld a plain-language instruction.', 'Written copies make instructions less clear.', 'Retrials caused by confusion have increased.'],
      '<p>The second paragraph says some jurors held that belief, "which is the opposite of what the instruction says". {A}. The third paragraph says courts have generally upheld plain-language instructions and that retrials caused by confusion have fallen.</p>')
  ],
};
})();

// ---- sf-pottery-seriation ----
export const sf_pottery_seriation = (() => {
// LSAT RC passage (humanities, structure and function): ordering sites by pottery styles. Original, written for fibub.
const it = rc('p2911');
return {
  group: 'p2911',
  passage: { title: 'Passage: putting sites in order with broken pots', passage: `<p>Pottery is the archaeologist’s most common find. Fired clay does not rot, and a broken pot yields many fragments, so a single house can leave thousands of sherds. For a long time the main use of these fragments was to date a site: if a layer of earth held sherds in a certain style, the layer was assigned the date of the style. The method has an evident weakness, which is that styles had to be dated by something else first, usually a coin or a written record found with them, and most excavations had neither.</p>
<p>A solution was proposed in the early twentieth century by archaeologists working in the American Southwest and in Egypt, who noticed that pottery styles follow a pattern. A new style appears, gradually grows popular, then fades as another takes its place. If one counts the share of each style in a series of sites or layers, the shares rise and fall like waves, and the sites can be arranged in an order in which each style’s share rises smoothly and then falls. This arrangement, called seriation, gives a relative order of sites without any outside date. It rests on an assumption: that styles spread through a population at about the same pace, so that a difference between sites means a difference in time and not in wealth or place.</p>
<p>The assumption does not always hold, as critics soon pointed out. A style may be taken up in a capital years before it reaches villages, and a rich household may buy new styles while a poor one keeps using old ones. Seriation applied to sites from different regions or social classes can therefore put them in a false order. Archaeologists have responded by using it within a single region and class, and by combining it with other evidence, such as the layers in which sherds lie, which show which was laid down first.</p>
<p>The method has since been strengthened by newer techniques. Radiocarbon dating of material found with sherds now supplies absolute dates for key sites, and these anchor the relative sequence to the calendar. Chemical analysis of the clay allows a sherd to be traced to a particular source, showing which sherds were traded and which made locally, so that a style that spread by trade can be told from one that spread by imitation. Seriation is no longer the main means of dating that it once was, but it remains useful, because it supplies the order in which many sites must be arranged before outside dates can be applied.</p>` },
  items: [
    it('lsat-rcs-27001', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Seriation orders sites from changes in the share of pottery styles, has limits that archaeologists have learned to manage, and remains useful alongside newer techniques.', 'Pottery styles never change over time.', 'Coins are the only reliable way to date a site.', 'Seriation should be abandoned because it is always misleading.', 'Chemical analysis has made seriation unnecessary.'],
      '<p>The passage describes the method, its assumption and its limits, and says that it remains useful alongside radiocarbon and chemical analysis. {A}.</p>'),
    it('lsat-rcs-27002', 2, 'function', 'The author mentions coins and written records in the first paragraph primarily to',
      ['show what styles were usually dated by first, and why most excavations could not use this method', 'argue that pottery should be ignored', 'describe how seriation works', 'show that most sites had written records', 'explain how clay is analysed'],
      '<p>Styles "had to be dated by something else first, usually a coin or a written record", and most excavations had neither. That is the weakness of the method. {A}.</p>'),
    it('lsat-rcs-27003', 3, 'function', 'The second paragraph serves primarily to',
      ['explain how a regular pattern in the popularity of styles allows sites to be placed in order', 'prove that all pottery is from the same period', 'describe how sherds are made', 'argue that styles spread unevenly', 'introduce the use of radiocarbon dating'],
      '<p>The paragraph describes rising and falling shares of styles and says that arranging sites by them gives a relative order. {A}. Uneven spread is the subject of the third paragraph.</p>'),
    it('lsat-rcs-27004', 3, 'function', 'The author mentions a capital and villages, and rich and poor households, primarily to',
      ['give examples of situations in which the assumption of an even pace of spread fails', 'argue that capitals have better pottery', 'show that poor households make no pottery', 'explain why layers lie in order', 'describe how radiocarbon dating is calibrated'],
      '<p>These are cases where a style reaches different groups at different times, so differences between sites may not mean differences in date. {A}.</p>'),
    it('lsat-rcs-27005', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A common find and its early use are described, a method that improves on that use is explained, objections to the method and responses are given, and newer techniques that supplement it are discussed.', 'Two methods of dating are compared and one is rejected.', 'A history of pottery is given in date order.', 'A claim is made and each objection is refuted without qualification.', 'A rule is stated and applied to a single case.'],
      '<p>Paragraph 1 gives pottery and its early use, paragraph 2 the method, paragraph 3 the objections and responses, and paragraph 4 newer techniques. {A}.</p>'),
    it('lsat-rcs-27006', 4, 'function', 'The last paragraph serves primarily to',
      ['describe how newer techniques complement seriation and have given it a more modest role', 'reject the use of seriation altogether', 'reintroduce the dating of sites by coins', 'show that chemical analysis is unreliable', 'argue that sherds should not be traded'],
      '<p>The paragraph says that radiocarbon dates anchor the sequence, that chemical analysis separates trade from imitation, and that seriation remains useful but is no longer the main method. {A}.</p>'),
    it('lsat-rcs-27007', 5, 'inference', 'The passage most strongly supports which one of the following?',
      ['An order produced by combining the sherd shares of a wealthy quarter and a poor quarter of one town might mislead.', 'Seriation always gives exact calendar dates.', 'Styles spread at the same pace in every population.', 'Radiocarbon dating has made layers irrelevant.', 'Sherds cannot be traced to a source.'],
      '<p>The third paragraph warns that sites from different social classes may be put in a false order because wealthy households adopt new styles sooner. {A}. The passage says seriation gives only relative order.</p>')
  ],
};
})();

// ---- sf-inflation-expectations ----
export const sf_inflation_expectations = (() => {
// LSAT RC passage (social science, structure and function): inflation expectations. Original, written for fibub.
const it = rc('p2912');
return {
  group: 'p2912',
  passage: { title: 'Passage: prices that rise because we expect them to', passage: `<p>When prices rise by a few percent a year, most people barely notice. When they rise by ten percent, everyone does, and a great deal of everyday behaviour changes. Workers ask for larger raises, shops mark up goods in advance, and lenders demand higher interest. Economists call what people expect prices to do "inflation expectations", and a growing body of work suggests that these expectations matter as much as the actual rise in prices, because they shape the decisions that bring about the rise.</p>
<p>The mechanism is simple. A baker who expects flour and wages to cost five percent more next year will raise the price of bread today, so as not to be caught short. A union that expects prices to rise will ask for a raise to cover it. Each decision is reasonable on its own, yet together they make the expected rise happen: the prediction fulfils itself. A central bank that wants to hold inflation down therefore has two tasks. It must curb the demand that pushes prices up, by raising interest rates when necessary, and it must persuade people that it will keep inflation low, so that they do not build a rise into their prices and wages.</p>
<p>The second task is harder, because it depends on credibility, which cannot be commanded. A bank that has let inflation run high in the past will find its assurances not believed. Evidence of the importance of credibility comes from episodes in which inflation fell with surprisingly little unemployment: in those cases the central bank had announced its target firmly, and public expectations moved down before prices did. In others, where an announced target had been missed repeatedly, the same interest-rate rises caused deep recessions before inflation yielded. The comparison is imperfect, since the countries differed in many ways, but it points consistently in one direction.</p>
<p>Surveys of households add a complication. Expectations are not formed the way economists’ models assume. People tend to rely on the prices they see most often, such as petrol and groceries, and to ignore the prices of goods they rarely buy, so that expectations track the most visible prices more than the average. Younger people, who have never lived through high inflation, tend to expect less than older people who remember it. Central banks that wish to manage expectations must therefore study these habits and communicate in terms people use in daily life, instead of simply announcing a number. Whether such communication works as well as the theory promises is an open question, but it is hard to doubt that what people think will happen is part of what does.</p>` },
  items: [
    it('lsat-rcs-27008', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['What people expect prices to do helps to determine what they do, so central banks must influence expectations as well as demand, which requires credibility and an understanding of how households form their expectations.', 'Inflation is caused only by shortages of flour.', 'Central banks can control prices by announcing a number.', 'Younger people always expect more inflation than older people.', 'Interest rates have no effect on prices.'],
      '<p>The passage argues that expectations help to cause inflation, that banks need credibility to manage them, and that households form expectations in particular ways. {A}. The claim that interest rates have no effect on prices denies what the second paragraph says about rates.</p>'),
    it('lsat-rcs-27009', 2, 'function', 'The author describes the baker and the union primarily to',
      ['show how decisions that are each reasonable can together make an expected rise in prices happen', 'argue that bakers set prices unfairly', 'describe how central banks set interest rates', 'prove that wages never rise', 'compare two kinds of household'],
      '<p>The paragraph says each decision "is reasonable on its own, yet together they make the expected rise happen". {A}.</p>'),
    it('lsat-rcs-27010', 3, 'function', 'The third paragraph serves primarily to',
      ['explain why persuading people is the harder task for a central bank and to give evidence of the importance of credibility', 'argue that interest rates should never be raised', 'describe how prices are measured', 'show that unemployment is always low when inflation falls', 'introduce a complication about household surveys'],
      '<p>The paragraph opens by calling the second task harder and then gives episodes in which credibility mattered. {A}. The household surveys come in the fourth paragraph.</p>'),
    it('lsat-rcs-27011', 3, 'function', 'The author’s remark that the comparison of episodes is "imperfect" serves primarily to',
      ['concede a limitation of the evidence while maintaining that it points one way', 'reject the evidence as worthless', 'show that the countries were alike', 'suggest that credibility has no effect', 'introduce a new theory of prices'],
      '<p>The author notes that the countries "differed in many ways" but says the comparison "points consistently in one direction". {A}.</p>'),
    it('lsat-rcs-27012', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A phenomenon is introduced, the mechanism behind it is explained, evidence on how to manage it is given, and a complication is added.', 'Two theories are compared and one is rejected.', 'A history of inflation is given in date order.', 'A policy is proposed and each objection is answered.', 'A series of surveys is summarised without comment.'],
      '<p>Paragraph 1 introduces expectations, paragraph 2 explains the mechanism and the bank’s two tasks, paragraph 3 gives evidence about credibility, and paragraph 4 adds the complication from household surveys. {A}.</p>'),
    it('lsat-rcs-27013', 4, 'function', 'The final paragraph serves primarily to',
      ['complicate the earlier account by showing that households form expectations in ways that models do not assume, and to suggest what banks should do', 'repeat the evidence from the third paragraph', 'argue that central banks should stop communicating', 'prove that the theory has been confirmed', 'describe how interest rates are set'],
      '<p>The paragraph begins "Surveys of households add a complication", describes how people form expectations, and concludes that banks must study these habits. {A}.</p>'),
    it('lsat-rcs-27014', 5, 'inference', 'The passage most strongly supports which one of the following?',
      ['A central bank that has repeatedly missed its announced target would probably face higher costs in bringing down inflation than one with a record of meeting its target.', 'Interest-rate rises never cause a recession.', 'A bank can restore credibility at once by announcing a new target.', 'Household expectations always match the average rise in prices.', 'Older people always expect less inflation than younger people.'],
      '<p>The third paragraph says that where targets had been missed repeatedly, rate rises "caused deep recessions before inflation yielded", while firm announcers saw inflation fall with little unemployment. {A}. The passage says that credibility "cannot be commanded".</p>')
  ],
};
})();

// ---- sf-film-montage ----
export const sf_film_montage = (() => {
// LSAT RC passage (humanities, structure and function): film editing and the meaning of juxtaposition. Original, written for fibub.
const it = rc('p3005');
return {
  group: 'p3005',
  passage: { title: 'Passage: the meaning between two shots', passage: `<p>The earliest films were, in effect, recorded plays. A camera was fixed at the front of a staged scene, and the actors moved before it for as long as the reel lasted. Audiences had no reason to expect that cutting the film into pieces and rejoining them in a different order would do more than save time. It was a mechanical convenience, like trimming the end of a ribbon, and for a while it was treated as no more than that.</p>
<p>The discovery that joining two shots makes something that neither contains came gradually, and later it was dramatised in a classroom demonstration that has since been repeated in many film schools. A shot of a man’s impassive face is followed in turn by a shot of a bowl of soup, a child in a coffin and a woman reclining on a sofa. Viewers are said to report that the man looks hungry, grieving and amorous in turn, though his expression never changes. The demonstration is meant to show that the meaning of a shot depends on what is placed beside it, and that an editor can therefore shape a feeling that the actor never performed.</p>
<p>The demonstration deserves to be taken with some care. When researchers later tried to repeat it under controlled conditions, the results were mixed: some viewers did read emotion into the face as the story claimed, but many described the man as simply calm, and the effect was smaller than the legend suggests. It is possible that the original audiences were primed by the context and that the face was not quite as blank as the tellers remember. A critic who treats the demonstration as proof of a law of perception goes beyond what the evidence permits.</p>
<p>Yet the larger point does not depend on this single case. Every cut in a film asks the viewer to supply what is missing. When a character leaves a room in one shot and is seen in a street in the next, the audience supplies the journey, and no one thinks that a stretch of time has been lost. A scene can be built from fragments that were filmed weeks and miles apart, and viewers accept it as one place and one moment. This habit of filling gaps is how film tells stories at all. The classroom demonstration is therefore best seen as a vivid exaggeration of something ordinary: the viewer’s readiness to connect one image to the next, which editors rely on in every film they make.</p>` },
  items: [
    it('lsat-rcs-28001', 2, 'function', 'The author describes the earliest films in the first paragraph primarily in order to',
      ['show that cutting was at first treated as a mechanical convenience, as a background to the later discovery', 'prove that early films were better than later ones', 'argue that audiences disliked the first cinema', 'explain why actors moved in front of the camera', 'describe how plays are staged'],
      '<p>The first paragraph says cutting was "a mechanical convenience" and "no more than that", which sets up the discovery in the second paragraph. {A}.</p>'),
    it('lsat-rcs-28002', 2, 'function', 'The classroom demonstration of the man’s face is mentioned in order to',
      ['illustrate the claim that the meaning of a shot depends on the shots beside it', 'show that actors can change expression at will', 'prove that soup is more interesting than faces', 'argue that films should avoid close-ups', 'describe a trick used in plays'],
      '<p>The second paragraph says the demonstration "is meant to show that the meaning of a shot depends on what is placed beside it". {A}.</p>'),
    it('lsat-rcs-28003', 3, 'function', 'The third paragraph serves primarily to',
      ['qualify the demonstration by noting that attempts to repeat it gave mixed results', 'refute the claim that cutting can create meaning', 'repeat the evidence of the second paragraph', 'introduce a new film technique', 'describe the researchers’ methods in detail'],
      '<p>The third paragraph says results "were mixed" and the effect smaller than claimed, so the demonstration must be taken with care. {A}. It does not refute the larger point, which the fourth paragraph defends, so {B} is wrong.</p>'),
    it('lsat-rcs-28004', 3, 'attitude', 'The author’s attitude toward the claim that the demonstration proves a law of perception is best described as',
      ['cautious, since the evidence does not support so strong a claim', 'enthusiastic, because the effect is large', 'hostile, because the demonstration is a fraud', 'indifferent, because the demonstration is old', 'certain that it is false in every respect'],
      '<p>The author says such a critic "goes beyond what the evidence permits". {A}. The author does not say the effect is absent or fraudulent, only smaller than claimed.</p>'),
    it('lsat-rcs-28005', 4, 'function', 'The author mentions a character who leaves a room and is then seen in a street primarily to',
      ['give an everyday example of viewers supplying what is missing between shots', 'show that characters usually leave rooms', 'argue that scenes should be filmed in order', 'prove that the demonstration succeeded', 'describe a fault in early films'],
      '<p>The fourth paragraph uses the example to show that "the audience supplies the journey". {A}.</p>'),
    it('lsat-rcs-28006', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An older view is described, a famous demonstration is presented and then qualified, and a more general point that does not rely on it is defended.', 'A theory is stated, tested and abandoned.', 'Three techniques of film editing are described in order of date.', 'Two critics’ views are compared and one is preferred.', 'A question is posed and left unanswered.'],
      '<p>Paragraph 1 describes the early view, paragraph 2 presents the demonstration, paragraph 3 qualifies it, and paragraph 4 defends the larger point. {A}.</p>'),
    it('lsat-rcs-28007', 5, 'application', 'Which one of the following claims about the demonstration is the passage most clearly committed to?',
      ['It exaggerates something real: that viewers connect one image to the next.', 'It proves that viewers always read emotion into a blank face.', 'It shows that editing is the least important art in film.', 'It was never repeated in film schools.', 'It disproves the idea that cutting creates meaning.'],
      '<p>The last paragraph calls the demonstration "a vivid exaggeration of something ordinary". {A}. The passage calls the results mixed, not nil, so {E} goes too far.</p>')
  ],
};
})();

// ---- sf-cyclone-spin ----
export const sf_cyclone_spin = (() => {
// LSAT RC passage (natural science, structure and function): why storms spin and drains do not (the Coriolis effect). Original, written for fibub.
const it = rc('p3010');
return {
  group: 'p3010',
  passage: { title: 'Passage: which way a storm turns', passage: `<p>Many people have heard that water leaves a sink in one direction in the northern half of the world and in the opposite direction in the southern half, and that the cause is the turning of the Earth. The claim is repeated on holiday leaflets and in school playgrounds, and there are travellers who have been shown a demonstration at the equator in which a basin of water is said to drain in one direction on one side of a line and the opposite on the other. It is, however, false, and the way in which it is false helps to explain a true statement about the world’s storms.</p>
<p>The true statement concerns the large, rotating storms that form over warm oceans, which turn anticlockwise in the northern hemisphere and clockwise in the southern. The cause is a consequence of the Earth’s spin. A mass of air moving over the surface does not travel in a straight line relative to the ground beneath it, because the ground itself is turning; seen from the surface, the air appears to be deflected, to the right in the north and to the left in the south. In a storm, air is drawn inwards toward a region of low pressure at the centre. As it flows inward, it is deflected sideways, and the inflow becomes a circulation. In the north, where the deflection is to the right, the circulation is anticlockwise.</p>
<p>The same reasoning shows why a sink is a different matter. The deflection is very weak: it depends on the speed of the moving fluid and becomes appreciable only over distances of hundreds of kilometres and times of many hours. Water draining from a basin travels a few centimetres in a few seconds, and the weak deflection is swamped by the shape of the basin, the way it was filled and the slightest residual swirl. In carefully prepared experiments, with a large, symmetrical tank left to settle for a day, a drain does turn in the direction that the Earth’s spin predicts. In an ordinary bathroom, however, the direction is whatever the water happened to be doing when the plug was pulled.</p>
<p>The deflection also vanishes at the equator, and this too is confirmed by the storms. Rotating storms almost never form within a few degrees of the equator, because there is too little deflection to organise inflowing air into a spiral. A storm is therefore not a bathtub drain at large scale. It is the place where the effect is large enough, in both distance and time, to overcome everything else.</p>` },
  items: [
    it('lsat-rcs-28008', 2, 'function', 'The author mentions holiday leaflets and demonstrations at the equator primarily to',
      ['show how widespread the false claim about sinks has become', 'prove that sinks drain in different directions', 'describe the training of travellers', 'argue that storms do not rotate', 'explain how a basin is filled'],
      '<p>The first paragraph says the claim is repeated on leaflets and in playgrounds, and then calls it "false". {A}.</p>'),
    it('lsat-rcs-28009', 2, 'function', 'The second paragraph serves primarily to',
      ['explain why large storms turn in opposite directions in the two hemispheres', 'prove that water drains in a fixed direction', 'describe the formation of oceans', 'argue that the claim in the first paragraph is true', 'compare tanks with bathrooms'],
      '<p>The second paragraph says storms turn anticlockwise in the north and clockwise in the south and explains the deflection that causes it. {A}.</p>'),
    it('lsat-rcs-28010', 3, 'function', 'The author mentions an experiment with a large, symmetrical tank left to settle for a day primarily to',
      ['show that the effect on a drain is real but can be seen only when other influences are removed', 'prove that sinks always drain anticlockwise', 'argue that tanks are better than basins', 'describe the formation of storms', 'suggest that the effect does not exist'],
      '<p>The third paragraph says in such experiments "a drain does turn in the direction that the Earth’s spin predicts", while in an ordinary bathroom other influences swamp the effect. {A}.</p>'),
    it('lsat-rcs-28011', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A popular claim is shown to be false, the true phenomenon it is confused with is explained, the reason for the difference is given, and a further consequence is noted.', 'A theory is stated and then supported by three experiments.', 'A history of storms is followed by a prediction.', 'Two explanations of storms are compared and one is rejected.', 'A problem is posed and left unresolved.'],
      '<p>Paragraph 1 introduces and rejects the sink claim, paragraph 2 explains storms, paragraph 3 explains why a sink is different, paragraph 4 adds the equator. {A}.</p>'),
    it('lsat-rcs-28012', 4, 'function', 'The final paragraph serves primarily to',
      ['offer further support for the explanation by pointing to where storms do not form', 'introduce a new topic unrelated to storms', 'refute the explanation of the second paragraph', 'describe how to build a storm model', 'summarise the history of the claim'],
      '<p>The final paragraph says the deflection vanishes at the equator and that storms almost never form there, which "is confirmed by the storms". {A}.</p>'),
    it('lsat-rcs-28013', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['A system that moves quickly over a long distance is more likely to show the effect of the Earth’s spin than one that moves slowly over a short distance.', 'The Earth’s spin has no effect on any fluid.', 'The direction of a sink’s drain is always determined by the hemisphere.', 'Storms form most easily at the equator.', 'Deflection is stronger over short times than over long times.'],
      '<p>The third paragraph says deflection depends on speed and becomes appreciable only over hundreds of kilometres and many hours. {A}. {E} reverses that.</p>'),
    it('lsat-rcs-28014', 5, 'application', 'Which one of the following observations would the author’s explanation most clearly lead one to expect?',
      ['A rotating storm forming over warm water at a latitude of twenty degrees south would turn clockwise.', 'A storm forming at the equator would turn anticlockwise.', 'A bathroom basin in the south would always drain clockwise.', 'A storm in the north would turn clockwise.', 'A large tank would drain in a random direction after a day of settling.'],
      '<p>In the southern hemisphere deflection is to the left, so inflow becomes a clockwise circulation, and twenty degrees from the equator is far enough for storms to form. {A}. {B} is ruled out because storms almost never form at the equator, {C} by the sink argument, and {E} by the tank experiment.</p>')
  ],
};
})();

// ---- ss-gold-standard ----
export const ss_gold_standard = (() => {
// LSAT RC passage (social science, structure and function): the gold standard and automatic adjustment. Original, written for fibub.
const it = rc('p3111');
return {
  group: 'p3111',
  passage: { title: 'Passage: the tidy theory of the gold standard', passage: `<p>Under a gold standard, a country promises to exchange its paper money for a fixed weight of gold, and the countries that follow the rule have, in effect, a common currency. Economists of the nineteenth century admired this system for a reason that has little to do with the metal itself: it was said to correct itself. Suppose that a country buys more from abroad than it sells. Gold flows out to pay the bill, the money supply shrinks, prices fall, and the country’s goods become cheaper for foreigners. Exports rise, imports fall, and the gold flows back. No official has to decide anything; the imbalance is cured by the system.</p>
<p>The theory was elegant enough to be taught for generations, and it was believed with a conviction that its evidence did not support. Historians who have examined the years of the classical gold standard, from the 1870s to 1914, find that the adjustment seldom worked in the way described. Prices did not move in step with gold flows, and in many cases the flows were small compared with the changes that were supposed to follow from them. What kept the system together was something the theory left out: central banks. When gold began to leave, a bank raised the interest rate it charged, which drew funds from abroad and made the outflow stop without waiting for prices to fall.</p>
<p>This correction might seem to rescue the theory in a modified form, for the banks were, after all, acting in the spirit of the rules. But their behaviour depended on a condition that was not guaranteed. The banks acted together, and each was willing to bear the pain of high interest rates because the others did the same and because the public believed that the gold promise would be kept. The system worked, in short, because of a shared confidence that it would continue to work.</p>
<p>The importance of this lesson became clear in the 1930s. When countries met a deep depression, some chose to defend gold by cutting spending and raising rates at a moment when a different policy would have helped the economy. The countries that abandoned the standard earliest recovered earliest. The self-correcting machine of the textbook had proved to be a habit of cooperation, and when cooperation failed, the machine failed with it. The point is not that the gold standard was a bad system. It is that its admirers had given the credit for its success to an automatic mechanism when the real source was human agreement.</p>` },
  items: [
    it('lsat-rcs-29001', 2, 'function', 'The first paragraph primarily serves to',
      ['describe a theory of how the gold standard was supposed to correct imbalances automatically', 'argue that the gold standard was a bad system', 'give an account of the depression of the 1930s', 'show that central banks controlled gold flows', 'compare gold with other metals'],
      '<p>The first paragraph sets out the self-correcting theory in four steps. {A}. The central banks and the depression appear in later paragraphs.</p>'),
    it('lsat-rcs-29002', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['The gold standard’s success was due less to an automatic mechanism than to cooperation among central banks and shared confidence.', 'The gold standard should be restored.', 'Prices always moved in step with gold flows.', 'The countries that abandoned gold in the 1930s recovered last.', 'Central banks always acted against the interests of their countries.'],
      '<p>The last paragraph states that the credit was given to an automatic mechanism when “the real source was human agreement”. {A}. The passage says that countries that abandoned gold earliest recovered earliest, which is the reverse of the claim that they recovered last.</p>'),
    it('lsat-rcs-29003', 3, 'function', 'The author mentions that “prices did not move in step with gold flows” primarily in order to',
      ['provide evidence that the historical record does not match the theory', 'show that gold was valuable', 'argue that banks were dishonest', 'explain why imports fell', 'prove that the theory was correct'],
      '<p>The sentence is part of the historians’ finding that adjustment “seldom worked in the way described”. {A}.</p>'),
    it('lsat-rcs-29004', 3, 'function', 'The third paragraph primarily serves to',
      ['show that the central banks’ role depended on a condition, shared confidence, that the theory did not guarantee', 'argue that interest rates should always be high', 'restore the original theory without change', 'describe the effect of depression on trade', 'explain how gold is mined'],
      '<p>The paragraph begins by granting that the correction “might seem to rescue the theory” and then says the banks’ behaviour “depended on a condition that was not guaranteed”. {A}.</p>'),
    it('lsat-rcs-29005', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A theory is described, evidence against it is presented, an apparent rescue is examined and found to rest on something outside the theory, and a later episode is used to draw a lesson.', 'A problem is stated, three solutions are compared, and one is chosen.', 'A series of historical events is listed in order without comment.', 'A definition is given and illustrated with examples.', 'Two economists’ views are described and the author sides with one.'],
      '<p>Paragraph 1 states the theory, paragraph 2 gives the historians’ contrary evidence, paragraph 3 examines the correction, and paragraph 4 draws the lesson from the 1930s. {A}.</p>'),
    it('lsat-rcs-29006', 4, 'function', 'The author’s reference to the countries that abandoned the standard earliest is intended primarily to',
      ['illustrate what happened when cooperation failed and a country could no longer afford to defend gold', 'show that gold is worthless', 'argue that central banks should be abolished', 'prove that the classical gold standard was never used', 'explain why prices rose before 1914'],
      '<p>The author says that when cooperation failed, “the machine failed with it”, and points to the early leavers as the ones that recovered earliest. {A}.</p>'),
    it('lsat-rcs-29007', 5, 'application', 'Which one of the following situations is most analogous to the way the author says the gold standard really worked?',
      ['A shared water supply stays fair because every household keeps within its limit, trusting that the others will do the same, though a rule says that a meter will cut off any household that uses too much', 'A river stays at a steady level because a dam of fixed size releases the same amount of water each day', 'A clock keeps the time because its spring unwinds at a steady rate', 'A thermostat keeps a room warm by switching a heater on and off', 'A road stays clear because a machine sweeps it every hour'],
      '<p>The author says the system worked because of shared confidence and cooperation, while the theory credited an automatic mechanism. {A} has a formal automatic mechanism, but the real source is mutual trust. The other four are cases of genuine automatic devices.</p>')
  ],
};
})();

// ---- ss-light-pollution ----
export const ss_light_pollution = (() => {
// LSAT RC passage (natural science, structure and function): artificial light at night. Original, written for fibub.
const it = rc('p3112');
return {
  group: 'p3112',
  passage: { title: 'Passage: the cost of a bright night', passage: `<p>For most of human history, the night sky was the common property of everyone who looked up. Today, a child born in a large city may never see the Milky Way. Astronomers were the first to complain, since the glow of streetlights, shop windows and car parks scatters in the air above a city and washes out faint objects, and observatories have been moved to remote mountains to escape it. But astronomy turned out to be the least of the matter. In the last twenty years, biologists have found that artificial light at night affects a long list of living things.</p>
<p>The evidence is varied. Moths that circle a lamp until they are exhausted, or are eaten, are an old story, but studies suggest that the loss of insects around lamps is large enough to affect the animals that feed on them. Young sea turtles that hatch on a beach orient toward the brightest horizon, which should be the sea, and crawl instead toward a road. Migrating birds, which navigate partly by starlight, are drawn to lit towers in cloud and fog, and thousands may strike a single building in a night. Even the flowering of some plants and the singing of birds have been shown to shift in lit areas, so that birds may begin their dawn chorus too early in the year.</p>
<p>An obvious objection is that light protects people. Lit streets help to prevent accidents and, in the popular view, crime. The research on crime is less clear than the popular view: several studies have found that brighter streets do not reduce it, and the claim is surprisingly hard to establish. Whatever the answer, a lit crossing is not the same thing as a lit billboard. The part of the objection about accidents carries more weight, and nobody should wish to see crossings and stairs left dark.</p>
<p>The answer to the objection, however, is not that the lights should be turned off. Much of the light that a city produces goes where nobody needs it, into the sky or onto the faces of bedrooms. Fixtures that direct light downward, bulbs of a warmer colour, dimming after midnight and timers on lights for car parks can all keep the benefits of lighting while removing a large share of the harm. Some cities have already tried them. These measures cost little compared with the energy they save. Light pollution is unusual among environmental problems in that most of the cure is simply to stop wasting something.</p>` },
  items: [
    it('lsat-rcs-29008', 2, 'function', 'The first paragraph primarily serves to',
      ['introduce the problem of artificial light at night and indicate that its effects extend beyond astronomy', 'argue that observatories should be closed', 'describe how sea turtles find the sea', 'show that streetlights prevent accidents', 'explain why the Milky Way is bright'],
      '<p>The paragraph begins with the loss of the night sky and the astronomers’ complaint, then says “astronomy turned out to be the least of the matter”. {A}.</p>'),
    it('lsat-rcs-29009', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Artificial light at night harms many living things, and most of the harm can be removed by directing and limiting light rather than abandoning it.', 'Streetlights should be turned off in every city.', 'Light pollution affects only astronomers.', 'Lit streets reduce crime in all cases.', 'Sea turtles are the only animals harmed by lights.'],
      '<p>The author lays out the harm in paragraph 2, takes up an objection in paragraph 3, and concludes in paragraph 4 that lights need not be turned off. {A}.</p>'),
    it('lsat-rcs-29010', 3, 'function', 'The author’s discussion of sea turtles and migrating birds primarily serves to',
      ['give examples of living things that are affected by artificial light', 'argue that lit towers should be removed', 'show that animals can navigate only by starlight', 'explain how observatories are built', 'compare the habits of turtles and birds'],
      '<p>The second paragraph says the evidence is “varied” and lists several animals. {A}.</p>'),
    it('lsat-rcs-29011', 3, 'function', 'The third paragraph primarily serves to',
      ['consider an objection to the author’s concern and grant its stronger part while questioning the weaker', 'introduce a new kind of animal harmed by light', 'argue that lights cause accidents', 'summarise the case against light', 'describe measures that reduce light'],
      '<p>The paragraph takes the objection that light protects people, finds the claim about crime weak and the one about accidents stronger. {A}.</p>'),
    it('lsat-rcs-29012', 4, 'function', 'The author’s statement that “nobody should wish to see crossings and stairs left dark” primarily serves to',
      ['concede that the safety objection has real force, in preparation for a response that keeps lighting where it is needed', 'argue that all lights should be switched off', 'show that crime is unaffected by light', 'prove that light has no effect on animals', 'explain why bulbs differ in colour'],
      '<p>The author concedes the safety point, and paragraph 4 then answers that lighting need not be abandoned. {A}.</p>'),
    it('lsat-rcs-29013', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is introduced, evidence of its effects is given, an objection is considered, and measures that meet the objection are proposed.', 'A hypothesis is stated, tested and rejected.', 'Two views of lighting are compared and the author declines to choose.', 'A history of lighting is followed by a prediction.', 'A rule is described and then illustrated with cases from law.'],
      '<p>Paragraph 1 introduces the problem, paragraph 2 gives evidence, paragraph 3 raises the safety objection, and paragraph 4 proposes measures. {A}.</p>'),
    it('lsat-rcs-29014', 5, 'application', 'Which one of the following measures would best illustrate the kind of solution that the final paragraph recommends?',
      ['Replacing car-park lamps with shielded, warm-coloured fixtures that point down and dim after the last shift ends', 'Removing all lamps from the streets of a village', 'Painting observatories in dark colours', 'Building higher towers to display bright lights', 'Moving sea turtles to a different beach'],
      '<p>The author recommends directed, warm, dimmed and timed lighting that keeps benefits while removing waste. {A}. Removing all lamps is the response the author rejects, and the other options do not address light.</p>')
  ],
};
})();

// ---- ss-tale-types ----
export const ss_tale_types = (() => {
// LSAT RC passage (humanities, structure and function): folktale classification. Original, written for fibub.
const it = rc('p3211');
return {
  group: 'p3211',
  passage: { title: 'Passage: sorting the stories that everyone knows', passage: `<p>A collector who gathers folktales from many regions soon meets a puzzle: stories from villages thousands of kilometres apart sometimes tell nearly the same plot. A youngest son sets out to seek a cure for a sick father, meets a stranger who asks him for food, and succeeds where his elder brothers failed because he alone was kind. In one country the cure is a bird’s feather, in another a spring of water, and in a third a golden apple. Early students of the subject, who were struck by such resemblances, wished to find order in them, and by the early twentieth century scholars had produced catalogues in which each plot was given a number and a short summary, with the places where it had been recorded listed beneath.</p>
<p>The catalogues were an achievement, and they remain in use. A researcher who finds an unfamiliar tale in a village archive can look up its type, find versions from elsewhere and see at once which details are shared and which are local. They also made possible a debate about origins. Some scholars argued that a plot had been invented once and carried from place to place by travellers, soldiers and traders, so that its versions form a family with a single ancestor. Others argued that similar situations in human life, such as rivalry between brothers, might produce similar stories independently.</p>
<p>The catalogues have limits, however, and the limits arise from their method. To assign a tale to a type, a cataloguer must decide which of its features count and which can be set aside. A cataloguer who takes the plot as the essential element will group together tales that are told for different reasons, and will separate tales that a village would regard as the same. A story about the kind youngest son may be told to children as a lesson, to adults as a joke on an elder brother, or at a funeral as a comfort. The catalogue records the plot and notes nothing of the occasion. The tale that sounds the same in the index may do quite different work on different days.</p>
<p>Recent folklorists have therefore added to the catalogues a new kind of study, which pays attention to who told the story, to whom, and on what occasion. They do not reject the older work; without the catalogues they would not know which stories to compare. But they insist that a tale is an event as well as a text, and that to treat it only as a plot is to know what was said without knowing what it meant.</p>` },
  items: [
    it('lsat-rcs-30001', 2, 'function', 'The first paragraph primarily serves to',
      ['introduce the puzzle of similar plots in distant places and the cataloguing that scholars devised in response', 'argue that tales from different countries are identical', 'criticise the methods of the early scholars', 'describe the occasions on which tales were told', 'trace the origin of the golden apple'],
      '<p>The paragraph poses the puzzle of resemblance and says that scholars responded with numbered catalogues. {A}. The criticism comes only in the third paragraph.</p>'),
    it('lsat-rcs-30002', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Catalogues of tale types are valuable but record only plots, so recent folklorists add attention to the occasion on which a tale was told.', 'Catalogues of tale types are useless.', 'Every folktale was invented in a single place.', 'The kind youngest son appears only in one region.', 'Folktales are told only at funerals.'],
      '<p>The second paragraph praises the catalogues, the third states their limit and the fourth describes the new approach. {A}. The author says the catalogues remain in use.</p>'),
    it('lsat-rcs-30003', 3, 'function', 'The author mentions that the cure in the story may be a feather, a spring or an apple primarily in order to',
      ['show how a plot stays constant while some details change from place to place', 'argue that each country invented a different story', 'prove that the youngest son was always kind', 'explain why the elder brothers failed', 'suggest that the story was told only to children'],
      '<p>The example shows variation in detail within one plot, which is what the catalogues record. {A}. The author says the stories tell “nearly the same plot”.</p>'),
    it('lsat-rcs-30004', 3, 'function', 'The second paragraph’s discussion of the origin of plots serves primarily to',
      ['show that the catalogues made a debate about origins possible', 'prove that a plot was invented once', 'argue that rivalry between brothers is uncommon', 'criticise the use of catalogues', 'describe how tales are told at funerals'],
      '<p>The paragraph says the catalogues “made possible a debate about origins” and then sets out two sides without choosing between them. {A}.</p>'),
    it('lsat-rcs-30005', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzle is introduced, a response to it is described and praised, a limit of the response is explained, and a newer approach that supplements it is introduced.', 'A theory is stated and then refuted by a series of examples.', 'Two scholars’ views are compared and one is shown to be correct.', 'A history of folktales is told in order, from the earliest to the latest.', 'A definition of a tale is given and then illustrated with a single case.'],
      '<p>Paragraph 1 poses the puzzle, paragraph 2 describes the catalogues, paragraph 3 gives their limits and paragraph 4 describes the recent approach. {A}. The passage does not refute the catalogues.</p>'),
    it('lsat-rcs-30006', 4, 'function', 'The author’s reference to a story told at a funeral serves primarily to',
      ['illustrate that the same plot may do different work depending on the occasion', 'show that funerals are the main occasion for telling tales', 'argue that tales told at funerals are different plots from those told to children', 'explain how a cataloguer chooses a type', 'prove that the origin of the tale is the funeral'],
      '<p>The funeral, the joke and the lesson are three occasions for one plot. {A}. The author says the plot is the same, not different.</p>'),
    it('lsat-rcs-30007', 5, 'application', 'Which one of the following research projects would best exemplify the newer kind of study described in the last paragraph?',
      ['A study of how one village’s storytellers told the same plot differently to children at bedtime and to adults at a wedding, and why', 'A catalogue that gives a new number to each plot in a region', 'A map showing where a plot was recorded and in what year', 'A comparison of the summaries of two tale types from different countries', 'A list of all the objects that appear in a plot'],
      '<p>The newer approach attends to “who told the story, to whom, and on what occasion”. {A} does exactly that. The other options are further work on plots as texts, which is the older approach.</p>')
  ],
};
})();

// ---- ss-dinosaur-growth ----
export const ss_dinosaur_growth = (() => {
// LSAT RC passage (natural science, structure and function): reading growth from fossil bone. Original, written for fibub.
const it = rc('p3212');
return {
  group: 'p3212',
  passage: { title: 'Passage: how fast did a dinosaur grow up?', passage: `<p>Nobody has watched a dinosaur grow, and for most of the history of the science its life was reconstructed from its skeleton and from comparison with living animals. A great deal could be said about how large a creature was and how it stood, but the question of how fast it matured seemed beyond reach. Some scientists supposed that a giant reptile took as long as a crocodile to reach full size, which would mean decades; others suggested that these animals grew rapidly, in the way that a bird does.</p>
<p>The question has been opened by the study of bone. A thin slice of fossil bone, examined under a microscope, shows a pattern of rings, as does a slice of a tree. Many animals lay down bone in a regular rhythm, with a dense line in each season of slow growth. Counting the lines gives the animal’s age at death, and measuring the gaps between them shows how quickly it was growing at each stage. The first results from this method suggested that some of the large plant-eating dinosaurs reached adult size in about twenty years, far faster than any living reptile of comparable size would, and more like a large mammal or bird.</p>
<p>Later work has qualified these results. As an animal ages, its bones are rebuilt from the inside, and the earliest rings can be erased as old bone is replaced by new. A scientist who counts only the rings that remain may underestimate the age of an old animal, and so overestimate how rapidly it grew. Researchers have found ways to correct for this, such as comparing bones from several animals of different ages to see how the missing rings might be estimated. They have also looked at the texture of the bone, which in fast-growing animals contains many channels for blood vessels, and have found this texture in many dinosaurs.</p>
<p>The picture that has emerged is not a single answer but a range. Some dinosaurs appear to have grown quickly, and some more slowly, and at different rates at different stages of life, with fast growth in youth and slower growth after maturity. The rings do not tell us everything, and the estimates remain open to revision. But the method has changed the question. Where scientists once asked whether dinosaurs were slow reptiles or fast-growing birds, they now ask how the growth of each species fitted the world it lived in, and the evidence for that question is written in the bone itself.</p>` },
  items: [
    it('lsat-rcs-30008', 2, 'function', 'The first paragraph primarily serves to',
      ['introduce the question of how fast dinosaurs matured and the competing early suppositions', 'describe how rings are counted in fossil bone', 'argue that dinosaurs were birds', 'show that crocodiles grow faster than dinosaurs', 'explain why dinosaurs became extinct'],
      '<p>The first paragraph states the problem and gives two rival suppositions. {A}. Bone rings come in the second paragraph.</p>'),
    it('lsat-rcs-30009', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['The study of rings in fossil bone has shown that dinosaurs grew at a range of rates, and has changed the question that scientists ask about their growth.', 'All dinosaurs grew as slowly as crocodiles.', 'Counting rings in bone always gives the exact age of an animal.', 'Dinosaurs grew faster than any other animal.', 'Bone texture shows nothing about growth.'],
      '<p>The last paragraph says the picture is a range and that the method has “changed the question”. {A}. The third paragraph says that rings can be erased, so the count is not always exact.</p>'),
    it('lsat-rcs-30010', 3, 'function', 'The author’s comparison of fossil bone to a slice of a tree serves primarily to',
      ['help the reader picture how rings in the bone record seasons of growth', 'show that dinosaurs were plants', 'argue that trees grow faster than dinosaurs', 'prove that bones cannot be rebuilt', 'compare the ages of the two kinds of organism'],
      '<p>The comparison appears while the author explains the pattern of rings, which many readers already know from trees. {A}.</p>'),
    it('lsat-rcs-30011', 3, 'function', 'The third paragraph primarily serves to',
      ['qualify the first results by identifying a source of error and describing ways of correcting it', 'reject the method of counting rings', 'prove that dinosaurs grew slowly', 'describe the blood vessels of mammals', 'show that all fossil bones lose their rings'],
      '<p>The paragraph says that rings can be erased, that this leads to an overestimate, and that researchers have found corrections. {A}. It does not reject the method.</p>'),
    it('lsat-rcs-30012', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A question is posed, a method that addresses it is described together with its first result, the result is qualified, and the changed state of the question is summarised.', 'A theory is proposed and then supported by three experiments.', 'Two competing methods are compared and one is rejected.', 'A history of the discovery of dinosaurs is given in order.', 'A series of fossil sites is described and compared.'],
      '<p>Paragraph 1 poses the question, paragraph 2 describes the method and its first result, paragraph 3 qualifies it, and paragraph 4 summarises where the question now stands. {A}.</p>'),
    it('lsat-rcs-30013', 4, 'function', 'The author mentions the channels for blood vessels in bone primarily in order to',
      ['give a second line of evidence for fast growth that does not depend on counting rings', 'argue that dinosaurs had blood like mammals', 'show that rings are always erased', 'explain why plants are eaten by dinosaurs', 'suggest that bone cannot be studied under a microscope'],
      '<p>The author says the texture of the bone “in fast-growing animals contains many channels” and was found in many dinosaurs, adding evidence independent of ring counts. {A}.</p>'),
    it('lsat-rcs-30014', 5, 'application', 'Which one of the following would be the most analogous use of a method like the one described in the passage?',
      ['Estimating how fast a long-dead tree grew from the spacing of rings in a surviving section, correcting for the rings that decay at the centre', 'Measuring the height of a standing tree and subtracting its age', 'Counting the leaves on a living tree to find how many seasons have passed', 'Asking a gardener how fast she believes a tree should grow', 'Comparing the size of two trees in different forests'],
      '<p>The passage describes reading growth from rings in old tissue and correcting for rings erased by later rebuilding. {A} matches both the use and the correction. The other options do not read growth from internal records.</p>')
  ],
};
})();

// ---- sf-street-photography ----
export const sf_street_photography = (() => {
// LSAT RC passage (humanities, structure and function): candid street photographs and the claim that they are honest. Original, written for fibub.
const it = rc('p3311');
return {
  group: 'p3311',
  passage: { title: 'Passage: the honest snapshot and the stranger in the frame', passage: `<p>For the first decades of photography, a portrait required a sitter to hold still for many seconds, usually with the head braced and the face composed. The results look stiff to modern eyes, and they were: no one could photograph a person in the middle of a laugh or a quarrel. That changed in the early twentieth century, when small cameras and faster film allowed photographers to work in the street, unseen and in a fraction of a second. A new kind of picture appeared, of strangers caught in the course of ordinary lives, and the word “candid” soon became a compliment. With it came a claim that has outlasted the first admirers of the form: the unposed picture is the honest one. Some of its admirers also saw the form as a kind of respect for ordinary life.</p>
<p>The claim has a plain appeal. A person who poses decides how to look, and the picture records a decision. A person who does not know she is being photographed seems to have no such control, and the photograph seems to show how she really was. Photographers of the early period often wrote as though their art were mostly a matter of being in the right place and ready, so that the moment would present itself and the shutter would simply record it.</p>
<p>The claim does not survive a look at how the pictures were made. A street photographer may take dozens of frames to get one he likes, and choose the one in which a gesture is clearest or a shadow falls well. He decides where to stand, when to press the shutter and what to leave outside the edge, and he later discards nearly everything. The stranger in the frame did not choose how to look, but the photographer chose almost everything else. A candid picture is therefore no less shaped than a posed one; the shaping has only passed from the sitter to the photographer.</p>
<p>This does not make the form dishonest. It makes it a different kind of record. A street photograph is best read as the meeting of a stranger’s unguarded moment and a photographer’s way of seeing, and it tells us at least as much about the second as about the first. It also raises a question that the posed portrait did not, namely what the photographer owes to a person who never agreed to take part. The best practitioners have answered it in different ways, but none of them could pretend that the question did not arise.</p>` },
  items: [
    it('lsat-rcs-31001', 2, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A development in technology is described, a claim that came with it is stated and then criticised, and a revised understanding is offered.', 'A technique is described and then compared with several others in turn.', 'A series of famous photographs is discussed in chronological order.', 'A theory is proposed and then supported by laboratory experiments.', 'An argument is stated and then repeated in stronger terms.'],
      '<p>Paragraph 1 describes the technology and the claim; paragraph 2 states the claim’s appeal; paragraph 3 criticises it; paragraph 4 offers a different reading. {A}.</p>'),
    it('lsat-rcs-31002', 2, 'function of a paragraph', 'The primary function of the second paragraph is to',
      ['explain why the claim that unposed photographs are honest seems plausible', 'refute the claim that unposed photographs are honest', 'describe the technology of early cameras', 'present the author’s conclusion', 'give examples of famous street photographs'],
      '<p>The second paragraph begins “The claim has a plain appeal” and gives the reasoning behind it. The refutation comes in the third paragraph. {A}.</p>'),
    it('lsat-rcs-31003', 3, 'function', 'The author mentions that a sitter in early photography had to hold still “for many seconds” primarily in order to',
      ['show the technical limit that small cameras and faster film later removed', 'argue that early portraits were more honest than later ones', 'criticise sitters for being stiff', 'explain why street photographs are popular', 'suggest that photography has not changed'],
      '<p>The detail sets up the change described in the next sentences: small cameras and faster film allowed photographers to work in the street. {A}.</p>'),
    it('lsat-rcs-31004', 3, 'function', 'The author’s statement that a photographer “later discards nearly everything” serves primarily to',
      ['support the point that a candid picture is the product of many choices', 'show that street photographers waste film', 'argue that posed portraits are better', 'suggest that photographers are dishonest', 'explain how small cameras work'],
      '<p>The sentence belongs to the list of the photographer’s choices: where to stand, when to press, what to leave out, and what to discard. {A}.</p>'),
    it('lsat-rcs-31005', 4, 'function', 'The third paragraph’s sentence “The stranger in the frame did not choose how to look, but the photographer chose almost everything else” serves primarily to',
      ['restate the claim in paragraph two in a way that shows where the control actually lies', 'introduce a new example of a photograph', 'concede that the claim is correct', 'explain how cameras were improved', 'contrast two historical periods'],
      '<p>The sentence takes the point of the second paragraph, that the sitter lacks control, and shows that the photographer holds it instead. {A}.</p>'),
    it('lsat-rcs-31006', 4, 'function of a paragraph', 'The primary function of the last paragraph is to',
      ['suggest a way of understanding street photographs that avoids the false claim and raises a question about duty', 'repeat the criticism made in the third paragraph', 'argue that street photography should be abandoned', 'give a history of the question of consent', 'describe how photographers select frames'],
      '<p>The last paragraph says the form is “a different kind of record” and then raises the question of what is owed to the stranger. {A}. It does not call for abandoning the form ({C}).</p>'),
    it('lsat-rcs-31007', 5, 'function', 'The author’s remark that the best practitioners “could not pretend that the question did not arise” serves primarily to',
      ['indicate that the question about the photographer’s duty is a serious one that any honest practitioner must face', 'show that all photographers agree on the answer', 'argue that photographers have done wrong', 'suggest that the question is unanswerable', 'imply that photographers should stop working in the street'],
      '<p>The remark closes the paragraph by stressing that the question cannot be avoided, though the answers differ (“in different ways”). {A}. It does not say that all agree ({B}).</p>')
  ],
};
})();

// ---- sf-ultimatum-game ----
export const sf_ultimatum_game = (() => {
// LSAT RC passage (social science, structure and function): a bargaining experiment and what it shows about fairness. Original, written for fibub.
const it = rc('p3312');
return {
  group: 'p3312',
  passage: { title: 'Passage: a bargaining game played in many places', passage: `<p>Economists and psychologists have a simple experiment for studying fairness. One player, the proposer, is given a sum of money and may offer any part of it to a second player, the responder. The responder may accept, in which case each keeps what was agreed, or refuse, in which case both get nothing. The game is played once, between strangers, so there is no reason to build a reputation. Standard theory says that the proposer should offer the smallest amount allowed and that the responder, who is better off with something than nothing, should accept. That is not what happens. In university laboratories, proposers commonly offer close to half, and responders often reject offers below about a fifth of the sum, giving up real money to punish a split that they find unfair.</p>
<p>For some years these results were taken as a discovery about human nature: people everywhere, it was said, carry a taste for fairness that outweighs narrow self-interest. The finding was cited in discussions of everything from wages to taxes, and the game became a standard teaching example. Some writers even proposed that evolution had built a taste for fairness into us.</p>
<p>The picture changed when researchers played the game in small communities around the world, among herders, foragers and farmers. The results varied much more than the laboratory results had suggested. In some groups proposers offered far less than half and responders accepted. In a few, proposers offered more than half, and responders turned down large offers, apparently from a worry that a gift would create an obligation. Across the communities, the amounts offered tended to follow the way people made their living: groups that depended on trading and cooperating with people outside the family offered more than those whose work was done in small households.</p>
<p>These findings do not show that people lack a sense of fairness. They show that the sense of fairness people bring to the game is not a fixed quantity but a set of expectations learned in their own communities about what a reasonable split looks like. A laboratory result tells us what a particular kind of student expects of a stranger, and no more. It would be a mistake to treat any result of this kind as a measurement of a universal trait, and equally a mistake to conclude that the game teaches nothing. What it measures, it measures well: the norms that people bring to a meeting with someone they will not see again.</p>` },
  items: [
    it('lsat-rcs-31008', 2, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An experiment and a standard prediction are described, an early interpretation is reported, later findings challenge it, and a revised conclusion is drawn.', 'A theory is stated and then confirmed by a series of experiments.', 'Two experiments are compared, and the second is shown to be superior.', 'A historical account of a game is followed by a prediction of its uses.', 'A series of findings is listed with no conclusion.'],
      '<p>Paragraph 1 describes the game and the prediction; paragraph 2 reports the early interpretation; paragraph 3 describes the later findings; paragraph 4 draws the conclusion. {A}.</p>'),
    it('lsat-rcs-31009', 2, 'function of a paragraph', 'The primary function of the second paragraph is to',
      ['report how the laboratory results were first interpreted', 'describe the rules of the game', 'present the author’s own conclusion', 'give the results of experiments in small communities', 'criticise economists for ignoring fairness'],
      '<p>The second paragraph says what the laboratory results were “taken as” and how they were used. The author’s conclusion is in the last paragraph. {A}.</p>'),
    it('lsat-rcs-31010', 3, 'function', 'The author mentions that “standard theory” predicts the proposer will offer the smallest amount primarily in order to',
      ['set up a contrast with what the experiments found', 'show that economists are mistaken about everything', 'explain why the responder rejects offers', 'argue that fairness has no value', 'give an example of an offer that responders accept'],
      '<p>The prediction is stated, then “That is not what happens”. {A}.</p>'),
    it('lsat-rcs-31011', 3, 'function', 'The author’s mention of responders who “turned down large offers” serves primarily to',
      ['show that the results in some communities differed from the usual pattern in an unexpected direction', 'prove that generous offers are always rejected', 'argue that responders lack self-interest', 'explain how proposers choose their offers', 'suggest that the game cannot be played in small communities'],
      '<p>The detail belongs to the variety described in the third paragraph: in a few communities, the departure from the laboratory pattern ran the other way. {A}. The author says it happened “in a few” ({B}).</p>'),
    it('lsat-rcs-31012', 4, 'function', 'The author’s statement that offers “tended to follow the way people made their living” serves primarily to',
      ['suggest an explanation for the differences among the communities', 'show that herders are more generous than farmers', 'argue that wealth causes fairness', 'explain why laboratory results are uniform', 'prove that responders reject low offers'],
      '<p>The statement offers a pattern in the data that may explain the variation: groups dependent on cooperation with outsiders offered more. {A}. The author does not say herders are more generous ({B}).</p>'),
    it('lsat-rcs-31013', 4, 'function of a paragraph', 'The primary function of the last paragraph is to',
      ['say what the results show and what they do not show about fairness and about the game', 'present a new experiment', 'criticise the laboratory results as dishonest', 'argue that the game should no longer be used', 'repeat the description of the game'],
      '<p>The final paragraph says the findings “do not show that people lack a sense of fairness”, warns against treating a result as a universal trait, and says what the game does measure. {A}. It does not say the game is useless ({D}).</p>'),
    it('lsat-rcs-31014', 5, 'function', 'The author’s phrase “someone they will not see again” serves primarily to',
      ['indicate that the game’s results concern norms for dealings with strangers, not for dealings with people one will meet again', 'show that proposers and responders are always friends', 'suggest that the game is illegal', 'argue that fairness requires repeated meetings', 'imply that the game has no rules'],
      '<p>The phrase limits what the game measures: the norms people bring to a one-off meeting with a stranger. {A}. It does not say anything about friendship ({B}).</p>')
  ],
};
})();

// ---- sf-roman-aqueducts ----
export const sf_roman_aqueducts = (() => {
// LSAT RC passage (humanities, structure and function): the buried channel behind the famous aqueduct arches. Original, written for fibub.
const it = rc('p3411');
return {
  group: 'p3411',
  passage: { title: 'Passage: the arches and the channel beneath', passage: `<p>The image that most people hold of a Roman aqueduct is a tall bridge of stone arches striding across a valley, and a number of such bridges do stand, in Spain, France and Italy, among the best-known ruins of the ancient world. The image is not false, but it gives a misleading impression of how water reached a Roman town. The great majority of an aqueduct’s length, often more than nine-tenths of it, lay in a channel cut into the ground or built just below the surface, running from a spring or a stream in the hills to a tank at the edge of the town. The arches belonged to the few stretches where the channel had to cross a valley that could not be skirted.</p>
<p>The real difficulty lay in the slope. Water in an open channel will flow only if the channel falls steadily, but it will erode its bed if it falls too fast. Surveyors therefore had to hold the channel to a fall of perhaps a few metres for every thousand over distances of many kilometres, using little more than sighting rods, a levelling bench filled with water and a plumb-line. Where a hill stood in the way, they preferred to dig a tunnel, sometimes from both ends at once, and the two crews had to meet. Errors of a few centimetres could spoil the work. There are surviving tunnels in which the two halves meet at a visible kink, and which nonetheless carried water.</p>
<p>Why, then, do the arches dominate our picture? Part of the answer is that they are what survives. A buried channel is easily broken, silted or ploughed away once the water stops, while a stone bridge is too massive to be worth removing and too solid to fall. Part of the answer is also that the arches were meant to be admired: the builders spent money on them and on their dignity, because a bridge was seen by every traveller, while the channel was seen by no one. The ruins that remain are thus a record of what the Romans chose to display, in addition to what they built.</p>
<p>None of this diminishes the arches. But a visitor who stops at the bridge, however handsome, has seen the exception and missed the rule. The achievement lay in the long, quiet, almost level line of the buried channel, laid out by people who could not see the end of it, and in the patience that kept it sound for centuries.</p>` },
  items: [
    it('lsat-rcs-32001', 2, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A familiar image is described and qualified, the real difficulty of the work is explained, the image’s dominance is accounted for, and a conclusion is drawn about where the achievement lay.', 'A theory of Roman engineering is stated and then confirmed by a series of experiments.', 'Several aqueducts are compared in turn and ranked by their height.', 'A history of Roman towns is followed by a prediction about their future.', 'A conclusion is stated and then repeated with a new example in each paragraph.'],
      '<p>Paragraph 1 gives the image and its misleading effect; paragraph 2 explains the slope problem; paragraph 3 says why arches dominate; paragraph 4 concludes. {A}.</p>'),
    it('lsat-rcs-32002', 2, 'function of a paragraph', 'The primary function of the second paragraph is to',
      ['describe the difficulty that lay in the work on the buried channel', 'argue that the arches were not stone', 'explain why aqueducts were abandoned', 'give an account of the towns served', 'criticise the surveyors for their errors'],
      '<p>The paragraph begins “The real difficulty lay in the slope” and describes how surveyors met it. {A}. The kink is mentioned as a sign of success despite error, not as criticism ({E}).</p>'),
    it('lsat-rcs-32003', 3, 'function', 'The author mentions tunnels in which the two halves “meet at a visible kink” primarily in order to',
      ['show that the work was so exact that even a flawed meeting could still carry water', 'prove that Roman builders were careless', 'argue that tunnels were better than arches', 'explain why valleys could not be skirted', 'suggest that aqueducts seldom worked'],
      '<p>The sentence follows the remark that errors of centimetres could spoil the work; the tunnels are evidence of how fine the margin was and that it was nonetheless met well enough. {A}. They “nonetheless carried water”, so they were not failures ({E}).</p>'),
    it('lsat-rcs-32004', 3, 'function', 'The author’s statement that a visitor who stops at the bridge “has seen the exception and missed the rule” serves primarily to',
      ['point out that the arches are the unusual part of an aqueduct and the buried channel the usual part', 'suggest that visitors should avoid the ruins', 'argue that arches were seldom built', 'show that bridges were more costly than channels', 'imply that visitors cannot see aqueducts'],
      '<p>The first paragraph says that nine-tenths or more lay below the surface and the arches “belonged to the few stretches” crossing valleys. {A}. The author does not say arches were rare in the sense of seldom built at all ({C}); some do stand.</p>'),
    it('lsat-rcs-32005', 4, 'function of a paragraph', 'The primary function of the third paragraph is to',
      ['offer reasons why the arches dominate the popular image of aqueducts', 'argue that the arches should be demolished', 'describe how the channel was surveyed', 'show that the Romans did not value the arches', 'compare Roman aqueducts with those of other peoples'],
      '<p>The paragraph opens with the question “Why, then, do the arches dominate our picture?” and gives two reasons: survival and display. {A}. The builders spent money on the arches because they valued them ({D}).</p>'),
    it('lsat-rcs-32006', 4, 'function', 'The author’s observation that a stone bridge is “too massive to be worth removing” serves primarily to',
      ['help explain why arches survive in greater numbers than buried channels', 'show that bridges were built poorly', 'argue that the Romans removed their channels', 'suggest that arches were built after the channels', 'indicate that bridges carried more water'],
      '<p>The observation belongs to the first reason given in the third paragraph: arches are “what survives”. {A}.</p>'),
    it('lsat-rcs-32007', 5, 'function', 'The final sentence’s reference to “people who could not see the end of it” serves primarily to',
      ['emphasise how demanding it was to keep a line almost level over a distance the builders could not survey in one view', 'suggest that the builders were unskilled', 'argue that the aqueduct was never finished', 'show that the builders disliked their work', 'imply that the arches were hidden from view'],
      '<p>The phrase recalls the second paragraph: a fall of a few metres per thousand over many kilometres, set out with simple instruments. {A}. It praises the builders and does not question their skill ({B}).</p>')
  ],
};
})();

// ---- sf-eclipse-records ----
export const sf_eclipse_records = (() => {
// LSAT RC passage (natural science, structure and function): ancient eclipse reports and the slowing of the Earth’s spin. Original, written for fibub.
const it = rc('p3412');
return {
  group: 'p3412',
  passage: { title: 'Passage: old shadows and the turning Earth', passage: `<p>Eclipses can be predicted so exactly that astronomers can say where on Earth the Moon’s shadow fell on a given afternoon three thousand years ago. Yet the prediction depends on an assumption: that the Earth has turned at a steady rate. If the planet spins a little more slowly than it once did, the shadow of an old eclipse arrives later, and so falls farther to the west than a calculation based on a steady spin would show. That shift gives historians of astronomy an unusual opportunity. A record by an ancient observer that a total eclipse darkened a particular city is a datum about the Earth’s spin, provided that the record can be trusted. Because total eclipses are rare at any one place, even a single clear record is valuable.</p>
<p>Records of this kind come from several civilisations. Babylonian astronomers pressed their observations into clay tablets; Chinese court astronomers kept dated reports for more than two thousand years; and chronicles in Europe and the Arab world noted eclipses that frightened or inspired the people who saw them. By comparing the place where an old record says the eclipse was seen with the place that a calculation for a steady spin would put it, researchers can work out how far the Earth’s rotation has drifted. The answer is that the day has grown longer, by a small fraction of a second over a thousand years, and that over thousands of years the effect adds up to hours of lost time.</p>
<p>The method has pitfalls. An old report may say only that the sun was “eaten”, without saying whether it was total; the calendar in use may be uncertain by a day or more; and a scribe may have copied an event from an earlier text, and a few reports were altered later to suit a ruler’s wishes. A single record can therefore mislead. The strength of the method lies in numbers. When dozens of independent records from several civilisations are used together, the errors tend to point in different directions, while the true drift points in the same one.</p>
<p>The finding agrees with what the tides would predict: the Moon’s pull on the oceans acts as a brake on the Earth’s turning. The records of eclipses have thus given modern physics a measurement that no instrument made in the last few centuries could have supplied, and they have done so because people long ago thought a darkened sun worth writing down.</p>` },
  items: [
    it('lsat-rcs-32008', 2, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A method is introduced, the sources of evidence are described, its weaknesses and the way they are overcome are discussed, and the result is related to a physical explanation.', 'A theory is proposed and then rejected on the basis of ancient records.', 'Several civilisations are compared and ranked according to the accuracy of their astronomers.', 'A single eclipse is described in detail and then generalised.', 'A prediction is stated and then repeated in each paragraph.'],
      '<p>Paragraph 1 introduces the method; paragraph 2 describes the records and the result; paragraph 3 gives pitfalls and the remedy; paragraph 4 relates the finding to the tides. {A}.</p>'),
    it('lsat-rcs-32009', 2, 'function of a paragraph', 'The primary function of the second paragraph is to',
      ['describe the sources of the records and what the comparison with calculation shows', 'warn of the pitfalls of the method', 'explain the cause of the Earth’s slowing', 'argue that the ancient astronomers were more accurate than modern ones', 'give a history of the calendar'],
      '<p>The second paragraph names the civilisations that kept records and says what the comparison reveals about the day’s length. The pitfalls follow in the third paragraph ({B}) and the tides in the last ({C}).</p>'),
    it('lsat-rcs-32010', 3, 'function', 'The author’s qualification that the record must be one “that can be trusted” serves primarily to',
      ['anticipate the discussion of the pitfalls of using ancient reports', 'show that the author doubts every ancient record', 'argue that only Babylonian records are reliable', 'explain why eclipses can be predicted', 'suggest that the method has been abandoned'],
      '<p>The qualification at the end of the first paragraph prepares for the third paragraph, which explains how reports can mislead and how the method copes. {A}. The author does not doubt every record ({B}).</p>'),
    it('lsat-rcs-32011', 3, 'function', 'The author mentions that an old report may say only that the sun was “eaten” primarily in order to',
      ['give an example of a record that is too vague to show whether an eclipse was total', 'show that ancient observers were frightened', 'argue that ancient reports are never useful', 'explain why the Moon’s shadow moves west', 'suggest that the sun was actually eaten'],
      '<p>The example is the first of the pitfalls: a report that does not say whether the eclipse was total. {A}. The author goes on to say the method gains strength from numbers, so records are not useless ({C}).</p>'),
    it('lsat-rcs-32012', 4, 'function', 'The sentence “The strength of the method lies in numbers” serves primarily to',
      ['introduce the way that the pitfalls of single records are overcome', 'repeat that single records can mislead', 'show that the method has no weaknesses', 'argue that records should be destroyed', 'conclude the discussion of the tides'],
      '<p>The preceding sentence says a single record can mislead; this one begins the remedy, which the next sentence explains by the pointing of errors in different directions. {A}.</p>'),
    it('lsat-rcs-32013', 4, 'function of a paragraph', 'The primary function of the last paragraph is to',
      ['connect the finding to a physical cause and say what the old records have contributed', 'introduce a new method of measuring eclipses', 'criticise the earlier paragraphs', 'argue that instruments are better than records', 'describe the pitfalls of the method'],
      '<p>The paragraph links the slowing to the Moon’s pull on the oceans and states what the records have supplied. {A}. It praises the records and does not argue that instruments are better ({D}).</p>'),
    it('lsat-rcs-32014', 5, 'function', 'The author’s phrase “because people long ago thought a darkened sun worth writing down” serves primarily to',
      ['suggest that the value of the records came from the observers’ habit of recording what frightened or interested them', 'argue that ancient observers understood the physics of eclipses', 'imply that modern scientists have little to contribute', 'show that the records are unreliable', 'explain why the Earth has slowed'],
      '<p>The phrase ends the passage by tying the modern measurement to the ancient habit of noting an eclipse, which the second paragraph says “frightened or inspired” observers. {A}. It does not say they understood the physics ({B}).</p>')
  ],
};
})();

// ---- sf-fairy-circles ----
export const sf_fairy_circles = (() => {
// LSAT RC passage (natural science, structure and function): bare circles in the Namib grasslands and rival explanations. Original, written for fibub.
const it = rc('p3510');
return {
  group: 'p3510',
  passage: { title: 'Passage: the bare circles in the grass', passage: `<p>In a belt of dry grassland along the edge of the Namib Desert, the ground is dotted with thousands of round bare patches, each a few metres across and ringed by taller grass. From the air the pattern is strikingly regular, with the circles spaced almost as evenly as the cells of a honeycomb. Little rain falls there, and the grass between the circles is often dry and pale for most of the year, while the circles stay bare from one season to the next. Local people have long told stories about them, and they have come to be called fairy circles. For decades, scientists have disagreed about what makes them.</p>
<p>One explanation points to insects. Sand termites, it is argued, live under each circle and eat the roots of the grass that sprouts there, leaving a bare patch above. Supporters of this view note that termite nests have been found under many circles and that termites are known to change the soil around them in other places. But critics reply that nests are also found under ground that has no circles, and that the circles are not everywhere in the territory of the termites in question. The presence of the animals, on this reply, does not show that they are the cause.</p>
<p>A second explanation makes no appeal to any animal. In dry country, rain that falls on bare ground runs off and soaks in around the edges, so that plants at the margin of a patch receive more water than they would in an unbroken carpet. Plants near a bare patch therefore grow well, while those further off, left with too little water, die back, until the grass settles into a regular pattern of tall rings and bare centres. Mathematical models of this process produce patterns very like those seen from the air, and the same kind of pattern has been found in dry places on other continents, where termites of this kind are absent.</p>
<p>The two accounts need not exclude each other. Some researchers suggest that termites may begin a patch by killing the plants in a small area, and that the self-organising effect of water then maintains and spaces the circles. Evidence that would decide the matter is hard to collect, because the circles take decades to form and decline, and the places where they occur are remote. For now the safest statement is that the regular spacing is well explained by competition for water, while the question of what begins a circle remains open.</p>` },
  items: [
    it('lsat-rcs-33001', 2, 'function', 'The primary function of the first paragraph is to',
      ['describe the circles and say that their cause is disputed', 'argue that the circles are caused by termites', 'argue that the circles are caused by water', 'give a history of local stories', 'propose a mathematical model'],
      '<p>The first paragraph describes the circles and ends by saying scientists have disagreed about what makes them. {A}. The explanations come in later paragraphs ({B}, {C}).</p>'),
    it('lsat-rcs-33002', 2, 'detail', 'According to the passage, critics of the termite explanation point out that',
      ['nests are also found under ground that has no circles', 'termites do not eat the roots of any plant', 'termites are found only in Africa', 'no nests have ever been found under circles', 'the circles occur only in the territory of the termites'],
      '<p>The second paragraph says so. {A}. Nests have been found under many circles ({D}).</p>'),
    it('lsat-rcs-33003', 3, 'function', 'The author’s reference to dry places on other continents serves primarily to',
      ['provide support for the explanation based on competition for water', 'show that termites live on every continent', 'argue that the circles are not real', 'suggest that the models are wrong', 'explain why local people tell stories'],
      '<p>The sentence says the pattern is found “where termites of this kind are absent”, which supports a cause that does not need them. {A}.</p>'),
    it('lsat-rcs-33004', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A phenomenon is described, two explanations are presented with their difficulties, and the author suggests that they may be combined and states what remains unknown.', 'A theory is stated and proved in each paragraph.', 'A history of the term “fairy circles” is followed by a prediction.', 'Two phenomena are compared and one is rejected.', 'A single experiment is described in detail.'],
      '<p>Paragraph 1 describes; 2 gives the termite view and its critics; 3 the water view; 4 a combination and the open question. {A}.</p>'),
    it('lsat-rcs-33005', 4, 'function', 'The last paragraph serves primarily to',
      ['suggest that the explanations may be complementary and say which part of the question remains open', 'show that the termite explanation is correct', 'show that the water explanation is false', 'describe how to collect evidence easily', 'argue that the circles do not decline'],
      '<p>The paragraph says that the accounts “need not exclude each other” and ends by saying that “what begins a circle remains open”. {A}.</p>'),
    it('lsat-rcs-33006', 4, 'inference', 'The passage most strongly suggests that if termites were removed from an area with circles, supporters of the water explanation would expect that',
      ['the regular spacing of the circles would probably remain', 'the circles would vanish at once', 'the grass would die', 'the termites would return within a year', 'the models would be shown to be false'],
      '<p>On the water account, the pattern arises without any animal. {A}. The combined view might allow that termites start a patch, but the spacing would still be maintained by water.</p>'),
    it('lsat-rcs-33007', 5, 'application', 'Which one of the following findings would most strengthen the explanation that termites begin the circles?',
      ['Newly forming bare patches were all found to have sand termites killing the plants there in their first months', 'Circles occur in dry places with no termites', 'Termite nests are found under some ground without circles', 'Water runs off bare ground', 'Local people tell stories about the circles'],
      '<p>The question concerns how a circle begins. Finding termites at the very start of new patches would support the proposal. {A}. The other options are already in the passage or favour the other explanation.</p>')
  ],
};
})();

// ---- sf-mere-exposure ----
export const sf_mere_exposure = (() => {
// LSAT RC passage (social science, structure and function): the effect of repeated exposure on liking. Original, written for fibub.
const it = rc('p3511');
return {
  group: 'p3511',
  passage: { title: 'Passage: why the familiar comes to please', passage: `<p>Psychologists have long observed that people tend to like things better after meeting them several times. In a typical experiment, volunteers are shown a series of unfamiliar shapes, some once and some many times, and later asked which they prefer. Experimenters vary the order of the shapes and choose ones that volunteers have no reason to like or dislike beforehand, so that the result cannot be put down to the particular shapes chosen. The shapes seen most often are generally rated higher, even when the volunteers cannot recall having seen them at all. The result has been repeated with nonsense words, with melodies and with photographs of strangers, and it is known as the mere-exposure effect, which has since been studied in many countries and age groups.</p>
<p>The name is chosen with care. The claim is not that people like what is good for them, or what is easy to understand, but that exposure alone, without any reward or explanation, is enough to raise liking a little. The effect is small, and it is not found for every kind of stimulus. When a thing is disliked at the start, a few meetings may make the dislike stronger, and when exposure is very frequent in a short time, liking begins to fall and can turn into boredom. The best results come from moderate exposure spread over time.</p>
<p>The effect has a plausible explanation. A thing that has been met before is processed more easily, and the ease is pleasant, whether or not the person notices it. Something new requires a little more effort, and that effort can register as a faint unease. On this view the pleasure does not belong to the object but to the act of recognising it, so that the same object may please or not depending on how often the mind has met it.</p>
<p>The finding has practical uses that are not always welcome. Advertisers who place a brand name before the public again and again may expect a small gain in liking even when no one remembers the advertisement. Politicians who are better known may be favoured by voters who have no other reason to prefer them. Yet it would be wrong to conclude that people are simply creatures of habit. The effect is modest, it weakens with boredom and it is overridden by what people learn about the thing they have grown used to. Familiarity opens a door; what lies behind it still decides whether the visitor stays.</p>` },
  items: [
    it('lsat-rcs-33008', 2, 'function', 'The primary function of the first paragraph is to',
      ['describe a typical experiment and name the effect it demonstrates', 'argue that familiarity always increases liking', 'propose an explanation for the effect', 'criticise advertisers', 'present the author’s main conclusion'],
      '<p>The first paragraph describes the experiment and gives the name of the effect. {A}. The explanation is in the third paragraph ({C}).</p>'),
    it('lsat-rcs-33009', 2, 'detail', 'According to the passage, the best results come from',
      ['moderate exposure spread over time', 'very frequent exposure in a short time', 'a single exposure only', 'exposure to disliked things', 'exposure that is explained to the viewer'],
      '<p>The second paragraph says so. {A}. Very frequent exposure in a short time can turn into boredom ({B}).</p>'),
    it('lsat-rcs-33010', 3, 'function', 'The author’s statement that “when a thing is disliked at the start, a few meetings may make the dislike stronger” serves primarily to',
      ['mark a limit on the effect', 'show that people like things they dislike', 'argue that the effect is large', 'explain how recognition works', 'support the claim that advertisers should repeat messages'],
      '<p>The sentence is one of the cases in which the effect does not hold. {A}.</p>'),
    it('lsat-rcs-33011', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An effect is described, its limits are given, an explanation is offered, and the author discusses its uses and warns against exaggerating it.', 'A theory is stated, then refuted.', 'Two experiments are compared and one is preferred.', 'A history of advertising is followed by a proof.', 'An example is given in each paragraph.'],
      '<p>Paragraph 1 describes; 2 gives the limits; 3 an explanation; 4 practical uses and a warning. {A}.</p>'),
    it('lsat-rcs-33012', 4, 'function', 'The third paragraph serves primarily to',
      ['offer a possible explanation of the effect in terms of ease of recognition', 'show that the effect does not exist', 'give a list of objects that people like', 'argue that new things should be avoided', 'describe how advertisements are made'],
      '<p>The paragraph begins “The effect has a plausible explanation” and describes ease of processing. {A}.</p>'),
    it('lsat-rcs-33013', 4, 'inference', 'The passage most strongly suggests that a brand name seen frequently by someone who cannot recall the advertisements',
      ['may nevertheless be liked a little better by that person', 'will be hated by that person', 'will make no impression at all', 'will be remembered exactly', 'will be liked less after every viewing'],
      '<p>The fourth paragraph says that advertisers “may expect a small gain in liking even when no one remembers the advertisement”. {A}.</p>'),
    it('lsat-rcs-33014', 5, 'application', 'Which one of the following would most weaken the explanation offered in the third paragraph?',
      ['Volunteers rated shapes seen often no higher than shapes seen once, even though they recognised the first more quickly', 'Volunteers rated familiar shapes higher than unfamiliar ones', 'Volunteers could not recall having seen the shapes', 'Volunteers tired of shapes shown very frequently', 'Volunteers disliked some shapes from the start'],
      '<p>The explanation says that ease of recognition produces the pleasure. If quicker recognition does not raise liking, the explanation is weakened. {A}. The other options match the passage’s description or leave the explanation intact.</p>')
  ],
};
})();

// ---- sf-ekphrasis ----
export const sf_ekphrasis = (() => {
// LSAT RC passage (humanities, structure and function): poems about works of art and what they do. Original, written for fibub.
const it = rc('p3512');
return {
  group: 'p3512',
  passage: { title: 'Passage: the poem that describes a painting', passage: `<p>Poets have written about works of art for as long as there have been poems and works of art. The tradition is found in many languages, and poems about pictures were written in China long before the word ekphrasis was applied to such work in Europe. The old name for the practice is ekphrasis, a Greek word for a vivid description, and it covers poems about paintings, statues, vases and buildings. A reader might expect such poems to serve as a kind of guide to the work, telling someone who has not seen it what it looks like. Some do. But the best of them do something that no guide could.</p>
<p>A first thing they do is to look slowly. A painting can be taken in at a glance, while a poem must move from one detail to the next, in an order the poet chooses. By describing a hand before a face, or a distant hill before a nearby tree, the poet leads the reader’s eye in a way that the painter did not require and perhaps did not intend. Slowness also lets the poem notice what a hurried viewer would pass over, such as a shadow, a small animal in a corner or an object held loosely in a hand. The poem is thus a second way of seeing, not a copy of the first. A reader who then looks at the painting often finds that it has changed.</p>
<p>A second thing they do is to speak for what is silent. A figure in a painting cannot answer a question, and a statue cannot tell what it knows. The poet may give it a voice, imagine what it thinks or say what the artist could not. This is a risk, for the poet may impose a meaning that the work will not bear. But when it succeeds, the result is more than description: it is a conversation between two arts, with the reader as a third party who overhears it.</p>
<p>Critics have sometimes complained that such poems are parasites, living on the reputation of the works they describe. The charge has less force than it seems. A poem about a painting may be read with no knowledge of the painting at all, and the best examples are read long after the original has been damaged or lost. In these cases it is the painting that lives by the poem. The relation is not that of a host and a parasite, but of two works that each give the other something it lacked.</p>` },
  items: [
    it('lsat-rcs-33015', 2, 'function', 'The primary function of the first paragraph is to',
      ['introduce the practice of ekphrasis and suggest that its best examples do more than describe', 'argue that ekphrasis should be abolished', 'give a history of Greek poetry', 'prove that paintings are better than poems', 'criticise readers of poems'],
      '<p>The first paragraph names the practice and ends by saying that the best poems do “something that no guide could”. {A}.</p>'),
    it('lsat-rcs-33016', 2, 'detail', 'According to the passage, a poem about a painting can lead the reader’s eye by',
      ['describing details in an order the poet chooses', 'copying the painting exactly', 'forbidding the reader to look at the painting', 'describing only the frame', 'describing the painter'],
      '<p>The second paragraph says so. {A}.</p>'),
    it('lsat-rcs-33017', 3, 'function', 'The author’s contrast between a painting that “can be taken in at a glance” and a poem that “must move from one detail to the next” serves primarily to',
      ['explain how a poem can offer a way of seeing different from the painting’s', 'argue that paintings are too quick to understand', 'suggest that poems are slower to write', 'show that painters do not choose details', 'support the claim that poems should be short'],
      '<p>The contrast leads to the conclusion that the poem is “a second way of seeing”. {A}.</p>'),
    it('lsat-rcs-33018', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A practice is introduced, two things its best examples do are described, and a criticism of the practice is answered.', 'A theory is stated and then applied to a single painting.', 'Two poems are compared and one is preferred.', 'A history of the practice is followed by a prediction.', 'An objection is stated and then accepted.'],
      '<p>Paragraph 1 introduces; 2 and 3 describe the two things; 4 answers the complaint that the poems are parasites. {A}.</p>'),
    it('lsat-rcs-33019', 4, 'function', 'The third paragraph serves primarily to',
      ['describe a second thing that successful poems of this kind do and note a risk that comes with it', 'argue that statues can speak', 'show that poets should avoid painters', 'give examples of poems about statues', 'criticise the idea that poems may speak'],
      '<p>The paragraph says poems speak for what is silent, notes “This is a risk”, and says the result can be a conversation. {A}.</p>'),
    it('lsat-rcs-33020', 4, 'inference', 'The passage most strongly suggests that the author believes the charge that ekphrastic poems are parasites',
      ['overlooks the fact that a poem may outlive the work it describes', 'is wholly correct', 'applies only to poems about buildings', 'has been made by every critic', 'is supported by the best poems'],
      '<p>The last paragraph says the charge “has less force than it seems” and that the original may be “damaged or lost” while the poem endures. {A}.</p>'),
    it('lsat-rcs-33021', 5, 'application', 'Which one of the following would the author be most likely to regard as a successful example of the second thing described in the passage?',
      ['A poem in which a marble figure is imagined to speak of what it has seen over the centuries, bringing out a meaning the sculptor never stated', 'A poem that lists the dimensions of a painting and the price paid for it', 'A poem that copies a museum’s catalogue entry', 'A poem that advises readers not to visit museums', 'A poem that describes only the weather on the day it was written'],
      '<p>The second thing is to “speak for what is silent” by giving a figure a voice or by saying what the artist could not. {A}. The other options merely list facts or are unrelated.</p>')
  ],
};
})();

// ---- sf-tax-compliance ----
export const sf_tax_compliance = (() => {
// LSAT RC passage (social science, structure and function): why people pay their taxes. Original, written for fibub.
const it = rc('p3611');
return {
  group: 'p3611',
  passage: { title: 'Passage: why people pay what they owe', passage: `<p>Why do people pay their taxes? The simplest answer, that they fear being caught, fits badly with the figures. In most countries the chance that a particular return will be examined is small and the penalty for an error is modest, yet the great majority of citizens report most of what they earn. If fear were the only reason, evasion would be far higher than it is. Something else must be at work, and economists who once treated taxpayers as calculators of risk have had to look beyond their models and ask what else moves an ordinary person who fills in a form at the kitchen table.</p>
<p>One candidate is the belief that other people are paying. Studies suggest that willingness to comply depends on how fair the system seems and on what taxpayers think their neighbours do; people also seem more willing to pay when public money appears to be spent honestly, whatever the chance of an audit. In one field experiment, a tax authority sent letters to people who were late with a payment. Some letters carried the standard reminder; others added that most people in the recipient’s area had already paid on time. The second group paid more often. The difference was small, but the extra sentence cost almost nothing, and across a whole country small differences add up to a considerable sum.</p>
<p>The finding has limits, and the authors of the experiment were careful to note them. A message about what others do works only when it is true. Where most people in fact pay late, the same words would be recognised as false, and might even suggest to honest taxpayers that they are fools. A related risk arises when the message describes a minority: a campaign that warns that thousands are evading tax tells those who are tempted that evasion is common, and so may do harm where it was meant to do good.</p>
<p>Neither fear nor example is therefore the whole story. A tax authority that relied on audits alone would need a very large staff to produce honesty from fear, and one that relied on messages alone would see its effect fade at the first sign that others were cheating. The sensible course is to use both: enough checking to make evasion a real risk, and a record of fairness and honest dealing that makes paying seem to be what ordinary people do. The first works mainly on those who are tempted, the second mainly on those who are not.</p>` },
  items: [
    it('lsat-rcs-34001', 2, 'function of a paragraph', 'The primary function of the first paragraph is to',
      ['raise a puzzle that the fear of being caught does not explain', 'prove that most people evade taxes', 'describe a field experiment', 'argue that audits should be abolished', 'recommend a new tax'],
      '<p>The paragraph says that fear “fits badly with the figures” and ends by saying that something else must be at work. {A}. The experiment appears in the second paragraph ({C}).</p>'),
    it('lsat-rcs-34002', 2, 'function of a paragraph', 'The second paragraph serves primarily to',
      ['offer evidence that beliefs about what others do can affect whether people pay', 'show that letters are the best way to collect tax', 'argue that fairness is irrelevant', 'describe the penalties for late payment', 'criticise the authors of the experiment'],
      '<p>The paragraph introduces the belief that others are paying and describes an experiment in which that belief raised payment. {A}. It treats fairness as relevant ({B}).</p>'),
    it('lsat-rcs-34003', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A common explanation is found wanting, an alternative is supported by an experiment, the limits of the alternative are noted, and a combined approach is recommended.', 'A theory is stated and then proved by an experiment.', 'Two experiments are compared and the better one is chosen.', 'A history of taxation is followed by a prediction.', 'A single claim is repeated in each paragraph.'],
      '<p>Paragraph 1 finds fear wanting; 2 supports the belief about others with an experiment; 3 gives the limits; 4 recommends using both. {A}.</p>'),
    it('lsat-rcs-34004', 3, 'function', 'The author says that the difference between the two groups of letters “was small, but the extra sentence cost almost nothing” primarily in order to',
      ['explain why a small effect can still be worth having', 'argue that the experiment was a failure', 'show that the second group paid less often', 'suggest that letters are expensive', 'introduce the problem of evasion'],
      '<p>The sentence goes on to say that across a whole country small differences “add up to a considerable sum”. {A}. The second group paid more, not less ({C}).</p>'),
    it('lsat-rcs-34005', 4, 'function', 'The author mentions a campaign that “warns that thousands are evading tax” primarily in order to',
      ['give an example of how a message meant to discourage evasion could encourage it', 'show that thousands of people do evade tax', 'argue that campaigns should never be run', 'support the claim that audits are unnecessary', 'describe the penalty for evasion'],
      '<p>The campaign is offered as a “related risk”: it tells those who are tempted that evasion is common. {A}. The author does not say that campaigns should never be run ({C}).</p>'),
    it('lsat-rcs-34006', 4, 'function of a paragraph', 'The last paragraph serves primarily to',
      ['conclude that fear and example are each incomplete and recommend using both', 'show that audits alone are enough', 'show that messages alone are enough', 'introduce a new experiment', 'argue that taxes should be lowered'],
      '<p>The paragraph begins “Neither fear nor example is therefore the whole story” and ends by recommending both checking and a record of fairness. {A}.</p>'),
    it('lsat-rcs-34007', 5, 'application', 'Which one of the following situations is most similar to the one that the author says would lead a message about what others do to fail?',
      ['A council tells residents that nearly everyone sorts their rubbish correctly, although residents can see that most bins are full of mixed waste', 'A council sends a thank-you note to residents who sort their rubbish correctly', 'A council fines residents who sort their rubbish incorrectly', 'A council opens a new recycling centre', 'A council publishes the cost of collecting rubbish'],
      '<p>The author says that a message about what others do works only when it is true, and that where most people in fact behave otherwise the words “would be recognised as false”. {A} describes such a case. The other options do not rest on a claim about what most people do.</p>')
  ],
};
})();

// ---- sf-tornado-warnings ----
export const sf_tornado_warnings = (() => {
// LSAT RC passage (natural science, structure and function): the trade-off in issuing tornado warnings. Original, written for fibub.
const it = rc('p3612');
return {
  group: 'p3612',
  passage: { title: 'Passage: eight minutes to reach the cellar', passage: `<p>A tornado is among the most violent of storms and among the hardest to predict. Forecasters can say a day ahead that conditions favour tornadoes over a broad region, but they cannot say which town will be struck. A tornado is also small and short-lived: the path of a typical one is a few hundred metres across, and it may stay on the ground for only a few minutes. The warning that matters most is the one issued minutes before, and every minute counts: a family that is told eight minutes ahead can reach a basement, while one that is told two cannot.</p>
<p>Until the 1980s, most warnings relied wholly on people. Trained spotters watched the sky and reported funnels, and officials sent a warning once a funnel had been seen. This method was accurate, since few of its warnings were false, but it was slow, and a tornado at night or inside heavy rain might not be seen at all; spotters were also few in thinly settled districts. Doppler radar changed matters, because it detects the motion of raindrops toward and away from the radar and so reveals rotation within a storm before any funnel has formed.</p>
<p>The new power brought a new problem. Rotation in a storm does not always produce a tornado; many storms rotate, and only a minority drop one. A warning issued on rotation alone therefore warns of some tornadoes that never come. Forecasters face a choice of threshold. A low threshold gives longer lead times and catches nearly every tornado, but more of the warnings will be false. A high one is accurate, but late. Studies of public response suggest that false alarms are costly in their own right, for people who have been warned repeatedly and seen nothing may be slow to act on the next warning.</p>
<p>Authorities have not settled the choice on accuracy alone. Some warn smaller areas, shaped around a storm’s expected path, so that fewer people are warned falsely, although the warning must then be more precise. Others improve the messages themselves by saying how confident the forecasters are. The best balance between early warning and public trust remains a matter of debate, and it may differ from one community to another, according to how people have responded in the past. Researchers are also looking at ways of sending warnings straight to telephones, since a warning that is not noticed is no better than one that is not sent.</p>` },
  items: [
    it('lsat-rcs-34008', 2, 'function of a paragraph', 'The primary function of the first paragraph is to',
      ['explain why the timing of a tornado warning matters so much', 'argue that tornadoes can be predicted a year in advance', 'describe how Doppler radar works', 'compare spotters with forecasters', 'discuss the cost of false alarms'],
      '<p>The paragraph explains that forecasters can name only a broad region and that the warning that matters comes minutes before, when each minute counts. {A}. Radar is described in the second paragraph ({C}).</p>'),
    it('lsat-rcs-34009', 2, 'function of a paragraph', 'The second paragraph serves primarily to',
      ['contrast an older, person-based method of warning with one based on radar', 'argue that spotters should be replaced by officials', 'show that radar is always accurate', 'describe the effects of tornadoes on towns', 'introduce the choice of a threshold'],
      '<p>The paragraph describes spotters, then explains that Doppler radar “changed matters”. {A}. The threshold appears in the third paragraph ({E}).</p>'),
    it('lsat-rcs-34010', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A difficulty is described, two methods of meeting it are contrasted, a problem raised by the newer method is explained, and ways of dealing with the problem are noted.', 'A theory is stated and then rejected.', 'Two towns are compared in each paragraph.', 'A history of storms is given in order of date.', 'A conclusion is stated first and proved in each paragraph.'],
      '<p>Paragraph 1 gives the difficulty; 2 contrasts spotters with radar; 3 explains the problem of false alarms; 4 describes responses and the debate. {A}.</p>'),
    it('lsat-rcs-34011', 3, 'function', 'The comparison between a family told “eight minutes ahead” and one told two minutes ahead serves primarily to',
      ['illustrate why a few minutes of lead time can make a difference', 'show that families never reach a basement', 'argue that warnings should be issued a day ahead', 'explain how radar detects rotation', 'suggest that false alarms are harmless'],
      '<p>The example shows that eight minutes allows a family to reach a basement and two do not. {A}.</p>'),
    it('lsat-rcs-34012', 4, 'function of a paragraph', 'The third paragraph serves primarily to',
      ['explain how a gain in lead time from radar creates a trade-off between early warning and false alarms', 'argue that rotation never leads to a tornado', 'show that high thresholds are always best', 'describe how spotters are trained', 'criticise the public’s response to warnings'],
      '<p>The paragraph begins “The new power brought a new problem” and sets out the choice of threshold. {A}. Many storms rotate and only a minority drop a tornado, so rotation does not always lead to one ({B}).</p>'),
    it('lsat-rcs-34013', 4, 'function', 'The author mentions that people who have been warned repeatedly and seen nothing “may be slow to act on the next warning” primarily in order to',
      ['give a reason for not simply setting the threshold low', 'argue that tornadoes are rare', 'show that spotters are more reliable than radar', 'explain how warning areas are drawn', 'support the claim that warnings should be abolished'],
      '<p>The sentence is the author’s evidence that false alarms are “costly in their own right”, which counts against catching every tornado with a low threshold. {A}.</p>'),
    it('lsat-rcs-34014', 5, 'application', 'Which one of the following situations is most similar to the choice of threshold that the passage describes?',
      ['A hospital’s heart monitor sounds at the slightest irregularity, so that it catches nearly every real emergency but often sounds for harmless blips, and staff have grown slow to answer it', 'A school bell rings at the same time every day', 'A shop lowers its prices after the holiday season', 'A farmer plants earlier in the year to avoid summer heat', 'A library extends its opening hours on Saturdays'],
      '<p>The choice is between earlier, more complete warning and fewer false alarms, with the cost that repeated false alarms make people slow to respond. {A} has the same structure. The other options involve no trade-off between sensitivity and false alarms.</p>')
  ],
};
})();

// ---- sf-tide-mills ----
export const sf_tide_mills = (() => {
// LSAT RC passage (history of technology, structure and function): the tide mill, its timetable and its decline. Original, written for fibub.
const it = rc('p3709');
return {
  group: 'p3709',
  passage: { title: 'Passage: the mill that ran on the moon', passage: `<p>A tide mill is a mill that works by the rise and fall of the sea, and it looks like any other water mill except for the pond. At high tide the incoming sea pushes open gates in a bank and fills the pond; as the tide turns the gates swing shut, and the miller lets the trapped water out through a channel that turns the wheel. Tide mills stood on the coasts of Britain, Spain, the Netherlands and eastern North America from at least the seventh century, and some ground grain until the twentieth.</p>
<p>Their virtue was reliability. A river mill stops when the river freezes in winter or falls in summer, and a windmill stops when the wind drops. A tide mill, in contrast, ran on a timetable that could be printed in advance, since the tides depend mainly on the moon and the sun and not on the weather. The miller knew weeks ahead when work could be done, and farmers planned the carriage of their grain to match.</p>
<p>The same timetable was also their limit. A mill driven by one tide could work for only a few hours on either side of low water, and since the tides advance by about fifty minutes a day, the working hours shifted around the clock; a miller might have to start at three in the morning one week and at midday the next. The pond held only so much water, and the output of a tide mill was therefore small beside that of a large river mill, which could run all day. For this reason tide mills were often built where no other power was available, in flat country with no fast streams, rather than where they could compete.</p>
<p>Why, then, were any built at all? Because a small and steady supply of flour at a known time can be worth more to a village than a large and unpredictable one. Their decline came not from any defect in the design but from the arrival of steam engines and cheap coal, which could grind at any hour and in any place. A few have been restored as museums, and engineers have looked again at the same idea on a much greater scale: barrages across estuaries that trap the tide behind gates and release it through turbines. The old pond and gate, in short, were an early version of a method that is still being tried.</p>` },
  items: [
    it('lsat-rcs-34015', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain how tide mills worked, why they were valued and limited, and why they declined', 'to argue that tide mills should replace all other mills', 'to describe the history of steam engines', 'to prove that the moon causes the tides', 'to compare the cost of flour in different countries'],
      '<p>The passage describes the mechanism (paragraph 1), the advantage (2), the limit (3), and the reasons for their use and decline (4). {A}. The author does not argue for replacement ({B}).</p>'),
    it('lsat-rcs-34016', 2, 'function', 'The first paragraph serves primarily to',
      ['explain how a tide mill works and where such mills were found', 'argue that water mills are better than windmills', 'show why tide mills declined', 'describe the work of a miller each day', 'introduce the problem of the freezing of rivers'],
      '<p>The paragraph describes the pond, the gates and the wheel and says where tide mills stood. {A}. The reasons for decline come in the last paragraph ({C}).</p>'),
    it('lsat-rcs-34017', 3, 'function', 'The author mentions that a river mill stops when the river freezes and a windmill when the wind drops primarily in order to',
      ['contrast the unreliability of other mills with the dependability of the tide mill', 'show that rivers freeze in the same weeks as the tide turns', 'argue that windmills are better than tide mills', 'explain why tide mills were built in the seventh century', 'describe how a pond is filled'],
      '<p>The paragraph opens with “Their virtue was reliability” and uses the other mills as the contrast. {A}.</p>'),
    it('lsat-rcs-34018', 3, 'function', 'The author mentions that a miller might start at three in the morning one week and at midday the next in order to',
      ['illustrate how the tides moved the working hours around the clock', 'show that millers were lazy', 'prove that river mills ran all day', 'argue that tide mills were more powerful than river mills', 'explain why barrages were built'],
      '<p>The example follows the statement that “the working hours shifted around the clock”. {A}.</p>'),
    it('lsat-rcs-34019', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A device is described, its advantage and then its limit are explained, a question about its use is answered, and a modern descendant is noted.', 'A theory is stated and defended against four objections.', 'Two kinds of mill are compared in equal detail and one is chosen.', 'A series of dates is given in order and then summed up.', 'A problem is posed and shown to have no solution.'],
      '<p>Paragraph 1 describes the mill; 2 gives its advantage; 3 its limit; 4 answers “Why, then, were any built at all?”, gives the cause of decline and notes the modern barrage. {A}.</p>'),
    it('lsat-rcs-34020', 4, 'function', 'The author mentions barrages across estuaries in the last paragraph primarily in order to',
      ['show that the principle of the tide mill is still being used on a larger scale', 'argue that barrages are cheaper than steam engines', 'explain why the tide mill was abandoned', 'suggest that museums should close', 'prove that the tides are predictable'],
      '<p>The author ends by saying that the old pond and gate “were an early version of a method that is still being tried”. {A}.</p>'),
    it('lsat-rcs-34021', 5, 'function', 'The question “Why, then, were any built at all?” in the last paragraph serves primarily to',
      ['turn from the limits described in the third paragraph to the reason the mills were nevertheless valued', 'show that the author doubts the facts of the first paragraph', 'introduce a new objection to tide mills', 'ask the reader to choose between the mills', 'change the subject to steam engines'],
      '<p>The third paragraph ends with limits: small output and awkward hours. The question then prompts the answer that “a small and steady supply of flour at a known time” could be worth more to a village. {A}. The author does not turn to steam engines until after the answer ({E}).</p>')
  ],
};
})();

// ---- sf-levee-effect ----
export const sf_levee_effect = (() => {
// LSAT RC passage (natural hazards and policy, structure and function): why flood walls can raise the size of later losses. Original, written for fibub.
const it = rc('p3710');
return {
  group: 'p3710',
  passage: { title: 'Passage: the wall that invites the water', passage: `<p>After a great flood, a river town usually asks for a wall. The levee, an embankment built along the river to hold its water within the channel, is one of the oldest forms of flood defence, and where it is high enough it works. A family behind a well-built levee may not see the river overflow for decades, and the land near it, once too risky to build on, becomes valuable.</p>
<p>The difficulty lies in what follows. Because the flooding seems to be over, people build houses, shops and factories on the land the levee protects, and the value of what is behind it rises year after year. When, at last, a flood larger than the levee was built for arrives, as sooner or later it will, the water that breaks through meets more property than it would have met before the wall existed. Researchers who have studied the history of flood losses in several countries have found cases in which the damage from a single great flood after levees were raised exceeded the total of the smaller floods that the levees had prevented. The pattern has been given a name, the levee effect, and it is an instance of a more general problem: a protection that reduces the frequency of harm can increase its size.</p>
<p>It would be wrong to conclude that levees should not be built. In many places they have saved lives and allowed cities to exist where they could not otherwise have done so. The more modest conclusion is that a levee should be treated as a part of a plan and not the whole of it. A town that builds one should also decide where building is allowed behind it, keep an area of land that can flood safely and so take pressure off the wall, and warn residents that protection is not the same as safety.</p>
<p>Several countries have started to act on this advice. Some have bought farmland behind their levees and given it back to the river, where the water can spread in a flood; some have set rules that limit building in the zone behind the wall; and some have placed the levee farther from the river’s edge to give the stream room. Such steps are not cheap, but they cost less than a flood that finds a town grown larger and more confident than its defences.</p>` },
  items: [
    it('lsat-rcs-34022', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain how flood walls can raise the size of later losses and to recommend that they be part of a wider plan', 'to argue that levees should never be built', 'to describe the history of every river town', 'to prove that floods are growing larger each year', 'to compare the cost of levees in several countries'],
      '<p>The passage explains the levee effect (paragraph 2) and says a levee should be “a part of a plan and not the whole of it” (paragraph 3). {A}. The author says it would be “wrong” to conclude that levees should not be built ({B}).</p>'),
    it('lsat-rcs-34023', 2, 'function', 'The statement in the first paragraph that the land near a levee “becomes valuable” serves primarily to',
      ['prepare for the later point that more property is placed behind the wall', 'show that levees never work', 'argue that land should be cheap', 'describe how a levee is built', 'suggest that families should leave the river'],
      '<p>The rising value of land leads to building behind the wall, which is the basis of the levee effect in the second paragraph. {A}.</p>'),
    it('lsat-rcs-34024', 3, 'function', 'The author mentions the researchers who have studied flood losses in several countries primarily in order to',
      ['offer evidence that the levee effect has occurred in real cases', 'show that levees are always harmful', 'argue that floods are no longer a danger', 'explain how levees are built', 'describe a plan for farmland'],
      '<p>The researchers found cases in which one great flood after levees were raised did more damage than all the smaller floods that the levees had prevented. That is evidence for the effect. {A}. The author does not say that levees are always harmful ({B}).</p>'),
    it('lsat-rcs-34025', 3, 'function', 'The sentence “It would be wrong to conclude that levees should not be built” serves primarily to',
      ['guard against a conclusion that the preceding discussion might seem to support', 'introduce a new objection to levees', 'repeat the point of the first paragraph', 'show that the author doubts the researchers', 'change the topic to farmland'],
      '<p>The second paragraph describes a harm from levees; this sentence stops the reader from over-reading it, and the author goes on to say levees have saved lives. {A}.</p>'),
    it('lsat-rcs-34026', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A defence is introduced, a hidden cost of it is explained and supported, a limited conclusion is drawn, and examples of acting on it are given.', 'A rule is stated and tested against four cases.', 'Two defences are compared and one is chosen.', 'A history of floods is given in order of date.', 'A series of objections to levees is answered one by one.'],
      '<p>Paragraph 1 introduces the levee; 2 explains and supports the levee effect; 3 draws a modest conclusion; 4 gives examples of countries acting on it. {A}.</p>'),
    it('lsat-rcs-34027', 4, 'function', 'The statement that “a protection that reduces the frequency of harm can increase its size” serves primarily to',
      ['place the levee effect within a more general pattern', 'show that levees reduce the size of floods', 'contradict the first paragraph', 'argue that no protection works', 'introduce the list of countries'],
      '<p>The sentence says that the pattern is “an instance of a more general problem”, and so widens the point beyond levees. {A}. The author does not say that no protection works ({D}).</p>'),
    it('lsat-rcs-34028', 5, 'function', 'The last paragraph relates to the third paragraph primarily in that it',
      ['gives examples of steps that match the advice given in the third paragraph', 'questions the advice given in the third paragraph', 'repeats the evidence of the second paragraph', 'argues that the advice has failed in every country', 'introduces a different subject'],
      '<p>The third paragraph advises deciding where building is allowed, keeping land that can flood safely and warning residents. The last paragraph begins “Several countries have started to act on this advice” and lists steps that match it. {A}.</p>')
  ],
};
})();

// ---- sf-semaphore-towers ----
export const sf_semaphore_towers = (() => {
// LSAT RC passage (history of communication, structure and function): the optical telegraph. Original, written for fibub.
const it = rc('p3809');
return {
  group: 'p3809',
  passage: { title: 'Passage: the telegraph that needed daylight', passage: `<p>In the 1790s the French government built a chain of towers across the country, each topped with a tall post and a set of movable arms. An operator in one tower moved the arms into a pattern, and the operator in the next tower, who watched through a telescope some ten or fifteen kilometres away, copied the pattern and passed it on. A message could cross the country in a few minutes, at a time when a rider needed days. The towers were called semaphores, from words meaning to carry a signal, and within a few decades similar lines had been built in Sweden, Britain, Russia and elsewhere.</p>
<p>It is tempting to treat the system as a clumsy ancestor of the electric telegraph, and in a sense it was. But that view hides how much ingenuity went into making the lines work. Each position of the arms stood for a letter, a number or a code word, and a code book assigned whole phrases to a single signal, so that a short sequence of movements could carry a long command. Operators were trained to copy a signal exactly and never to guess at one they could not read, since an error in one tower would be repeated by every tower after it. Inspectors checked the lines for speed and accuracy, and the best crews were rewarded.</p>
<p>The limits were as plain as the strengths. A semaphore could not work at night, in fog, in heavy rain or in a snowstorm, and in some seasons the line was idle for days. Messages were also public in the sense that anyone with a telescope could see the arms, which made the code a necessity for secrets. In the 1830s two bankers managed to learn the news from the stock exchange by bribing an operator to add a hidden sign to an ordinary message, a trick that cost the system its reputation for being above suspicion.</p>
<p>When the electric telegraph arrived, it needed only a wire, worked in any weather and could be sent in secret, and the towers fell out of use within a few years. Yet the older system had shown what a nation could do with a network of relays and a shared code. The wires that replaced it ran, in many places, along the same routes.</p>` },
  items: [
    it('lsat-rcs-34029', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to describe how a system of signal towers worked, what its strengths and limits were, and why it was replaced', 'to argue that the electric telegraph was never an improvement', 'to prove that semaphores were invented in Britain', 'to explain how a telescope is made', 'to compare the cost of towers in several countries'],
      '<p>Paragraph 1 describes the towers; 2 their ingenuity; 3 their limits; 4 their replacement. {A}. The passage says the electric telegraph replaced the towers because it needed only a wire and worked in any weather ({B}).</p>'),
    it('lsat-rcs-34030', 2, 'function', 'The first paragraph serves primarily to',
      ['describe how the towers passed a message and how fast they did so', 'argue that riders were better than semaphores', 'explain why the towers fell out of use', 'describe the bribery of an operator', 'introduce the code book'],
      '<p>The paragraph describes the arms, the telescope and the speed. {A}. The decline and the bribery come in the third and fourth paragraphs ({C}, {D}).</p>'),
    it('lsat-rcs-34031', 3, 'function', 'The author mentions that an error in one tower would be repeated by every tower after it primarily in order to',
      ['explain why operators were trained never to guess at a signal they could not read', 'argue that the system was too unreliable to use', 'show that operators were careless', 'prove that the system worked at night', 'describe how the code book was written'],
      '<p>The sentence gives the reason for the training rule just before it: operators must never guess “since an error in one tower would be repeated by every tower after it”. {A}.</p>'),
    it('lsat-rcs-34032', 3, 'function', 'The author mentions the two bankers in the third paragraph primarily in order to',
      ['give an example of how a public system could be abused, to its loss of reputation', 'show that the telegraph could be sent in secret', 'argue that operators were all honest', 'describe the speed of the line', 'explain why the towers were built'],
      '<p>The bankers’ trick is a case of the point just made, that the arms could be seen by anyone, and it “cost the system its reputation for being above suspicion”. {A}.</p>'),
    it('lsat-rcs-34033', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A system is described, a common view of it is qualified, its limits are given with an example, and its replacement is noted together with what it left behind.', 'A theory is stated and tested against three countries.', 'A history of France is given in order of date.', 'Two systems are compared and one is preferred.', 'A series of questions is posed and answered one by one.'],
      '<p>Paragraph 1 describes the system; 2 qualifies the view of it as a clumsy ancestor; 3 gives the limits and the example of the bankers; 4 notes the replacement and the legacy. {A}.</p>'),
    it('lsat-rcs-34034', 4, 'function', 'The author’s statement that the electric wires “ran, in many places, along the same routes” serves primarily to',
      ['suggest a continuity between the older system and its replacement', 'argue that the towers should have been kept', 'explain why the towers could not work at night', 'show that wires were cheaper than towers', 'introduce a new objection to the telegraph'],
      '<p>The last paragraph says the older system had shown what a nation could do with a network of relays, and the closing sentence adds that the wires followed the same routes. {A}. The author does not argue that the towers should have been kept ({B}).</p>'),
    it('lsat-rcs-34035', 5, 'function', 'The second paragraph’s opening claim that “it is tempting to treat the system as a clumsy ancestor” is used by the author primarily to',
      ['introduce a view that the paragraph then qualifies by describing the ingenuity of the system', 'show that the author agrees that the towers were clumsy', 'begin a comparison of two telegraphs', 'explain why the towers were built in France', 'announce that the passage will end with a prediction'],
      '<p>The paragraph grants that “in a sense it was” an ancestor, then adds “but that view hides how much ingenuity went into making the lines work”, and goes on to give the code book and the training. {A}. The author does not simply agree that the towers were clumsy ({B}).</p>')
  ],
};
})();

// ---- sf-carillon-bells ----
export const sf_carillon_bells = (() => {
// LSAT RC passage (music and craft, structure and function): how a carillon works and why it came to be tuned. Original, written for fibub.
const it = rc('p3810');
return {
  group: 'p3810',
  passage: { title: 'Passage: the keyboard in the tower', passage: `<p>A carillon is a set of at least twenty-three bells hung in a tower and played from a keyboard. The player sits at a console of wooden batons, which are struck with the sides of the closed fists, and a row of pedals that sound the largest bells with the feet. Each baton is joined by wire to a clapper inside a bell, so that the player can strike a single bell hard or soft and so shape a tune. The instrument grew up in the towns of the Low Countries in the sixteenth and seventeenth centuries, where bell-ringers had long chimed the hours on a few bells and now wanted something that could play a tune.</p>
<p>The early carillons sounded poorly. A single bell does not give a pure note but a mixture of tones, some of which are not in harmony with each other, and when several bells were rung together, the clash was often unpleasant. For a church bell that rang alone it hardly mattered, but for a carillon it was a defect that no skill at the keyboard could remove. The remedy was found in the seventeenth century by two brothers who were bell-founders. They learned to shape the inside of a bell by turning away metal, so that its main tones were in tune with one another, and then to tune a whole set so that the notes of one bell agreed with those of the next.</p>
<p>The result was an instrument that could play chords and music of some richness, but one with a particular character. A bell’s tone dies away slowly, and notes played in quick succession overlap, so the music that suits it is slow or built from simple melodies. A player cannot make a note louder after striking it, as a singer or violinist can, and so the expression lies in how hard a note is struck at the beginning. Skilled players have learned to turn these limits to advantage, and a tune that is simple on paper can acquire a depth that no other instrument gives it.</p>
<p>Because a carillon is heard outdoors, over rooftops, its audience is not seated in front of it. People pass on a street, hear a few bars and go on. In that sense the player addresses a town and not a hall, and the best of them choose their music with the passing listener in mind.</p>` },
  items: [
    it('lsat-rcs-34036', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain how a carillon is played, how its bells came to be tuned, and what kind of music suits it', 'to argue that the carillon is better than the organ', 'to describe the history of the Low Countries', 'to prove that a bell cannot sound in tune', 'to instruct the reader in how to cast a bell'],
      '<p>Paragraph 1 describes the instrument; 2 explains the tuning; 3 describes its character; 4 the way it is heard. {A}. The passage does not compare it with the organ ({B}).</p>'),
    it('lsat-rcs-34037', 2, 'function', 'The first paragraph serves primarily to',
      ['describe the parts of a carillon and where the instrument began', 'argue that bell-ringers were poor musicians', 'explain how the tuning problem was solved', 'describe the audience of the player', 'compare a carillon with a church bell'],
      '<p>The paragraph describes the bells, batons, pedals and wires, and says where the instrument grew up. {A}. The tuning is the subject of the second paragraph ({C}).</p>'),
    it('lsat-rcs-34038', 3, 'function', 'The author mentions the church bell that rang alone in the second paragraph primarily in order to',
      ['show that the clash of tones mattered little for a single bell but a great deal for a carillon', 'argue that church bells are better than carillons', 'explain how clappers are joined to batons', 'prove that bells cannot be tuned', 'describe the work of the two brothers'],
      '<p>The sentence says that “for a church bell that rang alone it hardly mattered, but for a carillon it was a defect”. {A}.</p>'),
    it('lsat-rcs-34039', 3, 'function', 'The author mentions that a player cannot make a note louder after striking it primarily in order to',
      ['explain why expression must lie in how hard each note is struck at the start', 'argue that carillons are inferior to violins', 'show that a carillon cannot play chords', 'describe how pedals are used', 'prove that bells die away quickly'],
      '<p>The sentence goes on, “and so the expression lies in how hard a note is struck at the beginning”. {A}. The author says the limit can be turned to advantage, so {B} misses the tone of the paragraph.</p>'),
    it('lsat-rcs-34040', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An instrument is described, a defect in its early form is explained together with the remedy, the character of the resulting music is discussed, and a note on its audience is added.', 'A theory of sound is stated and tested on several bells.', 'Two instruments are compared and one is chosen.', 'A history is given in order of date, with no discussion.', 'A problem is posed and shown to have no remedy.'],
      '<p>Paragraph 1 describes the carillon; 2 gives the defect and the remedy; 3 the character of the music; 4 the audience. {A}.</p>'),
    it('lsat-rcs-34041', 4, 'function', 'The author’s statement that a simple tune can acquire “a depth that no other instrument gives it” serves primarily to',
      ['show that the limits of the instrument can become sources of its particular strength', 'argue that carillons should play only simple tunes', 'suggest that bells are easy to play', 'explain why the Low Countries built towers', 'introduce a new objection to the tuning of bells'],
      '<p>The sentence follows the account of the limits and says that “skilled players have learned to turn these limits to advantage”. {A}. The author does not say that carillons should play only simple tunes, only that the music that suits them is slow or built from simple melodies ({B}).</p>'),
    it('lsat-rcs-34042', 5, 'function', 'The final paragraph, which says that the player addresses “a town and not a hall”, functions primarily to',
      ['draw a consequence of the instrument’s outdoor setting for the player’s choice of music', 'return to the problem of tuning', 'describe the console of the carillon', 'give an example of a famous player', 'argue that concert halls should be closed'],
      '<p>The paragraph begins with the fact that a carillon is heard outdoors and ends with the point that the best players “choose their music with the passing listener in mind”. {A}. The tuning problem belongs to the second paragraph ({B}).</p>')
  ],
};
})();

// ---- sf-heliograph ----
export const sf_heliograph = (() => {
// LSAT RC passage (technology history, structure and function): the heliograph and its limits. Original, written for fibub.
const it = rc('p3905');
return {
  group: 'p3905',
  passage: { title: 'Passage: messages carried by sunlight', passage: `<p>Before the telephone and the radio, an army in rough country had a problem of distance. A general on one hill could not speak to a column ten or fifty kilometres away, and a rider could take a day to carry a message that the moment required in an hour. One answer, used by several armies from the late nineteenth century, was the heliograph, an instrument that sends messages by flashes of sunlight.</p>
<p>The device is simple: a mirror on a tripod that catches the sun and throws a beam towards a distant station, and a key or shutter that lets the operator break the beam into short and long flashes. These are read as the dots and dashes of the Morse code. The beam of a good mirror can be seen from a hundred kilometres or more in clear air, far beyond the range of a flag or a lamp, and a trained operator can send a message of some length in a few minutes. Two stations could answer each other, one flashing while the other watched through a small telescope.</p>
<p>The heliograph had limits, and they shaped how it was used. It needed sunshine, so it was useless at night and in cloud. It needed a clear line of sight, which in broken country could be had only from a few high points. And the operator had to know where the other station was, since a beam that missed it would be seen by no one. For this reason, signal officers surveyed their lines beforehand and sent small parties to occupy the summits, a task that was dangerous in country held by an enemy. Weather could also defeat a careful plan, since a line that had worked for weeks might be lost to a single hazy day.</p>
<p>The beam’s range raised a further problem. Anyone in the line of its path could see it, so a message sent in plain code might be read by an enemy, and a station that sent flashes could be located by the flashes themselves. Operators therefore used cipher for anything of importance and, when they could, signalled from the shade of a rock to hide the apparatus. Yet the cost of these precautions was small beside the benefit: for the first time, commanders had quick news from posts that had been out of reach. In many campaigns the heliograph was the fastest link between the front and the rear, until the radio replaced it.</p>` },
  items: [
    it('lsat-rcs-34043', 2, 'function', 'The first paragraph serves primarily to',
      ['introduce a problem of distance and the device used to meet it', 'describe the parts of the heliograph in detail', 'argue that the radio was a poor invention', 'explain how Morse code works', 'compare armies of different countries'],
      '<p>The first paragraph sets out the problem of distance in rough country and names the heliograph as “one answer”. {A}. The parts of the device are described in the second paragraph ({B}).</p>'),
    it('lsat-rcs-34044', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain how the heliograph worked and how its strengths and limits shaped its use', 'to argue that signalling by sunlight was better than the radio', 'to describe the history of the Morse code', 'to prove that mirrors cannot be used in cloud', 'to instruct readers in how to build a mirror'],
      '<p>The passage names the problem, describes the device, explains its limits and their effects, and weighs the benefit. {A}. It does not argue that the heliograph beat the radio ({B}), and the Morse code is only mentioned.</p>'),
    it('lsat-rcs-34045', 3, 'function', 'The author mentions the range of “a flag or a lamp” primarily in order to',
      ['show how far beyond other means of signalling the beam of a mirror could reach', 'argue that flags are better than mirrors', 'explain why operators used cipher', 'describe how a lamp is lit', 'suggest that the heliograph could work at night'],
      '<p>The sentence says that the beam can be seen from a hundred kilometres or more, “far beyond the range of a flag or a lamp”. {A}. The heliograph could not work at night ({E}).</p>'),
    it('lsat-rcs-34046', 3, 'function', 'The third paragraph serves primarily to',
      ['explain how the limits of the instrument determined the way it was used', 'argue that signal officers were careless', 'show that the heliograph could be used only by day and so was useless', 'describe the work of the enemy', 'introduce the problem of distance'],
      '<p>The paragraph begins, “The heliograph had limits, and they shaped how it was used”, and goes on to say why officers surveyed lines and occupied summits. {A}. The author does not call the instrument useless ({C}); the next paragraph says the benefit outweighed the costs.</p>'),
    it('lsat-rcs-34047', 4, 'function', 'The author mentions the use of cipher and of signalling from the shade of a rock primarily in order to',
      ['give examples of precautions taken because the beam could be seen by others', 'show that the heliograph worked best in the shade', 'argue that messages were never read by the enemy', 'explain how the mirror caught the sun', 'describe the training of operators'],
      '<p>The fourth paragraph says that anyone in the path could see the beam, and that operators “therefore” used cipher and shade. {A}. The shade was for hiding the apparatus, not for helping the mirror ({B}).</p>'),
    it('lsat-rcs-34048', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is introduced, the device that answered it is described, its limits and their effects are explained, and a further problem and its remedy are given.', 'A theory is stated and tested on several devices.', 'Two instruments are compared and the better one is chosen.', 'A history is given in order of date with no discussion.', 'A problem is posed and shown to have no remedy.'],
      '<p>Paragraph 1 introduces the problem and the device; 2 describes it; 3 explains its limits; 4 gives the further problem of visibility and the precautions. {A}.</p>'),
    it('lsat-rcs-34049', 5, 'function', 'The final sentence of the passage, which says that the heliograph was the fastest link “until the radio replaced it”, serves primarily to',
      ['place the instrument in time and indicate that its usefulness ended with a better means of signalling', 'argue that the radio was less reliable', 'suggest that armies stopped using signals', 'restate the problem of distance', 'explain how the mirror was aimed'],
      '<p>The sentence says that the heliograph was the fastest link in many campaigns, and that the radio later replaced it. This sets the device in its period and gives the reason its use ended. {A}. Nothing in the passage says the radio was less reliable ({B}).</p>'),
  ],
};
})();

// ---- sf-lift-brake ----
export const sf_lift_brake = (() => {
// LSAT RC passage (technology history, structure and function): the safety brake and tall buildings. Original, written for fibub.
const it = rc('p4001');
return {
  group: 'p4001',
  passage: { title: 'Passage: the brake that made buildings tall', passage: `<p>Hoisting platforms were in use in warehouses and mines long before anyone thought of using one to carry people. Their weakness was a single rope. If the rope frayed and snapped, the platform fell, and since the loads were goods and the operators were few, owners accepted this risk as part of the trade. A hoist that carried a passenger would be another matter, and for a long time almost no one was willing to ride one; miners and warehouse hands rode them only when they had no choice.</p>
<p>The inventor who changed this did not make the rope stronger. His device was a spring-loaded set of toothed bars mounted on the platform and engaged with notches in the guide rails along each side of the shaft. While the rope was taut, it held the bars away from the rails. If the rope parted, the tension vanished, the springs pushed the bars into the notches, and the platform locked in place. The design was clever because the failure itself, the loss of tension, was the signal that set the brake. Nothing had to be switched on by a person, and the brake could not fail to act because a part had been forgotten.</p>
<p>The inventor was also a showman. At a public exhibition he rode a platform lifted high above a crowd and ordered the rope cut with an axe. The platform dropped a short way and stopped. The demonstration was probably worth more than any amount of engineering description, because it let ordinary people see the brake work. Newspapers carried the story the next day, and the exhibition was repeated in other cities. Orders for passenger hoists followed.</p>
<p>The effect on cities was larger than anyone had foreseen. Until then, upper floors had been the cheap ones, since few people wanted to climb stairs to reach them, and buildings of more than five or six storeys were rare. Once people could ride safely, the pattern reversed: upper floors, with their light and air, became the dear ones, and owners found that taller buildings brought more rent from the same plot of land. A device meant to make a single machine safer had changed what builders could profitably build. Offices could now be placed high above the noise of the street, and the city began to grow upward.</p>` },
  items: [
    it('lsat-rcs-34050', 2, 'function', 'The first paragraph serves primarily to',
      ['explain why hoists were not used to carry people before the safety brake', 'argue that hoists should never carry goods', 'describe how the brake works', 'present the author’s main conclusion', 'show that mines were safer than warehouses'],
      '<p>The first paragraph describes the weakness of a single rope and says that “almost no one was willing to ride” a hoist. {A}. The brake itself is described in the second paragraph ({C}).</p>'),
    it('lsat-rcs-34051', 2, 'detail', 'According to the passage, while the rope is taut the toothed bars are',
      ['held away from the guide rails', 'locked into the notches', 'removed from the platform', 'attached to the rope’s end', 'switched on by the operator'],
      '<p>Paragraph 2: “While the rope was taut, it held the bars away from the rails.” {A}. They engage only when tension is lost ({B}).</p>'),
    it('lsat-rcs-34052', 3, 'function', 'The author mentions that “the failure itself ... was the signal that set the brake” primarily in order to',
      ['explain why the design was clever', 'argue that the brake was unreliable', 'show that the rope was strong', 'describe the inventor’s axe', 'suggest that operators should be trained'],
      '<p>The sentence explains why the design was “clever”: the brake needed no person to act and could not be forgotten. {A}.</p>'),
    it('lsat-rcs-34053', 3, 'inference', 'The passage most strongly suggests that, without the public exhibition, orders for passenger hoists would have been',
      ['slower to come, since people would have had less reason to trust the brake', 'unchanged', 'more numerous', 'impossible, since the brake would not have worked', 'limited to mines'],
      '<p>The author says the demonstration “was probably worth more than any amount of engineering description” because it let people “see the brake work”. That suggests that, without it, trust and orders would have come more slowly. {A}. The passage does not say the brake would have failed ({D}).</p>'),
    it('lsat-rcs-34054', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is described, a solution and its principle are explained, a demonstration is recounted, and a wider consequence is traced.', 'A theory is stated, tested and abandoned.', 'Two inventions are compared, and the author prefers one.', 'A history of buildings is given in order of height.', 'A criticism of an invention is made and then withdrawn.'],
      '<p>Paragraph 1: the problem of the single rope. Paragraph 2: the brake and how it works. Paragraph 3: the public demonstration. Paragraph 4: the effect on cities. {A}.</p>'),
    it('lsat-rcs-34055', 4, 'function', 'The main purpose of the last paragraph is to',
      ['show that an invention intended to improve safety had large and unforeseen effects on how cities were built', 'argue that tall buildings are unsafe', 'describe how rents are set', 'explain why upper floors have more air', 'suggest that stairs should be removed'],
      '<p>The paragraph traces how safe lifts changed which floors were dear and how tall buildings could be built, an effect “larger than anyone had foreseen”. {A}.</p>'),
    it('lsat-rcs-34056', 5, 'analogy', 'The brake’s design, in which the loss of the rope’s tension is what sets it, is most analogous to which one of the following?',
      ['A train brake that is held off by air pressure and applies itself whenever the pressure in the line is lost', 'A smoke alarm whose battery must be changed once a year', 'A fire door that the last person to leave must remember to close', 'A lamp that a guard turns on when she sees a ship', 'A padlock that opens with a key kept by the owner'],
      '<p>In the brake, a held-off device acts automatically when the thing holding it off disappears. The train brake works the same way: {A}. In the others, a person must act or remember to act.</p>'),
  ],
};
})();

// ---- sf-caravanserais ----
export const sf_caravanserais = (() => {
// LSAT RC passage (trade history, structure and function): caravanserais along overland trade routes. Original, written for fibub.
const it = rc('p4105');
return {
  group: 'p4105',
  passage: { title: 'Passage: inns for camels', passage: `<p>A merchant crossing the dry plateaus of Central Asia and Persia in the thirteenth century faced a danger that had little to do with robbers or weather: the next safe place to sleep might be too far to reach. Camels loaded with goods cover about thirty kilometres a day, and the journey between towns could take weeks across country with few wells. Rulers who wished to draw trade through their lands answered the problem with the caravanserai, a walled inn built beside the road, usually a day's march from the last one.</p>
<p>The plan of the building was almost always the same. A single gate, wide enough for a loaded camel and closed at night, led into a square courtyard, with a well or cistern at its centre. Round the courtyard ran a row of rooms, raised a little above the ground, where merchants slept and kept their goods under their own eyes. The animals were housed in stables on the ground floor or in a separate court. The single gate was not a matter of style. It meant that a small staff could guard the whole building, and that a traveller who had arrived with a valuable cargo could sleep behind a locked door.</p>
<p>The rulers who paid for these buildings did not do so out of kindness. Each caravanserai was supported by the revenue from a nearby village, from shops attached to the inn, or from a gift, which was legally set aside to pay for its upkeep. In return, a traveller was lodged and fed for three days at no charge. The expense was repaid many times over in the tolls and taxes that a busy road brought in, and in the supplies and craftsmen that settled around each inn. Some inns grew into market towns, and a number of the towns that still stand along the old routes began as an inn and a well.</p>
<p>The system had a weakness that rulers rarely noticed in good times. A chain of inns served the trade only so long as every link was kept up. Where a dynasty fell and its endowments lapsed, a roof might collapse or a well silt up, and the day's march between the two nearest shelters would stretch, perhaps, to two. Merchants then shifted their goods to another road, and a route that had flourished for a century could be abandoned within a decade.</p>` },
  items: [
    it('lsat-rcs-34057', 2, 'function', 'The first paragraph serves primarily to',
      ['describe a problem faced by merchants on long overland routes and introduce the building that rulers built to meet it', 'argue that merchants should have used horses instead of camels', 'give the plan of a caravanserai in detail', 'explain how rulers collected taxes', 'present the author’s main conclusion'],
      '<p>The first paragraph sets out the problem of distance between safe stops and names the caravanserai as the answer. {A}. The plan is described in the second paragraph ({C}).</p>'),
    it('lsat-rcs-34058', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain why caravanserais were built, how they were arranged and paid for, and what made the system fragile', 'to argue that caravanserais were the most beautiful buildings of their time', 'to describe how camels are trained', 'to prove that rulers were generous', 'to compare caravanserais with modern hotels'],
      '<p>The passage covers the problem, the plan, the funding and the weakness of the system. {A}. Rulers did not act “out of kindness” ({D}).</p>'),
    it('lsat-rcs-34059', 3, 'function', 'The author mentions that the gate was “not a matter of style” primarily in order to',
      ['explain that the single gate served a practical purpose connected with guarding the building and its guests', 'argue that the gate was ugly', 'show that the gate was too narrow for camels', 'suggest that the building had no guards', 'describe the rooms above the courtyard'],
      '<p>The next sentence says that the single gate meant “a small staff could guard the whole building” and travellers could sleep securely. {A}. The gate was “wide enough for a loaded camel” ({C}).</p>'),
    it('lsat-rcs-34060', 3, 'function', 'The third paragraph serves primarily to',
      ['show that rulers paid for caravanserais because the trade they supported repaid the expense', 'argue that travellers should pay for their lodging', 'describe the rooms in a caravanserai', 'explain why camels travel thirty kilometres a day', 'criticise the rulers who built caravanserais'],
      '<p>The paragraph says the rulers did not build the inns out of kindness, describes how upkeep was funded, and says the cost “was repaid many times over”. {A}. Travellers were lodged for three days at no charge ({B}).</p>'),
    it('lsat-rcs-34061', 4, 'function', 'The author’s reference to towns that “began as an inn and a well” serves primarily to',
      ['give an example of a lasting effect that caravanserais had on the places around them', 'suggest that the wells were poorly made', 'argue that towns are better than inns', 'show that caravanserais were never abandoned', 'explain how the inns were guarded'],
      '<p>The sentence follows the point that supplies and craftsmen settled around each inn, and shows a lasting result: some inns grew into market towns. {A}. The next paragraph says that routes were sometimes abandoned ({D}).</p>'),
    it('lsat-rcs-34062', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is stated, the building that answered it is described, the reasons for building it are given, and a weakness of the system is noted.', 'A theory is proposed, tested and rejected.', 'Two kinds of building are compared and one is preferred.', 'A history is given in order of date with no discussion.', 'A claim is made and then qualified in each paragraph.'],
      '<p>Paragraph 1: the problem. Paragraph 2: the plan of the building. Paragraph 3: why rulers paid for it. Paragraph 4: the weakness of a chain of inns. {A}.</p>'),
    it('lsat-rcs-34063', 5, 'function', 'The last paragraph’s remark that a day’s march “would stretch, perhaps, to two” serves primarily to',
      ['illustrate how the failure of a single inn could undo the usefulness of the whole chain', 'show that camels could not travel for two days', 'argue that merchants should have carried more water', 'suggest that rulers had no interest in trade', 'describe the layout of the courtyard'],
      '<p>The paragraph says that a chain “served the trade only so long as every link was kept up”. When one inn failed, the distance between shelters doubled, and merchants left. {A}. Camels cover about thirty kilometres a day, so two days is a long gap, but the point is not that they could not manage it ({B}).</p>'),
  ],
};
})();

// ---- sf-diplomatic-immunity ----
export const sf_diplomatic_immunity = (() => {
// LSAT RC passage (law, structure and function): why diplomats are protected from local courts. Original, written for fibub.
const it = rc('p4122');
return {
  group: 'p4122',
  passage: { title: 'Passage: the envoy beyond the court', passage: `<p>A diplomat who parks a car in front of a hospital entrance, fails to pay the fine and ignores a summons is, in most countries, immune from the local courts. To many citizens this seems a scandal, and cases that capture public attention, in which a diplomat has injured a pedestrian or refused to pay rent, are quoted as proof that the rule is a privilege of the powerful. The rule is nevertheless one of the oldest and most widely observed in international law, and its survival requires explanation.</p>
<p>Two explanations have been offered over the centuries. The first, which prevailed until the seventeenth century, held that an ambassador was a kind of extension of the ruler who sent him and so stood outside the reach of the host’s laws, as though he were still on his own country’s soil. The theory was picturesque and gave rise to the idea that an embassy is foreign territory. It does not, however, fit the facts: ordinary matters such as births and contracts at an embassy are governed by the host country’s law, and a person who commits a crime outside the building cannot claim to have done so abroad. The second explanation, now generally accepted, is that immunity is needed for the functions of the diplomat. An envoy who could be arrested on a charge brought by a hostile government, or sued by anyone with a grievance against his country, could not speak freely or carry out his instructions. The rule protects the office, not the person.</p>
<p>The functional account also explains the limits of the rule. A diplomat is immune from arrest and from most lawsuits, but he is bound to obey the laws of the country where he serves, and a failure to do so is a breach of duty even if no court can punish it. The sending country may waive the immunity, and is often asked to do so in a serious case. The host country has remedies of its own: it may protest, it may declare the offender unwelcome, requiring him to leave, and it may restrict the rights of the other side’s diplomats in return. Because every country both sends and receives diplomats, none has an interest in letting the system be abused.</p>
<p>The last point is the most important one. The rule does not rely chiefly on the law, but on reciprocity. A state that mistreated the envoys of another would expect the same treatment of its own, in places where they are far from home and have no friends. The rule is kept because each state gains more from a reliable system than it could gain from a single act of enforcement, and the scandalous cases, though real, are the price that all states pay for it.</p>
<p>This does not make the scandals acceptable. The proper reply is to use the remedies that already exist, and to press the sending country to waive immunity for serious wrongs.</p>` },
  items: [
    it('lsat-rcm-34181', 3, 'function', 'The primary function of the first paragraph is to',
      ['present a common public reaction to diplomatic immunity and raise the question of why the rule survives', 'argue that diplomats should be tried locally', 'describe the history of embassies', 'explain the doctrine of reciprocity', 'compare two legal systems'],
      '<p>The paragraph describes cases that seem a scandal and ends by saying that the rule’s “survival requires explanation”. {A}. The history comes in the next paragraph ({C}).</p>'),
    it('lsat-rcm-34182', 3, 'function', 'The author mentions that births and contracts at an embassy are governed by the host country’s law primarily in order to',
      ['show that the theory that an embassy is foreign territory does not fit the facts', 'argue that embassies should be closed', 'describe how diplomats are chosen', 'prove that immunity does not exist', 'explain how immunity is waived'],
      '<p>The sentence is offered to show that the first explanation “does not … fit the facts”. {A}. It does not say that immunity does not exist ({D}).</p>'),
    it('lsat-rcm-34183', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzling rule is introduced, two explanations of it are considered and one preferred, the limits of the rule and its real basis are described, and a conclusion about how to respond to abuses is drawn.', 'A history of embassies is given in order of date.', 'Two rules are compared and one is rejected.', 'A series of cases is described and then summarised.', 'A theory is stated and then refuted by experiment.'],
      '<p>Paragraph 1 introduces the puzzle; 2 gives two explanations; 3 the limits; 4 reciprocity; 5 the response. {A}. The others do not fit.</p>'),
    it('lsat-rcm-34184', 4, 'function', 'The third paragraph serves primarily to',
      ['show that the functional account explains both the protection and the limits of diplomatic immunity', 'argue that diplomats should obey no laws', 'describe how ambassadors are appointed', 'restate the first theory', 'argue that the sending country should never waive immunity'],
      '<p>The paragraph begins “The functional account also explains the limits of the rule” and lists the remedies. {A}. The sending country may waive immunity and is often asked to ({E}).</p>'),
    it('lsat-rcm-34185', 3, 'inference', 'The passage suggests that a country which mistreated the envoys of another would',
      ['risk similar treatment of its own envoys abroad', 'gain an advantage in every dispute', 'be required to waive its immunity', 'lose the right to send envoys', 'have no remedies against the other country'],
      '<p>The fourth paragraph says such a state “would expect the same treatment of its own”. {A}. Nothing suggests that it would lose the right to send envoys ({D}).</p>'),
    it('lsat-rcm-34186', 5, 'analogy', 'The author’s account of why immunity protects the office and not the person is most analogous to which one of the following?',
      ['A judge cannot be sued for a ruling made in court, because the protection is there to let judges decide without fear, and not to benefit the person who holds the post', 'A shopkeeper is given a licence because he is wealthy', 'A student is excused from class because she is popular', 'A driver is allowed to speed because he is late', 'A guest is given a seat because he arrived first'],
      '<p>The author says the rule exists for the function and not the individual. {A} matches. In the others the privilege is personal.</p>'),
    it('lsat-rcm-34187', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s claim that reciprocity is the main reason diplomatic immunity is respected?',
      ['States that have no diplomats abroad and so have nothing to fear from retaliation respect the immunity of foreign envoys as fully as states with many envoys.', 'Some diplomats ignore parking fines.', 'Sending countries may waive immunity.', 'Embassies are not foreign territory.', 'Host countries may declare diplomats unwelcome.'],
      '<p>If states that cannot be paid back in kind respect the rule as fully, reciprocity cannot be the main reason. {A}. The other options do not bear on why the rule is respected.</p>'),
  ],
};
})();

// ---- sf-volcanic-winter ----
export const sf_volcanic_winter = (() => {
// LSAT RC passage (natural science, structure and function): how a large eruption can cool the climate. Original, written for fibub.
const it = rc('p4123');
return {
  group: 'p4123',
  passage: { title: 'Passage: the year the sun was dim', passage: `<p>In the nineteenth century, a mountain on an island in the tropics erupted with a force that was heard thousands of kilometres away. In the following year, much of the northern hemisphere had a summer so cold that crops failed, and it came to be called the year without a summer. The two events were connected, though it took scientists a long time to say how. The explanation lies not in the ash that fell near the volcano, which settled within days, but in a gas that rose far above it.</p>
<p>A large eruption throws ash and gases to heights of tens of kilometres, above the layer of the atmosphere where weather occurs. Among the gases is sulphur dioxide, which reacts with water vapour to form tiny droplets of sulphuric acid. These droplets form a haze in the upper atmosphere, called the stratosphere, where there is little rain to wash them out. They remain for a year or two, and winds carry them around the earth. The haze reflects a part of the sunlight that would otherwise warm the surface and scatters another part, so that less heat reaches the ground. Measurements after major eruptions show that the average temperature of the earth falls by a fraction of a degree for a year or two before recovering.</p>
<p>The cooling is small on average but uneven, and the unevenness matters. The land cools more than the sea, and summer rainfall in some regions fails, since a cooler surface drives weaker monsoons. In some regions, the haze also changes the pattern of winds, so that winters in northern lands become milder instead of colder in the first season after the eruption. The effects on harvests come from the combination: a short growing season in one place, drought in another, and floods elsewhere. In the early nineteenth century, when most people lived on what they could grow near their homes, a few cold summers brought famine.</p>
<p>Evidence of past eruptions can be read from ice. Layers of snow that fell in the years after an eruption carry traces of sulphur that can be measured in cores from Greenland and Antarctica. When the same trace appears at the same depth in both, it shows that the haze spread across the globe, and the record can be matched against tree rings, which show narrow growth after cold summers. The comparison has revealed several large eruptions in the past two thousand years that were not recorded in any written account, though their effects were felt.</p>
<p>This work has a bearing on the present. It shows that the climate responds to changes in sunlight reaching the surface, and it provides a natural experiment from which models can be tested. It also reminds us that an eruption on the scale of the largest of the last millennium, which can be expected to occur again, would disturb harvests worldwide, and that the world’s stores of food and its means of moving them are the protections that matter most.</p>` },
  items: [
    it('lsat-rcm-34188', 3, 'function', 'The primary function of the first paragraph is to',
      ['introduce an event in which a volcano was followed by a cold summer and to say that the explanation lies in a gas high above it', 'describe how ice cores are drilled', 'argue that ash is harmless', 'explain the cause of monsoons', 'give the history of the tropics'],
      '<p>The paragraph describes the eruption and the year without a summer, then says that the explanation lies “in a gas that rose far above it”. {A}. Ice cores come in the fourth paragraph ({B}).</p>'),
    it('lsat-rcm-34189', 3, 'function', 'The author mentions that the stratosphere has little rain primarily in order to',
      ['explain why the droplets of sulphuric acid remain there for a year or two', 'argue that rain causes eruptions', 'show that ash is washed out quickly', 'describe how sulphur dioxide is formed', 'explain why summers fail'],
      '<p>The sentence says there is little rain “to wash them out”, so that the haze lasts. {A}. It is the ash near the volcano that settles quickly ({C}).</p>'),
    it('lsat-rcm-34190', 4, 'function', 'The third paragraph serves primarily to',
      ['show that a small average cooling can produce unequal effects that together damaged harvests', 'argue that the sea cools more than the land', 'describe the history of famines', 'prove that monsoons are unaffected', 'show that winters always become colder'],
      '<p>The paragraph says the cooling is small on average “but uneven, and the unevenness matters”. {A}. It says the land cools more than the sea ({B}), and some winters become milder ({E}).</p>'),
    it('lsat-rcm-34191', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An event is introduced, the mechanism behind it is explained, the uneven effects are described, the way past events are detected is given, and the present bearing of the work is stated.', 'A theory is stated and tested by a single experiment.', 'Two eruptions are compared and one is preferred.', 'A series of objections is raised and answered.', 'A history of volcanoes is given in order of date.'],
      '<p>Paragraph 1 introduces the event; 2 explains the haze; 3 describes the effects; 4 the evidence from ice; 5 the present bearing. {A}. The others do not fit.</p>'),
    it('lsat-rcm-34192', 3, 'inference', 'The passage suggests that an eruption which sent its gases only a few kilometres high, below the layer where weather occurs, would probably',
      ['cool the earth less, because the droplets would be washed out by rain more quickly', 'cool the earth more, because the gases would stay longer', 'have no effect on ash', 'form no sulphur dioxide', 'cause a longer cooling'],
      '<p>The haze lasts because of the lack of rain in the stratosphere; lower gases would be washed out sooner. {A}. The opposite holds for {B} and {E}.</p>'),
    it('lsat-rcm-34193', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the author’s claim that sulphur traces in ice cores show that a haze spread across the globe?',
      ['In many cases, the sulphur layers in Greenland and Antarctica match in depth and date with the narrow growth rings in trees that grew in widely separated regions.', 'Ice cores can be drilled in Greenland.', 'Volcanoes erupt in the tropics.', 'Some eruptions are recorded in writing.', 'Tree rings are narrow in cold years.'],
      '<p>Matching layers in both polar regions and in trees on several continents support the claim of a global haze. {A}. The other options do not bear on the spread of the haze.</p>'),
    it('lsat-rcm-34194', 5, 'application', 'Which one of the following claims would the author be most likely to regard as going beyond the evidence in the passage?',
      ['“An eruption of the size of the largest of the last millennium would end all farming on earth.”', '“Large eruptions have cooled the climate for a year or two.”', '“Sulphuric acid droplets scatter and reflect sunlight.”', '“The cold summers of the nineteenth century brought famine in places.”', '“Stores of food protect people against the effects of an eruption.”'],
      '<p>The author says that an eruption would “disturb harvests worldwide”, not that it would end all farming. {A} goes beyond that. The others state what the passage reports or suggests.</p>'),
  ],
};
})();

// ---- sf-voluntary-associations ----
export const sf_voluntary_associations = (() => {
// LSAT RC passage (social science, structure and function): clubs, societies and the habits of cooperation. Original, written for fibub.
const it = rc('p4124');
return {
  group: 'p4124',
  passage: { title: 'Passage: the habit of joining', passage: `<p>Observers of the early United States remarked on how readily its people formed associations: for charity, for trade, for the improvement of roads, for reading together. A visitor in the 1830s saw in this habit the secret of the young country’s success, and the observation has been repeated ever since. The claim has two parts, which are often run together. The first is that a society with many associations is one in which people trust one another and cooperate. The second is that the associations produce that trust. The evidence for the first is good; the evidence for the second is much weaker.</p>
<p>The case that associations produce trust rests on a plausible mechanism. A member of a choir or a committee meets the same people repeatedly, works with them toward a goal and learns that they can be relied upon. The experience of cooperation in a small group, the argument goes, spreads as a habit and makes a person more willing to trust strangers. Associations also teach skills: to run a meeting, to keep accounts, to persuade without commanding. These skills are then used in public life, so that societies with many associations find it easier to organise for common ends.</p>
<p>The difficulty is that the observed link could be explained in the opposite way. People who already trust others are more likely to join associations, and people who distrust them stay at home. If this is so, the trust that is found among members is the cause of the joining and not its result, and a programme that encouraged people to join would not raise the level of trust in a society. Studies that follow the same individuals over time can help to distinguish the two. Some find that those who join groups afterwards do show a rise in trust, and that the rise is larger for people who joined groups that met face to face. Others find that the rise is small once the earlier attitudes of the joiners are taken into account. The honest summary is that both processes seem to operate, and that no one knows the proportions.</p>
<p>A further complication is that not every association builds trust beyond its own walls. A club that draws its members from a single family, firm or neighbourhood may strengthen ties within the group and increase suspicion of those outside it. The associations that build wide trust seem to be those whose members come from different backgrounds, which are rarer than the associations that gather people who are alike.</p>
<p>These cautions do not refute the old observation. They suggest that to rely on associations to repair a society’s trust is to expect more of them than the evidence supports. The sensible policy is to make joining easy, to support the kinds of association that mix people, and to avoid promising a general cure.</p>` },
  items: [
    it('lsat-rcm-34195', 3, 'function', 'The primary function of the first paragraph is to',
      ['state a long-standing observation and separate it into two claims that differ in the strength of their support', 'argue that associations should be banned', 'describe the history of the United States', 'explain how trust is measured', 'compare two societies'],
      '<p>The paragraph gives the observation and then says it has two parts, the first well supported and the second less so. {A}. It does not discuss banning associations ({B}).</p>'),
    it('lsat-rcm-34196', 3, 'function', 'The author discusses studies that follow the same individuals over time primarily in order to',
      ['show how researchers try to separate the effect of joining on trust from the effect of trust on joining', 'prove that associations always raise trust', 'argue that individuals cannot be studied', 'show that choirs are better than committees', 'explain how skills are taught'],
      '<p>The studies are introduced as helping “to distinguish the two” possible explanations. {A}. The results are mixed, so they do not prove that associations always raise trust ({B}).</p>'),
    it('lsat-rcm-34197', 4, 'function', 'The fourth paragraph serves primarily to',
      ['add a qualification: that associations of like members may not build trust beyond themselves', 'argue that clubs are harmful', 'give new evidence that trust causes joining', 'restate the visitor’s observation', 'describe how skills are taught'],
      '<p>The paragraph begins “A further complication” and says that clubs of like people may increase suspicion of outsiders. {A}. It does not say that clubs are harmful in general ({B}).</p>'),
    it('lsat-rcm-34198', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A claim is stated and divided, an argument for one part is given, an alternative explanation is raised and the evidence assessed, a further complication is added, and a policy conclusion is drawn.', 'A theory is proposed and confirmed by one study.', 'Two societies are compared and one is preferred.', 'A series of associations is described in order of date.', 'A rule is stated and applied to several cases.'],
      '<p>Paragraph 1 states and divides the claim; 2 gives the case for the second part; 3 raises the opposite explanation; 4 adds a complication; 5 draws the policy. {A}. The others do not fit.</p>'),
    it('lsat-rcm-34199', 3, 'inference', 'The passage most strongly suggests that a person who already trusts others and then joins a choir',
      ['may show high trust afterwards without the choir having caused it', 'will certainly lose trust', 'will become distrustful of outsiders', 'is a poor member', 'will have no skills'],
      '<p>The third paragraph says that trusting people are more likely to join, so that the trust found among members may be the cause of joining and not its result. {A}. The passage does not say that the person will lose trust ({B}).</p>'),
    it('lsat-rcm-34200', 5, 'application', 'Which one of the following programmes would the author be most likely to favour?',
      ['Funding for clubs and societies that bring together people of different ages, trades and neighbourhoods, with no promise that they will cure distrust in society', 'A programme that requires every citizen to join a club of people who are alike', 'A programme that closes clubs that draw members from a single firm', 'A programme that promises that joining clubs will end distrust', 'A programme that bans associations'],
      '<p>The author recommends making joining easy, supporting kinds that mix people and avoiding promises of a general cure. {A} does all three. {D} makes the promise the author warns against.</p>'),
    it('lsat-rcm-34201', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s claim that the link between associations and trust could be explained by trusting people being more likely to join?',
      ['Among people who were equally trusting at the outset, those who were randomly invited to join groups showed a clear rise in trust, and those who were not invited did not.', 'Some associations draw members from a single family.', 'Associations teach skills.', 'Many observers admired American associations.', 'Choirs meet face to face.'],
      '<p>A rise in trust among equally trusting people who were randomly invited to join shows that joining itself raises trust. {A}. The other options do not separate cause from selection.</p>'),
  ],
};
})();

// ---- sf-photography-painting ----
export const sf_photography_painting = (() => {
// LSAT RC passage (humanities, structure and function): painting after the arrival of photography. Original, written for fibub.
const it = rc('p4125');
return {
  group: 'p4125',
  passage: { title: 'Passage: what the camera took and left', passage: `<p>When photography arrived in the 1830s and 1840s, it was widely said that painting was finished. A machine could now do in seconds what a portraitist did in days, and without error. The more discerning observers recognised that the question was less simple, but the idea persisted that photography took from painting the task of imitating the world, and that painters, deprived of their old work, were driven to invent new kinds of art. This account of modern painting as a reaction to the camera is neat, widely repeated and misleading.</p>
<p>It is true that photography took over some of painting’s business. The market for small portraits in miniature, once a steady source of income for many artists, collapsed within a generation. Record pictures of buildings, landscapes and battlefields were soon more cheaply made with a camera. These losses were real, and some painters felt them as hardship. But the story needs the further claim that painters turned away from accurate depiction because the camera could do it better, and this the evidence does not support. Many painters of the following decades, including some of the most celebrated, were devoted to depicting the visible world as closely as ever, and several used photographs as aids in their work.</p>
<p>The impulse to change came from elsewhere. The painters who broke with convention in the middle of the century were concerned with matters that the camera of the time could not touch: the effect of changing light on colour, the feel of a brushstroke, the way a scene looks at a moment and not as a fixed record. Early photographs were in black and white and required long exposures, so they could not capture a flickering light or a passing crowd. If anything, the contrast with photographs taught painters what only painting could do. The camera did not push painters into new subjects; it helped them to see what they valued in their own medium.</p>
<p>The influence ran the other way too. Early photographers copied the compositions of paintings, with their careful grouping and their painted backdrops, and argued for photography as an art by borrowing the look of painted pictures. Later photographers broke from this and developed a manner of their own. The two arts, then, are better seen as partners that each defined themselves partly against and partly through the other.</p>
<p>The account of painting as a reaction therefore has the cause and the effect nearly reversed. Painters did not become inventive because they were beaten. They had already begun to change, for reasons of their own, and the camera gave them one more way to understand the change. The question is not what the camera took from painting but what each art found in the other.</p>` },
  items: [
    it('lsat-rcm-34202', 3, 'function', 'The primary function of the second paragraph is to',
      ['grant that photography took over part of painting’s business while denying that this turned painters away from depiction', 'argue that all painters used photographs in their work', 'describe the process of making a miniature', 'show that photographers were unskilled', 'give the history of the portrait market'],
      '<p>The paragraph begins “It is true that photography took over some of painting’s business” and then says that the story’s further claim “the evidence does not support”. {A}. The author says only that “several” painters used photographs ({B}).</p>'),
    it('lsat-rcm-34203', 3, 'function', 'The author mentions that early photographs were in black and white and required long exposures primarily in order to',
      ['explain why the camera could not do what the painters who broke with convention cared about', 'show that photography was a failure', 'argue that painters feared photographs', 'describe how portraits were made', 'prove that painters never used cameras'],
      '<p>The sentence is offered to show that early photographs “could not capture a flickering light or a passing crowd”, the very matters that the new painters valued. {A}. The author does not call photography a failure ({B}).</p>'),
    it('lsat-rcm-34204', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A familiar account is introduced, partly granted, and then rejected in favour of another explanation, which is extended to the influence of painting on photography before the passage returns to its main claim.', 'A series of photographers are described in order of date.', 'Two painters are compared and one is preferred.', 'A prediction is made and then tested.', 'A rule is stated and applied to a series of cases.'],
      '<p>Paragraph 1 states the familiar account; 2 grants part of it and denies the rest; 3 gives the alternative; 4 extends it to the influence of painting on photography; 5 restates the conclusion. {A}. The others do not fit.</p>'),
    it('lsat-rcm-34205', 4, 'function', 'The fourth paragraph serves primarily to',
      ['show that influence between the two arts ran in both directions', 'argue that photography is not an art', 'describe how painted backdrops were made', 'criticise early photographers for copying', 'prove that painters learned from photographers alone'],
      '<p>The paragraph opens “The influence ran the other way too” and concludes that the arts are “partners”. {A}. The author does not criticise the early photographers; the borrowing is described as a step to an art of their own ({D}).</p>'),
    it('lsat-rcm-34206', 3, 'inference', 'The passage most strongly suggests that the author would regard the claim that painters invented new styles because they were beaten by the camera as',
      ['a reversal of the order of cause and effect', 'an accurate record of events', 'a claim supported by most of the evidence', 'a view that no one has held', 'a reason to ban photographs'],
      '<p>The last paragraph says the account “has the cause and the effect nearly reversed”. {A}. The author calls it “widely repeated” ({D}).</p>'),
    it('lsat-rcm-34207', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s claim that painters did not abandon accurate depiction because the camera could do it better?',
      ['Records show that the painters who gave up depicting the visible world did so in the same years in which cameras first became cheap enough for ordinary households, and that they said they did so because of it.', 'Some painters used photographs as aids.', 'Early photographs required long exposures.', 'The market for miniatures collapsed.', 'Photographers copied compositions from paintings.'],
      '<p>Evidence that painters gave up depiction at the time the camera became common, and said it was the reason, would support the account the author rejects. {A}. The other options are facts that the author accepts or that do not bear on the painters’ reasons.</p>'),
    it('lsat-rcm-34208', 5, 'analogy', 'The author’s view of the effect of photography on painting is most analogous to which one of the following?',
      ['The arrival of a rival in a market leads a shop that already meant to specialise to see more clearly what it does best', 'A flood destroys a bridge and forces the town to build a new one', 'A new law forbids a trade and workers must leave it', 'A drought kills a crop and farmers plant another', 'A fire closes a theatre and the actors retire'],
      '<p>The author says the camera “helped them to see what they valued in their own medium”, after painters had begun to change for their own reasons. {A} matches: the change was already intended and the rival clarified it. In the other options an outside force compels the change.</p>'),
  ],
};
})();

// ---- sf-trusts ----
export const sf_trusts = (() => {
// LSAT RC passage (law, structure and function): the trust as a way of dividing ownership. Original, written for fibub.
const it = rc('p4146');
return {
  group: 'p4146',
  passage: { title: 'Passage: owning something for someone else', passage: `<p>Suppose a woman wishes to leave a house to her young son, who cannot manage property, and wants it looked after in the meantime by a person she trusts. The simplest way of doing so is to leave the house to the trusted person, whom we may call the trustee, and to instruct her to hold it for the boy’s benefit until he comes of age. The arrangement is called a trust. It is among the most flexible devices in the law, and it divides what we usually think of as one thing, ownership, into two: the trustee holds legal title, and so may sell, rent or repair the house, while the boy holds the right to the benefit, and can insist that the trustee use the property for his sake alone.</p>
<p>The idea is easy to state but it grew from a puzzle. In medieval England, a landowner who set off on a crusade sometimes transferred his land to a friend, with an understanding that the friend would look after it for the owner’s family. When some friends kept the land for themselves, the courts of common law, which recognised only the legal owner, offered no help. It was the Chancellor, who sat outside those courts and decided cases on grounds of conscience, who intervened. He held that it was wrong for a person who had accepted land on trust to keep it for himself, and he ordered the friend to carry out the promise. From these decisions arose a body of rules, called equity, that treats the trustee as bound by duties that the common law did not recognise.</p>
<p>The trustee’s duties are strict. He must act only in the interest of the beneficiary, must keep the trust property separate from his own, and may not profit from the position unless the terms of the trust permit it. A trustee who invests the money badly, through carelessness, may be held to account. These strict duties explain the trust’s popularity. A person may hand her property to another with confidence, knowing that the law will restrain him from abusing the power it gives him.</p>
<p>Today the trust is used for far more than family property. Charities hold their funds in trust, pension funds are managed by trustees on behalf of workers, and businesses use trusts to keep money safe if a company fails. In each case the same two-part structure appears: one person controls the property, another receives its benefit, and the law holds the first to a standard of loyalty. That so many purposes can be served by the one device suggests how well the trust solved the problem that first produced it.</p>` },
  items: [
    it('lsat-rcs-34330', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain what a trust is, how it arose, and why it is useful today', 'to argue that trustees should be paid', 'to describe the powers of the Chancellor', 'to compare common law and civil law', 'to criticise the use of trusts by businesses'],
      '<p>The passage defines the trust (paragraph 1), traces its origin (2), describes the trustee’s duties (3) and lists modern uses (4). {A}. The Chancellor is part of the history ({C}).</p>'),
    it('lsat-rcs-34331', 3, 'function', 'The first paragraph primarily serves to',
      ['introduce the trust through an example and state how it divides ownership', 'describe the history of equity', 'list the duties of a trustee', 'argue that children should not own property', 'explain why pensions are managed by trustees'],
      '<p>The paragraph gives the example of the woman and her son and explains the division of ownership into legal title and benefit. {A}.</p>'),
    it('lsat-rcs-34332', 3, 'function', 'The author mentions a landowner who set off on a crusade primarily in order to',
      ['give an example of the situation in which the trust first arose as a puzzle for the courts', 'argue that crusades were common', 'show that friends are untrustworthy', 'explain how pension funds work', 'criticise the common law courts for their delay'],
      '<p>The example introduces the origin of the trust in the transfer of land to a friend and the refusal of common law courts to help. {A}.</p>'),
    it('lsat-rcs-34333', 4, 'function', 'The role of the Chancellor in the second paragraph is to',
      ['provide a remedy, on grounds of conscience, that the common law courts did not offer', 'serve as a trustee for crusaders', 'draft the first pension schemes', 'oppose the creation of equity', 'hold legal title to all land'],
      '<p>The paragraph says the Chancellor, sitting outside the common law courts, intervened and ordered the friend to keep the promise, and that from his decisions arose equity. {A}.</p>'),
    it('lsat-rcs-34334', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A device is introduced by an example, its origin is explained, its rules are summarised, and the range of its present uses is given.', 'A theory is stated and then refuted.', 'Two legal systems are compared point by point.', 'A series of cases is listed in the order in which they were decided.', 'A problem is described and left unsolved.'],
      '<p>Paragraph 1 introduces the trust with an example; paragraph 2 gives its origin; paragraph 3 describes the trustee’s duties; and paragraph 4 describes modern uses. {A}.</p>'),
    it('lsat-rcs-34335', 5, 'function', 'The last sentence of the passage functions primarily to',
      ['suggest that the variety of uses of the trust supports the view that it solved a real problem well', 'introduce a new objection to trusts', 'summarise the duties of a trustee', 'argue that charities should avoid trusts', 'describe a problem that the trust cannot solve'],
      '<p>The sentence says that “so many purposes can be served by the one device” suggests “how well the trust solved the problem that first produced it”. {A}.</p>'),
  ],
};
})();

// ---- sf-crystal-growth ----
export const sf_crystal_growth = (() => {
// LSAT RC passage (natural science, structure and function): how crystals form and why their size varies. Original, written for fibub.
const it = rc('p4147');
return {
  group: 'p4147',
  passage: { title: 'Passage: why some crystals are large', passage: `<p>A crystal is a solid whose atoms are arranged in a regular, repeating pattern. Crystals form when a liquid cools, or when a dissolved substance leaves a solution, and the atoms settle into place on the surface of a tiny starting grain. The same mineral, formed under different conditions, may produce crystals as small as grains of dust or as large as tree trunks. Geologists have long wished to know what governs the difference, because the size of crystals in a rock reveals how the rock formed.</p>
<p>Two processes compete. In the first, called nucleation, new grains form in the liquid. In the second, growth, atoms attach to grains that already exist and make them larger. If nucleation is rapid, many grains form at once and compete for the available material, so that each stays small. If nucleation is slow and growth is rapid, a few grains take up the atoms and grow large. The balance depends partly on temperature. A liquid that is cooled slowly stays long near the temperature at which growth is quick and nucleation slow, and so favours large crystals. A liquid cooled quickly passes through that range and into one where many nuclei form, and gives small ones. The supply of material matters as well. A liquid that is rich in the right atoms and is left undisturbed lets a growing crystal add layer upon layer without interruption, whereas a crowded liquid, in which many grains are already competing, leaves each one with little room to expand.</p>
<p>The rocks of the Earth’s crust show the effect. Granite, which cooled slowly in magma chambers many kilometres below the surface, is made of crystals that can be seen without a lens. Basalt, formed from lava that flowed out and cooled in the open air, has crystals so small that a microscope is needed, and a lava that cooled in a few seconds, on meeting water, may form a glass in which no crystals have had time to appear. Some of the largest crystals ever found grew in pockets of hot water in rock, where conditions remained stable for very long periods.</p>
<p>The principle is used outside geology. Makers of the silicon crystals from which computer chips are cut draw a single large crystal very slowly from a bath of molten silicon, in order to keep nucleation from starting new grains. Sugar makers exploit it in the opposite direction: stirring a cooling syrup produces many tiny crystals, and so a smooth fudge, whereas leaving it undisturbed allows large crystals to grow, as in rock candy. In each case the person who controls the cooling and the stirring controls the size of the crystals.</p>` },
  items: [
    it('lsat-rcs-34336', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain what determines the size of crystals and to show how the principle applies in nature and in industry', 'to describe how computer chips are made', 'to argue that granite is better than basalt', 'to compare sugar with silicon', 'to prove that crystals form only in magma'],
      '<p>The passage explains the two competing processes and then gives examples from rocks and from silicon and sugar. {A}.</p>'),
    it('lsat-rcs-34337', 3, 'function', 'The second paragraph primarily serves to',
      ['explain how nucleation and growth compete and how cooling rate influences the outcome', 'describe the Earth’s crust', 'argue that nucleation is more important than growth', 'give industrial uses of crystals', 'define a crystal'],
      '<p>The paragraph describes the two processes and shows how cooling rate tips the balance. {A}. The definition is in the first paragraph ({E}).</p>'),
    it('lsat-rcs-34338', 3, 'function', 'The author mentions granite and basalt primarily to',
      ['illustrate the relationship between cooling rate and crystal size in actual rocks', 'argue that granite cools faster than basalt', 'show that crystals form only in rocks', 'explain how lava reaches the surface', 'define nucleation'],
      '<p>The third paragraph begins “The rocks of the Earth’s crust show the effect” and contrasts slowly cooled granite with quickly cooled basalt. {A}. The passage says that granite cooled more slowly ({B}).</p>'),
    it('lsat-rcs-34339', 4, 'function', 'The author’s reference to a lava that cooled in a few seconds on meeting water serves primarily to',
      ['show the extreme case in which cooling is so rapid that no crystals form', 'argue that water causes crystals to grow large', 'describe how basalt gets its name', 'suggest that glass is a kind of granite', 'illustrate the use of sugar in fudge'],
      '<p>The lava forms “a glass in which no crystals have had time to appear”, the extreme end of the effect of fast cooling. {A}.</p>'),
    it('lsat-rcs-34340', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A phenomenon is introduced, the process that explains it is given, evidence from nature is described, and applications in industry and food are added.', 'A hypothesis is stated and then tested by a series of experiments.', 'Two theories are compared and one is rejected.', 'A history of the study of crystals is given in order.', 'Several rocks are described and then classified.'],
      '<p>Paragraph 1 introduces crystals and the question of size; 2 gives the process; 3 gives evidence from rocks; 4 gives applications in silicon and sugar. {A}.</p>'),
    it('lsat-rcs-34341', 5, 'function', 'The author discusses silicon and sugar in the last paragraph primarily in order to',
      ['show that the same principle can be used to produce either large or small crystals as needed', 'argue that sugar is more valuable than silicon', 'explain why basalt is common', 'suggest that crystals cannot be controlled', 'compare the melting points of the two substances'],
      '<p>Silicon makers keep nucleation from starting grains to get one large crystal; sugar makers stir to get many small ones. {A}. The paragraph ends: “the person who controls the cooling and the stirring controls the size”.</p>'),
  ],
};
})();

// ---- sf-detective-fiction ----
export const sf_detective_fiction = (() => {
// LSAT RC passage (humanities, structure and function): the puzzle story and its rules. Original, written for fibub.
const it = rc('p4148');
return {
  group: 'p4148',
  passage: { title: 'Passage: the rules of the puzzle story', passage: `<p>The detective story is often said to have been born in the middle of the nineteenth century, when a few tales about a clever amateur and his puzzling cases established the form. Their model was simple: a crime is committed, a detective investigates, and in the end he explains how he knew the answer. Within a few decades, the form had become popular enough that readers began to expect certain things, and writers found themselves working within an unspoken contract.</p>
<p>In the 1920s, this contract was written down. Writers and critics set out rules for what came to be called the fair-play story. The culprit must appear early in the book. The detective must not hide from the reader any clue that he uses. The solution must not depend on a coincidence or on a secret passage that no one has mentioned. Some lists went further, banning twins who change places or poisons unknown to science. The purpose of the rules was to make the story a game between author and reader: the reader should have, in principle, all the information needed to reach the solution before the detective announces it.</p>
<p>It is easy to treat these rules as a curiosity, and some of them were certainly absurd. Yet they point to something about the genre that is not trivial. A story that follows them has to be written backwards: the author knows the solution first and then plants clues in plain view, disguised by the way in which they are described. A clue may be mentioned in a sentence that seems to concern the weather, or in a remark of a servant who is pleased with himself. The reader’s pleasure on learning the truth comes partly from the shock of discovering that the evidence had been in front of him all along. It is a pleasure of recognition more than of surprise, and it depends on the author’s having played fair.</p>
<p>The best writers in the genre soon began to break the rules, and did so for good reasons. A story in which the narrator turns out to be the murderer was greeted at first as a cheat, though it observed every rule except an unstated one, that the narrator is a reliable witness. Others dropped the puzzle in order to study the criminal’s mind, or the society that produced him. The rules had served their purpose. They taught the genre that a convincing mystery must be built from evidence that the reader could, in principle, have seen, and later writers could depart from them only because they knew what the rules were for.</p>` },
  items: [
    it('lsat-rcs-34342', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain the rules of the fair-play detective story, why they mattered, and how later writers treated them', 'to argue that detective stories should not be read', 'to compare detective stories with poems', 'to list every detective story written in the 1920s', 'to prove that the first detective story was a cheat'],
      '<p>The passage describes the form, the rules, their value and their breaking by later writers. {A}.</p>'),
    it('lsat-rcs-34343', 3, 'function', 'The second paragraph primarily serves to',
      ['present the rules of the fair-play story and the purpose behind them', 'criticise the rules as absurd', 'describe the first detective stories', 'argue that readers dislike twins', 'introduce the narrator who is the murderer'],
      '<p>The paragraph lists the rules and says their purpose was to make the story “a game between author and reader”. {A}. The author calls only “some” of the rules absurd, and does so in the third paragraph ({B}).</p>'),
    it('lsat-rcs-34344', 3, 'function', 'The author mentions a clue hidden in a sentence about the weather primarily to',
      ['illustrate how clues are placed in plain view but disguised', 'argue that weather is important in detective stories', 'show that detectives dislike servants', 'explain why some rules were absurd', 'suggest that readers cannot solve mysteries'],
      '<p>The sentence says that clues are “planted in plain view, disguised by the way in which they are described”, and the weather is an example of the disguise. {A}.</p>'),
    it('lsat-rcs-34345', 4, 'function', 'The author discusses a narrator who turns out to be the murderer primarily in order to',
      ['give an example of a writer breaking a rule, and show that it depended on an unstated assumption', 'argue that narrators should always be reliable', 'show that the rules were never followed', 'illustrate the use of a secret passage', 'support the claim that detective stories began in the 1920s'],
      '<p>The story “observed every rule except an unstated one, that the narrator is a reliable witness”. It is one of the ways later writers broke rules for good reasons. {A}.</p>'),
    it('lsat-rcs-34346', 4, 'attitude', 'The author’s attitude toward the rules of the fair-play story is best described as',
      ['respectful of their usefulness while granting that some were absurd and that later writers could depart from them', 'scornful of all of them', 'uncritical admiration for every rule', 'indifference to their effects', 'hostility to later writers who broke them'],
      '<p>The author calls some of the rules absurd but says that they “point to something about the genre that is not trivial” and “had served their purpose”. {A}.</p>'),
    it('lsat-rcs-34347', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The origin of a form is described, its codified rules are set out, their value is explained, and the later breaking of the rules is discussed.', 'A theory is stated and then supported by three examples.', 'A problem is posed and solved by a detective.', 'Two kinds of mystery are compared and one is chosen.', 'A list of authors is given in order of date.'],
      '<p>Paragraph 1 gives the origin; paragraph 2 sets out the rules; paragraph 3 explains their value; paragraph 4 describes how the best writers broke them. {A}.</p>'),
  ],
};
})();

// ---- sf-induced-demand ----
export const sf_induced_demand = (() => {
// LSAT RC passage (social science, structure and function): why wider roads may not reduce congestion. Original, written for fibub.
const it = rc('p4149');
return {
  group: 'p4149',
  passage: { title: 'Passage: the road that fills up', passage: `<p>When a city’s main highway is jammed at rush hour, the obvious remedy is to widen it. The reasoning appears to be beyond dispute: more lanes mean more room for cars, and more room means less delay. For much of the twentieth century, this was the working assumption of transport planners, and it guided the spending of vast sums. Yet a body of research now suggests that the remedy often fails. A few years after a road has been widened, the traffic on it has risen to the point where it is as congested as it was before. The pattern has been seen often enough that it has acquired a name, induced demand.</p>
<p>The explanation begins with the observation that the number of trips people make is not fixed. A congested road is a cost: it discourages some trips, which people postpone, cancel, or make by train, and it leads others to choose different hours. When the road is widened and the delay falls, the cost falls too, and trips that were once not worth the trouble become worth making. Some drivers return from other roads or from other hours of the day. Some people move to houses farther away, since the journey to work has become tolerable. Businesses open in places that have become easy to reach, and these draw further traffic. In time, enough new trips have been added to refill the lanes.</p>
<p>Critics of the idea point out that traffic has often grown on roads that were not widened, and that growth in population and income would have raised it anyway. This is a fair objection, and it has led researchers to compare cities in which roads were widened with cities of similar size and growth in which they were not. These studies generally find that, in a city with more road capacity, the total distance driven rises by about as much as the capacity does. The effect is smaller in the short run, since habits change slowly, but it grows with time.</p>
<p>It does not follow that nothing can be done about congestion. The finding suggests only that a city cannot build its way out of it by adding lanes alone. Measures that act on the cost of a trip itself, such as charging drivers to use busy roads at the busiest times, or giving them a train that is quicker than the road, work on the same mechanism but in the opposite direction. They keep the number of trips in balance with the capacity that exists, which wider roads, by lowering the cost of driving, tend to destroy.</p>` },
  items: [
    it('lsat-rcs-34348', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain why widening a congested road may not reduce congestion and what follows from this', 'to argue that no road should ever be widened', 'to describe the history of highways', 'to criticise transport planners for their expense', 'to prove that trains are cheaper than roads'],
      '<p>The passage states the puzzle, gives the explanation, considers an objection and ends with what follows. {A}. The author says that nothing about the finding means that nothing can be done ({B}, {D}).</p>'),
    it('lsat-rcs-34349', 3, 'function', 'The first paragraph primarily serves to',
      ['present a common assumption and introduce evidence that it is often wrong', 'describe the cost of highways', 'give the explanation for induced demand', 'answer the critics of the idea', 'propose a charge on drivers'],
      '<p>It describes the assumption that more lanes mean less delay and says that research suggests the remedy often fails. {A}. The explanation is in the second paragraph ({C}).</p>'),
    it('lsat-rcs-34350', 3, 'function', 'The author mentions people who move to houses farther away in order to',
      ['give an example of how a fall in the cost of a trip can lead to more driving', 'argue that suburban housing is cheaper', 'show that drivers prefer trains', 'criticise businesses that open on busy roads', 'illustrate the effect of a charge on drivers'],
      '<p>The example is one of several ways in which the lower delay “refills the lanes”, since the journey to work “has become tolerable”. {A}.</p>'),
    it('lsat-rcs-34351', 4, 'function', 'The third paragraph serves primarily to',
      ['raise an objection to the idea of induced demand and describe how researchers responded to it', 'give examples of roads that were widened', 'describe how habits change', 'argue that population growth is the only cause of traffic', 'propose a solution to congestion'],
      '<p>The paragraph reports the critics’ point that traffic grows anyway, calls it “a fair objection”, and describes comparisons of cities. {A}. The author does not say that population is the only cause ({D}).</p>'),
    it('lsat-rcs-34352', 4, 'function', 'The reference in the last paragraph to charging drivers to use busy roads serves primarily to',
      ['give an example of a measure that works on the same mechanism in the opposite direction', 'argue that drivers should pay for all roads', 'show that charges are better than trains', 'describe how cities lose money', 'support the claim that more lanes reduce delay'],
      '<p>The author says that such measures “work on the same mechanism but in the opposite direction”, keeping trips in balance with capacity. {A}. Trains are named as another measure of the same kind, not as worse ({C}).</p>'),
    it('lsat-rcs-34353', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A common remedy is described and questioned, an explanation of its failure is given, an objection is answered, and a conclusion about what follows is drawn.', 'A theory is stated and illustrated with a series of cities.', 'Two kinds of road are compared in detail.', 'A history of traffic is told in order.', 'A problem is described and the author declines to suggest a solution.'],
      '<p>Paragraph 1 describes the remedy and its failure; paragraph 2 explains; paragraph 3 answers an objection; paragraph 4 draws the conclusion. {A}.</p>'),
  ],
};
})();

// ---- sf-diaries-as-sources ----
export const sf_diaries_as_sources = (() => {
// LSAT RC passage (humanities, structure and function): historians' use of private diaries. Original, written for fibub.
const it = rc('p4150');
return {
  group: 'p4150',
  passage: { title: 'Passage: what a diary tells and what it hides', passage: `<p>For historians of everyday life, a diary seems an ideal source. Unlike a law or a newspaper, it was not written to be seen by the public, and it appears to record what a person actually noticed and felt as events unfolded. A farmer’s diary of the weather, the sale of animals and the visits of neighbours may reveal more about a village in the eighteenth century than any official report. The temptation is to treat such a document as a window: to look through the words at the life they describe.</p>
<p>The temptation should be resisted, because a diary is not a transparent record. It is a piece of writing, made by a person for some purpose, and the purpose shapes what it contains. Many diarists wrote in order to keep accounts, to practise religious self-examination, or to leave a record for their children. A diarist who is examining his conscience will record his failings, which may be small, and say nothing of the things that he did not think worth recording because they were ordinary. A diarist who is writing for his children will leave out what he would not wish them to read, and one who fears that the diary may be found will leave out still more. Even the diarist who writes for no one else makes choices about what to include, and often writes at night, when the day has already been arranged in his memory into a story.</p>
<p>A second difficulty is that what survives is not representative. Diaries were kept mostly by people who could write, who had leisure and paper, and who thought their lives worth recording; they are a small and unusual part of the population. They survived, moreover, because someone chose to keep them, and families preserve the diaries of the successful or the notorious. The diary of a farmhand, if there ever was one, is much less likely to have been saved than that of the farmer’s wife, and a historian who relies only on what has been kept may take the views of the comfortable few for those of the many.</p>
<p>None of this makes diaries worthless. It means only that they must be read as evidence of a particular kind. A good historian asks who wrote the diary, for whom, when, and why it was kept, and compares what it says with other sources, such as letters, accounts, court records and the memories of others. When the comparison agrees, the diary gains in weight; where it does not, the disagreement itself is often the most interesting thing to be learned. The diary is then valued, not as a window, but as a voice that must be listened to with care.</p>` },
  items: [
    it('lsat-rcs-34354', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to argue that diaries are valuable historical sources only when read with attention to their purposes and limits', 'to prove that diaries are always false', 'to describe the history of paper', 'to compare diaries with newspapers', 'to recommend that historians avoid private documents'],
      '<p>The passage rejects the “window” view, explains two difficulties, and concludes that diaries are evidence “of a particular kind” to be read with care. {A}. The author says that diaries are not worthless ({B}).</p>'),
    it('lsat-rcs-34355', 3, 'function', 'The first paragraph primarily serves to',
      ['introduce the idea of the diary as a window onto the past, which the rest of the passage qualifies', 'describe a farmer’s life in detail', 'argue that newspapers are unreliable', 'list the reasons why diaries survive', 'explain how historians compare sources'],
      '<p>The paragraph says that the temptation is “to treat such a document as a window”, which the second paragraph says “should be resisted”. {A}.</p>'),
    it('lsat-rcs-34356', 3, 'function', 'The author mentions a diarist who is examining his conscience in order to',
      ['give an example of how a diarist’s purpose may shape what he records and omits', 'argue that religious diaries are the best sources', 'show that diarists are dishonest', 'explain why diaries are written at night', 'suggest that farmers kept the most useful diaries'],
      '<p>Such a diarist “will record his failings … and say nothing of the things that he did not think worth recording”. {A}. The author does not call diarists dishonest ({C}).</p>'),
    it('lsat-rcs-34357', 4, 'function', 'The third paragraph serves primarily to',
      ['identify a second difficulty: the diaries that survive are not representative of the population', 'show that diaries are written by the poor', 'argue that families should destroy diaries', 'describe the diary of a farmhand', 'explain how historians compare sources'],
      '<p>The paragraph begins “A second difficulty is that what survives is not representative”. {A}. The farmhand’s diary is mentioned as one that is unlikely to have been saved ({D}).</p>'),
    it('lsat-rcs-34358', 4, 'function', 'The author’s statement that where a diary disagrees with other sources the disagreement “is often the most interesting thing to be learned” serves primarily to',
      ['show that a mismatch between sources can be informative rather than only a problem', 'suggest that diaries should be ignored when they disagree', 'argue that other sources are always more accurate', 'criticise historians for comparing documents', 'claim that diaries are never wrong'],
      '<p>The author says that when the comparison agrees the diary gains weight and, where it does not, the disagreement is itself informative. {A}.</p>'),
    it('lsat-rcs-34359', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A tempting view of a source is described, two reasons for caution are given, and a method for using the source with care is recommended.', 'A hypothesis is advanced and tested against a series of diaries.', 'A history of diary writing is told in order.', 'Two kinds of diary are compared and one is preferred.', 'A problem is stated and left unresolved.'],
      '<p>Paragraph 1 describes the window view; paragraphs 2 and 3 give two difficulties; paragraph 4 recommends a method. {A}.</p>'),
  ],
};
})();

// ---- sf-codification ----
export const sf_codification = (() => {
// LSAT RC passage (law, structure and function): codes and case law compared. Original, written for fibub.
const it = rc('p4171');
return {
  group: 'p4171',
  passage: { title: 'Passage: the code and the case', passage: `<p>Legal systems are often divided into two families. In the first, found in much of continental Europe, Latin America and elsewhere, the principal law is set out in codes: comprehensive texts, arranged by subject, that state in general terms the rules for contracts, property, wrongs, families and crimes. In the second, which grew from English practice, the law is found chiefly in the decisions of courts, which are expected to follow earlier decisions in like cases. The usual account of the difference is simple. In a code country, a lawyer who needs the rule opens the code; in a case-law country, she looks for the cases. The first system is said to be orderly and accessible to citizens, the second flexible and tied to experience.</p>
<p>The account is attractive but exaggerates the contrast. Consider first the claim that the code is complete. No drafter can foresee the variety of disputes that will arise, and the general terms of a code, such as “good faith” or “fault”, must be applied to circumstances that the drafters never imagined. Judges in code countries do this work, and their decisions, though not formally binding in the way that decisions are in a case-law country, are collected, indexed and studied, and are followed in practice because lawyers know that a court which has once decided a point will probably decide it the same way again. A code that has been in force for a century is therefore surrounded by a body of decisions that gives it the content that its text alone could not supply.</p>
<p>The reverse is also true. The case-law countries have not been content to leave the law to judges alone. Their legislatures have passed statutes that fill whole fields, and in some of them, such as the law of sales and of commercial paper, the statutes are so full that they have the character of codes. Judges in these countries interpret the statutes, as judges in the others interpret theirs, and they do so with close attention to the words, to the purpose that the legislature seems to have had, and to what earlier courts have said. The two kinds of system, in short, have each moved toward the other.</p>
<p>None of this means that the two families are the same. They differ in the training of lawyers, in the style of judgments and in the weight that is given to writers on the law. But the differences are of degree. A fair description would say that each system relies on a text and on a body of decisions interpreting it, and that they strike the balance between the two in different places. A reader who is told only that one is written down and the other is not will have been given a slogan, and a poor guide to how either actually works.</p>` },
  items: [
    it('lsat-rcs-34481', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to argue that the usual contrast between code systems and case-law systems is overstated', 'to prove that codes are better than case law', 'to describe the history of English courts', 'to recommend that all countries adopt a code', 'to compare the training of lawyers in two countries'],
      '<p>The first paragraph states the usual account, and the rest of the passage argues that it “exaggerates the contrast” and that the systems have moved toward each other. {A}. The author draws no conclusion about which is better ({B}).</p>'),
    it('lsat-rcs-34482', 3, 'function', 'The first paragraph serves primarily to',
      ['present a common account of the difference between the two families that the author goes on to qualify', 'argue that code systems are disorderly', 'describe the decisions of English courts in detail', 'introduce the author’s own recommended reform', 'list the countries that have codes'],
      '<p>The paragraph gives “the usual account” and the second paragraph begins “The account is attractive but exaggerates the contrast”. {A}.</p>'),
    it('lsat-rcs-34483', 3, 'function', 'The author mentions “good faith” and “fault” primarily to',
      ['give examples of general terms that must be applied to circumstances the drafters did not foresee', 'show that judges dislike codes', 'argue that these terms should be removed', 'illustrate how commercial paper is governed', 'suggest that codes are written in a foreign language'],
      '<p>The author says that general terms “must be applied to circumstances that the drafters never imagined”. {A}.</p>'),
    it('lsat-rcs-34484', 4, 'function', 'The third paragraph serves primarily to',
      ['show that case-law countries rely on statutes in the way that code countries rely on codes, supporting the claim that each system has moved toward the other', 'argue that statutes are unnecessary', 'describe how judges are trained', 'show that sales law is the oldest law', 'criticise the legislatures of case-law countries'],
      '<p>The paragraph opens “The reverse is also true” and ends by saying that “the two kinds of system, in short, have each moved toward the other”. {A}.</p>'),
    it('lsat-rcs-34485', 4, 'inference', 'The passage suggests that the author would most likely agree that a lawyer in a code country who wished to predict a court’s ruling on a new point',
      ['would be wise to consult earlier decisions as well as the text of the code', 'need consult nothing but the code', 'should ignore earlier decisions because they are not formally binding', 'could rely on statutes alone', 'would find that no decisions were collected'],
      '<p>The second paragraph says that decisions are collected, indexed and “followed in practice because lawyers know that a court which has once decided a point will probably decide it the same way again”. {A}.</p>'),
    it('lsat-rcs-34486', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A common view is stated, two reasons for thinking it exaggerated are given in turn, and a more careful description is offered.', 'A hypothesis is proposed and rejected by evidence from one country.', 'Two systems are described and one is preferred.', 'A history is told in order of date.', 'A problem is raised and a reform proposed.'],
      '<p>Paragraph 1 states the common view; paragraphs 2 and 3 show that codes rely on decisions and that case-law countries rely on statutes; paragraph 4 gives a fairer description. {A}.</p>'),
  ],
};
})();

// ---- sf-ice-core-records ----
export const sf_ice_core_records = (() => {
// LSAT RC passage (natural science, structure and function): reading past climates from ice cores. Original, written for fibub.
const it = rc('p4172');
return {
  group: 'p4172',
  passage: { title: 'Passage: a library of frozen snow', passage: `<p>In the centre of Greenland and Antarctica, snow falls year after year and does not melt. Each year’s fall buries the last and presses it into ice, so that these ice sheets are, in effect, enormous stacks of annual layers, the oldest at the bottom. Researchers who drill into them bring up cylinders of ice, called cores, in which the history of the sheet can be read from top to bottom. The longest cores, drilled in Antarctica, reach back hundreds of thousands of years. To the climate scientist, they are a library, and the reading of them has taught more about the past of our planet than almost any other single method.</p>
<p>The information is held in several different forms. As snow turns to ice, it traps small bubbles of the air that surrounded the flakes, so that each layer contains a sample of the atmosphere at the time that it was laid down. By releasing the air and measuring the gases in it, such as carbon dioxide, scientists can follow the composition of the air over the ages. The ice itself holds a second kind of record. Water molecules come in slightly heavier and lighter forms, and the proportion of heavier ones in snow depends on the temperature at which the snow formed, so that a measurement of the ice gives an estimate of the temperature of the air above. The layers hold a third kind of evidence in the form of dust and ash. A band of volcanic ash marks an eruption, and a rise in dust shows a period when the continents were dry and windy.</p>
<p>The record is not easy to read. Near the surface, the annual layers are thick and can be counted much as tree rings are counted. Deeper in the ice, the weight of the sheet squeezes them until they are thinner than a pencil line, and counting is no longer possible. Researchers then rely on other markers, such as the known dates of volcanic eruptions, and on models of how the ice flows and thins. These give a reliable chronology but not a perfect one, and the older the ice the larger the margin of error. A second problem is that the air in a bubble is younger than the ice around it, since the snow stays porous for decades before it closes, and the difference has to be estimated before the gas and temperature records can be compared.</p>
<p>Even with these limits, the cores have given a remarkable result. They show that carbon dioxide and temperature rose and fell together through a series of ice ages and warm intervals, and that the present concentration of the gas is higher than any recorded in the air bubbles of the longest cores. It is this long view, which no instrument installed in the last two centuries could provide, that has made the frozen layers so valuable.</p>` },
  items: [
    it('lsat-rcs-34487', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain how ice cores record past climates, how they are read, and what they have shown', 'to argue that Antarctic cores are better than Greenland cores', 'to describe how snow falls on ice sheets', 'to criticise the methods used to date ice', 'to propose new methods of drilling'],
      '<p>The passage explains how the ice forms layers, what each layer records, the difficulty of reading it, and the result. {A}.</p>'),
    it('lsat-rcs-34488', 3, 'function', 'The comparison of annual ice layers to tree rings serves primarily to',
      ['illustrate how layers near the surface can be counted to establish dates', 'suggest that ice sheets contain trees', 'argue that tree rings are more reliable', 'explain how bubbles form', 'describe the thickness of deep layers'],
      '<p>The author says that near the surface the layers can be counted “much as tree rings are counted”. {A}.</p>'),
    it('lsat-rcs-34489', 3, 'function', 'The second paragraph serves primarily to',
      ['describe three kinds of information held in the ice', 'argue that bubbles are the best record', 'explain how cores are drilled', 'show that ash is rare', 'compare ice with rock'],
      '<p>The paragraph describes the trapped air, the proportion of heavier water molecules, and dust and ash. {A}.</p>'),
    it('lsat-rcs-34490', 4, 'function', 'The third paragraph serves primarily to',
      ['describe difficulties in dating the ice and in comparing the gas and temperature records', 'prove that cores cannot be trusted', 'introduce a new theory of ice flow', 'explain why volcanoes erupt', 'argue that models are unnecessary'],
      '<p>The paragraph says that deep layers cannot be counted and that the air in bubbles is younger than the surrounding ice. It also says that the chronology is “reliable but not perfect”. {A}. The author does not say cores cannot be trusted ({B}).</p>'),
    it('lsat-rcs-34491', 4, 'inference', 'The passage suggests that a researcher who compares the carbon dioxide in a bubble with the temperature estimated from the ice around it must',
      ['allow for the fact that the air in the bubble is younger than the ice', 'assume that the air and the ice are the same age', 'ignore volcanic ash', 'count the annual layers at that depth', 'rely only on instruments installed in the last two centuries'],
      '<p>The third paragraph says that “the difference has to be estimated before the gas and temperature records can be compared”. {A}.</p>'),
    it('lsat-rcs-34492', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A source of evidence is described, the kinds of evidence it holds are explained, difficulties in reading it are noted, and a result is given.', 'A theory is stated and then tested against two cases.', 'A series of ice ages is described in order of date.', 'Two methods of dating are compared and one is chosen.', 'A problem is described and a new method is proposed.'],
      '<p>Paragraph 1 describes the ice sheets; paragraph 2 the kinds of information; paragraph 3 the difficulties; paragraph 4 a result. {A}.</p>'),
  ],
};
})();

// ---- sf-meteor-showers ----
export const sf_meteor_showers = (() => {
// LSAT RC passage (natural science, structure and function): why meteor showers recur. Original, written for fibub.
const it = rc('p4173');
return {
  group: 'p4173',
  passage: { title: 'Passage: why the same showers return', passage: `<p>On most clear nights, a watcher who looks at the sky for an hour may see a few meteors, each a brief streak of light. On certain nights of the year the number rises to dozens an hour, and on those nights the streaks appear to fan out from one place in the sky. These are meteor showers, and they come back on nearly the same dates every year. The ancient explanation, that they were disturbances in the upper air, was replaced only when it was noticed that the dates and the paths of showers matched the orbits of particular comets.</p>
<p>The modern account is as follows. A comet is a mass of ice and dust that, as it passes close to the sun, loses material, which streams away and spreads along its orbit as a trail of particles, mostly no bigger than grains of sand. The trail stays in space long after the comet has moved on. When the earth, in its yearly circuit of the sun, crosses the orbit of a comet, it passes through the trail, and the particles enter the atmosphere at high speed. Air in front of each particle is compressed and heated so fiercely that the particle vaporises, and the glowing gas that results is the streak that is seen. Because the earth crosses the orbit on nearly the same date each year, the shower returns on that date.</p>
<p>The apparent fan of paths is an effect of perspective. The particles of a trail move in parallel lines. Just as the parallel rails of a railway seem to meet at a point in the distance, the parallel tracks of the meteors seem to spread from one spot, called the radiant. Showers are named for the constellation in which the radiant lies, whatever the relation of the stars to the particles, which have nothing to do with one another. This also explains an observation that puzzled early watchers: showers are generally stronger after midnight than before it. After midnight the observer is on the side of the earth that faces forward in its orbit, and meets the particles head on, and the meteors are more numerous and brighter. Before midnight the observer is on the trailing side, and only the particles that overtake the earth can be seen.</p>
<p>Not every shower is the work of a comet; a few are linked to asteroids, which shed dust in a similar way. The strength of a shower may also vary from year to year, as the earth passes through denser or thinner parts of the trail. Observers who note the numbers each year, and who compare the results with calculations of where the trail is thickest, have been able to predict some unusually rich displays, and to say when the earth is likely to meet a trail’s dense core.</p>` },
  items: [
    it('lsat-rcs-34493', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain why meteor showers occur, return yearly and appear as they do', 'to argue that comets are made of ice', 'to describe the ancient theories of the sky', 'to recommend the best nights for watching', 'to show that showers are produced by asteroids alone'],
      '<p>The passage explains the cause of showers (the comet trail), their yearly return, their apparent origin from a radiant, and the post-midnight effect. {A}. It mentions asteroids only briefly ({E}).</p>'),
    it('lsat-rcs-34494', 3, 'function', 'The comparison to the parallel rails of a railway serves primarily to',
      ['explain why meteors that travel in parallel lines appear to spread from one point', 'argue that meteors are made of iron', 'show how comets lose material', 'suggest that railways are visible from space', 'describe how the earth moves'],
      '<p>The rails seem to meet at a point in the distance, as the meteors’ parallel tracks seem to spread from the radiant. {A}.</p>'),
    it('lsat-rcs-34495', 3, 'function', 'The second paragraph serves primarily to',
      ['give the modern account of how showers originate and why they recur on the same dates', 'describe the ancient explanation of showers', 'argue that comets are dangerous', 'explain why showers are named for constellations', 'compare showers with sporadic meteors'],
      '<p>The paragraph begins “The modern account is as follows”, and explains the trail and the earth’s yearly crossing. {A}.</p>'),
    it('lsat-rcs-34496', 4, 'function', 'The author mentions that showers are named for the constellation in which the radiant lies primarily to',
      ['point out that the name reflects a line of sight only, since the stars have no connection with the particles', 'argue that the stars cause showers', 'show that showers occur only in some constellations', 'suggest that astronomers dislike names', 'explain why showers are stronger after midnight'],
      '<p>The author says the naming holds “whatever the relation of the stars to the particles, which have nothing to do with one another”. {A}.</p>'),
    it('lsat-rcs-34497', 4, 'inference', 'The passage suggests that an observer watching a shower shortly before midnight, compared with one watching after midnight, would see',
      ['fewer and fainter meteors, since only particles that overtake the earth are seen', 'more and brighter meteors', 'no meteors at all', 'the same number of meteors', 'meteors that spread from a different constellation'],
      '<p>The third paragraph says that before midnight the observer is on the trailing side and only the particles that overtake the earth can be seen, so meteors are fewer and fainter. {A}.</p>'),
    it('lsat-rcs-34498', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A phenomenon is introduced, its cause is explained, two features of its appearance are accounted for, and complications and predictions are noted.', 'Two theories are compared and one is rejected.', 'A series of showers is described in order of date.', 'A problem is posed and left unsolved.', 'An argument is made and then qualified by a counterexample.'],
      '<p>Paragraph 1 introduces showers; paragraph 2 explains the cause; paragraph 3 accounts for the radiant and the post-midnight effect; paragraph 4 adds asteroids, variation and prediction. {A}.</p>'),
  ],
};
})();

// ---- sf-period-rooms ----
export const sf_period_rooms = (() => {
// LSAT RC passage (humanities, structure and function): reconstructed rooms in museums. Original, written for fibub.
const it = rc('p4174');
return {
  group: 'p4174',
  passage: { title: 'Passage: the room that never was', passage: `<p>Many museums of art and design contain a “period room”: a chamber furnished and decorated to show how people of a past age lived. A visitor steps through a doorway into a drawing room of the eighteenth century, with a carved fireplace, painted panels, a table laid for tea and a window that lets in light made to resemble that of the day. The effect is immediate and affecting. Objects that seem remote in a glass case become part of a setting that can be walked into, and the visitor feels, perhaps for the first time, that people once sat in such chairs and spoke across such a table.</p>
<p>Critics have attacked these rooms, and their objections are not trivial. Few period rooms are in fact the rooms of any actual house. Most are assembled, from panels removed from one building, a ceiling taken from another and furniture bought at auction from several different sources, and the whole is arranged by a curator according to a notion of what the period was like. The result is a composite which no one in the period ever saw. Worse, the arrangement is usually cleaner and more harmonious than any real room, since real rooms accumulate objects of different ages and are used, and the result is to suggest that a past age was a matter of taste and order, and that the people who lived in it chose their furniture as a museum would.</p>
<p>These points are fair, but they lead to a conclusion that is too hasty. To abandon the period room would be to give up a means of showing something that no other kind of display can show, which is how objects relate to one another and to a body that moves among them. A chair in a glass case is a sculpture; in a room it is a place to sit, and its height, its stiffness and its position in relation to the fire are part of what the visitor learns. The proper response to the critics is not to close the rooms but to make them honest. A museum can say plainly, on a label at the door, which parts of the room are original, which were brought from elsewhere and which are modern copies, and why the curator chose the arrangement. Some museums have gone further, by showing a drawing of the room as it was before it was moved, or by leaving one wall deliberately bare so that the visitor can see the supports behind the panelling.</p>
<p>Such candour does not spoil the effect. On the contrary, a visitor who knows that the room is a reconstruction is invited to think about how and why it was made, and that is an interesting history in itself. The period room is then both a view of a past age and a record of how a later age imagined it.</p>` },
  items: [
    it('lsat-rcs-34499', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to defend period rooms against their critics by proposing that they be made honest about how they were assembled', 'to argue that period rooms should be closed', 'to describe the history of eighteenth-century furniture', 'to compare museums in different countries', 'to prove that period rooms are accurate'],
      '<p>The passage grants the critics’ points but says that the response “is not to close the rooms but to make them honest”. {A}.</p>'),
    it('lsat-rcs-34500', 3, 'function', 'The first paragraph serves primarily to',
      ['describe the period room and the effect that it has on visitors', 'introduce the author’s objections to museums', 'argue that museums should sell their furniture', 'explain how a table is laid for tea', 'give a history of drawing rooms'],
      '<p>The paragraph describes the room and says the effect is “immediate and affecting”. {A}. The objections come in the second paragraph ({B}).</p>'),
    it('lsat-rcs-34501', 3, 'function', 'The author’s observation that real rooms “accumulate objects of different ages and are used” serves primarily to',
      ['support the critics’ claim that period rooms are too neat to be accurate', 'argue that rooms should be left unfurnished', 'suggest that curators dislike old objects', 'prove that museums are dishonest', 'show that period rooms are unpopular'],
      '<p>The observation supports the point that the arrangement “is usually cleaner and more harmonious than any real room”. {A}. The author calls the criticisms fair but not a reason to abandon the rooms ({D}).</p>'),
    it('lsat-rcs-34502', 4, 'function', 'The author mentions a chair in a glass case and a chair in a room primarily to',
      ['illustrate something that a period room can show and other displays cannot', 'argue that chairs should not be displayed', 'suggest that visitors should sit on the furniture', 'explain how chairs are made', 'support the claim that period rooms are composites'],
      '<p>The author says that a chair in a case “is a sculpture; in a room it is a place to sit”, so the room shows how objects relate to a body that moves among them. {A}.</p>'),
    it('lsat-rcs-34503', 4, 'inference', 'The passage suggests that the author would regard a period room whose label states which parts are modern copies as',
      ['an improvement, because the visitor is told how the room was assembled', 'a failure, because it destroys the effect', 'unnecessary, because visitors are never interested', 'dishonest, because copies should be hidden', 'unsuitable, because museums must use only original items'],
      '<p>The fourth paragraph says that “such candour does not spoil the effect” and that it invites thought about how the room was made. {A}.</p>'),
    it('lsat-rcs-34504', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A feature is described, objections to it are stated, a response that preserves it is proposed, and a further benefit of the response is noted.', 'A theory is stated and then tested against examples.', 'A history of period rooms is told in order of date.', 'Two kinds of museum are compared and one is preferred.', 'A problem is described and left unresolved.'],
      '<p>Paragraph 1 describes the rooms; paragraph 2 states the objections; paragraph 3 grants them but proposes honest labelling; paragraph 4 notes a further benefit. {A}.</p>'),
  ],
};
})();

// ---- sf-mental-maps ----
export const sf_mental_maps = (() => {
// LSAT RC passage (social science, structure and function): how people carry cities in their heads. Original, written for fibub.
const it = rc('p4175');
return {
  group: 'p4175',
  passage: { title: 'Passage: the city in the head', passage: `<p>Ask a resident to sketch the city that she lives in, and the drawing will rarely resemble a map. Streets that curve will have been straightened; roads that meet at odd angles will meet at right angles; a river that bends will flow in a smooth line; and the districts that she knows best will be drawn too large, while others, in which she seldom goes, will be small or missing. Researchers who have collected such sketches from many people, in many cities, have found that the distortions are not random. People make the same kinds of mistake, and the mistakes are of the sort that suggest how the mind stores a place.</p>
<p>One pattern is regularisation. When people remember the angle between two streets, they tend to move it toward a right angle, and when they remember a curve they tend to straighten it. A likely reason is that the mind stores a place in terms of simple relations, such as “this street runs roughly north” or “that road meets this one at a corner”, since such relations are easy to remember and usually good enough to find one’s way. A second pattern is grouping. People place a park, a river or a district boundary in their minds as dividing the city into regions, and then judge two places in the same region as closer together than two places that are equally far apart but in different regions. A third pattern is that distance is influenced by experience. A route that has many turns, or many landmarks, is remembered as longer than a straight route of the same length with few of either, because the mind seems to measure distance in part by how much there was to remember along the way.</p>
<p>These findings may seem to be curiosities, but they have practical value. Planners and designers who ignore them risk making places that are hard to read. A district that is separated from the rest by a wide road or a river may be seen as far away even when it is a short walk, and its shops and services will then be used less than they should be. Signs placed on the assumption that visitors hold an exact map of the streets will be of less help than signs that give the simple relations that people actually remember, such as which way to turn at a prominent building.</p>
<p>The distortions do not show that mental maps are poor. They are efficient. A map in the head need not be exact, since its purpose is not to measure but to guide, and a simple scheme that is quick to recall serves that purpose better than a detailed one that is slow to consult. The proper aim of the designer is not to correct people’s maps but to work with the way in which they are made.</p>` },
  items: [
    it('lsat-rcs-34505', 2, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to describe systematic distortions in people’s mental maps of cities and to explain why they are useful to understand', 'to argue that mental maps should be corrected', 'to criticise researchers who collect sketches', 'to compare cities with villages', 'to show that residents are poor at finding their way'],
      '<p>The passage describes three patterns of distortion, explains their value for planners, and concludes that they are efficient. {A}. The author says that designers should not correct maps ({B}).</p>'),
    it('lsat-rcs-34506', 3, 'function', 'The first paragraph serves primarily to',
      ['introduce the phenomenon of distorted sketches and the fact that the distortions follow patterns', 'explain how planners should design signs', 'argue that rivers are usually straight', 'describe the author’s own city', 'criticise a theory of memory'],
      '<p>The paragraph describes the distortions and says “the distortions are not random”. {A}.</p>'),
    it('lsat-rcs-34507', 3, 'function', 'The author mentions two places that are equally far apart but in different regions primarily to',
      ['illustrate the pattern in which people judge places in the same region as closer together', 'argue that regions should be abolished', 'show that people cannot measure distance', 'support the claim that routes with many turns seem longer', 'describe how a river bends'],
      '<p>This is the example of grouping. {A}. The route with many turns is a separate pattern ({D}).</p>'),
    it('lsat-rcs-34508', 4, 'function', 'The third paragraph serves primarily to',
      ['show that the findings have practical consequences for the design of places and signs', 'argue that landmarks should be removed', 'prove that people always walk the shortest route', 'repeat the three patterns', 'criticise the sketches'],
      '<p>The paragraph opens by saying that the findings “have practical value” and gives examples about districts, shops and signs. {A}.</p>'),
    it('lsat-rcs-34509', 4, 'inference', 'The passage suggests that a straight route with few turns and few landmarks, compared with a route of the same length with many turns and landmarks, would be remembered as',
      ['shorter', 'longer', 'the same length', 'impossible to recall', 'more regular than a curved one in every case'],
      '<p>The second paragraph says that a route with many turns or landmarks is “remembered as longer than a straight route of the same length with few of either”. {A}.</p>'),
    it('lsat-rcs-34510', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A phenomenon is described, three patterns within it are explained, practical consequences are drawn, and a general view of its meaning is offered.', 'A theory is proposed and then rejected by evidence from sketches.', 'Two kinds of city are compared and one is preferred.', 'A series of experiments is described in order of date.', 'A problem is posed and a reform is demanded.'],
      '<p>Paragraph 1 describes the distortions; paragraph 2 gives three patterns; paragraph 3 gives consequences for design; paragraph 4 says that the distortions reflect efficiency. {A}.</p>'),
  ],
};
})();

// ---- sf-appellate-review ----
export const sf_appellate_review = (() => {
// LSAT RC passage (law, structure and function): how much an appeal court may second-guess a trial court. Original, written for fibub.
const it = rc('p4196');
return {
  group: 'p4196',
  passage: { title: 'Passage: how closely may an appeal court look?', passage: `<p>A party who loses at trial may ask a higher court to review the result, but the higher court does not simply hold the trial again. Its power to correct the lower court depends on the kind of mistake alleged, and the law sorts alleged mistakes into three classes, each reviewed under a different standard. The standard determines how willing the appeal court is to substitute its own view, and so, in practice, how likely an appeal is to succeed. Lawyers who advise clients on whether to appeal spend much of their time working out which class the complaint falls into.</p>
<p>The first class concerns questions of law: what a statute means, or what a rule requires. Here the appeal court gives no deference. It decides the question afresh, on the reasoning that the interpretation of the law is the main business of the higher court and that the rule of law requires the same statute to mean the same thing in every courtroom. A trial judge who misreads a statute is corrected whatever the care with which the mistake was made.</p>
<p>The second class concerns facts found at trial: whether a witness was telling the truth, or what happened on a particular night. Here the appeal court is much more reluctant. The trial judge or jury saw the witnesses and heard the tone of their voices, while the appeal court sees only a transcript. For this reason, a finding of fact will be overturned only if it is clearly wrong, which means that the appeal court must be left with a firm conviction that a mistake was made. The standard does not rest on a belief that trial judges are wiser, but on the fact that they are better placed to judge what happened.</p>
<p>The third class contains decisions that the law leaves to the trial judge’s discretion, such as whether to allow a late amendment of a claim, or how to manage the order of a hearing. The appeal court asks only whether the judge acted within the range of reasonable choices. A decision may be one that the appeal court would not have made and yet stand, because the question is not whether the judge was right but whether the judge was unreasonable. Discretion is given because rigid rules could not anticipate the variety of situations that arise in a trial, and because a trial that is continually interrupted by appeals about management would never end.</p>
<p>The three standards thus reflect a division of labour. The trial court establishes what occurred and manages the process; the appeal court sees that the law is applied correctly and uniformly. A lawyer who wishes to improve a client’s chances will often try to restate a complaint about facts or discretion as a complaint about law, since law is the only class in which the appeal court gives no deference, and courts have learned to look for this manoeuvre.</p>` },
  items: [
    it('lsat-rcs-34633', 3, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain the three standards under which appeal courts review alleged mistakes and the reasons behind them', 'to argue that appeals should be abolished', 'to describe the history of trial courts', 'to criticise lawyers who advise clients to appeal', 'to compare the courts of different countries'],
      '<p>The passage introduces the three classes, describes each and the reasons for the degree of deference, and concludes with the division of labour. {A}. The author does not argue against appeals.</p>'),
    it('lsat-rcs-34634', 3, 'function', 'The second paragraph serves primarily to',
      ['describe the standard that applies to questions of law and give a reason for it', 'explain how facts are found at trial', 'argue that judges should be corrected less often', 'describe the discretion of the trial judge', 'show that statutes are unclear'],
      '<p>The paragraph says that the appeal court gives no deference on law and explains why. {A}.</p>'),
    it('lsat-rcs-34635', 3, 'function', 'The author mentions that the appeal court sees only a transcript primarily in order to',
      ['explain why an appeal court is reluctant to overturn findings of fact', 'argue that transcripts are inaccurate', 'show that trial judges are wiser than appeal judges', 'describe how an appeal is filed', 'criticise the use of juries'],
      '<p>The author says that the standard “does not rest on a belief that trial judges are wiser” but on their better position. {A}.</p>',
      'Reading the transcript remark as a claim about trial judges’ wisdom, which the author denies.'),
    it('lsat-rcs-34636', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A general statement is made, three categories are described in turn with reasons, and a conclusion draws a practical consequence from them.', 'A theory is proposed and rejected.', 'Two courts are compared and one is preferred.', 'A series of cases is related in order of date.', 'A problem is posed and then left unresolved.'],
      '<p>Paragraph 1 states the general point, paragraphs 2 to 4 describe the three classes, and paragraph 5 concludes with a division of labour and a practical manoeuvre. {A}.</p>'),
    it('lsat-rcs-34637', 4, 'inference', 'The passage most strongly suggests that a lawyer who restates a complaint about a judge’s management of a hearing as a complaint about the meaning of a statute is seeking',
      ['a standard of review under which the appeal court gives no deference', 'a more lenient trial judge', 'a retrial of the facts', 'a clear error finding', 'to avoid the transcript'],
      '<p>The last paragraph says that law “is the only class in which the appeal court gives no deference”, and that lawyers try to restate complaints about facts or discretion as complaints about law. {A}.</p>'),
    it('lsat-rcs-34638', 5, 'application', 'Which one of the following complaints would an appeal court decide afresh, giving no deference to the trial judge, on the account in the passage?',
      ['That the trial judge misread what a statute requires', 'That the trial judge believed a witness whom the appellant thinks was lying', 'That the trial judge allowed a late amendment of a claim', 'That the trial judge decided the order in which witnesses were heard', 'That the trial judge found that an event happened on a particular night'],
      '<p>A complaint that the judge misread a statute is a question of law, which the appeal court decides afresh. {A}. Belief in a witness and the finding of an event are facts, reviewed only for clear error, and the amendment and the order of witnesses are matters of discretion, reviewed only for reasonableness.</p>'),
  ],
};
})();

// ---- sf-phenology ----
export const sf_phenology = (() => {
// LSAT RC passage (natural science, structure and function): the timing of seasonal events in nature. Original, written for fibub.
const it = rc('p4197');
return {
  group: 'p4197',
  passage: { title: 'Passage: the calendar kept by plants and birds', passage: `<p>Long before there were weather stations, people kept records of when things happened in the natural world: the day on which the first swallow arrived, the week in which a cherry tree came into flower, the morning on which the ice on a lake broke up. The study of the timing of such events is called phenology. Its records are often the work of amateurs, among them farmers, clergymen and monks, who wrote in diaries year after year, and some run unbroken for centuries. A famous series of cherry blossom dates, kept at a court in Kyoto, goes back more than a thousand years.</p>
<p>For most of its history, phenology was valued chiefly as a guide to practical matters. A farmer who knew that a certain tree flowered before the last frost could plant by the tree and not by the calendar, since the tree, unlike the calendar, responded to the actual weather of the year. A fisherman might watch for the arrival of a bird that followed a shoal. In this use the records were a rough substitute for instruments, and the arrival of the thermometer might have been expected to end their value.</p>
<p>Exactly the opposite has happened. Because the records span so long and are gathered in so many places, they have become one of the few sources that can show how living things have responded to a slow change of climate. When such records are compared with temperature, they show that in many places spring events have come earlier, by some days in a century, as the weather has warmed. The cherry blossom series, which fluctuates from year to year with the temperature of the spring, shows flowering at one of the earliest dates in the last twelve centuries in recent decades. Because the records were made for other purposes and by people who could not have known what they would later be used for, they are free of the suspicion that observers saw what they wished to see.</p>
<p>The records also reveal a difficulty. Different species do not respond to warming by the same amount. If a plant comes into flower much earlier while the insect that feeds on its nectar emerges only a little earlier, the two may fall out of step, so that the insect arrives when the flowers have gone. A bird that times its breeding by the length of the day, which does not change with the climate, may find that the caterpillars on which it feeds its young are at their peak earlier than before, and miss them. Such mismatches are hard to detect without long records, since they depend on the difference between two changes, each small.</p>
<p>The lesson of phenology, then, is that a record kept for modest reasons can acquire a value that its keepers never imagined. It is a reason to keep records that seem trivial, and to preserve those that already exist.</p>` },
  items: [
    it('lsat-rcs-34639', 3, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to describe how records of seasonal events, first kept for practical reasons, have become valuable evidence of the response of living things to climate change', 'to argue that the thermometer is unreliable', 'to explain how cherry trees flower', 'to criticise amateur observers', 'to describe the history of Kyoto'],
      '<p>The passage introduces the records, describes their early use, their later value, a difficulty, and the lesson. {A}.</p>'),
    it('lsat-rcs-34640', 3, 'function', 'The author mentions the series of cherry blossom dates kept at a court in Kyoto primarily in order to',
      ['give an example of a very long record that shows the effect of temperature and of recent warming', 'prove that cherry trees flower earlier than other trees', 'show that phenology began in Japan', 'describe the work of clergymen', 'argue that records must be kept by courts'],
      '<p>The series is introduced as one that runs for over a thousand years and later shown to vary with spring temperature and to reflect recent early flowering. {A}.</p>'),
    it('lsat-rcs-34641', 3, 'function', 'The second paragraph serves primarily to',
      ['describe the earlier practical use of the records and prepare for a contrast with their present use', 'prove that thermometers are accurate', 'argue that farmers should plant by the calendar', 'describe the effects of climate change', 'show that fishermen were more skilled than farmers'],
      '<p>The paragraph describes the use as a guide to practical matters and says that the thermometer might have been expected to end their value; the third paragraph begins “Exactly the opposite has happened.” {A}.</p>'),
    it('lsat-rcs-34642', 4, 'function', 'The author’s observation that the records were made for other purposes by people who could not have known how they would be used serves primarily to',
      ['suggest that the records are free of the bias that might affect observations made to test a theory', 'show that the observers were careless', 'argue that the records are incomplete', 'describe the work of monks', 'prove that species respond alike'],
      '<p>The author says that this makes them “free of the suspicion that observers saw what they wished to see”. {A}.</p>'),
    it('lsat-rcs-34643', 4, 'inference', 'The passage suggests that a bird that times its breeding by the length of the day will be affected by a warming climate because',
      ['the length of the day does not change, while the timing of its food supply does', 'the length of the day shortens', 'caterpillars no longer exist', 'it cannot see flowers', 'it follows a shoal of fish'],
      '<p>The fourth paragraph says that day length “does not change with the climate” while caterpillars peak earlier. {A}.</p>'),
    it('lsat-rcs-34644', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A field is introduced, its early use is described, a surprising later use is presented, a complication is added, and a general lesson is drawn.', 'A theory is stated and tested by a single experiment.', 'Two methods of recording are compared and one is preferred.', 'A series of objections is raised and answered.', 'A history of climate is told in order of date.'],
      '<p>Paragraph 1 introduces phenology; 2 its early use; 3 its present use; 4 the difficulty of mismatches; 5 the lesson. {A}.</p>'),
  ],
};
})();

// ---- sf-trompe-loeil ----
export const sf_trompe_loeil = (() => {
// LSAT RC passage (humanities, structure and function): painting that is meant to deceive the eye. Original, written for fibub.
const it = rc('p4198');
return {
  group: 'p4198',
  passage: { title: 'Passage: the painted window that fools the eye', passage: `<p>A visitor to certain palaces and churches in Europe may find that a ceiling seems to open on to the sky, with columns rising to a dome in which figures float, until the visitor moves and sees that the dome is painted on a flat surface. A visitor may reach to open a door in a library wall and find that it is a painting of a door. These are examples of an art called trompe l’oeil, from a French phrase meaning “deceives the eye”, in which a painter uses the rules of perspective, shading and colour to make a flat image appear to be a solid object in real space. Pliny’s account of a competition between two painters of ancient Greece, in which one painted grapes so true to life that birds came to peck at them and the other a curtain that fooled the first painter himself, shows that the ambition is very old.</p>
<p>The art depends on a simple principle that is hard to apply. The eye judges depth from several cues at once: the way that parallel lines appear to meet in the distance, the way that shadows fall, and the way that objects in the foreground overlap those behind. The painter must supply all of them in a way that is consistent, and must also take account of what the eye does when a viewer moves, because the cues that come from movement are among the strongest and cannot be reproduced on a flat surface. For this reason, the best trompe l’oeil paintings are designed to be seen from a particular spot, such as the doorway of a room, or at a distance at which little movement of the head will reveal the trick.</p>
<p>Critics have often treated this kind of painting as a display of skill with little else to recommend it. The charge is not wholly unjust, since a painting that succeeds only in deceiving the eye gives little reason to look at it a second time, when the deception is over. But the best examples do more than deceive. A painter who shows a letter rack with papers that appear to protrude from the wall is making a point about the relation of art to the objects it imitates, and the pleasure of the viewer lies not in being fooled but in the moment at which the viewer realises that the effect was made, and admires the means. The deceit is meant to be discovered.</p>
<p>The art flourished in periods that valued learning and ingenuity. In the seventeenth century, Dutch and Flemish painters made a speciality of it, often placing it in the context of still lifes of books, instruments and letters, which were objects with which their patrons were familiar. A painting of this kind was a witty remark in the language of the painter’s trade: here, it said, is a thing that is not what it seems, and a clever viewer will see how it was done.</p>` },
  items: [
    it('lsat-rcs-34645', 3, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to describe an art of painting that deceives the eye, how it works and what gives it value', 'to argue that perspective is false', 'to criticise the painters of the seventeenth century', 'to trace the history of the Greek painters', 'to compare Dutch and Flemish painting'],
      '<p>The passage defines trompe l’oeil, explains its principle, considers critics and defends the best examples, and gives its context. {A}.</p>'),
    it('lsat-rcs-34646', 3, 'function', 'The reference to the painters of ancient Greece in the first paragraph serves primarily to',
      ['show that the ambition of fooling the eye is very old', 'prove that the art was invented in France', 'describe how to paint grapes', 'argue that birds are easily deceived', 'criticise the competition'],
      '<p>The author says it “shows that the ambition is very old”. {A}.</p>'),
    it('lsat-rcs-34647', 3, 'function', 'The second paragraph serves primarily to',
      ['explain the principle on which the art depends and why it is difficult to apply', 'argue that the eye is easily fooled', 'describe the history of perspective', 'criticise painters who use shading', 'show that doorways are best for paintings'],
      '<p>The paragraph describes the cues the eye uses and the difficulty posed by movement. {A}.</p>'),
    it('lsat-rcs-34648', 4, 'function', 'The author mentions the viewer’s “moment of realisation” primarily in order to',
      ['argue that the best examples of the art give pleasure beyond the mere deception', 'prove that critics are right', 'show that deception always fails', 'describe the techniques of shading', 'suggest that viewers are easily bored'],
      '<p>The author says that “the pleasure of the viewer lies not in being fooled but in the moment at which the viewer realises that the effect was made”. {A}.</p>',
      'Treating the remark as support for the critics, when it is the author’s reply to them.'),
    it('lsat-rcs-34649', 4, 'inference', 'The passage suggests that a trompe l’oeil painting of a dome on a flat ceiling is best viewed from',
      ['a particular spot chosen by the painter, where the cues from movement are least likely to reveal the trick', 'any spot in the room', 'very close to the ceiling', 'only from outside the building', 'a moving position that changes the cues'],
      '<p>The second paragraph says that the best paintings “are designed to be seen from a particular spot”. {A}.</p>'),
    it('lsat-rcs-34650', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An art is introduced with examples and an ancient precedent, its principle and difficulty are explained, a common criticism is considered and answered, and the art’s setting is described.', 'A theory is stated and refuted.', 'Two kinds of painting are contrasted at length.', 'A series of paintings is described in order of date.', 'A problem is raised and no answer is given.'],
      '<p>Paragraph 1 introduces and gives a precedent; 2 explains the principle; 3 considers critics; 4 describes the setting. {A}.</p>'),
  ],
};
})();

// ---- sf-division-of-labour ----
export const sf_division_of_labour = (() => {
// LSAT RC passage (social science, structure and function): dividing work into small tasks. Original, written for fibub.
const it = rc('p4199');
return {
  group: 'p4199',
  passage: { title: 'Passage: ten people and eighteen tasks', passage: `<p>In an account of the wealth of nations published in 1776, a Scottish economist described a small factory that made pins. A man working alone, he wrote, could scarcely make one pin a day, and certainly not twenty. But in the factory the work was divided into about eighteen distinct operations: one man drew out the wire, another straightened it, a third cut it, a fourth sharpened the point, and so on, down to the whitening of the pins and their placing in paper. Ten men, each confined to a few of these tasks, could make some forty-eight thousand pins in a day, which is to say four thousand eight hundred for each man. The example has been quoted so often that it has become the classic illustration of the division of labour.</p>
<p>The author gave three reasons for the gain. The first is that a worker who repeats one operation becomes more skilful at it, since practice improves speed and accuracy. The second is that a worker saves the time that is lost in passing from one kind of work to another, in changing tools and shifting attention. The third is that a worker confined to a simple task is more likely to find a shorter way of doing it, and that machines, by which one man could do the work of many, were first thought of by those who spent their days at a single operation. Each of these reasons has been tested many times since, and each has been confirmed in some settings and found to matter less in others.</p>
<p>The same writer also noticed a limit. The division of labour, he observed, depends on the size of the market. A pin factory needs enough buyers to take forty-eight thousand pins a day; a village that needs a few dozen pins a week will not find it worthwhile to split the work into eighteen parts, and the village’s blacksmith will make pins himself, along with everything else. This is why specialisation has been most developed in large towns and ports, where the market is wide, and why a new road, a canal or a railway, by widening the market, has so often been followed by greater specialisation.</p>
<p>Later writers added a warning. A man whose whole working life is spent in a few simple operations, the economist himself feared, may lose the habit of thought and become “as stupid and ignorant as it is possible for a human creature to become”. The concern has persisted. Modern studies find that very narrow jobs often bring boredom and a lack of interest in the work, and some firms have deliberately widened the tasks of workers, rotating them or making teams responsible for whole products. The result has been that the question is no longer how far work can be divided but how far it should be.</p>` },
  items: [
    it('lsat-rcs-34651', 3, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain a classic account of the division of labour, its causes, its limit and a later concern about its cost', 'to argue that pins should be made by hand', 'to describe the history of Scotland', 'to criticise factories', 'to compare pin factories with villages'],
      '<p>The passage gives the example, the three reasons, the limit set by the market, and the later warning. {A}.</p>'),
    it('lsat-rcs-34652', 3, 'function', 'The author mentions that one man working alone could scarcely make one pin a day primarily in order to',
      ['provide a contrast that shows how large the gain from dividing the work was', 'argue that pins are hard to make', 'show that workers should not work alone', 'prove that factories are unsafe', 'describe the wire-drawing operation'],
      '<p>The comparison with forty-eight thousand pins by ten men shows the size of the gain. {A}.</p>'),
    it('lsat-rcs-34653', 3, 'function', 'The third paragraph serves primarily to',
      ['introduce a limit on the division of labour and give an example of how it works', 'give a third reason for the gain from the division of labour', 'describe how railways were built', 'criticise village blacksmiths', 'argue that markets should be small'],
      '<p>The paragraph says that the division of labour “depends on the size of the market”, and uses the village and port as examples. {A}. The reasons for the gain were given in the second paragraph.</p>'),
    it('lsat-rcs-34654', 4, 'inference', 'The passage suggests that a new canal that doubled the number of buyers a pin maker could reach would be likely to',
      ['make it worthwhile to divide the work into more specialised operations', 'make specialisation less worthwhile', 'lead the blacksmith to make more kinds of goods', 'reduce the skill of the workers', 'end the need for machines'],
      '<p>The third paragraph says that a canal or railway “by widening the market, has so often been followed by greater specialisation”. {A}.</p>'),
    it('lsat-rcs-34655', 4, 'function', 'The author mentions that some firms have rotated workers or made teams responsible for whole products primarily in order to',
      ['give an example of a response to the concern raised in the last paragraph', 'prove that the division of labour is wrong', 'show that machines are unnecessary', 'support the claim that practice improves speed', 'describe how pins are placed in paper'],
      '<p>The sentence follows the concern about boredom and loss of interest and gives the response. {A}.</p>'),
    it('lsat-rcs-34656', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An example is presented, the reasons for its success are listed, a limit is described, and a later concern and its consequences are noted.', 'A theory is stated and rejected in turn by three arguments.', 'Two kinds of factory are compared at length.', 'A series of inventions is listed in order of date.', 'A problem is posed and solved by a single experiment.'],
      '<p>Paragraph 1 gives the example; 2 gives reasons; 3 a limit; 4 a later concern. {A}.</p>'),
  ],
};
})();

// ---- sf-cooling-off-periods ----
export const sf_cooling_off_periods = (() => {
// LSAT RC passage (law, structure and function): rules letting a buyer cancel a contract within a few days. Original, written for fibub.
const it = rc('p4200');
return {
  group: 'p4200',
  passage: { title: 'Passage: the right to change your mind', passage: `<p>The ordinary rule of contract is that a promise freely made must be kept. Once a buyer has agreed to buy, the buyer cannot withdraw merely because the buyer has had second thoughts, and a seller who has relied on the agreement may hold the buyer to it. The rule has an obvious purpose: if agreements could be abandoned at will, no one could safely plan on them. Yet in many countries the law gives buyers in certain transactions a short period after signing, commonly between three and fourteen days, in which they may cancel without giving a reason and without paying a penalty. These are known as cooling-off periods.</p>
<p>Cooling-off periods are not available in all contracts, and the pattern of their use shows what the law has in mind. They are typically given to buyers who agreed to a purchase at their own front doors after a salesman called, or who signed up for a gym membership, a timeshare in a holiday home, or a long-term loan. What these cases have in common is not the size of the sum but the circumstances in which the decision was made. The buyer did not come looking for the product; the seller came looking for the buyer. The seller is trained in persuasion, and the buyer has no chance to compare prices, consult a relative, or reflect for a day.</p>
<p>The reasoning, therefore, is not that the buyer has been deceived, nor that the contract is unfair in its terms. It is that the circumstances make it likely that the decision does not reflect the buyer’s considered judgment, and that a short pause costs the seller little and restores the buyer’s ability to decide. A law that required the seller to prove that the pressure was applied would be of small use, since the pressure is by its nature hard to prove; it is simpler and cheaper to give every buyer the same right.</p>
<p>Critics raise two objections. The first is that sellers must bear the cost of cancelled sales, and that they will recover it by raising prices for everyone. This is possible, but the evidence from places that have adopted such periods is that the rate of cancellation is low, and the cost is small in comparison with the cost of disputes over whether pressure was applied. The second is that the right is easily abused by buyers who use the goods and then return them. The law has answered this by limiting the right to cases in which the goods are unused or by requiring the buyer to pay for services actually received during the period.</p>
<p>What distinguishes a cooling-off period from other rights to cancel is that it is not tied to any fault. A buyer who cancels need not allege that the seller did anything wrong. The law simply recognises that a promise made under certain conditions deserves a second look, and gives the buyer a few days in which to take it.</p>` },
  items: [
    it('lsat-rcs-34657', 3, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain what cooling-off periods are, the circumstances in which they apply, the reasoning behind them and the objections to them', 'to argue that all contracts should be cancellable', 'to describe the history of contract law', 'to criticise salesmen', 'to compare the laws of different countries'],
      '<p>The passage states the ordinary rule, describes the exception, gives the reasoning, addresses two objections, and says what distinguishes the right. {A}.</p>'),
    it('lsat-rcs-34658', 3, 'function', 'The first paragraph’s statement of the ordinary rule of contract serves primarily to',
      ['provide the background against which cooling-off periods are an exception', 'argue that contracts should never be cancelled', 'describe how a seller may hold a buyer', 'prove that agreements may be abandoned at will', 'introduce the objections of the critics'],
      '<p>The paragraph states the rule and its purpose and then turns with “Yet” to the exception. {A}.</p>'),
    it('lsat-rcs-34659', 3, 'function', 'The author mentions gym memberships, timeshares and long-term loans primarily in order to',
      ['illustrate the kinds of transaction in which the circumstances of the decision, not the size of the sum, make a cooling-off period appropriate', 'argue that these contracts are unfair in their terms', 'show that they involve large sums', 'prove that sellers deceive buyers', 'describe the products that buyers prefer'],
      '<p>The author says that what these cases share “is not the size of the sum but the circumstances in which the decision was made”. {A}.</p>',
      'Assuming that large sums are what trigger a cooling-off period; the author says otherwise.'),
    it('lsat-rcs-34660', 4, 'inference', 'The passage suggests that the author would describe the reasoning behind cooling-off periods as',
      ['not requiring a buyer to show that the seller did anything wrong', 'resting on a finding that the seller deceived the buyer', 'depending on proof that pressure was applied', 'limited to contracts with unfair terms', 'based on the size of the sum'],
      '<p>The third paragraph says the reasoning “is not that the buyer has been deceived” and the last paragraph says that the right “is not tied to any fault”. {A}.</p>'),
    it('lsat-rcs-34661', 4, 'function', 'The author’s discussion of the evidence from places that have adopted such periods serves primarily to',
      ['respond to the objection that the cost to sellers will be passed on in higher prices', 'support the objection that buyers abuse the right', 'prove that pressure is easy to prove', 'show that cancellations are frequent', 'argue that sellers are never harmed'],
      '<p>It follows the first objection and says that the rate of cancellation is low and the cost is small. {A}.</p>'),
    it('lsat-rcs-34662', 5, 'application', 'Which one of the following contracts would be most likely, on the reasoning of the passage, to be given a cooling-off period?',
      ['A contract to buy a set of encyclopaedias, signed at the buyer’s kitchen table after a salesman’s unannounced visit that evening', 'A contract to buy a house, signed after months of inspections and with a lawyer', 'A contract for a loaf of bread bought at a bakery', 'A contract to lease a shop after several visits and a comparison of offers', 'A contract to buy a car after a week of visits to three dealers'],
      '<p>The reasoning is about decisions made without comparison or reflection after the seller approached the buyer. {A} fits. In each of the others the buyer sought out the product and had time to compare and reflect.</p>'),
  ],
};
})();

// ---- sf-open_source_licences ----
export const sf_open_source_licences = (() => {
// LSAT RC passage (law and technology, structure and function): copyright used to keep software free to share. Original, written for fibub.
const it = rc('p4210');
return {
  group: 'p4210',
  passage: { title: 'Passage: copyright turned around', passage: `<p>Copyright law was written to give authors a right to stop others from copying their work. It is, in its ordinary use, a fence. A programmer who writes a piece of software owns the right to copy and change it, and anyone else who wants to do either must obtain permission. Because the law grants this right automatically, without any registration, every program that is written is protected from the moment it is saved, whether or not its author wants protection.</p>
<p>In the 1980s and 1990s a number of programmers began to use this fence for the opposite purpose. They attached to their programs a licence, which is a permission granted by the owner to everyone, and the licence said, in effect, that anyone might copy and change the program and pass it on, on certain conditions. The most distinctive of these conditions, in a family of licences known as “copyleft”, was that anyone who passed on a changed version must pass it on under the same licence. The owner’s right to stop others from copying was thus used to make sure that the program could not be fenced in again by someone who had improved it.</p>
<p>The effect of the arrangement was to encourage a kind of cooperation that the law had not been designed to support. A company that wanted to build a product on a program could do so without negotiating with the author, and strangers could mend each other’s mistakes and add features, knowing that their work would remain available to others. Many of the programs that run the machines behind the internet are built in this way. A second family of licences, called “permissive”, asks only that the author be credited, and allows the program to be included in products that are sold without the source.</p>
<p>The arrangement is not free of difficulty. A licence is a legal document, and its words have been the subject of dispute. It is not always clear whether combining a copyleft program with another program, in a way that makes the two run as one, makes the whole a changed version of the first and therefore subject to its licence. Courts in several countries have been asked to decide such questions, and the answers have not been uniform. Companies that use programs of this kind therefore keep records of what they have taken from whom, and some employ staff whose only task is to read the licences.</p>
<p>What is remarkable in the story is that no new law was needed. The programmers took a right that was designed to exclude and, by writing a few paragraphs, turned it into a means of keeping something open. That the same legal instrument could serve opposite ends shows that the content of a right is determined partly by the use that its holders choose to make of it.</p>` },
  items: [
    it('lsat-rcs-34717', 3, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to explain how a legal right designed to exclude others has been used to keep software open, and to note the difficulties this raises', 'to argue that copyright law should be abolished', 'to describe the history of the internet', 'to compare the laws of several countries', 'to criticise companies that use free software'],
      '<p>The passage explains the ordinary use, the reversed use, its effects, its difficulties, and a general lesson. {A}.</p>'),
    it('lsat-rcs-34718', 3, 'function', 'The first paragraph’s description of copyright as “a fence” serves primarily to',
      ['establish the ordinary function of the right, against which its later use is contrasted', 'argue that fences should be removed', 'introduce the permissive licences', 'show that registration is required', 'describe the programmers’ aims'],
      '<p>The fence is the ordinary use; the second paragraph begins “use this fence for the opposite purpose”. {A}.</p>'),
    it('lsat-rcs-34719', 4, 'function', 'The author mentions the condition that a changed version must be passed on under the same licence in order to',
      ['show how the owner’s right to prevent copying was used to prevent the program from being fenced in again', 'argue that the licences are too strict', 'describe a permissive licence', 'prove that programmers dislike companies', 'explain how a registration works'],
      '<p>The second paragraph says so directly. {A}. The permissive licences, which ask only for credit, are described in the third paragraph.</p>'),
    it('lsat-rcs-34720', 4, 'structure', 'Which one of the following best describes the structure of the passage?',
      ['An ordinary use of a right is described, a reversed use is explained, its effects and its difficulties are noted, and a general lesson is drawn.', 'A theory is stated and then tested against three experiments.', 'Two laws are compared and one is preferred.', 'A series of court cases is listed in order of date.', 'A problem is posed and solved by a new statute.'],
      '<p>Paragraph 1 gives the ordinary use, 2 the reversal, 3 the effects, 4 the difficulties, and 5 the lesson. {A}. The author says that no new law was needed, so {E} is wrong.</p>'),
    it('lsat-rcs-34721', 4, 'inference', 'The passage suggests that companies keep records of what they have taken from whom because',
      ['it is not always clear when combining programs makes the whole subject to a copyleft licence', 'permissive licences forbid use in products', 'copyright must be registered', 'courts have always reached the same answer', 'programmers cannot be found'],
      '<p>The fourth paragraph says that questions about combinations are uncertain, and that courts have not been uniform; the records help the companies comply. {A}.</p>'),
    it('lsat-rcs-34722', 5, 'main point', 'Which one of the following most accurately states the main point of the last paragraph?',
      ['That the same legal right could be put to opposite uses shows that what a right amounts to depends partly on what its holders choose to do with it.', 'That programmers did not need to write any licences.', 'That copyright law should be rewritten.', 'That open programs are better than closed ones.', 'That the licences have never been disputed.'],
      '<p>The paragraph says no new law was needed and concludes that the content of a right is determined partly by its holders’ use. {A}. The licences were written, so {B} is wrong, and the disputes are described in the fourth paragraph.</p>'),
  ],
};
})();

// ---- sf-urban_foxes ----
export const sf_urban_foxes = (() => {
// LSAT RC passage (ecology, structure and function): foxes in towns and what their diet shows. Original, written for fibub.
const it = rc('p4211');
return {
  group: 'p4211',
  passage: { title: 'Passage: foxes in the suburbs', passage: `<p>Foxes were once animals of the countryside, and a fox seen in the middle of a city would have been taken as a lost one. Today in many parts of Europe and North America they are common in large towns, where they den under garden sheds and hunt along railway banks. A question that naturally arises is how an animal that was thought to need open land has adapted so well to streets. The commonest answer is that foxes in towns live on the waste that people throw away. Studies of what foxes eat suggest that the answer is only partly right.</p>
<p>The studies have usually been made by examining droppings, in which the undigested parts of the animal’s food, such as bones, fur, seeds and fragments of wrapping, can be identified. In several cities, researchers who collected droppings over a year found that a large part of the diet consisted of food provided by people, including scraps from bins and food put out for birds or pets. Yet they also found a substantial share of earthworms, beetles, small rodents and fruit. The balance varied with the season: in autumn, when fruit is plentiful in gardens, fruit made up a larger part, while in the dry months, when earthworms stay deep in the soil, scraps were more important.</p>
<p>A pattern of this kind suggests that the fox’s success lies in its willingness to take whatever food is easiest to find, and not in a dependence on any one source. It is an omnivore without strong preferences, with a keen sense of smell and hearing, and it is active at night, when the streets are quiet. Such an animal does not need the countryside’s particular foods; it needs a supply of some food, a place to rest and breed, and a way to avoid people. Gardens, which are in effect small patches of rough ground connected by fences and hedges, supply the second and, to a degree, the third.</p>
<p>The evidence does not allow us to say that the towns have been good for foxes in every respect. Urban foxes often suffer from mange, a disease of the skin that is spread by mites, and many are killed on roads. In some districts, the numbers fall sharply after an outbreak. But the fact that the population has continued to grow in most places suggests that the advantages of an abundant and varied diet have outweighed these costs. The fox has not so much been tamed by the city as found that the city resembles, in the features that matter to it, the patchwork of woods and fields that it knew before.</p>` },
  items: [
    it('lsat-rcs-34723', 3, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to qualify a common explanation of why foxes thrive in towns by presenting evidence about their varied diet', 'to argue that foxes should be removed from cities', 'to describe the diseases of foxes', 'to prove that foxes depend on waste', 'to compare foxes with other animals of the city'],
      '<p>The first paragraph states the common answer and says that it is only partly right; the rest presents evidence and an alternative account. {A}.</p>'),
    it('lsat-rcs-34724', 3, 'function', 'The author’s discussion of examining droppings serves primarily to',
      ['explain how the information about the foxes’ diet was obtained', 'show that foxes are clean animals', 'prove that foxes eat only scraps', 'argue that studies of droppings are unreliable', 'describe how foxes breed'],
      '<p>The second paragraph says that the studies “have usually been made by examining droppings”, and explains what they reveal. {A}.</p>'),
    it('lsat-rcs-34725', 4, 'function', 'The author mentions that scraps were more important in the dry months, when earthworms stay deep in the soil, in order to',
      ['show that the foxes’ diet changes with the availability of other foods', 'prove that foxes eat no earthworms', 'argue that dry months are harmful to foxes', 'suggest that earthworms are scarce in towns', 'show that foxes depend on scraps all year'],
      '<p>The sentence is part of the claim that “the balance varied with the season”. {A}. The scraps were more important only in the dry months, so {E} is wrong.</p>', 'Reading the dry-month finding as true of the whole year.'),
    it('lsat-rcs-34726', 4, 'structure', 'Which one of the following best describes the function of the fourth paragraph?',
      ['It acknowledges costs of urban life for foxes and argues that the population’s growth shows the advantages outweigh them.', 'It introduces a new explanation of how the studies were done.', 'It argues that foxes should be protected from mange.', 'It restates the common view that foxes need open land.', 'It describes the foxes’ dens in detail.'],
      '<p>The paragraph mentions mange and road deaths and concludes that continued growth suggests the advantages outweigh the costs. {A}.</p>'),
    it('lsat-rcs-34727', 4, 'inference', 'The passage suggests that the author would explain the foxes’ success in towns primarily by',
      ['their willingness to eat whatever food is easiest to find, together with resting places that gardens supply', 'their use of food provided by people alone', 'the absence of disease in towns', 'their need for open land', 'their daytime activity'],
      '<p>The third paragraph says that success lies in taking whatever food is easiest to find, and that gardens supply rest and some cover. {A}. {B} is the common answer that the author qualifies.</p>'),
    it('lsat-rcs-34728', 5, 'application', 'Which one of the following findings would, if true, most strengthen the author’s account of the foxes’ success?',
      ['In towns where food waste is carefully stored and cannot be reached, fox numbers stay steady and the droppings show a higher share of earthworms, beetles and fruit.', 'Fox numbers fall in every town where waste is stored.', 'Foxes in towns are larger than foxes in the country.', 'Mange is common in towns.', 'People like to put out food for foxes.'],
      '<p>The author’s account is that foxes are not dependent on waste but take whatever is available. If numbers hold up when waste is inaccessible and the diet shifts to other foods, that supports the account. {A}. {B} would count against it.</p>'),
  ],
};
})();

// ---- sf-stone_tool_knapping ----
export const sf_stone_tool_knapping = (() => {
// LSAT RC passage (archaeology, structure and function): reading skill from flaking debris. Original, written for fibub.
const it = rc('p4212');
return {
  group: 'p4212',
  passage: { title: 'Passage: learning to read the flakes', passage: `<p>Most of what survives from the early history of human tools is stone, and archaeologists have traditionally studied it by describing finished objects: a hand-axe, a blade, a scraper. Typologies were drawn up, objects of similar shape were grouped together, and the groups were arranged in a sequence of time. The method is useful, but it treats the finished tool as the whole story, though the finished tool is the smallest part of what the maker left behind. The rest is the waste: the flakes and chips that were struck off in the making. For every tool that survives, a toolmaker leaves hundreds of pieces of debris, and in recent decades archaeologists have learned to read them.</p>
<p>The key to reading the waste was to learn to make the tools. Researchers who took up the craft of knapping, which is the striking of flakes from a stone with a harder stone or a piece of antler, found that the way a flake looks depends on how it was struck. A flake struck with a hard hammer has a bulge at its base and ripples on its face. One struck with a soft hammer is thinner, with a lip. Most important, the order in which flakes were removed can sometimes be seen from the scars they leave on one another. By collecting the pieces and fitting them back together like a jigsaw, researchers can reconstruct the lump of stone from which a tool was made and the sequence of blows that shaped it.</p>
<p>The reconstructions have changed some conclusions. A site where hundreds of flakes could be fitted together without any finished tool among them was once taken to be a place of failure or waste; it is now understood as a place where tools were made and carried away. Fittings that link flakes found in different parts of a site suggest where people sat, and how the work was shared. Experiments in which learners were taught to knap, and their debris compared with ancient debris, have allowed archaeologists to say that some ancient sites show the marks of beginners, with many badly aimed blows, alongside those of experts.</p>
<p>The new approach also has limits. Rebuilding a core from its flakes requires that most of the pieces survive and are recovered, and in sites that have been disturbed by water or by later digging the debris may be scattered or lost. The conclusions that are drawn from the marks on a flake depend on experiments made by modern knappers, whose skills and habits may differ from those of the people they imitate. Still, the shift from the finished tool to the process of making it has widened the questions that stone can answer, from what people made to how they learned.</p>` },
  items: [
    it('lsat-rcs-34729', 3, 'purpose', 'Which one of the following best describes the primary purpose of the passage?',
      ['to describe how the study of waste from toolmaking has widened what archaeologists can learn from stone', 'to argue that typologies should be abandoned', 'to teach readers how to make a hand-axe', 'to compare stone tools with metal tools', 'to describe the history of antler hammers'],
      '<p>The passage contrasts the older focus on finished tools with the study of debris, and describes methods, results and limits. {A}. The author calls the older method “useful”, so {B} is too strong.</p>'),
    it('lsat-rcs-34730', 3, 'function', 'The author mentions that researchers learned to make stone tools themselves in order to',
      ['explain how archaeologists came to understand what the flakes reveal', 'show that knapping is easy', 'argue that finished tools are unimportant', 'describe how antler is cut', 'criticise modern knappers'],
      '<p>The second paragraph begins “The key to reading the waste was to learn to make the tools”. {A}.</p>'),
    it('lsat-rcs-34731', 4, 'function', 'The author’s discussion of a site where hundreds of flakes could be fitted together without a finished tool among them serves primarily to',
      ['illustrate how a reconstruction changed a conclusion about a site', 'prove that all sites are places of failure', 'show that jigsaws were invented in the Stone Age', 'argue that tools were never carried away', 'describe the damage from later digging'],
      '<p>The third paragraph begins by saying that the reconstructions changed some conclusions, and this is the first example. {A}.</p>'),
    it('lsat-rcs-34732', 4, 'structure', 'Which one of the following best describes the organisation of the passage?',
      ['A traditional method is described, a newer one is introduced and explained, its results are illustrated, and its limits are noted.', 'A theory is stated, tested and rejected.', 'Two methods are compared and the older one is preferred.', 'A series of sites is described in order of date.', 'A problem is posed and then dismissed.'],
      '<p>Paragraph 1 describes the traditional method and introduces the new one; 2 explains it; 3 illustrates results; 4 notes limits. {A}.</p>'),
    it('lsat-rcs-34733', 4, 'inference', 'The passage suggests that a flake with a bulge at its base and ripples on its face would most likely have been',
      ['struck with a hard hammer', 'struck with a soft hammer', 'made by a beginner', 'found away from the site', 'part of a finished tool'],
      '<p>The second paragraph says that a flake struck with a hard hammer has a bulge at its base and ripples on its face. {A}. The soft hammer makes a thinner flake with a lip.</p>'),
    it('lsat-rcs-34734', 5, 'application', 'Which one of the following would be the best example of a limit of the kind that the fourth paragraph describes?',
      ['A site where a stream has carried away most of the flakes, so that a core cannot be rebuilt', 'A site where all the flakes can be fitted together', 'A site where a modern knapper copies a hammer', 'A site with many finished tools', 'A site in which beginners’ marks are plain'],
      '<p>The fourth paragraph says that reconstruction requires most pieces to survive and be recovered, and that water or later digging may scatter or lose the debris. {A}. The others are results, not limits.</p>'),
  ],
};
})();

// ---- sf-adversarial_inquisitorial ----
export const sf_adversarial_inquisitorial = (() => {
// LSAT RC passage (law, structure and function): two ways of running a criminal trial. Original, written for fibub.
const it = rc('p4231');
return {
  group: 'p4231',
  passage: { title: 'Passage: who asks the questions in court', passage: `<p>Legal systems around the world divide, roughly, into two ways of conducting a trial. In the adversarial tradition, found in England and in countries that took its law, the contest is between two parties. The prosecution and the defence collect their own evidence, decide which witnesses to call and examine them in turn, while the judge acts as umpire, ruling on what may be said and leaving the facts to a jury. In the inquisitorial tradition, common in continental Europe, the court itself takes charge of the inquiry. A judge or magistrate reads a file prepared in advance, decides which witnesses to summon and questions them directly, and the lawyers for each side may add questions but do not run the case.</p>
<p>Each system has defenders who say that theirs is the more reliable way to the truth. Supporters of the adversarial method argue that a person with a stake in the outcome will search harder for evidence and test the other side’s evidence more fiercely than a neutral official. A witness who has to face hostile questions, they say, is less likely to lie or exaggerate. Supporters of the inquisitorial method reply that the contest rewards skill, not accuracy: a wealthy defendant can hire a better advocate, and a clever lawyer can make a true witness look unreliable. A neutral inquiry, in which the judge is bound to look for evidence on both sides, seems less likely to depend on the resources of the parties.</p>
<p>Comparisons between the two have been made largely by lawyers who were trained in one of them, and the arguments often rest on an impression, not on a measurement. It is hard to measure which system convicts more of the guilty or fewer of the innocent, since no one knows the true number of either. Moreover, the systems differ in so many respects, such as whether juries are used, how much weight is given to confessions and how long investigations last, that a difference in results could come from any of them. A fair test would need cases that were otherwise alike, and such cases are rare.</p>
<p>What has happened in practice is a gradual borrowing. Adversarial countries have given judges more power to manage cases and to control the length of trials, and have given defendants more rights to see the prosecution’s file, a feature of inquisitorial procedure. Inquisitorial countries have introduced plea bargaining and given the lawyers a larger part in questioning witnesses. The convergence suggests that neither system has proved itself clearly better, and that each has been trying to remedy its own weaknesses with the other’s strengths.</p>` },
  items: [
    it('lsat-rcs-34843', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['Two systems are described, the case that is made for each is given, the difficulty of testing those claims is noted, and the passage ends by describing how the systems have changed.', 'A single system is described, and several objections to it are listed and answered.', 'A historical account of the two systems is given in order of date, with a prediction about their future.', 'A problem is posed and solved by showing that one system is more reliable than the other.', 'Two systems are compared, and the author recommends one of them.'],
      '<p>Paragraph 1 describes the two systems, paragraph 2 gives the claims for each, paragraph 3 says the claims are hard to test, and paragraph 4 describes the borrowing between them. {A}. The author recommends neither ({E}).</p>'),
    it('lsat-rcs-34844', 3, 'function of a paragraph', 'The primary function of the second paragraph is to',
      ['present the arguments that defenders of each system make for its reliability', 'describe how judges prepare a file', 'argue that the adversarial method is superior', 'explain why wealthy defendants always win', 'show that witnesses lie more often in one system'],
      '<p>The paragraph gives the claims each side makes. {A}. The author reports them without endorsing either ({C}).</p>'),
    it('lsat-rcs-34845', 4, 'function', 'The author mentions that a wealthy defendant can hire a better advocate primarily in order to',
      ['illustrate an objection that supporters of the inquisitorial method raise against the adversarial method', 'show that inquisitorial courts never hear from lawyers', 'prove that adversarial trials convict the innocent', 'support the claim that juries are unreliable', 'describe how a judge prepares a file'],
      '<p>The example is part of the reply of the inquisitorial supporters that a contest rewards skill rather than accuracy. {A}. It does not prove anything about convictions ({C}); the author says later that such comparisons are hard to make.</p>'),
    it('lsat-rcs-34846', 4, 'function', 'The third paragraph serves primarily to',
      ['explain why the claims made for each system are hard to confirm', 'show that the two systems produce the same results', 'argue that lawyers should not compare legal systems', 'describe the length of investigations in each system', 'introduce the claim that one system convicts more of the guilty'],
      '<p>The paragraph says that comparisons rest on impressions, that the true numbers are unknown, and that the systems differ in too many ways. {A}. It does not say the results are the same ({B}).</p>'),
    it('lsat-rcs-34847', 4, 'attitude', 'The author’s attitude toward the claims made by defenders of each system is best described as',
      ['cautious, because the claims have not been tested in a way that separates the effect of the method from other differences', 'enthusiastic about the adversarial claims', 'dismissive of all arguments about legal systems', 'persuaded by the inquisitorial claims', 'hostile to lawyers'],
      '<p>The author reports each side’s claims, notes how hard they are to test and concludes that neither system has proved itself clearly better. {A}.</p>'),
    it('lsat-rcs-34848', 5, 'function', 'The author’s description of the adoption of plea bargaining by inquisitorial countries serves primarily as',
      ['an example of a feature of one tradition that has been borrowed by the other', 'proof that adversarial trials are more reliable', 'an objection to the use of juries', 'evidence that inquisitorial systems have failed', 'a reason for judges to question witnesses less'],
      '<p>The example illustrates the “gradual borrowing” that the final paragraph describes. {A}. The author does not say that either system has failed ({D}).</p>'),
  ],
};
})();

// ---- sf-coral_atolls ----
export const sf_coral_atolls = (() => {
// LSAT RC passage (natural science, structure and function): how a ring of coral can sit on a deep ocean. Original, written for fibub.
const it = rc('p4232');
return {
  group: 'p4232',
  passage: { title: 'Passage: rings in the open ocean', passage: `<p>Scattered across the tropical Pacific and Indian oceans are rings of coral islands, called atolls, that enclose a shallow lagoon and rise from water thousands of metres deep. The puzzle they posed to early naturalists was plain. The corals that build reefs live only in the sunlit upper layers of the sea, within a few tens of metres of the surface, and they cannot grow on the deep sea floor. How, then, could a ring of coral stand in the middle of an ocean far from any shore?</p>
<p>The explanation proposed by a young naturalist on a surveying voyage in the 1830s was an elegant one. He had observed that reefs of three kinds seem to form a series. Some hug the shore of a volcanic island, in a narrow band known as a fringing reef. Others, called barrier reefs, are separated from a smaller island by a wide lagoon. And in an atoll, no island is visible at all, and only the ring of reef remains. He suggested that these were stages in a single history. A volcano rises from the sea floor, and corals begin to build a fringe around its shore. Over a long time, the volcano sinks slowly, as the crust beneath it cools and settles. As the island subsides, the corals grow upward at about the same pace, keeping their tops in the sunlight. The fringing reef becomes a barrier reef, standing off from a shrinking island, and when the last of the island has sunk below the waves, what remains is a ring of coral around an empty lagoon.</p>
<p>The theory made a prediction that could not be tested for more than a century: if it was correct, then beneath an atoll there should be a very great thickness of shallow-water coral, resting on the old volcano. In the early 1950s, engineers testing the ground of a Pacific atoll for nuclear experiments drilled deep holes, and found coral limestone, of the kind that forms only in shallow water, to a depth of well over a kilometre, where the drills struck volcanic rock. A thick column of such rock could be explained in only one way: the base on which the corals were building had been sinking while the reef grew.</p>
<p>The theory has since been refined. Changes in sea level during the ice ages, when water was locked up in ice and the sea fell and rose again, shaped the reefs in ways that the original account did not consider. But its central claim, that the ring of an atoll marks the place where an island once stood, has been confirmed so many times that it has become the standard explanation, a rare case in which an idea proposed before the means of testing it existed was borne out by later evidence.</p>` },
  items: [
    it('lsat-rcs-34849', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzle is posed, an explanation is proposed, a prediction made by the explanation is described and found to be borne out, and later refinements are noted.', 'A theory is stated and refuted by a single experiment.', 'Three kinds of reef are described and ranked in order of size.', 'Two rival explanations are compared, and one is rejected.', 'A history of the exploration of the Pacific is given in order of date.'],
      '<p>Paragraph 1 poses the puzzle, paragraph 2 gives the explanation, paragraph 3 describes the prediction and the drilling, and paragraph 4 notes refinements. {A}. There is no rival explanation ({D}).</p>'),
    it('lsat-rcs-34850', 3, 'function of a paragraph', 'The first paragraph serves primarily to',
      ['describe atolls and the question about them that the rest of the passage addresses', 'argue that corals can grow on the deep sea floor', 'summarise the theory the passage supports', 'describe the effect of ice ages on sea level', 'show that atolls are rare'],
      '<p>The first paragraph describes atolls and asks how a ring of coral could stand in mid-ocean. {A}. The passage says corals cannot grow on the deep sea floor ({B}).</p>'),
    it('lsat-rcs-34851', 4, 'function', 'The author mentions fringing reefs and barrier reefs primarily in order to',
      ['present the observation that led the naturalist to propose that atolls are the last stage of a sequence', 'argue that corals can live at any depth', 'show that barrier reefs are larger than atolls', 'explain why volcanoes sink', 'describe the drilling of the 1950s'],
      '<p>The three kinds of reef seemed to form a series, which led to the idea of a single history. {A}.</p>'),
    it('lsat-rcs-34852', 4, 'function', 'The primary function of the third paragraph is to',
      ['describe how a prediction of the theory was tested and what the result showed', 'introduce a rival theory', 'explain how nuclear experiments are conducted', 'argue that the theory is mistaken', 'describe the ice ages'],
      '<p>The paragraph states the prediction and the drilling result. {A}.</p>'),
    it('lsat-rcs-34853', 4, 'inference', 'The author’s statement that a thick column of shallow-water limestone “could be explained in only one way” serves primarily to',
      ['suggest that the drilling result strongly supports the theory of a sinking base', 'argue that drills cannot reach volcanic rock', 'show that the limestone formed in deep water', 'prove that sea level never changed', 'describe how corals are fossilised'],
      '<p>The author is saying that the thickness of shallow-water rock fits only the sinking of the base. {A}. The limestone is of a kind that forms only in shallow water, so {C} is wrong, and the fourth paragraph says sea level did change ({D}).</p>'),
    it('lsat-rcs-34854', 5, 'attitude', 'The author’s attitude toward the naturalist’s theory is best described as',
      ['admiring of its central claim, which has been confirmed, while noting that it has been refined', 'doubtful that it can ever be tested', 'critical of its failure to consider ice ages', 'indifferent to its success', 'convinced that it was wrong in its central claim'],
      '<p>The author calls the explanation elegant, reports the confirmation and says the idea “was borne out by later evidence”, while noting refinements. {A}. The author is not critical of the theory for lacking knowledge that was not available ({C}).</p>'),
  ],
};
})();

// ---- sf-lay_illuminators ----
export const sf_lay_illuminators = (() => {
// LSAT RC passage (humanities, structure and function): who made illuminated manuscripts. Original, written for fibub.
const it = rc('p4233');
return {
  group: 'p4233',
  passage: { title: 'Passage: the workshop behind the miniature', passage: `<p>The popular image of a medieval illuminated manuscript is of a monk, alone in a cold cell, copying a page with infinite patience and adorning its capitals with gold. The image is not wholly false. For several centuries after the fall of the Roman Empire in the West, books were made chiefly in monasteries, where reading and copying formed part of the daily life of the community, and some of the most celebrated books of the early period, with their interlaced patterns and coloured initials, were made in this way. But the image has persisted so strongly that it conceals a later and more interesting history.</p>
<p>From the twelfth century on, the growth of towns and universities created a demand for books that the monasteries could not meet. Students needed textbooks, lawyers needed collections of statutes, and wealthy lay people wanted devotional books for private use. In university towns such as Paris and Bologna, workshops grew up that produced books for sale. These shops employed scribes to write the text, and separate specialists to prepare the pages, draw the borders and paint the pictures. A single page might pass through four or five hands, and a craftsman who painted faces might leave the foliage to another. The workers were typically laymen, and some were women, who are recorded in the tax lists of Paris as illuminators and as copyists.</p>
<p>The effect of this change was practical as well as social. The division of labour made books quicker and cheaper to produce, and it made possible the standardised designs that customers could order from a stock of patterns. A buyer of a book of hours, the prayer book that became the most popular of all, could choose from a range of pictures, much as a modern customer chooses from a catalogue. The same economy produced books of more modest quality, in which the pictures are routine, and these are as much a part of the record as the masterpieces.</p>
<p>The corrected picture matters for more than the sake of accuracy. If illuminated books are thought of as the work of solitary monks, then it is natural to see them as the expression of a single devotion, set apart from commerce. A historian who sees them as the product of a trade, however, will ask different questions: how much were books worth, who paid for them, how were skills passed on, and how did a guild regulate the quality of work. These are questions about an economy, and they have led to a clearer understanding of how learning travelled in the later Middle Ages, not through a few secluded places, but through a network of towns and shops.</p>` },
  items: [
    it('lsat-rcs-34855', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A familiar image is acknowledged as partly accurate, a later history that it conceals is described, the consequences of that history are given, and the significance of the corrected picture is explained.', 'A theory is stated, tested and rejected.', 'Two kinds of manuscript are compared, and one is declared superior.', 'A series of manuscripts is described in order of date.', 'A problem is posed and solved by a single discovery.'],
      '<p>Paragraph 1 grants that the image is “not wholly false” and says it conceals a later history; paragraph 2 describes the workshops; paragraph 3 the practical effects; paragraph 4 why the correction matters. {A}.</p>'),
    it('lsat-rcs-34856', 3, 'function of a paragraph', 'The first paragraph serves primarily to',
      ['present a common image of how manuscripts were made, grant that it has some truth and say that it conceals a later history', 'argue that monks never copied books', 'describe the work of lay illuminators in Paris', 'introduce the book of hours', 'explain why gold was used in capitals'],
      '<p>The paragraph describes the image, says it is not wholly false and says it hides something. {A}. The author does not deny that monks copied books ({B}).</p>'),
    it('lsat-rcs-34857', 4, 'function', 'The author mentions that women are recorded in the tax lists of Paris as illuminators and copyists primarily in order to',
      ['give evidence that the workshops’ labour force was not limited to monks', 'suggest that women painted the most celebrated manuscripts', 'argue that taxes were high in Paris', 'show that scribes were paid less than illuminators', 'describe the books made for lawyers'],
      '<p>The detail appears in the sentence about the workers being typically laymen and shows the variety of people who worked in the shops. {A}. The passage does not say that women painted the most celebrated books ({B}).</p>'),
    it('lsat-rcs-34858', 4, 'function', 'The third paragraph mentions that a buyer of a book of hours could choose from a range of pictures primarily in order to',
      ['illustrate how standardised designs followed from the division of labour', 'argue that books of hours were the finest manuscripts', 'show that customers disliked routine pictures', 'describe how scribes wrote the text', 'prove that monks sold books'],
      '<p>The example illustrates the practical effect of the shops’ division of labour. {A}.</p>'),
    it('lsat-rcs-34859', 4, 'attitude', 'The author’s attitude toward books of routine quality is best described as',
      ['accepting of them as a part of the historical record that deserves attention along with the masterpieces', 'contemptuous of their lack of artistry', 'unconcerned about their significance', 'convinced that they were produced by monks', 'regretful that they survive'],
      '<p>The author says that these books “are as much a part of the record as the masterpieces”. {A}.</p>'),
    it('lsat-rcs-34860', 5, 'function', 'The final paragraph serves primarily to',
      ['explain why correcting the popular image changes the questions that historians ask', 'argue that illuminated books were not devotional', 'show that guilds made books in monasteries', 'describe the passage of learning through a few secluded places', 'criticise historians who study the economy'],
      '<p>The paragraph says that the corrected picture leads to questions about an economy and a clearer understanding of how learning travelled. {A}. The author says learning travelled through a network of towns, not through a few secluded places ({D}).</p>'),
  ],
};
})();

// ---- sf-age_period_cohort ----
export const sf_age_period_cohort = (() => {
// LSAT RC passage (social science, structure and function): telling apart age, period and generation in survey data. Original, written for fibub.
const it = rc('p4234');
return {
  group: 'p4234',
  passage: { title: 'Passage: is it age, the times or the generation?', passage: `<p>Suppose that a single survey finds that people over seventy read a printed newspaper nearly every day, while people under thirty almost never do. It is tempting to conclude that reading newspapers is something people take up as they grow older, and to predict that today’s young will turn to the newspaper in time. That conclusion is only one of three that the figures could support, and social scientists have long warned against choosing among them without further evidence.</p>
<p>The first explanation is an effect of age. People may read newspapers more as they grow older, because they have more leisure, an interest in local affairs or a settled household. The second is an effect of the period. Something may have happened in the years of the survey, such as the arrival of a new medium or a collapse in the price of other kinds of news, that has changed the habits of all age groups, though perhaps by different amounts. The third is an effect of cohort, a word used for people born in the same years. The old may read newspapers not because they are old but because they grew up when newspapers were the main source of news, and the habit formed in youth has lasted. If that is the explanation, today’s young will not take up the newspaper in time, and the readership will fall as older cohorts die.</p>
<p>A single survey cannot separate these. The best approach is to repeat the survey over many years and to follow each cohort as it ages. If the habit appears in every cohort as it grows older, an age effect is likely. If the habit moves up or down for all age groups at the same time, a period effect is likely. If each cohort keeps the habits it had when young, the explanation is one of cohort. In practice, the difficulty is that the three are linked. A person’s age is equal to the year of the survey minus the year of birth, so that if two of them are known, the third is known too, and the statistical methods cannot assign effects to all three without further assumptions.</p>
<p>The assumptions are commonly drawn from outside the data. A researcher may argue that a particular period effect, such as the arrival of a new technology, can be dated and measured. Or the researcher may hold that an age effect cannot be large for some behaviour, because it has no connection with the stage of life. The conclusions are only as good as the assumptions, and a researcher who does not state them has hidden a part of the argument. The lesson for anyone who reads a table of differences between old and young is that the table, on its own, says very little about what the young will do when they are old.</p>` },
  items: [
    it('lsat-rcs-34861', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An example is used to raise a question, three explanations are distinguished, a way of telling them apart and its limits are described, and a caution is drawn.', 'A theory is stated and tested against a single survey.', 'Three surveys are compared, and the most accurate is selected.', 'A history of newspaper reading is given in order of date.', 'An argument is stated and rejected by a series of objections.'],
      '<p>Paragraph 1 poses the example, paragraph 2 gives three explanations, paragraph 3 gives the method and its difficulty, paragraph 4 gives the role of assumptions and the lesson. {A}.</p>'),
    it('lsat-rcs-34862', 3, 'function of a paragraph', 'The first paragraph serves primarily to',
      ['use a simple example to show that a pattern in survey data can be explained in more than one way', 'argue that young people will eventually read newspapers', 'describe the history of newspapers', 'show that people over seventy are well informed', 'explain how a survey is conducted'],
      '<p>The paragraph presents a pattern and says that the obvious conclusion is only one of three. {A}. It does not endorse the prediction that the young will turn to newspapers ({B}).</p>'),
    it('lsat-rcs-34863', 4, 'function', 'The author mentions that a person’s age equals the year of the survey minus the year of birth primarily in order to',
      ['explain why the three kinds of effect cannot be separated by statistics alone', 'show that older people read more than younger people', 'argue that surveys should be repeated every year', 'describe how cohorts are defined', 'prove that period effects do not exist'],
      '<p>The sentence is the reason given for the difficulty: if two of the three are known, the third is known too. {A}. The definition of a cohort was given earlier ({D}).</p>'),
    it('lsat-rcs-34864', 4, 'function', 'The author’s discussion in the fourth paragraph of assumptions drawn from outside the data serves primarily to',
      ['show how researchers can make progress despite the difficulty, while warning that their conclusions depend on the assumptions', 'argue that research on age is impossible', 'prove that a period effect has been found', 'suggest that researchers should ignore the data', 'show that cohorts do not differ from one another'],
      '<p>The paragraph says that assumptions are commonly drawn from outside the data, and that conclusions are only as good as the assumptions. {A}.</p>'),
    it('lsat-rcs-34865', 4, 'inference', 'The passage suggests that, if newspaper reading proves to be an effect of cohort, then',
      ['readership would be expected to fall as older cohorts are replaced by younger ones', 'today’s young would take up newspapers as they age', 'all age groups would change their habits at the same time', 'older people would read less as they aged', 'a survey would show no difference between the old and the young'],
      '<p>The second paragraph says so: today’s young will not take up the newspaper in time and readership will fall as older cohorts die. {A}. {B} is the prediction under an age effect and {C} under a period effect.</p>', 'Confusing a cohort effect with an age effect.'),
    it('lsat-rcs-34866', 5, 'attitude', 'The author’s attitude toward conclusions drawn from a single table of differences between old and young is best described as',
      ['cautious, because such a table alone says little about what the young will do when they are old', 'approving, because the data are clear', 'dismissive of all survey research', 'curious about the history of newspapers', 'doubtful that people read newspapers at all'],
      '<p>The last sentence says the table, “on its own, says very little”. {A}. The author does not dismiss all survey research, since repeated surveys are recommended ({C}).</p>'),
  ],
};
})();

// ---- sf-soil_formation ----
export const sf_soil_formation = (() => {
// LSAT RC passage (natural science, structure and function): how soil forms and why it is slow to replace. Original, written for fibub.
const it = rc('p4235');
return {
  group: 'p4235',
  passage: { title: 'Passage: a thin skin that takes a long time to grow', passage: `<p>To a farmer, soil is the layer in which crops grow. To a scientist who studies it, soil is something more particular: a natural body that forms at the surface of the land, made of broken rock, decaying matter, water, air and a great number of living things, arranged in layers that differ from one another. Digging a pit through it reveals these layers, called horizons. At the top is a dark layer, rich in decayed plant matter and in the roots and animals that live there. Below it lies a paler layer from which water has washed out minerals and clay, then a layer in which some of that material has collected, and at the bottom the broken rock from which the soil began to form.</p>
<p>Scientists have long said that five factors determine what kind of soil forms in a place. The first is the parent material, the rock or sediment on which the soil starts: a soil that forms from limestone differs from one that forms from granite. The second is climate, since warmth and rainfall control how quickly rock breaks down and how much material is washed through the soil. The third is the organisms present, from the roots of trees and grasses to the bacteria and fungi that decompose their remains and the earthworms that mix the layers. The fourth is the shape of the land: soil on a steep slope is thin, because material moves downhill, while soil at the bottom of a slope is often deep and wet. The fifth is time.</p>
<p>It is the fifth factor that explains why soil is so hard to replace. Rock breaks down into particles very slowly; in many climates, a centimetre of new soil takes a few hundred years to form, and in cold or dry regions it takes longer. By contrast, a soil left bare on a slope can lose a centimetre in a single heavy storm or a few seasons of wind. Soil loss thus proceeds, in bad cases, many times faster than soil formation. A field that is ploughed along a slope, or left with no cover of plants in the rainy season, may lose in a decade what took thousands of years to build.</p>
<p>This difference in rates leads to a conclusion that is not obvious from the farmer’s point of view. Soil is renewable in a strict sense, since new soil does form, but in the span of a human life or even of a civilisation it behaves like a resource that can be used up. The practical advice that follows is not complicated: keep the ground covered, plough across a slope rather than down it, and leave the roots and the remains of plants to hold the soil in place. But the first step is to see the soil as a body that has been built over a long time, not as a bed of dirt that is always available.</p>` },
  items: [
    it('lsat-rcs-34867', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['Soil is defined and its layers described, the factors that determine it are listed, one of them is used to explain a contrast in rates, and a conclusion and its practical consequence are drawn.', 'A theory of soil is proposed and rejected by a series of experiments.', 'Two kinds of soil are compared, and one is preferred.', 'The history of farming is told in order of date.', 'A problem is posed and solved by the invention of a new kind of plough.'],
      '<p>Paragraph 1 defines soil and describes horizons, paragraph 2 lists the five factors, paragraph 3 uses time to explain why soil is hard to replace, and paragraph 4 draws the conclusion and the advice. {A}.</p>'),
    it('lsat-rcs-34868', 3, 'function of a paragraph', 'The primary function of the second paragraph is to',
      ['list the factors that determine what kind of soil forms in a place', 'describe the layers of a soil pit', 'argue that climate is the most important factor', 'explain how to plough a slope', 'compare limestone with granite'],
      '<p>The paragraph lists five factors. {A}. It does not rank them ({C}).</p>'),
    it('lsat-rcs-34869', 4, 'function', 'The author mentions that soil left bare on a slope can lose a centimetre in a single heavy storm primarily in order to',
      ['contrast the speed of soil loss with the slowness of soil formation', 'show that soil forms quickly in warm climates', 'argue that slopes should not be farmed at all', 'describe how horizons are formed', 'prove that earthworms damage soil'],
      '<p>The sentence is set against “a centimetre of new soil takes a few hundred years to form”. {A}.</p>'),
    it('lsat-rcs-34870', 4, 'function', 'The final paragraph serves primarily to',
      ['draw a conclusion from the difference in rates and give practical advice that follows from it', 'introduce a new factor that determines soil', 'argue that soil is not renewable in any sense', 'describe the work of a soil scientist', 'show that farmers misunderstand soil'],
      '<p>The paragraph concludes that soil behaves like a resource that can be used up and gives advice. {A}. The author says that soil is renewable in a strict sense ({C}).</p>'),
    it('lsat-rcs-34871', 4, 'inference', 'The passage suggests that, other things being equal, a soil on a steep slope will be',
      ['thinner than a soil at the bottom of the slope, because material moves downhill', 'deeper than a soil at the bottom of the slope', 'richer in water than a soil at the bottom of the slope', 'older than a soil at the bottom of the slope', 'unaffected by the shape of the land'],
      '<p>The second paragraph says that soil on a steep slope is thin, while soil at the bottom is often deep and wet. {A}.</p>'),
    it('lsat-rcs-34872', 5, 'attitude', 'The author’s attitude toward the farmer’s view of soil as a bed of dirt that is always available is best described as',
      ['gently critical, since it overlooks the long time soil takes to form', 'approving, because it is practical', 'angry that farmers neglect their land', 'unconcerned with how farmers regard soil', 'convinced that farmers cannot learn to protect soil'],
      '<p>The author says that the first step is to see soil as a body built over a long time, “not as a bed of dirt that is always available”. {A}. The tone is advisory, not angry ({C}).</p>'),
  ],
};
})();

// ---- sf-leap_years ----
export const sf_leap_years = (() => {
// LSAT RC passage (science and history, structure and function): how the calendar keeps pace with the seasons. Original, written for fibub.
const it = rc('p4253');
return {
  group: 'p4253',
  passage: { title: 'Passage: the extra day', passage: `<p>A calendar year is a compromise between two things that do not fit together. The year that matters to farmers and sailors is the one set by the Earth’s trip around the Sun, which takes about 365.2422 days. But a calendar can have only whole days. A calendar of 365 days falls behind the seasons by almost a quarter of a day each year, and in a century it would be out by nearly a month, so that the midsummer festival would drift into spring. Early calendars based on the Moon had the opposite trouble, since twelve lunar months fall about eleven days short of a year, and the peoples who used them had to add whole months from time to time to keep their festivals in the right season.</p>
<p>The first remedy came from Rome, where in the middle of the first century BCE a reform added one day to every fourth year. This fixed the length of the average year at 365.25 days, much closer to the truth, and the system was copied across Europe and beyond. Yet it still overshoots slightly: the calendar year was longer than the true year by about eleven minutes. Eleven minutes is nothing in a year, but it builds up at about a day every 128 years, and by the sixteenth century the calendar had slipped about ten days against the seasons.</p>
<p>The reform of 1582 solved the problem by a change of rule rather than a change of principle. The every-fourth-year rule was kept, but century years were to be leap years only if they could be divided by 400. Thus 1900 was not a leap year, but 2000 was. This trimmed the average year to 365.2425 days, so close to the true value that the error amounts to about a day in 3,000 years. At the same time, ten days were dropped from the calendar to put it back in step with the seasons.</p>
<p>The new calendar was not adopted all at once. Some countries took it up immediately, and others kept the old one for centuries, so that for a long time travellers crossing a border might find that the date had changed by ten days or more. Britain and its colonies did not switch until 1752, when eleven days were skipped, and Russia did not follow until after 1917. The delay shows how hard it is to change a calendar: a better count of days is easy to design and slow to put into use, since everyone must agree on the date at the same time. Even a small change can be unwelcome to those who must write contracts, pay wages and collect rents by the day.</p>` },
  items: [
    it('lsat-rcs-34975', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is stated, a first remedy and its small flaw are described, a second remedy that nearly removes the flaw is explained, and the difficulty of putting it into use is discussed.', 'Two rival calendars are described and compared, and one is shown to be correct.', 'A calendar is described in detail and then criticised for causing the seasons to change.', 'A history of the Roman Empire is given and then applied to the modern calendar.', 'A theory of the seasons is proposed and rejected.'],
      '<p>The paragraphs run: the problem of a year that is not a whole number of days; the Roman fix and its eleven-minute excess; the 1582 rule; and the slow adoption. {A}. The other options do not describe the passage.</p>'),
    it('lsat-rcs-34976', 3, 'function', 'The author mentions that the midsummer festival would drift into spring primarily in order to',
      ['show what would happen to the calendar if no correction were made', 'argue that festivals should be moved', 'prove that the Earth’s year is exactly 365 days', 'describe a custom of the Roman Empire', 'show that the seasons change with the calendar'],
      '<p>The example makes concrete the effect of a calendar that is a quarter of a day short each year. {A}. The author says the calendar falls behind the seasons ({E} reverses this).</p>'),
    it('lsat-rcs-34977', 4, 'function', 'The statement that eleven minutes is nothing in a year serves primarily to',
      ['prepare the point that a small error can build up into a large one over time', 'suggest that the Roman reform was successful in every respect', 'argue that calendars need not be accurate', 'show that the Earth’s year is shorter than the author claims', 'compare the Roman year with the year of 1582'],
      '<p>The sentence goes on, “but it builds up at about a day every 128 years”. {A}. The author does not call the reform wholly successful ({B}) or argue that accuracy does not matter ({C}).</p>', 'Reading the sentence as dismissing the error.'),
    it('lsat-rcs-34978', 4, 'function', 'The author’s example of the years 1900 and 2000 serves primarily to',
      ['illustrate how the century rule in the 1582 reform works', 'show that 1900 was a leap year in some countries', 'prove that the calendar has no errors', 'explain why the Roman reform failed', 'argue that the year 2000 should have been skipped'],
      '<p>The example follows the statement of the rule: century years are leap years only if divisible by 400. {A}. The example does not say that the reform removed all error ({C}); the Roman reform is said to be close to the truth ({D}).</p>'),
    it('lsat-rcs-34979', 5, 'function', 'The final paragraph serves primarily to',
      ['show that a sound improvement can be slow to spread because everyone must agree on the date', 'argue that the 1582 reform was a mistake', 'describe the lengths of the months in Britain', 'prove that Russia’s calendar was more accurate', 'explain why 365.2425 is not close to the true year'],
      '<p>The paragraph describes uneven adoption and draws the lesson that a better count is “slow to put into use” because agreement is needed. {A}. The author calls the reform a solution, not a mistake ({B}); nothing is said about the accuracy of Russia’s calendar ({D}); {E} reverses the third paragraph.</p>'),
    it('lsat-rcs-34980', 5, 'inference', 'It can be inferred from the passage that the calendar adopted in 1582 would drift by about a full day against the seasons after roughly',
      ['three thousand years', 'twenty-eight years', 'one hundred and twenty-eight years', 'four hundred years', 'a single century'],
      '<p>The passage says that the error “amounts to about a day in 3,000 years”. {A}. The 128-year figure belongs to the older Roman calendar ({C}); the other figures are the leap cycles ({B}, {D}) and a century ({E}).</p>', 'Taking the 128-year drift of the older rule for the new one.'),
  ],
};
})();

// ---- sf-monarch_migration ----
export const sf_monarch_migration = (() => {
// LSAT RC passage (natural science, structure and function): a migration that no single animal completes. Original, written for fibub.
const it = rc('p4254');
return {
  group: 'p4254',
  passage: { title: 'Passage: a journey that no one finishes', passage: `<p>Each autumn, monarch butterflies in eastern North America fly south, some for three thousand kilometres, to a few patches of mountain forest in central Mexico, where they spend the winter clustered on fir trees. The journey is remarkable in itself, but one feature of the insect’s life makes it a puzzle. No monarch makes the round trip. The butterflies that leave in autumn are a long-lived generation which, after wintering, flies north only as far as the southern United States, lays eggs and dies. Their offspring, and then those offspring’s offspring, carry on northward over the summer, in three or four short-lived generations. Then, in autumn, comes a generation born to fly south, to a place that none of its ancestors has seen for months.</p>
<p>How can an insect find a place that it has never visited? Researchers have found that part of the answer lies in the Sun. A monarch uses the position of the Sun in the sky as a compass, and because the Sun moves, the butterfly corrects for the time of day with an internal clock, located in its antennae. If the clock is shifted by keeping the butterfly in artificial light, it flies in the wrong direction by an angle that matches the shift. Experiments with butterflies enclosed in cylinders have shown that on cloudy days they can turn instead to the Earth’s magnetic field, which indicates that they have a second compass.</p>
<p>A compass, however, is not a map. It gives a direction but not a destination, and a butterfly that flew south by compass alone would end up scattered over a wide region of the continent. Some further guidance must narrow the path. The leading candidates are landmarks such as coasts and mountain chains, which funnel the butterflies through a small number of routes, and a sense of the Earth’s magnetic field that varies with place. It is still not known which of these the monarch uses, or whether it uses all of them, and the question is a matter of active debate.</p>
<p>The monarch’s case matters beyond its own species. It shows that an inherited programme, passed from generation to generation without any teaching, can steer an animal along a route it has never travelled. It also warns conservationists that the species is exposed at each stage, since the loss of the forest in Mexico, of the milkweed on which the larvae feed along the route, or of nectar sources in autumn can break the cycle, and need not be broken everywhere to threaten the whole. The butterflies are also easy to study, since they gather in great clusters that can be counted.</p>` },
  items: [
    it('lsat-rcs-34981', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzle is posed, part of its solution is described, the remaining gap is identified, and the wider significance of the case is drawn out.', 'A theory is stated and then rejected on the basis of experiments in cylinders.', 'Two rival explanations are presented and the author chooses between them.', 'A history of the monarch’s decline is followed by a plan for its recovery.', 'A series of facts about monarchs is listed with no connection between them.'],
      '<p>Paragraph one poses the puzzle of an insect that finds a place it has never seen; paragraph two gives the compass; paragraph three says that a compass is not a map and that the rest is unknown; paragraph four draws out the wider lesson. {A}. The author does not choose between the rival explanations in paragraph three ({C}).</p>'),
    it('lsat-rcs-34982', 3, 'function', 'The author mentions that no monarch makes the round trip primarily in order to',
      ['show why the southward journey is a puzzle for the explanation of the insects’ navigation', 'argue that monarchs do not migrate', 'explain why the butterflies spend the winter on fir trees', 'prove that the clock is in the antennae', 'compare monarchs with other butterflies'],
      '<p>The author says that this “makes it a puzzle”: the butterflies that fly south have never been there. {A}. The author does not deny that they migrate ({B}).</p>'),
    it('lsat-rcs-34983', 4, 'function', 'The experiment in which butterflies were kept in artificial light serves primarily to',
      ['support the claim that the butterfly’s sense of direction depends on an internal clock', 'show that butterflies avoid artificial light', 'prove that the butterflies use landmarks', 'argue that monarchs cannot be kept in enclosures', 'show that a magnetic compass is unnecessary'],
      '<p>When the clock was shifted, the direction shifted by a matching angle, which shows that the clock matters. {A}. The magnetic compass is shown by the cylinders on cloudy days ({E}).</p>'),
    it('lsat-rcs-34984', 4, 'function', 'The statement that a compass is not a map serves primarily to',
      ['introduce the point that finding a direction does not explain finding a place', 'argue that monarchs use maps', 'reject the explanation that the Sun is used as a compass', 'show that a magnetic sense is of no use', 'describe the shape of the route in Mexico'],
      '<p>The next sentences explain that a compass gives direction but not a destination. {A}. The author accepts the Sun compass in paragraph two ({C}) and treats magnetic variation as a candidate ({D}).</p>', 'Taking the author to say that monarchs use a map.'),
    it('lsat-rcs-34985', 5, 'function', 'The final paragraph serves primarily to',
      ['draw out two lessons from the case, one about inherited behaviour and one about conservation', 'summarise the experiments described in the second paragraph', 'argue that the monarch is the only butterfly that migrates', 'propose a new theory of how landmarks are used', 'urge the reader to travel to Mexico'],
      '<p>The paragraph says that the case shows an inherited programme can steer an animal and warns that the species is exposed at each stage. {A}. It does not summarise the experiments ({B}) or propose a new theory ({D}).</p>'),
    it('lsat-rcs-34986', 5, 'inference', 'Which one of the following can most reasonably be inferred from the passage?',
      ['The loss of milkweed along the route could harm the monarch population even if the forest in Mexico were fully protected.', 'The butterflies that leave in autumn are the same individuals that arrived in Mexico the year before.', 'Landmarks alone have been shown to guide the butterflies.', 'The magnetic compass is used only when the Sun is visible.', 'The butterflies that fly north in summer live longer than those that fly south.'],
      '<p>The author says that the loss of milkweed, the forest, or nectar sources can break the cycle, “and need not be broken everywhere”. {A}. The southward generation has never been to Mexico ({B}); the author says the matter of landmarks is debated ({C}); the magnetic compass is used on cloudy days ({D}); the summer generations are short-lived and the autumn one long-lived, so {E} is reversed.</p>', 'Choosing the option that reverses the lifespans.'),
  ],
};
})();

// ---- sf-dry_stone_walls ----
export const sf_dry_stone_walls = (() => {
// LSAT RC passage (engineering and rural life, structure and function): why a wall without mortar stands. Original, written for fibub.
const it = rc('p4255');
return {
  group: 'p4255',
  passage: { title: 'Passage: a wall held up by its own weight', passage: `<p>A dry stone wall is built without mortar, and to anyone used to thinking of walls as things that are glued together this seems like a trick. Yet the walls of fields in the English uplands, on Mediterranean hillsides and in the highlands of Peru stand for generations purely by the arrangement of their stones and the force of their weight. Many were built from stones cleared from the fields, so that the work of making a field fit to plough also produced its boundary.</p>
<p>The wall is built in two faces that lean slightly toward each other, so that the wall is wider at its base than at its top. This taper, which builders call the batter, makes the weight of the upper stones press inward and keeps the two faces together. Between the faces, the gap is filled with small stones, called the hearting, packed tightly so that the wall does not hollow. At intervals along the wall, long stones called throughstones reach from one face to the other and tie them together, like the pins in a joint. Every stone sits so that its joints do not line up with those below it, in the way that bricks are staggered, so that the weight is spread and no vertical crack can run through the wall. The result is a structure that is heavy, but that carries its weight without strain.</p>
<p>The lack of mortar is not only a matter of cost. A wall without mortar is not rigid, and it can give a little when frost heaves the ground, when roots push, or when livestock lean against it, and then return to its shape. A rigid wall in the same conditions would crack, and cracks let in water that freezes and widens them. A dry wall also lets water pass through, so that it does not collect behind the wall and push, and its gaps shelter lichens, insects, small mammals and plants that a mortared wall would not.</p>
<p>These strengths come with a condition: the wall depends on skill and upkeep. A badly built wall, with stones laid without care for the joints, will fall in a few years, and even a good wall needs a stone replaced here and there. Where the craft is not passed on, walls decay and are replaced by wire, which is a loss not only to the landscape but also to the wildlife that has made its home in the gaps. In a number of countries, courses in the craft have been set up to prevent that loss, and the walls built by their graduates show that the craft can be learned again.</p>` },
  items: [
    it('lsat-rcs-34987', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzle about a wall without mortar is raised, the parts that make it stand are described, the advantages of lacking mortar are explained, and the conditions for its survival are given.', 'The history of walls is given from the earliest times to the present.', 'Mortared and dry walls are compared, and the mortared wall is recommended.', 'A craft is described and then shown to be impossible to learn.', 'A set of rules for building walls is listed without explanation.'],
      '<p>The paragraphs run: the apparent trick; the batter, hearting, throughstones and staggered joints; the benefits of flexibility and drainage; and the need for skill and upkeep. {A}. The author does not recommend mortar ({C}) or say that the craft cannot be learned ({D}).</p>'),
    it('lsat-rcs-34988', 3, 'function', 'The author mentions that the faces of the wall lean toward each other in order to',
      ['explain how the weight of the upper stones helps to keep the two faces together', 'argue that walls should be built wider at the top', 'show that walls cannot stand without hearting', 'describe how water passes through the wall', 'compare dry walls with brick walls'],
      '<p>The author says the taper “makes the weight of the upper stones press inward and keeps the two faces together”. {A}. The wall is wider at the base, not the top ({B}).</p>'),
    it('lsat-rcs-34989', 4, 'function', 'The comparison of throughstones to the pins in a joint serves primarily to',
      ['show how stones that reach across the wall hold its two faces together', 'argue that carpenters built the first walls', 'suggest that throughstones are decorative', 'explain why the hearting is made of small stones', 'show that a dry wall is rigid'],
      '<p>A pin holds the parts of a joint together, as a throughstone ties the two faces. {A}. The author says that the wall is not rigid ({E}).</p>'),
    it('lsat-rcs-34990', 4, 'function', 'The third paragraph serves primarily to',
      ['show that the absence of mortar gives the wall advantages beyond saving cost', 'describe how the wall is built', 'argue that mortar should be banned', 'list the animals that live in walls', 'explain why walls are replaced by wire'],
      '<p>The paragraph opens with “The lack of mortar is not only a matter of cost” and lists flexibility, drainage and shelter. {A}. Construction is in paragraph two ({B}) and replacement by wire is in paragraph four ({E}).</p>', 'Taking the list of animals for the main purpose.'),
    it('lsat-rcs-34991', 5, 'function', 'The last sentence of the passage, about courses in the craft, serves primarily to',
      ['suggest that the loss of the craft is not permanent', 'argue that walls built by graduates are the best walls', 'show that wire is better than stone', 'describe how a wall is repaired after frost', 'prove that the craft cannot be learned from a book'],
      '<p>The sentence ends “the craft can be learned again”. {A}. The author does not claim that graduates’ walls are the best ({B}) or that wire is better ({C}).</p>'),
    it('lsat-rcs-34992', 5, 'inference', 'It can be inferred from the passage that a mortared wall in ground that is lifted by frost would',
      ['be more likely to crack than a dry wall, and the cracks could let in water', 'be more able than a dry wall to return to its shape', 'shelter more small mammals than a dry wall', 'let water pass through more easily than a dry wall', 'stand without upkeep for generations'],
      '<p>The third paragraph says that a rigid wall would crack and that the cracks let in water that freezes. {A}. {B}, {C} and {D} reverse what the paragraph says about dry walls; {E} is not stated.</p>'),
  ],
};
})();

// ---- sf-summary_judgment ----
export const sf_summary_judgment = (() => {
// LSAT RC passage (law, structure and function): ending a civil case before trial. Original, written for fibub.
const it = rc('p4276');
return {
  group: 'p4276',
  passage: { title: 'Passage: the case that never reaches the jury', passage: `<p>Most people picture a lawsuit as ending in a trial, with witnesses, a jury and a verdict. In fact, many civil cases are decided before any of this happens, by a procedure known as summary judgment. A party asks the judge to rule in its favour without a trial on the ground that there is nothing for a jury to decide. The judge looks at the written evidence that both sides have gathered, such as documents and sworn statements, and asks whether there is a genuine dispute about any fact that matters. If there is not, then only a question of law remains, and a judge can answer it without hearing witnesses.</p>
<p>The reasoning behind the procedure is practical. A trial is slow and expensive, and it would be wasteful to hold one when the outcome cannot be in doubt. Suppose that a tenant sues a landlord for refusing to return a deposit and the written lease plainly says that the deposit is refundable on the day of departure, which the landlord does not dispute. The only question is whether the law requires the landlord to follow the lease, and the answer will be the same whatever witnesses might say. Summary judgment spares the parties and the court the cost of finding out what everyone already knows, and it frees the court’s time for cases that need a trial.</p>
<p>Critics fear, however, that the procedure can be pushed too far. The Constitution in some countries guarantees a trial by jury in civil cases, and a judge who decides a case on paper may be doing what the jury was meant to do. The danger is greatest when the evidence can be read in more than one way. A judge may find one reading more convincing, but the jury might have found the other more convincing, and the question of whose account to believe is the very one that the jury exists to answer. For this reason the rule is that the judge must not weigh the evidence or judge the credibility of witnesses at this stage. If the evidence, taken in the light most favourable to the party who opposes the motion, would allow a reasonable jury to find for that party, the case must go to trial.</p>
<p>Whether the rule is applied in this spirit is disputed. Studies of courts report that some judges are quicker than others to grant the motion, and that in some kinds of case, such as those involving claims of discrimination, which often turn on a person’s intentions, the motion is granted in a larger share of cases than the rule’s language would predict. Defenders of the procedure reply that the cases involved are often weak and that a trial would only prolong the inevitable. The truth probably lies between the two positions: the procedure is valuable, but its value depends on the discipline of judges, who must resist the temptation to settle by themselves what the law has assigned to the jury.</p>` },
  items: [
    it('lsat-rcs-35124', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A procedure is introduced, the reasons for it are given, a concern about it is explained along with the rule meant to meet that concern, and its application in practice is assessed.', 'A rule is stated and then shown to have no exceptions.', 'Two procedures are compared and one is judged better.', 'A history of the procedure is traced from its beginnings to the present.', 'A series of cases is presented and each is criticised.'],
      '<p>Paragraph one defines the procedure, two gives the practical reasons, three the worry and the rule, and four the dispute about application. {A}. The passage includes a hypothetical example, not a series of criticised cases ({E}), and no history ({D}).</p>'),
    it('lsat-rcs-35125', 3, 'function', 'The author describes the case of the tenant and the landlord primarily in order to',
      ['illustrate a situation in which the outcome depends only on a question of law', 'show that landlords usually lose', 'argue that deposits should be refundable', 'explain how jurors are chosen', 'describe how witnesses give evidence'],
      '<p>The example is a case in which the facts are not disputed and only the law remains. {A}. The author is not arguing for or against any rule about deposits ({C}).</p>'),
    it('lsat-rcs-35126', 4, 'function', 'The third paragraph serves primarily to',
      ['explain a concern about summary judgment and the rule that is meant to answer it', 'argue that juries should be abolished', 'show that judges are less honest than juries', 'describe how a jury is chosen', 'prove that summary judgment is unconstitutional'],
      '<p>The paragraph states the worry (the judge doing the jury’s work) and the rule that the judge may not weigh evidence. {A}. The author does not claim that the procedure is unconstitutional ({E}); the worry is that it may be pushed too far.</p>', 'Reading the critics’ fear as the author’s conclusion.'),
    it('lsat-rcs-35127', 4, 'structure', 'The reference in the last paragraph to cases that involve claims of discrimination serves primarily to',
      ['give an example of a kind of case in which, according to the studies, the motion may be granted more often than the rule suggests', 'show that discrimination cases are always weak', 'argue that every case should go to trial', 'describe how intentions can be proved by documents', 'suggest that such cases should be decided by judges alone'],
      '<p>The author uses the example to illustrate the studies’ finding about uneven use of the motion, in cases that turn on intentions. {A}. The author does not say that such cases are weak: that is the defenders’ reply ({B}).</p>'),
    it('lsat-rcs-35128', 4, 'inference', 'The passage suggests that a judge who grants summary judgment on the basis that a witness is not believable has',
      ['gone beyond the role that the rule gives to the judge', 'followed the rule correctly', 'avoided the danger that the critics fear', 'served the interest of the party that opposed the motion', 'followed the usual practice in cases of discrimination'],
      '<p>The rule is that the judge must not “weigh the evidence or judge the credibility of witnesses”. {A}. {B} and {C} are therefore wrong, and {D} and {E} are not suggested.</p>'),
    it('lsat-rcs-35129', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Summary judgment is a useful procedure, but its value depends on judges’ not deciding questions that belong to the jury.', 'Summary judgment should be abolished because it is unfair to those who sue.', 'Most civil cases end in trials by jury.', 'Judges are better than juries at deciding facts.', 'Trials are too expensive to be worth holding.'],
      '<p>The last sentence states it. {A}. The author does not call for abolition ({B}), says that many cases end before trial ({C}), and does not say judges are better than juries ({D}); {E} goes beyond the practical argument in paragraph two.</p>'),
    it('lsat-rcs-35130', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim in the last paragraph that judges may be too quick to grant the motion in cases that turn on intentions?',
      ['When the cases that were decided on the motion were later reviewed by appeal courts, the great majority were upheld, and the few that were not were spread evenly across the kinds of case.', 'Some judges grant the motion more often than others.', 'Discrimination cases often depend on a person’s state of mind.', 'Summary judgment saves the cost of a trial.', 'The Constitution guarantees trial by jury in some countries.'],
      '<p>If review courts upheld nearly all such decisions, with no particular excess in cases about intentions, the concern is weakened. {A}. {B}, {C}, {D} and {E} are points that the passage already makes or accepts.</p>'),
  ],
};
})();

// ---- sf-fever ----
export const sf_fever = (() => {
// LSAT RC passage (natural science, structure and function): why the body raises its temperature in infection. Original, written for fibub.
const it = rc('p4277');
return {
  group: 'p4277',
  passage: { title: 'Passage: why we burn when we are ill', passage: `<p>A fever is so common that it is easy to treat it as an illness of its own, and many people reach for medicine at the first sign of one. Medical researchers describe it differently. A fever is not a breakdown of the body’s control of temperature but a controlled change: the body resets the temperature at which it aims to stay, and then works to reach it. The reset is made in a small region of the brain that acts as a thermostat. When the immune system detects an infection, cells release chemical messengers that travel to the brain and raise the target. The body then feels cold at its normal temperature, which is why a person at the start of a fever shivers and pulls blankets around the shoulders, and the shivering is the body’s way of generating heat to reach the new setting.</p>
<p>Why would the body deliberately make itself hotter? The most plausible answer is that the heat does something useful. Many bacteria and viruses multiply best near normal body temperature, and a rise of a degree or two can slow their growth. In laboratory studies, some microbes multiplied more slowly at fever temperatures than at normal ones. The immune system also seems to work better when it is warm: some of its cells move more briskly, and some of the chemicals that they use act faster. The fact that fever has been kept by evolution in animals as different as mammals, birds, reptiles and even insects points to the same conclusion, since reptiles and insects cannot make heat by themselves and seek warm places when infected. A feature that animals will pay a price to obtain is probably one that helps them.</p>
<p>The price is real. The metabolic rate of the body rises by roughly a tenth for each degree of extra temperature, and the body must find the energy, which is partly why a person with a fever loses appetite but feels weak. There is also a limit to the benefit. Very high temperatures can damage tissue, and the brain is sensitive to heat, particularly in young children, in whom a sharp rise may bring on convulsions. The body’s thermostat is set to keep the fever within a range that suits it, but in the case of a few diseases and a few poisons the range is exceeded.</p>
<p>What follows for the use of fever-reducing medicines? It does not follow that they should not be used. A person who is miserable, or a child who cannot drink because of a high temperature, may reasonably be given relief, and the evidence that treating fever makes an illness last longer is weaker than the laboratory results might suggest. The sound conclusion is narrower: that fever is not an enemy to be driven down at all costs, and that the decision to lower it should depend on how the patient is, and not on the number on the thermometer.</p>` },
  items: [
    it('lsat-rcs-35131', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A common view is corrected by an account of how fever works, reasons are given for thinking it helps, its costs are described, and a practical conclusion is drawn.', 'A theory is presented and then refuted by experiment.', 'Two rival explanations of fever are compared, and the author chooses between them.', 'A history of fever medicine is followed by a list of drugs.', 'A single case of illness is described in detail.'],
      '<p>Paragraph one explains that fever is controlled; two gives the case for its benefit; three the cost; four draws the conclusion for treatment. {A}. {C} and {D} do not match the passage.</p>'),
    it('lsat-rcs-35132', 3, 'function', 'The statement that a person at the start of a fever shivers and pulls blankets around the shoulders serves primarily to',
      ['illustrate that the body treats its normal temperature as too low once the target has been raised', 'show that fever is a failure of temperature control', 'argue that blankets should be avoided', 'explain why microbes die at high temperatures', 'prove that fever is harmful'],
      '<p>The sentence is offered as a sign that the target has been reset: the body feels cold at its old temperature. {A}. If fever were a failure of control, as {B} suggests, the body would not shiver to reach a higher level; the author says it is “a controlled change”.</p>'),
    it('lsat-rcs-35133', 4, 'function', 'The author mentions that reptiles and insects seek warm places when infected primarily in order to',
      ['support the claim that fever helps animals fight infection, since these animals pay a price to obtain it', 'show that reptiles are more advanced than mammals', 'argue that fever is produced by the brain', 'describe the effect of heat on bacteria', 'suggest that insects have thermostats'],
      '<p>The sentence is part of the argument that a feature kept by evolution in such different animals probably helps them. {A}. The author does not say that reptiles are more advanced ({B}).</p>', 'Taking the example to show how the brain works, rather than why evolution has kept fever.'),
    it('lsat-rcs-35134', 4, 'structure', 'The third paragraph serves primarily to',
      ['describe costs and limits of fever that qualify the argument of the second paragraph', 'repeat the claim that fever is useful', 'present evidence that fever never harms the body', 'explain how the thermostat in the brain works', 'argue that fever should always be reduced'],
      '<p>The third paragraph opens “The price is real” and lists energy costs and the risk of high temperatures. {A}. The mechanism was described in paragraph one ({D}) and the author does not argue for always reducing fever ({E}).</p>'),
    it('lsat-rcs-35135', 5, 'inference', 'The passage most strongly suggests that the author would regard giving a fever-reducing medicine to a child who has a moderate fever, is happy, and is drinking well as',
      ['unnecessary, since the decision should depend on how the child is and not on the thermometer reading', 'dangerous, since fever always helps', 'required by the evidence that fever lengthens illness', 'forbidden by medical ethics', 'the best way to shorten the illness'],
      '<p>The final paragraph says that the decision should depend on how the patient is. A child who is well in themselves does not need relief. {A}. {B} overstates the author’s view, and {C} and {E} are contradicted by the claim that the evidence is “weaker than the laboratory results might suggest”.</p>'),
    it('lsat-rcs-35136', 5, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Fever is a controlled response that probably helps the body fight infection, but it has costs, so treatment should depend on the patient’s condition and not simply on lowering the temperature.', 'Fever is a disease that should be treated at once.', 'Fever is useful, and medicines that lower it should never be given.', 'Microbes cannot survive at a temperature above normal.', 'Only mammals can produce a fever.'],
      '<p>The passage corrects the view of fever as an illness, gives the case for benefit and cost, and ends with a conclusion on treatment. {A}. {B} and {C} are rejected by the author’s final paragraph; {D} overstates the laboratory findings; {E} contradicts the second paragraph.</p>', 'Choosing the option that goes from “useful” to “never treat”.'),
    it('lsat-rcs-35137', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s argument that fever helps the body fight infection?',
      ['In a large trial, animals that were prevented from developing a fever when infected with a range of microbes recovered as often and as quickly as animals that were allowed to have one.', 'Fever raises the body’s need for energy.', 'Very high temperatures can damage tissue.', 'The thermostat of the body is in the brain.', 'Some microbes multiply best near normal body temperature.'],
      '<p>If animals that cannot have a fever recover as often and as quickly, fever does not seem to help. {A}. {B} and {C} are costs the author already accepts; {D} is part of the explanation; {E} is a premise of the argument.</p>'),
  ],
};
})();

// ---- sf-villanelle ----
export const sf_villanelle = (() => {
// LSAT RC passage (humanities, structure and function): the villanelle and its repeated lines. Original, written for fibub.
const it = rc('p4278');
return {
  group: 'p4278',
  passage: { title: 'Passage: the poem that circles back', passage: `<p>The villanelle is among the most recognisable forms in English poetry, and the reason is its repetition. It has nineteen lines, arranged in five groups of three and a final group of four, and it uses only two rhymes throughout. Of these lines, two are special. The first and the third lines of the poem are each repeated, in turn, at the end of the later groups, and they come together as the last two lines of the whole. A poem of nineteen lines thus contains only thirteen different ones, and the poet’s task is to say something that moves forward while returning, again and again, to the same two sentences.</p>
<p>The form began as something quite different. The word comes from an Italian word for a rustic song, and the earliest villanelles in French were light pieces with no fixed pattern of repeated lines. The strict nineteen-line scheme was fixed by a French poem of the sixteenth century, which had a refrain that struck later writers as so effective that they took its structure for the form itself. The English tradition is later still, and it began with poets who admired the French models and wished to prove that English could meet their discipline.</p>
<p>What is the use of such a constraint? One effect is that the repeated lines gather meaning each time they return. A line that is read first as a simple statement can be read later as a threat, a plea or a consolation, because the lines around it have changed its meaning without changing its words. A good villanelle thus makes its refrain do more work at each return, and the reader hears the same sentence differently the third time than the first. A second effect is emotional. The pattern suggests a mind that cannot escape a thought, going round the same ground, and for that reason the villanelle has often been used for subjects such as grief, obsession and the dread of losing something. The form acts out what the poem says.</p>
<p>The risk is the opposite one: a poem in which the repeated lines are simply repeated, with nothing to alter their sense, becomes mechanical, and the reader begins to wait for the lines as one waits for a train. The best examples avoid this by letting the other lines pull against the refrain, by changing a word or punctuation mark slightly at the return, or by arranging for the meaning of the lines to turn on a single word. The skill of the form lies in making a repeated thing feel as though it changes, and the pleasure for the reader is the discovery that the poet has succeeded.</p>` },
  items: [
    it('lsat-rcs-35138', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The form is described, its origin is traced, the purpose of its repetition is explained, and the risk it carries is noted.', 'The form is criticised and then defended.', 'Two forms are compared in order to show that one is better.', 'A single poem is analysed line by line.', 'The history of French poetry is summarised.'],
      '<p>Paragraph one describes the structure, two traces the origin, three explains the effects and four describes the risk. {A}. The passage does not analyse one poem ({D}) or compare two forms ({C}).</p>'),
    it('lsat-rcs-35139', 3, 'function', 'The second paragraph serves primarily to',
      ['show that the form as we now know it came from a particular French poem and not from the earlier light songs', 'argue that English poets are better than French ones', 'describe the sound of the Italian language', 'prove that the villanelle has no fixed pattern', 'explain why the villanelle has nineteen lines'],
      '<p>The paragraph says that the earliest villanelles had no fixed pattern and that the strict scheme was fixed by one French poem. {A}. The passage does not explain the number nineteen ({E}).</p>'),
    it('lsat-rcs-35140', 4, 'function', 'The author says that a line “can be read later as a threat, a plea or a consolation” primarily in order to',
      ['show how a repeated line can change its meaning without changing its words', 'prove that every refrain is a threat', 'argue that poets should avoid repeated lines', 'describe the rhyme scheme', 'compare the villanelle to a song'],
      '<p>The sentence illustrates how the surrounding lines alter the meaning of a refrain. {A}. The author lists three possible readings, not one ({B}).</p>', 'Taking one of the three listed meanings to be the author’s claim for all refrains.'),
    it('lsat-rcs-35141', 4, 'inference', 'The passage suggests that a villanelle on the subject of grief might be well served by its form because',
      ['the circling of the repeated lines suggests a mind that cannot leave a thought', 'the form was invented for funerals', 'the poem has nineteen lines', 'grief should always be treated in a fixed pattern', 'the rhyme sounds sad'],
      '<p>The third paragraph says that the pattern “suggests a mind that cannot escape a thought” and that the form suits grief and obsession. {A}. The other options are not stated.</p>'),
    it('lsat-rcs-35142', 5, 'application', 'Which one of the following villanelles would the author be most likely to regard as a poor example of the form?',
      ['One in which the repeated lines return unchanged, with the lines around them making no difference to their sense', 'One in which a single word changes slightly at the return of a refrain', 'One in which the lines around the refrain pull against it', 'One in which the meaning of the refrain turns on a single word', 'One in which the refrain gains new force at each return'],
      '<p>The final paragraph says that mechanical repetition is the risk. {A}. The others describe the devices the author praises.</p>'),
    it('lsat-rcs-35143', 5, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['The villanelle’s repeated lines can give its meaning depth and emotional force, but only when the poet makes the repetition seem to change.', 'The villanelle is a form invented by English poets to rival the French.', 'The villanelle is a mechanical form that should be avoided.', 'The villanelle contains only thirteen lines.', 'A refrain in a poem always changes its meaning when it returns.'],
      '<p>The passage describes the form, then argues that repetition both gains and risks, depending on how it is used. {A}. {B} contradicts paragraph two; {C} overlooks the benefits; {D} confuses thirteen different lines with the nineteen in the poem; {E} overstates the claim, since poorly written examples fail to change.</p>', 'Choosing the option that says a refrain always changes its meaning.'),
  ],
};
})();

// ---- sf-trade_fairs ----
export const sf_trade_fairs = (() => {
// LSAT RC passage (social science and history, structure and function): medieval fairs and the institutions that made them work. Original, written for fibub.
const it = rc('p4279');
return {
  group: 'p4279',
  passage: { title: 'Passage: the market that came once a year', passage: `<p>In the twelfth and thirteenth centuries, the fairs of Champagne, in north-eastern France, were among the largest markets in Europe. Merchants from Italy, Flanders and elsewhere travelled for weeks to reach them, carrying cloth, spices, furs, leather and metals, and some stayed for much of the year as the fairs followed one another in a circuit of towns. A fair was not an ordinary market. It was a temporary gathering of strangers who might never meet again, and who had to trust each other with large sums of money, often over great distances.</p>
<p>That trust was supplied not by the good character of the traders but by institutions. The first of these was safe conduct. The counts who ruled the region promised the merchants protection on the roads and at the fairs, and they punished lords who robbed them. This was a bargain: the counts gained revenue from the tolls and rents paid by the merchants, and so had a reason to keep the fairs attractive. The second institution was a court. Disputes arising at the fair were heard quickly by officials who understood the customs of trade, so that a merchant who had been cheated did not have to wait months for justice. A seller who did not deliver, or a buyer who did not pay, could be punished by the loss of the right to attend future fairs, which was a serious penalty for a trader who depended on them.</p>
<p>The fairs also developed new ways of dealing with money. Merchants who owed one another large sums did not each carry chests of coin from the fair to the fair. Instead, debts that fell due were settled by writing them off against one another, so that only the balances needed to be paid. Written promises to pay came to be accepted as proof of a debt, and they allowed a merchant who sold goods in one place to be paid in another. These practices were a step toward later banking, and some historians argue that the fairs were as important for the invention of credit as for the exchange of goods.</p>
<p>The fairs of Champagne declined in the late thirteenth century, and the reasons are disputed. Some historians stress the rise of sea routes between Italy and northern Europe, which removed the need to cross the land. Others point to the growth of permanent trading houses with agents in distant cities, which took the place of travelling merchants. Whichever explanation is right, both show the same underlying truth: that the fairs had served a need, the lack of trust between strangers and the cost of travel, and that when other means of meeting that need became available, the fairs were no longer necessary.</p>` },
  items: [
    it('lsat-rcs-35144', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The fairs are introduced, the institutions that made them work are described, their effect on dealing in money is noted, and the explanations of their decline are given.', 'A theory of trade is presented and then rejected.', 'Two fairs are compared and one is shown to be superior.', 'A single merchant’s career is described.', 'A modern market is contrasted with a medieval one.'],
      '<p>Paragraph one describes the fairs, two the institutions, three the new ways of handling money, and four the decline. {A}. The passage does not compare fairs or follow a merchant’s career.</p>'),
    it('lsat-rcs-35145', 3, 'function', 'The second paragraph serves primarily to',
      ['explain how trust between strangers was supplied by institutions and not by character', 'argue that merchants were dishonest', 'describe the goods that were sold', 'show that counts were opposed to trade', 'explain why the fairs declined'],
      '<p>The paragraph begins “That trust was supplied not by the good character of the traders but by institutions”, and describes safe conduct and a court. {A}. The goods are described in paragraph one ({C}) and the decline in paragraph four ({E}).</p>'),
    it('lsat-rcs-35146', 4, 'function', 'The author mentions that the counts gained revenue from tolls and rents in order to',
      ['explain why the counts had a reason to protect the merchants', 'argue that the counts were greedy', 'show that the fairs were not profitable for merchants', 'suggest that tolls were too high', 'argue that the fairs were not safe'],
      '<p>The author says that the arrangement “was a bargain” and that revenue gave the counts “a reason to keep the fairs attractive”. {A}. The author does not criticise the counts ({B}).</p>', 'Reading a mention of revenue as a criticism of the counts.'),
    it('lsat-rcs-35147', 4, 'structure', 'The third paragraph serves primarily to',
      ['show that the fairs contributed to practices in money and credit that came to be used by later banks', 'argue that coin was no longer used', 'describe how the court worked', 'explain how merchants travelled', 'show that the fairs declined because of credit'],
      '<p>The paragraph describes the writing off of debts and the acceptance of written promises, as “a step toward later banking”. {A}. {E} confuses it with the decline discussed in paragraph four.</p>'),
    it('lsat-rcs-35148', 5, 'inference', 'It can be inferred from the passage that the penalty of losing the right to attend future fairs would work best as a deterrent for',
      ['a trader who depended on the fairs for most of his trade', 'a trader who sold at a single local market', 'a count who ruled the region', 'a lord who robbed merchants', 'a trader who had no plans to return'],
      '<p>The passage says that the penalty was serious “for a trader who depended on them”. {A}. {E} and {B} describe traders for whom the penalty carries little weight; {C} and {D} are not subject to the penalty.</p>'),
    it('lsat-rcs-35149', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['The fairs of Champagne flourished because institutions supplied trust between strangers and developed new ways of handling money, and they declined when other means of meeting those needs appeared.', 'The fairs of Champagne were large markets for cloth and spices.', 'The fairs were ended by the counts who ruled the region.', 'The fairs were invented by Italian merchants.', 'Credit was unknown before the fairs of Champagne.'],
      '<p>The passage explains how the fairs worked and why they declined for the same reason. {A}. {B} is a detail; {C} and {D} are not stated; {E} overstates the claim that some historians think the fairs important for credit.</p>', 'Choosing the first paragraph’s description as the main point.'),
  ],
};
})();

// ---- sf-antifreeze_fish ----
export const sf_antifreeze_fish = (() => {
// LSAT RC passage (natural science, structure and function): how some polar fish avoid freezing. Original, written for fibub.
const it = rc('p4280');
return {
  group: 'p4280',
  passage: { title: 'Passage: fish that cannot freeze', passage: `<p>Sea water in the polar regions can be colder than the freezing point of fresh water, and yet fish swim in it all year. This is less surprising than it sounds, since salt lowers the freezing point of water, and sea water freezes at about two degrees below zero on the Celsius scale. But the body fluids of most bony fish are less salty than the sea, and they would freeze at a temperature closer to a degree below zero. A fish with such blood, living in water at the coldest end of the range, should freeze solid, and in the Southern Ocean around Antarctica, the water is cold enough to do so. Many of the fish that live there do not.</p>
<p>The reason was found when researchers examined the blood of Antarctic fish and discovered that it contained unusual proteins. These molecules do not lower the freezing point in the way that salt does, by increasing the number of dissolved particles. Instead they work by sticking to the surface of tiny ice crystals as soon as they form. Once the proteins are attached, they prevent water molecules from joining the crystal, and the crystal cannot grow. The blood can therefore remain liquid at temperatures where it would otherwise freeze, and the fish is protected unless the temperature falls a good deal below the freezing point of sea water. The proteins are called antifreeze proteins, though the name is a little misleading, since they work in a very different way from the liquid in a car’s radiator.</p>
<p>Evidence suggests that these proteins evolved relatively recently. The Southern Ocean was warmer in the distant past, and the continent became isolated and the surrounding sea cooled over a span of many millions of years. Fish that had descended from warmer-water ancestors were exposed to a danger that none of them had met before, and those that happened to carry a protein that slowed ice growth had a better chance of surviving. The antifreeze protein of the Antarctic fish seems to have arisen from a gene that originally had nothing to do with freezing, which is often the way in evolution: a structure that has served one purpose is gradually changed to serve another.</p>
<p>A similar story has been found in fish of the Arctic, but there it seems to have happened independently, and the proteins are of a different type. The fact that protection from freezing evolved more than once, by different routes, suggests that the problem is a serious one and that its solution is not unique. This has also drawn the interest of food scientists and medical researchers, who hope to use the proteins to protect frozen foods from damage by ice crystals and to preserve cells and organs for transplant. The practical use is still in its early days, but the lesson is already clear: that a feature which looks like an unlikely accident of biology may be the work of a long and demanding process of selection.</p>` },
  items: [
    it('lsat-rcs-35150', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzle is posed, the mechanism that solves it is explained, its evolutionary origin is traced, and a similar case and practical interest are noted.', 'A theory is stated and then rejected.', 'Two kinds of fish are compared and one is judged better.', 'A history of exploration in the Southern Ocean is given.', 'A list of fish species is given with their habitats.'],
      '<p>Paragraph one poses the puzzle, two explains the proteins, three their origin, four the Arctic case and uses. {A}. The passage does not reject a theory ({B}).</p>'),
    it('lsat-rcs-35151', 3, 'function', 'The first paragraph serves primarily to',
      ['set out the puzzle that the rest of the passage goes on to explain', 'argue that polar fish are not fish', 'describe the way antifreeze proteins work', 'propose uses for antifreeze proteins', 'compare Arctic and Antarctic fish'],
      '<p>The first paragraph explains why fish with ordinary blood ought to freeze and notes that many do not. {A}. The proteins are described in the second paragraph ({C}).</p>'),
    it('lsat-rcs-35152', 4, 'function', 'The author’s remark that the name “antifreeze” is “a little misleading” serves primarily to',
      ['point out that the proteins work differently from the liquid in a car radiator', 'argue that the proteins do not prevent freezing', 'suggest that the proteins should be used in cars', 'show that the proteins are not made by fish', 'explain why the proteins evolved'],
      '<p>The author goes on to say that the proteins work “in a very different way”, by sticking to ice crystals. {A}. The author does not say they fail to prevent freezing ({B}).</p>', 'Taking “misleading” to mean that the proteins do not prevent freezing.'),
    it('lsat-rcs-35153', 4, 'structure', 'The third paragraph serves primarily to',
      ['suggest an evolutionary explanation for how the proteins arose', 'describe how the proteins attach to ice crystals', 'argue that fish in warmer water have no proteins', 'propose uses of the proteins in medicine', 'show that the proteins are found in Arctic fish'],
      '<p>The paragraph describes the cooling of the Southern Ocean and the change of a gene to a new purpose. {A}. The mechanism is in paragraph two ({B}) and the Arctic fish and uses in paragraph four ({D}, {E}).</p>'),
    it('lsat-rcs-35154', 5, 'inference', 'The passage most strongly suggests that the antifreeze proteins of Arctic fish and those of Antarctic fish',
      ['arose separately, since they are of different types', 'came from a common ancestor', 'are identical', 'work by raising the number of dissolved particles', 'protect fish at any temperature'],
      '<p>The final paragraph says that the Arctic case “seems to have happened independently” and the proteins are of a different type. {A}. {C} contradicts this; {D} describes the way salt works, not the proteins; {E} overstates, since protection fails when the temperature falls well below the freezing point of sea water.</p>'),
    it('lsat-rcs-35155', 5, 'weaken', 'Which one of the following, if true, would most weaken the passage’s explanation that the proteins arose because ancestors of Antarctic fish were exposed to new cold?',
      ['Fish in a warm, tropical sea that has never been cold were found to carry the same protein in the same amounts as Antarctic fish.', 'The Southern Ocean cooled over millions of years.', 'Some fish in the Arctic carry a different protein.', 'The proteins stick to ice crystals.', 'Salt lowers the freezing point of water.'],
      '<p>If fish that never met a cold danger carry the same protein, the claim that cold exposure produced it is undermined. {A}. {B} and {C} are parts of the account; {D} and {E} describe the mechanism, not the origin.</p>'),
  ],
};
})();

// ---- sf-gothic_novel ----
export const sf_gothic_novel = (() => {
// LSAT RC passage (humanities, structure and function): the rise of the Gothic novel. Original, written for fibub.
const it = rc('p4301');
return {
  group: 'p4301',
  passage: { title: 'Passage: terror in the old house', passage: `<p>In the late eighteenth century, a new kind of novel appeared in Britain, set in ruined castles and monasteries, filled with secret passages, sealed rooms and apparent hauntings, and concerned with the sufferings of persecuted heroines. The Gothic novel, as it came to be called, was extremely popular, and was also the object of a good deal of ridicule. Critics who preferred the novels of daily life, with their attention to manners and money, found the Gothic tale absurd. They complained that its events were improbable and its characters flat, and that it appealed to a taste for sensation in readers who should have known better.</p>
<p>The complaints were not without foundation, but they missed what the genre offered. The Gothic novel was a response to a particular moment. Readers of the time lived in a society that prided itself on reason, and yet they had much to fear that reason could not entirely remove: the arbitrary power of fathers and husbands over women, the uncertainty of property and inheritance, and the memory of revolution across the Channel. The Gothic setting gave shape to these anxieties. A castle in which a young woman is held prisoner by a guardian who controls her fortune is, in a plain sense, a dramatisation of the legal and social position of many women. The remote country and the distant past gave writers the freedom to say what they could not say about their own time and place.</p>
<p>Many of these novels end with a rational explanation: the ghost is a trick, the apparition a servant with a lamp. Some readers have found this a disappointment, a retreat from the terror that the book had built so carefully. But the device may be seen differently. By showing that the mystery was caused by human cruelty and ambition and not by the supernatural, the author directs attention to the real source of the heroine’s danger. A sceptic might say that the author wants it both ways, enjoying the thrill of the supernatural and the comfort of reason. That may be so, but it is also the position of the reader, who knows that ghosts do not exist and yet shivers.</p>
<p>In the following century, the Gothic did not disappear but entered other forms, such as the detective story, the tale of the double and the novel of the haunted house. Its materials were adapted to fresh anxieties: about science, about the mind, about the city. A form that had been dismissed as a fashion for the credulous had turned out to be a flexible instrument for the study of fear.</p>` },
  items: [
    it('lsat-rcs-35281', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A genre and the criticism of it are described, an interpretation of its purpose is given, a feature of its endings is discussed, and its later influence is noted.', 'A single novel is analysed in detail.', 'Two genres are compared.', 'A history of publishing is given.', 'A theory of fear is tested by experiment.'],
      '<p>Paragraph one describes the genre and critics; two interprets it; three discusses the endings; four notes later influence. {A}. The other options do not match.</p>'),
    it('lsat-rcs-35282', 3, 'function', 'The first paragraph serves primarily to',
      ['introduce the Gothic novel and the criticisms made of it', 'defend the Gothic novel from every criticism', 'describe the detective story', 'argue that novels of manners are inferior', 'describe the revolution across the Channel'],
      '<p>The paragraph describes the genre and the criticisms by those who preferred novels of daily life. {A}. The defence begins in the second paragraph ({B}); the other options are not what the paragraph does.</p>'),
    it('lsat-rcs-35283', 4, 'function', 'The author mentions the castle in which a young woman is held prisoner by a guardian who controls her fortune in order to',
      ['show how a Gothic setting could dramatise the legal and social position of women', 'argue that guardians were always cruel', 'prove that castles were common in Britain', 'suggest that the author of such tales was a lawyer', 'illustrate a rational explanation of a ghost'],
      '<p>The example is introduced as “a dramatisation of the legal and social position of many women”. {A}. The other options are not suggested.</p>'),
    it('lsat-rcs-35284', 4, 'structure', 'The author’s reference to the sceptic in the third paragraph serves primarily to',
      ['raise an objection to the author’s interpretation and answer it by pointing to the reader’s own position', 'show that the author agrees with the critics of the first paragraph', 'introduce a new genre', 'prove that ghosts exist', 'close the discussion of the endings'],
      '<p>The sceptic’s remark is an objection (“wants it both ways”), and the author replies that this is also the reader’s position. {A}. {B} is wrong because the author does not simply agree; the others are not suggested.</p>', 'Taking the sceptic’s objection as the author’s own view.'),
    it('lsat-rcs-35285', 5, 'inference', 'The passage suggests that the author would regard a Gothic novel with a rational explanation at the end as',
      ['a device that directs attention to human cruelty and ambition as the real source of danger', 'a failure of imagination', 'evidence that the novel is absurd', 'a rejection of fear', 'an example of the novel of manners'],
      '<p>The third paragraph says so. {A}. {B} is the disappointed readers’ view; the other options are not suggested.</p>'),
    it('lsat-rcs-35286', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['The Gothic novel, though ridiculed, gave shape to real anxieties of its time and proved a flexible form for the study of fear.', 'The Gothic novel was always badly written.', 'Gothic novels prove that ghosts exist.', 'Readers in the eighteenth century were credulous.', 'The Gothic novel ended in the nineteenth century.'],
      '<p>The author answers the critics, interprets the genre’s purpose and notes its later forms. {A}. {B} is the critics’ view; {C} is not claimed; {D} is the view of those who dismissed the form; {E} contradicts the last paragraph.</p>', 'Choosing the critics’ view reported in the first paragraph.'),
  ],
};
})();

// ---- sf-regulatory_capture ----
export const sf_regulatory_capture = (() => {
// LSAT RC passage (social science, structure and function): how agencies come to serve the industries they oversee. Original, written for fibub.
const it = rc('p4302');
return {
  group: 'p4302',
  passage: { title: 'Passage: the watchdog that made friends', passage: `<p>Governments create regulatory agencies to protect the public from the dangers of private business: unsafe food, unsound banks, polluting factories. The agencies are given expert staff and powers of inspection, and their founders hope that they will stand between the public and the industries they oversee. Yet observers of regulation have long noticed a tendency that was not intended. Over time, an agency may begin to act in the interest of the industry it was meant to restrain, a condition that political scientists call regulatory capture. The agency has not been bribed, in most cases, and its staff may sincerely believe that they are serving the public. Its outlook has simply changed.</p>
<p>Several forces produce the change. The first is an imbalance of attention. A rule that costs an industry millions will be watched closely by its lawyers and lobbyists, who attend every hearing and write detailed comments, whereas the public, which gains a small benefit each, has little incentive to follow the matter. An agency that hears constantly from one side and rarely from the other will tend to take the first side’s view of the facts. The second force is dependence on information. Regulators must learn how an industry operates, and the best source is the industry itself, so that the knowledge on which rules are based comes from those whom the rules affect.</p>
<p>A third force is the movement of people. Regulators who do well may be offered well-paid positions in the firms they have overseen, and it is not necessary that anyone state a bargain for this prospect to influence decisions. A regulator who expects to work in the industry one day has reason to be on good terms with it. The influence runs also in the other direction: officials appointed from industry bring its habits of thought into the agency, sometimes with the best intentions, since they know the business.</p>
<p>The theory should not be pushed too far. Not every agency is captured, and some have been aggressive and effective against the industries they supervise; the same agency may act strictly in one period and leniently in another. The remedies that have been proposed include rules that delay the movement of staff to the regulated industry, funding for public-interest groups to take part in hearings, and rotation of officials. None is certain to work, but all rest on a sound observation: that a regulator is a human institution, subject to pressures, and that the pressures can be foreseen and, in part, resisted. The theory is thus less a charge against officials than a warning to those who design institutions.</p>` },
  items: [
    it('lsat-rcs-35287', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A phenomenon is introduced, forces that produce it are described, the theory is qualified, and remedies are noted.', 'A law is quoted and then interpreted.', 'Two agencies are compared at length.', 'A history of a single agency is narrated.', 'A theory is rejected at the outset.'],
      '<p>Paragraph one introduces capture; two and three give forces; four qualifies and gives remedies. {A}. The other options do not match.</p>'),
    it('lsat-rcs-35288', 3, 'function', 'The first paragraph serves primarily to',
      ['state the purpose of regulatory agencies and introduce the problem of capture', 'argue that agencies are bribed', 'list remedies for capture', 'describe the movement of staff', 'defend industries against regulation'],
      '<p>The paragraph describes why agencies exist and introduces the tendency. {A}. {B} is denied (“has not been bribed, in most cases”); the others belong to later paragraphs or are not suggested.</p>'),
    it('lsat-rcs-35289', 4, 'function', 'The author mentions that regulated industries are the best source of information about how they operate in order to',
      ['explain how regulators’ knowledge comes to rest on information from those whom the rules affect', 'argue that industries lie', 'suggest that regulators should be dismissed', 'show that the public has no interest', 'describe the work of lobbyists'],
      '<p>The remark follows “The second force is dependence on information”. {A}. The other options are not suggested.</p>'),
    it('lsat-rcs-35290', 4, 'structure', 'The fourth paragraph relates to the earlier paragraphs primarily by',
      ['limiting the theory they present and then describing proposed remedies', 'rejecting the theory entirely', 'giving a further force that produces capture', 'introducing a new example', 'repeating the first paragraph'],
      '<p>The paragraph begins “The theory should not be pushed too far” and then lists remedies. {A}. {C} describes paragraph three; the others are not suggested.</p>', 'Taking the qualification as a rejection.'),
    it('lsat-rcs-35291', 5, 'inference', 'The passage suggests that a rule that delays regulators’ movement to jobs in the regulated industry would address which force?',
      ['The prospect of future employment in the industry influencing regulators’ decisions', 'The imbalance of attention at hearings', 'The dependence on industry information', 'The size of the industry', 'The number of agencies'],
      '<p>The third paragraph describes the influence of the prospect of a job. {A}. The delay rule would not directly address {B} or {C}; {D} and {E} are not forces described.</p>', 'Choosing a force that the remedy would not address.'),
    it('lsat-rcs-35292', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Regulatory agencies can come to serve the industries they oversee through identifiable forces, though not all do, and remedies are available.', 'All agencies are corrupt.', 'Regulation should be abolished.', 'Industries never influence agencies.', 'Agencies are always effective.'],
      '<p>The passage describes capture, its causes, its limits and remedies. {A}. The other options are contradicted.</p>'),
  ],
};
})();

// ---- sf-desert_blooms ----
export const sf_desert_blooms = (() => {
// LSAT RC passage (natural science, structure and function): how desert annuals time their germination. Original, written for fibub.
const it = rc('p4303');
return {
  group: 'p4303',
  passage: { title: 'Passage: the flowers that wait for rain', passage: `<p>In some years, after a wet winter, a stretch of desert that has been brown and bare for a long time becomes covered with flowers within a few weeks. The spectacle draws visitors, and it raises a question: where were the plants during the dry years? The answer is that they were seeds in the soil. Many desert plants are annuals, which complete their lives in a few weeks, and they survive the dry seasons, which may last for years, as dormant seeds. A seed that germinated after a light shower and then met drought would die before it could flower, so the timing of germination matters greatly.</p>
<p>Desert annuals have solved this problem with a kind of built-in rain gauge. The seeds of many species are covered by a coat that contains chemicals that prevent germination. These chemicals are soluble in water, and a light shower is not enough to wash them out. Only a heavy rain, which soaks the soil deeply, removes the inhibitor, and so the seed germinates only when there is likely to be enough moisture to carry a seedling to flower. Experiments have shown that seeds of some species germinate only after a certain amount of water, about two centimetres, has fallen, whether it falls in an hour or over several days. Other species respond to temperature as well: some germinate only in the cool season, and others only in the heat of summer, so that each species appears at the season that suits it.</p>
<p>Not all the seeds in a given year germinate, even after a good rain, and this is a second form of protection. A portion of each year’s seeds remain in the soil and wait for another rain. If all the seeds germinated in a year when the rain was good at first but failed later, the species could be wiped out. By spreading germination over several years, a plant makes sure that some seeds survive a bad season. The cost is that, in a good year, many of the plant’s seeds do not take advantage of it. Biologists regard this as a kind of insurance, in which a plant gives up some profit in good times in exchange for safety in bad ones.</p>
<p>These mechanisms have a practical significance. The seed banks in desert soils may hold seeds that are decades old, and they can be damaged by grazing or by the disturbance of the soil. A desert that appears barren may thus hold the future of a rich flowering season. To protect the flowers, the surest method is to protect the ground in which the seeds wait, even in years when nothing can be seen above it.</p>` },
  items: [
    it('lsat-rcs-35293', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A phenomenon is described, a mechanism of timing is explained, a second protective strategy is added, and a practical implication is drawn.', 'A theory is proposed and rejected.', 'Two deserts are compared.', 'An experiment is described in detail and nothing else.', 'A history of desert exploration is given.'],
      '<p>Paragraph one poses the question; two explains the rain gauge; three describes spread germination; four draws the implication. {A}. The other options do not match.</p>'),
    it('lsat-rcs-35294', 3, 'function', 'The first paragraph serves primarily to',
      ['introduce the phenomenon of desert blooms and the question of where the plants were', 'describe experiments on seeds', 'argue that deserts are barren', 'describe how to protect seeds', 'compare annual and perennial plants'],
      '<p>The paragraph describes the bloom and asks where the plants were. {A}. The others belong to later paragraphs or are not suggested.</p>'),
    it('lsat-rcs-35295', 4, 'function', 'The author mentions seeds of some species germinating only after about two centimetres of water in order to',
      ['give experimental evidence for the rain-gauge mechanism', 'argue that rain is rare', 'show that all seeds germinate at once', 'suggest that seeds drink water', 'describe the temperature response'],
      '<p>The statement is evidence that the amount of water, and not the speed of its fall, triggers germination. {A}. The other options are not suggested.</p>'),
    it('lsat-rcs-35296', 4, 'structure', 'The third paragraph relates to the second primarily by',
      ['describing an additional protection that works alongside the first', 'rejecting the mechanism in the second paragraph', 'repeating the second paragraph', 'introducing a different desert', 'criticising biologists'],
      '<p>The paragraph begins “Not all the seeds ... germinate” and calls this “a second form of protection”. {A}. The other options are not suggested.</p>'),
    it('lsat-rcs-35297', 5, 'inference', 'The passage suggests that a species whose seeds germinate after any light shower would be most at risk because',
      ['seedlings might germinate and then die in a drought before they could flower', 'it would never flower', 'its seeds would be washed away', 'it would be eaten by visitors', 'it would produce too many seeds'],
      '<p>The first paragraph says that a seed germinating after a light shower and meeting drought “would die before it could flower”. {A}. The other options are not suggested.</p>'),
    it('lsat-rcs-35298', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Desert annuals survive long droughts as seeds whose germination is timed by built-in mechanisms and spread over several years, so protecting the soil protects the flowers.', 'Desert plants die in every drought.', 'All seeds in the desert germinate after any rain.', 'Deserts never bloom.', 'Seeds cannot survive more than a year.'],
      '<p>The passage explains the mechanisms and ends with a practical conclusion. {A}. The other options are contradicted.</p>', 'Choosing a detail in place of the whole.'),
  ],
};
})();

// ---- sf-picaresque ----
export const sf_picaresque = (() => {
// LSAT RC passage (humanities, structure and function): the picaresque novel and its rogue narrators. Original, written for fibub.
const it = rc('p4304');
return {
  group: 'p4304',
  passage: { title: 'Passage: the rogue tells his story', passage: `<p>In sixteenth-century Spain, a short book appeared in which a poor boy tells the story of his life. He serves a series of masters, among them a blind beggar, a miserly priest and a penniless squire, and from each he learns something about the ways of the world, chiefly that most people are hypocrites. The book was published without the author’s name and was an immediate success. It founded a tradition, the picaresque, named from the Spanish word for a rogue, in which a low-born narrator, often a servant, travels from place to place and describes the society that he sees.</p>
<p>The form has several characteristic features. The narrator is usually the hero, and he tells the story in the first person, so that everything is seen from below. He is not a model of virtue; he steals, cheats and lies when he needs to, and his excuses are comic. The plot is a string of episodes joined by the narrator’s movement from one employer to another, and in contrast to the romances of chivalry that were then popular, there is no grand quest. The humour depends on the gap between what the narrator says of himself and what the reader can see.</p>
<p>The picaresque is often described as a satire of the society it depicts, and with reason. The servants’ masters are mostly mean or foolish, and the pious who preach charity are the first to refuse it. But the satire is complicated by the narrator’s own position. A rogue who denounces hypocrisy while practising it himself invites the reader to question his reliability, and some interpreters have concluded that the books are less an attack on society than a study of how a person is formed by a world in which honesty does not pay. On this view, the narrator is both a critic and a product of the society he describes.</p>
<p>The influence of the form has been wide. Writers in England, France and Germany adopted it, and its techniques, the first-person narrator of questionable honesty, the episodic structure and the view from below, became part of the novel itself. A story told by a young man making his way in an unjust world, with humour and a good deal of bad behaviour, can be found in many works that are not called picaresque. The rogue has never entirely left the novel, perhaps because he permits an author to say two things at once: that the world is a corrupt place, and that those who laugh at it are not innocent either. A reader who has followed a young rogue through a dozen households is unlikely to feel that any of them, or he himself, has been entirely fair.</p>` },
  items: [
    it('lsat-rcs-35299', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The origin of a literary form is described, its features are listed, an interpretation is discussed, and its influence is noted.', 'A single novel is analysed line by line.', 'Two forms are compared.', 'A theory of satire is rejected.', 'A history of Spain is given.'],
      '<p>Paragraph one describes the origin; two lists features; three discusses interpretation; four notes influence. {A}. The other options do not match.</p>'),
    it('lsat-rcs-35300', 3, 'function', 'The second paragraph serves primarily to',
      ['describe the characteristic features of the picaresque', 'argue that the picaresque is not satire', 'describe its influence on other countries', 'tell the story of the first book', 'criticise the romances of chivalry'],
      '<p>The paragraph begins “The form has several characteristic features”. {A}. {B} and {C} belong to other paragraphs; {D} to the first.</p>'),
    it('lsat-rcs-35301', 4, 'function', 'The author mentions the romances of chivalry in order to',
      ['contrast the picaresque’s string of episodes with a form that had a grand quest', 'argue that romances were better', 'suggest that rogues were knights', 'show that chivalry was dead', 'explain why the first book was anonymous'],
      '<p>The mention contrasts the picaresque plot with the quests of romances. {A}. The other options are not suggested.</p>'),
    it('lsat-rcs-35302', 4, 'structure', 'The third paragraph relates to the second primarily by',
      ['taking up the satirical character of the form and complicating it', 'rejecting its features', 'repeating them', 'introducing a different form', 'describing its influence'],
      '<p>The paragraph discusses satire, complicated by the narrator’s own position. {A}. The other options misdescribe it.</p>'),
    it('lsat-rcs-35303', 5, 'inference', 'The passage suggests that the interpreters mentioned in the third paragraph would most likely say that the narrator’s dishonesty',
      ['shows how a person is shaped by a world in which honesty does not pay', 'proves that the author approved of cheating', 'makes the book a straightforward history', 'is a flaw in the book’s construction', 'shows that the narrator is a model of virtue'],
      '<p>The third paragraph says that on their view the narrator is “both a critic and a product of the society he describes”. {A}. The other options are not suggested.</p>'),
    it('lsat-rcs-35304', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['The picaresque, a form centred on a rogue’s first-person tale, is complex in its satire and has had a lasting influence on the novel.', 'The picaresque is a form of chivalric romance.', 'Rogues are always honest.', 'The first picaresque book was written in England.', 'The picaresque has had no influence.'],
      '<p>The passage describes the form, its satire and its influence. {A}. The other options are contradicted.</p>'),
  ],
};
})();

// ---- sf-lost_profits ----
export const sf_lost_profits = (() => {
// LSAT RC passage (law, structure and function): damages for lost profits and the problem of certainty. Original, written for fibub.
const it = rc('p4305');
return {
  group: 'p4305',
  passage: { title: 'Passage: the profit that never was', passage: `<p>When one party breaks a contract, the other is usually entitled to damages, whose aim is to put the injured party where he would have been if the contract had been performed. Where a supplier delivers goods that are defective, the loss is often easy to measure: the buyer can buy replacements, and the difference in price is the damage. But some losses are harder to count. A restaurant owner who has ordered an oven that arrives late may have lost customers, and with them the profits that she would have made. The profits that were never earned cannot be seen, and the question that courts have had to face is how much of such loss can fairly be charged to the party who broke the contract.</p>
<p>Courts have usually answered with two requirements. The first is certainty. A claimant must show that the profits would in fact have been earned, and not merely that they might have been. A restaurant that has traded for years can show its past takings; a new business with no record, which asks for profits on the strength of a forecast, will find the requirement harder to meet. Some early decisions went so far as to refuse lost profits to all new ventures, on the ground that they were too speculative to be measured. More recent decisions are more generous, and allow a claimant to prove the loss by expert evidence, comparison with similar businesses and market studies, provided that the reasoning is sound and not guesswork.</p>
<p>The second requirement is foreseeability. The party who breaks a contract is liable only for losses that he could reasonably have expected, when the contract was made, to result from the breach. A supplier who delivers a part late to a factory may know that production will be delayed, but he may not know that a lucrative contract depends on it, and he is not liable for the loss of that contract unless he had been told. The rule protects those who make contracts from exposure to losses they could not have anticipated and priced, and it encourages the other side to disclose special circumstances: a buyer who stands to lose a great deal may protect himself by saying so.</p>
<p>Together, the requirements produce a compromise. The injured party is not left with nothing, as a strict view of certainty would require, and the party in breach is not made the insurer of every misfortune that follows, as a loose view of causation would allow. The compromise is often uneasy, since both requirements call for judgment and neither can be reduced to a formula. But the alternatives are worse: either a promise that can be broken at no cost where the loss is uncertain, or a liability so large and open-ended that few would dare to promise anything.</p>` },
  items: [
    it('lsat-rcs-35305', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The aim of damages is stated, two requirements for claiming lost profits are described, and the compromise they produce is evaluated.', 'A single case is narrated.', 'A rule is described and rejected.', 'Two legal systems are compared.', 'A history of contracts is told.'],
      '<p>Paragraph one states the aim and the problem; two and three describe the requirements; four evaluates the compromise. {A}. The other options do not match.</p>'),
    it('lsat-rcs-35306', 3, 'function', 'The first paragraph’s example of the restaurant owner serves primarily to',
      ['illustrate a loss that is harder to measure than the price of replacements', 'show that ovens are expensive', 'argue that restaurants always lose money', 'describe the rule of foreseeability', 'prove that damages are never awarded'],
      '<p>The example is of lost profits that “cannot be seen”. {A}. The other options are not suggested.</p>'),
    it('lsat-rcs-35307', 4, 'function', 'The author mentions that early decisions refused lost profits to new ventures in order to',
      ['show how the requirement of certainty was once applied strictly and has since been relaxed', 'argue that new ventures should not be able to claim', 'suggest that old firms never lose profits', 'describe the rule of foreseeability', 'show that courts dislike experts'],
      '<p>The author then says that more recent decisions are more generous. {A}. The other options are not suggested.</p>'),
    it('lsat-rcs-35308', 4, 'structure', 'The third paragraph relates to the second primarily by',
      ['adding a second requirement that limits what may be recovered', 'rejecting the first requirement', 'repeating it', 'providing an example of certainty', 'concluding the passage'],
      '<p>The paragraph begins “The second requirement is foreseeability”. {A}. The conclusion is in the fourth paragraph ({E}).</p>'),
    it('lsat-rcs-35309', 5, 'inference', 'The passage suggests that a supplier who delivers a part late would be most likely liable for the loss of a valuable contract if',
      ['the buyer had told the supplier, when the contract was made, that the contract depended on the part', 'the buyer had not told the supplier anything', 'the supplier had never heard of the buyer', 'the contract was made by a new business', 'the part was cheap'],
      '<p>The third paragraph says that the supplier is not liable unless he had been told. {A}. The other options are not conditions of liability.</p>', 'Choosing a case where the supplier had no notice.'),
    it('lsat-rcs-35310', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Damages for lost profits are limited by requirements of certainty and foreseeability, which together produce an uneasy but defensible compromise.', 'Lost profits can never be recovered.', 'A party in breach is liable for every loss that follows.', 'New businesses may never claim damages.', 'Courts do not use experts.'],
      '<p>The passage describes the two requirements and the compromise they form. {A}. The other options are contradicted.</p>'),
  ],
};
})();

// ---- sf-albatross_soaring ----
export const sf_albatross_soaring = (() => {
// LSAT RC passage (natural science, structure and function): how albatrosses fly for days without flapping. Original, written for fibub.
const it = rc('p4326');
return {
  group: 'p4326',
  passage: { title: 'Passage: the bird that borrows its energy from the wind', passage: `<p>The wandering albatross has the longest wingspan of any living bird, more than three metres from tip to tip, and it spends most of its life over open ocean, often travelling thousands of kilometres on a single feeding trip. Remarkably, it does so with very few wingbeats. Measurements of the heart rates of birds in flight have shown that an albatross gliding in a steady wind uses little more energy than one resting on the sea. Such a bird seems to defy the rule that flight is expensive. The question is where its energy comes from.</p>
<p>The answer is a technique called dynamic soaring, which takes advantage of the way that wind speed varies with height. Close to the surface of the sea, friction slows the air, so that the wind is weaker there than a few metres higher. An albatross exploits this difference in a cycle. It turns into the wind and climbs steeply, trading the speed it has for height, until it reaches the faster air above. There it turns downwind and dives, gaining speed as it falls. Near the surface it turns once more into the wind and climbs again, and each pass through the layers of different wind speed gives it a small gain of energy. The bird repeats the pattern in a long, looping path, so that it can travel in any direction, even against the general run of the wind, without having to flap.</p>
<p>The technique has requirements. It needs wind, and a good deal of it. A bird that is becalmed cannot soar, and albatrosses in calm weather are often forced to sit on the water, which they do with obvious reluctance. The wings that are so efficient in gliding are long and narrow, and they are poorly suited to the rapid flapping needed to take off from the sea or to fly in still air. A large albatross takes off by running into the wind on the surface, and in a flat calm it may be unable to rise at all. The birds also have a mechanism in the shoulder, a tendon that locks the wing in the extended position, which allows them to hold the wing out for hours without muscular effort.</p>
<p>The way of life that results is unusual. Albatrosses breed on remote islands in the latitudes where strong winds blow all year round, and they range widely over the oceans in search of the squid and fish that they take from the surface. The same ability to travel far makes them vulnerable to hazards that no single country can control: many have been killed by the baited hooks of long fishing lines set across the oceans, and their numbers in some places have fallen steeply. A bird that has evolved to use the whole ocean is endangered by what happens anywhere on it.</p>` },
  items: [
    it('lsat-rcs-35431', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A puzzling fact is stated, the technique that explains it is described, the limits of the technique are given, and the consequences for the birds’ way of life are noted.', 'Two theories are compared and one is rejected.', 'A history of the study of albatrosses is told in order of date.', 'A single flight is described in detail.', 'A rule is stated and illustrated by several examples of birds.'],
      '<p>Paragraph one states the puzzle; two explains dynamic soaring; three gives requirements and limits; four describes the way of life and its risks. {A}. The other options do not match the passage.</p>'),
    it('lsat-rcs-35432', 3, 'function', 'The first paragraph’s reference to the heart rates of albatrosses in flight serves primarily to',
      ['provide evidence that the birds use very little energy when gliding, which raises the question that the passage goes on to answer', 'prove that albatrosses cannot fly in calm weather', 'show that the wings of the bird are narrow', 'describe how the bird takes off', 'argue that flight is cheap for all birds'],
      '<p>The measurements establish that gliding is cheap, which makes the source of energy puzzling. {A}. The other options concern other paragraphs, or contradict the statement that flight is generally expensive.</p>'),
    it('lsat-rcs-35433', 4, 'function', 'The author’s description of the cycle of climbing into the wind and diving downwind serves primarily to',
      ['explain how the bird gains energy from the difference in wind speed at different heights', 'show that albatrosses are heavy birds', 'argue that wind is always weaker above the surface', 'describe the mechanism that locks the wing', 'show how the bird feeds on squid'],
      '<p>The cycle is the mechanism of dynamic soaring. {A}. The wind is described as stronger above the surface, so the claim that wind is weaker above the surface is reversed; the locking tendon is described in another paragraph.</p>', 'Reversing the direction of the change in wind speed with height.'),
    it('lsat-rcs-35434', 4, 'structure', 'The third paragraph relates to the second primarily by',
      ['qualifying the technique described there by stating what it requires', 'rejecting the explanation it gives', 'repeating its description in other words', 'introducing a different technique', 'offering evidence from heart rates'],
      '<p>The paragraph begins “The technique has requirements” and describes the need for wind and the unsuited wings. {A}. It does not reject the explanation, repeat it or introduce another technique; the heart-rate evidence is in the first paragraph.</p>'),
    it('lsat-rcs-35435', 5, 'inference', 'The passage suggests that an albatross is most likely to have difficulty taking off from the sea when',
      ['the air is completely still', 'the wind is strong', 'it has just fed on squid', 'it is flying against the general run of the wind', 'it has locked its wing in the extended position'],
      '<p>The third paragraph says that in a flat calm the bird may be unable to rise at all, because it takes off by running into the wind. {A}. Strong wind helps the bird; flying against the wind is possible by soaring; and the locking tendon holds the wing for gliding.</p>', 'Assuming that strong wind is a hindrance.'),
    it('lsat-rcs-35436', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Albatrosses travel enormous distances with little effort by soaring on differences in wind speed, a method that suits them to the open ocean but makes them dependent on wind and exposed to far-ranging hazards.', 'Albatrosses are the only birds that can fly without using energy.', 'Long fishing lines have driven albatrosses from every ocean.', 'Albatross wings are the best possible design for all kinds of flight.', 'The heart rate of a bird is the best measure of its energy use.'],
      '<p>The passage explains how the flight works, what it needs and what follows for the birds. {A}. The other options exaggerate or are not claimed.</p>'),
  ],
};
})();

// ---- sf-aerial_surveillance ----
export const sf_aerial_surveillance = (() => {
// LSAT RC passage (law, structure and function): what an officer may see from the air. Original, written for fibub.
const it = rc('p4327');
return {
  group: 'p4327',
  passage: { title: 'Passage: the view from above', passage: `<p>The law of privacy has long recognised that what a person shows to the public is not private. An officer who stands on a public street and sees a person carrying a stolen item has not searched anyone, and needs no permission to look. The principle is often called the doctrine of plain view, and it rests on a simple idea: a person who exposes something to the sight of anyone who happens to pass cannot expect that the police will be the only people who do not look. The walls of a house and the fences of a yard protect what is behind them, but the front of the house and the open street do not.</p>
<p>This idea faces a problem when sight comes from above. A fence that blocks the view from the street does not stop an observer in an aircraft, and the courts have therefore had to decide whether the police may look over a fence from the air without a warrant. In several well-known decisions in different countries, courts have said that they may, so long as the aircraft is flying at a height at which any member of the public could lawfully fly and is not using any device that sees what the naked eye could not. The reasoning is that a person who builds a fence knows that aircraft pass overhead and cannot reasonably expect the airspace to be closed to the eyes of the world.</p>
<p>Small drones strain this reasoning. An aircraft passes by and is gone, whereas a drone can hover at low height and stay in place for an hour, or return day after day. It can carry a camera that records everything below, and the record can be stored, searched and compared with others. It is also cheap enough that a police force can operate many of them, where it could once afford only a few aircraft. The older decisions assumed that a look from the air was brief, rare and costly, and that the information gained was no more than a passer-by might have noticed. None of these assumptions holds for a drone that watches a yard for a week.</p>
<p>Courts and legislators have begun to respond, and several approaches have been proposed. One is to distinguish a brief look from sustained watching, and to require a warrant for the second. Another is to set a minimum height below which the police may not fly without permission. A third is to limit the use of what is recorded, for example by requiring that images of people who are not suspected of any offence be deleted after a short time. Each approach has weaknesses, but they share a purpose: to keep the doctrine of plain view within the situation for which it was devised, in which the observer sees what anyone might see, and not to extend it to a watcher with powers that no passer-by has ever possessed.</p>` },
  items: [
    it('lsat-rcs-35437', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A legal doctrine is stated, its extension to aircraft is described, a new technology that strains the reasoning is introduced, and proposed responses are outlined.', 'Two doctrines are compared and one is rejected at the outset.', 'A single court case is described in detail.', 'A history of aircraft is given in order of date.', 'A rule is described and shown to have no exceptions.'],
      '<p>Paragraph one states the plain-view doctrine; two applies it to aircraft; three shows how drones strain it; four outlines responses. {A}. The other options do not match.</p>'),
    it('lsat-rcs-35438', 3, 'function', 'The first paragraph’s example of an officer on a public street serves primarily to',
      ['illustrate the doctrine of plain view in its simplest form', 'argue that officers should need a warrant to look', 'show that fences are useless', 'describe the use of drones', 'prove that aircraft are lawful'],
      '<p>The example shows that looking at what is exposed to the public is not a search. {A}. The other options are not what the example illustrates.</p>'),
    it('lsat-rcs-35439', 4, 'function', 'The author mentions that a drone can store, search and compare its recordings primarily in order to',
      ['show why a drone’s watching differs from a brief look from an aircraft', 'argue that drones are too expensive for the police', 'prove that the older decisions were mistaken', 'suggest that aircraft should be banned', 'describe the minimum height proposed'],
      '<p>The sentence is one of several reasons why the older assumptions fail for drones. {A}. The author says drones are cheap; the other options are not suggested.</p>', 'Reading the point as being about cost.'),
    it('lsat-rcs-35440', 4, 'structure', 'The fourth paragraph relates to the third primarily by',
      ['describing responses to the problem that the third paragraph raises', 'rejecting the claim that drones are different', 'giving an earlier example of the same problem', 'restating the doctrine of plain view', 'reporting the results of a study'],
      '<p>The fourth paragraph opens with responses by courts and legislators to the problem set out in the third. {A}. The other options misdescribe it.</p>'),
    it('lsat-rcs-35441', 5, 'inference', 'The passage suggests that, under the older decisions described in the second paragraph, a police aircraft that used a device to see through a roof would be',
      ['outside the rule that permits looking from the air, because the device sees what the naked eye could not', 'within the rule, because the aircraft flew at a lawful height', 'protected by the doctrine of plain view in every case', 'unlawful only if it hovered', 'permitted if the fence were high'],
      '<p>The rule applies so long as no device is used that sees what the naked eye could not. {A}. Flying at a lawful height is only one condition; the other options misstate the rule.</p>', 'Applying only the condition about height.'),
    it('lsat-rcs-35442', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Reasoning about plain view that was sound for brief looks from aircraft is strained by drones, and responses are being devised to keep the doctrine within its original purpose.', 'The doctrine of plain view should be abolished.', 'Drones are lawful in every case.', 'Fences protect a yard from every kind of observation.', 'Aircraft may never be used by the police.'],
      '<p>The passage describes the doctrine, its extension, the strain from drones and the responses. {A}. The other options are not claimed.</p>'),
  ],
};
})();

// ---- sf-runic_inscriptions ----
export const sf_runic_inscriptions = (() => {
// LSAT RC passage (humanities, structure and function): what runic inscriptions actually say. Original, written for fibub.
const it = rc('p4328');
return {
  group: 'p4328',
  passage: { title: 'Passage: the letters that were cut, not written', passage: `<p>Runes have a popular reputation that is hard to shake. In novels and games they are the letters of wizards and kings, carved on swords and standing stones to call up powers or carry curses. The actual runes, a family of alphabets used by Germanic peoples from about the second century onward, are rather different, and the difference is worth understanding. Several thousand inscriptions survive, from Scandinavia to the British Isles and from the continent to the islands of the North Atlantic. They were cut into stone, wood, bone, metal and antler, and they have been studied by scholars who have gradually pieced together what they meant and why they were made.</p>
<p>Many of the surviving inscriptions are commonplace. A large group consists of memorial stones, raised by a family to record the name of a dead relative, and sometimes the one who raised the stone and the deeds that were thought worth remembering. Others are marks of ownership, a name or a short statement that a comb, a brooch or a spear belonged to a certain person, or that a craftsman had made it. On small sticks of wood, found in towns that were centres of trade, are messages of the sort that people send in all ages: a merchant’s note of goods, a request, a complaint, a short verse, and the occasional expression of love or abuse. These inscriptions suggest that runes were, among many users, an everyday script, and that literacy of a modest kind was more widespread than is sometimes supposed.</p>
<p>The shape of the letters has an explanation. The earliest forms of the runes consist almost entirely of straight strokes, upright lines with short diagonal branches, and curves are rare. The reason usually offered is that the letters were meant to be cut into wood and stone, and that a straight line is far easier to cut across the grain of wood than a curve. If this explanation is right, it shows that the form of a script can be shaped by the material that it was first put on, and the smooth, flowing letters of a script that is written with ink on a smooth surface are a different development.</p>
<p>It would be wrong to say that magic had no place in the use of the runes. A small number of inscriptions seem to be charms, with repeated letters, strings of sounds that make no known word, and phrases that appear to call for protection. Scholars debate how many of these were meant seriously, and how many were the work of someone who simply enjoyed the sound. But these are a minority, and a picture of runes that is based on them alone resembles a picture of the modern alphabet drawn only from the occasional spell in a book of fairy tales.</p>` },
  items: [
    it('lsat-rcs-35443', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A popular image is contrasted with the evidence, the commonest kinds of inscription are described, the shape of the letters is explained, and a qualification about magic is added.', 'A single inscription is read line by line.', 'Two scripts are compared and one is shown to be better.', 'A history of the alphabet is told from its origins.', 'A theory is stated and then abandoned.'],
      '<p>Paragraph one contrasts the popular and actual runes; two describes everyday inscriptions; three explains the letter forms; four qualifies the account with charms. {A}. The other options do not match.</p>'),
    it('lsat-rcs-35444', 3, 'function', 'The first paragraph’s reference to novels and games serves primarily to',
      ['describe a popular image of runes that the passage goes on to correct', 'show that runes were used only in stories', 'prove that magic had no place in runic writing', 'suggest that scholars have not studied runes', 'explain why runes were cut in stone'],
      '<p>The author says the real runes are “rather different” from this image. {A}. The author does not say magic had no place, and the scholars have studied the inscriptions.</p>'),
    it('lsat-rcs-35445', 4, 'function', 'The author mentions messages on small sticks of wood found in trading towns in order to',
      ['support the claim that runes were an everyday script used for ordinary messages', 'argue that runes were used only by kings', 'show that runes were used on swords', 'prove that curves were common in early runes', 'describe how memorial stones were raised'],
      '<p>The messages are of the sort people send in all ages, which suggests everyday use. {A}. The other options are not what the examples show.</p>'),
    it('lsat-rcs-35446', 4, 'structure', 'The third paragraph relates to the second primarily by',
      ['moving from what the inscriptions say to why the letters are shaped as they are', 'repeating the examples of the second paragraph', 'rejecting the evidence of the second paragraph', 'introducing a charm', 'describing the history of scholars’ work'],
      '<p>The second paragraph describes content; the third explains the shape of the letters. {A}. The other options misdescribe the third paragraph.</p>'),
    it('lsat-rcs-35447', 5, 'inference', 'The passage suggests that, if the explanation of the early rune shapes is correct, a script first written with ink on a smooth surface would most likely have',
      ['more curves than the early runes, since curves are easy to draw with ink', 'only straight strokes', 'no letters at all', 'been invented by Germanic peoples', 'been used only for charms'],
      '<p>The author says that smooth, flowing letters belong to a script written with ink on a smooth surface. {A}. The other options are not implied.</p>', 'Reversing the link between material and shape.'),
    it('lsat-rcs-35448', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Runic inscriptions were mostly ordinary records and messages, shaped in form by the materials on which they were cut, and magic accounts for only a small part of them.', 'Runes were used only for magic.', 'Runes had no meaning that scholars can discover.', 'Runes have curves because they were written in ink.', 'Memorial stones were the only runic inscriptions.'],
      '<p>The passage corrects the popular picture by describing the commonplace inscriptions, explaining the shapes and allowing a minority of charms. {A}. The other options are contradicted.</p>'),
  ],
};
})();

// ---- sf-informal_settlements ----
export const sf_informal_settlements = (() => {
// LSAT RC passage (social science, structure and function): what cities do about settlements built without permission. Original, written for fibub.
const it = rc('p4329');
return {
  group: 'p4329',
  passage: { title: 'Passage: the city that built itself', passage: `<p>In many fast-growing cities, a large share of the population lives in settlements that were built without legal title to the land or permission to build. The houses are often made of whatever materials were available and improved over time; the streets are narrow; the water may come from a shared tap and the electricity from a connection that the owner of the house has made himself. Governments call such places informal settlements, and the problem of what to do with them is among the most persistent in urban policy. The settlements exist for a simple reason: in cities where wages are low and the cost of land and legal housing is high, many people cannot afford any other home, and they build one themselves.</p>
<p>Governments have followed three main courses. The first is clearance: to demolish the settlement and move the residents elsewhere, often to new apartment blocks on the edge of the city. The aim is to replace poor housing by good, and to reclaim the land for other uses. The difficulty is that the new housing is commonly far from the places where the residents earn their living. A woman who sold vegetables to neighbours, or a man who found casual work in the centre, may lose both when moved ten kilometres away, and some residents return to informal housing nearer the city, so that the problem is moved and not solved.</p>
<p>The second course is to build new housing at a price that the poor can afford. This is the course that most people would prefer, but it is expensive. The number of people who need housing in a fast-growing city often exceeds what public money can supply, and the cheapest new housing can still cost more than a poor family can pay. Such programmes have helped many families, but they have rarely kept pace with the growth of the population.</p>
<p>The third course is upgrading: to leave the residents where they are, and to bring in the things that the settlement lacks, such as piped water, drains, lighting and paved paths, and to give the residents secure tenure, that is, an assurance that they will not be evicted. Evidence from several cities suggests that families who feel secure invest in their own houses, building stronger walls and adding rooms, in ways that they will not if they fear that the bulldozers will come. Upgrading costs far less per household than new construction, and it keeps the residents close to their work. Its weakness is that it can leave in place settlements on land that is dangerous, such as steep slopes or flood plains, where some residents must still be moved. The best policies therefore combine the three courses, clearing only what is unsafe, upgrading what can be made safe, and building new housing where there is room for it.</p>` },
  items: [
    it('lsat-rcs-35449', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A problem is introduced, three approaches to it are described and assessed, and a combination of them is recommended.', 'A single city’s history is told.', 'Two approaches are compared and the second is shown to be wrong in every respect.', 'A rule is stated and illustrated by several examples.', 'A theory is described and then tested by experiment.'],
      '<p>Paragraph one introduces the problem; two to four assess clearance, new housing and upgrading; the last sentence recommends combining them. {A}. The other options do not match.</p>'),
    it('lsat-rcs-35450', 3, 'function', 'The author’s example of a woman who sold vegetables to neighbours serves primarily to',
      ['illustrate how clearance can destroy the livelihoods of the people it is meant to help', 'argue that vegetable selling should be banned', 'show that new apartment blocks are always poor', 'explain why settlements are built without permission', 'describe the upgrading of water supplies'],
      '<p>The example follows the point that new housing is far from where residents earn their living. {A}. The other options are not what the example shows; the author does not say that new blocks are always poor.</p>'),
    it('lsat-rcs-35451', 4, 'function', 'The third paragraph serves primarily to',
      ['describe a course that most people would prefer but that is limited by cost', 'argue that new housing is cheaper than upgrading', 'reject clearance', 'recommend a combination of courses', 'explain why settlements exist'],
      '<p>The paragraph says the course is preferred but expensive. {A}. The recommendation of a combination is in the final paragraph; the author says upgrading is cheaper.</p>', 'Reversing the comparison of cost.'),
    it('lsat-rcs-35452', 4, 'structure', 'The author’s statement that residents who feel secure invest in their houses serves in the passage as',
      ['evidence in support of the claim that secure tenure is part of a successful upgrading', 'an objection to upgrading', 'an example of the failure of clearance', 'a description of new apartment blocks', 'a reason why settlements should be demolished'],
      '<p>The statement supports the benefit of tenure within the description of upgrading. {A}. The other options misdescribe its role.</p>'),
    it('lsat-rcs-35453', 5, 'inference', 'The passage suggests that, in the author’s view, a settlement on a steep slope prone to landslides should most likely be',
      ['at least partly cleared, with its residents moved to safer land', 'upgraded in place with no change', 'left alone because it is informal', 'sold to the highest bidder', 'given more roads'],
      '<p>The author says upgrading can leave settlements on dangerous land and that policies should clear only what is unsafe. {A}. The other options conflict with this.</p>'),
    it('lsat-rcs-35454', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Each of the three common courses toward informal settlements has strengths and weaknesses, and the best policy combines them, relying chiefly on upgrading where it is safe.', 'Informal settlements should be demolished everywhere.', 'New housing is always the cheapest course.', 'Residents never invest in their own houses.', 'Governments should do nothing about informal settlements.'],
      '<p>The passage assesses three courses and recommends a combination. {A}. The other options are contradicted; “relying chiefly on upgrading where safe” reflects the author’s remarks on its cost and benefits.</p>'),
  ],
};
})();

// ---- sf-transit_method ----
export const sf_transit_method = (() => {
// LSAT RC passage (natural science, structure and function): finding planets by the dimming of a star. Original, written for fibub.
const it = rc('p4330');
return {
  group: 'p4330',
  passage: { title: 'Passage: the shadow that crosses a star', passage: `<p>Planets outside the solar system are too faint to be seen directly in most cases, since the light of the star that they circle overwhelms their own. Astronomers have therefore devised indirect methods, and one of the most productive has been the transit method. It relies on a simple geometrical fact: if a planet’s orbit is seen almost edge-on from the Earth, the planet will at regular intervals pass in front of its star, and for a short time it will block a small part of the starlight. The star dims by a tiny fraction, and then brightens again. A telescope that watches thousands of stars at once can detect such dips and, from them, can find planets that no one has ever seen.</p>
<p>A transit tells astronomers several things. The time between successive dips gives the length of the planet’s year. The depth of the dip is related to size: a planet that is large in comparison with its star blocks more light than a small one, and from the fraction of light blocked it is possible to calculate the planet’s radius relative to that of the star. If the star’s own size is known from other observations, the radius of the planet follows. The duration of the dip gives information about the path of the planet across the face of the star. A careful study of the light of the star during a transit can even show a trace of the planet’s atmosphere, since gas in the atmosphere absorbs some colours of light and not others.</p>
<p>The method has limits. The first is geometry. Only a small fraction of planets have orbits that are lined up so that they cross the face of their star as seen from the Earth, and the farther the planet is from its star, the smaller that fraction. For every planet detected, there are many more whose orbits are tilted the wrong way and which go unseen. The second limit is that a dip in brightness is not proof of a planet. Pairs of stars that pass in front of one another, or a faint star near a brighter one, can produce a similar dimming. For this reason, astronomers usually seek a second kind of evidence before declaring that a planet exists.</p>
<p>The most important second kind of evidence is a measurement of the star’s motion. A planet tugs on its star as it orbits, making the star move in a small circle, and the motion can be detected from small shifts in the colour of the starlight. The transit method gives the size of a planet and the motion method gives its mass, and together they give the planet’s density, which tells whether it is rocky like the Earth or a ball of gas like Jupiter. The two methods thus complement each other, and a planet found by both is better understood than one found by either alone.</p>` },
  items: [
    it('lsat-rcs-35455', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A method of detection is introduced, what it reveals is described, its limits are given, and a second method that complements it is explained.', 'Two theories of planet formation are compared.', 'A history of telescopes is told in order of date.', 'A single planet is described in detail.', 'A method is described and then shown to be useless.'],
      '<p>Paragraph one introduces the transit method; two describes what a transit tells; three gives limits; four describes the complementary method. {A}. The other options do not match.</p>'),
    it('lsat-rcs-35456', 3, 'function', 'The second paragraph serves primarily to',
      ['describe the information that can be drawn from a transit', 'give the limits of the method', 'explain why planets are faint', 'describe the motion of stars', 'argue that atmospheres cannot be detected'],
      '<p>The paragraph lists what a transit tells astronomers: the length of the year, the size, the path and traces of an atmosphere. {A}. The limits come in paragraph three; the other options are not the paragraph’s purpose.</p>'),
    it('lsat-rcs-35457', 4, 'function', 'The author mentions pairs of stars that pass in front of one another primarily in order to',
      ['show that a dip in brightness is not by itself proof of a planet', 'argue that planets do not exist', 'describe how planets are formed', 'prove that transits are rare', 'explain how to measure the mass of a planet'],
      '<p>Such pairs can produce a similar dimming, which is why a second kind of evidence is sought. {A}. The other options are not suggested.</p>'),
    it('lsat-rcs-35458', 4, 'structure', 'The fourth paragraph relates to the third primarily by',
      ['offering a way of supplementing the method whose limits the third paragraph describes', 'rejecting the limits described', 'repeating the description of geometry', 'introducing a new problem', 'describing the history of the method'],
      '<p>The third paragraph ends by saying that astronomers seek a second kind of evidence; the fourth describes the most important one. {A}. The other options misdescribe the relationship.</p>'),
    it('lsat-rcs-35459', 5, 'inference', 'The passage suggests that astronomers who knew a planet’s size from a transit and its mass from the motion of its star could determine',
      ['whether the planet is rocky or gaseous, from its density', 'the colour of the star', 'the length of the star’s life', 'the number of stars near the planet', 'whether the planet’s orbit is tilted the wrong way'],
      '<p>The final paragraph says that size and mass together give density, which tells whether the planet is rocky or gaseous. {A}. The other options are not mentioned as results of combining the methods.</p>', 'Choosing a result that neither method provides.'),
    it('lsat-rcs-35460', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['The transit method finds and measures planets by the dimming of their stars, but it is limited by geometry and by false signals and is best supplemented by a measurement of the star’s motion.', 'Planets can be seen directly in most cases.', 'The transit method detects every planet that exists.', 'The motion of a star cannot be measured.', 'A dip in brightness is proof of a planet.'],
      '<p>The passage describes the method, its yield, its limits and a complementary method. {A}. The other options are contradicted.</p>'),
  ],
};
})();
