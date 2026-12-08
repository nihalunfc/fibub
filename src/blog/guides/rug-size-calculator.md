---
title: "How big should a rug be? The rules designers use for each room"
seoTitle: "How big should a rug be? Rules for each room"
summary: "Why most rugs are bought too small, the bare-floor border, chair pull-out and bed overhang rules, and how standard rug sizes jump."
tools: [rug-size-calculator, flooring-calculator, square-footage-calculator, fabric-calculator]
updated: 2026-12-08
sources:
  - "Rug-placement rules (18 in bare floor at walls, 24 in chair pull-out, 18 to 24 in of rug showing at a bed, a runner narrower than the hall) are common interior design guidance NOT re-opened on 2026-12-08. Standard sizes vary by shop: check the label."
---

The most common rug mistake is buying one that is too small, so it floats in the middle of the room like a doormat. This guide explains the simple rules designers use for living rooms, dining tables, beds and halls, and why the answer often jumps a whole size when you change a measurement by a few inches. For your own room, the [[rug-size-calculator]] does the arithmetic; to work out the floor area use the [[square-footage-calculator]], to cover the rest of the floor see [[flooring-calculator]], and [[fabric-calculator]] helps if you are making a rug or cover yourself.

## What it is

A rug works by **defining a zone**: it ties the furniture together and leaves a frame of bare floor. The rules are all about the distance between the rug edge and something else.

- **Living room:** leave 12 to 24 in (18 in is typical) of bare floor between the rug and each wall. Ideally all the seating has at least its front legs on the rug.
- **Dining table:** the rug must reach 24 in beyond every side of the table so that chairs stay on the rug when someone pulls out to sit. Thirty inches is roomier.
- **Bed:** the rug shows 18 to 24 in at each side and at the foot. Placed under the lower two thirds, nightstands stay off it.
- **Hall runner:** a few inches narrower than the hall on each side, and a larger gap at each end.

Standard rugs come in jumps (5x8, 6x9, 8x10, 9x12 ft in the US, or about 160x230, 200x290, 240x340 cm elsewhere), so the best choice is the biggest size that fits the space, or the smallest that covers the need.

## How to use it

1. Pick the layout: living room, dining table, bed or hall runner.
2. Measure and type the room, table, bed or hall in feet or metres.
3. Set the border, chair pull-out, bed overhang or runner gaps if yours differ from the defaults.
4. Read the size the tool shows and the closest standard size, and look at the plan drawing.
5. Check the shop's exact size; many "8x10" rugs are a few inches smaller.

## A worked example

A 12 ft by 15 ft living room with an 18 in border leaves 108 in by 144 in, which is exactly **9 x 12 ft**. A **42 in by 72 in** dining table with 24 in of pull-out needs at least 90 in by 120 in; the smallest standard rug that covers it is **8 x 10 ft** (96 x 120 in). A **queen bed** (60 x 80 in) with the rug under the lower two thirds and 24 in showing at the sides and the foot needs 108 in by 77 in, so **8 x 10 ft** is the smallest that covers it, and putting the rug under the whole bed needs 108 x 104 in, which is a **9 x 12 ft**.

## Checked with the tools

Every number above was run through the tool's own code (`src/lib/everyday/rug-size-calculator.ts`) in Node: `livingSpace()` gave 108 x 144 in and `largestFit()` returned 9 x 12 ft; `diningNeed()` gave 90 x 120 in and `smallestCover()` returned 8 x 10 ft; `bedNeed()` gave 108 x 77.3 in (and 108 x 104 in under the whole bed). The chart asks `largestFit()` for the biggest rug in the same room as the border grows.

<!-- fig:border -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="With 18 in of bare floor at each wall the biggest standard rug is 9 x 12 ft (108 sq ft); at 20 in it drops to 8 x 10 ft (80 sq ft) and at 26 in to 6 x 9 ft (54 sq ft)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Biggest rug for a 12 x 15 ft room</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Biggest rug for a 12 x 15 ft room</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="106" y2="106" style="stroke:var(--line)"/><text x="52" y="110" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="254" y2="258" style="stroke:var(--muted)"/><text x="180" y="271" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="424" x2="424" y1="254" y2="258" style="stroke:var(--muted)"/><text x="424" y="271" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Bare floor at each wall (in)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rug area (sq ft)</text><path d="M58 -12.4L82.4 -12.4L82.4 46.8L106.8 46.8L106.8 46.8L131.2 46.8L131.2 46.8L155.6 46.8L155.6 94.2L180 94.2L180 94.2L204.4 94.2L204.4 94.2L228.8 94.2L228.8 94.2L253.2 94.2L253.2 94.2L277.6 94.2L277.6 94.2L302 94.2L302 135.6L326.4 135.6L326.4 135.6L350.8 135.6L350.8 135.6L375.2 135.6L375.2 174.1L399.6 174.1L399.6 174.1L424 174.1L424 174.1L448.4 174.1L448.4 174.1L472.8 174.1L472.8 174.1L497.2 174.1L497.2 174.1L521.6 174.1L521.6 194.8L546 194.8L546 194.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Area of the largest standard rug that fits a 12 x 15 ft room as the bare border grows from 0 to 40 in, from largestFit() and livingSpace() in src/lib/everyday/rug-size-calculator.ts. Standard sizes come in jumps, so a few inches of border can change the answer by a whole size.</figcaption></figure>
<!-- /fig:border -->

The steps show why a small change matters: going from a border of 18 in to 20 in drops the answer from 9 x 12 ft to 8 x 10 ft, and the rug that was a good fit now looks small.

## Where it is used

- **Living rooms and family rooms.** The usual use; the rug anchors the sofa and chairs.
- **Dining rooms.** The pull-out rule stops chair legs catching at the rug edge.
- **Bedrooms.** The rug gives a soft landing for your feet at the side and foot.
- **Entries and hallways.** A runner needs a non-slip pad and gaps at the ends.

## Common mistakes

- **Too small.** Buy the biggest that leaves the border, not the smallest that looks fine in the shop.
- **Forgetting the chair pull-out.** Chairs catch on the edge when pushed back.
- **Measuring the table without leaves.** Extend it if you use the extra leaves.
- **Not leaving a border.** With no bare floor the room looks carpeted, and the rug is hard to vacuum around.
- **Assuming sizes are exact.** Check the label; handmade rugs vary by several inches.

## Questions people ask

**Should the rug go under all the furniture?** Under all of it is the most formal look; front legs only is the most common compromise.

**Can I use two small rugs instead of one?** Yes, but leave an even gap and keep the pattern consistent.

**What if no size fits?** Choose the next size down, or ask for a custom size cut from a roll.
