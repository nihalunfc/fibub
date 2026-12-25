---
title: "How many words fit on a page? Fonts, spacing and margins compared"
seoTitle: "How Many Words Fit on a Page? Font and Spacing Guide"
summary: "Why 1,000 words can be two pages or five: how font, size, line spacing and margins change words per page, plus the 250-word manuscript rule."
tools: [words-to-pages, word-counter, reading-time-calculator, essay-outline-maker]
updated: 2026-12-08
sources:
  - "An estimate from typical average character widths and line heights of each font, with 6 characters per word including its space and 85% of each line filled: fibub's own rounded figures, not a standard. The 250 words per page manuscript rule is the long-standing publishing convention. No outside rates."
---

Everyone who has been given a page limit has asked how many words that really is. The honest answer is "it depends", and this article explains on what, so you can use the [[words-to-pages]] tool with confidence. When you need an exact word count first, use the [[word-counter]]; for the time a text takes to read, try the [[reading-time-calculator]]; and to plan what goes on each page, the [[essay-outline-maker]] helps.

## What it is

A page holds a certain number of lines, and each line holds a certain number of words. The number of words per page is the product:

words per page = words per line × lines per page.

**Words per line** depends on the width of the text area (page width minus two margins), the width of the letters (font and size) and how full the lines are. A wide font such as Verdana fits fewer letters on a line than a narrow one like Times New Roman. Doubling the type size makes each letter twice as wide, so the line holds half as many.

**Lines per page** depends on the height of the text area and the height of a line: the font size times the font's own line height times the line spacing. Double spacing halves the lines of single spacing.

This tool uses averages: about 6 characters per word including its space, and lines about 85% full, because paragraphs end short and words do not break neatly. The result is a good estimate, not a promise.

## How to use it

1. Choose a start: essay, report, standard manuscript or your own settings.
2. Set paper, font, size, spacing and margins to match your instructions.
3. Type the words you have, or the pages you must fill. Or paste your text to count it.
4. Read the working line to see the words-per-page figure used.
5. Round pages up if a limit is strict.

## A worked example

Arial 11 point, 1.5 line spacing, 1 inch margins on A4: about 419 words fit on a page. A 1,500-word report is then 3.6 pages, so 4 pages when rounded up. A 5-page limit is about 2,095 words. For comparison, Times New Roman 12 point, double spaced with 1.5 inch margins on US Letter holds only about 213 words per page, which is why a "5 page" essay can mean 1,000 words or 2,900 words depending on the rules.

## Checked with the tools

Each figure above was run through `wordsPerPage()`, `pagesFor()` and `wordsFor()` in `src/lib/everyday/words-to-pages.ts`: 419 words per page for the Arial example, 3.58 pages for 1,500 words, 2,095 words for 5 pages, and 213 words for the wide-margin Times page. The chart asks the same function for the pages a 2,000-word essay needs at different sizes and spacings.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="At 12 points a 2,000-word essay is 3.5 pages single spaced, 5.1 at 1.5 and 6.9 double spaced." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pages for a 2,000-word essay</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pages for a 2,000-word essay</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">13</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Font size (points, Times New Roman, 1 inch margins)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pages</text><path d="M58 219.4L119 213.6L180 208.5L241 201.4L302 195.2L363 190.1L424 182.8L546 169" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 192.5L119 183.6L180 176.8L241 166.1L302 157.9L363 149.5L424 135.5L546 113.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 166.8L119 153L180 142.1L241 130.6L302 118.4L363 104.4L424 89.3L546 65.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Single</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">1.5 spacing</text><line x1="232.4" x2="244.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="248.4" y="40" style="fill:var(--muted)">Double</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From wordsPerPage() in the words to pages tool, US Letter. Because lines get fewer and shorter at the same time, going from 12 to 13 points costs more pages than the size change alone suggests.</figcaption></figure>
<!-- /fig:size -->

Spacing matters more than size: moving from single to double spacing roughly doubles the pages, while each extra half point of size adds under 10%.

## Where it is used

Page limits show up everywhere because they are quick to state and quick to check by eye. Students use it to hit essay and report limits. Writers use the 250-word page to talk to publishers: an 80,000-word novel is 320 manuscript pages. Translators and editors estimate work by pages. Lawyers, grant writers and report authors convert limits stated in pages into word budgets before drafting. A quick habit helps in all of these: write to the word budget first, then set the layout the instructions ask for and check the real page count at the end.

## Common mistakes

- **Trusting a rule of thumb for every font.** "250 words a page" is for 12 point Times double spaced.
- **Ignoring margins.** Wider margins can cost a page in five.
- **Forgetting headings and images.** They take space but add no words.
- **Padding.** Changing the font or margins to stretch a page count is usually against the instructions.
- **Mixing paper sizes.** A4 is taller and narrower than US Letter.

## Questions people ask

**Which is better, a page limit or a word limit?** A word limit is exact, so use the word counter when you can.

**Why does my software show something different?** It counts real line breaks, headings and tables. This is an estimate.

**What does "standard manuscript page" mean?** 250 words, whatever the layout. It is a publishing convention, not a measure of your document.
