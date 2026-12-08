---
title: "Why fabric width changes how much cloth you need to buy"
seoTitle: "Fabric width, pattern repeat and shrinkage: how they change yardage"
summary: "How pieces pack across the roll in rows, why a wider roll sometimes saves nothing, and how pattern repeat, seams and shrinkage add to the length to buy."
tools: [fabric-calculator, unit-converter, measure-and-mark, quilt-calculator]
updated: 2026-12-06
sources:
  - "fibub's own arithmetic. Pieces are laid in rows across the fabric width, tallest first (simple shelf packing, not an optimal cutting plan). With a pattern repeat every row starts on a repeat. Shrinkage: usable width = width × (1 - s) and length to buy = length ÷ (1 - s)."
  - "1 yard = 91.44 cm = 36 in (international yard, 1959). Shops usually cut to 1/8 yd or 0.1 m, so the answer is rounded up to those. Check your pattern's own fabric chart."
---

Buying fabric is a puzzle with one awkward twist: you buy length, but the roll comes in a fixed width. A cushion panel that is 50 cm across uses a very different amount of cloth on a 90 cm roll than on a 112 cm one. This guide explains how pieces sit across the width, why some extra width buys you nothing, and how repeats, seams and washing change the answer. It suits anyone sewing curtains, bags, cushions or a tablecloth. To convert between metres and yards, use the [[unit-converter]]; the [[measure-and-mark]] tool helps with measuring; and for patchwork bedding go to the [[quilt-calculator]].

## What it is

Think of the fabric as a long strip of fixed width. You cut your pieces from it in **rows** across the width. The length you buy is the total height of the rows.

1. **Each piece** gets its seam allowance added on all four edges. A 1.5 cm allowance makes a piece 3 cm bigger each way.
2. **Pieces go into rows**, tallest first. A piece joins the first row with room left; otherwise it starts a new row.
3. **A row is as tall as its tallest piece.**
4. **A pattern repeat** makes each row start on a repeat, so every row height is rounded up to a whole repeat.
5. **Shrinkage** (if you wash first) cuts the usable width to width × (1 − s) and increases the length to buy to length ÷ (1 − s).
6. **Spare** is a percentage on top for mistakes, and the final length is rounded up to a whole repeat.

Shops cut to 1/8 of a yard or 0.1 m, so the answer is rounded up to those. This packing method is simple and safe, though not always the tightest possible cut.

## How to use it

1. Pick centimetres or inches.
2. For each piece, type the side across the fabric, the side along it and how many you need. Add another line for each different size.
3. Type the fabric width from the label.
4. Add seam allowance, pattern repeat, shrinkage and spare if they apply.
5. Tick "pieces may be turned" only for plain fabric with no stripes, nap or direction.
6. Read the amount to buy in metres and yards, and the picture of the rows.

## A worked example

Four cushion panels, each 50 cm across and 60 cm along, on fabric 112 cm wide.

- Two panels fit side by side (100 cm of 112), so there are two rows of 60 cm: **120 cm**. That is 1.2 m, or 1.31 yd, which a shop rounds to **1 3/8 yd**.
- With a **32 cm pattern repeat**, each 60 cm row rounds up to 64 cm, so you need **128 cm**.
- With **5% shrinkage**, the length becomes 120 ÷ 0.95 = **126.3 cm**.
- With a **1.5 cm seam allowance**, each piece is 53 × 63 cm. Two across need 106 cm, which still fits in 112 cm, so the length is 126 cm.

## Checked with the tools

All these numbers were run through the tool's own code (`src/lib/everyday/fabric-calculator.ts`, `fabricLength()`, `yardsRounded()` and `eighths()`) in Node. Then the same four panels were priced on rolls from 55 cm to 220 cm wide.

