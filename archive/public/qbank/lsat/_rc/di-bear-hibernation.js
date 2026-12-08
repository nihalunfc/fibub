// LSAT RC passage (natural science, detail and inference): how bears survive the winter. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p1608');
export default {
  group: 'p1608',
  passage: { title: 'Passage: the long winter sleep of bears', passage: `<p>A bear that settles into its den in late autumn may not eat, drink, urinate or defecate for five months. A human who lay in bed that long would lose a great deal of muscle and bone and would risk kidney failure. Yet bears emerge in spring with their strength largely intact, and a female who has given birth in the den has also nursed her cubs through the winter. How they manage this has been a question for physiologists for some decades, and it is one with a possible bearing on human medicine.</p>
<p>The first thing to be understood is that the bear is not in the deep state of the small hibernators, such as ground squirrels, whose body temperatures fall almost to freezing. A bear’s temperature drops only a few degrees, and its heart slows from about fifty beats a minute to about ten. This is sufficient to cut its use of energy by roughly half. Because its body is large, it loses heat slowly, and a bear can be woken without much delay. For this reason many biologists prefer to call its winter state “denning”, and to reserve “hibernation” for the colder, deeper sleep of small mammals.</p>
<p>The bear’s main fuel is fat, which it has stored in large quantities during the autumn, when it may eat close to twenty thousand calories a day. As fat is burned, it yields water, so that the animal does not need to drink. The problem of waste is solved by a form of recycling: the urea that would normally be passed in urine is broken down in the body and its nitrogen is used to rebuild protein, so that muscle is maintained. Researchers have found that the protein in the blood of a denning bear is more stable than that of a bear which has been kept awake and fasting, which suggests that the recycling depends on the state of denning and not simply on fasting.</p>
<p>The bones are protected as well. A denning bear does not lose bone mass in the way that an immobile human does, though it hardly moves; its bone is built as fast as it is broken down. Researchers hope that these discoveries may one day help patients who must lie in bed for long periods, or who suffer from kidney disease. But the hope should be tempered by the fact that the molecular signals that control all this have not yet been identified, and that the animal’s skills may depend on the whole of its biology, which cannot be copied piece by piece.</p>` },
  items: [
    it('lsat-rcd-14050', 2, 'detail', 'According to the passage, the heart rate of a denning bear falls from about fifty beats a minute to about',
      ['ten beats a minute', 'five beats a minute', 'twenty-five beats a minute', 'forty beats a minute', 'one beat a minute'],
      '<p>The second paragraph gives "about ten". {A}. The other figures are not stated.</p>'),
    it('lsat-rcd-14051', 2, 'detail', 'According to the passage, a denning bear does not need to drink because',
      ['burning its stored fat yields water', 'it eats snow throughout the winter', 'it absorbs water through its skin', 'its cubs bring water to the den', 'it stops using energy altogether'],
      '<p>The third paragraph says "As fat is burned, it yields water". {A}. The rest are not mentioned; {E} contradicts the halving of energy use only.</p>'),
    it('lsat-rcd-14052', 3, 'inference', 'The passage most strongly suggests that many biologists prefer to call a bear’s winter state “denning” because',
      ['a bear’s temperature falls far less, and it can wake far more easily, than a small hibernator’s', 'bears do not sleep at all', 'bears are not mammals', 'bears use more energy in winter than in summer', 'bears eat throughout the winter'],
      '<p>The reason given is the shallow drop in temperature and the quick waking compared with the deep sleep of small mammals. {A}. The others are contradicted or unsupported.</p>'),
    it('lsat-rcd-14053', 3, 'function', 'The author mentions that bears may eat close to twenty thousand calories a day in autumn primarily in order to',
      ['explain where the fat that fuels the winter comes from', 'show that bears are dangerous to humans', 'argue that bears should be fed in winter', 'suggest that autumn is the coldest season', 'prove that denning bears are hungry'],
      '<p>The sentence explains that the fuel is fat "stored in large quantities during the autumn". {A}. The other options are not claimed.</p>'),
    it('lsat-rcd-14054', 4, 'inference', 'The passage most strongly suggests that a bear kept awake and fasting during the winter, as compared with a denning bear, would',
      ['have less stable blood protein, which suggests that the recycling depends on denning and not only on fasting', 'maintain its muscle just as well', 'not need any fuel', 'lose no bone mass', 'have a lower heart rate'],
      '<p>The passage says the blood protein of a denning bear is "more stable" than that of a bear kept awake and fasting. {A}. {B} contradicts the finding, and {C}, {D} and {E} are not supported.</p>'),
    it('lsat-rcd-14055', 4, 'inference', 'The author’s closing remarks suggest that the hope of helping human patients is',
      ['reasonable but limited, because the controlling signals are unknown and the skills may depend on the whole animal', 'certain to be fulfilled soon', 'foolish and without basis', 'already achieved in kidney disease', 'unconnected with the study of bears'],
      '<p>The author says the hope "should be tempered" because the signals are unknown and the bear’s skills may depend on its whole biology. {A}. {B}, {C}, {D} and {E} do not fit.</p>'),
    it('lsat-rcd-14056', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s suggestion that the recycling of nitrogen depends on the state of denning and not simply on fasting?',
      ['Bears that were kept awake and fasting for the same number of weeks recycled urea nitrogen into protein as efficiently as denning bears.', 'Bears eat more in autumn than in spring.', 'Ground squirrels hibernate at lower temperatures.', 'Female bears give birth in the den.', 'Human patients with kidney disease must limit protein.'],
      '<p>The suggestion rests on the difference between denning and awake fasting bears. If fasting alone produces the same recycling, the difference vanishes. {A}. {B}, {C}, {D} and {E} do not address it.</p>'),
  ],
};
