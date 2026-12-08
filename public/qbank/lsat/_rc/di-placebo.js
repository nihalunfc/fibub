// LSAT RC passage (natural science, detail and inference): what placebos do and do not do. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p808');
export default {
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
