---
title: "Why books go in small boxes: box sizes, load space and the truck that fits"
seoTitle: "Why books go in small boxes: moving box sizes explained"
summary: "How box sizes are matched to what goes in them, how a home turns into cubic feet, why furniture and gaps matter, and how to read a truck's capacity."
tools: [moving-box-calculator, planner, cleaning-schedule-maker, grocery-list-maker]
updated: 2026-12-06
sources:
  - "Boxes per room, the light and heavy factors (0.7 and 1.4), tape (1 roll per 15 boxes), packing paper (0.5 lb per box), the furniture allowance per room and the 15% gap allowance are fibub's own rounded rules of thumb, not an industry standard. All are editable on the page."
  - "Box volumes of 1.5, 3 and 4.5 cubic feet and rental truck capacities of about 402, 764, 865, 1,016 and 1,682 cubic feet (10, 15, 17, 20 and 26 ft) are typical figures published by truck rental firms, written from general knowledge and not re-checked on 2026-12-05. Check with your mover or rental firm."
---

Packing a home always seems to need more boxes than planned, and the truck always looks smaller on the day. Both surprises come from the same thing: a home's contents take up far more space packed than they seem to on shelves. This article explains how the Moving box calculator turns rooms into boxes, boxes into cubic feet and cubic feet into a truck, and why its numbers are a starting point you should adjust. To spread the jobs over the weeks before the move, use the [[planner]]; to leave the old place clean room by room, the [[cleaning-schedule-maker]]; and to plan meals that empty the freezer first, the [[grocery-list-maker]].

## What it is

**Box sizes are matched to weight, not just to space.** A small box (about 1.5 cubic feet) full of books already weighs as much as most people should lift. The same books in a large box would be too heavy to carry safely and could split the bottom. So the usual rule is:

- **Small boxes** for heavy things: books, tins, tools, records.
- **Medium boxes** for most kitchen items, toys and ornaments.
- **Large boxes** (about 4.5 cubic feet) for light, bulky things: bedding, cushions, lampshades.
- **Wardrobe boxes** (about 10 cubic feet) for clothes on hangers.

**Rooms set the count.** The calculator starts from a typical number of each box per kind of room. A bedroom, for example, is 2 small, 6 medium, 4 large and 1 wardrobe box. It multiplies by how many of that room you have, then by a **fill factor**: 0.7 for a light home, 1 for an average one and 1.4 for a heavy one (lots of books, a big kitchen or a workshop). Each size is rounded up.

**Load space** is what decides the truck:

load = (boxes × their volumes + furniture allowance) × 1.15

The furniture allowance per room covers beds, sofas, tables and appliances; the extra 15% stands for the gaps you cannot fill between odd shapes. The result is matched to the smallest common rental truck that holds it.

**Supplies** follow from the count: one roll of tape per 15 boxes, rounded up, and half a pound of packing paper per box.

## How to use it

1. Type how many of each room you have: bedrooms, living rooms, kitchens, bathrooms, dining rooms, offices, garage or basement, and hall or other rooms. Use 0 for rooms you do not have.
2. Choose **how full** your home is: light, average or heavy.
3. Read the boxes by size, the tape and paper, and the truck size.
4. Open the per-room table and change any number that does not match your home.
5. Pick your moving day to put dates on the eight-week checklist, and tick jobs as you do them. Tick **Remember my numbers** only if you want them kept in this browser.

## A worked example

A family moves from a three-bedroom house with a living room, a kitchen, two bathrooms, a home office, a basement and a hall, but no separate dining room. They call it an average home.

- Boxes: **26 small, 45 medium, 23 large and 3 wardrobe**, so **97 in all**.
- Tape: 97 ÷ 15 = 6.5, rounded up to **7 rolls**. Paper: 97 × 0.5 = **49 lb** (48.5, rounded up).
- Box space: 26 × 1.5 + 45 × 3 + 23 × 4.5 + 3 × 10 = **307.5 cubic feet**. Furniture: 3 × 80 + 120 + 40 + 2 × 5 + 50 + 100 + 15 = **575 cubic feet**. Load: (307.5 + 575) × 1.15 = **about 1,015 cubic feet**.
- That just fits a **20 ft truck** (about 1,016 cubic feet), with one cubic foot to spare. In practice they should book the 26 ft truck or plan a second trip.

