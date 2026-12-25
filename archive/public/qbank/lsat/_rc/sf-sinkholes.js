// LSAT RC passage (natural science, structure and function): how sinkholes form. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p2811');
export default {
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
