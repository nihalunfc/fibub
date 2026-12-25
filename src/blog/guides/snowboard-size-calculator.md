---
title: "How to pick a snowboard length and width: weight, boots and riding style"
seoTitle: "How to pick a snowboard length and width"
summary: "Why board length follows weight, how boot size sets the waist width, and how riding style and experience move the answer, with a worked example."
tools: [snowboard-size-calculator, ski-size-calculator, helmet-size, shoe-size-converter]
updated: 2026-12-08
sources:
  - "Board length and boot overhang: REI Expert Advice, How to Choose a Snowboard (rei.com/learn/expert-advice/snowboard): weight is the more precise guide (for example 110-120 lb gives 128-136 cm, 150-165 lb gives 154-162 cm, 170+ lb gives 160+ cm), the older chin-to-nose rule, boots overhanging 1 to 2 cm per edge, and the waist-width chart by boot size (235-245 mm up to 260-265+ mm). Checked 2026-12-08."
  - "The smooth weight-to-length curve between those examples, the style steps (-3 and +3 cm), the beginner -2 cm, the chin-to-nose range (84% to 91% of height) and the EU and women's boot size conversions are fibub's own rounding, not from a published table. Board makers and shops publish their own charts; sizes vary by brand, so check the official source."
---

Snowboards are sold by length and by waist width, and the two numbers answer different questions. This guide explains both, with the [[snowboard-size-calculator]] doing the sums. If you ski too, the [[ski-size-calculator]] follows the same logic, and the [[helmet-size]] and [[shoe-size-converter]] pages cover the rest of your gear.

## What it is

**Length** is chosen mainly by **weight**, because a board has to carry you: it must be stiff and long enough to hold an edge at your weight but short enough to turn. The older rule, standing the board on its tail so the nose reaches between your chin and your nose, is a rougher check that ignores how heavy you are.

**Waist width** is the narrowest part of the board, under your feet. It is chosen from your **boot size**. Boots should overhang each edge by about 1 to 2 cm: if the board is too wide, edge changes are slow; if it is too narrow, toes and heels drag in the snow and can throw you. Big boots need a wide board.

Then two adjustments:

- **Riding style.** Park and freestyle riders choose shorter boards, which spin and flip more easily. Freeride, powder and speed riders choose longer boards, which float and hold steady.
- **Experience.** A beginner is happier on a slightly shorter board, which is easier to turn.

## How to use it

1. Type your weight in kg or lb. Height and boot size are optional.
2. Choose US men's, US women's or EU for your boot size.
3. Pick your riding style and tick beginner if you are new.
4. Read the length, the range and the waist width.
5. Compare with the maker's chart for the board you are looking at, since sizes vary by brand.

## A worked example

A rider of 172 cm and 63 kg (138.9 lb) is new to the sport, rides all-mountain and wears US men's size 9 boots. The weight curve gives about 147 cm for 138.9 lb. A beginner takes 2 cm off: 145 cm, with a range of 142 to 148 cm. The old chin-to-nose rule gives 144 to 157 cm for 172 cm of height, so the two agree. US men's 9 falls in the 245 to 255 mm band for waist width.

Another rider of 85 kg (187.4 lb) who rides freeride in EU 47 boots (US men's 14): all-mountain would be 163 cm, freeride adds 3 cm to give 166 cm, and the boots call for a wide board of 260 to 265 mm or more.

## Checked with the tools

These numbers come from the tool's own code (`src/lib/everyday/snowboard-size-calculator.ts`): `boardSize(172, 63, 9, 'us-men', 'allmountain', true)` gave 145 cm (142 to 148), a chin-to-nose range of 144 to 157 cm and a waist of 245 to 255 mm; for 85 kg the lengths were 160, 163 and 166 cm for park, all-mountain and freeride; and `waistWidthMm(47, 'eu')` flagged a wide board.

The chart plots the tool's length for each style from 40 to 131 kg. The lines run 3 cm apart and flatten at higher weights, because past about 100 kg you need a stiffer or wider board more than a much longer one.

<!-- fig:weight -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Snowboard length in cm against rider weight 40 to 131 kg for park, all-mountain and freeride riding." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Board length by weight and riding style</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Board length by weight and riding style</text><line x1="58" x2="546" y1="246.7" y2="246.7" style="stroke:var(--line)"/><text x="52" y="250.7" text-anchor="end" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="179.5" y2="179.5" style="stroke:var(--line)"/><text x="52" y="183.5" text-anchor="end" style="fill:var(--muted)">140</text><line x1="58" x2="546" y1="112.3" y2="112.3" style="stroke:var(--line)"/><text x="52" y="116.3" text-anchor="end" style="fill:var(--muted)">160</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="165.3" x2="165.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="165.3" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="272.5" x2="272.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="272.5" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="379.8" x2="379.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="379.8" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="487" x2="487" y1="272" y2="276" style="stroke:var(--muted)"/><text x="487" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Rider weight (kg)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Board length (cm)</text><path d="M58 260.1L95.5 233.2L133.1 206.4L170.6 172.8L208.2 142.5L245.7 125.7L283.2 115.6L320.8 105.6L358.3 98.8L395.8 92.1L433.4 85.4L470.9 82.1L508.5 82.1L546 82.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 250L95.5 223.2L133.1 196.3L170.6 162.7L208.2 132.4L245.7 115.6L283.2 105.6L320.8 95.5L358.3 88.8L395.8 82.1L433.4 75.3L470.9 72L508.5 72L546 72" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 239.9L95.5 213.1L133.1 186.2L170.6 152.6L208.2 122.4L245.7 105.6L283.2 95.5L320.8 85.4L358.3 78.7L395.8 72L433.4 65.3L470.9 61.9L508.5 61.9L546 61.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Park</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">All-mountain</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="241.2" y="40" style="fill:var(--muted)">Freeride</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Board length against weight for three styles, from the tool's own code. The curve flattens for heavy riders: a heavier rider needs a wider, stiffer board more than a much longer one.</figcaption></figure>
<!-- /fig:weight -->

## Where it is used

- **Buying a first board,** online or second-hand.
- **Renting,** to ask the shop for the right size.
- **Choosing a second board** for park or powder days.
- **Kids' boards,** which follow the same weight curve at the low end.

## Common mistakes

- **Choosing by height only.** Two riders of the same height can be 20 kg apart. Use weight first.
- **Forgetting the boots.** Large boots on a narrow board drag. Check the waist width.
- **Going very short for tricks as a beginner.** Short boards are less stable. Stay in the range.
- **Trusting one chart.** Board sizes vary by brand. Check the maker's own.

## Questions people ask

**Do women need a different board?** The method is the same, and the boot size chart is given for women's sizes. Many brands sell narrower, softer women's boards, so check their chart.

**What if my boots are big and I am light?** Choose the width for the boots and the length for your weight. They are two separate answers.

**Is a wider board harder to ride?** Only if it is too wide for your boots. Edge changes are slower.

Not professional fitting advice.
