---
title: "How to size, fold and seat tent place cards for a dinner or wedding"
seoTitle: "How to size, fold and seat tent place cards"
summary: "How tent place cards work: the flat size, where the fold goes, why one name is upside down, how many fit on a sheet and how to write table and meal lines."
tools: [place-card-maker, seating-chart-maker, name-badge-maker, sign-up-sheet-maker]
updated: 2026-12-08
sources:
  - "Paper sizes: ISO 216 A4 210 x 297 mm and US Letter 8.5 x 11 in. Card sizes are generic; layout and the 8 mm printer margin are fibub's own. Checked 2026-12-08."
---

A tent card is a small folded card that stands on the table with a guest's name facing outward. It looks simple, but the first print often goes wrong: the name is upside down on one side, or the card does not fit the paper the way you counted. This guide explains the geometry so you can plan the stock and the number of sheets. Work out who sits where with the [[seating-chart-maker]] first, then print with the [[place-card-maker]]; for badges guests wear instead, see the [[name-badge-maker]].

## What it is

A tent card is cut as a flat rectangle and folded in half. If the **folded** card is w wide and h tall, the **flat** card is w wide and 2h tall. The fold is the top edge of the tent. Printed flat, the lower half faces the guest on one side and the upper half is the back of the tent, which faces the person opposite. The back half must be turned 180 degrees, so that after folding it reads the right way up from the other side. That is why one name looks upside down on the printed sheet.

**Cards per sheet** come from whole rows and columns. With an 8 mm margin so the printer does not clip anything: columns = floor((paper width - 16) / w) and rows = floor((paper height - 16) / 2h). Sheets needed = guests divided by cards per sheet, rounded up.

**Names fit by shrinking, then splitting.** A short name is set large. A long name is shrunk to fit the card width, and when it would drop below about 18 pt it is split into two lines at the space nearest the middle. The second line (table, meal) is smaller and lighter.

## How to use it

1. Decide the folded size that suits your tables: small cards for crowded tables, larger ones for formal dinners.
2. Paste guests, one per line. After a comma add a table, meal or note.
3. Check the preview and the sheet count.
4. Print on card stock at 100% (Actual size). Thin paper folds easily but does not stand well.
5. Cut out the cards, score the fold lightly with a ruler and fold along the dashed line.

## A worked example

A 90 x 45 mm folded card is 90 x 90 mm flat. On A4: (210 - 16) / 90 = 2.16, so 2 columns, and (297 - 16) / 90 = 3.12, so 3 rows. That makes 6 cards per sheet, so 60 guests need 10 sheets. On US Letter, (215.9 - 16) / 90 = 2.2 gives 2 columns and (279.4 - 16) / 90 = 2.9 gives 2 rows, so only 4 per sheet and 15 sheets for the same 60 guests. A 100 x 55 mm folded card (100 x 110 mm flat) gives just 2 per A4 sheet.

## Checked with the tools

The figures above come from `grid()` and `sheetCount()` in `src/lib/everyday/place-card-maker.ts`, run in Node. `parseGuests()` also read a small CSV with headings, a quoted name with a comma, and a bare table number that becomes "Table 4". The chart sweeps the folded height from 20 to 60 mm for three cases and shows where a row stops fitting.

