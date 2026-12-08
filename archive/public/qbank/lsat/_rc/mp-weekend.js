// LSAT RC passage (social science): the invention of the weekend. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p59');
export default {
  group: 'p59',
  passage: { title: 'Passage: how rest became a two-day habit', passage: `<p>For most of history, working time was set by the season, the task and the market rather than by the calendar. Farmers worked when the crops needed them; artisans worked until an order was complete. Rest, where it was regular, came from religious observance, and in Europe it had long been customary for craftsmen to take a further day of leisure on Monday, nicknamed Saint Monday, spending it at drink, sport or family matters and making up the hours later in the week. Industrialisation threatened this pattern. A factory with a costly machine and a large workforce needed everyone present at the same time, every working day, and could not accept absence as a custom.</p>
<p>The two-day weekend emerged out of the conflict between those demands and workers’ resistance. In nineteenth-century Britain, employers who wanted to end Saint Monday found a bargain available: workers would give up the Monday holiday and accept regular hours if they received a half-day of leisure on Saturday. The “half-holiday” spread, and over several decades the Saturday afternoon became a fixture of industrial life, giving rise to organised football matches, excursion trains and holiday trips, which all sold the leisure that workers now had in predictable blocks. A full Saturday off came later, first in a few trades and then, in the early twentieth century, in an American factory whose owner reportedly granted it on the grounds that workers who could buy goods would be better customers.</p>
<p>It is tempting to treat the weekend as a gift from enlightened employers. The evidence suggests that the story is closer to a trade. Employers gained regularity, lower absenteeism and, in some cases, higher output per hour, since rested workers made fewer errors. Workers gained time, and unions pressed for more of it. By the middle of the twentieth century, a two-day weekend was the norm across much of the industrial world, though it was legally fixed in different ways: some countries have a rest day fixed by law on the Friday, some on the Sunday, and a few have moved their weekend to align with global financial markets.</p>
<p>The importance of the weekend is not only that it reduces hours. By giving a whole population the same days off, it created a shared time for sport, shopping, family visits and civic activity that depended on others being free at the same moment. Activities that once needed a holiday could be done in an ordinary week, and entire industries grew up to serve leisure. Because the benefit is collective, it is one that no individual could easily secure alone: a worker who stayed home on a Wednesday would have found little to do and few to do it with.</p>
<p>Whether the weekend can survive modern flexible work is an open question. Remote work and shift patterns scatter days off, and there is evidence that the shared rest day matters for family life and for community groups that rely on volunteers. A calendar that no longer synchronises people’s free time may keep the hours but lose the habit.</p>` },
  items: [
    it('lsat-rcm-961', 2, 'main point', 'Which one of the following best summarises the main point of the passage?',
      ['The weekend arose as a trade between employers’ need for regular work and workers’ demand for leisure, and its value is partly collective.', 'The weekend was a gift from enlightened employers.', 'The weekend is no longer needed.', 'Saint Monday was invented by factories.', 'The weekend reduced output.'],
      '<p>Paragraphs 2-4: a trade, with a shared benefit. {A}. Paragraph 3 rejects the “gift” story ({B}).</p>'),
    it('lsat-rcm-962', 3, 'detail', 'According to the passage, employers who wished to end Saint Monday found that workers would accept regular hours if they received',
      ['a half-day of leisure on Saturday', 'higher pay on Monday', 'a month of holiday', 'a day off on Wednesday', 'shorter shifts on Sunday'],
      '<p>Paragraph 2: the half-holiday on Saturday. {A}.</p>'),
    it('lsat-rcm-963', 3, 'function', 'The reference to football matches and excursion trains primarily serves to',
      ['show how predictable leisure time created industries that sold leisure', 'prove that factories were popular', 'argue that sport is more important than work', 'describe how rest days differ by country', 'criticise Saint Monday'],
      '<p>They “sold the leisure that workers now had in predictable blocks”. {A}.</p>'),
    it('lsat-rcm-964', 4, 'inference', 'The passage suggests that employers benefited from granting a weekend because',
      ['workers who were rested made fewer errors and were absent less often', 'workers worked fewer hours in total', 'the government paid for weekends', 'all competitors adopted the same schedule on the same day', 'weekends were required by religion'],
      '<p>Paragraph 3: regularity, lower absenteeism, rested workers making fewer errors. {A}.</p>'),
    it('lsat-rcm-965', 4, 'author’s view', 'The author would most likely agree that a worker who took Wednesday off on her own would find that her leisure',
      ['was less valuable because few others were available to share it', 'was more valuable than a weekend', 'was illegal', 'could not be spent', 'produced more output'],
      '<p>Paragraph 4: such a worker “would have found little to do and few to do it with”. {A}.</p>'),
    it('lsat-rcm-966', 5, 'application', 'Which one of the following findings would most strengthen the author’s final concern?',
      ['Community volunteer groups report declining participation in regions where days off have become staggered.', 'Remote workers report higher pay.', 'Shift work exists in hospitals.', 'Some countries have a Friday rest day.', 'Football attendance rose in the 1890s.'],
      '<p>The final paragraph worries that unsynchronised free time loses the habit that supports shared activity. Falling volunteer participation fits. {A}.</p>'),
    it('lsat-rcm-967', 5, 'primary purpose', 'The primary purpose of the third paragraph is to',
      ['replace a popular account of the weekend’s origin with one based on a bargain', 'argue for a four-day week', 'describe how Fridays were chosen', 'criticise unions', 'show that the weekend is unnecessary'],
      '<p>It begins by rejecting the “gift” story and says the evidence shows a “trade”. {A}.</p>'),
  ],
};
