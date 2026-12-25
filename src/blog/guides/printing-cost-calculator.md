---
title: "Why home printing costs more than you think: pages per cartridge"
seoTitle: "Why home printing costs more: what a page really costs"
summary: "How cartridge yield, ink coverage and paper decide what each printed page costs, and when a dearer printer is the cheaper one."
tools: [printing-cost-calculator, paper-weight-converter, paper-sizes, 3d-print-cost]
updated: 2026-12-08
sources:
  - "Cartridge yields are quoted by makers under ISO/IEC standards at about 5% page coverage (ISO/IEC 19752 black laser, 19798 colour laser, 24711 and 24712 inkjet). Not re-opened on 2026-12-08: check the official source and the figure on your cartridge box."
  - "Scaling yield by 5 divided by your coverage is a simple rule of thumb and is fibub's own arithmetic. Example prices are made up."
---

A printer on sale for a bargain price can be the most expensive thing in the house once the first cartridges run out. The cost of a printed page is mostly ink or toner, and it depends on a few numbers that are easy to find. This guide explains them. The [[printing-cost-calculator]] does the sums for two printers at once; [[paper-weight-converter]] helps you pick the paper and [[paper-sizes]] its size. The same kind of sum for a 3D printer is in [[3d-print-cost]].

## What it is

**Cost per page = cartridge price / pages per cartridge.** The pages per cartridge is the *yield*, a number printed on the box. Makers measure it by a standard test (the ISO/IEC standards, for example 19752 for black laser toner), which prints pages with about 5% of each page covered in ink, roughly a business letter with a small logo.

**Coverage matters.** A text page might be 3 to 5%. A page with a big photo or a coloured background is 20 to 40%. A cartridge rated for 1,500 pages at 5% will give about 750 at 10%, so the real yield is yield x 5 / coverage. That is a rough rule, but it shows why photo pages cost many times more than letters.

**Colour pages cost more** because they use several cartridges. If you buy the colour cartridges as a set, divide the set price by the set's yield for the cost of a colour page.

**Paper is part of the cost**, usually 0.5 to 2 cents a sheet, and it is counted once per sheet (twice the pages on a double-sided print).

**The purchase price is paid once;** the cartridges are paid every year. A dearer printer with a high-yield cartridge pays back over time.

## How to use it

1. Type the number of black and colour pages you print a year and the paper cost per sheet.
2. Type each printer's price and cartridge prices and yields from the box or the shop's page.
3. Set the coverage if you print many photos.
4. Read the cost per page, per year and over the years you chose, and when the dearer printer pays back.

## A worked example

Printer A costs 90, with a 30 black cartridge for 1,500 pages (2 cents a page) and a 60 colour set for 700 pages (8.6 cents a page). Printer B costs 250, with a 20 cartridge for 6,000 pages (0.33 cents) and a 90 colour set for 6,000 (1.5 cents). With 1,000 black and 200 colour pages a year on 1-cent paper, A runs at 49.14 a year and B at 18.33. Over 3 years A totals 237.43 against 305.00 for B, so the cheap printer wins for 3 years. B pays back its extra 160 in about 5.2 years, so over 10 years B is cheaper. Print twice as much and the answer flips sooner.

## Checked with the tools

All of the numbers above come from `costPerPage()`, `runningCost()` and `breakEvenYears()` in `src/lib/everyday/printing-cost-calculator.ts`. The chart plots `costPerPage()` for the two black cartridges as coverage rises from 2% to 40%.

<!-- fig:coverage -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 5% coverage A costs 2 and B 0.33 per 100 pages; at 40% A costs 16 and B 2.67." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Black page cost as coverage rises</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Black page cost as coverage rises</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="188.9" y2="188.9" style="stroke:var(--line)"/><text x="52" y="192.9" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="62.6" y2="62.6" style="stroke:var(--line)"/><text x="52" y="66.6" text-anchor="end" style="fill:var(--muted)">15</text><line x1="160.7" x2="160.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="160.7" y="269" text-anchor="middle" style="fill:var(--muted)">10%</text><line x1="289.2" x2="289.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="289.2" y="269" text-anchor="middle" style="fill:var(--muted)">20%</text><line x1="417.6" x2="417.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="417.6" y="269" text-anchor="middle" style="fill:var(--muted)">30%</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">40%</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Ink coverage of the page (%)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cost per 100 pages</text><path d="M58 241.9L96.5 226.8L135.1 211.6L160.7 201.5L224.9 176.3L289.2 151L353.4 125.8L417.6 100.5L481.8 75.3L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 250.4L96.5 247.8L135.1 245.3L160.7 243.5L224.9 239.4L289.2 235.2L353.4 230.9L417.6 226.8L481.8 222.6L546 218.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Printer A (30 for 1,500 pages)</text><line x1="300" x2="312" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="316" y="40" style="fill:var(--muted)">Printer B (20 for 6,000 pages)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From costPerPage() in the printing cost calculator, with the example cartridges. Cost per page grows in proportion to coverage: a page with 40% ink costs eight times a 5% page.</figcaption></figure>
<!-- /fig:coverage -->

## Where it is used

- **Home offices and students.** Picking a printer for a thesis or a small business.
- **Schools and charities.** Comparing a few printers for a shared room.
- **Small shops.** Deciding between third-party and brand cartridges.
- **Anyone with a subscription ink plan.** Compare the plan's price per page with your own.

## Common mistakes

- **Reading the yield as a promise.** It is a test result at 5% coverage. Your pages may cost more.
- **Ignoring the first cartridges.** Starter cartridges in the box often hold much less than full ones.
- **Leaving out paper.** It is small per sheet but adds up for large jobs.
- **Forgetting that cleaning cycles use ink.** Inkjets use some ink even when idle, which the yield figure does not include.

## Questions people ask

**Are third-party cartridges cheaper per page?** Often, but yields and quality vary. Put their price and yield into the calculator and compare.

**Is laser cheaper than inkjet?** Usually per page for black text, yes, but check both with your own numbers.

**What is a good cost per page?** For black text, about 1 to 3 cents (about 1 to 3 pence) is common for ink; a high-yield laser is lower. Treat it as a rough figure, not a rule.
