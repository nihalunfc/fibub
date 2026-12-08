// LSAT RC passage (law): the law of salvage at sea. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p11');
export default {
  group: 'p11',
  passage: { title: 'Passage: rescuing a ship for a reward', passage: `<p>On land, a person who rescues another’s property from danger is usually entitled to nothing. If a neighbour drags your furniture out of a burning house, the law treats the act as a favour and does not oblige you to pay. The law of the sea takes a different view. A long-established rule of maritime salvage holds that someone who voluntarily saves a ship or its cargo from peril at sea is entitled to a reward, the size of which depends on the value of what was saved, the danger faced and the skill and effort shown. The rule is much older than the modern steamship, and in some form it appears in the commercial codes of many trading peoples.</p>
<p>The reason for the difference lies in the nature of the sea. A ship in distress may be far from any help, her crew exhausted and her owners hundreds of kilometres away, so that without an incentive no one passing by would risk life and equipment to save her. The reward converts a purely charitable act into a commercial one and makes it worth the rescuer’s while to attempt it. The same logic explains why the law has traditionally said that salvage is paid only for success: "no cure, no pay". A rescuer who fails receives nothing, which gives him a strong reason to save as much as he can, but which also means that he may refuse a risky rescue with a low chance of success.</p>
<p>The classical rule has a notable limit. It rewards the salvage of property but not, in general, of life. A sailor who rescues a drowning crew member from a sinking ship is traditionally due no payment, though if he saves the ship as well, the rescue of the crew may be taken into account in valuing his service. The reasoning was that a person has a duty to save a life, and that a legal reward could be thought to cheapen it. But a rule that pays for saving cargo and not for saving people has an uncomfortable look, and modern conventions have softened it by providing that a salvor of life who has also helped to prevent damage to the marine environment may be entitled to special compensation.</p>
<p>The environmental provisions illustrate how the law has adapted. A stricken oil tanker is a danger not only to its owner but to the coast, and a rescuer who tows it away from a reef may confer a large benefit on people who have not hired him. Under earlier rules, if the tanker sank despite his efforts, he would receive nothing, however much damage he had prevented. The newer provisions allow compensation measured by expenses and effort even where the ship is lost, preserving the incentive that the older rule was designed to provide.</p>
<p>Salvage law is therefore an unusual corner of the law in which a reward for good deeds is written into the rules. It has lasted because the sea has changed less than the ships that cross it: help remains far away, and danger remains real.</p>` },
  items: [
    it('lsat-rdi-811', 2, 'detail', 'According to the passage, the "no cure, no pay" principle means that',
      ['a salvor who fails to save the property receives nothing', 'a salvor is always paid a fixed fee', 'owners must always pay for attempted rescue', 'only the crew may claim salvage', 'rescue of life is always rewarded'],
      '<p>Paragraph 2: "salvage is paid only for success". {A}.</p>'),
    it('lsat-rdi-812', 2, 'detail', 'According to the passage, the size of a salvage reward depends on',
      ['the value saved, the danger faced and the skill and effort shown', 'the nationality of the rescuer', 'the age of the ship alone', 'the distance to the nearest port alone', 'the number of crew rescued'],
      '<p>Paragraph 1. {A}.</p>'),
    it('lsat-rdi-813', 3, 'inference', 'The passage most strongly suggests that, on land, a person who rescues a neighbour’s furniture from a fire',
      ['has no legal claim to a reward', 'is always entitled to a share of the value', 'must be paid by the insurance company', 'is acting under the law of salvage', 'is entitled to compensation for the risk of life'],
      '<p>Paragraph 1: the law "treats the act as a favour". {A}.</p>'),
    it('lsat-rdi-814', 3, 'inference', 'It can be inferred from the passage that the "no cure, no pay" rule could discourage a salvor from',
      ['attempting a rescue that has a low chance of success', 'saving cargo', 'rescuing ships in calm seas', 'communicating with the owner', 'entering the shipping trade'],
      '<p>Paragraph 2: he "may refuse a risky rescue with a low chance of success". {A}.</p>'),
    it('lsat-rdi-815', 4, 'inference', 'The author would most likely agree that the modern provisions on environmental damage',
      ['preserve the incentive to attempt a rescue even when the ship is eventually lost', 'abolish the rule that salvage is a reward for success', 'make the salvage of life more valuable than the salvage of cargo in every case', 'apply only to ships carrying cargo of low value', 'have made salvage unnecessary'],
      '<p>Paragraph 4: compensation "even where the ship is lost, preserving the incentive". {A}. {B} is too strong, since the older rule still applies in ordinary cases.</p>'),
    it('lsat-rdi-816', 4, 'inference', 'Which one of the following can be most reasonably inferred from the third paragraph?',
      ['A salvor who saves lives and the ship together may have the lives taken into account in valuing the service.', 'The saving of life has never been valued by the law.', 'A rescuer of a drowning sailor is entitled to the value of the ship.', 'Salvage law does not apply to crew members.', 'A rule that rewards the saving of life would be strongly supported by most sailors.'],
      '<p>"If he saves the ship as well, the rescue of the crew may be taken into account." {A}. {B} is too strong, since the modern conventions soften the rule.</p>', 'Reading "not in general" as "never".'),
    it('lsat-rdi-817', 5, 'inference', 'The author’s closing sentence most strongly suggests that the law of salvage has lasted because',
      ['the conditions that gave rise to it have persisted, although the ships have changed', 'ships no longer sink', 'governments have taken over all rescue', 'rewards have been abolished', 'the sea has become safer'],
      '<p>"Help remains far away, and danger remains real." {A}.</p>'),
  ],
};
