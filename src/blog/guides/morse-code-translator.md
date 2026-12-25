---
title: "How Morse code timing works: units, words per minute and Farnsworth spacing"
seoTitle: "How Morse code timing works: units, WPM and Farnsworth"
summary: "Why a dash is three dots long, what 20 words per minute really means, how Farnsworth spacing helps learners, and how long a message takes to send."
tools: [morse-code-translator, nato-phonetic-alphabet, text-encoder, base64-converter]
updated: 2026-12-06
sources:
  - "Code table: International Morse code, ITU-R Recommendation M.1677-1 (itu.int, checked 2026-12-05): letters, digits and the punctuation . , : ? ' - / ( ) \" = + @. The marks ! & ; _ $ are not in the ITU list; the page labels them as extras. Check the official source."
  - "Timing: a dot is 1 unit, a dash 3, a gap inside a letter 1, between letters 3 and between words 7. One unit lasts 1.2 / WPM seconds (the word PARIS = 50 units). Farnsworth timing keeps the letters at the letter speed and stretches the gaps so the overall speed is lower (formula from the ARRL: delay = (60c - 37.2s) / (c x s) seconds per word, with 3/19 of it between letters and 7/19 between words)."
---

Morse code is a rhythm as much as a table: the rhythm is what lets a listener hear "SOS" instead of nine separate beeps. This article explains the time unit behind it, what "words per minute" means and why learners hear extra-long pauses. When you need to spell a word aloud instead of tapping it, use the [[nato-phonetic-alphabet]]; to turn text into other codes such as binary or hex, try the [[text-encoder]] or the [[base64-converter]].

## What it is

Every sound in Morse is measured in one **unit**, the length of a dot. The rest follows from five rules:

- a **dot** lasts 1 unit and a **dash** 3 units;
- the silence between the parts of one letter is 1 unit;
- the silence between letters is 3 units;
- the silence between words is 7 units.

So the letter S (three dots) takes 1 + 1 + 1 + 1 + 1 = 5 units, and O (three dashes) takes 3 + 1 + 3 + 1 + 3 = 11 units.

**Words per minute (WPM)** needs a standard word, because real words differ in length. Operators use **PARIS**, which is exactly 50 units long once you count the 7-unit gap after it. Sending 20 PARIS words a minute means 1,000 units a minute, so one unit lasts:

unit (seconds) = 60 ÷ (50 × WPM) = 1.2 ÷ WPM

At 20 WPM a unit is 0.06 s (60 ms), so a dot is 60 ms and a dash 180 ms.

**Farnsworth spacing** uses two speeds. The *letter speed* sets how fast each letter is sounded; the *overall speed* is lower, and the difference goes into longer gaps between letters and words. A learner hears each letter as one quick pattern but has time to think between letters. The ARRL formula spreads the extra time per word as 3/19 for each letter gap and 7/19 for each word gap.

## How to use it

1. Type or paste your text in the **Text** box. The Morse appears in the box below, with a space between letters and a slash between words.
2. To read Morse instead, paste dots and dashes in the **Morse code** box; the text appears above it. Codes it cannot read show as a question mark.
3. Set **Letter speed** and **Overall speed** in WPM. Make the overall speed lower for Farnsworth spacing. The line under the boxes says how long the message takes to play.
4. Choose a **Pitch**, tick **Sound** or **Flash the light** (or both), and press **Play**. **Stop** ends it.
5. Press **Copy Morse** or **Copy text**, or open the chart to look up a symbol.

## A worked example

Take the message **SEND HELP**.

- In Morse it is `... . -. -.. / .... . .-.. .--.`
- Units in SEND: S 5, E 1, N (-.) 5, D (-..) 7, which is 18, plus 3 letter gaps of 3 units = **27 units**.
- Units in HELP: H 7, E 1, L (.-..) 9, P (.--.) 11, which is 28, plus 3 letter gaps = **37 units**.
- Add the 7-unit word gap: 27 + 7 + 37 = **71 units**.

At 20 WPM each unit is 60 ms, so the message takes 71 × 60 = **4,260 ms, about 4.3 s**.

