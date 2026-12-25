---
title: "Why ring sizes differ by country, and how a size is really measured"
summary: "How US, UK, EU, Indian and Japanese ring sizes all come from one measurement, the inside circumference, and why a size on one chart may not match another jeweller."
tools: [ring-size, shoe-size-converter, body-measures, unit-converter]
updated: 2026-12-06
sources:
  - "ISO 8653:2016 ring sizes: the size number is the inside circumference in millimetres (iso.org). Checked 2026-12-08."
  - "US sizes: whole sizes differ by 0.8128 mm (0.032 in) of inside diameter, with size 0 at about 11.63 mm; circumference is diameter times pi. Cross-checked with the table on Wikipedia's Ring size page, en.wikipedia.org/wiki/Ring_size, checked 2026-12-08."
  - "UK, Ireland and Australia letters: one step is 1.25 mm of circumference and size C is 40 mm (BS 6820, as summarised on the same Wikipedia page), checked 2026-12-08."
  - "India: size = circumference in mm minus 40, which matches the India column of the table on Wikipedia's Ring size page (en.wikipedia.org/wiki/Ring_size), checked 2026-12-08. Japan (also China and Korea) is not linear, so fibub uses the nearest row of that page's East Asia column (sizes 1 to 27). Charts vary by jeweller: check the official source or the jeweller's own chart."
---

A ring size looks like a code, but underneath it is just a length. Every country picks a different way to number that length, so "size 9.5" in the US, "T" in the UK and "21" in India can all describe the same ring. This guide explains the idea so you can read any chart with confidence. It helps if you are buying a gift abroad, ordering online or comparing a jeweller's chart to yours. For other sizes that change by country, see [[shoe-size-converter]]; to keep your other numbers handy, use [[body-measures]]; and [[unit-converter]] switches millimetres and inches.

## What it is

A ring is a circle, and a circle has three linked measurements: the **inside circumference** C (the distance around the inside), the **inside diameter** d (the width across) and the relation **C = d x 3.1416**.

Every size system is a way of numbering C or d:

- **EU (ISO 8653):** the size is the inside circumference in millimetres, so a size 61 ring is 61 mm around the inside. This is the easiest to understand.
- **India:** the tool uses circumference minus 40 mm, so 61 mm is size 21.
- **US:** sizes step by 0.8128 mm of diameter, starting from about 11.63 mm at size 0. One whole US size is about 2.55 mm of circumference.
- **UK, Ireland and Australia:** letters, each step 1.25 mm of circumference, with C at 40 mm and half sizes in between.
- **Japan (also China and Korea):** a numbered table that is not even, so sizes are read from a lookup rather than a formula.

So the real work of every chart is converting one length into another scale.

## How to use it

1. Wrap a thin strip of paper or string around the base of the finger and mark where it overlaps. Measure that length with a ruler.
2. Choose Finger circumference and type the length. If you have a ring that fits, choose Inner diameter and type the width across the inside.
3. Choose mm or inches.
4. Read each country's size. Press Copy result to keep the numbers.
5. Check them against the jeweller's own chart before you pay.

## A worked example

A paper strip around a finger is 61 mm long. The inside diameter is 61 / 3.1416 = 19.4 mm. The tool gives **US 9.5, UK T, EU 61, India 21 and Japan 19**.

Try 58 mm: US 8.5, UK Q 1/2, EU 58, India 18 and Japan 17. A 3 mm change in circumference moves the US size by a bit more than one (3 / 2.55 = 1.2), the UK size by about two and a half letters (3 / 1.25 = 2.4) and the EU and India numbers by exactly 3.

## Checked with the tools

We ran every half millimetre from 44 to 72 mm through the tool's own `all()` function (`src/lib/everyday/ring-size.ts`) and plotted four scales against the circumference.

