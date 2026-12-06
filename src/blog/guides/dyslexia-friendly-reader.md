---
title: "What makes text easier to read with dyslexia: spacing, line length and background"
seoTitle: "What makes text easier to read with dyslexia"
summary: "Why letter, word and line spacing, shorter lines and a soft background help many readers with dyslexia, and why one setting does not suit everyone."
tools: [dyslexia-friendly-reader, read-aloud, reading-ruler, readability-checker]
updated: 2026-12-06
sources:
  - "British Dyslexia Association, Dyslexia Style Guide (the web page version, checked 2026-12-05): sans serif fonts such as Arial, Verdana, Tahoma or Calibri at 12 to 14 point (about 16 to 19 px) or larger; line spacing about 1.5; letter spacing about 35% of the average letter width; word spacing at least 3.5 times the letter spacing; left aligned, not justified; a plain cream or soft pastel background instead of bright white; avoid italics and underlining, use bold for emphasis. The page gives no date. Its '60 to 70 characters' figure sits in the section on short sentences and may mean sentence length, so the 65-character line length here is fibub's own default, adjustable."
  - "Evidence on spacing: Zorzi M. et al. (2012), Extra-large letter spacing improves reading in dyslexia, PNAS 109(28): 11455-11459 (citation given from memory and not re-checked on 2026-12-05; check the paper). Results differ between people, so every setting here can be changed."
  - "PDF text is read with pdf.js in your browser. Syllable breaks use fibub's own simple vowel and consonant rule and are approximate."
  - "Contrast ratios use the WCAG 2 relative luminance formula (W3C). Letter widths are the standard Helvetica metrics, which match Arial."
---

Dyslexia is a common learning difference that mainly affects reading and spelling. It has nothing to do with intelligence, and it shows up differently in every person. For many readers, though, the look of the page matters a lot: crowded letters, long lines and glaring white backgrounds make hard work harder. This article explains which changes help and why, what the research and the British Dyslexia Association's style guide say, and why the best setting is the one that works for you. It is general information, not medical or educational advice; a teacher or specialist can help with an assessment and support. To hear the same text, use [[read-aloud]]; to follow one line at a time on any page, try the [[reading-ruler]]; and to see how hard a text is, check it with the [[readability-checker]].

## What it is

Reading means recognising letter shapes quickly and joining them into words. Several features of text get in the way of that for many readers with dyslexia.

**Crowding.** Letters packed closely interfere with each other, a visual effect called crowding. Wider **letter spacing** gives each shape room. A study in PNAS (Zorzi and colleagues, 2012) found children with dyslexia read faster and more accurately with extra-large letter spacing, though later studies show the benefit varies from reader to reader.

**Word spacing.** If letters spread out but words do not, the words start to run together. The style guide asks for word spacing at least 3.5 times the letter spacing.

**Line spacing and line length.** Space between lines (about 1.5 times the text size) stops the eye slipping to the line above or below. Shorter lines make it easier to find the start of the next one.

**Font and style.** Plain sans serif fonts such as Arial, Verdana or Calibri have simple, distinct shapes. Italics and underlining blur them; bold is a clearer way to stress a word. Left aligned text keeps the gaps between words even, unlike justified text.

**Background.** Pure white can glare. A cream or soft pastel background with dark text is often more comfortable, while keeping strong contrast. Contrast is measured as a ratio from 1:1 (no difference) to 21:1 (black on white); the web's accessibility guidelines ask for at least 4.5:1, and 7:1 for their highest level.

**Line focus and syllables.** Dimming all lines but one helps some readers keep their place. Breaking long words into syllable-like chunks (re·mem·ber) helps others decode them.

## How to use it

1. Open the [[dyslexia-friendly-reader|reading view with adjustable spacing]] and paste text, or open a TXT or PDF file.
2. Choose a font and a background tint.
3. Drag the sliders for text size, letter spacing, word spacing, line spacing, line length and paragraph space until the text feels comfortable.
4. Tick **Line focus** to dim every line but the one under your finger or pointer; the arrow keys move it too.
5. Try **Break long words** with dots or hyphens if long words are hard.
6. Tick **Remember my settings** only if you want them next visit; **Clear** removes them.

## A worked example

Start from the reader's defaults: Arial at **19 px**, letter spacing **0.12 em**, word spacing **0.35 em**, line spacing **1.5**, line length **65**, cream background.

