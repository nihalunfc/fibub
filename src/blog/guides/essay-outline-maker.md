---
title: "How long should each part of an essay be? Planning paragraphs by word count"
seoTitle: "How long should each part of an essay be?"
summary: "How to share an essay's word limit between introduction, body paragraphs, counter-argument and conclusion, and what each part must do."
tools: [essay-outline-maker, word-counter, citation-generator, readability-checker]
updated: 2026-12-06
sources:
  - "The structure is the common five-paragraph and argument essay plan: introduction with a hook and thesis, body paragraphs built from a topic sentence, evidence and analysis, a counter-argument with a response, and a conclusion. The word shares (10% introduction, 10% conclusion, 10% counter-argument) are a rule of thumb, not a rule from any school or exam board, so check your assignment's own instructions."
  - "The budget itself is standard arithmetic, no outside rates."
---

Most essays that go wrong do so before the first sentence: a writer spends half the word limit on the opening point and runs out of room for the argument that mattered. Sharing the words out before you write fixes that. This article explains the common shape of an argumentative essay, why each part gets the share it does, and how to turn a word limit into a plan you can follow. It is for school and university students, and for anyone writing a report with a set length. Once you are drafting, the [[word-counter]] keeps you inside the limit; the [[citation-generator]] formats the sources behind your evidence; and the [[readability-checker]] shows whether your sentences have grown too long.

## What it is

An argumentative essay answers a question with a position, called the **thesis**, and then proves it. The usual shape has five kinds of part:

- **Introduction**: a **hook** (a fact, question or short story that earns attention), a little background, and the thesis in one sentence.
- **Body paragraphs**: each makes one point. It opens with a **topic sentence** that states the point, gives **evidence** (a fact, quote, example or figure, with its source) and then **analysis**: why that evidence supports the thesis. Analysis is where most marks are won, because it shows your own thinking.
- **Counter-argument** (optional): the strongest view against yours, and your answer to it. Facing it head-on makes your case more convincing.
- **Conclusion**: the thesis restated in new words, and why it matters.

The word budget gives the introduction, the conclusion and the counter-argument 10 % of the target each, rounded to a whole number, and shares what is left equally between the body paragraphs. Any words left over by the sharing go one at a time to the first paragraphs, so the parts always add up exactly to the target. As a formula, with a target of T words, B body paragraphs and a counter-argument:

body words each ≈ (T − 3 × 0.1 × T) ÷ B = 0.7 × T ÷ B

Without a counter-argument the 0.7 becomes 0.8. The budget needs a target of at least 100 words; anything shorter does not split sensibly.

## How to use it

1. Type the essay question in **Essay question or topic** and the length in **Target length (words)**.
2. Choose 3, 4 or 5 under **Body paragraphs**, and tick or untick **Include a counter-argument**. The budget line updates at once.
3. Write the **Thesis** first, as one sentence that answers the question. Then the hook and background.
4. For each body paragraph, fill in the main point, topic sentence, evidence and analysis. The heading of each part shows its word budget and how many words your notes already hold.
5. Fill in the counter-argument and conclusion.
6. Press **Copy as text**, **Download .txt** or **Print or save as PDF**. The outline is not kept after you close the page.

## A worked example

A 1,500-word essay on "Should cities make public transport free?", with four body paragraphs and a counter-argument.

- Introduction: 10 % of 1,500 = **150 words**. Counter-argument: **150**. Conclusion: **150**.
- That leaves 1,500 − 450 = 1,050 words for the body. 1,050 ÷ 4 = 262.5, so two paragraphs get **263** and two get **262**: 263 + 263 + 262 + 262 = 1,050.
- Check: 150 + 1,050 + 150 + 150 = 1,500 words.

A plan might read: thesis "Free fares pay for themselves in cleaner air and fuller buses"; body points on air quality, road congestion, fairness for low-income riders, and the cost to the city; counter-argument "free fares cost too much"; reply "the fare box covers only part of running costs already". If the same essay drops the counter-argument, the four body paragraphs get **300 words each**.

## Checked with the tools

The budget above was worked out by `budget()` in `src/lib/docs/essay.ts`, the function the page uses, run in Node: `budget(1500, 4, true)` gave 150, 263 + 263 + 262 + 262, 150 and 150, and `budget(1500, 4, false)` gave 300 for each body paragraph. The chart runs the same function for targets from 500 to 3,000 words and plots the words for the first body paragraph, with a counter-argument, for three, four and five paragraphs. The lines are straight because each paragraph gets a fixed share, 70 % of the target split between them.