<!-- fig:scales -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="US sizes rise by one for about every 2.55 mm of circumference, India by one for every 1 mm, and Japan sizes rise unevenly from 1.3 mm to 0.6 mm per size. EU (ISO) is drawn minus 40 so it sits on the same axis." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Finger circumference against four size scales</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Finger circumference against four size scales</text><line x1="58" x2="546" y1="212.3" y2="212.3" style="stroke:var(--line)"/><text x="52" y="216.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="143.9" y2="143.9" style="stroke:var(--line)"/><text x="52" y="147.9" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="75.6" y2="75.6" style="stroke:var(--line)"/><text x="52" y="79.6" text-anchor="end" style="fill:var(--muted)">30</text><line x1="75.4" x2="75.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="75.4" y="289" text-anchor="middle" style="fill:var(--muted)">45</text><line x1="162.6" x2="162.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="162.6" y="289" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="249.7" x2="249.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="249.7" y="289" text-anchor="middle" style="fill:var(--muted)">55</text><line x1="336.9" x2="336.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="336.9" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">65</text><line x1="511.1" x2="511.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="511.1" y="289" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Inside circumference (mm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Size number</text><path d="M58 260.1L66.7 260.1L75.4 258.4L84.1 256.7L92.9 255L101.6 253.3L110.3 253.3L119 251.6L127.7 249.9L136.4 248.1L145.1 246.4L153.9 246.4L162.6 244.7L171.3 243L180 241.3L188.7 241.3L197.4 239.6L206.1 237.9L214.9 236.2L223.6 234.5L232.3 234.5L241 232.8L249.7 231.1L258.4 229.3L267.1 229.3L275.9 227.6L284.6 225.9L293.3 224.2L302 222.5L310.7 222.5L319.4 220.8L328.1 219.1L336.9 217.4L345.6 215.7L354.3 215.7L363 214L371.7 212.3L380.4 210.6L389.1 210.6L397.9 208.8L406.6 207.1L415.3 205.4L424 203.7L432.7 203.7L441.4 202L450.1 200.3L458.9 198.6L467.6 196.9L476.3 196.9L485 195.2L493.7 193.5L502.4 191.8L511.1 191.8L519.9 190L528.6 188.3L537.3 186.6L546 184.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 253.3L66.7 246.4L75.4 246.4L84.1 239.6L92.9 239.6L101.6 232.8L110.3 232.8L119 225.9L127.7 225.9L136.4 219.1L145.1 219.1L153.9 212.3L162.6 212.3L171.3 205.4L180 205.4L188.7 198.6L197.4 198.6L206.1 191.8L214.9 191.8L223.6 184.9L232.3 184.9L241 178.1L249.7 178.1L258.4 171.3L267.1 171.3L275.9 164.4L284.6 164.4L293.3 157.6L302 157.6L310.7 150.7L319.4 150.7L328.1 143.9L336.9 143.9L345.6 137.1L354.3 137.1L363 130.2L371.7 130.2L380.4 123.4L389.1 123.4L397.9 116.6L406.6 116.6L415.3 109.7L424 109.7L432.7 102.9L441.4 102.9L450.1 96.1L458.9 96.1L467.6 89.2L476.3 89.2L485 82.4L493.7 82.4L502.4 75.6L511.1 75.6L519.9 68.7L528.6 68.7L537.3 61.9L546 61.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 253.3L66.7 253.3L75.4 246.4L84.1 239.6L92.9 239.6L101.6 232.8L110.3 232.8L119 225.9L127.7 225.9L136.4 225.9L145.1 219.1L153.9 219.1L162.6 212.3L171.3 212.3L180 212.3L188.7 205.4L197.4 205.4L206.1 198.6L214.9 191.8L223.6 191.8L232.3 184.9L241 184.9L249.7 184.9L258.4 178.1L267.1 178.1L275.9 171.3L284.6 171.3L293.3 171.3L302 164.4L310.7 164.4L319.4 157.6L328.1 157.6L336.9 157.6L345.6 150.7L354.3 150.7L363 143.9L371.7 143.9L380.4 137.1L389.1 137.1L397.9 130.2L406.6 123.4L415.3 123.4L424 123.4L432.7 116.6L441.4 116.6L450.1 116.6L458.9 109.7L467.6 109.7L476.3 102.9L485 102.9L493.7 102.9L502.4 96.1L511.1 96.1L519.9 89.2L528.6 89.2L537.3 89.2L546 82.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 253.3L66.7 246.4L75.4 246.4L84.1 239.6L92.9 239.6L101.6 232.8L110.3 232.8L119 225.9L127.7 225.9L136.4 219.1L145.1 219.1L153.9 212.3L162.6 212.3L171.3 205.4L180 205.4L188.7 198.6L197.4 198.6L206.1 191.8L214.9 191.8L223.6 184.9L232.3 184.9L241 178.1L249.7 178.1L258.4 171.3L267.1 171.3L275.9 164.4L284.6 164.4L293.3 157.6L302 157.6L310.7 150.7L319.4 150.7L328.1 143.9L336.9 143.9L345.6 137.1L354.3 137.1L363 130.2L371.7 130.2L380.4 123.4L389.1 123.4L397.9 116.6L406.6 116.6L415.3 109.7L424 109.7L432.7 102.9L441.4 102.9L450.1 96.1L458.9 96.1L467.6 89.2L476.3 89.2L485 82.4L493.7 82.4L502.4 75.6L511.1 75.6L519.9 68.7L528.6 68.7L537.3 61.9L546 61.9" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">US</text><line x1="98.4" x2="110.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="114.4" y="40" style="fill:var(--muted)">India</text><line x1="160.4" x2="172.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="176.4" y="40" style="fill:var(--muted)">Japan</text><line x1="222.4" x2="234.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:4 3"/><text x="238.4" y="40" style="fill:var(--muted)">EU (ISO)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Every 0.5 mm from 44 to 72 mm of circumference, run through all() from the ring size tool. US and Japan are drawn as a step line because the tool rounds to a quarter size and to the nearest table row. EU (ISO) is the circumference rounded, shown minus 40 (the India rule) so it fits the axis.</figcaption></figure>
<!-- /fig:scales -->