- **Letter gap:** 19 × 0.12 = **2.28 px** added after every letter.
- **Line height:** 19 × 1.5 = **28.5 px**.
- **Word gap:** a normal Arial space is 0.278 em; add the 0.35 em word spacing and the 0.12 em letter spacing that also follows the space, and the gap is about 0.75 em, **14.2 px**. That is about **6.2 times** the letter gap, comfortably above the style guide's 3.5.
- **Line length:** the page sets it in "ch", the width of a zero (0.556 em in Arial), so 65 ch at 19 px is about **687 px**. Because letters and words are spread out, about **59 characters** of ordinary text fit, not 65.
- **Syllables:** "Remember the important information" becomes Re·mem·ber the im·por·tant in·for·ma·tion. The rule is approximate: "understanding" comes out as un·der·stan·ding.

## Checked with the tools

The settings and syllable breaks above came from the reader's own `DEFAULTS`, `syllables()` and `breakWords()` in `src/lib/docs/dyslexia-friendly-reader.ts`, run in Node, with letter widths from the standard Helvetica metrics (the same widths as Arial). The chart asks how many characters really fit a line set to 65 as letter spacing grows.

<!-- fig:line -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With the default spacing about 59 characters of ordinary text fit a line set to 65; with no extra spacing about 84." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Characters that fit a "65 character" line as spacing grows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Characters that fit a "65 character" line as spacing grows</text><line x1="58" x2="546" y1="218.3" y2="218.3" style="stroke:var(--line)"/><text x="52" y="222.3" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">0.1</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">0.3</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Letter spacing (em)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Characters per line</text><line x1="58" x2="546" y1="134.2" y2="134.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="129.2" text-anchor="end" style="fill:var(--muted)">65</text><line x1="204.4" x2="204.4" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="208.4" y="62" text-anchor="start" style="fill:var(--muted)">default 0.12</text><path d="M58 106.6L70.2 111.3L82.4 116L94.6 120.7L106.8 125.1L119 129.1L131.2 133.2L143.4 137.2L155.6 140.9L167.8 144.6L180 148L192.2 151.3L204.4 154.7L216.6 157.7L228.8 160.8L241 163.8L253.2 166.8L265.4 169.5L277.6 172.2L289.8 174.9L302 177.6L314.2 180L326.4 182.3L338.6 184.7L350.8 187L363 189.4L375.2 191.4L387.4 193.8L399.6 195.8L411.8 197.8L424 199.8L436.2 201.5L448.4 203.5L460.6 205.2L472.8 206.9L485 208.9L497.2 210.6L509.4 211.9L521.6 213.6L533.8 215.3L546 217" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 71.9L70.2 78.3L82.4 84.3L94.6 90.1L106.8 95.8L119 100.8L131.2 106.2L143.4 110.9L155.6 115.6L167.8 120.4L180 124.7L192.2 128.8L204.4 132.8L216.6 136.9L228.8 140.6L241 144.3L253.2 147.6L265.4 151L277.6 154.4L289.8 157.7L302 160.8L314.2 163.8L326.4 166.5L338.6 169.5L350.8 172.2L363 174.9L375.2 177.3L387.4 180L399.6 182.3L411.8 184.7L424 187L436.2 189L448.4 191.4L460.6 193.4L472.8 195.4L485 197.5L497.2 199.5L509.4 201.5L521.6 203.2L533.8 205.2L546 206.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Word spacing 0.35 em (default)</text><line x1="300" x2="312" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="316" y="40" style="fill:var(--muted)">Word spacing 0</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Characters of the reader's sample text that fit on one line when Line length is 65 (the page measures it in "ch", the width of a zero in Arial), as letter spacing rises. Worked out from the reader's defaults and standard Arial-compatible letter widths.</figcaption></figure>
<!-- /fig:line -->

With no extra spacing about 84 characters fit; at the defaults about 59; at the widest letter spacing about 40. So turning up spacing also shortens lines, which many readers want anyway. We also checked every background tint's contrast with its text colour: all are between 13.4:1 (pale pink) and 18.9:1 (white), well above 7:1.

## Where it is used

- **Homework and revision**, reading worksheets, notes or exported PDFs in a comfortable view.
- **Work**, for long emails, policies and reports pasted in for a calmer read.
- **Teaching**, to show a class how spacing and background change reading, and to find a setting each pupil likes.

## Common mistakes

- **Assuming one setting suits everyone.** Some readers love wide spacing; others find it slows them. Try changes one at a time.
- **Turning contrast down too far.** A soft background helps, but pale grey text on cream is harder for everyone.
- **Using a special font as a cure.** Fonts designed for dyslexia help some readers; studies have not shown they beat clear ordinary fonts for most.
- **Relying on italics for emphasis.** Use bold instead.

## Questions people ask

**Do coloured overlays work?** Some people find a tint more comfortable, and that is a fine reason to use one. Research has not shown that colour itself treats dyslexia.

**Is the text sent anywhere?** No. Files are read on your device, and only your settings are kept, and only if you tick the box.
