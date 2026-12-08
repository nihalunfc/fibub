---
title: "How big will my quilt be, and how much backing does it need?"
seoTitle: "How big will my quilt be? Backing, binding and batting explained"
summary: "How blocks, sashing and borders add up to a finished size, why backing is the surprise cost, and how binding strips and batting sizes are worked out."
tools: [quilt-calculator, fabric-calculator, unit-converter, knitting-gauge]
updated: 2026-12-06
sources:
  - "fibub's own arithmetic. Top width = blocks across × block width + (blocks across - 1) × sashing + 2 × borders; the same down. Backing and batting = top + extra on each side. Backing panels are sewn with the seam allowance lost at each seam; the layout (seams down or across) needing less fabric is shown."
  - "Binding length = edge of the quilt + extra for corners and joins (12 in is a common allowance), cut into strips as wide as the usable fabric width. Typical packaged batting sizes (crib 45 × 60, throw 60 × 60, twin 72 × 90, full 81 × 96, queen 90 × 108, king 120 × 120 in) vary by brand; check the label. Rules of thumb (extra on each side, binding extra) are common quilting habits, not standards."
---

A quilt grows from simple parts: blocks, strips between them and a border. The size is easy to add up, but the shopping list is where people get caught out, especially the backing, which has to be bigger than the top and is rarely as wide as the quilt. This guide explains the sums and rules of thumb behind a finished size and the fabric around it. It is for beginner and experienced quilters alike. For other sewing projects use the [[fabric-calculator]], for converting inches and centimetres the [[unit-converter]], and for a knitted blanket see [[knitting-gauge]].

## What it is

**Top size.** With blocks across (c), block width (w), sashing (s) and total border width on each side (b):

**top width = c × w + (c − 1) × s + 2 × b**

The same sum gives the height from the blocks down. These are finished sizes, so the seam allowances used while cutting are not included.

**Backing and batting.** Both are bigger than the top, with extra on each side so quilting does not run off the edge. Extra of 4 in is a common allowance for machine quilting, and 2 in can do for hand quilting. These are rules of thumb, not standards.

**Backing seams.** Quilting cotton is sold 42 to 44 in wide, with about 40 in usable. So backing is often sewn from panels. Each seam costs seam allowance (1/2 in on each side is typical). The tool tries seams running down and seams running across, and keeps the layout that needs less fabric.

**Binding.** Its length is the whole edge of the top plus extra for corners and joins (12 in is common), cut into strips as long as the usable width. Strips are usually 2.5 in wide.

**Batting.** Packaged sizes (crib, throw, twin, full, queen, king) vary by brand, so the tool names the smallest typical one that covers the backing size. Check the label.

## How to use it

1. Choose inches or centimetres.
2. Type blocks across, blocks down and the finished block size.
3. Add sashing and up to two borders, or leave them at 0.
4. Check the extra on each side, usable fabric width, seam allowance and binding settings.
5. Read the finished size, backing, binding and batting.

## A worked example

Four blocks across and five down, blocks 10 in wide and 12 in high, 2 in sashing and one 4 in border:

- Width: 4 × 10 + 3 × 2 + 2 × 4 = **54 in**.
- Height: 5 × 12 + 4 × 2 + 2 × 4 = **76 in**.
- Backing with 4 in extra: **62 × 84 in**. One panel of 40 in is too narrow, so two lengths of 84 in (168 in) are sewn side by side, which beats three 62 in lengths (186 in). That is 4.67 yd.
- Binding: 2 × (54 + 76) = 260 in, plus 12 = 272 in, so **7 strips** of 2.5 in, which is 17.5 in of fabric.
- Batting: the smallest packaged size that covers 62 × 84 in is a **twin (72 × 90 in)**.

## Checked with the tools

These numbers come from the tool's own code (`src/lib/everyday/quilt-calculator.ts`: `quilt()` and `battingPack()`), run in Node. The chart then varies the number of blocks across, for the same blocks, sashing, border and settings.

<!-- fig:backing -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Backing length from quilt(): at 4 blocks across 4.67 yd on 40 in fabric; at 8 blocks 7.00 yd on 40 in fabric, or 3.06 yd on 106 in fabric." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Backing fabric to buy as the quilt gets wider</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Backing fabric to buy as the quilt gets wider</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="112.2" x2="112.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="112.2" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="166.4" x2="166.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="166.4" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="274.9" x2="274.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="274.9" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="329.1" x2="329.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="329.1" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="437.6" x2="437.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="437.6" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="491.8" x2="491.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="491.8" y="279" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Blocks across</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Backing (yards)</text><path d="M58 239L112.2 237.3L166.4 217.8L220.7 212.5L274.9 212.5L329.1 187.8L383.3 187.8L437.6 187.8L491.8 163.1L546 163.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 254.3L112.2 250.8L166.4 247.3L220.7 243.7L274.9 240.2L329.1 237.3L383.3 237.3L437.6 229.6L491.8 226.1L546 222.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">40 in usable width</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="229.6" y="40" style="fill:var(--muted)">106 in wide backing</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Backing from quilt() for a made-up quilt with 10 x 12 in blocks, 5 rows, 2 in sashing and a 4 in border, 4 in extra on each side and 1/2 in seams. On ordinary fabric (40 in usable) the backing is one panel for a very small top and then two, three or four panels sewn together, with the seams run whichever way needs less fabric. With a 106 in wide backing fabric (an assumed size, check the shop's) there are no seams at all here: the quilt's 84 in height fits across the roll, so the fabric is turned and you buy about the quilt's width.</figcaption></figure>
<!-- /fig:backing -->

The ordinary fabric line is not smooth. At 3 blocks across, the quilt needs 4.17 yd and the 4-block quilt only 4.67, but the jump from 5 to 6 blocks is 4.67 to 7 yd, because a third panel is needed. Backing amounts move in steps whenever another panel is added.

The 106 in wide line is a made-up size of wide backing fabric (check what shops sell). Here no seam is needed at all, as the quilt's 84 in height fits across the roll, so you buy roughly the quilt's width. For the 4-block quilt that is 1.72 yd instead of 4.67 yd.

Changing the extra on each side to 2 in shrinks the same backing to 58 × 80 in.

## Where it is used

- **Planning a quilt before buying fabric.** Settle the size first, then price it.
- **Adapting a pattern.** Add a border or a row and see what changes.
- **Gifts and charity quilts.** Fit a standard bed or a cot.
- **Teaching.** Area and perimeter with a real use.

## Common mistakes

- **Forgetting the backing is larger than the top.** The extra on each side adds up.
- **Using the nominal fabric width.** Use the usable width (about 40 in of a 42 to 44 in bolt).
- **Mixing cut and finished sizes.** The tool uses finished sizes.
- **Buying batting by bed name alone.** Check dimensions and the brand's label.
- **Skipping shrinkage allowance.** If you pre-wash, buy a little extra.

## Questions people ask

**Why might 3 panels beat 2?** Which direction the seams run changes the length needed. The tool compares both.

**Do I need exactly 7 strips?** It is the smallest whole number that covers the length. Add one if you are unsure about joins.

**Is a wider backing fabric worth it?** It saves seams and can save length, but costs more per yard. Compare the total.
