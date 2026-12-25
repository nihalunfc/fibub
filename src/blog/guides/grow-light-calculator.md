---
title: "What is DLI, and how much light do indoor plants need each day?"
seoTitle: "What is DLI? Daily light for indoor plants explained"
summary: "Why plants count light over a whole day, how PPFD, hours and DLI fit together, why lux is only a rough guide, and how much light salad and tomatoes want."
tools: [grow-light-calculator, hydroponic-nutrient-calculator, plant-watering-schedule, electricity-cost]
updated: 2026-12-08
sources:
  - "DLI = PPFD x hours x 3,600 / 1,000,000 and target DLI ranges by crop: Virginia Tech Extension SPES-720 (Table 3), checked 2026-12-08."
  - "Lux to PPFD factors for sunlight (0.0185), HPS (0.0122), metal halide (0.0141) and ceramic metal halide (0.0170): Apogee Instruments table, as reprinted in Hydrofarm's PPF conversion tables, checked 2026-12-08. Cool white fluorescent 0.0135 worked out from the foot-candle factors in the same table and in SPES-720."
  - "White LED factor (0.015) and houseplant ranges are fibub's estimates, not from an opened source. Check the official source for your light."
---

A seedling on a windowsill that stretches thin and pale, and basil under a lamp that never bushes out, usually have the same problem: not enough light over the day. This guide explains the one number growers use to judge that, the daily light integral, and how to get it from a light reading. To do the sums for your own lamp, use the [[grow-light-calculator]]; to feed plants in water, the [[hydroponic-nutrient-calculator]]; and to keep watering on track, the [[plant-watering-schedule]].

## What it is

Plants grow from photons. They use the light between 400 and 700 nanometres, called PAR (photosynthetically active radiation). A PAR meter counts how many of those photons land on a square metre each second. That is the PPFD (photosynthetic photon flux density), in micromoles per square metre per second (µmol/m²/s).

PPFD is a snapshot. What matters to the plant is the total over the day, the DLI (daily light integral), in moles per square metre per day:

DLI = PPFD × hours × 3,600 ÷ 1,000,000

Here 3,600 turns hours into seconds and 1,000,000 turns micromoles into moles. A light that gives 300 µmol/m²/s for 12 hours delivers 300 × 12 × 3,600 ÷ 1,000,000 = 13 mol/m²/day.

Because DLI is brightness × time, you can trade one for the other: a dimmer light for longer, or a brighter one for less time. That is the whole trick behind planning a grow light.

Most people do not own a PAR meter, so they measure lux with a cheap meter or a phone app. Lux counts light weighted for the human eye, which is most sensitive to green. Plants use red and blue light that the eye barely counts, so the step from lux to PPFD depends on the lamp's colour. Published factors include 0.0185 for sunlight, 0.0122 for high-pressure sodium and 0.0141 for metal halide (Apogee Instruments). White LEDs vary with their colour temperature; the tool's 0.015 is an estimate you can change.

## How to use it

1. Hang or set the light where it will be, and measure at the top of the leaves, not at the lamp.
2. Note the reading and its unit: PPFD from a PAR meter or the maker's chart, or lux or foot-candles from a light meter.
3. Pick the kind of light, so lux or foot-candles turn into PPFD with the right factor.
4. Type the hours the light is on, then pick your plant to fill in its target DLI.
5. Read whether you are short or over, and the hours (or the brightness) that would hit the target.
6. Add the lamp's watts and your electricity price to see the running cost.

## A worked example

A small tent of lettuce under a white LED reads 15,000 lux at the leaves. At 0.015, that is 15,000 × 0.015 = 225 µmol/m²/s. With the light on 16 hours a day, DLI = 225 × 16 × 3,600 ÷ 1,000,000 = 12.96 mol/m²/day. Lettuce likes 12 to 17, so this is at the low end. To reach the middle of the range (14.5), the light would need 14.5 × 1,000,000 ÷ (225 × 3,600) = 17.9 hours a day, or you could lower the lamp until the reading rises.

Tomatoes want far more. Under 400 µmol/m²/s for 12 hours they get 400 × 12 × 3,600 ÷ 1,000,000 = 17.28, short of their 20 to 30 range. Hitting 25 at that brightness takes 17.36 hours a day.

## Checked with the tools

Every number above was run through the calculator's own code in `src/lib/everyday/grow-light-calculator.ts` in Node: `toPpfd(15000, 'lux', 0.015)` gave 225, `dli(225, 16)` gave 12.96, `hoursFor(14.5, 225)` gave 17.90, `dli(400, 12)` gave 17.28 and `hoursFor(25, 400)` gave 17.36. The tool's own test checks its page example (20,000 lux to 300 µmol, DLI 15.1).

