---
title: "What penny sizes mean, and how to choose a nail length"
summary: "Why a 16d nail is 3.5 inches, how penny size, gauge and nails per pound relate, and a simple way to pick a nail length for the board in front of you."
tools: [nail-size-chart, drill-and-screw, board-foot-calculator, stair-calculator]
updated: 2026-12-08
sources:
  - "Nail lengths: Wikipedia, Penny (unit), opened 2026-12-08 (2d is 1 in, 16d is 3 1/2 in, 60d is 6 in)."
  - "Wire gauge, diameter and nails per pound are typical figures for common nails, not re-opened on 2026-12-08, and they vary by maker and nail type. The 3 times thickness rule is a carpentry rule of thumb, not a code. Check local code for structural nailing."
---

Walk into a hardware shop and the nails are labelled 6d, 8d, 16d, with no units. The numbers are not lengths, not weights, and not prices today, but they do tell you exactly how long the nail is. This guide explains the system and how to pick a nail so it holds. Choose screws instead with the [[drill-and-screw]] tool, buy the timber with the [[board-foot-calculator]], and plan a stair that the nails will hold with the [[stair-calculator]].

## What it is

The "d" stands for **penny**, from the old price of 100 nails. Today it is only a size code. Sizes run 2d to 60d, with 2d at 1 inch, 6d at 2 inches, 8d at 2 1/2, 10d at 3, 16d at 3 1/2 and 60d at 6 inches. As the length grows, the wire gets thicker (a lower gauge number is a thicker wire), so the weight rises much faster than the length. That is why a pound holds about 876 of the smallest nails and about 11 of the biggest.

A nail holds by friction along its shank. A good rule of thumb is that **one third** of its length passes through the board you are fixing and **two thirds** bites into the piece underneath, so the nail is about **three times the thickness** of the board. Hard or splitty wood is often given 2.5 times, because longer nails split the grain.

Nail type matters as much as length. Common nails are thick with a flat head and suit framing. Box nails are thinner, which cuts splitting in thin boards. Finish nails have a tiny head that is set below the surface and filled. Sinkers and coated nails grip harder, and ring-shank nails resist pulling out. All of them are still named by penny size, but the diameter and the count per pound change with the type, so read the box.

## How to use it

1. Measure the thickness of the board you nail through.
2. Multiply by 3 (or 2.5 for hardwood) to get the nail length you need.
3. Choose the shortest standard size that is at least that long.
4. Check the gauge: thick nails split thin boards, so use a finish nail for trim.
5. Work out how many you need from the pounds, using nails per pound.

## A worked example

A 3/4 inch board nailed to a frame: 3 × 0.75 = 2.25 inches, which is a 7d nail exactly, and 1.5 inches of it bite into the frame. A 1.5 inch (2x) board: 3 × 1.5 = 4.5 inches, which is 30d. Builders often use a 16d (3.5 inch) nail to fasten 2x lumber, because the rule is cautious; structural nailing follows the schedule in your building code.

Quantity: with about 49 16d nails to the pound, 5 pounds is about 245 nails; 98 nails weigh about 2 pounds.

## Checked with the tools

The numbers come from the NAILS table and `pickNail()` in `src/lib/everyday/nail-size-chart.ts`. The code gives a 7d for a 3/4 inch board and 30d for a 1 1/2 inch board. The chart plots nails per pound against length: a 2d nail (1 in) is about 876 to the pound, 16d (3.5 in) about 49 and 60d (6 in) about 11. The counts are typical for common nails, and box or finish nails run lighter.

<!-- fig:perlb -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="A 2d nail (1 in) is about 876 to the pound, 16d (3.5 in) about 49 and 60d (6 in) about 11." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Nails per pound by nail length</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Nails per pound by nail length</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="189.1" y2="189.1" style="stroke:var(--line)"/><text x="52" y="193.1" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="144.2" y2="144.2" style="stroke:var(--line)"/><text x="52" y="148.2" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="99.3" y2="99.3" style="stroke:var(--line)"/><text x="52" y="103.3" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="54.4" y2="54.4" style="stroke:var(--line)"/><text x="52" y="58.4" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">1"</text><line x1="155.6" x2="155.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="155.6" y="251" text-anchor="middle" style="fill:var(--muted)">2"</text><line x1="253.2" x2="253.2" y1="234" y2="238" style="stroke:var(--muted)"/><text x="253.2" y="251" text-anchor="middle" style="fill:var(--muted)">3"</text><line x1="350.8" x2="350.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="350.8" y="251" text-anchor="middle" style="fill:var(--muted)">4"</text><line x1="448.4" x2="448.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="448.4" y="251" text-anchor="middle" style="fill:var(--muted)">5"</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">6"</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Nail length (inches)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Nails per pound</text><path d="M58 37.4L82.4 106.5L106.8 163.1L131.2 173.2L155.6 193.4L180 197.9L204.4 210.2L228.8 212.5L253.2 218.5L277.6 219.9L302 223L350.8 227L399.6 228.6L448.4 230L497.2 230.9L546 231.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From the NAILS table in the nail size chart code (typical common-nail counts, which vary by maker). The count falls steeply: the nail gets longer and thicker together, so weight rises much faster than length.</figcaption></figure>
<!-- /fig:perlb -->

## Where it is used

- **Framing**: 8d to 16d common nails for studs, joists and sheathing.
- **Trim and moulding**: small finish nails, 4d to 8d.
- **Fencing and decking**: ring-shank or coated nails, also sold by penny size.
- **Pallets, boxes and crates**: short box nails.
- **Buying in bulk**: the pound count tells you how many a box holds.

## Common mistakes

- **Using a nail that is too short.** If less than twice the board's thickness bites in, it pulls out.
- **Using a nail that is too long.** The point comes out of the back of the work.
- **Nailing close to the end of a board.** Pre-drill or blunt the tip to stop splits.
- **Trusting per-pound counts for every nail type.** They differ by maker and type.
- **Using nails where a code asks for screws or bolts.** Check local building code.

## Questions people ask

**Why is it called a "penny" when the "d" is for denarius?** The d is the old abbreviation for the English penny.

**Does a bigger number always mean thicker?** Yes, within one nail type.

**Are metric nails sold the same way?** Many countries sell nails by length in millimetres instead, so convert with the chart (1 in = 25.4 mm).