Now keep letters at 20 WPM with an overall speed of 10 WPM. Sounds and gaps inside letters stay at 46 units × 60 ms = 2,760 ms. The extra time per word is (60 × 20 − 37.2 × 10) ÷ (20 × 10) = 4.14 s, so each letter gap becomes 3/19 × 4.14 = 0.654 s and the word gap 7/19 × 4.14 = 1.525 s. With 6 letter gaps and 1 word gap: 2.760 + 6 × 0.654 + 1.525 = **8.2 s**, almost twice as long.

## Checked with the tools

The chart below uses the translator's own code (`encode`, `schedule` and `totalMs` in `src/lib/everyday/morse.ts`), run in Node by `scripts/blog-figures/morse-code-translator-guide.mjs`. It plays SEND HELP at overall speeds from 5 to 25 WPM, once with the letters at the same speed and once with the letters held at 20 WPM (Farnsworth). The tool matches the hand count above: 4.26 s at 20 WPM and 8.21 s at 20/10. The dashed line sits a little below the solid one because WPM is defined on PARIS: SEND HELP has more sound and fewer gaps per letter than PARIS, and Farnsworth spacing only stretches the gaps.

While checking, we found that the left and right brackets shared one code. ITU-R M.1677-1 gives **( as -.--.** and **) as -.--.-**; the translator now uses both, and a test checks it.

<!-- fig:time -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="SEND HELP takes 4.26 s at 20 WPM. Lower overall speeds take longer; with Farnsworth spacing the letters stay fast and only the gaps grow, e.g. 8.21 s at 20/10 WPM." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Time to send SEND HELP</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Time to send SEND HELP</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="181.4" y2="181.4" style="stroke:var(--line)"/><text x="52" y="185.4" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="130.9" y2="130.9" style="stroke:var(--line)"/><text x="52" y="134.9" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="180" x2="180" y1="232" y2="236" style="stroke:var(--muted)"/><text x="180" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="424" x2="424" y1="232" y2="236" style="stroke:var(--muted)"/><text x="424" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Overall speed (WPM)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Seconds</text><path d="M58 59.7L82.4 88.4L106.8 108.9L131.2 124.3L155.6 136.2L180 145.9L204.4 153.6L228.8 160.2L253.2 165.8L277.6 170.4L302 174.6L326.4 178.1L350.8 181.3L375.2 184.2L399.6 186.7L424 188.9L448.4 190.9L472.8 192.9L497.2 194.6L521.6 196.1L546 197.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 69.2L82.4 95.8L106.8 114.8L131.2 129.1L155.6 140.2L180 149L204.4 156.3L228.8 162.3L253.2 167.4L277.6 171.8L302 175.6L326.4 178.9L350.8 181.8L375.2 184.5L399.6 186.8L424 188.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Letters at the same speed</text><line x1="264" x2="276" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="280" y="40" style="fill:var(--muted)">Letters held at 20 WPM (Farnsworth)</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Seconds to play SEND HELP (71 units) at overall speeds from 5 to 25 WPM, worked out with the translator's own timing code. Below 20 WPM the dashed line keeps each letter at 20 WPM and stretches only the gaps.</figcaption></figure>
<!-- /fig:time -->

## Where it is used

- **Amateur radio**: Morse (CW) gets through weak signals where voice fails.
- **Aviation and shipping**: radio beacons identify themselves with two or three Morse letters, so pilots and sailors learn to recognise them.
- **Teaching and games**: classes, scout groups and escape rooms use light flashes or taps, which the Flash the light option makes.

## Common mistakes

- **Leaving no gap between letters.** "...---..." with no spaces reads as one unknown code. Put a space between letters and a slash between words.
- **Learning by counting dots.** Counting breaks down above about 10 WPM. Learn each letter as a sound pattern, with Farnsworth spacing.
- **Expecting lower case or accents.** Morse has one case. Accented letters are folded to the plain letter, and other symbols are skipped and listed.

## Questions people ask

**How fast do experienced operators go?** Comfortable conversation is often 20 to 30 WPM, and fast operators go well past 40.

**Why is PARIS the standard word?** Its 50 units are close to an average English word in Morse, and 50 makes the maths easy.

**Is SOS three letters?** It is usually sent as one run of ...---... with no letter gaps, a "prosign". The tool writes three letters, which still reads as SOS.
