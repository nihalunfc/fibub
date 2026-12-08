---
title: "How to choose a bike frame size: inseam, height, standover and wheel size explained"
seoTitle: "How to choose a bike frame size: inseam and standover"
summary: "What a frame size number means, why inseam beats height, how standover clearance works, and how children's wheel sizes are chosen, with a worked example."
tools: [bike-size-calculator, helmet-size, clothing-size-converter, cycling-power-zones]
updated: 2026-12-08
sources:
  - "Frame from inseam: common rules of thumb (road about 0.65 x inseam in cm; mountain about 0.225 x inseam in cm, in inches of frame; hybrid about 0.60 x inseam in cm). These are not from one maker: they are fibub's own rounding of widely repeated fitting rules. Sizes vary by brand, so check the maker's own size guide (for example Trek, Specialized, Giant). Checked 2026-12-08."
  - "Letter sizes by rider height and kids' wheel sizes by height: a typical retailer chart, not one maker's. Not confirmed against a single published table; check the official source (the maker's size guide)."
  - "Standover clearance (about 1 inch on a straight-top-tube road bike, 2 inches or more on a sloping road bike or mountain bike) and how to measure inseam: REI Expert Advice, Bike Fitting Basics, rei.com/learn/expert-advice/bike-fit.html, checked 2026-12-08."
---

Buying a bike online or second-hand means trusting a number on a frame: 52, 54, 17 inch, or a letter. This guide explains what those numbers measure and how to pick one, alongside the [[bike-size-calculator]]. Protect your head with the [[helmet-size]] check, find the rest of your sizes with the [[clothing-size-converter]], and train with [[cycling-power-zones]] once you are riding.

## What it is

The **frame size** is usually the length of the seat tube, the tube under the saddle. Road bikes quote it in centimetres and mountain bikes in inches, though modern frames slope and makers measure to different points, so the same number can be a different bike. That is why the size is only half the answer: the other half is how the frame fits your body.

Three measurements matter:

- **Inseam:** the length of your leg from the floor to your crotch. It decides how much frame you can stand over and how high the saddle sits.
- **Standover height:** the height of the top tube where you straddle it. You want clearance so a sudden stop does not hurt: about 1 inch (2.5 cm) on a straight-top-tube road bike, and 2 inches (5 cm) or more on a sloping road bike or a mountain bike.
- **Reach:** how far you stretch to the handlebars. It depends on body and arm length, and it is why a shop fit helps.

Rules of thumb turn inseam into a frame: road about 0.65 x inseam in cm; hybrid about 0.60 x inseam; mountain about 0.225 x inseam, in inches. Children are fitted by **wheel size** instead: about 12 inch for 85 to 98 cm, 14 inch to 108 cm, 16 inch to 120 cm, 20 inch to 135 cm and 24 inch to 150 cm.

## How to use it

1. Measure your inseam: stand against a wall in bike shoes, hold a thick book snug between your legs, and measure from its top to the floor. Repeat once.
2. Type your height and inseam in the units you like.
3. Choose road, mountain or hybrid.
4. Read the frame size and the letter size.
5. For a bike you are looking at, type its standover height from the maker's chart and read the clearance.

## A worked example

Someone 165 cm tall with a 74 cm inseam wants a bike. Road: 74 x 0.65 = 48.1, so a 48 cm frame (19 in). Hybrid: 74 x 0.60 = 44.4, rounded to 44.5 cm (17.5 in). Mountain: 74 x 0.225 = 16.65 in, a 16.5 in (42.5 cm) frame. All three are size M in the height table (165 to 175 cm).

A road bike with a 70 cm standover leaves 74 - 70 = 4 cm, which beats the 2.5 cm minimum. The same 4 cm on a mountain bike is below the 5 cm guide, so it would be a bit tight.

## Checked with the tools

The numbers above come from the tool's own code (`src/lib/everyday/bike-size-calculator.ts`): `bikeSize(165, 74, kind)` gave 48 cm, 44.5 cm and 42.5 cm with letter M, and `standover()` gave 4 cm of clearance with "enough" for road and "not enough" for mountain.

The chart plots `bikeSize()` for inseams from 66 to 96 cm. The mountain line is lowest, the road line highest: legs of the same length need a longer road frame because mountain frames are built with a lower top tube.

<!-- fig:inseam -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Frame size in cm against inseam from 66 to 96 cm for road, hybrid and mountain bikes. At 80 cm: road 52, hybrid 48, mountain 45.5." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Frame size grows with your inseam</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Frame size grows with your inseam</text><line x1="58" x2="546" y1="240.3" y2="240.3" style="stroke:var(--line)"/><text x="52" y="244.3" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="81.7" y2="81.7" style="stroke:var(--line)"/><text x="52" y="85.7" text-anchor="end" style="fill:var(--muted)">60</text><line x1="123.1" x2="123.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="123.1" y="289" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="204.4" x2="204.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="204.4" y="289" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="285.7" x2="285.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="285.7" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="367.1" x2="367.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="367.1" y="289" text-anchor="middle" style="fill:var(--muted)">85</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">90</text><line x1="529.7" x2="529.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="529.7" y="289" text-anchor="middle" style="fill:var(--muted)">95</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Inseam (cm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Frame size (cm)</text><line x1="285.7" x2="285.7" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="289.7" y="62" text-anchor="start" style="fill:var(--muted)">80 cm</text><path d="M58 216.5L98.7 204.6L139.3 192.7L180 176.9L220.7 165L261.3 153.1L302 141.2L342.7 125.3L383.3 113.4L424 101.5L464.7 89.6L505.3 73.8L546 61.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 244.3L98.7 232.4L139.3 220.5L180 208.6L220.7 196.7L261.3 184.8L302 172.9L342.7 161L383.3 149.1L424 137.2L464.7 125.3L505.3 113.4L546 101.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L98.7 248.2L139.3 236.3L180 224.4L220.7 212.5L261.3 200.6L302 188.8L342.7 180.8L383.3 168.9L424 157L464.7 145.1L505.3 133.3L546 121.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Road</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">Hybrid</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="198" y="40" style="fill:var(--muted)">Mountain</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Frame size for each type of bike, from the tool's own code. The same legs need a longer road frame than a mountain frame.</figcaption></figure>
<!-- /fig:inseam -->

## Where it is used

- **Buying second-hand,** where you cannot test ride.
- **Gifts,** where you need a size without the rider present.
- **Commuting and hire schemes,** to set up a saddle height.
- **Children's bikes,** to pick a wheel size they will grow into over a year or two.

## Common mistakes

- **Choosing by height alone.** Two people the same height can have different legs. Measure the inseam.
- **Treating the number as standard.** A 54 from one brand can feel like a 56 from another. Read the maker's chart.
- **Buying a bike to grow into.** It is hard to control and unsafe. A child should have both feet near the ground with the seat low.
- **Ignoring reach.** If the bike fits your legs but you are stretched, change the stem or try the next size.

## Questions people ask

**What if I am between two sizes?** Usually take the smaller for a mountain bike or riding hard, and the larger for comfort, then adjust the saddle and stem.

**Do e-bikes use the same size?** Mostly yes, but check the maker's chart.

**Is a good fit the same as a professional fit?** No. This is a starting point. A shop fit measures flexibility and reach.

Not a professional bike fit.
