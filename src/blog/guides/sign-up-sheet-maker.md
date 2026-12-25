---
title: "How to plan time slots for a sign-up sheet: lengths, spots and rows"
seoTitle: "How to plan sign-up time slots: lengths, spots and rows"
summary: "How slot length, spots per slot and spare rows decide the size of a sign-up sheet, what happens to a short last slot, and how many rows fit on a printed page."
tools: [sign-up-sheet-maker, planner, group-maker, printable-paper]
updated: 2026-12-06
sources:
  - "Time slots are start time plus slot length, counted by this page. Drawings and layout are fibub own."
---

A sign-up sheet is one of the oldest ways to share out time and jobs: a table on a clipboard or a noticeboard where people write their name next to the slot they want. It works best when the slots are planned before it is printed, so that there are enough spaces, nobody is double-booked and the sheet fits neatly on the page. This guide explains that planning, for teachers booking parent meetings, volunteer organisers, club secretaries and anyone running a bake sale or potluck. Plan the event itself in the [[planner]], split the people who sign up into teams with the [[group-maker]], and print ruled or lined pages for notes from [[printable-paper]].

## What it is

A sheet built from time slots has three numbers behind it.

- **Number of slots** = the time window ÷ the slot length, rounded up. A 6.5-hour window cut into 45-minute slots gives 390 ÷ 45 = 8.67, so 9 slots.
- **The last slot** may be short. When the window does not divide evenly, the last slot ends at the closing time instead of running past it. Worth knowing, so the person in that slot is not surprised.
- **Rows on the sheet** = slots × spots per slot + spare rows. "Spots" are how many people can take the same slot, such as two volunteers on a stall. Spare rows are blank lines for late joiners or for writing in a swap.

A sheet built from a **list of items** (for a potluck: salad, drinks, plates) works the same way, with each item in place of a time.

Two more choices shape a good sheet. **Columns** decide what people write: a name always, a phone number or email so you can reach them, and notes for things like allergies or the dish they will bring. **Paper size** matters if the sheet is printed in one country and used in another: A4 is used in most of the world, US Letter in the US and Canada, and Letter is a little shorter, so it holds fewer rows per page.

## How to use it

1. Type a **Title** and, if you like, a **Note under the title** such as the place and the date.
2. Under **Rows are**, choose **Time slots** or **A list of items**, and pick the **Paper**.
3. For slots, set **First slot starts**, **Last slot ends** and **Slot length (minutes)**. For items, type them in **Items, one per line**.
4. Set **Spots per row** (how many people per slot or item) and **Extra blank rows**.
5. Tick the **Columns to fill in**: Name, Phone, Email, Notes.
6. Press **Download PDF**, **Print**, or **Copy as table** to paste the sheet into a spreadsheet or document.

## A worked example

A food bank needs volunteers on a Saturday from 08:00 to 14:30. Shifts are 45 minutes, with two volunteers on each, and the organiser wants three spare rows. The sheet will be printed on US Letter paper with Name, Phone and Notes columns.

- **Window**: 08:00 to 14:30 is 6 hours 30 minutes, or 390 minutes.
- **Slots**: 390 ÷ 45 = 8.67, so **9 slots**: 08:00 to 08:45, 08:45 to 09:30, and so on to 13:15 to 14:00, then a short last slot of **14:00 to 14:30** (30 minutes).
- **Rows**: 9 slots × 2 spots = 18, plus 3 spare rows = **21 rows**.
- **Pages**: with a title, a one-line note and the header, the first page holds 23 rows on Letter, so the sheet fits on **one page**.

If the organiser switched to 30-minute shifts, there would be 390 ÷ 30 = 13 slots, 13 × 2 + 3 = 29 rows, and the sheet would run onto a second page.

## Checked with the tools

We ran the example through the tool's own code in Node (`rowLabels()` and `signupPdf()` in `src/lib/docs/signup.ts`). It gave 21 rows, 9 slots and a last slot of 14:00 to 14:30. We then built real PDFs from 10 to 300 rows on both paper sizes and counted their pages with pdf-lib, the same PDF library the page uses.

