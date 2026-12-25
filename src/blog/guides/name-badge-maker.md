---
title: "How big should a name badge be, and how many fit on a sheet?"
seoTitle: "Name badge sizes and how many fit on an A4 sheet"
summary: "How common badge sizes fit on A4 and US Letter, how names are shrunk to fit, how to format a list for printing, and how many sheets an event needs."
tools: [name-badge-maker, label-maker, mail-merge, sign-up-sheet-maker]
updated: 2026-12-06
sources:
  - "Badge sizes are generic (90 x 55 mm, 86 x 54 mm, about 99 x 68 mm, 4 x 3 in); real sticker sheets differ a little, so check your sheet's size and use a custom size to match. Page sizes: A4 210 x 297 mm and US Letter 215.9 x 279.4 mm. Layout is fibub's own."
---

A name badge has one job: let someone read a name from about a metre away. Size, spacing and how a printer cuts the page decide whether it works. This article explains common badge sizes, how many fit on a sheet, how long names are fitted, and how to plan the paper for an event. If you need address-style stickers instead, the [[label-maker]] fits; to pull names out of a spreadsheet into letters, see [[mail-merge]]; and to collect the names in the first place, the [[sign-up-sheet-maker]] helps.

## What it is

A badge sheet is a grid. The page is divided into columns and rows of equal rectangles, with a small margin so the printer does not clip the edges. The tool keeps at least **5 mm** of margin on every side and centres the grid.

The number of columns is the usable width divided by the badge width, rounded down. Rows work the same way with the height:

columns = floor((page width - 10) / badge width), rows = floor((page height - 10) / badge height).

The badges per sheet is columns x rows. The sheets you need is the number of names divided by badges per sheet, rounded up.

Names are printed in bold in the middle of each badge, up to 38 pt tall. If a name is too wide, the type shrinks in half-point steps down to a floor of 6 pt, and a role line underneath is shrunk the same way down to 5 pt. A coloured band across the top, or a line under the name, adds the colour you choose.

## How to use it

1. Paste names, one per line, or paste a CSV. With a first row that says "name", the tool picks that column and a role, title, company or group column.
2. Type a default role if you want the same line under every name, such as "Guest".
3. Pick the badge size or choose a custom width and height in millimetres, and choose A4 or US Letter.
4. Choose a colour, a font and an optional logo. Cut lines draw thin grey borders to cut along.
5. Check how many sheets it makes, then download the PDF or press Print.

## A worked example

A conference has 45 attendees. On A4 with 90 x 55 mm badges the grid is floor(200 / 90) = 2 columns and floor(287 / 55) = 5 rows, so **10 badges a sheet** and ceil(45 / 10) = **5 sheets**. With 99 x 68 mm badges (99.1 x 67.7 mm in the tool) it is 2 x 4 = 8 per sheet, so **6 sheets**. With 4 x 3 inch badges (101.6 x 76.2 mm) only one fits across, so 1 x 3 = 3 per sheet and **15 sheets**.

On US Letter, 90 x 55 mm badges give 2 x 4 = 8 per sheet because the page is shorter than A4.

A list that starts "Name,Role" and contains `"Okafor, Chidi",Speaker` keeps the comma inside the quoted name and reads Chidi's role as Speaker. A plain list of three names with the default role "Guest" gives three badges that each say Guest.

## Checked with the tools

Every count above comes from the badge maker's own code (`src/lib/docs/name-badge-maker.ts`) run in Node: `grid()` gave 2 x 5, 2 x 4 and 1 x 3 on A4 and 2 x 4 for 90 x 55 mm on Letter, `sheetCount()` gave 5, 6 and 15 sheets for 45 names, and `parsePeople()` read the quoted comma and the default role as described.

