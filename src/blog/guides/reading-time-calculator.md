---
title: "How long does it take to read 1,000 words? Reading and speaking speed explained"
seoTitle: "How long to read 1,000 words: reading and speaking speed"
summary: "Where the 'minutes to read' figure comes from, how fast people really read and speak, and why short sentences make the same words feel quicker."
tools: [reading-time-calculator, word-counter, readability-checker, printable-paper]
updated: 2026-12-06
sources:
  - "Silent reading speed of about 238 words a minute for non-fiction: Brysbaert (2019), Journal of Memory and Language 109, checked 2026-12-05. Speaking speed of 120 to 150 words a minute is a common rule of thumb for talks. Reading ease: Flesch (1948); grade: Flesch and Kincaid (1975). Drawings are fibub own."
---

The "6 min read" at the top of an article is a simple division, but the speed behind it decides whether readers trust it. This guide explains where reading-time figures come from, how silent reading differs from speaking aloud, and how sentence length changes how long a text *feels*. It is for bloggers, students with a word limit, and anyone planning a talk. If you only need the counts, the [[word-counter]] gives words, characters and pages; for formal documents such as consent forms, the [[readability-checker]] gives more scores; and to print a draft with room for notes, try [[printable-paper]].

## What it is

Reading time is

**time (minutes) = words ÷ speed (words a minute)**

The hard part is the speed. A large review of studies (Brysbaert, 2019) put the average adult's silent reading of non-fiction at about **238 words a minute**, lower than the 300 often quoted online. Speed drops for study reading, technical text or a second language, and rises for light fiction.

Speaking is slower because we breathe, pause and stress words. Clear talks run at about **120 to 150 words a minute**, so the same text takes almost twice as long to say as to read. That gap matters for speeches, podcasts, voice-overs and video scripts.

Time is only half the story. Two texts of the same length can feel very different, so the calculator also scores **reading ease**:

- **Flesch reading ease** = 206.835 − 1.015 × (words per sentence) − 84.6 × (syllables per word). Higher is easier; 60 to 70 is plain English, below 30 is hard going.
- **Flesch-Kincaid grade** = 0.39 × (words per sentence) + 11.8 × (syllables per word) − 15.59, roughly the US school year needed.

Both reward short sentences and short words, so the tool also marks long sentences, words of three or more syllables and phrases that may be passive voice.

## How to use it

1. Paste your text into the box (an example is there until you clear it).
2. Set the reading speed: keep 238 for general readers, or lower it for study material.
3. Set the speaking speed if you will read it aloud; 130 suits a clear talk.
4. Choose how many words make a sentence "long" for the highlight.
5. Read the reading time, speaking time, word count and reading ease, then scroll to see the marked-up text.
6. Press **Copy result** to paste the summary elsewhere.

## A worked example

A newsletter of **1,500 words**:

- Silent reading at 238 words a minute: 1,500 ÷ 238 = 6.30 minutes, which is **6 min 18 sec**.
- Careful reading at 150: 1,500 ÷ 150 = **10 min**. A fast reader at 300: **5 min**.
- Read aloud as a podcast at 130: 1,500 ÷ 130 = 11.54 minutes, which is **11 min 32 sec**.
- Going the other way, a 5-minute talk at 130 words a minute holds 5 × 130 = **650 words**.

Now two versions of the same message, both our own. The first is one sentence of 31 words with 70 syllables: *"Our team has completed the evaluation of the proposed reorganisation of the customer communication procedures, and the recommendations that were developed are summarised in the following document for consideration by management."* Its reading ease is **−15.7** (very hard) and its grade is **23.1**, with two passive phrases ("were developed", "are summarised").

The second says the same in three sentences, 27 words and 30 syllables: *"We have looked at the plan to change how we talk to customers. Here is what we suggest. Please read it and tell us what you think."* Its reading ease is **103.7** and its grade **1.0**. Both take about 7 seconds to read at 238 words a minute, but only one is easy.

## Checked with the tools

The reading-time maths lives inside the tool's page (`src/tools/reading-time-calculator/Tool.astro`), so the script `scripts/blog-figures/reading-time-calculator-guide.mjs` copies its word counter and time format line for line. The reading-ease scores come from the tool's own `analyse()` in `src/lib/sci/readability.ts`. Every number in the worked example was produced by that script.

