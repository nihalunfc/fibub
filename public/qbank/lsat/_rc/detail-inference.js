// LSAT RC passages for rc-detail-inference.js, bundled into one file (one request, fewer deploy files). Originals written for fibub.
import { rc } from './h.js';

// ---- di-tardigrades ----
export const di_tardigrades = (() => {
// LSAT RC passage (natural science): surviving without water. Original, written for fibub.
const it = rc('p2');
return {
  group: 'p2',
  passage: { title: 'Passage: life without water', passage: `<p>Water is usually described as essential to life, and for most organisms the description is accurate: a cell that loses most of its water suffers damage it cannot repair. Yet a scattered group of organisms, including certain mosses, roundworms and the microscopic animals known as tardigrades, can lose nearly all their water, remain dry and motionless for years, and then resume normal activity within hours of being wetted. Biologists call this state anhydrobiosis, "life without water."</p>
<p>The danger of drying is not simply the absence of water but what happens to the cell’s other contents as water leaves. Proteins fold into precise shapes that depend on surrounding water molecules; as the cell dries, they tend to unfold and stick to one another, and the membranes that enclose the cell and its compartments can fuse or rupture. An organism that survives drying must somehow hold these structures in place.</p>
<p>For several decades the leading explanation centred on a sugar called trehalose. Some anhydrobiotic organisms, such as brine shrimp and certain roundworms, accumulate large amounts of it as they dry. Trehalose appears to replace water around proteins and membranes and, as drying finishes, to form a glassy solid in which the cell’s contents are suspended, unable to move far enough to collide and clump. Experiments in which trehalose protected isolated proteins and membranes from drying damage supported this picture.</p>
<p>Tardigrades complicated it. Measurements found that many tardigrade species produce little or no trehalose, far too little to explain their resistance. Researchers searching for an alternative identified a family of proteins found in tardigrades and not, so far as is known, in other animals. These proteins have no fixed shape in solution; as the animal dries, they too appear to form a glass-like material. When the genes for them were inserted into yeast and bacteria, those organisms became noticeably more tolerant of drying, and when their activity was reduced in tardigrades, the animals survived drying less often.</p>
<p>The discovery does not overturn the trehalose explanation so much as reveal that it described one solution among several. Different lineages, it now appears, arrived at the same basic strategy, turning the drying cell’s interior to glass, using different molecules. The finding has drawn interest beyond biology, from researchers who hope that similar materials might one day let vaccines and medicines be stored without refrigeration.</p>` },
  items: [
    it('lsat-rdi-201', 3, 'detail', 'According to the passage, one danger a drying cell faces is that',
      ['its proteins tend to unfold and stick together', 'it produces too much trehalose', 'its genes are inserted into other organisms', 'it absorbs water too quickly when wetted', 'it forms a glassy solid'],
      '<p>Paragraph 2: proteins "tend to unfold and stick to one another" and membranes may fuse or rupture. {A}. Forming glass ({E}) is the protection, not the danger.</p>'),
    it('lsat-rdi-202', 3, 'detail', 'The passage states that tardigrades complicated the trehalose explanation because',
      ['many tardigrade species produce far too little trehalose to account for their resistance to drying', 'tardigrades die when they are dried', 'trehalose was found to damage proteins', 'tardigrades live only in water', 'brine shrimp produce no trehalose'],
      '<p>Paragraph 4 opens with {A}. {E} reverses paragraph 3, where brine shrimp accumulate large amounts.</p>'),
    it('lsat-rdi-203', 4, 'inference', 'It can be inferred from the passage that the tardigrade proteins and trehalose are similar in that both',
      ['appear to protect cells by forming a glass-like material as drying finishes', 'are found in every animal', 'have a fixed shape in solution', 'were first discovered in yeast', 'are sugars'],
      '<p>Trehalose forms "a glassy solid"; the proteins "too appear to form a glass-like material". The last paragraph names the shared strategy: "turning the drying cell’s interior to glass". {A}. The proteins have "no fixed shape", so {C} is wrong.</p>'),
    it('lsat-rdi-204', 4, 'evidence', 'Which one of the following findings described in the passage most directly supports the claim that the tardigrade proteins help protect against drying?',
      ['Yeast and bacteria given the genes for the proteins became more tolerant of drying.', 'Tardigrades can stay dry for years.', 'Brine shrimp accumulate trehalose as they dry.', 'Proteins depend on water molecules to keep their shape.', 'Some mosses survive drying.'],
      '<p>Adding the genes made other organisms more drying-tolerant, which is direct evidence that the proteins do the protecting. {A}. (Reducing their activity in tardigrades is further support.)</p>'),
    it('lsat-rdi-205', 5, 'author’s view', 'The author’s view of the trehalose explanation is that it',
      ['correctly describes how some organisms survive drying but is not the only way organisms do so', 'has been completely disproved', 'explains tardigrade survival fully', 'was never supported by experiments', 'applies only to roundworms'],
      '<p>"The discovery does not overturn the trehalose explanation so much as reveal that it described one solution among several." {A}.</p>'),
    it('lsat-rdi-206', 5, 'purpose of a detail', 'The author mentions vaccines and medicines in the last sentence primarily in order to',
      ['note a possible practical use of the research outside biology', 'argue that vaccines should contain trehalose', 'show that tardigrade proteins are found in medicines', 'suggest that refrigeration damages proteins', 'explain why tardigrades produce little trehalose'],
      '<p>The sentence says the finding "has drawn interest beyond biology" from researchers hoping similar materials might let medicines be stored without refrigeration. {A}.</p>'),
  ],
};
})();

// ---- di-plain-language ----
export const di_plain_language = (() => {
// LSAT RC passage (law): plain-language consumer contracts. Original, written for fibub.
const it = rc('p3');
return {
  group: 'p3',
  passage: { title: 'Passage: the case for plain-language contracts', passage: `<p>Consumer contracts, the terms a person accepts when opening a bank account, renting a car or signing up for a phone plan, are famously hard to read. They are long, written in dense legal vocabulary and arranged in a way that buries important terms among routine ones. Studies of consumer behaviour consistently find that almost no one reads them in full. The law nonetheless treats a person who signs, or clicks "I agree," as bound by every term.</p>
<p>Defenders of traditional drafting offer two justifications. First, legal terms have settled meanings, established by years of court decisions; replacing them with everyday words, which are vaguer, would create uncertainty and lead to more disputes. Second, since consumers do not read contracts anyway, the style in which they are written makes little practical difference.</p>
<p>Neither argument withstands close examination. The first overstates both the precision of legal language and the vagueness of ordinary English. Many traditional phrases survive not because they have a fixed meaning but because drafters copy them from older documents; some, such as pairs of near-synonyms, add length without adding meaning. Where a technical term really is needed, a plain-language contract can use it and explain it. Several jurisdictions that require consumer contracts to be written in plain language have not reported any increase in litigation as a result.</p>
<p>The second argument mistakes an effect for a cause. Consumers may skip contracts precisely because they know the documents will be impenetrable. When terms are short and clearly arranged, at least some readers check the provisions that matter most to them, such as fees, cancellation rights and automatic renewals. And readership by individual consumers is not the only benefit. Clear contracts are easier for consumer advocates and journalists to compare, and when a company’s unfavourable terms can be understood at a glance, competitors have a reason to advertise better ones.</p>
<p>None of this requires abandoning the principle that a person is bound by what they sign. It requires only that the law take seriously the condition that makes the principle fair: that the terms could, with reasonable effort, actually have been understood.</p>` },
  items: [
    it('lsat-rdi-301', 3, 'detail', 'According to the passage, defenders of traditional drafting argue that',
      ['legal terms have settled meanings established by court decisions', 'consumers read contracts carefully before signing', 'plain-language contracts are cheaper to write', 'consumer contracts are usually short', 'courts refuse to enforce contracts no one has read'],
      '<p>Paragraph 2 gives two arguments; {A} is the first. {B} contradicts their second argument, which assumes consumers do not read.</p>'),
    it('lsat-rdi-302', 3, 'detail', 'The passage cites the experience of jurisdictions that require plain-language contracts as evidence that',
      ['plain language has not led to more litigation', 'consumers now read every contract in full', 'legal terms are never needed', 'companies have stopped using automatic renewals', 'courts prefer traditional drafting'],
      '<p>Paragraph 3: they "have not reported any increase in litigation as a result", answering the worry that plain words cause more disputes. {A}.</p>'),
    it('lsat-rdi-303', 4, 'inference', 'In saying that the second argument "mistakes an effect for a cause," the author means that',
      ['consumers’ failure to read contracts may result from the contracts being impenetrable rather than being a fixed fact that makes style irrelevant', 'courts have caused consumers to stop reading', 'plain language causes consumers to stop reading', 'consumers who read contracts cause companies to change them', 'the cause of long contracts is that consumers demand them'],
      '<p>Defenders treat non-reading as a given; the author says people skip contracts "precisely because they know the documents will be impenetrable". The style partly causes the non-reading. {A}.</p>'),
    it('lsat-rdi-304', 4, 'inference', 'The author would most likely agree with which one of the following?',
      ['Clear contract terms can benefit consumers even when most individual consumers do not read them.', 'Technical legal terms should never appear in consumer contracts.', 'People should not be bound by contracts they have not read.', 'Pairs of near-synonyms make contracts more precise.', 'Journalists are more careful readers than consumers.'],
      '<p>Paragraph 4: advocates, journalists and competitors benefit from clear terms. {A}. {B} contradicts "a plain-language contract can use it and explain it"; {C} contradicts the last paragraph.</p>'),
    it('lsat-rdi-305', 5, 'function', 'The final paragraph functions primarily to',
      ['clarify that the author’s proposal keeps the rule that signers are bound, while insisting on the condition that makes that rule fair', 'introduce a new objection to plain-language contracts', 'summarise the defenders’ position', 'argue that consumer contracts should be abolished', 'give a further example of a confusing contract'],
      '<p>"None of this requires abandoning the principle ... It requires only that the law take seriously the condition that makes the principle fair." {A}.</p>'),
    it('lsat-rdi-306', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the author’s response to the second argument?',
      ['When a lender shortened its contract and moved fees to the first page, the share of customers who looked at the fee section rose markedly.', 'Most consumer contracts are written by lawyers.', 'Some consumers prefer contracts that use legal vocabulary.', 'Courts in many jurisdictions apply the same rules to all contracts.', 'Long contracts take more time to print.'],
      '<p>The author claims clearer terms lead at least some readers to check what matters. {A} shows exactly that effect.</p>'),
  ],
};
})();

// ---- di-guild-marks ----
export const di_guild_marks = (() => {
// LSAT RC passage (history): craft guilds and marks of quality. Original, written for fibub.
const it = rc('p4');
return {
  group: 'p4',
  passage: { title: 'Passage: what medieval guilds were really for', passage: `<p>Craft guilds, the associations of master artisans that regulated trades such as weaving, metalworking and baking in many medieval and early modern European towns, have long had a poor reputation among economists. In the classic account, guilds were cartels. By limiting the number of masters, fixing prices and forbidding outsiders to practise the trade, they raised their members’ incomes at the expense of customers and of the many workers kept out. Their eventual abolition, on this account, freed markets that had been held back for centuries.</p>
<p>A number of historians have argued that this picture leaves out what guilds did for buyers. In a world without brand names, standardised measures or reliable courts, a customer buying cloth or silver faced a serious problem: it was hard to tell good work from bad before purchase, and costly to seek a remedy afterwards. Guilds addressed this by inspecting goods and stamping approved items with a mark, by enforcing rules on materials, such as the proportion of pure metal in silverware, and by punishing members whose work fell short. A buyer from a distant town who saw the mark of a respected guild could trust the goods without knowing the maker. On this view, guilds lowered the cost of trust and so made trade possible that would otherwise not have occurred.</p>
<p>The two accounts need not exclude each other, and the most careful recent work treats them as describing different sides of the same institution. The same powers that let a guild guarantee quality, the power to inspect and to exclude, also let it restrict entry and keep prices high. Which side predominated seems to have depended on circumstances. Where a town’s goods were sold mainly to distant buyers, a guild’s reputation was its members’ most valuable asset, and quality rules were enforced strictly. Where guilds served a captive local market, the evidence of price fixing and exclusion is stronger.</p>
<p>The question matters beyond economic history. Modern professions, from medicine to law, also combine licensing that protects the public with barriers to entry that protect members, and debates about them often repeat the old disagreement. The history of guilds suggests that asking whether such bodies are good or bad is less useful than asking under what conditions their protective function outweighs their restrictive one.</p>` },
  items: [
    it('lsat-rdi-401', 3, 'detail', 'According to the passage, the classic account holds that guilds',
      ['raised members’ incomes at the expense of customers and excluded workers', 'protected buyers from poor-quality goods', 'were abolished because they failed to inspect goods', 'served only distant buyers', 'were the origin of modern brand names'],
      '<p>Paragraph 1 gives the "cartel" account: {A}. {B} is the historians’ alternative view.</p>'),
    it('lsat-rdi-402', 3, 'detail', 'The passage mentions the proportion of pure metal in silverware as an example of',
      ['a rule about materials that a guild enforced', 'a price that guilds fixed', 'a reason guilds were abolished', 'a mark stamped on approved goods', 'a modern licensing requirement'],
      '<p>"by enforcing rules on materials, such as the proportion of pure metal in silverware". {A}.</p>'),
    it('lsat-rdi-403', 4, 'inference', 'It can be inferred from the passage that a guild selling mainly to distant buyers would be likely to',
      ['enforce its quality rules strictly to protect its reputation', 'show the strongest evidence of price fixing', 'have no mark of approval', 'allow anyone to join', 'stop inspecting goods'],
      '<p>Paragraph 3: where goods went to distant buyers, reputation was "most valuable" and "quality rules were enforced strictly". {A}. {B} matches captive local markets.</p>'),
    it('lsat-rdi-404', 4, 'inference', 'Which one of the following best expresses the point of the claim that the same powers let a guild both guarantee quality and restrict entry?',
      ['The protective and restrictive sides of guilds came from one set of powers, so the two accounts describe one institution.', 'Guilds always used their powers in the same way.', 'Inspection was unrelated to the power to exclude.', 'The classic account is simply false.', 'Guilds had no power to keep prices high.'],
      '<p>The paragraph says the accounts describe "different sides of the same institution" because inspection and exclusion powers serve both ends. {A}. {D} is too strong.</p>'),
    it('lsat-rdi-405', 5, 'application', 'The author would most likely recommend that a debate about a modern licensing body focus on',
      ['the conditions under which its protection of the public outweighs its restriction of entry', 'whether the body is good or bad in general', 'how many members it has', 'whether it existed in the Middle Ages', 'how it marks approved products'],
      '<p>Last sentence: asking good or bad "is less useful than asking under what conditions their protective function outweighs their restrictive one." {A}; {B} is what the author calls less useful.</p>'),
    it('lsat-rdi-406', 5, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A traditional view is stated, an alternative view is presented, the two are reconciled, and the lesson is applied more broadly.', 'Two views are presented and the second is shown to be false.', 'A history is told in chronological order and ends with the abolition of guilds.', 'A modern problem is described and solved by a historical example.', 'A theory is proposed and then tested against statistical data.'],
      '<p>P1 cartel view; P2 trust view; P3 reconciliation; P4 application to modern professions. {A}.</p>'),
  ],
};
})();

// ---- di-lichen-symbiosis ----
export const di_lichen_symbiosis = (() => {
// LSAT RC passage (natural science): lichens as a two-partner or three-partner organism. Original, written for fibub.
const it = rc('p5');
return {
  group: 'p5',
  passage: { title: 'Passage: what is a lichen?', passage: `<p>The crusty grey-green patches on rocks and tree trunks that most people call moss are usually lichens, and for over a century the standard account of them has been simple. A lichen, according to this account, is a partnership between a fungus and a photosynthetic partner, either a green alga or a kind of bacterium. The partner makes sugars from sunlight; the fungus supplies a protective body, holds water and anchors the whole to its surface. Each partner does poorly alone, and together they live in places where neither could survive, such as bare rock in the cold.</p>
<p>The partnership was among the first symbiotic relationships described by biologists, and it shaped how they thought about cooperation among species. But the simple two-partner account has recently been complicated by the discovery of a third inhabitant. Researchers examining lichens from the forests of western North America found that many contained a second kind of fungus, a yeast, embedded in the outer layer of the body. Its presence was missed for many decades for a plain reason: the standard methods for studying lichens grew the main fungus in a laboratory dish, and yeast living in the tissue did not grow under the same conditions. Only when scientists compared the genetic material of the whole lichen with that of the cultured fungus did the extra organism appear.</p>
<p>The finding was not an isolated curiosity: when the same comparison was repeated on lichens from other continents, the yeast turned up in dozens of species, which suggested that earlier surveys had been systematically blind to it rather than unlucky. The yeast’s role remains uncertain. One group of researchers suggested that it produces chemicals that deter grazing animals and may help the lichen fend off competing microbes. Other evidence is less clear; the yeast appears in some lichen species but not in others that grow side by side, which would be surprising if it were essential to survival. It is also possible that the yeast is simply a hitchhiker that benefits from the lichen without affecting it.</p>
<p>These uncertainties have a lesson beyond lichens. Biologists have long defined organisms by what can be cultured and observed in isolation, and the lichen case shows that this habit can hide members of a community that cannot be separated from their neighbours. If a yeast has gone unnoticed in one of the most intensively studied symbioses, it is reasonable to ask how many partners in other associations, such as those in soil or the human gut, remain unrecorded. The question does not undermine earlier work, much of which described the main partners correctly. It does suggest that descriptions of two-party partnerships may be better treated as first approximations than as complete accounts.</p>` },
  items: [
    it('lsat-rdi-501', 2, 'detail', 'According to the passage, the yeast in lichens was overlooked for decades because',
      ['it did not grow in the laboratory conditions used to culture the main fungus', 'it is too large to see under a microscope', 'it lives only in tropical forests', 'earlier scientists were not interested in lichens', 'it appears only in the lichen’s roots'],
      '<p>Paragraph 2: yeast "did not grow under the same conditions" as the cultured fungus. {A}.</p>'),
    it('lsat-rdi-502', 3, 'inference', 'The passage most strongly supports which one of the following?',
      ['Comparing the genetic material of a whole lichen with that of a cultured fungus can reveal organisms that culturing alone misses.', 'The yeast is essential to every lichen’s survival.', 'Moss and lichen are the same kind of organism.', 'The earlier two-partner account has been shown to be completely wrong.', 'The yeast deters grazing animals in all lichens.'],
      '<p>That is how the extra organism was found. {A}. {B} is contradicted by its absence from some lichens, {D} by the closing sentences, and {E} overstates a suggestion.</p>'),
    it('lsat-rdi-503', 3, 'function', 'The author mentions that the yeast appears in some lichen species but not in others growing beside them in order to',
      ['give a reason to doubt that the yeast is essential to lichen survival', 'prove the yeast is a hitchhiker', 'argue that lichens are not symbiotic', 'show that the yeast produces useful chemicals', 'compare lichens with moss'],
      '<p>The text says this "would be surprising if it were essential". {A}. It does not prove {B}, which is only offered as "possible".</p>'),
    it('lsat-rdi-504', 4, 'inference', 'Based on the passage, which one of the following is most likely true of methods that rely on growing organisms in isolation?',
      ['They can miss members of a community that depend on their neighbours to live.', 'They have never produced reliable results.', 'They detect every organism in a sample.', 'They are used only for lichens.', 'They have been abandoned by biologists.'],
      '<p>The final paragraph: the habit "can hide members of a community that cannot be separated from their neighbours". {A}. {B} overstates; the author says earlier work "described the main partners correctly".</p>'),
    it('lsat-rdi-505', 4, 'application', 'The author’s reasoning in the last paragraph would be most analogous to which one of the following?',
      ['A census taker who counts only people with fixed addresses concludes that a town’s population is larger than counted, since some residents may live without addresses.', 'A baker who finds a stale loaf concludes all bread is stale.', 'A teacher who fails one student concludes the whole class has failed.', 'A mapmaker who draws a coast concludes the sea is shallow.', 'A traveller who sees rain concludes it rains every day.'],
      '<p>The author reasons that a method that sees only some members of a group suggests that others may be unrecorded. {A} matches. The others generalise from a single case.</p>'),
    it('lsat-rdi-506', 5, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['The discovery of a third lichen partner suggests that descriptions of two-partner symbioses may be incomplete.', 'Lichens are simply moss with a fungus attached.', 'The yeast in lichens defends them against grazing animals.', 'Laboratory culture is the best way to study symbiosis.', 'All symbioses involve three partners.'],
      '<p>The passage moves from the simple account to the third partner and then to the wider lesson. {A}. {C} is only one suggestion; {E} overgeneralises.</p>'),
  ],
};
})();

// ---- di-trade-secrets ----
export const di_trade_secrets = (() => {
// LSAT RC passage (law): trade secrets versus employee mobility. Original, written for fibub.
const it = rc('p6');
return {
  group: 'p6',
  passage: { title: 'Passage: knowledge in the head', passage: `<p>A company that develops a manufacturing process, a customer list or a formula can protect it in two ways. It can apply for a patent, which grants a temporary monopoly in return for public disclosure of the invention, or it can keep the information confidential. The law protects the second route through the rules of trade secrecy. A trade secret has no fixed term: it lasts as long as the information stays secret and reasonable steps are taken to keep it so. If a rival obtains it through theft, bribery or breach of a promise of confidence, the owner may seek damages or an order forbidding its use.</p>
<p>Trade secrecy has always had an uneasy relationship with the freedom of employees to change jobs. A worker who spends a decade at a firm inevitably learns things about its methods, and may carry them to a competitor. Courts generally distinguish between specific confidential information, which the worker may not take, and general skill and experience, which the worker owns. A chemist may not photocopy a secret recipe, but may use the techniques learned in earlier employment for a new employer. The line is easy to state and hard to apply, since much of what makes an employee valuable is a blend of both kinds of knowledge.</p>
<p>Some firms try to settle the matter by contract, requiring employees to agree not to work for a competitor for a period after leaving. Courts in many jurisdictions enforce such clauses only when they are narrow in scope and duration, and some refuse to enforce them at all. A different tool, used in a few places, is the doctrine of "inevitable disclosure", under which an employer may block a departing worker from taking a competing job if the new post would make it practically impossible not to use the old employer’s secrets. Critics call this doctrine a non-compete clause that the employee never signed.</p>
<p>Defenders of the doctrine reply that without it a worker could join a rival the day after learning a firm’s plans, and that the employer would be left with a right it could never practically enforce. The economics of the debate are not one-sided. Strong protection of secrets encourages firms to invest in research they could not otherwise protect, but weak protection of mobility may slow the spread of knowledge that a region’s businesses depend on. Studies of technology clusters have sometimes found that places where workers move freely between firms develop faster than places where mobility is restrained, although such studies cannot rule out other differences between the places compared. What the law can reasonably do is hold both goals in view, protecting information that was truly confidential while leaving the worker free to use the skill and judgment that no contract and no secret can fully separate from the person.</p>` },
  items: [
    it('lsat-rdi-601', 2, 'detail', 'According to the passage, a trade secret differs from a patent in that a trade secret',
      ['can last indefinitely as long as it stays secret and is reasonably protected', 'requires public disclosure of the invention', 'grants a monopoly for a fixed number of years', 'can be obtained only by theft', 'is protected only by contract'],
      '<p>Paragraph 1: "no fixed term". {A}. Disclosure and fixed term belong to patents.</p>'),
    it('lsat-rdi-602', 3, 'inference', 'It can be inferred from the passage that a court applying the distinction described in the second paragraph would most likely permit which one of the following?',
      ['A departing chemist using techniques learned in a previous job at a new employer', 'A departing chemist copying a secret recipe for a new employer', 'A departing salesperson taking a confidential customer list', 'A worker selling a formula to a rival', 'A worker bribing a colleague for a process'],
      '<p>The passage says the chemist "may use the techniques learned in earlier employment". {A}. The rest involve specific confidential information.</p>'),
    it('lsat-rdi-603', 4, 'function', 'The passage mentions the doctrine of inevitable disclosure primarily in order to',
      ['illustrate an approach to protecting secrets that critics see as restricting employees without their agreement', 'show that non-compete clauses are always enforced', 'argue that patents are better than trade secrets', 'prove that courts reject all restrictions on mobility', 'explain how a patent is granted'],
      '<p>Critics call it "a non-compete clause that the employee never signed". {A}.</p>'),
    it('lsat-rdi-604', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['The line between confidential information and general skill is harder to apply than to state.', 'Employees cannot be bound by any contract after leaving a job.', 'Studies have proven that free worker movement causes regional growth.', 'Every court enforces non-compete clauses regardless of scope.', 'A trade secret is protected even after it becomes public.'],
      '<p>Paragraph 2: "The line is easy to state and hard to apply." {A}. {C} overstates, since the studies "cannot rule out other differences".</p>'),
    it('lsat-rdi-605', 3, 'author’s view', 'The author’s concluding recommendation is that the law should',
      ['protect truly confidential information while leaving workers free to use their skill and judgment', 'abolish trade secrecy', 'forbid employees from ever changing jobs', 'give patents longer terms', 'ignore the interests of employers'],
      '<p>The last sentence says the law should "hold both goals in view". {A}.</p>'),
    it('lsat-rdi-606', 5, 'application', 'Which one of the following situations is most analogous to the “general skill and experience” category described in paragraph 2?',
      ['A baker who leaves a bakery and uses her knowledge of how dough behaves at her new bakery', 'A baker who leaves with a handwritten copy of her employer’s secret recipe book', 'A baker who sells her old employer’s supplier list to a rival', 'A baker who bribes a former colleague for a recipe', 'A baker who steals a machine'],
      '<p>General skill, such as understanding dough, belongs to the worker. {A}. Each other option involves taking specific confidential material or property.</p>'),
  ],
};
})();

// ---- di-tree-rings-volcanoes ----
export const di_tree_rings_volcanoes = (() => {
// LSAT RC passage (natural science): tree rings and volcanic eruptions. Original, written for fibub.
const it = rc('p7');
return {
  group: 'p7',
  passage: { title: 'Passage: frost rings and the dating of eruptions', passage: `<p>A tree adds a ring of new wood each growing season, and the width of the ring records how favourable the season was. In most places warm, wet summers produce wide rings and cold or dry ones narrow rings. Because the pattern of wide and narrow rings is shared by trees of the same species growing in the same region, a sample of old timber can be matched against a living tree and its exact year of growth fixed. This technique, dendrochronology, can date a wooden beam to the single year in which the tree was felled, and has been used to date buildings, ships and archaeological sites.</p>
<p>Rings can also reveal events beyond ordinary weather. Large volcanic eruptions throw sulphur compounds into the upper atmosphere, where they form a thin veil of particles that reflects sunlight and can cool the whole hemisphere for a year or two. In trees at high latitudes or high altitudes, where summer temperatures barely allow growth, such a cooling may cause a distinctive ring: one that is unusually narrow or marked by cells damaged by an early frost. Researchers have long suspected that a particular frost ring appearing in trees on several continents in the same year marks the same volcanic event, and they have used the year of such rings to propose dates for eruptions that were otherwise known only from vague historical accounts.</p>
<p>The method does not give certainty. A frost ring can have an ordinary cause, such as a freak spring cold snap that damaged only the trees in one valley, and so a single tree or a single site cannot establish that a volcano erupted. Researchers therefore look for the same ring in many trees, from sites far apart, and compare the rings with sulphate traces in polar ice cores. When tree-ring and ice-core evidence agree on the year, confidence is high; when they differ by a year or two, the discrepancy is itself a puzzle, because ice-core dating is more uncertain the further back one goes. A number of eruptions once assigned to particular years have been moved in this way.</p>
<p>The results matter beyond volcanology. Several historians have noted that the failed harvests and famines of certain years coincide with the cooling that the rings record, and have asked whether the political upheavals of those years owe something to unrecognised eruptions. Such links are suggestive, but historians are careful to add that a poor harvest is rarely the sole cause of any upheaval, and that a cold year may strike societies already weakened by war or debt. The rings show that the climate cooled; they do not say what people did in response. That question must be answered, if at all, from letters, accounts and other records of the time, which is why the historians and the tree-ring scientists need each other.</p>` },
  items: [
    it('lsat-rdi-701', 2, 'detail', 'According to the passage, dendrochronology can be used to',
      ['fix the exact year in which the tree that provided a wooden beam was felled', 'predict when the next large eruption will occur', 'measure the sulphur content of the upper atmosphere directly', 'show that famines are caused by volcanic eruptions', 'replace ice-core dating entirely'],
      '<p>Paragraph 1: it "can date a wooden beam to the single year in which the tree was felled". {A}. The other options claim more than the passage allows.</p>'),
    it('lsat-rdi-702', 3, 'detail', 'According to the passage, why can a frost ring in a single tree not establish that a volcano erupted?',
      ['A frost ring may have an ordinary cause, such as a local cold snap.', 'Frost rings are produced only by volcanic activity.', 'Trees rarely grow at high altitude.', 'Ice cores contain no sulphate evidence.', 'Rings cannot be matched between trees.'],
      '<p>Paragraph 3 gives the "freak spring cold snap" that damaged trees in one valley. {A}.</p>'),
    it('lsat-rdi-703', 3, 'inference', 'The passage most strongly supports which one of the following?',
      ['Agreement between tree-ring and ice-core dates raises confidence in the dating of an eruption.', 'Ice-core dating becomes more precise the further back it goes.', 'Every volcanic eruption produces a frost ring.', 'Trees at low altitudes are the best recorders of eruptions.', 'Historical accounts of eruptions are generally exact.'],
      '<p>Paragraph 3: "When tree-ring and ice-core evidence agree on the year, confidence is high." {A}. {B} reverses the statement that ice-core dating is more uncertain further back.</p>'),
    it('lsat-rdi-704', 4, 'inference', 'It can be inferred from the passage that an eruption that cooled a hemisphere would be most likely to leave a frost ring in',
      ['trees growing near the limit of where summer warmth allows growth', 'trees in warm lowland valleys', 'timber that has been removed from living trees', 'trees that grow only in the southern hemisphere', 'trees that are too young to produce rings'],
      '<p>Paragraph 2: such cooling matters "in trees at high latitudes or high altitudes, where summer temperatures barely allow growth". {A}.</p>'),
    it('lsat-rdi-705', 4, 'detail', 'Which one of the following does the passage mention as a reason historians are cautious about linking eruptions to political upheavals?',
      ['A poor harvest is seldom the sole cause of upheaval, and a cold year may strike societies already weakened.', 'Historians cannot read tree rings.', 'Famines occurred only in years without eruptions.', 'Eruptions never cause cooling.', 'Tree rings record the actions of governments.'],
      '<p>Paragraph 4 says exactly this. {A}. The final sentence adds that the rings do not say how people responded.</p>'),
    it('lsat-rdi-706', 4, 'inference', 'Which one of the following can most reasonably be inferred from the passage about a case in which tree rings and ice cores point to dates two years apart?',
      ['The mismatch may be explained by uncertainty in the ice-core dating, and so it calls for further study.', 'The tree-ring date must be wrong.', 'No eruption took place.', 'The ice core was contaminated.', 'The eruption was too small to leave a frost ring.'],
      '<p>The passage says discrepancies are "a puzzle" because ice-core dating is more uncertain further back, and that some dates "have been moved". {A}. {B} assumes which source is correct without basis.</p>', 'Assuming one source is automatically right.'),
    it('lsat-rdi-707', 5, 'inference', 'The author would most likely agree with which one of the following statements about the cooling recorded by the rings and the upheavals of a particular year?',
      ['The rings establish that the climate cooled, but further evidence is needed to show how the cooling affected events.', 'The cooling proves that the upheavals were caused by eruptions.', 'The rings show how people responded to the cooling.', 'The cooling had no effect on harvests.', 'The upheavals must have occurred in years without cooling.'],
      '<p>"The rings show that the climate cooled; they do not say what people did in response." {A}. {B} is the overreach the historians avoid.</p>'),
  ],
};
})();

// ---- di-railway-time ----
export const di_railway_time = (() => {
// LSAT RC passage (social science): standard time and railways. Original, written for fibub.
const it = rc('p8');
return {
  group: 'p8',
  passage: { title: 'Passage: when every town kept its own time', passage: `<p>Until the middle of the nineteenth century, a town’s time was what its own clock said, and its clock was usually set by the sun. Noon was the moment when the sun stood highest over that particular place, so that towns a few dozen kilometres apart east and west of one another differed by a few minutes. For merchants and farmers who rarely travelled beyond the next market, the difference did not matter. A traveller who crossed a continent, however, could see his watch disagree with the local clock at every stop, and no one regarded this as a scandal.</p>
<p>The railways changed this. A train moving quickly between towns each with its own time posed a puzzle for those who printed timetables. A train that left one station at noon by local time arrived at the next station at an hour that depended on whose clock was consulted. Early companies solved the problem by running their lines on the time of their headquarters, and passengers who needed the train had to carry a second watch or add and subtract minutes. The confusion was worse where several companies met at a junction, each posting its own time on the platform, and a missed connection might result from nothing more than a disagreement of clocks.</p>
<p>The remedy was to agree on a standard. In Britain the railways adopted a single national time for their timetables in the 1840s, and most towns followed in the years after, though a few resisted because they regarded the sun as the proper authority. In North America, where the distances were far greater, the railways introduced time zones in 1883, dividing the continent into four bands within each of which all clocks would show the same hour. Governments caught up only later: the zones had no legal force until years after the companies had put them into use.</p>
<p>It is tempting to tell this as a story of technology forcing a rational order on a disorganised world, but the historical record is more complicated. Many people opposed standard time not out of ignorance but because it seemed to hand control of a community’s day to distant companies. Some city councils at first refused to alter their clocks, and a number of local newspapers printed both times side by side for several years. Eventually the convenience of a single clock outweighed these objections, but it did so gradually, as more people had to rely on the trains. Standard time spread not because it was imposed from above but because each step made the next more necessary. By the time governments passed laws on standard time, the habit of living by it had in many places already formed.</p>` },
  items: [
    it('lsat-rdi-711', 2, 'detail', 'According to the passage, before the railways, towns a few dozen kilometres apart east and west of each other',
      ['had clocks that differed by a few minutes because noon came at different moments', 'shared a single national time', 'had no clocks', 'ran their clocks on the time of a railway company', 'observed time zones of four bands'],
      '<p>Paragraph 1: noon was when the sun stood highest over that place, so nearby towns "differed by a few minutes". {A}.</p>'),
    it('lsat-rdi-712', 3, 'detail', 'According to the passage, early railway companies initially responded to the problem of differing local times by',
      ['running their lines on the time of their own headquarters', 'adopting time zones for the whole continent', 'asking governments to pass laws', 'posting several local times on every platform', 'refusing to print timetables'],
      '<p>Paragraph 2: "Early companies solved the problem by running their lines on the time of their headquarters." {A}. {D} describes the junction confusion, which arose from this approach.</p>'),
    it('lsat-rdi-713', 3, 'inference', 'The passage most strongly suggests that, in North America, time zones',
      ['were put into use by the railways before governments made them law', 'were first established by national governments', 'were opposed by the railway companies', 'were unnecessary because distances were short', 'replaced the sun as the basis of the day entirely overnight'],
      '<p>Paragraph 3: the zones "had no legal force until years after the companies had put them into use". {A}.</p>'),
    it('lsat-rdi-714', 4, 'inference', 'It can be inferred from the passage that a traveller before the railways who found his watch disagreeing with local clocks would most likely',
      ['not have regarded the disagreement as a serious problem', 'have complained to the government', 'have missed trains at every stop', 'have been surprised that clocks differed', 'have carried a watch set to headquarters time'],
      '<p>Paragraph 1 ends: "no one regarded this as a scandal". {A}. Trains had not yet created the need for agreement.</p>'),
    it('lsat-rdi-715', 4, 'inference', 'Which one of the following can be inferred from the passage about those who opposed standard time?',
      ['Some opposed it because it seemed to give distant companies control over the community’s day.', 'They were all ignorant of how clocks work.', 'They never changed their clocks.', 'They preferred the railways to local time.', 'They were mostly railway managers.'],
      '<p>Paragraph 4: opposition was "not out of ignorance but because it seemed to hand control ... to distant companies". {A}. {C} is wrong: even those resisting eventually adapted.</p>'),
    it('lsat-rdi-716', 4, 'detail', 'According to the passage, standard time ultimately spread because',
      ['each step towards it made the next more necessary as more people relied on trains', 'governments forced every town to change its clocks at once', 'people lost interest in the sun', 'newspapers stopped printing local times', 'merchants and farmers began to travel less'],
      '<p>The last sentence: "Standard time spread not because it was imposed from above but because each step made the next more necessary." {A}.</p>'),
    it('lsat-rdi-717', 5, 'inference', 'The author would most likely agree that the story of standard time',
      ['cannot be told simply as technology imposing order on a disorganised world', 'proves that technology always meets resistance', 'shows that governments led the change', 'shows that sun-based time was inaccurate', 'demonstrates that opposition to change is always irrational'],
      '<p>"The historical record is more complicated." {A}. {E} contradicts the observation that opponents had reasons; {C} contradicts paragraph 3.</p>'),
  ],
};
})();

// ---- di-termite-mounds ----
export const di_termite_mounds = (() => {
// LSAT RC passage (natural science): how termite mounds manage air. Original, written for fibub.
const it = rc('p10');
return {
  group: 'p10',
  passage: { title: 'Passage: the breathing mound', passage: `<p>In the dry grasslands of southern Africa, colonies of fungus-growing termites build mounds that rise several metres above the ground. For decades such structures were presented in textbooks as examples of natural air conditioning. According to the popular account, the mound is a kind of chimney: warm air from the nest at the centre rises through a central shaft, escapes at the top, and is replaced by cool air drawn in through small openings at the base. The termites, on this view, maintain a steady temperature for the fungus they cultivate, which grows only within a narrow range.</p>
<p>The account is attractive, but careful measurement has shown it to be incomplete. When researchers inserted sensors into mounds and measured the airflow over several days, they found that the air did not move steadily in one direction. Instead it moved in and out of the mound in a daily cycle, flowing one way in the cool of the morning and the opposite way in the heat of the afternoon. During each reversal the air within the mound mixed with fresh air from outside. The mound’s outer walls proved to be porous, with a network of fine channels through which gases could pass in either direction, so that the structure behaved less like a chimney than like a lung.</p>
<p>The purpose of this circulation appears to be less the control of temperature than the removal of carbon dioxide. A colony of a million termites and the fungus they cultivate release large amounts of the gas, and in a sealed chamber its concentration would soon become harmful. The measurements showed that the concentration in the nest remained low only so long as the cycle of daily airflow continued. The cooling effect may be a side benefit, and in fact the temperature inside the mound was found to rise and fall with the seasons more than the chimney model would predict.</p>
<p>Two further findings point to the importance of the structure. When portions of the outer wall were experimentally sealed with plaster, the gas concentration in the nest rose, and the termites responded within days by opening new channels. This suggests that the animals monitor conditions and repair the walls as needed. Second, the mounds are not built to a single plan. Their shape varies with the soil and climate, and some are tall and thin while others are broad, though all appear to preserve the same internal conditions. The termites seem to follow not a blueprint but simple local rules, such as adding material where the air is stale, and from these emerge structures whose function no individual insect could understand.</p>
<p>The termite mound is thus a useful warning against explanations that are too neat. The chimney account is easy to remember and is not wholly wrong, since heat does drive some of the flow. But the real mechanism is subtler, and it was discovered only because someone was willing to measure the airflow rather than assume it.</p>` },
  items: [
    it('lsat-rdi-801', 2, 'detail', 'According to the passage, the popular account describes the mound as',
      ['a chimney in which warm air rises through a central shaft and cool air enters at the base', 'a sealed chamber with no airflow', 'a pump driven by the termites’ legs', 'a lung with porous outer walls', 'a heater that raises the temperature of the soil'],
      '<p>Paragraph 1. {A}. {D} is the author’s later description of the measured behaviour.</p>'),
    it('lsat-rdi-802', 2, 'detail', 'According to the passage, the airflow in the mound',
      ['reverses direction in a daily cycle', 'moves steadily upward at all hours', 'stops during the heat of the day', 'flows only through the central shaft', 'moves only at night'],
      '<p>Paragraph 2: "flowing one way in the cool of the morning and the opposite way in the heat of the afternoon". {A}.</p>'),
    it('lsat-rdi-803', 3, 'inference', 'The passage most strongly suggests that the removal of carbon dioxide is',
      ['more important to the colony than the control of temperature', 'impossible without a central shaft', 'unnecessary for the fungus', 'a function the popular account explained correctly', 'less important than keeping the mound dry'],
      '<p>Paragraph 3: the purpose appears to be "less the control of temperature than the removal of carbon dioxide". {A}. {D} is wrong because the popular account stressed temperature.</p>'),
    it('lsat-rdi-804', 3, 'inference', 'The experiment in which parts of the wall were sealed with plaster most strongly supports which one of the following?',
      ['The termites respond to changes in the conditions inside the mound.', 'Termites cannot build new channels.', 'Plaster is harmful to the fungus.', 'Carbon dioxide has no effect on the colony.', 'The mound requires a central shaft to function.'],
      '<p>Gas rose after sealing, and the termites opened new channels within days. {A}.</p>'),
    it('lsat-rdi-805', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['The termites build mounds of different shapes that nevertheless maintain similar internal conditions.', 'Each termite understands the plan of the mound.', 'All mounds in the same region have the same shape.', 'Temperature inside the mound is always constant.', 'Termites build mounds only in sandy soil.'],
      '<p>Paragraph 4: shape varies "though all appear to preserve the same internal conditions". {A}. {D} contradicts paragraph 3, where temperature varies with the seasons.</p>', 'Assuming the temperature is constant because the fungus needs a narrow range.'),
    it('lsat-rdi-806', 4, 'inference', 'It can be inferred from the passage that the chimney account is',
      ['partly right, since heat does drive some of the flow', 'entirely wrong', 'proved correct by the measurements', 'unrelated to temperature', 'based on measurements of daily airflow'],
      '<p>The last paragraph says it "is not wholly wrong, since heat does drive some of the flow". {A}. The account was assumed, not measured ({E} is wrong).</p>'),
    it('lsat-rdi-807', 5, 'inference', 'The author’s statement that the termites follow "simple local rules" most strongly suggests that',
      ['a complex structure can arise without any individual insect understanding its function', 'termites communicate by writing', 'the mounds are all identical', 'termites cannot adapt to soil differences', 'a central plan is essential for the mound to work'],
      '<p>"From these emerge structures whose function no individual insect could understand." {A}. {C} contradicts the variation in shape.</p>'),
  ],
};
})();

// ---- di-maritime-salvage ----
export const di_maritime_salvage = (() => {
// LSAT RC passage (law): the law of salvage at sea. Original, written for fibub.
const it = rc('p11');
return {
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
})();

// ---- di-tuning-temperament ----
export const di_tuning_temperament = (() => {
// LSAT RC passage (humanities): tuning systems for keyboards. Original, written for fibub.
const it = rc('p12');
return {
  group: 'p12',
  passage: { title: 'Passage: the problem of the keyboard', passage: `<p>A stringed instrument that can bend a note, such as a violin, can play in tune in any key, because the player’s ear places each pitch exactly. A keyboard cannot. Once its strings or pipes are tuned, each key sounds a single fixed pitch, and a tuner must decide in advance which pitches to provide. This would be easy if music were built from perfectly pure intervals, but it is not. The mathematics of sound contains a stubborn mismatch: if one tunes a series of twelve pure fifths, the result is a note slightly higher than the one reached by climbing seven octaves. The gap, called the comma, is small but audible, and no arrangement of twelve fixed notes can remove it without compromise.</p>
<p>For centuries, keyboard makers and theorists tried different compromises. In the system known as meantone, the major thirds were tuned to be pure and the small error was thrown onto a few fifths, so that chords in the common keys sounded sweet and chords in remote keys sounded harsh. Composers working in this system learned to treat each key as having its own colour: a piece in a key whose chords were close to pure sounded serene, while one in a distant key might be intentionally rough. The system rewarded composers who stayed near home and penalised those who wandered.</p>
<p>As music grew more adventurous, moving freely among keys, the limits of meantone became a nuisance. Other systems spread the error more evenly, so that every key was usable but each retained a slightly different character. Eventually the idea of equal temperament, in which each of the twelve fifths is made slightly narrow by the same amount and every semitone is identical, became standard. In equal temperament all keys are equally usable, and a piece may be moved up or down without altering its sound. The price is that no interval except the octave is perfectly pure, and thirds in particular sound a little restless to ears trained on older systems.</p>
<p>Musicians have since disputed whether the change was a loss. Advocates of historical tunings claim that the old systems gave the music a variety that equal temperament flattened, and that the sound of baroque and earlier works is best heard on instruments tuned as their composers expected. Defenders of equal temperament reply that the variety is exaggerated, that most listeners cannot tell the difference, and that without a single standard the modern repertoire, with its rapid changes of key, would be impossible to play on one instrument.</p>
<p>What the dispute shows is that tuning is not a matter of finding the correct pitches but of choosing which imperfections to accept. Each system buys something and gives something up. The question for the musician is not which tuning is right in the abstract, but which suits the music being played.</p>` },
  items: [
    it('lsat-rdi-821', 2, 'detail', 'According to the passage, the "comma" is',
      ['the small gap between twelve pure fifths and seven octaves', 'a rest in a musical score', 'the name of a tuning system', 'the difference between two violins', 'an error caused by poor tuners'],
      '<p>Paragraph 1. {A}.</p>'),
    it('lsat-rdi-822', 2, 'detail', 'According to the passage, in the meantone system',
      ['the major thirds were pure and the error fell on a few fifths', 'all keys sounded the same', 'every interval except the octave was impure', 'chords in remote keys sounded the sweetest', 'the fifths were all pure'],
      '<p>Paragraph 2. {A}. {C} describes equal temperament.</p>'),
    it('lsat-rdi-823', 3, 'inference', 'The passage most strongly suggests that a composer writing for a keyboard in meantone tuning might',
      ['choose a distant key to produce a deliberately harsh effect', 'be unable to write in any key but one', 'be unaffected by the choice of key', 'avoid all chords', 'write only for the violin'],
      '<p>Paragraph 2: a piece in a distant key "might be intentionally rough". {A}.</p>'),
    it('lsat-rdi-824', 3, 'inference', 'It can be inferred from the passage that a violinist, unlike a keyboard player,',
      ['can adjust the pitch of a note while playing', 'must tune in equal temperament', 'cannot play in remote keys', 'is not affected by the comma at all', 'must choose a tuning system in advance'],
      '<p>Paragraph 1: the player’s ear places each pitch exactly. {A}. {D} overstates: the passage says only that the player can adjust.</p>'),
    it('lsat-rdi-825', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['Equal temperament made it possible to play in any key and to transpose without changing the sound, at the cost of purity in most intervals.', 'Equal temperament produces perfectly pure thirds.', 'Meantone was abandoned because it was inaccurate.', 'Historical tunings are universally preferred by modern audiences.', 'The comma disappears in equal temperament.'],
      '<p>Paragraph 3 states the benefit and the price. {A}. {E} is wrong because the error is spread out, not removed ("no arrangement ... can remove it").</p>', 'Thinking equal temperament cures the comma.'),
    it('lsat-rdi-826', 4, 'inference', 'The defenders of equal temperament, as described in the fourth paragraph, would most likely agree that',
      ['one standard tuning allows music that changes key rapidly to be played on one instrument', 'baroque music cannot be played at all', 'older tunings should be forbidden', 'listeners always prefer equal temperament', 'meantone has no historical interest'],
      '<p>They argue that without a single standard "the modern repertoire ... would be impossible to play on one instrument". {A}. The others overstate.</p>'),
    it('lsat-rdi-827', 5, 'author’s attitude', 'The last paragraph most strongly suggests that the author regards the dispute about tuning as',
      ['not resolvable by finding a single correct answer, since each system has trade-offs', 'proof that equal temperament is mistaken', 'a quarrel without any basis', 'a sign that musicians are unskilled', 'easily settled by measuring pitch'],
      '<p>"Tuning is not a matter of finding the correct pitches but of choosing which imperfections to accept." {A}.</p>'),
  ],
};
})();

// ---- di-bat-moths ----
export const di_bat_moths = (() => {
// LSAT RC passage (natural science): moths that answer bat sonar. Original, written for fibub.
const it = rc('p21');
return {
  group: 'p21',
  passage: { title: 'Passage: moths and the bats that hunt them', passage: `<p>Many bats find their prey by sending out pulses of high-pitched sound and listening for the echoes. For a night-flying moth, such pulses mean danger, and over millions of years several groups of moths have evolved ears tuned to the frequencies that bats use. A moth with working ears can hear a bat well before the bat can detect the moth, and it responds by dropping suddenly from the air or by looping in an unpredictable path. These defences are effective: in field experiments, moths with their ears blocked were caught far more often than moths with intact ears.</p>
<p>The race did not end there. Some bats have shifted to calls at frequencies that many moths cannot hear, and others hunt with calls so quiet that they are called whispering bats. A moth’s ears are of little use against a predator that approaches in near silence. Other moths have evolved in a different direction. Certain tiger moths, which taste unpleasant to bats, answer the bat’s pulses with trains of ultrasonic clicks produced by a pair of structures on the thorax. For a long time, researchers disagreed about what these clicks accomplish. One hypothesis held that they warn the bat that the moth is distasteful, a kind of acoustic equivalent of bright warning colours. Another held that the clicks jam the bat’s echolocation, by arriving at the moment the bat is judging the distance to its target and so confusing its estimate.</p>
<p>Experiments have shown that both effects occur, and that which one operates depends on the moth. In one study, bats that had never met tiger moths attacked clicking moths almost as often as silent ones, but after a bat had tasted one such moth, it avoided clicking moths for days. This is what a warning signal predicts. In another study, bats attacked moths that were palatable but able to click, and these bats were less accurate in their strikes when the clicks were present than when the moths’ click-producing structures had been removed, and this is what jamming predicts. There is nothing contradictory in these results: a click can be an honest warning in one species and a nuisance in another, and some species may do both.</p>
<p>The discovery has a wider significance. It shows that the evolution of defences is not a single story with one ending. A prey animal may protect itself by hearing early, by being hard to find, by being unpleasant to eat, or by interfering with the hunter’s senses, and different species of moth have arrived at different solutions to the same problem. Each solution, in turn, leaves pressure on the hunters, whose own senses and behaviour change in response. The result, observed over many seasons and across many regions, is less a ladder with a top rung than a long contest in which neither side permanently wins.</p>` },
  items: [
    it('lsat-rcd-901', 2, 'detail', 'According to the passage, moths that can hear bat calls typically respond by',
      ['dropping from the air or flying in an unpredictable path', 'making ultrasonic clicks at the bat', 'hiding in vegetation until dawn', 'flying toward the source of the sound', 'losing their ears in order to avoid detection'],
      '<p>Paragraph 1: moths "drop suddenly from the air or loop in an unpredictable path." {A}. Clicking ({B}) is a feature of some tiger moths in paragraph 2, not the response of moths with ears generally.</p>'),
    it('lsat-rcd-902', 3, 'detail', 'According to the passage, what was observed when bats that had never met tiger moths were exposed to clicking moths?',
      ['The bats attacked clicking moths almost as often as silent ones.', 'The bats avoided clicking moths from the start.', 'The bats attacked clicking moths less often than silent ones.', 'The bats were unable to detect clicking moths.', 'The bats attacked only clicking moths.'],
      '<p>Paragraph 3 says inexperienced bats attacked clicking moths "almost as often as silent ones." {A}. That is why avoidance only appeared after a bat had tasted one.</p>'),
    it('lsat-rcd-903', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['A click that works as a warning for one species of moth need not work in the same way for another species.', 'Jamming is the only function of moth clicks.', 'Whispering bats are unaffected by any moth defence.', 'Bats cannot learn from experience.', 'Moths without ears are never eaten by bats.'],
      '<p>The author says "a click can be an honest warning in one species and a nuisance in another." {A}. {B} contradicts the finding that warning also occurs; {C} goes beyond the passage, which says ears are of "little use" against them, not that all defences fail.</p>', 'Taking “of little use” as “no defence of any kind.”'),
    it('lsat-rcd-904', 3, 'function', 'The author describes the experiment with moths whose click-producing structures had been removed in order to',
      ['provide evidence that clicking can reduce the accuracy of a bat’s strikes', 'show that moths with intact ears are caught more often', 'prove that tiger moths taste unpleasant', 'demonstrate that bats learn to avoid clicks', 'argue that jamming and warning cannot both occur'],
      '<p>The comparison between clicking and click-less palatable moths isolates the effect of clicks on strike accuracy, as the jamming hypothesis predicts. {A}. {D} describes the other study.</p>'),
    it('lsat-rcd-905', 4, 'inference', 'It can be inferred from the passage that a bat that has just tasted a distasteful clicking tiger moth would most likely',
      ['avoid clicking moths for a period afterward', 'attack all moths with greater frequency', 'be unable to use echolocation', 'stop hunting moths altogether', 'attack silent moths less often than clicking moths'],
      '<p>The study found bats "avoided clicking moths for days" after tasting one. {A}. {D} overstates the result: the avoidance concerns clicking moths, not all moths.</p>'),
    it('lsat-rcd-906', 4, 'meaning in context', 'The author’s statement that the contest is “less a ladder with a top rung than a long contest in which neither side permanently wins” most likely means that',
      ['each defence invites a new response from the hunters, so no solution is final', 'moths and bats are equally intelligent', 'evolution always favours the hunter', 'bats have not changed their calls over time', 'moths have stopped evolving'],
      '<p>The preceding sentence says each solution "leaves pressure on the hunters, whose own senses and behaviour change." {A}. The image of a ladder with a top rung stands for a final winning solution.</p>'),
    it('lsat-rcd-907', 5, 'application', 'A researcher finds a moth species whose clicks do not reduce bats’ strike accuracy, and bats that have eaten the moth avoid it whether or not it clicks. Based on the passage, which one of the following is most reasonable to conclude?',
      ['The clicks of this species probably do not work by jamming, and its protection comes from some other feature, such as its taste.', 'The species must be able to hear bat calls.', 'The clicks of this species must be a warning signal.', 'Bats find this species easy to hunt.', 'The jamming hypothesis has been shown to be false for all moths.'],
      '<p>No loss of accuracy means no jamming; avoidance regardless of clicks means the clicks are not what signals the danger. The protection must come from something else, such as taste. {A}. {C} fails because avoidance occurs even without clicks, and {E} overgeneralises from one species.</p>'),
  ],
};
})();

// ---- di-moral-rights ----
export const di_moral_rights = (() => {
// LSAT RC passage (law): moral rights of authors and artists. Original, written for fibub.
const it = rc('p22');
return {
  group: 'p22',
  passage: { title: 'Passage: when the owner of a work is not its master', passage: `<p>Copyright law usually treats a creative work as a kind of property. The owner may copy it, sell it, license it or leave it to heirs, and an author who sells the copyright to a publisher gives up the power to decide what happens next. In many countries, however, the law also recognises a second set of rights that belong to the creator as a person and cannot be sold. These are called moral rights, and they typically include two things: the right to be named as the author of a work, and the right to object to treatment of the work that would damage the creator’s honour or reputation. In some systems, the creator also has a right to withdraw a work from circulation in certain limited cases, such as when the creator’s views have changed profoundly, though the creator must compensate those who had relied on its publication.</p>
<p>The idea has roots in the thinking of nineteenth-century legal writers in continental Europe, who held that a work is an extension of its maker’s personality, and that to mutilate the work is to wound the person. Countries in the common-law tradition were slower to accept the idea, preferring to ask whether a particular transaction was fair. Yet the Berne Convention, the main international agreement on copyright, has required its members since 1928 to protect a creator’s right to be named and to object to distortion, and most common-law countries have now included some form of moral rights in their statutes.</p>
<p>The practical content of these rights varies greatly. In one country, a sculptor may stop the new owner of her work from altering it; in another, the right to object applies only when the change would harm her reputation, and the owner’s taste in redecoration is no concern of hers. Employment complicates matters further. A designer who creates a work for an employer may find that the law gives the employer wide freedom to adapt it, and may even permit a creator to waive the right in writing, though not usually to sell it outright. Defenders of waiver say that it lets creators make bargains that suit them; critics say that creators with little bargaining power will be pressed to sign away what the law was meant to protect.</p>
<p>Courts have had to decide just how far the right to object extends. A well-known line of cases concerns buildings: an architect may object when a client alters a design in a way that distorts its character, but a building is also a place where people live and work, and an owner who needs to repair or extend it can argue that some change is unavoidable. Courts have tended to ask whether the alteration is a necessary adaptation to the building’s use or an act of gratuitous disfigurement. Where the line falls depends on the facts of each case, and on how heavily the court weighs the interests of the creator against those of the public that uses the work.</p>` },
  items: [
    it('lsat-rcd-911', 2, 'detail', 'According to the passage, moral rights typically include which one of the following?',
      ['The right to be named as the author of a work', 'The right to sell a work at any price', 'The right to collect payment each time a work is copied', 'The right to prevent anyone else from reading a work', 'The right to choose which publisher receives a work'],
      '<p>Paragraph 1: "the right to be named as the author of a work" and the right to object to damaging treatment. {A}. Payment and sale are property rights, which can be sold; moral rights cannot.</p>'),
    it('lsat-rcd-912', 3, 'detail', 'According to the passage, the Berne Convention has required its members since 1928 to',
      ['protect a creator’s right to be named and to object to distortion of the work', 'allow employers to waive moral rights', 'give creators the right to withdraw works', 'treat creative works as ordinary property', 'abolish the sale of copyright'],
      '<p>Paragraph 2 states this directly. {A}. Withdrawal rights ({C}) appear only "in some systems," according to paragraph 1.</p>'),
    it('lsat-rcd-913', 4, 'inference', 'The passage most strongly suggests that a creator who has sold the copyright in her novel to a publisher',
      ['may still, in many countries, object to a distortion of the work that would damage her reputation', 'has no remaining rights in the novel', 'may not be named as its author in any country', 'may withdraw the novel without compensating anyone', 'may prevent the publisher from selling copies'],
      '<p>Moral rights "cannot be sold," so the sale of copyright leaves the right to object intact where it is recognised. {A}. {D} contradicts paragraph 1: a creator withdrawing a work must compensate those who relied on it.</p>'),
    it('lsat-rcd-914', 3, 'function', 'The author discusses the sculptor who may stop the new owner of her work from altering it primarily to',
      ['show that the content of moral rights varies from country to country', 'argue that sculptors deserve more protection than writers', 'illustrate the right to withdraw a work', 'criticise owners who redecorate their homes', 'show that moral rights apply only to sculpture'],
      '<p>The comparison with a country where only reputational harm counts shows the variation described at the start of paragraph 3. {A}.</p>'),
    it('lsat-rcd-915', 4, 'inference', 'Based on the passage, the critics of waiver would most likely say that',
      ['a creator with little bargaining power may sign away protection that the law was meant to give', 'creators should be allowed to sell moral rights outright', 'moral rights should apply only to employed creators', 'waiver benefits creators in every case', 'employers have no interest in adapting creative works'],
      '<p>Paragraph 3 states the critics’ view in these terms. {A}. {B} is wrong because even those who allow waiver do not usually allow an outright sale.</p>', 'Confusing waiver with sale.'),
    it('lsat-rcd-916', 4, 'application', 'An owner extends a historic library by removing a wall that the architect considered essential to the building’s character, and the extension is not needed for any use of the library. Based on the passage, a court would most likely',
      ['be inclined to side with the architect, since the change looks like gratuitous disfigurement', 'refuse to hear the architect because buildings are property', 'rule that the owner’s interests always prevail', 'order the library demolished', 'decide that the architect has waived the right by being paid'],
      '<p>Paragraph 4: courts ask whether an alteration is "a necessary adaptation" or "gratuitous disfigurement." Since the extension was not needed, the second description fits. {A}. {E} introduces facts not given.</p>'),
    it('lsat-rcd-917', 5, 'inference', 'Which one of the following is most strongly supported by the passage as a whole?',
      ['Reasonable people may disagree on how much weight a creator’s personal interest in a work should have against the interests of its owner and its public.', 'Common-law countries have never protected any moral right.', 'The right to be named is the only moral right recognised anywhere.', 'Moral rights are always superior to the rights of an owner.', 'Courts have settled on a single test for all kinds of works.'],
      '<p>The passage reports variation among countries, debate over waiver, and a fact-dependent weighing in the building cases. {A}. {B} is contradicted by paragraph 2, and {E} by the last paragraph’s "depends on the facts of each case."</p>'),
  ],
};
})();

// ---- di-firefly-flashes ----
export const di_firefly_flashes = (() => {
// LSAT RC passage (natural science): firefly flash signals. Original, written for fibub.
const it = rc('p35');
return {
  group: 'p35',
  passage: { title: 'Passage: the language of fireflies', passage: `<p>On summer evenings in damp meadows, male fireflies of many species fly low and flash, and females perched in the grass answer. The exchange is a courtship, and it is conducted in a code. Each species has its own pattern: one flashes once every few seconds, another gives a rapid burst of three, a third draws out a single long glow. A female responds only to the pattern of her own species, and she replies after a precise delay, often a fraction of a second, which the male also recognises. Because several species may share the same meadow at once, the code keeps matings within each species and prevents wasted effort. The flashes themselves are made by a chemical reaction in a lantern-like organ in the abdomen, in which a pigment is oxidised with almost no heat, so that nearly all the energy emerges as light. This efficiency is far beyond any lamp humans have built, and the insects control it by regulating the oxygen that reaches the organ, switching the glow on and off in a few hundredths of a second. Observers who watch a meadow at dusk can learn to tell the species apart by the rhythm alone, long before they can see the insects themselves.</p>
<p>The system has an unexpected weakness. In some genera, females of one kind have learned to imitate the reply of another. A male who approaches the false signal, expecting a mate, is seized and eaten. The predator gains more than a meal: the male’s body contains defensive chemicals, produced by the species and absent from the female’s own diet, and she incorporates them into her eggs and tissues, where they deter spiders. Researchers who tested this found that eggs from females that had eaten males survived spider attacks much more often than eggs from females that had not.</p>
<p>The deception works only because the signal and its answer are so rigid. If the code were loose, males would learn to doubt replies, and the mimic’s victims would grow warier. Evidence from field experiments suggests that males do learn something: in meadows where mimics are common, males of the targeted species approach replies more hesitantly than males elsewhere. But the response is partial, and it carries its own cost, since a male who hesitates may lose a real mate to a rival who does not. Biologists describe this as a standoff in which neither side can improve without paying for it.</p>
<p>Humans have added a new factor. Artificial lighting along roads and paths drowns the faint glow of flashes, and in lit areas the exchange can fail altogether, even for species that are not threatened by mimics. Studies that dimmed lamps near a protected meadow recorded a rise in the number of successful answers within a single season.</p>` },
  items: [
    it('lsat-rcd-921', 2, 'detail', 'According to the passage, a female firefly of a given species replies to a male',
      ['only when his flash matches the pattern of her own species', 'whenever any flash appears in the meadow', 'only after eating a male of another species', 'only in places where lamps are dimmed', 'only after the male has landed beside her'],
      '<p>Paragraph 1: "A female responds only to the pattern of her own species." {A}. {C} confuses the answering female with the predatory mimic.</p>'),
    it('lsat-rcd-922', 3, 'detail', 'According to the passage, female mimics benefit from eating males because',
      ['they take up defensive chemicals that help protect their eggs from spiders', 'males are the only source of water in the meadow', 'eating males makes their flashes brighter', 'the males’ bodies contain the code of the female’s own species', 'they cannot otherwise find a mate'],
      '<p>Paragraph 2: males contain defensive chemicals the female cannot obtain from her diet, which she passes to eggs and tissues, deterring spiders. {A}.</p>'),
    it('lsat-rcd-923', 3, 'inference', 'The passage most strongly supports which one of the following?',
      ['In a meadow with many mimics, males that approach replies cautiously are likely to be exposed to a different kind of risk from that of males that do not.', 'Males of every species can recognise mimics at a distance.', 'Mimics are found in every genus of firefly.', 'Artificial light benefits fireflies by making flashes brighter.', 'Spiders are the only predators of firefly eggs.'],
      '<p>Paragraph 3: hesitant males avoid mimics but "may lose a real mate to a rival who does not." Caution trades one risk for another. {A}. {B} is contradicted by the observation that males are still taken in. {C} overreaches: the passage says "in some genera."</p>'),
    it('lsat-rcd-924', 4, 'inference', 'It can be inferred from the passage that the mimicry works because',
      ['the signal-and-reply code is fixed enough that a copied reply is believed', 'the males are unable to see in dim light', 'mimics always flash faster than the true females', 'males of all species are attracted to any flash', 'the mimic’s prey are unaffected by the defensive chemicals'],
      '<p>Paragraph 3: "The deception works only because the signal and its answer are so rigid." {A}. {D} contradicts paragraph 1 (males respond to a species-specific code).</p>'),
    it('lsat-rcd-925', 3, 'function', 'The author mentions the dimming of lamps near a protected meadow primarily to',
      ['give evidence that artificial lighting interferes with firefly signalling', 'show that fireflies prefer to mate in complete darkness only', 'explain how mimics are detected', 'argue that protected meadows should be abolished', 'support the claim that males learn to doubt replies'],
      '<p>The studies recorded "a rise in the number of successful answers" once lamps were dimmed, so lights were interfering. {A}.</p>'),
    it('lsat-rcd-926', 4, 'inference', 'Which one of the following can most reasonably be inferred from the passage about males of a species targeted by mimics?',
      ['Their wariness varies with the likelihood of encountering a mimic.', 'They have abandoned flashing as a means of courtship.', 'They never succeed in finding a mate.', 'They produce no defensive chemicals.', 'They are unable to learn from experience.'],
      '<p>Males in mimic-rich meadows "approach replies more hesitantly than males elsewhere." {A}. {E} is contradicted by that finding; {D} is contradicted by paragraph 2, which says males’ bodies contain the chemicals.</p>'),
    it('lsat-rcd-927', 5, 'inference', 'Which one of the following, if true, would be most consistent with the passage’s description of the standoff between mimics and males?',
      ['A population of males has become very cautious, and mimics in that area are fed less often, but the number of males mating with true females there has also fallen.', 'Males become cautious and the number of matings with true females rises, while mimics eat more.', 'Mimics stop flashing altogether and all males mate successfully.', 'Males of every species ignore all replies and still mate at normal rates.', 'Mimics lose their ability to produce defensive chemicals.'],
      '<p>The "standoff" is that neither side improves without cost: caution reduces mimics’ meals but also costs males some real matings. {A}. In {B} males gain without paying a cost, which is inconsistent with the passage.</p>'),
  ],
};
})();

// ---- di-easements ----
export const di_easements = (() => {
// LSAT RC passage (law): easements and rights of way. Original, written for fibub.
const it = rc('p36');
return {
  group: 'p36',
  passage: { title: 'Passage: a right to cross another’s land', passage: `<p>An easement is a right to use land that belongs to someone else for a limited purpose, such as crossing a field to reach a road or running a pipe under a neighbour’s garden. The land stays with its owner; what passes to the holder of the easement is only the specific use. Because the right is attached to a parcel of land rather than to a person, it ordinarily passes automatically to whoever buys that parcel, and it binds whoever later buys the land that carries the burden. Few legal devices do so much to make shared geography workable. A farm that has the right to draw water from a spring on a neighbour’s land, for example, can be sold along with that right, and the new owner may use the path to the spring exactly as the old one did. The neighbour, for his part, may not block the path or plant across it, although he remains free to use his own land in any way that leaves the path open.</p>
<p>Easements can arise in several ways. The simplest is by express grant, in a written deed. Others arise without writing. An easement by necessity is implied when a parcel is divided in such a way that one piece has no access to a public road except across the other; courts reason that the parties could not have intended to create a landlocked plot. An easement by prescription arises when someone uses another’s land openly, continuously and without permission for a statutory period, often twenty years. The reasoning here is that an owner who sees a use and does nothing for decades has lost any claim to object, and that the law should protect those who have come to rely on a long-standing practice.</p>
<p>Prescription is the most controversial route, because it can strip an owner of rights without the owner’s consent. Courts therefore demand that every element be shown. If the use was by permission, however informal, it cannot ripen into a right, since permission shows that the user did not claim to act as of right. A neighbour who says "go ahead, cut across" has therefore protected himself, and a user who has been granted a favour is not building a claim. Likewise, a use that is occasional or hidden will not do.</p>
<p>An easement can end. It may be released in writing, or abandoned when its holder gives up use in circumstances showing an intention never to resume, though mere neglect for a time is generally not enough. An easement by necessity ends when the necessity does: if the landlocked owner later acquires a road frontage, the right of passage across the neighbour’s land lapses. In contrast, an easement granted expressly by deed does not end simply because it has become less useful, unless the deed so provides.</p>` },
  items: [
    it('lsat-rcd-931', 2, 'detail', 'According to the passage, an easement ordinarily passes to the buyer of the parcel that benefits from it because',
      ['the right is attached to the parcel and not to a particular person', 'the buyer must sign a new deed', 'the original owner of the burdened land consents', 'the right lasts only twenty years', 'the buyer is a neighbour of the seller'],
      '<p>Paragraph 1: "the right is attached to a parcel of land rather than to a person." {A}.</p>'),
    it('lsat-rcd-932', 3, 'detail', 'Which one of the following is given in the passage as the reason courts imply an easement by necessity?',
      ['The parties are presumed not to have meant to leave a parcel with no way out to a public road.', 'The owner has remained silent for twenty years.', 'The holder has paid the owner for the right.', 'The easement was written in a deed.', 'The land is no longer useful to its owner.'],
      '<p>Paragraph 2: courts reason that the parties "could not have intended to create a landlocked plot." {A}. {B} is the reasoning behind prescription.</p>'),
    it('lsat-rcd-933', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['A person who crosses a neighbour’s field every day for thirty years after the neighbour told him he might do so would probably not acquire an easement by prescription.', 'A person who crosses a neighbour’s field once a year acquires an easement after twenty years.', 'Anyone who uses another’s land for twenty years gains a right to it.', 'Permission can never be withdrawn once it is given.', 'An easement by necessity lasts for as long as the deed is in force.'],
      '<p>Paragraph 3: use by permission "cannot ripen into a right." {A}. {C} ignores the requirements of openness, continuity and lack of permission.</p>', 'Applying the twenty-year period without the other elements.'),
    it('lsat-rcd-934', 3, 'function', 'The author mentions a neighbour who says "go ahead, cut across" primarily in order to',
      ['illustrate how an owner can prevent a prescriptive easement from arising', 'show that casual courtesy is a form of written grant', 'argue that prescription should be abolished', 'explain how an easement by necessity ends', 'demonstrate that an owner may sell the land to the user'],
      '<p>The sentence concludes that the neighbour "has therefore protected himself." {A}.</p>'),
    it('lsat-rcd-935', 4, 'inference', 'Which one of the following can most reasonably be inferred from the passage?',
      ['An easement by necessity would not survive the creation of a new road giving the formerly landlocked parcel direct access.', 'An easement granted by deed ends after twenty years.', 'Easements arise only through prescription.', 'Prescription is the least controversial way of creating an easement.', 'Abandonment occurs whenever a holder stops using an easement for a short time.'],
      '<p>Paragraph 4: if the landlocked owner acquires road frontage, the right lapses. {A}. {E} contradicts "mere neglect for a time is generally not enough."</p>'),
    it('lsat-rcd-936', 3, 'detail', 'According to the passage, an expressly granted easement',
      ['does not end merely because it has become less useful, unless the deed provides for it', 'ends when the burdened land is sold', 'cannot be released in writing', 'is implied by the courts', 'lapses when the holder acquires road frontage'],
      '<p>Paragraph 4: an express easement "does not end simply because it has become less useful, unless the deed so provides." {A}. {E} describes an easement by necessity.</p>'),
    it('lsat-rcd-937', 5, 'inference', 'The author’s statement that few legal devices "do so much to make shared geography workable" most strongly suggests that the author believes',
      ['easements allow neighbouring landowners to use land jointly without transferring ownership', 'easements are rarely used in practice', 'ownership of land is easy to divide', 'easements are mostly harmful to landowners', 'landowners seldom live next to one another'],
      '<p>The sentence follows the explanation that the land stays with its owner while only the specific use passes. {A}. {B} contradicts the claim that few devices do so much.</p>'),
  ],
};
})();

// ---- di-woodblock-prints ----
export const di_woodblock_prints = (() => {
// LSAT RC passage (humanities): woodblock printing and its workshops. Original, written for fibub.
const it = rc('p37');
return {
  group: 'p37',
  passage: { title: 'Passage: who made the print?', passage: `<p>The coloured woodblock prints of the Edo period in Japan are usually credited to a single name, the artist whose signature appears in the corner. Admirers speak of "a Hokusai" or "a Hiroshige" as if each print were a painting that happened to be reproduced. The reality was a division of labour. A publisher commissioned the work and bore the financial risk. The artist drew the design in ink on thin paper. A carver pasted the drawing face down on a block of cherry wood and cut away everything but the lines, destroying the original in the process. A printer then inked the block and pressed paper against it, adding colour with a separate block for each hue, so that a single image might need a dozen or more. The publishers, who are often forgotten, mattered as much as any of them: they decided what would sell, chose the artist, set the number of copies, and withdrew a block from use if a design proved unpopular. A print was therefore a commercial product made in a workshop, with the artist as one of several hands. Prices were low, and a popular design might be printed in thousands of copies for buyers of modest means.</p>
<p>Scholars have long recognised this arrangement but have tended to treat the carvers and printers as mere executors. Recent studies point the other way. A carver decided how finely to reproduce a strand of hair or a line of rain, and a skilled hand could make a mediocre design look sharp or a delicate one look clumsy. Printers chose the exact colours, controlled the dampness of the paper, and invented effects such as gradations of tone, in which the ink is wiped across the block so that a sky fades from dark to pale. These effects appear in the finest impressions but are absent in poorer ones, even where the underlying drawings are the same.</p>
<p>Evidence for the importance of these craftsmen comes from comparisons of early and late impressions of the same design. The first printings, supervised closely by the publisher, show crisp lines and carefully chosen colours; later printings, made as the blocks wore and the colours were simplified to save money, look flatter. The designs have not changed, yet the prints have. Some collectors now prefer an early impression of a minor artist to a late one of a famous artist, a judgment that would be hard to defend if the artist alone determined the quality.</p>
<p>It would be wrong to conclude that the artist’s role was small. Without a good design, even excellent carving and printing produce only a skilful copy of something dull. The better conclusion is that the print was a collective achievement, in which the signature names one participant out of several.</p>` },
  items: [
    it('lsat-rcd-941', 2, 'detail', 'According to the passage, the carver of a woodblock print',
      ['cut the block from a pasted drawing, thereby destroying the artist’s original', 'chose the paper and the colours for each impression', 'commissioned the work and bore its financial risk', 'signed the print in the corner', 'drew the design in ink'],
      '<p>Paragraph 1: the carver pasted the drawing face down and cut away all but the lines, "destroying the original in the process." {A}. {B} describes the printer; {C} the publisher; {E} the artist.</p>'),
    it('lsat-rcd-942', 3, 'detail', 'The passage identifies which one of the following as an effect created by printers?',
      ['a sky that fades from dark to pale through wiping ink across the block', 'the fine line of a strand of hair', 'the signature in the corner', 'the commissioning of a series of prints', 'the cherry wood used for the blocks'],
      '<p>Paragraph 2: printers invented "gradations of tone, in which the ink is wiped across the block so that a sky fades." {A}. Hair lines belong to the carver ({B}).</p>'),
    it('lsat-rcd-943', 3, 'inference', 'The passage most strongly supports which one of the following?',
      ['Two impressions of the same design can differ markedly in quality because of differences in carving, printing or wear.', 'Every impression of a design is identical in appearance.', 'The artist’s drawing contributed nothing to the quality of a print.', 'Publishers always preferred late impressions.', 'Only famous artists’ prints were made from many blocks.'],
      '<p>Paragraph 3: early and late impressions of the same design differ. {A}. {C} is rejected in the last paragraph.</p>'),
    it('lsat-rcd-944', 4, 'inference', 'Which one of the following is most strongly supported by the information in the third paragraph?',
      ['Cost-saving measures by publishers probably contributed to the flatter look of later impressions.', 'Late impressions were always printed by the original carver.', 'The first printings were made without a publisher’s involvement.', 'Colours were added to later impressions to make them more expensive.', 'Worn blocks produce crisper lines.'],
      '<p>Later printings were made "as the blocks wore and the colours were simplified to save money." {A}. {E} reverses the effect of wear.</p>'),
    it('lsat-rcd-945', 3, 'function', 'The author mentions some collectors’ preference for an early impression of a minor artist’s work over a late impression of a famous artist’s mainly in order to',
      ['support the claim that quality depends on more than the artist', 'show that minor artists were better than famous ones', 'argue that collectors are poor judges of art', 'suggest that late impressions are worthless', 'explain why publishers raised prices'],
      '<p>The author says the judgment "would be hard to defend if the artist alone determined the quality." {A}.</p>'),
    it('lsat-rcd-946', 4, 'inference', 'Which one of the following can most reasonably be inferred about the "recent studies" mentioned in the second paragraph?',
      ['They give more credit to carvers and printers than earlier scholars did.', 'They claim that the artist’s design was unimportant.', 'They show that carvers drew the original designs.', 'They question whether woodblock prints used several blocks.', 'They agree with admirers who treat each print as a painting.'],
      '<p>The paragraph begins by saying earlier scholars treated carvers and printers as "mere executors" and that recent studies "point the other way." {A}. {B} is rejected in the final paragraph.</p>'),
    it('lsat-rcd-947', 5, 'inference', 'The author would most likely agree that the signature on a woodblock print',
      ['names only one of several people who contributed to the work', 'proves that the signer carved the blocks', 'shows that the print is an early impression', 'is usually forged', 'identifies the publisher'],
      '<p>The last sentence: "the signature names one participant out of several." {A}. Nothing in the passage says signatures are forged.</p>'),
  ],
};
})();

// ---- di-permafrost ----
export const di_permafrost = (() => {
// LSAT RC passage (natural science): permafrost thaw and carbon. Original, written for fibub.
const it = rc('p56');
return {
  group: 'p56',
  passage: { title: 'Passage: the frozen ground that is not quite frozen', passage: `<p>Permafrost is ground that stays at or below freezing for at least two consecutive years. Across the high north it holds an enormous store of carbon, in the form of plant and animal remains that froze before they could fully decay. The amount is estimated at roughly twice what is now in the atmosphere. When the ground warms and thaws, microbes begin to digest this material and release carbon dioxide or, where the thawed soil is waterlogged and short of oxygen, methane, a gas that traps more heat per molecule over a few decades but breaks down far more quickly.</p>
<p>It is tempting to picture a single, sudden release, like the opening of a freezer. The reality is more varied. In some places thaw is gradual: the layer of soil that melts each summer, called the active layer, deepens by a few centimetres a decade, and the carbon it frees enters the air slowly while new plants growing on the warmer ground take up some of it again. In other places thaw is abrupt. Where the frozen soil contains large lenses of ice, melting makes the ground collapse into pits and lakes, a process called thermokarst. Collapse exposes deep, ancient soil and can release carbon much faster than gradual thaw, though it affects a small fraction of the land.</p>
<p>Estimating the total effect has proved hard. Early projections counted only the gradual deepening of the active layer, and later work found that abrupt thaw, although limited in area, could add emissions of a comparable size. Researchers also disagree about the offsetting effect of vegetation. Warmer ground allows shrubs to spread north, and shrubs absorb carbon dioxide, but they also darken the landscape and trap snow that insulates the soil, which may warm it further. Measurements in the field are scarce, since the regions are remote and winter measurements are especially difficult, and most records come from a handful of research stations that may not represent the whole.</p>
<p>What can be said with confidence is limited but important. The emissions from thawing permafrost are real and are not yet included in many national climate commitments, which assume that only human sources need be counted. Because the thaw is driven by warming, it is a feedback: warming causes thaw, thaw causes emissions, and emissions cause further warming. Yet the size of the feedback over the next century is likely to be a fraction of present human emissions, not a rival to them. Estimates of the fraction vary from a few percent to perhaps a fifth of the amount that people emit from fossil fuels, depending on how much of the abrupt thaw is included and how vigorously the vegetation responds.</p>
<p>The practical consequence is neither alarm nor reassurance. Climate targets that leave out this source will prove harder to reach than they appear, and the margin for error shrinks the later cuts in human emissions are made. A thaw already under way cannot be stopped by any single policy, but the rate at which it proceeds still depends on how far the climate warms.</p>` },
  items: [
    it('lsat-rdi-951', 2, 'detail', 'According to the passage, methane is released from thawed permafrost when',
      ['the thawed soil is waterlogged and short of oxygen', 'the active layer deepens by a few centimetres', 'shrubs spread northward', 'ice lenses are absent', 'the ground is frozen for two years'],
      '<p>Paragraph 1: methane forms “where the thawed soil is waterlogged and short of oxygen”. {A}.</p>'),
    it('lsat-rdi-952', 3, 'detail', 'The passage states that abrupt thaw, compared with gradual thaw, is',
      ['limited in area but capable of releasing carbon much faster', 'more widespread and slower', 'unrelated to ice content', 'always offset by vegetation', 'the only source considered in early projections'],
      '<p>Paragraph 2: collapse “can release carbon much faster ... though it affects a small fraction of the land.” {A}. Early projections counted only gradual thaw ({E} is reversed).</p>'),
    it('lsat-rdi-953', 3, 'inference', 'It can be inferred from the passage that early projections of permafrost emissions',
      ['probably understated the total, since they omitted abrupt thaw', 'overstated the total, since they counted abrupt thaw twice', 'were accurate', 'ignored the active layer', 'included the effect of snow trapped by shrubs'],
      '<p>Early work counted only gradual deepening; later work found abrupt thaw could add comparable emissions. {A}.</p>'),
    it('lsat-rdi-954', 4, 'inference', 'The passage suggests that shrub growth on thawing ground could be a mixed effect because shrubs',
      ['take up carbon dioxide but also darken the surface and trap insulating snow', 'release methane and absorb carbon', 'cannot survive on warm ground', 'reduce the ice lenses', 'increase the active layer’s depth by cooling it'],
      '<p>Paragraph 3 gives both effects. {A}. The other options contradict or invent claims.</p>'),
    it('lsat-rdi-955', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['National climate commitments that omit permafrost emissions may underestimate how much cutting human emissions is needed to meet their targets.', 'Permafrost emissions will soon exceed those from fossil fuels.', 'The thaw can be halted by a single policy.', 'Methane stays in the atmosphere longer than carbon dioxide.', 'Permafrost holds less carbon than the atmosphere does.'],
      '<p>The passage says the emissions are not counted in many commitments and that such targets “will prove harder to reach than they appear”. {A}. {B} contradicts “a fraction”; {D} reverses the passage; {E} reverses “twice”.</p>'),
    it('lsat-rdi-956', 5, 'inference', 'The author’s statement that the feedback is “likely to be a fraction of present human emissions, not a rival to them” implies that',
      ['permafrost emissions matter even though they are unlikely to be the largest source', 'the feedback can be ignored in climate planning', 'human emissions are small', 'the feedback will soon reverse', 'permafrost carbon will not be released'],
      '<p>The author says the practical lesson is “neither alarm nor reassurance”: the source matters but is not dominant. {A}. {B} contradicts the last paragraph.</p>'),
    it('lsat-rdi-957', 5, 'weaken', 'Which one of the following, if true, would most undermine the passage’s statement that the field measurements may not represent the whole region?',
      ['Measurements from thousands of sites chosen at random across the region, including winter data, closely match those from the research stations.', 'Research stations are in remote places.', 'Winter measurements are difficult.', 'Most records come from a few stations.', 'Shrubs are spreading.'],
      '<p>If random sites across the region agree with the stations, the stations are representative, weakening the doubt. {A}. The others merely restate the worry.</p>'),
  ],
};
})();

// ---- di-stained-glass ----
export const di_stained_glass = (() => {
// LSAT RC passage (humanities): medieval stained glass. Original, written for fibub.
const it = rc('p57');
return {
  group: 'p57',
  passage: { title: 'Passage: light made solid', passage: `<p>The coloured windows of medieval churches are often described as paintings in light, but a more accurate description is that they are mosaics of coloured glass held together with strips of lead. Each piece of glass was coloured throughout its thickness while it was molten, by adding metal compounds to the batch: cobalt for blue, copper for a red that is nearly opaque unless the glass is made in very thin layers, and manganese for purples. Details such as faces, folds of cloth and lettering were then painted onto the glass with an iron-based pigment mixed with ground glass and fired in a kiln so that it fused to the surface. The painter’s line is therefore not a layer of paint in any ordinary sense but a part of the glass.</p>
<p>The craft rested on a division of labour. A designer made a full-size drawing, called a cartoon, which was laid on a bench and used as a guide by the glaziers who cut each piece of glass to shape. Because glass in that period could not be cut cleanly along a curve, workers heated an iron and drew it along a line to start a crack, then refined the edge with a notched tool. The curves of a face thus had to be built from many small pieces, and their edges contributed to the design: lead lines are visibly part of the drawing in any window of the period.</p>
<p>Changes in technique followed changes in glass. The earliest windows, which were small and set in thick walls, used deeply coloured glass that admitted little light and produced jewel-like effects. Later builders, who made walls thinner and openings larger, wanted more light in the interior, and glassmakers responded with paler glass and with the use of silver compounds applied to the surface, which turned a clear glass yellow on firing. A painter could add a golden detail, such as hair or a crown, to a piece of otherwise clear glass without inserting a new lead line. This invention is often credited with the shift toward larger figures and more naturalistic scenes, since the painter was freer from the constraint of the lead.</p>
<p>Survival has been uneven. Glass itself is highly durable, but the lead that binds it has to be replaced every few centuries, and wars, fires and the removal of old windows for fashion have destroyed a great many. Surviving windows have often been releaded and rearranged, and panels have been moved from one building to another, so that the story told by a window today may not be the one its makers designed. Restorers therefore compare surviving fragments with written records of the commissions and, where possible, with cartoons and drawings.</p>
<p>Studies of the glass have also shown a surprising feature. Some pieces, especially those from the late period, have clouded and pitted on the outside, because the potash used to make glass in northern regions made it more vulnerable to moisture than the soda used in the south. Weathering, in short, depends on recipes as much as on climate, and a window’s condition can reveal where, and with what materials, it was made.</p>` },
  items: [
    it('lsat-rdi-971', 2, 'detail', 'According to the passage, the painted details on stained glass were',
      ['fused to the glass surface by firing in a kiln', 'applied after the glass was installed', 'made of lead', 'mixed into the molten batch', 'drawn with chalk'],
      '<p>Paragraph 1: the iron-based pigment was “fired in a kiln so that it fused to the surface”. {A}.</p>'),
    it('lsat-rdi-972', 3, 'detail', 'According to the passage, red glass was made by adding',
      ['copper, in very thin layers if the glass was to be translucent', 'cobalt', 'manganese', 'silver compounds', 'lead'],
      '<p>Copper for a red that is “nearly opaque unless the glass is made in very thin layers”. {A}. Cobalt gives blue, manganese purple, silver yellow.</p>'),
    it('lsat-rdi-973', 3, 'inference', 'It can be inferred that the lead lines in medieval windows were visible parts of the design because',
      ['glass could not be cut cleanly along curves, so many small pieces had to be joined', 'lead was cheaper than glass', 'painters disliked using colour', 'the glass was too thick to paint', 'the walls were too thin'],
      '<p>Paragraph 2: curves had to be built from many small pieces, and their edges “contributed to the design”. {A}.</p>'),
    it('lsat-rdi-974', 4, 'inference', 'The passage suggests that the introduction of silver-based yellow made it possible for painters to',
      ['add golden details to a piece of clear glass without an additional lead line', 'avoid firing glass', 'make all glass transparent', 'replace lead in windows', 'colour whole windows in a single firing'],
      '<p>Paragraph 3 says a painter could add a golden detail “without inserting a new lead line”. {A}.</p>'),
    it('lsat-rdi-975', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['A window now in a church may tell a story different from the one its makers designed.', 'All surviving windows remain in their original buildings.', 'Lead outlasts glass.', 'Glassmakers in the south used potash.', 'The earliest windows admitted more light than later ones.'],
      '<p>Paragraph 4: windows have been “releaded and rearranged” and moved. {A}. {E} is the reverse of paragraph 3; {D} reverses paragraph 5.</p>'),
    it('lsat-rdi-976', 5, 'application', 'A researcher finds two windows from the same decade, one with heavy pitting and the other with almost none. Based on the passage, which of the following is the most likely explanation she should consider first?',
      ['The windows were made with different glass recipes, such as potash versus soda.', 'One window used more lead.', 'One was painted with iron pigment.', 'One was designed from a cartoon.', 'One window was larger.'],
      '<p>Paragraph 5: weathering “depends on recipes as much as on climate”. {A}. The other features are not linked to weathering in the passage.</p>'),
    it('lsat-rdi-977', 5, 'inference', 'Which one of the following, if true, would be most consistent with the passage’s account of why windows became larger and lighter?',
      ['Builders who made thinner walls and wider openings commissioned paler glass to brighten interiors.', 'Glassmakers stopped using metal compounds.', 'Patrons preferred smaller windows.', 'Painters stopped using iron pigment.', 'Cartoons were abandoned.'],
      '<p>Paragraph 3 ties paler glass to the wish for more light in thinner-walled buildings. {A}.</p>'),
  ],
};
})();

// ---- di-slime-moulds ----
export const di_slime_moulds = (() => {
// LSAT RC passage (natural science): slime moulds and problem solving. Original, written for fibub.
const it = rc('p65');
return {
  group: 'p65',
  passage: { title: 'Passage: the brainless forager', passage: `<p>Physarum polycephalum, a yellow slime mould found on damp forest floors, is neither plant, animal nor fungus. For part of its life it is a single enormous cell, sometimes covering a square metre, with thousands of nuclei sharing one body. It has no nerves and no brain. Yet in the past two decades experiments have shown that it can do things that look like problem solving, and these results have made it a favourite of researchers who study how simple systems can produce complex behaviour.</p>
<p>The best-known experiment places the mould on a maze of agar, with food at the entrance and at the exit. The mould first spreads through every passage, then withdraws from the dead ends, leaving a single tube along the shortest route. In another study, researchers put oat flakes on a map in positions matching the cities around Tokyo, and let the mould grow among them. Within a day it had built a network of tubes whose layout and efficiency were comparable to those of the region’s rail system, which had been designed by engineers over decades. When the mould’s network was tested by simulated breakdowns of individual links, it was found to withstand them about as well as the railway did.</p>
<p>The explanation lies in the way the mould moves. Its body is a mesh of tubes through which fluid is pushed by rhythmic contractions. A tube that carries a lot of flow is reinforced and grows wider, while one that carries little shrinks and disappears. The mould needs no overall plan, since each tube responds only to the flow in it, and the flow in turn is determined by where food is found. Mathematical models that follow this rule reproduce the observed networks, and some computer scientists have used them as the basis of routing methods for communication networks.</p>
<p>The mould also seems to keep a trace of its past. When researchers repeatedly exposed it to unpleasant but harmless conditions, such as a strip of dry air, it learned to cross them without hesitating; and when later exposed again, even after a long rest, it still crossed at once, as if it remembered the earlier encounters. Another group found that individual moulds that had learned to ignore a bitter-tasting substance could pass this habituation to others by fusing with them. Some interpret these results as a primitive form of memory, though others point out that a chemical gradient left in the tubes may be enough to explain them.</p>
<p>Popular accounts sometimes describe the mould as intelligent. Researchers tend to avoid the word, and many stress that what the mould does is better compared with the way a river carves its bed than with the way an animal chooses a path. The more interesting lesson may be that the behaviour we call intelligent can arise from rules much simpler than anyone supposed.</p>` },
  items: [
    it('lsat-rdi-981', 2, 'detail', 'According to the passage, in the maze experiment the mould',
      ['first spread through all passages and then withdrew from dead ends, leaving the shortest route', 'moved directly along the shortest route without exploring', 'died in the dead ends', 'avoided the food at the exit', 'grew only at the entrance'],
      '<p>Paragraph 2 describes the spread and then the withdrawal. {A}. The mould does not take the direct route ({B}) because it explores everything first.</p>'),
    it('lsat-rdi-982', 3, 'detail', 'According to the passage, a tube in the mould’s body is reinforced when',
      ['a lot of fluid flows through it', 'it reaches a dead end', 'the mould is exposed to dry air', 'it is far from food', 'engineers plan it'],
      '<p>Paragraph 3: “A tube that carries a lot of flow is reinforced and grows wider.” {A}.</p>'),
    it('lsat-rdi-983', 3, 'function', 'The author mentions the rail system around Tokyo primarily in order to',
      ['give a comparison showing how efficient the mould’s network was', 'argue that engineers should copy moulds exactly', 'show that moulds can read maps', 'explain how the mould stores memory', 'suggest that rail systems are poorly designed'],
      '<p>The rail system is the benchmark for the network’s layout, efficiency and resistance to breakdown. {A}. The passage says only that the mould’s network was “comparable” ({D} and {B} go further).</p>'),
    it('lsat-rdi-984', 4, 'inference', 'It can be inferred that the mould’s network-building does not require',
      ['any overall plan or central control', 'any food', 'any movement of fluid', 'a body made of tubes', 'a damp environment'],
      '<p>Paragraph 3 says “The mould needs no overall plan, since each tube responds only to the flow in it.” {A}. The method does depend on food and flow ({B}, {C}).</p>'),
    it('lsat-rdi-985', 4, 'inference', 'Which one of the following can most reasonably be inferred from the passage about the researchers who question that the mould has memory?',
      ['They believe that a chemical trace left in the tubes could account for the mould’s changed behaviour.', 'They deny that the mould crossed the dry strip.', 'They think the mould has a brain.', 'They believe habituation cannot be passed on by fusion.', 'They think the experiments were never repeated.'],
      '<p>Paragraph 4: others say “a chemical gradient left in the tubes may be enough”. {A}. They do not deny the observed behaviour ({B}); they question its interpretation.</p>'),
    it('lsat-rdi-986', 5, 'application', 'Which one of the following findings would most support the view that the mould’s habituation is a form of memory not explained by a chemical trace in the tubes?',
      ['A mould whose old tubes were completely cut away and regrown still crossed the dry strip at the lower speed.', 'A mould crossed the dry strip faster when it had been fed.', 'A mould that fused with a naive mould lost its habit.', 'A mould chose different routes in different mazes.', 'A mould moved more slowly in cold air.'],
      '<p>If the habit survives the removal of the old tubes, a chemical gradient left in them cannot be the only store. {A}. The others do not separate the two explanations.</p>', 'Choosing a finding about behaviour that both explanations predict.'),
    it('lsat-rdi-987', 5, 'author’s view', 'The author’s final sentence suggests that the main significance of the mould’s behaviour is that',
      ['complex, apparently intelligent behaviour can arise from very simple rules', 'moulds are more intelligent than animals', 'all intelligence is chemical', 'rivers are alive', 'moulds should be used instead of engineers'],
      '<p>The last sentence says so directly. {A}. The author compares the mould to a river carving a bed, not to a living river ({D}).</p>'),
  ],
};
})();

// ---- di-ultramarine ----
export const di_ultramarine = (() => {
// LSAT RC passage (humanities): ultramarine, the costliest blue. Original, written for fibub.
const it = rc('p66');
return {
  group: 'p66',
  passage: { title: 'Passage: the blue that cost more than gold', passage: `<p>For several centuries, the most valued blue in European painting was ultramarine, made from lapis lazuli, a deep blue stone mined in only a few places, chiefly in the mountains of what is now Afghanistan. The name means “beyond the sea”, a reference to its journey by caravan and ship to Italian ports. Preparing the pigment was a laborious task. The stone had to be ground and then kneaded in a dough of wax, resin and oil, which was washed repeatedly in a weak alkaline solution. The first washings produced the finest blue and later ones weaker shades, and only a small fraction of the stone became usable colour. Contemporary price lists show the best ultramarine costing more than its weight in gold.</p>
<p>Such expense gave the colour a role in the arrangement of paintings and contracts alike. Patrons who commissioned altarpieces sometimes wrote into agreements that ultramarine should be supplied in specified quantities, and that it should be used for the most important figures. Painters often applied it to the robes of the Virgin, which were therefore blue in the painting in spite of the plain cloth that she may have worn in life. The convention was probably less a matter of symbolism than of display: a figure in costly blue showed how much a patron had been willing to spend. Where a patron could not afford enough, a painter might use a cheaper blue, azurite, in the underpainting, and add a thin layer of ultramarine on top to give the impression of depth.</p>
<p>That practice has caused problems for modern conservators. Azurite is a copper mineral that can turn green or darken in some conditions, and a painting that seemed blue when it left the studio may now show patches of dull colour where the underlying layer has altered. Examination under a microscope and chemical analysis of tiny samples can reveal the layers, and have shown that many blues thought to be pure ultramarine are not. These studies have also overturned an assumption that painters rarely saved on blue; the evidence suggests that, when a patron’s money ran out, many did.</p>
<p>The story of the pigment changed in 1826, when a French society offered a prize for a cheap, synthetic version, and within two years a chemist in Lyon and another in Germany had produced one. The artificial blue was chemically similar to the natural pigment, but because it was made from clay, soda and sulphur, it cost a tiny fraction of the price. Painters welcomed it, and the blue of the nineteenth century, in the work of the Impressionists and in the dyes of laundry, was in part an industrial product. Natural ultramarine is still sold, but for the most part to restorers and to artists who value the slightly uneven glitter that comes from its crystals.</p>` },
  items: [
    it('lsat-rdi-991', 2, 'detail', 'According to the passage, the finest blue was obtained from',
      ['the first washings of the kneaded dough', 'the last washings of the dough', 'azurite', 'the clay and soda used in synthetic versions', 'unground stone'],
      '<p>Paragraph 1: “The first washings produced the finest blue and later ones weaker shades.” {A}.</p>'),
    it('lsat-rdi-992', 3, 'detail', 'According to the passage, the artificial blue produced in the 1820s was made from',
      ['clay, soda and sulphur', 'lapis lazuli ground more finely', 'copper minerals', 'wax, resin and oil only', 'ground gold'],
      '<p>Paragraph 4 gives the ingredients. {A}. Wax, resin and oil were used in the natural process ({D}).</p>'),
    it('lsat-rdi-993', 3, 'function', 'The author mentions contracts that specified ultramarine in order to',
      ['show how the pigment’s cost made it a matter of agreement between patron and painter', 'prove that painters were dishonest', 'argue that blue robes were always symbolic', 'explain how the pigment was washed', 'describe the Afghan mines'],
      '<p>Paragraph 2 begins with expense giving the colour a role “in the arrangement of paintings and contracts alike”. {A}. The author calls the convention “probably less a matter of symbolism” ({C}).</p>'),
    it('lsat-rdi-994', 4, 'inference', 'The passage suggests that a modern conservator who finds green patches in a blue robe painted in this period might reasonably suspect that',
      ['the painter used azurite beneath a thin layer of ultramarine', 'the robe was always intended to be green', 'the painting used synthetic ultramarine', 'the patron supplied extra ultramarine', 'the lapis was poorly ground'],
      '<p>Paragraph 3: azurite can turn green or darken, and had been used in underpainting. {A}. Synthetic ultramarine did not exist until 1826 ({C}).</p>'),
    it('lsat-rdi-995', 4, 'inference', 'Which one of the following can most reasonably be inferred from the passage about the Impressionists’ blues?',
      ['Many of the blues they used were industrially produced rather than made from stone.', 'They used only natural ultramarine.', 'They refused to use blue.', 'Their blues were cheaper than gold because they used azurite.', 'They bought pigment from caravans.'],
      '<p>Paragraph 4 says the blue of the nineteenth century “was in part an industrial product”, naming the Impressionists. {A}. {B} contradicts that.</p>'),
    it('lsat-rdi-996', 5, 'author’s view', 'The passage suggests which one of the following about the convention of painting the Virgin’s robes blue?',
      ['It probably owed as much to display of a patron’s spending as to religious symbolism.', 'It was invented by synthetic-pigment makers.', 'It was required by law.', 'It reflected the cloth that she actually wore.', 'It was abandoned because azurite turned green.'],
      '<p>Paragraph 2 says the convention was “probably less a matter of symbolism than of display” and that her real cloth was plain. {A}.</p>'),
    it('lsat-rdi-997', 5, 'application', 'Which one of the following findings would most weaken the passage’s claim that painters often saved on blue when money ran out?',
      ['Analysis of a large sample of altarpieces from the period finds pure ultramarine in nearly every blue passage, whatever the patron’s wealth.', 'Some paintings contain azurite.', 'Synthetic ultramarine was invented in 1828.', 'Ultramarine was costly.', 'Conservators use microscopes.'],
      '<p>The claim rests on analyses showing many blues that are not pure ultramarine. A large sample showing pure ultramarine nearly everywhere would count against it. {A}. The other options are consistent with the passage.</p>'),
  ],
};
})();

// ---- di-mycorrhizal-networks ----
export const di_mycorrhizal_networks = (() => {
// LSAT RC passage (natural science): fungal networks in forests. Original, written for fibub.
const it = rc('p77');
return {
  group: 'p77',
  passage: { title: 'Passage: the fungal threads under the forest', passage: `<p>Most land plants do not take up nutrients through their roots alone. Their roots are wrapped or penetrated by fungi in an arrangement called a mycorrhiza, from the Greek words for fungus and root. The fungus sends fine threads, many times thinner than a root hair, through the soil, where they reach phosphorus and nitrogen that the plant could not otherwise find. In return the plant gives the fungus sugars made by photosynthesis, and in some forests the fungi receive a substantial share of the sugar that a tree produces. The partnership is ancient: fossils suggest that it existed when plants first colonised land, some four hundred million years ago.</p>
<p>The fungal threads of one individual may spread through a great area of soil, and the threads of different trees can join. In the 1990s, a Canadian researcher, Suzanne Simard, planted young birch and fir trees together and fed one species air containing a radioactive form of carbon. Some of the labelled carbon later appeared in the other species, and she concluded that it had travelled through the fungal links. Her study was widely reported, and the phrase "wood wide web" entered popular speech, often accompanied by the idea that older "mother trees" nurture their seedlings and that the forest behaves as a cooperative whole.</p>
<p>Later work has been more cautious. The experiments confirm that carbon and other substances can move through fungal networks, but they do not show that the movement benefits the receiving tree. A fungus that receives sugar from one plant may simply pass it to whichever plant offers the best return, and some seedlings seem to gain very little from the connection. Several reviews have found that evidence for transfers large enough to affect survival in natural forests is thin. Others point out that the networks have been mapped in only a handful of forests, and that laboratory pots are different from the soil of a mountainside.</p>
<p>What has been established is still considerable. Seedlings that grow within a mature tree's fungal network establish themselves faster than those cut off from it, probably because they join an existing supply of nutrients at once rather than building their own. Experiments in which fungal networks were disrupted show that a forest's species mix changes, because some trees depend on fungi more than others. Fungi also appear to carry chemical signals: in a few studies, plants linked to an insect-attacked neighbour increased their production of defensive compounds before being attacked themselves, though other researchers have not been able to repeat this.</p>
<p>The dispute is not a contest between a true story and a false one. It is a reminder that the vivid summary of a finding can travel faster than the evidence, and that a network which exists may serve its members very differently from the way in which a cooperative society serves its own.</p>` },
  items: [
    it('lsat-rdi-1001', 2, 'detail', 'According to the passage, in a mycorrhiza the plant provides the fungus with',
      ['sugars made by photosynthesis', 'phosphorus and nitrogen', 'radioactive carbon', 'fossils', 'thicker roots'],
      '<p>Paragraph 1: "In return the plant gives the fungus sugars". {A}. Phosphorus and nitrogen flow the other way ({B}).</p>'),
    it('lsat-rdi-1002', 3, 'detail', 'According to the passage, the radioactive carbon in the 1990s experiment was',
      ['fed to one species and later detected in the other species', 'fed to both species at once', 'found only in the fungus', 'placed in the soil around old trees', 'absent from the second species'],
      '<p>Paragraph 2 says one species received it and some labelled carbon later appeared in the other. {A}.</p>'),
    it('lsat-rdi-1003', 3, 'inference', 'The passage suggests that later researchers were cautious about the "mother tree" idea mainly because',
      ['showing that a substance moves between trees does not show that the receiving tree is helped', 'the radioactive carbon harmed the seedlings', 'fungal networks were found not to exist', 'seedlings always gain a great deal from the connection', 'the experiments were done in forests rather than in pots'],
      '<p>Paragraph 3: the experiments "confirm that carbon ... can move ... but they do not show that the movement benefits the receiving tree". {A}. {C} contradicts the passage, which says networks exist. {E} reverses the criticism: the worry is about laboratory pots.</p>'),
    it('lsat-rdi-1004', 4, 'inference', 'It can be inferred from the passage that a fungus connected to several plants might',
      ['direct sugar toward the plant that gives it the best return', 'give equal sugar to every plant regardless of what it receives', 'cause all plants to produce the same defensive compounds', 'stop all transfer between plants', 'be older than land plants'],
      '<p>Paragraph 3 says a fungus "may simply pass it to whichever plant offers the best return". {A}. The passage dates the partnership to when plants first colonised land, so {E} is wrong.</p>'),
    it('lsat-rdi-1005', 4, 'function', 'The author mentions the disruption experiments in the fourth paragraph primarily to',
      ['give evidence that fungal networks matter to the makeup of a forest even if transfers between trees are uncertain', 'prove the "mother tree" idea', 'show that networks cannot be disrupted', 'argue that fungi are plants', 'criticise the use of radioactive carbon'],
      '<p>The paragraph begins "What has been established is still considerable". The experiments show networks affect which trees do well. {A}. They do not prove nurturing ({B}).</p>'),
    it('lsat-rdi-1006', 5, 'application', 'Which one of the following findings would most support the claim that "mother trees" help their seedlings survive in natural forests?',
      ['In an unmanaged forest, seedlings attached to a large tree\'s network survive drought at markedly higher rates than seedlings of the same species cut off from it by a barrier.', 'A radioactive tracer is detected in a fungus.', 'Seedlings grown in pots show faster growth with fungi.', 'Older trees produce more sugar than younger ones.', 'Fungi are found in a mountain forest.'],
      '<p>The criticism was that evidence of survival benefit in natural forests is thin. A natural-forest comparison showing higher survival is the missing evidence. {A}. The rest fall short, as paragraph 3 explains.</p>'),
    it('lsat-rdi-1007', 5, 'author\'s view', 'The author\'s last sentence most strongly suggests that',
      ['a network that links trees need not work in the cooperative way that popular accounts imply', 'fungal networks have no effect on forests', 'cooperative societies are always more efficient than forests', 'the original experiment was fraudulent', 'popular accounts are always wrong'],
      '<p>The sentence says a network "which exists may serve its members very differently from the way in which a cooperative society" does. {A}. The author does not call the original work fraudulent ({D}) and says the dispute is not a contest between true and false.</p>'),
  ],
};
})();

// ---- di-scribal-errors ----
export const di_scribal_errors = (() => {
// LSAT RC passage (humanities): copying errors and the family trees of manuscripts. Original, written for fibub.
const it = rc('p78');
return {
  group: 'p78',
  passage: { title: 'Passage: the mistakes that copyists made', passage: `<p>Before printing, every copy of a text was made by hand, and every copyist made mistakes. A tired scribe skipped a line because two lines ended with the same word, or wrote a familiar word in place of a rare one, or mistook one letter for another that looked similar. For a long time, editors regarded these errors only as a nuisance to be removed. In the nineteenth century, scholars, above all those who studied classical Latin and Greek, came to see that the errors could also be used as evidence, much as a detective reads a smudge that a careless eye would wipe away. A mistake, once made, was usually copied along with everything else.</p>
<p>The reasoning goes as follows. If two manuscripts share an unusual mistake, it is very unlikely that two scribes made the same one by coincidence; far more probably, both were copied from a common ancestor that already contained it. By comparing the errors in all surviving copies, a scholar can sort them into families, and construct a diagram, called a stemma, that shows which copies descend from which. The method matters because the family tree tells the editor which witnesses are independent. Ten copies that all descend from a single lost original in a single monastery count as one voice, not ten. An editor who counted heads and chose the reading found in most manuscripts would simply follow the family that was copied most often.</p>
<p>The stemma also guides the choice of readings. Where two independent branches agree, their reading very probably comes from the ancestor of both. Where they disagree, the editor can ask which reading would more easily have produced the other. Scribes tend to simplify, so the harder reading is often the older. A phrase that a copyist might have replaced with something easier is more likely to be original than the easy phrase that fits everything.</p>
<p>The method has limits, which scholars have been frank about. It assumes that each copy descends from one source, whereas a scribe working with two manuscripts open on the desk may blend them, so that the branches of the tree grow together. It also assumes that scribes copied faithfully, but some, who were learned, corrected what they took to be errors and sometimes introduced new ones. And in cases where only one or two copies survive, the method has nothing to compare.</p>
<p>Computing has revived the approach. Software borrowed from biology, which builds family trees of species from differences in DNA, can analyse hundreds of manuscripts at once and indicate which branches are most probable. The programs do not decide what the author wrote, but they show the editor how the evidence is arranged, and so make a choice more open to checking than a judgement made by eye.</p>` },
  items: [
    it('lsat-rdi-1011', 2, 'detail', 'According to the passage, a stemma is',
      ['a diagram showing which manuscript copies descend from which', 'a kind of copying error', 'a manuscript kept in a monastery', 'a computer program', 'a rare word replaced by a familiar one'],
      '<p>Paragraph 2 defines it. {A}.</p>'),
    it('lsat-rdi-1012', 3, 'detail', 'According to the passage, why does the method treat ten copies from a single lost original as "one voice"?',
      ['They share a common source, so they are not independent witnesses to what the author wrote.', 'They were all made in the same year.', 'Each of them contains the same number of errors.', 'The original was written in a different language.', 'No scribe copied more than one of them.'],
      '<p>Paragraph 2: the tree tells which witnesses are independent, and copies of a single original are not. {A}.</p>'),
    it('lsat-rdi-1013', 3, 'inference', 'The passage suggests that an editor who always chose the reading found in the greatest number of manuscripts would',
      ['risk following the most frequently copied family rather than the best evidence', 'always choose the earliest reading', 'ignore every scribal error', 'be using a stemma', 'produce the same edition as an editor using software'],
      '<p>The passage says that head-counting "would simply follow the family that was copied most often". {A}.</p>'),
    it('lsat-rdi-1014', 4, 'inference', 'It can be inferred that, if two surviving manuscripts disagree and one contains a harder reading than the other, the author of the passage would say that',
      ['the harder reading may well be the older one, because scribes tend to simplify', 'the easier reading must be older', 'both readings are certainly wrong', 'the manuscripts must be from the same family', 'the stemma has no use'],
      '<p>Paragraph 3: "Scribes tend to simplify, so the harder reading is often the older." {A}. The passage says "often", not always, so there is no certainty.</p>'),
    it('lsat-rdi-1015', 4, 'function', 'The author mentions a scribe working with two manuscripts open on the desk primarily to',
      ['illustrate a way in which the assumption of a simple family tree can fail', 'prove that scribes were lazy', 'explain how the stemma is drawn', 'show that most manuscripts are lost', 'defend the nineteenth-century scholars'],
      '<p>The sentence follows the claim that the method "assumes that each copy descends from one source". The blended copy defeats the assumption. {A}.</p>'),
    it('lsat-rdi-1016', 5, 'application', 'Which one of the following situations would be most difficult for the method described in the passage?',
      ['A text survives in a single manuscript, with no other copy to compare it with.', 'A text survives in forty manuscripts from three families.', 'A text has several copies that share one distinctive error.', 'A text exists in two independent branches that disagree at a few points.', 'A text has a scribe\'s note naming the source copied.'],
      '<p>Paragraph 4: "where only one or two copies survive, the method has nothing to compare." {A}.</p>'),
    it('lsat-rdi-1017', 5, 'inference', 'Which one of the following is most strongly supported by the passage\'s final paragraph?',
      ['Software can display how the evidence is arranged but leaves the decision about the author\'s words to the editor.', 'Software has made editors unnecessary.', 'Biologists wrote the original manuscripts.', 'Software can read the handwriting of any scribe.', 'Editors no longer need to compare manuscripts.'],
      '<p>"The programs do not decide what the author wrote, but they show the editor how the evidence is arranged." {A}.</p>'),
  ],
};
})();

// ---- di-soft-body-fossils ----
export const di_soft_body_fossils = (() => {
// LSAT RC passage (natural science): the soft-bodied gap in the fossil record. Original, written for fibub.
const it = rc('p197');
return {
  group: 'p197',
  passage: { title: 'Passage: the animals that left no bones', passage: `<p>For more than a century, students have been taught that complex animals appeared with startling suddenness about five hundred and forty million years ago. Below a certain layer of rock the fossils are tiny or strange; above it, in the span geologists call the Cambrian, shells, spines and jointed limbs appear in profusion, as though evolution had suddenly begun to innovate. The picture is vivid, but it rests on an uncomfortable fact about what fossils are. Most of the animals that have ever lived did not turn to stone. A creature fossilises only if it is buried quickly, before scavengers and bacteria can dissolve it, and the parts most likely to survive burial are those that were already hard: shell, bone, teeth.</p>
<p>The bias is not a minor correction. In a few places, remarkable deposits preserve soft tissue in fine detail, and these sites have been disproportionately informative. Typically they formed where mud settled in water so poor in oxygen that few scavengers could live there, so that a worm, a jellyfish or the gut of a shrimp was sealed beneath a blanket of sediment before it decayed. Such sites reveal that many Cambrian communities were dominated by animals with no hard parts at all, which would otherwise be unknown. In a typical ordinary deposit, perhaps only a few in a hundred of the species that once lived in the water are represented. It follows that a count of species from ordinary fossil beds cannot be taken at face value.</p>
<p>Some palaeontologists have drawn from this the conclusion that the Cambrian explosion was in part an artefact. If the first animals had no skeletons, they would leave almost no trace, and the sudden crop of shelled fossils would then mark not the origin of animals but the moment when some of them began to build hard parts. Support for this reading comes from the genetic comparison of living species, which suggests that major animal lineages diverged well before the Cambrian. But the genetic dates carry wide margins of error, and they are calibrated, in part, against the very fossils whose reliability is in question.</p>
<p>The case for an early, hidden history is therefore plausible but unproven. Against it stands the observation that the exceptional deposits of the age just before the Cambrian, where soft bodies are well preserved, contain mostly forms unlike the later animals, and not the ancestors of familiar groups hidden among them. The evidence suggests that something real changed at the start of the Cambrian, even if the change was less abrupt than the textbook account implies. What is clear is that the record of the earliest animals is better described as a sample than as a census, and that any claim about the rise of animal life has to begin by asking what kinds of animals the rocks were capable of keeping.</p>` },
  items: [
    it('lsat-rdi-1461', 2, 'detail', 'According to the passage, an animal is most likely to become a fossil if',
      ['it is buried quickly and has parts that were already hard', 'it lived in the open sea far from the shore', 'it was eaten by scavengers soon after death', 'it lived before the Cambrian', 'it had a soft body in well-oxygenated water'],
      '<p>Paragraph 1: fossilisation requires quick burial, and hard parts survive best. {A}. Scavengers and bacteria destroy remains.</p>'),
    it('lsat-rdi-1462', 2, 'detail', 'According to the passage, the exceptional deposits that preserve soft tissue typically formed in',
      ['water so low in oxygen that few scavengers could live there', 'shallow, well-oxygenated lagoons', 'dry desert basins', 'regions where volcanoes were erupting', 'rivers that carried coarse gravel'],
      '<p>Paragraph 2 says such sites formed where mud settled "in water so poor in oxygen that few scavengers could live there". {A}.</p>'),
    it('lsat-rdi-1463', 3, 'inference', 'The passage most strongly supports which one of the following?',
      ['A count of species from ordinary fossil beds is likely to understate the diversity of the animals that lived there.', 'Soft-bodied animals did not exist before the Cambrian.', 'Genetic comparisons give precise dates for the origin of animal lineages.', 'The Cambrian explosion has been shown to be entirely an artefact.', 'Animals with shells were less numerous than animals without them in every community.'],
      '<p>Paragraph 2: only a few in a hundred species may be represented, so counts "cannot be taken at face value". {A}. {D} overstates, since the author calls the case "plausible but unproven".</p>'),
    it('lsat-rdi-1464', 3, 'function', 'The author mentions that genetic dates are "calibrated, in part, against the very fossils whose reliability is in question" in order to',
      ['point out a weakness in the evidence that seems to support an early origin for animals', 'prove that fossils are reliable after all', 'argue that genetic methods are useless', 'show that skeletons evolved late', 'explain why oxygen levels in water matter'],
      '<p>The sentence follows the support from genetics and is introduced by "But". It shows a circularity that limits the evidence. {A}. It does not call genetics "useless" ({C}); the author says the case is plausible.</p>'),
    it('lsat-rdi-1465', 4, 'inference', 'It can be inferred that, if the first animals had no hard parts, the textbook picture of a sudden appearance of animals would be',
      ['misleading, because it would mark the arrival of skeletons rather than the arrival of animals', 'confirmed in every detail', 'unaffected, because fossils record all animals equally', 'irrelevant to the Cambrian', 'a proof that genetic dating is accurate'],
      '<p>Paragraph 3 spells this out: the shelled fossils would "mark not the origin of animals but the moment when some of them began to build hard parts". {A}.</p>'),
    it('lsat-rdi-1466', 4, 'inference', 'The author’s reference to the exceptional deposits from just before the Cambrian most strongly suggests that',
      ['soft-bodied animals of that time were mostly unlike the ancestors of later familiar groups, which counts against a long hidden history', 'the Cambrian explosion never happened', 'all animals before the Cambrian were hard-bodied', 'genetic dating is entirely accurate', 'oxygen-poor water is needed for any animal to live'],
      '<p>Paragraph 4: those deposits "contain mostly forms unlike the later animals", so a hidden ancestry is not what they show. {A}. {B} is too strong, since the author concludes the change was "less abrupt" but still real.</p>'),
    it('lsat-rdi-1467', 5, 'application', 'Which one of the following discoveries would most strengthen the view that animals had a long hidden history before the Cambrian?',
      ['Well-preserved soft-bodied fossils from rocks older than the Cambrian that closely resemble the ancestors of several later groups', 'A new count showing that ordinary beds hold many hard-shelled species', 'Genetic dates recalibrated against the same Cambrian shells', 'A deposit from the Cambrian containing only shells', 'Evidence that scavengers were abundant in oxygen-poor water'],
      '<p>Paragraph 4 says that the pre-Cambrian exceptional deposits show mostly forms unlike later animals; the opposite finding would support a hidden history. {A}. {C} would repeat the circularity noted in paragraph 3.</p>'),
  ],
};
})();

// ---- di-fresnel-lenses ----
export const di_fresnel_lenses = (() => {
// LSAT RC passage (humanities / history of technology): lighthouse lenses. Original, written for fibub.
const it = rc('p198');
return {
  group: 'p198',
  passage: { title: 'Passage: a lamp and a ring of glass', passage: `<p>Until the early nineteenth century, the lights that warned ships of rocks were a great deal feebler than the ships needed. Most were open coal fires or clusters of oil lamps, and the best of them were backed by polished metal mirrors that reflected only part of the lamp’s light. Mariners complained that coastal lights were often invisible in haze and, worse, that they were mistaken for the lamps of villages. A wreck on a dark night could be blamed on a light that had in fact been burning, and keepers who spent their evenings trimming wicks and polishing reflectors had no better equipment to improve.</p>
<p>The solution came from an engineer who had no interest in the sea. Augustin Fresnel, a French physicist working on the nature of light, designed a lens built not as a single thick block of glass but as a set of concentric rings, each ring cut at its own angle so that it bent light toward a common direction. A conventional lens of the same strength would have been too heavy to make, too costly and so thick that the glass itself would swallow much of the light. The ring design was thin and light, could be assembled from separate pieces and lost far less light in passing through. A lamp placed at its centre sent a beam many miles over the water.</p>
<p>The new lens changed the practice of lighthouses in ways that went beyond brightness. Because the optic gathered light in a narrow beam, designers could arrange for the lens to turn, so that a watcher on a ship would see a flash at regular intervals. The pattern of flashes, such as one flash every ten seconds or two flashes followed by a pause, served as a signature that distinguished one light from another, and a navigator who timed the interval could tell exactly which light he was seeing. The lens also required a different kind of keeper, since the machinery and clockwork needed daily attention, and lighthouse services began to publish manuals and train their staff.</p>
<p>The adoption was not instantaneous. Early lenses were expensive, and officials who had to pay for them wanted proof that they were needed. Some countries, eager to protect investment in older equipment, were slow to change, and many lights in out-of-the-way places kept their old mirrors for decades after the new design had proved itself. Even so, by the later decades of the century the lens had become the standard throughout the maritime world. Its success owed little to the gradual improvement of existing lights and much to the fact that someone had asked how light behaves, not how a fire might be made brighter.</p>` },
  items: [
    it('lsat-rdi-1471', 2, 'detail', 'According to the passage, mariners complained before the new lens that coastal lights were',
      ['sometimes invisible in haze and mistaken for the lamps of villages', 'too bright for the keepers to tend', 'always placed in the wrong position', 'usually powered by electricity', 'too expensive for ships to use'],
      '<p>Paragraph 1: lights were "invisible in haze" and "mistaken for the lamps of villages". {A}.</p>'),
    it('lsat-rdi-1472', 2, 'detail', 'According to the passage, a conventional lens of the same strength as the ring lens would have been',
      ['too heavy and costly, and so thick that the glass would absorb much of the light', 'lighter than the ring design', 'easier to assemble from separate pieces', 'unable to focus light at all', 'turned by clockwork'],
      '<p>Paragraph 2: "too heavy to make, too costly and so thick that the glass itself would swallow much of the light". {A}.</p>'),
    it('lsat-rdi-1473', 3, 'inference', 'It can be inferred from the passage that the use of flash patterns depended on',
      ['the lens gathering light into a narrow beam that could be turned', 'the use of open coal fires', 'the training of sailors in physics', 'the replacement of lenses with mirrors', 'the cost of the lens falling'],
      '<p>Paragraph 3: "Because the optic gathered light in a narrow beam, designers could arrange for the lens to turn". {A}.</p>'),
    it('lsat-rdi-1474', 3, 'function', 'The author mentions that Fresnel was an engineer "who had no interest in the sea" primarily to',
      ['suggest that the advance came from outside the practice it transformed', 'criticise lighthouse keepers', 'argue that sailors did not need better lights', 'show that Fresnel was careless', 'explain why the lens was expensive'],
      '<p>The passage ends: success owed "little to the gradual improvement of existing lights and much to" someone asking how light behaves. {A}. It is not a criticism of Fresnel ({D}).</p>'),
    it('lsat-rdi-1475', 4, 'inference', 'Based on the passage, which one of the following is the most likely reason that some remote lights kept old mirrors for decades?',
      ['The cost of the new lenses and the wish to protect earlier investment made officials slow to replace them.', 'The old mirrors gave a brighter beam than the new lens.', 'Remote lights were not required to show a pattern.', 'Fresnel refused to sell lenses abroad.', 'Keepers in remote places had no clockwork.'],
      '<p>Paragraph 4: lenses were expensive and some countries sought to "protect investment in older equipment". {A}. {B} contradicts the passage.</p>', 'Choosing a reason that the text does not give.'),
    it('lsat-rdi-1476', 4, 'inference', 'The passage most strongly suggests that which one of the following was a consequence of the new lens?',
      ['Lighthouse services began to publish manuals and train staff to operate the equipment.', 'Lighthouse keepers were no longer needed.', 'Ships stopped using navigational lights.', 'Coastal fires were improved to give a brighter light.', 'The number of coastal lights fell sharply.'],
      '<p>Paragraph 3: the machinery needed daily attention, and services "began to publish manuals and train their staff". {A}. Keepers were not made unnecessary ({B}); they required a different kind of skill.</p>'),
    it('lsat-rdi-1477', 5, 'application', 'The reasoning in the last sentence of the passage is most closely paralleled by which one of the following?',
      ['A breakthrough in medicine comes from a chemist who asks how molecules bind, not from a physician trying to make existing remedies stronger.', 'A baker improves a loaf by adding more flour.', 'A traveller finds a faster road by following a map.', 'A teacher improves results by assigning more homework.', 'A builder repairs a wall by replacing the damaged bricks.'],
      '<p>The closing claim is that the advance came from asking a basic question about nature, not from improving the existing practice step by step. {A} matches. The others are incremental improvements.</p>'),
  ],
};
})();

// ---- di-necessity-defence ----
export const di_necessity_defence = (() => {
// LSAT RC passage (law): the defence of necessity. Original, written for fibub.
const it = rc('p305');
return {
  group: 'p305',
  passage: { title: 'Passage: breaking a rule to avoid a worse harm', passage: `<p>Imagine that a hiker, caught by a blizzard far from help, forces the door of an empty mountain cabin and burns a chair to keep from freezing. On its face she has committed trespass, damage to property and theft of fuel. Yet few legal systems would convict her. Most recognise a defence of necessity, which excuses or justifies conduct that would otherwise be an offence when it is the only reasonable way of avoiding a greater harm. Courts usually demand that the danger be imminent, that no lawful alternative be available, that the harm caused be less than the harm avoided, and that the defendant not have created the danger herself.</p>
<p>Scholars disagree about what the defence does. On one view, necessity is a justification: the act was right, because the world was better with the chair burned than with the hiker dead. On another, it is merely an excuse: the act was wrong, but a person in her position cannot fairly be blamed for it. The difference has practical force. If the act is justified, the owner of the cabin who returns in the middle of the storm may not lawfully throw her out, and a passer-by is entitled to help her. If it is merely excused, the owner’s resistance may itself be lawful, since he is facing a wrongful intrusion. Most systems have not made the choice explicit, and their rules are often an uneasy blend.</p>
<p>The criminal law is more reluctant when the harm to be avoided is paid for with a human life. Courts have generally held that necessity is no defence to murder, on the ground that one life cannot be weighed against another, even when the numbers seem to favour the choice. Some jurisdictions allow the circumstances to reduce the sentence instead. In civil law the doctrine is more generous but less free. A person who takes another’s property from necessity is often required to pay for what she used, on the principle that the owner should not bear the whole cost of a stranger’s misfortune. The hiker would owe the value of the chair, though she would not be punished.</p>
<p>Defendants who plead necessity often fail, usually because the court finds that a lawful alternative existed. A driver who exceeds the speed limit to carry an ill friend to hospital will be asked why an ambulance was not called, and if the answer is that none could have arrived in time, the defence has a chance; if the answer is that driving seemed quicker, it does not. The defence therefore does not give permission to break rules whenever the rules are inconvenient. It protects those who had no good choice, and it asks courts to examine, case by case, whether that was true.</p>` },
  items: [
    it('lsat-rcd-2001', 2, 'detail', 'According to the passage, courts usually require that, for the defence of necessity to succeed, the defendant',
      ['not have created the danger herself', 'have been unaware of the law', 'have paid for the property in advance', 'be a person of good character', 'have acted on the advice of a lawyer'],
      '<p>Paragraph 1 lists the conditions, including that the defendant "not have created the danger herself". {A}. The other options are not mentioned as requirements.</p>'),
    it('lsat-rcd-2002', 3, 'inference', 'It can be inferred from the passage that if necessity is treated purely as an excuse rather than as a justification, then',
      ['the owner of the cabin might lawfully resist the hiker’s intrusion', 'the hiker would be required to pay a fine', 'a passer-by would be obliged to assist the hiker', 'the hiker’s act would have been the right one', 'necessity could not be pleaded to any charge'],
      '<p>Paragraph 2: if it is merely excused, "the owner’s resistance may itself be lawful." {A}. {D} describes the justification view.</p>', 'Reversing the two views.'),
    it('lsat-rcd-2003', 3, 'detail', 'According to the passage, why have courts generally refused to accept necessity as a defence to murder?',
      ['They hold that one life cannot be weighed against another', 'They believe murder is rarely committed from necessity', 'They consider the danger never to be imminent', 'They require the defendant to pay damages', 'They have never considered the question'],
      '<p>Paragraph 3 gives the reason directly. {A}.</p>'),
    it('lsat-rcd-2004', 3, 'inference', 'The passage most strongly suggests that a hiker who burns the chair would, under the civil law described,',
      ['be expected to pay the value of what she used without being punished', 'be punished but owe nothing', 'owe nothing and face no penalty', 'be required to rebuild the cabin', 'be required to leave the region'],
      '<p>Paragraph 3: "The hiker would owe the value of the chair, though she would not be punished." {A}.</p>'),
    it('lsat-rcd-2005', 4, 'inference', 'The passage most strongly supports which one of the following about the driver who speeds to take a friend to hospital?',
      ['The defence has a chance if she can show that no ambulance could have arrived in time.', 'The defence will fail even if no lawful alternative existed.', 'She is permitted to break any other rule that is inconvenient.', 'Her defence depends on whether she paid for fuel.', 'She is protected whether or not another way was available.'],
      '<p>Paragraph 4 says exactly this about the ambulance question. {A}. {C} and {E} contradict the final sentences.</p>'),
    it('lsat-rcd-2006', 4, 'inference', 'Which one of the following can most reasonably be inferred from the passage?',
      ['Legal systems have often applied necessity without deciding whether it is a justification or an excuse.', 'All legal systems have chosen the justification view.', 'Necessity applies only to crimes against property.', 'Courts never examine alternatives.', 'The civil law refuses to recognise necessity.'],
      '<p>Paragraph 2: "Most systems have not made the choice explicit, and their rules are often an uneasy blend." {A}. {E} contradicts paragraph 3, which calls the civil doctrine "more generous."</p>'),
    it('lsat-rcd-2007', 5, 'application', 'A sailor, whose boat is sinking in a lake, ties up at a private jetty and uses a locked boathouse to shelter from a storm; she had ignored three clear weather warnings and set out anyway. Based on the passage, which one of the following is most likely true?',
      ['A court might reject a necessity defence because she helped create the danger herself.', 'The defence will certainly succeed because the danger was imminent.', 'The defence is unavailable for any offence against property.', 'The court will decide that the jetty owner may not complain.', 'The defence succeeds because the harm avoided was greater.'],
      '<p>One condition in paragraph 1 is that the defendant not have created the danger. Ignoring warnings and setting out anyway puts that in doubt. {A}. The others claim more than the passage supports.</p>'),
  ],
};
})();

// ---- di-singing-dunes ----
export const di_singing_dunes = (() => {
// LSAT RC passage (natural science): booming sand dunes. Original, written for fibub.
const it = rc('p306');
return {
  group: 'p306',
  passage: { title: 'Passage: the dunes that hum', passage: `<p>Travellers crossing certain deserts have reported for centuries that the dunes make music. When sand slides down the steep face of a dune, a low, droning note rises from it, loud enough to be heard a few kilometres away and lasting as long as the sand moves. Listeners have compared it to a distant aircraft or a low organ pipe, and a walker who slides down the slope on her heels can start it. Only a minority of dunes do this. Those that boom tend to share a recipe: the sand must be dry, its grains must be rounded and of nearly the same size, usually a few tenths of a millimetre across, and their surfaces must be clean enough that dust does not coat them. Sand taken from the same dune on a damp day produces nothing at all.</p>
<p>An early explanation held that the whole dune acted like the body of a drum, so that the pitch depended on its size and shape. That idea has not survived measurement. The note of a given dune is remarkably steady, close to a hundred vibrations a second for many dunes, and it does not change when a smaller or larger patch of the slope is set sliding. What does change it is the sand. Dunes made of coarser grains give a different note from those of finer grains, which suggests that the sound originates in the grains’ own motion rather than in the dune’s shape.</p>
<p>The current account runs as follows. When an avalanche begins, layers of sand slide over one another. Collisions between grains in the sheared layer send out vibrations, and under the right conditions these become synchronised, so that countless grains move in time with one another and produce a single pure tone instead of a hiss. The slope beneath, whose layers of loose sand and firmer sand differ in stiffness, then traps the sound and carries it, much as a pipe amplifies a vibrating reed. This helps explain why a handful of the same sand poured in a laboratory makes only a faint squeak: the grains can start the vibration, but the dune supplies the amplifier.</p>
<p>The conditions for singing show how delicate the effect is. Moisture forms tiny bridges of water between grains and damps the vibrations. Dust coats the surfaces and makes the collisions soft. Even a change in wind can matter, since it sorts and polishes the sand, and dunes that have been silent for years have been reported to sing again after a season of strong winds. Researchers have therefore suggested that the sound of a dune can serve as a quick, rough indicator of the state of its grains.</p>` },
  items: [
    it('lsat-rcd-2008', 2, 'detail', 'According to the passage, which one of the following is true of dunes that boom?',
      ['Their sand is dry, rounded and of nearly uniform size.', 'Their sand is always damp.', 'They are always larger than silent dunes.', 'Their grains are coated in dust.', 'Their note varies with the size of the avalanche.'],
      '<p>Paragraph 1 gives the recipe. {A}. Damp sand and dust prevent singing; the note does not depend on how much slope slides (paragraph 2).</p>'),
    it('lsat-rcd-2009', 3, 'detail', 'According to the passage, why did the drum explanation fail?',
      ['The note of a dune stays steady when the size of the sliding patch changes, but varies with the grains.', 'Dunes produce no note at all.', 'Drums make no sound in the desert.', 'The note changes whenever the dune grows.', 'The dune’s shape was never measured.'],
      '<p>Paragraph 2: the note "does not change" when a smaller or larger patch slides, but does change with the sand. {A}.</p>'),
    it('lsat-rcd-2010', 3, 'inference', 'The passage suggests that sand from a booming dune, poured in a laboratory, makes only a faint squeak because',
      ['the laboratory pile lacks the sloping structure that traps and amplifies the sound', 'the sand is too wet', 'the grains lose their roundness in transport', 'grains cannot vibrate in a laboratory', 'the laboratory air is too warm'],
      '<p>Paragraph 3: the grains start the vibration "but the dune supplies the amplifier." {A}. Dampness and roundness are not what the passage offers here.</p>'),
    it('lsat-rcd-2011', 4, 'inference', 'It can be inferred from the passage that a dune that stops booming and later booms again after strong winds probably',
      ['has had its grains sorted or cleaned by the wind', 'has become larger', 'has become damper', 'has changed its location', 'has had its grains coated with dust'],
      '<p>Paragraph 4: wind "sorts and polishes the sand" and previously silent dunes sing again after strong winds. {A}. {E} would silence a dune.</p>'),
    it('lsat-rcd-2012', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['Two dunes made of grains of different sizes may give different notes.', 'All dunes of the same size produce the same note.', 'The pitch of a dune depends on its length.', 'Wet sand produces the loudest booming.', 'Booming requires wind at the moment of sliding.'],
      '<p>Paragraph 2: "Dunes made of coarser grains give a different note from those of finer grains." {A}.</p>'),
    it('lsat-rcd-2013', 4, 'detail', 'According to the passage, the role of the layers of the slope beneath the sliding sand is to',
      ['trap and carry the sound, somewhat as a pipe amplifies a reed', 'create the vibration by themselves', 'dampen the vibration', 'keep the grains dry', 'determine the colour of the sand'],
      '<p>Paragraph 3: the slope "traps the sound and carries it". {A}.</p>'),
    it('lsat-rcd-2014', 5, 'application', 'A researcher finds that sand from a silent dune, once washed, dried and sieved to uniform grains, squeaks when poured in the laboratory just as sand from a booming dune does. Which one of the following is best supported by the passage?',
      ['The original silence may have been caused by damp, dust or mixed grain sizes on the dune.', 'The dune’s shape is what normally gives it a note.', 'Washing sand makes grains irregular.', 'Silent dunes contain no sand.', 'A booming dune requires a drum-like shape.'],
      '<p>The passage names moisture, dust and uneven grains as the things that prevent singing; washing, drying and sieving would remove them. {A}. {B} is the rejected drum explanation.</p>'),
  ],
};
})();

// ---- di-mantis-shrimp-vision ----
export const di_mantis_shrimp_vision = (() => {
// LSAT RC passage (natural science): the eyes of mantis shrimp. Original, written for fibub.
const it = rc('p405');
return {
  group: 'p405',
  passage: { title: 'Passage: a crustacean with too many colour receptors', passage: `<p>Humans see colour with three kinds of light-sensitive cell in the retina, each tuned to a different part of the spectrum. The brain compares their signals, and from the differences it builds the experience of hue. For a long time it was assumed that more kinds of receptor would mean finer colour vision, and so researchers were intrigued to learn that mantis shrimps, predatory crustaceans of tropical seas, have between twelve and sixteen kinds of receptor in their eyes. These animals also see polarised light, the orientation of light waves, which humans cannot detect without instruments. Early reports described their vision as the richest in the animal kingdom.</p>
<p>The reports were tested by an experiment as simple as it was revealing. Researchers trained mantis shrimps to approach a coloured target to receive food, then offered the animals a choice between that colour and others that were slightly different. If the shrimps had refined colour vision they should have been able to tell colours apart that differed only by a few nanometres of wavelength, as people can. They could not. A shrimp needed colours to differ by a good deal more before it reliably chose the correct one, and its performance was worse than that of a human, and worse than that of many animals with only two or three receptor types.</p>
<p>A leading explanation turns the human arrangement upside down. People compare the outputs of a few broad receptors, and the comparison takes brain tissue. The mantis shrimp seems to avoid comparison. Each of its receptor types is narrowly tuned to a particular band of wavelengths, and the animal appears to recognise a colour by which receptors fire, much as a person recognises a letter by its shape without computing anything. The method is fast and uses little neural machinery, an advantage for an animal that must strike at prey in a fraction of a second and whose brain is small. The price is poor discrimination between close shades, which the animal may rarely need, because the colours that matter to it, such as the markings of rivals and mates or the hue of prey against a reef, differ by a good deal.</p>
<p>The finding does not mean the original assumption was wrong in every case. It means that the number of receptors by itself says little about performance, and that what the animal does with their signals matters at least as much. Some researchers have suggested that the same reasoning may explain the shrimp’s polarised-light vision, which may serve in signalling to others of its species, since some of their body parts reflect polarised light in patterns that other animals cannot see. These ideas remain to be tested; for the moment, the shrimp’s eyes are best regarded as a strong reminder that the best engineering solution depends on what a creature needs to do, and that a feature which seems extravagant may in fact be a shortcut.</p>` },
  items: [
    it('lsat-rcd-2111', 2, 'detail', 'According to the passage, humans see colour by',
      ['comparing the signals of three kinds of receptor in the retina', 'recognising which of sixteen receptors fires', 'detecting the orientation of light waves', 'using polarised light', 'relying on a very small brain'],
      '<p>Paragraph 1: three kinds of cell, and the brain "compares their signals". {A}. The shrimp’s method is the alternative in paragraph 3 ({B}).</p>'),
    it('lsat-rcd-2112', 2, 'detail', 'In the experiment described in the second paragraph, the shrimps were',
      ['trained to approach a coloured target for food and then offered choices among similar colours', 'fed only on blue prey', 'shown polarised light only', 'raised in darkness', 'asked to compare shapes'],
      '<p>Paragraph 2 describes the training and the choice among slightly different colours. {A}.</p>'),
    it('lsat-rcd-2113', 3, 'inference', 'The results of the experiment most strongly suggest that',
      ['a large number of receptor types does not by itself give an animal fine colour discrimination', 'mantis shrimps are blind to colour', 'humans have more receptor types than mantis shrimps', 'animals with two receptor types see colour better than people', 'polarised light helps shrimps to tell colours apart'],
      '<p>The shrimps, with twelve to sixteen types, did worse than animals with two or three. {A}. They could tell colours apart when the difference was large, so they are not blind to colour ({B}).</p>'),
    it('lsat-rcd-2114', 3, 'detail', 'According to the passage, the leading explanation says that the mantis shrimp recognises colour by',
      ['which narrowly tuned receptors fire, with little comparison of signals', 'comparing the outputs of three broad receptors', 'measuring the temperature of the water', 'reading the polarisation of the target', 'learning the names of colours'],
      '<p>Paragraph 3: "the animal appears to recognise a colour by which receptors fire", avoiding comparison. {A}. {B} describes humans.</p>'),
    it('lsat-rcd-2115', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['A mantis shrimp would probably find it hard to tell apart two shades of the same colour that differ only slightly.', 'A mantis shrimp sees every colour more finely than humans do.', 'Mantis shrimps do not need to recognise colours.', 'A shrimp’s brain is larger than a human’s.', 'Close shades are important to a mantis shrimp’s survival.'],
      '<p>The experiment showed poor discrimination of close shades. {A}. The author says the animal may rarely need such discrimination ({E}), and mentions its small brain ({D}).</p>'),
    it('lsat-rcd-2116', 4, 'inference', 'The author’s explanation of why the shrimp’s method might be advantageous most strongly implies that',
      ['recognising colours directly takes less neural processing and so suits quick action', 'the shrimp’s brain is large enough to compare many receptors', 'prey colours always differ by only a few nanometres', 'polarised light is useless', 'rivals and mates are invisible to the shrimp'],
      '<p>Paragraph 3 says the method "is fast and uses little neural machinery, an advantage for an animal that must strike at prey in a fraction of a second". {A}. The author says the colours that matter differ by "a good deal" ({C} reverses this).</p>'),
    it('lsat-rcd-2117', 5, 'application', 'Suppose a scientist finds that one species of mantis shrimp lives only among coral that varies in tiny shades of a single colour, and that individuals of this species survive by choosing coral by exact shade. Which one of the following is most consistent with the passage’s reasoning?',
      ['The species may need finer discrimination than other shrimps and may have evolved some means of comparison, so its colour vision might differ from the pattern described.', 'The finding would prove that the number of receptors is irrelevant to every animal.', 'The finding would show that mantis shrimps cannot see colour.', 'The finding would show that polarised light is used to choose coral.', 'The finding would show that humans have the best vision of any animal.'],
      '<p>The passage argues that the shrimp’s poor discrimination suits what it usually needs, and that "the best engineering solution depends on what a creature needs to do". A species that does need fine shades might have a different solution. {A}. The passage does not say the number of receptors is irrelevant to every animal ({B}); it says the number "by itself says little".</p>', 'Choosing {B}, which overstates "says little" into "irrelevant".'),
  ],
};
})();

// ---- di-surnames ----
export const di_surnames = (() => {
// LSAT RC passage (social science): how family names came to be fixed. Original, written for fibub.
const it = rc('p406');
return {
  group: 'p406',
  passage: { title: 'Passage: how families came to carry fixed names', passage: `<p>In a village of a few hundred people, a single name is enough. Everyone knows which Anna is meant, and if two share a name, a nickname settles the matter: Anna the baker, or Anna by the bridge. For most of human history that was how people were identified, and inherited family names are a comparatively recent habit. In China, they appeared more than two thousand years ago and were fixed early, while in much of Europe a person’s second name changed from one generation to the next into the later Middle Ages. A man might be called Thomas son of John at birth and Thomas the Miller after taking up the trade, and his son would begin again.</p>
<p>What changed was not the villagers but their rulers. As populations grew and towns swelled, officials who wished to collect taxes, raise soldiers or record landholdings needed to tell one person from another across a whole province, and across years. A name that changed with every generation made this a nightmare. Registers favoured names that could be traced from one document to the next, and families who dealt with the authorities, such as landowners and merchants, adopted fixed names first. The poor, who dealt with the state less often, did so later. By the sixteenth century, hereditary surnames were common in most of western Europe, though not in every region, and the choice of which name a family kept was often made by a clerk.</p>
<p>The sources of the names fall into a few broad types. Some come from a father’s name, as in Johnson or the Scandinavian forms ending in son and sen; some from places, such as Hill or Woodford; some from occupations, such as Smith and Baker; and some from nicknames describing a person’s appearance or character. The proportions differ from one country to another. Where the state moved quickly, it sometimes forced the issue. In the later nineteenth century, the government of Japan required all citizens to take a family name, and in the twentieth century the government of Turkey did the same. Most people chose names that suggested a place, a trade or a natural feature, and some took the names of their employers or neighbours.</p>
<p>Not everyone adopted the habit. Iceland still uses patronymics: a woman named Sigrid whose father is Jon will be known as Sigrid Jonsdottir, while her brother will be Jonsson. The system has endured in a small, closely recorded population where the registers can follow an individual without a fixed family name. Telephone directories in Reykjavik list people by first name. It is sometimes said that fixed surnames are a natural stage of social development, but the Icelandic example suggests they are better understood as a response to a particular problem: the need of large administrations to identify strangers.</p>` },
  items: [
    it('lsat-rcd-2101', 2, 'detail', 'According to the passage, why did many European officials come to prefer fixed family names?',
      ['They needed to distinguish individuals across a province and across years for taxes, soldiers and land records.', 'They wanted to end the use of nicknames.', 'Villagers asked for them.', 'They believed fixed names were more ancient.', 'They wanted to punish the poor.'],
      '<p>Paragraph 2: officials needed to tell people apart "across a whole province, and across years". {A}. The change came from rulers, not villagers ({C}).</p>'),
    it('lsat-rcd-2102', 2, 'detail', 'According to the passage, which group adopted fixed names first in Europe?',
      ['Families that dealt with the authorities, such as landowners and merchants', 'The poorest households', 'Villagers in remote regions', 'Clerks', 'Sailors'],
      '<p>Paragraph 2: those who dealt with the authorities adopted fixed names first; the poor later. {A}.</p>'),
    it('lsat-rcd-2103', 3, 'inference', 'It can be inferred from the passage that in a small village before the spread of surnames',
      ['a single name plus a nickname was usually enough to tell people apart', 'every person had a hereditary surname', 'tax records required fixed names', 'no one had a nickname', 'names never changed'],
      '<p>Paragraph 1 says a single name is enough in a small village and a nickname settles any doubt. {A}.</p>'),
    it('lsat-rcd-2104', 3, 'detail', 'The passage says that the Icelandic naming system',
      ['uses a father’s name to form a child’s second name, and differs for sons and daughters', 'was introduced by the government to raise taxes', 'requires all children to take the same name', 'was abandoned in the twentieth century', 'is used only by landowners'],
      '<p>Paragraph 4: patronymics, Jonsdottir for a daughter and Jonsson for a son. {A}. It "still" operates, so it was not abandoned ({D}).</p>'),
    it('lsat-rcd-2105', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['The spread of hereditary surnames was driven more by the needs of administrations than by a natural stage in social development.', 'Hereditary surnames arose first in Iceland.', 'Fixed surnames are found in every society.', 'Surnames in Europe were chosen by the people themselves in nearly every case.', 'Names that come from occupations are older than all other types.'],
      '<p>The final paragraph says surnames are better seen as "a response to a particular problem: the need of large administrations". {A}. Paragraph 2 says a clerk often chose the name ({D}).</p>'),
    it('lsat-rcd-2106', 4, 'inference', 'Which one of the following can be most reasonably inferred from the passage about Iceland’s system?',
      ['Its use of patronymics has been workable partly because the population is small and closely recorded.', 'It could not be used in any large country.', 'It has no effect on tax records.', 'It is the oldest naming system in the world.', 'It was imposed by a foreign government.'],
      '<p>The passage says the system "has endured in a small, closely recorded population where the registers can follow an individual". {A}. The passage does not say it could not work elsewhere ({B}).</p>', 'Choosing {B}, which turns "workable here" into "unworkable elsewhere".'),
    it('lsat-rcd-2107', 5, 'application', 'Suppose a state with a large and mobile population has no register that can follow individuals from one document to the next. Based on the passage, which one of the following is the state most likely to do?',
      ['Encourage or require fixed family names to make individuals easier to identify', 'Abolish all names', 'Prohibit nicknames', 'Adopt Icelandic patronymics because they are more ancient', 'Reduce taxes'],
      '<p>The passage links fixed names to the need to identify strangers across a large territory. {A}. The Icelandic case worked because of a small, closely recorded population ({D} ignores this).</p>'),
  ],
};
})();

// ---- di-lightning-paths ----
export const di_lightning_paths = (() => {
// LSAT RC passage (natural science): how lightning chooses its path. Original, written for fibub.
const it = rc('p505');
return {
  group: 'p505',
  passage: { title: 'Passage: the path of a lightning flash', passage: `<p>The bright flash that people call lightning is the last act of a process that begins unseen. Inside a storm cloud, charge separates, and when the electrical strain in the air becomes great enough, a faint channel of electrically conducting air starts down from the cloud. This channel, called the stepped leader, does not descend smoothly. It advances in jumps of a few tens of metres and it branches as it goes. As it nears the ground, the electric field at the surface of tall or pointed objects rises, and some of them send short streamers of charge upward to meet it. When one streamer joins the leader, a continuous conducting path links the cloud and the earth, and a large current surges up the channel at about a tenth of the speed of light. That surge, the return stroke, is what the eye registers as the flash. An ordinary flash contains several such strokes in the same channel, a few hundredths of a second apart, which is why lightning appears to flicker.</p>
<p>This sequence explains something that popular accounts often get wrong. A tall object is not struck because lightning is drawn to it from far away. The leader finds its way down more or less blindly, and its final course is settled only in the last few tens of metres, when streamers rise from competing objects and the first to connect wins. A tall, pointed object is more likely to win because it produces streamers earlier, but a flat field is also struck, and a leader that has already committed to a path may miss a nearby tower altogether. The same reasoning applies to the lightning rod. It is better understood as a chosen, well-connected route for the current to follow, one that carries it into the ground without passing through the building, than as a device that draws lightning out of the sky or silently drains the cloud.</p>
<p>The thunder that follows comes from the heat of the return stroke. The channel is heated to extreme temperatures, and the air along it expands faster than sound, producing a shock wave. Because the channel may be several kilometres long and is crooked, sounds from its different parts reach a listener at different moments, and the single bang becomes a rumble. Sound travels about a kilometre in three seconds, so counting the seconds between flash and thunder gives a rough measure of distance.</p>
<p>The saying that lightning never strikes the same place twice is false. A tall tower may be struck many times a year. Nor is a direct strike the commonest way in which people are hurt. Much of the current of a strike to the ground spreads outward through the soil, and a person standing near the point of impact can receive a damaging shock from the ground itself. This is why some who are injured were not standing beneath the tallest object, and why shelter in a building or a closed vehicle is advised.</p>` },
  items: [
    it('lsat-rcd-3001', 2, 'detail', 'According to the passage, the bright flash that the eye sees is',
      ['the return stroke surging up an already formed channel', 'the stepped leader moving down in jumps', 'a streamer rising from a pointed object', 'the shock wave that produces thunder', 'a reflection from the surface of the cloud'],
      '<p>Paragraph 1: "That surge, the return stroke, is what the eye registers as the flash." {A}. The leader gives off little light ({B}).</p>'),
    it('lsat-rcd-3002', 2, 'detail', 'According to the passage, why does thunder usually sound like a rumble rather than a single bang?',
      ['The channel is long and crooked, so sounds from its parts arrive at different times.', 'The air along the channel is cold.', 'The shock wave travels slower than sound.', 'Thunder is produced by the leader, not the return stroke.', 'Listeners are usually too close to the channel.'],
      '<p>Paragraph 3 gives this reason. {A}. The shock wave comes from air expanding faster than sound and thunder comes from the return stroke, so {C} and {D} are wrong.</p>'),
    it('lsat-rcd-3003', 3, 'inference', 'The passage most strongly supports which one of the following about a lightning rod?',
      ['It protects a building mainly by offering the current a route to the ground that avoids the building.', 'It draws lightning from far across the sky.', 'It silently drains the charge from a storm cloud.', 'It makes a strike to the building impossible.', 'It works only on flat ground.'],
      '<p>Paragraph 2 describes the rod as "a chosen, well-connected route for the current". {A}. {B} and {C} are the popular views the author rejects. The passage does not claim a rod makes a strike impossible ({D}).</p>'),
    it('lsat-rcd-3004', 3, 'inference', 'It can be inferred from the passage that a leader descending near a tall tower might nevertheless strike a nearby field if',
      ['streamers from the field connect with the leader before any streamer from the tower does', 'the tower is made of metal', 'the leader has not yet branched', 'the return stroke has already occurred', 'the storm cloud is overhead'],
      '<p>Paragraph 2: the final course "is settled only in the last few tens of metres, when streamers rise from competing objects and the first to connect wins". {A}.</p>'),
    it('lsat-rcd-3005', 4, 'inference', 'Which one of the following statements about the stepped leader is best supported by the passage?',
      ['It branches, and its path is not fixed far above the ground.', 'It travels at a tenth of the speed of light.', 'It produces most of the visible light of a flash.', 'It always follows the shortest route to the ground.', 'It begins at the surface of tall objects.'],
      '<p>The leader branches and finds its way "more or less blindly". {A}. The speed of a tenth of the speed of light and the bright light belong to the return stroke ({B}, {C}).</p>'),
    it('lsat-rcd-3006', 4, 'inference', 'The passage most strongly suggests that a person standing in an open field near, but not directly under, a point where lightning strikes the ground',
      ['could be injured by current spreading through the soil', 'is perfectly safe because the strike was not direct', 'is more at risk than a person on a tall tower', 'cannot be hurt unless the thunder is loud', 'will certainly be struck by the next stroke'],
      '<p>Paragraph 4 explains that current spreads through the soil and that a person near the point of impact can be shocked by the ground itself. {A}. {B} is the assumption the paragraph corrects.</p>'),
    it('lsat-rcd-3007', 5, 'application', 'A hiker sees a flash and counts nine seconds before hearing thunder. Later she sees another flash and counts only three seconds. Which one of the following is best supported by the passage?',
      ['The second flash was probably about a kilometre away and the first about three kilometres away, so the storm may be approaching.', 'The second flash was probably about three kilometres away and the first about one kilometre away.', 'The two flashes must have struck the same place because lightning often does.', 'The delay shows how long the return stroke lasted.', 'The delay shows the temperature of the channel.'],
      '<p>Sound travels about a kilometre in three seconds, so nine seconds is about three kilometres and three seconds about one kilometre. {A}. {B} reverses the distances; the delay measures distance, not the duration of the stroke ({D}) or temperature ({E}).</p>', 'Reversing the count: a shorter delay means a closer flash.'),
  ],
};
})();

// ---- di-sonnet-travels ----
export const di_sonnet_travels = (() => {
// LSAT RC passage (humanities): how the sonnet form travelled between languages. Original, written for fibub.
const it = rc('p506');
return {
  group: 'p506',
  passage: { title: 'Passage: a fourteen-line form on the move', passage: `<p>The sonnet is among the most portable of poetic forms. Fourteen lines, a rhyme scheme and a turn of thought somewhere near the middle: these few requirements have carried it from thirteenth-century Sicily into dozens of languages. In its earliest Italian form the poem fell into two parts, an eight-line octave rhyming abba abba and a six-line sestet with a freer arrangement. The octave typically set out a situation, a feeling or a question, and the sestet answered or turned it. The arrangement suited a language in which many words end in the same few vowels, so that rhymes are plentiful.</p>
<p>English made the form harder for itself. Because English has relatively few rhyming words, a poet who must find four rhymes for a single sound in the octave is often forced into awkward turns. The sixteenth-century poets who brought the sonnet across the Channel therefore loosened the scheme. A later generation arranged the poem in three quatrains and a closing couplet, rhyming abab cdcd efef gg, which requires only two or three rhymes at a time. The couplet at the end often makes a sharp final statement, and the main turn of thought tends to come not after eight lines but after twelve. A form that began by balancing two parts had become a build-up to a conclusion.</p>
<p>The change of shape altered the kind of thing a sonnet could do. The Italian pattern favoured poems of reflection, in which a problem was weighed in the octave and settled, or left unsettled, in the sestet. The English pattern favoured argument and surprise: a poet could set out three related images or claims and then overturn or sum them up in two lines. Some writers have exploited the difference deliberately, using the couplet to undercut what the quatrains seem to say, so that a poem that appears to flatter a loved one ends by mocking the habit of flattery.</p>
<p>Later poets treated the form with a mixture of reverence and impatience. In the nineteenth century, writers who admired the Italian model returned to it, praising its restraint. In the twentieth, many poets kept the fourteen lines and dropped the rhyme, or kept some rhyme but let it fall where it would, arguing that the sound of the form mattered less than its compression. Others used it for subjects that earlier writers would have thought beneath it, such as a city bus journey, or the sound of a refrigerator, and found that the old frame could hold them. The sonnet has survived, it seems, because the fourteen-line frame is a demanding enough container to reward skill, yet loose enough in its requirements to be reshaped by each language and each age that adopts it.</p>` },
  items: [
    it('lsat-rcd-3101', 2, 'detail', 'According to the passage, the earliest Italian sonnets were arranged in',
      ['an eight-line octave followed by a six-line sestet', 'three quatrains and a couplet', 'two equal stanzas of seven lines', 'a single stanza with no rhyme', 'fourteen separate couplets'],
      '<p>Paragraph 1 describes the octave rhyming abba abba and the sestet. {A}. Three quatrains and a couplet describe the later English arrangement ({B}).</p>'),
    it('lsat-rcd-3102', 2, 'detail', 'According to the passage, why did English poets loosen the original rhyme scheme?',
      ['English has relatively few rhyming words, so the Italian scheme forced awkward turns.', 'English poets disliked rhyme.', 'The couplet had not yet been invented.', 'Italian poems were too short.', 'English readers could not follow the turn of thought.'],
      '<p>Paragraph 2: English "has relatively few rhyming words", so four rhymes on one sound were hard to find. {A}.</p>'),
    it('lsat-rcd-3103', 3, 'inference', 'It can be inferred from the passage that in the English arrangement the main turn of thought is most likely to come',
      ['near the end, around the twelfth line', 'at the very first line', 'after exactly eight lines', 'in the middle of the octave', 'only in poems that have no couplet'],
      '<p>Paragraph 2 says the turn "tends to come not after eight lines but after twelve". {A}. {C} describes the Italian pattern.</p>'),
    it('lsat-rcd-3104', 3, 'inference', 'The passage suggests that a poet who wanted to examine a problem carefully and leave it unresolved would be more likely to choose',
      ['the Italian arrangement, which favoured reflection', 'the English arrangement, because the couplet always settles the matter', 'a form with no turn at all', 'a poem of two lines', 'the twentieth-century form, because it requires rhyme'],
      '<p>Paragraph 3 says the Italian pattern favoured poems in which a problem was weighed in the octave and "settled, or left unsettled, in the sestet". {A}. The English couplet is tied to a sharp closing statement or overturning ({B}).</p>'),
    it('lsat-rcd-3105', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['The shape of a poetic form can influence the kinds of thought a poet is able to express in it.', 'English poets could not write good sonnets.', 'The couplet has no effect on the meaning of a sonnet.', 'The Italian form is easier to write in English than the English form.', 'Twentieth-century poets abandoned the sonnet.'],
      '<p>Paragraph 3 links the change of shape to a change in what the sonnet could do, reflection versus argument and surprise. {A}. {C} contradicts the example of the couplet that undercuts the quatrains.</p>'),
    it('lsat-rcd-3106', 4, 'inference', 'The author’s account of the nineteenth and twentieth centuries most strongly suggests that',
      ['poets have disagreed about which features of the sonnet are essential', 'every poet kept the full rhyme scheme', 'the sonnet was forgotten for a hundred years', 'the form was used only for serious subjects', 'rhyme was the sole feature that poets valued'],
      '<p>Some returned to the Italian model for its restraint; others dropped rhyme and valued compression. These choices show disagreement about what matters most. {A}. {D} is contradicted by the bus journey and refrigerator examples.</p>'),
    it('lsat-rcd-3107', 5, 'application', 'A poet writes fourteen unrhymed lines in which a long description of a river at dawn is followed, in the last two lines, by a remark that undercuts the whole description. Which one of the following is most consistent with the passage?',
      ['The poem shares the fourteen-line frame and the surprising close of the English pattern, though it follows the twentieth-century habit of dropping rhyme.', 'The poem is a strict Italian sonnet.', 'The poem cannot be called a sonnet by any definition mentioned in the passage.', 'The poem follows the pattern abab cdcd efef gg exactly.', 'The poem reflects the nineteenth-century return to the Italian model.'],
      '<p>The poem has fourteen lines, a closing undercutting, and no rhyme, which matches the English use of the couplet to undercut and the twentieth-century practice of dropping rhyme. {A}. It lacks the rhyme of the strict forms ({B}, {D}), and the passage speaks of poets who "kept the fourteen lines and dropped the rhyme" and still wrote sonnets ({C}).</p>', 'Choosing {C}: the passage treats rhyme-free fourteen-line poems as part of the sonnet’s history.'),
  ],
};
})();

// ---- di-haiku-season-words ----
export const di_haiku_season_words = (() => {
// LSAT RC passage (humanities): the season word in haiku. Original, written for fibub.
const it = rc('p607');
return {
  group: 'p607',
  passage: { title: 'Passage: a season in a single word', passage: `<p>The haiku is often described as a poem of seventeen sounds, arranged in lines of five, seven and five. The count is only half of the traditional definition. The other half is the season word, or kigo, a word or phrase that places the poem in a particular time of the year. A reader who meets "cicada" in a haiku is expected to hear midsummer; "first frost" belongs to the cold months, and "plum blossom" to the end of winter. From the seventeenth century onward, poets and editors gathered such words into almanacs, known as saijiki, which list thousands of them under the headings of the seasons, along with example poems to show how each has been used.</p>
<p>A season word is more than a label of the date. Each carries a bundle of associations that the poet can call up without spelling them out. The cicada suggests not only heat but also the shortness of its life above the ground; the moon, when it appears alone in a haiku, is by convention an autumn moon, because the harvest moon was regarded as the clearest and most admired. By relying on this shared vocabulary, a poet can say a good deal in very little space, and a reader who knows the conventions can feel the poem widen beyond its words. To a reader who does not know them, the same poem may seem to be about nothing more than an insect on a branch.</p>
<p>The system has never been without strain. The seasons of the almanacs descend from a lunar calendar and from the climate of the old capital, so that "new year" is a spring word, though it falls in the depth of winter in the modern calendar. Poets in the snowy north or in the subtropical southern islands have found that the almanac’s seasons do not always match what they see around them. Some have responded by inventing season words drawn from their own regions; others, in the twentieth century, argued that the poem should be free of any such requirement, and wrote haiku with no season word at all. The practice abroad has met a different problem. English-language poets who adopted the seventeen-syllable count found that an English syllable often carries more meaning than a Japanese sound unit, so that a poem of seventeen English syllables can feel loose and wordy beside the compact original. Many now write shorter poems and treat the count as a guide and not a rule.</p>
<p>The season word has survived these arguments because it does something that counting cannot: it gives a very short poem a shared background. The open question is whether the list of season words should be fixed by the almanac, or renewed by the experience of those who write.</p>` },
  items: [
    it('lsat-rcd-4001', 2, 'detail', 'According to the passage, a season word in a haiku is',
      ['a word or phrase that places the poem in a particular time of the year', 'a word that must always name a flower', 'a line of five sounds at the start of the poem', 'a title chosen by the editor', 'a word that rhymes with the final line'],
      '<p>Paragraph 1 defines the kigo. {A}. The passage gives plum blossom as only one example ({B}).</p>'),
    it('lsat-rcd-4002', 2, 'detail', 'According to the passage, the almanacs known as saijiki',
      ['list thousands of season words under the headings of the seasons, with example poems', 'forbid poets from using any word not on the list', 'were written to teach English syllable counting', 'were compiled in the twentieth century in reaction to free haiku', 'list only the season words for midsummer'],
      '<p>Paragraph 1: they "list thousands of them under the headings of the seasons, along with example poems". {A}. The passage does not say the almanacs forbid other words ({B}).</p>'),
    it('lsat-rcd-4003', 3, 'inference', 'It can be inferred from the passage that a traditional haiku that mentions only "the moon" would most likely be read as set in',
      ['autumn', 'midsummer', 'spring', 'the end of winter', 'no particular season'],
      '<p>Paragraph 2 says the moon alone "is by convention an autumn moon". {A}.</p>'),
    it('lsat-rcd-4004', 3, 'inference', 'The passage suggests that poets in the subtropical southern islands may find the almanac’s seasons unsatisfactory because',
      ['the almanac’s seasons derive from a lunar calendar and the climate of the old capital, which may not match the islands’ weather', 'the islands have no seasons at all', 'islanders do not write haiku', 'the almanac contains no season words for summer', 'the poems of the islands must have eighteen sounds'],
      '<p>Paragraph 3 says the almanac’s seasons descend from the old capital’s climate, and that poets in the north and south find that they "do not always match what they see around them". {A}. The passage does not say the islands lack seasons ({B}).</p>'),
    it('lsat-rcd-4005', 4, 'inference', 'The passage most strongly suggests that many English-language poets shorten their haiku because',
      ['seventeen English syllables tend to carry more meaning than seventeen Japanese sound units, so the poem can feel loose', 'English has no words for the seasons', 'English poets are forbidden from using the five-seven-five pattern', 'a shorter poem is easier to publish', 'the Japanese original had only twelve sounds'],
      '<p>Paragraph 3 says a poem of seventeen English syllables "can feel loose and wordy beside the compact original". {A}. The passage does not mention publishing ({D}).</p>'),
    it('lsat-rcd-4006', 4, 'inference', 'The passage’s account of the twentieth century most strongly suggests that',
      ['poets disagreed over whether a season word is essential to a haiku', 'every poet kept the almanac unchanged', 'the haiku was abandoned in Japan', 'free haiku were never written', 'season words had never been used before'],
      '<p>Some invented regional words and others dropped the requirement altogether. That shows disagreement about whether the season word is essential. {A}. The haiku survived ({C}).</p>'),
    it('lsat-rcd-4007', 5, 'application', 'A poet on a tropical island writes haiku built around a flower that blooms in that island’s rainy season and explains in a note that the flower marks the season for her readers. Which one of the following statements is best supported by the passage?',
      ['The poet is following the approach of those who have created season words from their own regions rather than relying on the almanac.', 'The poet is rejecting the idea of a season word altogether.', 'The poet is following the old almanac exactly.', 'The poet is using the seventeen-syllable count as a strict rule.', 'The poet’s poems cannot be called haiku by any standard in the passage.'],
      '<p>Paragraph 3 mentions poets who "invented season words drawn from their own regions". The poet’s flower does the same job of placing the poem in a season. {A}. She still uses a season word, so {B} is wrong, and the passage treats local season words as a legitimate response ({E}).</p>'),
  ],
};
})();

// ---- di-remittances ----
export const di_remittances = (() => {
// LSAT RC passage (social science): money sent home by migrant workers. Original, written for fibub.
const it = rc('p608');
return {
  group: 'p608',
  passage: { title: 'Passage: the money that crosses the border in an envelope', passage: `<p>Every month, millions of people who work outside their home countries send part of their earnings to relatives who stayed behind. Each payment is small, often no more than a few hundred in the local currency, and is handed to a transfer agent or sent by mobile phone, often by workers who live modestly themselves, sharing rooms and sending home a large part of what they earn. Added together, however, these remittances now exceed the total of foreign aid given to low- and middle-income countries, and in some countries they rival what the nation earns from its exports. Economists who once ignored the flow have come to regard it as one of the largest forces acting on the world’s poorer households.</p>
<p>The effects on the families who receive the money are on the whole beneficial. They spend it on food, on housing, and above all on education and health care. Studies in several countries have found that children in households that receive remittances stay in school longer than comparable children in households that do not. The effects on their neighbours are less clear. A rise in spending can push up the price of land and housing, which hurts families who receive no money from abroad. The suggestion that recipients stop working and live on the transfers has been tested, with mixed results: in some regions adults in recipient households reduced their paid work, while in others they used the money to start small businesses.</p>
<p>The flow is not cheap to move. The fees charged on sending money across borders have averaged several percent of the sum, and they vary widely from one route to another. Because part of the cost of each transfer is fixed, the fees are proportionally higher on small sums, so that the poorest senders pay the largest share. Mobile services have lowered the charge on some routes, though not on all, and the cheapest services are often unavailable in the poorest regions.</p>
<p>For a country as a whole, remittances have an unusual property. Private investment tends to flee a country in a downturn, but remittances are steadier and sometimes rise, since migrants send more when relatives at home are in difficulty. They are not immune to events elsewhere: a recession in the country where the migrants work can reduce what they are able to send. And the departure of skilled workers, such as doctors and engineers, may deprive their countries of people whom they can ill afford to lose. The honest summary of the evidence is that remittances are neither a miracle nor a menace. Their value depends on what the families do with them, on what they cost to send, and on the conditions of the places that send and receive them.</p>` },
  items: [
    it('lsat-rcd-4011', 2, 'detail', 'According to the passage, the total of remittances now',
      ['exceeds the total of foreign aid given to low- and middle-income countries', 'is smaller than the total of foreign aid', 'consists mainly of large single payments', 'is sent only by mobile phone', 'is ignored by all economists'],
      '<p>Paragraph 1: remittances "now exceed the total of foreign aid". {A}. Each payment is small, not large ({C}).</p>'),
    it('lsat-rcd-4012', 2, 'detail', 'According to the passage, studies in several countries have found that children in households that receive remittances',
      ['stay in school longer than comparable children in households that do not', 'leave school earlier', 'are less healthy', 'receive no education', 'are more likely to emigrate'],
      '<p>Paragraph 2 states this finding. {A}.</p>'),
    it('lsat-rcd-4013', 3, 'inference', 'It can be inferred from the passage that a worker who sends a very small sum through a transfer agent',
      ['will probably lose a larger share of the money to fees than a worker who sends a large sum', 'will pay no fee at all', 'will lose a smaller share than a worker who sends a large sum', 'must use a mobile phone', 'will always send to a country in recession'],
      '<p>Paragraph 3: because part of the cost is fixed, fees are proportionally higher on small sums. {A}. {C} reverses the point.</p>'),
    it('lsat-rcd-4014', 3, 'inference', 'The passage suggests that remittances tend to be steadier than private investment during a downturn in the receiving country because',
      ['migrants may send more when their relatives are in difficulty', 'investors are required to keep their money in the country', 'migrants are always paid more in a recession', 'fees fall when the economy shrinks', 'remittances are controlled by the government'],
      '<p>Paragraph 4 says "migrants send more when relatives at home are in difficulty". {A}.</p>'),
    it('lsat-rcd-4015', 4, 'inference', 'The passage suggests that a family in a village that receives no remittances may nevertheless be affected by them because',
      ['spending by recipient households can raise local prices for land and housing', 'recipient families are required to share the money', 'transfer agents charge them fees', 'migrants send money to every household in the village', 'the government taxes the families that do not receive money'],
      '<p>Paragraph 2: a rise in spending "can push up the price of land and housing, which hurts families who receive no money from abroad". {A}.</p>'),
    it('lsat-rcd-4016', 4, 'inference', 'The passage most strongly supports which one of the following about the effect of remittances on whether recipients work?',
      ['It has differed from one region to another.', 'Recipients always stop working.', 'Recipients always start businesses.', 'Remittances have no effect on anyone’s work.', 'Only migrants’ children stop working.'],
      '<p>The passage reports that the results were "mixed": some regions saw reduced paid work, others the start of small businesses. {A}. {B} and {C} each state one of those results as universal.</p>'),
    it('lsat-rcd-4017', 5, 'application', 'A government wishes to increase the benefit that families in its country gain from remittances. Which one of the following policies is best supported by the passage?',
      ['Encouraging low-cost mobile transfer services, so that a larger share of each payment reaches the family', 'Forbidding migrants from sending money home during a recession', 'Taxing every recipient household at a high rate', 'Discouraging recipients from spending money on education', 'Preventing all skilled workers from working abroad, without regard to other effects'],
      '<p>The passage shows that fees take a large share of small payments and that mobile services have lowered the charge on some routes. {A}. {B} would remove the steady flow the passage praises, and {D} contradicts the beneficial effect on education.</p>'),
  ],
};
})();

// ---- di-eel-migration ----
export const di_eel_migration = (() => {
// LSAT RC passage (natural science, detail and inference): the freshwater eel's journey to the sea. Original, written for fibub.
const it = rc('p705');
return {
  group: 'p705',
  passage: { title: 'Passage: the fish that is born at sea and dies at sea', passage: `<p>For more than two thousand years, naturalists wondered where eels came from. Every spring, tiny transparent young eels, called glass eels, appeared at the mouths of European rivers and swam upstream in their millions, yet no one had ever seen an eel with eggs, a baby eel in the open sea, or a mating pair. Explanations ranged from the sensible to the fanciful: that eels grew from mud, from horsehair, or from the bodies of other fish. The puzzle was solved only in the early twentieth century, when a Danish researcher towing fine nets across the Atlantic noticed that the smallest larvae of the European eel grew steadily more numerous toward one region, the Sargasso Sea, a warm, still part of the western Atlantic. The larvae were leaf-shaped and so unlike adult eels that they had been classified as a different kind of fish.</p>
<p>The eels’ life is thus a round trip of thousands of kilometres. The larvae drift east on the ocean currents for a year or more, and as they approach the continent they change into glass eels and enter the rivers. There they spend ten, twenty or even forty years as yellow eels, feeding in ditches, lakes and streams. Finally, in autumn, the animal turns silver, its eyes enlarge, its gut shrinks, and it sets off for the sea. It does not feed on the way. Tracking tags attached to eels leaving European coasts have shown that they swim at great depth by day and rise toward warmer water at night, possibly to keep their muscles working or to avoid predators, and that they probably travel for six months or more to reach the Sargasso Sea. Spawning has never been observed in the wild, and adult eels that have completed it have never been found.</p>
<p>The mystery matters because the eel is in trouble. The number of glass eels reaching European rivers has fallen by well over ninety percent since the 1980s, and the species is classed as critically endangered. The causes are many and hard to separate: fishing, which takes eels at every stage; dams and pumps that block or kill migrants; parasites introduced from other regions; pollution, which may reduce the fat that a travelling eel needs; and shifts in ocean currents that might carry larvae to the wrong place. Because no one has been able to breed eels in captivity in large numbers, farms rely on wild-caught glass eels, which adds to the pressure on the wild population.</p>
<p>Conservation is made harder by the animal’s secrecy. A fish that spends most of its life in one country and breeds in another thousands of kilometres away can be protected only by many governments acting together. Some countries have limited the catch of glass eels, and some have fitted screens to the intakes of hydropower stations. Nobody can yet say which of these measures matter most, because the one stage that would reveal the answer, the breeding itself, remains out of sight.</p>` },
  items: [
    it('lsat-rcd-5001', 2, 'detail', 'According to the passage, the researcher who solved the puzzle of eel origins',
      ['found that the smallest larvae became more numerous toward the Sargasso Sea', 'observed eels laying eggs in a European river', 'bred eels in captivity', 'discovered that eels grow from horsehair', 'tagged adult eels with tracking devices'],
      'Paragraph 1 says the researcher noticed the smallest larvae "grew steadily more numerous toward one region, the Sargasso Sea". {A}. Spawning has never been observed ({B}).'),
    it('lsat-rcd-5002', 2, 'detail', 'According to the passage, silver eels leaving the rivers',
      ['do not feed on the journey to the sea', 'feed heavily on the way', 'have larger guts than yellow eels', 'travel only in daylight', 'turn into glass eels'],
      'Paragraph 2: "It does not feed on the way", and the gut shrinks. {A}. {C} reverses the change.'),
    it('lsat-rcd-5003', 3, 'inference', 'The passage suggests that the early naturalists could not find young eels in the open sea in part because',
      ['the larvae look so different from adult eels that they were classified as another kind of fish', 'the larvae are too large to be netted', 'there are no larvae in the Atlantic', 'eels breed in rivers', 'the larvae are visible only in autumn'],
      'Paragraph 1: the larvae "were leaf-shaped and so unlike adult eels that they had been classified as a different kind of fish". {A}.'),
    it('lsat-rcd-5004', 3, 'inference', 'The passage most strongly suggests that fish farms that raise eels',
      ['add to the pressure on wild eel populations because they depend on wild-caught glass eels', 'solve the problem of the decline of the eel', 'breed their eels from captive parents in large numbers', 'raise only silver eels', 'have no effect on wild populations'],
      'Paragraph 3: "farms rely on wild-caught glass eels, which adds to the pressure". {A}. The same sentence denies large-scale captive breeding ({C}).'),
    it('lsat-rcd-5005', 4, 'inference', 'It can be inferred from the passage that the number of eels completing the journey to the Sargasso Sea is',
      ['uncertain, because spawning and spent adults have never been observed', 'known exactly from counts of eggs', 'higher than it was in the 1980s', 'unaffected by dams', 'equal to the number of glass eels'],
      'Paragraph 2 says spawning has never been observed and finished adults have never been found; the passage gives only indirect evidence from tags. {A}. The glass eel count has fallen ({C}).'),
    it('lsat-rcd-5006', 4, 'inference', 'The passage suggests that it is difficult to know which conservation measures matter most because',
      ['the stage of the eel’s life that would reveal their effect, breeding, has not been seen', 'no country limits the catch of glass eels', 'screens on hydropower intakes are illegal', 'eels live only in one country', 'there are no threats to the species'],
      'The final sentence says the one stage that would reveal the answer, "the breeding itself, remains out of sight". {A}. Some countries have in fact limited the catch ({B}).'),
    it('lsat-rcd-5007', 5, 'application', 'A conservation group proposes to help eels by banning the fishing of silver eels in one country’s rivers, while leaving every other threat unchanged. Which one of the following is best supported by the passage?',
      ['The ban might help, but the passage gives reason to doubt that it alone would restore the population, since many other threats act at other stages and in other places.', 'The ban would certainly restore the population within a decade.', 'The ban would have no effect, since silver eels do not travel.', 'The ban would be pointless because eels grow from mud.', 'The ban would harm glass eels in that country.'],
      'The passage names fishing at every stage, plus dams, parasites, pollution and currents, and says that a species spanning many countries needs joint action. A single national ban therefore addresses one stage in one place. {A}. {B} claims too much, and silver eels do travel to the sea ({C}).'),
  ],
};
})();

// ---- di-savings-circles ----
export const di_savings_circles = (() => {
// LSAT RC passage (social science, detail and inference): rotating savings circles. Original, written for fibub.
const it = rc('p706');
return {
  group: 'p706',
  passage: { title: 'Passage: the pot that passes from hand to hand', passage: `<p>In markets and neighbourhoods on every inhabited continent, groups of people meet at regular intervals, each puts a fixed sum into a common pot, and one member takes the whole pot home. At the next meeting another member takes it, and so on, until everyone has received it once and the cycle ends or begins again. In different places the arrangement goes by different names, such as a rotating savings and credit association, a merry-go-round or a susu. It requires no building, no licence and no paper beyond a notebook, and it has persisted for centuries beside the formal banks that were expected to replace it.</p>
<p>Economists were at first puzzled by its survival. A bank offers interest, security and a place to put money that is not tied to a turn. The circle pays none, and a member who takes the pot early is in effect borrowing from those who take it later at no charge, while a member who takes it last has lent for a long time and has received nothing for it. Why would anyone join? Research in several countries points to answers that have more to do with behaviour than with arithmetic. Many members say that the circle forces them to save. A sum that would be spent in small pieces at home or lent to relatives who ask for help becomes untouchable once it has been promised to the group, and the social pressure of a meeting is a stronger discipline than a private resolution. For the same reason, many members prefer to receive the pot in the middle of the cycle, when a large sum is wanted for a specific purpose such as school fees or a wedding.</p>
<p>The circle also draws on information that no bank can easily obtain. The organiser usually knows the members, their jobs and their habits, and chooses people whose reliability is known. The threat of losing a good name in a small community is a more potent guarantee than a signed contract that can be enforced only with difficulty. This is why circles often work best among people who share a market, a workplace or a neighbourhood, and why they can fail when members are strangers. A member who takes the pot early and then stops paying has, in effect, stolen from friends, and the organiser typically ensures that a member who takes it early is known to be trustworthy.</p>
<p>Formal finance has not made the circle obsolete, though it has changed it. In places where mobile banking has spread, some circles now collect contributions by phone, and some banks have started to offer group savings accounts modelled on the older practice. Whether these hybrids keep the benefits of the original, or lose them along with the face-to-face meeting, is not yet known. What is clear is that a device that looks inefficient on paper has endured because it solves problems of trust and self-control that a simple interest rate cannot.</p>` },
  items: [
    it('lsat-rcd-5011', 2, 'detail', 'According to the passage, in a savings circle each member',
      ['puts a fixed sum into a common pot at each meeting and receives the whole pot once in the cycle', 'receives interest from a bank', 'must sign a written contract', 'is chosen by a licensing authority', 'takes the pot at the same meeting as the others'],
      'Paragraph 1 describes the cycle. {A}. The circle needs "no licence and no paper beyond a notebook" ({C}, {D}).'),
    it('lsat-rcd-5012', 2, 'detail', 'According to the passage, why do many members say they join a savings circle?',
      ['It forces them to save by putting the money out of reach of everyday spending and requests from relatives.', 'It pays a high rate of interest.', 'It is required by law.', 'It is run by a bank.', 'It guarantees the pot at the first meeting.'],
      'Paragraph 2: "Many members say that the circle forces them to save." {A}. The circle pays no interest ({B}).'),
    it('lsat-rcd-5013', 3, 'inference', 'The passage suggests that a circle made up of strangers would be more likely to fail than one made up of neighbours because',
      ['strangers cannot be pressured through reputation in a shared community, so default is more likely', 'strangers never save', 'neighbours pay more interest', 'strangers cannot attend meetings', 'neighbours are required to join by law'],
      'Paragraph 3 says the threat of losing a good name in a small community is the guarantee, and circles "can fail when members are strangers". {A}.'),
    it('lsat-rcd-5014', 3, 'inference', 'It can be inferred from the passage that a member who takes the pot last in the cycle',
      ['has in effect lent money to the others for a long period without receiving interest', 'has borrowed from the others at no charge', 'has paid less than any other member', 'receives a larger pot than the other members', 'is always the organiser'],
      'Paragraph 2: the last member "has lent for a long time and has received nothing for it". {A}. {B} describes the early member.'),
    it('lsat-rcd-5015', 4, 'inference', 'The passage suggests that a member who prefers a middle turn most likely does so because',
      ['a large sum is wanted at a particular moment for a specific purpose, and the middle turn offers a balance of discipline and timing', 'the middle turn pays the highest interest', 'the organiser takes the pot first', 'middle turns are always cheaper', 'members at the middle cannot default'],
      'Paragraph 2 says many members prefer the middle "when a large sum is wanted for a specific purpose such as school fees or a wedding". {A}. The passage does not say the middle pays interest ({B}).'),
    it('lsat-rcd-5016', 4, 'inference', 'The author’s final sentence most strongly suggests that',
      ['a simple interest rate cannot capture everything that makes a financial arrangement useful', 'savings circles are inefficient and should be abandoned', 'banks never offer group savings', 'mobile banking has destroyed savings circles', 'trust is irrelevant to finance'],
      'The author says the circle "solves problems of trust and self-control that a simple interest rate cannot". {A}. {B} contradicts that it has endured for good reason.'),
    it('lsat-rcd-5017', 5, 'application', 'A bank designs a group savings account in which members pay in by phone, and the bank pays the whole group’s balance to one member each month, with turns drawn by lot among people who have never met. Based on the passage, which one of the following is the strongest concern about this design?',
      ['It may lose the reputation and social pressure that the passage identifies as the circle’s main safeguard against default.', 'It pays too much interest.', 'It requires a licence.', 'It cannot be used on a phone.', 'It would be forced to use a notebook.'],
      'The passage ties the circle’s reliability to knowing members and to the threat of losing a good name among neighbours, and it asks whether hybrids keep that. Strangers paying by phone may lack it. {A}. The other options are not supported by the passage.'),
  ],
};
})();

// ---- di-placebo ----
export const di_placebo = (() => {
// LSAT RC passage (natural science, detail and inference): what placebos do and do not do. Original, written for fibub.
const it = rc('p808');
return {
  group: 'p808',
  passage: { title: 'Passage: treatment without medicine', passage: `<p>A placebo is a treatment with no active ingredient: a sugar pill, an injection of salt water, a sham procedure. Placebos matter in medicine for two reasons. They are used in trials as a control, so that the effect of a real drug can be separated from everything else that happens when a person is treated. And they seem to have effects of their own. Patients who take a dummy pill often report that they feel better, and the improvement is sometimes measurable beyond what they say.</p>
<p>It is important to be clear about what this does and does not show. Much of the improvement seen in a placebo group has nothing to do with the placebo. Many illnesses wax and wane, and people tend to seek treatment when they feel worst, so that they would have improved anyway, a statistical tendency known as regression to the mean. Patients may also wish to please the doctor and report more benefit than they feel. A trial that includes an untreated group alongside the placebo group can separate these influences, and when it does, the genuine placebo effect usually shrinks, though it does not vanish.</p>
<p>Where a real effect exists, it is concentrated in conditions that depend heavily on the brain’s handling of experience: pain, nausea, fatigue and low mood. A placebo does not shrink tumours or heal broken bones. Brain scans of people who expect pain relief show activity in regions that release the body’s own painkillers, and a drug that blocks those chemicals can reduce the effect of the placebo. In other words, expectation seems to start a real process, though only in systems that expectation can reach. This is why the effect is better understood as a feature of the nervous system than as a trick of the mind.</p>
<p>The effect also appears to depend on how treatment is delivered. Larger pills seem to work better than small ones, injections better than tablets, and a doctor who is warm and confident better than one who is brusque. Some studies report that patients with chronic complaints improved even when told that the pill was a placebo, although the studies were small and their results are debated.</p>
<p>This raises a question for medicine. Can doctors use the placebo response without deception? Prescribing a sugar pill while implying that it is a drug is dishonest and, in many places, ethically forbidden. But the delivery effects, such as time, attention and a clear explanation, cost nothing in honesty. They suggest that part of what makes a treatment work is the setting in which it is given, a lesson that applies equally to treatments that also have an active ingredient.</p>` },
  items: [
    it('lsat-rcd-6050', 2, 'detail', 'According to the passage, regression to the mean helps explain why patients in a placebo group may improve because',
      ['people tend to seek treatment when they feel worst, so they would often have improved anyway', 'the placebo contains a hidden drug', 'doctors always give larger pills', 'illnesses never change over time', 'patients forget their symptoms'],
      '<p>Paragraph 2: people "seek treatment when they feel worst, so that they would have improved anyway". {A}. Illnesses "wax and wane" ({D}).</p>'),
    it('lsat-rcd-6051', 2, 'detail', 'According to the passage, the real placebo effect is concentrated in conditions such as',
      ['pain, nausea, fatigue and low mood', 'tumours and broken bones', 'infections caused by bacteria', 'inherited diseases', 'every condition equally'],
      '<p>Paragraph 3 names "pain, nausea, fatigue and low mood" and says a placebo does not shrink tumours or heal broken bones. {A}.</p>'),
    it('lsat-rcd-6052', 3, 'inference', 'The passage suggests that a trial with only a drug group and a placebo group, and no untreated group, would',
      ['probably overstate the placebo effect, since natural improvement and polite reporting would be counted as placebo effect', 'show the placebo effect exactly', 'show no placebo effect at all', 'prove that the drug is useless', 'be impossible to carry out'],
      '<p>Paragraph 2 says an untreated group is needed to separate those influences, and that the genuine effect shrinks when it is included. {A}.</p>'),
    it('lsat-rcd-6053', 3, 'inference', 'The fact that a drug blocking the body’s painkillers can reduce the effect of a placebo suggests that',
      ['expectation of relief works at least partly through the body’s own painkilling chemicals', 'placebos are drugs', 'pain is imaginary', 'the blocking drug cures disease', 'expectation has no effect on the brain'],
      '<p>The passage concludes that "expectation seems to start a real process". {A}. It does not say pain is imaginary ({C}).</p>'),
    it('lsat-rcd-6054', 4, 'inference', 'The author would be most likely to agree that a doctor who explains a treatment clearly and gives a patient time and attention',
      ['may improve how well the treatment works without any deception', 'is deceiving the patient', 'will make a drug stop working', 'can heal broken bones faster than a drug', 'should prescribe only sugar pills'],
      '<p>The last paragraph: delivery effects "cost nothing in honesty" and part of what makes a treatment work is the setting. {A}.</p>'),
    it('lsat-rcd-6055', 4, 'inference', 'The passage most strongly suggests that a placebo would be least likely to help with',
      ['reducing the size of a tumour', 'lowering a patient’s sense of nausea', 'easing mild pain', 'lifting low mood', 'relieving fatigue'],
      '<p>Paragraph 3: "A placebo does not shrink tumours". {A}. The others are the conditions where effects are concentrated.</p>'),
    it('lsat-rcd-6056', 5, 'weaken', 'Which one of the following, if true, would most undermine the suggestion that the placebo response involves a real process in the brain?',
      ['In a careful trial, patients given a sham pill showed no difference from untreated patients in reported or measured pain, and their brain scans looked the same.', 'Patients who like their doctors report more benefit.', 'Some illnesses wax and wane.', 'Large pills work better than small ones.', 'Studies of open-label placebos are small.'],
      '<p>If sham-pill patients and untreated patients do not differ in pain or in brain activity, nothing real distinguishes the placebo. {A}. {B}, {C}, {D} and {E} are either part of the passage or consistent with a real process.</p>'),
  ],
};
})();

// ---- di-continental-drift ----
export const di_continental_drift = (() => {
// LSAT RC passage (natural science, detail and inference): why continental drift took decades to be accepted. Original, written for fibub.
const it = rc('p809');
return {
  group: 'p809',
  passage: { title: 'Passage: the idea that took fifty years', passage: `<p>In 1912 a German meteorologist proposed that the continents had once been joined in a single landmass and had since drifted apart. The evidence he offered was striking. The coastlines of South America and Africa fit together like pieces of a puzzle; identical fossils of land animals and plants were found on continents now separated by oceans; and rock formations and mountain belts on one side of the Atlantic appeared to continue on the other. Most geologists of the time rejected the proposal, and the reason was not stubbornness. The theory lacked a mechanism. Its author suggested that continents ploughed through the ocean floor, driven by the Earth’s rotation and the pull of the Moon, and physicists showed at once that these forces were far too weak to move such masses.</p>
<p>The established explanation for the fossils was that land bridges had once connected the continents and had later sunk beneath the sea. It was a poor idea, since no one could explain how such huge masses of land could sink, but it required no moving continents and no unknown force, and it kept geology within familiar bounds. Geologists had also grown used to explaining odd facts with ad hoc bridges and had little reason to give up a tidy picture of a fixed Earth for an untested one. Faced with an idea that had a strong pattern but no cause, and an alternative that had a cause of sorts but was awkward, most scientists preferred to wait.</p>
<p>The change came from the sea floor. After the Second World War, ships mapped the ocean bed in detail for the first time and found a continuous mountain chain running through the middle of the oceans. Samples showed that the rocks of the ocean floor were far younger than those of the continents, and youngest at the ridges. Magnetic surveys revealed stripes of rock on either side of a ridge that recorded reversals of Earth’s magnetic field in mirror-image patterns. The best explanation was that new crust forms at the ridges, spreads outward and is consumed elsewhere, carrying continents along. The driving force, heat from deep within the Earth, was neither rotation nor tides, but it made drift a consequence of the planet’s workings.</p>
<p>Within a few years, the theory of plate tectonics became the foundation of the earth sciences. The episode is sometimes told as the story of a visionary ignored by a closed-minded establishment. That reading is too simple. The early objections were reasonable given what was known, and the idea was accepted when evidence arrived that could answer them. Its author had seen a pattern correctly but could not explain it, and in science an observation without an explanation tends to be treated as an open question until one appears.</p>` },
  items: [
    it('lsat-rcd-6057', 2, 'detail', 'According to the passage, most geologists of 1912 rejected the proposal of drifting continents because',
      ['it lacked a mechanism, and the forces proposed were far too weak to move continents', 'the coastlines did not fit together', 'no fossils were found on separated continents', 'the author was a physicist', 'the sea floor had already been mapped'],
      '<p>Paragraph 1: "The theory lacked a mechanism", and physicists showed the proposed forces were too weak. {A}. The coastline fit was part of the evidence offered ({B}).</p>'),
    it('lsat-rcd-6058', 2, 'detail', 'According to the passage, samples from the ocean floor showed that its rocks were',
      ['far younger than those of the continents and youngest at the ridges', 'older than those of the continents', 'the same age everywhere', 'youngest far from the ridges', 'missing from the middle of the oceans'],
      '<p>Paragraph 3: "far younger than those of the continents, and youngest at the ridges". {A}.</p>'),
    it('lsat-rcd-6059', 3, 'inference', 'The passage suggests that the land-bridge explanation was preferred by many scientists partly because',
      ['it required no moving continents and no unknown force', 'it explained how huge masses of land could sink', 'it was supported by sea-floor maps', 'it had been proposed by physicists', 'it predicted magnetic stripes'],
      '<p>Paragraph 2: it "required no moving continents and no unknown force". The author calls it a poor idea because no one could explain the sinking ({B}).</p>'),
    it('lsat-rcd-6060', 3, 'inference', 'The mirror-image pattern of magnetic stripes on either side of a ridge most strongly supports the idea that',
      ['new crust forms at the ridge and spreads outward on both sides', 'the Moon pulls continents apart', 'land bridges once sank', 'rock on the ocean floor is older at the ridge', 'the magnetic field has never changed'],
      '<p>The stripes recorded reversals of the field and were symmetrical about the ridge, which fits crust forming there and moving outward. {A}. They record reversals ({E}).</p>'),
    it('lsat-rcd-6061', 4, 'inference', 'The author would most likely agree that a hypothesis that fits a strong pattern but offers no workable mechanism should be',
      ['treated as an open question until a mechanism or further evidence appears', 'rejected for ever', 'accepted at once', 'ignored because patterns mean nothing', 'replaced by any available alternative'],
      '<p>The last sentence: such an observation "tends to be treated as an open question until one appears", and the author calls the early objections reasonable. {A}.</p>'),
    it('lsat-rcd-6062', 4, 'inference', 'The passage suggests that without the post-war mapping of the ocean floor, the idea of drifting continents',
      ['would probably have remained unsettled for longer', 'would have been accepted in 1912', 'would have been disproved at once', 'would have required land bridges', 'would have been explained by tides'],
      '<p>The change "came from the sea floor", and the idea was accepted "when evidence arrived that could answer" the objections. {A}.</p>'),
    it('lsat-rcd-6063', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s rejection of the story of a visionary ignored by a closed-minded establishment?',
      ['Records show that before the sea floor was mapped, geologists were offered a workable mechanism backed by the evidence, and the establishment refused even to examine it.', 'Physicists showed the proposed forces were too weak.', 'The land-bridge explanation was awkward.', 'Ships mapped the ocean bed after the Second World War.', 'Mirror-image stripes were found at ridges.'],
      '<p>The author says the objections were reasonable and the idea was accepted once evidence answered them. A refusal to examine a workable, evidence-backed mechanism would support the visionary-ignored story. {A}. {B}, {C}, {D} and {E} are points the author makes or accepts.</p>'),
  ],
};
})();

// ---- di-bystander-effect ----
export const di_bystander_effect = (() => {
// LSAT RC passage (social science, detail and inference): why crowds sometimes do not help. Original, written for fibub.
const it = rc('p810');
return {
  group: 'p810',
  passage: { title: 'Passage: why nobody helps', passage: `<p>In 1964 a young woman was attacked and killed outside her apartment building in a large city. A newspaper reported that dozens of neighbours had watched or heard her cries and that none had called the police. The story shocked the public, and psychologists set out to explain it. The account most widely given blamed urban indifference: the anonymity of the city, it was said, made people callous.</p>
<p>Experiments by two social psychologists pointed to a different explanation. In a typical study, volunteers were placed in separate rooms, connected by intercom, to discuss personal problems. One “participant” appeared to suffer a seizure. When the volunteer believed he was the only listener, nearly all went for help quickly. When he believed that four others were also listening, far fewer did so, and those who did were slower. The more people believed were present, the less likely any one was to act. The researchers named the pattern the bystander effect and suggested two mechanisms. One is diffusion of responsibility: each person feels that someone else will act. The other is pluralistic ignorance: people look to others to see how serious the situation is and, seeing others calm, conclude that nothing is wrong, although the others are doing the same thing. Each person’s calm thus becomes the evidence on which the next person relies, and a crowd can talk itself into inaction without anyone having decided anything.</p>
<p>Later work refined the picture. The effect is strongest when the situation is ambiguous. When an emergency is unmistakable, bystanders are much more likely to intervene, and an analysis of surveillance footage of public fights found that in the great majority of cases at least one person stepped in. The effect also weakens when bystanders know one another. Even the original story was later questioned: a re-examination of the case suggested that fewer people had seen the attack clearly than the report implied, and that some had in fact called for help.</p>
<p>The finding has practical uses. People who are taught about the effect are more likely to help, and the usual advice is to single out one person in a crowd, saying, for instance, “You in the blue jacket, please call an ambulance”, which removes the chance to assume that someone else will. The case also shows how a vivid story can set an explanation that outlasts its evidence. The experiments were valuable, but they did not show that bystanders are heartless. They showed that good people can fail to act when responsibility is spread across many, and that clarity can close the gap. A bystander who has been asked directly, by name, to act rarely refuses, and that small change in wording can decide whether help arrives in time.</p>` },
  items: [
    it('lsat-rcd-6064', 2, 'detail', 'According to the passage, diffusion of responsibility is the tendency for',
      ['each person in a group to feel that someone else will act', 'people to copy the actions of friends', 'city dwellers to be callous', 'emergencies to become unclear', 'volunteers to leave experiments early'],
      '<p>Paragraph 2: "each person feels that someone else will act". {A}. Pluralistic ignorance is the copying of others’ calm ({B}).</p>'),
    it('lsat-rcd-6065', 2, 'detail', 'According to the passage, the bystander effect is strongest when',
      ['the situation is ambiguous', 'the emergency is unmistakable', 'the bystanders know one another', 'only one person is present', 'someone is told to call for help'],
      '<p>Paragraph 3: "The effect is strongest when the situation is ambiguous." {A}.</p>'),
    it('lsat-rcd-6066', 3, 'inference', 'Which one of the following is the best example of pluralistic ignorance as the passage describes it?',
      ['Passengers on a train smell smoke, each glances at the others, sees them calm, and decides it is nothing, although each is uneasy.', 'A passenger who smells smoke at once pulls the alarm.', 'A single driver stops to help at an accident because no one else is there.', 'A crowd shouts at a thief and chases him.', 'A passenger assumes that the guard will phone the fire service.'],
      '<p>Pluralistic ignorance is people judging seriousness by looking at others who are equally unsure. {A}. {E} is diffusion of responsibility, not ignorance of the danger.</p>'),
    it('lsat-rcd-6067', 3, 'inference', 'The experiment in which the volunteer believed four others were also listening suggests that',
      ['belief that others could help made the volunteer less likely, and slower, to act', 'volunteers are generally callous', 'the volunteer could not hear the seizure', 'volunteers who were alone never acted', 'more listeners led to faster help'],
      '<p>Paragraph 2: with others believed present, "far fewer" volunteers acted and "those who did were slower". {A}.</p>'),
    it('lsat-rcd-6068', 4, 'inference', 'The finding about surveillance footage of public fights most strongly suggests that',
      ['the bystander effect does not mean people in clear danger usually go unhelped', 'surveillance cameras prevent fights', 'no one intervenes in fights', 'bystanders are heartless', 'the effect is strongest in fights'],
      '<p>The footage showed that "at least one person stepped in" in most cases, where danger was unmistakable. {A}.</p>'),
    it('lsat-rcd-6069', 4, 'inference', 'The author’s account most strongly suggests that the “urban indifference” explanation was',
      ['not supported by the experiments, which pointed to the number of people present', 'proved by the experiments', 'the only explanation worth testing', 'confirmed by the re-examination of the case', 'based on surveillance footage'],
      '<p>The experiments "pointed to a different explanation", and the last paragraph says they did not show that bystanders are heartless. {A}. The re-examination questioned the original story ({D}).</p>'),
    it('lsat-rcd-6070', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that diffusion of responsibility, and not indifference, explains why volunteers who thought others were listening were slower to act?',
      ['Afterwards, volunteers in that condition said that they had felt no concern at all about the person who seemed to be having a seizure.', 'Volunteers who were alone acted quickly.', 'Help came faster when the emergency was unmistakable.', 'Friends are more likely to help one another.', 'The original newspaper report was inaccurate in places.'],
      '<p>Reported lack of concern would point to indifference and not to assumed responsibility of others. {A}. {B}, {C}, {D} and {E} are consistent with the passage’s account.</p>'),
  ],
};
})();

// ---- di-octopus-nervous-system ----
export const di_octopus_nervous_system = (() => {
// LSAT RC passage (natural science, detail and inference): the octopus nervous system. Original, written for fibub.
const it = rc('p908');
return {
  group: 'p908',
  passage: { title: 'Passage: a mind spread through eight arms', passage: `<p>Most of what we know about intelligence comes from animals that resemble us: mammals and birds, whose brains are built on a common plan and whose common ancestors lived hundreds of millions of years ago. The octopus is an unsettling exception. It belongs to a branch of the animal kingdom that diverged from ours before the evolution of any complex brain, and yet it solves puzzles, opens jars, recognises individual human keepers and escapes from tanks with a persistence that has become a staple of aquarium folklore. Its intelligence seems to have evolved separately, and its nervous system is arranged in a way that no vertebrate would recognise.</p>
<p>An octopus has roughly half a billion nerve cells, about as many as a small dog. But only about a third of them are in the central brain. The rest are in the arms, in clusters of cells along each arm that handle much of the work of reaching, grasping and tasting. An arm that has been cut from an octopus will continue for some time to respond to touch and to reach for food, and experiments with intact animals suggest that the arms often make their own decisions about how to move, while the brain supplies only a general goal. The animal appears to have no map of its own body of the kind that a person has, in which each part is represented in the brain. Instead, the arms seem to sort out among themselves how to coordinate, and the brain sets a task, such as moving food toward the mouth.</p>
<p>This arrangement has advantages. With eight flexible arms and no skeleton, an octopus has nearly unlimited ways to move any given limb, and it would be difficult for a central brain to control every joint, since an arm has none. Leaving the details to local circuits reduces the load on the brain and speeds up the response. It also has disadvantages. Octopuses seem to find it hard to say which arm is touching an object, and in tests, they have trouble learning to use a single arm for a task. They are not good at distinguishing their own arms from those of another octopus, and a chemical in the skin of an arm normally stops the suckers from gripping the animal’s own body, which suggests that the animal relies on a chemical signal and not on an internal model to avoid tangling itself.</p>
<p>It is tempting to say that the octopus has nine brains. That description captures the independence of the arms but exaggerates it, since the arms are in constant contact with the central brain, and learned behaviours such as navigating a maze depend on it. A better description might be that the octopus has a brain that delegates, and the arms are not so much separate minds as skilled and trusted subordinates. How this arrangement feels to the animal, if it feels like anything, is a question that its anatomy can raise but cannot answer.</p>` },
  items: [
    it('lsat-rcd-7050', 2, 'detail', 'According to the passage, about how much of an octopus’s nervous system lies in its central brain?',
      ['about a third of its nerve cells', 'all of its nerve cells', 'about two thirds of its nerve cells', 'none of its nerve cells', 'exactly half of its nerve cells'],
      '<p>Paragraph 2: "only about a third of them are in the central brain". {A}; the rest are in the arms.</p>'),
    it('lsat-rcd-7051', 2, 'detail', 'According to the passage, a chemical in the skin of an octopus’s arm',
      ['normally stops the suckers from gripping the animal’s own body', 'makes the arm detach', 'attracts prey to the arm', 'allows the animal to see through the arm', 'sends signals to the central brain'],
      '<p>Paragraph 3: the chemical "normally stops the suckers from gripping the animal’s own body". {A}.</p>'),
    it('lsat-rcd-7052', 3, 'inference', 'The passage suggests that the octopus’s intelligence is unusual because',
      ['it appears to have evolved separately from the intelligence of mammals and birds', 'octopuses have more nerve cells than any other animal', 'octopuses are descended from mammals', 'octopuses have no nerve cells in their arms', 'octopuses cannot learn'],
      '<p>Paragraph 1: the octopus belongs to a branch that diverged before complex brains, and "its intelligence seems to have evolved separately". {A}. A small dog has a similar number of cells, so {B} fails.</p>'),
    it('lsat-rcd-7053', 3, 'inference', 'The fact that a cut arm continues to reach for food suggests that',
      ['at least some of the control of reaching is carried out in the arm itself', 'the central brain is unnecessary for any behaviour', 'arms cannot feel touch', 'the animal has a map of its body', 'octopuses do not eat'],
      '<p>Paragraph 2 reports that a cut arm keeps responding to touch and reaching for food, which suggests local control. {A}. It does not follow that the brain is unnecessary for any behaviour ({B}), since learned behaviours depend on it.</p>'),
    it('lsat-rcd-7054', 4, 'inference', 'The passage suggests that an octopus would most likely have difficulty with a task that required it to',
      ['learn to use one particular arm to push a lever, and no other', 'move its arms toward food', 'open a jar with several arms working together', 'escape from a tank', 'recognise a familiar keeper'],
      '<p>Paragraph 3: octopuses "have trouble learning to use a single arm for a task". {A}. The other tasks are said to be handled well.</p>'),
    it('lsat-rcd-7055', 4, 'inference', 'The author’s statement that the arms are “skilled and trusted subordinates” most strongly suggests that',
      ['the arms work with considerable independence but remain linked to the central brain', 'the arms are completely separate minds', 'the central brain has no role in learned behaviour', 'the arms are controlled joint by joint', 'octopuses have no brain'],
      '<p>The final paragraph says that the "nine brains" idea "exaggerates" the independence because the arms "are in constant contact with the central brain". {A}.</p>'),
    it('lsat-rcd-7056', 5, 'weaken', 'Which one of the following, if true, would most undermine the passage’s suggestion that an octopus relies on a chemical signal and not on an internal model of its body to avoid tangling itself?',
      ['Octopuses whose skin chemical has been neutralised still avoid gripping their own arms, and experiments show they can reliably tell which arm is which.', 'The skin chemical is present in the arms of all octopuses.', 'Octopuses sometimes grip other octopuses.', 'Octopuses can escape from tanks.', 'An arm can respond to touch after being cut off.'],
      '<p>If the animal avoids self-gripping without the chemical, and can tell its arms apart, then something other than the chemical, perhaps an internal model, is at work. {A}. {B}, {C}, {D} and {E} are consistent with the passage’s account.</p>'),
  ],
};
})();

// ---- di-city-sizes ----
export const di_city_sizes = (() => {
// LSAT RC passage (social science, detail and inference): the rank-size pattern of cities. Original, written for fibub.
const it = rc('p909');
return {
  group: 'p909',
  passage: { title: 'Passage: why the second city is half the first', passage: `<p>Arrange the cities of a country in order of population, from the largest to the smallest, and a curious regularity often appears. The second city has about half the population of the first, the third about a third, the tenth about a tenth. Plotted on a graph, with the logarithm of a city’s rank on one axis and the logarithm of its population on the other, the points fall close to a straight line. The pattern, known as the rank-size rule, was noticed more than a century ago and has been found in many countries and periods, though not in all of them. It is not a law in the sense that physicists use the word. Capital cities, for example, are often far larger than the rule predicts, and countries with a long history of dispersed rule may show a flatter pattern, with several cities of similar size.</p>
<p>Why should such a pattern exist? One explanation is statistical. Suppose that every city, large or small, grows at a random rate drawn from the same distribution, so that a city of a million is as likely to grow by ten per cent as a city of ten thousand. Over many years, this process produces a skewed distribution with a few giants and many small places, and under certain conditions, it produces the rank-size pattern. The model is attractive because it requires no assumptions about why cities exist. It has also been criticised, since a model of pure chance has no place for the roads, harbours and resources that obviously shape where people settle, and since it works only if small cities are somehow prevented from disappearing altogether.</p>
<p>A second explanation begins with economics. A city offers advantages that grow with size: more workers for employers to choose from, more customers for shops, more specialised services. These attract migrants, and the advantages are partly offset by costs, such as higher rents and longer journeys. Cities of different kinds, producing different goods, may reach their own comfortable sizes, and the overall hierarchy may then reflect the way that a country’s economy is divided among activities that need to be near one another and those that do not.</p>
<p>Neither explanation is complete, and the evidence does not show which, if either, is right. The rule fits some countries well and others poorly, and a clean line on a graph can conceal wide differences in the underlying histories. Yet the rule has a practical use. Where the pattern holds, a planner who knows the size of the largest city can make a rough guess at the sizes of the others, and a gap between the guess and the actual figures may point to a missing city, an undercounted one, or a distortion in the national economy, such as a primate city that has absorbed activities that elsewhere would be spread over several smaller ones.</p>` },
  items: [
    it('lsat-rcd-7057', 2, 'detail', 'According to the passage, the rank-size rule says that the second-largest city in a country will have about',
      ['half the population of the largest city', 'the same population as the largest city', 'one tenth of the population of the largest city', 'twice the population of the largest city', 'one third of the population of the largest city'],
      '<p>The first sentences state that the second city has "about half the population of the first". {A}; a third is the figure for the third city ({E}).</p>'),
    it('lsat-rcd-7058', 2, 'detail', 'According to the passage, one criticism of the random-growth model is that it',
      ['leaves no place for features such as roads, harbours and resources that shape where people settle', 'predicts that all cities will be the same size', 'ignores the logarithm of population', 'assumes that capital cities are always small', 'requires every city to disappear'],
      '<p>Paragraph 2: "a model of pure chance has no place for the roads, harbours and resources that obviously shape where people settle". {A}.</p>'),
    it('lsat-rcd-7059', 3, 'inference', 'The passage suggests that a country in which several cities have similar populations would most likely',
      ['depart from the rank-size pattern, as countries with a long history of dispersed rule often do', 'fit the rule perfectly', 'have no capital city', 'have a primate city far larger than the others', 'have cities that never grow'],
      '<p>Paragraph 1: countries with dispersed rule "may show a flatter pattern, with several cities of similar size". {A}.</p>'),
    it('lsat-rcd-7060', 3, 'inference', 'The economic explanation implies that a large city can keep attracting migrants as long as',
      ['the advantages of size remain greater than the extra costs such as rent and travel', 'rents keep falling to nothing', 'the city has no shops', 'the city is a capital', 'the random growth rate is zero'],
      '<p>Paragraph 3 says advantages that grow with size attract migrants and are "partly offset by costs". {A}.</p>'),
    it('lsat-rcd-7061', 4, 'inference', 'The passage suggests that a planner who finds that a country’s cities are much smaller than the rule predicts, given the size of its largest city, should',
      ['consider whether some cities are missing or undercounted, or whether the largest city has absorbed activities from others', 'conclude that the rule has been disproved for ever', 'abandon the study of cities', 'build a larger capital', 'assume that no city has grown'],
      '<p>Paragraph 4: a gap "may point to a missing city, an undercounted one, or a distortion". {A}. The passage says the rule is not a physical law, but a gap does not disprove it ({B}).</p>'),
    it('lsat-rcd-7062', 4, 'inference', 'The author’s remark that a clean line on a graph “can conceal wide differences in the underlying histories” most strongly suggests that',
      ['two countries could show the same pattern for quite different reasons', 'all countries have identical histories', 'graphs never show anything useful', 'logarithms are unreliable', 'the rule is false everywhere'],
      '<p>The remark is part of the argument that neither explanation is proven because the same pattern could arise from different histories. {A}.</p>'),
    it('lsat-rcd-7063', 5, 'strengthen', 'Which one of the following, if true, would most support the economic explanation over the random-growth explanation?',
      ['Cities that specialise in different industries tend to level off at different sizes that match the needs of those industries, regardless of how fast they grew at first.', 'Some cities are capitals.', 'Many graphs use logarithms.', 'Migrants move to cities.', 'A few cities have disappeared.'],
      '<p>The economic account says cities reach their own comfortable sizes according to what they produce; the random-growth account says size is the result of chance. {A} favours the first. {B}, {C}, {D} and {E} are consistent with both.</p>'),
  ],
};
})();

// ---- di-pidgins-creoles ----
export const di_pidgins_creoles = (() => {
// LSAT RC passage (humanities, detail and inference): pidgins and creoles. Original, written for fibub.
const it = rc('p910');
return {
  group: 'p910',
  passage: { title: 'Passage: languages made in a hurry', passage: `<p>When people who share no language must trade, work or live together, they often improvise a means of communication. The result is called a pidgin. A pidgin borrows most of its words from one or more of the languages in contact, usually the language of the group with more power, but its grammar is simple and its vocabulary small. It has no native speakers: everyone who uses it learned another language first. A pidgin is thus a tool, which serves a limited purpose, such as buying and selling at a port or giving orders on a plantation, and it is typically spoken by adults who have other languages to fall back on.</p>
<p>The story can take a further turn. If a pidgin becomes the main language of a community, and above all if children grow up hearing it as the only common language around them, it changes. The children do not simply learn the pidgin as they find it. They expand its vocabulary, regularise and enrich its grammar, and add devices, such as ways of marking tense or of embedding one clause inside another, that the pidgin lacked. The result is a creole: a full language with native speakers, capable of poetry and argument, and no longer a makeshift. Linguists who study creoles disagree about how much of the new grammar comes from the languages in contact, how much from the children’s own mental equipment for language, and how much from the gradual conventions of a community that has to say more and more with the same words. Evidence from a few cases in which the history is well documented suggests that all three play a part.</p>
<p>The older view that creoles are simplified or corrupt versions of their European source languages has been abandoned by most scholars. A creole may take most of its words from English or French, but its grammar often has little in common with either, and the languages of the people who first built the pidgin have sometimes left a deeper mark on structure than on words. Linguists who compare creoles formed in widely separated places, from different source languages, have been struck by similarities among them, in the way that verbs are marked and in word order, which some regard as evidence that the creating of a language by children follows a common path. Others point out that the speakers in many of these places came from related languages, which may account for similar features without any appeal to a universal path.</p>
<p>The study of creoles matters beyond curiosity. Creoles are spoken by millions of people, and in many countries they have long been treated as inferior to the languages of former rulers, which affects schooling, employment and self-respect. If the linguists are right, a creole is not a failed attempt at another language but a language that has had a short time in which to grow, and the speaker who uses one is a speaker of a complete language, in the full sense that matters.</p>` },
  items: [
    it('lsat-rcd-7064', 2, 'detail', 'According to the passage, a pidgin differs from a creole in that a pidgin',
      ['has no native speakers and a simple grammar and small vocabulary', 'is spoken only by children', 'has a richer grammar than a creole', 'is always the language of the group with less power', 'is capable of poetry and argument'],
      '<p>Paragraph 1: a pidgin "has no native speakers" and its "grammar is simple and its vocabulary small". {A}. A creole is the one capable of poetry and argument ({E}).</p>'),
    it('lsat-rcd-7065', 2, 'detail', 'According to the passage, the children who grow up with a pidgin as the common language around them',
      ['expand its vocabulary and enrich its grammar', 'refuse to speak it', 'copy it without change', 'forget their parents’ languages at once', 'make it simpler'],
      '<p>Paragraph 2: "They expand its vocabulary, regularise and enrich its grammar". {A}.</p>'),
    it('lsat-rcd-7066', 3, 'inference', 'The passage suggests that a creole’s vocabulary and its grammar',
      ['may derive from different sources, since words may come from one language and structure from others', 'must always come from the same language', 'are both identical to those of the ruling language', 'cannot be studied', 'are always simpler than those of any other language'],
      '<p>Paragraph 3: a creole "may take most of its words from English or French, but its grammar often has little in common with either". {A}.</p>'),
    it('lsat-rcd-7067', 3, 'inference', 'The passage suggests that a language used by adults for buying and selling at a port, and spoken by no one as a first language, would most likely be classified as',
      ['a pidgin', 'a creole', 'a native dialect', 'an ancient language', 'a written standard'],
      '<p>Paragraph 1 describes a pidgin as a tool for such purposes with no native speakers. {A}.</p>'),
    it('lsat-rcd-7068', 4, 'inference', 'The passage suggests that similarities among creoles formed in widely separated places',
      ['are explained by some linguists as showing a common path of language creation, and by others as the result of related source languages', 'prove beyond doubt that creoles are corrupt versions of European languages', 'show that no creole has native speakers', 'are found only in vocabulary', 'have been fully explained by all linguists'],
      '<p>Paragraph 3 gives both accounts and does not choose between them. {A}.</p>'),
    it('lsat-rcd-7069', 4, 'inference', 'The author’s final remark that a speaker of a creole is “a speaker of a complete language” most strongly suggests that the author believes',
      ['that treating creoles as inferior is unjustified', 'that creoles should replace all other languages', 'that pidgins are complete languages', 'that schools should ban creoles', 'that creoles are older than their source languages'],
      '<p>The paragraph says a creole "is not a failed attempt at another language". {A}. It is the pidgin that is limited, not the creole ({C}).</p>'),
    it('lsat-rcd-7070', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that children’s own mental equipment for language contributes to the new grammar of a creole?',
      ['In every documented case, all of the new grammatical devices of a creole were already present, in the same form, in the languages of the adults who built the pidgin.', 'Some creoles take their words from French.', 'A pidgin has no native speakers.', 'Creoles are spoken by millions.', 'Adults who use a pidgin have other languages.'],
      '<p>If every new device was already in the adult languages, there is nothing for the children’s own equipment to explain. {A}. {B}, {C}, {D} and {E} do not bear on the source of new grammar.</p>'),
  ],
};
})();

// ---- di-song-learning ----
export const di_song_learning = (() => {
// LSAT RC passage (natural science, detail and inference): how songbirds learn to sing. Original, written for fibub.
const it = rc('p1009');
return {
  group: 'p1009',
  passage: { title: 'Passage: learning a song', passage: `<p>Most birds are born knowing how to make their calls, but many songbirds, among them finches, sparrows and wrens, must learn their songs. A young male begins by listening. In the first weeks of life, he hears the songs of adult males of his species, usually his father and neighbours, and stores a memory of them, though he does not sing a note. Weeks or months later, he begins to produce soft, rambling sounds that resemble the babbling of an infant. Over many days, and with constant practice, these are shaped into the crisp, stereotyped song of an adult. The sequence has been revealed by experiments in which young birds were raised under controlled conditions and their experiences changed one at a time.</p>
<p>Two kinds of experience prove necessary. A young bird raised in isolation, hearing no adult song, grows up to produce a song that is recognisably that of its species in some respects, such as its rough length and tone, but it is simple and disordered, quite unlike the song of a bird raised among others. A bird that hears adult song as a youngster but is deafened before it begins to practise, so that it cannot hear itself, never develops a normal song either. Thus the bird needs a model to listen to and also the ability to compare its own efforts with what it remembers, adjusting the sound until it matches.</p>
<p>The learning is limited to a sensitive period. If a young bird is first exposed to adult song after the period has closed, it learns little or nothing, even if the song is played many times. In some species, the period lasts only a few months; in others, such as canaries, adult males add new elements to their songs each year, so that their learning appears never to stop. Even among the species with a closed period, the time at which it ends is flexible. A young bird that is deprived of a tutor will, in some cases, go on being ready to learn for longer than usual, as though waiting for a model to appear.</p>
<p>The result is a form of culture. Because songs are copied imperfectly, small differences accumulate, and neighbouring populations of the same species develop local dialects. Females of some species prefer males that sing the local dialect, which suggests that learning has consequences for who mates with whom. Not all birds learn: flycatchers raised in isolation or among other species sing normally, and the cuckoo, raised by foster parents of another species, calls like a cuckoo. The learners are a minority, and their abilities appear to have arisen independently in several groups, a fact that has led some biologists to ask what these groups have in common, and to study the brain regions that they use.</p>` },
  items: [
    it('lsat-rcd-8057', 2, 'detail', 'According to the passage, a young male songbird first',
      ['listens to the songs of adult males and stores a memory of them', 'sings a crisp, finished song', 'is deafened by its father', 'mates with a female of another species', 'learns its song from a cuckoo'],
      '<p>Paragraph 1: "A young male begins by listening ... stores a memory of them, though he does not sing a note." {A}.</p>'),
    it('lsat-rcd-8058', 2, 'detail', 'According to the passage, a bird raised in isolation grows up to produce a song that',
      ['is recognisably that of its species in some respects but simple and disordered', 'is identical to that of a bird raised among others', 'is completely silent', 'is a cuckoo’s call', 'is a local dialect'],
      '<p>Paragraph 2 says its song is "recognisably that of its species in some respects ... but it is simple and disordered". {A}.</p>'),
    it('lsat-rcd-8059', 3, 'inference', 'The experiment in which a bird hears adult song as a youngster but is deafened before it practises suggests that',
      ['a bird must be able to hear its own efforts in order to match them to its memory', 'hearing adult song is unnecessary', 'a bird’s song is learned only after the sensitive period', 'deafness improves singing', 'the memory of adult song is erased by practice'],
      '<p>Paragraph 2 concludes that the bird needs "the ability to compare its own efforts with what it remembers". {A}.</p>'),
    it('lsat-rcd-8060', 3, 'inference', 'The passage suggests that a canary differs from a species with a closed sensitive period in that the canary',
      ['continues to add new elements to its song each year as an adult', 'cannot learn anything', 'sings before it has heard any song', 'needs no tutor', 'is raised by cuckoos'],
      '<p>Paragraph 3: in canaries "adult males add new elements to their songs each year". {A}.</p>'),
    it('lsat-rcd-8061', 4, 'inference', 'The passage most strongly suggests that a young finch that is first played recorded adult song only after its sensitive period has closed would most likely',
      ['learn little or nothing from it, even if it heard it many times', 'learn the song perfectly', 'sing a cuckoo’s call', 'become deaf', 'ignore its own voice but sing a local dialect'],
      '<p>Paragraph 3: after the period closes, the bird "learns little or nothing, even if the song is played many times". {A}. The flexibility noted applies to birds deprived of any tutor, not to birds exposed late to recordings ({B} and {E} are unsupported).</p>', 'Applying the flexible-ending detail to a bird that was not deprived of a tutor.'),
    it('lsat-rcd-8062', 4, 'inference', 'The passage suggests that the existence of local dialects is best explained by the fact that',
      ['songs are copied imperfectly, so small differences accumulate in a population', 'all birds sing the same notes', 'dialects are inherited in the egg', 'females sing louder than males', 'cuckoos teach their hosts'],
      '<p>Paragraph 4: "Because songs are copied imperfectly, small differences accumulate". {A}. {C} contradicts the passage’s account of learning.</p>'),
    it('lsat-rcd-8063', 5, 'weaken', 'Which one of the following, if true, would most undermine the passage’s suggestion that learned song may influence who mates with whom?',
      ['In species with dialects, females were found to mate at random with respect to the dialect the males sang, including males that sang the local one.', 'Some species learn songs.', 'Dialects form where populations are separate.', 'Cuckoos do not learn.', 'Young birds practise before they sing.'],
      '<p>The suggestion rests on female preference for the local dialect. If mating is random with respect to dialect, the suggestion fails. {A}. {B}, {C}, {D} and {E} agree with the passage or are not about mate choice.</p>'),
  ],
};
})();

// ---- di-typeface-legibility ----
export const di_typeface_legibility = (() => {
// LSAT RC passage (humanities, detail and inference): typefaces and readability. Original, written for fibub.
const it = rc('p1010');
return {
  group: 'p1010',
  passage: { title: 'Passage: does the shape of a letter matter?', passage: `<p>Designers and printers have argued for centuries about which letters are easiest to read, and the arguments have tended to be settled by authority and not evidence. A familiar claim holds that a typeface with small finishing strokes, called serifs, guides the eye along a line and so suits long passages of text, while a typeface without them is better for signs and screens. When researchers have tested it by timing readers and measuring their comprehension, however, they have found little to support it. Readers read serif and plain faces at about the same speed, and the small differences that appear in some studies are not consistent from one study to the next.</p>
<p>The reason may be that the features which matter most are not the ones the arguments concern. Researchers distinguish between legibility, which is how easily a single letter can be told from the others, and readability, which is how comfortably a reader can move through a stretch of text. Legibility depends on features such as the openness of a letter’s shape and the difference between letters that are easily confused, such as a capital I, a lower-case l and the digit 1. A face in which these are alike will cause errors in a list of codes, even if it is pleasant to read in a novel. Readability depends more on matters that the typeface does not settle: the size of the letters, the space between lines, the length of a line and the contrast between ink and paper. A line of text that runs the full width of a wide page is tiring in any face.</p>
<p>Familiarity seems to matter too. Readers read fastest in the styles that they meet most often, and a face that looks odd may slow readers at first and cease to do so once they are used to it. This makes it hard to compare faces fairly, since a reader’s training may be a bigger effect than the design. Some designers have created faces intended to help readers with dyslexia, with heavy bases to letters and unusual shapes meant to prevent them from being confused. Trials of such faces have been mixed: some readers gain, many do not, and in some studies wider spacing between letters, which can be applied to any face, has produced as much of the gain as the special shapes.</p>
<p>None of this means that design is unimportant. A type designer who spends years on the curves of a face is making something that will be seen thousands of times a day. It means only that the claims made for a face on the ground of speed should be tested before they are believed, and that the cheapest improvements to a page, such as a larger size, shorter lines and more space, are often the ones that make a text easier to read.</p>` },
  items: [
    it('lsat-rcd-8064', 2, 'detail', 'According to the passage, when researchers have tested whether serif faces suit long passages of text, they have found',
      ['little support for the claim, since readers read serif and plain faces at about the same speed', 'that serifs make reading much faster', 'that plain faces make reading much faster', 'that serifs make text unreadable', 'that readers refuse to read plain faces'],
      '<p>Paragraph 1: "they have found little to support it. Readers read serif and plain faces at about the same speed". {A}.</p>'),
    it('lsat-rcd-8065', 2, 'detail', 'According to the passage, legibility refers to',
      ['how easily a single letter can be told from the others', 'how comfortably a reader moves through a stretch of text', 'the age of a typeface', 'the length of a line', 'the price of printing'],
      '<p>Paragraph 2 defines it. {A}. The second definition, in {B}, is readability.</p>'),
    it('lsat-rcd-8066', 3, 'inference', 'The passage suggests that a typeface in which a capital I, a lower-case l and the digit 1 look alike would be',
      ['a poor choice for a list of codes, even if it read pleasantly in a novel', 'a good choice for a list of codes', 'a cause of long lines', 'illegible in every setting', 'more readable than any other'],
      '<p>Paragraph 2: such a face "will cause errors in a list of codes, even if it is pleasant to read in a novel". {A}. The passage does not say it is useless everywhere ({D}).</p>'),
    it('lsat-rcd-8067', 3, 'inference', 'The passage suggests that a very long line of text set across a wide page',
      ['would be tiring to read whichever typeface was used', 'would be easy to read in a serif face', 'would be easy to read in a plain face', 'would improve legibility', 'would reduce errors in codes'],
      '<p>Paragraph 2: "A line of text that runs the full width of a wide page is tiring in any face". {A}.</p>'),
    it('lsat-rcd-8068', 4, 'inference', 'The author’s remark that a reader’s training “may be a bigger effect than the design” suggests that',
      ['a fair comparison of faces would have to take account of how familiar each face is to the readers', 'training is irrelevant to reading', 'all faces are equally familiar', 'design determines speed entirely', 'readers cannot be trained'],
      '<p>The sentence follows "Readers read fastest in the styles that they meet most often" and says this "makes it hard to compare faces fairly". {A}.</p>'),
    it('lsat-rcd-8069', 4, 'inference', 'The passage suggests that, in the studies of faces designed for dyslexia, the finding that wider spacing produced as much gain as special shapes indicates that',
      ['the gain may owe more to spacing than to the particular shape of the letters', 'spacing harms readers with dyslexia', 'special shapes are always better than spacing', 'dyslexia has been cured', 'the studies were not about reading'],
      '<p>Paragraph 3 says that wider spacing "can be applied to any face" and "has produced as much of the gain as the special shapes". {A}.</p>'),
    it('lsat-rcd-8070', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the author’s suggestion that the cheapest improvements to a page are often the most effective?',
      ['In a test, readers who were given the same text in a larger size, with shorter lines and more space between them, read it faster and with better comprehension in every one of several faces.', 'Some designers spend years on one face.', 'Serif faces were invented long ago.', 'Some faces have heavy bases to letters.', 'Readers differ in their tastes.'],
      '<p>The suggestion is about size, line length and spacing. A result that shows gains from those changes across faces supports it directly. {A}. {B}, {C}, {D} and {E} are background about design that do not bear on the cost-effectiveness of layout changes.</p>'),
  ],
};
})();

// ---- di-waggle-dance ----
export const di_waggle_dance = (() => {
// LSAT RC passage (natural science, detail and inference): how honeybees report the location of food. Original, written for fibub.
const it = rc('p1109');
return {
  group: 'p1109',
  passage: { title: 'Passage: the dance on the comb', passage: `<p>When a honeybee returns to the hive from a rich patch of flowers, she does not simply drop her load and rest. If the patch is far enough away, she climbs onto the vertical surface of the honeycomb in the dark of the hive and begins to move in a pattern: a short run forward, during which her body waggles from side to side, then a loop back to the start, then another run, with the loops taken alternately to the right and to the left. Other bees crowd around, touching her with their antennae. After a while, some of them leave the hive and fly to the patch that she has just left. The movements are called the waggle dance, and they have been studied since the early twentieth century, when an Austrian biologist observed that the dancer was telling her nestmates where to go.</p>
<p>The information is carried in two features of the waggle run. The first is its angle. In the hive, the bees’ upright comb stands for the sky, and the dancer takes the direction of the sun as straight up. If the food lies directly toward the sun, she runs straight up the comb; if it lies at a quarter-turn to the right of the sun, she runs at a quarter-turn to the right of vertical. The second feature is the duration of the waggle run, which increases with the distance to the food. A run lasting about one second corresponds roughly to a patch several hundred metres away, and the relation is steady enough that researchers can estimate where the bees have been by timing the dancers.</p>
<p>That the dancers’ messages are used has been shown in several ways. In one experiment, observers who read the dances predicted the places where recruits would be found, and the predictions were borne out by counts of bees at feeding stations. In another, an artificial dancing bee, built of wax and moved by a mechanism, was able to recruit real bees to a station when it was made to dance the right pattern. The recruits did not simply follow the scent on the dancer, since the artificial bee had little, and they arrived at the place that the pattern indicated.</p>
<p>The dance poses puzzles that remain. A bee must keep track of the sun as it moves during the day, and she must correct for the fact that her flight to the food may not have been in a straight line. Bees appear to do both, but how they do so is not fully understood. Nor is it clear how recruits read a signal given in darkness, by touch. Whatever the answers, the dance is a rare case in which an animal communicates about something that is not present at the time, which is the feature of human language that makes it possible to speak of yesterday and of places far away.</p>` },
  items: [
    it('lsat-rcd-9057', 2, 'detail', 'According to the passage, the duration of the waggle run',
      ['increases with the distance to the food', 'shows the colour of the flowers', 'decreases as the food gets farther away', 'tells the bees what time of day it is', 'depends on the temperature of the hive'],
      '<p>Paragraph 2: "the duration of the waggle run, which increases with the distance to the food". {A}.</p>'),
    it('lsat-rcd-9058', 2, 'detail', 'According to the passage, a dancer who runs straight up the comb is indicating food that lies',
      ['directly toward the sun', 'directly away from the sun', 'at a quarter-turn to the left of the sun', 'in the hive', 'underground'],
      '<p>Paragraph 2: "If the food lies directly toward the sun, she runs straight up the comb." {A}.</p>'),
    it('lsat-rcd-9059', 3, 'inference', 'The passage suggests that if food lay at a quarter-turn to the left of the sun, the dancer would',
      ['run at a quarter-turn to the left of vertical', 'run straight up the comb', 'run at a quarter-turn to the right of vertical', 'not dance', 'run straight down the comb'],
      '<p>The passage gives the right-hand case as a run at a quarter-turn to the right of vertical; by the same rule the left-hand case would be a quarter-turn to the left. {A}. The rule would be mirrored.</p>'),
    it('lsat-rcd-9060', 3, 'inference', 'The passage suggests that the experiment with the artificial dancing bee was important because it',
      ['indicated that recruits were guided by the pattern of the dance and not merely by scent', 'proved that bees cannot smell', 'showed that wax bees are better dancers than real ones', 'demonstrated that the dance occurs in daylight', 'proved that the sun does not move'],
      '<p>Paragraph 3: "The recruits did not simply follow the scent on the dancer ... and the recruits arrived at the place that the pattern indicated." {A}. The passage does not say bees cannot smell ({B}).</p>'),
    it('lsat-rcd-9061', 4, 'inference', 'It can be inferred from the passage that a researcher who times a waggle run and notes its angle could most likely estimate',
      ['both the direction and the approximate distance of the food source', 'only the colour of the flowers', 'only the time of day', 'the number of bees in the hive', 'the temperature of the comb'],
      '<p>Angle gives direction relative to the sun, and duration gives distance; the passage says researchers "can estimate where the bees have been by timing the dancers". {A}.</p>'),
    it('lsat-rcd-9062', 4, 'inference', 'The passage suggests that the dance resembles human language in that it',
      ['can communicate about a place that is not present at the time of the message', 'uses words of the same kind', 'can be understood by humans without study', 'is learned from parents', 'is silent'],
      '<p>The final sentence: "an animal communicates about something that is not present at the time, which is the feature of human language that makes it possible to speak of yesterday and of places far away". {A}. {B} claims more than the passage does.</p>'),
    it('lsat-rcd-9063', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the passage’s claim that recruits make use of the duration of the waggle run to judge distance?',
      ['When an artificial dancer gave runs of different lengths at the same angle, recruits were found at feeding stations that were farther away the longer the run lasted.', 'Dancers loop alternately to the right and to the left.', 'Dances take place on the vertical comb in the dark.', 'Honeybees live in hives.', 'The dance has been studied since the early twentieth century.'],
      '<p>The claim is that run duration tells distance. A test that varies only duration and finds recruits farther away for longer runs supports it directly. {A}. {B}, {C}, {D} and {E} are facts about the dance that do not show what recruits do with duration.</p>'),
  ],
};
})();

// ---- di-limited-liability ----
export const di_limited_liability = (() => {
// LSAT RC passage (law, detail and inference): limited liability for company owners. Original, written for fibub.
const it = rc('p1110');
return {
  group: 'p1110',
  passage: { title: 'Passage: the owner who can lose only what she put in', passage: `<p>Until the middle of the nineteenth century in Britain, a person who invested in a trading business was, in most cases, responsible for all of its debts. If the business failed owing more than it owned, creditors could pursue the owners for the difference, and could take their houses, furniture and savings. The rule was not an oversight. It was grounded in the idea that a person who profits from a venture should bear its losses, and that creditors, who had trusted the business, should be able to look to someone for payment. Its effect, however, was to confine large undertakings to a few very rich people and to partners who knew each other well, since no one with modest means could safely put money into a business that he did not manage himself.</p>
<p>Limited liability changed this. Under it, the owners of a registered company risk only what they have invested. If the company fails, the creditors may claim its assets, but they may not claim the personal property of its shareholders. The change allowed a person to buy a small share in a railway, a bank or a mill without staking everything on the judgment of those who ran it, and it made possible the raising of large sums from many small investors. Many historians count it as a quiet foundation of modern industry, though others note that large enterprises were built before it, by other means.</p>
<p>The rule has a cost, which falls on those who deal with the company. A creditor who lends to a company that has few assets has no recourse beyond them, and a person injured by the company’s activities, who never chose to deal with it, may find that the company cannot pay. Defenders answer that creditors who lend by contract can protect themselves, by charging more for risky loans, by asking for security or by requiring the owners to guarantee the debt personally, as banks commonly do for small firms. The injured stranger is a harder case, since she made no bargain at all. For this reason, many legal systems have a doctrine, sometimes called lifting the corporate veil, under which a court may hold the owners liable if they used the company as a mere shell, mixed its funds with their own, or set it up to avoid existing obligations.</p>
<p>The doctrine is applied with caution. If courts lifted the veil whenever a company failed, limited liability would cease to exist, and its benefits with it. The usual test is therefore not whether the creditor was left unpaid, since every failed company leaves someone unpaid, but whether the owners abused the separate existence that the law gave the company. In that sense the law grants a privilege and sets a condition: the owners may keep the protection of the company only so long as they treat it as a company.</p>` },
  items: [
    it('lsat-rcd-9064', 2, 'detail', 'According to the passage, before limited liability was introduced, creditors of a failed business whose debts exceeded its assets could',
      ['pursue the owners for the difference, including their houses and savings', 'claim only the assets of the business', 'ask the courts to cancel the debt', 'take nothing at all', 'claim only the profits of the next year'],
      '<p>Paragraph 1: creditors "could pursue the owners for the difference, and could take their houses, furniture and savings". {A}.</p>'),
    it('lsat-rcd-9065', 2, 'detail', 'According to the passage, the usual test for lifting the corporate veil is whether',
      ['the owners abused the separate existence that the law gave the company', 'the creditor was left unpaid', 'the company made a profit', 'the company was large', 'the owners were wealthy'],
      '<p>Paragraph 4: "not whether the creditor was left unpaid ... but whether the owners abused the separate existence". {A}. {B} is the test the passage says is not used.</p>'),
    it('lsat-rcd-9066', 3, 'inference', 'The passage suggests that, under the older rule, a person of modest means would be most reluctant to',
      ['invest in a business that she did not manage herself', 'work as an employee of a business', 'lend money to a bank', 'buy a house', 'manage a business that she owned entirely'],
      '<p>Paragraph 1: the rule confined large undertakings to a few rich people and partners who knew each other, since no person of modest means could "safely put money into a business that he did not manage himself". {A}.</p>'),
    it('lsat-rcd-9067', 3, 'inference', 'The passage suggests that banks that require owners of small firms to guarantee a loan personally are doing which one of the following?',
      ['protecting themselves against the limit that limited liability would otherwise place on their recourse', 'abolishing limited liability', 'lifting the corporate veil in court', 'lending to injured strangers', 'avoiding all risk of loss'],
      '<p>Paragraph 3: creditors who lend by contract "can protect themselves ... by requiring the owners to guarantee the debt personally, as banks commonly do for small firms". {A}. The guarantee is private and by contract, not an order of a court ({C}).</p>'),
    it('lsat-rcd-9068', 4, 'inference', 'The passage most strongly suggests that an injured stranger presents a harder case than a bank because the stranger',
      ['made no bargain with the company and so had no chance to protect herself in advance', 'is always wealthy', 'owns shares in the company', 'prefers not to be paid', 'is unable to go to court'],
      '<p>Paragraph 3: "The case of the injured stranger is harder, since she made no bargain at all." A bank can protect itself by contract. {A}.</p>'),
    it('lsat-rcd-9069', 4, 'inference', 'The author’s statement that limited liability is “a privilege” with “a condition” most strongly suggests that',
      ['owners who ignore the company’s separate existence may lose the protection that the privilege gives', 'the privilege is given to everyone with no conditions', 'owners must give up all their property', 'only creditors enjoy the privilege', 'courts lift the veil whenever a company fails'],
      '<p>The last sentence says "the owners may keep the protection of the company only so long as they treat it as a company". {A}. {E} is the opposite of what the passage says about caution.</p>'),
    it('lsat-rcd-9070', 5, 'weaken', 'Which one of the following, if true, would most weaken the passage’s suggestion that courts apply the veil-lifting doctrine with caution in order to preserve the benefits of limited liability?',
      ['In a large sample of failed companies, courts lifted the veil in most cases in which a creditor was left unpaid, whether or not the owners had misused the company.', 'Some banks require personal guarantees.', 'Railways were built with the aid of small investors.', 'Some historians doubt the importance of limited liability.', 'An injured stranger makes no bargain with a company.'],
      '<p>The suggestion is that the test is abuse, not non-payment, so that the veil is not lifted whenever a company fails. If courts lift the veil for most unpaid creditors, the suggestion fails. {A}. {B}, {C}, {D} and {E} do not concern how often the veil is lifted.</p>'),
  ],
};
})();

// ---- di-vampire-bats ----
export const di_vampire_bats = (() => {
// LSAT RC passage (natural science, detail and inference): sharing meals among vampire bats. Original, written for fibub.
const it = rc('p1208');
return {
  group: 'p1208',
  passage: { title: 'Passage: food for a hungry neighbour', passage: `<p>Common vampire bats live on a diet that offers little margin for error. Each night a bat leaves its roost, often a hollow tree, to find a sleeping cow or horse and lap blood from a small wound. A meal of blood is rich in protein but poor in the reserves that sustain a body, and a bat that fails to feed for two or three nights in a row can starve. Studies of captive bats show that an individual that has gone without food for about sixty hours is close to the point of no return, and in the wild a fair share of young bats do not survive their first year, because they do not find a meal often enough.</p>
<p>Against this background, a habit of the roost is striking. A bat that has fed well will sometimes bring up part of its meal and offer it to a roost-mate that has returned hungry. The recipient licks it from the donor’s mouth, and may survive a night that it would otherwise not have. Observers of wild colonies noted that the usual recipients were the donor’s offspring or other close relatives, which fits a familiar principle: an animal that helps a relative helps copies of its own genes to continue. But they also noted that a good many donations went to bats that were not related to the donor at all.</p>
<p>To test why, a team of biologists took bats from several roosts and kept individuals from feeding overnight, then returned them to the group and recorded who offered food. After kinship had been taken into account, the best predictor of who gave to whom was who had given to whom in the past: a bat that had been fed by another was more likely, on a later night, to feed that bat in return. Bats that were strangers to each other, housed together for the first time, did not share at once. They began by grooming one another, and food-sharing appeared later among those pairs that had groomed most. The authors concluded that unrelated bats were forming relationships in which favours were returned.</p>
<p>The conclusion has been qualified since. Some researchers point out that the bats need not be keeping any account; they may simply be more willing to feed individuals that they know well, which would produce the same pattern. Others note that the donor pays only a small price, since a bat that has fed well can spare a little of its meal without risk, whereas the recipient gains a night of survival. In either case the roost shows that cooperation among animals does not depend on kinship alone.</p>` },
  items: [
    it('lsat-rcd-10050', 2, 'detail', 'According to the passage, a vampire bat that has gone without food for about sixty hours is',
      ['close to the point at which it cannot recover', 'ready to leave the roost for good', 'sure to be fed by a stranger', 'no longer able to lap blood', 'beginning to groom other bats'],
      '<p>Paragraph 1: such a bat "is close to the point of no return". {A}.</p>'),
    it('lsat-rcd-10051', 2, 'detail', 'According to the passage, observers of wild colonies noted that the bats that usually received shared food were',
      ['the donor’s offspring or other close relatives', 'strangers who had never groomed the donor', 'only the oldest bats in the colony', 'bats from other roosts', 'bats that had fed well'],
      '<p>Paragraph 2: "the usual recipients were the donor’s offspring or other close relatives". {A}. The same paragraph adds that many donations also went to unrelated bats.</p>'),
    it('lsat-rcd-10052', 3, 'inference', 'The passage suggests that the observation that many donations went to unrelated bats mattered because it',
      ['could not be explained by the principle that helping relatives helps one’s own genes', 'proved that bats never help relatives', 'showed that unrelated bats share a roost', 'demonstrated that bats cannot count', 'ruled out any role for grooming'],
      '<p>The "familiar principle" explains help given to relatives; donations to unrelated bats "to test why" required another explanation. {A}. Bats do help relatives ({B}).</p>'),
    it('lsat-rcd-10053', 3, 'function', 'The passage mentions that unrelated bats housed together for the first time began by grooming one another primarily to',
      ['indicate that bonds appeared to form before food was shared among such bats', 'show that grooming provides food', 'prove that strangers never share', 'argue that grooming is a form of kinship', 'explain how bats find a cow'],
      '<p>The authors found food-sharing "appeared later among those pairs that had groomed most". {A}. The passage says strangers did not share at once, not that they never do ({C}).</p>'),
    it('lsat-rcd-10054', 4, 'inference', 'On the biologists’ conclusion, a bat that on an earlier night had been fed by another bat, and that is asked on a later night to share a meal with the same bat, would be',
      ['more likely to share than a bat that had never been fed by that bat, other things being equal', 'certain to refuse', 'less likely to share than a stranger', 'unable to share, because it is related', 'equally likely to share whatever happened before'],
      '<p>The biologists found that a bat that had been fed by another "was more likely, on a later night, to feed that bat in return". {A}.</p>'),
    it('lsat-rcd-10055', 4, 'inference', 'A researcher who holds that the bats are merely more willing to feed individuals they know well would be most likely to predict that',
      ['a bat would sometimes feed a familiar roost-mate that had never fed it', 'bats would never feed any familiar bat', 'only relatives would be fed', 'food-sharing would stop if the bats stopped grooming for a week', 'bats keep a count of every meal given'],
      '<p>On the familiarity view no account is kept, so a familiar bat might be fed even if it had never given. {A}. {E} describes the view that the second group of researchers reject.</p>'),
    it('lsat-rcd-10056', 5, 'weaken', 'Which one of the following, if true, would most weaken the biologists’ conclusion that unrelated bats return favours?',
      ['When bats that had once been fed by a given bat were reunited with it after weeks apart, they fed it no more readily than they fed other familiar bats that had never fed them.', 'Vampire bats lap blood from sleeping cows.', 'Some bats groom each other.', 'Young bats often fail to find a meal.', 'Roosts are often in hollow trees.'],
      '<p>The conclusion is that past giving, not just familiarity, predicts later giving. If past giving made no difference once familiarity is held equal, the conclusion would be undermined and the alternative view supported. {A}. {B}, {C}, {D} and {E} do not bear on what predicts giving.</p>'),
  ],
};
})();

// ---- di-house-numbers ----
export const di_house_numbers = (() => {
// LSAT RC passage (social science, detail and inference): the invention of street addresses. Original, written for fibub.
const it = rc('p1209');
return {
  group: 'p1209',
  passage: { title: 'Passage: a number on the door', passage: `<p>A visitor to a European town in the early seventeenth century would not have found a number on any door. People found one another’s houses by names and signs: the House of the Golden Key, the baker beside the well. Such a method works in a small town where everyone knows the landmarks, and it begins to fail when the town is large and many of its inhabitants are strangers. By the eighteenth century the larger cities of Europe had reached that point, and the numbered house began to spread.</p>
<p>The earliest numbers were not put up for the convenience of visitors. They were introduced by authorities who wanted to know who lived where. Governments numbered houses to find men liable for military service, to assess taxes on buildings and to arrange the housing of soldiers in private homes, a burden that householders resented. In some cities the numbers, painted on plaques, were so unpopular that crowds removed them. Only when postal services grew, and letters began to arrive in thousands, did the numbers acquire a use that ordinary people valued, and with it a general acceptance. A number that told a clerk where to find a taxpayer had become a number that told a postman where to leave a letter.</p>
<p>Systems of numbering differ in ways that reveal what they were meant for. In many English-speaking towns, numbers run along a street, odd on one side and even on the other, so that a stranger can estimate where a house lies. In parts of Japan, by contrast, blocks are numbered, and the houses within a block are numbered in the order in which they were built, which makes the address a record of history and almost useless for finding a house unaided. A system built for the finder will favour order along the street; a system built for the registrar will favour the order of events.</p>
<p>The history has a present side. Large parts of the world’s population still live where streets lack names and houses lack numbers, and the effects are practical. Ambulances struggle to find callers, deliveries go astray, and a person without a recognised address may have difficulty in opening a bank account or registering to vote. Some places have adopted systems that give every square of land a short code made of three words or of letters and numbers, which can be read aloud by a caller. Whatever their merits, such codes point out that an address is not a natural fact about a house but an invention, made by someone for a purpose, and capable of being made again for a different one.</p>` },
  items: [
    it('lsat-rcd-10057', 2, 'detail', 'According to the passage, the earliest house numbers were introduced by',
      ['authorities who wanted to know who lived where', 'postal workers who wished to deliver letters', 'visitors who were lost in large towns', 'bakers who needed customers to find them', 'householders who wanted to avoid taxes'],
      '<p>Paragraph 2: "They were introduced by authorities who wanted to know who lived where." {A}. Postal services came to give the numbers a use that people valued ({B}).</p>'),
    it('lsat-rcd-10058', 2, 'detail', 'According to the passage, house numbers gained general acceptance when',
      ['postal services grew and letters began to arrive in thousands', 'the numbers were painted on plaques', 'crowds began to remove the plaques', 'the army stopped housing soldiers in private homes', 'every street had been given a name'],
      '<p>Paragraph 2: "Only when postal services grew ... did the numbers acquire a use that ordinary people valued, and with it a general acceptance." {A}.</p>'),
    it('lsat-rcd-10059', 3, 'inference', 'The passage suggests that a visitor trying to find a particular house in a Japanese block numbered in the order of building would',
      ['be unable to guess where the house lies from its number alone', 'find the house easily from its number', 'find that odd numbers lie on one side of the street', 'need no help from anyone', 'find that numbers record the owner’s name'],
      '<p>The passage calls such an address "almost useless for finding a house unaided". {A}. Odd and even sides describe the English-speaking system ({C}).</p>'),
    it('lsat-rcd-10060', 3, 'function', 'The third paragraph primarily serves to',
      ['show that different numbering systems reflect different purposes', 'argue that English-speaking systems are better', 'describe how plaques were removed', 'explain how three-word codes work', 'argue that numbers should be abolished'],
      '<p>The paragraph ends with "A system built for the finder will favour order along the street; a system built for the registrar will favour the order of events." {A}. It does not rank the systems ({B}).</p>'),
    it('lsat-rcd-10061', 4, 'inference', 'The passage suggests that the early unpopularity of house numbers was most likely due to',
      ['their association with duties such as military service, taxes and the housing of soldiers', 'the colour of the plaques', 'their use by the postal service', 'the lack of street names', 'a preference for naming houses'],
      '<p>Numbers were introduced to find men for service, assess taxes and arrange billeting, "a burden that householders resented"; the numbers gained acceptance only when they served the postal system. {A}.</p>'),
    it('lsat-rcd-10062', 4, 'function', 'The author mentions codes made of three words or of letters and numbers primarily to',
      ['support the point that an address is an invention that can be made again for a new purpose', 'argue that such codes are better than any numbering', 'show that addresses are natural facts', 'prove that ambulances never fail', 'explain why bank accounts require addresses'],
      '<p>The author says "Whatever their merits" the codes show "an address is not a natural fact about a house but an invention". {A}. The author does not judge the codes superior ({B}).</p>'),
    it('lsat-rcd-10063', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the passage’s suggestion that numbers gained acceptance once they served ordinary people?',
      ['In cities where numbering was introduced after a postal service was already running, there is little record of crowds removing the plaques.', 'Some towns had large landmarks.', 'Some systems number the blocks.', 'Soldiers were once housed in private homes.', 'Three-word codes can be read aloud.'],
      '<p>If plaques put up where a useful postal service already existed were not torn down, that supports the idea that usefulness brought acceptance. {A}. {B}, {C}, {D} and {E} do not concern the link between usefulness and acceptance.</p>'),
  ],
};
})();

// ---- di-bankruptcy-discharge ----
export const di_bankruptcy_discharge = (() => {
// LSAT RC passage (law, detail and inference): imprisonment for debt and the discharge of debts in bankruptcy. Original, written for fibub.
const it = rc('p1210');
return {
  group: 'p1210',
  passage: { title: 'Passage: from the debtors’ prison to the fresh start', passage: `<p>In the eighteenth century a person in England who owed money and could not pay might be locked in a debtors’ prison until the debt was settled, and since a prisoner could earn nothing, the arrangement often ensured that it never was. The creditor gained nothing from the jailing except the satisfaction of pressure, while the family of the prisoner, left without a wage-earner, sank into the poverty that the debt had begun, and often into the workhouse as well. Yet the practice lasted for centuries, supported by a view that failure to pay was a failing of character, to be punished as other failings were, and by a belief that the threat of jail would make borrowers more careful.</p>
<p>Modern bankruptcy law, by contrast, rests on the idea that failure to pay is often a risk of doing business and that society is better served by letting the debtor start again. A person who goes through bankruptcy hands over what property he has, to be divided among creditors, and at the end of the process is “discharged”: the remaining debts are cancelled. The rule is not a gift to the debtor. Creditors, who are not paid in full, accept it because they get something rather than nothing, and because a debtor who can work again is more useful to them than one who cannot. Lenders as a body also take the rule into account, by charging a little more for credit to all borrowers.</p>
<p>Discharge has been controversial from the start. Early laws allowed it only to traders, on the theory that the risks of commerce were special, and many required the consent of a large majority of creditors. Others have worried that easy discharge invites borrowers to take on debts they never mean to repay. Most systems accordingly impose conditions: a debtor who has hidden assets, or run up debts shortly before filing, may be refused discharge, and certain debts, such as fines and support payments for children, are often excluded from it.</p>
<p>Comparative evidence suggests that the strictness of these rules affects economic behaviour in ways not easy to foresee. Some studies of regions that allow generous discharge find more people starting small businesses, which would fit the idea that the safety net encourages risk. Others find that lenders in those regions demand higher interest or larger deposits, which would suggest that the cost does not vanish but is spread among borrowers. The two findings are not contradictory, and a legislator who wants to set the balance has to decide how much of each effect to accept.</p>` },
  items: [
    it('lsat-rcd-10064', 2, 'detail', 'According to the passage, imprisoning a debtor often ensured that the debt would never be repaid because',
      ['a prisoner could earn nothing', 'creditors forgave the debt', 'the family paid it at once', 'prisons were paid by creditors', 'the law cancelled debts after a year'],
      '<p>Paragraph 1: "since a prisoner could earn nothing, the arrangement often ensured that it never was". {A}.</p>'),
    it('lsat-rcd-10065', 2, 'detail', 'According to the passage, “discharge” in bankruptcy means that',
      ['the debts that remain after the debtor’s property has been divided are cancelled', 'the debtor is sent to prison', 'the creditors are paid in full', 'the debtor may not borrow again', 'the debtor’s property is returned unchanged'],
      '<p>Paragraph 2: at the end of the process the debtor "is discharged: the remaining debts are cancelled". {A}.</p>'),
    it('lsat-rcd-10066', 3, 'inference', 'The passage suggests that creditors accept the rule of discharge in part because',
      ['they receive something and a debtor who can work again is more useful to them than one who cannot', 'the rule pays them in full', 'they are required to lend more', 'debtors prefer prison', 'the rule applies only to traders'],
      '<p>Paragraph 2: creditors "get something rather than nothing" and a debtor who can work again "is more useful to them". {A}. They are "not paid in full" ({B}).</p>'),
    it('lsat-rcd-10067', 3, 'function', 'The author mentions fines and support payments for children primarily to',
      ['give examples of debts that are often excluded from discharge', 'show that discharge is never allowed', 'prove that debtors hide assets', 'argue that traders should be favoured', 'explain why prisons were used'],
      '<p>The sentence says "certain debts, such as fines and support payments for children, are often excluded from it". {A}.</p>'),
    it('lsat-rcd-10068', 4, 'inference', 'The fact that early bankruptcy laws allowed discharge only to traders most strongly suggests that early lawmakers',
      ['thought that the risks of commerce justified relief that other debtors did not deserve', 'believed all debtors should be imprisoned', 'wanted creditors to be paid in full', 'opposed commerce', 'had no interest in debtors'],
      '<p>The passage gives the theory "that the risks of commerce were special". {A}.</p>'),
    it('lsat-rcd-10069', 4, 'inference', 'The passage most strongly supports which one of the following about regions that allow generous discharge?',
      ['They may gain more small businesses while also seeing higher costs of borrowing, and the two effects can occur together.', 'They have no small businesses.', 'They never impose conditions on discharge.', 'Their lenders charge nothing for credit.', 'They have abolished all debts.'],
      '<p>The author reports both findings and says "The two findings are not contradictory". {A}.</p>'),
    it('lsat-rcd-10070', 5, 'weaken', 'Which one of the following, if true, would most weaken the passage’s claim that lenders as a body take the rule of discharge into account by charging more for credit to all borrowers?',
      ['After adjusting for how risky borrowers were, lenders in regions with generous discharge charged the same interest as lenders in regions with no discharge.', 'Some lenders lend only to traders.', 'Some debts are excluded from discharge.', 'Some borrowers do not repay.', 'Creditors prefer to be paid.'],
      '<p>If, after adjusting for risk, interest was the same with and without discharge, lenders would not be charging more because of the rule. {A}. {B}, {C}, {D} and {E} do not test whether discharge raises the price of credit.</p>'),
  ],
};
})();

// ---- di-territorial-seas ----
export const di_territorial_seas = (() => {
// LSAT RC passage (law, detail and inference): who controls the sea beside a coast. Original, written for fibub.
const it = rc('p1308');
return {
  group: 'p1308',
  passage: { title: 'Passage: how far a coast reaches into the sea', passage: `<p>For a long time the sea was thought to belong to no one, or to everyone. In the seventeenth century a Dutch jurist argued that the ocean could not be owned, since it could not be occupied or fenced and its resources seemed too vast to be used up. This principle, usually called the freedom of the seas, suited a nation of traders whose fleets wished to go anywhere. It was challenged by coastal states, which feared pirates, smugglers and hostile fleets near their shores, and which wanted to control the fish and other resources that could be taken from nearby waters.</p>
<p>A compromise took shape. A coastal state would control a narrow strip of sea beside its land, and beyond that the sea would be free. The width of the strip was a matter of dispute for centuries. One proposal, associated with a Dutch lawyer of the eighteenth century, was that a state could claim as much water as it could defend, and since the longest range of a cannon was about three nautical miles, the figure of three miles was widely adopted. As cannon grew more powerful the rule lost its logic, but it survived as a convenient number, and some states claimed far greater distances, so that a ship might pass from one regime to another without any sign on the water.</p>
<p>The modern rules were settled by an international convention concluded in 1982. A coastal state has full sovereignty over its territorial sea, which extends twelve nautical miles from the coast, but foreign ships have a right of innocent passage through it, provided that they pass quickly and do not threaten the state’s security or interests. Beyond that, up to twenty-four miles, the state may enforce customs, immigration and health laws. A third zone, extending up to two hundred miles from the coast, gives the state exclusive rights to the fish, oil and minerals found there, but not the power to stop ships from passing through it or aircraft from flying over it.</p>
<p>The convention was a bargain in which states gave up something to gain something. Maritime powers, which wanted their navies to move freely, accepted a larger territorial sea in return for guaranteed passage through narrow straits, and coastal states, many of them poor, obtained rights to resources that had once been open to the fleets of richer nations. The settlement is not free of disputes. The rules say little about how to measure a coast when it is deeply indented or fringed with small islands, and states have sometimes drawn lines that other nations dispute. But the broad agreement shows that rules about the sea, though they look permanent, have always been the result of trade between interests.</p>` },
  items: [
    it('lsat-rcd-11050', 2, 'detail', 'According to the passage, under the modern convention the territorial sea of a coastal state extends',
      ['twelve nautical miles from the coast', 'three nautical miles from the coast', 'two hundred nautical miles from the coast', 'as far as a cannon can fire', 'to the edge of the continent'],
      '<p>Paragraph 3: "territorial sea, which extends twelve nautical miles from the coast". {A}. The three-mile figure was the older rule ({B}), and two hundred miles is the limit of the zone of exclusive resource rights ({C}).</p>'),
    it('lsat-rcd-11051', 2, 'detail', 'According to the passage, the “freedom of the seas” principle suited the Dutch because',
      ['they were a nation of traders whose fleets wished to go anywhere', 'they had no coast', 'they were the first to build cannon', 'they wished to control the fish near every coast', 'they feared pirates'],
      '<p>Paragraph 1: the principle "suited a nation of traders whose fleets wished to go anywhere". {A}. Fear of pirates and the wish to control nearby fish were the motives of coastal states that challenged the principle ({D}, {E}).</p>'),
    it('lsat-rcd-11052', 3, 'inference', 'The passage suggests that the three-mile rule survived after cannon grew more powerful because',
      ['it was a convenient number even though its original logic had been lost', 'cannon never grew more powerful', 'every state accepted it', 'it protected the fish', 'it was required by the 1982 convention'],
      '<p>Paragraph 2: "As cannon grew more powerful the rule lost its logic, but it survived as a convenient number". {A}. The passage says that some states claimed far greater distances, so not every state accepted it ({C}).</p>'),
    it('lsat-rcd-11053', 3, 'function', 'The author mentions that a ship could pass from one regime to another “without any sign on the water” primarily to',
      ['illustrate the confusion that arose when states claimed different distances', 'show that ships are hard to see', 'argue that cannon should be banned', 'explain why fish move between zones', 'support the claim that the sea cannot be owned'],
      '<p>The remark follows the statement that some states claimed far greater distances; it shows how confusing it was when claims differed. {A}.</p>'),
    it('lsat-rcd-11054', 4, 'inference', 'Under the convention as described in the passage, a foreign cargo ship that passes quickly through a coastal state’s territorial sea without threatening the state’s security',
      ['has a right of innocent passage and may not be stopped merely for passing through', 'must obtain permission from the state each time', 'may fish freely in the territorial sea', 'may be forbidden to enter the zone of exclusive resource rights', 'has no rights until it leaves the territorial sea'],
      '<p>Paragraph 3 gives foreign ships "a right of innocent passage" if they pass quickly and do not threaten the state’s security. {A}. Fishing rights belong to the coastal state in its resource zone ({C}), and ships may not be stopped from passing through that zone ({D}).</p>'),
    it('lsat-rcd-11055', 4, 'inference', 'The passage most strongly supports which one of the following about the 1982 convention?',
      ['It gave maritime powers passage through straits and gave coastal states rights to resources, each side accepting something in return.', 'It ended all disputes about the sea.', 'It restored the freedom of the seas in every part of the ocean.', 'It gave coastal states full sovereignty out to two hundred miles.', 'It forbade navies to enter any territorial sea.'],
      '<p>The author calls the convention "a bargain in which states gave up something to gain something". {A}. The author says the settlement "is not free of disputes" ({B}), and full sovereignty extends only to twelve miles ({D}).</p>'),
    it('lsat-rcd-11056', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s claim that the 1982 convention was a bargain between maritime powers and coastal states?',
      ['Maritime powers and coastal states had each already held the same positions on straits and resources before the convention and made no concessions to reach it.', 'Some coastlines are deeply indented.', 'The convention was concluded in 1982.', 'Some states claim twelve miles of sea.', 'Fish are caught in the exclusive zone.'],
      '<p>A bargain requires concessions from both sides. If neither side moved from its prior position, the description as a bargain would be weakened. {A}. {B}, {C}, {D} and {E} do not bear on whether concessions were made.</p>'),
  ],
};
})();

// ---- di-pollen-records ----
export const di_pollen_records = (() => {
// LSAT RC passage (natural science, detail and inference): reading past climates from pollen in lake mud. Original, written for fibub.
const it = rc('p1309');
return {
  group: 'p1309',
  passage: { title: 'Passage: the dust in the mud', passage: `<p>Each spring, wind-pollinated trees such as pines, birches and oaks release enormous quantities of pollen, much of it settling on the surface of lakes and bogs. The grains have walls made of a substance that is unusually resistant to decay, and in the oxygen-poor mud at the bottom of a lake they can survive for many thousands of years. A core of sediment drilled from the bed of a lake is therefore a layered record, in which the deepest mud is the oldest. By identifying and counting the grains at each level, a researcher can reconstruct what grew around the lake at the time the mud was laid down.</p>
<p>The method rests on the fact that each kind of plant produces pollen of a characteristic shape, with its own pattern of pores, ridges and surface texture, which can be recognised under a microscope. A trained analyst can usually name the family or genus of a grain, though rarely the species. Since the counting is laborious, analysts typically count several hundred grains from each level and give the result as the share of each type. A rise in birch pollen and a fall in grass pollen at a given depth, for example, suggests that woodland spread at the expense of open ground.</p>
<p>From the plants, climate can be inferred. Many trees are sensitive to temperature, and cold-tolerant plants of the tundra give way in the cores to birch, then pine, then broadleaved forest as ice ages ended and warmer conditions returned. Dating the layers, by measuring the decay of radioactive carbon in plant remains, allows the changes to be placed on a calendar. In this way, pollen cores in northern Europe have shown that forests advanced northward over thousands of years, at differing rates for different trees, and that some trees reached places only long after the climate there had become suitable for them.</p>
<p>The method has limits that its practitioners readily admit. Pollen travels, and a pine that grows hundreds of kilometres from the lake may contribute grains to the mud, so that a count reflects a wide area and not only the neighbouring shore. Species that produce little pollen, or that are pollinated by insects, are under-represented, and a tree may be common in a forest but nearly absent in the record. Analysts correct for some of this by comparing the pollen found in the surface mud of modern lakes with the vegetation known to surround them. The correction is imperfect, but it turns what might be a rough guess into an estimate with a known margin of error, which is the most that any record of the distant past can offer.</p>` },
  items: [
    it('lsat-rcd-11057', 2, 'detail', 'According to the passage, pollen grains survive for thousands of years in lake sediment because',
      ['their walls resist decay and the mud has little oxygen', 'the mud is warm', 'they are eaten by bacteria that preserve them', 'they dissolve into the water and settle again', 'they are protected by a layer of ice'],
      '<p>Paragraph 1: the walls are "unusually resistant to decay" and the mud is "oxygen-poor". {A}.</p>'),
    it('lsat-rcd-11058', 2, 'detail', 'According to the passage, an analyst can usually identify a pollen grain to the level of',
      ['family or genus, but rarely species', 'species, but rarely family', 'individual tree', 'the year it was released', 'the lake it came from'],
      '<p>Paragraph 2: "A trained analyst can usually name the family or genus of a grain, though rarely the species". {A}.</p>'),
    it('lsat-rcd-11059', 3, 'inference', 'The passage suggests that a rise in grass pollen and a fall in tree pollen at a given depth in a core would most likely indicate that',
      ['open ground had spread at the expense of woodland around the lake', 'the lake had dried up entirely', 'the climate had become warmer for certain', 'insects had become more numerous', 'the core had been contaminated'],
      '<p>The passage says a rise in birch and fall in grass suggests woodland spread at the expense of open ground; the reverse change suggests the reverse. {A}. The passage does not say that grass means warmth ({C}).</p>'),
    it('lsat-rcd-11060', 3, 'function', 'The author mentions that some trees reached places only long after the climate there had become suitable primarily to',
      ['give an example of a finding about the spread of forests that pollen cores have made possible', 'argue that radioactive dating is unreliable', 'show that pine pollen travels far', 'prove that the climate did not change', 'explain why birch gave way to pine'],
      '<p>The sentence is one of the results of the pollen cores in northern Europe. {A}. The author does not question dating ({B}).</p>'),
    it('lsat-rcd-11061', 4, 'inference', 'It can be inferred from the passage that a tree that is pollinated by insects and produces little pollen',
      ['may be common in a forest while appearing rarely or not at all in a pollen record', 'is always the most common tree in the record', 'cannot grow near a lake', 'produces pollen that cannot be recognised', 'is wind-pollinated'],
      '<p>Paragraph 4: such species "are under-represented, and a tree may be common in a forest but nearly absent in the record". {A}.</p>'),
    it('lsat-rcd-11062', 4, 'inference', 'The author’s comparison of pollen in the surface mud of modern lakes with the surrounding vegetation is most likely intended to',
      ['estimate how well the pollen in a lake reflects the plants that actually grow around it', 'prove that modern lakes contain more pollen than old ones', 'date the layers of a core', 'show that insects pollinate most trees', 'replace the need for any core'],
      '<p>Paragraph 4: analysts correct the distortions by this comparison, producing "an estimate with a known margin of error". {A}. Dating is done by radioactive carbon ({C}).</p>'),
    it('lsat-rcd-11063', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that pollen cores show that some trees reached places long after the climate there had become suitable?',
      ['The cores that appear to show late arrival came from lakes in which burrowing animals and currents had mixed the layers, so that the order of the layers cannot be trusted.', 'Birch trees grow in cold climates.', 'Analysts count several hundred grains from each level.', 'Some lakes are very deep.', 'Pollen walls are made of a resistant material.'],
      '<p>The claim relies on the order of the layers. If the layers were mixed, the apparent timing would be unreliable. {A}. {B}, {C}, {D} and {E} do not bear on the timing of arrival.</p>'),
  ],
};
})();

// ---- di-eyeglasses ----
export const di_eyeglasses = (() => {
// LSAT RC passage (humanities / history of technology, detail and inference): the spread of eyeglasses. Original, written for fibub.
const it = rc('p1310');
return {
  group: 'p1310',
  passage: { title: 'Passage: lenses for the page', passage: `<p>The earliest eyeglasses that can be dated with confidence appeared in northern Italy near the end of the thirteenth century. They were simple: two convex lenses of ground glass or crystal, each mounted in a frame of bone, wood or leather, and riveted together so that they could be held before the eyes or pinched on the nose. They were useful to people who had grown long-sighted with age, which is to say to almost everyone who read for a living, and who found that print and script blurred when held at a comfortable distance. The inventor is unknown. A preacher in 1306 remarked that spectacles had been made "not twenty years ago", and a note added to the same sermon records that he had spoken with the man who made the first pair, though it does not give his name.</p>
<p>For some time the glasses were an expensive tool for those who worked with books. Monks and scribes used them in the copying of manuscripts, and scholars carried them in leather cases. Their cost, and the lack of anyone to prescribe them, meant that a buyer chose by trial, picking from a tray the lens that made a page clearest. The devices were adjusted to nothing more than the age of the wearer, and peddlers later sold them at fairs to anyone who would pay.</p>
<p>The invention of printing, in the fifteenth century, changed the market. With far more reading matter in circulation, the number of people who read increased, and so did the number who needed help with their eyes. Workshops in several cities began making spectacles in volume, and the trade became organised, with its makers forming guilds that regulated the quality of glass. Concave lenses, which correct short sight, appeared later than convex lenses and cost more, since short-sighted people could not use the lens to magnify print and the glass had to be ground more carefully to keep the image undistorted.</p>
<p>The result went beyond reading. A craftsperson whose eyes had failed at forty, which in the past would have ended a career in fine work, could now continue for another twenty years. A historian might guess at the effect, but the sources record it directly in a number of guild documents, in which master workers are described as continuing to produce delicate work into old age, because they were able to wear glasses. The spectacle did not merely help scholars to read; by extending the working life of skilled people, it contributed to the stock of skill in a society.</p>` },
  items: [
    it('lsat-rcd-11064', 2, 'detail', 'According to the passage, the earliest eyeglasses were useful chiefly to people who',
      ['had become long-sighted with age and read or worked closely with text', 'were short-sighted', 'wished to see distant objects', 'wanted to magnify tiny insects', 'had lost the sight of one eye'],
      '<p>Paragraph 1 says they helped people "who had grown long-sighted with age", especially those who read for a living. {A}. Short-sight lenses came later ({B}).</p>'),
    it('lsat-rcd-11065', 2, 'detail', 'According to the passage, an early buyer of spectacles usually chose a pair by',
      ['trying lenses from a tray until one made a page clearest', 'consulting a trained prescriber', 'measuring the shape of the eye', 'using a chart based on the buyer’s weight', 'copying the lenses of a friend'],
      '<p>Paragraph 2: "a buyer chose by trial, picking from a tray the lens that made a page clearest", since no one existed to prescribe them. {A}.</p>'),
    it('lsat-rcd-11066', 3, 'inference', 'The passage suggests that concave lenses cost more than convex lenses in part because',
      ['they had to be ground more carefully so as not to distort the image', 'they were made of crystal alone', 'fewer people were short-sighted than long-sighted', 'they were sold only to scholars', 'they were invented before convex lenses'],
      '<p>Paragraph 3: the glass "had to be ground more carefully to keep the image undistorted". {A}. Concave lenses came later, not earlier ({E}). The passage does not say how many people were short-sighted ({C}).</p>'),
    it('lsat-rcd-11067', 3, 'function', 'The author mentions the preacher’s remark of 1306 primarily to',
      ['give evidence that spectacles were a recent invention at that date', 'show that preachers invented spectacles', 'prove that the inventor’s name is known', 'argue that spectacles were harmful', 'explain how lenses are ground'],
      '<p>The preacher said that spectacles had been made "not twenty years ago", dating the invention. {A}. The passage says the inventor’s name is not given ({C}).</p>'),
    it('lsat-rcd-11068', 4, 'inference', 'The passage suggests that the invention of printing increased the demand for spectacles because',
      ['more people read, and therefore more people needed help with their eyes', 'printed books were made of glass', 'printers sold spectacles', 'monks stopped copying manuscripts', 'guilds forbade the use of lenses'],
      '<p>Paragraph 3: "With far more reading matter in circulation, the number of people who read increased, and so did the number who needed help with their eyes". {A}.</p>'),
    it('lsat-rcd-11069', 4, 'inference', 'The author’s reference to guild documents that describe master workers continuing delicate work into old age most strongly suggests that',
      ['spectacles had an effect on working life that is recorded in the sources and is not merely a guess', 'masters never retired', 'guilds invented spectacles', 'old workers produced finer work than young ones', 'only scholars could use glasses'],
      '<p>The author says that "A historian might guess at the effect, but the sources record it directly". {A}. The passage does not compare the quality of old and young workers ({D}).</p>'),
    it('lsat-rcd-11070', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s claim that spectacles extended the working life of skilled craftspeople?',
      ['Guild records show that the masters who worked into old age were no more numerous after spectacles became common than they had been before, and that the few who did continue did not use glasses.', 'Glasses were riveted together in the earliest period.', 'Printing began in the fifteenth century.', 'Some scribes used glasses.', 'Peddlers sold glasses at fairs.'],
      '<p>If masters did not work longer after glasses, and those who did were not wearing them, the claim loses its support. {A}. {B}, {C}, {D} and {E} do not bear on working life in old age.</p>'),
  ],
};
})();

// ---- di-penny-post ----
export const di_penny_post = (() => {
// LSAT RC passage (humanities, detail and inference): the prepaid uniform postage of the 1840s. Original, written for fibub.
const it = rc('p1408');
return {
  group: 'p1408',
  passage: { title: 'Passage: the stamp that changed who paid', passage: `<p>Before 1840, a letter sent within Britain was paid for by the person who received it. The charge depended on the distance travelled and on the number of sheets, so that a single page carried a hundred miles cost less than the same page carried three hundred, and a second sheet doubled the price. A clerk at the receiving post office weighed or counted the pages, consulted a table and named a sum, which was often more than a labourer could spare in a week. Recipients sometimes refused letters they could not afford, and senders learned to exploit the system: a pair of correspondents might agree on a mark scratched on the cover that signalled that all was well, so that the letter could be refused unread and the sum was never paid.</p>
<p>The reformer who proposed a remedy, a schoolteacher and administrator named Rowland Hill, began not from sentiment but from arithmetic. In a pamphlet of 1837 he examined the cost of carrying a letter and argued that most of it lay not in the distance travelled but in handling: the sorting, the counting, the collection of coins at the doorstep. The actual cost of carrying a letter from London to Edinburgh, he calculated, was a small fraction of a penny. A single low rate for any distance, paid in advance by the sender, would remove the need to calculate and collect, and would save much of the labour that was then wasted. Officials in the post office were unconvinced; they pointed out that revenues would fall, and for a time the arguments went back and forth.</p>
<p>Public petitions, supported by merchants and manufacturers who sent more letters than anyone, carried the day, and in 1840 a uniform rate of one penny for a letter up to a half ounce was introduced. To prove that postage had been paid, the post office issued a small adhesive label bearing the head of the young queen, the first postage stamp, printed in black on sheets that clerks had to cut apart with scissors. Within a few years the number of letters carried more than doubled. The revenue did fall at first, as the officials had predicted, but the loss was smaller than expected, and it was recovered as the volume grew.</p>
<p>The effects reached beyond the post office. Ordinary families who had once written only for births, deaths and emergencies began to correspond for pleasure, and the practice of sending greetings cards at festivals took hold. Other countries watched and followed; within a generation most of them had adopted prepaid stamps of their own. The idea behind the reform was not new, since it had been proposed in earlier centuries, but it needed a person who could show with numbers that the thing was cheaper than it looked.</p>` },
  items: [
    it('lsat-rcd-12050', 2, 'detail', 'According to the passage, before 1840 the charge for a letter within Britain depended on',
      ['the distance it travelled and the number of sheets', 'the weight of the writer', 'the rank of the recipient', 'the time of year', 'the number of letters sent by the sender in a year'],
      '<p>Paragraph 1: "The charge depended on the distance travelled and on the number of sheets". {A}.</p>'),
    it('lsat-rcd-12051', 2, 'detail', 'According to the passage, Rowland Hill argued that most of the cost of carrying a letter lay in',
      ['handling, such as sorting, counting and collecting payment', 'the distance travelled', 'the cost of paper', 'the wages of the sender', 'the price of horses'],
      '<p>Paragraph 2: "most of it lay not in the distance travelled but in handling: the sorting, the counting, the collection of coins at the doorstep". {A}.</p>'),
    it('lsat-rcd-12052', 3, 'inference', 'The passage suggests that the practice of marking the cover of a letter allowed correspondents to',
      ['exchange a message without paying postage', 'avoid the need to write the letter', 'prove that postage had been paid in advance', 'reduce the number of sheets', 'claim a refund from the post office'],
      '<p>Paragraph 1: the mark signalled that all was well, so the letter could be refused unread and the sum was never paid. {A}.</p>'),
    it('lsat-rcd-12053', 3, 'function', 'The author mentions that the cost of carrying a letter from London to Edinburgh was a small fraction of a penny primarily to',
      ['support Hill’s claim that the price then charged bore little relation to the cost of distance', 'show that Edinburgh is far from London', 'argue that horses were cheap', 'explain why postage stamps were printed in black', 'prove that officials were dishonest'],
      '<p>The figure is evidence for Hill’s argument that cost lay mainly in handling and not distance, so charges based on distance did not match real costs. {A}.</p>'),
    it('lsat-rcd-12054', 4, 'inference', 'The passage suggests that the officials who opposed the reform were',
      ['partly right, since revenue did fall at first, though by less than they had predicted', 'entirely wrong, since revenue rose at once', 'entirely right, since revenue never recovered', 'unconcerned with revenue', 'supporters of the penny rate'],
      '<p>Paragraph 3: "The revenue did fall at first, as the officials had predicted, but the loss was smaller than expected, and it was recovered as the volume grew". {A}.</p>'),
    it('lsat-rcd-12055', 4, 'inference', 'The last sentence of the passage most strongly suggests that the author believes the idea of prepaid postage',
      ['succeeded in Hill’s time largely because someone demonstrated with calculation that it would cost less than people supposed', 'was invented by Hill alone', 'was rejected by every other country', 'depended mainly on printing in black', 'had never been proposed before'],
      '<p>The author says the idea "had been proposed in earlier centuries" but "needed a person who could show with numbers that the thing was cheaper than it looked". {A}. The idea was not new, so {B} and {E} are wrong.</p>'),
    it('lsat-rcd-12056', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s suggestion that the penny rate caused the growth in the number of letters?',
      ['The number of letters carried had been rising at the same rapid rate for ten years before 1840 and continued at that same rate afterwards, without any change at the date of the reform.', 'The first stamps had to be cut apart with scissors.', 'Some merchants sent many letters.', 'The stamp bore the head of the queen.', 'Other countries adopted prepaid stamps.'],
      '<p>If the rise in letters followed the same steady trend before and after the reform, the reform cannot be credited with it. {A}. {B}, {C}, {D} and {E} do not bear on what caused the growth.</p>'),
  ],
};
})();

// ---- di-owl-hearing ----
export const di_owl_hearing = (() => {
// LSAT RC passage (natural science, detail and inference): how barn owls locate prey by sound. Original, written for fibub.
const it = rc('p1409');
return {
  group: 'p1409',
  passage: { title: 'Passage: hunting by ear', passage: `<p>A barn owl can catch a mouse in a room so dark that a human being would see nothing at all. Experiments in which owls were trained to strike at a sound in a lightless chamber showed that they could do so with an error of only a degree or two, and that they did not need to see the target. Hearing alone supplies the information, and the way in which the owl’s head and brain make use of it has become a textbook case of how an animal extracts a map of space from the vibrations that reach it.</p>
<p>To find the direction of a sound from side to side, many animals, including humans, compare what the two ears receive. A sound from the right reaches the right ear a fraction of a moment before the left, and is also slightly louder there, because the head casts a sound shadow. In the owl the difference in arrival time is tiny, a matter of millionths of a second, but its nervous system is built to detect it. Cells in the brainstem receive signals from both ears along fibres of carefully graded lengths, so that each cell fires strongly only when the two signals arrive together, and therefore only when the sound has come from one particular direction. The result is an array of cells, each of which responds to a different angle.</p>
<p>Direction up and down is harder, because a sound from above and one from below can reach both ears at the same time. Here the owl has an unusual advantage. In some species the openings of the two ears are placed at different heights on the skull, so that the left is higher than the right, and the feathers of the face form a disc that gathers sound and directs it into the ears unevenly. A sound from above is therefore louder in one ear, and a sound from below in the other. Time differences settle the horizontal direction and loudness differences the vertical one, and the brain combines the two into a single point in space. In the midbrain, cells have been found that respond only to a sound from one small patch of the surroundings, and the patches are arranged on the surface of the brain like places on a map.</p>
<p>The map is not fixed at birth. Young owls fitted with spectacles that shifted what they saw to one side at first struck at the wrong place, and over several weeks their auditory map moved to agree with the new visual one, so that they struck correctly again. Adult owls adapted poorly or not at all. The finding suggested that during a critical period in youth the brain calibrates hearing against sight, and that it is this calibration, and not the ears alone, that makes the owl’s accuracy possible.</p>` },
  items: [
    it('lsat-rcd-12057', 2, 'detail', 'According to the passage, the owl determines the horizontal direction of a sound mainly by',
      ['detecting the tiny difference in the time at which the sound reaches the two ears', 'comparing the colour of the sound at each ear', 'seeing the source in the dark', 'feeling vibrations through its feet', 'tilting its head until the sound disappears'],
      '<p>Paragraph 2: "the difference in arrival time is tiny ... but its nervous system is built to detect it". {A}. The owl hunts without sight ({C}).</p>'),
    it('lsat-rcd-12058', 2, 'detail', 'According to the passage, in some owl species the openings of the two ears',
      ['are placed at different heights on the skull', 'are the same size', 'are covered in dark feathers', 'point directly backward', 'are found on the wings'],
      '<p>Paragraph 3: "the openings of the two ears are placed at different heights on the skull". {A}.</p>'),
    it('lsat-rcd-12059', 3, 'inference', 'The passage suggests that a sound from directly above the owl would most likely',
      ['reach the two ears at about the same time but be louder in one of them', 'reach one ear much later than the other', 'be inaudible to the owl', 'reach the ears with exactly equal loudness', 'be detected only by the cells in the midbrain and not by the ears'],
      '<p>Paragraph 3 says a sound from above and one from below can reach both ears at the same time, but the uneven placement and the facial disc make the sound louder in one ear. {A}.</p>'),
    it('lsat-rcd-12060', 3, 'function', 'The author mentions fibres of carefully graded lengths primarily to',
      ['explain how a cell can fire only when signals from the two ears arrive together', 'argue that owls have long fibres in their wings', 'show that the owl’s ears are different sizes', 'describe how the owl’s eyes work', 'support the claim that owls learn to hunt in youth'],
      '<p>The sentence says that the graded lengths mean each cell fires strongly only when the two signals arrive together. {A}.</p>'),
    it('lsat-rcd-12061', 4, 'inference', 'The passage most strongly suggests that an adult owl fitted with the spectacles described would',
      ['continue to strike at the wrong place for longer than a young owl would', 'adjust faster than a young owl', 'become blind', 'never strike at a target again', 'learn to hear in the dark'],
      '<p>Paragraph 4: young owls adapted over several weeks; "Adult owls adapted poorly or not at all". {A}. The passage does not say they would stop striking altogether ({D}).</p>'),
    it('lsat-rcd-12062', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['The owl’s accuracy depends on both the structure of its ears and face and the way its brain is calibrated during youth.', 'The owl’s accuracy depends only on the size of its eyes.', 'Humans compare the arrival times of sound at the two ears just as owls do, but cannot locate sounds at all.', 'Owls cannot hunt unless there is some light.', 'The owl’s map of space is fixed at birth and cannot change.'],
      '<p>Paragraphs 2 and 3 describe the structures; paragraph 4 says that the calibration "makes the owl’s accuracy possible". {A}. Paragraph 2 says humans, too, compare what the two ears receive, but it does not say they cannot locate sounds ({C}). The map can change in youth ({E}).</p>'),
    it('lsat-rcd-12063', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s suggestion that a calibration of hearing against sight during youth makes the owl’s accuracy possible?',
      ['Owls reared from hatching in total darkness, never seeing anything, strike at sounds in the dark as accurately as owls reared in the light.', 'Owls’ ears are covered with feathers.', 'Some young owls are born in barns.', 'The experiments took place in a laboratory.', 'Mice make rustling sounds.'],
      '<p>If owls that never saw anything are just as accurate, sight is not needed for calibration, and the suggestion is weakened. {A}. {B}, {C}, {D} and {E} do not bear on the role of sight.</p>'),
  ],
};
})();

// ---- di-party-lines ----
export const di_party_lines = (() => {
// LSAT RC passage (social science, detail and inference): shared telephone lines in the countryside. Original, written for fibub.
const it = rc('p1410');
return {
  group: 'p1410',
  passage: { title: 'Passage: the line that everyone shared', passage: `<p>When telephones reached farming districts in the early twentieth century, the companies that served towns declined to follow. Stringing wire across miles of empty country for a handful of customers was not profitable, and in many regions it was farmers themselves who built the networks. They set up their own poles, bought their own instruments and joined a single wire to as many as ten or twenty households. These shared circuits, known as party lines, were cheap, and they brought a telephone within the reach of families who would otherwise have gone without. They also had a design that would seem strange to a modern user: every telephone on the line rang whenever any of them was called.</p>
<p>To tell which household was wanted, each subscriber was assigned a pattern of rings, such as two long and one short, and was supposed to answer only when his own pattern sounded. In practice, anyone could lift the receiver and listen, and many did. The practice was so common that it received its own name, and the sound of several people breathing quietly on a line became a familiar feature of country life. Telephone companies printed notices asking subscribers to refrain, and some lines adopted rules, but enforcement was hopeless, since a listener could not be seen.</p>
<p>It would be easy to treat the habit as no more than a nuisance, but historians who have studied the diaries and letters of farm families have found that it also had uses. News of a fire or a sudden illness could be spread to a whole district in a matter of minutes, simply by ringing a special signal that every household was taught to recognise. In places where doctors lived far away, a call for help on the line could bring neighbours to a farm before a physician could be found. Weather warnings, the price of grain and the arrival of a travelling dealer were passed from house to house without anyone going outdoors. Women who worked alone on isolated farms reported that the line was a companion as much as an instrument.</p>
<p>The costs were real, and they were felt chiefly in privacy. A person who wished to discuss a debt, a quarrel or a courtship had to choose words with care, or wait until the line was quiet. Some families developed codes, and others used the telephone only for brief and impersonal business. As the technology improved, the companies introduced lines that served two households, and later one, and subscribers who could afford them chose them readily. The shared line gradually vanished, but the habits that grew up around it lasted longer, and some rural people continued to speak guardedly on a telephone for years after anyone could listen.</p>` },
  items: [
    it('lsat-rcd-12064', 2, 'detail', 'According to the passage, in many farming regions the telephone networks were built by',
      ['the farmers themselves', 'town telephone companies', 'doctors', 'travelling dealers', 'the government'],
      '<p>Paragraph 1: "in many regions it was farmers themselves who built the networks". {A}. The town companies declined to build them ({B}).</p>'),
    it('lsat-rcd-12065', 2, 'detail', 'According to the passage, a subscriber on a party line was supposed to answer a ring only when',
      ['the pattern of rings assigned to his household sounded', 'the ring was loud', 'the caller was a doctor', 'it was night', 'the line was quiet'],
      '<p>Paragraph 2: each subscriber "was supposed to answer only when his own pattern sounded". {A}.</p>'),
    it('lsat-rcd-12066', 3, 'inference', 'The passage suggests that the telephone companies’ notices asking subscribers not to listen were largely ineffective because',
      ['a person who listened could not be seen', 'subscribers could not read', 'the notices were printed too small', 'listening was not common', 'the companies had stopped providing service'],
      '<p>Paragraph 2: "enforcement was hopeless, since a listener could not be seen". {A}. The practice was common ({D}).</p>'),
    it('lsat-rcd-12067', 3, 'function', 'The author mentions that women who worked alone on isolated farms regarded the line as “a companion” primarily to',
      ['illustrate one of the benefits that shared lines brought to country life', 'argue that women were the main listeners', 'show that the line was expensive', 'suggest that doctors lived on farms', 'support the claim that the telephone was invented in the country'],
      '<p>The sentence is one of several examples of the uses that historians found for the shared line, beside fire alarms, medical calls and news. {A}. The author does not say that women were the main listeners ({B}).</p>'),
    it('lsat-rcd-12068', 4, 'inference', 'The passage most strongly suggests that subscribers who chose lines serving fewer households did so mainly because',
      ['they valued greater privacy and could afford to pay for it', 'they no longer needed news', 'they disliked their neighbours', 'they feared fires', 'the companies required it'],
      '<p>Paragraph 4: the costs of the shared line "were felt chiefly in privacy" and subscribers "who could afford them chose them readily". {A}. The passage does not say that people disliked their neighbours ({C}) or that companies required the change ({E}).</p>'),
    it('lsat-rcd-12069', 4, 'inference', 'The author’s statement that some rural people “continued to speak guardedly on a telephone for years” most strongly suggests that',
      ['habits formed under one technology can outlast the conditions that produced them', 'party lines were never really abandoned', 'rural people disliked the telephone', 'telephones improved too slowly to matter', 'guarded speech is natural to farmers'],
      '<p>The sentence says the shared line vanished "but the habits that grew up around it lasted longer". {A}. The line did vanish ({B}).</p>'),
    it('lsat-rcd-12070', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the historians’ finding that shared lines served as a means of spreading emergency news?',
      ['Diaries from several districts record that, after a barn fire was announced on the line by a special signal, neighbours from many farms arrived to help within minutes.', 'Some farmers kept diaries.', 'The wire was strung on wooden poles.', 'Some subscribers paid their bills late.', 'Telephones were made of metal.'],
      '<p>The finding concerns emergency news travelling quickly. A diary showing neighbours arriving within minutes after a signal directly supports it. {A}. {B}, {C}, {D} and {E} do not show how news was used.</p>'),
  ],
};
})();

// ---- di-gecko-feet ----
export const di_gecko_feet = (() => {
// LSAT RC passage (natural science, detail and inference): how geckos cling to smooth surfaces. Original, written for fibub.
const it = rc('p1508');
return {
  group: 'p1508',
  passage: { title: 'Passage: the lizard that walks on ceilings', passage: `<p>A gecko can run up a polished glass wall and hang from a ceiling by a single toe. For centuries the ability puzzled naturalists, who looked for the answer in the obvious places. The foot does not secrete a glue, for geckos leave no residue on the surfaces they cross. It is not a suction cup, since a gecko adheres equally well in a vacuum, where suction cannot work. Nor does the foot rely on friction alone, because a gecko clings to surfaces so smooth that friction would give it no hold.</p>
<p>The explanation emerged only when the toe pads were examined at high magnification. Each pad is covered with millions of tiny hairs, known as setae, which are about as thick as a human hair is wide. Each seta divides at its tip into hundreds of even finer branches, ending in flat plates only a few hundred billionths of a metre across. When a toe is pressed against a wall, these plates come into extremely close contact with the surface. At that range, a weak attraction exists between any two molecules, the force that physicists call the van der Waals force. The force between one plate and the wall is minute, but the plates are so many that the sum is large enough to hold the animal’s weight many times over.</p>
<p>The structure explains a second puzzle, which is how the gecko lets go. A force strong enough to carry the animal’s weight would seem to make walking impossible, for each foot would stick fast. The setae are angled, however, and the foot is placed with a slight inward drag, which brings the plates into contact. To release, the animal peels its toe from the tip, like a strip of tape removed at a steep angle, and the angle at which the setae meet the surface changes, so that the contact breaks hair by hair with almost no effort. The adhesive is thus switched on and off by the geometry of the foot, and not by any chemical change.</p>
<p>The discovery has led engineers to try to build synthetic adhesives with similar structures. Early versions stuck well but lost their grip after a few uses, as dust and dirt filled the gaps between the fibres. Geckos, by contrast, keep their feet clean almost without effort: the pads shed dirt as the animal walks, so that a few steps on a clean surface restore much of the lost grip. This self-cleaning, which researchers are still trying to explain and copy, has turned out to be harder to reproduce than the stickiness itself.</p>` },
  items: [
    it('lsat-rcd-13050', 2, 'detail', 'According to the passage, a gecko’s foot does not rely on suction because',
      ['the animal clings equally well in a vacuum, where suction cannot work', 'the foot secretes a glue', 'the foot leaves a residue', 'the foot is covered with friction pads', 'geckos cannot climb glass'],
      '<p>Paragraph 1: the gecko "adheres equally well in a vacuum, where suction cannot work". {A}.</p>'),
    it('lsat-rcd-13051', 2, 'detail', 'According to the passage, the force that holds the gecko to a wall is',
      ['a weak attraction between molecules that acts when surfaces are in extremely close contact', 'a chemical glue made in the toes', 'the weight of the animal pressing down', 'a vacuum under each toe', 'static electricity from the animal’s tail'],
      '<p>Paragraph 2 names the van der Waals force, a weak attraction between molecules at close range. {A}.</p>'),
    it('lsat-rcd-13052', 3, 'inference', 'The passage suggests that a single seta’s adhesion to a wall is',
      ['very small, so that the animal’s hold depends on the very large number of setae', 'strong enough to hold the animal alone', 'impossible to measure', 'stronger than the whole foot’s adhesion', 'dependent on a glue'],
      '<p>The force between one plate and the wall is "minute", and the total is large only because the plates are so many. {A}.</p>'),
    it('lsat-rcd-13053', 3, 'function', 'The author compares the gecko’s release of its toe to removing tape from a surface primarily to',
      ['illustrate how adhesion can be broken gradually by peeling and not by pulling the whole foot straight off', 'argue that geckos are sticky like tape', 'show that tape is made from setae', 'suggest that geckos use glue', 'describe the first experiment on gecko feet'],
      '<p>The tape analogy shows that contact breaks hair by hair when the toe is peeled from the tip. {A}.</p>'),
    it('lsat-rcd-13054', 4, 'inference', 'The passage most strongly suggests that a synthetic adhesive that copied the gecko’s fibres but could not clean itself would',
      ['lose its grip as dirt collected in the gaps between the fibres', 'stick better after each use', 'be unable to stick at all on the first use', 'work only in a vacuum', 'be impossible to remove from a surface'],
      '<p>Paragraph 4 says early synthetic versions "lost their grip after a few uses, as dust and dirt filled the gaps". {A}.</p>'),
    it('lsat-rcd-13055', 4, 'inference', 'It can be inferred from the passage that a gecko walking on a wall',
      ['can release its foot easily because of the geometry of its setae, not because of any chemical change', 'must dissolve a glue at each step', 'releases its foot by pulling it straight away from the surface', 'sticks equally well whatever the angle of its setae', 'depends on the weight of the animal for the release'],
      '<p>Paragraph 3: "The adhesive is thus switched on and off by the geometry of the foot, and not by any chemical change." {A}.</p>'),
    it('lsat-rcd-13056', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the explanation that the gecko’s hold comes from the sum of many tiny forces between the setae and the surface?',
      ['When the force on a single seta was measured and multiplied by the number of setae on a foot, the total came close to the force needed to hold the animal’s weight.', 'Geckos live in warm climates.', 'Some lizards have no setae at all.', 'Engineers have made synthetic fibres that lose grip.', 'Geckos can run up a glass wall.'],
      '<p>The explanation predicts that many tiny forces add up to a large one; a measurement showing that the sum matches the animal\'s weight is direct support. {A}. {E} was already known and fits many explanations, and the others do not test the claim.</p>'),
  ],
};
})();

// ---- di-witnessing-wills ----
export const di_witnessing_wills = (() => {
// LSAT RC passage (law, detail and inference): the formal rules for making a valid will. Original, written for fibub.
const it = rc('p1509');
return {
  group: 'p1509',
  passage: { title: 'Passage: the ceremony of the will', passage: `<p>A will is the one legal document whose author is, by definition, unable to explain it. By the time a court is asked to enforce it, the person who wrote it is dead, and the only evidence of her wishes is the paper she left. For that reason the law of most countries surrounds the making of a will with formalities that are stricter than those for almost any other act. In a typical system, the will must be in writing, signed by the maker, and signed again in the presence of two witnesses, each of whom must see the maker sign and must sign in turn. A will that lacks any one of these steps may be declared invalid, whatever the maker intended.</p>
<p>The rules have several purposes. They provide evidence, since a signed and witnessed paper is hard to fake. They protect the maker from hasty or pressured decisions, since the ceremony makes it plain that something serious is being done. And they channel behaviour: a person who knows the required form can follow it, and the courts are spared the task of guessing whether a scrap of paper was meant to be a will. These are real advantages, and they explain why the rules have survived for centuries.</p>
<p>The disadvantage is that the rules can defeat the very wishes they exist to protect. In one case, a farmer wrote out his will by hand, left his land to his niece and signed it, but the two neighbours who watched him did so from the doorway and signed the paper afterwards, in another room. A court held that they had not witnessed the signature as the law required, and the land passed under the rules for those who die without a will, to a distant cousin whom the farmer had scarcely met. Cases of this kind have led many countries to give courts a power to excuse minor defects when there is clear proof of the maker’s wishes.</p>
<p>The reform has not been uncontroversial. Lawyers who value certainty argue that once a court may overlook one defect it will be asked to overlook others, and that estates will be tied up in litigation over whether a text message or an unsigned draft was good enough. Supporters answer that the power is used sparingly, and only where the evidence is strong, and that the number of failed wills fell in the places that adopted it. The experience so far suggests that the compromise works, though it has left the rules less predictable than they were.</p>` },
  items: [
    it('lsat-rcd-13057', 2, 'detail', 'According to the passage, in a typical system a will must be signed by the maker and also',
      ['signed in the presence of two witnesses, each of whom sees the maker sign', 'approved by a judge before the maker dies', 'read aloud to the heirs', 'kept at a bank', 'signed by a lawyer who drafted it'],
      '<p>Paragraph 1 states this requirement. {A}.</p>'),
    it('lsat-rcd-13058', 2, 'detail', 'According to the passage, the farmer’s land passed to a distant cousin because',
      ['a court held that the neighbours had not witnessed the signature as the law required', 'the farmer had no niece', 'the farmer had not signed the paper', 'the cousin was named in the will', 'the court did not believe the farmer wrote the paper'],
      '<p>Paragraph 3: the neighbours watched from the doorway and signed afterwards in another room, so the court held that they had not witnessed the signature. {A}. The farmer did sign ({C}), and the niece existed ({B}).</p>'),
    it('lsat-rcd-13059', 3, 'inference', 'The passage suggests that, under a rule allowing courts to excuse minor defects, the farmer’s niece would have been more likely to receive the land if',
      ['there had been clear proof that the farmer wished her to have it', 'the neighbours had been related to her', 'the will had been longer', 'the cousin had lived nearby', 'the farmer had signed in another room'],
      '<p>The power applies "when there is clear proof of the maker\'s wishes". {A}.</p>'),
    it('lsat-rcd-13060', 3, 'function', 'The author mentions the court’s time spent guessing whether a scrap of paper was meant to be a will primarily to',
      ['illustrate one purpose of the formalities, which is to tell people how to make a will whose meaning is clear', 'argue that courts are inefficient', 'show that wills are usually written on scraps', 'support the claim that wills should not be witnessed', 'describe the farmer’s case'],
      '<p>The sentence is part of the third purpose, channelling behaviour. {A}.</p>'),
    it('lsat-rcd-13061', 4, 'inference', 'The passage most strongly suggests that lawyers who value certainty would be most concerned about a will that',
      ['was an unsigned draft whose maker’s intention was shown only by other evidence', 'was signed and witnessed exactly as the law requires', 'was written by a lawyer', 'left property to a niece', 'was kept in a safe'],
      '<p>Paragraph 4: these lawyers fear litigation over "whether a text message or an unsigned draft was good enough". {A}.</p>'),
    it('lsat-rcd-13062', 4, 'inference', 'The final paragraph most strongly suggests that the author regards the power to excuse minor defects as',
      ['a workable compromise that has reduced failed wills at some cost to predictability', 'a complete failure', 'a mere formality', 'unnecessary in any country', 'a source of more failed wills'],
      '<p>The author says "the compromise works, though it has left the rules less predictable". {A}. {E} reverses the reported effect.</p>'),
    it('lsat-rcd-13063', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that the formalities protect makers from pressured decisions?',
      ['In many cases a maker is pressured by a relative to sign, and the relative then brings in the witnesses who watch the signing without asking the maker any question.', 'Some wills are very short.', 'Most wills are made by older people.', 'Courts can excuse minor defects.', 'Two witnesses are required in some systems.'],
      '<p>If pressure continues undisturbed through the ceremony, the formalities do not protect against it. {A}. The others do not bear on pressure.</p>'),
  ],
};
})();

// ---- di-marine-chronometers ----
export const di_marine_chronometers = (() => {
// LSAT RC passage (humanities, detail and inference): the clocks that let sailors find their longitude. Original, written for fibub.
const it = rc('p1510');
return {
  group: 'p1510',
  passage: { title: 'Passage: the clock that crossed the ocean', passage: `<p>For most of the history of sailing, a captain in mid-ocean could find how far north or south he was with ease and how far east or west with great difficulty. Latitude can be read from the height of the sun at noon or of the pole star at night. Longitude is another matter. The Earth turns through fifteen degrees every hour, so that a navigator who knows the time at his home port, and who can judge local noon by the sun, can calculate how far he has travelled from home: each hour of difference means fifteen degrees of longitude. The method is simple in principle. The difficulty was that no clock of the seventeenth century could keep reliable time on a ship.</p>
<p>The pendulum clocks that were then the best timekeepers failed at sea, for the rolling of the deck destroyed their regularity. Changes of temperature made the metal parts expand and contract, so that a clock ran faster in the cold and slower in the heat, and a long voyage passed through every climate. The consequence was costly. Ships were wrecked by captains who believed themselves to be in open water, and in 1707 a squadron of warships ran onto rocks off the south-west coast of England, with the loss of some thousands of lives. A few years later, the British Parliament offered a large prize to anyone who could devise a way to find longitude to within half a degree.</p>
<p>The prize was won, after decades of effort, by a carpenter and clockmaker from Yorkshire named John Harrison. He built a series of timekeepers without pendulums, using springs, balanced wheels and combinations of metals that expanded in opposite directions and thereby cancelled the effect of changing temperature. His fourth instrument, about the size of a large pocket watch, was tested on a voyage to Jamaica and lost only a few seconds in nearly three months, an accuracy many times better than the prize required. Even so, the officials who administered the award were reluctant to pay. Some were astronomers who believed that longitude should be found from the positions of the moon, and they demanded repeated trials before they conceded.</p>
<p>It would be wrong to suppose that the clock replaced all other methods at once. The instruments were expensive, and for years only a few vessels carried them. Navigators continued to use the moon, and some preferred to use both methods as a check on each other. But within a generation of Harrison’s success, copies of his design, made more cheaply, were in use on the ships of several navies, and the loss of vessels from errors in longitude fell sharply.</p>` },
  items: [
    it('lsat-rcd-13064', 2, 'detail', 'According to the passage, a navigator can calculate how far east or west he has travelled from home if he knows',
      ['the time at his home port and can judge local noon by the sun', 'the height of the pole star', 'the temperature of the sea', 'the weight of the ship', 'the speed of the wind at noon'],
      '<p>Paragraph 1: knowing the home-port time and judging local noon gives the longitude, at fifteen degrees per hour. {A}.</p>'),
    it('lsat-rcd-13065', 2, 'detail', 'According to the passage, pendulum clocks failed at sea partly because',
      ['the rolling of the deck destroyed their regularity', 'they were made of wood', 'they could not be wound', 'they ran too accurately', 'sailors refused to read them'],
      '<p>Paragraph 2: "the rolling of the deck destroyed their regularity". {A}. Temperature was a second cause.</p>'),
    it('lsat-rcd-13066', 3, 'inference', 'The passage suggests that Harrison’s use of combinations of metals that expanded in opposite directions was intended to',
      ['prevent changes in temperature from altering the rate of the clock', 'make the clock heavier', 'reduce the effect of the rolling of the deck', 'make the clock louder', 'allow the clock to use a pendulum'],
      '<p>Paragraph 3: the metals "cancelled the effect of changing temperature". {A}. {C} is wrong: the deck\'s rolling was handled by dropping the pendulum.</p>'),
    it('lsat-rcd-13067', 3, 'function', 'The author mentions the loss of a squadron of warships in 1707 primarily to',
      ['show that errors in finding longitude had grave consequences that led to the offer of a prize', 'argue that warships are dangerous', 'describe Harrison’s birthplace', 'prove that latitude cannot be found', 'support the claim that the moon is unreliable'],
      '<p>The loss is given as a consequence of the problem and is followed by the prize. {A}.</p>'),
    it('lsat-rcd-13068', 4, 'inference', 'The passage most strongly suggests that the officials who were reluctant to pay the prize',
      ['may have been influenced by a belief that longitude should be found by another method', 'doubted that the clock was accurate on the voyage', 'had been shipwrecked', 'preferred pendulum clocks', 'did not know the offer had been made'],
      '<p>Paragraph 3 notes that some were astronomers who believed longitude should be found from the moon. {A}. The clock\'s accuracy was not in doubt, since it was "many times better than the prize required" ({B}).</p>'),
    it('lsat-rcd-13069', 4, 'inference', 'It can be inferred from the passage that, in the years soon after Harrison’s success, ships equipped with his design',
      ['were fewer in number than ships without it, because of the expense, but grew in number as cheaper copies were made', 'were forbidden from using the moon', 'immediately replaced all other methods', 'were never wrecked', 'were not allowed in navies'],
      '<p>Paragraph 4: instruments were expensive and few at first, but cheaper copies spread within a generation. {A}. {D} is too strong; loss "fell sharply".</p>'),
    it('lsat-rcd-13070', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s suggestion that the spread of Harrison-type clocks reduced the loss of ships from errors in longitude?',
      ['The fall in such losses began, and was complete, before any ship carried a clock of Harrison’s kind, and was due to the adoption of new charts and lighthouses.', 'Harrison was born in Yorkshire.', 'Some ships still used the moon.', 'The instruments were expensive.', 'The prize was large.'],
      '<p>If the fall happened before the clocks were used, the clocks cannot be its cause. {A}. The others do not break the link.</p>'),
  ],
};
})();

// ---- di-bear-hibernation ----
export const di_bear_hibernation = (() => {
// LSAT RC passage (natural science, detail and inference): how bears survive the winter. Original, written for fibub.
const it = rc('p1608');
return {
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
})();

// ---- di-fertility-transition ----
export const di_fertility_transition = (() => {
// LSAT RC passage (social science, detail and inference): the demographic transition. Original, written for fibub.
const it = rc('p1609');
return {
  group: 'p1609',
  passage: { title: 'Passage: why populations stop growing so fast', passage: `<p>For most of human history the number of people in the world grew very slowly. Women had many children, but many of the children died young, so that the births and deaths very nearly cancelled. Beginning in the eighteenth century in parts of northern Europe, the death rate began to fall as food supplies improved and, later, as clean water and vaccination spread. For a time the number of births stayed high, and populations grew at a pace they had never known. Then, after a gap of some decades, the birth rate fell as well, and growth slowed. This pattern, called the demographic transition, has since been repeated, with variations, in nearly every region of the world, though the gap between the fall in deaths and the fall in births has been much shorter in some countries than in others.</p>
<p>Why do birth rates fall? A common answer in the nineteenth century was that people had become more prosperous and so no longer needed to have large families. Yet the evidence does not fit that account well. In several regions of Asia, births fell sharply in places that were still poor, while in some wealthy societies births stayed high for a long time. A more useful guide has been the schooling of girls. Where girls stay in school for longer, women marry later, learn to use methods of family planning, and have a greater say in decisions about their own lives. Across many countries, the number of years of girls’ schooling has been a better predictor of the fall in births than average income.</p>
<p>A second influence is the fall in the death of infants. When parents can expect most of their children to survive, they need fewer births to reach the family size they want. This effect takes time, because parents who have lost children in the past are slow to believe that the change will last. It may explain why the fall in births follows the fall in deaths, and not the other way round.</p>
<p>The transition has an unwelcome side effect. During the years when births remain high but deaths have fallen, there are many young people and relatively few old ones, which can be an advantage if the young find work. Later, when births have fallen for a generation, the elderly make up a larger share of the population, and fewer workers support each retired person. Governments in countries that went through the transition early, such as Japan and many in Europe, now face this second problem, and those still in the middle of the process will face it in turn.</p>` },
  items: [
    it('lsat-rcd-14057', 2, 'detail', 'According to the passage, the fall in the death rate in northern Europe in the eighteenth century was followed by',
      ['a period in which births stayed high and populations grew at an unprecedented pace', 'an immediate fall in births', 'a fall in the population', 'a rise in infant deaths', 'the end of all growth'],
      '<p>The first paragraph says births "stayed high" and populations grew at "a pace they had never known". {A}. The others contradict this.</p>'),
    it('lsat-rcd-14058', 2, 'detail', 'According to the passage, in several regions of Asia births fell sharply in places that were',
      ['still poor', 'extremely wealthy', 'without any schools', 'free of disease', 'without any children'],
      '<p>The second paragraph says births fell "in places that were still poor". {A}. The others are not stated.</p>'),
    it('lsat-rcd-14059', 3, 'inference', 'The passage suggests that, of two countries with the same average income, the one in which births would be more likely to have fallen is the one in which',
      ['girls stay in school for more years', 'more people live in cities', 'more people were born in the eighteenth century', 'there are more elderly people', 'the death rate has risen'],
      '<p>The passage says girls’ schooling predicts the fall in births better than income does. {A}. {B} and {C} are not discussed as predictors, and {D} and {E} are results or contrary conditions.</p>'),
    it('lsat-rcd-14060', 3, 'function', 'The author mentions places where births stayed high in wealthy societies primarily in order to',
      ['cast doubt on the view that rising prosperity alone causes birth rates to fall', 'argue that wealthy people dislike children', 'show that deaths do not fall in rich countries', 'support the claim that schooling is unimportant', 'prove that the transition never occurs'],
      '<p>The example is used against the nineteenth-century answer that prosperity explains the fall. {A}. {B} is not said, and {C}, {D} and {E} contradict the passage.</p>'),
    it('lsat-rcd-14061', 4, 'inference', 'The passage most strongly suggests that the fall in births follows the fall in deaths, and not the other way round, partly because',
      ['parents who have lost children in the past are slow to believe that more of their children will now survive', 'births cannot fall before the first schools open', 'governments order families to be smaller', 'wealthy societies have fewer children than poor ones', 'the elderly make up a larger share of the population'],
      '<p>The third paragraph says the effect "takes time, because parents who have lost children in the past are slow to believe that the change will last". {A}. {B}, {C} and {D} are not said or contradict the text, and {E} is a later result.</p>'),
    it('lsat-rcd-14062', 4, 'inference', 'It can be inferred from the passage that a country now in the middle of the transition, with births high and deaths low, will most likely',
      ['have many young people and relatively few old ones, which may be an advantage if the young find work', 'have more elderly people than young people', 'already face the shortage of workers described in the last paragraph', 'have no growth in population', 'have a rising death rate'],
      '<p>The final paragraph says that in those years there are many young people and few old ones, which can be an advantage if they find work. {A}. {B} and {C} describe the later stage, and {D} and {E} contradict the pattern.</p>'),
    it('lsat-rcd-14063', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that girls’ schooling is a better predictor of falling births than average income is?',
      ['In a large group of countries that were matched for girls’ schooling, those with higher income had much lower birth rates, while in countries matched for income, the years of girls’ schooling showed no link with birth rates.', 'Girls’ schooling has increased in many countries.', 'Vaccination spread in the twentieth century.', 'Japan has an ageing population.', 'Many governments collect data on births.'],
      '<p>If income matters when schooling is held fixed and schooling does not matter when income is held fixed, income would be the better predictor. {A}. {B}, {C}, {D} and {E} do not compare the two predictors.</p>'),
  ],
};
})();

// ---- di-mosaics ----
export const di_mosaics = (() => {
// LSAT RC passage (humanities, detail and inference): how mosaics catch light. Original, written for fibub.
const it = rc('p1610');
return {
  group: 'p1610',
  passage: { title: 'Passage: pictures made of small stones', passage: `<p>A mosaic is a picture made of small pieces, called tesserae, set into a bed of mortar. To a visitor standing before a floor or wall from late antiquity, the image seems steady and fixed, but the experience of a mosaic changes with the viewer’s position and the light, and it was designed to do so. The craftsmen who laid the pieces were not trying to reproduce a painting in stone. They were using a medium whose surface is made of thousands of tiny facets, each of which reflects light in its own direction, much as the surface of a rippled pond does.</p>
<p>The earliest mosaics, found in the floors of houses and baths, were made of pebbles or cut stones in a few earth colours, and the design was generally flat, since a floor is walked on and must be level. Later craftsmen began to cut stone and glass into small cubes and to set them in patterns that suggest shading. In the floors of wealthy houses of the Roman world, a skilled workshop could produce a figure of an animal with fur modelled by hundreds of shades of brown, laid in rows so close that the join between neighbouring pieces cannot be seen at the distance of a few steps.</p>
<p>The most striking change came when mosaics moved from floors to walls and vaults, where they were made of glass. Glass tesserae can be coloured with metal oxides to give deep blues and reds, and some were backed with gold leaf sealed under a thin skin of clear glass. Workers did not set these pieces flat. They tilted them slightly, so that each caught the light that entered through windows and sent it into the room at an angle. A viewer walking beneath a golden vault sees the surface flicker and shift, as individual pieces light up and fade, and the effect is of a glow that seems to come from the wall itself.</p>
<p>This understanding changes the way mosaics are best photographed and restored. A single photograph taken in even light shows the pattern but conceals the glimmer on which the artists depended, and restorers who replace lost tesserae with pieces set perfectly flat may give the wall a dull, uniform look that the original never had. For this reason some restorers now study the angles of the surviving pieces before they replace any, and visitors are sometimes invited to carry a small lamp, to see for themselves how the surface answers a moving light and why no still image can do it justice.</p>` },
  items: [
    it('lsat-rcd-14064', 2, 'detail', 'According to the passage, the earliest mosaics were generally',
      ['made of pebbles or cut stones in a few earth colours, with a flat design', 'made of glass backed with gold leaf', 'made on high vaults', 'made in many shades of blue and red', 'tilted toward the windows'],
      '<p>The second paragraph says the earliest were of pebbles or cut stones in a few earth colours, with a generally flat design. {A}. The others describe the later glass wall mosaics.</p>'),
    it('lsat-rcd-14065', 2, 'detail', 'According to the passage, workers who set glass tesserae in walls and vaults',
      ['tilted the pieces slightly so that each sent light into the room at an angle', 'set every piece perfectly flat', 'avoided the use of gold', 'worked only on floors', 'used pieces of stone from the sea'],
      '<p>The third paragraph says they "tilted them slightly". {A}. {B} is the opposite, and {C}, {D} and {E} are contradicted or not stated.</p>'),
    it('lsat-rcd-14066', 3, 'inference', 'The passage most strongly suggests that a visitor who walks slowly beneath a golden vault would see',
      ['individual pieces light up and fade as the angle of view changes', 'a perfectly steady surface', 'only the pattern and none of the glimmer', 'a surface that never changes', 'a surface that gives out no light at all'],
      '<p>The passage says the surface flickers and shifts as one walks. {A}. {B}, {C}, {D} and {E} contradict this.</p>'),
    it('lsat-rcd-14067', 3, 'function', 'The author mentions an animal figure with fur modelled by hundreds of shades of brown primarily in order to',
      ['show that skilled workshops could suggest shading with small stones', 'prove that animals were the only subjects of mosaics', 'argue that mosaics are cheaper than paintings', 'suggest that floors were never walked on', 'illustrate the use of glass in vaults'],
      '<p>The example illustrates skilled shading in stone floors. {A}. {B}, {C} and {D} are not claimed, and {E} concerns walls, not floors.</p>'),
    it('lsat-rcd-14068', 4, 'inference', 'The passage most strongly suggests that a restorer who replaced lost tesserae in a golden vault with pieces set perfectly flat would most likely',
      ['give the wall a duller, more uniform look than the original had', 'restore the original glimmer exactly', 'make the wall brighter than the original', 'show the angles of the old pieces', 'make the mosaic stronger'],
      '<p>The fourth paragraph says flat pieces may give "a dull, uniform look that the original never had". {A}. {B}, {C}, {D} and {E} are contradicted or not claimed.</p>'),
    it('lsat-rcd-14069', 4, 'inference', 'The author would most likely agree that a single photograph in even light is',
      ['useful for showing the pattern but poor at showing the effect on which the artists relied', 'the best way to understand a mosaic', 'a complete record of a mosaic', 'harmful to the mosaic itself', 'unable to show any pattern'],
      '<p>The passage says a photograph "shows the pattern but conceals the glimmer". {A}. {B} and {C} overstate its worth, {D} is not claimed, and {E} contradicts the text.</p>'),
    it('lsat-rcd-14070', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s claim that tilting the pieces was a deliberate design choice of the craftsmen who made the wall mosaics?',
      ['Careful measurements show that the angles of the pieces in many vaults vary at random and are no more favourable to window light than the angles that would result from setting flat pieces carelessly in a curved bed of mortar.', 'Some pieces are backed with gold leaf.', 'Glass can be coloured with metal oxides.', 'Mosaics are found in houses and baths.', 'Visitors sometimes carry lamps.'],
      '<p>If the angles are random and no better than careless setting, there is no evidence that tilting was deliberate. {A}. {B}, {C}, {D} and {E} do not bear on intent.</p>'),
  ],
};
})();

// ---- di-salmon-homing ----
export const di_salmon_homing = (() => {
// LSAT RC passage (natural science, detail and inference): how salmon find their home stream. Original, written for fibub.
const it = rc('p1708');
return {
  group: 'p1708',
  passage: { title: 'Passage: the fish that returns by smell', passage: `<p>A salmon begins its life in a gravel bed in a small freshwater stream, travels downstream as a young fish, and spends one to several years feeding in the open ocean. Then it swims back, sometimes over a thousand kilometres, and enters the stream in which it hatched, to spawn and, in most species, to die. That a fish should find one stream among thousands has long attracted notice, and the question of how it does so has been studied for more than a century. Early observers suspected that the fish simply followed the larger rivers, and that the final choice among tributaries was a matter of luck. The proportion of fish that came back to their birth streams, found by marking young fish and counting returns, was too high for luck to explain.</p>
<p>The leading account is that the fish remember the smell of their home water. As young fish move through the stream, they learn its mixture of dissolved substances, which varies from one stream to the next with the soil, the plants and the animals in it. An experiment in the 1950s gave support to this idea: young fish that were exposed to a particular chemical while they were growing were later drawn to water with that chemical, even though it had been added artificially. When the nostrils of returning fish were plugged, they could no longer choose the right tributary, though they continued to move upstream.</p>
<p>Smell is likely to be only part of the story, since it cannot guide the fish across the open sea, where the stream’s scent is far too diluted to detect. There the evidence points to a different aid. Salmon appear to sense the Earth’s magnetic field, and experiments suggest that young fish store a record of the field at the place where they enter the sea. On the return journey this would bring them to the right stretch of coast, after which the smell of the river can take over. Some researchers have speculated that the fish could also use the position of the Sun, but the evidence for this is weaker.</p>
<p>The picture is not complete. Not every fish returns to its birth stream, and the proportion that stray varies between species and between rivers. Straying has value, since it allows a population to colonise a new stream when an old one is blocked, and a species in which all fish returned with perfect accuracy would be at a disadvantage when a river changed. The mixture of fidelity and error may be what has kept the fish so widespread.</p>` },
  items: [
    it('lsat-rcd-15050', 2, 'detail', 'According to the passage, young salmon exposed to a particular chemical while they were growing were later',
      ['drawn to water that contained that chemical, even though it had been added artificially', 'unable to smell any chemical', 'unable to swim upstream', 'confined to the open sea', 'drawn only to the largest rivers'],
      '<p>The second paragraph describes the 1950s experiment: exposed fish were later drawn to water with that chemical. {A}. {B}, {C}, {D} and {E} are not stated.</p>'),
    it('lsat-rcd-15051', 2, 'detail', 'According to the passage, returning fish whose nostrils were plugged',
      ['could no longer choose the right tributary, though they kept moving upstream', 'could no longer swim', 'chose the right tributary more often', 'returned to the open sea', 'died at once'],
      '<p>The second paragraph says they "could no longer choose the right tributary, though they continued to move upstream". {A}. {B}, {C}, {D} and {E} are not stated.</p>'),
    it('lsat-rcd-15052', 3, 'inference', 'The passage most strongly suggests that the smell of the home stream is of little use to a salmon',
      ['while it is far out in the open sea', 'when it enters a tributary', 'when it is a young fish in the stream', 'when it is spawning', 'when the stream has a distinctive mixture of substances'],
      '<p>The third paragraph says the scent is "far too diluted to detect" in the open sea. {A}. {B}, {C}, {D} and {E} describe situations in which smell is useful or at work.</p>'),
    it('lsat-rcd-15053', 3, 'function', 'The author mentions the marking of young fish and the counting of returns primarily in order to',
      ['show that the number returning to birth streams was too high to be explained by luck', 'argue that salmon never stray', 'describe how fish are caught for food', 'prove that fish use the Sun', 'show that rivers differ in length'],
      '<p>The first paragraph says the proportion returning "was too high for luck to explain". {A}. {B} contradicts the last paragraph, and {C}, {D} and {E} are not what the mention does.</p>'),
    it('lsat-rcd-15054', 4, 'inference', 'The passage most strongly suggests that a salmon whose magnetic sense had been disabled, but whose sense of smell was intact, would most likely have difficulty',
      ['finding the right stretch of coast from the open sea', 'choosing a tributary once it was in the river', 'learning the smell of its home stream as a young fish', 'spawning in gravel', 'feeding in the ocean'],
      '<p>According to the third paragraph, the magnetic record brings the fish to the right stretch of coast, after which smell "can take over". Without it, the open-sea stage is the problem. {A}. {B}, {C}, {D} and {E} concern stages in which smell, not the magnetic sense, is the aid or that the passage does not link to the field.</p>'),
    it('lsat-rcd-15055', 4, 'inference', 'It can be inferred from the passage that a population of salmon in which every fish returned with perfect accuracy to its birth stream would be',
      ['less able to colonise a new stream when an old one is blocked', 'certain to become extinct', 'unable to use smell', 'more likely to follow the Sun', 'unable to spawn'],
      '<p>The last paragraph says straying allows colonisation and that perfect accuracy would be "a disadvantage when a river changed". {A}. {B} overstates, and {C}, {D} and {E} are not suggested.</p>'),
    it('lsat-rcd-15056', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s suggestion that young salmon store a record of the magnetic field at the place where they enter the sea?',
      ['Salmon that were raised in a laboratory and kept in an altered magnetic field while at sea still returned to the coast near the river mouth as often as untreated fish did.', 'Salmon are caught for food.', 'Rivers differ in the soil and plants along their banks.', 'The Sun is sometimes hidden by cloud.', 'Some salmon die after spawning.'],
      '<p>If fish returned to the right coast as often even when the field was altered, a stored magnetic record cannot be what guides them. {A}. {B}, {C}, {D} and {E} do not bear on the suggestion.</p>'),
  ],
};
})();

// ---- di-shipping-containers ----
export const di_shipping_containers = (() => {
// LSAT RC passage (social science, detail and inference): the standard shipping container and the cost of moving goods. Original, written for fibub.
const it = rc('p1709');
return {
  group: 'p1709',
  passage: { title: 'Passage: the box that changed what things cost', passage: `<p>Until the middle of the twentieth century, goods crossed the sea in a way that had changed little in centuries. A ship arrived at the dock, and gangs of dockworkers carried sacks, crates, barrels and bales down the gangway, stacked them in a warehouse, and later carried them to a train or a lorry. A ship might spend a week in port, and the cost of loading and unloading could amount to a large share of the cost of the voyage. Theft and breakage were common, since every item was handled many times. The expense of moving a good was so high that many goods, especially bulky or cheap ones, were not worth sending far.</p>
<p>The idea that altered this was a plain one: put the cargo in a large box of standard size that could be lifted whole from a lorry to a ship and from the ship to a train, without anyone touching the contents between the factory door and the shop. A trucking businessman in the United States is usually credited with proving it, in the 1950s. The first voyages carried only a few dozen boxes, and the idea might have remained a small one but for the effect of standardisation. Once ports, ships, cranes, trains and lorries were built to handle boxes of one size, the same box could travel on any of them, and a company that bought one could use it anywhere.</p>
<p>The change did not come easily. Dock workers saw that fewer of them were needed, since a crane could do in hours what a gang had done in days, and strikes followed in several ports. Ports that could not afford cranes and deep berths lost trade to those that could. The shift was also slow at first, because shippers needed to be sure that the boxes would be accepted in the ports at the other end. Only in the late 1960s, when a large country needed to move great quantities of supplies across the Pacific, did the volume grow rapidly.</p>
<p>The result was a fall in the cost of moving goods, and a rise in how far they travelled. Economists disagree on how much of the growth of world trade in the following decades the box should receive credit for, since tariffs fell and other changes took place at the same time. One careful study found that the effect of the container on trade was larger than that of cutting tariffs, but others have found a smaller effect. What is not in dispute is that a factory can now make a part in one country and ship it to be assembled in another at a cost that its owners barely notice, a thing that would have been unthinkable for the sacks and barrels of the old dock.</p>` },
  items: [
    it('lsat-rcd-15057', 2, 'detail', 'According to the passage, under the old way of handling cargo, a ship might spend about',
      ['a week in port', 'an hour in port', 'a year in port', 'a day in port, loaded entirely by crane', 'no time in port'],
      '<p>The first paragraph says "A ship might spend a week in port". {A}. {B}, {C}, {D} and {E} are not stated.</p>'),
    it('lsat-rcd-15058', 2, 'detail', 'According to the passage, the first voyages with standard boxes',
      ['carried only a few dozen boxes', 'carried thousands of boxes', 'were made by dock workers alone', 'crossed the Pacific', 'were made without a crane'],
      '<p>The second paragraph says the first voyages "carried only a few dozen boxes". {A}. {B}, {C}, {D} and {E} are not stated.</p>'),
    it('lsat-rcd-15059', 3, 'inference', 'The passage most strongly suggests that a port that could not afford cranes and deep berths would, as a result of the change,',
      ['lose trade to ports that could afford them', 'gain trade from larger ports', 'be unaffected', 'need more dock workers than before', 'become a centre for making boxes'],
      '<p>The third paragraph says such ports "lost trade to those that could". {A}. {B} reverses this, and {C}, {D} and {E} are not suggested.</p>'),
    it('lsat-rcd-15060', 3, 'function', 'The author mentions the standardisation of ports, ships, cranes, trains and lorries primarily in order to',
      ['explain why the box became useful on a large scale and not only as a small idea', 'argue that standards are always unpopular', 'show that trains are faster than ships', 'suggest that ports no longer need workers', 'describe the strikes in several ports'],
      '<p>The second paragraph says the idea "might have remained a small one but for the effect of standardisation". {A}. {B}, {C}, {D} and {E} are not what the sentence does.</p>'),
    it('lsat-rcd-15061', 4, 'inference', 'The passage suggests that the cost of moving a good fell with the container partly because',
      ['the goods were handled far less between the factory and the shop, which cut losses and the time spent in port', 'dock workers were paid more', 'tariffs on boxes were removed', 'ships became slower', 'more goods were stolen'],
      '<p>The first paragraph ties high cost to loading time and to theft and breakage from repeated handling; the box avoids handling between the factory door and the shop. {A}. {B}, {C}, {D} and {E} are not suggested or reverse the facts.</p>'),
    it('lsat-rcd-15062', 4, 'inference', 'The author’s final paragraph most strongly suggests that economists disagree about',
      ['how much of the growth of world trade should be credited to the container, as against other changes such as lower tariffs', 'whether the container exists', 'whether dock workers carried sacks', 'whether factories can make parts in one country', 'whether ships cross the Pacific'],
      '<p>The author says economists disagree on how much credit the box deserves, since tariffs fell too. {A}. {B}, {C}, {D} and {E} are not in dispute.</p>'),
    it('lsat-rcd-15063', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s suggestion that the late-1960s need to move supplies across the Pacific was what produced the rapid growth in the use of containers?',
      ['Records show that the rapid growth in container volume began several years before the need to move those supplies arose and was strongest on routes that did not cross the Pacific.', 'Some strikes took place in the 1950s.', 'Cranes can lift a box in minutes.', 'A trucking businessman proved the idea.', 'Many goods are cheap and bulky.'],
      '<p>If rapid growth began earlier and was strongest elsewhere, the Pacific need cannot be what produced it. {A}. {B}, {C}, {D} and {E} do not bear on the cause of the growth.</p>'),
  ],
};
})();

// ---- di-habeas-corpus ----
export const di_habeas_corpus = (() => {
// LSAT RC passage (law, detail and inference): the writ that tests whether detention is lawful. Original, written for fibub.
const it = rc('p1710');
return {
  group: 'p1710',
  passage: { title: 'Passage: the order to bring the body', passage: `<p>Among the oldest protections of personal liberty in the common law is a short court order, known by the Latin words habeas corpus, which mean “you may have the body”. A person who is held in custody, or a friend or relative acting for him, may apply to a court, and if the court finds that the application deserves attention it orders the official who holds the person to bring him before the judge and to explain by what authority he is held. The writ does not ask whether the prisoner is guilty of anything. It asks whether the detention is lawful, and if no sufficient reason is given, the judge orders his release.</p>
<p>The writ was used for centuries by the king’s courts in contests of jurisdiction, and it became a shield against the executive during the struggles of the seventeenth century, when kings and their councils imprisoned subjects without giving reasons. A statute of 1679 made the remedy faster and harder to evade: it set time limits within which officials had to answer, fined those who moved prisoners to avoid the writ, and gave the right to judges in vacation as well as term. Its principle later spread to the colonies, and in several modern constitutions the right to apply for the writ is protected in explicit terms and may be set aside only in the gravest emergencies.</p>
<p>The power of the writ lies in its simplicity. It does not require the applicant to prove his innocence or to prepare a full case. The burden falls on the official to justify the detention, and a prisoner who is held in secret, or whose detention is based on an order that the law does not allow, can have it examined by an independent judge. Because the court looks at the lawfulness of the detention and not the guilt of the person, the writ has been used in many different situations: against detention of a person by a private party, of a child in a custody dispute, and of a person held by the army.</p>
<p>The writ has limits. Once a person has been convicted by a court that had the power to try him, the writ will generally not be used to reopen the trial on grounds that could have been raised at the time or on appeal, and courts have been wary of applications that seem to be repeated attempts to try the same question. These limits reflect a balance: the writ exists to stop unlawful detention, and not to replace the ordinary process of trial and appeal, which has its own protections. Yet where the ordinary process has been bypassed altogether, as in the case of a person held without any charge, the writ remains the principal remedy.</p>` },
  items: [
    it('lsat-rcd-15064', 2, 'detail', 'According to the passage, the question that a court asks when it receives an application for the writ is whether',
      ['the detention is lawful', 'the prisoner is guilty', 'the prisoner is wealthy', 'the official is paid', 'the prisoner has been to school'],
      '<p>The first paragraph says the writ "asks whether the detention is lawful" and not whether the prisoner is guilty. {A}. {B}, {C}, {D} and {E} are not the question.</p>'),
    it('lsat-rcd-15065', 2, 'detail', 'According to the passage, the statute of 1679 did which one of the following?',
      ['It set time limits within which officials had to answer the writ.', 'It abolished the writ.', 'It allowed officials to move prisoners to avoid the writ.', 'It limited the writ to cases of guilt.', 'It gave the right only to the king’s council.'],
      '<p>The second paragraph says the statute "set time limits within which officials had to answer". {A}. {B}, {C}, {D} and {E} contradict the text.</p>'),
    it('lsat-rcd-15066', 3, 'inference', 'The passage most strongly suggests that a person held in secret by an official under an order that the law does not allow would be',
      ['able to have the detention examined by an independent judge through the writ', 'unable to use the writ because he is not guilty', 'required to prove his innocence', 'unable to apply through a friend or relative', 'certain to be convicted'],
      '<p>The third paragraph says such a prisoner "can have it examined by an independent judge". {A}. {B}, {C}, {D} and {E} contradict the text.</p>'),
    it('lsat-rcd-15067', 3, 'function', 'The author mentions detention by a private party, of a child in a custody dispute and of a person held by the army primarily in order to',
      ['show the variety of situations in which the writ has been used because it looks at the lawfulness of the detention', 'argue that the army should be abolished', 'prove that private parties never detain anyone', 'suggest that the writ applies only to children', 'show that the writ is rarely used'],
      '<p>The sentence says the writ has been used in "many different situations" because the court looks at lawfulness. {A}. {B}, {C}, {D} and {E} are not what the examples do.</p>'),
    it('lsat-rcd-15068', 4, 'inference', 'The passage most strongly suggests that an application for the writ would be least likely to succeed if it',
      ['raised a ground that the convicted person could have raised at his trial or on appeal and did not', 'came from a friend of a person held without any charge', 'concerned a person held in secret', 'concerned a person held under an order the law does not allow', 'was made against an official who refused to explain his authority'],
      '<p>The last paragraph says that after a conviction the writ will generally not be used to reopen grounds that could have been raised at the time or on appeal. {A}. {B}, {C}, {D} and {E} are situations in which the writ remains available.</p>'),
    it('lsat-rcd-15069', 4, 'inference', 'It can be inferred from the passage that the author regards the limits on the writ as',
      ['a reasonable balance that keeps the writ for unlawful detention and leaves trial and appeal to their own process', 'an unjust denial of liberty', 'a reason to abolish the writ', 'a recent change in the law', 'a sign that courts distrust judges'],
      '<p>The author says these limits "reflect a balance". {A}. {B}, {C}, {D} and {E} are not suggested.</p>'),
    it('lsat-rcd-15070', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s claim that the writ remains the principal remedy for a person held without any charge?',
      ['In the country in question, a person held without charge can obtain release more quickly and more surely through a separate review body that has the power to order release and that officials always obey.', 'The writ is named in Latin.', 'The statute of 1679 fined officials.', 'Kings once imprisoned subjects without giving reasons.', 'Some constitutions mention the writ.'],
      '<p>If another remedy releases such prisoners more quickly and more surely, the writ is not the principal remedy. {A}. {B}, {C}, {D} and {E} do not bear on the claim.</p>'),
  ],
};
})();

// ---- di-hummingbird-torpor ----
export const di_hummingbird_torpor = (() => {
// LSAT RC passage (natural science, detail and inference): hummingbirds and torpor. Original, written for fibub.
const it = rc('p1808');
return {
  group: 'p1808',
  passage: { title: 'Passage: the bird that switches itself off at night', passage: `<p>A hummingbird lives at a pace that few other animals can match. Its wings beat dozens of times each second, its heart may beat over a thousand times a minute in flight, and it must feed every few minutes through the day on nectar and small insects to meet the demand. Its small body loses heat rapidly, and it carries only a thin store of fat. This creates a problem at night, when the bird cannot feed and may have to go ten or twelve hours without a meal. A bird that burned energy at its daytime rate would run out before dawn.</p>
<p>The solution is torpor, a state in which the bird lets its body temperature fall from the usual forty degrees or so toward that of the surrounding air. The bird’s heart slows to a small fraction of its usual rate, its breathing nearly stops, and it hangs motionless on a perch, unresponsive when touched. In this state it may use only a small portion of the energy that it would burn at rest while awake. A single night in torpor can save enough energy for the bird to survive until its first meal in the morning, even if it began the night with little fat in store.</p>
<p>Torpor is not free. In the morning the bird must warm itself, and it does so by shivering its flight muscles, a process that can take most of an hour and that uses much of the energy that the night’s torpor saved. Until it has warmed, the bird is slow to react, and a predator that finds it has an easy meal. For these reasons, hummingbirds do not enter torpor every night. Careful observation of birds in the wild and in captivity suggests that they decide according to their condition. Birds that have fed well and have laid down enough fat before dusk are likely to remain active through the night, and birds that are light at dusk are most likely to use torpor. A bird that has had a poor day can in effect cut its expenses to match its income.</p>
<p>The choice is also affected by the demands of breeding. A female that is warming eggs must keep the eggs at a steady temperature, and a night in torpor would let them cool. Females at the nest therefore rarely enter torpor, even when their reserves are low, and pay for it in the extra energy that they burn to stay warm. Researchers have suggested that this may be one reason why hummingbirds that breed in cold climates need a rich supply of food near the nest, and why a cold snap during the nesting season can be so dangerous to the young.</p>` },
  items: [
    it('lsat-rcd-16050', 2, 'detail', 'According to the passage, a hummingbird in torpor',
      ['lets its body temperature fall toward that of the surrounding air', 'raises its heart rate above its daytime rate', 'feeds on nectar through the night', 'shivers its flight muscles continually', 'builds a nest'],
      '<p>The second paragraph defines torpor as a state in which the body temperature falls "toward that of the surrounding air". {A}. {B} and {E} are not stated, {C} is impossible since the bird cannot feed at night, and {D} is how the bird warms up afterward.</p>'),
    it('lsat-rcd-16051', 2, 'detail', 'According to the passage, the bird’s warming in the morning',
      ['can take most of an hour and uses much of the energy that torpor saved', 'takes only a few seconds', 'is done by a predator', 'saves energy for the next night', 'happens before the bird has entered torpor'],
      '<p>The third paragraph says warming "can take most of an hour" and "uses much of the energy that the night’s torpor saved". {A}. {B}, {C}, {D} and {E} are contradicted or not stated.</p>'),
    it('lsat-rcd-16052', 3, 'inference', 'The passage most strongly suggests that a hummingbird that has fed heavily and is carrying plenty of fat at dusk would, on that night, most likely',
      ['remain active and not enter torpor', 'enter torpor for certain', 'be unable to warm its eggs', 'fall prey to a predator before dawn', 'stop feeding on the next day'],
      '<p>The third paragraph says that birds that have laid down enough fat "are likely to remain active through the night". {A}. {B} reverses this and is too strong, and {C}, {D} and {E} are not suggested.</p>'),
    it('lsat-rcd-16053', 3, 'function', 'The author mentions that a bird in the morning is slow to react until it has warmed primarily in order to',
      ['give a reason why torpor carries a risk', 'show that predators prefer active birds', 'prove that torpor saves no energy', 'argue that hummingbirds do not sleep', 'explain why females rarely build nests'],
      '<p>The sentence follows the opening of the paragraph, "Torpor is not free", and explains the danger from a predator. {A}. {B}, {C}, {D} and {E} are not what it does; {C} contradicts the second paragraph.</p>'),
    it('lsat-rcd-16054', 4, 'inference', 'It can be inferred from the passage that a female hummingbird that spends the night warming her eggs, compared with a male of the same size that is not nesting and has the same reserves at dusk, will most likely',
      ['burn more energy during the night', 'burn less energy during the night', 'enter a deeper torpor', 'feed through the night', 'have the same energy use'],
      '<p>The last paragraph says females at the nest rarely enter torpor and "pay for it in the extra energy that they burn to stay warm". {A}. {B}, {C} and {E} reverse or ignore this, and {D} is impossible, since the bird cannot feed at night.</p>'),
    it('lsat-rcd-16055', 4, 'inference', 'The passage most strongly suggests that a cold snap during the nesting season is dangerous to young hummingbirds partly because',
      ['their mothers, who cannot safely enter torpor, may run short of energy and be unable to keep the nest warm', 'the young birds enter torpor and cannot be woken', 'predators prefer cold weather', 'nectar becomes more plentiful in the cold', 'females abandon their eggs before the cold begins'],
      '<p>The last paragraph links the cost of staying warm for the eggs to the need for food near the nest. In a cold snap the mother burns more and may find less. {A}. {B}, {C}, {D} and {E} are not stated or contradict the passage.</p>'),
    it('lsat-rcd-16056', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s suggestion that hummingbirds choose torpor according to their condition at dusk?',
      ['Captive hummingbirds with identical, ample food and identical weight at dusk entered torpor on some nights and not on others, with no difference in temperature or in any other measured condition between those nights.', 'Wild hummingbirds shiver to warm in the morning.', 'Females at the nest rarely enter torpor.', 'A hummingbird’s heart may beat over a thousand times a minute in flight.', 'Torpor is not free.'],
      '<p>The suggestion predicts that birds in the same condition will behave alike. If identical birds in identical conditions differ with no measured cause, condition does not explain the choice. {A}. {B}, {C}, {D} and {E} are stated in the passage and do not bear on the suggestion.</p>'),
  ],
};
})();

// ---- di-parol-evidence ----
export const di_parol_evidence = (() => {
// LSAT RC passage (law, detail and inference): the parol evidence rule. Original, written for fibub.
const it = rc('p1809');
return {
  group: 'p1809',
  passage: { title: 'Passage: when the paper has the last word', passage: `<p>Contracts are often reached by stages. Two people talk, exchange letters, argue over terms and then sign a document that sets out their bargain. If a dispute follows, one of them may say that the document does not tell the whole story, and that before signing the other promised something, perhaps a delivery date or a guarantee, that never made it onto the page. The law has to decide whether a court may hear such evidence. Its answer in many places is a rule, known by an old name, the parol evidence rule, which says that when the parties have put their agreement into a final written form, evidence of earlier statements or drafts may not be used to contradict or to add to its terms.</p>
<p>The rule is not, despite its name, a rule about what witnesses may say. It is a rule of the substance of contract law: it says what counts as the contract. If the parties intended the document to be the complete and final statement of their agreement, then earlier discussions have been replaced by it, and what was said before is no longer part of the bargain. Courts often learn that intention from the document itself, and many contracts contain a clause, called a merger clause, that states in so many words that the writing is the whole agreement.</p>
<p>The reasons for the rule are practical. A written document is stable, whereas memories are not, and a party who knows that a signed paper will be enforced as it stands can rely on it without fear that a rival story will surface years later. The rule also discourages a dishonest party from inventing an earlier promise, since the other side, who cannot disprove a spoken statement, might otherwise face a contest of word against word.</p>
<p>The rule has many exceptions, and they are as important as the rule. Evidence of earlier statements may be heard to show that a contract was made by fraud or by a shared mistake, since a document obtained in that way does not deserve to stand. It may be heard to explain a term that is ambiguous, and to show that the contract was not to take effect until some other event occurred. The rule does not apply to agreements made after the signing, because these cannot have been replaced by a document that did not yet exist.</p>
<p>Critics argue that the rule is formal and unfair to a party who trusted a spoken promise and who did not think to question the written text, and some reformers would admit any earlier evidence that bears on what the parties meant. Defenders reply that a party who is able to read, and who signs, has had the chance to ask for the promise to be written down, and that the exceptions already deal with the worst cases.</p>` },
  items: [
    it('lsat-rcd-16057', 2, 'detail', 'According to the passage, a merger clause in a contract',
      ['states that the writing is the whole agreement', 'allows either party to hear earlier statements', 'cancels the contract if a mistake is found', 'applies only to agreements made after signing', 'makes the contract ambiguous'],
      '<p>The second paragraph says such a clause "states in so many words that the writing is the whole agreement". {A}. {B}, {C}, {D} and {E} are not stated.</p>'),
    it('lsat-rcd-16058', 2, 'detail', 'According to the passage, the parol evidence rule is best described as',
      ['a rule about what counts as the contract', 'a rule about which witnesses may speak', 'a rule that forbids written contracts', 'a rule that applies only to fraud', 'a recent invention of reformers'],
      '<p>The second paragraph says it is "a rule of the substance of contract law: it says what counts as the contract". {A}. {B} is the idea the author rejects, and {C}, {D} and {E} are not stated.</p>'),
    it('lsat-rcd-16059', 3, 'inference', 'The passage most strongly suggests that evidence of an earlier oral promise would be admitted if it were offered to show that',
      ['the signed document was obtained by fraud', 'the signed document is clearly written', 'the parties had been friendly before signing', 'the promise had been made before the document was drafted and added a new term', 'a draft of the contract was longer'],
      '<p>The fourth paragraph lists fraud as an exception. {A}. {B} and {C} would not matter, and {D} and {E} describe evidence that would add to or contradict the final writing, which the rule excludes.</p>'),
    it('lsat-rcd-16060', 3, 'function', 'The author mentions that the rule does not apply to agreements made after the signing primarily in order to',
      ['give an example of an exception, supported by the reason that a later agreement cannot have been replaced by an earlier document', 'argue that the signing has no importance', 'show that fraud is permitted after signing', 'suggest that merger clauses are void', 'introduce the claim that memories are unreliable'],
      '<p>The sentence is the last of the list of exceptions and gives its reason: the document "did not yet exist". {A}. {B}, {C}, {D} and {E} are not what the sentence does.</p>'),
    it('lsat-rcd-16061', 4, 'inference', 'It can be inferred from the passage that a buyer who, before signing, was promised orally that the seller would repair a machine free of charge for a year, and who then signed a contract that contained a merger clause and said nothing of repairs, would be',
      ['unlikely to be able to rely on the oral promise, unless the buyer could show fraud, mistake or a similar ground', 'certain to win the dispute', 'required to prove that the machine was defective', 'allowed to add the promise as a term because the contract was silent', 'unable to sign any other contract'],
      '<p>The merger clause states that the writing is the whole agreement, so earlier promises that add terms are excluded unless an exception applies. {A}. {B} and {D} reverse this, and {C} and {E} are not suggested.</p>'),
    it('lsat-rcd-16062', 4, 'inference', 'The author’s presentation of the defenders’ reply to the critics suggests that the author regards the exceptions to the rule as',
      ['a way of dealing with the most serious cases of unfairness without giving up the rule’s stability', 'a sign that the rule is useless', 'a reason to abolish written contracts', 'proof that oral promises are always honest', 'evidence that courts distrust all documents'],
      '<p>The defenders say that "the exceptions already deal with the worst cases", and the author’s earlier remark that the exceptions "are as important as the rule" supports this reading. {A}. {B}, {C}, {D} and {E} go against the passage.</p>'),
    it('lsat-rcd-16063', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that the parol evidence rule discourages a dishonest party from inventing an earlier promise?',
      ['In places that follow the rule, courts hear evidence of earlier promises whenever one party swears that the document was meant to be incomplete, and very few such claims have been rejected.', 'Many contracts are written in plain language.', 'Some contracts are signed by businesses.', 'Merger clauses are common in long contracts.', 'Memories fade with time.'],
      '<p>If courts admit earlier promises whenever a party swears the document was incomplete, an invented promise would still be heard, and the rule would not discourage it. {A}. {B}, {C}, {D} and {E} do not bear on whether invented promises are discouraged; {E} even supports the passage.</p>'),
  ],
};
})();

// ---- di-colour-terms ----
export const di_colour_terms = (() => {
// LSAT RC passage (social science, detail and inference): basic colour words across languages. Original, written for fibub.
const it = rc('p1810');
return {
  group: 'p1810',
  passage: { title: 'Passage: how many colours does a language name?', passage: `<p>The human eye can tell apart millions of shades, but no language gives each its own name. Languages group them, and they group them differently. Some have as few as two basic colour words, roughly “dark and cool” and “light and warm”; others, such as English, have eleven; and a few have more. A word counts as basic, by the usual test, if it is short, is used by all speakers, is not simply the name of an object, and is not a kind of some other colour word. By this test “scarlet” is not basic, because it is a kind of red, and “orange” was not in English until the fruit was well known.</p>
<p>In the 1960s two researchers compared colour words in dozens of languages and noticed a pattern. Languages with few words, they reported, name the same things first. A language with three has a word for red as well as for dark and light, and the next to appear is a word for green or yellow, then the other of the two, then blue, and so on. If this order held without exception, it would suggest that the ways in which people divide colours are not arbitrary, but follow something common to human vision, and the claim has been widely repeated.</p>
<p>The pattern has not held up as well as its first report suggested. Later fieldwork found languages that do not fit, such as some in which a single word covers both green and blue, and the researchers themselves revised their scheme. Critics have also noted that the original comparison relied on colour chips of fixed shades shown to speakers, which may impose a European idea of what is a colour on people who sort the world by brightness, texture or freshness, as a speaker of a language of the rainforest might distinguish a ripe leaf from a dry one. A fair summary is that there are tendencies in the way languages name colours, but that these are only that.</p>
<p>A second question is whether the words affect what people see. A well-known study compared speakers of English, who use one word for all shades of blue, with speakers of Russian, which has separate basic words for light blue and dark blue. When asked to tell which of two shades matched a third, the Russian speakers were faster when the shades lay on opposite sides of their word boundary. The difference was small and disappeared when the speakers were asked at the same time to remember a string of digits, which suggested that it was the use of the word in the mind that helped. The result does not show that speakers of different languages live in different colour worlds. It shows that a word can speed up a judgment that the eye alone makes slowly.</p>` },
  items: [
    it('lsat-rcd-16064', 2, 'detail', 'According to the passage, a colour word counts as basic, by the usual test, if it',
      ['is short, is used by all speakers, is not simply the name of an object, and is not a kind of some other colour word', 'is used only by painters', 'is the name of a fruit', 'was introduced in the 1960s', 'names a single shade of red'],
      '<p>The first paragraph gives these conditions. {A}. {B}, {D} and {E} are not stated, and {C} is excluded by the condition that a basic word is not simply the name of an object.</p>'),
    it('lsat-rcd-16065', 2, 'detail', 'According to the passage, the English speakers and the Russian speakers in the well-known study differed in that',
      ['the Russian speakers were faster when two shades of blue lay on opposite sides of their word boundary', 'the English speakers could not see blue', 'the Russian speakers could not remember digits', 'the English speakers had separate words for light and dark blue', 'the Russian speakers saw only two colours'],
      '<p>The last paragraph reports this. {A}. {B}, {C} and {E} are not stated, and {D} reverses the facts, since English uses one word for all blues.</p>'),
    it('lsat-rcd-16066', 3, 'inference', 'The passage most strongly suggests that the extra speed shown by the Russian speakers depended on',
      ['the use of the colour word in the mind while making the judgment', 'a difference in the structure of the eye', 'the colour chips being of a fixed shade', 'a knowledge of English', 'a lack of attention'],
      '<p>The difference vanished when the speakers were asked to remember digits, which "suggested that it was the use of the word in the mind that helped". {A}. {B} is contradicted by the closing sentences, and {C}, {D} and {E} are not suggested as the cause.</p>'),
    it('lsat-rcd-16067', 3, 'function', 'The author mentions colour chips of fixed shades primarily in order to',
      ['give a reason to doubt that the original comparison treated all languages fairly', 'argue that colour is unimportant', 'prove that the eye can tell millions of shades', 'show that all languages have eleven colour words', 'support the claim that the ordering of colour words is exact'],
      '<p>The critics say the chips "may impose a European idea of what is a colour" on speakers who sort the world differently. {A}. {B}, {C} and {D} are not what the remark does, and {E} is the claim that the criticism undermines.</p>'),
    it('lsat-rcd-16068', 4, 'inference', 'It can be inferred from the passage that the researchers of the 1960s would have found a language fitting their pattern if it had',
      ['a word for red but no word for blue, and a word for green or yellow', 'a word for blue but no word for dark or light', 'a word for blue and no word for red', 'a word for blue but no word for green or yellow', 'eleven words and no word for red'],
      '<p>On the pattern, red appears before green or yellow and blue comes later, so a language with a word for blue should have words for the earlier terms. A word for red and one for green or yellow, without blue, fits. {A}. {B}, {C}, {D} and {E} each have blue, or a word for a later stage, without the earlier ones.</p>'),
    it('lsat-rcd-16069', 4, 'inference', 'The passage most strongly suggests that the author would agree with which one of the following about the study of Russian and English speakers?',
      ['It shows that a colour word can help with a judgment, but not that speakers live in different colour worlds.', 'It proves that the colour words of a language determine what its speakers can see.', 'It shows that English speakers cannot tell shades of blue apart.', 'It shows that the order of colour words is universal.', 'It shows that colour chips should never be used.'],
      '<p>The author says the result "does not show that speakers of different languages live in different colour worlds" but "shows that a word can speed up a judgment". {A}. {B} and {C} overstate, and {D} and {E} are about other matters.</p>'),
    it('lsat-rcd-16070', 5, 'weaken', 'Which one of the following, if true, would most weaken the inference that it was the use of the word in the mind that gave Russian speakers their speed?',
      ['In a repeat of the study, the Russian speakers kept the same advantage across the word boundary when they were asked at the same time to remember a string of digits.', 'The Russian speakers were tested in a bright room.', 'Some languages have two basic colour words.', 'Colour chips are made of paper.', 'English speakers use one word for all blues.'],
      '<p>The inference rests on the loss of the advantage when the mind was busy with digits. If the advantage survived that task, the use of a word in the mind is no longer a good explanation. {A}. {B}, {C}, {D} and {E} do not bear on what produced the speed.</p>'),
  ],
};
})();

// ---- di-bamboo-flowering ----
export const di_bamboo_flowering = (() => {
// LSAT RC passage (natural science, detail and inference): mass flowering of bamboo. Original, written for fibub.
const it = rc('p1908');
return {
  group: 'p1908',
  passage: { title: 'Passage: the bamboo that flowers once', passage: `<p>Most plants flower every year, or at least often enough that a gardener can predict it. Many species of bamboo do something stranger. A stand grows for decades without flowering, spreading by underground stems and looking like permanent woodland. Then, in a single season, every plant of the species flowers together, sets seed and dies. The interval varies with the species, from about thirty years in some to more than a hundred in others, and it is so regular that people living near the bamboo forests of parts of Asia and South America have names for the event and keep records of it.</p>
<p>What makes the timing remarkable is how closely it is shared. Plants of one species that grow on different hillsides, and even in botanic gardens thousands of kilometres away, flower in the same year. Clumps of bamboo propagated from cuttings of a single parent plant and sent to different countries have been recorded flowering together with the parent, though they had never been near it. This suggests that the clock is carried inside the plant and is not set by the weather, since weather differs widely from place to place. How the plant counts the years, however, is not known.</p>
<p>The effects on the surrounding wildlife are large. A flowering bamboo forest produces a vast crop of seed in one season, far more than the animals of the forest can eat. Rodents that feed on the seed breed quickly and their numbers rise sharply. When the seed is gone, hungry rodents move out into nearby fields and store-houses, and farmers in some regions have suffered famine in the year or two after a flowering. The pattern has been recorded often enough that governments in affected areas now make plans in advance, using the known dates of the cycle.</p>
<p>Biologists have proposed several reasons why a plant should put all its effort into a single flowering. One idea, called predator satiation, holds that a huge crop of seed at one time gives the species a better chance: the seed-eaters are overwhelmed, and enough seed escapes to grow into new plants. A long gap between crops may also keep the seed-eaters from building up numbers that would otherwise follow a regular crop. A second idea is that a bamboo that flowers must gather the resources for it over many years, and that dying afterwards is the price of an effort too great to repeat. The ideas are not exclusive, and the evidence for each is incomplete. What is certain is that the bamboo’s habit connects the lives of plants, rodents and people across a generation.</p>` },
  items: [
    it('lsat-rcd-17050', 2, 'detail', 'According to the passage, a stand of one of these bamboo species, when it flowers,',
      ['sets seed and then dies', 'flowers again the following year', 'is eaten by farmers', 'flowers only in botanic gardens', 'sheds its seed into rivers'],
      '<p>The first paragraph says every plant "flowers together, sets seed and dies". {A}. The other options are not stated.</p>'),
    it('lsat-rcd-17051', 2, 'detail', 'According to the passage, the interval between flowerings',
      ['varies by species, from about thirty years to more than a hundred', 'is exactly one year for all species', 'is set by the weather in each region', 'is unknown for every species', 'is always shorter in botanic gardens'],
      '<p>The first paragraph gives the range. {A}. {B} and {D} are false, {C} contradicts the second paragraph, and {E} is not stated.</p>'),
    it('lsat-rcd-17052', 3, 'inference', 'The evidence about cuttings sent to different countries most strongly supports which one of the following?',
      ['The timing of flowering is determined by something inside the plant and not mainly by the local weather.', 'Cuttings never take root.', 'Bamboo flowers only in botanic gardens.', 'The parent plant sends signals through the ground to the cuttings.', 'Weather has no effect on any plant.'],
      '<p>The passage says this suggests "the clock is carried inside the plant". {A}. {D} is not suggested since the plants were far apart, and {B}, {C} and {E} are not supported.</p>'),
    it('lsat-rcd-17053', 3, 'inference', 'The passage most strongly suggests that famine after a flowering is caused by',
      ['rodents that rose in number on the seed and then moved into fields and store-houses', 'a poison in the bamboo seed', 'floods in the forest', 'the disappearance of all rodents', 'the burning of the bamboo forest'],
      '<p>The third paragraph links the seed crop, the rise in rodents and the move into fields. {A}. The others are not suggested.</p>'),
    it('lsat-rcd-17054', 4, 'inference', 'Which one of the following can be most reasonably inferred from the passage about the predator satiation idea?',
      ['It would be strengthened by evidence that a larger share of seed grows into new plants when more seed is produced at once.', 'It requires that bamboo flower every year.', 'It is contradicted by the fact that bamboo dies after flowering.', 'It has been proved beyond doubt.', 'It says that rodents never eat seed.'],
      '<p>The idea is that the seed-eaters are overwhelmed so enough seed escapes. Evidence that a larger crop gives a larger share surviving would support it. {A}. {B} contradicts the idea, {C} is not a conflict (the second idea is about dying), {D} contradicts the passage’s "evidence for each is incomplete", and {E} is the opposite.</p>'),
    it('lsat-rcd-17055', 4, 'detail', 'According to the passage, the second idea about why bamboo flowers once holds that',
      ['dying afterwards is the price of an effort that is too great to repeat', 'the seed-eaters are overwhelmed by the crop', 'governments make plans in advance', 'the weather sets the interval', 'rodents carry the seed to other forests'],
      '<p>The last paragraph says so. {A}. {B} is the first idea, and the rest are not that idea.</p>'),
    it('lsat-rcd-17056', 5, 'weaken', 'Which one of the following, if true, would most weaken the idea that the long gap between crops keeps seed-eaters from building up numbers?',
      ['Rodent populations in bamboo forests were found to stay high through the whole of the gap, living on other foods, and to be as large before a flowering as during one.', 'Bamboo seed is small.', 'Rodents breed quickly after a crop.', 'Some bamboo grows in botanic gardens.', 'Governments keep records of flowerings.'],
      '<p>The idea is that the gap keeps seed-eaters low until the crop. If their numbers were already high all through the gap, the gap would not be keeping them down. {A}. {C} is already in the passage, and {B}, {D} and {E} do not bear on it.</p>'),
  ],
};
})();

// ---- di-paper-money ----
export const di_paper_money = (() => {
// LSAT RC passage (social science and history, detail and inference): how paper came to be money. Original, written for fibub.
const it = rc('p1909');
return {
  group: 'p1909',
  passage: { title: 'Passage: why a piece of paper is worth something', passage: `<p>A banknote is a strip of printed paper or plastic that costs a few pennies to make, and yet people will hand over a day’s work for a pile of them. The oddity was noticed from the beginning. Paper money first appeared in China, where, around a thousand years ago, merchants who found copper coins too heavy to carry across long distances began to leave their coins with a trusted dealer and carry a receipt instead. The receipts could be redeemed for coins at the dealer’s shop, and traders came to accept them from one another without ever going to redeem them. The government saw how convenient the receipts were, and before long it began to issue its own.</p>
<p>Official notes were at first backed by something solid, in the sense that the state promised to exchange them for coin or goods on demand, and the paper was issued in limited amounts for limited periods. The temptation to abandon those limits was strong, since a government that is short of money can simply print more. In several periods the Chinese state printed notes far beyond its reserves, the notes lost their value, and merchants refused to take them. Visitors from Europe in later centuries marvelled at a system that used paper, but they also recorded how quickly it had failed when it was abused.</p>
<p>In Europe the road to paper money was different. Goldsmiths and merchants who kept the coin of their customers in strong rooms issued receipts that could be passed from hand to hand, and bankers discovered that, since customers seldom came for all of their coin at once, they could lend out more receipts than they had coin to cover them. The practice made credit cheap, and it also made banks fragile, since it works only so long as customers do not all ask for their coin at once. Later, governments took over the issue of notes and gave one institution, a central bank, the sole right to issue them.</p>
<p>What, then, gives a note its value? The answer that has most support is that a note is worth what people expect others to take for it, together with the fact that the state will accept it in payment of taxes. A person who knows that taxes must be paid in the state’s money has a reason to take it, and so has everyone else. This explains why money that no one believes in loses its worth with such speed, and why governments that spend heavily and print to pay for it have so often ruined their currency. A note is a promise, and like any promise it is worth only as much as the people who hear it believe the one who makes it.</p>` },
  items: [
    it('lsat-rcd-17057', 2, 'detail', 'According to the passage, paper money first appeared when',
      ['merchants began to carry receipts from a trusted dealer in place of heavy copper coins', 'goldsmiths in Europe lent out gold', 'a central bank was formed', 'governments stopped collecting taxes', 'visitors from Europe travelled to China'],
      '<p>The first paragraph says so. {A}. {B} and {C} belong to European history, and {D} and {E} are not the origin.</p>'),
    it('lsat-rcd-17058', 2, 'detail', 'According to the passage, the practice of bankers lending out more receipts than they had coin made banks fragile because',
      ['it works only as long as customers do not all ask for their coin at once', 'customers never asked for coin', 'it made credit expensive', 'it was forbidden by all governments', 'it destroyed the paper receipts'],
      '<p>The third paragraph says this directly. {A}. {B} contradicts it, and {C} reverses it (credit became cheap).</p>'),
    it('lsat-rcd-17059', 3, 'inference', 'The passage most strongly suggests that the Chinese notes lost their value in some periods because',
      ['the state printed more notes than it could back, so merchants stopped trusting them', 'merchants preferred plastic', 'the dealers closed their shops', 'copper became rare', 'visitors from Europe refused to buy goods'],
      '<p>The second paragraph says the state "printed notes far beyond its reserves, the notes lost their value, and merchants refused to take them". {A}. The other options are not suggested.</p>'),
    it('lsat-rcd-17060', 3, 'function', 'The author mentions that taxes must be paid in the state’s money primarily in order to',
      ['give a reason why people accept the state’s notes', 'argue that taxes should be abolished', 'show that goldsmiths paid taxes', 'prove that banks are fragile', 'suggest that coins are better than notes'],
      '<p>The fourth paragraph says that a person who knows taxes must be paid in the state’s money "has a reason to take it". {A}. The others are not what the point does.</p>'),
    it('lsat-rcd-17061', 4, 'inference', 'It can be inferred from the passage that the author would regard a government that financed heavy spending by printing large amounts of notes as',
      ['likely to damage the worth of its own currency', 'certain to increase its reserves', 'wise to do so every year', 'protected against loss of trust because it accepts the notes for taxes', 'unable to issue notes at all'],
      '<p>The author says that governments that "spend heavily and print to pay for it have so often ruined their currency". {A}. {D} is an overstatement: the tax rule gives a reason to take notes, but does not protect against over-printing, as the Chinese history shows.</p>'),
    it('lsat-rcd-17062', 4, 'inference', 'Which one of the following most strongly supports the answer to the question the author poses about what gives a note its value?',
      ['A country whose people stopped believing that others would accept its notes saw prices rise rapidly even though the state still accepted the notes for tax.', 'A country printed new notes with a different picture.', 'A country’s notes were made of a stronger plastic.', 'A country kept its notes in a strong room.', 'A country’s banks were all closed on a holiday.'],
      '<p>The author’s answer rests on what people expect others to take and on the state’s tax rule. A case where lost belief caused collapse in value supports the belief half of that answer. {A}. The others do not touch the question.</p>'),
    it('lsat-rcd-17063', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s explanation that a note’s value rests on expectation and on the tax rule?',
      ['A state’s currency kept its value for decades although the state did not accept it for taxes and few people expected others to take it.', 'People prefer new notes to old ones.', 'Some notes are printed in several colours.', 'Banks lend money at interest.', 'Visitors admire foreign money.'],
      '<p>The explanation says value comes from expected acceptance and the tax rule. A currency that kept its value without either would show that something else explains value. {A}. {B}, {C}, {D} and {E} do not bear on the explanation.</p>'),
  ],
};
})();

// ---- di-notaries ----
export const di_notaries = (() => {
// LSAT RC passage (law, detail and inference): two kinds of notary. Original, written for fibub.
const it = rc('p1910');
return {
  group: 'p1910',
  passage: { title: 'Passage: two meanings of notary', passage: `<p>The same word names two quite different jobs. In most of the English-speaking world, a notary public is a person of modest training who watches a signature being written, checks the signer’s identity and adds a seal and a date. The task takes a few minutes, the fee is small, and the notary is not expected to know or to care what the document says. In much of continental Europe and in the countries influenced by its law, by contrast, a notary is a lawyer of high rank, appointed by the state, who drafts the document, explains it to the parties and is responsible for its legal soundness. A person who buys a house there will usually find that the notary has already carried out the searches, written the contract and given the buyer a plain account of what is being bought.</p>
<p>The difference grows out of the way the two traditions treat documents. In the systems that use the strong notary, a document drawn up by a notary is given special weight. It is treated as proof of what it records, and a court will not easily hear a claim that the parties did something other than what the notary wrote. In systems that use the weak notary, the document is evidence like any other, and its meaning, if it is disputed, is argued out before a judge. A signature that a notary has witnessed answers one question only, whether the person who signed was who he said he was.</p>
<p>Each system has its price. The strong notary is expensive, and in some countries the fee is a fixed percentage of the value of the property, which means that the same work costs far more on a large house than on a small one. The number of notaries is also limited by the state, which has led to complaints that the profession is closed to newcomers and that its members earn more than the work seems to warrant. The weak notary is cheap, but the buyer in such a system must find protection elsewhere: by hiring a separate lawyer, by taking out insurance against a flaw in the seller’s title, or by accepting the risk.</p>
<p>It is therefore a mistake to say that one system is better than the other. The first reduces the number of disputes that reach a court, at a high cost to every transaction. The second leaves more disputes to be settled in court, but spares those who have none. Which is preferred depends on how much a society values certainty at the moment of signing, and on how much it is prepared to pay for it.</p>` },
  items: [
    it('lsat-rcd-17064', 2, 'detail', 'According to the passage, a notary public in much of the English-speaking world is typically expected to',
      ['check the signer’s identity and witness the signature, without needing to know what the document says', 'draft the contract for the parties', 'act as a judge in disputes', 'carry out the searches on a house', 'be appointed to the highest ranks of the law'],
      '<p>The first paragraph describes this role. {A}. The other options describe the strong notary or other roles.</p>'),
    it('lsat-rcd-17065', 2, 'detail', 'According to the passage, in the systems that use the strong notary, a document drawn up by a notary',
      ['is treated as proof of what it records, so a court will not easily hear a claim that the parties did something else', 'has no more weight than any other evidence', 'is never used in the sale of a house', 'cannot be signed', 'must always be argued out before a judge'],
      '<p>The second paragraph says so. {A}. {B} and {E} describe the weak notary and {C} and {D} are not said.</p>'),
    it('lsat-rcd-17066', 3, 'inference', 'The passage most strongly suggests that, in a system with the weak notary, a buyer who wants protection against a flaw in the seller’s title would',
      ['need to look for it by means other than the notary, such as a lawyer or insurance', 'receive it from the notary without charge', 'have no way of obtaining any', 'be protected by the state automatically', 'be required to hire three notaries'],
      '<p>The third paragraph says the buyer "must find protection elsewhere", naming a lawyer or insurance. {A}. The others contradict it.</p>'),
    it('lsat-rcd-17067', 3, 'function', 'The author mentions that the fee is in some countries a fixed percentage of a property’s value primarily in order to',
      ['illustrate how the strong notary’s cost can be high and unrelated to the effort involved', 'show that notaries never charge for small houses', 'argue that fees should be abolished', 'prove that the weak notary charges more', 'explain how documents are sealed'],
      '<p>The sentence says that "the same work costs far more on a large house than on a small one". {A}. The other options are not what the example shows.</p>'),
    it('lsat-rcd-17068', 4, 'inference', 'The author would most likely agree with which one of the following statements?',
      ['Neither system can be said to be simply better, because each trades cost against the certainty it provides.', 'The strong notary is better because it costs less.', 'The weak notary is better because it prevents all disputes.', 'The two systems give identical results.', 'Notaries should be abolished.'],
      '<p>The last paragraph says "It is therefore a mistake to say that one system is better than the other". {A}. The others contradict this.</p>'),
    it('lsat-rcd-17069', 4, 'inference', 'It can be inferred from the passage that, compared with a system with the weak notary, a system with the strong notary will have',
      ['fewer disputes about the meaning of documents reaching a court', 'more disputes about identity', 'cheaper transactions', 'no need for lawyers of any rank', 'no limit on the number of notaries'],
      '<p>The fourth paragraph says the first system "reduces the number of disputes that reach a court, at a high cost". {A}. {C} is the opposite, and {D} and {E} contradict the passage (notaries are lawyers, and their number is limited).</p>'),
    it('lsat-rcd-17070', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the author’s claim that the strong notary system reduces disputes that reach a court?',
      ['In two neighbouring regions with similar populations, the one that used strong notaries had markedly fewer court cases about the meaning of property contracts than the one that used witnessing notaries.', 'Notaries in some regions wear robes.', 'Houses in some regions are larger than in others.', 'Both systems have a fee for notaries.', 'Notaries are required to be citizens.'],
      '<p>A comparison between similar regions that shows fewer contract disputes under strong notaries directly supports the claim. {A}. The others do not bear on disputes.</p>'),
  ],
};
})();

// ---- di-pitcher-plants ----
export const di_pitcher_plants = (() => {
// LSAT RC passage (natural science, detail and inference): pitcher plants and their animal partners. Original, written for fibub.
const it = rc('p2008');
return {
  group: 'p2008',
  passage: { title: 'Passage: the jug that is not a trap', passage: `<p>Pitcher plants grow where the soil is poor, in bogs and on the sandy margins of tropical mountains, and many have met the problem by eating animals. The leaf is shaped into a jug with a slippery rim, a waxy inner wall and a pool of fluid at the bottom. An insect that comes to drink the sugary secretions on the rim loses its footing, falls in and cannot climb out. In many species the fluid contains enzymes that break down the body, and the plant takes up the nitrogen and phosphorus that the soil lacks. The strategy is costly for the plant, since a leaf that makes fluid and enzymes has less to spend on growth.</p>
<p>That is the simple story, and it is true of some species. In others the plant depends on partners. One species from the forests of Borneo has jugs that hold little digestive fluid and are lined with a smooth, tough surface that insects find hard to grip, so that few fall in. They are visited instead by tree shrews, small mammals that come to lick sweet nectar from under the lid. The jug has the height and shape for a shrew to sit above it with its feet on the ground, and the lid is held so that the animal’s rear lies over the opening. When the shrew leaves droppings in the jug, as it regularly does, the plant takes in the nitrogen. Measurements show that most of the nitrogen in the leaves of these plants comes from the droppings and not from insects.</p>
<p>Another species feeds bats. Its jugs are narrow and have a wall that reflects the clicks bats use to find their way, and the bats roost in them. A bat that sleeps in the jug during the day leaves droppings, and the plant takes up nitrogen in the same way. Plants that host bats have been found to take in more nitrogen than neighbouring plants of other species that only trap insects, and a roost brings a steadier supply than a lucky catch of a dozen insects.</p>
<p>These cases change how the plants are described. A plant that depends on the droppings of animals it does not kill is not a predator in the ordinary sense; it is closer to a landlord that gives a visitor something it wants in return for a service. Some of these plants have lost the ability to digest animals altogether. The discovery shows how often a feature that looks like a trap turns out, in another species, to be an arrangement between partners.</p>` },
  items: [
    it('lsat-rcd-18050', 2, 'detail', 'According to the passage, a pitcher plant of the “simple story” type obtains nitrogen and phosphorus by',
      ['trapping insects and breaking down their bodies with enzymes in the fluid', 'taking up droppings from tree shrews', 'absorbing minerals from rich soil', 'using sunlight to make minerals', 'sheltering bats in its jugs'],
      '<p>The first paragraph says insects fall in and "the fluid contains enzymes that break down the body". {A}. {B} and {E} belong to the partner species, and {C} contradicts the poor soil.</p>'),
    it('lsat-rcd-18051', 2, 'detail', 'According to the passage, most of the nitrogen in the leaves of the Bornean plants visited by tree shrews comes from',
      ['the droppings the shrews leave in the jugs', 'insects that fall into the jugs', 'the nectar under the lid', 'the soil of the forest floor', 'the bats that roost in the jugs'],
      '<p>The passage says "most of the nitrogen... comes from the droppings and not from insects". {A}. {B} is the thing the passage rules out, and the rest are not stated as the source.</p>'),
    it('lsat-rcd-18052', 3, 'inference', 'The passage suggests that the height and shape of the Bornean jug and the position of its lid',
      ['help ensure that the shrew’s droppings fall into the jug when it feeds', 'prevent shrews from reaching the nectar', 'make the jug slippery for insects only', 'keep bats out of the jug', 'make the plant visible to birds'],
      '<p>The jug is the right height for a shrew to sit above it and the lid places the animal’s rear over the opening, so droppings fall in. {A}. {B} is the opposite, and the others are not suggested.</p>'),
    it('lsat-rcd-18053', 3, 'inference', 'The passage most strongly suggests that the walls of the bat-hosting jugs reflect bats’ clicks in order to',
      ['help the bats find and recognise the jug as a place to roost', 'trap insects', 'warn the bats away', 'make the fluid more digestive', 'produce light'],
      '<p>The walls reflect "the clicks bats use to find their way", and the bats roost in the jugs, which suggests that the reflection helps them locate the roost. {A}. The others are not suggested.</p>'),
    it('lsat-rcd-18054', 4, 'inference', 'The author would most likely describe a pitcher plant that had lost the ability to digest animals and took all its nitrogen from a bat roost as',
      ['still dependent on animals for its nitrogen, though not by killing them', 'unable to take up any nitrogen', 'a plant that must catch a dozen insects each day', 'a predator in the ordinary sense', 'independent of every animal'],
      '<p>The author says such plants are closer to a landlord than a predator, and that some "have lost the ability to digest animals altogether". The plant still relies on animals, through their droppings. {A}. {B} and {E} deny that; {C} and {D} contradict the passage.</p>'),
    it('lsat-rcd-18055', 4, 'function', 'The author’s comparison of the plant to a landlord serves primarily to',
      ['show that the relationship with the visiting animal is one of exchange and not of killing', 'argue that plants own the forest', 'suggest that bats pay rent in money', 'prove that tree shrews are predators', 'explain how enzymes work'],
      '<p>The comparison follows "not a predator" and describes giving a visitor something it wants "in return for a service". {A}. The others misread the image.</p>'),
    it('lsat-rcd-18056', 5, 'weaken', 'Which one of the following, if true, would most weaken the inference that roosting bats explain the greater nitrogen intake of the bat-hosting plants?',
      ['The bat-hosting plants grew in soil that held much more nitrogen than the soil of the neighbouring insect-trapping plants.', 'Bats sleep in the jugs during the day.', 'Some neighbouring plants trap insects.', 'Bat droppings contain nitrogen.', 'The jugs of the bat-hosting plants are narrow.'],
      '<p>If the bat-hosting plants grew in richer soil, their greater intake could be due to the soil and not to the bats. {A}. {B}, {C} and {E} are already described, and {D} supports the inference rather than weakening it.</p>'),
  ],
};
})();

// ---- di-metric-system ----
export const di_metric_system = (() => {
// LSAT RC passage (social science and history, detail and inference): how the metric system spread. Original, written for fibub.
const it = rc('p2009');
return {
  group: 'p2009',
  passage: { title: 'Passage: one measure for everyone', passage: `<p>Before the late eighteenth century, a trader in France who bought cloth in one town and sold it in another could not be sure that the length he bought was the length he sold. Estimates of the number of different units in use run to hundreds of thousands, because the same name, whether for a length of cloth or a measure of grain, stood for different quantities in different districts. Lords and towns often guarded their local standards as a source of income and authority, charging fees to verify measures and sometimes changing them to their own advantage. Complaints about the confusion appear in the petitions gathered in 1789, on the eve of the Revolution.</p>
<p>The revolutionary government set out to replace the whole tangle with a single system based on nature and counted in tens. The unit of length, the metre, was defined as one ten-millionth of the distance from the pole to the equator along the meridian through Paris, and two astronomers spent years surveying the arc between Dunkirk and Barcelona in order to find it. Their measurements contained small errors, so that the metre adopted is a little shorter than its definition would give, but what served in practice was a metal bar kept in Paris. Mass was tied to the metre by defining the gram as the weight of a cube of water of fixed size.</p>
<p>Adoption was slow. People went on using the old units in markets for decades, and in 1812 the government itself allowed a return to traditional names for some measures in daily trade. The system became compulsory in France in 1840, under a law that penalised the use of the old units in commerce. Elsewhere the spread was gradual. Countries tended to adopt the metric system when they unified or modernised, and the push usually came from trade and from the needs of scientists and engineers, who valued units that scaled by factors of ten. An international treaty of 1875 set up a bureau to keep the standards, and the Paris bar was replaced by copies held by member states.</p>
<p>The English-speaking world held back. Britain legalised the system for trade in the nineteenth century but did not require it, and the United States did likewise, with the result that both kept customary units alongside metric ones for most purposes. The cost of dual practice is hard to measure but not trivial: engineers must convert between systems, and errors in conversion have caused expensive failures. Whether the cost would have been less had the countries changed earlier cannot be settled, since the benefit of any date of change depends on what else was happening.</p>` },
  items: [
    it('lsat-rcd-18057', 2, 'detail', 'According to the passage, there were so many units in use in France because',
      ['the same name often stood for different quantities in different districts', 'every trader invented a new unit each year', 'the metre was defined too many times', 'the government forbade all measures', 'cloth was sold only by weight'],
      '<p>The first paragraph says this directly. {A}. The others are not stated.</p>'),
    it('lsat-rcd-18058', 2, 'detail', 'According to the passage, what served in practice as the standard length after the survey was',
      ['a metal bar kept in Paris', 'the distance from Dunkirk to Barcelona', 'a cube of water', 'the 1812 decree', 'a copy held in every town'],
      '<p>The second paragraph says "what served in practice was a metal bar kept in Paris". {A}. {B} was the surveyed arc, {C} defines the gram, {D} is a decree about names, and {E} comes only after the treaty of 1875 (copies held by member states).</p>'),
    it('lsat-rcd-18059', 3, 'inference', 'The passage implies that the length of the metre as adopted',
      ['depends on the physical standard adopted and not on the surveyed fraction of the meridian', 'exactly equals one ten-millionth of the Paris meridian arc', 'was fixed by the treaty of 1875 to be shorter', 'varies between districts', 'was defined by the weight of water'],
      '<p>Because the survey had small errors, the adopted metre "is a little shorter than its definition would give", and the bar was what mattered. {A}. {B} contradicts this, and {C}, {D} and {E} are not supported.</p>'),
    it('lsat-rcd-18060', 3, 'inference', 'The passage suggests that lords and towns were reluctant to give up their local standards because',
      ['the standards were a source of income and authority for them', 'the standards were more accurate than the metre', 'the Revolution had ended', 'the standards were based on water', 'traders refused to pay any fees'],
      '<p>The first paragraph says lords and towns "guarded their local standards as a source of income and authority". {A}. The others are not suggested.</p>'),
    it('lsat-rcd-18061', 4, 'inference', 'The passage most strongly suggests that the French law of 1840',
      ['was needed because earlier decrees had not ended the use of old units in daily trade', 'was the first law to propose the metre', 'abolished the bureau of 1875', 'was passed before the Revolution', 'allowed a return to traditional names'],
      '<p>Adoption was slow and the government had even allowed traditional names in 1812, so a compulsory law with penalties came later. {A}. {B} is false (the system came from the Revolution), {C} and {D} are out of order, and {E} describes the 1812 step.</p>'),
    it('lsat-rcd-18062', 4, 'inference', 'It can be inferred from the passage that, outside France, countries that adopted the metric system did so mainly because',
      ['trade and the needs of scientists and engineers made a common decimal system useful', 'France invaded them', 'they wished to keep customary units', 'the treaty of 1875 forced every country to join', 'water was available everywhere'],
      '<p>The third paragraph says "the push usually came from trade and from the needs of scientists and engineers". {A}. {B} is not stated, {C} is the reverse, and {D} misreads the treaty, which set up a bureau to keep standards.</p>'),
    it('lsat-rcd-18063', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that countries outside France adopted the metric system mainly because of the needs of trade and science?',
      ['Records show that most such countries adopted the system by a ruler’s order, without consulting traders or scientists, in order to copy the prestige of France.', 'Scientists prefer units that scale by factors of ten.', 'Traders in several countries kept records of measures.', 'The metre was defined using the meridian.', 'Some countries unified in the nineteenth century.'],
      '<p>If rulers acted for prestige without consulting the groups named, the claimed push from trade and science is undermined. {A}. {B} supports the claim, and {C}, {D} and {E} do not bear on the reasons for adoption.</p>'),
  ],
};
})();

// ---- di-patent-bargain ----
export const di_patent_bargain = (() => {
// LSAT RC passage (law, detail and inference): the patent bargain. Original, written for fibub.
const it = rc('p2010');
return {
  group: 'p2010',
  passage: { title: 'Passage: a bargain with the public', passage: `<p>A patent is often described as a reward for an inventor, but it is better understood as a bargain with the public. The inventor receives the right to stop others from making, using or selling the invention for a fixed period, commonly twenty years from the date of filing. In return, the inventor must describe the invention in a published document so fully that a person skilled in the field could make it without further invention. When the period ends, anyone may use the invention, and the public holds a detailed description of it. The law presumes that the public gains more from this exchange than it would from a secret, since without the prospect of a monopoly an inventor would have a reason to keep the method hidden and, if it could be hidden, to profit from it indefinitely.</p>
<p>To be granted a patent, an invention must pass several tests. It must be new, which in most countries means that it has not been disclosed anywhere before the date of filing, even by the inventor. It must involve an inventive step, meaning that it would not have been obvious to a person of ordinary skill in the field. And it must be useful, or capable of industrial application. Examiners apply these tests by searching earlier documents, and an application that fails them may be amended or abandoned before any right is granted. Laws of nature, mathematical formulas and abstract ideas cannot themselves be patented, though a particular machine or process that applies them can be.</p>
<p>The duty of disclosure has practical effects. Patent documents can be searched, and engineers read them to learn what has been done, to avoid repeating work and to find ways of improving on it. Some countries publish an application eighteen months after filing, even if no patent has been granted, so that the public learns of the invention before the right begins. An inventor who is unsure that the invention can be protected may choose secrecy instead, as with a recipe or formula that cannot be worked out by examining the finished product. Secrecy has no time limit, but it gives no protection against a competitor who finds the method independently, and it ends as soon as the secret leaks.</p>
<p>The choice between the two routes depends on the nature of the invention. A device that can be understood by taking it apart gains little from secrecy. A process carried out inside a closed factory, whose product reveals nothing about how it was made, may be better protected by silence.</p>` },
  items: [
    it('lsat-rcd-18064', 2, 'detail', 'According to the passage, in return for the right to exclude others the inventor must',
      ['describe the invention in a published document so fully that a skilled person could make it', 'keep the method secret', 'give the invention to the government', 'sell it at a fixed price', 'file again every year'],
      '<p>The first paragraph states the duty of disclosure. {A}. The others are not stated, and {B} is the opposite of what the bargain requires.</p>'),
    it('lsat-rcd-18065', 2, 'detail', 'According to the passage, a patent commonly lasts',
      ['twenty years from the date of filing', 'for as long as the inventor keeps the secret', 'eighteen months', 'until a competitor finds the method', 'one year after the grant'],
      '<p>The first paragraph says "commonly twenty years from the date of filing". {A}. {B} and {D} describe secrecy, and {C} is the publication period in some countries.</p>'),
    it('lsat-rcd-18066', 3, 'inference', 'Which one of the following is the passage most likely to regard as patentable?',
      ['A new machine that applies a law of nature in an unobvious way', 'A law of nature itself', 'A mathematical formula by itself', 'An abstract idea by itself', 'A device already sold openly by someone else years earlier'],
      '<p>The passage says laws of nature, formulas and abstract ideas cannot be patented, "though a particular machine or process that applies them can be". {A}. {B}, {C} and {D} are excluded, and {E} fails the newness test.</p>'),
    it('lsat-rcd-18067', 3, 'inference', 'The passage most strongly suggests that an inventor of a mechanical device that any competitor could understand by taking it apart would probably',
      ['gain little from secrecy and so have reason to seek a patent', 'be protected by secrecy for ever', 'be unable to file an application', 'need no protection at all', 'be required to publish the factory layout'],
      '<p>The last paragraph says a device "that can be understood by taking it apart gains little from secrecy". The patent then offers the protection that secrecy cannot. {A}. The others are not suggested.</p>'),
    it('lsat-rcd-18068', 4, 'application', 'A designer shows a new kind of clasp at a public fair and files for a patent fourteen months later. Based on the passage, in most countries the application would',
      ['probably fail the test of newness, since the designer disclosed the clasp before the date of filing', 'succeed automatically because the designer is the inventor', 'be treated as a trade secret', 'be valid for only eighteen months', 'be rejected because clasps are abstract ideas'],
      '<p>The newness test means no disclosure before filing, "even by the inventor". {A}. {B} ignores that rule, {C} and {D} confuse other points, and {E} is wrong since a clasp is a device and not an abstract idea.</p>'),
    it('lsat-rcd-18069', 4, 'inference', 'It can be inferred from the passage that a process that cannot be worked out from its product',
      ['may be better protected by secrecy than by a patent, because secrecy lasts as long as the secret holds', 'can never be patented', 'must be published after eighteen months', 'is protected for exactly twenty years by secrecy', 'gives no benefit to the owner'],
      '<p>The passage says such a process "may be better protected by silence", and secrecy has no time limit while it holds. {A}. {B} is not said, {C} concerns applications, {D} misreads secrecy as time-limited, and {E} is not suggested.</p>'),
    it('lsat-rcd-18070', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the law’s presumption that without patents inventors would tend to keep their methods hidden?',
      ['In industries where patents are unavailable, firms keep most of their methods secret and very few are described in public documents.', 'Patents last twenty years.', 'Engineers read patent documents.', 'Some inventors work in factories.', 'Some countries publish applications at eighteen months.'],
      '<p>The presumption is that, absent the bargain, inventors would conceal their methods. Evidence from industries without patents showing mostly secret methods supports it. {A}. {B}, {C}, {D} and {E} describe how patents work and say nothing about behaviour without them.</p>'),
  ],
};
})();

// ---- di-puppet-theatre ----
export const di_puppet_theatre = (() => {
// LSAT RC passage (humanities, detail and inference): puppet theatre. Original, written for fibub.
const it = rc('p2108');
return {
  group: 'p2108',
  passage: { title: 'Passage: the actor made of cloth and wood', passage: `<p>Puppet theatre is among the oldest of the performing arts, and perhaps the most widely spread. Writers in ancient Greece mention small figures worked by strings, and similar figures appear in the early records of India and China. In China, flat figures cut from leather were held against a lit cloth screen so that audiences saw only their shadows. The forms are so varied, and so many peoples seem to have invented them independently, that no single origin is likely. What they share is the effect that makes puppetry strange and compelling: an audience that knows perfectly well that a figure is an object nonetheless follows its feelings as if it were a person.</p>
<p>The kind of puppet largely decides the kind of play. A glove puppet is worn on the hand of a performer who stands below the stage, and it is quick, noisy and at its best in short, boisterous scenes of the sort that fill a street corner. A rod puppet is carried above the performer’s head and moved by rods from below, and a marionette hangs from strings held from above. The marionette walks with an unearthly smoothness but needs a stage tall enough for the operator to stand over it, and a play for strings tends to be slower and more dignified than one for a fist. A shadow puppet has no depth at all and must tell its story by outline and movement, so that its makers have developed an elaborate language of profiles, cut-out patterns and light.</p>
<p>Puppets have often been allowed to say what actors could not. In several European cities authorities who watched actors closely paid little attention to the puppeteers of the fairground, and a hand puppet could insult a magistrate with an impunity that its human equivalent would not have enjoyed. The reason was partly contempt: puppets were thought to be harmless entertainment for children and for the poor. It was never complete protection, and there are records of puppeteers fined or driven out of towns, yet the common belief that a figure of cloth cannot be arrested gave the art a freedom it long retained.</p>
<p>The twentieth century brought a decline, as cinema and then television drew away the fairground audience, and a revival in which puppetry was recast as an art for adults. Some of the new work uses very large figures that need several people to move them, and the operators are plainly visible. In the Japanese form called bunraku, each large puppet is moved by three performers who stand in view, one of them with his face uncovered, while the others wear black. Spectators who see this for the first time are often surprised by how quickly they stop noticing the operators and attend only to the figure. The convention succeeds, it seems, because the audience agrees to ignore what it can see.</p>` },
  items: [
    it('lsat-rcd-19050', 2, 'detail', 'According to the passage, a marionette is moved by',
      ['strings held from above', 'rods held from below', 'a hand inside the figure', 'a light behind a screen', 'wheels on the stage floor'],
      '<p>The second paragraph says a marionette "hangs from strings held from above". {A}. {B} is the rod puppet, {C} the glove puppet, and {D} the shadow puppet.</p>'),
    it('lsat-rcd-19051', 2, 'detail', 'According to the passage, why did authorities in several European cities often pay little attention to fairground puppeteers?',
      ['Puppets were thought to be harmless entertainment for children and the poor.', 'Puppeteers were paid by the authorities.', 'Puppets were forbidden to speak.', 'Actors had been banned from the cities.', 'Fairground audiences were very small.'],
      '<p>The third paragraph gives "contempt" and the belief that puppets were harmless. {A}. The others are not stated.</p>'),
    it('lsat-rcd-19052', 3, 'inference', 'The passage most strongly suggests that a play that depends on quick, noisy, boisterous scenes would be best suited to',
      ['a glove puppet', 'a marionette', 'a shadow puppet', 'a very large puppet moved by three people', 'a puppet that never moves'],
      '<p>The passage says the glove puppet is "quick, noisy and at its best in short, boisterous scenes". {A}. The marionette is slower and more dignified, and the others are not described this way.</p>'),
    it('lsat-rcd-19053', 3, 'inference', 'It can be inferred from the passage that the author believes the origin of puppet theatre',
      ['is unlikely to lie in a single place or people', 'can be traced to one inventor in Greece', 'is certainly Chinese', 'is a matter of no interest', 'lies in the twentieth century'],
      '<p>The author says the forms are so varied and so widely invented that "no single origin is likely". {A}. {B} and {C} name one origin, and {D} and {E} are unsupported.</p>'),
    it('lsat-rcd-19054', 4, 'inference', 'The passage suggests which one of the following about the freedom that puppeteers long enjoyed?',
      ['It rested on a belief about puppets that did not always protect them in practice.', 'It was guaranteed by law in every city.', 'It was ended by the invention of marionettes.', 'It depended on the use of shadow screens.', 'It applied equally to actors.'],
      '<p>The belief that "a figure of cloth cannot be arrested" gave freedom, yet "it was never complete protection", since puppeteers were sometimes fined or driven out. {A}. {B} and {E} contradict the passage, and {C} and {D} are not stated.</p>'),
    it('lsat-rcd-19055', 4, 'inference', 'The passage suggests that the audience of a bunraku performance',
      ['comes to attend only to the puppet although the operators are in full view', 'cannot see the operators at all', 'sees only shadows', 'watches mainly the operator with an uncovered face throughout', 'is always uncomfortable with the operators’ presence'],
      '<p>The final paragraph says spectators "stop noticing the operators and attend only to the figure". {A}. {B} contradicts "in view", {C} describes shadow puppetry, {D} is the reverse of the description, and {E} contradicts the surprise at how soon they forget them.</p>'),
    it('lsat-rcd-19056', 5, 'application', 'Which one of the following situations is most analogous to the audience’s attitude toward puppeteers in a bunraku performance, as the passage describes it?',
      ['Viewers of a stage play ignore the lighting crew who change the scenery in sight of the audience and follow the story as if the crew were absent.', 'Visitors to a museum read every caption on every wall.', 'Radio listeners tune out when the news begins.', 'Readers of a novel check its facts against a history book.', 'Cinema-goers complain about the price of tickets.'],
      '<p>The convention is that the audience "agrees to ignore what it can see" and follows the story. Viewers who ignore visible stagehands do the same. {A}. The others involve reading, tuning out, checking facts or complaining, not agreeing to ignore what is visible.</p>'),
  ],
};
})();

// ---- di-feather-colour ----
export const di_feather_colour = (() => {
// LSAT RC passage (natural science, detail and inference): how feathers get their colours. Original, written for fibub.
const it = rc('p2109');
return {
  group: 'p2109',
  passage: { title: 'Passage: two ways to make a colour', passage: `<p>A bird’s feathers can owe their colours to two quite different things. The first is pigment, a chemical that absorbs some wavelengths of light and reflects the rest. Browns, blacks and many greys come from melanins, which birds make in their own bodies. Reds, oranges and many yellows come from carotenoids, which birds cannot make and must obtain from what they eat. The second source is structure. Here no pigment is responsible for the colour at all; instead, the feather contains arrangements of material so fine that they scatter light of particular wavelengths and send them back to the eye.</p>
<p>Blue is the clearest example. Almost no bird has a blue pigment, yet blue feathers are common. A feather of a blue jay, held up to a lamp so that the light passes through it, looks brown, and when it is ground to a powder it turns brown too. The blue appears only when light strikes the intact feather from the front. The barbs of such a feather hold a layer of tiny air pockets in a spongelike network of keratin, and the network scatters short wavelengths while the dark melanin beneath absorbs the rest, so the observer sees blue. Destroy the network and the colour disappears, since nothing in the feather was ever blue. The shimmering greens and purples on the neck of a hummingbird use a related trick. Thin layers of keratin and melanin are stacked like the pages of a book, and light reflected from successive layers reinforces some wavelengths and cancels others. Because the difference in path depends on the angle of view, the colour shifts as the bird or the observer moves.</p>
<p>The two methods differ in what they cost the bird. A pigment-based colour depends on supply. Flamingos are pink because of the carotenoids in the small animals and algae they eat, and captive birds fed a diet low in them fade to white. Because a bird cannot make carotenoids, a bright red plumage may tell a mate that its owner is a good forager. In experiments with a red-feathered finch, males that were fed less carotenoid grew duller feathers, and females tended to prefer the brighter males. A structural colour, in contrast, depends on how the feather is built as it grows and does not need a special food.</p>
<p>The methods also age differently. Carotenoid colours fade in museum collections within decades as light and air break the pigment down, and old specimens can look quite unlike the living bird. Structural blues and greens often last far longer, since the arrangement of the keratin does not decay in the way a pigment does, though abrasion in a bird’s life can wear a feather’s surface and dull the effect.</p>` },
  items: [
    it('lsat-rcd-19057', 2, 'detail', 'According to the passage, carotenoids are obtained by birds',
      ['from what they eat', 'by making them in their own bodies', 'from the keratin in their feathers', 'only by living in captivity', 'from the light they absorb'],
      '<p>The first paragraph says birds "cannot make" carotenoids and "must obtain" them from their food. {A}. {B} describes melanins, and the others are not stated.</p>'),
    it('lsat-rcd-19058', 2, 'detail', 'According to the passage, a blue jay feather turns brown when it is',
      ['held up to a lamp so that light passes through it, or ground to a powder', 'dipped in water', 'exposed to carotenoids', 'taken from a young bird only', 'viewed from the front in daylight'],
      '<p>The second paragraph describes both tests. {A}. {E} is the condition under which the feather looks blue.</p>'),
    it('lsat-rcd-19059', 3, 'inference', 'The passage suggests that the blue colour of a blue jay feather',
      ['depends on the physical structure of the feather and not on a blue pigment', 'comes from a blue pigment that dissolves in water', 'is produced by carotenoids in the bird’s diet', 'is the same colour as the powder obtained by grinding it', 'changes with the angle of view in the way a hummingbird’s does'],
      '<p>Destroying the structure removes the blue, so "nothing in the feather was ever blue". {A}. {B} and {C} contradict this, {D} contradicts the brown powder, and the passage ties angle-shifting to the hummingbird’s layered structure ({E}).</p>'),
    it('lsat-rcd-19060', 3, 'inference', 'It can be inferred from the passage that captive flamingos fed a diet very low in carotenoids',
      ['would lose their pink colour', 'would turn blue', 'would grow brighter feathers', 'would make carotenoids themselves', 'would show shifting colours'],
      '<p>Flamingos are pink because of carotenoids in their food, and captive birds fed a diet low in them "fade to white". {A}. {B} and {E} concern structure, {C} reverses the effect, and {D} contradicts the statement that birds cannot make carotenoids.</p>'),
    it('lsat-rcd-19061', 4, 'inference', 'The passage most strongly suggests that a museum specimen of a red bird, collected long ago, would be a poor guide to the living bird’s colour because',
      ['carotenoid colours fade as light and air break the pigment down', 'red birds have no pigment', 'structure never decays', 'museums remove carotenoids deliberately', 'red feathers contain no melanin'],
      '<p>The final paragraph says carotenoid colours fade in collections within decades. {A}. {B} contradicts the first paragraph, {C} is about structural colours and is not the reason, and {D} and {E} are not stated.</p>'),
    it('lsat-rcd-19062', 4, 'inference', 'Which one of the following can be most reasonably inferred about the finch experiment described in the passage?',
      ['It gave some support to the idea that bright carotenoid colour can signal good foraging.', 'It proved that structural colours are costly.', 'It showed that females prefer duller males.', 'It was done on birds with blue plumage.', 'It showed that carotenoids are made by the birds themselves.'],
      '<p>Males fed less carotenoid grew duller and females tended to prefer brighter males, which fits the idea that red signals foraging ability. "Support" is the right strength, since the passage says "tended". {A}. {B}, {C}, {D} and {E} contradict what is reported.</p>'),
    it('lsat-rcd-19063', 5, 'application', 'A researcher finds a feather that looks green from the front. When ground to a powder it still looks green, and when held up to a lamp it looks green. Based on the passage, the researcher should most reasonably conclude that the colour',
      ['probably comes mainly from a pigment, since it survives the tests that destroy structural colour', 'must come from air pockets in keratin', 'is certainly produced by stacked layers like a hummingbird’s', 'cannot come from a pigment', 'will change with the angle of view'],
      '<p>Structural colour disappears when the structure is destroyed or when light passes through, as with the blue jay. A colour that survives both tests is therefore likely pigment-based. {A}. {B} and {C} describe structures that the tests would destroy, {D} reverses the inference, and {E} is a property of layered structure.</p>'),
  ],
};
})();

// ---- di-postal-codes ----
export const di_postal_codes = (() => {
// LSAT RC passage (social science and history, detail and inference): postal codes. Original, written for fibub.
const it = rc('p2110');
return {
  group: 'p2110',
  passage: { title: 'Passage: a few characters that sort the mail', passage: `<p>For most of the history of the postal service, letters were sorted by people who knew the map. A clerk learned which towns lay on which route and which streets lay in which district, and the best clerks could send a letter correctly through a badly written address. Such knowledge took years to acquire and was easily lost when a clerk left. By the middle of the twentieth century the volume of mail had grown so far that the system strained, and postal administrations began to look to machines. A machine can read a short code far more reliably than a handwritten address, provided that every code has the same form, and so the postal code was born.</p>
<p>The designs differ from country to country. The United States introduced its five-digit ZIP code in 1963, in which each digit narrows the region, so that the first points to a broad area and the last to a particular delivery office. India’s six-digit PIN, brought in in 1972, works in much the same way, with its first digit naming a region. Britain and Canada chose mixtures of letters and digits. Such a code carries more information in fewer characters, because each position has many more possible values, and an arrangement that alternates letters with digits makes it harder to confuse one character with another. A full British postcode can single out a few addresses on one side of a street, whereas a basic ZIP code covers thousands of households.</p>
<p>The codes were not designed to describe people, but they have come to do so. Because neighbourhoods tend to be alike in income, age and way of life, the code of a person’s address serves as a handy guide to many things the postal service never meant it to measure. Retailers decide where to open shops by it, and insurers have set the price of cover by it. Critics point out that this can be unfair: a person who lives in a district with a poor record is charged more, or refused a service, whatever his own conduct. The fairness of such treatment is hotly argued, but it is clear that the use of codes for sorting has led, with no one’s intention, to their use for sorting people.</p>
<p>Adoption was not immediate. In the first years after the American code was introduced, only a fraction of letters carried it, despite a publicity campaign that included a cartoon mascot. Persuading households proved less effective than persuading businesses. The post office offered cheaper rates to large mailers who presorted their letters by code, and since such firms send most of the mail, their cooperation brought the codes into general use far faster than appeals to the public had done.</p>` },
  items: [
    it('lsat-rcd-19064', 2, 'detail', 'According to the passage, why did postal administrations turn to machines in the middle of the twentieth century?',
      ['The volume of mail had grown so far that sorting by clerks strained the system.', 'Clerks had refused to learn the map.', 'Handwriting had become more legible.', 'Letters had become shorter.', 'Cartoon mascots required them.'],
      '<p>The first paragraph says so. {A}. The others are not stated or contradict the passage.</p>'),
    it('lsat-rcd-19065', 2, 'detail', 'According to the passage, a machine can read a postal code reliably provided that',
      ['every code has the same form', 'every address is handwritten', 'the code has no digits', 'the code is longer than the address', 'the sender uses a cartoon mascot'],
      '<p>The first paragraph says "provided that every code has the same form". {A}. The others are not conditions the passage names.</p>'),
    it('lsat-rcd-19066', 3, 'inference', 'The passage suggests that, compared with a five-digit numeric code, a code that mixes letters and digits',
      ['can carry more information in fewer characters', 'must be longer to be reliable', 'is more likely to be confused by machines', 'cannot identify a street', 'was invented before the clerks’ system'],
      '<p>The second paragraph says each position of a mixed code has many more possible values, so it "carries more information in fewer characters". {A}. {B} and {C} reverse the points about reliability, and {D} and {E} are contradicted or unsupported.</p>'),
    it('lsat-rcd-19067', 3, 'inference', 'The passage suggests that the use of postal codes to set insurance prices has arisen because',
      ['the neighbourhood a person lives in tends to correlate with other things that insurers care about', 'the post office designed the codes for that purpose', 'insurers wish to sort mail by machine', 'codes are unique to every person', 'the codes are always accurate descriptions of people'],
      '<p>The third paragraph says that because neighbourhoods tend to be alike, the code serves as "a handy guide to many things". {A}. {B} contradicts "not designed to describe people", and {C}, {D} and {E} are not supported.</p>'),
    it('lsat-rcd-19068', 4, 'inference', 'The passage most strongly suggests that the cheaper rates offered to large mailers worked because',
      ['large firms send a big share of the mail, so their use of codes quickly made codes common', 'households refused to use the codes at any price', 'the cartoon mascot persuaded the firms', 'firms were forbidden to send mail without codes', 'the codes were useless to the post office'],
      '<p>The passage says such firms "send most of the mail" and their cooperation spread the codes faster than appeals to the public. {A}. {B} and {C} are not stated, {D} is not mentioned, and {E} contradicts the purpose of the codes.</p>'),
    it('lsat-rcd-19069', 4, 'inference', 'The author’s remark that the use of codes for sorting has led “with no one’s intention” to their use for sorting people suggests that the author believes',
      ['the second use was an unplanned consequence of the first and not the aim of the codes’ designers', 'the designers wished to treat people unfairly', 'the practice is clearly fair', 'the practice cannot be argued about', 'the codes should be abolished'],
      '<p>"No one’s intention" means the second use was not planned. The author also says the fairness is "hotly argued", so {C} and {D} are out. {A}. {B} contradicts the phrase, and {E} goes beyond the passage.</p>'),
    it('lsat-rcd-19070', 5, 'application', 'Which one of the following is most analogous to the way postal codes came to be used to price insurance, as described in the passage?',
      ['A library sorts books by the colour of their covers to save shelving time, and a bookshop later uses the same colour groups to guess which readers will buy them.', 'A city numbers its buses so that passengers can find them.', 'A bank prints its logo on every cheque.', 'A school sets its clocks forward in spring.', 'A farmer sorts apples by size to sell them at a market.'],
      '<p>The postal codes were made to sort mail and then used for a purpose their designers did not intend, namely describing people. The library’s colour groups, made for sorting books, are later used to guess about readers. {A}. The others do not involve a sorting device taken up for a different, unintended use.</p>'),
  ],
};
})();

// ---- di-tsunami-waves ----
export const di_tsunami_waves = (() => {
// LSAT RC passage (natural science, detail and inference): tsunami waves and warnings. Original, written for fibub.
const it = rc('p2208');
return {
  group: 'p2208',
  passage: { title: 'Passage: the wave that is hardly there', passage: `<p>A tsunami is not a tide. It is a series of waves set off when a large volume of water is suddenly displaced, most often by an earthquake that lifts or drops part of the sea floor. In the deep ocean such a wave is almost invisible. It may be less than a metre high, and the distance from one crest to the next can exceed a hundred kilometres, so a passing ship feels only a slow, gentle lift.</p>
<p>The speed of a wave of this kind depends on the depth of the water and not on its height. In an ocean four thousand metres deep, a tsunami travels at roughly seven hundred kilometres an hour, about the speed of a jet airliner. Where the water is forty metres deep, it slows to roughly seventy. As the wave approaches the shore, its front slows first while the part behind is still moving fast, so the water bunches up and the wave grows higher, in the way that a queue lengthens in height at a narrow door. A harmless swell can in this way become a surge several metres high. It often arrives not as a breaking wave but as a rapidly rising tide that keeps flooding for several minutes. The crests follow one another at intervals of ten minutes to an hour, and the first is not always the largest, so the danger may last for hours.</p>
<p>Warning systems rely on two kinds of instrument. Seismometers record an earthquake within minutes and give its position and size, but they cannot tell whether the sea floor moved up or down, and many large earthquakes produce no dangerous wave. A warning based on them alone is therefore a precaution. Pressure sensors anchored on the sea floor and connected to surface buoys detect the slight rise in the weight of water above them as a wave passes, and so confirm whether a tsunami exists. Warning centres issue an alert from the earthquake data and then cancel or confirm it when the sensors report. The system has a price: an evacuation is costly and not without risk, and a public that has been alarmed too often by waves that never came may be slow to move when a real one does.</p>
<p>Distance changes everything. A wave that crosses an ocean takes many hours to arrive, which is enough for a coast to be warned and cleared. An earthquake close to the shore sends its waves to land within minutes, before any official message can be sent. For people on such coasts the earthquake is itself the warning. Strong or long shaking, or a sudden withdrawal of the sea from the beach, is a signal to climb to high ground at once, without waiting for a siren or a text message.</p>` },
  items: [
    it('lsat-rcd-20050', 2, 'detail', 'According to the passage, the speed of a tsunami depends mainly on',
      ['the depth of the water', 'the height of the wave', 'the distance between crests', 'the colour of the sea', 'the number of ships nearby'],
      '<p>The second paragraph says the speed "depends on the depth of the water and not on its height". {A}. {B} is explicitly ruled out, and the others are not given as factors.</p>'),
    it('lsat-rcd-20051', 2, 'detail', 'According to the passage, pressure sensors on the sea floor are used to',
      ['confirm whether a tsunami is actually passing', 'record earthquakes within minutes', 'send waves to the shore', 'measure the depth of the ocean', 'detect ships'],
      '<p>The third paragraph says they detect the slight rise in the weight of water and "so confirm whether a tsunami exists". {A}. {B} is the seismometers’ task, and the others are not stated.</p>'),
    it('lsat-rcd-20052', 3, 'inference', 'The passage suggests that a tsunami that is half a metre high in the deep ocean',
      ['may be much higher when it reaches the shore', 'must stay half a metre high until it breaks', 'will be noticed by every ship', 'is faster in shallow water than in deep water', 'cannot cause any flooding'],
      '<p>The wave slows and bunches up near shore, so a "harmless swell" can become a surge of several metres. {A}. {B}, {C} and {E} contradict this, and {D} reverses the relation between depth and speed.</p>'),
    it('lsat-rcd-20053', 3, 'inference', 'The passage most strongly suggests that an alert issued only on the basis of an earthquake’s position and size',
      ['may sometimes prove unnecessary', 'will always be correct', 'confirms that a tsunami exists', 'comes later than the pressure-sensor report', 'is never issued by warning centres'],
      '<p>The passage says seismometers cannot tell whether the sea floor moved up or down and that many large earthquakes produce no dangerous wave, so such a warning is "a precaution". {A}. {B} and {C} contradict this, {D} reverses the order, and {E} contradicts the description of the centres.</p>'),
    it('lsat-rcd-20054', 4, 'inference', 'The passage most strongly suggests that a coastal town near the centre of a large undersea earthquake',
      ['may be struck before an official warning can reach it', 'will always receive a warning many hours ahead', 'is safe if it waits for a siren', 'will be hit by a wave that is lower than a distant town’s', 'has no need to watch the sea'],
      '<p>The final paragraph says that waves from a close earthquake reach land "before any official message can be sent". {A}. {B} describes distant coasts, {C} is the advice the passage rejects, and {D} and {E} are not supported.</p>'),
    it('lsat-rcd-20055', 4, 'application', 'A person standing on a beach feels strong shaking that lasts for more than a minute, and then sees the sea draw back far from the shore. Based on the passage, the most sensible action is to',
      ['climb to high ground at once without waiting for an official message', 'walk out onto the sand to collect shells', 'wait for the first wave to pass and then go home', 'stay on the beach until the siren sounds', 'move to the shore to measure the depth of the water'],
      '<p>The final paragraph names strong or long shaking and a sudden withdrawal of the sea as signals to go to high ground at once. {A}. {B} is dangerous, {C} ignores that the first wave may not be the largest, {D} contradicts the advice not to wait, and {E} is pointless.</p>'),
    it('lsat-rcd-20056', 5, 'application', 'Which one of the following is most analogous to the way a tsunami grows as it approaches the shore, as the passage describes it?',
      ['A crowd walking quickly along a wide street slows at the front as it reaches a narrow door, and those behind arrive faster, so the people bunch together and the crowd becomes deeper.', 'A radio signal grows weaker as it travels farther from the transmitter.', 'A ball that is dropped from a window bounces lower each time.', 'A candle that is lit in a room slowly becomes shorter.', 'A river that is wide at its mouth is narrow at its source.'],
      '<p>In the passage the front of the wave slows while the part behind is still moving fast, so the water bunches up and grows taller, "in the way that a queue lengthens in height at a narrow door". The crowd at the door shows the same pattern. {A}. The others involve fading, bouncing, burning or river shape, not bunching because the front slows first.</p>'),
  ],
};
})();

// ---- di-sundials ----
export const di_sundials = (() => {
// LSAT RC passage (history of science, detail and inference): sundials. Original, written for fibub.
const it = rc('p2209');
return {
  group: 'p2209',
  passage: { title: 'Passage: telling the time by a shadow', passage: `<p>A sundial tells the time by the shadow of a rod or blade, called the gnomon, which falls on a surface marked with the hours. The simplest dial is an upright stick: its shadow is longest at morning and evening, shortest at noon, and swings across the ground between. Such a dial is crude because the sun does not follow the same path across the sky throughout the year. At the same hour the shadow of an upright stick is long in winter and short in summer, so the marks that were right in one season are wrong in the next. A better dial tilts its gnomon so that it points at the celestial pole, which means that it lies parallel to the axis on which the Earth turns. The shadow then sweeps around the dial at a steady fifteen degrees an hour in every season, and the hour lines can be spaced evenly. The angle of the gnomon must equal the latitude of the place, and a dial built for one town will therefore mislead anyone who carries it far to the north or south.</p>
<p>Peoples of the ancient Mediterranean did not reckon the hour as we do. They divided the daylight, from sunrise to sunset, into twelve equal parts, whatever the season. An hour in summer was therefore much longer than an hour in winter, and the dials of the time carry curved lines to suit the variation. Hours of fixed length, the same all year round, came into general use only with mechanical clocks, and they are the hours that a tilted gnomon measures most easily.</p>
<p>Even a perfectly made dial will sometimes disagree with a good clock. The dial shows apparent solar time, which follows the sun itself. A clock runs at an even rate, but the true solar day varies in length through the year, because the Earth’s orbit is not a circle and its axis is tilted. The difference accumulates until the sundial is as much as sixteen minutes ahead of the clock in early November and fourteen minutes behind it in February. Many dials carry a small table or a curve to correct it. A dial also keeps the time of its own place, and since the sun reaches the noon position four minutes later for each degree of longitude that one moves west, two towns that lie a few degrees apart would never have shown the same hour.</p>
<p>One might suppose that the clock made the sundial obsolete. In fact the early mechanical clocks were poor timekeepers, gaining or losing many minutes in a day, and the sundial stood beside them as the standard against which they were checked and reset. For some centuries the dial taught the clock to keep time. Only when clocks became reliable did the sundial slip from instrument to ornament.</p>` },
  items: [
    it('lsat-rcd-20057', 2, 'detail', 'According to the passage, the gnomon of an accurate sundial of the tilted kind is set at an angle equal to',
      ['the latitude of the place', 'the longitude of the place', 'fifteen degrees', 'the length of the day', 'the angle of the sun at noon in winter'],
      '<p>The first paragraph says "the angle of the gnomon must equal the latitude of the place". {A}. {B} concerns the correction in the third paragraph, and the others are not stated for the gnomon.</p>'),
    it('lsat-rcd-20058', 2, 'detail', 'According to the passage, the hour of the ancient Mediterranean peoples was',
      ['one twelfth of the daylight, and so longer in summer than in winter', 'the same length in every season', 'one twenty-fourth of a full day', 'measured only by mechanical clocks', 'shorter in summer than in winter'],
      '<p>The second paragraph says so. {A}. {B} describes the fixed hour of later times, {C} and {D} are not stated, and {E} reverses the point.</p>'),
    it('lsat-rcd-20059', 3, 'inference', 'The passage suggests that an upright stick is a poor dial because',
      ['the sun’s path across the sky changes through the year, so its shadow at a given hour changes too', 'it casts no shadow at noon', 'it is always parallel to the Earth’s axis', 'it works only in the ancient Mediterranean', 'its shadow always moves fifteen degrees an hour'],
      '<p>The first paragraph says the same hour gives a long shadow in winter and a short one in summer. {A}. {B} contradicts the shortest shadow at noon, {C} and {E} describe the tilted gnomon, and {D} is not stated.</p>'),
    it('lsat-rcd-20060', 3, 'inference', 'The passage most strongly suggests that a dial accurately made for a town in a southern country and taken to a far northern town, with no change to its gnomon,',
      ['would give misleading readings', 'would give exactly the right time', 'would never cast a shadow', 'would show the clock time of the southern town', 'would run fifteen minutes fast all year'],
      '<p>The angle must equal the latitude, so a dial built for one town "will mislead anyone who carries it far to the north or south". {A}. {B} contradicts this, {C} is absurd, and {D} and {E} are not suggested.</p>'),
    it('lsat-rcd-20061', 4, 'inference', 'The passage most strongly suggests that a dial in a town 5 degrees of longitude west of another, both dials being correct for their own places, would show noon',
      ['about twenty minutes later than the other dial', 'at the same moment as the other dial', 'about twenty minutes earlier than the other dial', 'about five minutes later than the other dial', 'sixteen minutes earlier than the other dial'],
      '<p>The sun reaches the noon position four minutes later for each degree of longitude west, and five degrees gives twenty minutes. {A}. {B} ignores longitude, {C} reverses the direction, {D} uses the wrong rate, and {E} confuses the sixteen-minute difference from the clock.</p>'),
    it('lsat-rcd-20062', 4, 'inference', 'The passage suggests that the sundial continued to be used for some centuries after the invention of mechanical clocks mainly because',
      ['early clocks were unreliable and needed to be checked against the sun', 'sundials were cheaper than clocks in every case', 'clocks could not show the hour', 'sundials were more fashionable', 'clocks were not allowed in towns'],
      '<p>The last paragraph says the early clocks gained or lost many minutes and the dial was the standard against which they were checked. {A}. The others are not stated.</p>'),
    it('lsat-rcd-20063', 5, 'application', 'Which one of the following situations is most analogous to the relationship between early mechanical clocks and sundials, as the passage describes it?',
      ['A hiker whose new compass tends to wander checks it against a landmark known to lie due north, and stops checking once the compass proves steady.', 'A cook uses a timer because a recipe has many steps.', 'A traveller keeps a map as a souvenir of a trip.', 'A teacher replaces a blackboard with a screen the day it is delivered.', 'A runner trains on a track that is 400 metres long.'],
      '<p>The dial was the standard used to check and reset the unreliable clock, until clocks became reliable. The compass checked against a known landmark, and later trusted, has the same shape. {A}. The others involve no instrument that is checked against an older standard until it proves reliable.</p>'),
  ],
};
})();

// ---- di-mediation ----
export const di_mediation = (() => {
// LSAT RC passage (law, detail and inference): mediation. Original, written for fibub.
const it = rc('p2210');
return {
  group: 'p2210',
  passage: { title: 'Passage: a third person at the table', passage: `<p>Mediation is a way of settling a dispute in which a neutral person helps the parties reach an agreement of their own. The mediator is not a judge. He does not hear evidence in order to decide who is right, and he has no power to impose a result. Instead he meets the parties together and often separately, carries proposals between them, tests how firmly each holds a position and suggests terms that both might accept. If the parties reach a settlement, it is theirs, and it is usually written down and binds them as a contract does. If they do not, they are free to go to court.</p>
<p>Supporters point to several advantages. Mediation is usually faster and cheaper than a trial, and the discussion is private, whereas a trial is held in public. A court can generally order only the payment of money or the doing of a specific act, while a mediated agreement can include anything the parties will accept: an apology, a changed timetable, a promise to continue working together. That flexibility matters in disputes between people who must go on dealing with each other, such as neighbours or business partners. Statements made in the course of mediation are normally "without prejudice", which means that they cannot be quoted in court if the talks fail. Parties can therefore admit weaknesses and float ideas without fear of being held to them.</p>
<p>In a growing number of places courts now require parties to try mediation before a trial, or penalise a party who has refused without good reason. Critics object that a process whose strength is that it is voluntary loses something when it is required. A party who has been sent against his will may only go through the motions, and when the effort fails the case is delayed and the bill is higher. There is a graver worry where one side is much stronger than the other, as when an employer faces a worker or a person who has been abused faces the abuser. Pressure to settle may then cost the weaker party rights that a court would have protected. Defenders reply that the requirement is only to attend a session, not to agree, that either party may walk away, and that many cases settle even though the parties came reluctantly. Mediation also produces no public ruling, so a dispute whose answer would guide others does not add to the law.</p>
<p>A fair conclusion is that mediation suits disputes in which the parties must keep dealing with one another and are roughly equal in bargaining strength, and suits them best when the aim is a practical arrangement. It is less suited to disputes in which one side needs the court’s protection or in which a public decision on a point of principle is needed.</p>` },
  items: [
    it('lsat-rcd-20064', 2, 'detail', 'According to the passage, a mediator differs from a judge in that a mediator',
      ['has no power to impose a result', 'always decides who is right', 'holds hearings in public', 'writes the law', 'must be a lawyer'],
      '<p>The first paragraph says "he has no power to impose a result". {A}. {B} describes the judge, and the others are not stated.</p>'),
    it('lsat-rcd-20065', 2, 'detail', 'According to the passage, statements made in mediation that are “without prejudice”',
      ['cannot be quoted in court if the talks fail', 'must be repeated in court', 'are heard by the public', 'bind the parties like a verdict', 'are made only to a judge'],
      '<p>The second paragraph says so. {A}. The others contradict the passage.</p>'),
    it('lsat-rcd-20066', 3, 'inference', 'The passage suggests that the “without prejudice” rule is valuable because it',
      ['lets parties admit weaknesses and float ideas without fear of being held to them in court', 'ensures that every dispute is settled', 'prevents mediators from meeting parties separately', 'makes mediation slower than a trial', 'allows judges to decide the case in advance'],
      '<p>The passage says so in its last sentence of the second paragraph. {A}. {B} is not claimed, and {C}, {D} and {E} are contradicted or unsupported.</p>'),
    it('lsat-rcd-20067', 3, 'inference', 'The passage most strongly suggests that a mediated agreement could include something that a court could not usually order, such as',
      ['an apology', 'the payment of a sum of money', 'the doing of a specific act', 'a ruling that binds all later cases', 'a public hearing'],
      '<p>The second paragraph says a court can generally order only money or a specific act, while a mediated agreement can include an apology or a changed timetable. {A}. {B} and {C} are what a court can order, and {D} and {E} are features of court proceedings.</p>'),
    it('lsat-rcd-20068', 4, 'inference', 'The passage suggests that when courts require parties to attend a mediation session, a party',
      ['may attend and still refuse to agree to any settlement', 'is forced to accept the mediator’s decision', 'loses the right to go to court in every case', 'must confess to the other side', 'cannot bring a lawyer'],
      '<p>Defenders reply that the requirement is "only to attend a session, not to agree" and that either party may walk away. {A}. {B} contradicts the mediator’s lack of power, and {C}, {D} and {E} are not stated.</p>'),
    it('lsat-rcd-20069', 4, 'application', 'Which one of the following disputes would the passage suggest is best suited to mediation?',
      ['Two shopkeepers who share a wall and will remain neighbours disagree about noise and opening hours.', 'A worker claims that a large employer has abused her and wants her rights protected by a court.', 'A person wants a court to declare a principle that will guide all later cases.', 'A tenant wants a public ruling that a landlord’s practice is unlawful for every building he owns.', 'A party refuses to speak to the other and wants a ruling in his favour only.'],
      '<p>The conclusion says mediation suits parties who must keep dealing with each other, roughly equal in strength, seeking a practical arrangement. {A}. {B} involves unequal strength and need of protection, {C} and {D} need a public decision, and {E} shows no wish for an arrangement.</p>'),
    it('lsat-rcd-20070', 5, 'application', 'The critics’ graver worry about pressure to settle, as the passage describes it, would apply least to which one of the following disputes?',
      ['Two small firms of about the same size disagree over a late delivery and wish to go on trading.', 'A worker disagrees with a large employer over her dismissal.', 'A person who says he has been abused faces the person accused.', 'A tenant with no lawyer disputes a deposit with a wealthy landlord who has a team of lawyers.', 'A shopper with no money to go to court faces a company that can afford a long case.'],
      '<p>The worry arises "where one side is much stronger than the other". The two small firms are about equal, so the worry applies least. {A}. {B} and {C} are the passage’s own examples of unequal strength, and {D} and {E} describe parties whose strength is plainly unequal.</p>'),
  ],
};
})();

// ---- di-moonlight-behaviour ----
export const di_moonlight_behaviour = (() => {
// LSAT RC passage (natural science, detail and inference): animals and the phases of the moon. Original, written for fibub.
const it = rc('p2309');
return {
  group: 'p2309',
  passage: { title: 'Passage: animals and the moon', passage: `<p>On a night with a full moon, the light on open ground is roughly a thousand times brighter than on a night with no moon, and a surprising number of animals change their behaviour accordingly. Small desert rodents offer the clearest case. In the open, they are exposed to owls and other hunters that find prey by sight, and field studies in several deserts have found that the rodents spend less time away from cover, and visit fewer feeding sites, when the moon is bright. Some reduce their foraging by half. The effect is weaker where shrubs are thick, because the rodents can then reach food without leaving the shade. It is also weaker in the days of the lunar month when the moon rises late, and the first part of the night is dark.</p>
<p>Not every animal is afraid of moonlight. Some hunters profit from it. A bat that feeds on insects may find it easier to catch moths in brighter conditions, and some owls hunt more on moonlit nights, though others change little. The pattern among large predators is less clear. Lions in one African reserve were found to attack more people on nights that were dark than on nights near the full moon, and the explanation offered was that the cats prefer to hunt when their prey cannot see them coming. That result has not been seen for every species, and the careful conclusion is that the moon alters the odds for hunters and hunted, but not always in the same direction.</p>
<p>Elsewhere the moon serves as a clock and a compass. Many corals on reefs release eggs and sperm into the water on a few nights each year, a few days after a full moon, and the sudden clouds of spawn are so large that they can be seen from the air. The timing helps by synchronising thousands of animals, so that eggs are more likely to meet sperm, and by placing the release at the period of the month when the tides are weak, which lets the spawn gather before it is swept away. Dung beetles, which roll balls of dung in straight lines away from competitors, have been shown to keep a straight course by the faint, regular pattern of polarised light in the moonlit sky, and they wander in circles when the light is blocked.</p>
<p>Whether the moon affects human behaviour is a different question, and most careful studies of hospital admissions and sleep find at most small effects. The evidence from animals does not carry over, because it describes particular creatures facing particular risks. Where the moon matters, it matters because of what an animal must see, avoid or time.</p>` },
  items: [
    it('lsat-rcd-21057', 2, 'detail', 'According to the passage, small desert rodents on bright moonlit nights tend to',
      ['spend less time away from cover', 'forage more in open ground', 'hunt owls', 'sleep for the whole month', 'move to thick shrubs permanently'],
      '<p>The first paragraph says they "spend less time away from cover, and visit fewer feeding sites, when the moon is bright". {A}. The other options are not stated.</p>'),
    it('lsat-rcd-21058', 2, 'detail', 'According to the passage, corals benefit from spawning a few days after a full moon partly because',
      ['the tides are weak, which lets the spawn gather before it is swept away', 'moonlight feeds the eggs', 'predators cannot see the spawn', 'the water is warmer at that time of month', 'the corals are asleep'],
      '<p>The third paragraph says the timing places the release "at the period of the month when the tides are weak, which lets the spawn gather before it is swept away". {A}. The others are not given.</p>'),
    it('lsat-rcd-21059', 3, 'inference', 'The passage suggests that the effect of bright moonlight on the foraging of desert rodents',
      ['is likely to be smaller in places where thick shrubs give them cover', 'is larger where there are thick shrubs', 'is the same in all deserts', 'depends on the colour of the moon', 'is caused by the hunger of owls'],
      '<p>The passage says "The effect is weaker where shrubs are thick". {A}. {B} is the reverse, and the others are not supported.</p>'),
    it('lsat-rcd-21060', 3, 'inference', 'The passage most strongly suggests which one of the following about the moon’s effect on predators and prey?',
      ['It can change the odds for each, but the direction of the change is not the same in every species.', 'It always helps predators.', 'It always helps prey.', 'It has no effect on any animal.', 'It affects only animals that live in deserts.'],
      '<p>The second paragraph concludes that "the moon alters the odds for hunters and hunted, but not always in the same direction". {A}. The others contradict this.</p>'),
    it('lsat-rcd-21061', 4, 'inference', 'The passage most strongly suggests that the researchers who studied the lions would explain the higher number of attacks on dark nights by saying that',
      ['the lions find it easier to approach unseen when there is little light', 'the lions can see better in the dark than they can in daylight', 'people cannot see lions in moonlight', 'the lions prefer to attack on the night of the full moon', 'the moon makes the lions less hungry'],
      '<p>The passage says "the cats prefer to hunt when their prey cannot see them coming". {A}. {D} is the opposite of the finding. The others are not given as the explanation.</p>'),
    it('lsat-rcd-21062', 4, 'application', 'A researcher traps rodents in a desert and finds that on nights with a bright moon they come out of cover almost as often as on dark nights. Which one of the following, if true, would best explain this result in a way consistent with the passage?',
      ['The site is covered by dense shrubs that let the rodents reach food without leaving shade.', 'The traps were baited with a food that rodents of this kind do not eat.', 'The moon was behind a cloud throughout the whole study, so it was dark on all the nights.', 'Rodents cannot see in moonlight.', 'The rodents are fed by the researcher at the trap each night.'],
      '<p>The passage says the effect is weaker "where shrubs are thick, because the rodents can then reach food without leaving the shade". {A}. {B} would not make rodents come out in the light, since they would simply not enter the traps; {C} contradicts the observation of bright nights; {D} and {E} are not suggested by the passage.</p>'),
    it('lsat-rcd-21063', 5, 'inference', 'The final paragraph most strongly suggests that the author would regard an argument that human behaviour must be affected by the moon because animal behaviour is as',
      ['weak, because the animal evidence concerns particular creatures facing particular risks', 'sound, because all animals respond in the same way', 'proof that hospital studies are wrong', 'strong, because of the dung beetles', 'irrelevant to anything on Earth'],
      '<p>The author says "The evidence from animals does not carry over, because it describes particular creatures facing particular risks." {A}. {B} contradicts the passage’s account of varied responses; {C} and {D} are not claimed.</p>'),
  ],
};
})();

// ---- di-service-of-process ----
export const di_service_of_process = (() => {
// LSAT RC passage (law, detail and inference): telling a defendant that a case has begun. Original, written for fibub.
const it = rc('p2310');
return {
  group: 'p2310',
  passage: { title: 'Passage: telling the defendant', passage: `<p>A court cannot fairly decide a case against someone who does not know that it exists. For this reason, legal systems that follow the common-law tradition require that a person who is sued be given formal notice of the claim and a chance to reply before any judgment is entered. The formal act of giving this notice is called service of process. In its oldest form it required an official, or a hired agent, to hand the papers to the defendant in person, and the rule survives in many places for the commonest cases, since a person who has been handed a bundle of papers can hardly say that he was never told.</p>
<p>Personal delivery has an obvious weakness, which is that a defendant who wishes to avoid it may refuse to answer the door, change addresses or have colleagues say that he is away. Courts have therefore allowed other methods that are meant to give the same notice. Papers may be left with an adult who lives in the defendant’s home, or fastened to the door and also sent by post. The test is not whether the defendant actually saw the papers, a thing that is often impossible to show, but whether the method chosen was reasonably likely to reach him. If it was, the defendant who ignores a notice, or is careless with his post, has no complaint.</p>
<p>The most difficult cases are those in which the defendant’s whereabouts are not known. Courts used to allow notice by a published advertisement in a newspaper, on the theory that something was better than nothing. That theory has lost ground. Few people read the legal notices in a newspaper, and the notice was seldom seen by the person who most needed it. Some courts now require the party who brings the claim to show that a serious search was made, and permit other methods that have a better chance of success, such as a message to the defendant’s known email address or to an account on a social network that he is known to use. In a few reported cases, a message to an account has been accepted after the defendant was shown to have used it in the past week.</p>
<p>Whatever method is used, a judgment entered without proper notice is vulnerable. The defendant may later ask the court to set it aside, and the court is likely to do so if the claim was never properly served and the defendant has an arguable defence. The rule thus protects the person sued, but it also protects the party who wins: a judgment that is secure against later attack is worth far more than one that might be undone.</p>` },
  items: [
    it('lsat-rcd-21064', 2, 'detail', 'According to the passage, the oldest form of service of process required',
      ['an official or hired agent to hand the papers to the defendant in person', 'a notice in a newspaper', 'a message to an email address', 'a letter from the judge', 'the defendant to attend court'],
      '<p>The first paragraph says it "required an official, or a hired agent, to hand the papers to the defendant in person". {A}. The others are later methods or not stated.</p>'),
    it('lsat-rcd-21065', 2, 'detail', 'According to the passage, the test for whether a method of service other than personal delivery is acceptable is whether the method',
      ['was reasonably likely to reach the defendant', 'was the cheapest available', 'was used in the oldest cases', 'was approved by the newspaper', 'was also used by the plaintiff'],
      '<p>The second paragraph says "The test is ... whether the method chosen was reasonably likely to reach him". {A}.</p>'),
    it('lsat-rcd-21066', 3, 'inference', 'The passage suggests that a defendant who ignores a notice that was left with an adult living in his home',
      ['probably cannot complain that he was not told, if the method was reasonably likely to reach him', 'is always entitled to have the judgment set aside', 'must be arrested', 'cannot have been served', 'will win the case'],
      '<p>The second paragraph says that if the method was reasonably likely to reach him, "the defendant who ignores a notice ... has no complaint". {A}. The other options contradict this.</p>'),
    it('lsat-rcd-21067', 3, 'inference', 'The passage suggests that courts have moved away from notice by newspaper advertisement because',
      ['few people read the legal notices, so the person who most needed to know seldom saw it', 'newspapers have become more expensive', 'the defendants were always found', 'advertisements are against the law', 'judges dislike newspapers'],
      '<p>The third paragraph says "Few people read the legal notices ... the notice was seldom seen by the person who most needed it". {A}. The others are not stated.</p>'),
    it('lsat-rcd-21068', 4, 'inference', 'The passage most strongly suggests that a court deciding whether to allow a message to a social network account as service would be most influenced by',
      ['whether the defendant was shown to have used the account recently', 'how many followers the plaintiff has', 'whether the account has a picture', 'the length of the message', 'whether the plaintiff likes the social network'],
      '<p>The passage says a message to an account was accepted "after the defendant was shown to have used it in the past week", which bears on whether it was reasonably likely to reach him. {A}. The others have no bearing on that.</p>'),
    it('lsat-rcd-21069', 4, 'application', 'A plaintiff leaves the papers with an adult at a defendant’s home, but it is later shown that the defendant had moved out a year earlier and the adult was a stranger to him. Based on the passage, which one of the following is most likely true?',
      ['The defendant, if a judgment is entered against him, could probably ask for it to be set aside, since the method was not reasonably likely to reach him.', 'The judgment is certain to be upheld because papers were delivered.', 'The defendant must be punished for moving.', 'The plaintiff may serve anyone in the building and need not search for the defendant.', 'Service is valid whenever an adult is present.'],
      '<p>The method works only where it is "reasonably likely to reach him"; leaving papers at a former home with a stranger is not. A judgment entered without proper notice is vulnerable. {A}. {B}, {D} and {E} ignore the test; {C} is not mentioned.</p>'),
    it('lsat-rcd-21070', 5, 'inference', 'The last paragraph most strongly suggests that the rule about proper notice',
      ['serves the interest of a winning plaintiff as well as that of the defendant, since a secure judgment is worth more', 'harms plaintiffs in every case', 'benefits only defendants', 'has no effect on the value of a judgment', 'applies only to criminal trials'],
      '<p>The paragraph says the rule "also protects the party who wins: a judgment that is secure against later attack is worth far more". {A}. The other options contradict it.</p>'),
  ],
};
})();

// ---- di-dropped-wallets ----
export const di_dropped_wallets = (() => {
// LSAT RC passage (social science, detail and inference): what returned wallets show about honesty. Original, written for fibub.
const it = rc('p2408');
return {
  group: 'p2408',
  passage: { title: 'Passage: honesty and the dropped wallet', passage: `<p>How honest are strangers? Surveys cannot answer, since people asked about their own honesty are inclined to flatter themselves, and laboratory games, in which students divide small sums, may say little about what people do when no one is watching in a real street. A method that avoids both problems is the field experiment with a lost object. Researchers leave wallets, each with a card bearing a contact address, in shops, offices and public buildings, and then wait to see how many are returned. No one is asked to do anything; the participants do not know that they are in a study, and what they do is what they would have done anyway.</p>
<p>The first results surprised many economists. Standard models of rational self-interest predict that a person who finds a wallet containing money will keep the money and perhaps throw the rest away, since returning it costs time and brings no reward. A wallet that holds a lot of money should be even less likely to come back than one that holds a little. Yet in studies carried out in many countries, the opposite was found: wallets holding larger sums were, on the whole, returned more often than empty ones or those with a small sum. The researchers suggested that finders consider themselves as people who do not steal, and that the discomfort of seeing oneself as a thief grows with the size of the theft.</p>
<p>The result needs to be read carefully. It is a comparison between wallets, not a measure of how honest people are in general: the finders were those who happened to come across a wallet in a public place and who dealt with the staff at the counter, and a person who walks past a dropped wallet in a street was never counted. In some places, the person who received the wallet was an employee whose job included handling lost property, and a return by such a person may reflect a duty rather than a choice. The researchers tried to allow for this by recording whether the finder had a role of that kind, and the pattern persisted among those who did not.</p>
<p>Nor do the experiments show that honesty is the same everywhere. Return rates differed between countries, and the differences did not line up neatly with wealth. What they do show is that a simple self-interest model fails to predict how many people behave when a wallet is placed in their hands, and that the failure goes in the same direction in very different settings. That is a modest finding, but a useful one for anyone who designs systems that rely on strangers’ cooperation.</p>` },
  items: [
    it('lsat-rcd-22001', 2, 'detail', 'According to the passage, why are surveys a poor way to measure honesty?',
      ['People asked about their own honesty tend to flatter themselves.', 'Surveys are too expensive.', 'Nobody answers surveys.', 'Surveys cannot ask about wallets.', 'Surveys measure only wealth.'],
      '<p>The first paragraph says "people asked about their own honesty are inclined to flatter themselves". {A}.</p>'),
    it('lsat-rcd-22002', 2, 'detail', 'According to the passage, the researchers placed a card with a contact address in each wallet so that',
      ['the finder could return it and the researchers could count the returns', 'the finder would know that it was a study', 'the owner’s money would be kept', 'the wallet could be sold', 'the staff would be paid'],
      '<p>The wallets carried a card with a contact address, and the researchers "wait to see how many are returned"; participants were unaware of the study, so {B} is wrong. {A}.</p>'),
    it('lsat-rcd-22003', 3, 'detail', 'According to the second paragraph, standard models of self-interest predict that',
      ['a wallet with a lot of money is less likely to be returned than one with little', 'a wallet with a lot of money is more likely to be returned', 'no wallet will ever be found', 'finders will always call the police', 'wallets with cards are never kept'],
      '<p>The paragraph says "A wallet that holds a lot of money should be even less likely to come back than one that holds a little". {A}. {B} is what was found.</p>'),
    it('lsat-rcd-22004', 3, 'inference', 'The passage most strongly supports which one of the following about the researchers’ explanation of the finding that larger sums were returned more often?',
      ['It rests on the idea that finders dislike seeing themselves as thieves, and it is offered as a suggestion rather than established fact.', 'It is proved beyond doubt.', 'It rests on the idea that finders cannot count money.', 'It was rejected by all the researchers.', 'It applies only to wallets with no card.'],
      '<p>The researchers "suggested" that finders consider themselves as people who do not steal. {A}. The passage never says the explanation was proved ({B}).</p>'),
    it('lsat-rcd-22005', 4, 'inference', 'The passage most strongly suggests that the researchers recorded whether the finder had a role involving lost property because',
      ['a return by such a person might reflect a duty and so would not show the person’s own honesty', 'such people never return wallets', 'the wallets were all handed in at counters', 'they wanted to pay the staff', 'the country had no laws on lost property'],
      '<p>The third paragraph says "a return by such a person may reflect a duty rather than a choice" and that the researchers allowed for this. {A}. {B} is not claimed.</p>'),
    it('lsat-rcd-22006', 4, 'inference', 'Which one of the following is most strongly supported by the last paragraph?',
      ['Return rates varied between countries without simply following national wealth.', 'Honesty is identical in all countries.', 'Wealthier countries always returned more wallets.', 'Self-interest models predict behaviour well.', 'The experiments tested only one country.'],
      '<p>The paragraph says "Return rates differed between countries, and the differences did not line up neatly with wealth". {A}. {B} and {C} contradict this.</p>'),
    it('lsat-rcd-22007', 5, 'application', 'Suppose that in a further study the researchers left wallets at the doors of buildings in which all passers-by were employees whose duty was to hand in lost property, and found a high return rate. Which one of the following is best supported?',
      ['The result alone would not show the finders’ own honesty, because the duty explanation could account for it.', 'The result would prove that all strangers are honest.', 'The result would contradict the self-interest model in every respect.', 'The result would show that wallets with no money are never returned.', 'The result would show that the finders are not employees.'],
      '<p>The passage says returns by those with a duty "may reflect a duty rather than a choice", which is why the pattern in finders without such a role mattered. With only such finders, the duty explanation remains open. {A}. {B} is far too strong.</p>'),
  ],
};
})();

// ---- di-spoliation ----
export const di_spoliation = (() => {
// LSAT RC passage (law, detail and inference): spoliation of evidence. Original, written for fibub.
const it = rc('p2409');
return {
  group: 'p2409',
  passage: { title: 'Passage: when evidence goes missing', passage: `<p>A lawsuit is decided on the evidence the parties can put before the court, and much of that evidence is in the hands of one side or the other. A company that is sued over a defective machine has the maintenance records; a hospital has the chart; an employer has the emails. This creates a temptation. If a document would damage a party’s case, the party can simply see to it that the document no longer exists. The law calls the destruction, alteration or loss of evidence spoliation, and every legal system that depends on parties to supply their own proof has had to decide what to do about it.</p>
<p>The first response is that anyone who expects a dispute must keep the material that may be relevant. In common-law systems the duty arises not when a suit is filed but when a party reasonably foresees one; a firm that learns of a serious accident and then continues to wipe its computers on the usual schedule has already failed. Most organisations respond by issuing a “hold” to staff, ordering them to suspend routine deletion. The duty is not unlimited. Courts have said that it covers material that is relevant and reasonably within the party’s control, and that a firm need not freeze every file it owns because someone has threatened to sue.</p>
<p>When evidence is lost, courts have a range of responses. The mildest is to allow the other side to tell the jury what happened, so that jurors may draw their own conclusion. A stronger measure is an instruction that the jury may, or must, assume that the missing material would have been unfavourable to the party who lost it. In the most serious cases a court may strike out the offender’s claim or defence altogether. The choice among these usually turns on how much harm was done to the other side and on whether the loss was intentional, careless or innocent. A deliberate destruction is treated far more severely than a random failure of a server.</p>
<p>The doctrine has attracted two kinds of criticism. Some argue that it penalises the innocent: a small firm that does not have the staff to track every file may be punished for a loss that no one intended. Others argue that it is too weak, because a party who destroys evidence quietly cannot be caught unless the other side can show that something existed, and that is just what the other side has no means of proving. Both criticisms have some force, and courts have responded in part by scaling the sanction to the fault, and in part by asking the party who lost the material to explain how.</p>` },
  items: [
    it('lsat-rcd-22008', 2, 'detail', 'According to the passage, when does a party’s duty to preserve evidence arise in common-law systems?',
      ['When the party reasonably foresees a dispute', 'Only after a suit has been filed', 'Only after a verdict', 'Only when a judge requests the evidence', 'Never, unless there is a statute'],
      '<p>The second paragraph says the duty arises "not when a suit is filed but when a party reasonably foresees one". {A}.</p>'),
    it('lsat-rcd-22009', 2, 'detail', 'According to the passage, what is a “hold”?',
      ['An order to staff to suspend routine deletion of material', 'A decision by a jury', 'A fine paid to the court', 'A claim for damages', 'A rule that no suit may be filed'],
      '<p>The passage says organisations issue a “hold” to staff, "ordering them to suspend routine deletion". {A}.</p>'),
    it('lsat-rcd-22010', 3, 'detail', 'Which one of the following is mentioned in the passage as the mildest response to lost evidence?',
      ['Allowing the other side to tell the jury what happened', 'Striking out the offender’s claim', 'Ordering the jury to assume the material was harmful', 'Imprisoning the party', 'Ending the trial at once'],
      '<p>The third paragraph says "The mildest is to allow the other side to tell the jury what happened". {A}; {B} and {C} are stronger.</p>'),
    it('lsat-rcd-22011', 3, 'inference', 'The passage most strongly suggests that a court would treat which one of the following most severely?',
      ['A firm that deliberately deletes emails after learning that it will be sued', 'A firm whose server fails at random', 'A firm that keeps all relevant files', 'A firm that issues a hold promptly', 'A firm that has no relevant files'],
      '<p>The passage says "A deliberate destruction is treated far more severely than a random failure of a server". A firm that deletes emails knowing of a suit has deliberately destroyed evidence. {A}.</p>'),
    it('lsat-rcd-22012', 4, 'inference', 'It can be inferred from the passage that a firm that continues routine deletion after it learns of a serious accident',
      ['may have failed its duty even though no suit has been filed', 'has not failed because no suit exists', 'is protected by the limit on the duty', 'must pay damages at once', 'is not a party to anything'],
      '<p>The second paragraph says such a firm "has already failed". {A}. {B} contradicts that, and {C} is wrong because the limit protects only material that is irrelevant or beyond control.</p>'),
    it('lsat-rcd-22013', 4, 'inference', 'The passage suggests that the second criticism of the doctrine (that it is too weak) rests on which one of the following assumptions?',
      ['That a party who quietly destroys evidence can seldom be shown to have done so, since the other side may not be able to prove the material existed', 'That every deletion is innocent', 'That courts never punish anyone', 'That small firms always destroy evidence', 'That juries are never told of missing material'],
      '<p>The fourth paragraph says the offender cannot be caught "unless the other side can show that something existed, and that is just what the other side has no means of proving". {A}. {C} and {E} contradict the earlier paragraphs.</p>'),
    it('lsat-rcd-22014', 5, 'application', 'A shop owner who has received a letter threatening a suit over a fall on her premises keeps her routine practice of overwriting the security video every week, and the video of the fall is lost. According to the passage, which one of the following is most likely true?',
      ['A court may treat the loss as a failure of duty and may respond with a sanction scaled to the harm and the owner’s fault.', 'The court may not take any action, because no suit has been filed.', 'The court must strike out her defence automatically.', 'The court will treat the video as irrelevant.', 'The owner has no duty to anyone.'],
      '<p>The duty arises when a dispute is foreseen, and a threatening letter makes that plain, so continuing routine overwriting is the kind of failure described. The sanction depends on harm and fault. {A}. {B} is the misreading the second paragraph rejects, and {C} ignores the scale of responses.</p>'),
  ],
};
})();

// ---- di-radiocarbon-curve ----
export const di_radiocarbon_curve = (() => {
// LSAT RC passage (natural science, detail and inference): why radiocarbon ages need calibration. Original, written for fibub.
const it = rc('p2410');
return {
  group: 'p2410',
  passage: { title: 'Passage: why a radiocarbon age is not yet a date', passage: `<p>Radiocarbon dating rests on a simple idea. Living things take in carbon from the air or from food, and a tiny fraction of that carbon is the radioactive isotope carbon-14. When the organism dies, it stops taking in carbon, and the carbon-14 already in its tissues slowly decays at a known rate, with a half-life of a little under six thousand years. A laboratory that measures how much remains in a sample of wood, bone or charcoal can therefore work out how long ago the organism died. The method has been used on everything from the remains of campfires to the linen of old manuscripts, and its inventor was honoured with a Nobel Prize.</p>
<p>The calculation, however, makes an assumption that is not quite true: that the proportion of carbon-14 in the atmosphere has always been the same. In fact the proportion has varied. Carbon-14 is made high in the air when cosmic rays strike nitrogen, and the supply changes with the strength of the Sun’s magnetic field and the Earth’s own, with the movement of carbon between the oceans and the air, and with human activity. A sample that died in a year of high atmospheric carbon-14 starts with more than the simple model assumes, and so looks younger than it is; one that died in a year of low carbon-14 looks older.</p>
<p>The remedy is calibration. Researchers need objects whose age can be found by a method independent of radiocarbon. The most important of these are tree rings: a living tree adds one ring a year, and by matching patterns in overlapping logs, from living trees back through timbers in old buildings and wood preserved in bogs, scientists have built a continuous ring record that reaches back more than twelve thousand years. Each ring can be measured for carbon-14 and compared with its known calendar year. Beyond the reach of the rings, researchers use layered lake sediments, corals dated by other means and stalagmites from caves, though these are less precise.</p>
<p>The result is a calibration curve against which a laboratory’s measured age is converted to a range of calendar years. Because the curve wiggles, the conversion is not always neat: where it is nearly flat, a single measurement may correspond to a span of several centuries, and the dates that archaeologists publish are given as ranges with a stated probability, not as a single year. The curve is revised as new records are added, so a published date from one decade can shift slightly in the next. This is not a weakness of the method but a sign that its users are checking it.</p>` },
  items: [
    it('lsat-rcd-22015', 2, 'detail', 'According to the passage, carbon-14 in the atmosphere is produced when',
      ['cosmic rays strike nitrogen high in the air', 'organisms die', 'tree rings form', 'the oceans freeze', 'lakes deposit sediment'],
      '<p>The second paragraph says "Carbon-14 is made high in the air when cosmic rays strike nitrogen". {A}.</p>'),
    it('lsat-rcd-22016', 2, 'detail', 'According to the passage, a living tree',
      ['adds one ring each year', 'takes in no carbon', 'adds a ring each decade', 'stops growing in winter and loses its rings', 'contains no carbon-14'],
      '<p>The third paragraph says "a living tree adds one ring a year". {A}.</p>'),
    it('lsat-rcd-22017', 3, 'inference', 'According to the passage, a sample that died in a year when the atmosphere held a high proportion of carbon-14 would, without calibration, appear',
      ['younger than it really is', 'older than it really is', 'exactly the right age', 'impossible to date', 'to have no carbon-14'],
      '<p>The second paragraph says such a sample "starts with more than the simple model assumes, and so looks younger than it is". {A}.</p>'),
    it('lsat-rcd-22018', 3, 'inference', 'The passage suggests that tree rings are the most important calibration record primarily because',
      ['their calendar ages can be found by counting, independently of radiocarbon, and they form a long continuous record', 'they are the only objects that contain carbon', 'they never contain carbon-14', 'they are found only in bogs', 'they were used by the inventor of the method'],
      '<p>The passage says calibration needs objects dated independently, and describes a continuous ring record reaching back more than twelve thousand years; other records are "less precise". {A}.</p>'),
    it('lsat-rcd-22019', 4, 'inference', 'Which one of the following is most strongly supported by the fourth paragraph?',
      ['Where the calibration curve is nearly flat, a single measured age may correspond to a wide range of calendar years.', 'Every radiocarbon date is given as a single year.', 'The calibration curve never changes.', 'Archaeologists never publish ranges.', 'The curve is exactly straight.'],
      '<p>The paragraph says that where the curve "is nearly flat, a single measurement may correspond to a span of several centuries". {A}. {B}, {C} and {D} contradict the paragraph.</p>'),
    it('lsat-rcd-22020', 4, 'author’s reasoning', 'The author’s statement that revisions of the curve are “not a weakness of the method but a sign that its users are checking it” serves primarily to',
      ['respond to a possible concern that changing dates make the method unreliable', 'argue that the curve is wrong', 'show that dates never change', 'claim that no checking is done', 'criticise tree-ring researchers'],
      '<p>The author anticipates the worry that dates shift between decades and answers that revision shows checking. {A}.</p>'),
    it('lsat-rcd-22021', 5, 'application', 'A laboratory measures a charcoal sample from a hearth and, without calibration, reports an age. Which one of the following is most strongly supported by the passage?',
      ['The reported age must be converted using the calibration curve to give a range of calendar years, and the converted range may be revised as the curve is.', 'The reported age is already the exact calendar year.', 'The sample cannot be dated because charcoal has no carbon.', 'The result is the same whatever the atmospheric carbon-14 was in the sample’s lifetime.', 'The curve applies only to tree timbers.'],
      '<p>The passage says the measured age is converted using the curve to a range of years, and that the curve is revised. {A}. {B} and {D} ignore the variation in atmospheric carbon-14, and {C} is false because wood and charcoal are named as datable.</p>'),
  ],
};
})();

// ---- di-egg-shapes ----
export const di_egg_shapes = (() => {
// LSAT RC passage (natural science, detail and inference): why bird eggs differ in shape. Original, written for fibub.
const it = rc('p2509');
return {
  group: 'p2509',
  passage: { title: 'Passage: why eggs are not all the same shape', passage: `<p>Anyone who has looked through a collection of birds’ eggs knows that they are not all alike. The eggs of owls are nearly spherical. Those of hens are the familiar oval, with one end a little narrower than the other. Those of many shorebirds are sharply pointed, and those of a few species are almost as long and thin as a cigar. Because the hard shell is built at some cost to the female, biologists have long expected that the shape of each is the answer to a problem, and they have offered several candidates for what that problem might be.</p>
<p>A well-known suggestion concerns cliff-nesting birds such as the guillemot, which lay on bare ledges. A pointed egg, the argument runs, rolls in a tight circle when it is knocked and so is less likely to fall off. Experiments on slopes have supported the idea in part, but the pattern in nature does not match it well: many birds that nest on level ground also lay pointed eggs, and some ledge-nesters do not.</p>
<p>A second idea concerns strength. A spherical shape encloses the most volume with the least shell, and a more elongated shape needs more material to enclose the same volume. On this view, birds that nest in holes and cavities, where eggs are safe from rolling and need not be carried over rough ground, can afford to lay spherical eggs, which may explain the owls. The idea predicts a link between nest site and shape that has been partly confirmed, but it is silent on why the eggs of other birds with open nests vary so much.</p>
<p>The most recent proposal has the widest support. A team that measured tens of thousands of eggs from over a thousand species found that the strongest link was not with nest site or diet but with flight. Species that are powerful fliers, such as swifts and many shorebirds, tend to lay eggs that are more elongated and more asymmetric. The authors suggest that a bird adapted to long flight has a streamlined body, which narrows the space through which a large egg must pass; a longer, thinner egg of the same volume can pass where a rounder one could not. Because shape is correlated with flight rather than demonstrated to be caused by it, the authors treat their account as a hypothesis, and they note that it cannot by itself explain every case. But it is the first idea to apply across the whole group of birds and it has changed the questions that biologists ask: not only what a particular egg shape protects against, but what the shape of the mother’s body allows.</p>` },
  items: [
    it('lsat-rcd-23001', 2, 'detail', 'According to the passage, the eggs of owls are',
      ['nearly spherical', 'sharply pointed', 'long and thin like a cigar', 'the same shape as those of hens', 'laid on bare ledges'],
      'The first paragraph says "The eggs of owls are nearly spherical". {A}. Hens’ eggs are the familiar oval ({D} is wrong).'),
    it('lsat-rcd-23002', 2, 'detail', 'According to the passage, which one of the following did the team that measured tens of thousands of eggs find?',
      ['The strongest link to egg shape was with flight rather than with nest site or diet.', 'The strongest link to egg shape was with diet.', 'Egg shape was unrelated to any feature of the birds.', 'All pointed eggs belong to cliff-nesting birds.', 'All owls lay elongated eggs.'],
      'Paragraph 4: "the strongest link was not with nest site or diet but with flight". {A}.'),
    it('lsat-rcd-23003', 3, 'inference', 'The passage suggests that the “cliff-nesting” explanation of pointed eggs is weakened by the fact that',
      ['many birds that nest on level ground also lay pointed eggs', 'guillemots lay on bare ledges', 'pointed eggs roll in tight circles', 'model eggs were used in experiments', 'eggs differ in shape'],
      'Paragraph 2 says the pattern in nature does not match the idea, since "many birds that nest on level ground also lay pointed eggs, and some ledge-nesters do not". {A}. {B} and {C} are the premises of the idea rather than problems for it.'),
    it('lsat-rcd-23004', 3, 'inference', 'It can be inferred that the “strength” explanation would most likely predict that',
      ['birds that nest in cavities are more likely to lay spherical eggs than birds with open nests on ledges', 'all birds lay pointed eggs', 'strong fliers lay spherical eggs', 'shells of spherical eggs are the thickest', 'hens lay the most elongated eggs'],
      'Paragraph 3 says that birds that nest in cavities can afford spherical eggs, which saves shell. {A}. The flight link belongs to the later proposal ({C}).'),
    it('lsat-rcd-23005', 4, 'inference', 'The passage suggests that the authors of the most recent proposal treat their account as a hypothesis primarily because',
      ['a correlation between flight and shape does not by itself show that flight causes the shape', 'they did not measure any eggs', 'they have no evidence about nest sites', 'swifts do not fly', 'all eggs in the sample were spherical'],
      'The passage says "shape is correlated with flight rather than demonstrated to be caused by it", and that the account cannot explain every case. {A}.'),
    it('lsat-rcd-23006', 4, 'inference', 'The passage most strongly supports which one of the following about how the recent proposal differs from the earlier ones?',
      ['It looks to what the female’s body allows rather than to what threatens the egg.', 'It ignores eggs altogether.', 'It concerns only cliff-nesting birds.', 'It claims that all eggs are equally strong.', 'It was proposed before the nesting experiments.'],
      'The last sentence says the recent idea asks "not only what a particular egg shape protects against, but what the shape of the mother’s body allows". {A}.'),
    it('lsat-rcd-23007', 5, 'application', 'Which one of the following findings would most strengthen the recent proposal?',
      ['Within a family of birds, species that have evolved to fly farther lay more elongated eggs than their less mobile relatives.', 'Some birds lay eggs on ledges.', 'Hens’ eggs are oval.', 'Some owls nest in holes.', 'Eggshell is made mostly of calcium.'],
      'The proposal links elongated, asymmetric eggs to powerful flight. A within-family pattern in which stronger fliers lay more elongated eggs adds support, and it is the sort of comparison that could separate flight from nest site. {A}. The other facts do not bear on flight.'),
  ],
};
})();

// ---- di-ejusdem-generis ----
export const di_ejusdem_generis = (() => {
// LSAT RC passage (law, detail and inference): ejusdem generis and general words after a list. Original, written for fibub.
const it = rc('p2510');
return {
  group: 'p2510',
  passage: { title: 'Passage: general words after a list', passage: `<p>Legislators often write a list and end it with a general phrase. A park by-law may forbid “bicycles, scooters, skateboards and other vehicles” on a footpath. What the final words add is not always clear. Read broadly, “other vehicles” would take in a delivery van, an ambulance and a motorised wheelchair. Read narrowly, it would take in only things resembling those already named, such as roller skates or a child’s wheeled toy. Courts faced with this kind of drafting have developed an old Latin-named rule of interpretation, ejusdem generis, which means “of the same kind”: when a general term follows a list of specific things, it is taken to cover only things of the same kind as those listed.</p>
<p>Two justifications are usually given. The first is a matter of drafting. If the general words were meant to cover every possible thing, the specific words would have had no purpose, since a vehicle is a vehicle whether or not it was listed first. The second is a matter of context. Words take part of their meaning from their company, and a reader who sees bicycles, scooters and skateboards in a row will understand that “vehicles” has been used in a small, personal and human-powered sense.</p>
<p>The rule is not applied automatically. It works only when the list shares a recognisable feature; if the items named are quite unlike one another, there is no “kind” to refer to, and a court will usually give the general words their natural breadth. It also gives way to evidence of what the legislature actually meant. If a debate on the by-law shows that the council intended the ban to reach every wheeled thing on the path, the rule will not be used to defeat that intention. Courts also decline to use the rule where a general phrase follows a single specific item, since a single item cannot define a kind.</p>
<p>Critics argue that the rule rests on a doubtful picture of how people write. Drafters often name examples only to leave no doubt about the most common cases and then add general words to catch what they could not foresee; on that account, the general words are meant to extend the provision, not to be confined by the list. Defenders reply that this objection is a reason to apply the rule carefully, not to abandon it, and point out that a legislature that wants a wide provision can write one by omitting the list or by adding the words “of any kind whatever”. For the many cases in which neither the debates nor the text says anything more, the rule gives courts a predictable starting point.</p>` },
  items: [
    it('lsat-rcd-23008', 2, 'detail', 'According to the passage, “ejusdem generis” is a rule that applies when',
      ['a general term follows a list of specific things', 'a legislature has not written a by-law', 'a list contains only one item', 'the by-law has been repealed', 'the debates are unclear'],
      'The first paragraph says it applies "when a general term follows a list of specific things". {A}. The passage says courts decline to use it for a single specific item ({C}).'),
    it('lsat-rcd-23009', 2, 'detail', 'According to the passage, the first justification for the rule is that',
      ['if the general words covered everything, the specific words would have no purpose', 'general words are always a mistake', 'courts dislike lists', 'legislators prefer long by-laws', 'words never take meaning from other words'],
      'Paragraph 2: "If the general words were meant to cover every possible thing, the specific words would have had no purpose". {A}. The second justification, not the first, concerns context ({E} reverses it).'),
    it('lsat-rcd-23010', 3, 'inference', 'It can be inferred that a court applying the rule to the by-law in the first paragraph would most likely conclude that “other vehicles” does not include',
      ['an ambulance answering an emergency', 'a child’s wheeled toy', 'a pair of roller skates', 'a bicycle', 'a skateboard'],
      'The by-law lists small, personal, human-powered things, so “other vehicles” is read as things of that kind. An ambulance is not of that kind. {A}. Roller skates and a child’s wheeled toy are given in the passage as examples that would be covered ({B}, {C}).'),
    it('lsat-rcd-23011', 3, 'inference', 'The passage suggests that the rule would be least likely to be used when',
      ['the items in the list have nothing in common with one another', 'the items in the list share a recognisable feature', 'there is no evidence of the legislature’s intention', 'the general words come last in a list', 'a provision is ambiguous'],
      'Paragraph 3 says that if the listed items are quite unlike each other, there is no "kind" to refer to and a court will usually give the general words their natural breadth. {A}. The others are conditions under which the rule can apply ({B}, {C}, {D}, {E}).'),
    it('lsat-rcd-23012', 4, 'inference', 'The passage most strongly suggests that a council that wished to ban every wheeled object from the path would be wise to',
      ['say so in clear words, such as by omitting the list or adding “of any kind whatever”', 'write only a single item', 'avoid any general words', 'wait for a court to decide', 'rely on the rule of interpretation'],
      'The fourth paragraph says a legislature that wants a wide provision "can write one by omitting the list or by adding the words ‘of any kind whatever’". {A}. A single item would not define a wide kind ({B}).'),
    it('lsat-rcd-23013', 4, 'inference', 'The critics described in the fourth paragraph would most likely say that the rule is mistaken in assuming that',
      ['drafters name examples in order to limit the general words that follow', 'courts need guidance', 'legislatures write by-laws', 'lists contain several items', 'general words are sometimes ambiguous'],
      'Critics say that drafters often name examples to settle the common cases and add general words to extend the provision, so the general words are not meant to be confined. {A}. The other statements are not what the critics dispute.'),
    it('lsat-rcd-23014', 5, 'application', 'A by-law prohibits “hammers, chisels, saws and other tools” from a gallery. A visitor carries a small paintbrush in a bag. Which one of the following is most supported by the passage?',
      ['A court applying the rule would be more likely to read “other tools” as covering things resembling heavy hand tools than a paintbrush, unless the council’s purpose showed otherwise.', 'A paintbrush is certainly banned.', 'The rule forbids a court from considering what the council meant.', 'The by-law is void because the list has three items.', 'Courts must always read general words as covering everything.'],
      'The listed items share a feature (heavy hand tools used for cutting and striking), so under the rule the general term is read as covering things of that kind, subject to evidence of intention. {A}. {C} contradicts paragraph 3, which says the rule gives way to evidence of intention.'),
  ],
};
})();

// ---- di-comet-tails ----
export const di_comet_tails = (() => {
// LSAT RC passage (natural science, detail and inference): why comet tails point away from the Sun. Original, written for fibub.
const it = rc('p2608');
return {
  group: 'p2608',
  passage: { title: 'Passage: the tails of comets', passage: `<p>Photographs of comets show a bright head and a long, sweeping tail, and a common assumption is that the tail trails behind the comet as smoke trails behind a train. This is wrong, and the error has misled artists as well as observers. A comet’s tail points away from the Sun, whatever the direction in which the comet moves, so that a comet travelling outward from the Sun moves tail first.</p>
<p>The explanation lies in what a comet is. The nucleus, a few kilometres across, is a lump of ice mixed with dust and rock that spends most of its orbit far from the Sun, frozen and inactive. As the comet approaches the inner solar system, sunlight warms the surface, and the ice turns directly into gas, carrying dust with it. This gas and dust form a cloud, the coma, that can grow larger than a planet, though it is extremely thin. The nucleus is too small for its gravity to hold the cloud, and the material drifts away.</p>
<p>Two different influences then shape the tails. Light itself exerts a small pressure on the dust grains, pushing them away from the Sun; because the grains are left spread along the comet’s orbit as it moves, the dust tail is broad, pale and often curved. The second tail is made of gas. Atoms and molecules in the coma lose electrons under ultraviolet light and become electrically charged, and in that form they are swept along by the solar wind, a stream of charged particles flowing outward from the Sun at hundreds of kilometres a second. Because the wind moves far faster than the comet does, the gas tail is straight and narrow, glows blue, and points almost exactly away from the Sun.</p>
<p>A comet’s tail also changes in length. Tails are not fixed features, and they are among the most changeable sights in the sky. A tail begins to form only when the comet is warmed, grows longest near the comet’s closest approach to the Sun, and shrinks again as the comet moves outward. The longest tails can stretch for tens of millions of kilometres, though they contain very little matter. A tail is thus a temporary display put on by the Sun’s warmth, not part of the comet itself. A comet that has passed the Sun many times may lose so much of its ice that it no longer produces a tail at all, and what remains is a dark, inert body that can be mistaken for an asteroid.</p>` },
  items: [
    it('lsat-rcd-24001', 2, 'detail', 'According to the passage, a comet that is moving away from the Sun has its tail',
      ['ahead of the nucleus, pointing away from the Sun', 'trailing behind the nucleus, pointing toward the Sun', 'absent', 'curved around the Sun', 'the same length as when it approached'],
      '<p>The first paragraph says the tail points away from the Sun "whatever the direction in which the comet moves", so an outward-moving comet "moves tail first". {A}.</p>'),
    it('lsat-rcd-24002', 2, 'detail', 'According to the passage, the coma is',
      ['a thin cloud of gas and dust around the nucleus that can grow larger than a planet', 'the solid ice and rock core of the comet', 'a stream of charged particles from the Sun', 'the dark body left when all ice is lost', 'another name for the dust tail'],
      '<p>Paragraph 2 defines the coma as the cloud of gas and dust that "can grow larger than a planet, though it is extremely thin". {A}. The nucleus is the core ({B}) and the solar wind is the stream of charged particles ({C}).</p>'),
    it('lsat-rcd-24003', 3, 'inference', 'The passage suggests that the material of the coma drifts away from the nucleus because',
      ['the nucleus is too small for its gravity to hold the material', 'the nucleus is hotter than the Sun', 'the dust has an electric charge', 'the comet is moving too slowly', 'the coma is made entirely of gas'],
      '<p>The passage says "The nucleus is too small for its gravity to hold the cloud". {A}. Electric charge is the explanation for the gas tail, not for the drift of the coma ({C}).</p>'),
    it('lsat-rcd-24004', 3, 'function', 'The author mentions that the solar wind moves far faster than the comet primarily to',
      ['explain why the gas tail points almost exactly away from the Sun', 'show that comets move slowly', 'argue that dust has no mass', 'suggest that the Sun is cooling', 'explain why the coma is large'],
      '<p>The sentence beginning "Because the wind moves far faster than the comet does" gives the reason the gas tail "points almost exactly away from the Sun". {A}.</p>'),
    it('lsat-rcd-24005', 4, 'inference', 'The passage most strongly suggests that a comet that stayed far from the Sun, where its ice never warmed enough to turn to gas, would',
      ['have no tail', 'have a tail longer than any other', 'have only a gas tail', 'have only a dust tail', 'have a tail pointing toward the Sun'],
      '<p>The tail "begins to form only when the comet is warmed", and the ice must turn to gas before gas and dust are released. {A}. Both tails depend on material released from the nucleus ({C}, {D}).</p>'),
    it('lsat-rcd-24006', 4, 'function', 'The author’s last sentence, about a comet that has lost its ice, serves primarily to',
      ['show that a comet’s tail can vanish permanently and that what is left may be mistaken for an asteroid', 'argue that asteroids are made of ice', 'explain how the solar wind forms', 'prove that comets grow longer tails with age', 'describe the colour of the dust tail'],
      '<p>The sentence follows the account of tails shrinking as comets move outward and adds that after many passes a comet "may lose so much of its ice that it no longer produces a tail at all". {A}.</p>'),
    it('lsat-rcd-24007', 5, 'inference', 'Suppose that for several days the solar wind weakened sharply while sunlight stayed as bright as before. Based on the passage, which one of the following would be most likely?',
      ['The dust tail would continue to be pushed away by light, while the gas tail would be less strongly swept away from the Sun.', 'Both tails would at once disappear.', 'The dust tail would turn blue.', 'The nucleus would stop releasing gas immediately.', 'The gas tail would become the broader of the two.'],
      '<p>Dust is pushed by the pressure of light, which has not changed, while the gas tail depends on the solar wind sweeping charged gas along. {A}. Nothing in the passage ties the release of gas from the nucleus to the wind ({D}).</p>'),
  ],
};
})();

// ---- di-nonconforming-uses ----
export const di_nonconforming_uses = (() => {
// LSAT RC passage (law, detail and inference): nonconforming uses under zoning law. Original, written for fibub.
const it = rc('p2609');
return {
  group: 'p2609',
  passage: { title: 'Passage: old uses under new zoning rules', passage: `<p>When a city adopts a zoning ordinance, some existing buildings inevitably break the new rules. A corner shop may stand in a district newly reserved for housing, or a house may sit closer to the street than the new setback allows. Zoning law deals with these by allowing a nonconforming use: the owner may continue the existing use, though no new use of the same kind may begin. The rule is often called grandfathering, a word that lawyers use informally, and it rests partly on fairness and partly on the protection of property: a city that ordered a family to close a business it had lawfully opened would, in effect, take its value without paying for it.</p>
<p>Yet the tolerance is not meant to be permanent. The theory behind nonconforming uses is that they are an unwelcome exception that the law will put up with but not encourage, and that they should disappear gradually as buildings age and owners retire. Ordinances therefore limit what an owner may do, and officials who enforce them tend to read the limits strictly. Typically the owner may not enlarge the building or intensify the use; may not resume the use after it has been abandoned; and may not rebuild if a large fraction of the structure is destroyed by fire or storm.</p>
<p>Abandonment is the most disputed of these limits. Courts generally require both an intention to give up the use and some act that shows it, so that a shop closed for repairs, or because its owner was ill, is not treated as abandoned. But some ordinances fix a period, often a year, after which the right ends whatever the owner meant, and in those places a shop that stays closed for thirteen months may be lost for good. Critics say the rule penalises misfortune; defenders answer that without it a nonconforming use could be held in suspension indefinitely, blocking the very change the ordinance was written to bring about.</p>
<p>A different approach is amortisation, in which the ordinance gives the owner a fixed period, perhaps five or ten years, to recover the investment, after which the use must stop. Some courts have accepted this as a reasonable way to end nonconforming uses without compensation; others have rejected it as an unlawful taking when the period is too short for the owner to recover the cost. Whether it succeeds usually depends on how much the owner invested and how long he was given to recover it.</p>` },
  items: [
    it('lsat-rcd-24008', 2, 'detail', 'According to the passage, a nonconforming use is',
      ['an existing use that breaks a new zoning rule but may continue', 'a use that the city has ordered to stop at once', 'any use that the owner has abandoned', 'a use that the city has paid the owner to end', 'a use that is allowed only on the edge of a district'],
      '<p>The first paragraph says the owner "may continue the existing use" that breaks the new rules. {A}.</p>'),
    it('lsat-rcd-24009', 2, 'detail', 'The passage says that an ordinance typically forbids an owner of a nonconforming use to',
      ['enlarge the building or intensify the use', 'repair a leaking roof', 'sell the property', 'employ more than one worker', 'close for a single afternoon'],
      '<p>Paragraph 2 lists enlarging or intensifying the use, resuming after abandonment, and rebuilding after major destruction. {A}. Nothing in the passage forbids repair, sale or short closures.</p>'),
    it('lsat-rcd-24010', 3, 'inference', 'According to the passage, in a place where the courts require both an intention to give up a use and an act showing it, a shop closed for eight months because its owner was in hospital would most likely',
      ['not be treated as abandoned', 'be treated as abandoned automatically', 'be required to pay compensation', 'be rebuilt at the city’s expense', 'lose its right because eight months is too long'],
      '<p>The passage says a shop closed "because its owner was ill" is not treated as abandoned where both intention and an act are required, and a fixed period is a feature of some ordinances, not of those courts’ general rule. {A}.</p>'),
    it('lsat-rcd-24011', 3, 'function', 'The author’s explanation in the second paragraph that nonconforming uses are an "unwelcome exception" serves primarily to',
      ['account for the limits that ordinances place on what an owner may do', 'argue that all such uses should be closed at once', 'describe how courts compensate owners', 'show that the rule is unfair', 'introduce the idea of amortisation'],
      '<p>The theory is given as the reason why "Ordinances therefore limit what an owner may do". {A}.</p>'),
    it('lsat-rcd-24012', 4, 'inference', 'The passage most strongly suggests that an amortisation period is most likely to be upheld by a court when',
      ['it is long enough, in light of the owner’s investment, for the owner to recover the cost', 'it is shorter than any investment could be recovered in', 'the owner has not invested anything', 'it begins only after the use has been abandoned', 'the city agrees to pay for the loss'],
      '<p>The passage says courts reject periods "too short for the owner to recover the cost", and that success depends on "how much the owner invested and how long he was given". {A}.</p>'),
    it('lsat-rcd-24013', 4, 'main idea', 'The passage is primarily concerned with',
      ['explaining what nonconforming uses are, the limits placed on them, and disputes over how they may end', 'arguing that zoning ordinances should be abolished', 'describing the history of cities', 'comparing zoning with building codes', 'proving that grandfathering is unconstitutional'],
      '<p>Paragraph 1 explains the rule, paragraph 2 the limits, and paragraphs 3 and 4 two ways of ending the right, abandonment and amortisation. {A}. The author takes no position against zoning ({B}).</p>'),
    it('lsat-rcd-24014', 5, 'application', 'In a town whose ordinance says a nonconforming use ends after twelve months of non-use, whatever the owner intended, which one of the following owners would be most likely to lose the right to continue the use?',
      ['An owner of a workshop who leaves it empty for eighteen months while planning to reopen it', 'An owner of a shop who closes it for four months to repair storm damage', 'An owner who continues an unchanged use year after year', 'An owner whose amortisation period has not yet ended', 'An owner who is ill for two months and reopens as soon as he recovers'],
      '<p>Under a fixed-period rule the right ends after a year of non-use "whatever the owner meant". {A} is the only owner whose non-use exceeds twelve months. In {B} and {E} the closures are shorter, and {C} and {D} involve no non-use.</p>'),
  ],
};
})();

// ---- di-fresco-painting ----
export const di_fresco_painting = (() => {
// LSAT RC passage (humanities, detail and inference): how fresco painting works. Original, written for fibub.
const it = rc('p2610');
return {
  group: 'p2610',
  passage: { title: 'Passage: painting on wet plaster', passage: `<p>Fresco, from the Italian word for "fresh", is a method of wall painting in which pigments are applied to plaster while it is still wet. Unlike paint on a dry wall, which sits on the surface and can flake away, the colours of a true fresco become part of the wall itself. The method was used around the Mediterranean for thousands of years and by many later schools of painters, and well-preserved examples have been found in the ruins of Bronze Age palaces on Crete.</p>
<p>The chemistry that makes it durable is simple. Plaster made from lime hardens as it takes in carbon dioxide from the air, turning slowly back into the stone from which the lime was originally burned. Pigments mixed only with water sink into the wet surface, and as the plaster hardens a thin, transparent crust of calcium carbonate forms over them and locks them in place. Only pigments that resist lime, such as earth colours and some minerals, can be used in this way; others, including certain blues, are destroyed by the alkaline plaster and must be added later on the dry surface, where they are far more likely to fade or flake.</p>
<p>Because the plaster dries within hours, the painter cannot apply it over a whole wall at once. Instead a plasterer spreads only as much as can be painted in a day, called a giornata, and the artist works from a drawing transferred to the damp surface by pricking the outline and dusting charcoal through the holes. Mistakes cannot be painted out: a flawed section must be chipped away and re-plastered, which costs a day’s work and puts a premium on a steady hand. Conservators can read the history of a mural by looking for the faint seams between the day-sections, which usually follow the edges of figures or architectural features so that the joins are hidden. The seams also show the order in which the painter worked, from the top downward, so that drips of water and plaster would not spoil finished work below.</p>
<p>Fresco’s strength is also its limit. The painter must decide quickly and commit to the plan, and the range of colours is constrained. Painters who wanted richer effects often finished the work "a secco", painting over the dry plaster with pigments bound by egg or glue. These additions can be brilliant, but they are weakly attached; on many famous walls it is the secco layers that have been lost, which is why some old murals look paler and flatter today than when they were made.</p>` },
  items: [
    it('lsat-rcd-24015', 2, 'detail', 'According to the passage, the colours of a true fresco are durable because',
      ['a thin crust of calcium carbonate forms over the pigments as the plaster hardens', 'the pigments are bound with egg or glue', 'the painter works on a dry wall', 'the plaster is made from clay', 'the paint is applied in a single coat over the whole wall'],
      '<p>Paragraph 2 describes the transparent crust that forms "over them and locks them in place". {A}. Egg or glue is used for secco work, which is weakly attached ({B}).</p>'),
    it('lsat-rcd-24016', 2, 'detail', 'According to the passage, a painter works on a wall in sections because',
      ['the plaster dries within hours', 'the pigments are expensive', 'the wall is too large to see', 'conservators require it', 'the plasterer works slowly'],
      '<p>Paragraph 3 begins: "Because the plaster dries within hours, the painter cannot apply it over a whole wall at once." {A}.</p>'),
    it('lsat-rcd-24017', 3, 'inference', 'The passage suggests that a painter who wished to use a pigment that is destroyed by lime would',
      ['add it later to the dry plaster', 'mix it into the wet plaster', 'avoid painting the wall altogether', 'bake it into the lime', 'use it only in the Bronze Age'],
      '<p>Paragraph 2 says such pigments "must be added later on the dry surface". {A}.</p>'),
    it('lsat-rcd-24018', 3, 'function', 'The author mentions that the seams usually follow the edges of figures or architectural features primarily to',
      ['explain how painters hid the joins between day-sections', 'argue that figures are more important than buildings', 'show that plaster cracks along drawn lines', 'describe how mistakes are chipped away', 'explain why blues fade'],
      '<p>The passage says the seams follow such edges "so that the joins are hidden". {A}.</p>'),
    it('lsat-rcd-24019', 4, 'inference', 'A conservator finds that the sky in an old mural is much paler than the rest of its colours, though the sky was probably painted in a bright blue. Which one of the following explanations is best supported by the passage?',
      ['The blue was probably added a secco on the dry surface and has partly flaked away.', 'The blue pigment hardened into calcium carbonate and became transparent.', 'The painter used too much wet plaster for the sky.', 'The sky was painted last, from the bottom upward.', 'The wall was never plastered.'],
      '<p>The passage says some blues are destroyed by lime and must be added on the dry surface, where they are likely to fade or flake, and that lost secco layers explain why some murals look paler. {A}. The calcium carbonate crust is transparent but does not change the colour of the pigment under it ({B}).</p>'),
    it('lsat-rcd-24020', 4, 'inference', 'The passage suggests that painters who finished work a secco were most likely seeking',
      ['colours and effects richer than fresco alone allowed', 'a way to save time on the plaster', 'greater durability for their paintings', 'to avoid drawings on the wall', 'a method used only on Crete'],
      '<p>The passage says painters who "wanted richer effects" painted over the dry plaster, and that those additions are weakly attached, so durability was not the aim ({C}). {A}.</p>'),
    it('lsat-rcd-24021', 5, 'weaken', 'Which one of the following, if discovered, would most undermine the author’s explanation of why true fresco is durable?',
      ['Analysis of well-preserved frescoes shows that the pigments lie on top of fully hardened plaster, with no crust over them.', 'Some frescoes have been found in Crete.', 'Painters sometimes made mistakes.', 'Lime is burned from limestone.', 'Giornate are of different sizes.'],
      '<p>The explanation is that pigments sink into wet plaster and a crust forms over them as it hardens. If durable frescoes show neither, that account would fail. {A}. {B}, {C}, {D} and {E} do not bear on how the pigments are held.</p>'),
  ],
};
})();

// ---- di-earth-core ----
export const di_earth_core = (() => {
// LSAT RC passage (natural science, detail and inference): earthquake waves and the Earth’s core. Original, written for fibub.
const it = rc('p2708');
return {
  group: 'p2708',
  passage: { title: 'Passage: reading the planet’s centre from earthquakes', passage: `<p>Nobody has drilled deeper than about twelve kilometres into the Earth, yet we know that the planet’s centre is a ball of iron with a liquid shell. The knowledge comes from earthquakes. When a quake strikes, it sends two main kinds of waves through the body of the planet. Primary waves are compressions, like sound, and travel through solids and liquids alike. Secondary waves shake the material from side to side and can pass only through solids, because a liquid cannot be sheared. Primary waves also travel faster, so they are the first to reach a recording station.</p>
<p>The paths of both kinds of wave bend when the material changes, so the pattern of arrivals around the world works as a kind of X-ray. In the early twentieth century, seismologists noticed that after a large quake, stations on the far side of the planet recorded primary waves, though late and weak, but no secondary waves at all. The natural explanation was that the secondary waves had crossed something that would not carry them: a liquid region at the centre. The size of the silent zone allowed the depth at which the liquid begins to be estimated, at nearly halfway to the centre.</p>
<p>A second surprise followed in 1936, when a Danish seismologist found faint primary waves arriving in a zone where a wholly liquid core should have bent them away. She proposed that these waves had been reflected from a boundary inside the core, and that at the very centre lay a smaller solid ball, now called the inner core. The inner core is not solid because it is cooler than the liquid around it; it is probably hotter. It is solid because the pressure there is so enormous that iron cannot melt, since the pressure raises the temperature at which iron turns to liquid.</p>
<p>The method has its limits. Waves tell us how fast they travel and where they are reflected, but not what the material is made of. Composition must be inferred by comparing the observed speeds with measurements made on samples squeezed to high pressure in the laboratory, and by what is known of iron meteorites, which may resemble the cores of broken planets. That the core is mostly iron, with some lighter elements mixed in, is therefore a well-supported inference and not a direct observation. Even so, no other body of evidence reaches so deep, and each new large earthquake lets the picture be checked and refined.</p>` },
  items: [
    it('lsat-rcd-25001', 2, 'detail', 'According to the passage, which kind of wave cannot pass through a liquid?',
      ['secondary waves', 'primary waves', 'sound waves of every kind', 'waves reflected from the inner core', 'waves recorded at stations on the near side'],
      '<p>The first paragraph says secondary waves "can pass only through solids, because a liquid cannot be sheared". {A}. Primary waves travel through both solids and liquids.</p>'),
    it('lsat-rcd-25002', 2, 'detail', 'According to the passage, primary waves are the first to reach a recording station because they',
      ['travel faster than secondary waves', 'take a shorter path', 'are stronger', 'are reflected from the inner core', 'shake material from side to side'],
      '<p>The first paragraph states "Primary waves also travel faster". {A}.</p>'),
    it('lsat-rcd-25003', 3, 'inference', 'If secondary waves from a large quake were recorded at stations on every side of the planet, including the far side, the passage suggests that',
      ['the planet would not have a wholly liquid region across their path', 'the core would have to be liquid', 'primary waves would be absent', 'iron would have to melt at lower pressure', 'the inner core would not exist'],
      '<p>Secondary waves pass only through solids, so their arrival on the far side would show that they crossed no liquid region. {A}. The reasoning is the reverse of the early twentieth-century finding.</p>'),
    it('lsat-rcd-25004', 3, 'detail', 'According to the passage, the inner core is solid because',
      ['the great pressure there raises the temperature at which iron melts', 'it is cooler than the liquid around it', 'it is made of rock and not iron', 'secondary waves cannot pass through it', 'it was reflected from the boundary of the core'],
      '<p>The third paragraph says it is solid "because the pressure there is so enormous that iron cannot melt". {A}. The passage says it is probably hotter than the liquid around it, not cooler.</p>'),
    it('lsat-rcd-25005', 4, 'inference', 'It can be inferred from the passage that the faint primary waves found in 1936 were surprising because',
      ['a wholly liquid core would have been expected to bend them away from that zone', 'primary waves cannot pass through liquid', 'they arrived before the secondary waves', 'they came from a quake on the far side', 'they had been reflected from the surface'],
      '<p>The passage says they arrived "in a zone where a wholly liquid core should have bent them away", which led to the idea of a reflecting boundary. {A}. Primary waves do travel through liquid, so that is not the surprise.</p>'),
    it('lsat-rcd-25006', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['Knowledge of what the core is made of depends in part on laboratory work as well as on earthquake waves.', 'Earthquake waves reveal the composition of the core directly.', 'The core was reached by drilling.', 'Iron meteorites are the only source of information about the core.', 'The inner core is cooler than the outer core.'],
      '<p>The last paragraph says composition is inferred by comparing wave speeds with laboratory measurements and with meteorites. {A}. The author says waves cannot tell composition directly.</p>'),
    it('lsat-rcd-25007', 5, 'application', 'Suppose that after a large quake on another planet, stations near the quake recorded both primary and secondary waves, while stations on the opposite side recorded primary waves but no secondary waves. Based on the passage, scientists would most reasonably conclude that',
      ['the waves crossed a liquid region inside that planet', 'the planet is made wholly of solid rock', 'the planet has an inner core of iron', 'the quake was too weak to send secondary waves', 'primary waves cannot cross that planet'],
      '<p>This is the same pattern as on Earth: secondary waves missing on the far side while primary waves arrive. The passage’s reasoning then points to a liquid region. {A}. A wholly solid planet would carry secondary waves; the evidence does not show an iron inner core.</p>')
  ],
};
})();

// ---- di-lost-wax ----
export const di_lost_wax = (() => {
// LSAT RC passage (humanities, detail and inference): lost-wax casting. Original, written for fibub.
const it = rc('p2709');
return {
  group: 'p2709',
  passage: { title: 'Passage: the wax that disappears', passage: `<p>Workshops in the Indus valley, Greece, West Africa and China all arrived, independently or by exchange, at the same method for casting metal figures. The sculptor first models the figure in beeswax, down to the folds of cloth and the lines of the face. Wax rods are attached to it to serve as channels, and the whole is covered in layers of fine clay, then a coarser one, which dries into a shell. When the shell is heated, the wax melts and runs out, leaving a hollow in the exact shape of the model. Molten bronze is poured into the cavity through the channels left by the rods. After it cools, the shell is broken away and the channels are cut off, and the figure is cleaned and polished. The wax is lost; hence the name.</p>
<p>The method has advantages that explain its long life. Because the wax can be shaped by hand, the sculptor is free to make undercuts, such as an arm held clear of the body, that would trap a mould made in two pieces. Fine detail survives, since the clay takes the impression of every mark in the wax. A figure can also be cast hollow: if the model is built over a core of clay and the wax is only a thin layer, the metal fills only the space left by the wax. A hollow figure uses far less bronze, which was costly, and is easier to carry; it also cools more evenly, which lessens the risk of cracking.</p>
<p>The price of this freedom is that the mould is broken to release the cast, so each casting is a one-off. A workshop that wished to make many copies had to make another wax model from the first figure, a step that adds a chance of error. Casting also requires care, since a poorly vented shell may trap air and leave a hole in the figure, and flaws are often discovered only after the shell is broken. Workshops repaired them by patching, which is why close study of an old bronze often shows squares of metal let into the surface and polished to blend with the rest.</p>
<p>Because the surface of the cast records the surface of the wax, archaeologists can sometimes read the sculptor’s hand: a thumbprint in a fold of cloth, or a line where two pieces of wax were joined. A figure cast in this way thus preserves two things, the shape of the finished image and a trace of the moment in which it was made.</p>` },
  items: [
    it('lsat-rcd-25008', 2, 'detail', 'According to the passage, what happens to the wax during casting?',
      ['It is melted out of the clay shell before the metal is poured.', 'It is mixed with the bronze.', 'It is polished after the casting.', 'It is kept to make the next figure.', 'It is replaced by a second wax model.'],
      '<p>The first paragraph says the shell is heated, "the wax melts and runs out", and the molten bronze is then poured into the hollow. {A}.</p>'),
    it('lsat-rcd-25009', 2, 'detail', 'According to the passage, why can a sculptor make an arm held clear of the body in lost-wax casting?',
      ['The wax can be shaped by hand, so undercuts do not trap a mould made of pieces.', 'The arm is cast separately in every case.', 'Bronze is lighter than wax.', 'The clay shell is not broken.', 'Hollow figures cannot have arms.'],
      '<p>The second paragraph says wax allows "undercuts, such as an arm held clear of the body, that would trap a mould made in two pieces". {A}.</p>'),
    it('lsat-rcd-25010', 3, 'inference', 'The passage suggests that a bronze figure cast hollow, compared with one cast solid, would most likely be',
      ['lighter and cheaper in metal', 'heavier and more likely to crack', 'unable to show fine detail', 'impossible to repair', 'made without wax'],
      '<p>The passage says a hollow figure "uses far less bronze" and "is easier to carry", and cools more evenly. {A}.</p>'),
    it('lsat-rcd-25011', 3, 'detail', 'According to the passage, a workshop that wanted many copies of a figure had to',
      ['make a new wax model from the first figure', 'reuse the original clay shell', 'cast the figures without wax', 'avoid undercuts', 'break the first figure'],
      '<p>Each casting is a one-off because the mould is broken, so the workshop had to make another wax model from the first figure. {A}. The shell cannot be reused because it is broken.</p>'),
    it('lsat-rcd-25012', 4, 'inference', 'The passage most strongly suggests that squares of metal let into the surface of an old bronze indicate that',
      ['the casting had a flaw, such as a hole left by trapped air, that was repaired', 'the figure was cast in two pieces on purpose', 'the figure was made of different metals for beauty', 'the figure was made without wax', 'the sculptor’s thumbprint was added later'],
      '<p>The third paragraph says flaws, such as holes from trapped air, were repaired by patching, "which is why" squares of metal are found. {A}.</p>'),
    it('lsat-rcd-25013', 4, 'inference', 'It can be inferred from the passage that a thumbprint can be found on the surface of a bronze because',
      ['the cast preserves the surface of the wax model in which the thumbprint was made', 'the sculptor pressed the bronze while hot', 'the clay shell was polished with the thumb', 'thumbprints are made in bronze after casting', 'the print was added to identify the owner'],
      '<p>The last paragraph says the surface of the cast records the surface of the wax, so a mark made in the wax appears in the metal. {A}.</p>'),
    it('lsat-rcd-25014', 5, 'application', 'Which one of the following would be the best example of a drawback of lost-wax casting described in the passage?',
      ['A workshop discovers after breaking the shell that trapped air has left a hole in a figure’s shoulder.', 'A sculptor finds that wax can be shaped by hand.', 'A figure is cast with an arm held clear of the body.', 'A hollow figure turns out lighter than expected.', 'An archaeologist finds a thumbprint in a fold of cloth.'],
      '<p>The third paragraph lists the drawbacks: broken moulds, an error-prone copying step, and flaws "discovered only after the shell is broken". {A} is a flaw found late. The others are advantages or evidence.</p>')
  ],
};
})();

// ---- di-grand-jury ----
export const di_grand_jury = (() => {
// LSAT RC passage (law, detail and inference): the grand jury. Original, written for fibub.
const it = rc('p2710');
return {
  group: 'p2710',
  passage: { title: 'Passage: the jury that never hears the defence', passage: `<p>In some legal systems a person cannot be tried for a serious crime until a body of ordinary citizens has decided that the case deserves a trial. This body, the grand jury, is quite different from the jury that hears a trial. It is larger, often sixteen to twenty-three people; it meets in private; and it does not decide whether the accused is guilty, only whether the prosecutor has shown enough evidence to justify a formal charge, called an indictment. The standard is probable cause, which is far lower than the proof beyond reasonable doubt required for conviction.</p>
<p>The grand jury began as a check on the Crown. In medieval England, local residents reported suspected crimes to royal judges, and over time the body came to protect citizens against accusations that were malicious or weak. Its defenders still say that it plays this role: a prosecutor who must persuade a group of citizens before charging someone is less likely to bring a case that cannot succeed, and an innocent person may be spared the cost and shame of a public trial. The secrecy of the proceedings is also defended, since witnesses may speak more freely if they know that their words will not be repeated, and a person who is never indicted is not publicly named.</p>
<p>Critics reply that the practice has drifted from its purpose. The prosecutor presents the evidence, chooses the witnesses and advises the jurors on the law, while the accused usually has no right to appear, to be accompanied by a lawyer or to put the other side. Statistics are cited to show that grand juries almost always return the indictments that prosecutors request; a famous remark, widely quoted in the legal profession, holds that a prosecutor could persuade a grand jury to indict a sandwich. Defenders answer that the figures prove little, since prosecutors who know that a case is weak may drop it before it ever reaches the jury, so that the cases presented are those most likely to succeed.</p>
<p>The institution has survived unevenly. England, where it began, ended its use in the twentieth century and relies instead on a preliminary hearing before a magistrate, at which the defence can be present. In the United States, the federal Constitution requires an indictment by grand jury before a person may be tried for a serious federal crime, though many states have long allowed prosecutors to proceed by other means. The debate between those who see a shield for the citizen and those who see a rubber stamp for the prosecutor shows no sign of ending.</p>` },
  items: [
    it('lsat-rcd-25015', 2, 'detail', 'According to the passage, the grand jury decides whether',
      ['the prosecutor has shown enough evidence to justify a formal charge', 'the accused is guilty beyond reasonable doubt', 'the accused should be sentenced', 'the defence has proved innocence', 'the trial should be held in public'],
      '<p>The first paragraph says it "does not decide whether the accused is guilty, only whether the prosecutor has shown enough evidence to justify a formal charge". {A}.</p>'),
    it('lsat-rcd-25016', 2, 'detail', 'According to the passage, which of the following is true of the standard a grand jury applies?',
      ['It is probable cause, lower than proof beyond reasonable doubt.', 'It is proof beyond reasonable doubt.', 'It is the same as the standard at trial.', 'It is decided by the accused.', 'It is set by the defence lawyer.'],
      '<p>The passage states "The standard is probable cause, which is far lower than the proof beyond reasonable doubt required for conviction." {A}.</p>'),
    it('lsat-rcd-25017', 3, 'inference', 'The passage suggests that defenders of grand-jury secrecy believe that it',
      ['allows witnesses to speak more freely and spares people who are never indicted from being named', 'allows the accused to appear with a lawyer', 'prevents prosecutors from presenting evidence', 'makes indictments more likely', 'is required by the federal Constitution'],
      '<p>The second paragraph defends secrecy on two grounds: witnesses may speak freely and a person never indicted is not publicly named. {A}. Nothing in the passage says that the Constitution requires secrecy.</p>'),
    it('lsat-rcd-25018', 3, 'detail', 'According to the passage, critics of the grand jury object that',
      ['the accused usually cannot appear, have a lawyer present or present the other side', 'the grand jury is too small', 'it is too hard on prosecutors', 'it meets in public', 'it requires proof beyond reasonable doubt'],
      '<p>The third paragraph says "the accused usually has no right to appear, to be accompanied by a lawyer or to put the other side". {A}.</p>'),
    it('lsat-rcd-25019', 4, 'inference', 'The defenders’ reply that prosecutors may drop weak cases before they reach the jury is intended to show that',
      ['the high rate of indictments need not show that grand juries merely approve whatever prosecutors ask', 'grand juries never reject a case', 'prosecutors have no influence on grand juries', 'the standard of proof is too high', 'secrecy is unnecessary'],
      '<p>The critics use the high rate of indictments as proof of a rubber stamp; the defenders reply that the cases presented are already the strongest, so the rate "proves little". {A}.</p>'),
    it('lsat-rcd-25020', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['An accused person in England today can be present at a hearing, before a magistrate, that decides whether a case goes to trial.', 'Every state in the United States requires a grand jury for every serious crime.', 'England has expanded its use of the grand jury.', 'A grand jury hears the defence before it decides.', 'Prosecutors are not allowed to choose the witnesses.'],
      '<p>The last paragraph says England relies on "a preliminary hearing before a magistrate, at which the defence can be present". {A}. It also says many American states allow other means, and that the prosecutor chooses the witnesses before a grand jury.</p>'),
    it('lsat-rcd-25021', 5, 'application', 'Which one of the following, if true, would most support the critics’ complaint about the grand jury?',
      ['In a large sample of cases, grand juries refused to indict in only a tiny fraction, even where trial juries later acquitted in many of the cases that had been indicted.', 'Grand juries meet in private.', 'Prosecutors sometimes drop weak cases before they are presented.', 'England relies on a preliminary hearing.', 'Witnesses speak more freely in secret proceedings.'],
      '<p>Critics say the grand jury approves what prosecutors ask. A very low rate of refusal, together with later acquittals in many indicted cases, suggests that the body is not screening out weak cases. {A}. The other statements are facts the passage already gives, or points for the defenders.</p>')
  ],
};
})();

// ---- di-shark-electric-sense ----
export const di_shark_electric_sense = (() => {
// LSAT RC passage (natural science, detail and inference): the electric sense of sharks. Original, written for fibub.
const it = rc('p2808');
return {
  group: 'p2808',
  passage: { title: 'Passage: the sense that finds hidden prey', passage: `<p>Sharks, skates and rays carry a sense that humans lack: they can detect the faint electric fields that all living animals produce. Every muscle contraction, including the beat of a heart or the flick of a gill, generates a tiny voltage in the surrounding water. The detectors are pores clustered around the head, each opening onto a jelly-filled canal that ends in a cluster of sensory cells. Because the jelly conducts electricity well, a field outside the pore creates a small difference in voltage along the canal, and the cells respond to it. The pores were first described in the seventeenth century by an Italian anatomist, though their function was not understood for another three hundred years.</p>
<p>The function was demonstrated in a series of experiments in the 1960s. Researchers buried a flatfish under sand in a tank and found that a shark could locate it with no help from sight or smell. When the fish was covered with an insulating sheet, the shark ignored it, but when electrodes buried in the sand were switched on, the shark attacked them, as if they were prey. The sense is extremely sensitive: the best estimates suggest that a shark can detect a field of a few billionths of a volt across a centimetre. The range, however, is short. The field weakens quickly with distance, so the sense is useful in the last metre or so of an attack, when sight may fail in murky or dark water and when prey lies buried in the sediment.</p>
<p>The sense probably serves other purposes. Some researchers believe that sharks that migrate over long distances use it to detect the weak fields that ocean currents produce as water moves through the Earth’s magnetic field, and so to steer. Evidence for this is indirect, and the idea remains debated. Rays that bury themselves in the seabed may use the sense to detect the approach of a predator, and males of some species may use it to find females.</p>
<p>The discovery has found uses outside biology. Because the electric fields of fish are very small, a shark’s tolerance for stronger ones is limited, and fishing gear that includes a small magnet or electrode has been tested as a way of keeping sharks away from hooks intended for other species. The results so far are mixed, in part because the effect depends on distance and on the species, and no device has yet been shown to work reliably in the open sea.</p>` },
  items: [
    it('lsat-rcd-26001', 2, 'detail', 'According to the passage, the detecting pores of sharks are',
      ['clustered around the head and lead to jelly-filled canals ending in sensory cells', 'located only on the tail', 'filled with air', 'found only in rays', 'connected to the eyes'],
      '<p>The first paragraph describes "pores clustered around the head, each opening onto a jelly-filled canal that ends in a cluster of sensory cells". {A}.</p>'),
    it('lsat-rcd-26002', 2, 'detail', 'According to the passage, in the 1960s experiments the shark ignored the buried fish when',
      ['the fish was covered with an insulating sheet', 'the fish moved quickly', 'electrodes were switched on', 'the water was murky', 'the fish was lifted out of the tank'],
      '<p>The second paragraph says "When the fish was covered with an insulating sheet, the shark ignored it". {A}. When electrodes were switched on, the shark attacked them.</p>'),
    it('lsat-rcd-26003', 3, 'inference', 'The passage suggests that the electric sense of a shark is most useful',
      ['in the final stage of an attack on prey that is buried or hidden by murky water', 'at long range, for finding distant prey', 'only in clear water in daylight', 'only for males seeking females', 'for tasting food'],
      '<p>The passage says the field weakens quickly, so the sense is useful "in the last metre or so of an attack, when sight may fail". {A}.</p>'),
    it('lsat-rcd-26004', 3, 'inference', 'It can be inferred from the passage that the experiment with electrodes was designed to show that',
      ['the shark responds to an electric field even when there is no prey to see or smell', 'sharks cannot see', 'electrodes taste like fish', 'insulating sheets attract sharks', 'sharks prefer flatfish'],
      '<p>Switching on electrodes with no fish present removed other cues, and the shark attacked, showing that the field itself drew it. {A}. The experiment does not show that sharks cannot see.</p>'),
    it('lsat-rcd-26005', 4, 'detail', 'The passage says which of the following about the use of the sense for navigation?',
      ['The evidence for it is indirect and the idea is still debated.', 'It has been proved beyond doubt.', 'It has been rejected by every researcher.', 'It applies only to rays.', 'It depends on the shark’s eyesight.'],
      '<p>The third paragraph says "Evidence for this is indirect, and the idea remains debated". {A}.</p>'),
    it('lsat-rcd-26006', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['A device that emits a strong electric field could affect a shark’s behaviour at short range even if it does not work reliably at sea.', 'A shark can detect a field of any strength at any distance.', 'No device has ever been tested.', 'Magnets cannot be used in fishing.', 'Sharks are unable to sense fields stronger than those of fish.'],
      '<p>The last paragraph describes tests of gear using a magnet or electrode, with mixed results because the effect depends on distance. Combined with the short range of the sense, {A} follows. The passage says no device has yet been shown to work reliably, not that none was tested.</p>'),
    it('lsat-rcd-26007', 5, 'application', 'Which one of the following, if true, would most support the suggestion that long-distance migrants use the electric sense to steer?',
      ['Sharks fitted with devices that blocked their pores swam off course in open water while untreated sharks held their heading.', 'Sharks have pores around the head.', 'Rays bury themselves in the seabed.', 'The pores were described in the seventeenth century.', 'Prey produces voltage when muscles contract.'],
      '<p>The suggestion is that the sense helps with steering. Showing that disabling the pores spoils the heading in open water gives direct support. {A}. The others are facts about the pores or prey that do not touch navigation.</p>')
  ],
};
})();

// ---- di-vicarious-liability ----
export const di_vicarious_liability = (() => {
// LSAT RC passage (law, detail and inference): vicarious liability of employers. Original, written for fibub.
const it = rc('p2809');
return {
  group: 'p2809',
  passage: { title: 'Passage: when the employer pays for the employee’s mistake', passage: `<p>If a delivery driver runs a red light and injures a pedestrian, the injured person may sue the driver, but she may also sue the company that employed him. Under the doctrine of vicarious liability, an employer is held responsible for wrongs that an employee commits in the course of employment, even if the employer did nothing wrong and could not have prevented the act. To many people the rule seems odd, for it makes one person pay for another’s fault. The doctrine has nevertheless been part of the common law for centuries, and courts have offered several explanations for it, none of them wholly satisfying to every judge.</p>
<p>The oldest is that the employer has control. A master directed what a servant did and could be blamed for how he did it. This explanation fits poorly with modern work, in which a surgeon or a lorry driver may know far more about the task than the hospital or firm that hires them. A second explanation is economic. The employer profits from the activity and so should bear the costs that it creates, and the employer is better able than most injured people to spread those costs, through insurance and prices, across the many people who benefit. A third explanation looks to incentives: if the employer must pay when workers cause harm, it has a reason to hire carefully, train well and supervise.</p>
<p>The doctrine is limited by the requirement that the wrong occur "in the course of employment". A courier who takes a longer route to see a friend is still within it, because the detour is a small departure from his work. A courier who drives to a distant town for a weekend holiday is not. Courts have lately widened the doctrine to cover wrongs that are closely connected with what the employee was hired to do, such as a security guard who assaults a visitor he was supposed to protect. The test asks whether the employer’s enterprise created the risk of the harm.</p>
<p>The doctrine does not free the employee from liability. In principle the injured person may still sue the employee, and the employer, once it has paid, may in theory claim the money back from him. In practice this rarely happens, since employees seldom have the means to pay and employers seldom wish to sue their own staff. The result is that the loss falls, as the rule intends, on the party best placed to carry it.</p>` },
  items: [
    it('lsat-rcd-26008', 2, 'detail', 'According to the passage, under vicarious liability an employer may be held responsible even if the employer',
      ['did nothing wrong and could not have prevented the act', 'ordered the employee to commit the wrong', 'was not in business', 'had no employees', 'was not sued'],
      '<p>The first paragraph says an employer is held responsible "even if the employer did nothing wrong and could not have prevented the act". {A}.</p>'),
    it('lsat-rcd-26009', 2, 'detail', 'According to the passage, the control explanation of vicarious liability fits poorly with modern work because',
      ['a skilled worker may know more about the task than the employer who hires him', 'employers no longer hire workers', 'employees no longer cause harm', 'courts no longer decide such cases', 'insurance is unavailable'],
      '<p>The second paragraph says the control explanation "fits poorly with modern work, in which a surgeon or a lorry driver may know far more about the task" than the employer. {A}.</p>'),
    it('lsat-rcd-26010', 3, 'inference', 'The passage suggests that a courier who takes a short detour to see a friend while on a delivery',
      ['would probably still be acting in the course of employment', 'could never injure anyone', 'would free his employer from liability', 'is on a weekend holiday', 'is no longer an employee'],
      '<p>The passage says a courier who "takes a longer route to see a friend is still within" the course of employment. {A}.</p>'),
    it('lsat-rcd-26011', 3, 'detail', 'According to the passage, the incentive explanation holds that',
      ['an employer who must pay for workers’ harms has a reason to hire carefully and supervise', 'employees should pay for all harm', 'employers should avoid insurance', 'courts should ignore the employer’s profit', 'workers should not be trained'],
      '<p>The incentive explanation is that "if the employer must pay when workers cause harm, it has a reason to hire carefully, train well and supervise". {A}.</p>'),
    it('lsat-rcd-26012', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['A security guard’s assault on a visitor he was hired to protect may fall within the doctrine because the employer’s enterprise created the risk.', 'A courier on a weekend holiday trip is acting in the course of employment.', 'Employees are never sued in practice, and the law forbids it.', 'The control explanation is the only one that courts accept.', 'Employers may never claim money back from an employee.'],
      '<p>The third paragraph gives exactly this example and the test "whether the employer’s enterprise created the risk". {A}. The passage says the employee may in principle be sued and the employer may in theory claim the money back.</p>'),
    it('lsat-rcd-26013', 4, 'inference', 'The author’s account in the last paragraph suggests that',
      ['although employees remain liable in principle, the cost usually ends up with the employer', 'employees must always pay in the end', 'injured people cannot sue the employee', 'employers always sue their staff', 'insurance never covers harm'],
      '<p>The paragraph says suing employees "rarely happens" and that "the loss falls... on the party best placed to carry it", the employer. {A}.</p>'),
    it('lsat-rcd-26014', 5, 'application', 'Which one of the following, if true, would most strengthen the economic explanation for vicarious liability described in the passage?',
      ['Employers can spread the cost of employee-caused harm across customers through insurance and prices much more easily than an injured individual can bear it.', 'Courts in the past decided cases quickly.', 'Many couriers take longer routes.', 'Some surgeons know more than hospitals.', 'A master once directed a servant’s work.'],
      '<p>The economic explanation says the employer profits and can spread costs. Evidence that it can spread costs far more easily than the injured person supports it. {A}. The others bear on other explanations or on facts the passage already gives.</p>')
  ],
};
})();

// ---- di-bookbinding ----
export const di_bookbinding = (() => {
// LSAT RC passage (humanities, detail and inference): the history of the codex and its binding. Original, written for fibub.
const it = rc('p2810');
return {
  group: 'p2810',
  passage: { title: 'Passage: from scroll to bound book', passage: `<p>For several thousand years, long texts in the Mediterranean world were written on scrolls, strips of papyrus or parchment rolled around a rod. A scroll is awkward: a reader must unroll it with both hands, cannot easily find a passage in the middle and cannot write notes while it is open. Around the first century of the common era a different form appeared, the codex, in which sheets are folded, gathered into stacks and sewn together along one edge. By the fourth century the codex had largely replaced the scroll for books in daily use, though scrolls long remained in the law and in ceremony.</p>
<p>Historians still debate why the change happened. Some stress practical gains: a codex holds more text on a given quantity of material, because both sides of a sheet can be written on, whereas a papyrus roll was normally written on one side. It is easier to carry, to store flat on a shelf and to open at any page. Others point to the habits of particular groups. Early communities that circulated letters and short collections seem to have favoured the codex disproportionately, perhaps because they needed to copy and compare many short texts cheaply, and the form may have spread with them. The question is not settled, because few early codices survive, and those that do come largely from the dry sands of Egypt, which may not be typical of the world.</p>
<p>Binding methods developed with the form. The earliest codices were held by threads passed through the fold of each stack and then through the next, so that the book opened flat. Later binders added boards of wood to protect the pages and straps or clasps to hold the book shut, since parchment, which is made from animal skin, tends to curl when the air is damp. The boards were often covered in leather, and rich patrons ordered covers set with metal, ivory or jewels, treating the outside of the book as a display of wealth and rank, as a book was a rare and costly object.</p>
<p>Paper, which reached Europe from the Islamic world in the later Middle Ages, reduced the pressure to make bindings so heavy, and the invention of printing created demand for cheap bindings made in large numbers. Even so, the basic structure that the first binders devised, folded sheets sewn into stacks and attached to a spine, remains in use, and the book on a modern shelf, whatever its cover, would be recognisable to a reader in the fourth century.</p>` },
  items: [
    it('lsat-rcd-26015', 2, 'detail', 'According to the passage, one disadvantage of a scroll is that it',
      ['cannot easily be opened at a passage in the middle', 'is too heavy to carry', 'is written on both sides', 'cannot hold any text', 'is made of paper'],
      '<p>The passage says a reader "cannot easily find a passage in the middle". {A}. A scroll was normally written on one side, and paper came much later.</p>'),
    it('lsat-rcd-26016', 2, 'detail', 'According to the passage, a codex differs from a scroll in that a codex',
      ['is made of folded sheets sewn together along one edge', 'is rolled around a rod', 'is always made of paper', 'was used only by lawyers', 'cannot be written on both sides'],
      '<p>The passage defines the codex as sheets "folded, gathered into stacks and sewn together along one edge". {A}.</p>'),
    it('lsat-rcd-26017', 3, 'inference', 'The passage suggests that historians cannot be sure why the codex replaced the scroll partly because',
      ['few early codices survive and those that do come mostly from one dry region', 'the codex was never widely used', 'scrolls were never written on', 'parchment does not exist', 'no one has studied the question'],
      '<p>The second paragraph says "few early codices survive" and come "largely from the dry sands of Egypt, which may not be typical". {A}.</p>'),
    it('lsat-rcd-26018', 3, 'detail', 'According to the passage, binders added boards and clasps to books in order to',
      ['protect the pages and keep the book shut, since parchment tends to curl in damp air', 'make books lighter', 'allow books to be read as scrolls', 'replace stitching altogether', 'prevent anyone from copying them'],
      '<p>The third paragraph says boards protected pages and clasps held the book shut "since parchment... tends to curl when the air is damp". {A}.</p>'),
    it('lsat-rcd-26019', 4, 'inference', 'It can be inferred from the passage that early circulation of the codex was probably helped by',
      ['communities that needed to copy and compare many short texts cheaply', 'a ban on scrolls', 'the invention of printing', 'the use of paper', 'jewelled covers'],
      '<p>The passage suggests communities circulating letters and short collections "favoured the codex disproportionately". {A}. Printing and paper came much later.</p>'),
    it('lsat-rcd-26020', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['The basic structure of a modern book is much like that of the earliest codices.', 'The scroll was never used after the first century.', 'Early codices were always bound in jewelled covers.', 'Paper was invented before the codex.', 'Binding has changed beyond recognition since the fourth century.'],
      '<p>The last paragraph says the basic structure "remains in use" and a modern book "would be recognisable to a reader in the fourth century". {A}. The passage says scrolls remained in the law and in ceremony.</p>'),
    it('lsat-rcd-26021', 5, 'application', 'Which one of the following, if true, would most support the view that practical gains explain the rise of the codex?',
      ['In tests, readers who consulted a passage in a codex found it far faster than readers using a scroll, and a codex of a given text used much less material.', 'Rich patrons ordered covers set with jewels.', 'Scrolls remained in use in ceremony.', 'Parchment is made from animal skin.', 'Paper reached Europe in the later Middle Ages.'],
      '<p>The practical-gains view rests on saving material and ease of finding a passage. Evidence of both supports it directly. {A}. The others concern decoration, ceremony or later history.</p>')
  ],
};
})();

// ---- di-whistleblower-protection ----
export const di_whistleblower_protection = (() => {
// LSAT RC passage (law, detail and inference): whistleblower protection statutes. Original, written for fibub.
const it = rc('p2908');
return {
  group: 'p2908',
  passage: { title: 'Passage: protecting the employee who speaks up', passage: `<p>A whistleblower is an employee who reports wrongdoing inside an organisation to someone in a position to act, whether a regulator, a journalist or a higher official. Employers have long punished such employees by dismissal, demotion or quiet exclusion, and employment law in many countries once offered little protection, because it treated the relationship between employer and employee as a private matter in which either side could end the job at will. Over the past half-century, statutes in several countries have created protection, though their form varies.</p>
<p>The statutes generally require an employee to show three things. First, that the information concerned a type of wrongdoing the law covers, such as fraud, safety violations or the endangering of public health. Second, that it was reported to an appropriate recipient, with internal channels often preferred to external ones. Third, that the report was made in good faith, in the sense that the employee reasonably believed it to be true. If those conditions are met, an employee who is dismissed may seek reinstatement or compensation. In some systems the burden then shifts: once the employee shows that she reported and was punished, the employer must prove that the punishment was for some other reason.</p>
<p>Critics of such statutes worry that their lines discourage the very reports they are meant to encourage. An employee who goes first to a journalist may lose protection that an employee who first told a manager would have kept, even if she feared that the manager was implicated. A reasonable-belief test leaves her uncertain, at the time she acts, whether a tribunal will later find her belief reasonable. Some lawyers advise employees to keep records and to seek advice before reporting, which assumes resources that few employees have.</p>
<p>Supporters answer that some structure is needed. A rule shielding any disclosure to anyone would expose organisations to leaks of legitimate trade secrets and to false accusations that damage reputations before they can be investigated. The statutes seek a balance: they protect disclosures made in a way likely to lead to correction of the problem, and withhold protection from those that serve only to cause harm. Whether a particular statute strikes the balance well is debated, but few suggest a return to the at-will rule, since many cases of concealed wrongdoing have come to light only because an employee spoke up. Employers, for their part, point out that an accusation can harm a business badly even when it later proves false.</p>` },
  items: [
    it('lsat-rcd-27001', 2, 'detail', 'According to the passage, employment law once gave whistleblowers little protection because',
      ['it treated employment as a private matter in which either side could end the job at will', 'it forbade employees to report fraud', 'regulators refused to receive reports', 'courts could not award compensation', 'journalists were not allowed to publish'],
      '<p>The first paragraph says the relationship was treated "as a private matter in which either side could end the job at will". {A}.</p>'),
    it('lsat-rcd-27002', 2, 'detail', 'Which one of the following is stated in the passage to be something the statutes generally require an employee to show?',
      ['That she reasonably believed her report to be true', 'That she first told a journalist', 'That she had kept records for a year', 'That the employer had already been fined', 'That she had been demoted before reporting'],
      '<p>The second paragraph lists the third requirement as good faith, in the sense that "the employee reasonably believed it to be true". {A}. Internal channels are often preferred, so going first to a journalist is not required.</p>'),
    it('lsat-rcd-27003', 3, 'detail', 'According to the passage, in some systems an employee who has shown that she reported and was punished',
      ['need not go further, because the employer must then prove that the punishment had some other reason', 'must also prove that the employer acted in bad faith', 'loses protection unless she used an internal channel', 'receives automatic reinstatement', 'must pay the employer’s costs'],
      '<p>The second paragraph says "the burden then shifts" to the employer to prove another reason. {A}.</p>'),
    it('lsat-rcd-27004', 3, 'inference', 'The passage suggests that an employee who fears that her manager is implicated in wrongdoing and who goes first to a journalist',
      ['may lose a protection that she would have kept had she told the manager first', 'will always be reinstated', 'cannot be protected by any statute', 'must have reported in bad faith', 'will receive compensation'],
      '<p>The third paragraph says she "may lose protection that an employee who first told a manager would have kept, even if she feared that the manager was implicated". {A}. The passage says "may", not "must" or "cannot".</p>'),
    it('lsat-rcd-27005', 4, 'inference', 'The passage suggests that supporters of the statutes would most likely oppose a rule that',
      ['protected any disclosure made to anyone, whatever the way it was made', 'protected disclosures made in a way likely to lead to correction', 'allowed reinstatement for dismissed employees', 'preferred internal reporting channels', 'shifted the burden to the employer in some cases'],
      '<p>The fourth paragraph says that a rule shielding any disclosure to anyone would expose organisations to leaks of trade secrets and false accusations. {A}. The other rules are features the supporters accept.</p>'),
    it('lsat-rcd-27006', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['Advice to keep records and seek counsel before reporting may be out of reach for many employees.', 'Employees never report wrongdoing.', 'All countries use the same whistleblower statute.', 'Reasonable-belief tests make reporting certain to be protected.', 'Employers have always supported statutes protecting whistleblowers.'],
      '<p>The third paragraph says such advice "assumes resources that few employees have". {A}. The passage says that the statutes’ form varies among countries.</p>'),
    it('lsat-rcd-27007', 5, 'application', 'Which one of the following, if true, would most strengthen the critics’ worry described in the third paragraph?',
      ['Surveys of employees who witnessed wrongdoing found that many stayed silent because they were unsure whether the law would protect them.', 'Many employers have internal complaint channels.', 'Some statutes cover safety violations.', 'Whistleblowers sometimes seek compensation.', 'Regulators receive many reports each year.'],
      '<p>The critics’ worry is that the statutes’ lines discourage the reports they are meant to encourage. Evidence that uncertainty about protection keeps witnesses silent supports it directly. {A}. The others do not link uncertainty to silence.</p>')
  ],
};
})();

// ---- di-rock-varnish ----
export const di_rock_varnish = (() => {
// LSAT RC passage (natural science, detail and inference): desert rock varnish. Original, written for fibub.
const it = rc('p2909');
return {
  group: 'p2909',
  passage: { title: 'Passage: the dark skin of desert rocks', passage: `<p>In deserts around the world, rock faces and boulders often carry a thin, dark coating that ranges in colour from brown to blue-black and has a glossy sheen. Called rock varnish, it is rarely thicker than a sheet of paper, yet it covers vast areas. Peoples of North America and Australia once cut images into it, so that the pale rock beneath showed through the dark surface. It has attracted researchers for two centuries because it seemed to offer a way of dating surfaces and a record of climate.</p>
<p>Chemical analysis shows that the varnish is mostly clay minerals cemented by oxides of manganese and iron. The clay is dust carried by wind and settled on the rock; the manganese and iron are present in the dust and the rock in tiny amounts. The puzzle is how these metals become concentrated in the coating, since manganese is far more abundant in the varnish than in the dust around it. One explanation is that microbes living on the rock oxidise the manganese and iron, forming the oxides that cement the dust. Support comes from the finding that varnish forms faster in places where microbes are plentiful, and electron microscopes have revealed cell-like structures in it. A rival view holds that chemical reactions alone can concentrate the metals, with water from dew and rare rain dissolving them and depositing them again as it dries. Laboratory experiments have so far produced manganese-rich layers by both routes, and the matter is unsettled.</p>
<p>Dating has proved difficult. Varnish grows slowly, by perhaps a few thousandths of a millimetre in a thousand years, and the rate differs with climate and local dust supply. Early attempts to read age from thickness were therefore unreliable. A later method uses the layering within the coating: wetter periods lay down different layers from drier ones, and a layer sequence that can be matched across a region gives a relative chronology that can be tied to known climatic changes. The method has been used to date the exposure of rock surfaces by retreating glaciers and the age of rock carvings, though the results are given as wide ranges rather than exact years.</p>
<p>Researchers are also interested in the varnish for another reason. Its stable, mineral-rich layers could preserve traces of the microbes that formed them. Some scientists have suggested that similar coatings might form on the rocks of Mars and that, if they did, they would be a place to look for signs of ancient life. That remains speculation, since no such coating has been confirmed there.</p>` },
  items: [
    it('lsat-rcd-27008', 2, 'detail', 'According to the passage, rock varnish consists mostly of',
      ['clay minerals cemented by oxides of manganese and iron', 'pure manganese metal', 'dried microbes', 'volcanic glass', 'salt left by dew'],
      '<p>The second paragraph says the varnish "is mostly clay minerals cemented by oxides of manganese and iron". {A}.</p>'),
    it('lsat-rcd-27009', 2, 'detail', 'According to the passage, early attempts to read the age of varnish from its thickness were unreliable because',
      ['growth rate differs with climate and the local supply of dust', 'varnish does not grow at all', 'varnish is thicker than a sheet of paper', 'the carvings hide the layers', 'microbes remove the oldest layers'],
      '<p>The third paragraph says the growth rate "differs with climate and local dust supply", so thickness gave unreliable ages. {A}.</p>'),
    it('lsat-rcd-27010', 3, 'detail', 'The passage cites which one of the following as support for the explanation involving microbes?',
      ['Varnish forms faster where microbes are plentiful.', 'Varnish forms only on rocks with carvings.', 'Laboratory experiments show that only microbes can make manganese-rich layers.', 'Dew never dissolves metals.', 'Varnish is thickest in the driest places.'],
      '<p>The second paragraph says support comes from the finding that varnish forms faster where microbes are plentiful, and from cell-like structures seen under microscopes. {A}. The experiments produced layers by both routes.</p>'),
    it('lsat-rcd-27011', 3, 'inference', 'The passage suggests that the puzzle about rock varnish arises because',
      ['the varnish contains far more manganese than the dust from which it is largely made', 'varnish contains no metals', 'clay cannot form in a desert', 'wind never carries dust', 'varnish is only found on carvings'],
      '<p>The puzzle is "how these metals become concentrated in the coating, since manganese is far more abundant in the varnish than in the dust around it". {A}.</p>'),
    it('lsat-rcd-27012', 4, 'inference', 'If the rival explanation is correct, it follows that',
      ['manganese-rich varnish could form on a rock where no microbes live', 'varnish forms only where microbes are plentiful', 'dew has no role in forming varnish', 'varnish cannot be used for dating', 'cell-like structures cannot occur in varnish'],
      '<p>The rival view says "chemical reactions alone" can concentrate the metals. If so, microbes are not necessary, and varnish could form without them. {A}. The passage does not say that this view rules out dating.</p>'),
    it('lsat-rcd-27013', 4, 'inference', 'The passage suggests that dates obtained by matching layers are given as wide ranges most probably because',
      ['varnish grows very slowly and at rates that vary, so layers cannot be tied to exact years', 'layers are never found in varnish', 'carvings are too recent to date', 'microbes erase the layers', 'glaciers destroy the varnish'],
      '<p>The passage says growth is slow and variable, and that the layer sequence gives a "relative chronology" tied to known climatic changes, which cannot fix exact years. {A}.</p>'),
    it('lsat-rcd-27014', 5, 'application', 'Which one of the following, if true, would most undermine the use of layer sequences to date rock surfaces across a region?',
      ['Layers laid down in the same wet period differed greatly from one rock to another in the region because of local differences in dust supply and shelter.', 'Varnish grows slowly.', 'Some rocks carry carvings.', 'Manganese is rare in dust.', 'Mars has rocks.'],
      '<p>The method depends on matching one layer sequence "across a region". If layers from the same period differ greatly between rocks, matching fails. {A}. The others are facts already given or irrelevant to matching.</p>')
  ],
};
})();

// ---- di-coin-debasement ----
export const di_coin_debasement = (() => {
// LSAT RC passage (social science, detail and inference): debasement of coinage. Original, written for fibub.
const it = rc('p2910');
return {
  group: 'p2910',
  passage: { title: 'Passage: lighter coins, heavier prices', passage: `<p>Before paper money, rulers commonly paid their debts in coin, and a coin’s value rested on the weight of precious metal it held. Because a ruler controlled the mint, he could reduce the silver in each coin while keeping its face value unchanged, an act historians call debasement. A ruler who recalled coins of ten parts silver to one part copper and reissued them as seven parts silver to three of copper could stretch the same stock of silver over more coins and pay his bills with the difference. The practice was common in medieval and early modern Europe, and similar episodes are known from the Roman empire, from China and from the Islamic lands.</p>
<p>Debasement did not usually succeed for long. Merchants responded by weighing coins, demanding payment in older, heavier coins, or raising their prices. Observers in many places noted a pattern, later associated with the English financier Thomas Gresham, that bad money drives out good: when two coins of equal face value but unequal metal circulate, people spend the lighter and hoard or melt the heavier. Good coins therefore disappeared from circulation within a few years of a debasement, leaving only poorer ones in use. Prices rose, though not always in step with the loss of silver, partly because the effects spread unevenly. Governments sometimes forbade the weighing of coins, with little effect.</p>
<p>Historians once treated debasement as simple fraud by spendthrift kings, but more recent studies add nuance. Some debasements responded to shortages of silver that made it impossible to keep coin at its old weight, particularly when mining output fell or when silver flowed abroad to pay for imports. Others were carried out with the consent of assemblies who accepted that an emergency required a levy. And some rulers, having debased, later recalled the base coin and restored the good, at a cost to the treasury, to regain trust; the restoration of English coinage in the early 1560s under Elizabeth I is the best-known example.</p>
<p>The lesson that economists draw is not that debasement always failed but that it worked only as long as it was not fully understood. Each gain came at the cost of the ruler’s reputation, and subjects who expected debasement to recur began to demand a premium for accepting coin at all, which made later borrowing dearer. By the time paper money arrived, the experience with coin had taught governments, however imperfectly, that a promise to maintain value is worth more when it is believed.</p>` },
  items: [
    it('lsat-rcd-27015', 2, 'detail', 'According to the passage, debasement consisted of',
      ['reducing the precious metal in each coin while keeping its face value unchanged', 'raising the face value of coins while keeping their metal unchanged', 'replacing coins with paper money', 'melting all coins down', 'forbidding merchants to weigh coins'],
      '<p>The first paragraph defines debasement as reducing "the silver in each coin while keeping its face value unchanged". {A}.</p>'),
    it('lsat-rcd-27016', 2, 'detail', 'According to the passage, when two coins of equal face value but unequal metal circulate, people tend to',
      ['spend the lighter coin and hoard or melt the heavier', 'spend the heavier coin and hoard the lighter', 'refuse both', 'spend both equally', 'send the lighter coin abroad'],
      '<p>The second paragraph says people "spend the lighter and hoard or melt the heavier". {A}.</p>'),
    it('lsat-rcd-27017', 3, 'inference', 'The passage suggests that a ruler who debased the coinage gained because he could',
      ['make more coins from the same stock of silver', 'raise the face value of every coin', 'avoid paying any debts', 'persuade merchants to hoard good coin', 'collect silver from assemblies'],
      '<p>The first paragraph says he could "stretch the same stock of silver over more coins and pay his bills with the difference". {A}.</p>'),
    it('lsat-rcd-27018', 3, 'detail', 'According to the passage, some debasements were made because',
      ['silver had become short, for example when it flowed abroad to pay for imports', 'rulers wished to reward merchants', 'paper money had been introduced', 'mints had closed', 'assemblies had forbidden coin'],
      '<p>The third paragraph says some debasements "responded to shortages of silver" that arose "when silver flowed abroad to pay for imports". {A}.</p>'),
    it('lsat-rcd-27019', 4, 'inference', 'It can be inferred from the passage that a ruler with a reputation for debasing coin would most likely',
      ['find that lenders asked more of him for later loans', 'be offered cheaper loans', 'see merchants stop weighing coins', 'find that his coins were hoarded in preference to older coins', 'be trusted more by his subjects'],
      '<p>The last paragraph says subjects who expected debasement "demand a premium for accepting coin", which made "later borrowing dearer". {A}.</p>'),
    it('lsat-rcd-27020', 4, 'inference', 'The passage suggests that more recent studies differ from the older view of debasement mainly in that they',
      ['show that some debasements had causes or consents beyond simple fraud by rulers', 'prove that debasement never occurred', 'show that debasement always raised prices in step with lost silver', 'claim that all rulers restored the good coin', 'argue that silver was never in short supply'],
      '<p>The older view saw "simple fraud by spendthrift kings"; the newer studies add silver shortages, assemblies’ consent and restorations. {A}. The passage says prices did not always rise in step with the loss of silver.</p>'),
    it('lsat-rcd-27021', 5, 'application', 'Which one of the following, if true, would most support the economists’ lesson that debasement worked only as long as it was not fully understood?',
      ['In several cases a debasement raised revenue in its first year but less in each later year, as merchants learned to weigh coins and refuse light ones.', 'Some rulers collected taxes in silver.', 'Silver was mined in several countries.', 'Elizabeth I restored the coinage.', 'Coins were made in mints.'],
      '<p>The lesson is that gains faded as people understood what was happening. Falling returns as merchants learned to weigh coins fit that directly. {A}. The others do not show returns fading with understanding.</p>')
  ],
};
})();

// ---- di-ant-seed-dispersal ----
export const di_ant_seed_dispersal = (() => {
// LSAT RC passage (natural science, detail and inference): seed dispersal by ants. Original, written for fibub.
const it = rc('p3004');
return {
  group: 'p3004',
  passage: { title: 'Passage: plants that hire ants', passage: `<p>In dry shrublands on several continents, a large number of plant species produce seeds that carry a small, fatty attachment. The attachment is of no use to the seed itself. It is food for ants. A foraging worker finds the seed on the ground, carries it back to the nest, and there strips off and eats the fatty part, which is rich in nutrients that ants need for rearing their young. The seed, which the ants cannot digest and have no use for, is then thrown out onto a refuse heap or into an unused chamber. In effect, the plant pays the ant in food for moving its offspring. Botanists call the process ant dispersal, and they estimate that thousands of plant species depend on it.</p>
<p>What the plant gains is less obvious than it first appears. Most seeds carried by ants travel only a few metres, a far shorter distance than seeds carried by wind or by birds, so escape from the shade and crowding of the parent plant cannot be the whole benefit. Researchers have proposed two more. The first is safety. Seeds left on the surface are eaten by rodents and by other seed-eating insects, whereas a seed in an ant’s chamber is out of sight and out of reach. In an experiment in which cages kept ants away from some seeds but not others, a much larger share of the unprotected seeds was eaten by rodents within a few weeks. The second is the soil. Refuse heaps near ant nests are richer in nitrogen and phosphorus than the soil around them, and seedlings that germinate in them often grow faster, which matters on poor ground.</p>
<p>These advantages are not guaranteed, because not every ant plays the part the plant needs. Some species eat the seed itself, destroying it, and others drop the seed within centimetres of where they found it. In studies that compared ant species in the same area, the plants’ seeds were most successful where the common ants were medium-sized workers that carried the seed all the way into the nest. Seeds from which the fatty knob had been removed were mostly ignored by ants, which indicates that the attachment is what attracts them, not the seed.</p>
<p>It is notable that ant-dispersed plants are especially common in places where fires are frequent. Burning kills seeds lying on the surface, but a seed buried in a nest chamber may be deep enough to survive. This may explain why the habit is so widespread in the dry, fire-prone shrublands, though that remains a hypothesis, since the plants might equally have arisen there for some other reason, such as the poor soil.</p>` },
  items: [
    it('lsat-rcd-28001', 2, 'detail', 'According to the passage, the fatty attachment on a seed is',
      ['food for ants, which they remove and eat after carrying the seed to the nest', 'digested by the seed as it germinates', 'used by rodents to find the seed', 'a means of attaching the seed to birds', 'a source of nitrogen for the parent plant'],
      '<p>The first paragraph says the attachment "is food for ants", which strip it off and eat it in the nest. {A}.</p>'),
    it('lsat-rcd-28002', 2, 'detail', 'According to the passage, most seeds carried by ants travel',
      ['only a few metres', 'several kilometres', 'farther than seeds carried by wind', 'farther than seeds carried by birds', 'no distance at all'],
      '<p>The second paragraph says "Most seeds carried by ants travel only a few metres", far less than wind or bird dispersal. {A}.</p>'),
    it('lsat-rcd-28003', 3, 'inference', 'The passage suggests that, for most ant-dispersed plants, escape from the shade and crowding of the parent plant is',
      ['not the only benefit of dispersal by ants, and probably not the main one', 'the only benefit of dispersal by ants', 'unaffected by the ant species involved', 'a benefit larger than that of dispersal by wind', 'harmful to the seed'],
      '<p>The passage says escape "cannot be the whole benefit" and offers safety and soil as further benefits. {A}. Nothing says it is larger than wind dispersal, which carries seeds farther.</p>'),
    it('lsat-rcd-28004', 3, 'inference', 'The cage experiment described in the second paragraph most directly suggests that',
      ['ants’ removal of seeds protects many of them from rodents', 'rodents prefer seeds with fatty attachments', 'ants eat more seeds than rodents', 'cages increase the growth of seedlings', 'nitrogen determines which seeds are eaten'],
      '<p>When ants were kept away, a larger share of seeds was eaten by rodents, which implies that ants carrying seeds away protect them. {A}. The experiment says nothing about rodents’ preferences, so {B} is unsupported.</p>'),
    it('lsat-rcd-28005', 4, 'inference', 'Which one of the following, if true, is most strongly supported by the passage?',
      ['A plant whose seeds are carried only by ants that eat the seed itself would gain little from the arrangement.', 'Plants gain nothing from ant dispersal.', 'Ants gain nothing from carrying seeds.', 'Fire never kills seeds that lie on the surface.', 'All ant species move seeds equally well.'],
      '<p>The third paragraph says some ants "eat the seed itself, destroying it", which gives the plant no benefit. {A}. {E} contradicts the paragraph’s account of species that differ.</p>'),
    it('lsat-rcd-28006', 4, 'inference', 'The passage suggests that the author regards the link between fire and ant dispersal as',
      ['a plausible hypothesis that has not been established', 'a proved fact', 'something that has been disproved', 'irrelevant to the plants’ survival', 'a result of the cage experiment'],
      '<p>The last paragraph says the explanation "remains a hypothesis" because the plants may have arisen there "for some other reason". {A}.</p>'),
    it('lsat-rcd-28007', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the suggestion in the second paragraph that nutrient-rich soil is a benefit of ant dispersal?',
      ['Seeds moved by hand from ant refuse heaps to ordinary soil produced smaller seedlings than seeds left in the heaps.', 'Ants often carry seeds a short distance from the parent plant.', 'Rodents eat seeds from plants that are not carried by ants.', 'Seeds without fatty attachments are rarely carried by ants.', 'Ants prefer to carry large seeds.'],
      '<p>The suggestion is that heaps are richer soil and seedlings there grow faster. A test showing that moving seedlings out of heaps reduces growth supports that. {A}. The others bear on distance, rodents or ant preferences, not on soil.</p>')
  ],
};
})();

// ---- di-home-advantage ----
export const di_home_advantage = (() => {
// LSAT RC passage (social science, detail and inference): home advantage in team sports. Original, written for fibub.
const it = rc('p3009');
return {
  group: 'p3009',
  passage: { title: 'Passage: why teams win more at home', passage: `<p>In almost every professional team sport that has been studied, teams win more often at home than away. The size of the advantage varies from league to league and from sport to sport, but across most leagues home teams win somewhat more than half of their matches, once draws are shared out equally. The pattern is so familiar that many fans take it for granted, but it has proved unexpectedly hard to explain, and researchers disagree about which of several causes matters most.</p>
<p>The simplest explanation is travel. Visiting teams make long journeys, sleep in unfamiliar beds and may play within hours of arriving. If fatigue accounted for the advantage, it should be larger in leagues where teams travel farther, and some studies of large countries have indeed found such a pattern. But others have found that the advantage is no smaller in leagues where the teams live within an hour of each other, so travel is unlikely to be the whole answer.</p>
<p>A second explanation concerns familiarity with the pitch, its surface, its dimensions and the way the ball bounces. This seems plausible in sports where grounds differ widely, but a team that shares a stadium with another, and so has no ground of its own, does not appear to lose its advantage when playing there.</p>
<p>The third explanation concerns the crowd, and the evidence here is the most striking. In one set of experiments, referees were shown video clips of challenges between players, some with the sound of a crowd and some without. Those who heard the crowd awarded fewer fouls against the home side. Studies of real matches point the same way: when games were played in empty stadiums during a period of restrictions on public gatherings, the home advantage shrank in several leagues, and the decrease was accompanied by a fall in the number of fouls and cards given against visiting teams. Yet in most leagues the advantage did not vanish. Home teams still won more often than away teams, even with no spectators present.</p>
<p>It would be natural to conclude that referees, swayed by the crowd, explain the whole advantage. The evidence does not support so confident a claim. If the crowd were the only cause, the advantage should have disappeared in empty stadiums. Instead, the better reading is that several factors operate together, with the crowd’s influence on officials as one of the larger ones. That reading leaves open how the factors combine, and whether they combine in the same way in sports where referees make fewer subjective calls.</p>` },
  items: [
    it('lsat-rcd-28008', 2, 'detail', 'According to the passage, in most leagues studied home teams',
      ['win somewhat more than half of their matches', 'lose more often than they win', 'win all of their matches', 'win only when the crowd is large', 'win by larger margins than visiting teams'],
      '<p>The first paragraph says home teams win "somewhat more than half of their matches". {A}.</p>'),
    it('lsat-rcd-28009', 2, 'detail', 'According to the passage, in the experiments in which referees watched video clips, those who heard the crowd',
      ['awarded fewer fouls against the home side', 'awarded more fouls against the home side', 'gave no decisions', 'were less certain about the clips', 'played at home grounds'],
      '<p>The fourth paragraph reports that referees who heard the crowd "awarded fewer fouls against the home side". {A}.</p>'),
    it('lsat-rcd-28010', 3, 'inference', 'The passage suggests that, if travel fatigue fully explained the home advantage, the advantage would be',
      ['smaller in leagues whose teams live close to each other', 'the same in all leagues', 'absent from empty stadiums', 'absent when teams share a stadium', 'larger when the crowd is small'],
      '<p>The second paragraph says that if fatigue accounted for the advantage, it "should be larger in leagues where teams travel farther", so smaller where teams live close together. {A}.</p>'),
    it('lsat-rcd-28011', 3, 'inference', 'The passage most strongly suggests that a team that shares a stadium with another team',
      ['can still enjoy a home advantage', 'always loses the home advantage', 'wins every home match', 'is never affected by the crowd', 'has no travel at all'],
      '<p>The third paragraph says such a team "does not appear to lose its advantage". {A}.</p>'),
    it('lsat-rcd-28012', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['Something other than the crowd contributes to home advantage.', 'The crowd has no influence on referees.', 'Travel is the main cause of home advantage in all leagues.', 'Familiarity with the pitch fully explains home advantage.', 'Fouls were more often given against home teams in empty stadiums.'],
      '<p>The fourth paragraph says the advantage did not vanish in most leagues even without spectators, so some other cause must contribute. {A}. {B} contradicts the experiments.</p>'),
    it('lsat-rcd-28013', 4, 'inference', 'Which one of the following does the author most clearly imply?',
      ['The effect of a crowd on officials may be smaller in sports where referees make fewer subjective calls.', 'Referees never make mistakes.', 'Empty stadiums increase the advantage of home teams.', 'All causes of home advantage have been identified.', 'Fans cannot affect the outcome of matches.'],
      '<p>The last sentence leaves open whether the factors combine in the same way "in sports where referees make fewer subjective calls", which implies that the crowd’s influence on officials could differ there. {A}. {D} contradicts the passage’s claim that researchers disagree.</p>'),
    it('lsat-rcd-28014', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s conclusion that several factors operate together?',
      ['In every league studied, the home advantage disappeared entirely in empty stadiums.', 'In some leagues, teams travel long distances.', 'Referees sometimes hear crowd noise.', 'Some teams share stadiums.', 'Fans of home teams are usually more numerous.'],
      '<p>The author concludes that several factors operate together, partly because the advantage persisted in empty stadiums. If it had vanished entirely in every league, the crowd could be the sole cause, and the conclusion would be undermined. {A}. The others are consistent with several factors operating together.</p>')
  ],
};
})();

// ---- di-mutual-mistake ----
export const di_mutual_mistake = (() => {
// LSAT RC passage (law, detail and inference): mutual mistake in contracts. Original, written for fibub.
const it = rc('p3012');
return {
  group: 'p3012',
  passage: { title: 'Passage: when both sides are wrong about the same thing', passage: `<p>A contract is a bargain, and bargains are made on beliefs. Buyers and sellers assume that a field is dry, that a machine works or that a planned road will be built. Most of the time the beliefs are right and no one thinks about them. When they are wrong, the law must decide who should bear the loss. Its answer depends on the kind of mistake, and the doctrine can be set out as a series of sharply drawn distinctions.</p>
<p>The simplest case is the mutual mistake, in which both parties share a false belief about a fact that is basic to their bargain. Suppose a seller and a buyer agree a price for an old harbour warehouse, each assuming that the city will allow it to be converted into flats; unknown to both, the council withdrew its approval the month before. Many courts will allow the buyer to cancel, on the ground that the thing the parties thought they were exchanging does not exist. If instead only one side is mistaken, as when a buyer wrongly believes that the seller has agreed to include the neighbouring yard, the usual rule is that the mistaken party is held to the contract, unless the other side knew of the error or ought to have known of it.</p>
<p>Not every shared mistake qualifies. Courts distinguish a mistake about a basic fact from a mistake about the value or quality of what is sold. A buyer who pays a high price for a painting in the belief that it will rise in value, and is wrong, has no claim, because the contracts of buyers and sellers are made precisely in the face of uncertainty about the future. The same applies where one party has consciously treated a fact as doubtful. A person who buys a field “as it stands” without surveying it, knowing that the soil has not been tested, has accepted the risk of what the soil proves to be. The inquiry, in the end, is to determine who bore the risk.</p>
<p>The reasons for this limited rule are practical. If every mistaken belief could undo a contract, no seller could be sure that a sale was final, and the law would invite parties to look for mistakes only after a bargain turned sour. A narrow rule gives relief where the foundation of the agreement has failed and withholds it where a party merely regrets a decision. Critics reply that the line between a basic fact and a matter of value is blurred, and that courts reach different results on similar facts. That criticism is fair, but the difficulty may lie in applying the line rather than in the line itself.</p>` },
  items: [
    it('lsat-rcd-28015', 2, 'detail', 'According to the passage, in a case of mutual mistake both parties',
      ['share a false belief about a fact that is basic to their bargain', 'know the true facts but conceal them', 'are mistaken about different facts', 'have agreed to bear the risk', 'are mistaken only about value'],
      '<p>The second paragraph defines mutual mistake as one in which "both parties share a false belief about a fact that is basic to their bargain". {A}.</p>'),
    it('lsat-rcd-28016', 2, 'detail', 'According to the passage, when only one party is mistaken, the usual rule is that',
      ['the mistaken party is held to the contract unless the other side knew or ought to have known of the error', 'the contract is always cancelled', 'the other party must pay compensation', 'the contract is void from the start', 'the court divides the loss equally'],
      '<p>The second paragraph states this rule directly. {A}.</p>'),
    it('lsat-rcd-28017', 3, 'inference', 'The passage suggests that a buyer who pays a high price for a painting expecting it to rise in value, and is wrong, will most likely',
      ['be held to the contract, because the mistake concerns value rather than a basic fact', 'be allowed to cancel because the mistake is mutual', 'receive compensation from the seller', 'be allowed to cancel because the seller knew the painting’s value', 'have no contract at all'],
      '<p>The third paragraph says such a buyer "has no claim", because mistakes about value are not basic-fact mistakes. {A}.</p>'),
    it('lsat-rcd-28018', 3, 'inference', 'The author would most likely agree that a buyer who purchases land “as it stands” without testing the soil',
      ['has probably accepted the risk of what the soil proves to be', 'can cancel if the soil is poor', 'has made a mutual mistake', 'is protected by the rule on basic facts', 'cannot be held to the contract'],
      '<p>The third paragraph says such a buyer "has accepted the risk". {A}.</p>'),
    it('lsat-rcd-28019', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['If a seller knew that the buyer wrongly believed the yard was included, a court would be more likely to relieve the buyer.', 'A court will always relieve a party who made a mistake.', 'A mistake about the future never matters.', 'Courts always reach the same result on similar facts.', 'A party who has regrets can cancel a contract.'],
      '<p>The second paragraph says a unilateral mistake is not excused "unless the other side knew of the error or ought to have known of it". {A}. {D} contradicts the critics’ point that results differ.</p>'),
    it('lsat-rcd-28020', 4, 'inference', 'The author’s response to the criticism that the line between a basic fact and a matter of value is blurred is best described as',
      ['to grant that it is fair while suggesting the problem may lie in application rather than in the line itself', 'to deny that any such blurring exists', 'to argue that the doctrine should be abandoned', 'to claim that courts always agree', 'to say that the line should be drawn at price'],
      '<p>The final paragraph calls the criticism "fair" but suggests the difficulty "may lie in applying the line". {A}.</p>'),
    it('lsat-rcd-28021', 5, 'application', 'A seller and a buyer agree to the sale of an orchard, both believing that the water rights for it have been renewed. Unknown to both, the rights lapsed a week earlier, and without them the land has little use as an orchard. Based on the passage, a court would most likely',
      ['allow the buyer to cancel, since both are mistaken about a fact that is basic to the bargain', 'hold the buyer to the contract, since the mistake concerns value', 'hold the seller liable for the buyer’s expected profit', 'refuse relief because the buyer did not survey the land', 'refuse relief because only one party is mistaken'],
      '<p>Both share a false belief about a basic fact, the water rights, as with the warehouse and the withdrawn approval. {A}. Nothing suggests the buyer accepted the risk, and the mistake is not about value, so {B} and {D} fail; it is mutual, so {E} fails.</p>')
  ],
};
})();

// ---- di-legislative-history ----
export const di_legislative_history = (() => {
// LSAT RC passage (law, detail and inference): legislative history in interpreting statutes. Original, written for fibub.
const it = rc('p3109');
return {
  group: 'p3109',
  passage: { title: 'Passage: should judges read the debates behind a law?', passage: `<p>A statute is written in words, but the words are chosen by committees working under pressure, and no committee can foresee every case. When a judge meets a provision whose meaning is unclear, a question arises that has divided courts for generations: may she look beyond the text to the record of how the law was made? She cannot send the case back to the legislature to ask what it meant. That record, called legislative history, includes drafts, reports written by committees, and speeches made during debate.</p>
<p>The case for consulting it is easy to state. Suppose a town ordinance forbids “vehicles” in the park, and a cyclist is stopped. The word does not say whether a bicycle is a vehicle. If the committee report that accompanied the ordinance explained that the rule was aimed at cars and motorcycles, a judge who ignores the report is left to guess, and her guess may be farther from the town’s purpose than the report would have been. Supporters add that legislators rely on committee explanations when they vote, so these documents reflect what the body as a whole understood it was doing.</p>
<p>The case against is just as familiar. Only the text of a statute is voted on by the members and signed by the chief executive; a committee report is not. Reports are written by staff, and staff who want a particular result may insert into the report what they could not win in the text, knowing that a court may later read it. A single member’s speech may represent only one member’s view. With a heap of documents to choose from, a judge may find support for almost any conclusion, and a method that can justify any result has stopped constraining anyone. Opponents therefore prefer to rest on the words themselves, read in the light of the rest of the statute and of ordinary usage.</p>
<p>Many courts have settled on a middle course. They begin with the text and consult the history only if the text remains unclear after it has been read in context. They give most weight to materials that reflect what the whole body saw, such as an official report to which no one objected, and least weight to a lone statement. And they never use history to override words that are clear. This approach does not end the argument, since judges differ about when a text is “unclear”, but it keeps the history as a check on the text and not as a replacement for it.</p>` },
  items: [
    it('lsat-rcd-29001', 2, 'detail', 'According to the passage, legislative history includes',
      ['drafts, committee reports and speeches made during debate', 'only the text of the statute as signed', 'the opinions of judges in earlier cases', 'the personal letters of the chief executive', 'the rules of the court that applies the law'],
      '<p>The first paragraph lists “drafts, reports written by committees, and speeches made during debate”. {A}.</p>'),
    it('lsat-rcd-29002', 2, 'detail', 'According to the passage, one objection to relying on committee reports is that they',
      ['are written by staff and are not voted on by the members', 'are always secret', 'contradict every statute', 'are written by judges', 'cannot be read by courts'],
      '<p>The third paragraph says that only the text is voted on and signed, while reports are “written by staff”. {A}.</p>'),
    it('lsat-rcd-29003', 3, 'inference', 'The passage suggests that supporters of consulting legislative history would most likely agree that',
      ['members of a legislature may rely on committee explanations when they vote', 'a committee report is binding on a court', 'speeches by a single member always outweigh the text', 'drafts should be written by judges', 'the text of a statute is never unclear'],
      '<p>Paragraph 2 reports the supporters’ claim that “legislators rely on committee explanations when they vote”. {A}. The passage does not say that any report is binding.</p>'),
    it('lsat-rcd-29004', 3, 'inference', 'The author’s description of the objection that a judge “may find support for almost any conclusion” most strongly suggests which one of the following?',
      ['A method that lets a judge reach whatever result she prefers does little to limit her.', 'Judges should never read anything except the statute’s text.', 'Legislative history is always written by dishonest staff.', 'Statutes are usually clear.', 'Courts should ignore the purpose of a law.'],
      '<p>The sentence concludes that “a method that can justify any result has stopped constraining anyone”. {A}. The passage does not say that history should always be ignored, since it describes a middle course.</p>'),
    it('lsat-rcd-29005', 4, 'inference', 'It can be inferred from the passage that, on the middle course described, a judge would most likely give the greatest weight to',
      ['an official committee report that the whole body saw and that no member objected to', 'a single member’s speech made during the debate', 'a draft that was later rewritten', 'a staff note written after the law took effect', 'a newspaper article about the vote'],
      '<p>The fourth paragraph gives most weight to “an official report to which no one objected” and least to a lone statement. {A}.</p>'),
    it('lsat-rcd-29006', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['Courts that follow the middle course may still disagree among themselves about whether a particular text is unclear.', 'Courts that follow the middle course always reach the same result.', 'The text of a statute can be overridden by a clear committee report.', 'Only legislative history can show what a word means.', 'Staff never influence the content of a statute.'],
      '<p>The last paragraph says the approach “does not end the argument, since judges differ about when a text is ‘unclear’”. {A}. The same paragraph says history never overrides clear words.</p>'),
    it('lsat-rcd-29007', 5, 'application', 'A statute forbids “noisy tools” on a building site after eight in the evening, and it is unclear whether a radio is such a tool. An official report to which no member objected states that the rule was meant to stop machinery that disturbs neighbours and not music. A single member’s speech says the rule should cover radios. Based on the passage, a court following the middle course would most likely',
      ['hold that the radio is not covered, because the text is unclear and the official report carries the most weight', 'hold that the radio is covered, because the single member’s speech was the most vivid', 'decline to decide the case, because the text is unclear', 'ignore the report, because staff wrote it', 'conclude that the statute is void'],
      '<p>The text is unclear, so the court may consult the history. It gives most weight to the official report and least to a lone statement. {A}. It would not ignore the report merely because staff wrote it, as the third paragraph’s opponents would, since the middle course admits such reports.</p>')
  ],
};
})();

// ---- di-elephant-infrasound ----
export const di_elephant_infrasound = (() => {
// LSAT RC passage (natural science, detail and inference): elephant calls too low to hear. Original, written for fibub.
const it = rc('p3110');
return {
  group: 'p3110',
  passage: { title: 'Passage: calls that travel under the human ear', passage: `<p>Anyone who has stood near an elephant has felt, rather than heard, a rumble that seems to come from the animal’s chest. The sound is real, and much of it lies below twenty cycles a second, the frequency below which the human ear stops registering sound. Such infrasound has an unusual property. Because low frequencies lose energy slowly as they pass through air and are bent less by trees and hills, they can carry for several kilometres, far beyond the reach of a high-pitched call. For animals that live in family groups and range over hundreds of square kilometres, a voice that carries so far could be a considerable advantage.</p>
<p>The first good evidence that elephants use this advantage came from playback experiments. Researchers recorded a female’s rumble, played it through a loudspeaker some distance from a family group, and watched the group’s response. When the call came from a familiar female, the group often answered and moved toward the speaker; when the same speaker played the call of an unfamiliar female, the group bunched together and moved away. The responses occurred at distances of more than a kilometre, which a quiet call at ordinary frequencies would be unlikely to cross. A call of this sort, then, conveys not only a presence but an identity.</p>
<p>The calls are not made at random times. Observers have found that elephants rumble most often in the early morning and in the evening, when the air near the ground is cooler than the air above it. On such occasions a layer of cool air traps the sound and lets it travel further than at midday, when rising warm air scatters it. Some researchers argue that the animals have, in effect, learned the best hours for long-distance conversation. Others point out that the same hours are those when elephants are most active for other reasons, such as moving to water, and the question is unsettled.</p>
<p>A more speculative claim is that elephants also listen through the ground. A strong rumble sets up a faint vibration in the soil, and the thick pads of an elephant’s feet may be able to pick it up. A few experiments suggest that elephants lift a foot or lean forward when a distant call is played. The evidence is thinner than for the airborne calls, because the effects of ground and air are difficult to separate, and the claim should be regarded as a good idea that has not yet been established.</p>` },
  items: [
    it('lsat-rcd-29008', 2, 'detail', 'According to the passage, low-frequency sound can travel far because it',
      ['loses energy slowly in air and is bent less by trees and hills', 'is louder than high-pitched sound', 'is produced only by large animals', 'is heard best by the human ear', 'travels faster than light'],
      '<p>The first paragraph says low frequencies “lose energy slowly” and “are bent less by trees and hills”. {A}.</p>'),
    it('lsat-rcd-29009', 2, 'detail', 'According to the passage, in the playback experiments the family group responded to an unfamiliar female’s call by',
      ['bunching together and moving away from the speaker', 'answering and moving toward the speaker', 'ignoring the call completely', 'dispersing in all directions', 'making no sound'],
      '<p>The second paragraph says the group “bunched together and moved away”. {A}. Answering and approaching was the response to a familiar female.</p>'),
    it('lsat-rcd-29010', 3, 'inference', 'The passage suggests that the results of the playback experiments support which one of the following?',
      ['Elephants can tell one individual’s call from another’s.', 'Elephants cannot hear sounds above twenty cycles a second.', 'Elephants answer every call they hear.', 'Elephants respond only to calls from their own family group.', 'Elephants hear through their feet.'],
      '<p>The groups responded differently to familiar and unfamiliar callers, so the call carries “an identity”. {A}. The experiments do not show that elephants answer every call or hear through their feet.</p>'),
    it('lsat-rcd-29011', 3, 'inference', 'It can be inferred from the passage that a rumble made at midday, compared with one made in the early morning, would most likely',
      ['travel a shorter distance, because rising warm air scatters it', 'travel further, because the air is hot', 'be inaudible to elephants', 'be lower in frequency', 'be heard through the feet only'],
      '<p>The third paragraph says that at midday “rising warm air scatters” the sound, while a layer of cool air in the morning or evening traps it. {A}.</p>'),
    it('lsat-rcd-29012', 4, 'inference', 'The passage most strongly supports which one of the following statements about the claim that elephants listen through the ground?',
      ['It rests on less evidence than the claim about airborne calls because the effects of ground and air are hard to separate.', 'It has been proved by experiments on elephants’ feet.', 'It has been disproved by playback experiments.', 'It was the first claim about elephant calls to be tested.', 'It is supported by the observation that elephants rumble at midday.'],
      '<p>The last paragraph says the evidence “is thinner” because ground and air effects are difficult to separate, and calls the claim a good idea “not yet been established”. {A}.</p>'),
    it('lsat-rcd-29013', 4, 'inference', 'The author’s statement that elephants rumble most often in the early morning and evening is presented as',
      ['an observation whose explanation is disputed', 'proof that elephants have learned the best hours for calling', 'a result that contradicts the playback experiments', 'evidence that elephants cannot hear at midday', 'an example of ground-borne sound'],
      '<p>Some researchers argue that the animals have learned the best hours; others say those hours are also times of other activity, and “the question is unsettled”. {A}.</p>'),
    it('lsat-rcd-29014', 5, 'application', 'Which one of the following, if true, would most support the claim that elephants detect calls through their feet?',
      ['When a call was played through the air only, with the ground isolated by a thick mat, elephants did not respond, but when vibrations were sent through the soil alone, elephants lifted a foot and turned toward the speaker.', 'Elephants rumble more often when the air is cool.', 'Elephants answer calls from familiar females more often than from strangers.', 'Elephants’ feet are thick.', 'Elephants travel to water in the early morning.'],
      '<p>The author says ground and air effects are hard to separate. A test that separates them, with a response only to ground vibration, would support the claim. {A}. The other facts are in the passage already or do not separate the two routes.</p>')
  ],
};
})();

// ---- di-fingerprint-evidence ----
export const di_fingerprint_evidence = (() => {
// LSAT RC passage (law, detail and inference): fingerprint evidence in court. Original, written for fibub.
const it = rc('p3208');
return {
  group: 'p3208',
  passage: { title: 'Passage: how certain is a fingerprint match?', passage: `<p>For most of a century, courts treated fingerprint evidence as nearly beyond question. An examiner would compare a mark found at a scene with a print taken from a suspect, find a set of matching ridge details, and testify that the two came from the same finger. The examiner did not say that the match was probable. The testimony was usually that the mark had been made by the suspect’s finger “to the exclusion of all others”, a form of words that left a jury with nothing to weigh. The confidence was understandable. No two people had ever been found to have the same prints, and the method had a long record of use by police.</p>
<p>Closer study has shown that the confidence went further than the evidence. The claim that no two prints are alike is likely true of complete, clean prints, but a mark left at a scene is rarely complete or clean. It may be smeared, partial or overlaid with other marks, and it may show only a fraction of the finger. The question that matters in a case is not whether two perfect prints could ever be identical but whether a poor mark could be mistaken for a match with the wrong person. Studies of that question have found that examiners sometimes make errors, especially when a mark is poor, and when they are told in advance that a suspect has confessed. The error rate is low, but it is not zero, and it is higher than the older testimony implied.</p>
<p>These findings do not mean that fingerprints are worthless. A comparison by a trained examiner remains strong evidence, and the great majority of identifications are probably correct. What the findings undermine is the form in which the evidence has been given. Some courts now require examiners to say that a mark is “consistent with” a suspect’s print, or to state a level of confidence rather than certainty. Others insist that an examiner should make a first judgement of a mark before seeing the suspect’s print, so that knowledge of the suspect does not colour what the examiner sees in it.</p>
<p>Such reforms ask courts to accept that the strength of evidence comes in degrees. That is harder for a jury than a simple declaration, but it is also more honest. A juror who hears that the examiner is very confident, but not certain, can combine the evidence with other facts in the case, such as whether the suspect had any reason to be at the scene. A juror who hears that the match is certain has no reason to look any further.</p>` },
  items: [
    it('lsat-rcd-30001', 2, 'detail', 'According to the passage, the older form of testimony by fingerprint examiners was that a mark had been made by a suspect’s finger',
      ['“to the exclusion of all others”', 'with a stated percentage of probability', 'only if the suspect had confessed', 'unless the print was smeared', 'on the basis of a first judgement made before seeing the print'],
      '<p>The first paragraph quotes this form of words. {A}. The “first judgement” procedure is one of the later reforms in the third paragraph.</p>'),
    it('lsat-rcd-30002', 2, 'detail', 'The passage says that studies have found that examiners sometimes make errors, especially when',
      ['a mark is poor and they have been told in advance that a suspect confessed', 'the suspect has refused to give a print', 'the print was taken by police', 'the mark was found in a clean location', 'the examiner has worked for many years'],
      '<p>The second paragraph says errors are more frequent “when a mark is poor, and when they are told in advance that a suspect has confessed”. {A}.</p>'),
    it('lsat-rcd-30003', 3, 'inference', 'The passage most strongly suggests that a complete, clean fingerprint',
      ['is much less likely to be mistaken for another person’s than a smeared partial mark is', 'is never found at a crime scene', 'cannot be compared with a suspect’s print', 'is identical in two different people', 'is always correctly matched by examiners'],
      '<p>The author says the claim that no two prints are alike is likely true of complete, clean prints, and that the real problem lies with poor marks. {A}. The passage does not say that examiners are never wrong with clean prints.</p>'),
    it('lsat-rcd-30004', 3, 'inference', 'The author would most likely agree that a juror who is told that an examiner is “very confident, but not certain”',
      ['is better placed to weigh the evidence together with other facts than a juror told the match is certain', 'should disregard the fingerprint evidence', 'must conclude that the suspect is innocent', 'has less information than a juror told the match is certain', 'will be unable to reach any verdict'],
      '<p>The final paragraph says such a juror “can combine the evidence with other facts in the case”, while a juror told of certainty has no reason to look further. {A}.</p>'),
    it('lsat-rcd-30005', 4, 'function', 'The author mentions that examiners should make a first judgement before seeing the suspect’s print primarily to',
      ['illustrate a reform intended to prevent knowledge of the suspect from colouring the examiner’s view of the mark', 'show that examiners are dishonest', 'argue that fingerprints should not be used in courts', 'explain how ridge details are measured', 'suggest that confessions are unreliable'],
      '<p>The passage gives the reason directly: “so that knowledge of the suspect does not colour what the examiner sees”. {A}. The reform addresses bias and does not imply dishonesty.</p>'),
    it('lsat-rcd-30006', 4, 'inference', 'It can be inferred from the passage that the question “could a poor mark be mistaken for a match with the wrong person?” is more relevant to actual cases than the question “could two perfect prints be identical?” because',
      ['marks found at scenes are usually incomplete or unclear', 'courts do not accept perfect prints', 'perfect prints are always identical', 'examiners cannot read perfect prints', 'poor marks are usually left by innocent people'],
      '<p>The second paragraph says a mark at a scene “is rarely complete or clean”. {A}. The passage does not say that perfect prints are identical.</p>'),
    it('lsat-rcd-30007', 5, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['The older testimony conveyed more certainty than the available evidence justified, though the underlying method remains valuable.', 'Fingerprint examiners are no more accurate than a guess.', 'No court has changed the way it takes fingerprint evidence.', 'The error rate for fingerprint comparison is exactly zero.', 'Examiners should never be told anything about a case.'],
      '<p>The passage says the confidence “went further than the evidence” while the evidence “remains strong”. {A}. The passage says that some courts have changed the form of testimony, and the error rate is low but not zero.</p>')
  ],
};
})();

// ---- di-double-entry ----
export const di_double_entry = (() => {
// LSAT RC passage (social science, detail and inference): bookkeeping. Original, written for fibub.
const it = rc('p3209');
return {
  group: 'p3209',
  passage: { title: 'Passage: why every entry in the ledger is written twice', passage: `<p>A medieval Italian merchant who wanted to know how his business stood had a problem. His business might involve a shipment in transit, a loan to a cousin, goods in a warehouse and a debt to a banker, and no single number could say how these things added up. Bookkeeping was the answer, and the method that came to dominate commerce was double entry, in which every transaction is recorded twice, once as a source and once as a destination. If the merchant paid a banker, the cash account fell and the debt to the banker fell by the same amount. At any moment the accounts as a whole should balance.</p>
<p>The advantage of the method is often said to be accuracy. If the totals do not balance, there is an error somewhere, and the merchant knows that he must look for it. This benefit is real, but it is limited: the method detects only some mistakes. If a clerk enters the wrong amount on both sides, the books will balance and be wrong. A more significant advantage is that double entry makes the merchant treat his business as a connected whole. Every payment must be a payment from something to something, so a sum of money cannot appear or vanish without an explanation. The account of the loan to the cousin cannot be quietly forgotten, since it sits on the books as an asset until the cousin repays it or the merchant writes it off.</p>
<p>Historians have also pointed to a social consequence. Records of this kind could be shown to partners, a court or a lender, and audited by someone who had never met the merchant. A man with clear books could raise money more cheaply, and partnerships could grow beyond groups of relatives who trusted one another on sight. Some scholars have gone further and claimed that double entry was a cause of the rise of capitalism. That claim is hard to test, since societies with no such method have built large commercial systems and societies that used it have remained small. It is safer to say that the method made some organisation easier.</p>
<p>The method has also been criticised for what it leaves out. The books record only what can be given a price, and a trading house that is losing the goodwill of its customers will see nothing in its accounts until the lost trade shows up in sales. A merchant who looked only at the ledger would be well informed about the past and poorly warned about the future. This is no argument against keeping books, only a reminder that the numbers are a summary of what has already been counted.</p>` },
  items: [
    it('lsat-rcd-30008', 2, 'detail', 'According to the passage, in double-entry bookkeeping a transaction is recorded',
      ['twice, once as a source and once as a destination', 'only when it involves cash', 'once, in the account of the cousin', 'only if the merchant has trusted the partner', 'in a separate ledger for each partner'],
      '<p>The first paragraph says every transaction “is recorded twice, once as a source and once as a destination”. {A}.</p>'),
    it('lsat-rcd-30009', 2, 'detail', 'The passage says that double entry would fail to reveal an error in which',
      ['a clerk enters the same wrong amount on both sides of a transaction', 'the totals of the accounts do not balance', 'a payment is recorded from nothing to something', 'a loan is repaid', 'a debt to a banker is reduced'],
      '<p>The second paragraph says that in such a case “the books will balance and be wrong”. {A}.</p>'),
    it('lsat-rcd-30010', 3, 'inference', 'The passage suggests that, in a business using double entry, a loan to a relative that is never repaid',
      ['would remain on the books as an asset until the merchant formally wrote it off', 'would be recorded as a payment from the cousin', 'would make the accounts fail to balance', 'would automatically reduce the debt to a banker', 'would not be recorded at all'],
      '<p>The second paragraph says the loan “sits on the books as an asset until the cousin repays it or the merchant writes it off”. {A}.</p>'),
    it('lsat-rcd-30011', 3, 'inference', 'The author would most likely agree with which one of the following statements about the claim that double entry caused the rise of capitalism?',
      ['The claim is difficult to prove, since some societies without the method built large commercial systems.', 'The claim has been proved by the history of Italian cities.', 'The claim is false because double entry was not accurate.', 'The claim is supported by the fact that all large societies used the method.', 'The claim is irrelevant to the study of bookkeeping.'],
      '<p>The author says the claim is “hard to test” and notes societies without the method that built large systems and societies with it that stayed small. {A}.</p>'),
    it('lsat-rcd-30012', 4, 'function', 'The author mentions a trading house that is losing the goodwill of its customers primarily to',
      ['show that the books record only what has already been counted and priced', 'prove that goodwill has no value', 'argue that double entry is inaccurate', 'explain how lenders audit accounts', 'illustrate the social consequences of double entry'],
      '<p>The example illustrates the limit stated in the last paragraph: the numbers are “a summary of what has already been counted”. {A}.</p>'),
    it('lsat-rcd-30013', 4, 'inference', 'It can be inferred from the passage that a partnership which relied on clear books would be',
      ['able to grow beyond a group of relatives who trusted each other on sight', 'unable to raise money from a lender', 'protected against every kind of error', 'forced to employ only relatives', 'less open to audit than one without books'],
      '<p>The third paragraph says books let “partnerships could grow beyond groups of relatives who trusted one another on sight”. {A}. The method does not protect against every error, as the second paragraph shows.</p>'),
    it('lsat-rcd-30014', 5, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['The value of double entry lies more in the way it makes a business visible as a connected whole than in its power to catch errors.', 'Double entry catches every mistake a clerk can make.', 'Capitalism could not have developed without double entry.', 'Merchants who used double entry could predict the future of their trade.', 'The books of a trading house show everything about its customers’ goodwill.'],
      '<p>The author calls the connected-whole benefit “a more significant advantage” than accuracy, which is “limited”. {A}. The remaining options contradict the passage’s statements about errors, causes of capitalism, forecasting and goodwill.</p>')
  ],
};
})();

// ---- di-lake-seiches ----
export const di_lake_seiches = (() => {
// LSAT RC passage (natural science, detail and inference): standing waves in lakes. Original, written for fibub.
const it = rc('p3210');
return {
  group: 'p3210',
  passage: { title: 'Passage: the slow tide in a long lake', passage: `<p>On a calm day after a night of strong wind, the water at one end of a long lake may stand a hand’s breadth higher than the other. When the wind drops, the water does not simply level itself and rest. It swings back, overshoots, and sets up a slow rocking motion from end to end, like water sloshing in a bath. The rocking is called a seiche, and in a large lake it may take hours for a single swing, and it may continue for days. Observers who have not heard of the phenomenon sometimes report it as a mysterious tide on a body of water that has no tides.</p>
<p>The period of the rocking, the time for one full swing, depends on two things only: the length of the basin and the depth of the water. In a long, deep lake the period is long; in a short, shallow pond it is brief. For a simple basin, the period is about twice the length divided by the speed at which a wave travels in water of that depth. Since that speed depends on depth, a lake that is deeper in the middle than at the ends will rock at a different rate from a flat-bottomed tank of the same length. Lakes may also have more than one pattern of rocking at once, with a second pattern that has a stationary line in the middle and water rising at one end while it falls at the other.</p>
<p>The cause is not always the wind. A sudden change in air pressure over part of a lake, a passing storm or an earthquake can all start a seiche, and large earthquakes have set off rocking in lakes thousands of kilometres from the shaking. In harbours and bays the effect can be dangerous. A harbour whose natural period matches the period of arriving waves will amplify them, in the way that a child on a swing goes higher when pushed at the right moment, and ships moored in such a harbour have been torn from their lines when no storm was visible.</p>
<p>Because the period depends on the basin alone, a seiche can be used as a measuring tool. If the period is known and the depth is known, the length can be worked out, and the reverse is also possible. Records of water level kept in a port for many years show the same periods again and again, and the pattern is a fingerprint of the basin’s shape. The lake that rocked for days after the wind has therefore left a signature that can be read long after the storm has passed.</p>` },
  items: [
    it('lsat-rcd-30015', 2, 'detail', 'According to the passage, the period of a seiche depends on',
      ['the length of the basin and the depth of the water', 'the temperature of the water and the strength of the wind', 'the number of ships in a harbour', 'the age of the lake', 'only the speed of the wind that started it'],
      '<p>The second paragraph says the period “depends on two things only: the length of the basin and the depth of the water”. {A}. The wind may start the motion but does not set its period.</p>'),
    it('lsat-rcd-30016', 2, 'detail', 'The passage mentions all of the following as possible causes of a seiche EXCEPT',
      ['a rise in the temperature of the water', 'strong wind', 'a change in air pressure over part of the lake', 'a passing storm', 'an earthquake'],
      '<p>The third paragraph lists wind, pressure change, storm and earthquake. {A} is not mentioned as a cause in the passage, so it is the exception.</p>'),
    it('lsat-rcd-30017', 3, 'inference', 'The passage suggests that, other things being equal, a seiche in a long, shallow lake compared with one in a long, deep lake would have',
      ['a longer period, since waves travel more slowly in shallow water', 'a shorter period, since the water is shallow', 'no period at all', 'the same period, since the lakes are equally long', 'a period that depends only on the wind'],
      '<p>The period is about twice the length divided by the wave speed, and speed depends on depth; shallower water means slower waves and so a longer period. {A}. The depth matters even when length is equal.</p>'),
    it('lsat-rcd-30018', 3, 'inference', 'The passage suggests that the ships torn from their moorings in a harbour with no visible storm were',
      ['affected by waves whose period matched the natural period of the harbour', 'struck by a tide caused by the moon', 'moved by a seiche that lasted only a minute', 'damaged by an earthquake that was felt locally', 'carried by water that was shallower than usual'],
      '<p>The third paragraph says a harbour whose natural period matches the arriving waves amplifies them. {A}. The passage says the lake has no tides, so tide is not the explanation.</p>'),
    it('lsat-rcd-30019', 4, 'function', 'The author mentions a child on a swing primarily in order to',
      ['illustrate how repeated pushes at the right time can increase a swinging motion', 'argue that seiches are harmless', 'show that harbours are shaped like swings', 'explain why a lake has no tide', 'suggest that children are affected by seiches'],
      '<p>The comparison illustrates the amplification of waves whose period matches the harbour’s. {A}.</p>'),
    it('lsat-rcd-30020', 4, 'inference', 'The passage most strongly supports which one of the following about a lake whose depth varies from end to end?',
      ['Its period would differ from that of a flat-bottomed tank of the same length.', 'It would have no seiche.', 'Its period would equal that of a shallow pond.', 'Its seiche would last only a few minutes.', 'Its period would depend only on the wind.'],
      '<p>The second paragraph says a lake that is deeper in the middle than at the ends “will rock at a different rate from a flat-bottomed tank of the same length”. {A}.</p>'),
    it('lsat-rcd-30021', 5, 'application', 'A researcher knows a lake’s depth and has a record that shows its seiche period. Which one of the following could the researcher most reasonably do on the basis of the passage?',
      ['Work out the approximate length of the basin from the period and the speed of waves at that depth', 'Predict the date of the next earthquake', 'Show that the lake has tides', 'Determine the strength of the wind that started the seiche', 'Prove that the lake’s depth is the same at every point'],
      '<p>The final paragraph says the length can be worked out if the period and depth are known. {A}. The passage says nothing about predicting earthquakes or the strength of the original wind, and the lake has no tides.</p>')
  ],
};
})();

// ---- di-assumption-of-risk ----
export const di_assumption_of_risk = (() => {
// LSAT RC passage (law, detail and inference): assumption of risk and the foul ball. Original, written for fibub.
const it = rc('p3309');
return {
  group: 'p3309',
  passage: { title: 'Passage: the spectator, the foul ball and the broken railing', passage: `<p>A spectator who is struck by a foul ball at a baseball game will usually lose a lawsuit against the club. Courts explain that she assumed the risk. The doctrine of assumption of risk holds that a person who voluntarily takes part in an activity, or watches it from a place where the danger is plain, accepts the dangers that belong to it and cannot hold others responsible when those dangers cause harm. For much of the nineteenth and twentieth centuries the doctrine worked as a complete defence: if the plaintiff had known of a danger and gone ahead, nothing more needed to be asked.</p>
<p>Over time, courts became uneasy with so blunt a rule. In employment cases, a worker who stayed in a dangerous factory could be said to have assumed the risk, though the alternative was to lose his wages. Judges began to ask whether the choice had been free and whether the plaintiff had truly understood the danger. When many jurisdictions adopted rules that divide the blame between plaintiff and defendant according to fault, the old defence seemed less necessary, since a careless plaintiff could have damages reduced without being barred altogether.</p>
<p>The doctrine did not disappear; it changed its work. Courts now distinguish two ideas that were once run together. In the first, the plaintiff knew of a specific risk created by the defendant’s carelessness, such as a broken railing, and chose to go on. This is now generally treated as one kind of fault, to be weighed against the defendant’s. In the second, the risk is inherent in the activity itself, such as the foul ball, the tackle or the fall on a ski slope. Here courts often say that the defendant owed no duty to remove the risk, because removing it would change the activity. A club need not net the whole of the stadium; it need only protect some seats for those who wish to be sheltered, and it must keep in repair what it has built.</p>
<p>The change explains why the same word can lead to different results. A spectator who sits behind home plate in an unprotected seat and is struck by a ball has met an inherent risk, and the club owes her nothing for it. A spectator who is hurt when a defective railing gives way has not, because nothing about baseball requires a stand to be unsound. In the second case the club’s liability is not removed by the fact that she knew the stadium to be old; at most her damages are reduced if she should have avoided the railing.</p>` },
  items: [
    it('lsat-rcd-31001', 2, 'detail', 'According to the passage, for much of the nineteenth and twentieth centuries assumption of risk',
      ['worked as a complete defence if the plaintiff had known of the danger and gone ahead', 'applied only to employees in factories', 'was replaced by a rule dividing blame', 'was used only in cases of sports injuries', 'required proof that the plaintiff had been careless'],
      '<p>The first paragraph says so. {A}. The shift to dividing blame came later, as the second paragraph says ({C}).</p>'),
    it('lsat-rcd-31002', 2, 'detail', 'According to the passage, courts often say that a defendant owes no duty to remove a risk when the risk is',
      ['inherent in the activity, because removing it would change the activity', 'created by the defendant’s carelessness', 'known to the plaintiff', 'unlikely to cause harm', 'listed in a contract'],
      '<p>The third paragraph says this. {A}. Risks created by the defendant’s carelessness are treated as fault to be weighed ({B}).</p>'),
    it('lsat-rcd-31003', 3, 'inference', 'The passage most strongly suggests that a club which nets the entire stadium',
      ['would be doing more than the law requires it to do', 'would lose all of its protection against lawsuits', 'would be liable for every injury', 'would have ended its liability for a defective railing', 'would be forbidden from doing so'],
      '<p>The third paragraph says that “A club need not net the whole of the stadium; it need only protect some seats.” {A}. The passage does not say that doing more is forbidden ({E}).</p>'),
    it('lsat-rcd-31004', 3, 'inference', 'The passage most strongly suggests that the adoption by many jurisdictions of rules dividing blame according to fault',
      ['reduced the need for assumption of risk as a complete bar to recovery', 'made the doctrine apply more widely than before', 'abolished liability for all injuries at sports events', 'forced courts to ignore the plaintiff’s knowledge of danger', 'made clubs liable for all foul balls'],
      '<p>The second paragraph says that, with such rules, “the old defence seemed less necessary”. {A}.</p>'),
    it('lsat-rcd-31005', 4, 'function', 'The author mentions a worker who stayed in a dangerous factory “though the alternative was to lose his wages” primarily in order to',
      ['illustrate why courts began to ask whether the plaintiff’s choice had been free', 'show that factories were more dangerous than stadiums', 'argue that workers never assume risks', 'explain the rule of dividing blame', 'suggest that foul balls are worse than factory machines'],
      '<p>The example is offered as a reason for the unease courts felt, which led them to ask “whether the choice had been free”. {A}.</p>'),
    it('lsat-rcd-31006', 4, 'inference', 'If the passage is correct, which one of the following plaintiffs would be most likely to have her damages reduced rather than her claim denied?',
      ['A spectator who notices that a railing is cracked, leans against it anyway, and is hurt when it breaks', 'A spectator hit by a foul ball in an unprotected seat behind home plate', 'A skier who falls on a steep slope without any defect in the course', 'A player injured in a legal tackle during a game', 'A visitor hurt by a ball while watching practice from an unprotected seat'],
      '<p>The last paragraph says that when a defective railing gives way, the club’s liability remains and “at most her damages are reduced if she should have avoided the railing”. {A}. The other situations involve risks inherent in the activity, where the defendant owes no duty.</p>'),
    it('lsat-rcd-31007', 5, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['Whether a plaintiff’s knowledge of a danger defeats her claim depends on whether the danger is inherent in the activity or was created by the defendant’s carelessness.', 'A plaintiff who knows of a danger can never recover.', 'A plaintiff who is careless can never recover.', 'Clubs have no duty to repair their stands.', 'Assumption of risk now applies only to sports.'],
      '<p>The third and fourth paragraphs draw exactly this distinction and show different results for the same knowledge. {A}. The passage says that clubs “must keep in repair what [they] ha[ve] built” ({D}).</p>')
  ],
};
})();

// ---- di-dragonfly-migration ----
export const di_dragonfly_migration = (() => {
// LSAT RC passage (natural science, detail and inference): a dragonfly that crosses an ocean in relays. Original, written for fibub.
const it = rc('p3310');
return {
  group: 'p3310',
  passage: { title: 'Passage: the dragonfly that crosses an ocean in relays', passage: `<p>Most animals that migrate over long distances make a round trip, and the same individual who leaves in autumn returns in spring. The globe skimmer, a small dragonfly, does not. This insect travels between India and East Africa across the Indian Ocean, a journey of thousands of kilometres over open water with almost nowhere to rest, yet no individual completes it in both directions. The trip is shared out among several generations, and each stage is flown by insects that have never seen the place they are going to.</p>
<p>The strategy depends on a feature of the insect’s life. The globe skimmer breeds in temporary pools of rainwater, which may last only a few weeks, and its young develop far faster than those of most dragonflies, in a matter of weeks rather than months. A generation can therefore be raised in one place during a rainy season, and the winged adults can leave as the pools dry. They do not fly low and hard against the air. They rise to heights where seasonal winds are strong and travel mostly by gliding, so that the winds, rather than the insect’s own effort, carry them across the ocean to regions where the rains are beginning.</p>
<p>The evidence for this account is indirect, since no one can follow a dragonfly across the sea. Observers have recorded swarms arriving at islands and coasts at the time of year when the winds would bring them. Chemical analysis of dragonfly wings has also been used: the hydrogen in an insect’s body reflects the rainwater of the place where it grew up, so a wing from a newly arrived insect can show that it matured far away. These findings fit the account well, but they do not establish every step. Whether a single generation always makes the entire crossing, or some insects stop at intermediate islands, is not yet settled.</p>
<p>The pattern raises a question about how the insects find their way. Birds and turtles that return to a place may learn it, or be taught it, but a dragonfly cannot learn a route from parents that died thousands of kilometres behind it. Its behaviour must therefore come largely from inherited responses, such as rising when winds blow in the right direction and settling when it senses rain. If so, the migration is less a feat of navigation than a way of using the winds’ own pattern, which makes it all the more remarkable that it works.</p>` },
  items: [
    it('lsat-rcd-31008', 2, 'detail', 'According to the passage, the globe skimmer travels between',
      ['India and East Africa, across the Indian Ocean', 'Europe and North America', 'Australia and India over land', 'Africa and South America', 'islands in the Atlantic'],
      '<p>The first paragraph says so. {A}.</p>'),
    it('lsat-rcd-31009', 2, 'detail', 'According to the passage, the young of the globe skimmer develop',
      ['faster than those of most dragonflies, in weeks rather than months', 'more slowly than those of most dragonflies', 'only in permanent lakes', 'only in the sea', 'in the same place every year'],
      '<p>The second paragraph says so. {A}. The pools in which they breed are temporary ({C}).</p>'),
    it('lsat-rcd-31010', 3, 'inference', 'The passage most strongly suggests that an individual globe skimmer that crosses the ocean',
      ['will not make the return crossing itself', 'will make the return crossing the following year', 'is guided by what its parents taught it', 'will land at the same island that its parents left', 'is carried by currents in the water'],
      '<p>The first paragraph says that “no individual completes it in both directions”. {A}. A dragonfly cannot learn the route from parents who died far behind ({C}).</p>'),
    it('lsat-rcd-31011', 3, 'inference', 'The passage suggests that chemical analysis of a wing can be useful because',
      ['the hydrogen in an insect’s body reflects the rainwater of the place where it grew up', 'wings carry a record of every island the insect crossed', 'the wing shows how many generations preceded the insect', 'the chemical in the wing is the same all over the world', 'it shows how fast the insect flew'],
      '<p>The third paragraph says this. {A}. It shows where the insect grew up, not how it travelled ({E}).</p>'),
    it('lsat-rcd-31012', 4, 'function', 'The author’s mention that birds and turtles “may learn” a route serves primarily to',
      ['contrast animals that can learn a route with an insect that cannot', 'argue that birds and turtles also migrate in relays', 'suggest that dragonflies are less capable than turtles', 'explain how swarms are observed', 'show that migration always involves a return'],
      '<p>The contrast shows why a dragonfly’s behaviour must be largely inherited: it cannot learn from parents that died far behind. {A}.</p>'),
    it('lsat-rcd-31013', 4, 'inference', 'Which one of the following, if true, would most weaken the author’s inference about how the insects find their way?',
      ['Experiments show that young dragonflies reared in isolation from adults find the correct direction less well than those that fly with adults', 'Dragonflies rise higher when the wind blows in the right direction', 'Dragonflies settle when they sense rain', 'Wing chemistry shows that arrivals grew up in India', 'The winds across the ocean follow a seasonal pattern'],
      '<p>The author’s inference is that the behaviour “must therefore come largely from inherited responses” because there is no one to teach the young. Evidence that learning from adults improves direction would undercut it. {A}. The other options are consistent with the author’s account.</p>'),
    it('lsat-rcd-31014', 5, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['The way the globe skimmer migrates depends on the match between its quick development and the timing of seasonal rains and winds.', 'The globe skimmer crosses the ocean entirely under its own power.', 'The globe skimmer chooses its route by memory.', 'The globe skimmer has been shown to fly in a single generation from India to Africa.', 'The globe skimmer breeds only in the ocean.'],
      '<p>The second paragraph links fast development, temporary pools, high winds and the rains. {A}. The passage says the insects glide on winds ({B}) and that whether one generation makes the entire crossing is “not yet settled” ({D}).</p>')
  ],
};
})();

// ---- di-cheese-rinds ----
export const di_cheese_rinds = (() => {
// LSAT RC passage (natural science, detail and inference): the microbes on a cheese rind. Original, written for fibub.
const it = rc('p3408');
return {
  group: 'p3408',
  passage: { title: 'Passage: the small ecosystem on a cheese rind', passage: `<p>The crust of a ripened cheese is a small ecosystem. A cheese that has aged for a few months carries on its surface a layer of yeasts, moulds and bacteria, some of which were added by the cheesemaker and many of which were not. They arrive from the milk, from the wooden shelves on which the wheels rest, and from the air of the cave or cellar. Within days they sort themselves out. Yeasts, which tolerate acid and salt, establish themselves first; as they feed on the milk sugar and acid in the young cheese, they make the surface less sour. This opens the way for bacteria and moulds that cannot grow in acid, and the community changes from week to week.</p>
<p>Researchers who sampled rinds from several hundred cheeses on three continents found that the communities fall into a few recurring types, distinguished by whether bacteria, yeasts or moulds dominate. A cheese’s type depended less on the country where it was made than on how it was handled: cheeses washed with brine during ageing carried different organisms from cheeses left dry, and cheeses turned often differed from those left still. The same recipe produced rinds that differed from one cellar to another, and a cheese moved to a new cellar slowly acquired the organisms of its new home. Cheeses of the same type turned up as far apart as Europe and North America, which surprised the researchers.</p>
<p>These organisms do more than live on the surface. Many produce enzymes that move into the cheese and break down its proteins and fats, creating the flavours that are called nutty, earthy or sharp. Some give the rind its colour, and some release compounds that discourage invaders such as the moulds that spoil food. In experiments, a rind from which a single species had been removed was more open to spoilage than an intact one, which suggests that the community protects itself by its variety.</p>
<p>For makers, the discovery is both comforting and awkward. It suggests that the character of a traditional cheese may be tied to a cellar as much as to a recipe, and that a cellar scrubbed too clean might lose it. It also implies that attempts to reproduce a famous cheese elsewhere may fail because the rind community, which cannot be shipped in a crate, is missing. Several makers have begun to keep a sample from each cellar, in the hope that the organisms that make the cheese will not be lost if the cellar is renovated.</p>` },
  items: [
    it('lsat-rcd-32001', 2, 'detail', 'According to the passage, the first organisms to establish themselves on the surface of a young cheese are',
      ['yeasts, which tolerate acid and salt', 'moulds, which cannot grow in acid', 'bacteria that produce enzymes', 'organisms that the cheesemaker has added', 'organisms that came with the wooden shelves only'],
      '<p>The first paragraph says so. {A}. Moulds and bacteria that cannot grow in acid follow ({B}).</p>'),
    it('lsat-rcd-32002', 2, 'detail', 'According to the passage, the type of rind community on a cheese depended less on',
      ['the country where it was made than on how it was handled', 'the way it was handled than on the country where it was made', 'the colour of the rind than on its flavour', 'the number of months it aged than on the milk', 'the size of the wheel than on its shelf'],
      '<p>The second paragraph says so. {A}. {B} reverses it.</p>'),
    it('lsat-rcd-32003', 3, 'inference', 'The passage most strongly suggests that a maker who scrubs a cellar very thoroughly before moving cheeses into it',
      ['might lose organisms that contribute to the character of the cheese', 'will certainly produce a cheese of better flavour', 'will prevent all spoilage', 'will change the milk used in the recipe', 'will make the cheese age faster'],
      '<p>The last paragraph says that “a cellar scrubbed too clean might lose it”, meaning the character of the cheese. {A}. The passage does not say that cleaning prevents all spoilage, and indeed says that the community itself discourages spoilage ({C}).</p>'),
    it('lsat-rcd-32004', 3, 'function', 'The author mentions that cheeses were “washed with brine” primarily in order to',
      ['give an example of handling that was linked to a different type of rind community', 'show that salt kills yeasts', 'argue that brine improves flavour', 'explain how the researchers collected samples', 'suggest that dry cheeses are spoiled'],
      '<p>The detail is one of two examples of handling that affected the community: brine-washed against dry, turned against still. {A}.</p>'),
    it('lsat-rcd-32005', 4, 'inference', 'The passage suggests that bacteria that cannot grow in acid are able to establish themselves on a rind only after',
      ['yeasts have made the surface less sour', 'the cheese has been moved to a new cellar', 'a single species has been removed', 'the cheesemaker has added the organisms', 'the rind has changed colour'],
      '<p>The first paragraph says that yeasts make the surface less sour, which “opens the way” for such bacteria. {A}.</p>'),
    it('lsat-rcd-32006', 4, 'inference', 'Which one of the following, if true, would most weaken the author’s suggestion that a rind community protects itself by its variety?',
      ['Rinds from which a single species had been removed were no more open to spoilage than intact rinds.', 'Rinds from different cellars differ in colour.', 'Some organisms on the rind produce enzymes.', 'Cheeses washed with brine carry different organisms from cheeses left dry.', 'Makers have begun to keep samples from each cellar.'],
      '<p>The suggestion rests on the experiment in which removing one species made the rind “more open to spoilage”. If removal made no difference, the evidence for protection by variety disappears. {A}. The other options leave it intact.</p>'),
    it('lsat-rcd-32007', 5, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['Two cheeses made from the same recipe but aged in different cellars may differ in flavour.', 'A cheese’s flavour depends only on the milk it is made from.', 'Rind communities do not change once a cheese has been made.', 'A cheese moved to a new cellar will keep its original rind organisms for ever.', 'The organisms that spoil food are never found on rinds.'],
      '<p>The second paragraph says that the same recipe produced different rinds in different cellars, and the third that rind organisms create flavour. {A}. The passage says that the community changes ({C}) and that a moved cheese “slowly acquired” new organisms ({D}).</p>')
  ],
};
})();

// ---- di-right-to-light ----
export const di_right_to_light = (() => {
// LSAT RC passage (law, detail and inference): the right to light through a window. Original, written for fibub.
const it = rc('p3409');
return {
  group: 'p3409',
  passage: { title: 'Passage: the right to light and the neighbour’s new building', passage: `<p>In some legal systems, an owner who has enjoyed light through a window for a long period, commonly twenty years, acquires a right to it that a neighbour may not take away by building. The right is called a right to light or, in older writing, “ancient lights”. It is odd among property rights, for it gives its owner no claim to any particular thing on the neighbour’s land. It restrains the neighbour from putting something there. And it is acquired not by purchase or inheritance but by the passage of time and by having been left undisturbed.</p>
<p>The difficulty has always been how much light is protected. An early rule gave the owner a right to all the light that had come through the window, so that a new building which dimmed it by even a little could be stopped. Courts found this too severe, since in a growing town almost any new construction would cut some light from somebody. The rule that replaced it protects only enough light for the ordinary use of the room, judged by the standard of the ordinary person and not by the particular taste of the owner. A neighbour may therefore build, even if the room is darker than before, so long as it is still adequately lit for the purposes a room of that kind serves.</p>
<p>Even where a right is infringed, the remedy is not always an order to stop. A court may refuse an injunction and award money instead when the harm to the owner is small and an order would waste a large building that is nearly complete. The result has changed how developers behave. Many now seek out owners whose windows would be affected before they build, and pay for a release of the right, treating the price as a cost of the project. An owner who knows this may demand a sum out of all proportion to the loss, and some courts have been unsympathetic to such demands.</p>
<p>The right does not extend to a view. An owner whose window looks onto a park cannot prevent a neighbour from building in front of it, provided that enough light still reaches the room. This distinction surprises many people, who suppose that a long-enjoyed outlook is as valuable as the light. The law’s answer is that light is needed to use a room, while a view is a pleasure; it is hard to see how a right to the second could be limited without allowing owners to control the neighbouring land altogether.</p>` },
  items: [
    it('lsat-rcd-32008', 2, 'detail', 'According to the passage, a right to light is acquired by',
      ['enjoying light through a window for a long period without disturbance', 'buying the neighbour’s land', 'inheriting the neighbour’s building', 'proving that the owner dislikes darkness', 'obtaining an injunction'],
      '<p>The first paragraph says so. {A}. It says it is acquired “not by purchase or inheritance” ({B}, {C}).</p>'),
    it('lsat-rcd-32009', 2, 'detail', 'According to the passage, the right to light does not extend to',
      ['a view', 'the light that enters a window of an ordinary room', 'a room of any kind', 'a window that has been enjoyed for twenty years', 'a neighbour’s land'],
      '<p>The last paragraph says “The right does not extend to a view.” {A}.</p>'),
    it('lsat-rcd-32010', 3, 'inference', 'The passage most strongly suggests that a neighbour who builds so that a room is darker than before but still adequately lit for its ordinary use',
      ['has not infringed the owner’s right under the rule that now applies', 'has necessarily infringed the right', 'must pay the owner damages in every case', 'will be ordered to demolish the building', 'has taken the owner’s view'],
      '<p>The second paragraph says the neighbour “may therefore build, even if the room is darker than before”, so long as it is adequately lit. {A}.</p>'),
    it('lsat-rcd-32011', 3, 'function', 'The author’s statement that adequacy is judged “by the standard of the ordinary person and not by the particular taste of the owner” serves primarily to',
      ['indicate that an owner cannot enlarge the right by claiming an unusual need for light', 'argue that ordinary people are better judges of light than owners', 'show that the early rule was correct', 'explain how a view is protected', 'suggest that courts ignore the owner’s evidence'],
      '<p>The standard fixes what is protected as what ordinary use needs, so that an owner’s unusual preferences do not widen it. {A}.</p>'),
    it('lsat-rcd-32012', 4, 'inference', 'The practice of developers paying for a release of the right before they build most strongly suggests that developers',
      ['regard the possibility of being stopped by an affected owner as a real risk to their projects', 'believe that the right to light does not exist', 'prefer buildings that block light', 'have never been refused permission to build', 'think owners will not demand large sums'],
      '<p>The third paragraph says developers are described as “treating the price as a cost of the project”, which they would do only if the right could hinder them. {A}. The passage says that owners may demand large sums ({E}).</p>'),
    it('lsat-rcd-32013', 4, 'inference', 'The passage suggests that the early rule was replaced because',
      ['under it, almost any new building in a growing town could be blocked by some owner whose light it reduced', 'it gave too little protection to owners', 'it was applied only to views', 'it required owners to pay for light', 'courts had no power to grant injunctions'],
      '<p>The second paragraph says courts “found this too severe, since in a growing town almost any new construction would cut some light from somebody”. {A}.</p>'),
    it('lsat-rcd-32014', 5, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['An owner whose right to light has been infringed slightly by a nearly finished building may receive money in place of an order to stop.', 'An owner whose right to light is infringed will always obtain an order to demolish the building.', 'A court will never consider the cost of a building in deciding on a remedy.', 'A right to light gives its owner control over everything the neighbour builds.', 'A view is protected whenever light is protected.'],
      '<p>The third paragraph describes a court refusing an injunction and awarding money where “the harm to the owner is small and an order would waste a large building that is nearly complete”. {A}. The passage says otherwise on {B} and {C}.</p>')
  ],
};
})();

// ---- di-lullabies ----
export const di_lullabies = (() => {
// LSAT RC passage (social science, detail and inference): what recordings from many societies show about lullabies. Original, written for fibub.
const it = rc('p3410');
return {
  group: 'p3410',
  passage: { title: 'Passage: lullabies around the world', passage: `<p>Songs for children differ widely from place to place, and a researcher who collects them might expect to find that each society has made its own lullabies in its own manner. When recordings from dozens of societies, collected over the last century, were compared, a more surprising picture emerged. Lullabies from places with no known contact tended to be slow, to repeat short phrases many times, and to move in gentle, falling melodies. A song for dancing from the same society tended to be faster, to have wider leaps and to mark a strong beat. The differences were large enough that the researchers could write rules for telling the two kinds apart, using only the sound. The researchers took the purpose of each song from the notes of the person who recorded it, not from its sound.</p>
<p>In a second test, listeners recruited online heard short clips of songs from societies they did not know and were asked to guess what each song was for, choosing from dance, healing, love, mourning and lullaby. Their guesses were better than chance for every type, but lullabies were identified most reliably, and dance songs next. Listeners were fooled most often by songs of healing and of love, which share some features with the lullaby. The result does not show that the features are in our nature, since many listeners may have heard lullabies from other cultures, but it shows that the pattern is widely shared.</p>
<p>A feature that one might have expected, a soothing text, is not part of the pattern. Many lullabies contain words that would alarm an adult: warnings of wolves, bargains with sleep, complaints from a worn-out parent. The words do not seem to matter much to the baby, who responds to the sound. Some researchers conclude that a lullaby is for two listeners, the child who is soothed by the voice and the adult who is soothed by singing it. The adult’s portion of the song often tells of the troubles of the day, which the baby hears only as a murmur.</p>
<p>The explanation of why lullabies converge is not settled. Some think that a slow, repeated, falling tune is simply what a calm voice sounds like and so is used by any parent trying to calm a child. Others think that the shared features arose because infants respond best to them and parents who used them were better able to settle their children. The two accounts predict different things about how newborns respond, and the evidence from newborns is still thin.</p>` },
  items: [
    it('lsat-rcd-32015', 2, 'detail', 'According to the passage, lullabies from societies with no known contact tended to',
      ['be slow, repeat short phrases and move in gentle, falling melodies', 'be fast and mark a strong beat', 'use wide leaps', 'have words that soothe the baby', 'be sung only by fathers'],
      '<p>The first paragraph says so. {A}. Fast songs with a strong beat are the dance songs ({B}).</p>'),
    it('lsat-rcd-32016', 2, 'detail', 'According to the passage, the listeners in the second test were fooled most often by songs of',
      ['healing and of love', 'dance and mourning', 'lullabies and dance', 'mourning only', 'societies that they knew'],
      '<p>The second paragraph says so. {A}.</p>'),
    it('lsat-rcd-32017', 3, 'inference', 'The passage most strongly suggests that the words of a lullaby',
      ['may be unimportant to the baby, who responds mainly to the sound', 'are always soothing', 'are usually about wolves', 'are the same in every society', 'are written for the adult listener only'],
      '<p>The third paragraph says “The words do not seem to matter much to the baby, who responds to the sound”. {A}. Warnings of wolves are given only as one example of alarming words, and the passage does not say that most lullabies are about wolves ({C}).</p>'),
    it('lsat-rcd-32018', 3, 'function', 'The author mentions that “many listeners may have heard lullabies from other cultures” primarily in order to',
      ['qualify the conclusion that might be drawn from the listeners’ success', 'show that listeners were dishonest', 'argue that lullabies are all alike', 'explain why dance songs are faster', 'suggest that the second test was not carried out'],
      '<p>The sentence says the result “does not show that the features are in our nature”, because listeners may have learned them. {A}.</p>'),
    it('lsat-rcd-32019', 4, 'inference', 'The passage suggests that the second test would have provided stronger evidence that the features of lullabies are not learned if',
      ['the listeners had never heard music from any other culture', 'the listeners had been shown the words of the songs', 'the songs had been dance songs only', 'the listeners had been told the answers', 'the clips had been longer'],
      '<p>The author’s qualification is that listeners may have heard other cultures’ lullabies. Listeners with no such experience would remove that doubt. {A}.</p>'),
    it('lsat-rcd-32020', 4, 'inference', 'The passage most strongly suggests that the two accounts in the last paragraph differ in that',
      ['one holds that the features arise from the sound of a calm voice and the other that they were favoured by what soothes infants', 'one denies that lullabies are sung to children', 'one holds that lullabies are learned and the other that they are inherited', 'one holds that dance songs are slow', 'one concerns words and the other concerns rhythm'],
      '<p>The first account says the tune is “simply what a calm voice sounds like”; the second says that features “arose because infants respond best to them”. {A}. The passage does not frame either account as a contest between learning and inheritance ({C}).</p>'),
    it('lsat-rcd-32021', 5, 'inference', 'Which one of the following, if true, would most support the second account in the last paragraph over the first?',
      ['Newborns who have never heard a lullaby settle more quickly to slow, repeated, falling tunes than to the calm speaking voice of a parent.', 'Parents say that they enjoy singing lullabies.', 'Lullabies in some societies contain alarming words.', 'Dance songs are faster than lullabies in every society.', 'Listeners found healing songs hard to tell from love songs.'],
      '<p>The second account holds that the features suit infants. Newborn evidence of exactly this kind would support it, and the author notes that such evidence “is still thin”. {A}. The other options do not concern how infants respond.</p>')
  ],
};
})();

// ---- di-otoliths ----
export const di_otoliths = (() => {
// LSAT RC passage (natural science, detail and inference): reading a fish’s age and history from the stones in its ear. Original, written for fibub.
const it = rc('p3507');
return {
  group: 'p3507',
  passage: { title: 'Passage: the stone in a fish’s ear', passage: `<p>Inside the head of a bony fish, close to the structures that give it a sense of balance and hearing, lie small stones called otoliths. Unlike the bones of the skeleton, they are not made of living tissue that is replaced as the animal grows. They are built layer by layer from calcium carbonate, and once a layer has been laid down it is never dissolved or reworked. A fish carries them for life, and when it dies they often survive long after its body has gone. For this reason they are among the most informative objects that a biologist can take from a fish.</p>
<p>The layers form at a regular rhythm. A thin layer is added each day, and in many species a broader band forms through each year, wider in the season of fast growth and narrower in the season of slow growth. A biologist who slices an otolith and counts its yearly bands can therefore state the age of the fish, in much the way that rings in a tree give its age. This is important to fisheries, because the age of the fish caught tells managers whether a population is full of young fish, which may mean that older ones have been caught out, or whether it still contains many old ones that can breed.</p>
<p>The stone also records the water in which the fish lived. Small amounts of elements other than calcium, such as strontium and barium, are taken into each layer from the surrounding water, and their proportions differ from river to river, from estuary to open sea, and with the temperature. By measuring a line of tiny points from the centre of the otolith to its edge, researchers have reconstructed the places a fish had visited and the order in which it visited them. A salmon, for instance, shows a signature of fresh water in its earliest layers, a signature of the sea in the middle ones and, if it was caught on its way back, a return to fresh water at the edge.</p>
<p>The method has limits. The chemistry of a layer depends on what is in the water, but also, to a smaller extent, on the fish’s own body and diet, so that two fish in the same water may differ slightly. Reading a layer as a measure of temperature or place usually requires a collection of otoliths from fish whose histories are known. The method is also destructive, for the stone must be cut, and the cutting of otoliths from rare species is a matter on which biologists disagree. These limits have not prevented the stones from becoming an essential tool.</p>` },
  items: [
    it('lsat-rcd-33001', 2, 'detail', 'According to the passage, otoliths are built from',
      ['calcium carbonate laid down layer by layer', 'living tissue that is replaced as the fish grows', 'the same material as the fish’s scales', 'elements taken only from food', 'fat'],
      '<p>The first paragraph says so. {A}. They are explicitly unlike bones made of living tissue that is replaced ({B}).</p>'),
    it('lsat-rcd-33002', 2, 'detail', 'According to the passage, in many species the broader bands in an otolith are wider in',
      ['the season of fast growth', 'the season of slow growth', 'every season equally', 'the season of spawning only', 'the first week of life only'],
      '<p>The second paragraph says the bands are “wider in the season of fast growth and narrower in the season of slow growth”. {A}.</p>'),
    it('lsat-rcd-33003', 3, 'inference', 'The passage most strongly suggests that a biologist who counts nine yearly bands in the otolith of a fish',
      ['can conclude that the fish was about nine years old when it died', 'can conclude that the fish spent nine years in fresh water', 'can conclude that the fish was caught nine times', 'can say nothing about its age', 'has damaged the stone beyond use in every case'],
      '<p>The second paragraph compares counting bands with counting tree rings to find age. {A}. The count gives age, not where the fish lived ({B}).</p>'),
    it('lsat-rcd-33004', 3, 'function', 'The author’s mention of a salmon serves primarily to',
      ['illustrate how the chemistry of successive layers can reveal a fish’s movements', 'argue that salmon are the best fish to study', 'suggest that salmon do not have otoliths', 'show that fresh water contains no strontium', 'explain how the age of a salmon is counted'],
      '<p>The salmon example shows fresh-water, sea and fresh-water signatures in successive layers. {A}.</p>'),
    it('lsat-rcd-33005', 4, 'inference', 'It can be inferred from the passage that managers of a fishery would have most reason for concern if otoliths from a catch showed that',
      ['nearly all the fish were young', 'many fish were old', 'the fish had lived in the sea', 'the fish had been in fresh water', 'the stones contained calcium'],
      '<p>The second paragraph says a population “full of young fish” may mean that older ones have been caught out. {A}. A catch containing many old fish suggests that breeders remain ({B}).</p>'),
    it('lsat-rcd-33006', 4, 'inference', 'The author’s statement that the method “usually requires a collection of otoliths from fish whose histories are known” most strongly suggests that',
      ['the meaning of a layer’s chemistry must be checked against fish whose movements are already recorded', 'otoliths are of no use in studying fish', 'every layer has the same chemistry', 'researchers cannot count the bands', 'fish whose histories are known are not found in the sea'],
      '<p>The fourth paragraph says that the chemistry also depends on the fish’s body and diet, so a reader needs a reference set. {A}.</p>'),
    it('lsat-rcd-33007', 5, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['Two fish that lived in the same water might show slightly different amounts of an element in their otoliths.', 'Two fish of the same age always have identical otoliths.', 'The chemistry of an otolith is determined only by the temperature of the water.', 'An otolith can be dissolved and rebuilt as the fish ages.', 'No scientist objects to cutting otoliths.'],
      '<p>The fourth paragraph says that the body and diet have a smaller effect, so two fish in the same water “may differ slightly”. {A}. Layers are never dissolved or reworked ({D}), and biologists disagree about cutting rare species’ stones ({E}).</p>')
  ],
};
})();

// ---- di-anticipatory-breach ----
export const di_anticipatory_breach = (() => {
// LSAT RC passage (law, detail and inference): a party who announces before the due date that he will not perform. Original, written for fibub.
const it = rc('p3508');
return {
  group: 'p3508',
  passage: { title: 'Passage: the promise broken before it falls due', passage: `<p>Suppose a pottery agrees in March to deliver five hundred cups to a café in September, and in June writes that it has decided to make no cups at all. In an older view of contracts, the café could do nothing until September, for no one can break a promise before the time to keep it arrives. The law has since moved away from that view. Where one party clearly states that it will not perform, the other may treat the contract as broken at once, a rule called anticipatory repudiation. The reasoning is practical. A buyer who has been told that the goods will never come should not be required to wait for months, leaving its plans in suspense, before it may look for another supplier.</p>
<p>The rule offers the wronged party a choice. It may accept the repudiation, end the contract and claim damages immediately, or it may wait for the date of performance in the hope that the other side will change its mind. The second course has a price. The law expects a party who has been told that performance will not come to take sensible steps to limit its loss, and it will not compensate a loss that could have been avoided by buying elsewhere. A café that waits until September and then complains of having no cups may find that it is awarded less than it hoped.</p>
<p>The repudiation must be clear. A remark that a delivery “may be difficult” or an expression of worry about costs is not enough, because the other party can still hope for performance. Courts look for words or conduct that make it plain that the promise will not be kept, such as a flat refusal or the sale to another buyer of the very goods that were promised. When the doubt is real but short of that, the other side may in some systems ask for assurances in writing, and failure to give them within a reasonable time may be treated as repudiation.</p>
<p>A party that has repudiated is not always bound by its words. It may take them back, so long as the other side has not yet accepted the repudiation, ended the contract or changed its position in reliance on it. After that moment the repudiation can no longer be withdrawn. The rule therefore rewards the party that acts promptly, whether to accept the breach or to hold the other to its promise, and it penalises the one that delays and leaves the matter unclear.</p>` },
  items: [
    it('lsat-rcd-33008', 2, 'detail', 'According to the passage, under the older view of contracts the café in the example could',
      ['do nothing until the date for performance had arrived', 'sue at once for damages', 'demand assurances in writing', 'end the contract in June', 'buy cups from another supplier without any consequence'],
      '<p>The first paragraph says that under the older view “the café could do nothing until September”. {A}.</p>'),
    it('lsat-rcd-33009', 2, 'detail', 'According to the passage, a statement that a delivery “may be difficult” is',
      ['not enough to be a repudiation', 'a clear repudiation', 'a withdrawal of an earlier repudiation', 'a reason to award extra damages', 'an acceptance of the contract'],
      '<p>The third paragraph says so, since the other party “can still hope for performance”. {A}.</p>'),
    it('lsat-rcd-33010', 3, 'inference', 'The passage most strongly suggests that a buyer who is told that goods will never come and who then waits until the due date before looking elsewhere',
      ['may receive less compensation than if it had acted at once', 'will receive double damages', 'loses the right to any remedy whatever', 'has accepted the repudiation', 'may force the seller to perform'],
      '<p>The second paragraph says that the law “will not compensate a loss that could have been avoided by buying elsewhere”. {A}. The passage does not say that all remedy is lost ({C}).</p>'),
    it('lsat-rcd-33011', 3, 'function', 'The author’s mention of the sale to another buyer of the very goods that were promised serves primarily to',
      ['give an example of conduct that can make a repudiation plain', 'show that sellers should never sell to other buyers', 'argue that assurances are unnecessary', 'explain why the older view was correct', 'suggest that damages should be doubled'],
      '<p>The third paragraph lists “a flat refusal” and this sale as conduct that makes it plain that the promise will not be kept. {A}.</p>'),
    it('lsat-rcd-33012', 4, 'inference', 'It can be inferred from the passage that a party who has stated that it will not perform may still insist on performing if',
      ['the other side has not yet accepted the repudiation or acted in reliance on it', 'the date for performance is more than a month away', 'the other side has already ended the contract', 'the other side has bought goods elsewhere in reliance on the statement', 'the statement was made in writing'],
      '<p>The fourth paragraph says the repudiation may be withdrawn “so long as the other side has not yet accepted ... or changed its position in reliance on it”. {A}. {C} and {D} describe moments after which it cannot be withdrawn.</p>'),
    it('lsat-rcd-33013', 4, 'inference', 'The author’s description of the rule as one that “rewards the party that acts promptly” would be most strongly supported by which one of the following?',
      ['A buyer who accepts a clear repudiation and buys elsewhere at once can recover its extra cost, while a buyer who waits may recover less.', 'A buyer who waits always recovers more than one who acts at once.', 'A buyer who is silent is bound by the repudiation.', 'A seller who repudiates may never take back its words.', 'A buyer may never seek damages before the due date.'],
      '<p>The second paragraph says that a buyer who waits may find the damages reduced, while one who accepts and covers its loss is compensated. {A}. The other options contradict the passage.</p>'),
    it('lsat-rcd-33014', 5, 'inference', 'Which one of the following situations would the passage most clearly treat as a repudiation of a contract to supply cups in September?',
      ['In June the pottery writes that it has sold its kilns and will make no cups for anyone', 'In June the pottery mentions that clay prices have risen', 'In June the pottery says that deliveries may be slow', 'In June the café asks the pottery for a progress report', 'In June the pottery delivers fifty cups early'],
      '<p>The statement that the pottery will make no cups at all is a flat refusal and so a clear repudiation. {A}. A remark about clay prices or slow delivery leaves hope of performance ({B}, {C}).</p>')
  ],
};
})();

// ---- di-bestiaries ----
export const di_bestiaries = (() => {
// LSAT RC passage (humanities, detail and inference): medieval bestiaries and the way they used animals. Original, written for fibub.
const it = rc('p3509');
return {
  group: 'p3509',
  passage: { title: 'Passage: the bestiary and the lessons of animals', passage: `<p>In the later Middle Ages, readers in much of Europe could turn to a kind of book called a bestiary, a collection of descriptions of animals, real and imaginary, each accompanied by a picture. A modern reader who opens one expecting natural history will be disappointed, for the bestiary is not a manual of zoology. Its entries borrow from a handful of ancient writers, adding and subtracting details, and each ends with a moral. The lion who is said to erase its tracks with its tail is a model of the person who hides good works; the pelican who wounds her own breast to feed her young is a sign of sacrifice. The animals were not examined so much as read, as a text from which the reader might learn to live well. Many entries were probably read aloud to groups, and a short, vivid story suited that purpose.</p>
<p>For a long time scholars treated the bestiary as a curiosity, a monument to credulity. Recent work has taken a different view. The same manuscripts that describe a fabulous beast often contain careful accounts of dogs, horses and falcons that must have come from the experience of people who kept them, and the pictures show a keen eye for feathers and fur. The makers of bestiaries did not confuse the fable with the observation. They knew that a pelican does not literally wound itself; the point was that the story would be remembered, and the picture would help to fix it.</p>
<p>The books were also made with care. Many were copied for wealthy patrons, with gold leaf on the animals’ backgrounds and the first letter of each entry drawn as an elaborate shape. The cost suggests that they were valued as treasures and not merely as aids to preaching. Some copies were passed between monasteries and noble houses over several centuries, and their margins carry the notes of later owners who added animals they had heard of or, occasionally, corrected a picture that they judged to be wrong.</p>
<p>The bestiary, then, is better understood as a way of thinking than as a failed science. It assumed that the world was a book in which every creature had a meaning, and that the work of the reader was to find it. The idea sounds strange today, but it shaped how people looked at animals for centuries, and it left a legacy in the many proverbs and expressions, from the cunning fox to the faithful hound, that we still use without remembering where they came from.</p>` },
  items: [
    it('lsat-rcd-33015', 2, 'detail', 'According to the passage, each entry in a bestiary ends with',
      ['a moral', 'a recipe', 'a map', 'a list of the animal’s habitats', 'a note from a later owner'],
      '<p>The first paragraph says each entry “ends with a moral”. {A}. Later owners’ notes appear in the margins of some copies ({E}).</p>'),
    it('lsat-rcd-33016', 2, 'detail', 'According to the passage, the entries in a bestiary borrowed from',
      ['a handful of ancient writers', 'a single modern textbook', 'the notes of later owners only', 'the records of fishermen', 'the reports of travelling explorers only'],
      '<p>The first paragraph says so. {A}.</p>'),
    it('lsat-rcd-33017', 3, 'inference', 'The passage most strongly suggests that the makers of bestiaries',
      ['distinguished between a story told for its moral and an observation of a real animal', 'believed that every fable was literally true', 'did not keep any animals themselves', 'wrote only for children', 'wished to replace natural history'],
      '<p>The second paragraph says that the makers “did not confuse the fable with the observation”. {A}.</p>'),
    it('lsat-rcd-33018', 3, 'function', 'The author’s mention of the notes of later owners in the margins serves primarily to',
      ['suggest that the books were used and valued over a long period', 'show that the pictures were wrong', 'argue that the books were written by their owners', 'explain why the books were expensive', 'prove that bestiaries are scientific'],
      '<p>The third paragraph uses the passing of copies between houses and owners’ notes as evidence of long use and value. {A}. Corrections of pictures were only occasional ({B}).</p>'),
    it('lsat-rcd-33019', 4, 'inference', 'The passage suggests that the earlier scholars who treated the bestiary as a monument to credulity',
      ['overlooked the careful observation found in some of its accounts of animals', 'had seen the manuscripts and found them dull', 'were mistaken about the existence of the bestiary', 'wrote the entries on pelicans', 'agreed with recent scholars'],
      '<p>The second paragraph says recent work finds careful accounts and a keen eye in the same manuscripts, a view that the earlier scholars did not take. {A}. The passage says they differ from recent scholars ({E}).</p>'),
    it('lsat-rcd-33020', 4, 'inference', 'The author’s observation that the books were copied with gold leaf for wealthy patrons most strongly supports which one of the following conclusions?',
      ['The books were treasured objects as well as aids to preaching.', 'The books were intended only for the poor.', 'The books contained no moral teaching.', 'The books were produced quickly and cheaply.', 'The patrons were scientists.'],
      '<p>The third paragraph says “The cost suggests that they were valued as treasures and not merely as aids to preaching”. {A}.</p>'),
    it('lsat-rcd-33021', 5, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['Some expressions in current use about animals have a distant connection with the habit of reading animals for their meanings.', 'The bestiary was the first book of zoology.', 'The pelican in the bestiary is a real observation.', 'Every bestiary was written by a single author.', 'The proverbs about the fox originated in the margins of copies.'],
      '<p>The last paragraph says the idea “left a legacy in the many proverbs and expressions ... that we still use without remembering where they came from”. {A}. The passage says the bestiary is not a manual of zoology ({B}) and that the pelican was a sign of sacrifice, not a real observation ({C}).</p>')
  ],
};
})();

// ---- di-treason-definition ----
export const di_treason_definition = (() => {
// LSAT RC passage (law, detail and inference): why treason is defined narrowly. Original, written for fibub.
const it = rc('p3609');
return {
  group: 'p3609',
  passage: { title: 'Passage: the crime that had to be defined', passage: `<p>Treason is the most serious crime a state can charge, and for much of history it was also the vaguest. Before the fourteenth century, English kings could treat almost any act that displeased them as a betrayal. A man might be accused of treason for a hostile remark, for a quarrel with an officer or for no more than a rumour that he wished the king ill. The charge carried the confiscation of land and a cruel death, and it was a convenient weapon against rivals, since a successful prosecution gave the Crown the property of the condemned.</p>
<p>In 1351 a statute listed the acts that would count: among them, plotting the death of the king, making war against him in his realm, and aiding his enemies, and it left other wrongs, such as a quarrel with an officer, to be dealt with as lesser offences. The statute did not remove the danger entirely, since courts later stretched its words, and the phrase about “imagining” the king’s death was applied to people who had done nothing more than speak. Yet a principle had been established: a crime against the state must be defined in advance, and in words that ordinary people can read.</p>
<p>The writers of later constitutions took the lesson further. Some adopted the old list and added two rules intended to make a conviction hard to obtain on weak evidence: a person may be convicted only on the testimony of two witnesses to the same open act, or on a confession in open court. The rules were meant to prevent a charge from resting on a single informer’s story, which a ruler might buy or invent. The rule about an open act also prevents the punishment of thoughts, since one cannot witness a wish. Critics have objected that these rules make treason almost impossible to prove, and that real betrayals may escape punishment.</p>
<p>The objection misses the purpose. Governments have other ways to punish spying, sabotage and violence, and ordinary criminal charges for those acts are subject to less demanding rules. What the narrow definition does is to deny the state a charge so weighty that, once it is made, people hesitate to defend the accused. Nations that have allowed their treason laws to grow wider have often found that the charge was used first against opponents and only later, if at all, against traitors, and that a fear of the charge made ordinary citizens cautious in public.</p>` },
  items: [
    it('lsat-rcd-34001', 2, 'detail', 'According to the passage, before the fourteenth century an English king could treat as treason',
      ['almost any act that displeased him, even a rumour that a man wished him ill', 'only an open war against his realm', 'only an act witnessed by two people', 'nothing that was said, only what was done', 'only the plotting of a foreign army'],
      '<p>The first paragraph says kings “could treat almost any act that displeased them as a betrayal”, including “no more than a rumour”. {A}. Two witnesses to an open act were required only later ({C}).</p>'),
    it('lsat-rcd-34002', 2, 'detail', 'According to the passage, the statute of 1351',
      ['listed the acts that would count as treason', 'abolished the crime of treason', 'required two witnesses to every act', 'made all speech a crime', 'ended the confiscation of land'],
      '<p>The second paragraph says the statute “listed the acts that would count”. {A}. The two-witness rule came from later constitutions ({C}).</p>'),
    it('lsat-rcd-34003', 3, 'inference', 'The passage most strongly suggests that treason was a convenient weapon against rivals because',
      ['a successful prosecution gave the Crown the property of the condemned', 'rivals were always guilty of plotting', 'the charge required no trial', 'two witnesses were easy to find', 'the statute of 1351 allowed it'],
      '<p>The first paragraph says “a successful prosecution gave the Crown the property of the condemned”. {A}. The statute came later and was meant to limit the charge ({E}).</p>'),
    it('lsat-rcd-34004', 3, 'inference', 'Under the later rules described in the passage, which one of the following would be enough to convict a person of treason?',
      ['A confession by the person in open court', 'The report of one informer who says that the person wished the ruler ill', 'The testimony of one witness to an open act', 'A rumour repeated by two neighbours', 'The testimony of two witnesses to different acts'],
      '<p>The passage gives two routes: the testimony of two witnesses to the same open act, or a confession in open court. {A}. The other options fall short of both: one informer, one witness, a rumour, or two witnesses to different acts.</p>'),
    it('lsat-rcd-34005', 4, 'inference', 'The passage most strongly suggests that the author would agree that',
      ['a person who commits sabotage can be punished even if treason cannot be proved', 'treason should be defined as broadly as possible', 'the statute of 1351 ended the misuse of the charge', 'a charge of treason makes people more eager to defend the accused', 'a wish to harm a ruler should be punished as treason'],
      '<p>The last paragraph says that governments “have other ways to punish spying, sabotage and violence”. {A}. The author says that courts later stretched the statute’s words ({C}).</p>'),
    it('lsat-rcd-34006', 4, 'detail', 'The author replies to the critics who say that the rules make treason almost impossible to prove by pointing out that',
      ['other charges, subject to less demanding rules, can be used to punish spying, sabotage and violence', 'real betrayals never occur', 'the rules apply only to kings', 'a single informer is always reliable', 'treason carries no penalty'],
      '<p>The reply is in the last paragraph: “Governments have other ways to punish spying, sabotage and violence”. {A}.</p>'),
    it('lsat-rcd-34007', 5, 'application', 'Which one of the following laws would the author be most likely to criticise on the grounds given in the passage?',
      ['A law making it a capital offence to wish harm to the head of state, provable on the report of a single informer', 'A law requiring two witnesses to the same open act before anyone may be convicted of aiding an enemy in war', 'A law listing the acts that count as treason and publishing the list', 'A law allowing a confession in open court to support a conviction', 'A law that punishes spying under the ordinary criminal code'],
      '<p>The law in {A} punishes a wish, which cannot be witnessed, and rests on a single informer. It breaks both principles of the later rules. The other options follow the definition in advance, the open-act rule or the use of ordinary charges that the author approves.</p>')
  ],
};
})();

// ---- di-desert-water-economy ----
export const di_desert_water_economy = (() => {
// LSAT RC passage (natural science, detail and inference): how kangaroo rats live without drinking. Original, written for fibub.
const it = rc('p3610');
return {
  group: 'p3610',
  passage: { title: 'Passage: the animal that does not drink', passage: `<p>In the deserts of North America live small rodents called kangaroo rats that are rarely if ever seen to drink. They live in dry scrub and sandy flats where rain may not fall for many months, and their long back legs, which give them their name, carry them in leaps across open ground. Their food is mostly dry seeds, which hold very little water, and yet in laboratory trials the animals have been kept alive and healthy for months on dried barley with no water to drink. How they manage it is a lesson in the many small economies that together make a large one.</p>
<p>The first is a source of water inside the body. When an animal breaks down food for energy, water is one of the products, and in a kangaroo rat this metabolic water supplies much of what the animal needs. But making water this way is not enough on its own. The animal also loses water in breathing, in its droppings and in its urine, and in a desert those losses could easily exceed the gain.</p>
<p>The second set of economies prevents the losses. The animals’ kidneys produce urine far more concentrated than that of humans, and their droppings are very dry. Their nasal passages are cooler than their lungs, so that moisture in each exhaled breath condenses on the lining of the nose and is taken back and not lost to the air. They are active at night, when the desert air is cooler, and spend the day in a burrow, where the air is more humid than outside, and where the opening is often plugged with soil. Some store seeds in the burrow, where the seeds absorb a little moisture from the humid air, so that an animal eating them takes in somewhat more water than the dry seeds would otherwise provide.</p>
<p>None of these economies is remarkable by itself. Each is a modest saving, and a rodent of another kind may have one or two of them, and a mammal of its size without any would be in trouble. Together, however, they allow a kangaroo rat to keep its water in balance on a diet that would leave most mammals of its size dangerously dry. The importance of the humid burrow has been shown in the laboratory: animals that are fed the same seeds, but kept in very dry air, lose weight and fare much worse than those kept in moderately humid air.</p>` },
  items: [
    it('lsat-rcd-34008', 2, 'detail', 'According to the passage, in laboratory trials kangaroo rats have been kept healthy for months',
      ['on dried barley with no water to drink', 'on fresh fruit and a pond', 'only in the open desert', 'with their nasal passages removed', 'in air so dry that they lost weight'],
      '<p>The first paragraph says so. {A}. Weight loss came with the very dry air in the last paragraph, not in the barley trials ({E}).</p>'),
    it('lsat-rcd-34009', 2, 'detail', 'According to the passage, moisture in a kangaroo rat’s exhaled breath is partly recovered because',
      ['the nasal passages are cooler than the lungs, so moisture condenses there and is taken back', 'the animal breathes only at night', 'the burrow is plugged with soil', 'the kidneys filter the air', 'seeds absorb the moisture from the breath'],
      '<p>The third paragraph says the nasal passages are cooler than the lungs, so moisture “condenses on the lining of the nose and is taken back”. {A}.</p>'),
    it('lsat-rcd-34010', 3, 'inference', 'The passage suggests that metabolic water alone would not keep a kangaroo rat’s water in balance because',
      ['in a desert the animal’s losses of water could exceed what it gains', 'the animal makes no metabolic water', 'seeds contain too much water', 'the animal drinks too often', 'the desert air is humid'],
      '<p>The second paragraph says that the losses in breathing, droppings and urine “could easily exceed the gain”. {A}. The passage says the animal makes metabolic water in useful amounts ({B}).</p>'),
    it('lsat-rcd-34011', 3, 'inference', 'The passage most strongly suggests that a kangaroo rat spends the day in a burrow partly because',
      ['the air there is more humid than outside, which helps it to save water', 'it cannot see in the sunlight', 'seeds grow in burrows', 'it must drink there', 'it is too cold outside at midday'],
      '<p>The third paragraph says that the burrow air “is more humid than outside” and the last paragraph shows that humid air helps the animals. {A}. The passage says night is cooler, not the day ({E}).</p>'),
    it('lsat-rcd-34012', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['A kangaroo rat fed the same seeds would probably keep its water in balance less well in very dry air than in moderately humid air.', 'A kangaroo rat cannot survive without access to water to drink.', 'Every rodent has all the economies that kangaroo rats have.', 'Kangaroo rats produce urine that is more dilute than human urine.', 'Seeds stored in a burrow lose moisture to the air.'],
      '<p>The last paragraph reports that animals fed the same seeds do “much worse” in very dry air. {A}. The animals have been kept without water for months ({B}), and their urine is more concentrated ({D}).</p>'),
    it('lsat-rcd-34013', 4, 'detail', 'Each of the following is mentioned in the passage as a way in which kangaroo rats save water EXCEPT',
      ['licking dew from the leaves of desert plants at dawn', 'producing very concentrated urine', 'passing very dry droppings', 'recovering moisture from exhaled breath', 'being active at night'],
      '<p>The passage mentions concentrated urine, dry droppings, moisture recovered in the nose and night activity. {A}, licking dew, is not mentioned.</p>'),
    it('lsat-rcd-34014', 5, 'application', 'Which one of the following findings, if true, would most weaken the passage’s explanation of how kangaroo rats save water?',
      ['Measurements show that the air breathed out by kangaroo rats is as moist as that breathed out by other rodents of the same size', 'Kangaroo rats are active mainly at night', 'Kangaroo rats store seeds in their burrows', 'The urine of kangaroo rats is more concentrated than that of humans', 'Burrow air is more humid than the air outside'],
      '<p>The explanation says that the cool nasal passages recover moisture from each breath. If the exhaled air is as moist as that of other rodents, this economy is not operating. {A}. The other options restate parts of the explanation.</p>')
  ],
};
})();

// ---- di-ballast-water ----
export const di_ballast_water = (() => {
// LSAT RC passage (natural science and policy, detail and inference): how ships move organisms between seas in ballast water. Original, written for fibub.
const it = rc('p3707');
return {
  group: 'p3707',
  passage: { title: 'Passage: the water in the hull', passage: `<p>A large cargo ship that has unloaded its cargo rides high in the water and is unstable in rough seas. To correct this, ships have for more than a century taken in water at the port they leave and carried it as ballast, pumping it out again when they load at the next port. A single large ship can carry tens of thousands of tonnes. The practice was safe and cheap, and for a long time it attracted no attention.</p>
<p>The trouble is that the water is not empty. A litre of harbour water holds thousands of small organisms, from plankton and larvae to bacteria, and a ship that takes in water in one sea and pours it out in another moves them across oceans in a few weeks, faster than any current could. Most do not survive the journey or find the new waters unsuitable. A small share survive and a still smaller share establish themselves, but a small share of a very large number of voyages is enough. Biologists have counted hundreds of species that have reached new coasts this way. A comb jelly carried from the western Atlantic to the Black Sea in the 1980s multiplied until it was thought to have helped the collapse of local fisheries, since it eats the same plankton and fish eggs that young fish need.</p>
<p>Rules were slow to follow. In 2004 an international convention set standards requiring ships to treat their ballast water before releasing it, though it came into force only in 2017. Treatment is not simple. Systems that kill organisms with filters, ultraviolet light or chemicals must handle thousands of tonnes an hour, and they work less well in cloudy water, which is common in harbours. Ships also differ: a vessel that loads in a river mouth takes in water full of silt that clogs filters, and one that trades between ports of similar temperature and salt content carries organisms that are likely to survive on arrival.</p>
<p>Some argue that a simpler remedy is to exchange the water in the open ocean, where coastal organisms cannot live, before arriving. This helps, but it is not a cure: the exchange can leave part of the original water in the tank, and in rough weather it may not be safe to carry out. It is best seen as a measure for ships that have not yet been fitted with treatment, not as a replacement for it.</p>` },
  items: [
    it('lsat-rcd-34015', 2, 'detail', 'According to the passage, ships take in ballast water because a ship that has unloaded its cargo',
      ['rides high in the water and is unstable in rough seas', 'cannot be loaded at the next port', 'needs water to feed its crew', 'would otherwise be too heavy to leave the harbour', 'must cool its engines'],
      '<p>The first paragraph says that such a ship “rides high in the water and is unstable in rough seas”. {A}.</p>'),
    it('lsat-rcd-34016', 2, 'detail', 'According to the passage, the comb jelly was thought to have helped the collapse of local fisheries in the Black Sea because it',
      ['eats the same plankton and fish eggs that young fish need', 'was fished in large numbers', 'carries bacteria that kill fish', 'was treated with chemicals', 'blocked the filters of ships'],
      '<p>The second paragraph says so. {A}.</p>'),
    it('lsat-rcd-34017', 3, 'inference', 'The passage most strongly suggests that, even if the chance that any one voyage will bring a lasting new species is very small,',
      ['a very large number of voyages can still bring many new species', 'no species could ever be moved by a ship', 'treatment systems would be unnecessary', 'the risk can be ignored', 'ships would take in less water'],
      '<p>The second paragraph says that “a small share of a very large number of voyages is enough”. {A}. It adds that hundreds of species have been counted ({B} is contradicted).</p>'),
    it('lsat-rcd-34018', 3, 'inference', 'The passage most strongly suggests that a ship that loads in a harbour with very cloudy water would be most likely to find that',
      ['its treatment system worked less well than it would in clearer water', 'it could carry no ballast at all', 'its ballast water contained no organisms', 'it need not treat its ballast water', 'its tanks held less than usual'],
      '<p>The third paragraph says that treatment systems “work less well in cloudy water, which is common in harbours”. {A}. Nothing in the passage excuses such ships from treatment ({D}).</p>'),
    it('lsat-rcd-34019', 4, 'inference', 'The passage most strongly suggests that exchanging ballast water in the open ocean is less reliable than treatment because',
      ['part of the original water may remain in the tank, and the exchange may not be safe in rough weather', 'open ocean water is always full of coastal organisms', 'exchange needs more chemicals than treatment does', 'ships cannot reach the open ocean', 'exchange makes ships unstable'],
      '<p>The last paragraph gives both reasons. {A}. The open ocean is where “coastal organisms cannot live” ({B}).</p>'),
    it('lsat-rcd-34020', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['A ship that sails between ports of similar water temperature and salt content is more likely to bring a surviving organism than one that sails between very different waters.', 'Every organism in ballast water survives the voyage.', 'Ships that load in river mouths never need to treat their ballast.', 'The convention of 2004 was in force by 2005.', 'Treatment systems handle only a few tonnes an hour.'],
      '<p>The third paragraph says that ships that trade between ports of similar temperature and salt content carry organisms “likely to survive on arrival”. {A}. Most organisms do not survive ({B}), and the convention came into force only in 2017 ({D}).</p>'),
    it('lsat-rcd-34021', 5, 'application', 'A ship that loads in a river mouth takes in water full of silt. Based on the passage, which one of the following is the most likely result if its treatment system relies on filters?',
      ['The filters will be more likely to clog than they would in clear water.', 'The filters will work better than in clear water.', 'The ship will not need to carry ballast.', 'The silt will kill every organism in the water.', 'The ship will become more stable than other ships.'],
      '<p>The passage says that a vessel that loads in a river mouth “takes in water full of silt that clogs filters”. {A}.</p>')
  ],
};
})();

// ---- di-windmill-design ----
export const di_windmill_design = (() => {
// LSAT RC passage (history of technology, detail and inference): how windmills were made to face the wind. Original, written for fibub.
const it = rc('p3708');
return {
  group: 'p3708',
  passage: { title: 'Passage: turning the mill to the wind', passage: `<p>The earliest windmills of western Europe, built from the twelfth century onward, were post mills: a wooden box holding the millstones and machinery was carried on a single massive post, so that the whole body could be turned by hand to face the wind. A miller who woke to find that the wind had shifted went out and pushed the mill round on its post by a long beam at the back. The design was simple and cheap, and it spread across the flat lands of England, the Low Countries and northern Germany, where the wind blew steadily and rivers with enough fall to drive a water mill were scarce.</p>
<p>Its weakness was that the whole mill had to be turned, and the heavier the machinery, the harder this became. A post mill was also at risk in a storm, since a gust that caught the sails while the mill was turned the wrong way could tip it over. Millers answered by building the body on a fixed round tower of brick or stone and making only the cap, the top that carried the sails, turn. The tower mill could be taller and carry larger sails, which caught stronger wind higher above the ground and gave more power. In the Low Countries, where the wind was used not only to grind grain but to pump water from land below the sea, tower mills of this kind drained whole districts.</p>
<p>Turning the cap by hand remained a chore. In 1745 an English blacksmith patented a small fan set at right angles to the main sails at the back of the cap. When the wind changed direction the fan was struck from the side and turned, and through a train of gears it moved the cap round until the main sails faced the wind again and the fan stopped. The fantail, as it was called, made a mill keep itself facing the wind for the first time and let a single miller tend several mills, which in turn made it practical to build them in exposed places that had been too windy to work by hand.</p>
<p>None of this ended the matter. A mill that faces the wind does not control its speed; in a gale the sails could spin so fast that the stones overheated and sometimes set fire to the mill. Later millers learned to reduce the area of cloth on the sails by hand, and later still to fit shutters that opened and closed automatically. Each improvement solved the problem left by the one before it.</p>` },
  items: [
    it('lsat-rcd-34022', 2, 'detail', 'According to the passage, in a post mill the part that was turned to face the wind was',
      ['the whole body of the mill', 'only the sails', 'only the millstones', 'a fan at the back', 'only the cap of a tower'],
      '<p>The first paragraph says that “the whole body could be turned by hand to face the wind”. {A}. Only the cap turned in a tower mill ({E}).</p>'),
    it('lsat-rcd-34023', 2, 'detail', 'According to the passage, the fantail turned the cap when the wind changed direction because the fan',
      ['was struck from the side by the new wind and so began to turn', 'was pushed by the miller', 'was driven by the millstones', 'was heated by the sun', 'was moved by water from a river'],
      '<p>The third paragraph says that “the fan was struck from the side and turned”, and that through gears it moved the cap. {A}.</p>'),
    it('lsat-rcd-34024', 3, 'inference', 'The passage most strongly suggests that tower mills could carry larger sails than post mills because',
      ['only the cap, not the whole body, had to be turned to face the wind', 'brick is lighter than wood', 'the Low Countries had stronger winds than England', 'tower mills were cheaper to build', 'post mills had no sails'],
      '<p>The second paragraph says that making “only the cap … turn” let the mill be taller and carry larger sails, because a heavy body no longer had to be moved. {A}. The passage does not say that tower mills were cheaper ({D}); the post mill was the “simple and cheap” design.</p>'),
    it('lsat-rcd-34025', 3, 'inference', 'The passage most strongly suggests that a post mill might be tipped over in a storm if',
      ['a gust caught its sails while the mill was turned the wrong way', 'its millstones were too small', 'its fan turned too slowly', 'it stood on a tower of stone', 'its miller was asleep'],
      '<p>The second paragraph says exactly this. {A}.</p>'),
    it('lsat-rcd-34026', 4, 'inference', 'The passage most strongly suggests that before the fantail was invented, a miller who looked after several mills would have had difficulty because',
      ['each mill would have to be turned by hand whenever the wind changed', 'the mills would have no sails', 'the stones would never turn', 'each mill would need its own tower', 'the wind would never change'],
      '<p>The third paragraph says the fantail “let a single miller tend several mills” because mills no longer needed to be turned by hand. {A}.</p>'),
    it('lsat-rcd-34027', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['Each of the main changes in windmill design addressed a limitation of the design before it.', 'The earliest windmills were built in the Low Countries.', 'The fantail controlled the speed of the sails.', 'Post mills could not be turned by hand.', 'Water mills were more common than windmills in the Low Countries.'],
      '<p>The last sentence says “Each improvement solved the problem left by the one before it”. {A}. The fantail only kept the sails facing the wind and did not control their speed ({C}); the last paragraph says a mill that faces the wind “does not control its speed”.</p>'),
    it('lsat-rcd-34028', 5, 'application', 'A miller fits a fantail to his tower mill but adds no means of reducing the area of the sails. Based on the passage, which one of the following is most likely to be true?',
      ['In a gale the sails could still spin fast enough to overheat the stones.', 'The mill will no longer need a cap.', 'The mill will always face away from the wind.', 'The mill will never catch fire.', 'The mill cannot be built in an exposed place.'],
      '<p>The fantail keeps the mill facing the wind, but the last paragraph says that such a mill “does not control its speed”, so in a gale the sails could spin so fast that the stones overheated. {A}. {D} is therefore wrong.</p>')
  ],
};
})();

// ---- di-paper-watermarks ----
export const di_paper_watermarks = (() => {
// LSAT RC passage (history of craft, detail and inference): how watermarks are made and what they tell historians. Original, written for fibub.
const it = rc('p3807');
return {
  group: 'p3807',
  passage: { title: 'Passage: the mark inside the sheet', passage: `<p>Hold an old sheet of handmade paper up to a window and a faint design may appear: a crown, a bunch of grapes, a pair of initials. It is not printed on the paper but formed within it. A papermaker lifted each sheet from a vat of pulp on a mould, a wooden frame covered with a screen of fine wires, and a small figure of bent wire was stitched to the screen. Where the figure lay, less pulp settled, so the finished sheet was thinner there, and light passes through the thin place more readily than through the rest. The first marks of this kind appeared in Italy in the late thirteenth century, and mills soon adopted them as a way of saying whose paper it was.</p>
<p>For historians, the marks have proved far more useful than their makers intended. A mill used one mould for a limited time, since the wire wore out or broke, and the shape of the figure changed slightly as the wire bent. Two sheets from the same mould carry marks that match closely, and a sheet from a later period of the same mill shows a mark with small differences. By comparing marks, a scholar can often tell that a letter and an undated manuscript were written on paper from the same mould, and therefore at about the same time. A date known for one can be lent to the other.</p>
<p>The method has limits. Paper was often stored for years before use, so a sheet could be written on long after it was made, and a mark gives the earliest date for the writing, not the exact one. Mills in different places copied one another’s designs, and a mark may be shared by several that cannot be told apart without further evidence. Paper also travelled: a ream made in one country could be written on in another. A date from a watermark is therefore a clue to be weighed along with the handwriting, the ink and the contents of the text.</p>
<p>Modern banknotes still carry a watermark, though for a different reason. The design is no longer a signature but a safeguard, since a forger who prints on ordinary paper cannot easily reproduce a picture formed within the sheet. The idea is the one the old mills used, and what once said whose paper it was now says that the note is real.</p>` },
  items: [
    it('lsat-rcd-34029', 2, 'detail', 'According to the passage, the finished sheet of handmade paper is thinner where the wire figure lay because',
      ['less pulp settled there', 'the wire was pressed through the sheet', 'the ink did not reach it', 'the mould was made of wood', 'the vat was warmer in that place'],
      '<p>The first paragraph says: “Where the figure lay, less pulp settled, so the finished sheet was thinner there”. {A}.</p>'),
    it('lsat-rcd-34030', 2, 'detail', 'According to the passage, the first watermarks were used by mills mainly as',
      ['a way of saying whose paper it was', 'a guard against forgery', 'a means of dating the writing on a sheet', 'a decoration for banknotes', 'a signal that the paper was imported'],
      '<p>The first paragraph says that mills adopted them “as a way of saying whose paper it was”. {A}. Protection against forgery is the later use on banknotes ({B}), and dating is the historians’ use ({C}).</p>'),
    it('lsat-rcd-34031', 3, 'inference', 'The passage most strongly suggests that two sheets of paper whose watermarks match closely were most probably',
      ['made on the same mould', 'written on in the same year', 'made in different countries', 'printed by the same press', 'made from different pulp'],
      '<p>The second paragraph says that “two sheets from the same mould carry marks that match closely”. The third adds that a sheet may be written on long after it was made, so the writing need not be of the same year. {A}, not {B}.</p>'),
    it('lsat-rcd-34032', 3, 'inference', 'The passage most strongly suggests that a mark whose wire has bent slightly compared with another mark of the same design',
      ['comes from a later period of the same mill’s use of the mould', 'was made before the wire was bent', 'cannot have been made by the same mill', 'proves that the paper was forged', 'shows that the sheet is older'],
      '<p>The second paragraph says that “the shape of the figure changed slightly as the wire bent”, and that a later sheet from the same mill shows small differences. {A}. A bent wire is a sign of use over time, not of forgery ({D}).</p>'),
    it('lsat-rcd-34033', 4, 'inference', 'The passage most strongly suggests that a manuscript written on paper with a watermark known to date from 1450',
      ['was probably written in 1450 or later', 'was certainly written in 1450', 'was written before 1450', 'must have been written in Italy', 'cannot be dated at all'],
      '<p>The third paragraph says that a mark “gives the earliest date for the writing, not the exact one”. {A}. It does not say that the writing was done in the year of the paper, because paper was stored ({B}).</p>'),
    it('lsat-rcd-34034', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['A date taken from a watermark is more reliable when it agrees with other evidence, such as handwriting and ink.', 'Watermarks make every undated manuscript easy to date.', 'Mills in different places never copied one another.', 'Banknote watermarks were invented before those of the mills.', 'Paper never travelled from one country to another.'],
      '<p>The third paragraph says the date is “a clue to be weighed along with the handwriting, the ink and the contents of the text”. {A}. The passage says mills copied designs ({C}) and that paper travelled ({E}).</p>'),
    it('lsat-rcd-34035', 5, 'application', 'A scholar finds two undated letters on paper with matching marks. The first is known to have been written in 1523. Based on the passage, which one of the following is the most reasonable conclusion about the second?',
      ['It was probably written at about the same time, but this should be checked against other evidence because paper could be stored before use.', 'It was certainly written on the same day as the first.', 'It was certainly written in another country.', 'It was written before the paper was made.', 'It tells the scholar nothing about the first letter.'],
      '<p>The passage says matching marks suggest the same mould and “therefore at about the same time”, with the date lent from one to the other, but it also warns that paper was stored and that a mark gives only the earliest date. {A}. The others claim more than the passage supports or deny what it says.</p>')
  ],
};
})();

// ---- di-avalanche-forecasting ----
export const di_avalanche_forecasting = (() => {
// LSAT RC passage (earth science and risk, detail and inference): how avalanche forecasters judge a snowpack. Original, written for fibub.
const it = rc('p3808');
return {
  group: 'p3808',
  passage: { title: 'Passage: reading the snowpack', passage: `<p>A mountain snowpack is not a single mass but a stack of layers, each laid down by a different storm or a different spell of weather. Some layers are dense and well bonded; others are loose, with crystals shaped like cups or feathers that grow when cold, clear nights draw heat out of the snow. A layer of that kind is weak, and when later storms bury it under a slab of stronger snow, the slab rests on a base that can fail. If something disturbs it, the slab may break away and slide. Such weak layers can lie hidden for weeks, and a hillside that looks calm may be only waiting.</p>
<p>Forecasters try to find these layers before anyone else does. They dig pits in the snow, measure the depth and temperature of each layer, and cut small columns to see how easily a block shears free when it is tapped or loaded. They also record the weather, since a sudden rise in temperature, heavy new snow or strong wind that moves snow onto lee slopes can all increase the load. The results are condensed into a rating on a five-point scale, from low to extreme, for each region and each height on the mountain.</p>
<p>The rating is easily misread. It describes the likelihood and size of avalanches across a region, not the safety of a particular slope, and a slope marked “moderate” may still hold a dangerous slab on one aspect and none on the next. The great majority of people caught in avalanches have triggered the slide themselves, often on a slope that looked no different from its neighbours. A forecaster can say that conditions favour slides; no one can say that a given step will be safe.</p>
<p>For this reason forecasters stress that a rating is the start of a decision and not the end of one. A traveller who reads the forecast, checks the weather, chooses a gentler route when the rating is high, and tests the snow on small, safe slopes before committing to a large one is using it as intended. Those who treat a low rating as a licence are making the opposite mistake: confidence given by a number that was never meant to carry it.</p>` },
  items: [
    it('lsat-rcd-34036', 2, 'detail', 'According to the passage, weak layers of the kind described in the first paragraph often form when',
      ['cold, clear nights draw heat out of the snow', 'warm rain falls on a hillside', 'forecasters cut small columns', 'wind builds a slab on a lee slope', 'a traveller tests a slope'],
      '<p>The first paragraph says the cup- or feather-shaped crystals “grow when cold, clear nights draw heat out of the snow”. {A}. Wind loading and column tests are mentioned in the second paragraph in other roles ({D}, {C}).</p>'),
    it('lsat-rcd-34037', 2, 'detail', 'According to the passage, most people caught in avalanches',
      ['have triggered the slide themselves', 'were warned by a rating of extreme', 'were caught on slopes marked low', 'were digging pits in the snow', 'were far from any slope'],
      '<p>The third paragraph says that “the great majority of people caught in avalanches have triggered the slide themselves”. {A}.</p>'),
    it('lsat-rcd-34038', 3, 'inference', 'The passage most strongly suggests that a hillside that looks calm after a storm',
      ['may still hold a buried weak layer that has not yet failed', 'is certain to avalanche within a day', 'has no snow on it', 'must be rated extreme', 'cannot have a slab on it'],
      '<p>The first paragraph says that weak layers “can lie hidden for weeks, and a hillside that looks calm may be only waiting”. {A}. It does not say that a slide is certain or that the rating must be high ({B}, {D}).</p>'),
    it('lsat-rcd-34039', 3, 'inference', 'The passage most strongly suggests that a rating of moderate for a region means that',
      ['avalanches are possible there, but some slopes may be far less dangerous than others', 'every slope in the region is safe', 'every slope in the region is dangerous', 'no weak layer exists in the region', 'the forecasters did not dig any pits'],
      '<p>The third paragraph says that a rating describes the likelihood and size of avalanches across a region and that “a slope marked ‘moderate’ may still hold a dangerous slab on one aspect and none on the next”. {A}. It is not a guarantee of safety ({B}).</p>'),
    it('lsat-rcd-34040', 4, 'inference', 'The passage most strongly suggests that a traveller who treats a low rating as a licence to go onto any slope',
      ['is placing more confidence in the number than it can support', 'is following the advice of forecasters', 'is certain to be caught in a slide', 'has understood the scale correctly', 'cannot trigger an avalanche'],
      '<p>The last paragraph calls this “confidence given by a number that was never meant to carry it”. {A}. The passage does not say that the traveller is certain to be caught ({C}).</p>'),
    it('lsat-rcd-34041', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['A forecast can say that conditions favour slides without being able to say that a particular step is safe.', 'A forecast can predict exactly which slope will slide.', 'The scale has ten points.', 'Wind never affects the load on a slope.', 'Forecasters avoid digging pits.'],
      '<p>The third paragraph says: “A forecaster can say that conditions favour slides; no one can say that a given step will be safe.” {A}. The scale has five points ({C}), and wind is one of the things that can increase the load ({D}).</p>'),
    it('lsat-rcd-34042', 5, 'application', 'Which one of the following travellers is using the forecast in the way the passage describes as intended?',
      ['A traveller who sees a high rating, picks a gentler route, and tests the snow on a small safe slope before trying anything larger', 'A traveller who sees a low rating and ignores the weather', 'A traveller who chooses the steepest slope because the rating is moderate', 'A traveller who believes the rating describes one slope exactly', 'A traveller who never reads the forecast but trusts a calm look'],
      '<p>The last paragraph describes someone who “reads the forecast, checks the weather, chooses a gentler route when the rating is high, and tests the snow on small, safe slopes before committing to a large one”. {A} does so. The others either treat the rating as a licence or as an exact guide, or ignore it.</p>')
  ],
};
})();

// ---- di-cork-harvest ----
export const di_cork_harvest = (() => {
// LSAT RC passage (forestry, detail and inference): cork oak harvesting and the woods that depend on it. Original, written for fibub.
const it = rc('p3904');
return {
  group: 'p3904',
  passage: { title: 'Passage: bark that grows back', passage: `<p>Cork comes from the bark of the cork oak, <i>Quercus suber</i>, a tree of the western Mediterranean. Unlike most trees, it can lose its outer bark without dying. A harvester strips the bark from the trunk with an axe, taking care not to cut the living layer beneath, and the tree grows a new layer that is ready for stripping again in about nine years. The first bark a tree produces is rough and uneven and of little use for bottle stoppers. Only the bark of the third stripping, taken when the tree is more than forty years old, has the quality sought for the best stoppers.</p>
<p>The work is done by hand and in summer, when the tree is growing and the bark comes away most easily from the trunk. Skilled harvesters cut the bark in planks and paint the last digit of the year of stripping in white on each trunk, so that no one strips the tree again too soon. The bare trunk shows a red-brown surface, which darkens over the following year. A tree stripped too early or too deeply may yield poorer cork afterwards, and may die. A single harvester may strip several trees in a day, but the whole wood is worked in rotation over a decade or more.</p>
<p>The cork oak woods are valued for more than their bark. They are sparse and open, with grazing for pigs and sheep beneath the trees, and they shelter a wide range of wildlife, including birds of prey and, in places, the Iberian lynx. The thick bark also protects the trees from fires that kill other species. But the woods stay standing only so long as cork is worth gathering. When plastic and metal stoppers took a large share of the wine trade, the price of cork fell, owners spent less on the care of their trees, and some turned the land to other crops.</p>
<p>Wine producers who return to natural stoppers therefore do more than please their customers: they give owners a reason to keep the woods. Natural stoppers also have a quality that their rivals lack, since they allow a very slow exchange of air, which some wine-makers believe helps wine to age. Whether it does is still argued, but the effect of the trade on the woodland is not in dispute.</p>` },
  items: [
    it('lsat-rcd-34043', 2, 'detail', 'According to the passage, a harvester who strips a cork oak takes care not to',
      ['cut the living layer beneath the bark', 'strip the tree in summer', 'use an axe on the trunk', 'paint the trunk white', 'strip more than one tree in a day'],
      '<p>The first paragraph says that the harvester takes “care not to cut the living layer beneath”. {A}. Stripping in summer and using an axe are the normal practice ({B}, {C}).</p>'),
    it('lsat-rcd-34044', 2, 'detail', 'According to the passage, the work of stripping is done in summer because',
      ['the tree is growing and the bark comes away most easily', 'the trunk is red-brown in summer', 'wine producers demand it', 'fires have passed through the woods', 'pigs and sheep graze beneath the trees'],
      '<p>The second paragraph says the work is done “in summer, when the tree is growing and the bark comes away most easily from the trunk”. {A}. Nothing links the timing to fire, to grazing or to the wine trade.</p>'),
    it('lsat-rcd-34045', 3, 'inference', 'The passage most strongly suggests that the last digit of the year painted on each trunk helps harvesters to',
      ['avoid stripping a tree again before its bark has had time to grow back', 'tell the age of the tree in years', 'count the number of stoppers a tree will yield', 'identify trees that are about to die', 'keep animals away from the trunk'],
      '<p>The second paragraph says the paint is there “so that no one strips the tree again too soon”. {A}. The single digit does not give the age of the tree ({B}).</p>'),
    it('lsat-rcd-34046', 3, 'inference', 'The passage most strongly suggests that an owner who replaces an open cork oak wood with a field of crops will',
      ['reduce the shelter that the wood gave to the wildlife that depend on it', 'raise the price of cork', 'protect the land from fire', 'produce better stoppers', 'increase the number of lynx'],
      '<p>The third paragraph says the open woods shelter wildlife, and that owners turned land to other crops when cork lost value. Clearing the trees would remove that shelter: {A}. The passage says the trees protect against fire, so clearing them would not protect the land ({C}).</p>'),
    it('lsat-rcd-34047', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['Cork taken at the first stripping is less valuable for the best stoppers than cork taken after the third.', 'A cork oak dies each time it is stripped.', 'Natural stoppers are certain to help wine to age.', 'Cork oaks grow only in the western Mediterranean and nowhere else.', 'Fires are the main reason why owners abandon cork woods.'],
      '<p>The first paragraph says that the first bark is “of little use for bottle stoppers” and that only “the bark of the third stripping” has the quality sought for the best stoppers. {A}. The passage says the tree does not die from stripping ({B}), and that whether stoppers help wine age “is still argued” ({C}).</p>'),
    it('lsat-rcd-34048', 4, 'inference', 'The author’s remark that the effect of the trade on the woodland “is not in dispute” most strongly suggests that the author',
      ['takes no side on whether natural stoppers help wine to age but regards their effect on the woods as settled', 'believes that natural stoppers help wine to age', 'believes that natural stoppers harm wine', 'doubts that the woods are worth keeping', 'has not studied the effect on the woods'],
      '<p>The sentence says that whether cork helps wine age “is still argued, but the effect of the trade on the woodland is not in dispute”. The author leaves the first question open and treats the second as settled: {A}. {B} and {C} take a side that the author leaves open.</p>'),
    it('lsat-rcd-34049', 5, 'application', 'Which one of the following developments would, on the passage’s account, be most likely to help preserve the cork oak woods?',
      ['A rise in demand for wine sealed with natural stoppers, which raised the price paid for cork bark', 'A wider use of plastic stoppers in the wine trade', 'A fall in the price of cork bark', 'A change to stripping the trees every year', 'A decision by owners to clear the woods for crops'],
      '<p>The woods survive only while cork is worth gathering. Higher demand for natural stoppers would raise the price and give owners a reason to care for the trees: {A}. A wider use of plastic stoppers or a lower price would do the opposite ({B}, {C}), and stripping every year would harm the trees ({D}).</p>'),
  ],
};
})();

// ---- di-city-sewers ----
export const di_city_sewers = (() => {
// LSAT RC passage (urban history, detail and inference): why a city built its sewers as one system. Original, written for fibub.
const it = rc('p4001');
return {
  group: 'p4001',
  passage: { title: 'Passage: the city that put its sewers under the street', passage: `<p>Until the middle of the nineteenth century, many large cities disposed of their waste in a haphazard way. Households emptied pails into street gutters or into cesspits dug beneath the floor, and where a drain existed it usually ran into the nearest river, which was also the source of drinking water for the people downstream. Reports from the time describe a river so fouled in summer that fish died in it. Disease followed, but its cause was disputed. Most physicians held that illness spread through foul air, and so the early drains were built to carry the smell away, not to protect the water.</p>
<p>The decision to build a single network of sewers under the streets, taking waste far from the city before releasing it, came to be accepted only after a series of epidemics and one particularly hot summer, when the smell from the river grew so strong that the city’s parliament could not meet. Fear of the smell, not any understanding of germs, persuaded the politicians, and the engineer in charge was given an unusual amount of money. He chose to build the pipes larger than the city then needed, on the ground that the population was certain to grow. Critics called the plan wasteful, and some members of the council thought the money better spent on roads. The work took years, and for much of that time the streets were open trenches.</p>
<p>The results justified his choice, though not for the reason that had moved the politicians. In the years after the network opened, deaths from waterborne disease fell sharply, and later investigators concluded that the main benefit was the separation of waste from drinking water, an effect nobody had planned. The oversized pipes proved equally valuable: the city doubled in size within fifty years, and the network, built to a generous size, was able to serve it with only small additions. Many cities that built smaller systems at the time had to dig up their streets a second time.</p>
<p>Historians sometimes present the story as a triumph of science over ignorance. That is not quite right. The engineer worked from the best available theory, which was mistaken about the cause of disease, and the politicians acted from disgust. What the episode shows is that a sound public work can come from poor reasoning, provided that someone is willing to build for a larger future than the one in view.</p>` },
  items: [
    it('lsat-rcd-34050', 2, 'detail', 'According to the passage, the early drains were built mainly to',
      ['carry the smell away from the city', 'protect the drinking water of people downstream', 'prevent the spread of germs', 'serve a population that was expected to double', 'collect rainwater for the city’s parks'],
      '<p>Paragraph 1: physicians held that illness spread through foul air, “and so the early drains were built to carry the smell away, not to protect the water.” {A}.</p>'),
    it('lsat-rcd-34051', 2, 'detail', 'According to the passage, the politicians were persuaded to accept the plan by',
      ['fear of the smell from the river', 'an understanding of germs', 'the cost of the existing cesspits', 'the engineer’s promise to save money', 'a rise in the price of drinking water'],
      '<p>Paragraph 2: “Fear of the smell, not any understanding of germs, persuaded the politicians”. {A}. {B} is the reverse.</p>'),
    it('lsat-rcd-34052', 3, 'inference', 'It can be inferred from the passage that the benefit that most reduced deaths from disease was',
      ['one that the designers of the network had not set out to achieve', 'the one that the engineer expected', 'the removal of smells', 'a result of the pipes being oversized', 'the closing of the city’s parliament'],
      '<p>Paragraph 3: the main benefit was the separation of waste from drinking water, “an effect nobody had planned”. {A}. The smell was what moved the politicians, not what saved lives most ({C}).</p>'),
    it('lsat-rcd-34053', 3, 'inference', 'The passage most strongly suggests that cities that built smaller systems at the time',
      ['had to do expensive work again as their populations grew', 'avoided the disease that other cities suffered', 'built better sewers than the engineer did', 'did not need any sewers', 'ignored the opinion of physicians'],
      '<p>Paragraph 3 says “Many cities that built smaller systems at the time had to dig up their streets a second time.” {A}.</p>'),
    it('lsat-rcd-34054', 4, 'function', 'The author mentions the hot summer in which parliament could not meet primarily in order to',
      ['give an example of the event that pushed the politicians to act', 'show that the city’s population had doubled', 'prove that foul air causes disease', 'criticise the engineer’s plan', 'explain why the pipes were oversized'],
      '<p>The summer is introduced as the moment when acceptance came: the smell grew so strong that parliament “could not meet”. {A}. The author does not endorse the foul-air theory ({C}).</p>'),
    it('lsat-rcd-34055', 4, 'attitude', 'The author’s attitude toward the common account of the episode as “a triumph of science over ignorance” is best described as',
      ['mild disagreement, since the reasoning behind the work was partly mistaken', 'complete agreement', 'anger at the historians who give it', 'uncertainty about whether the sewers worked', 'amusement at the engineer'],
      '<p>The author says “That is not quite right” and explains that the theory was mistaken and the politicians acted from disgust. {A}. The wording is mild, as “not quite right” suggests.</p>'),
    it('lsat-rcd-34056', 5, 'application', 'Which one of the following is most analogous to the engineer’s choice to build larger pipes than the city then needed?',
      ['A school board that builds a school with more classrooms than it now needs, because it expects the neighbourhood’s population to grow', 'A shop that buys a large amount of stock because it is cheap and then cannot sell it', 'A town that widens a street after traffic has already become unbearable', 'A company that cancels a project because the cost has risen', 'A family that moves house to be nearer a school'],
      '<p>The engineer built to a size the city would need in the future, not the size it then needed, and was proved right. The school board does the same: {A}. The other cases do not involve building for expected growth.</p>'),
  ],
};
})();

// ---- di-rice-terraces ----
export const di_rice_terraces = (() => {
// LSAT RC passage (agriculture, detail and inference): hillside rice terraces and the labour that keeps them. Original, written for fibub.
const it = rc('p4104');
return {
  group: 'p4104',
  passage: { title: 'Passage: fields built like stairs', passage: `<p>On steep hillsides in parts of Asia, farmers have grown rice for centuries in terraces, narrow level fields cut into the slope like the steps of a stair. Each field is held by a wall of packed earth or stone, and each is flooded to a depth of a few centimetres for much of the growing season. The water is not pumped. It is led from a spring or stream near the top of the hill into the highest field, and from there, through a small gap in each wall, down into the field below, so that a single supply serves hundreds of fields in turn.</p>
<p>The arrangement works only if every farmer along the slope keeps to it. The farmer at the top could take more than a fair share, leaving those below with dry fields, and a breach in a single wall can drain the fields beneath it in an hour. In many valleys, therefore, the water is managed by a council of the farmers themselves, which fixes the order in which fields are flooded, settles disputes, and calls out every household to repair walls before the rains. Households that fail to take part may find their share of water reduced. Where such councils have weakened, as young people have left for the towns, the walls have often been the first things to fail.</p>
<p>Terraces do more than grow rice. The standing water holds back the soil, and a terraced hill loses far less of it in a heavy rain than a sloping field of any other crop. Many farmers also keep fish or ducks in the flooded fields, which feed on insects and weeds and fertilise the water, so that a single field gives rice, protein and manure. Because the walls need constant care, a terraced hillside is among the most labour-hungry kinds of farming, and the crop on it is seldom cheap to grow. Yields per field are modest, although the yield for each litre of water is high.</p>
<p>When a terrace is abandoned, the damage is quick. The walls, no longer patched, crumble in the first heavy rains, and the water that was once led gently from field to field runs straight down the slope, cutting gullies and carrying soil into the valley. A field that took a century to build can be ruined in a season, and rebuilding it costs far more than keeping it up would have done.</p>` },
  items: [
    it('lsat-rcd-34057', 2, 'detail', 'According to the passage, the water that floods the highest terrace comes from',
      ['a spring or stream near the top of the hill', 'a pump at the bottom of the valley', 'the rain alone', 'a council office', 'the fish kept in the fields'],
      '<p>The first paragraph says the water “is led from a spring or stream near the top of the hill into the highest field”, and “is not pumped”. {A}.</p>'),
    it('lsat-rcd-34058', 2, 'detail', 'According to the passage, the councils of farmers do all of the following EXCEPT',
      ['pay for the walls to be rebuilt by hired workers', 'fix the order in which fields are flooded', 'settle disputes', 'call out every household to repair walls before the rains', 'reduce the water share of households that do not take part'],
      '<p>The second paragraph lists the order of flooding ({B}), settling disputes ({C}), calling out households ({D}) and reducing the share of those who fail to take part ({E}). It says nothing of hired workers: {A}.</p>'),
    it('lsat-rcd-34059', 3, 'inference', 'The passage most strongly suggests that a farmer at the top of a terraced slope could harm farmers below by',
      ['taking more water than a fair share', 'planting a different crop', 'keeping ducks in the fields', 'repairing the walls before the rains', 'using less water than the council allows'],
      '<p>The second paragraph says the farmer at the top “could take more than a fair share, leaving those below with dry fields”. {A}. Using less water ({E}) would leave more for those below.</p>'),
    it('lsat-rcd-34060', 3, 'inference', 'It can be inferred from the passage that, compared with a sloping field of another crop, a terraced field',
      ['loses less soil in a heavy rain', 'needs less labour', 'gives a higher yield for each field', 'needs no walls', 'uses more water for each unit of rice'],
      '<p>The third paragraph says a terraced hill “loses far less” soil in heavy rain than a sloping field of any other crop. {A}. It needs more labour ({B}), and the water yield is high ({E} is the reverse).</p>'),
    it('lsat-rcd-34061', 4, 'inference', 'The passage most strongly suggests that the weakening of farmers’ councils in some valleys is a threat to terraces because',
      ['the walls are no longer reliably repaired and the water is no longer fairly shared', 'young people prefer to grow other crops', 'ducks and fish need the council’s permission', 'rice cannot grow without a council', 'the councils used to pay for the water'],
      '<p>The councils fix the order of flooding and call out households for repairs; where they weaken, “the walls have often been the first things to fail”. {A}. Nothing is said of other crops ({B}) or of payment for water ({E}).</p>'),
    it('lsat-rcd-34062', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['Keeping a terrace in repair is likely to cost less than rebuilding one after it has been left to decay.', 'Terraced rice is the cheapest rice to grow.', 'A terraced hillside needs little labour once it has been built.', 'Fish kept in terraces reduce the yield of rice.', 'Terraces can be built only where there is no stream.'],
      '<p>The last paragraph says that rebuilding “costs far more than keeping it up would have done”. {A}. The crop “is seldom cheap to grow” ({B}), and the labour is constant ({C}).</p>'),
    it('lsat-rcd-34063', 5, 'application', 'Which one of the following farming arrangements is most analogous to the water system of the terraces as the passage describes it?',
      ['Households on a slope sharing a single irrigation channel, each taking its turn in an order that a village council sets and checks', 'Each household drilling its own well for its own use', 'A large company buying all the water in a valley and selling it by the litre', 'A government pumping water to every field from a central lake', 'Farmers on a plain taking turns to use one tractor'],
      '<p>The passage describes one supply that serves many fields in turn, managed by the farmers’ own council, which fixes the order. {A}. In {B} and {D} the supply is not shared or managed by farmers. {C} is a sale. {E} shares a machine, not a water supply.</p>'),
  ],
};
})();

// ---- di-trademark-dilution ----
export const di_trademark_dilution = (() => {
// LSAT RC passage (law, detail and inference): protection of famous marks against blurring. Original, written for fibub.
const it = rc('p4114');
return {
  group: 'p4114',
  passage: { title: 'Passage: when a famous name is used for something else', passage: `<p>Trademark law began as a rule against deception. A business that sold shoes under a name known for another maker’s shoes misled customers, who thought they were buying from the firm whose reputation they knew. The test in such cases is whether confusion is likely, and it has a natural limit: a firm that sells shoes cannot complain if a gardener uses its name on a brand of fertiliser, since no customer will suppose that the shoemaker has taken up gardening.</p>
<p>In the twentieth century, many legal systems added a second kind of protection for marks that are very famous. Under it, the owner of a famous mark can stop others from using it on unrelated goods even where no one would be confused. The reason given is that each such use gradually weakens the link in people’s minds between the name and one source. This process is called dilution. If a famous name for a car came to be used for a restaurant, a brand of soap and a line of furniture, the argument goes, the name would cease to call up one thing, and the owner’s expensive reputation would be worth less. Dilution comes in two forms: blurring, in which the name loses its distinctness, and tarnishing, in which it is linked to something unpleasant or shoddy.</p>
<p>The protection is controversial. Its defenders say that a famous mark is a valuable asset, built at great cost, and that its owner should be able to keep it from being drained away. Critics reply that the harm is speculative: no one has shown that a name loses its power when it appears on a second product, and ordinary experience suggests that people can hold a name in mind for several things at once. They also point out that the protection takes something from the public. A rule that lets the owner of a famous word prevent others from using it, even in jokes, comparisons or criticism, may cut into freedom of speech. For this reason, the laws that created the protection generally include exceptions for fair comparison, for parody and for news reporting.</p>
<p>Courts have had to decide how far the new protection reaches. Many require the owner to show that the mark is truly famous, known to a large part of the general public and not only within a trade, and that the unauthorised use is likely to impair its distinctiveness, not merely that it recalls the mark. The courts that apply these conditions strictly are in effect limiting dilution to a small number of marks that everyone knows. Others have given it a broader reach, which has produced cases in which owners of well-known but not famous marks have stopped small businesses with similar names from trading.</p>
<p>The result is that the line between protecting a reputation and protecting a monopoly over a word is drawn differently from one court to another.</p>` },
  items: [
    it('lsat-rcm-34125', 3, 'detail', 'According to the passage, the traditional test in trademark cases is whether',
      ['confusion among customers is likely', 'the mark is famous', 'the use is a parody', 'the owner has spent a large sum on advertising', 'the second product is unpleasant'],
      '<p>The first paragraph says “The test in such cases is whether confusion is likely”. {A}. Fame is the requirement for the later protection ({B}).</p>'),
    it('lsat-rcm-34126', 3, 'inference', 'The passage suggests that, under the traditional rule, a firm that sells shoes would be unable to stop a gardener from using its name on fertiliser because',
      ['no customer would think that the shoemaker has taken up gardening', 'fertiliser is a harmful product', 'the shoemaker’s mark is not famous', 'parody is protected', 'the gardener has registered the name'],
      '<p>The first paragraph says this directly. {A}. Fame and parody belong to the later rules ({C}, {D}).</p>'),
    it('lsat-rcm-34127', 4, 'inference', 'The passage most strongly suggests that tarnishing would be most clearly illustrated by',
      ['the use of a famous name for a product that is shoddy or unpleasant, so that the name comes to be linked with it', 'the use of a famous name by its owner on a new product', 'the use of a famous name in a news report', 'the use of an unknown name on an unrelated product', 'a fair comparison of two brands'],
      '<p>Tarnishing is defined as the link of the name “to something unpleasant or shoddy”. {A}. News reporting and fair comparison are exceptions ({C}, {E}).</p>'),
    it('lsat-rcm-34128', 3, 'detail', 'According to the passage, critics of the dilution protection argue that',
      ['the harm is speculative and the protection may restrict freedom of speech', 'famous marks are never valuable', 'customers are easily confused', 'courts should abolish all trademark law', 'parody should be forbidden'],
      '<p>The third paragraph gives these two criticisms. {A}. Critics do not deny that marks have value; it is the defenders who stress it ({B}).</p>'),
    it('lsat-rcm-34129', 4, 'inference', 'It can be inferred from the passage that a court which applies the conditions of fame and likely impairment strictly would',
      ['protect from dilution only a small number of marks known to nearly everyone', 'protect every mark known in a trade', 'refuse to protect any mark', 'allow owners of well-known marks to stop small businesses with similar names', 'abolish exceptions for parody'],
      '<p>The fourth paragraph says such courts are “in effect limiting dilution to a small number of marks that everyone knows”. {A}. The broader reading produces the cases in which small businesses are stopped ({D}).</p>'),
    it('lsat-rcm-34130', 5, 'weaken', 'Which one of the following, if true, would most weaken the critics’ claim that the harm from dilution is speculative?',
      ['Careful surveys show that when a famous name is used on unrelated goods, people become slower at linking the name with its original product and less likely to name it first.', 'Some marks are used on several products.', 'Courts apply the protection differently.', 'Parody is excepted from the protection.', 'The protection began in the twentieth century.'],
      '<p>Evidence of a measurable weakening of the link would show that the harm is not merely speculative. {A}. The other options do not bear on whether the harm exists.</p>'),
    it('lsat-rcm-34131', 5, 'application', 'Which one of the following cases would be the clearest example of the kind of use that dilution law, as the passage describes it, could prohibit although the traditional rule could not?',
      ['A small firm sells cheap furniture under the name of a world-famous luxury car, although no customer thinks the car maker is involved.', 'A shoemaker sells shoes under another shoemaker’s name and deceives customers.', 'A newspaper reports on a famous car maker’s profits.', 'A comedian makes fun of a famous brand in a show.', 'A gardener uses her own name on fertiliser.'],
      '<p>Dilution reaches unrelated use of a famous mark where no one is confused. {A} fits. The second case is traditional deception; the third and fourth are excepted uses.</p>'),
  ],
};
})();

// ---- di-dead-zones ----
export const di_dead_zones = (() => {
// LSAT RC passage (natural science, detail and inference): oxygen-poor water downstream of farmland. Original, written for fibub.
const it = rc('p4115');
return {
  group: 'p4115',
  passage: { title: 'Passage: water without air', passage: `<p>Each summer, an area of water at the mouth of a large river becomes so short of oxygen that fish and crabs leave it or die. The area is called a dead zone, though it is not dead, since microbes thrive in it. Similar zones occur in coastal waters on every inhabited continent, and their number has grown steadily since the middle of the twentieth century. The explanation lies in a sequence that begins on land. Farms and cities release nitrogen and phosphorus, in fertilisers and sewage, which rivers carry to the sea. These nutrients are not harmful in small amounts, since all plants need them. In large amounts, they cause floods of growth in the tiny algae that float near the surface.</p>
<p>The algae do not themselves use up the oxygen. Many are eaten by small animals, and the rest die and sink. On the seabed, bacteria feed on the dead algae and use oxygen as they do so. In shallow water that mixes constantly, the loss is made up from the air. But in summer, warm fresh water from rivers floats above the cooler, saltier water of the sea and forms a layer that does not mix with the water beneath. Oxygen from the air cannot reach the lower water, and the bacteria draw down what is there. In a few weeks the water near the bottom may contain too little oxygen for most animals.</p>
<p>The animals respond according to their ability to move. Fish swim away, and their catches shift to the edges of the zone. Crabs and shrimps, which can move more slowly, are often trapped. Worms and shellfish that live in the mud cannot escape, and they die, which removes a food source for animals that feed on them. The loss is not simply a matter of the number of fish caught, since the animals of the seabed support the fish that feed on them.</p>
<p>The remedy seems clear, but it has been difficult to apply. The nutrients come from thousands of farms and towns, not from one pipe, and the farmer who uses too much fertiliser pays no cost for the damage done hundreds of kilometres away. In a few places, programmes that cut the use of fertiliser and improved the treatment of sewage have been followed by a shrinking of the zone. A well-known example is a large inland sea in Europe, where the area of low oxygen shrank after cuts in the nutrients that flowed into it. But recovery was slower than expected. Nutrients that had settled in the mud for years continued to be released, and recovery in cold years was set back by weak mixing of the water.</p>
<p>The lesson is that a dead zone is slow to form and slower to heal. The sensible course is to reduce nutrients at the source and to expect the results over decades, not seasons.</p>` },
  items: [
    it('lsat-rcm-34132', 3, 'detail', 'According to the passage, the oxygen in the lower water of a dead zone is used up primarily by',
      ['bacteria feeding on dead algae that have sunk', 'the algae themselves while they are alive', 'fish swimming near the bottom', 'crabs and shrimps', 'the nitrogen and phosphorus from rivers'],
      '<p>The second paragraph says “The algae do not themselves use up the oxygen” and that bacteria feeding on dead algae use oxygen. {A}. The nutrients cause the growth but do not themselves use the oxygen ({E}).</p>'),
    it('lsat-rcm-34133', 3, 'inference', 'The passage suggests that a dead zone is less likely to form in shallow water that mixes constantly because',
      ['oxygen lost near the bottom is replaced from the air', 'such water contains no algae', 'bacteria cannot live in shallow water', 'nitrogen cannot reach shallow water', 'fish are more abundant there'],
      '<p>The second paragraph says that “in shallow water that mixes constantly, the loss is made up from the air”. {A}. The passage does not say that there are no algae ({B}).</p>'),
    it('lsat-rcm-34134', 4, 'inference', 'It can be inferred from the passage that a summer in which strong winds mix the water of a coastal sea would probably',
      ['reduce the size of a dead zone by bringing oxygen to the lower water', 'increase the size of a dead zone by trapping oxygen at the surface', 'have no effect on the dead zone', 'kill all fish in the sea', 'make the water layers separate more firmly'],
      '<p>The zone forms when layers do not mix, and the passage notes that weak mixing set back recovery. Strong mixing would bring oxygen down. {A}. The opposite follows for {B} and {E}.</p>'),
    it('lsat-rcm-34135', 3, 'detail', 'According to the passage, worms and shellfish in a dead zone',
      ['cannot escape and die, which removes a food source for other animals', 'swim away to the edges of the zone', 'feed on the bacteria and survive', 'are carried to the sea by rivers', 'multiply as the algae grow'],
      '<p>The third paragraph says so. {A}. It is the fish that swim away ({B}).</p>'),
    it('lsat-rcm-34136', 4, 'inference', 'The passage most strongly suggests that the recovery of the European inland sea was slower than expected because',
      ['nutrients stored in the mud kept being released for years after the inflow had been cut', 'the farmers did not reduce their use of fertiliser', 'fish returned too quickly', 'the water was too warm for bacteria', 'sewage treatment was abandoned'],
      '<p>The fourth paragraph says that “Nutrients that had settled in the mud for years continued to be released”. {A}. The passage says that cuts were made ({B}).</p>'),
    it('lsat-rcm-34137', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the claim that the stratified layering of warm fresh water above cooler salt water is needed for a dead zone to form?',
      ['In years when summer winds were unusually strong and the layers broke down, zones that had formed in earlier years failed to appear even though the same amount of nutrient reached the sea.', 'Dead zones occur on every inhabited continent.', 'Algae are eaten by small animals.', 'Crabs move slowly.', 'Nutrients are carried by rivers.'],
      '<p>If the zones vanish when the layers break down, with nutrients unchanged, the layering is needed. {A}. The other options do not bear on the layering.</p>'),
    it('lsat-rcm-34138', 5, 'analogy', 'The farmer’s position described in the fourth paragraph is most analogous to which one of the following?',
      ['A factory owner who dumps waste into a river and pays nothing for the harm done to a town far downstream', 'A shopkeeper who pays for her own electricity', 'A teacher who marks her own pupils’ work', 'A driver who pays for a parking space', 'A baker who sells bread at a fair price'],
      '<p>The farmer pays no cost for damage done far away. {A} has the same structure. In the other options each person pays for what she uses or causes.</p>'),
  ],
};
})();

// ---- di-spelling-standards ----
export const di_spelling_standards = (() => {
// LSAT RC passage (humanities, detail and inference): how English spelling came to be fixed. Original, written for fibub.
const it = rc('p4116');
return {
  group: 'p4116',
  passage: { title: 'Passage: how spelling was fixed', passage: `<p>Readers of English manuscripts from the fourteenth and fifteenth centuries are struck by the freedom with which words are spelled. The same word may appear in three forms on a single page, and writers in different regions spelled by their own habits. This was not a failure of education. Scribes wrote to be understood by readers they knew, and there was no one to say that a spelling was wrong. A spelling was a way of showing a sound, and a writer who heard a word differently from another had a right, in effect, to write it differently.</p>
<p>The arrival of printing in England, in the 1470s, began to alter this. A printer needed to sell books across the country, and a book in a regional spelling would sell poorly in other regions. Printers also set type by the line, and they found it convenient to lengthen or shorten words, by adding or dropping a letter, so that the lines came out even. Many of the variations that appear in early printed books are of this kind, which had nothing to do with sound. Printers’ shops developed house styles that spread from London. By the middle of the sixteenth century, most printed spelling had become far more regular than that of manuscripts.</p>
<p>Regularity did not make the spelling match the pronunciation. In the same period, the pronunciation of English vowels was changing, in a shift that moved long vowels higher in the mouth, so that the sound of many words differed from the sound they had had when their spellings were first set. The printers fixed the spelling at a moment when it recorded the older pronunciation, and it has changed little since. This is why English spellings such as those of “knight” or “weight” record sounds that speakers no longer make. Some learned writers attempted to improve matters by adding letters to show a word’s origin in Latin, as with the “b” in “debt”; these changes were made against the pronunciation and made the system less regular, not more.</p>
<p>Dictionaries completed the process. The first large English dictionary of the eighteenth century recorded the spellings of the printers and presented them as correct, and later dictionaries followed. By the nineteenth century, the idea that every word has a single right spelling was widely accepted, and schools taught it as a matter of course. Attempts to reform the system, by writers who wanted spelling to match sound, have been made repeatedly, and they have failed, partly because the printed word was by then too widespread to change and partly because readers had grown used to the look of words.</p>
<p>The history shows that the spelling we now take as natural is the product of accident and convenience: the needs of printers, the timing of a change in sound and the habits of dictionary makers. It is not a record of how English was ever spoken, and the difficulty it causes learners is part of what that history has left us.</p>` },
  items: [
    it('lsat-rcm-34139', 3, 'detail', 'According to the passage, printers sometimes lengthened or shortened words in order to',
      ['make the lines of type come out even', 'show the pronunciation more accurately', 'show a word’s origin in Latin', 'please the dictionary makers', 'follow regional habits'],
      '<p>The second paragraph says so. {A}. Showing the Latin origin was done by some learned writers ({C}).</p>'),
    it('lsat-rcm-34140', 3, 'inference', 'The passage suggests that spelling in medieval manuscripts varied widely partly because',
      ['there was no accepted standard by which a spelling could be judged wrong', 'scribes were poorly educated', 'there were too few books', 'English had no vowels', 'printers had already fixed the forms'],
      '<p>The first paragraph says that it “was not a failure of education” and that “there was no one to say that a spelling was wrong”. {A}. Printing came later ({E}).</p>'),
    it('lsat-rcm-34141', 4, 'inference', 'The passage most strongly suggests that the “b” in “debt”',
      ['was added by writers who wished to show the word’s Latin origin and does not record the pronunciation', 'records the way the word was always spoken', 'was removed by printers', 'was introduced by the first dictionary', 'was inserted to make lines come out even'],
      '<p>The third paragraph gives this as an example of changes “made against the pronunciation”. {A}. The line-length changes were by printers ({E}).</p>'),
    it('lsat-rcm-34142', 3, 'detail', 'According to the passage, the spelling of words such as “knight” and “weight” now records',
      ['sounds that speakers no longer make', 'sounds that speakers now make', 'the spellings of the first dictionary', 'regional dialects of the north', 'the preferences of nineteenth-century schools'],
      '<p>The third paragraph says the spellings “record sounds that speakers no longer make”. {A}. The dictionary came later and recorded printers’ spellings ({C}).</p>'),
    it('lsat-rcm-34143', 4, 'inference', 'The passage suggests that attempts at spelling reform have failed partly because',
      ['by the time they were made, printed words were too widespread to change and readers had become accustomed to the look of words', 'no one wished spelling to match sound', 'dictionaries refused to list new spellings', 'schools did not teach spelling', 'printers had not yet reached London'],
      '<p>The fourth paragraph gives these two reasons. {A}. The reformers did wish spelling to match sound ({B}).</p>'),
    it('lsat-rcm-34144', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that the shift in the pronunciation of long vowels is the reason that English spelling no longer matches sound?',
      ['English spelling already failed to match the pronunciation of many words before the shift in vowels began, and the mismatch was no greater afterwards.', 'The shift in vowels moved them higher in the mouth.', 'Printers fixed spellings in the sixteenth century.', 'Learned writers added letters.', 'Some spellings record older sounds.'],
      '<p>If the mismatch existed before the shift and did not grow afterwards, the shift cannot be the reason for it. {A}. The other options are claims the passage already makes.</p>'),
    it('lsat-rcm-34145', 5, 'application', 'Which one of the following is most analogous to the way the passage says English spelling was fixed?',
      ['A photograph taken at a moment when a place looked a certain way and kept unchanged in a guidebook while the place goes on changing', 'A recipe rewritten each year to match the cook’s taste', 'A map redrawn every month', 'A song learned by ear and altered at each performance', 'A calendar that is revised every season'],
      '<p>Spelling was fixed at a moment when it recorded older sounds and then stayed unchanged while speech moved on. {A} has this structure. The others describe records that keep changing.</p>'),
  ],
};
})();

// ---- di-classroom-noise ----
export const di_classroom_noise = (() => {
// LSAT RC passage (social science, detail and inference): noise and children’s learning. Original, written for fibub.
const it = rc('p4117');
return {
  group: 'p4117',
  passage: { title: 'Passage: learning against the noise', passage: `<p>Anyone who has tried to read beside a building site knows that noise can make it hard to think. Researchers who study children have asked whether the same is true in schools, and several lines of evidence suggest that it is. In studies of schools near airports and busy railways, children exposed to the loudest noise scored lower on tests of reading than children of similar background at quieter schools. The differences were not large, but they were consistent across several countries. When a new airport replaced an old one in one city, children near the new one began to show the lower scores, while those near the closed one began to improve, which suggests that the noise and not the neighbourhood was responsible.</p>
<p>Noise outside the building is only part of the problem. Inside, many classrooms have hard walls, bare floors and high ceilings, which cause sound to echo, so that a teacher’s voice mixes with its own reflection a fraction of a second later. For a listener who is fluent in the language, this blurring is a nuisance. For children who are still learning to read and to recognise words, it can be a real handicap, since they depend more on the sound of each word than adults do, and they cannot fill in the gaps by guessing what was probably said. Children who are learning in a second language, and children with mild hearing loss, are affected most.</p>
<p>Explanations of how noise harms learning differ. One proposal is that noise interferes with attention, since a child who must work to hear the teacher has less effort left for understanding what is said. Another is that noise raises stress, and stress affects memory. A third is that noise leads children to give up listening. These explanations are not exclusive, and the evidence does not yet allow a choice among them. What the evidence does show is that the remedy need not be expensive. Soft ceiling tiles, felt pads under chairs and carpets in the rooms where young children learn reading reduce echo at a cost far below that of rebuilding a school.</p>
<p>There are reasons to be cautious about the strength of these conclusions. Most of the studies compared different schools, and schools differ in many ways besides their noise. Children who attend schools near airports may come from families with less money, even when the researchers have tried to adjust for it. And effects on reading do not mean effects on every subject. Studies of mathematics have found weaker links to noise, possibly because maths depends less on hearing instructions and more on written work.</p>
<p>The weight of the evidence therefore points one way, though not strongly. Schools should treat sound as a part of the learning environment, as they already treat light and air, and should measure it. Where noise is high, the cheapest repairs are likely to give the most benefit, and the children who gain most will be those who already find learning hardest.</p>` },
  items: [
    it('lsat-rcm-34146', 3, 'detail', 'According to the passage, why can echo in classrooms be a particular handicap for young children learning to read?',
      ['They depend more than adults on the sound of each word and cannot fill in gaps by guessing what was probably said.', 'They cannot hear any sound in a classroom.', 'They dislike hard walls.', 'They are always learning a second language.', 'They have mild hearing loss.'],
      '<p>The second paragraph gives this reason. {A}. Second-language learners and children with hearing loss are mentioned as being affected most, but not as the general case ({D}, {E}).</p>'),
    it('lsat-rcm-34147', 4, 'inference', 'The passage suggests that the change in scores after the opening of a new airport is evidence that',
      ['the noise and not the neighbourhood was responsible for the lower scores', 'airports improve reading', 'children near the old airport were less able to learn', 'the neighbourhood had no effect on scores', 'all noise improves learning'],
      '<p>The first paragraph says that this “suggests that the noise and not the neighbourhood was responsible”. {A}. The passage does not say the neighbourhood had no effect at all ({D}).</p>'),
    it('lsat-rcm-34148', 3, 'detail', 'According to the passage, which one of the following reduces echo in classrooms at a low cost?',
      ['Soft ceiling tiles, felt pads under chairs and carpets', 'Rebuilding the school', 'Closing nearby airports', 'Raising the teacher’s voice', 'Changing the curriculum'],
      '<p>The third paragraph names these measures. {A}. Rebuilding is described as much more costly ({B}).</p>'),
    it('lsat-rcm-34149', 4, 'inference', 'The passage suggests that the link between noise and mathematics scores is weaker than the link between noise and reading scores, possibly because',
      ['mathematics depends less on hearing instructions and more on written work', 'children do not learn mathematics in noisy schools', 'reading is taught only in quiet rooms', 'noise improves mathematics', 'mathematics teachers speak more loudly'],
      '<p>The fourth paragraph gives this as a possibility. {A}. The passage does not say noise helps mathematics ({D}).</p>'),
    it('lsat-rcm-34150', 4, 'inference', 'The passage most strongly suggests that the studies comparing different schools might overstate the effect of noise if',
      ['the schools with the most noise also tended to serve families with less money, in ways that adjustments did not fully remove', 'the schools were all in the same city', 'the children in the quiet schools were older', 'the studies were carried out in several countries', 'the tests measured only mathematics'],
      '<p>The fourth paragraph says that families near airports “may come from families with less money, even when the researchers have tried to adjust for it”. {A}. The use of several countries is a strength ({D}).</p>'),
    it('lsat-rcm-34151', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that echo harms young children’s reading?',
      ['In a trial, classes were assigned at random to rooms with and without sound-absorbing materials, and reading scores for children in the two kinds of rooms did not differ at the end of the year.', 'Children learn reading in several ways.', 'Some classrooms have hard walls.', 'Noise outside schools is common.', 'Teachers like quiet rooms.'],
      '<p>A random trial with no difference in scores would be strong evidence against an effect of echo. {A}. The other options do not test the claim.</p>'),
    it('lsat-rcm-34152', 5, 'application', 'Which one of the following measures would best fit the conclusion of the last paragraph?',
      ['A school measures the level of sound in its classrooms and fits soft ceiling tiles first in the rooms where the youngest children learn to read', 'A school removes all its windows', 'A school bans music lessons', 'A school ignores sound because light and air matter more', 'A school moves all its classes to the playground'],
      '<p>The author says schools should measure sound and make the cheapest repairs first, benefiting the children who find learning hardest. {A} does both. The others do not follow from the conclusion.</p>'),
  ],
};
})();

// ---- di-flags-of-convenience ----
export const di_flags_of_convenience = (() => {
// LSAT RC passage (law, detail and inference): the country whose flag a ship flies. Original, written for fibub.
const it = rc('p4141');
return {
  group: 'p4141',
  passage: { title: 'Passage: the flag on the stern', passage: `<p>Every merchant ship must be registered in some country, and under the law of the sea the country of registration, called the flag state, has authority over the ship wherever she sails. The flag state sets the standards for the vessel’s construction and the training of her crew, inspects her, and is responsible for investigating accidents on board. In principle, the rule is a sensible solution to a real problem. A ship on the high seas is outside the territory of any country, and without a flag state it would be subject to no law at all.</p>
<p>The difficulty is that the law has never required a real connection between a ship and her flag. An owner in one country may register a vessel in another, whose officers he has never met, and which she may never visit. Some small states have found it profitable to offer registration on easy terms: low fees, light taxes, few inspections and no requirement that crew be local. Ships flying such flags are said to fly “flags of convenience”, and by now they carry a large share of the world’s cargo. Owners are attracted partly by lower costs and partly by the freedom to hire crews from wherever labour is cheapest, which in practice often means from countries far from both the owner and the flag state.</p>
<p>Defenders of the system say that it has made shipping cheaper and has given small nations a source of income. They also point out that a flag of convenience is not necessarily a flag of neglect. Several of the open registries have strict inspection records, and some rank among the safest in the world, because their owners wish to keep the confidence of insurers and customers. A registry that earned a bad reputation would lose business, since owners can leave it as easily as they joined it.</p>
<p>Critics reply that the flexibility cuts both ways. The same freedom that lets an owner leave a strict registry lets him move to a lax one, and the lowest standards set the pace for the rest. Because it is hard to trace who actually owns a ship registered through a chain of companies, accidents and pollution can occur with no one clearly responsible, and the flag state, with few staff and little interest in policing a paying customer, may do nothing. Unions have also complained that crews on some such ships are poorly paid and have little protection. Attempts to require a “genuine link” between ship and flag have been discussed for decades, but have not been agreed, partly because the countries that profit from open registries are among those whose consent is needed.</p>` },
  items: [
    it('lsat-rcd-34299', 2, 'detail', 'According to the passage, the flag state is responsible for',
      ['setting standards for the ship’s construction and the training of her crew', 'owning the cargo on board', 'hiring the crew from local people', 'collecting taxes from the cargo’s buyers', 'choosing the ship’s route'],
      '<p>The first paragraph lists the flag state’s role: setting standards for construction and crew training, inspecting the ship, and investigating accidents. {A}. The others are not stated.</p>'),
    it('lsat-rcd-34300', 3, 'detail', 'According to the passage, the law of the sea has never required',
      ['a real connection between a ship and her flag state', 'ships to be registered', 'flag states to inspect ships', 'ships to have a crew', 'insurers to cover cargo'],
      '<p>The second paragraph says that “the law has never required a real connection between a ship and her flag”. {A}. The first paragraph says registration is required ({B}).</p>'),
    it('lsat-rcd-34301', 3, 'inference', 'It can be inferred from the passage that a registry with a poor safety record',
      ['may lose business because owners can leave it as easily as they joined it', 'will immediately be abolished by treaty', 'will always be chosen by insurers', 'must be located in a large country', 'cannot attract any ships'],
      '<p>The third paragraph says that such a registry “would lose business, since owners can leave it as easily as they joined it”. {A}. The passage says a genuine-link rule has not been agreed ({B}).</p>'),
    it('lsat-rcd-34302', 4, 'inference', 'The passage suggests that attempts to require a “genuine link” between ship and flag have failed mainly because',
      ['countries that profit from open registries are among those whose consent is needed', 'ships are not registered anywhere', 'no one wishes to investigate accidents', 'crews prefer to be paid less', 'the law of the sea forbids it'],
      '<p>The last sentence gives the reason: “the countries that profit from open registries are among those whose consent is needed”. {A}.</p>'),
    it('lsat-rcd-34303', 4, 'function', 'The author mentions that some open registries rank “among the safest in the world” primarily to',
      ['show that a flag of convenience does not by itself imply poor standards', 'argue that all registries should be open', 'prove that critics are mistaken in every respect', 'suggest that insurers set the law of the sea', 'explain why accidents are rare'],
      '<p>The passage says that a flag of convenience “is not necessarily a flag of neglect”. {A}. The critics’ reply in the last paragraph shows that the author does not say that critics are wrong in every respect ({C}).</p>'),
    it('lsat-rcd-34304', 5, 'weaken', 'Which one of the following, if true, would most weaken the critics’ claim that the lowest standards set the pace for the rest?',
      ['Shipowners who move to a registry with lower fees and fewer inspections are generally those with the worst safety records, and strict registries have gained, not lost, business over the last decade.', 'Some flag states have few staff.', 'Unions have complained about crew pay.', 'Ownership chains are hard to trace.', 'Several countries discuss reforms.'],
      '<p>The critics argue that freedom to move to lax registries drags down standards. If it is the weaker owners who move and strict registries gain business, the pressure runs the other way. {A}. The other options are points the critics already rely on or that do not address the claim.</p>'),
    it('lsat-rcd-34305', 5, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['When a ship is registered through a chain of companies, it may be unclear who should answer for an accident.', 'A ship cannot be registered unless her owner lives in the flag state.', 'Flag states are never concerned about their reputations.', 'The law of the sea requires crews to be local.', 'Accidents occur only on ships flying flags of convenience.'],
      '<p>The final paragraph says that where ownership is hard to trace, “accidents and pollution can occur with no one clearly responsible”. {A}. {C} contradicts the third paragraph, and {B} and {D} contradict the second.</p>'),
  ],
};
})();

// ---- di-amphibian-chytrid ----
export const di_amphibian_chytrid = (() => {
// LSAT RC passage (natural science, detail and inference): a fungal disease of amphibians. Original, written for fibub.
const it = rc('p4142');
return {
  group: 'p4142',
  passage: { title: 'Passage: the fungus that attacks the skin of frogs', passage: `<p>Over the past half-century, amphibians have declined faster than almost any other group of vertebrates. Roughly four in ten species are now threatened, and some, such as a golden toad once abundant in a Central American cloud forest, have not been seen for decades. For a long time the causes of many of these losses were obscure, since they occurred in nature reserves where there was no obvious damage to the habitat. In the late 1990s, researchers who examined dying frogs in Australia and Panama found a previously unknown fungus on their skin, which was later named chytrid. It has since been found on every continent where amphibians live, and its spread is now counted among the worst cases of disease damaging wildlife that have been recorded.</p>
<p>Chytrid attacks the layer of skin that amphibians use to breathe and to regulate water and salts. Many amphibians drink and breathe partly through the skin, and when the fungus thickens it, the animal loses salts from its blood, and the heart eventually stops. The disease does not affect all species in the same way. Some frogs die within weeks of infection, whereas others carry the fungus without serious harm, and these carriers may help the disease to spread. Water is the fungus’s means of travel, since it reproduces by swimming spores, and an infected frog that enters a pond can leave the spores for others to pick up.</p>
<p>Several features of the disease make it hard to control. It cannot be treated in the wild at present, and spores can survive on the muddy boots and nets of researchers, and on frogs that are moved from place to place in the trade in pets and food. Climate may also play a part. The fungus grows best at moderate temperatures, and in some mountain regions it has been most harmful in years that were cooler or wetter than usual. The disease has struck hardest in cool, wet highland forests, and it is mild or slow in the warmer lowlands, although there are exceptions.</p>
<p>Efforts to respond are under way. Some reserves have captured healthy frogs of vulnerable species and bred them in laboratories, in the hope that the animals can be released once a way of protecting them is found. Researchers have also found that certain bacteria on the skin of some frogs help to fight the fungus, and they are testing whether adding such bacteria to wild populations can give them protection. Neither measure has yet been shown to rescue a species in the wild. Meanwhile, the rule that is most often urged is the simple one of cleaning boots, nets and containers before moving between ponds.</p>` },
  items: [
    it('lsat-rcd-34306', 2, 'detail', 'According to the passage, chytrid causes death in amphibians by',
      ['thickening the skin so that the animal loses salts and its heart eventually stops', 'poisoning the water in ponds', 'destroying the eggs of frogs', 'feeding on the animals’ bones', 'making animals unable to find mates'],
      '<p>The second paragraph says the fungus thickens the skin, the animal loses salts, and “the heart eventually stops”. {A}.</p>'),
    it('lsat-rcd-34307', 3, 'detail', 'According to the passage, the fungus spreads between ponds partly because',
      ['spores can be carried on boots, nets and moved animals', 'frogs fly between ponds', 'the fungus is airborne over long distances', 'it is spread by fish', 'all frogs die quickly after infection'],
      '<p>The third paragraph says spores “can survive on the muddy boots and nets of researchers, and on frogs that are moved”. {A}. The second says some frogs carry the fungus without harm, so {E} is wrong.</p>'),
    it('lsat-rcd-34308', 3, 'inference', 'It can be inferred from the passage that a frog species that carries chytrid without serious harm',
      ['could help the fungus to spread to species that are more vulnerable', 'would be the first to disappear from a pond', 'cannot live in cool highland forests', 'is protected from all other diseases', 'has been bred in captivity to extinction'],
      '<p>The second paragraph says that carriers “may help the disease to spread”. {A}. The passage does not say that carriers are protected from other diseases ({D}).</p>'),
    it('lsat-rcd-34309', 4, 'inference', 'The passage suggests that the difficulty of discovering the cause of many amphibian declines was due partly to the fact that',
      ['the losses occurred in places where there was no obvious damage to the habitat', 'the fungus lives only in laboratories', 'amphibians were not protected by law', 'researchers had no interest in frogs', 'the disease affected only one species'],
      '<p>The first paragraph says the causes “were obscure, since they occurred in nature reserves where there was no obvious damage to the habitat”. {A}.</p>'),
    it('lsat-rcd-34310', 4, 'function', 'The author mentions that the fungus grows best at moderate temperatures in order to',
      ['offer a possible explanation for the pattern in which the disease has struck some regions harder than others', 'prove that warm lowlands are free of the disease', 'argue that the fungus cannot reproduce in water', 'explain why researchers use boots', 'suggest that frogs prefer cool places'],
      '<p>The sentence leads to the statement that the disease has struck hardest in cool, wet highland forests. {A}. The passage allows “exceptions”, so it does not say that warm lowlands are free of it ({B}).</p>'),
    it('lsat-rcd-34311', 5, 'application', 'Which one of the following findings would most support the researchers’ hope that skin bacteria might protect wild frogs?',
      ['Frogs treated with a certain skin bacterium survived infection in the wild at a much higher rate than untreated frogs of the same species at the same site.', 'Frogs with thicker skin lose more salts.', 'Some species are bred in laboratories.', 'The fungus has been found on every continent where amphibians live.', 'Spores can survive on nets.'],
      '<p>The hope is that adding such bacteria gives wild populations protection. Higher survival of treated frogs in the wild would directly support it. {A}. The other options concern the disease or its spread, not protection.</p>'),
  ],
};
})();

// ---- di-lute-tablature ----
export const di_lute_tablature = (() => {
// LSAT RC passage (humanities, detail and inference): writing music as finger positions. Original, written for fibub.
const it = rc('p4143');
return {
  group: 'p4143',
  passage: { title: 'Passage: music written as finger positions', passage: `<p>Musicians who read a staff are reading a code for sounds: a note’s height on the five lines stands for its pitch, and its shape for its length. Another way of writing music, used for the lute and similar instruments from the fifteenth to the eighteenth centuries, says nothing directly about sound. This system, called tablature, shows the player’s hands. A set of horizontal lines stands for the strings of the instrument, and a letter or number on a line tells the player which fret to press on that string. Rhythm is marked by signs above the lines. To the player, the page is a diagram of what to do. A person who knows the instrument can read the page without knowing the name of any note.</p>
<p>Tablature has clear advantages for an instrument like the lute, which has many strings and can play several notes at once, often in more than one place on the neck. A staff would show only the pitch, and the player would have to decide where on the neck to produce it, a choice that affects the tone and the ease of the next move. Tablature settles the choice in advance, and records the composer’s or the copyist’s own solution to it. For the beginner, it is also easier to learn, since there is no need to learn to read a clef.</p>
<p>The system has a corresponding weakness. Because it is tied to a particular tuning and number of strings, a piece written for one lute cannot be played on another that is tuned differently without being rewritten. It also hides the shape of the music. A melody that rises and falls is plain on a staff, but in tablature the same line is a row of numbers whose pattern does not show its contour. Voices that move together or against each other, which are visible at a glance in staff notation, are hard to follow. For this reason, some scholars who study lute music transcribe it onto a staff before they analyse it, though the transcription has a cost: it loses the information about fingering that the original supplied.</p>
<p>Printed tablature played a large part in the spread of lute music. Publishers found that it could be produced with the type already in use for letters and numbers, which was cheaper than the specially made notes needed for staff notation. Collections of dances and songs for the lute went through many editions in several countries, and surviving copies show signs of heavy use. The decline of the lute in the eighteenth century, when other instruments came to be preferred, brought tablature into disuse, although it has had a second life in the guitar chord charts and online tabs that many players use today.</p>` },
  items: [
    it('lsat-rcd-34312', 2, 'detail', 'According to the passage, a letter or number on a line in lute tablature tells the player',
      ['which fret to press on the string represented by that line', 'the length of the note', 'the name of the note', 'which instrument to use', 'when to stop playing'],
      '<p>The first paragraph says it tells the player “which fret to press on that string”. {A}. Rhythm is marked by signs above the lines ({B}).</p>'),
    it('lsat-rcd-34313', 3, 'detail', 'According to the passage, one reason that printers favoured tablature was that',
      ['it could be produced with type already used for letters and numbers', 'it was easier for singers to read', 'it recorded the pitch of every note', 'it showed melodies more clearly than a staff', 'it made all lutes sound alike'],
      '<p>The last paragraph says that it “could be produced with the type already in use for letters and numbers”. {A}. The third paragraph says tablature hides the shape of a melody ({D}).</p>'),
    it('lsat-rcd-34314', 3, 'inference', 'The passage suggests that a staff, as compared with tablature, leaves the player of a lute to decide',
      ['where on the neck to produce a given pitch', 'how long each note should last', 'which instrument to buy', 'whether to read a clef', 'when a piece was composed'],
      '<p>The second paragraph says that a staff “would show only the pitch, and the player would have to decide where on the neck to produce it”. {A}.</p>'),
    it('lsat-rcd-34315', 4, 'inference', 'It can be inferred from the passage that a lute piece written in tablature for one tuning',
      ['would have to be rewritten before it could be played on a lute tuned differently', 'could be played without change on any instrument', 'shows the melody’s contour more clearly than a staff would', 'cannot be transcribed onto a staff', 'was usually composed for the guitar'],
      '<p>The third paragraph says that such a piece “cannot be played on another that is tuned differently without being rewritten”. {A}. The same paragraph says tablature hides contour ({C}).</p>'),
    it('lsat-rcd-34316', 4, 'function', 'The author mentions that scholars sometimes transcribe lute tablature onto a staff in order to',
      ['illustrate a way of dealing with the weakness of tablature, along with its cost', 'argue that tablature should be abandoned', 'show that staff notation is older than tablature', 'prove that lute music is hard to play', 'explain why publishers preferred tablature'],
      '<p>The scholars do this to analyse the music’s shape, “though the transcription has a cost: it loses the information about fingering”. {A}. The author does not argue for abandoning tablature ({B}).</p>'),
    it('lsat-rcd-34317', 5, 'application', 'Which one of the following modern practices is most similar to the lute tablature described in the passage?',
      ['A chart showing a guitar player which strings and frets to press to form a chord', 'A recording of a symphony', 'A score showing the pitch of each note on five lines', 'A dictionary of musical terms', 'A metronome that marks a beat'],
      '<p>Lute tablature shows the player’s hands and which fret to press on which string. {A} does the same for the guitar, as the passage notes in its last sentence. {C} describes staff notation.</p>'),
  ],
};
})();

// ---- di-diffusion-of-innovation ----
export const di_diffusion_of_innovation = (() => {
// LSAT RC passage (social science, detail and inference): how new practices spread through a community. Original, written for fibub.
const it = rc('p4144');
return {
  group: 'p4144',
  passage: { title: 'Passage: how a good idea spreads', passage: `<p>A farmer reads that a new variety of wheat would raise her harvest by a fifth. Her neighbour has the same information, and the same land, but sows the old seed. Social scientists who have studied such cases for decades have found that the usefulness of an innovation, taken alone, tells little about how fast it will spread. In a typical community, the first few people to adopt a new practice are a small group, perhaps one in forty, who are willing to take a risk and who are often unusual in some way, such as having more money or more contacts outside the village. The majority wait to see what happens to them.</p>
<p>The pattern that results is an S-shaped curve. Adoption is slow at first, then speeds up as more people see their neighbours succeed, and finally slows again as the few who are most reluctant are left. The curve is steeper for practices that are easy to try on a small scale, whose results are quickly visible, and that fit with what people already do. A new seed that can be tried on one field and shows its effect in a season spreads faster than a change of method that must be adopted entirely or not at all, and whose benefit appears only after years.</p>
<p>The people who matter most in the middle of the curve are not the first to adopt but those whom others trust. Studies of the spread of new medicines among doctors, for example, found that physicians were most influenced by colleagues whom they regarded as their equals and who worked near them, not by the most distinguished specialists. When a respected local figure adopted the new drug, others soon followed; when a specialist from a distant city adopted it, they did not. The lesson drawn is that advice from outsiders is useful for reaching the first adopters, but spread beyond them depends on people who are seen as being like the rest.</p>
<p>These findings have a practical use. Programmes that aim to spread a useful practice, such as boiling drinking water or planting a drought-resistant crop, have often failed because they were presented by experts who were remote from those they hoped to persuade. Programmes that identify trusted members of the community, help them to try the practice, and let their neighbours watch the results, have generally done much better. The findings also carry a warning. The same pattern governs the spread of harmful practices and false beliefs, and a community that is inclined to follow its trusted members will follow them whether they are right or wrong.</p>` },
  items: [
    it('lsat-rcd-34318', 2, 'detail', 'According to the passage, the first people in a community to adopt a new practice are typically',
      ['a small group who are willing to take a risk', 'the most distinguished specialists', 'the people who are most reluctant', 'those who live furthest away', 'the majority of the community'],
      '<p>The first paragraph says they are “a small group, perhaps one in forty, who are willing to take a risk”. {A}.</p>'),
    it('lsat-rcd-34319', 3, 'detail', 'According to the passage, a practice is likely to spread faster if it',
      ['can be tried on a small scale and shows results quickly', 'must be adopted entirely or not at all', 'shows its benefit only after many years', 'is unlike what people already do', 'is presented by a specialist from another city'],
      '<p>The second paragraph says the curve is steeper for practices “easy to try on a small scale, whose results are quickly visible, and that fit with what people already do”. {A}.</p>'),
    it('lsat-rcd-34320', 3, 'inference', 'The passage suggests that, in the example of the new medicine, doctors who followed the lead of a respected local colleague',
      ['regarded the colleague as someone like themselves whose experience they could trust', 'were unable to read medical studies', 'disliked all specialists', 'believed that new drugs were harmful', 'had already adopted the drug before the colleague'],
      '<p>The third paragraph says physicians were most influenced by colleagues “whom they regarded as their equals and who worked near them”. {A}.</p>'),
    it('lsat-rcd-34321', 4, 'inference', 'The passage most strongly suggests that a programme to spread a new method of water purification would be most likely to succeed if it',
      ['began by helping respected local people try the method and letting neighbours see the results', 'were presented only by distant experts', 'required the whole community to change at once', 'avoided showing any results', 'was aimed only at the most reluctant'],
      '<p>The last paragraph says that programmes that help trusted community members try a practice and let neighbours watch “have generally done much better”. {A}.</p>'),
    it('lsat-rcd-34322', 4, 'function', 'The author mentions the spread of harmful practices and false beliefs in the last sentence primarily to',
      ['point out that the same pattern of spread can work against a community’s interests', 'argue that no practice should be adopted', 'suggest that experts are always right', 'show that communities never change', 'prove that the S-shaped curve is false'],
      '<p>The sentence says the same pattern governs harmful practices, and the community will follow trusted members “whether they are right or wrong”. {A}.</p>'),
    it('lsat-rcd-34323', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that advice from outsiders matters mainly for reaching the first adopters?',
      ['In many communities, large numbers of ordinary households adopted a new practice soon after distant experts recommended it, without any local figure having adopted it first.', 'Some farmers have unusual contacts outside the village.', 'Trusted local figures are respected by their neighbours.', 'Some practices are hard to try on a small scale.', 'Adoption curves are S-shaped.'],
      '<p>The claim is that spread beyond the first adopters depends on people seen as like the rest. If ordinary households adopt on distant experts’ advice alone, the claim is weakened. {A}. The other options are consistent with the passage.</p>'),
  ],
};
})();

// ---- di-small-claims-courts ----
export const di_small_claims_courts = (() => {
// LSAT RC passage (law, detail and inference): courts for small disputes. Original, written for fibub.
const it = rc('p4145');
return {
  group: 'p4145',
  passage: { title: 'Passage: the court without lawyers', passage: `<p>A tenant whose landlord keeps a deposit of four hundred dollars has, in theory, the same right to go to court as a corporation with a claim worth four million. In practice, the cost of a lawyer, the delay and the formality of an ordinary trial may easily exceed the amount in dispute. A person in that position may reasonably decide that it is cheaper to give up the claim than to pursue it, and a landlord, a shop or a contractor who knows this has little reason to settle. The result is that the law protects the small claim only on paper.</p>
<p>Small claims courts were created in the early twentieth century to deal with this problem. They hear disputes up to a modest limit, which varies widely from one place to another. The procedure is deliberately simple. The claimant fills in a short form, pays a small fee, and states her case to a judge in plain language. The rules of evidence are relaxed, so that a letter, a photograph or a receipt may be accepted without the formalities that a larger trial would require. In many jurisdictions, the parties are expected to speak for themselves, and some courts forbid lawyers to appear unless the judge permits it, on the view that a lawyer on one side would destroy the balance that the court was designed to provide.</p>
<p>The system has its successes. Large numbers of claims, for unpaid wages, faulty repairs and withheld deposits, are decided every year for a fraction of what they would cost in the ordinary courts. Yet studies have noted a problem. A judgment is only a piece of paper unless the loser pays, and the court itself usually has no means of collecting. The winner must take further steps, such as seeking an order to take money from the debtor’s wages or bank account, and these steps can be as daunting as the case itself. Studies suggest that a substantial share of winners in some places never receive the full amount.</p>
<p>There is another difficulty. Businesses that appear regularly before such courts, such as debt collectors, learn the procedure and the judges’ habits, while the individuals on the other side appear once. The advantage that the court meant to remove thus reappears in another form. Reformers have proposed that courts should help the parties, by providing advisers who can explain the procedure, or by allowing regular litigants to be limited in the number of cases they may bring. These proposals have met resistance, since they would change the character of a court that was meant to be simple. But without some such measure, the court may serve those who know it best rather than those whom it was designed to help.</p>` },
  items: [
    it('lsat-rcd-34324', 2, 'detail', 'According to the passage, small claims courts were created to deal with the problem that',
      ['the cost and delay of ordinary trials may exceed the amount in dispute', 'judges were unwilling to hear any case', 'tenants were forbidden to sue', 'corporations never paid their debts', 'lawyers refused to represent individuals'],
      '<p>The first paragraph says that cost, delay and formality “may easily exceed the amount in dispute”. {A}.</p>'),
    it('lsat-rcd-34325', 3, 'detail', 'According to the passage, in many small claims courts the parties are expected to',
      ['speak for themselves', 'hire a lawyer', 'present their cases in writing only', 'pay the other side’s costs', 'appear before a jury'],
      '<p>The second paragraph says that “the parties are expected to speak for themselves”. {A}.</p>'),
    it('lsat-rcd-34326', 3, 'inference', 'The passage suggests that some small claims courts forbid lawyers to appear because',
      ['a lawyer on only one side could upset the balance between parties of unequal means', 'lawyers are not permitted in any court', 'judges dislike lawyers', 'lawyers are too expensive for the court', 'the law forbids lawyers from speaking in plain language'],
      '<p>The second paragraph says the rule is based on the view that “a lawyer on one side would destroy the balance that the court was designed to provide”. {A}.</p>'),
    it('lsat-rcd-34327', 4, 'inference', 'It can be inferred from the passage that a person who wins a judgment in a small claims court',
      ['may still have to take further steps to collect the money', 'will always be paid at once by the court', 'cannot appeal', 'must hire a lawyer to receive payment', 'is not entitled to any money'],
      '<p>The third paragraph says that the court “usually has no means of collecting” and that the winner “must take further steps”. {A}.</p>'),
    it('lsat-rcd-34328', 4, 'function', 'The author mentions debt collectors in the fourth paragraph primarily to',
      ['give an example of regular litigants who may gain an advantage over individuals who appear once', 'argue that businesses should be forbidden to sue', 'show that debts are rarely paid', 'explain why the court’s fee is small', 'suggest that judges favour individuals'],
      '<p>The paragraph says that such businesses “learn the procedure and the judges’ habits, while the individuals on the other side appear once”. {A}. The author does not suggest that businesses be forbidden to sue ({B}).</p>'),
    it('lsat-rcd-34329', 5, 'application', 'Which one of the following reforms would the author be most likely to regard as meeting the problem described in the fourth paragraph?',
      ['Providing court advisers who explain the procedure to individuals and limiting the number of cases that a single business may bring each year', 'Raising the limit on claims to several million dollars', 'Requiring all parties to hire lawyers', 'Abolishing the rules of evidence entirely', 'Banning individuals from bringing more than one claim in a lifetime'],
      '<p>The fourth paragraph mentions advisers and limits on regular litigants as proposed reforms. {A}. The others would not address the advantage held by those who know the court best, or would defeat the court’s purpose.</p>'),
  ],
};
})();

// ---- di-chain-of-custody ----
export const di_chain_of_custody = (() => {
// LSAT RC passage (law, detail and inference): keeping track of physical evidence. Original, written for fibub.
const it = rc('p4166');
return {
  group: 'p4166',
  passage: { title: 'Passage: who held the evidence?', passage: `<p>A knife found at a crime scene, a bag of powder taken from a car, a phone seized from a suspect: each of these can be powerful proof, but only if the court can be satisfied that the object it is shown is the object that was found. Between the scene and the courtroom there may be months, and many hands. The doctrine of the chain of custody exists to meet this difficulty. It requires the party that offers an item to show where it has been, who held it and what was done to it at every stage, so that the court may be confident that it has not been replaced, altered or contaminated.</p>
<p>In practice, the chain is a paper trail. The officer who collects an item seals it in a container, marks it with his initials and the date, and records the time and place. Each person who afterwards takes charge of it, whether a courier, a storage clerk or a laboratory technician, signs a log, and each opening of the seal is noted with a reason. The log is produced at trial, and the officers may be asked to explain it. The system does not require that every person who touched the item testify, but it does require that the account be complete enough that no stage is left unexplained.</p>
<p>A gap in the chain does not automatically lead to the exclusion of the item. In many courts, the rule is that a gap affects the weight that a jury may give the evidence, not whether it may be shown at all, unless the defence can point to some specific reason to suspect tampering. This has a practical effect. The prosecution, faced with a gap, will try to fill it with testimony; the defence will stress it in argument. Where the item is of a kind that one would expect to be identical to many others, such as a bag of white powder, a break in the chain is more serious, since nothing about the object itself marks it as the one that was found. An item with a distinctive feature, such as a knife with an unusual engraved handle, is less dependent on the record, since a witness may recognise it directly.</p>
<p>The same ideas have been carried into the handling of digital evidence, though the details differ. A copy of a phone’s contents is made by software that produces a short code, called a hash, which is calculated from the data. If a single character of the data is later changed, the code that results is entirely different. A technician who records the code at the time of copying can therefore show, by calculating it again before trial, that the material is unchanged, and the long chain of signatures that a physical object needs is replaced in part by a mathematical check. Even so, the need for a record of who had access to the copy, and when, has not disappeared.</p>` },
  items: [
    it('lsat-rcd-34451', 2, 'detail', 'According to the passage, the doctrine of the chain of custody requires the party offering an item to show',
      ['where the item has been, who held it and what was done to it', 'that the item was found by a senior officer', 'that every person who touched it will testify', 'that the item is the only one of its kind', 'that the defence has no objection'],
      '<p>The first paragraph says the party must show “where it has been, who held it and what was done to it at every stage”. {A}. The second paragraph says that not every person who touched it need testify ({C}).</p>'),
    it('lsat-rcd-34452', 3, 'detail', 'According to the passage, when there is a gap in the chain of custody, many courts treat the gap as',
      ['affecting the weight of the evidence unless there is a specific reason to suspect tampering', 'always requiring exclusion of the item', 'irrelevant in every case', 'a reason to dismiss the case', 'proof that the officer committed a crime'],
      '<p>The third paragraph says the gap affects “the weight that a jury may give the evidence, not whether it may be shown at all, unless the defence can point to some specific reason to suspect tampering”. {A}.</p>'),
    it('lsat-rcd-34453', 3, 'inference', 'The passage suggests that a break in the chain of custody would be most damaging in the case of',
      ['a bag of white powder that looks like many others', 'a knife with an unusual engraved handle that a witness can recognise', 'a document signed by a known person', 'a statue that cannot be moved', 'a photograph that the witness took himself'],
      '<p>The third paragraph says that for a bag of white powder, “nothing about the object itself marks it as the one that was found”, whereas a distinctive item may be recognised directly. {A}.</p>'),
    it('lsat-rcd-34454', 4, 'inference', 'It can be inferred from the passage that a technician who calculates the hash of a copied phone before trial and finds that it matches the code recorded at the time of copying can show that',
      ['the data have not been changed since the copy was made', 'the phone belonged to the suspect', 'the data prove the suspect’s guilt', 'no one had access to the copy', 'the original phone has been destroyed'],
      '<p>The fourth paragraph says that a change to a single character produces an entirely different code, so a match shows the data are unchanged. {A}. It does not show that no one had access ({D}); the passage says a record of access is still needed.</p>'),
    it('lsat-rcd-34455', 4, 'function', 'The author mentions the hash code in the last paragraph primarily to',
      ['show how the aim of the chain of custody is served in the case of digital material', 'argue that physical evidence should no longer be used', 'explain why phones are seized', 'criticise officers who handle evidence', 'show that signatures are no longer needed in any case'],
      '<p>The paragraph says that “the same ideas have been carried into the handling of digital evidence” and that the mathematical check replaces “in part” the signatures. {A}. The author says that records of access are still needed ({E}).</p>'),
    it('lsat-rcd-34456', 5, 'application', 'Which one of the following situations would most likely result in a court’s treating a break in the chain of custody as a reason to exclude the item?',
      ['The defence shows that a sealed bag of powder was left unlogged in an unlocked room for a week and that its weight was different when it reached the laboratory.', 'A courier’s signature on the log is hard to read.', 'The laboratory technician forgot the colour of the container.', 'An officer was late in writing his report, but the item was sealed throughout.', 'The prosecution calls an extra witness to describe the storage room.'],
      '<p>The passage says that a gap leads to exclusion where the defence points to some specific reason to suspect tampering. An unlogged week and a change in weight are specific reasons. {A}. The others describe minor lapses that do not suggest tampering.</p>'),
  ],
};
})();

// ---- di-hailstone-layers ----
export const di_hailstone_layers = (() => {
// LSAT RC passage (natural science, detail and inference): how hailstones grow. Original, written for fibub.
const it = rc('p4167');
return {
  group: 'p4167',
  passage: { title: 'Passage: the stone with rings', passage: `<p>Cut a large hailstone in half and the cut face shows a pattern like that of an onion: a small centre surrounded by rings, some clear as glass and others white and cloudy. The pattern has intrigued observers for more than a century, because it records the way that the stone grew. Hail forms in tall thunderclouds, where strong currents of rising air carry water far above the level at which it would freeze. Much of the water in such a cloud stays liquid well below zero, in the form of tiny droplets, until it strikes something solid. A small ice particle, the embryo of a hailstone, sweeps up these “supercooled” droplets as it moves, and they freeze onto its surface, thickening the stone.</p>
<p>The rising air is also what keeps the stone aloft. A stone can grow only for as long as the upward current is strong enough to support its weight, and as it gets heavier it needs a stronger current. This is why very large hailstones fall only from the most violent storms: stones the size of a tennis ball require updrafts that blow upward at speeds well over those of a hurricane’s winds at ground level. When a stone becomes too heavy for the current to hold, or is carried out of it sideways, it falls. Because the air currents inside a storm are not uniform, a stone may drift in and out of regions of different temperature and moisture on its way.</p>
<p>The clear and cloudy rings reflect such differences. Where the stone meets a thick supply of liquid droplets and is itself fairly warm, the water that lands on it does not freeze at once but spreads over the surface, so that air bubbles are squeezed out and the new layer is clear. Where the supply is thin and the temperature is lower, each droplet freezes the moment that it lands, trapping the air around it, and the new layer is white. An older view was that each pair of rings recorded a separate trip up and down through the cloud, so that the number of rings would give the number of journeys. Most researchers now regard this as too simple. A single passage through a region where conditions changed could produce several rings, and a stone could be carried through varied conditions without ever leaving the updraft.</p>
<p>The study of hailstones is more than a curiosity, since hail damages crops, roofs and vehicles at a very large cost every year. Knowing how fast stones grow, and in what conditions, helps forecasters to judge which storms are likely to produce damaging hail, and helps the insurers who must decide how to value the risk. The rings in the stones, though they cannot be read as a simple count of trips, remain one of the few direct records of what happened inside the cloud.</p>` },
  items: [
    it('lsat-rcd-34457', 2, 'detail', 'According to the passage, supercooled droplets are',
      ['droplets that remain liquid below zero until they strike something solid', 'droplets that are frozen as they rise', 'droplets that form only at ground level', 'bubbles of air in hailstones', 'drops of rain that evaporate'],
      '<p>The first paragraph says that water “stays liquid well below zero, in the form of tiny droplets, until it strikes something solid”. {A}.</p>'),
    it('lsat-rcd-34458', 3, 'detail', 'According to the passage, a layer of a hailstone is clear when',
      ['there is a thick supply of droplets and the stone is relatively warm, so the water spreads before freezing', 'each droplet freezes at the moment of landing', 'the stone is near the ground', 'the updraft is weak', 'the storm is at its weakest'],
      '<p>The third paragraph says that where the supply is thick and the stone fairly warm, water spreads and air bubbles are squeezed out, so the layer is clear. {A}. The opposite conditions give white layers ({B}).</p>'),
    it('lsat-rcd-34459', 3, 'inference', 'The passage suggests that a very large hailstone must have been',
      ['supported for a time by an unusually strong updraft', 'formed near the ground', 'made mostly of clear ice', 'formed in a calm sky', 'carried by a downdraft throughout'],
      '<p>The second paragraph says that very large stones fall only from the most violent storms, whose updrafts are strong enough to support them. {A}.</p>'),
    it('lsat-rcd-34460', 4, 'inference', 'The passage most strongly suggests that a hailstone found to have six rings',
      ['may not have made six separate trips through the cloud', 'must have made exactly six trips through the cloud', 'cannot have grown in a thunderstorm', 'was made of supercooled droplets that never froze', 'fell from a cloud with no updraft'],
      '<p>The third paragraph says that the older view, that ring count gives the number of trips, “is too simple”, since one passage through changing conditions could produce several rings. {A}.</p>'),
    it('lsat-rcd-34461', 4, 'function', 'The author mentions the cost of hail damage in the last paragraph primarily to',
      ['explain why the study of hailstone growth has practical value', 'argue that hail cannot be forecast', 'suggest that insurers should ignore hail', 'show that rings are useless', 'compare hail with rain'],
      '<p>The paragraph begins “The study of hailstones is more than a curiosity” and then says that knowledge helps forecasters and insurers. {A}.</p>'),
    it('lsat-rcd-34462', 5, 'application', 'Which one of the following would the passage most strongly suggest about a hailstone whose cut face shows only white, cloudy layers?',
      ['It probably grew in conditions where the supply of droplets was thin and the temperature low enough to freeze each droplet at once.', 'It probably grew in a thick supply of liquid droplets while relatively warm.', 'It fell from a cloud without any air currents.', 'It was formed from a single drop of rain at ground level.', 'It made exactly one trip through the cloud.'],
      '<p>White layers form where each droplet freezes the moment it lands, trapping air, which happens where the supply is thin and the temperature lower. {A}. The passage does not tie rings to a count of trips ({E}).</p>'),
  ],
};
})();

// ---- di-penguin-huddles ----
export const di_penguin_huddles = (() => {
// LSAT RC passage (natural science, detail and inference): huddling in emperor penguins. Original, written for fibub.
const it = rc('p4168');
return {
  group: 'p4168',
  passage: { title: 'Passage: the huddle that keeps moving', passage: `<p>Through the Antarctic winter, when the sea ice is at its widest and the winds can reach hurricane strength, male emperor penguins stand on the ice for weeks without eating, each balancing a single egg on his feet. The temperature of the air may fall far below that at which a human being could survive for long, yet the males, which have fasted since before the eggs were laid, endure it. They do so mainly by huddling. Thousands of birds press together in a dense crowd, and the temperature at the centre can be tens of degrees warmer than the air outside. A bird in the middle spends much less of its stored fat on keeping warm than one that stands alone would need to.</p>
<p>It was once thought that a huddle was simply a heap of birds, with the lucky ones in the middle and the unlucky ones at the edge. Observation over many winters has shown that this is not the case. A huddle is not fixed. At intervals of a minute or two, birds near the edge shuffle a step or two sideways and gradually move along the outside; in effect, a slow wave passes through the crowd. The movement is small in each bird, but the cumulative result is that the huddle as a whole creeps, and over a period of hours a bird that started on the exposed side will have been carried to the sheltered side and into the warm interior. Those at the centre, in turn, move gradually outward, so that every bird takes a turn at the edge.</p>
<p>This arrangement has a cost, since a bird must move a little when it is not in need of exercise, and the movement uses energy. Careful measurement suggests that the cost is small beside the gain. The shuffling, moreover, is not random. When the wind is strong, the birds that are being cooled at the windward edge are the first to move, so the rotation tends to follow the wind, and the huddle adapts as conditions change. No bird directs it. Each responds to what it feels, which is that it is cold, and the group’s behaviour, which appears to be planned, emerges from many such small responses.</p>
<p>The study of penguin huddles has attracted interest beyond biology. Engineers who design systems for sharing the load among many parts have looked at how the huddle spreads exposure without a leader. For the penguins themselves, the importance of the huddle is plain: in a winter in which the chicks are to hatch and be fed when the females return from the sea, the males that survive are those that have saved enough energy to wait.</p>` },
  items: [
    it('lsat-rcd-34463', 2, 'detail', 'According to the passage, the temperature at the centre of a huddle can be',
      ['tens of degrees warmer than the air outside', 'exactly the same as the air outside', 'colder than the air outside', 'warm enough to melt the sea ice', 'lower at the centre than at the edge'],
      '<p>The first paragraph says the temperature at the centre “can be tens of degrees warmer than the air outside”. {A}.</p>'),
    it('lsat-rcd-34464', 3, 'detail', 'According to the passage, the movement of birds in a huddle',
      ['gradually carries birds from the exposed side to the sheltered side and from the centre to the edge', 'is directed by a leader', 'happens only once a winter', 'keeps the birds from touching one another', 'is random'],
      '<p>The second paragraph says a bird that started on the exposed side is carried to the sheltered interior, and that those at the centre move outward, so that every bird takes a turn. {A}. The third paragraph says that no bird directs the movement ({B}) and that it is not random ({E}).</p>'),
    it('lsat-rcd-34465', 3, 'inference', 'The passage suggests that a male penguin standing alone in the same wind would most likely',
      ['use more of his stored fat to keep warm than a bird in the middle of a huddle', 'be warmer than a bird in the huddle', 'lay a second egg', 'be carried to the sheltered side', 'need no food for the winter'],
      '<p>The first paragraph says that a bird in the middle spends much less fat than “one that stands alone would need”. {A}.</p>'),
    it('lsat-rcd-34466', 4, 'inference', 'It can be inferred from the passage that the huddle’s tendency to rotate with the wind arises because',
      ['birds that feel cold at the windward edge are the first to move', 'a leader chooses the direction of rotation', 'penguins can predict the weather', 'the sea ice moves with the wind', 'birds at the centre are warmer than those at the edge'],
      '<p>The third paragraph says that “the birds that are being cooled at the windward edge are the first to move, so the rotation tends to follow the wind”. {A}. No bird directs the huddle ({B}).</p>'),
    it('lsat-rcd-34467', 4, 'function', 'The author’s statement that the huddle’s behaviour “appears to be planned” but “emerges from many such small responses” serves primarily to',
      ['explain how a coordinated pattern can arise without any bird directing it', 'argue that penguins make plans', 'suggest that the huddle is random', 'show that the huddle costs no energy', 'describe how chicks are fed'],
      '<p>Each bird responds to what it feels. {A}. The author does not claim that penguins make plans ({B}).</p>'),
    it('lsat-rcd-34468', 5, 'application', 'Which one of the following would most likely be an application of the idea described in the last paragraph?',
      ['A group of workers carrying a heavy load in a cold place take turns standing at the exposed end, each moving when he feels cold', 'A single worker keeps the exposed position all day', 'A leader orders each worker where to stand', 'A group stands in a line so that no one rotates', 'Workers avoid each other to keep warm'],
      '<p>The huddle spreads exposure through each bird’s response to cold, without a leader. {A} matches this. {B}, {C} and {D} do not spread exposure through individual responses.</p>'),
  ],
};
})();

// ---- di-paper-marbling ----
export const di_paper_marbling = (() => {
// LSAT RC passage (humanities, detail and inference): the craft of marbled paper. Original, written for fibub.
const it = rc('p4169');
return {
  group: 'p4169',
  passage: { title: 'Passage: patterns that float', passage: `<p>The swirled endpapers inside many old books, with their veins of colour that look like polished stone, are made by a process in which the pattern is laid down on the surface of a liquid and then transferred to paper. A shallow tray is filled with water that has been thickened with a plant gum, so that it is a little like thin jelly. Drops of ink or pigment, mixed with a few drops of ox gall to make them spread, are then sprinkled or dripped on the surface, where they float instead of sinking. The craftsman may leave the colours as they fall, or draw through them with a stylus, a comb or a feather, pulling the colours into waves, scrolls and feathered patterns. When the design is ready, a sheet of paper, which has been treated so that it will take the colour, is laid carefully on the surface and lifted off. The colours stay on the paper, and the tray is ready to be skimmed clean and begun again.</p>
<p>The technique is old, and its origins are disputed. It was practised in Persia and Turkey, where the patterns were used to decorate documents and to make a backdrop for calligraphy. It reached western Europe in the seventeenth century, probably in the baggage of travellers who brought specimens from the Ottoman lands. There it became a trade of its own, and for a long time its methods were kept secret by the families who practised it. Marbled paper was used to line the covers of books, to cover the edges of ledgers, and in the making of account books, and it was prized for a practical reason as well as a decorative one. A pattern made in this way cannot be reproduced exactly, since each sheet depends on how the colours happen to move on the surface at the moment the paper touches it. A leaf that had been cut out of a ledger and replaced by a forgery would therefore be hard to disguise, because the new page could not match the marbled edge of the others.</p>
<p>Marbling is a craft that seems to be easy but is not. The consistency of the thickened water has to be right: too thin and the colours sink or run together, and too thick and they will not spread. Craftsmen who have learned the skill speak of a partnership with a process that they cannot wholly control. They may pull the same comb through the colours in the same way twice and obtain different results, and the pleasure of the work, they say, lies in guiding a pattern that is part chance. Those who have taken up marbling as a hobby are often surprised at how quickly a bath of colours turns from a promising design to a muddy one, and they learn that the skill lies as much in knowing when to stop as in knowing how to begin.</p>` },
  items: [
    it('lsat-rcd-34469', 2, 'detail', 'According to the passage, the water used in marbling is thickened with',
      ['a plant gum', 'ox gall', 'ink', 'a stylus', 'paper'],
      '<p>The first paragraph says the water “has been thickened with a plant gum”. {A}. Ox gall is added to the colours to make them spread ({B}).</p>'),
    it('lsat-rcd-34470', 3, 'detail', 'According to the passage, marbling reached western Europe',
      ['in the seventeenth century, probably brought by travellers from Ottoman lands', 'in the eighteenth century from China', 'before it was practised in Persia', 'as a trade open to everyone', 'only after ledgers were abolished'],
      '<p>The second paragraph says that it “reached western Europe in the seventeenth century, probably in the baggage of travellers who brought specimens from the Ottoman lands”. {A}. Its methods were kept secret by families ({D}).</p>'),
    it('lsat-rcd-34471', 3, 'inference', 'The passage suggests that marbled edges were useful on ledgers because',
      ['a replacement page could not be made to match the original pattern', 'marbling made the pages stronger', 'ledgers were rarely read', 'colours helped clerks to add figures', 'the edges prevented ink from spreading'],
      '<p>The second paragraph says that a pattern “cannot be reproduced exactly”, so a replaced leaf “would … be hard to disguise”. {A}.</p>'),
    it('lsat-rcd-34472', 4, 'inference', 'It can be inferred from the passage that a marbler who pulls the same comb through the colours in the same way twice',
      ['will probably not obtain identical patterns', 'will obtain identical patterns', 'must have used the wrong water', 'cannot produce any pattern', 'will always produce a muddy design'],
      '<p>The third paragraph says that craftsmen may pull the same comb in the same way twice “and obtain different results”. {A}.</p>'),
    it('lsat-rcd-34473', 4, 'function', 'The author mentions that hobbyists are surprised at how quickly a bath turns muddy primarily to',
      ['illustrate that skill in marbling includes knowing when to stop', 'argue that marbling is a poor hobby', 'show that the colours are poor', 'suggest that craftsmen disliked beginners', 'explain how paper is treated'],
      '<p>The sentence ends by saying that skill “lies as much in knowing when to stop as in knowing how to begin”. {A}.</p>'),
    it('lsat-rcd-34474', 5, 'application', 'Which one of the following would be most likely to spoil a marbling bath, according to the passage?',
      ['Water thickened so much that the colours will not spread', 'Water of a suitable thickness kept at a steady room temperature', 'Colours mixed with a little ox gall', 'A feather drawn gently through the colours', 'Paper treated so that it takes colour'],
      '<p>The third paragraph says that if the water is too thick the colours will not spread. {A}. The others describe good practice from the passage.</p>'),
  ],
};
})();

// ---- di-signature-literacy ----
export const di_signature_literacy = (() => {
// LSAT RC passage (social science, detail and inference): measuring past literacy by signatures. Original, written for fibub.
const it = rc('p4170');
return {
  group: 'p4170',
  passage: { title: 'Passage: counting readers by their signatures', passage: `<p>How many people could read and write in the past? No census asked the question before the nineteenth century, and the schools of earlier ages kept few records. Historians who want an answer have therefore looked for indirect evidence, and one of the most widely used is the marriage register. In England, an Act of 1753 required that marriages be recorded in a register and that the bride and groom sign it, or, if they could not write, make a mark, such as a cross. Millions of such entries survive. If the share of couples who signed rather than made a mark is counted for each decade, a rough history of literacy can be drawn. The results show a rise over the century and a half after the Act, with the proportion of those who could sign increasing slowly at first and then more rapidly, and with men consistently ahead of women until the later part of the period.</p>
<p>The method has the great advantage of being applied to the same kind of record in every place and year, so that comparisons can be made between regions, between occupations and between rich and poor. It has shown, for example, that people in towns signed more often than people in the countryside, and that skilled tradesmen outranked labourers. These were plausible conjectures, which can now be tested.</p>
<p>It is nonetheless a measure of a specific skill, and historians have long warned against treating it as a measure of literacy in general. The first difficulty is that the ability to sign is not the ability to write. A person might have been taught to form his name and nothing more, and a signature that was learned by rote would be counted as literacy. The second runs the other way. In many periods, reading was taught before writing, and in some places writing was taught only to those who could pay. A woman who read the Bible fluently but never held a pen would appear in the register as illiterate. The count of signatures, therefore, understates the number of readers, and probably by more among women than among men, which exaggerates the gap that the registers show between them.</p>
<p>Historians have responded not by giving up the method but by using it with care. They treat the signature rate as an index that moves with literacy and not as a count of readers, and they supplement it with other evidence, such as the books that people owned according to the lists drawn up when they died. Where the two kinds of evidence agree, the conclusions are strong; where they diverge, the divergence is itself a clue to what the signature cannot show.</p>` },
  items: [
    it('lsat-rcd-34475', 2, 'detail', 'According to the passage, an Act of 1753 required that',
      ['marriages be recorded in a register that the bride and groom signed or marked', 'all children attend school', 'every adult learn to read', 'schools keep records of their pupils', 'a census ask about literacy'],
      '<p>The first paragraph says the Act “required that marriages be recorded in a register and that the bride and groom sign it, or, if they could not write, make a mark”. {A}.</p>'),
    it('lsat-rcd-34476', 3, 'detail', 'According to the passage, the signature method has the advantage that it',
      ['uses the same kind of record in every place and year, allowing comparisons', 'measures reading directly', 'covers every adult in each decade', 'avoids all error', 'was designed by historians'],
      '<p>The second paragraph says that it is “applied to the same kind of record in every place and year, so that comparisons can be made”. {A}.</p>'),
    it('lsat-rcd-34477', 3, 'inference', 'The passage suggests that a person who could read well but had never learned to write',
      ['would be counted in the register as unable to write', 'would be counted as literate in the register', 'could not have married', 'would have been unable to sign a mark', 'was typical of men but not of women'],
      '<p>The third paragraph says that reading was often taught before writing and that a woman who read fluently but never held a pen “would appear in the register as illiterate”. {A}.</p>'),
    it('lsat-rcd-34478', 4, 'inference', 'The passage suggests that the gap between men and women in the registers',
      ['may be larger than the true gap in the ability to read', 'is exactly the true gap in reading', 'shows that women could not sign', 'proves that men could read better', 'is the same in every region'],
      '<p>The third paragraph says that the signature count understates readers “probably by more among women than among men, which exaggerates the gap”. {A}.</p>'),
    it('lsat-rcd-34479', 4, 'function', 'The author mentions the lists of books owned at death primarily to',
      ['give an example of other evidence that historians use to check the signature rate', 'argue that books were rare', 'show that signatures are useless', 'explain why women could not write', 'describe how marriage registers were made'],
      '<p>The last paragraph says that historians “supplement it with other evidence, such as the books that people owned”. {A}. The author says the method is used with care, not dropped ({C}).</p>'),
    it('lsat-rcd-34480', 5, 'application', 'Which one of the following, if true, would most weaken the claim that a rise in signature rates reflects a rise in literacy?',
      ['In a region, schools began to drill all pupils in writing their names but taught little else, and signature rates rose sharply while book ownership did not change.', 'In a region, signature rates and book ownership both rose.', 'Signature rates were higher in towns than in the countryside.', 'Skilled tradesmen signed more often than labourers.', 'Millions of registers survive.'],
      '<p>The passage warns that a signature learned by rote would be counted as literacy. Signature rates that rose while book ownership did not change suggest that the signature rate had separated from literacy. {A}. The others are consistent with the method.</p>'),
  ],
};
})();

// ---- di-escheat ----
export const di_escheat = (() => {
// LSAT RC passage (law, detail and inference): property that passes to the state when no one can claim it. Original, written for fibub.
const it = rc('p4191');
return {
  group: 'p4191',
  passage: { title: 'Passage: when no one is left to inherit', passage: `<p>Property is always somebody’s. A house, a bank account, a field: each has an owner who can sell it, give it away or leave it by will, and the law has rules to settle who owns it when the owner dies. When a person dies without having made a valid will, the property passes to relatives in an order that the law fixes: usually the spouse and children first, then parents, brothers and sisters, and so on outward. But it can happen that a person dies with no will and with no relative who can be found or who is entitled to inherit. In that case the law of many countries provides that the property passes to the state. The doctrine is called escheat, from an old word meaning “to fall”, since the property is said to fall to the government as a last resort.</p>
<p>The doctrine has its roots in the feudal system, in which land was held by a tenant from a lord in return for services. If a tenant died without heirs, or was convicted of a serious crime, the land returned to the lord, who could grant it to someone else. In modern law the lord has been replaced by the state, and the grounds on which land can escheat have been narrowed. Conviction of a crime no longer causes it to happen, and a person’s family can usually be traced to a degree of kinship so remote that an escheat is a rare event. A person who died alone in a rented room is more likely to leave a modest estate than a landed one, and the sums that reach the state in this way are small in comparison with its other revenues.</p>
<p>A different use of the word has become more familiar. Many jurisdictions have laws that require banks, insurers and employers to hand over to the government money that has lain unclaimed for years: a forgotten account, a final pay cheque that was never collected, the proceeds of an insurance policy that nobody claimed. These laws are also called escheat laws, although the money has not necessarily been left by a person who died, and the owner is not lost for ever. The government holds the money in trust, and the owner or the owner’s heirs may claim it at any time, usually after showing proof of identity. Lists of names are published so that people can search for money that may be theirs.</p>
<p>The reasoning behind both kinds of rule is the same: property should not be left without an owner who can be held to account for it. Land that no one owns may fall into disrepair, and money that no one claims may sit with a bank that has no right to it. The state steps in not so much to enrich itself as to make sure that someone is responsible, and, where it holds the money in trust, to keep it ready for the person who may yet appear.</p>` },
  items: [
    it('lsat-rcd-34603', 2, 'detail', 'According to the passage, the word “escheat” comes from an old word meaning',
      ['to fall', 'to inherit', 'to hold in trust', 'to seize', 'to forgive'],
      '<p>The first paragraph says it comes from “an old word meaning ‘to fall’”. {A}.</p>'),
    it('lsat-rcd-34604', 3, 'detail', 'According to the passage, in feudal law the land of a tenant who died without heirs',
      ['returned to the lord, who could grant it to someone else', 'passed to the tenant’s neighbours', 'was divided among the tenant’s creditors', 'became common land', 'was held in trust for the tenant'],
      '<p>The second paragraph says so. {A}.</p>'),
    it('lsat-rcd-34605', 3, 'inference', 'The passage suggests that, in modern law, a person who is convicted of a serious crime',
      ['does not, for that reason, lose land by escheat', 'forfeits all land to the state', 'cannot make a will', 'must hand over unclaimed money', 'loses the right to inherit'],
      '<p>The second paragraph says “Conviction of a crime no longer causes it to happen”. {A}.</p>'),
    it('lsat-rcd-34606', 4, 'inference', 'It can be inferred from the passage that a person who finds that a government holds money for an account that the person’s late father forgot',
      ['may be able to claim it after showing proof of identity', 'must prove that the father was convicted of a crime', 'will have lost the money to the state', 'cannot claim it if the father died with a will', 'must wait for the state to publish the name'],
      '<p>The third paragraph says that “the owner or the owner’s heirs may claim it at any time, usually after showing proof of identity”. {A}. The passage does not say that publication is required before a claim.</p>',
      'Assuming that the government keeps unclaimed money permanently.'),
    it('lsat-rcd-34607', 4, 'inference', 'The passage most strongly suggests that the sums that reach the state by the older kind of escheat are small because',
      ['relatives can usually be traced and those who die without any are likely to leave modest estates', 'states refuse to accept property', 'escheat applies only to bank accounts', 'wills are always valid', 'the lord kept the property'],
      '<p>The second paragraph gives both reasons: family can usually be traced and a person who died alone is more likely to leave a modest estate. {A}.</p>'),
    it('lsat-rcd-34608', 5, 'inference', 'Which one of the following is most analogous to the purpose of escheat as described in the last paragraph?',
      ['A town takes charge of a building whose owner cannot be found, so that someone is responsible for it and so that the owner can reclaim it later', 'A shop keeps a customer’s change as a tip', 'A bank charges a fee for an old account', 'A government sells a famous painting at an auction', 'A landlord raises the rent'],
      '<p>The last paragraph says that the state steps in “to make sure that someone is responsible, and, where it holds the money in trust, to keep it ready for the person who may yet appear”. {A} matches both. The others are for gain.</p>'),
  ],
};
})();

// ---- di-ocean-conveyor ----
export const di_ocean_conveyor = (() => {
// LSAT RC passage (natural science, detail and inference): the deep-water circulation of the oceans. Original, written for fibub.
const it = rc('p4192');
return {
  group: 'p4192',
  passage: { title: 'Passage: the slow river under the sea', passage: `<p>The wind drives the surface currents of the ocean, which are visible to ships and can be mapped from satellites. Beneath them lies a second system, slower and less visible, which moves water through the whole depth of the ocean and takes centuries to complete a circuit. It is driven not by wind but by differences in the density of seawater, and its engine is found where the sea is cold and salty. In the far north of the Atlantic, water that has been carried up from the tropics gives up its heat to the winter air. As the water cools it becomes heavier, and as sea ice forms from it, the salt that the ice does not take up is left behind in the water beneath, which becomes saltier and so heavier still. The water sinks.</p>
<p>The sinking is not a mere dropping; it pulls other water behind it. Warm, salty water flows north at the surface to take the place of the water that has gone down, and the cold water spreads southward along the bottom of the ocean, in a current that has been traced past the equator and down to the ice of the far south. There it joins water that is made cold and dense in the same way around the Antarctic. The combined mass is carried eastward by the circling currents of the Southern Ocean and fed into the deep basins of the Indian and Pacific oceans. In these oceans, the water slowly rises, warmed by mixing with the water above, and returns toward the surface over a period that is estimated at some hundreds of years, or a thousand or more.</p>
<p>This slow circulation matters for the climate in two ways. The northward flow of warm surface water carries heat into the North Atlantic, which is one reason that the winters of north-western Europe are milder than those of places at the same latitude on the other side of the ocean. The deep water also carries dissolved carbon dioxide, taken from the air at the surface, away from the atmosphere and holds it for centuries. Measurements of the age of the deep water, made from the decay of a form of carbon that is formed in the upper air, show that water in the deep Pacific has been out of contact with the air far longer than water in the deep Atlantic, which is consistent with the picture of a slow flow that begins in the Atlantic.</p>
<p>Because the circulation depends on the sinking of water in a small number of places, it has been thought to be sensitive to changes there. If large amounts of fresh water from melting ice were to pour into the North Atlantic, the surface water would become lighter and might sink less readily. Models suggest that the flow could then weaken, though how far this is happening, and what it would mean for the climate, remain topics of active research and are not settled.</p>` },
  items: [
    it('lsat-rcd-34609', 2, 'detail', 'According to the passage, the deep circulation of the ocean is driven mainly by',
      ['differences in the density of seawater', 'the wind at the surface', 'the tides', 'the melting of ice at the equator', 'ships'],
      '<p>The first paragraph says it is driven “not by wind but by differences in the density of seawater”. {A}.</p>'),
    it('lsat-rcd-34610', 3, 'detail', 'According to the passage, the salt left behind when sea ice forms',
      ['makes the water beneath saltier and so heavier', 'makes the ice melt', 'reduces the density of the water', 'is carried to the equator at the surface', 'is absorbed by algae'],
      '<p>The first paragraph says so. {A}.</p>'),
    it('lsat-rcd-34611', 3, 'inference', 'The passage suggests that the water in the deep Pacific is older, in the sense of having been longer out of contact with the air, than the water in the deep Atlantic because',
      ['the deep water travels from the Atlantic and takes a very long time to reach the Pacific', 'the Pacific has no surface currents', 'the Atlantic has no deep water', 'carbon decays faster in the Pacific', 'the Pacific is warmer'],
      '<p>The third paragraph says that the age of the deep Pacific water “is consistent with the picture of a slow flow that begins in the Atlantic”. {A}.</p>'),
    it('lsat-rcd-34612', 4, 'inference', 'It can be inferred from the passage that the milder winters of north-western Europe are partly the result of',
      ['the northward flow of warm surface water that replaces the water that sinks', 'the southward flow of cold bottom water', 'the formation of sea ice in the tropics', 'the winds of the Southern Ocean', 'the decay of carbon in the upper air'],
      '<p>The third paragraph attributes it to “the northward flow of warm surface water”, which is the replacement of the water that sinks described in the second paragraph. {A}.</p>'),
    it('lsat-rcd-34613', 4, 'inference', 'The passage suggests that the effect on the circulation of a large inflow of fresh water to the North Atlantic would be to',
      ['make the surface water lighter, so that it might sink less readily', 'make the surface water heavier, so that it sinks faster', 'increase the formation of sea ice in the tropics', 'stop the wind from driving surface currents', 'warm the deep Pacific'],
      '<p>The last paragraph says that the surface water “would become lighter and might sink less readily”. {A}. The passage says the extent of the effect is unsettled.</p>'),
    it('lsat-rcd-34614', 5, 'inference', 'Which one of the following, if true, would most support the passage’s description of how water sinks in the North Atlantic?',
      ['Instruments lowered into the water at the sinking site find a column of cold, salty water descending, with warm water flowing in at the surface from the south.', 'Winds blow harder over the Southern Ocean.', 'The Pacific is larger than the Atlantic.', 'Some ocean currents have been mapped from satellites.', 'Dissolved carbon dioxide is found in deep water.'],
      '<p>The description is of cold, salty water sinking and warm water flowing in to replace it. Instruments finding exactly that give direct support. {A}. The other options are not about the sinking.</p>'),
  ],
};
})();

// ---- di-portolan-charts ----
export const di_portolan_charts = (() => {
// LSAT RC passage (humanities, detail and inference): medieval sea charts. Original, written for fibub.
const it = rc('p4193');
return {
  group: 'p4193',
  passage: { title: 'Passage: charts drawn for the compass', passage: `<p>The oldest surviving sea charts of the Mediterranean date from about the end of the thirteenth century, and they are a puzzle. Maps of the preceding centuries show the world as a disc, with Jerusalem at its centre and the sea drawn in a symbolic fashion. These charts, drawn on the skin of a single animal and rolled for use at sea, show the coasts of the Mediterranean and Black Sea with an accuracy that would not be matched for hundreds of years, and the shapes of the coasts can be laid over a modern map with only small errors. The people who made them left few records of how they did so. Where the knowledge came from has been disputed since the charts were first studied.</p>
<p>The charts are called portolan charts, from an Italian word for a book of sailing directions. They have a distinctive appearance. From a handful of centres, which are drawn like compass roses, lines radiate in sixteen or thirty-two directions, and the lines from different centres cross to form a network that covers the whole sheet. These are rhumb lines, each of which stands for a constant compass bearing. A pilot who wished to sail from one port to another laid a ruler between them, found the line on the chart that ran most nearly parallel, and set the ship’s course by the compass accordingly. The coasts are drawn in detail, with the names of the ports written at right angles to the shore, so that the chart can be read from either side, and with small marks for shoals and rocks. The interiors are left almost blank; the makers had no interest in the land.</p>
<p>Several features of the charts show how they were made. They contain no grid of latitude and longitude, a system that was known to scholars but could not then be used at sea. They show a scale bar, and the distances along the coasts are consistent. The charts were evidently drawn by joining many short observations, each of a bearing and a distance, taken by pilots who sailed the routes again and again. The small errors in the shapes can be understood if one allows that a magnetic compass does not point exactly to the geographic north, and that its error differed between the eastern and western parts of the sea; the charts show a slight tilt that matches it.</p>
<p>When the Atlantic voyages of the fifteenth century began, the same methods were applied to new coasts. Some charts of the new lands continued to carry rhumb lines for a century or more. But the lines cannot be used to draw a chart of a large area, since a course of constant bearing does not run straight on the curved surface of the earth, and in the sixteenth century a new kind of chart, in which the lines of latitude and longitude run at right angles, began to replace them.</p>` },
  items: [
    it('lsat-rcd-34615', 2, 'detail', 'According to the passage, the interiors of the lands shown on portolan charts are',
      ['left almost blank', 'filled with names of cities', 'shown with a grid of latitude', 'drawn as a disc', 'marked with shoals'],
      '<p>The second paragraph says so, adding that the makers “had no interest in the land”. {A}.</p>'),
    it('lsat-rcd-34616', 3, 'detail', 'According to the passage, a pilot used a portolan chart to find a course by',
      ['laying a ruler between two ports and finding the rhumb line most nearly parallel to it', 'reading latitude and longitude from a grid', 'counting the names of ports', 'measuring the angle of the sun', 'following the coast on the left side only'],
      '<p>The second paragraph describes this. {A}.</p>'),
    it('lsat-rcd-34617', 3, 'inference', 'The passage suggests that the names of ports on portolan charts are written at right angles to the shore so that',
      ['the chart can be read from whichever side it is turned', 'they do not cross the rhumb lines', 'the coasts appear larger', 'shoals can be marked', 'they can be read only from the sea'],
      '<p>The second paragraph says “so that the chart can be read from either side”. {A}.</p>'),
    it('lsat-rcd-34618', 4, 'inference', 'The passage suggests that the lack of a grid of latitude and longitude on portolan charts is explained by the fact that',
      ['the system, though known to scholars, could not then be used at sea', 'the makers did not know the shape of the coasts', 'the charts were made for lands only', 'compasses did not exist', 'sailors preferred the maps of earlier centuries'],
      '<p>The third paragraph says the system “was known to scholars but could not then be used at sea”. {A}.</p>'),
    it('lsat-rcd-34619', 4, 'inference', 'The passage suggests that rhumb lines would be unsuitable for charts of large areas because',
      ['a course of constant bearing does not run straight on the curved surface of the earth', 'the lines cross at the centres', 'they cannot be drawn on skin', 'the compass does not work in the Atlantic', 'the lines are limited to sixteen directions'],
      '<p>The last paragraph says so. {A}.</p>'),
    it('lsat-rcd-34620', 5, 'inference', 'Which one of the following, if true, would most support the passage’s explanation for the tilt in the shapes of the coasts on the charts?',
      ['Measurements show that the compass error in the eastern Mediterranean at the time differed from that in the western, in the direction and by the amount of the tilt in the charts.', 'Portolan charts were drawn on the skin of a single animal.', 'Pilots sailed the routes again and again.', 'The charts show a scale bar.', 'Some charts were used for a century or more.'],
      '<p>The passage explains the tilt by the compass error and its difference between east and west. Measurements matching the tilt support that explanation. {A}. The other options do not bear on the tilt.</p>'),
  ],
};
})();

// ---- di-veblen-goods ----
export const di_veblen_goods = (() => {
// LSAT RC passage (social science, detail and inference): goods that people want because they cost more. Original, written for fibub.
const it = rc('p4194');
return {
  group: 'p4194',
  passage: { title: 'Passage: when a higher price attracts buyers', passage: `<p>The first rule that students learn in economics is that when the price of a good rises, the quantity that people want to buy falls. The rule has the force of common sense: a shop that raises the price of apples will sell fewer apples, since some customers will turn to pears and others will do without. The relation is so regular that economists draw it as a line sloping downward on a graph and call it the law of demand. Yet at the end of the nineteenth century an American economist observed that there are goods for which the rule appears to fail. He was struck by the way in which wealthy people of his day spent on things that served little purpose beyond showing that they could afford them: large houses with unused rooms, servants in livery, jewels, and dress that was too delicate for work. The spending was a signal, and for a signal to work the cost must be high.</p>
<p>Goods of this kind have come to be known by his name. A handbag that costs a hundred times what a plain bag costs does not carry a hundred times as much. What they are buying is a message that is read by other people, and the message depends on the price. If the maker were to halve the price, more people could afford the bag, but its power as a sign of wealth would fall, and some of those who bought it at the higher price would leave. For goods of this kind, a rise in price may raise the quantity demanded over some range, at least for some buyers, which is the reverse of the ordinary rule.</p>
<p>Most of what people buy is bought for use, and for those goods the law of demand holds. Many buyers of luxuries care about quality and not display. A good that is bought by some for show and by others for use will show a mixed pattern: demand may rise with price among the first group and fall among the second. For this reason, a maker of luxury goods cannot simply raise prices without limit and expect sales to grow. At some point the price excludes so many buyers that even those who want a sign of wealth find that the circle of people who can read it has become too small.</p>
<p>There is an old distinction between this case and another in which a higher price brings more demand: a staple food so important to a very poor household that, when its price rises, the household can no longer afford the meat that it formerly bought and so buys even more of the staple. The behaviour looks the same on the graph but has a different cause, which is that the household has become poorer in effect, not that the good has become more desirable. Telling the two apart requires a look at who is buying and why.</p>` },
  items: [
    it('lsat-rcd-34621', 2, 'detail', 'According to the passage, the economist at the end of the nineteenth century was struck by the way wealthy people spent on',
      ['things that served little purpose beyond showing that they could afford them', 'staple foods for the poor', 'tools for work', 'apples and pears', 'books about economics'],
      '<p>The first paragraph says so. {A}.</p>'),
    it('lsat-rcd-34622', 3, 'detail', 'According to the passage, what the buyer of a very expensive handbag is mainly buying is',
      ['a message about wealth that other people can read', 'a hundred times as much carrying capacity', 'protection against rising prices', 'an investment that will rise in value', 'a plain bag at a low price'],
      '<p>The second paragraph says that “what they are buying is a message that is read by other people”. {A}.</p>'),
    it('lsat-rcd-34623', 3, 'inference', 'The passage suggests that if the maker of an expensive handbag halved its price, the effect on some of its existing buyers would be that they would',
      ['be less willing to buy it, since it would signal less wealth', 'buy it in greater numbers because it is cheaper', 'ask for plain bags instead', 'be unaffected because they buy for use', 'raise the price themselves'],
      '<p>The second paragraph says that “its power as a sign of wealth would fall, and some of those who bought it at the higher price would leave”. {A}.</p>'),
    it('lsat-rcd-34624', 4, 'inference', 'The passage suggests that a maker of luxury goods who raised prices without limit would find that',
      ['sales would eventually fall because too few people could afford the goods to make the sign worth reading', 'sales would grow without limit', 'the law of demand would fail for all goods', 'buyers would turn to staple foods', 'every buyer would be buying for use'],
      '<p>The third paragraph says that at some point “the circle of people who can read it has become too small”. {A}.</p>'),
    it('lsat-rcd-34625', 4, 'inference', 'It can be inferred that the household in the last paragraph differs from the buyer of a status handbag in that the household',
      ['buys more of the good because it has become effectively poorer, not because the good is more desirable', 'buys the good to show wealth', 'is unaffected by price', 'pays a higher price for a plain bag', 'responds to price as the law of demand predicts'],
      '<p>The last paragraph says the cause is that “the household has become poorer in effect, not that the good has become more desirable”. {A}. Its behaviour does not follow the law of demand, as the handbag buyer’s does not.</p>'),
    it('lsat-rcd-34626', 5, 'inference', 'Which one of the following pieces of evidence would best help to tell whether a rise in demand following a rise in price is a case like the handbag or like the staple food?',
      ['Whether the buyers are well off and the good is conspicuous to others, or are poor and the good makes up most of their spending', 'Whether the price was raised in winter', 'Whether the good is made by hand', 'Whether the graph slopes downward', 'Whether the maker has a famous name'],
      '<p>The last paragraph says that telling them apart “requires a look at who is buying and why”. {A}. The others do not separate the two causes.</p>'),
  ],
};
})();

// ---- di-cuttlefish-camouflage ----
export const di_cuttlefish_camouflage = (() => {
// LSAT RC passage (natural science, detail and inference): how a cuttlefish changes its skin. Original, written for fibub.
const it = rc('p4195');
return {
  group: 'p4195',
  passage: { title: 'Passage: the skin that listens to the eye', passage: `<p>A cuttlefish resting on a sandy sea floor is nearly invisible. Within a second or two of swimming over a patch of pebbles, it changes: its skin takes on a mottled pattern in which light and dark patches match the stones beneath. If it settles on a chequered tile in an aquarium, it produces a rough chequerboard. The animal does this by means of thousands of small sacs of pigment in its skin, each ringed by tiny muscles. When the muscles pull, the sac is stretched into a flat disc and the colour is shown; when they relax, the sac shrinks to a dot and the colour is hidden. Because the muscles are controlled directly by nerves from the brain, the change can be made in a fraction of a second, far faster than a chameleon changes colour, which relies on hormones and slower processes.</p>
<p>The skin has other layers. Beneath the pigment sacs lie cells that reflect light and cells that scatter it, and these add shine, brightness and shades of blue and green that pigment alone could not give. The surface can also be altered in texture: the animal can raise small bumps and ridges, called papillae, which break up its outline and give the look of a rough rock or a frond of weed. A cuttlefish therefore matches both the colour and the roughness of what lies around it, and a predator that looks closely may still be deceived.</p>
<p>It is surprising that the animal does this at all, since the eyes of a cuttlefish appear to contain only one kind of light-sensitive cell. An animal with one kind of cell cannot, by the ordinary means, tell one colour from another, and the cuttlefish is thought to be unable to see colour as humans do. Yet it matches the colours of its surroundings well enough to fool predators that can. How it does so is not settled. One suggestion is that the animal does not need to see colour, since the brightness and pattern of the background are the features that matter most for disguise, and the cuttlefish may use the colours of its skin that happen to match the reflected light. Another is that the skin itself contains light-sensitive molecules and may respond to light directly, but the evidence for this is limited, and the question remains open for research.</p>
<p>The same skin is used for more than hiding. In courtship, a male can show a stripe pattern on the side facing a female, while showing the pattern of a female on the side facing a rival male. When hunting, a cuttlefish may send waves of dark bands across its body, which are thought to distract or confuse the prey as the animal approaches. The skin, in short, serves as camouflage, as a signal and as a hunting tool, and all of these depend on the same arrangement of pigment sacs and muscles under the direct control of the nerves.</p>` },
  items: [
    it('lsat-rcd-34627', 2, 'detail', 'According to the passage, a pigment sac in the skin of a cuttlefish shows its colour when',
      ['the muscles ringing it pull and stretch it into a flat disc', 'it shrinks to a dot', 'the animal rests on sand', 'hormones are released slowly', 'the animal stops moving'],
      '<p>The first paragraph says so. {A}. A relaxed sac shrinks and hides the colour.</p>'),
    it('lsat-rcd-34628', 3, 'detail', 'According to the passage, the papillae raised by a cuttlefish serve to',
      ['break up its outline and give a rough texture like rock or weed', 'reflect blue and green light', 'release pigment', 'sense colour', 'attract mates only'],
      '<p>The second paragraph says so. {A}.</p>'),
    it('lsat-rcd-34629', 3, 'inference', 'The passage suggests that a cuttlefish changes pattern more quickly than a chameleon changes colour because',
      ['the muscles of its pigment sacs are controlled directly by nerves', 'it has more hormones', 'it has no pigment', 'its skin is thinner', 'it lives in water'],
      '<p>The first paragraph says the change is fast “because the muscles are controlled directly by nerves”, while the chameleon “relies on hormones and slower processes”. {A}.</p>'),
    it('lsat-rcd-34630', 4, 'inference', 'The passage suggests that the ability of the cuttlefish to match colours is surprising because',
      ['its eyes appear to contain only one kind of light-sensitive cell, which would not allow it to tell colours apart', 'it has no eyes', 'predators cannot see colour', 'its skin has no pigment', 'it lives in the dark'],
      '<p>The third paragraph says so. {A}.</p>'),
    it('lsat-rcd-34631', 4, 'inference', 'Which one of the following is most strongly suggested by the passage’s account of the courtship display?',
      ['The animal can control the pattern on each side of its body separately', 'The animal can display only one pattern at a time over its whole body', 'Males and females cannot be told apart', 'The display depends on hormones', 'The animal sees colour as humans do'],
      '<p>A male shows a stripe pattern on one side and a female pattern on the other, which requires separate control of each side. {A}. The first paragraph says the skin is under direct control of the nerves, not hormones.</p>'),
    it('lsat-rcd-34632', 5, 'inference', 'Which one of the following, if true, would most support the suggestion that the skin of the cuttlefish may respond to light directly?',
      ['Pieces of skin cut from the animal and kept in the dark change their pattern when light is shone on them, with the nerves to the brain cut.', 'Cuttlefish hunt in the dark.', 'Cuttlefish have papillae.', 'The animal’s eyes have one kind of cell.', 'Courtship patterns vary.'],
      '<p>If skin separated from the brain still responds to light, the skin must be sensing the light itself. {A}. The other options do not test this.</p>'),
  ],
};
})();

// ---- di-salt_roads ----
export const di_salt_roads = (() => {
// LSAT RC passage (history, detail and inference): salt as a shaper of trade routes and taxes. Original, written for fibub.
const it = rc('p4204');
return {
  group: 'p4204',
  passage: { title: 'Passage: salt and the shape of roads', passage: `<p>Salt is among the few substances that every human community needs and that not every community can make. Where it lies on the surface, or can be boiled from a spring, a village may supply itself. Elsewhere it must be carried, and some roads seem to have been shaped by that need. An ancient road in Italy that led from the salt pans near the mouth of the Tiber toward the interior was known to the Romans as the Salt Road, and in the Sahara, caravans of camels carried slabs cut from dry lake beds to markets on the edge of the grassland, where a load of salt could be exchanged for grain.</p>
<p>Because salt preserves meat and fish, its value was not confined to the table. A community that could cure its catch could keep it through the winter and sell it far from the coast, so that the demand for salt grew with the scale of fishing and herding. Some historians have argued that Roman soldiers were sometimes paid in salt, and have linked the word “salary” to the practice. The link is disputed. The Latin word from which “salary” comes may refer to an allowance given to buy salt, or may refer to something quite different, and no document is known that describes a payment made in the mineral itself. What is not disputed is that governments in many periods taxed or controlled the sale of salt, since a tax on something that everyone must buy, and that is easy to weigh at the point of sale, is easy to collect.</p>
<p>Such taxes were often resented. A household of modest means needs about as much salt as a rich one, so that the tax took a larger share of a poor family’s income, and in some countries the tax was enforced by inspectors who searched houses for untaxed supplies. Opposition to a salt tax figured in revolts in several periods, though it was seldom the only grievance. The effect on trade was also considerable: merchants moved salt by the cheapest route, and a high tax at one border could send a caravan or a barge a long way round to avoid it, enriching the towns on the longer path.</p>
<p>The importance of salt began to decline when its sources multiplied. The drilling of wells that reached deep underground deposits, the building of railways that carried salt cheaply, and, later, the use of refrigeration in place of curing all lowered the price and the demand. Salt is still a necessity, but it is no longer a scarce one, and it no longer decides where a road shall run. Its former importance survives mainly in names. Several towns of central Europe carry the word for salt in their names, and the older roads that bear it are now often paths for walkers.</p>` },
  items: [
    it('lsat-rcd-34681', 3, 'detail', 'According to the passage, the Roman road known as the Salt Road led',
      ['from the salt pans near the mouth of the Tiber toward the interior of Italy', 'from the Sahara to the edge of the grassland', 'from the deepest wells of central Europe to the sea', 'from the Roman army’s camps to the capital', 'from the cities of the interior to the coast, to sell grain'],
      '<p>The first paragraph says so. {A}. The Sahara caravans are a different example.</p>'),
    it('lsat-rcd-34682', 3, 'inference', 'It can be inferred from the passage that the historians who link the word “salary” to payment in salt',
      ['have not produced a document that describes a payment made in salt itself', 'have proved that Roman soldiers were never paid in coin', 'agree that the Latin word refers to something quite different from salt', 'have shown that the Latin word means an allowance for buying salt', 'have shown that governments never taxed salt'],
      '<p>The author says that “no document is known that describes a payment made in the mineral itself”, so the link rests on other grounds. {A}. The author calls the link disputed, not disproved, so {B} and {C} go too far.</p>', 'Reading “disputed” as “disproved”.'),
    it('lsat-rcd-34683', 4, 'detail', 'According to the passage, a tax on salt was easy to collect because',
      ['everyone must buy salt and it is easy to weigh at the point of sale', 'salt was always sold by the government', 'rich households bought the most salt', 'inspectors could search houses for it', 'salt could not be moved by any route but the main roads'],
      '<p>The second paragraph says so. {A}. Inspectors’ searches (third paragraph) were a way of enforcing the tax, not the reason it was easy to collect.</p>'),
    it('lsat-rcd-34684', 4, 'inference', 'Which one of the following can be inferred from the third paragraph?',
      ['A salt tax collected at the same rate from every household was a heavier burden on a poor household than on a rich one.', 'Every revolt in the history of the world began with a salt tax.', 'Merchants always paid salt taxes without complaint.', 'The towns on the shorter route benefited from a high tax at the border.', 'Poor households used much more salt than rich ones.'],
      '<p>The paragraph says that households of modest means need about as much salt as rich ones, so the tax took a larger share of a poor family’s income. {A}. {E} reverses the point: use was about equal. {D} reverses the effect on towns: the towns on the longer path gained.</p>', 'Choosing the option that says poor households used more salt, which is not stated.'),
    it('lsat-rcd-34685', 4, 'inference', 'The passage most strongly suggests that the decline in the importance of salt was caused in part by',
      ['a change in the way food is kept that reduced the need for curing', 'a decision by governments to stop taxing salt', 'the closing of the Saharan caravan routes by revolt', 'a rise in the price of salt', 'the discovery that salt does not preserve meat'],
      '<p>The last paragraph lists refrigeration “in place of curing” as a cause of lower demand. {A}. The price fell, as {D} reverses.</p>'),
    it('lsat-rcd-34686', 5, 'application', 'Which one of the following claims is most analogous to the author’s treatment of the link between the word “salary” and salt?',
      ['A writer reports that a town’s name may come from a word for a kind of tree, notes that no early record gives that meaning, and declines to treat the explanation as established.', 'A writer proves that a river changed course in 1200 by citing a flood record.', 'A writer says that all words come from Latin.', 'A writer accepts a legend about a king without comment.', 'A writer lists the towns of central Europe in alphabetical order.'],
      '<p>The author reports a suggested origin, gives the reason for doubt (no document), and does not claim that it is settled. {A} does the same. The others prove, assert, accept or merely list.</p>'),
  ],
};
})();

// ---- di-water_striders ----
export const di_water_striders = (() => {
// LSAT RC passage (natural science, detail and inference): how pond skaters stand on water. Original, written for fibub.
const it = rc('p4205');
return {
  group: 'p4205',
  passage: { title: 'Passage: walking on a pond', passage: `<p>On a still pond in summer, long-legged insects known as water striders skate across the surface as if it were a floor. It is natural to think that something about their bodies must be remarkable, and in a way it is, but the surface does most of the work. The molecules of water at the top of a pond are pulled inward by the molecules beneath and beside them, and the result is that the surface behaves like a thin, stretched skin. A small object that does not break the skin is held up by it. A needle laid carefully on a bowl of water can be made to float in the same way, although steel is far denser than water.</p>
<p>What the strider contributes is a way of not breaking the skin. Its legs are covered with thousands of fine hairs, each bearing tiny grooves, and the hairs are coated with a waxy substance that repels water. Water does not spread among the hairs but pushes against them, and a pocket of air is held in the pelt. When the strider stands, each leg makes a shallow dimple in the surface without piercing it. Experiments in which the hairs have been wetted with a detergent, which lowers the surface tension and removes the water-repelling effect, show that the insect then sinks or becomes stuck, and cannot easily take off again.</p>
<p>The way the insect moves is more surprising. One might suppose that it pushes backward against the surface with its middle legs, as a rower pushes against the water. But a push of that kind would only drive the legs into the water. High-speed photographs show that the strider’s stroke makes a small swirling flow, or vortex, which spins backward away from the leg and carries momentum with it, and the insect is driven forward by the reaction. In effect it rows with the water below the skin, while its legs stay on top. The front legs are used for catching prey and the hind legs for steering.</p>
<p>Because the arrangement depends on surface tension, it has limits. A heavy rain can swamp a strider, since a drop that falls on it has more mass than the surface can bear. The insect is also unable to live on water whose surface has been fouled by oils or soaps, which is one reason why they have disappeared from some polluted ponds. And the same physics that carries a strider limits its size: if an animal grew larger, its weight would increase far faster than the length of its legs, and the skin would no longer hold it up. Some engineers have used these lessons in designing small robots that can skim across water.</p>` },
  items: [
    it('lsat-rcd-34687', 3, 'detail', 'According to the passage, the surface of a pond behaves like a thin, stretched skin because',
      ['the molecules at the top are pulled inward by the molecules beneath and beside them', 'the strider’s legs are coated with wax', 'the water contains oils', 'air is trapped under it', 'a needle floats on it'],
      '<p>The first paragraph says so. {A}. The wax belongs to the strider’s legs.</p>'),
    it('lsat-rcd-34688', 3, 'detail', 'According to the passage, when the hairs on a strider’s legs are wetted with a detergent, the insect',
      ['sinks or becomes stuck and cannot easily take off', 'moves faster across the surface', 'loses its ability to catch prey', 'begins to steer with its front legs', 'floats because the water is denser'],
      '<p>The second paragraph says so. {A}.</p>'),
    it('lsat-rcd-34689', 4, 'inference', 'The passage suggests that a detergent harms a strider mainly because it',
      ['lowers the surface tension and removes the water-repelling effect of the hairs', 'makes the water denser than the insect', 'blocks the vortices that the legs make', 'poisons the insect’s prey', 'makes the surface of the pond too stiff'],
      '<p>The detergent is said to lower the surface tension and remove the water-repelling effect. {A}. The vortices are used for movement, not for standing.</p>'),
    it('lsat-rcd-34690', 4, 'inference', 'Which one of the following can be most reasonably inferred from the passage’s discussion of how a strider moves?',
      ['A strider that pushed its legs through the surface would lose the support the surface gives it.', 'A strider moves only by being blown by the wind.', 'The strider’s hind legs make the vortices that drive it.', 'The strider’s speed is limited by its prey.', 'The strider moves faster on a surface fouled by oils.'],
      '<p>The author says a push like that of a rower “would only drive the legs into the water”, which would break the skin on which the insect depends. {A}. The middle legs, not the hind legs, make the stroke, so {C} is wrong. {E} reverses the point about oils.</p>'),
    it('lsat-rcd-34691', 4, 'function', 'The author mentions the needle that floats on a bowl of water primarily to',
      ['show that the surface can hold up an object that is much denser than water', 'argue that steel is lighter than water', 'explain how a strider makes a vortex', 'describe an experiment on detergent', 'suggest that striders resemble needles'],
      '<p>The sentence ends with “although steel is far denser than water”, which makes the point that the surface, not low density, holds the needle. {A}.</p>'),
    it('lsat-rcd-34692', 5, 'application', 'The passage suggests that which one of the following would be least likely to be able to stand on a pond in the way a strider does?',
      ['an animal whose weight is much larger in proportion to the length of its legs than a strider’s', 'an insect with water-repelling hairs on its legs', 'a robot with fine waxed bristles on its feet that is light for its size', 'an insect with a shallow stroke that makes small vortices', 'a needle laid on the water with care'],
      '<p>The last paragraph says that a larger animal’s weight would increase far faster than the length of its legs, so the skin would no longer hold it. {A}. The others have the features that the passage says allow support.</p>'),
  ],
};
})();

// ---- di-clock_escapement ----
export const di_clock_escapement = (() => {
// LSAT RC passage (history of technology, detail and inference): the mechanism that made clocks possible. Original, written for fibub.
const it = rc('p4206');
return {
  group: 'p4206',
  passage: { title: 'Passage: the part that makes the tick', passage: `<p>A falling weight will turn a wheel, but it will turn it faster and faster until the weight reaches the ground. A clock needs the opposite: a wheel that advances by the same small step at regular intervals, however heavy the weight may be. For centuries, people who wanted to measure time used the flow of water, the burning of a candle, or the shadow of a pole, and each of these had its drawbacks. Water froze, candles burned unevenly, and shadows disappeared at night and in cloud. The invention that made a mechanical clock possible was a device that releases the wheel one tooth at a time. It is known as the escapement.</p>
<p>The earliest escapements that are known to have worked were used in Europe in the later thirteenth century. In the simplest form, a toothed wheel, driven by a weight, pushes against a bar that carries two small flags, or pallets. As the wheel turns, a tooth pushes past one pallet, and in doing so makes the bar swing so that the other pallet drops into the path of the next tooth. The wheel can therefore advance only a tooth at a time, with a pause between each. In the early clocks, the pace of the swinging bar depended on the size of the weights added to it and on the friction of the parts, so that these clocks lost or gained a quarter of an hour a day, and were corrected by reference to a sundial.</p>
<p>Their accuracy improved greatly when the pendulum was applied to the escapement in the middle of the seventeenth century. Galileo had noticed, in the course of his studies, that a swinging weight takes nearly the same time to complete a swing whether the swing is wide or narrow. The Dutch scientist Christiaan Huygens made use of this property to regulate a clock, and the error of the best clocks fell to a few seconds a day. Later improvements in the shape of the pallets and in the metals used for the pendulum reduced the error further, since a rod that lengthens in summer heat makes the clock run slow.</p>
<p>The consequences were out of proportion to the size of the part. A town that could mark the hours by bells began to organise its work and its markets by them. Navigators needed a clock that would keep good time at sea, so that they could compare the time at their ship with the time at a home port and thereby find their longitude; but a pendulum does not keep time on a rolling deck, and the problem was solved only when a different regulator, a balance and spring, was applied to the escapement in the eighteenth century. In each case the escapement was the same in principle: a gate that lets energy out in small, equal measures.</p>` },
  items: [
    it('lsat-rcd-34693', 3, 'detail', 'According to the passage, what is the function of an escapement?',
      ['to release a clock’s wheel one tooth at a time at regular intervals', 'to make a weight fall faster', 'to measure the flow of water', 'to project a shadow', 'to ring bells at the hour'],
      '<p>The first paragraph says it is a device that releases the wheel one tooth at a time. {A}.</p>'),
    it('lsat-rcd-34694', 3, 'detail', 'According to the passage, why did the early clocks lose or gain a quarter of an hour a day?',
      ['The pace of the swinging bar depended on the weights and on friction.', 'They were driven by water.', 'They had no escapement.', 'They were corrected by bells.', 'Their pendulums lengthened in summer.'],
      '<p>The second paragraph says so. {A}. The pendulum came later and is discussed in the third paragraph.</p>'),
    it('lsat-rcd-34695', 4, 'inference', 'It can be inferred from the passage that a clock with a pendulum is more accurate than an early clock with a swinging bar because',
      ['the time a pendulum takes for a swing is almost independent of how wide the swing is', 'the pendulum is heavier than the bar', 'the pendulum was used by Galileo in his clock', 'the pendulum is not affected by friction or temperature', 'the pendulum is driven by water'],
      '<p>Galileo’s observation, used by Huygens, is that a swinging weight takes nearly the same time whether the swing is wide or narrow. {A}. The author says temperature affects the pendulum, so {D} is wrong, and Galileo did not make the clock ({C}): Huygens did.</p>', 'Assigning the clock to Galileo, who is credited only with the observation.'),
    it('lsat-rcd-34696', 4, 'inference', 'The passage suggests that a clock whose pendulum rod lengthens in summer heat would',
      ['run slow in summer', 'run fast in summer', 'stop in winter', 'be corrected by a sundial each hour', 'have an error that does not change with the season'],
      '<p>The author says that “a rod that lengthens in summer heat makes the clock run slow”. {A}.</p>'),
    it('lsat-rcd-34697', 4, 'function', 'The author mentions the problem of finding longitude at sea primarily in order to',
      ['give an example of a demand that the pendulum clock could not meet, which led to another regulator', 'show that Huygens failed in his work', 'argue that bells were more accurate than clocks', 'suggest that ships did not need clocks', 'describe how towns organised their markets'],
      '<p>The passage says that a pendulum does not keep time on a rolling deck, and that the problem was solved by a balance and spring. {A}.</p>'),
    it('lsat-rcd-34698', 5, 'application', 'Which one of the following devices works on a principle most similar to the one the passage attributes to the escapement?',
      ['A turnstile that lets one person through for each turn of its arm', 'A funnel that lets all the water out at once', 'A bell that rings when struck', 'A window that is held open by a prop', 'A rope that pulls a load steadily upward'],
      '<p>The passage describes the escapement as “a gate that lets energy out in small, equal measures”. A turnstile admits one person at a time, each in a step. {A}. The others release everything at once, or do not control steps.</p>'),
  ],
};
})();