The US line rises about one size for every 2.55 mm, the India line exactly one for each millimetre, and the Japan line is uneven: its table steps are mostly 1.2 to 1.3 mm but sometimes only 0.6 mm (and once 2.6 mm), so it climbs in bursts. That unevenness is why Japan sizes cannot be worked out with one formula, and why size charts from different shops can disagree by a half size.

## Where it is used

- **Gifts and proposals.** Measure a ring the person already wears, inside, and convert it to the country of the shop.
- **Online shopping across borders.** Etsy, marketplace and import sellers list sizes in their own system.
- **Jewellery making.** Makers work in millimetres of circumference or diameter, then convert for customers.
- **Sport and work.** Silicone and tungsten rings often come in whole US sizes only, so knowing the in-between size helps you choose.

## Common mistakes

- **Measuring when your hands are cold or hot.** Fingers change size with temperature, time of day and salt in food. Measure on two days and take the middle.
- **Ignoring wide bands.** A band wider than about 6 mm feels tighter. Many jewellers advise going up a quarter to half size.
- **Mixing outside and inside.** The chart is about the inside of the ring. An outside measurement is larger by twice the metal thickness.
- **Trusting one chart for everything.** Shops round and add half sizes differently. Check the official chart of the shop or maker.

## Questions people ask

**Why is Japan a table and not a formula?** The Japanese numbers were set row by row and do not rise evenly, so they have to be looked up.

**Can I use my toe or thumb size?** The tool works with any circumference from 36 to 80 mm, but thumb and toe rings can fit differently, so check with the seller.

**Should I round up or down?** If you are between two sizes, most jewellers suggest the larger one for a loose knuckle or wide band, and the smaller for a thin band at the base of a slim finger.
