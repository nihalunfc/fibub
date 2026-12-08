// LSAT RC passage (natural science, structure and function): mineral deposits in caves as records of past climate. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p1512');
export default {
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
