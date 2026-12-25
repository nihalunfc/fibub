---
title: "Why mixed units break formulas, and how a dimension check catches it"
seoTitle: "Why mixed units break formulas: dimension checks explained"
summary: "How converting every value to SI base units, checking that both sides of an equation have the same dimensions and solving numerically stops unit mistakes."
tools: [unit-safe-formula-sheet, dimensional-analysis, unit-converter, physical-constants]
updated: 2026-12-06
sources:
  - "Units are read and converted with fibub's own unit converter code (SI base units and standard conversion factors, see the unit converter page); dimensions are checked with the dimensional analysis code. Dimension rules: BIPM, The International System of Units (SI Brochure, 9th edition), quantities and base dimensions (checked 2026-12-05)."
  - "Solving uses a numeric root search on the two sides in SI units, so any formula with a real answer can be solved for any variable, not only the left-hand one."
---

Many wrong answers in science homework and lab reports are not wrong maths but wrong units: kilometres where the formula wanted metres, Celsius instead of kelvin, or a mass where a force belonged. This guide explains the two habits that prevent those mistakes, converting everything to one system of units and checking that both sides of an equation have the same dimensions, and how the Unit-safe formula sheet does both for you. For a single conversion, use the [[unit-converter]]; to see why units must balance, read through [[dimensional-analysis]]; and for standard values such as the gas constant, look them up in [[physical-constants]].

## What it is

**SI base units.** The International System of Units builds every unit from seven base units, including the metre (m), kilogram (kg), second (s), kelvin (K) and mole (mol). A newton is kg m s⁻² and a joule kg m² s⁻². Once every value is in these, any formula works with plain numbers.

**Dimensions.** The **dimension** of a quantity is the list of powers of the base units in it: speed is length ÷ time, force is mass × length ÷ time². An equation can only be true if both sides have the same dimensions. You can add metres to metres, but adding metres to seconds is meaningless. It catches a wrong unit before any number is believed.

**Absolute temperature.** Gas laws and radiation formulas need temperature measured from absolute zero, in kelvin. The formula sheet treats °C or °F written alone as absolute temperatures and converts them, so a gas law answer comes back correct even if you ask for it in °C.

**Solving for any variable.** Rather than rearranging by hand, the sheet works out "left side minus right side" for trial values of the unknown, looks for where it changes sign, and narrows that down. This finds every real answer, so a formula with a squared unknown gives both.

## How to use it

1. Under **Your formulas**, type one formula per line, such as `p * V = n * R * T`. Use `*` for times and `^` for powers; `sqrt()`, `sin()`, `ln()` and `pi` work.
2. Under **Values and units**, give each variable a number and a unit: `101.325` and `kPa`.
3. Leave the value empty for the one you want, and type the unit you want it in.
4. Read the answer and the working: each value in SI, the units check, and the solved value.
5. Use **Solve for** on a card to pick a different unknown, or fill every value to check that the two sides agree.
6. **Save the sheet (JSON)** keeps your formulas as a file; **Open a saved sheet** brings them back.

## A worked example

**A gas law in Celsius.** One mole of gas fills 22.4 L at 101.325 kPa. What temperature is it? With `p * V = n * R * T`, p = 101.325 kPa, V = 22.4 L, n = 1 mol, R = 8.314 J/(mol*K) and T left empty in degC, the sheet converts p to 101,325 Pa and V to 0.0224 m³, checks that both sides are kg m² s⁻² (joules), solves T = **272.995 K**, and shows **−0.155 °C**. Typed straight into the formula, 0 °C would have given a nonsense answer.

**A pendulum.** For a pendulum that swings once every 2 s, `Tp = 2 * pi * sqrt(L / g)` with Tp = 2 s, g = 9.81 m/s^2 and L left empty in cm gives **L = 99.40 cm**, without rearranging the formula.

**A squared unknown.** How long does a cyclist take to cover 100 m starting at 5 m/s and speeding up at 2 m/s²? `d = v*t + a*t^2/2` gives **t = 7.81 s**, and lists the other answer, −12.81 s, which has no physical meaning here.

**A unit slip.** In `P = F / A`, typing the force as 500 kg instead of 500 N stops the sheet with "The two sides do not have the same units: left is kg m⁻¹ s⁻², right is kg m⁻²". With 500 N on 25 cm² it gives **29.01 psi** (200,000 Pa).

## Checked with the tools

All four examples were run through the sheet's own `solve()` in `src/lib/sci/unit-safe-formula-sheet.ts` in Node, and gave the values above. The chart shows how the cyclist example is solved: it draws left side minus right side, built with the same `parse()` and `compile()` the sheet uses, and marks the two points that `roots()` found.