<!-- fig:sheets -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="For 45 names you need 5 sheets at 90 x 55 mm, 6 at 99 x 68 mm and 15 at 4 x 3 in." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A4 sheets to print, by number of badges</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A4 sheets to print, by number of badges</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Names on the list</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">A4 sheets</text><path d="M58 262L66.1 251.4L74.3 251.4L82.4 251.4L90.5 251.4L98.7 251.4L106.8 251.4L114.9 251.4L123.1 251.4L131.2 251.4L139.3 251.4L147.5 240.8L155.6 240.8L163.7 240.8L171.9 240.8L180 240.8L188.1 240.8L196.3 240.8L204.4 240.8L212.5 240.8L220.7 240.8L228.8 230.2L236.9 230.2L245.1 230.2L253.2 230.2L261.3 230.2L269.5 230.2L277.6 230.2L285.7 230.2L293.9 230.2L302 230.2L310.1 219.6L318.3 219.6L326.4 219.6L334.5 219.6L342.7 219.6L350.8 219.6L358.9 219.6L367.1 219.6L375.2 219.6L383.3 219.6L391.5 209L399.6 209L407.7 209L415.9 209L424 209L432.1 209L440.3 209L448.4 209L456.5 209L464.7 209L472.8 198.4L480.9 198.4L489.1 198.4L497.2 198.4L505.3 198.4L513.5 198.4L521.6 198.4L529.7 198.4L537.9 198.4L546 198.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L66.1 251.4L74.3 251.4L82.4 251.4L90.5 251.4L98.7 251.4L106.8 251.4L114.9 251.4L123.1 251.4L131.2 240.8L139.3 240.8L147.5 240.8L155.6 240.8L163.7 240.8L171.9 240.8L180 240.8L188.1 240.8L196.3 230.2L204.4 230.2L212.5 230.2L220.7 230.2L228.8 230.2L236.9 230.2L245.1 230.2L253.2 230.2L261.3 219.6L269.5 219.6L277.6 219.6L285.7 219.6L293.9 219.6L302 219.6L310.1 219.6L318.3 219.6L326.4 209L334.5 209L342.7 209L350.8 209L358.9 209L367.1 209L375.2 209L383.3 209L391.5 198.4L399.6 198.4L407.7 198.4L415.9 198.4L424 198.4L432.1 198.4L440.3 198.4L448.4 198.4L456.5 187.8L464.7 187.8L472.8 187.8L480.9 187.8L489.1 187.8L497.2 187.8L505.3 187.8L513.5 187.8L521.6 177.2L529.7 177.2L537.9 177.2L546 177.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L66.1 251.4L74.3 251.4L82.4 251.4L90.5 240.8L98.7 240.8L106.8 240.8L114.9 230.2L123.1 230.2L131.2 230.2L139.3 219.6L147.5 219.6L155.6 219.6L163.7 209L171.9 209L180 209L188.1 198.4L196.3 198.4L204.4 198.4L212.5 187.8L220.7 187.8L228.8 187.8L236.9 177.2L245.1 177.2L253.2 177.2L261.3 166.6L269.5 166.6L277.6 166.6L285.7 156L293.9 156L302 156L310.1 145.4L318.3 145.4L326.4 145.4L334.5 134.8L342.7 134.8L350.8 134.8L358.9 124.2L367.1 124.2L375.2 124.2L383.3 113.6L391.5 113.6L399.6 113.6L407.7 103L415.9 103L424 103L432.1 92.4L440.3 92.4L448.4 92.4L456.5 81.8L464.7 81.8L472.8 81.8L480.9 71.2L489.1 71.2L497.2 71.2L505.3 60.6L513.5 60.6L521.6 60.6L529.7 50L537.9 50L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">90 x 55 mm (10 per A4)</text><line x1="242.4" x2="254.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="258.4" y="40" style="fill:var(--muted)">99 x 68 mm (8 per A4)</text><line x1="419.6" x2="431.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="435.6" y="40" style="fill:var(--muted)">4 x 3 in (3 per A4)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A4 sheets needed for 0 to 60 badges, from grid() and sheetCount() for three of the built-in sizes. The steps are as tall as the badges are large: the bigger the badge, the fewer fit on a sheet (5 mm margins are kept).</figcaption></figure>
<!-- /fig:sheets -->

The chart shows how the paper bill grows with the list for three sizes. The steps are not smooth because a whole sheet is printed even if only one badge is on it. The tool allows at most 500 badges in one file.

## Where it is used

- **Conferences and workshops**: names and roles, colour by group.
- **Classrooms and clubs**: first-day badges for a new term or a supply teacher.
- **Volunteers and staff**: a company or group line and a logo for an open day.
- **Family gatherings**: large first names that older relatives can read.

## Common mistakes

- **Trusting a sticker sheet's size from memory.** Real sheets differ a little from generic sizes. Measure yours and use a custom size.
- **Printing at "fit to page".** Scaling changes the badge size and breaks the alignment. Print at 100 percent.
- **Forgetting that very long names shrink.** A full name shrunk to 6 pt is hard to read. Use a shorter form of the name, or a larger badge.
- **Cut lines on a sticker sheet.** Turn them off if you are printing on pre-cut stickers, where grey borders would show.
- **Not testing one sheet.** Print one page first and hold it against the sheet or the badge holder.

## Questions people ask

**What is the most readable badge size?** Bigger is easier to read, but you pay in sheets. For events, 90 x 55 mm is a common balance. Check the holder you plan to use.

**Can I put two languages or scripts on a badge?** Standard PDF fonts cover many Latin-script names. Characters outside them are left out and the page tells you which ones.

**Is my guest list uploaded?** No. The list is read in your browser and used to make the PDF on your device.
