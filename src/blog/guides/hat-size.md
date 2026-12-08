---
title: "Why hat sizes are fractions like 7 1/4: how fitted hat sizing works"
seoTitle: "Why hat sizes are fractions like 7 1/4"
summary: "Where fitted hat sizes come from (head circumference divided by pi), why UK sizes are one eighth lower than US, and typical head sizes for babies and children."
tools: [hat-size, helmet-size, clothing-size-converter, ring-size]
updated: 2026-12-08
sources:
  - "Fitted size = head circumference in inches divided by pi, to the nearest 1/8; UK is one eighth below US. Standard hatters' rule of thumb, not re-opened on 2026-12-08."
  - "Babies and children: rounded head-circumference medians from the WHO child growth standards, not re-opened on 2026-12-08; children vary, so measure the child. Check the maker's own chart."
---

A fitted cap that says 7 1/4 looks like a secret code, but it is just a measurement. This guide explains where the number comes from, why the US and the UK disagree by an eighth, and what to do with a child's head. To get your own size, use the [[hat-size]] tool; for a motorcycle or work helmet the [[helmet-size]] tool uses different bands, and the [[clothing-size-converter]] covers the other garments.

## What it is

A fitted hat is sized by the **width of your head** as if it were a circle. Hatmakers measure the distance round the head, then divide by pi (3.14159) to get the diameter, and write it in eighths of an inch. A head 22.4 inches round gives 22.4 / 3.1416 = 7.13, which is 7 1/8 once rounded to the nearest eighth. Since a real head is an oval, the number is a convention, not a literal width.

Sizes then step in eighths: 6 7/8, 7, 7 1/8, 7 1/4 and so on. Each step is 1/8 x pi = 0.39 inch, about 1 cm of circumference, so a size up adds roughly 1 cm. This is why centimetre letter sizes run in bands of 2 cm: S 55 to 57, M 57 to 59, L 59 to 61.

**US and UK.** The UK scale sits one eighth lower for the same head, so a US 7 1/4 is a UK 7 1/8. The difference is historical, and it is why you must say which scale a chart uses. **Europe** simply uses the circumference in centimetres, so 57 on a European hat means 57 cm.

**Children.** Head size grows fast in the first two years and slowly after. Typical values (rounded from WHO growth standards) are about 34 cm at birth, 40 cm at 3 months, 43 cm at 6 months, 45 to 46 cm at 12 months, 48 cm at 2 years and 51 cm at 5 or 6 years. They are averages: always measure the child.

## How to use it

1. Wrap a soft tape round the head about 1 cm above the eyebrows and ears, over the widest part at the back.
2. Pull it level and snug, not tight. Measure twice and use the larger value.
3. Type the number and choose cm or inches.
4. Read the US, UK and letter sizes, then compare with the maker's chart.
5. For a baby, pick the age to fill in a typical size, then replace it with the real measurement when you can.

## A worked example

A head of 57 cm is 57 / 2.54 = 22.44 inches round. Divide by pi: 22.44 / 3.1416 = 7.14 inches. In eighths that is 57.1, so the size is 57 eighths = 7 1/8 (US). The UK size is one eighth lower, 7. The letter band 57 to 58.9 cm is M. If the head were 55.9 cm (22 inches), the size would be 7 exactly, a letter S.

## Checked with the tools

The chart uses `hatSize()` from `src/lib/everyday/hat-size.ts`, the code the page runs. For 57 cm it returned US 7 1/8 and UK 7, and for 55.9 cm US 7. The chart plots the fitted size against head circumference from 50 to 66 cm for the US and UK scales. The lines are parallel and one eighth (0.125) apart, and each climbs by about 0.125 for every 1 cm.

