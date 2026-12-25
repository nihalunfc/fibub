---
title: "How to split rent fairly when the bedrooms are not the same"
seoTitle: "How to split rent fairly between unequal bedrooms"
summary: "Why equal rent shares often feel unfair, and four ways to adjust them: room size, a private bath, parking and a shared-space share, plus how to split utilities."
tools: [rent-split-calculator, bill-splitter, rent-compare, hourly-salary]
updated: 2026-12-08
sources:
  - "Standard proportional arithmetic, worked in cents with odd cents given to the largest remainders so shares add up to the rent. The shared-space share, bath extra and parking fee are agreements between roommates, not official figures. No outside rates. Tenancy law differs by place: check the official source."
---

Four friends rent a flat for 2,400 a month. One has the big room with its own bathroom, one has a closet-sized room, and one parks the car. Splitting the rent four ways is quick, but someone will quietly feel they pay too much. This guide explains the fair-share methods and what each one does to the numbers, using the [[rent-split-calculator]] as the working tool. To share a single bill such as dinner, use the [[bill-splitter]]; to compare a few flats before you sign, see [[rent-compare]]; and if one person's share depends on their pay, the [[hourly-salary]] converter helps with the income side.

## What it is

A fair split is an agreed method, not a single right answer. Four ingredients cover most households.

- **Room size.** Rent is split in proportion to each bedroom's floor area. A room twice as big pays twice as much of the room part.
- **Private bath.** A bedroom with its own bathroom is worth more. A common approach is to count it as extra floor area, such as 10 or 20 percent more.
- **Parking.** A space is a separate item: whoever uses it pays a fixed fee on top, and that fee comes off the rent before the rest is shared.
- **Shared space.** Everyone uses the kitchen and living room equally, whatever their bedroom size. A slice of the rent, often 15 to 30 percent, is split evenly for that.

Utilities (power, water, internet) are a separate pot. Split them evenly, or use weights such as days at home if one person is away a lot.

## How to use it

1. List every room with a size in the same unit.
2. Tick the private bath and parking boxes for the people they apply to.
3. Choose the shared-space percent, the bath extra and the parking fee together, before anyone moves in.
4. Choose how to split utilities and share the copied result with everybody.

## A worked example

Rent is 2,400 and utilities are 150. Alex has 200 sq ft with a private bath, Sam has 150 sq ft and Jo has 120 sq ft and the parking space at 100. Shared space is 20%, the bath counts as 10% extra.

1. Parking: 2,400 - 100 = 2,300 is left to share.
2. Shared space: 20% of 2,300 is 460, split three ways: 153.34, 153.33 and 153.33.
3. Rooms: 1,840 split by weights 220 (200 plus 10% for the bath), 150 and 120. Alex gets 826.12, Sam 563.27 and Jo 450.61.
4. Totals: Alex 979.46, Sam 716.60 and Jo 703.94 with the parking fee, which add up to 2,400. Utilities of 50 each bring them to 1,029.46, 766.60 and 753.94.

An equal split would have charged everyone 800. Alex, with the largest room and the bath, pays about 180 more; Jo pays less than 800 even with parking because the room is small.

## Checked with the tools

The numbers above come from `split()` in `src/lib/everyday/rent-split-calculator.ts`, the same code the tool runs: 979.46, 716.60 and 703.94, adding to exactly 2,400.00. The chart reruns it with the shared-space share moved from 0 to 100 percent.

<!-- fig:common -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Alex pays 1032.65 when everything is split by room size and 766.67 when it is all shared space; Sam goes from 704.08 to 766.67; Jo from 663.27 to 866.66." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Monthly rent as the shared-space share grows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Monthly rent as the shared-space share grows</text><line x1="58" x2="546" y1="226.7" y2="226.7" style="stroke:var(--line)"/><text x="52" y="230.7" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="546" y1="85.3" y2="85.3" style="stroke:var(--line)"/><text x="52" y="89.3" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0%</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">20%</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">40%</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">60%</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">80%</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">100%</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Shared space, % of the rent</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rent per person</text><path d="M58 73.8L106.8 83.2L155.6 92.6L204.4 102L253.2 111.4L302 120.8L350.8 130.2L399.6 139.6L448.4 149L497.2 158.4L546 167.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 189.9L106.8 187.7L155.6 185.5L204.4 183.3L253.2 181L302 178.8L350.8 176.6L399.6 174.4L448.4 172.2L497.2 170L546 167.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 204.3L106.8 197.1L155.6 189.9L204.4 182.8L253.2 175.6L302 168.4L350.8 161.2L399.6 154L448.4 146.8L497.2 139.6L546 132.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Alex (200, bath)</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">Sam (150)</text><line x1="290" x2="302" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="306" y="40" style="fill:var(--muted)">Jo (120, parking)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From split() in the rent split calculator: 2,400 rent, a 100 parking fee for Jo, and a bath worth 10% extra. At 100% shared space the room sizes stop mattering, so Alex and Sam pay the same 766.67 and Jo pays 866.66, the same share plus the 100 parking fee.</figcaption></figure>
<!-- /fig:common -->

The more rent you put in shared space, the closer everyone is to an equal share. The room-size part is what separates them.

## Where it is used

- **Student flats and houseshares** with rooms of very different sizes.
- **Couples and a lodger,** when one person takes the master room.
- **Families sharing a house,** where an adult child pays a fraction.
- **Short-stay rentals,** where a group splits one booking.

## Common mistakes

- **Deciding after the first fight.** Agree the method before anyone signs.
- **Measuring in different units.** Use square feet or square metres for every room, not a mix.
- **Forgetting parking.** A paid space is not part of the shared pool.
- **Rounding each share.** Round in cents and give leftover cents out so the total matches the landlord's rent.
- **Ignoring the lease.** The landlord can ask any tenant for the whole rent. This split is between roommates only.

## Questions people ask

**How much extra should a private bathroom count?** There is no official number. Ten to twenty percent of the room is a common starting point. Pick one and write it down.

**Should the shared space share be zero?** If you want each person to pay only for their own room, yes. Most groups keep some for the common areas.

**What about a room with a better view or a balcony?** Give it a few extra percent of size, or add it to the size yourself.

Not legal advice. Tenancy rules differ by place, so check the official source.
