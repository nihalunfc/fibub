// LSAT RC passage (humanities, author's attitude): poems arranged on the page. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p1207');
export default {
  group: 'p1207',
  passage: { title: 'Passage: the poem as a picture', passage: `<p>Among the more stubborn curiosities of twentieth-century poetry is the poem that is meant to be looked at as much as read. Words are set out in the shape of the thing they describe, or are broken into letters and scattered, or repeated in columns until the repetition itself is the subject. Its practitioners, who in the 1950s gathered under the name of concrete poetry in several countries at once, held that print had given the poem a body, and that the body should be put to use. A poem, on this view, did not have to be a line of words waiting for a voice; it could be an object, to be taken in at a glance as a picture is, and then entered slowly.</p>
<p>Much of what resulted has not aged well. A poem about a raindrop that is set out in the shape of a raindrop tells the reader what the title already said, and the pleasure it offers is the brief one of recognising a trick. Anthologies of the movement are heavy with such pieces, as well as with manifestos longer than the poems they defend. It would be easy to dismiss the whole as a diversion that belongs to the age of the typewriter. Readers who open such an anthology today will find that the poems that made the movement’s reputation are not always the poems that deserve it, and that a good deal of ingenuity was spent on ideas that did not repay the effort.</p>
<p>To do so would be unfair to the best of it. In the strongest examples, the layout does something that a line of speech cannot. A poem that repeats a single word down the page until, near the middle, it is replaced by its opposite makes the reader feel a change, not merely hear that one occurred. Another gives a word for the sea as a block of letters that thins toward the bottom, and so enacts, quite literally, depth. These poems work because the arrangement and the words are not saying the same thing twice; each adds to the other. The poet is using space as a poet of the older kind uses rhythm. The reader does not first decode the poem and then look at it; the looking is part of the reading, and the pause that a line break gives to a spoken poem is given here by the white of the page.</p>
<p>That is a narrow ambition, and the movement’s claim to have remade poetry was always exaggerated. But a narrow ambition, well met, can outlast a broad one that was never met. The poems that survive are short, clear and not at all solemn, and they remind a reader who has grown used to the voice of the page that the page has dimensions too.</p>` },
  items: [
    it('lsat-raa-10043', 2, 'attitude', 'The author’s attitude toward concrete poetry as a whole is best described as',
      ['qualified appreciation, critical of much of it but admiring of its best examples', 'unqualified enthusiasm', 'complete contempt', 'indifference', 'nostalgia for the age of the typewriter'],
      '<p>The author is harsh about much of the output but says that dismissing the whole "would be unfair to the best of it". {A}.</p>'),
    it('lsat-raa-10044', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['assess the achievement of concrete poetry, separating its weak work from its lasting examples', 'argue that poetry should never be printed', 'describe how to write a poem about the sea', 'show that poetry has no body', 'trace the history of the typewriter'],
      '<p>The passage describes the movement, criticises most of it, defends its best work and sums up its modest success. {A}.</p>'),
    it('lsat-raa-10045', 3, 'function', 'The author mentions a poem about a raindrop set out in the shape of a raindrop primarily to',
      ['give an example of the kind of work that merely repeats what its title says', 'show that raindrops are a good subject for poetry', 'illustrate the poems the author most admires', 'argue that titles should be abolished', 'support the view that the movement remade poetry'],
      '<p>The author says such a poem "tells the reader what the title already said", and uses it to show the movement’s weak work. {A}. The poems the author admires are described in paragraph 3 ({C}).</p>'),
    it('lsat-raa-10046', 3, 'attitude', 'The author’s tone in referring to the movement’s manifestos “longer than the poems they defend” is best described as',
      ['wryly dismissive', 'respectfully serious', 'admiring', 'angry', 'fearful'],
      '<p>The remark is a light joke at the expense of the manifestos, in the middle of a paragraph that is critical of the movement’s weaker output. {A}.</p>'),
    it('lsat-raa-10047', 4, 'inference', 'The passage most strongly suggests that, in the author’s view, a successful concrete poem is one in which',
      ['the arrangement of the words contributes something that the words alone would not', 'the shape on the page is a picture of the subject of the poem', 'the poet explains the intention in a manifesto', 'the words are repeated as many times as possible', 'the poem avoids all rhythm'],
      '<p>The author says the best poems work because "the arrangement and the words are not saying the same thing twice; each adds to the other". {A}. {B} describes the raindrop poem that the author criticises.</p>'),
    it('lsat-raa-10048', 4, 'attitude', 'The author’s attitude toward the movement’s claim to have remade poetry is best described as',
      ['sceptical, since the claim was exaggerated', 'convinced that the claim is true', 'unaware that the claim was made', 'angry that the claim was made', 'unconcerned with whether it is true'],
      '<p>The author says "the movement’s claim to have remade poetry was always exaggerated". {A}.</p>'),
    it('lsat-raa-10049', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s explanation of why the best concrete poems work?',
      ['The concrete poems that readers most often praise are those whose layout reproduces the shape that their title names.', 'Concrete poems are often short.', 'Some poems repeat a word down the page.', 'The movement began in the 1950s.', 'Typewriters were widely used at the time.'],
      '<p>The author says the best poems work because layout and words add different things. If the most praised poems are ones in which the layout only repeats the title, that explanation fails. {A}. {B}, {C}, {D} and {E} do not concern how layout relates to meaning.</p>'),
  ],
};