<!-- fig:sizes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="US and UK sizes rise about one eighth for every centimetre, and the UK line sits one eighth (0.125) below the US line." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Fitted hat size against head circumference</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Fitted hat size against head circumference</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">6.5</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">7</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">8.5</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="210.5" x2="210.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="210.5" y="289" text-anchor="middle" style="fill:var(--muted)">55</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="515.5" x2="515.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="515.5" y="289" text-anchor="middle" style="fill:var(--muted)">65</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Head circumference (cm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Fitted size (inches)</text><path d="M58 249.8L65.6 249.8L73.3 238.7L80.9 238.7L88.5 238.7L96.1 238.7L103.8 227.6L111.4 227.6L119 227.6L126.6 227.6L134.3 216.5L141.9 216.5L149.5 216.5L157.1 216.5L164.8 205.4L172.4 205.4L180 205.4L187.6 205.4L195.3 194.3L202.9 194.3L210.5 194.3L218.1 194.3L225.8 183.2L233.4 183.2L241 183.2L248.6 183.2L256.3 172.1L263.9 172.1L271.5 172.1L279.1 172.1L286.8 161L294.4 161L302 161L309.6 161L317.3 149.9L324.9 149.9L332.5 149.9L340.1 149.9L347.8 138.8L355.4 138.8L363 138.8L370.6 138.8L378.3 127.7L385.9 127.7L393.5 127.7L401.1 127.7L408.8 116.6L416.4 116.6L424 116.6L431.6 116.6L439.3 105.5L446.9 105.5L454.5 105.5L462.1 105.5L469.8 94.4L477.4 94.4L485 94.4L492.6 94.4L500.3 83.3L507.9 83.3L515.5 83.3L523.1 83.3L530.8 72.2L538.4 72.2L546 72.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.9L65.6 260.9L73.3 249.8L80.9 249.8L88.5 249.8L96.1 249.8L103.8 238.7L111.4 238.7L119 238.7L126.6 238.7L134.3 227.6L141.9 227.6L149.5 227.6L157.1 227.6L164.8 216.5L172.4 216.5L180 216.5L187.6 216.5L195.3 205.4L202.9 205.4L210.5 205.4L218.1 205.4L225.8 194.3L233.4 194.3L241 194.3L248.6 194.3L256.3 183.2L263.9 183.2L271.5 183.2L279.1 183.2L286.8 172.1L294.4 172.1L302 172.1L309.6 172.1L317.3 161L324.9 161L332.5 161L340.1 161L347.8 149.9L355.4 149.9L363 149.9L370.6 149.9L378.3 138.8L385.9 138.8L393.5 138.8L401.1 138.8L408.8 127.7L416.4 127.7L424 127.7L431.6 127.7L439.3 116.6L446.9 116.6L454.5 116.6L462.1 116.6L469.8 105.5L477.4 105.5L485 105.5L492.6 105.5L500.3 94.4L507.9 94.4L515.5 94.4L523.1 94.4L530.8 83.3L538.4 83.3L546 83.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">US fitted size</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:4 3"/><text x="200.8" y="40" style="fill:var(--muted)">UK fitted size</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From hatSize() in the hat size tool's code. Both scales climb by one eighth of an inch for about each centimetre of head circumference, and the UK line is always one eighth below the US line.</figcaption></figure>
<!-- /fig:sizes -->

## Where it is used

- **Baseball and fitted caps**, sold by the fraction.
- **Dress and flat caps, felt hats and straw hats**, often in S, M, L or by the UK scale.
- **Costume and uniform hats**, where a good fit matters for a whole shift.
- **Winter hats and baby hats**, usually stretchy and sold by age or head circumference.
- **Hat sizing tape and inserts**, which add or remove about one eighth.

## Common mistakes

- **Measuring over thick hair or a bun.** Measure flat, and add a little if you wear the hat over a style.
- **Mixing US and UK charts.** Always check the scale; the difference is one eighth.
- **Reading the tape too tight.** Snug but not squeezing.
- **Using age alone for a child.** Averages hide a wide range, so measure.
- **Assuming a letter size is exact.** Makers cut S, M and L differently, so the fitted number is more reliable.

## Questions people ask

**What if I am between sizes?** Go up, and use a sizing tape if it is a little loose. A tight hat gives headaches.

**Do hats shrink?** Wool felt and cotton can shrink slightly in water or heat, so allow a little room.

**Is a baby hat size a medical measure?** No. It is for buying hats; ask a health professional about any concern with head growth.
