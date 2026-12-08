// LSAT RC passage (natural science): ancient DNA recovered from cave sediments. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p11');
export default {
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
