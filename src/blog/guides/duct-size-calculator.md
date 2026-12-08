---
title: "How to size ductwork: friction rate, air speed and equivalent diameter"
seoTitle: "How to size ductwork: friction rate and air speed"
seoDescription: "How duct size follows from airflow, friction rate and velocity, what the equal friction method means and how rectangular ducts compare with round."
summary: "How ducts are sized for airflow: the equal friction method, why air speed matters for noise, how to compare round and rectangular ducts, and a worked example."
tools: [duct-size-calculator, hvac-room-load, ac-size-calculator, bathroom-fan-cfm]
updated: 2026-12-08
sources:
  - "Round-duct friction dp = 0.109136 x CFM^1.9 / D^5.02 (in. w.g. per 100 ft; D in inches), the ASHRAE Fundamentals duct-friction equation for galvanised steel as widely printed; equivalent round De = 1.30 (a b)^0.625 / (a + b)^0.25 (Huebscher). Neither source was re-opened on 2026-12-08: check the official source (ASHRAE Handbook, ACCA Manual D)."
  - "The 600 fpm and 900 fpm comfort figures and 0.1 in. w.g. per 100 ft starting rate are rules of thumb, not code. Check local code and ask a pro."
---

Ducts that are too small are noisy and starve the rooms at the end of the line. Ducts that are too big cost more and waste space. Sizing sits between the two, and it starts from one number: how much air each run must carry. If you still need that number, [[hvac-room-load]] and [[ac-size-calculator]] help; the [[duct-size-calculator]] then turns it into a size, and [[bathroom-fan-cfm]] covers the small exhaust case.

## What it is

Air moving through a duct loses pressure to friction with the walls. Two things set the loss: how much air (in CFM) and how big the duct is. For a smooth round steel duct, the loss per 100 ft is about

dp = 0.109136 x CFM^1.9 / D^5.02

where D is the diameter in inches and dp is in inches of water gauge. The 5.02 power is the key: a bigger duct cuts friction very fast. A small increase in diameter makes a large difference.

The **equal friction method** picks one friction rate for the whole system (often 0.08 to 0.1 in. w.g. per 100 ft in homes) and sizes every run to it. Big ducts then carry big flows, small ducts small flows, and no run is starved. The **velocity method** instead limits the air speed: quiet home branches are kept to roughly 600 fpm, mains a little faster.

Rectangular ducts are common because they fit between joists. A rectangle a x b carries the same air as a round duct of the equivalent diameter De = 1.30 (a b)^0.625 / (a + b)^0.25 (Huebscher). A square of the same area has more wall, so it needs more area than the round to match.

## How to use it

1. Get the airflow for the run, in CFM or L/s.
2. Pick the friction rate or the speed.
3. Read the round diameter, and round up to the next standard size.
4. Check the speed in that size. Over about 900 fpm in a home usually means noise.
5. For a rectangular duct, pick the height your framing allows and read the width.

## A worked example

A branch must carry 400 CFM at 0.1 in. w.g. per 100 ft. The diameter is (0.109136 x 400^1.9 / 0.1)^(1/5.02) = 9.83 in, so use a 10 in duct, where the air moves at 733 fpm. In an 8 in tall rectangular duct the same air needs about 10.5 in width: an 8 x 11 in duct, running at 655 fpm.

## Checked with the tools

The diameters come from `diameterFromFriction()` in `src/lib/everyday/duct-size-calculator.ts`, the code behind the tool. The chart shows the round size needed as airflow grows, at three friction rates. A lower friction rate (0.06) adds only about an inch of diameter but keeps the air slower and quieter.

<!-- fig:diameter -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 400 CFM the round duct is 10.88 in at 0.06, 9.83 in at 0.10 and 9.06 in at 0.15 in. w.g. per 100 ft." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Round duct needed as airflow grows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Round duct needed as airflow grows</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.9" y2="195.9" style="stroke:var(--line)"/><text x="52" y="199.9" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="139.8" y2="139.8" style="stroke:var(--line)"/><text x="52" y="143.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Airflow (CFM)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Round diameter (in)</text><path d="M82.4 196.5L106.8 179.7L155.6 158.1L204.4 142.5L253.2 129.9L302 119.1L350.8 109.7L448.4 93.3L546 79.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M82.4 201.8L106.8 186.8L155.6 167.2L204.4 153.1L253.2 141.7L302 132L350.8 123.4L448.4 108.7L546 96" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M82.4 205.7L106.8 191.8L155.6 173.8L204.4 160.8L253.2 150.3L302 141.3L350.8 133.4L448.4 119.8L546 108.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">0.06 in. w.g. / 100 ft</text><line x1="242.4" x2="254.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="258.4" y="40" style="fill:var(--muted)">0.10</text><line x1="297.2" x2="309.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="313.2" y="40" style="fill:var(--muted)">0.15</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From diameterFromFriction() in the duct size calculator, for three friction rates (inches of water per 100 ft). The curve flattens: going from 100 to 1000 CFM, ten times the air, needs only about 2.4 times the diameter at 0.10 (5.81 in to 13.9 in).</figcaption></figure>
<!-- /fig:diameter -->

## Where it is used

- **Home heating and cooling branches.** Each room's supply is sized from its CFM.
- **Range hood and exhaust ducting.** The same equation sizes the duct for a hood or dryer.
- **Workshops and dust collection.** Different rules apply for dust: ask the collector's maker.
- **Replacing a duct section.** Match a rectangle to a round using the equivalent diameter.

## Common mistakes

- **Matching area, not equivalent diameter.** A rectangle with the same area as a round duct carries less air.
- **Very flat ducts.** Keep the shape under about 4:1; very flat ducts lose more.
- **Ignoring fittings.** Elbows, dampers and filters add pressure that this simple calculation leaves out.
- **Using flex duct as if it were smooth.** It has several times the friction, especially when kinked or stretched loosely.
- **Treating one friction rate as universal.** Your furnace or air handler's fan is rated for a given pressure: a design (such as ACCA Manual D) must fit it.

## Questions people ask

**What friction rate should I use?** 0.1 in. w.g. per 100 ft is a common starting point, and lower is quieter. Your equipment's fan data sets the real limit.

**Is a bigger duct always better?** For noise and flow, yes, up to cost and space. Very low air speeds can also let a branch run poorly balanced.

**Can I use this for a whole house?** It is a first pass for single runs. Check local code and ask a pro for the whole design.
