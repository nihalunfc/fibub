// LSAT RC comparative passages (natural science): rewilding versus managed restoration. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p6');
export default {
  group: 'p6',
  passage: { title: 'Comparative reading: Passage A and Passage B on restoring landscapes', passage: `<p><b>Passage A</b></p>
<p>Conservationists have long tended landscapes as gardeners do, mowing meadows, culling deer and clearing scrub in order to hold a habitat at a chosen stage. The approach has saved species, but it is costly and endless, and it assumes that we know which stage is the right one. Rewilding proposes the opposite: restore the large animals and the natural processes, such as grazing, flooding and fire, and allow the system to arrange itself. Evidence from several European sites where herds of large grazers were reintroduced shows rising numbers of birds and insects that thrive in a mix of open ground and thicket, a mix that managers had struggled to maintain by hand. The lesson is that the wild processes which created the diversity are better at keeping it than we are.</p>
<p>The economic case is as strong as the ecological one. A herd of free-ranging grazers does the work of a team of contractors, at no wage, and it works through winter and across ground that machinery cannot reach. Rewilded areas also tend to draw visitors who value the sight of an unmanaged landscape, bringing income to nearby villages. For public bodies with shrinking budgets, a method that replaces permanent spending with natural processes deserves a serious trial before the money is committed again to endless cutting and clearing.</p>
<p><b>Passage B</b></p>
<p>Rewilding’s appeal lies in its economy: a landscape that looks after itself seems far cheaper than one that must be managed. But most of the places where rewilding is proposed are not wilderness. They are small, fragmented and surrounded by farms and towns, and they have lost predators and many native plants that the restored processes would rely on. In such places, letting nature take its course can produce a monotony of bramble and a few common species, or allow a single invasive plant to take over. Where intervention is skilled and informed, it can succeed in restoring the very processes that rewilders value, for example by reintroducing missing species or by mimicking floods and fires that cannot safely occur. The choice is not between control and freedom but between informed and uninformed decisions, and a site’s size and condition should determine which tools fit.</p>
<p>The evidence cited for rewilding also needs careful reading. The best-known European projects were large, were placed on land that had been cleared of farming for years, and were closely monitored by scientists who stepped in when problems arose, for example by removing an invasive shrub or adjusting the number of animals. That is not hands-off restoration but managed restoration with a lighter touch. To call such sites proof that landscapes need no management is to overlook the work that quietly went into making them succeed.</p>` },
  items: [
    it('lsat-rcc-601', 3, 'shared view', 'Both authors would most likely agree that',
      ['restoring natural processes such as grazing can benefit biodiversity', 'managed restoration never works', 'rewilding is suitable at every site', 'invasive plants are harmless', 'predators are unimportant to landscapes'],
      '<p>A cites grazers that raise bird and insect numbers; B speaks of restoring "the very processes that rewilders value". {A}. B rejects {C}.</p>'),
    it('lsat-rcc-602', 3, 'relationship', 'Which one of the following best describes the relationship between the two passages?',
      ['Passage B qualifies Passage A’s optimism by pointing to conditions under which letting nature take its course may fail.', 'Passage B gives more evidence for Passage A’s main claim.', 'Passage A answers a criticism that Passage B makes.', 'The passages are about different continents.', 'Passage B agrees with Passage A in every respect.'],
      '<p>B raises small, fragmented sites and invasive plants as limits. {A}. A does not address B.</p>'),
    it('lsat-rcc-603', 4, 'difference', 'The authors would most likely disagree about whether',
      ['a site’s size and condition should determine how much management it needs', 'bird numbers can rise after grazers return', 'conservation has saved some species', 'floods and fires are natural processes', 'managed habitats require effort'],
      '<p>A says wild processes keep diversity better than people; B says a site’s size and condition should decide the tools. {A}.</p>'),
    it('lsat-rcc-604', 4, 'detail', 'Passage A mentions which one of the following that Passage B does not?',
      ['Reintroduced grazers coincided with rising numbers of birds and insects at European sites.', 'Some sites have lost predators.', 'Invasive plants can take over.', 'Informed decisions are valuable.', 'Sites are surrounded by farms.'],
      '<p>Only A reports the European grazer evidence. {A}; the others are B’s.</p>'),
    it('lsat-rcc-605', 5, 'application', 'Which one of the following sites would the author of Passage B most likely regard as a good candidate for minimal intervention?',
      ['A very large, connected area that still has its predators and native plants', 'A small field beside a motorway full of an invasive plant', 'A fragmented patch surrounded by farms, with no native grazers', 'A site where floods are impossible', 'A site where the only plants are invasive'],
      '<p>B’s concerns are small size, fragmentation and lost species; an area without these problems answers them. {A}.</p>'),
    it('lsat-rcc-606', 5, 'author’s attitude', 'The author of Passage B’s attitude toward rewilding is best described as',
      ['cautious: it has appeal, but it needs conditions that many sites lack', 'enthusiastic and uncritical', 'hostile and dismissive', 'indifferent', 'confused'],
      '<p>B grants its "appeal" and "economy" but lists conditions it fails in. {A}.</p>'),
  ],
};
