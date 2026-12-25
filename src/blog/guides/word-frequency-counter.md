---
title: "Which words do you repeat most? How word counts reveal your writing"
seoTitle: "Which words do you repeat most? Counting words in text"
summary: "Why a few words fill most of any text, how to spot overused words and phrases, and how to count them fairly with common words hidden."
tools: [word-frequency-counter, word-counter, keyword-density, readability-checker]
updated: 2026-12-08
sources:
  - "Standard text counting: percent = count / total words x 100. No outside rules or rates. The common-word list is fibub's own short English list."
---

Read your own writing back and you will often find a word you lean on too much: "really", "just", "important", or the name of the topic itself. A count of each word shows it at once. This guide explains what word counts tell you, why the same few words always rise to the top, and how to use the list to tighten an essay or a report. For simple totals use the [[word-counter]]; for checking a single target phrase use [[keyword-density]]; and to see whether a text reads easily, run the [[readability-checker]].

## What it is

A word count list answers one question: how many times does each word appear? Dividing by the total gives its share of the text. If "class" appears 6 times in a 146-word paragraph, its share is 6 ÷ 146 = 4.1%.

Two features appear in almost every text in every language:

- **A few words are used all the time.** Words such as "the", "a", "and" and "of" make up a large part of any English text. In a 146-word sample paragraph, "the" alone is 24 words, 16%.
- **Most words are used once or twice.** The list has a steep start and a long tail. Linguists call the pattern Zipf's law: the second most common word appears about half as often as the first, the third about a third, and so on, loosely.

Because of that, the raw top of the list tells you about grammar, not about your topic. Hiding **common words** (the "stop words") removes the grammar and leaves content words, which show what the text is about and what you repeat. **Phrases** of two or three words show repeated expressions, such as "in order to" or "at the end of".

## How to use it

1. Paste the text. Remove headings or footers you do not want counted.
2. Start with single words and tick **Leave out common words**.
3. Read the top ten. Is each one a word you meant to repeat, such as the topic, or a habit?
4. Switch to 2-word and 3-word phrases to find repeated expressions.
5. Set **Shortest word** to 4 letters to hide small leftovers, and **Seen at least** to 2 to hide one-offs.
6. Download the CSV if you want to chart or filter the list in a spreadsheet.

## A worked example

Take a 146-word paragraph about lesson planning. With nothing hidden, the top words are "the" (24 times), "a" (9), "class" (6), "aim" (5) and "and" (5). With common words hidden, the top is "class" (6), then "aim" and "teacher" (5 each) and "plan" (4). The paragraph has 73 different words, so about half the words are repeats. The topic words repeat as they should, but "class" is 4.1% of the text, and the writer might swap a few for "students" or "they". Read in this way the list tells the writer where to vary the wording.

## Checked with the tools

The chart is made with `count()` in `src/lib/everyday/word-frequency-counter.ts`, the code the tool uses, run on that paragraph. It plots the number of times each of the top 15 words is used. With all words, the line drops from 24 to 9 to 6 and then flattens near 2; with common words hidden it starts at 6 and falls gently.

<!-- fig:ranks -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="In a 146-word text, "the" is used 24 times and the tenth most used word only 3 times; with common words hidden the top word, "class", is used 6 times." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Word counts by rank, with and without common words</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Word counts by rank, with and without common words</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">25</text><line x1="110.3" x2="110.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="110.3" y="269" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="197.4" x2="197.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="197.4" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="284.6" x2="284.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="284.6" y="269" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="371.7" x2="371.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="371.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="458.9" x2="458.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="458.9" y="269" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Rank (1 = most used word)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Times used</text><path d="M58 58.1L92.9 179.3L127.7 203.5L162.6 211.6L197.4 211.6L232.3 211.6L267.1 219.7L302 219.7L336.9 227.8L371.7 227.8L406.6 227.8L441.4 235.8L476.3 235.8L511.1 235.8L546 235.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 203.5L92.9 211.6L127.7 211.6L162.6 219.7L197.4 227.8L232.3 227.8L267.1 235.8L302 235.8L336.9 235.8L371.7 235.8L406.6 235.8L441.4 243.9L476.3 243.9L511.1 243.9L546 243.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">All words</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">Common words hidden</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From count() in the word frequency counter, run on a 146-word sample paragraph (73 different words). A few words are used very often and most words once or twice, a pattern called a long tail. Hiding common words removes the steep start.</figcaption></figure>
<!-- /fig:ranks -->

## Where it is used

- **Editing.** Find overused words, repeated openings and filler before submitting an essay.
- **Teaching.** Show students vocabulary range and the Zipf pattern with real texts.
- **Research and reports.** Compare the words used in two speeches, reviews or interview transcripts.
- **Writing for the web.** Check that the words your readers search for appear in your page, without stuffing.
- **Language learning.** The most frequent content words in a text are good ones to learn first.

## Common mistakes

- **Reading the top of the raw list as meaning.** It is mostly grammar. Hide common words first.
- **Mixing capitals.** "Apple" and "apple" should be one word; leave case matching off unless you need it.
- **Counting headings and menus.** Paste only the body text.
- **Reading a small text as a proof.** In a short text, three repeats is a small count; do not draw big conclusions.
- **Aiming for a perfect percentage.** There is no ideal share for a word. Use the list to notice, then judge by ear.

## Questions people ask

**Why is my topic word not at the top?** In a raw list the grammar words always win. Hide them to see your topic.

**Are "run", "runs" and "running" one word?** No. The tool counts exact word forms and does not group them.

**Can I count a language other than English?** Yes for counting; the hide-common-words list is English only.
