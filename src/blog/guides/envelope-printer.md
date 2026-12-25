---
title: "How to address an envelope, and which envelope size fits your letter"
seoTitle: "How to address an envelope, and which size fits"
summary: "Where the return and recipient addresses go, how #10, DL, C5, C6 and A7 envelopes match folded paper, and how long an address line can be."
tools: [envelope-printer, label-maker, mail-merge, paper-sizes]
updated: 2026-12-06
sources:
  - "Envelope sizes: #10 is 4 1/8 x 9 1/2 in (104.8 x 241.3 mm) and A7 is 5 1/4 x 7 1/4 in (US trade sizes); DL 110 x 220 mm, C5 162 x 229 mm and C6 114 x 162 mm come from ISO 269 / ISO 216 (C5 and C6 are the sizes that fit A5 and A6 paper flat). Checked 2026-12-05. Address placement is fibub's own layout, not a postal rule: check the official source (your post office's addressing guide) before mailing in bulk."
  - "Paper sizes: A4 is 210 x 297 mm and US Letter 8 1/2 x 11 in (ISO 216 and ANSI). Points: 72 points = 1 inch = 25.4 mm."
---

Printing an envelope is simple until the address lands across the flap. This article explains where each address goes and why, which envelope fits which folded sheet, and how much room an address line really has. If your list lives in a spreadsheet, the [[mail-merge]] fills a letter for each person and the [[label-maker]] prints sticky address labels instead; to check what a sheet measures, open [[paper-sizes]].

## What it is

An envelope has two jobs for an address: tell the carrier where to deliver, and tell them where to send it back if delivery fails. Common practice, followed by post offices in most countries, puts them in fixed places on the front:

- **The return address** (yours) goes in the **top left corner**, in smaller type.
- **The recipient address** goes **a little left of centre and a little below the middle**, on the clear space that sorting machines read.
- **The stamp** goes in the **top right corner**, so keep that area empty.

The recipient block is usually three to five lines: name, street and number, town and postcode, and the country in capitals on the last line for international mail. Some post offices prefer the whole address in capitals with no punctuation, because their scanners read it more reliably. Rules differ by country, so check the official source for your post office before a bulk mailing.

**Sizes come from paper.** The ISO C series is made to hold the A series: a C5 envelope (162 x 229 mm) takes an A5 sheet flat, which is an A4 sheet folded once. A C6 (114 x 162 mm) takes A4 folded twice. The **DL** (110 x 220 mm) is the long business envelope for A4 folded in three equal parts. In North America the **#10** (4 1/8 x 9 1/2 in) does the same for US Letter folded in three, and the **A7** (5 1/4 x 7 1/4 in) is the usual size for invitations and 5 x 7 inch cards.

Type size is measured in **points**: 72 points make one inch (25.4 mm).

## How to use it

1. Open the [[envelope-printer|envelope address printer]] and choose your envelope size.
2. Choose how your printer feeds it: long edge first (landscape) for most printers, or a portrait choice if yours takes the short edge first.
3. Type your return address, then the recipient addresses, with a blank line between each one.
4. Check the preview; move the recipient with the boxes under More options if needed.
5. Download the PDF, print one test on plain paper cut to size, then print onto the envelopes at Actual size.

## A worked example

Meera in Kochi is sending a printed letter on A4, folded in three, to a friend in Manchester. A4 in thirds is 99 x 210 mm, so a **DL** envelope (110 x 220 mm) fits with 5 mm to spare on each side.

- **Return address**, 9 pt: Meera Iyer / 12 Cedar Lane / Kochi 682001. It starts 10 mm from the left and top edges.
- **Recipient**, 12 pt: Dr Samuel Okafor / Flat 4, 27 Harbour View Road / Manchester M1 2AB / United Kingdom.
- The recipient block starts **88 mm** from the left edge, which is 40% of 220 mm. With four lines it is centred about 52% of the way down, so the first line sits **51.3 mm** from the top, and each following line is 14.4 pt (5.1 mm) lower.
- The longest line, "Flat 4, 27 Harbour View Road", is **55.5 mm** wide at 12 pt. The space from 88 mm to the 10 mm right margin is **122 mm**, so nothing needs shrinking.
- The PDF page is **624 x 312 points**, exactly 220 x 110 mm.

## Checked with the tools

The positions above came from the tool's own `layout()` and `pageFor()` in `src/lib/docs/envelope.ts`, run in Node, with text widths from the same standard Helvetica font the PDF uses. The chart uses that layout rule to ask a practical question: how many characters of an ordinary address line fit on each envelope before the tool has to shrink the type?

<!-- fig:fit -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="At 12 pt Helvetica a recipient line can hold about 65 characters on a #10 envelope and 42 on a C6." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How long a recipient line can be on each envelope</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How long a recipient line can be on each envelope</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194.1" y2="194.1" style="stroke:var(--line)"/><text x="52" y="198.1" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="156.2" y2="156.2" style="stroke:var(--line)"/><text x="52" y="160.2" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="118.3" y2="118.3" style="stroke:var(--line)"/><text x="52" y="122.3" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="106.8" x2="106.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="106.8" y="249" text-anchor="middle" style="fill:var(--muted)">#10</text><line x1="204.4" x2="204.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="204.4" y="249" text-anchor="middle" style="fill:var(--muted)">DL</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">C5</text><line x1="399.6" x2="399.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="399.6" y="249" text-anchor="middle" style="fill:var(--muted)">C6</text><line x1="497.2" x2="497.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="497.2" y="249" text-anchor="middle" style="fill:var(--muted)">A7</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Envelope</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Characters per line</text><circle cx="106.8" cy="133.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="142.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="139.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="168.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="159.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="68.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="83.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="77.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="399.6" cy="125.8" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="109.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">At 12 pt</text><circle cx="146.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="157.6" y="40" style="fill:var(--muted)">Smallest after shrinking (7.2 pt)</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Characters of an ordinary address line (Helvetica, average width of the example address) that fit between 40% across the envelope and the 10 mm right margin. Worked out with the tool's own layout rule and the PDF font widths.</figcaption></figure>
<!-- /fig:fit -->

At 12 pt a line can hold about 65 characters on a #10, 59 on a DL and 42 on a C6. If a line is longer, the tool shrinks that block, but never below 60% of the size you chose, which gives room for about 98 characters on a DL.

## Where it is used

- **Wedding and party invitations** in A7 or C6 envelopes, where hand-addressing a hundred takes an evening.
- **Job applications and formal letters**, folded into a DL or #10 so the letter arrives flat and neat.
- **Small businesses and clubs** sending invoices, renewal letters or newsletters to a members list.

## Common mistakes

- **Printing with "fit to page" on.** The printer scales the page and the address drifts. Always print at Actual size or 100%.
- **Loading the envelope the wrong way.** Mark the top of a sheet of paper, print a test, and see where the mark comes out before using real envelopes.
- **Leaving the country off international mail.** Put it alone on the last line, in capitals.
- **Mixing paper and envelope systems.** US Letter folded in three is 216 mm long, so it barely fits a 220 mm DL. Check the sizes first.

## Questions people ask

**Does the return address have to be on the front?** Common practice is the top left of the front, but some countries also accept the back flap. Your post office's guide says which it prefers.

**Why is the recipient not exactly in the middle?** Leaving the right side clear keeps the address away from the stamp and postmark, and the lower half is where sorting machines look.

**Can I print on window envelopes?** No need: the address goes on the letter and shows through the window.
