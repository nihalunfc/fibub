---
title: "What belongs on a letterhead, and how much page it leaves for your letter"
seoTitle: "What goes on a letterhead: layout, size and logo"
summary: "What a letterhead should contain, how logo size and address lines use up the page, and why a Word header and footer beat a printed template."
tools: [letterhead-maker, letter-builder, business-card-maker, envelope-printer]
updated: 2026-12-06
sources:
  - "Page sizes: A4 210 x 297 mm (ISO 216) and US Letter 8.5 x 11 in (215.9 x 279.4 mm). Layout is fibub's own."
---

A letterhead is the block at the top of a letter that says who is writing: a name, a way to reach them and often a logo. It makes a letter look like it came from a real business, club or landlord, and it tells the reader where to reply. This article explains what to put on one, how the header uses up the page, and the difference between a printed sheet and a Word file. To write the letter itself, use the [[letter-builder]]; to match your cards, the [[business-card-maker]]; and for the envelope, the [[envelope-printer]].

## What it is

A letterhead has three working parts.

- **The header**: your name (and a short tagline if you have one), the address, and one line of phone, email and website. A coloured rule underneath separates it from the letter.
- **The footer**: up to three small lines at the bottom, such as a company number, a registered address or a legal note.
- **The empty middle**: everything else, left blank for the letter.

The only real design question is how much page the header takes. Every extra address line is 12 points tall, which is 12 x 25.4 / 72 = 4.2 mm. A logo is shrunk to fit inside 45 mm wide and 18 mm tall, keeping its shape, so a wide logo is limited by its width and a square one by its height. With a logo at the left, the logo sits beside the text and costs no extra height as long as the text beside it is at least as tall as the logo. Centred, the logo is stacked above the name and always adds its own height.

Paper size matters too. A4 is 297 mm tall and US Letter 279.4 mm, so a Letter page has about 18 mm less room for the same header.

## How to use it

1. Type your name, an optional tagline, the address (one line per row), phone, email and website. Blank lines are left out.
2. Add a logo if you have one. It is read on your device and not uploaded.
3. Choose the line colour, the layout (logo left, or everything centred), the font and the paper size.
4. Add up to three footer lines.
5. Check the preview, then download the PDF to print, the Word file to type into, or press Print.

## A worked example

A dental practice uses the name "Maple Street Dental", a one-line tagline, two address lines and a contact line. In the left layout the header stacks 25 pt (name) + 14 pt (tagline) + 2 x 12 pt (address) + 12 pt (contact) = 75 pt, which is 26.5 mm. Add 3 mm before the rule and the header is **29.5 mm** tall. With the 18 mm top margin and 18 mm bottom margin on an A4 page that leaves 297 - 18 - 29.5 - 18 = **231.5 mm** for the letter, before the footer.

Add a centred 18 mm logo and the header grows to 18 + 4 + 26.5 + 3 = 51.5 mm, which leaves 209.5 mm. On US Letter with the left layout the same header leaves 279.4 - 18 - 29.5 - 18 = 213.9 mm.

A logo file 300 x 120 pixels is scaled by the smaller of 18/120 and 45/300, which is 0.15 for both, so it prints 45 x 18 mm. A square 400 x 400 pixel logo is scaled by 18/400 and prints 18 x 18 mm.

## Checked with the tools

The numbers above come from the letterhead maker's own code (`src/lib/docs/letterhead-maker.ts`) run in Node: `logoMm()` gave 45 x 18 mm and 18 x 18 mm, `headerText()` joined the contact line with a middle dot between the three parts, and `PAPER_MM` gave the two page heights. The page is drawn inside `letterheadPdf()`, so the script copies its vertical steps (25, 14, 12 and 12 points, and the 3 mm gap) line for line and notes that in a comment.

<!-- fig:space -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="With no address lines the left layout leaves 240 mm below the rule on A4; six address lines with a centred logo leave 192.6 mm." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Room left for your letter, by address lines</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Room left for your letter, by address lines</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">180</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">220</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">240</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">260</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Address lines in the header</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Space under the rule (mm)</text><path d="M58 103L139.3 114.1L220.7 125.5L302 136.7L383.3 147.8L464.7 159.2L546 170.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 161.3L139.3 172.4L220.7 183.8L302 195L383.3 206.1L464.7 217.5L546 228.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 149.6L139.3 160.8L220.7 172.2L302 183.3L383.3 194.4L464.7 205.8L546 217" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">A4, logo at left (with or without logo)</text><line x1="364.8" x2="376.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="380.8" y="40" style="fill:var(--muted)">A4, centred with 18 mm logo</text><line x1="585.2" x2="597.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="601.2" y="40" style="fill:var(--muted)">US Letter, logo at left</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Space between the coloured rule and the bottom margin (18 mm margins; A4 is 297 mm tall, US Letter 279.4 mm) as the header grows. With the logo at left, an 18 mm logo is no taller than the name, tagline and contact lines beside it, so it adds nothing. The footer is not subtracted. Each address line costs about 4.2 mm; a square logo is shrunk to 18 x 18 mm and the centred layout stacks it above the text, so it costs the most.</figcaption></figure>
<!-- /fig:space -->

The chart shows the space left under the rule as address lines are added, for A4 and US Letter. It does not subtract the footer: with one footer line the footer rule sits about 18 mm above the bottom edge, and with three lines about 26 mm.

## Where it is used

- **Small businesses and sole traders**: quotes, cover letters and formal notices look consistent.
- **Landlords and property managers**: notices and receipts carry a contact address.
- **Clubs, schools and charities**: one file everyone in the committee can type into.
- **Freelancers**: a Word file whose header and footer repeat on every page of a long proposal.

## Common mistakes

- **Putting too much in the header.** Each extra line steals page from the letter. Keep it to a name, a short address, and one contact line.
- **Using a tiny low-resolution logo.** A logo only a few dozen pixels wide looks blurry when scaled to 45 mm. Use a larger file.
- **A very long line.** The PDF cuts a line that is wider than the space it has, so shorten long addresses or split them over two lines.
- **Forgetting the paper size.** A4 and US Letter are different heights, so pick the one your printer holds.

## Questions people ask

**Should I print a stack of letterhead sheets or print each letter in full?** Printing each letter on plain paper keeps things simple and avoids waste when your address changes. A pre-printed stack makes sense only when you need colours matched by a print shop.

**Why use Word's header and footer instead of typing at the top?** Text in the header area stays put when you add or delete lines in the letter, and it repeats on every page.
