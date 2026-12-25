---
title: "Stud spacing explained: 16 inch or 24 inch centres, and what goes in a framed wall"
seoTitle: "Stud spacing explained: 16 vs 24 inch centres"
summary: "Why wall studs sit 16 or 24 inches apart, what kings, jacks, cripples and plates do, and how the stud count grows with wall length."
tools: [stud-calculator, drywall-calculator, board-foot-calculator, cut-list]
updated: 2026-12-08
sources:
  - "Standard light-frame wall practice: studs at 16 or 24 inch (400 or 600 mm) centres, 2 extra studs at corners, king and jack studs and a header at each opening, a doubled top plate. Common framing rules of thumb, not a building code; check the plans and your local code. Drawings are fibub's own."
---

If you are framing a partition, a garage wall or a shed, the first questions are how far apart the studs go and how many boards to carry home. This guide explains the reasoning, so the numbers from the [[stud-calculator]] make sense. When the frame is done, the [[drywall-calculator]] sizes the boards that cover it, the [[board-foot-calculator]] prices the timber, and the [[cut-list]] helps you saw it with little waste.

## What it is

A framed wall is a ladder lying on its side. The **bottom plate** is fixed to the floor and the **top plate** (often doubled) sits under the ceiling. **Studs** run between them and carry the load down. The distance from the middle of one stud to the middle of the next is the **spacing**, also called centres or "on centre".

Sixteen inches (400 mm in much of the world) is the common choice. Sheet boards are 4 ft or 1.2 m wide, and both 16 and 24 inches divide into 48 inches evenly, so every board edge lands on a stud with no cutting along the length. Twenty-four inches (600 mm) uses about a third fewer studs and leaves room for more insulation, but the boards flex more and the wall carries less.

Around an **opening** the frame changes. **King studs** run full height on each side. **Jack studs**, also called trimmers, sit inside the kings and hold up the **header**, the beam across the top of a door or window. **Cripples** are the short studs above the header and, under a window, below the **sill**. At corners and where another wall joins, **extra studs** give the boards something to be nailed to.

## How to use it

1. Type the wall length and height and choose the units.
2. Pick the spacing. The default is 16 in or 400 mm.
3. Say how many corners, doors and windows the wall has, and their widths.
4. Read the buy list, and open the working to see each count.

## A worked example

A 20 ft wall, 8 ft high, at 16 in centres, two corners, one 36 in door and one 36 in window, 10% waste.

- Layout: 240 in / 16 in = 15 spaces, so 16 studs.
- The two openings take out 2 studs each, leaving 12.
- Corners add 4, kings 4 and jacks 4: **24 full-length studs, 27 with waste**.
- Each stud is 91.5 in: 96 in minus three plates of 1.5 in.
- Cripples: 2 over the door, 2 over the window and 2 under it: 6, so **7**.
- Plates: three 20 ft runs less the 3 ft door gap is 57 ft, about 62.7 ft with waste, so **6 boards of 12 ft**.
- Headers: **4 pieces** and **1 sill**.

## Checked with the tools

Every number above was run through the calculator's own code, `studs()` in `src/lib/everyday/stud-calculator.ts`, in Node. It gives 24 studs, 27 with waste, 7 cripples and 6 plate boards for the example, and 16, 11 and 21 studs for a plain 20 ft wall at 16 in, 24 in and 12 in.

The chart asks the same function for a plain 8 ft wall from 4 to 40 ft at three spacings. The lines are nearly straight because each extra spacing adds one stud, plus one for the end.

<!-- fig:spacing -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 20 ft wall needs 21 studs at 12 in, 16 at 16 in and 11 at 24 in; a 40 ft wall needs 41, 31 and 21." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Studs in a plain wall by spacing</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Studs in a plain wall by spacing</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="207.1" y2="207.1" style="stroke:var(--line)"/><text x="52" y="211.1" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="162.2" y2="162.2" style="stroke:var(--line)"/><text x="52" y="166.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="72.4" y2="72.4" style="stroke:var(--line)"/><text x="52" y="76.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="274.9" x2="274.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="274.9" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="410.4" x2="410.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="410.4" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Wall length (feet)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Full-length studs</text><path d="M58 229.6L85.1 220.6L112.2 211.6L139.3 202.6L166.4 193.6L193.6 184.7L220.7 175.7L247.8 166.7L274.9 157.7L302 148.8L329.1 139.8L356.2 130.8L383.3 121.8L410.4 112.8L437.6 103.9L464.7 94.9L491.8 85.9L518.9 76.9L546 68" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 234L85.1 225.1L112.2 220.6L139.3 211.6L166.4 207.1L193.6 198.1L220.7 193.6L247.8 184.7L274.9 180.2L302 171.2L329.1 166.7L356.2 157.7L383.3 153.2L410.4 144.3L437.6 139.8L464.7 130.8L491.8 126.3L518.9 117.3L546 112.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 238.5L85.1 234L112.2 229.6L139.3 225.1L166.4 220.6L193.6 216.1L220.7 211.6L247.8 207.1L274.9 202.6L302 198.1L329.1 193.6L356.2 189.2L383.3 184.7L410.4 180.2L437.6 175.7L464.7 171.2L491.8 166.7L518.9 162.2L546 157.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">12 in</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">16 in</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="198" y="40" style="fill:var(--muted)">24 in</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From studs() in the stud calculator: no corners or openings, 8 ft wall, rounded up plus 1 for the end stud. Moving from 16 in to 24 in saves about a third of the studs; 20 ft takes 16 at 16 in and 11 at 24 in.</figcaption></figure>
<!-- /fig:spacing -->

## Where it is used

- **Interior partitions** for rooms and closets, where 16 in keeps boards flat.
- **Sheds and garages**, where 24 in saves timber on walls that carry only a light roof.
- **Insulation planning**: wider spacing means a bigger share of the wall is insulation rather than wood.

## Common mistakes

- **Counting only length divided by spacing.** Forget the end stud and you are one short on every wall.
- **Leaving out corners and openings.** They can add a quarter to the count on a short wall.
- **Using the wall height as the stud length.** The plates take 3 in to 4.5 in off.
- **Sizing headers by guess.** Their size depends on the span and the load. Use the plans or your local code, the official source.

## Questions people ask

**Can I mix 16 in and 24 in?** Yes in different walls, but keep one spacing along a wall so boards line up.

**Do I count studs for cladding on the outside?** The same studs carry both sides; the board count is a separate sum.

**Are these numbers a building code?** No. They are common rules of thumb; check your local code for your wall.