Had they chosen "heavy", the count jumps to **138 boxes**, 10 rolls of tape and about 1,435 cubic feet, which needs the 26 ft truck. As a light home it is **71 boxes** and about 729 cubic feet, a 15 ft truck.

## Checked with the tools

Every figure came from the calculator's own code, `totals()` in `src/lib/everyday/moving-box-calculator.ts`, run in Node with the same room table the page uses. The chart repeats it for homes of 1 to 6 bedrooms, each with one living room, kitchen, bathroom and hall. Each bedroom adds about 107 cubic feet in a light home, 148 in an average one and 205 in a heavy one. A heavy six-bedroom home (about 1,699 cubic feet) is more than the biggest truck, and the page then suggests two trips or a mover.

<!-- fig:truck -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Space needed rises by roughly 100 to 200 cubic feet per bedroom depending on how full the home is; dashed lines are typical truck capacities." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How much space a home takes in a truck</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How much space a home takes in a truck</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="210.3" y2="210.3" style="stroke:var(--line)"/><text x="52" y="214.3" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="148.7" y2="148.7" style="stroke:var(--line)"/><text x="52" y="152.7" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Bedrooms (plus living room, kitchen, bathroom, hall)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Boxes + furniture (cu ft)</text><line x1="58" x2="546" y1="222.4" y2="222.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="217.4" text-anchor="end" style="fill:var(--muted)">10 ft truck</text><line x1="58" x2="546" y1="177.8" y2="177.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="172.8" text-anchor="end" style="fill:var(--muted)">15 ft truck</text><line x1="58" x2="546" y1="165.3" y2="165.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="160.3" text-anchor="end" style="fill:var(--muted)">17 ft truck</text><line x1="58" x2="546" y1="146.7" y2="146.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="141.7" text-anchor="end" style="fill:var(--muted)">20 ft truck</text><line x1="58" x2="546" y1="64.6" y2="64.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="59.599999999999994" text-anchor="end" style="fill:var(--muted)">26 ft truck</text><path d="M58 230.9L155.6 217.7L253.2 204.6L350.8 192.6L448.4 179.4L546 166.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 214.8L155.6 196.5L253.2 178.2L350.8 159.9L448.4 141.6L546 123.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 190.5L155.6 165.6L253.2 139L350.8 114L448.4 88.8L546 62.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Light</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">Average</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="212.4" y="40" style="fill:var(--muted)">Heavy</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Estimated load (boxes plus furniture, plus 15% for gaps) for homes of 1 to 6 bedrooms, from the calculator's own totals(). Dashed lines are the typical truck capacities it uses (402 to 1,682 cu ft). Rules of thumb, not a mover's survey.</figcaption></figure>
<!-- /fig:truck -->

## Where it is used

- **Do-it-yourself moves.** Order the right number of boxes and book a truck size with confidence.
- **Getting quotes.** Movers price by volume or weight; a rough cubic-foot figure helps you judge their estimate.
- **Student moves.** One bedroom and a share of a kitchen: set the other rooms to 0.
- **Storage units.** The same load figure tells you roughly what size of unit to rent.

## Common mistakes

- **Packing books in big boxes.** They become too heavy to lift. Use small boxes and fill gaps with light items.
- **Booking the truck that only just fits.** The gap allowance is a guess. If the load is within about 10% of a truck's capacity, go one size up.
- **Forgetting the garage, shed or loft.** These are often the fullest spaces. Add them as a room.
- **Taking everything.** The cheapest box is the one you never pack. Sort, sell or donate first, then count.

## Questions people ask

**Are the box sizes standard?** No. Shops and movers sell slightly different sizes. The calculator uses round typical figures; check the labels on yours.

**Do I need a wardrobe box?** Only if you want clothes to stay on hangers. Folded clothes go in medium or large boxes.

**How accurate is the truck size?** It is a rule of thumb. Movers do a room-by-room survey for an exact figure, and truck capacities differ between rental firms, so check with yours.