<!-- fig:pages -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A4 fits 25 rows on the first page and US Letter 23; 300 rows take 12 A4 pages or 13 Letter pages." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pages in the PDF as the sheet grows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pages in the PDF as the sheet grows</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="237.6" y2="237.6" style="stroke:var(--line)"/><text x="52" y="241.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="223.1" y2="223.1" style="stroke:var(--line)"/><text x="52" y="227.1" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="208.7" y2="208.7" style="stroke:var(--line)"/><text x="52" y="212.7" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="194.3" y2="194.3" style="stroke:var(--line)"/><text x="52" y="198.3" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="179.9" y2="179.9" style="stroke:var(--line)"/><text x="52" y="183.9" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="165.4" y2="165.4" style="stroke:var(--line)"/><text x="52" y="169.4" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">7</text><line x1="58" x2="546" y1="136.6" y2="136.6" style="stroke:var(--line)"/><text x="52" y="140.6" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="122.1" y2="122.1" style="stroke:var(--line)"/><text x="52" y="126.1" text-anchor="end" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="107.7" y2="107.7" style="stroke:var(--line)"/><text x="52" y="111.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="93.3" y2="93.3" style="stroke:var(--line)"/><text x="52" y="97.3" text-anchor="end" style="fill:var(--muted)">11</text><line x1="58" x2="546" y1="78.9" y2="78.9" style="stroke:var(--line)"/><text x="52" y="82.9" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="64.4" y2="64.4" style="stroke:var(--line)"/><text x="52" y="68.4" text-anchor="end" style="fill:var(--muted)">13</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">14</text><line x1="125.3" x2="125.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="125.3" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="209.4" x2="209.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="209.4" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="293.6" x2="293.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="293.6" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="377.7" x2="377.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="377.7" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="461.9" x2="461.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="461.9" y="269" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Rows on the sheet</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pages</text><circle cx="58" cy="237.6" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="74.8" cy="237.6" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="91.7" cy="223.1" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="108.5" cy="223.1" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="125.3" cy="223.1" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="142.1" cy="208.7" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="159" cy="208.7" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="175.8" cy="194.3" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="192.6" cy="194.3" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="209.4" cy="194.3" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="226.3" cy="179.9" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="243.1" cy="179.9" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="259.9" cy="179.9" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="276.8" cy="165.4" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="293.6" cy="165.4" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="310.4" cy="165.4" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="327.2" cy="151" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="344.1" cy="151" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="360.9" cy="136.6" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="377.7" cy="136.6" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="394.6" cy="136.6" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="411.4" cy="122.1" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="428.2" cy="122.1" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="445" cy="122.1" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="461.9" cy="107.7" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="478.7" cy="107.7" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="495.5" cy="93.3" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="512.3" cy="93.3" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="529.2" cy="93.3" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="78.9" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="58" cy="237.6" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="74.8" cy="237.6" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="91.7" cy="223.1" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="108.5" cy="223.1" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="125.3" cy="208.7" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="142.1" cy="208.7" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="159" cy="208.7" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="175.8" cy="194.3" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="192.6" cy="194.3" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="209.4" cy="179.9" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="226.3" cy="179.9" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="243.1" cy="179.9" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="259.9" cy="165.4" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="276.8" cy="165.4" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="293.6" cy="151" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="310.4" cy="151" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="327.2" cy="151" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="344.1" cy="136.6" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="360.9" cy="136.6" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="377.7" cy="122.1" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="394.6" cy="122.1" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="411.4" cy="122.1" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="428.2" cy="107.7" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="445" cy="107.7" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="461.9" cy="93.3" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="478.7" cy="93.3" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="495.5" cy="93.3" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="512.3" cy="78.9" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="529.2" cy="78.9" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="64.4" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">A4</text><circle cx="103.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="114.4" y="40" style="fill:var(--muted)">US Letter</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Real PDFs made by the tool's own signupPdf() with a title, a one-line note and three columns, counted with pdf-lib. The first page holds 25 rows on A4 and 23 on US Letter; 300 rows (the most the page allows) take 12 and 13 pages.</figcaption></figure>
<!-- /fig:pages -->

The first page holds 25 rows on A4 and 23 on Letter, because the title and note take space; each later page holds 27 rows on A4 and 25 on Letter. At the page's limit of 300 rows that is 12 A4 pages against 13 Letter pages.

## Where it is used

- **Schools.** Parent-teacher meetings, trip volunteers and lunchtime club places.
- **Community groups.** Food banks, clean-up days, fundraising stalls and rotas for shared spaces.
- **Workplaces.** Training sessions with limited places, shared equipment bookings and office potlucks.
- **Clubs and sports.** Trial days, court bookings and car-sharing to away matches.

## Common mistakes

- **Slots too short for the job.** Ten-minute meetings that always run to fifteen leave everyone after the first slot waiting. Add a few minutes to each slot rather than none.
- **Forgetting the short last slot.** Check the last line of the sheet; if 30 minutes is too short, change the end time.
- **One spot when the job needs two.** Set spots per slot before printing, so pairs or teams are built in.
- **No contact column.** Without a phone or email you cannot reach someone who forgets. Add one.
- **Collecting more than you need.** A paper sheet is seen by everyone who signs it, so ask only for the details you will use.

## Questions people ask

**How long should each slot be?** Long enough for the task plus changeover. For meetings, add 5 minutes to the time you expect each to take.

**What if people want to swap?** Leave spare rows at the end and a notes column, so swaps can be written in rather than crossed out.

**Can I use the same sheet every week?** Yes. Copy it as a table into a spreadsheet, or keep the PDF and print it again.
