// LSAT RC passage (natural science, author's attitude): measuring the height of the sea from tide gauges and from satellites. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p1507');
export default {
  group: 'p1507',
  passage: { title: 'Passage: how high is the sea?', passage: `<p>To most people, the level of the sea seems the simplest of measurements. A post is fixed in the water, the height of the surface is read against it, and the figure is written down. Such tide gauges have been used in ports for more than two centuries, and a few of them have unbroken records reaching back to the early 1800s. They are the longest direct evidence we have that the sea is rising. Yet any scientist who has used them will describe them with some irritation, for a gauge measures the sea only relative to the land on which it stands, and the land does not stay still.</p>
<p>In some places, such as parts of northern Europe, the crust is rising slowly as it recovers from the weight of ice sheets that melted thousands of years ago, so that the gauge reports the sea falling when the water itself may be doing nothing of the kind. In other places, such as river deltas and cities that draw heavily on groundwater, the ground is sinking, and the gauge reports a rise that is partly an illusion. Both effects are of the same order as the signal being sought, and an analyst must estimate and subtract them before the gauge can be believed.</p>
<p>Since the early 1990s, satellites that bounce radar pulses off the ocean surface have offered a different approach. They measure the sea’s height against the centre of the Earth, not against any particular piece of coast, and they cover nearly the whole of the open ocean in a few days. The records they have produced are indispensable, and it has become fashionable to say that they have made the old gauges obsolete. That view is mistaken, and it is dangerous. The satellites have been in orbit for only three decades, a period too short to separate a steady trend from the natural swings that last a decade or two. Their instruments also drift, and the drift can be detected only by comparing them with the gauges, which are the one independent check that exists.</p>
<p>The sensible conclusion is that each method corrects the other’s weakness. Gauges have the length of record but the problem of the moving land; satellites have the global reach but the brevity of record and the problem of drift. Funding bodies that regard the older method as a relic, and decline to maintain the gauges, are saving little money and discarding a great deal of knowledge. It would be a curious result of the arrival of better technology if we understood the history of the sea less well than before.</p>` },
  items: [
    it('lsat-raa-13043', 2, 'attitude', 'The author’s attitude toward the continued use of tide gauges is best described as',
      ['supportive, regarding them as valuable despite their limits', 'dismissive, regarding them as obsolete', 'indifferent', 'fearful that they are dangerous', 'surprised that anyone uses them'],
      '<p>The author says the view that satellites have made gauges obsolete is "mistaken, and it is dangerous", and urges that they be maintained. {A}.</p>'),
    it('lsat-raa-13044', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['argue that tide gauges and satellite measurements complement each other and that both should be kept', 'explain how radar works', 'show that the sea is not rising', 'describe the history of ports', 'argue that satellites are unreliable'],
      '<p>The final paragraph states that each method corrects the other\'s weakness. {A}. The passage does not deny a rise ({C}) and does not call satellites unreliable ({E}); it says they are "indispensable".</p>'),
    it('lsat-raa-13045', 3, 'function', 'The author mentions land that is slowly rising after the melting of ice sheets primarily to',
      ['show that a tide gauge can report a sea-level change that is not entirely due to the water', 'argue that ice sheets never melt', 'prove that satellites are inaccurate', 'support the claim that ports are well designed', 'suggest that river deltas are rising'],
      '<p>The rising land makes a gauge report the sea falling when the water may be doing nothing of the kind. {A}. {E} reverses the text: deltas are sinking.</p>'),
    it('lsat-raa-13046', 3, 'attitude', 'The author’s attitude toward the statement that satellites have made tide gauges obsolete is best described as',
      ['firm disagreement', 'enthusiastic agreement', 'neutral curiosity', 'amusement', 'resignation'],
      '<p>"That view is mistaken, and it is dangerous." {A}.</p>'),
    it('lsat-raa-13047', 4, 'inference', 'The passage most strongly suggests that if the tide gauges were abandoned, scientists would',
      ['lose the one independent check on drift in the satellite instruments', 'have no way to measure the height of the sea at all', 'be able to measure the sea more accurately than before', 'no longer need to estimate land movement', 'find that the satellites’ records became longer'],
      '<p>Paragraph 3 says drift "can be detected only by comparing them with the gauges, which are the one independent check that exists". {A}. {B} is too strong because the satellites would still measure.</p>'),
    it('lsat-raa-13048', 4, 'attitude', 'The author’s attitude toward funding bodies that decline to maintain the gauges is best described as',
      ['critical, regarding their economy as false', 'approving of their economy', 'admiring of their foresight', 'unconcerned', 'confused about their reasons'],
      '<p>The author says they are "saving little money and discarding a great deal of knowledge". {A}.</p>'),
    it('lsat-raa-13049', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s claim that satellite instruments need the gauges to detect drift?',
      ['Satellites carry on board instruments that measure their own drift with an accuracy greater than that of any gauge, and these measurements have been verified by independent means.', 'Some gauges are located in northern Europe.', 'The satellites were launched in the early 1990s.', 'Radar pulses travel at the speed of light.', 'Funding bodies have many priorities.'],
      '<p>If the satellites could check their own drift accurately by independent means, gauges would not be "the one independent check". {A}. The others do not touch the claim.</p>'),
  ],
};
