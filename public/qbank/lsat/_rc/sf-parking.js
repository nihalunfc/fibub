// LSAT RC passage (social science): minimum parking requirements. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p62');
export default {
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
