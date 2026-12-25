---
title: "Why belt size is two inches bigger than your trousers"
seoTitle: "Why belt size is 2 inches bigger than trousers"
summary: "How belts are measured, why the size is about two inches above your trouser size, how many holes you get, and how to size from a belt you already own."
tools: [belt-size, clothing-size-converter, unit-converter, ring-size]
updated: 2026-12-08
sources:
  - "Belt size = trouser size + 2 inches with the centre hole at the waist: the usual retail rule of thumb. Not re-opened on 2026-12-08; makers differ, so check the maker's chart."
  - "European belt sizes (cm, steps of 5) and women's letter sizes: a common sample table, not a standard."
---

Buy a belt in your trouser size and it often turns out too short, and that is not a mistake in the shop. This guide explains how belts are measured so you can order one with confidence. For a quick answer use the [[belt-size]] tool, and the [[clothing-size-converter]] and the [[unit-converter]] help when charts come in different units.

## What it is

A belt is measured from the **fold where the leather meets the buckle** to the **middle hole**, not the whole length. The middle hole is the one you want to use, so the belt has room to tighten and loosen on either side.

A trouser waist size is the measurement of the waistband, which sits slightly below where the belt is worn and does not include the folded overlap of the belt around the body. A belt wraps round the body and its tail, and the buckle takes up space. As a rule of thumb, a belt is sold in a size about **2 inches bigger** than the trousers: a pair of size 34 trousers takes a size 36 belt. Makers' sizes differ a little, so always check the chart.

Most belts have five holes about an inch apart. A size 36 belt therefore reaches from the first hole, a 34 inch waist, to the last hole, a 38 inch waist. The whole belt is about 5 inches longer than its size: a size 36 belt is about 41 inches long, so you have a tail to tuck through the loops.

In Europe the same belt is sold by length in centimetres, usually in steps of 5: 85, 90, 95, 100. A size 36 belt is 91.4 cm, so it is roughly a European 90. Women's belts are often sold as S, M or L; a common sample table pairs S with waists of about 27 to 29 inches and M with 30 to 32, but makers differ.

## How to use it

1. Choose what you know: your trouser size, your waist where the belt sits, or a belt you own.
2. Type the number and choose inches or cm.
3. Read the belt size, the holes' reach and the whole length.
4. For a belt you own, lay it flat and measure from the fold at the buckle to the middle of the hole you use most.
5. Press Copy result to keep the size for shopping.

## A worked example

Trousers are size 34. The belt size is 34 + 2 = 36 inches, which is 36 x 2.54 = 91.4 cm, about a European 90. Five holes an inch apart reach waists from 34 to 38 inches, and the whole belt is about 36 + 5 = 41 inches (104 cm) long. If you measure your waist at 86 cm instead, that is 33.9 inches, which rounds up to a size 34 belt, because the middle hole is made to fit the waist where it is worn.

## Checked with the tools

The chart uses `beltSize()` in `src/lib/everyday/belt-size.ts`, the code the page runs. It returned 36 inches for trousers 34 and 34 for a waist of 33.9 inches. The chart plots belt size against the number you start from, for two ways of starting: the trouser label (always 2 above) and a measured waist (rounded up to a whole inch), which sits 2 inches below the first line.

<!-- fig:rule -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A size 34 trouser needs a size 36 belt; a measured 34 in waist needs a size 34, two inches lower." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Belt size from the number you start with</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Belt size from the number you start with</text><line x1="58" x2="546" y1="249.8" y2="249.8" style="stroke:var(--line)"/><text x="52" y="253.8" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="194.3" y2="194.3" style="stroke:var(--line)"/><text x="52" y="198.3" text-anchor="end" style="fill:var(--muted)">35</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="83.3" y2="83.3" style="stroke:var(--line)"/><text x="52" y="87.3" text-anchor="end" style="fill:var(--muted)">45</text><line x1="119" x2="119" y1="272" y2="276" style="stroke:var(--muted)"/><text x="119" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="271.5" x2="271.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="271.5" y="289" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Trouser size or waist (in)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Belt size (in)</text><path d="M58 249.8L73.3 238.7L88.5 238.7L103.8 227.6L119 227.6L134.3 216.5L149.5 216.5L164.8 205.4L180 205.4L195.3 194.3L210.5 194.3L225.8 183.2L241 183.2L256.3 172.1L271.5 172.1L286.8 161L302 161L317.3 149.9L332.5 149.9L347.8 138.8L363 138.8L378.3 127.7L393.5 127.7L408.8 116.6L424 116.6L439.3 105.5L454.5 105.5L469.8 94.4L485 94.4L500.3 83.3L515.5 83.3L530.8 72.2L546 72.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L73.3 260.9L88.5 260.9L103.8 249.8L119 249.8L134.3 238.7L149.5 238.7L164.8 227.6L180 227.6L195.3 216.5L210.5 216.5L225.8 205.4L241 205.4L256.3 194.3L271.5 194.3L286.8 183.2L302 183.2L317.3 172.1L332.5 172.1L347.8 161L363 161L378.3 149.9L393.5 149.9L408.8 138.8L424 138.8L439.3 127.7L454.5 127.7L469.8 116.6L485 116.6L500.3 105.5L515.5 105.5L530.8 94.4L546 94.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">From the trouser label (+2 in)</text><line x1="300" x2="312" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:4 3"/><text x="316" y="40" style="fill:var(--muted)">From a measured waist (rounded up)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From beltSize() in the belt size tool's code. Starting from a trouser label the belt is 2 inches bigger; starting from a measured waist the belt equals the waist rounded up, so the lines are 2 inches apart.</figcaption></figure>
<!-- /fig:rule -->

## Where it is used

- **Online shopping**, where you cannot try the belt on.
- **Work uniforms**, where a belt carries tools and sits over a waistband.
- **Gifts**, using a belt the person already owns.
- **Dress, casual and sports belts**, where the same rule applies.
- **Travel**, converting inches to European sizes.

## Common mistakes

- **Buying your trouser size.** Add about 2 inches, then check the chart.
- **Measuring the whole belt.** Measure from the fold at the buckle to the middle hole only.
- **Including the buckle.** The buckle is not part of the size.
- **Using a stretched favourite hole.** Use the hole you really wear, and check it is near the middle of the belt.
- **Ignoring thick clothing.** Winter trousers and coats can add an inch.

## Questions people ask

**Can I just cut a belt shorter?** Leather belts can often be trimmed or have holes added, but a new buckle is not always easy to fit, so measure first.

**Do women need the same rule?** Many women's belts follow letters instead, so measure the waist where you will wear it.

**Why do some belts have no holes?** Ratchet belts adjust in small steps so the size matters less; use the largest waist you will wear.
