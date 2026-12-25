// LSAT RC passage (natural science): coastal fog and the tallest trees. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p609');
export default {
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
