// LSAT RC passage (natural science): mimicry in butterflies. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p70');
export default {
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
