---
title: "What keyword density means, and why there is no perfect percentage"
seoTitle: "What keyword density means and why no percent is ideal"
summary: "How keyword density is worked out, why the same phrase scores differently as a text grows, and why search engines publish no ideal percentage."
tools: [keyword-density, word-counter, readability-checker, reading-time-calculator]
updated: 2026-12-06
sources:
  - "Density is occurrences divided by total words x 100, the usual definition. The 0.5% and 3% bands for the target phrase are a rule of thumb used by fibub, not a rule from any search engine; search engines publish no ideal keyword density."
  - "The list of common words is fibub's own short English list (about 120 words)."
---

Writers are often told to "use your keyword 2% of the time", and nobody says where the number came from. This guide explains what keyword density is, how it is counted and what it can and cannot tell you. It is for bloggers, students checking an essay and anyone editing product descriptions. For plain totals use the [[word-counter]], to see how easy a text is to read use the [[readability-checker]], and for how long it takes to read try the [[reading-time-calculator]].

## What it is

**Keyword density** is the share of a text taken by one word or phrase:

density (%) = occurrences / total words x 100

If "slow cooker" appears 4 times in a 150-word text, the density is 4 / 150 x 100 = 2.67%. Note that the denominator counts every word in the text, including common ones such as "the" and "and".

Some details change the answer:

- **Word splitting.** A word is a run of letters or digits. Apostrophes and hyphens inside a word stay, so "don't" and "well-known" are one word each. Capitals do not matter.
- **Phrases.** A phrase of 2 or 3 words is counted wherever those words appear in a row. A phrase never runs across a full stop, question mark, colon or new line.
- **Common words** (often called stop words), such as "of", "the" and "is", are usually left out of the ranking so topic words show first. A phrase is hidden if it starts or ends with one, so "of the" and "the cat" are hidden, while "bag of tricks" is kept because its stop word sits in the middle.
- **Count versus density.** The count says how often; the density puts that in proportion to the length. Ten mentions is a lot in a 300-word note and very little in a 5,000-word report.

There is no official ideal. Search engines say they read pages to understand them, and none publishes a target percentage. Treat density as a mirror: it shows what your text really talks about, and whether one phrase has crept in far more often than it reads naturally. The tool's bands, below 0.5% as low, up to 3% as fine and above 3% as high, are a rule of thumb only.

## How to use it

1. Paste your text into the [[keyword-density|keyword counter]]. A short sample is there at first, so clear it.
2. Choose 1, 2 or 3 word phrases, and the smallest number of times a phrase must appear to be listed.
3. Decide whether to leave out common words. The percent is still worked out against all words.
4. Type your target phrase to see its count and density with a plain comment.
5. Read the table: do the top words match what the text is about?
6. Download the CSV for a spreadsheet, or copy the table. The text is not uploaded.

## A worked example

The tool's sample text has 32 words. The word "free" appears 3 times, so its density is 3 / 32 x 100 = **9.38%**. The phrase "free online" also appears 3 times (**9.38%**), and "free online tools" 2 times (**6.25%**). A target of "free online" is above the 3% rule of thumb, so the page suggests rereading it for repetition. It reads as repeated because the sample is tiny and deliberately repetitive.

Now a realistic text of 150 words about slow cookers:

- 1 mention of "slow cooker": 1 / 150 x 100 = **0.67%**.
- 4 mentions: **2.67%**, in the middle band.
- 12 mentions: **8%**, clearly high; most readers would feel the repetition.

In a 200-word text, a single mention is exactly 0.5%.

## Checked with the tools

The numbers above were run through the tool's own code (`segments()`, `countPhrases()` and `checkTarget()` in `src/lib/documents/keyword-density.ts`): the sample has 32 words; "free" and "free online" are both 3 / 32 = 9.38%; "free online tools" is 6.25% and the target is flagged high. A 150-word made-up text with the phrase placed 1, 4 and 12 times gave 0.67%, 2.67% and 8%, and the check ignored capitals ("Slow Cooker" matches). A phrase split by a full stop ("Slow cooker. Cooker slow") is counted once, not twice.

The chart asks `checkTarget()` for the density of "slow cooker" in made-up texts of 50 to 1,025 words, with the phrase placed 2, 5 or 10 times.

