// LSAT RC passage pair (social science): corporate naming rights for public buildings. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p71');
export default {
  group: 'p71',
  passage: { title: 'Comparative reading: Passage A and Passage B on selling the names of public places', passage: `<p><b>Passage A</b></p>
<p>Cities are short of money, and the public does not want higher taxes. Selling the right to name a stadium, a transit station or a swimming pool to a company is a way to raise revenue that harms no one. A name is a label, and the building does not change when the label does. In return for a ten-year agreement, a company may pay millions that would otherwise have to be found from taxes or from cuts to services, and the money can be used for upkeep, free admission or new facilities. A transit agency that sold the name of one busy station, for example, could keep fares unchanged for several years while it repaired the tracks beneath it. Opponents say that public places ought to carry names that honour people or events, but most such places already bear the names of long-forgotten officials, and few residents know who the people were. Moreover, a city can protect itself by writing conditions into the contract: no tobacco or gambling sponsors, a ban on names that insult, and the right to cancel if the company is disgraced. Money earned in this way pays for things that residents want, and the alternative to such arrangements is not purity but a poorer city. To refuse every offer on principle is to ask today’s residents to pay for a symbol that few of them would notice.</p>
<p><b>Passage B</b></p>
<p>A public place belongs to everyone, and its name is part of what makes it a common possession. A name such as that of a poet or a local hero tells residents what the community values and gives each generation something to ask about. A corporate name tells them only that a transaction took place. A swimming pool named for a local teacher who taught generations of children to swim says something about the neighbourhood, while one named for a bank says nothing about it. The money raised is real, but it is usually small beside the city’s budget, and it comes at a price that is not counted: the gradual conversion of shared places into advertising space. Nor is the contract as safe as supporters suggest. Companies merge, fail and change their names, leaving a city with a sign that must be changed at public expense, and a city that has accepted a sponsor’s money may find it hard to criticise the sponsor. Because the names of public places matter, they should be chosen by a public process, such as a vote or a commission, and not sold to the highest bidder. If a city needs revenue, there are other sources which do not require it to sell something that cannot be bought back. Fees for the use of facilities, small levies on the businesses that profit from events, and support from higher levels of government all raise money without turning a shared name into a product.</p>` },
  items: [
    it('lsat-rcc-981', 2, 'main point', 'The primary purpose of Passage B is to',
      ['argue that the names of public places should not be sold', 'explain how stadiums are built', 'describe a company’s advertising plans', 'prove that cities have no budget problems', 'defend long-term contracts'],
      '<p>B argues that public names express shared values and should be chosen publicly. {A}.</p>'),
    it('lsat-rcc-982', 3, 'relationship', 'Which one of the following best describes the relationship between the passages?',
      ['Passage B opposes a practice that Passage A defends, and questions the assumption that a name is only a label.', 'Passage B gives an example of the practice Passage A defends.', 'Passage B supports Passage A’s conclusion on different grounds.', 'Passage B applies Passage A’s argument to a new case.', 'The passages discuss unrelated topics.'],
      '<p>A: a name is “a label”. B: a name is “part of what makes it a common possession”. {A}.</p>'),
    it('lsat-rcc-983', 3, 'detail', 'According to Passage A, a city can protect itself from objectionable sponsors by',
      ['writing conditions into the contract', 'refusing every offer', 'raising taxes', 'naming places after officials', 'relying on residents’ memories'],
      '<p>A lists conditions such as no tobacco sponsors and a right to cancel. {A}.</p>'),
    it('lsat-rcc-984', 4, 'disagreement', 'The authors of the passages would be most likely to disagree about whether',
      ['the name of a public building is a mere label that can be sold without cost to the public', 'companies sometimes fail', 'cities need revenue', 'contracts can include conditions', 'some places are named after officials'],
      '<p>A says the building “does not change when the label does”; B says the name is part of a common possession. {A}. B accepts that revenue is wanted ({C}).</p>', 'Choosing a point both accept.'),
    it('lsat-rcc-985', 4, 'agreement', 'Which one of the following is a claim that both authors would most likely accept?',
      ['Selling a name can bring a city real money.', 'Selling names is always a mistake.', 'Names of public places never matter.', 'Contracts guarantee that sponsors will stay out of trouble.', 'Public names should be chosen only by companies.'],
      '<p>A says companies may pay millions; B says “The money raised is real”. {A}.</p>'),
    it('lsat-rcc-986', 5, 'inference', 'Passage B suggests that Passage A’s reliance on contract conditions is inadequate because',
      ['a company may change or fail, and the city may be reluctant to criticise a sponsor that has paid it', 'conditions are illegal', 'contracts last only a year', 'cities never write contracts', 'sponsors always insult the public'],
      '<p>B: “Nor is the contract as safe as supporters suggest”, with the costs of renaming and the difficulty of criticising a sponsor. {A}.</p>'),
    it('lsat-rcc-987', 5, 'application', 'Which one of the following, if true, would most weaken Passage A’s claim that the alternative to selling names is “a poorer city”?',
      ['Cities that declined sponsorship raised equivalent sums from other sources without cutting services.', 'Many people do not know the history of public names.', 'Companies pay millions for names.', 'Some stadiums are sponsored.', 'Contracts may include conditions.'],
      '<p>A’s claim assumes that the money cannot be found elsewhere. Evidence that equal sums came from other sources without cuts undermines it. {A}. The others are consistent with A.</p>'),
  ],
};
