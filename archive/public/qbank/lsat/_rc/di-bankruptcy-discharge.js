// LSAT RC passage (law, detail and inference): imprisonment for debt and the discharge of debts in bankruptcy. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p1210');
export default {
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