<!-- fig:length -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="For a fixed number of mentions, density falls as the text gets longer; 5 mentions are about 2.5% at 200 words and 0.5% at 1000." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Density of a two-word phrase as the text grows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Density of a two-word phrase as the text grows</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="217.8" y2="217.8" style="stroke:var(--line)"/><text x="52" y="221.8" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="173.7" y2="173.7" style="stroke:var(--line)"/><text x="52" y="177.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="129.5" y2="129.5" style="stroke:var(--line)"/><text x="52" y="133.5" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="85.3" y2="85.3" style="stroke:var(--line)"/><text x="52" y="89.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="133.1" x2="133.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="133.1" y="279" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="233.2" x2="233.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="233.2" y="279" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="333.3" x2="333.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="333.3" y="279" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="433.4" x2="433.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="433.4" y="279" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="533.5" x2="533.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="533.5" y="279" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Words in the text</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Density (%)</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="204" text-anchor="end" style="fill:var(--muted)">3%</text><line x1="58" x2="546" y1="253.2" y2="253.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="248.2" text-anchor="end" style="fill:var(--muted)">0.5%</text><path d="M58 191.3L70.5 214.8L83 226.7L95.5 233.7L108.1 238.5L120.6 241.9L133.1 244.3L145.6 246.3L158.1 247.9L170.6 249.1L183.1 250.2L195.6 251L208.2 251.9L220.7 252.6L233.2 253.2L245.7 253.7L258.2 254.2L270.7 254.6L283.2 254.9L295.7 255.3L308.3 255.6L320.8 255.8L333.3 256.2L345.8 256.3L358.3 256.5L370.8 256.7L383.3 256.9L395.8 257.1L408.4 257.2L420.9 257.4L433.4 257.6L445.9 257.8L458.4 257.8L470.9 257.9L483.4 258.1L495.9 258.1L508.5 258.3L521 258.3L533.5 258.5L546 258.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 85.3L70.5 144.2L83 173.7L95.5 191.3L108.1 203.2L120.6 211.5L133.1 217.8L145.6 222.8L158.1 226.7L170.6 229.8L183.1 232.5L195.6 234.8L208.2 236.7L220.7 238.5L233.2 239.9L245.7 241.2L258.2 242.4L270.7 243.5L283.2 244.3L295.7 245.2L308.3 245.9L320.8 246.6L333.3 247.3L345.8 247.9L358.3 248.4L370.8 248.9L383.3 249.5L395.8 249.8L408.4 250.2L420.9 250.5L433.4 250.9L445.9 251.2L458.4 251.6L470.9 251.9L483.4 252.1L495.9 252.5L508.5 252.6L521 253L533.5 253.2L546 253.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 -91.3L70.5 26.5L83 85.3L95.5 120.7L108.1 144.2L120.6 161.1L133.1 173.7L145.6 183.6L158.1 191.3L170.6 197.7L183.1 203.2L195.6 207.6L208.2 211.5L220.7 214.8L233.2 217.8L245.7 220.5L258.2 222.8L270.7 224.7L283.2 226.7L295.7 228.4L308.3 229.8L320.8 231.3L333.3 232.5L345.8 233.7L358.3 234.8L370.8 235.9L383.3 236.7L395.8 237.6L408.4 238.5L420.9 239.2L433.4 239.9L445.9 240.6L458.4 241.2L470.9 241.9L483.4 242.4L495.9 242.9L508.5 243.5L521 243.8L533.5 244.3L546 244.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">2 mentions</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">5 mentions</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="270" y="40" style="fill:var(--muted)">10 mentions</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A made-up text with the phrase "slow cooker" placed 2, 5 or 10 times in texts of 50 to 1025 words, measured by checkTarget(). The dashed lines are the tool's 0.5% and 3% rule-of-thumb bands, not a search-engine rule.</figcaption></figure>
<!-- /fig:length -->

For a fixed number of mentions, density falls steadily as the text gets longer. Five mentions are 2.5% at 200 words but only 0.5% at 1,000. This is the main reason a single target such as "2%" cannot be right for every page, and why you should compare the count with the length rather than chasing a percent.

## Where it is used

- **Editing a blog post or web page** to see whether the main topic really comes through, and to cut a word you lean on.
- **Essays and reports**: spotting a repeated word and varying it.
- **Product descriptions**: checking that a long list of similar items does not repeat the same phrase.

## Common mistakes

- **Treating a band as a rule.** No search engine publishes an ideal percent. Use it as a prompt to reread.
- **Stuffing the phrase in.** Repeating it until it reads badly puts off readers and does not help.
- **Forgetting that length changes the answer.** After cutting a text in half the same mentions double the density.
- **Ignoring variations.** "Cooker", "cookers" and "cooking" are counted separately. The tool does not merge word forms.

## Questions people ask

**Does the order of words matter?** Yes. A phrase counts only when its words appear in that exact order, next to each other.

**Can I check a word in another language?** Words are split on letters and digits from any language, but the list of common words is English only.