The chart uses `dli()` for 0 to 24 hours at four brightnesses. Where a line crosses the lettuce band tells you how many hours that brightness needs.

<!-- fig:dli -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="DLI rises in a straight line with hours. Lettuce (12 to 17 mol) needs about 17 to 24 hours at 200 µmol, 11 to 16 hours at 300 and 8 to 12 hours at 400; 100 µmol never gets there." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Daily light from hours on, at four brightnesses</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Daily light from hours on, at four brightnesses</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="208.6" y2="208.6" style="stroke:var(--line)"/><text x="52" y="212.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="145.1" y2="145.1" style="stroke:var(--line)"/><text x="52" y="149.1" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="81.7" y2="81.7" style="stroke:var(--line)"/><text x="52" y="85.7" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Hours on a day</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">DLI (mol/m²/day)</text><line x1="58" x2="546" y1="195.9" y2="195.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="190.9" text-anchor="end" style="fill:var(--muted)">lettuce 12</text><line x1="58" x2="546" y1="164.2" y2="164.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="159.2" text-anchor="end" style="fill:var(--muted)">lettuce 17</text><path d="M58 272L78.3 269.7L98.7 267.4L119 265.1L139.3 262.9L159.7 260.6L180 258.3L200.3 256L220.7 253.7L241 251.4L261.3 249.2L281.7 246.9L302 244.6L322.3 242.3L342.7 240L363 237.7L383.3 235.5L403.7 233.2L424 230.9L444.3 228.6L464.7 226.3L485 224L505.3 221.8L525.7 219.5L546 217.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L78.3 267.4L98.7 262.9L119 258.3L139.3 253.7L159.7 249.2L180 244.6L200.3 240L220.7 235.5L241 230.9L261.3 226.3L281.7 221.8L302 217.2L322.3 212.6L342.7 208.1L363 203.5L383.3 198.9L403.7 194.4L424 189.8L444.3 185.2L464.7 180.7L485 176.1L505.3 171.5L525.7 167L546 162.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L78.3 265.1L98.7 258.3L119 251.4L139.3 244.6L159.7 237.7L180 230.9L200.3 224L220.7 217.2L241 210.3L261.3 203.5L281.7 196.6L302 189.8L322.3 182.9L342.7 176.1L363 169.2L383.3 162.4L403.7 155.5L424 148.7L444.3 141.8L464.7 135L485 128.1L505.3 121.3L525.7 114.4L546 107.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L78.3 262.9L98.7 253.7L119 244.6L139.3 235.5L159.7 226.3L180 217.2L200.3 208.1L220.7 198.9L241 189.8L261.3 180.7L281.7 171.5L302 162.4L322.3 153.3L342.7 144.1L363 135L383.3 125.9L403.7 116.7L424 107.6L444.3 98.5L464.7 89.3L485 80.2L505.3 71.1L525.7 61.9L546 52.8" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">100 µmol</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">200 µmol</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="241.2" y="40" style="fill:var(--muted)">300 µmol</text><line x1="308.8" x2="320.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="324.8" y="40" style="fill:var(--muted)">400 µmol</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>DLI from dli() in src/lib/everyday/grow-light-calculator.ts for 0 to 24 hours at 100, 200, 300 and 400 µmol/m²/s. The dashed lines are the lettuce range from Virginia Tech SPES-720.</figcaption></figure>
<!-- /fig:dli -->

## Where it is used

- **Indoor herb and salad gardens**: choosing the hours on a timer so basil and lettuce grow full, not leggy.
- **Seed starting**: seedlings need a modest DLI (about 5 to 10) but stretch badly with less.
- **Greenhouses in winter**: growers add light when the sun's DLI drops in short, cloudy days.
- **Houseplants**: moving a plant nearer a window, or adding a small lamp, when it stops growing.
- **Running costs**: trading a brighter lamp for fewer hours changes the electricity bill, which the [[electricity-cost]] tool can check.

## Common mistakes

- **Measuring at the lamp.** Light spreads out fast; read at the leaves, and at the edges of the tray as well as the middle.
- **Trusting lux too much.** Lux to PPFD is a rough conversion. Use it for comparisons, and a PAR meter or the maker's PPFD map when it matters.
- **Running the light 24 hours.** Many plants need a dark period, and some flower only with the right day length.
- **Going too bright.** More than the range can bleach leaves and only costs money.

## Questions people ask

**How much DLI does a window give?** It changes hugely with season, direction and glass. A bright south window in summer can be generous; the same spot in winter may give only a few mol.

**Do I need red and blue "blurple" lights?** No. White LEDs grow plants well and are easier to look at; what counts is the PPFD they deliver.

**Is a higher wattage always more light?** Not always. Efficiency varies, so compare the PPFD at the canopy, not the watts.