<!-- fig:width -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Length of fabric to buy as the roll gets wider: it drops only when a whole extra panel fits across: from 240 cm of fabric to 120 cm at 100 cm wide, and to 60 cm at 200 cm wide." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Length to buy for four 50 x 60 cm panels</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Length to buy for four 50 x 60 cm panels</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="186.6" y2="186.6" style="stroke:var(--line)"/><text x="52" y="190.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="101.2" y2="101.2" style="stroke:var(--line)"/><text x="52" y="105.2" text-anchor="end" style="fill:var(--muted)">200</text><line x1="72.8" x2="72.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="72.8" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="191.1" x2="191.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="191.1" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="250.2" x2="250.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="250.2" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="339" x2="339" y1="272" y2="276" style="stroke:var(--muted)"/><text x="339" y="289" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="486.8" x2="486.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="486.8" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Fabric width on the roll (cm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Length to buy (cm)</text><path d="M58 67.1L61 67.1L63.9 67.1L66.9 67.1L69.8 67.1L72.8 67.1L75.7 67.1L78.7 67.1L81.7 67.1L84.6 67.1L87.6 67.1L90.5 67.1L93.5 67.1L96.4 67.1L99.4 67.1L102.4 67.1L105.3 67.1L108.3 67.1L111.2 67.1L114.2 67.1L117.2 67.1L120.1 67.1L123.1 67.1L126 67.1L129 67.1L131.9 67.1L134.9 67.1L137.9 67.1L140.8 67.1L143.8 67.1L146.7 67.1L149.7 67.1L152.6 67.1L155.6 67.1L158.6 67.1L161.5 67.1L164.5 67.1L167.4 67.1L170.4 67.1L173.3 67.1L176.3 67.1L179.3 67.1L182.2 67.1L185.2 67.1L188.1 67.1L191.1 169.5L194 169.5L197 169.5L200 169.5L202.9 169.5L205.9 169.5L208.8 169.5L211.8 169.5L214.8 169.5L217.7 169.5L220.7 169.5L223.6 169.5L226.6 169.5L229.5 169.5L232.5 169.5L235.5 169.5L238.4 169.5L241.4 169.5L244.3 169.5L247.3 169.5L250.2 169.5L253.2 169.5L256.2 169.5L259.1 169.5L262.1 169.5L265 169.5L268 169.5L270.9 169.5L273.9 169.5L276.9 169.5L279.8 169.5L282.8 169.5L285.7 169.5L288.7 169.5L291.6 169.5L294.6 169.5L297.6 169.5L300.5 169.5L303.5 169.5L306.4 169.5L309.4 169.5L312.4 169.5L315.3 169.5L318.3 169.5L321.2 169.5L324.2 169.5L327.1 169.5L330.1 169.5L333.1 169.5L336 169.5L339 169.5L341.9 169.5L344.9 169.5L347.8 169.5L350.8 169.5L353.8 169.5L356.7 169.5L359.7 169.5L362.6 169.5L365.6 169.5L368.5 169.5L371.5 169.5L374.5 169.5L377.4 169.5L380.4 169.5L383.3 169.5L386.3 169.5L389.2 169.5L392.2 169.5L395.2 169.5L398.1 169.5L401.1 169.5L404 169.5L407 169.5L410 169.5L412.9 169.5L415.9 169.5L418.8 169.5L421.8 169.5L424.7 169.5L427.7 169.5L430.7 169.5L433.6 169.5L436.6 169.5L439.5 169.5L442.5 169.5L445.4 169.5L448.4 169.5L451.4 169.5L454.3 169.5L457.3 169.5L460.2 169.5L463.2 169.5L466.1 169.5L469.1 169.5L472.1 169.5L475 169.5L478 169.5L480.9 169.5L483.9 169.5L486.8 220.8L489.8 220.8L492.8 220.8L495.7 220.8L498.7 220.8L501.6 220.8L504.6 220.8L507.6 220.8L510.5 220.8L513.5 220.8L516.4 220.8L519.4 220.8L522.3 220.8L525.3 220.8L528.3 220.8L531.2 220.8L534.2 220.8L537.1 220.8L540.1 220.8L543 220.8L546 220.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 53.4L61 53.4L63.9 53.4L66.9 53.4L69.8 53.4L72.8 53.4L75.7 53.4L78.7 53.4L81.7 53.4L84.6 53.4L87.6 53.4L90.5 53.4L93.5 53.4L96.4 53.4L99.4 53.4L102.4 53.4L105.3 53.4L108.3 53.4L111.2 53.4L114.2 53.4L117.2 53.4L120.1 53.4L123.1 53.4L126 53.4L129 53.4L131.9 53.4L134.9 53.4L137.9 53.4L140.8 53.4L143.8 53.4L146.7 53.4L149.7 53.4L152.6 53.4L155.6 53.4L158.6 53.4L161.5 53.4L164.5 53.4L167.4 53.4L170.4 53.4L173.3 53.4L176.3 53.4L179.3 53.4L182.2 53.4L185.2 53.4L188.1 53.4L191.1 162.7L194 162.7L197 162.7L200 162.7L202.9 162.7L205.9 162.7L208.8 162.7L211.8 162.7L214.8 162.7L217.7 162.7L220.7 162.7L223.6 162.7L226.6 162.7L229.5 162.7L232.5 162.7L235.5 162.7L238.4 162.7L241.4 162.7L244.3 162.7L247.3 162.7L250.2 162.7L253.2 162.7L256.2 162.7L259.1 162.7L262.1 162.7L265 162.7L268 162.7L270.9 162.7L273.9 162.7L276.9 162.7L279.8 162.7L282.8 162.7L285.7 162.7L288.7 162.7L291.6 162.7L294.6 162.7L297.6 162.7L300.5 162.7L303.5 162.7L306.4 162.7L309.4 162.7L312.4 162.7L315.3 162.7L318.3 162.7L321.2 162.7L324.2 162.7L327.1 162.7L330.1 162.7L333.1 162.7L336 162.7L339 162.7L341.9 162.7L344.9 162.7L347.8 162.7L350.8 162.7L353.8 162.7L356.7 162.7L359.7 162.7L362.6 162.7L365.6 162.7L368.5 162.7L371.5 162.7L374.5 162.7L377.4 162.7L380.4 162.7L383.3 162.7L386.3 162.7L389.2 162.7L392.2 162.7L395.2 162.7L398.1 162.7L401.1 162.7L404 162.7L407 162.7L410 162.7L412.9 162.7L415.9 162.7L418.8 162.7L421.8 162.7L424.7 162.7L427.7 162.7L430.7 162.7L433.6 162.7L436.6 162.7L439.5 162.7L442.5 162.7L445.4 162.7L448.4 162.7L451.4 162.7L454.3 162.7L457.3 162.7L460.2 162.7L463.2 162.7L466.1 162.7L469.1 162.7L472.1 162.7L475 162.7L478 162.7L480.9 162.7L483.9 162.7L486.8 217.4L489.8 217.4L492.8 217.4L495.7 217.4L498.7 217.4L501.6 217.4L504.6 217.4L507.6 217.4L510.5 217.4L513.5 217.4L516.4 217.4L519.4 217.4L522.3 217.4L525.3 217.4L528.3 217.4L531.2 217.4L534.2 217.4L537.1 217.4L540.1 217.4L543 217.4L546 217.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 56.3L61 56.3L63.9 56.3L66.9 56.3L69.8 56.3L72.8 56.3L75.7 56.3L78.7 56.3L81.7 56.3L84.6 56.3L87.6 56.3L90.5 56.3L93.5 56.3L96.4 56.3L99.4 56.3L102.4 56.3L105.3 56.3L108.3 56.3L111.2 56.3L114.2 56.3L117.2 56.3L120.1 56.3L123.1 56.3L126 56.3L129 56.3L131.9 56.3L134.9 56.3L137.9 56.3L140.8 56.3L143.8 56.3L146.7 56.3L149.7 56.3L152.6 56.3L155.6 56.3L158.6 56.3L161.5 56.3L164.5 56.3L167.4 56.3L170.4 56.3L173.3 56.3L176.3 56.3L179.3 56.3L182.2 56.3L185.2 56.3L188.1 56.3L191.1 56.3L194 56.3L197 56.3L200 56.3L202.9 56.3L205.9 56.3L208.8 164.1L211.8 164.1L214.8 164.1L217.7 164.1L220.7 164.1L223.6 164.1L226.6 164.1L229.5 164.1L232.5 164.1L235.5 164.1L238.4 164.1L241.4 164.1L244.3 164.1L247.3 164.1L250.2 164.1L253.2 164.1L256.2 164.1L259.1 164.1L262.1 164.1L265 164.1L268 164.1L270.9 164.1L273.9 164.1L276.9 164.1L279.8 164.1L282.8 164.1L285.7 164.1L288.7 164.1L291.6 164.1L294.6 164.1L297.6 164.1L300.5 164.1L303.5 164.1L306.4 164.1L309.4 164.1L312.4 164.1L315.3 164.1L318.3 164.1L321.2 164.1L324.2 164.1L327.1 164.1L330.1 164.1L333.1 164.1L336 164.1L339 164.1L341.9 164.1L344.9 164.1L347.8 164.1L350.8 164.1L353.8 164.1L356.7 164.1L359.7 164.1L362.6 164.1L365.6 164.1L368.5 164.1L371.5 164.1L374.5 164.1L377.4 164.1L380.4 164.1L383.3 164.1L386.3 164.1L389.2 164.1L392.2 164.1L395.2 164.1L398.1 164.1L401.1 164.1L404 164.1L407 164.1L410 164.1L412.9 164.1L415.9 164.1L418.8 164.1L421.8 164.1L424.7 164.1L427.7 164.1L430.7 164.1L433.6 164.1L436.6 164.1L439.5 164.1L442.5 164.1L445.4 164.1L448.4 164.1L451.4 164.1L454.3 164.1L457.3 164.1L460.2 164.1L463.2 164.1L466.1 164.1L469.1 164.1L472.1 164.1L475 164.1L478 164.1L480.9 164.1L483.9 164.1L486.8 164.1L489.8 164.1L492.8 164.1L495.7 164.1L498.7 164.1L501.6 164.1L504.6 164.1L507.6 164.1L510.5 164.1L513.5 164.1L516.4 164.1L519.4 218.1L522.3 218.1L525.3 218.1L528.3 218.1L531.2 218.1L534.2 218.1L537.1 218.1L540.1 218.1L543 218.1L546 218.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Plain</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">32 cm repeat</text><line x1="232.4" x2="244.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="248.4" y="40" style="fill:var(--muted)">5% shrinkage</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The same four made-up panels, bought from rolls of different widths, worked out by fabricLength(). The line drops only when another whole panel fits across: at 100 cm (two across) and 200 cm (four across), so a roll of 150 cm wide buys no less than one of 100 cm. A pattern repeat of 32 cm rounds each row up to 64 cm, and 5% shrinkage both narrows the usable width and lengthens the buy.</figcaption></figure>
<!-- /fig:width -->

The chart is a staircase. On a roll narrower than 100 cm only one panel fits in a row, so you buy 240 cm. At 100 cm two fit, and the length halves to 120 cm. Then comes a long flat stretch: widths from 100 to 199 cm all cost 120 cm, because a third panel cannot make a row shorter when the fourth does not fit. At 200 cm four fit across, and the length is 60 cm.

Seams and shrinkage move the steps. With a 1.5 cm seam, a 105 cm roll needs 252 cm, but a 106 cm roll needs only 126 cm. With 5% shrinkage, the same step moves up to about 106 cm because the washed fabric is narrower. The lesson: a 1 cm difference in the label can halve the cloth you buy.

## Where it is used

- **Home sewing.** Cushions, curtains, tablecloths and bags.
- **Upholstery and soft furnishings.** Pattern repeats on printed fabric are the main surprise.
- **Craft fairs and small makers.** Pricing a batch before buying a bolt.
- **School textiles.** A clear example of packing rectangles into a strip.

## Common mistakes

- **Forgetting seam allowance.** It adds to every edge of every piece.
- **Ignoring the repeat.** A bold print needs extra for each row to match.
- **Turning pieces on directional fabric.** Stripes, nap and one-way prints must keep their direction.
- **Comparing prices per metre across different widths.** Compare the total cost of the length you need.
- **Skipping the shrinkage.** If you wash before cutting, allow for it.

## Questions people ask

**Why is 112 cm so common?** It is a usual width for quilting and dress fabrics, but widths vary with fabric type. Read the label.

**Can I turn pieces to save cloth?** Only on plain fabric. The tool tries a few turned layouts and keeps the shortest.

**Is the answer a minimum?** It is a sensible shopping figure. A skilled cutter may beat it for odd shapes.