<!-- fig:roots -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The difference crosses zero at t = -12.81 s and t = 7.81 s; the sheet shows the positive one and lists the other." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Solving d = v·t + a·t²/2 for t</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Solving d = v·t + a·t²/2 for t</text><line x1="58" x2="546" y1="252.7" y2="252.7" style="stroke:var(--line)"/><text x="52" y="256.7" text-anchor="end" style="fill:var(--muted)">-100</text><line x1="58" x2="546" y1="204.4" y2="204.4" style="stroke:var(--line)"/><text x="52" y="208.4" text-anchor="end" style="fill:var(--muted)">-50</text><line x1="58" x2="546" y1="156.2" y2="156.2" style="stroke:var(--line)"/><text x="52" y="160.2" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="107.9" y2="107.9" style="stroke:var(--line)"/><text x="52" y="111.9" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="59.7" y2="59.7" style="stroke:var(--line)"/><text x="52" y="63.7" text-anchor="end" style="fill:var(--muted)">100</text><line x1="91.7" x2="91.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="91.7" y="289" text-anchor="middle" style="fill:var(--muted)">-15</text><line x1="175.8" x2="175.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="175.8" y="289" text-anchor="middle" style="fill:var(--muted)">-10</text><line x1="259.9" x2="259.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="259.9" y="289" text-anchor="middle" style="fill:var(--muted)">-5</text><line x1="344.1" x2="344.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="344.1" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="428.2" x2="428.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="428.2" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="512.3" x2="512.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="512.3" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">t (s)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Left side − right side (m)</text><line x1="58" x2="546" y1="156.2" y2="156.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="128.5" x2="128.5" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="124.5" y="62" text-anchor="end" style="fill:var(--muted)">t = -12.81 s</text><line x1="475.5" x2="475.5" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="479.5" y="62" text-anchor="start" style="fill:var(--muted)">t = 7.81 s</text><path d="M58 256.6L62.2 249.6L66.4 242.8L70.6 236.1L74.8 229.5L79 223.1L83.2 216.7L87.4 210.5L91.7 204.4L95.9 198.5L100.1 192.6L104.3 186.9L108.5 181.3L112.7 175.8L116.9 170.4L121.1 165.2L125.3 160L129.5 155L133.7 150.1L137.9 145.4L142.1 140.7L146.3 136.2L150.6 131.8L154.8 127.5L159 123.4L163.2 119.3L167.4 115.4L171.6 111.6L175.8 107.9L180 104.4L184.2 100.9L188.4 97.6L192.6 94.4L196.8 91.3L201 88.4L205.2 85.5L209.4 82.8L213.7 80.2L217.9 77.8L222.1 75.4L226.3 73.2L230.5 71.1L234.7 69.1L238.9 67.2L243.1 65.4L247.3 63.8L251.5 62.3L255.7 60.9L259.9 59.7L264.1 58.5L268.3 57.5L272.6 56.6L276.8 55.8L281 55.1L285.2 54.6L289.4 54.2L293.6 53.9L297.8 53.7L302 53.6L306.2 53.7L310.4 53.9L314.6 54.2L318.8 54.6L323 55.1L327.2 55.8L331.4 56.6L335.7 57.5L339.9 58.5L344.1 59.7L348.3 60.9L352.5 62.3L356.7 63.8L360.9 65.4L365.1 67.2L369.3 69.1L373.5 71.1L377.7 73.2L381.9 75.4L386.1 77.8L390.3 80.2L394.6 82.8L398.8 85.5L403 88.4L407.2 91.3L411.4 94.4L415.6 97.6L419.8 100.9L424 104.4L428.2 107.9L432.4 111.6L436.6 115.4L440.8 119.3L445 123.4L449.2 127.5L453.4 131.8L457.7 136.2L461.9 140.7L466.1 145.4L470.3 150.1L474.5 155L478.7 160L482.9 165.2L487.1 170.4L491.3 175.8L495.5 181.3L499.7 186.9L503.9 192.6L508.1 198.5L512.3 204.4L516.6 210.5L520.8 216.7L525 223.1L529.2 229.5L533.4 236.1L537.6 242.8L541.8 249.6L546 256.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="128.5" cy="156.2" r="4.5" style="fill:var(--ink);opacity:1"/><circle cx="475.5" cy="156.2" r="4.5" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">d − (v·t + a·t²/2)</text><circle cx="218.6" cy="36" r="4" style="fill:var(--ink)"/><text x="229.6" y="40" style="fill:var(--muted)">Answers found</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. With d = 100 m, v = 5 m/s and a = 2 m/s², the sheet's root search (roots()) scans left side minus right side for a change of sign and narrows it down. It finds t = 7.808 s and t = -12.808 s; solve() shows the positive answer first. Worked out with the tool's own code.</figcaption></figure>
<!-- /fig:roots -->

The curve crosses zero twice, so there are two answers. The sheet shows the positive one first because, for times and lengths, that is almost always the one you want.

## Where it is used

- **Physics and chemistry coursework.** One sheet of formulas for a topic, reused for every question.
- **Lab reports.** Values typed straight from the instrument in its own units, with the conversions shown.
- **Engineering estimates.** Mixed imperial and metric supplier data, checked in one place.

## Common mistakes

- **Typing a unit the converter does not know.** Use standard symbols such as `m/s^2`, `kg*m/s`, `degC`.
- **Forgetting a unit on a constant.** g needs m/s^2 and R needs J/(mol*K); without them the check cannot balance.
- **Typing a temperature change in degC.** Written alone, degC is read as a temperature, so ΔT = 10 degC becomes 283.15 K. Type a change in K: a 10 °C rise is 10 K.
- **Leaving two values empty.** The sheet can solve for one unknown at a time; it tells you which are missing.

## Questions people ask

**Does a balanced units check mean the formula is right?** No. It catches many mistakes, but a missing factor such as ½ or 2π has no units, so it passes.

**Why not just rearrange the formula?** You can, but numeric solving avoids algebra slips and handles formulas that cannot be rearranged neatly.

**Can I mix imperial and metric?** Yes. Each value is converted on its own, so 100 ft at 3 m/s gives 10.16 s.