<!-- fig:budget -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="With a counter-argument, each body paragraph gets 70 % of the target divided by the number of paragraphs: at 1,500 words, 350, 263 or 210." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Words for each body paragraph (with a counter-argument)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Words for each body paragraph (with a counter-argument)</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="190.8" y2="190.8" style="stroke:var(--line)"/><text x="52" y="194.8" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="139.6" y2="139.6" style="stroke:var(--line)"/><text x="52" y="143.6" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="88.4" y2="88.4" style="stroke:var(--line)"/><text x="52" y="92.4" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="155.6" x2="155.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="155.6" y="259" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="253.2" x2="253.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="253.2" y="259" text-anchor="middle" style="fill:var(--muted)">1.5e+3</text><line x1="350.8" x2="350.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="350.8" y="259" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="448.4" x2="448.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="448.4" y="259" text-anchor="middle" style="fill:var(--muted)">2.5e+3</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Essay target (words)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Words per body paragraph</text><path d="M58 212L77.5 206.2L97 200L116.6 194.1L136.1 188.2L155.6 182.1L175.1 176.2L194.6 170.3L214.2 164.2L233.7 158.3L253.2 152.4L272.7 146.3L292.2 140.4L311.8 134.5L331.3 128.3L350.8 122.4L370.3 116.6L389.8 110.4L409.4 104.5L428.9 98.6L448.4 92.5L467.9 86.6L487.4 80.7L507 74.6L526.5 68.7L546 62.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 219.5L77.5 215.1L97 210.5L116.6 206.2L136.1 201.6L155.6 197.2L175.1 192.6L194.6 188.2L214.2 183.6L233.7 179.3L253.2 174.7L272.7 170.3L292.2 165.7L311.8 161.4L331.3 156.8L350.8 152.4L370.3 147.8L389.8 143.4L409.4 138.8L428.9 134.5L448.4 129.9L467.9 125.5L487.4 120.9L507 116.6L526.5 112L546 107.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 224.1L77.5 220.5L97 216.9L116.6 213.3L136.1 209.7L155.6 206.2L175.1 202.6L194.6 199L214.2 195.4L233.7 191.8L253.2 188.2L272.7 184.7L292.2 181.1L311.8 177.5L331.3 173.9L350.8 170.3L370.3 166.7L389.8 163.2L409.4 159.6L428.9 156L448.4 152.4L467.9 148.8L487.4 145.2L507 141.6L526.5 138.1L546 134.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">3 body paragraphs</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">4 body paragraphs</text><line x1="354.8" x2="366.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="370.8" y="40" style="fill:var(--muted)">5 body paragraphs</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Words for the first body paragraph from budget() in the tool, for essay targets of 500 to 3,000 words. Introduction, counter-argument and conclusion take 10 % each.</figcaption></figure>
<!-- /fig:budget -->

## Where it is used

- **School coursework and exams.** Timed essays benefit most: two minutes spent on the plan stops a long first paragraph eating the time.
- **University assignments.** Longer essays often have strict limits with penalties for going over.
- **Reports at work.** A briefing with a page limit has the same parts: a summary, a few findings with evidence, risks and a recommendation.
- **Speeches and debates.** Speaking runs at roughly a steady number of words a minute, so a word budget is a time budget.

## Common mistakes

- **Writing the introduction first and the thesis last.** Write the thesis first; everything else is chosen to support it.
- **Evidence without analysis.** A quote dropped in with no explanation earns little. Plan at least as many words of analysis as of evidence.
- **A weak counter-argument.** Picking an easy opposing view to knock down convinces nobody. Choose the one a smart critic would raise.
- **Treating the budget as a rule.** It is a starting point. Move words to your strongest paragraph if it needs them, and follow your marking guide.

## Questions people ask

**Is five paragraphs always right?** No. The five-paragraph essay (introduction, three body paragraphs, conclusion) suits short essays. Longer pieces need more paragraphs, each still making one point.

**Do quotations count towards the word limit?** Usually yes, but rules differ between schools and courses. Check your assignment brief.

**How long should one paragraph be?** For most essays, somewhere between about 150 and 300 words; much longer usually means two points have been squeezed together.
