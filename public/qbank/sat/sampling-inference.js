// SAT Math · Problem-solving and data analysis · samples, margins of error and study design. Original (fibub).
import { int, choose, shuffleOpts, fmt, steps } from './_util.js';
const F = { section: 'math', domain: 'data' };

export default {
  topic: 'sampling-inference',
  gens: [
    { id: 'sat-si-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'scale up a sample', facets: F, format: 'numeric',
      make(r) {
        const n = choose(r, [50, 80, 100, 120, 150, 200]), k = int(r, 2, n / 2 - 1), N = int(r, 4, 30) * 100;
        const ans = Math.round((k / n) * N);
        return { q: `<p>In a random sample of ${n} students from a school of ${N.toLocaleString('en-US')}, ${k} said they cycle to school. Based on the sample, about how many students in the whole school cycle to school? Round to the nearest whole number.</p>`, answer: ans, tol: 1, k, n, N,
          sol: steps(`Sample proportion: ${k}/${n} = ${fmt(k / n, 4)}.`, `Whole school: ${fmt(k / n, 4)} × ${N} ≈ <b>${ans}</b>.`) };
      },
      verify: (p) => Math.round((p.k / p.n) * p.N) },
    { id: 'sat-si-g02', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'margin of error', facets: F, format: 'single',
      make(r) {
        const est = int(r, 30, 70), moe = choose(r, [2, 3, 4, 5]);
        const right = `It is plausible that between ${est - moe}% and ${est + moe}% of all the town's voters support the plan.`;
        const o = shuffleOpts(r, right, [`Exactly ${est}% of all the town's voters support the plan.`, `Between ${est - moe}% and ${est + moe}% of the people in the sample support the plan.`, `At least ${est + moe}% of all the town's voters support the plan.`]);
        return { q: `<p>A random sample of voters in a town found that ${est}% support a new park plan, with a margin of error of ${moe} percentage points. Which conclusion is most appropriate?</p>`, ...o,
          sol: `<p>The margin of error gives a range of plausible values for the <i>whole population</i>: ${est} ± ${moe}. The sample's own figure is exactly ${est}%, so "the sample" option is not what the margin describes, and "exactly" claims too much. Answer: <b>${right}</b></p>` };
      } },
  ],
  items: [
    { id: 'sat-si-001', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'causation', facets: F,
      q: '<p>A researcher randomly chose 200 volunteers and randomly assigned half to drink green tea daily and half to drink water. After 8 weeks, the tea group had lower average blood pressure. Which conclusion is best supported?</p>',
      options: ['Drinking green tea daily likely causes lower blood pressure among people like these volunteers.', 'Drinking green tea lowers blood pressure for everyone in the country.', 'Green tea is related to blood pressure, but no cause can be suggested.', 'Water raises blood pressure.'], answer: 0,
      sol: '<p>Random <i>assignment</i> to groups lets you conclude cause and effect. But the people were volunteers, not a random sample of the country, so the result applies to people like them. Answer: the first option.</p>' },
    { id: 'sat-si-002', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'bias', facets: F,
      q: '<p>To estimate how many hours residents of a city exercise each week, a researcher surveys 300 people leaving a gym. Why is the estimate likely to be unreliable?</p>',
      options: ['The sample is not representative of all residents, since people at a gym probably exercise more than average.', 'The sample is too small to say anything.', 'Surveys can never be used to estimate averages.', 'The researcher should have surveyed 300 people at a library.'], answer: 0,
      sol: '<p>The problem is <b>who</b> was asked, not how many. People leaving a gym exercise more than typical residents, so the estimate will be too high. A library sample would be biased too; a random sample of all residents is what is needed.</p>' },
    { id: 'sat-si-003', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'sample size', facets: F,
      q: '<p>Two random samples were taken from the same population to estimate a mean. Sample A has 100 people and sample B has 900 people. Which statement is most likely true?</p>',
      options: ['Sample B\'s estimate has a smaller margin of error.', 'Sample A\'s estimate has a smaller margin of error.', 'Both have the same margin of error.', 'Sample B\'s estimate must equal the true mean.'], answer: 0,
      sol: '<p>Larger random samples give more precise estimates, so <b>sample B</b> has the smaller margin of error (about a third as large here, since the margin shrinks with the square root of the sample size). No sample is guaranteed to hit the true mean exactly.</p>' },
    { id: 'sat-si-004', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'bias', facets: F,
      q: '<p>A principal wants to know whether the 1,200 students at her school like the new cafeteria menu. She surveys only the students waiting in the cafeteria line one lunch period. Which statement about the result is best?</p>',
      options: ['It represents all students, because the survey asked a large number of people.', 'It represents all students, because the survey was done at lunch.', 'It may not represent all students, because students in the cafeteria line may be more likely to like the menu.', 'It is useless because only students are surveyed.'], answer: 2,
      sol: '<p>The sample was not chosen at random; it consists of people who use the cafeteria, who are probably more positive about the menu than students who bring lunch from home. This <b>selection bias</b> means the result may not generalise to all 1,200 students. A large sample cannot fix a biased method.</p>' },
    { id: 'sat-si-005', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'population estimate', facets: F,
      q: '<p>A town has 12,000 residents. In a random sample of 150 residents, 36 said they support a new park. Based on the sample, about how many of the town\'s residents support the park?</p>', answer: 2880, tol: 0, calc: () => 36 / 150 * 12000,
      sol: '<p>The sample proportion is 36/150 = 0.24. Applying it to the whole town: 0.24 × 12,000 = <b>2,880</b> residents.</p>',
      trap: 'Answering 36 or 1,500.' },
    { id: 'sat-si-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'margin of error', facets: F,
      q: '<p>A random sample of voters found that 58% support a proposal, with a margin of error of 4 percentage points. Which of the following percents is plausible for the support in the whole population?</p>',
      options: ['65%', '61%', '50%', '53%'], answer: 1,
      sol: '<p>The population value is expected to lie within 4 points of 58%, between 54% and 62%. Only <b>61%</b> is in that interval. The values 53%, 50% and 65% are outside it.</p>' },
    { id: 'sat-si-007', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'causation', facets: F,
      q: '<p>Researchers recruited 200 volunteers and randomly assigned 100 to sleep at least 8 hours a night for a month and 100 to keep their usual routine. The first group scored higher on average on a memory test, and the difference was too large to be explained by chance. Which conclusion is best supported?</p>',
      options: ['Extra sleep would improve the memory of everyone in the world.', 'The improvement was caused by chance.', 'Nothing can be concluded because the volunteers were not a random sample of the population.', 'Extra sleep caused the improvement, at least for people like these volunteers.'], answer: 3,
      sol: '<p>Random <b>assignment</b> to groups allows a cause-and-effect conclusion, here that extra sleep improved scores. But because the people were <b>volunteers</b> and not a random sample, the conclusion applies only to people like them, not to everyone. The difference was too large to be chance, so option 3 is not supported; option 4 forgets that random assignment supports causation.</p>',
      trap: 'Generalising to everyone from a volunteer group.' },
    { id: 'sat-si-008', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'margin of error', facets: F,
      q: '<p>A confidence interval for the mean daily commute time in a city is 31.4 minutes to 38.6 minutes. What is the margin of error, in minutes?</p>', answer: 3.6, tol: 0, calc: () => (38.6 - 31.4) / 2,
      sol: '<p>The margin of error is half the width of the interval: (38.6 − 31.4)/2 = 7.2/2 = <b>3.6</b> minutes. The mean is the midpoint, 35 minutes, and the interval is 35 ± 3.6.</p>',
      trap: 'Giving the width of the interval (7.2).' },
    { id: 'sat-si-009', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'sample size', facets: F,
      q: '<p>Two polls use the same random method to estimate the proportion of adults who ride a bike weekly. Poll A surveys 400 adults, and poll B surveys 1,600 adults. Which statement about the margins of error is best supported?</p>',
      options: ['Poll B\'s margin of error is about half that of poll A.', 'Poll B\'s margin of error is about one quarter that of poll A.', 'Poll B\'s margin of error is about four times that of poll A.', 'The margins of error are equal.'], answer: 0,
      sol: '<p>The margin of error shrinks in proportion to 1/&radic;<i>n</i>. Quadrupling the sample size (400 to 1,600) cuts the margin of error to 1/&radic;4 = <b>one half</b>. It does not fall to one quarter.</p>',
      trap: 'Assuming 4 times the data gives a quarter of the margin.' },
    { id: 'sat-si-010', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: 'simulation', facets: F,
      q: '<p>In a randomised experiment 60 plants were randomly split into a fertilizer group and a control group. The fertilizer group grew 4.2 cm taller on average. Researchers then repeated the random splitting 1,000 times, using the same plant heights and ignoring the fertilizer; the group difference was at least 4.2 cm in only 12 of the 1,000 simulations. Which conclusion is best supported?</p>',
      options: ['The fertilizer definitely increases growth of every plant.', 'A difference of 4.2 cm is common when only chance is at work, so there is no evidence of an effect.', 'A difference as large as 4.2 cm is unlikely to happen by chance alone, so there is evidence that the fertilizer made a difference.', 'The experiment is invalid because the simulation was repeated 1,000 times.'], answer: 2,
      sol: '<p>If the fertilizer did nothing, random splitting alone produced a difference this large only 12 times in 1,000 (about 1.2%). That is unlikely, so the result is evidence of a real effect of the fertilizer. It does not prove an effect for every plant. The option that says 4.2 cm is common contradicts the simulation, and repeating the simulation is exactly how such evidence is built.</p>' },
    { id: 'sat-si-011', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'capture-recapture', facets: F,
      q: '<p>Biologists tagged and released 120 fish in a lake. Some weeks later they caught a random sample of 90 fish, of which 15 had tags. Assuming the tagged fish mixed evenly with the rest, what is the best estimate of the number of fish in the lake?</p>', answer: 720, tol: 0, calc: () => 120 * 90 / 15,
      sol: '<p>The share of tagged fish in the sample, 15/90 = 1/6, should match the share in the lake: 120/<i>N</i> = 1/6, so <i>N</i> = <b>720</b>.</p>',
      trap: 'Using 90 + 120 or 120 × 15.' },
  ],
};
