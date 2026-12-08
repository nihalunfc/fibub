---
title: "How to load a barbell evenly: plate pairs, bar weight and warm-up jumps"
seoTitle: "How to load a barbell: plate pairs and bar weight"
summary: "Why plates go on in pairs, how bar weight changes the maths, and how to get as close as you can to a target weight with the plates your gym has."
tools: [barbell-plate-calculator, one-rep-max, powerlifting-score, unit-converter]
updated: 2026-12-08
sources:
  - "Bar and plate sizes (20 kg men's bar, 15 kg women's bar; 25, 20, 15, 10, 5 kg plates) from the Olympic weightlifting standards summary at theworkoutmag.com, checked 2026-12-08. Official rules are in the IPF and IWF technical rule books; the equipment page was not read here, so check the official source for competition kit."
  - "45 lb bar and 45, 35, 25, 10, 5, 2.5 lb plates are the common North American gym standard; not re-opened. The rest is plain arithmetic."
---

Loading a barbell looks simple until the bar is heavy, the rack is busy and a plate you need is missing. This guide explains the arithmetic behind the plate calculator so you can load fast and fairly, and choose a sensible target. Once you know your working weight from the [[one-rep-max]] estimate, the calculator turns it into plates, and the [[powerlifting-score]] tool shows how your total compares across body weights.

## What it is

A barbell is loaded **symmetrically**: the same plates on each side, so the bar stays level and the weight is shared evenly across your hands. That is why the maths halves the number. For a target weight **T**, an empty bar of weight **B**, and **c** for the weight of each collar, the weight on each side is:

**side = (T − B − 2c) ÷ 2**

If you own plates of 25, 20, 15, 10, 5, 2.5 and 1.25 kg, each side is a sum of those. The smallest plate you own sets how fine your steps are: with 1.25 kg plates on both sides, the total changes in jumps of 2.5 kg. If your smallest plate is 5 lb, jumps are 10 lb.

The bar matters. A men's Olympic and powerlifting bar is 20 kg, a women's bar is 15 kg, and most North American gyms use a 45 lb bar. A 35 lb women's bar and lighter training bars exist, so weigh yours or read its label when it matters.

## How to use it

1. Type the weight you want on the bar and choose kg or lb.
2. Choose the bar, or "Other" and type its weight.
3. Tick only the plate sizes your gym really has.
4. If you own few plates, open More options and set how many pairs of each you have.
5. Read the plates for one side, then copy them onto the other.
6. Use the warm-up table for lighter sets before the working weight.

## A worked example

You want 182.5 kg on a 20 kg bar. The plates must make 162.5 kg, so each side is 81.25 kg. With 25, 20, 15, 10, 5, 2.5 and 1.25 kg plates the tool gives 4 × 20 kg plus 1 × 1.25 kg on each side: five plates a side, exactly 182.5 kg. The warm-up table gives the empty bar for 10 reps, then 72.5, 110, 145 and 165 kg.

In pounds, 405 lb on a 45 lb bar is 360 lb of plates, 180 lb a side: 4 × 45 lb. That is 183.7 kg.

Now suppose you only have one pair each of 20, 10 and 5 kg plates and want 100 kg. The most these can make is 20 + 10 + 5 = 35 kg a side, 90 kg in all, so the tool shows 90 kg, 10 kg under. Add a 2.5 kg collar on each side and 100 kg works out as 20 + 15 + 2.5 kg a side, if you own a 15 kg plate.

## Checked with the tools

Every number above was run through `load()` and `warmups()` in `src/lib/everyday/barbell-plate-calculator.ts`, the same code the page uses: 182.5 kg gave 4 × 20 + 1 × 1.25 kg a side, 405 lb gave 4 × 45 lb, and the one-pair case stopped at 90 kg. The chart asks the same code how many plates one side needs for totals from 30 to 300 kg.

<!-- fig:plates -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With 25, 20, 15, 10, 5, 2.5 and 1.25 kg plates, 140 kg needs 3 plates a side; 300 kg needs 6 with plenty of plates and 7 with only 3 pairs each." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Plates on each side as the bar gets heavier</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Plates on each side as the bar gets heavier</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209.9" y2="209.9" style="stroke:var(--line)"/><text x="52" y="213.9" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="94.1" x2="94.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="94.1" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="184.5" x2="184.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="184.5" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="274.9" x2="274.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="274.9" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="365.3" x2="365.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="365.3" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="455.6" x2="455.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="455.6" y="269" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Total weight on a 20 kg bar (kg)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Plates per side</text><path d="M58 235.2L76.1 235.2L94.1 235.2L112.2 235.2L130.3 235.2L148.4 218.3L166.4 218.3L184.5 218.3L202.6 218.3L220.7 218.3L238.7 201.5L256.8 201.5L274.9 201.5L293 201.5L311 201.5L329.1 184.7L347.2 184.7L365.3 184.7L383.3 184.7L401.4 184.7L419.5 167.8L437.6 167.8L455.6 167.8L473.7 167.8L491.8 167.8L509.9 151L527.9 151L546 151" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 235.2L76.1 235.2L94.1 235.2L112.2 235.2L130.3 235.2L148.4 218.3L166.4 218.3L184.5 218.3L202.6 218.3L220.7 218.3L238.7 201.5L256.8 201.5L274.9 201.5L293 201.5L311 201.5L329.1 184.7L347.2 184.7L365.3 184.7L383.3 184.7L401.4 167.8L419.5 167.8L437.6 167.8L455.6 167.8L473.7 151L491.8 151L509.9 151L527.9 151L546 134.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Own plenty of each plate</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="272.8" y="40" style="fill:var(--muted)">Only 3 pairs of each</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From load() in the barbell plate calculator, targets 30 to 300 kg in steps of 10, 20 kg bar, plates 25, 20, 15, 10, 5, 2.5 and 1.25 kg. The line is not smooth because the tool uses the fewest plates that make the weight, and some weights need a small plate on top.</figcaption></figure>
<!-- /fig:plates -->

The line is jagged because the plate count depends on which plates fit, not just the weight. Owning only three pairs of each plate makes no difference up to about 170 kg, then the count creeps up by one plate a side near the top, where a rack short of big plates must use smaller ones. Real bars also have limited sleeve length, so very heavy loads need the biggest plates.

## Where it is used

- **Strength training.** Programmes give a percentage of your best lift; this turns it into plates.
- **Powerlifting and weightlifting meets.** Loaders follow a fixed colour scheme, and kilograms rule.
- **Home gyms.** With few plates, you find which targets you can reach and which one plate to buy next.
- **Physical therapy and rehab.** Small, even steps matter, so the smallest plate is the key.

## Common mistakes

- **Counting the bar twice.** If you type the total including the bar, the answer already subtracts it. Do not subtract it yourself.
- **Mixing kg and lb plates.** A 45 lb plate is about 20.4 kg, not 20. Pick one unit and stay with it.
- **Forgetting collars.** Heavy competition collars add 5 kg to the total. Spring clips add almost nothing.
- **Loading one side first and leaving it.** An uneven bar can tip off the rack. Load one plate at a time on alternate sides.

## Questions people ask

**Is a 20 kg plate the same as a 45 lb one?** No. 45 lb is 20.41 kg, so the totals drift apart at heavy loads.

**Why not use many small plates?** Big plates are faster to load, and a stack of small ones can be wider than the bar's sleeve.

**Does the bar always weigh what it says?** Often within a small tolerance. Competition bars are checked; gym bars are not. Check the official source if it matters.