<!-- fig:sheet -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="At 45 mm folded height an A4 sheet takes 9 cards 60 mm wide or 6 cards 90 mm wide; US Letter takes 4 of the 90 mm ones." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cards per sheet by folded height</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cards per sheet by folded height</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="186.3" y2="186.3" style="stroke:var(--line)"/><text x="52" y="190.3" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="110.6" y2="110.6" style="stroke:var(--line)"/><text x="52" y="114.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="180" x2="180" y1="262" y2="266" style="stroke:var(--muted)"/><text x="180" y="279" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="424" x2="424" y1="262" y2="266" style="stroke:var(--muted)"/><text x="424" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Folded card height (mm)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cards on one sheet</text><line x1="363" x2="363" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="367" y="62" text-anchor="start" style="fill:var(--muted)">45 mm</text><path d="M58 -56L70.2 -56L70.2 -10.6L82.4 -10.6L82.4 -10.6L94.6 -10.6L94.6 -10.6L106.8 -10.6L106.8 34.9L119 34.9L119 34.9L131.2 34.9L131.2 34.9L143.4 34.9L143.4 34.9L155.6 34.9L155.6 34.9L167.8 34.9L167.8 80.3L180 80.3L180 80.3L192.2 80.3L192.2 80.3L204.4 80.3L204.4 80.3L216.6 80.3L216.6 80.3L228.8 80.3L228.8 80.3L241 80.3L241 80.3L253.2 80.3L253.2 125.7L265.4 125.7L265.4 125.7L277.6 125.7L277.6 125.7L289.8 125.7L289.8 125.7L302 125.7L302 125.7L314.2 125.7L314.2 125.7L326.4 125.7L326.4 125.7L338.6 125.7L338.6 125.7L350.8 125.7L350.8 125.7L363 125.7L363 125.7L375.2 125.7L375.2 125.7L387.4 125.7L387.4 171.1L399.6 171.1L399.6 171.1L411.8 171.1L411.8 171.1L424 171.1L424 171.1L436.2 171.1L436.2 171.1L448.4 171.1L448.4 171.1L460.6 171.1L460.6 171.1L472.8 171.1L472.8 171.1L485 171.1L485 171.1L497.2 171.1L497.2 171.1L509.4 171.1L509.4 171.1L521.6 171.1L521.6 171.1L533.8 171.1L533.8 171.1L546 171.1L546 171.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L70.2 50L70.2 80.3L82.4 80.3L82.4 80.3L94.6 80.3L94.6 80.3L106.8 80.3L106.8 110.6L119 110.6L119 110.6L131.2 110.6L131.2 110.6L143.4 110.6L143.4 110.6L155.6 110.6L155.6 110.6L167.8 110.6L167.8 140.9L180 140.9L180 140.9L192.2 140.9L192.2 140.9L204.4 140.9L204.4 140.9L216.6 140.9L216.6 140.9L228.8 140.9L228.8 140.9L241 140.9L241 140.9L253.2 140.9L253.2 171.1L265.4 171.1L265.4 171.1L277.6 171.1L277.6 171.1L289.8 171.1L289.8 171.1L302 171.1L302 171.1L314.2 171.1L314.2 171.1L326.4 171.1L326.4 171.1L338.6 171.1L338.6 171.1L350.8 171.1L350.8 171.1L363 171.1L363 171.1L375.2 171.1L375.2 171.1L387.4 171.1L387.4 201.4L399.6 201.4L399.6 201.4L411.8 201.4L411.8 201.4L424 201.4L424 201.4L436.2 201.4L436.2 201.4L448.4 201.4L448.4 201.4L460.6 201.4L460.6 201.4L472.8 201.4L472.8 201.4L485 201.4L485 201.4L497.2 201.4L497.2 201.4L509.4 201.4L509.4 201.4L521.6 201.4L521.6 201.4L533.8 201.4L533.8 201.4L546 201.4L546 201.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 80.3L70.2 80.3L70.2 80.3L82.4 80.3L82.4 110.6L94.6 110.6L94.6 110.6L106.8 110.6L106.8 110.6L119 110.6L119 110.6L131.2 110.6L131.2 110.6L143.4 110.6L143.4 140.9L155.6 140.9L155.6 140.9L167.8 140.9L167.8 140.9L180 140.9L180 140.9L192.2 140.9L192.2 140.9L204.4 140.9L204.4 140.9L216.6 140.9L216.6 171.1L228.8 171.1L228.8 171.1L241 171.1L241 171.1L253.2 171.1L253.2 171.1L265.4 171.1L265.4 171.1L277.6 171.1L277.6 171.1L289.8 171.1L289.8 171.1L302 171.1L302 171.1L314.2 171.1L314.2 171.1L326.4 171.1L326.4 171.1L338.6 171.1L338.6 171.1L350.8 171.1L350.8 201.4L363 201.4L363 201.4L375.2 201.4L375.2 201.4L387.4 201.4L387.4 201.4L399.6 201.4L399.6 201.4L411.8 201.4L411.8 201.4L424 201.4L424 201.4L436.2 201.4L436.2 201.4L448.4 201.4L448.4 201.4L460.6 201.4L460.6 201.4L472.8 201.4L472.8 201.4L485 201.4L485 201.4L497.2 201.4L497.2 201.4L509.4 201.4L509.4 201.4L521.6 201.4L521.6 201.4L533.8 201.4L533.8 201.4L546 201.4L546 201.4" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">60 mm wide, A4</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="200.8" y="40" style="fill:var(--muted)">90 mm wide, A4</text><line x1="311.6" x2="323.6" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="327.6" y="40" style="fill:var(--muted)">90 mm wide, US Letter</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Cards per sheet from grid(): the flat card is as wide as the folded one and twice as tall, with an 8 mm printer margin all round. The line drops each time a whole row or column no longer fits. 90 x 45 mm tents give 6 on A4 and 4 on US Letter.</figcaption></figure>
<!-- /fig:sheet -->

## Where it is used

- **Weddings and formal dinners.** One card per place, with the table or meal on the second line.
- **Conferences and workshops.** Tent cards on desks make it easy to address people.
- **Classrooms.** A seating card on each desk helps a new teacher learn names.
- **Family gatherings.** Even a holiday meal looks tidier with names and food notes.

## Common mistakes

- **Counting folded size as flat size.** The flat card is twice as tall. Use the flat size to count the rows.
- **Printing scaled to fit.** Scaling shrinks the card and moves the fold. Choose Actual size.
- **Thin paper.** Below about 160 gsm a tent sags. Use card stock.
- **Forgetting allergy notes.** Put a note on the second line so the kitchen and the guest see the same thing.
- **Long names on tiny cards.** Choose a wider card or accept the two-line split.

## Questions people ask

**Why print the name on both halves?** So guests across the table can read it too. Untick the box for a one-sided card.

**Can I use a pre-cut stock?** Yes. Turn off the cut lines and choose the size printed on the pack.

**What about non-English names?** Accented letters print. If a character cannot be shown, the tool lists it so you can fix the name.
