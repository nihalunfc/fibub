---
title: "Why ice skates run smaller than shoes: fit, width and sizing explained"
seoTitle: "Why ice skates run smaller than shoes, explained"
summary: "Why you buy hockey and figure skates a size or more below your shoe, how kids' sizing and foot width change the answer, and how to test the fit."
tools: [skate-size, hockey-stick-size, shoe-size-converter, helmet-size]
updated: 2026-12-08
sources:
  - "Hockey skates about 1 to 1.5 sizes smaller than the shoe; kids may go up half a size at most for growth with about a quarter inch of heel space; width by foot length divided by foot width (under 2.5 traditional, 2.5 to 3.0 contoured, over 3.0 tapered): Hockey Monkey skate sizing guide (hockeymonkey.com/learn/hockey-skate-sizing-buying-guide), checked 2026-12-08."
  - "Figure skates about 1.5 sizes down: Inline Warehouse figure skate sizing (inlinewarehouse.com/lc/figureskatesizing.html), checked 2026-12-08. Women's and UK conversions to US men's sizes were not re-opened; brands differ, so check the maker's chart. Not professional fitting advice."
---

If you buy ice skates in your shoe size, they will almost certainly be too big. Skate boots are built for a snug fit with no room to slide, so the number on the box runs lower than the number on your sneakers. This guide explains why and what else matters, so the [[skate-size]] answer is easy to use. If your numbers come from a foot measurement, the [[shoe-size-converter]] helps; for the rest of the kit see [[hockey-stick-size]] and [[helmet-size]].

## What it is

A sneaker leaves a thumb's width of space in front of your toes and lets your heel lift. A skate does the opposite: your heel must stay locked and your toes should only just touch the front, because any slide inside the boot is lost control on the blade. That is why shops suggest a **hockey skate about 1 to 1.5 sizes smaller than your shoe**, and a **figure skate about 1.5 sizes down**.

Three things change the answer:

- **Scale.** Women's, UK and kids' sizes do not line up with US men's, so the tool converts first and then reports back on your own scale.
- **Width.** Divide foot length by width (both in mm): under 2.5 is wide, 2.5 to 3.0 medium, over 3.0 narrow. A skate of the right length but wrong width is still the wrong skate.

The same idea explains why the rule is "about" rather than exact. Foot shape, thickness of the socks, whether the boot is stiff or heat-mouldable and how much volume the maker builds in all change the result. Heat-mouldable boots can be shaped to the foot after you buy them, which can rescue a fit that is nearly right but not one that is a full size out. Kids add another variable: feet grow quickly, so shops often suggest a half size for growth, but a skate that is too big costs ankle support, which matters more than a few extra months of wear.
- **Brand.** Each maker cuts differently, so a 9.5 in one brand fits like a 9 or 10 in another.

## How to use it

1. Pick the size scale and type your shoe size.
2. Choose hockey or figure.
3. If you want, type foot length and width in mm for a width note.
4. Read the sizes to try, and the side-by-side table.
5. Try the skates on with the socks you will skate in.

## A worked example

A US men's size 11 shoe: hockey skates start at 11 - 1.5 = 9.5, with 10 as the other size to try. A UK 10 shoe is a US men's 11, so the skate is a UK 8.5 or 9. A child in a little-kids 10 starts at 8.5 (or 9). A foot 270 mm long and 85 mm wide has a ratio of 3.18, which points to a narrow fit; the same length at 100 mm wide is 2.7, medium.

## Checked with the tools

Each size above was computed by `skateSize()` and `widthShape()` in `src/lib/everyday/skate-size.ts` in Node: 9.5 or 10 for a men's 11, 8.5 or 9 for a UK 10, 8.5 or 9 for a little-kids 10, and ratios 2.7 and 3.18. The chart shows the two hockey sizes to try for every men's shoe size from 6 to 14.

<!-- fig:sizes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="For a shoe size of 11 the hockey skate to try is 9.5 or 10; both lines climb one size for every shoe size." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Skate size to try, by shoe size (US men's)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Skate size to try, by shoe size (US men's)</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">14</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Shoe size (US men's)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Skate size</text><path d="M58 260.9L88.5 249.8L119 238.7L149.5 227.6L180 216.5L210.5 205.4L241 194.3L271.5 183.2L302 172.1L332.5 161L363 149.9L393.5 138.8L424 127.7L454.5 116.6L485 105.5L515.5 94.4L546 83.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 249.8L88.5 238.7L119 227.6L149.5 216.5L180 205.4L210.5 194.3L241 183.2L271.5 172.1L302 161L332.5 149.9L363 138.8L393.5 127.7L424 116.6L454.5 105.5L485 94.4L515.5 83.3L546 72.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Hockey, 1.5 down</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="215.2" y="40" style="fill:var(--muted)">Hockey, 1 down</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The two hockey skate sizes from skateSize() for shoe sizes 6 to 14 (US men's). The band between the lines is the half-size window to try on; a figure skate starts at the lower line.</figcaption></figure>
<!-- /fig:sizes -->

## Where it is used

- **Parents fitting kids** before a season starts.
- **Adults returning to the ice** after years away.
- **Online ordering**, to know where to start before checking a size chart.
- **Rental desks**, which usually go by shoe size.

## Common mistakes

- **Buying the shoe size.** The skate will be loose and cause blisters.
- **Buying big "to grow".** A half size is the limit for kids.
- **Ignoring width.** Pinching or sliding often means the shape is wrong, not the length.
- **Trying on in thin socks.** Use what you will skate in.
- **Trusting one brand's chart for another.** Check each maker.

## Questions people ask

**Should my toes touch?** They should brush the front standing straight and pull back slightly when you bend your knees.

**Are figure skates the same?** The rule is similar, but sizing varies more; ask for a fitting.

**Do rental skates match?** Rentals often use shoe size, so they feel looser than your own.