<!-- fig:speeds -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Time is words divided by speed: 1,500 words take 6 min 18 sec to read at 238 words a minute and 11 min 32 sec to say at 130." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Minutes needed for a text of each length</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Minutes needed for a text of each length</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="217.8" y2="217.8" style="stroke:var(--line)"/><text x="52" y="221.8" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="173.7" y2="173.7" style="stroke:var(--line)"/><text x="52" y="177.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="129.5" y2="129.5" style="stroke:var(--line)"/><text x="52" y="133.5" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="85.3" y2="85.3" style="stroke:var(--line)"/><text x="52" y="89.3" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">1.5e+3</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">2.5e+3</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Words</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Minutes</text><path d="M58 262L74.3 256.1L90.5 250.3L106.8 244.3L123.1 238.4L139.3 232.6L155.6 226.7L171.9 220.7L188.1 214.9L204.4 209L220.7 203.1L236.9 197.3L253.2 191.3L269.5 185.4L285.7 179.6L302 173.7L318.3 167.7L334.5 161.9L350.8 156L367.1 150.1L383.3 144.3L399.6 138.3L415.9 132.4L432.1 126.6L448.4 120.7L464.7 114.7L480.9 108.9L497.2 103L513.5 97.1L529.7 91.3L546 85.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L74.3 258.3L90.5 254.7L106.8 250.8L123.1 247.2L139.3 243.5L155.6 239.7L171.9 236.1L188.1 232.2L204.4 228.6L220.7 224.9L236.9 221.2L253.2 217.4L269.5 213.7L285.7 210.1L302 206.4L318.3 202.6L334.5 198.8L350.8 195.1L367.1 191.5L383.3 187.8L399.6 184.1L415.9 180.3L432.1 176.6L448.4 173L464.7 169.3L480.9 165.5L497.2 161.7L513.5 158L529.7 154.4L546 150.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L74.3 259.1L90.5 256.1L106.8 253.2L123.1 250.3L139.3 247.2L155.6 244.3L171.9 241.4L188.1 238.4L204.4 235.5L220.7 232.6L236.9 229.6L253.2 226.7L269.5 223.8L285.7 220.7L302 217.8L318.3 214.9L334.5 211.9L350.8 209L367.1 206.1L383.3 203.1L399.6 200.2L415.9 197.3L432.1 194.2L448.4 191.3L464.7 188.4L480.9 185.4L497.2 182.5L513.5 179.6L529.7 176.6L546 173.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L74.3 255.2L90.5 248.5L106.8 241.7L123.1 234.8L139.3 228L155.6 221.2L171.9 214.5L188.1 207.7L204.4 200.9L220.7 194L236.9 187.2L253.2 180.5L269.5 173.7L285.7 166.9L302 160.2L318.3 153.3L334.5 146.5L350.8 139.7L367.1 132.9L383.3 126.1L399.6 119.3L415.9 112.5L432.1 105.7L448.4 98.8L464.7 92.1L480.9 85.3L497.2 78.5L513.5 71.8L529.7 65L546 58.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Read 150 wpm</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">Read 238 wpm</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="298.8" y="40" style="fill:var(--muted)">Read 300 wpm</text><line x1="395.2" x2="407.2" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="411.2" y="40" style="fill:var(--muted)">Spoken 130 wpm</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Reading and speaking time for 0 to 3,000 words, using the tool's formula (words divided by words a minute, rounded to the second). The dashed line is speech.</figcaption></figure>
<!-- /fig:speeds -->

The lines are straight because time grows in step with length: doubling the words doubles the minutes. The spoken line is the steepest.

## Where it is used

- **Blogs and newsletters.** A reading time at the top helps readers decide whether to read now or save it.
- **Speeches and presentations.** A speaker with a 10-minute slot can aim for about 1,300 words at 130 a minute.
- **Video and podcast scripts.** Voice-over length decides the edit, so script writers time the words before recording.
- **Teaching.** Teachers can check that a homework reading fits the time they planned.

## Common mistakes

- **Using 300 words a minute for everyone.** Most adults read non-fiction more slowly. Use 238 unless you know your readers.
- **Timing a speech at reading speed.** Spoken text takes almost twice as long. Use the speaking time, then rehearse with a timer.
- **Counting tables, code and captions as prose.** Readers scan these at a different pace. Paste only the running text for a fair figure.
- **Trusting the score more than the reader.** Formulas only count words and syllables. Read the text aloud: if you stumble, readers will too.

## Questions people ask

**How long does a 1,000-word article take to read?** About 4 minutes 12 seconds at 238 words a minute, and about 7 minutes 42 seconds to read aloud at 130.

**Do people read faster on paper or on screen?** Studies differ, and the difference is small for short texts. Layout, font size and line length matter more.

**Does the reading ease work for other languages?** The Flesch formulas were built for English. Other languages have their own versions with different numbers.
