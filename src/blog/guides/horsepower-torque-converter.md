---
title: "Horsepower vs torque: what the numbers mean and why rpm matters"
seoTitle: "Horsepower vs torque: what the numbers mean and why rpm"
summary: "Why horsepower and torque are linked by rpm, what the 5252 crossover means, and why wheel power is lower than engine power. Plain English, with a chart."
tools: [horsepower-torque-converter, quarter-mile-calculator, engine-cc, unit-converter]
updated: 2026-12-08
sources:
  - "hp = torque (lb-ft) x rpm / 5252; 1 hp (mechanical) = 745.6999 W, 1 PS = 735.49875 W, 1 lb-ft = 1.3558179 Nm. Standard arithmetic, no outside rates."
  - "Drivetrain loss of about 12% (manual), 17% (automatic) and 22% (all-wheel drive) is a common rule of thumb, not a measured value and not re-opened for this page. A dynamometer gives the real number."
---

Car adverts quote two numbers that seem to fight each other: horsepower and torque. They are not rivals. They are two views of the same engine, and rpm joins them. If you want to do the sums, the [[horsepower-torque-converter]] converts both ways. Once you know the power, [[quarter-mile-calculator]] estimates what it means in a straight line, and [[engine-cc]] gives the engine size, and [[unit-converter]] handles everything else.

## What it is

Torque is a twisting force at the crankshaft, in pound-feet (lb-ft) or newton metres (Nm). It tells you how hard the engine can push at one instant. Power is how quickly that pushing gets done, so it also depends on how fast the shaft spins. A diesel at 1,500 rpm and a petrol sports engine at 7,000 rpm can have the same torque and very different power.

The link is hp = lb-ft x rpm / 5252. The number 5252 comes from the definition of horsepower (33,000 foot-pounds per minute) divided by 2 pi. At 5,252 rpm the two figures are equal, which is why every chart that plots both in the usual units crosses there. Below 5,252 rpm the torque number is bigger than the hp number; above it, smaller.

There are also several kinds of horsepower. Mechanical hp, used in the US and UK, is 745.7 W. PS, CV and the metric hp on Indian and European sheets are 735.5 W, about 1.4% smaller. kW is the plain SI unit.

## How to use it

1. Pick whether you know the power or the torque, and the unit.
2. Enter the rpm where the figure is made.
3. Read the other quantity and the unit conversions.
4. If the number came from a dyno at the wheels, say so and pick a loss.

## A worked example

300 hp at 5,252 rpm is 300 lb-ft, which is 406.7 Nm or 223.7 kW. A 400 Nm engine at 4,000 rpm makes 295.0 lb-ft and 224.7 hp. A car quoted at 300 hp with an automatic gearbox loses about 17% before the wheels, so you would expect near 249 hp on a wheel dyno.

## Checked with the tools

The chart uses the tool's own function. It shows the torque an engine needs at each rpm to make 300 hp. At 3,000 rpm that is 525 lb-ft, at 5,252 it is 300, and at 7,000 only 225. This is why high-revving engines can make big power from modest torque, and why a diesel with huge low-rpm torque often feels strong but has lower peak power.

<!-- fig:curve -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="To make 300 hp an engine needs 525 lb-ft at 3,000 rpm, 300 lb-ft at 5,252 rpm and 225 lb-ft at 7,000 rpm." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Torque needed for a fixed power</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Torque needed for a fixed power</text><line x1="58" x2="546" y1="223.2" y2="223.2" style="stroke:var(--line)"/><text x="52" y="227.2" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="168.3" y2="168.3" style="stroke:var(--line)"/><text x="52" y="172.3" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="58.5" y2="58.5" style="stroke:var(--line)"/><text x="52" y="62.5" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">3e+3</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">4e+3</text><line x1="322.5" x2="322.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="322.5" y="289" text-anchor="middle" style="fill:var(--muted)">5.25e+3</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">7e+3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Engine speed (rpm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Torque (lb-ft)</text><path d="M58 61.9L139.3 134L220.7 170L302 191.6L322.5 195.8L383.3 206L464.7 216.3L546 224.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 134L139.3 182L220.7 206L302 220.5L322.5 223.2L383.3 230.1L464.7 236.9L546 242.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 206L139.3 230.1L220.7 242.1L302 249.3L322.5 250.7L383.3 254.1L464.7 257.5L546 260.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">300 hp</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="143.2" y="40" style="fill:var(--muted)">200 hp</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="212.4" y="40" style="fill:var(--muted)">100 hp</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Made with torqueFromHp() in src/lib/everyday/horsepower-torque-converter.ts. The lines cross hp = lb-ft at 5,252 rpm.</figcaption></figure>
<!-- /fig:curve -->

The curve is a hyperbola: double the rpm and the torque needed for the same power halves. Real engines make less torque at the very low and very high ends, so their power curve rises and then falls.

## What the numbers do not say

Peak power and peak torque happen at different rpm. A figure like "300 hp at 6,000 rpm and 280 lb-ft at 4,000 rpm" is two points on two curves. What you feel in the car is the whole curve, the gearing and the weight. Gears multiply torque at the wheels, which is why a small engine with low gears can still pull hard.

## Where it is used

- **Reading spec sheets** from different countries, with hp, PS, kW, lb-ft and Nm side by side.
- **Checking a claim.** A car cannot make 500 lb-ft at 7,000 rpm with 300 hp.
- **Tuning and dyno work**, comparing wheel and crank figures.
- **Motorbike and truck sheets**, which often quote Nm and kW.

## Common mistakes

- **Mixing rpm.** Torque at 3,000 rpm and power at 6,000 rpm do not convert into each other.
- **Treating PS and hp as identical.** The gap is small but real.
- **Comparing a crank figure with a wheel figure.**
- **Using a loss percent as if it were measured.** It is a rule of thumb.

## Questions people ask

**Which matters more?** For acceleration, both together with gearing and weight. Neither number alone tells you.

**Why do electric cars feel quick?** Motors make full torque from zero rpm.

**Is a high torque number always good for towing?** Low-rpm torque helps, along with gearing and cooling.

This is general information. Check the official source for your vehicle's rated figures.
