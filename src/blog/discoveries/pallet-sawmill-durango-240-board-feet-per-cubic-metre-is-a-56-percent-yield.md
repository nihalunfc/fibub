---
title: "Pallet sawmills in Durango, Mexico got 240 board feet from each cubic metre of pine log, a 56 % yield"
summary: "A study timed 388 pine logs through four pallet sawmills. The Board foot calculator shows its yield, board feet per cubic metre and logs per 1000 board feet agree, but its productivity figure fits neither logs nor lumber."
tools: [board-foot-calculator, cut-list, deck-calculator]
updated: 2026-12-07
sources:
  - "Najera Luna JA, Sanchez Medrano JA, Mendez Gonzalez J (2013), Short communication. Lumber yield and production time in sawmilling of pallets in Durango, Mexico, Forest Systems 22(3): 573-577, doi:10.5424/fs/2013223-02693. Licence CC BY 4.0, from the rights statement on the publisher's article page (fs.revistas.csic.es, 'All contents of this electronic edition, except where otherwise noted, are distributed under a Creative Commons Attribution 4.0 International License'), checked 2026-12-07; Crossref carries no licence field for this record and no correction or retraction. Only the abstract could be read (the article page offered no full-text link), so every value here is from the abstract: four sawmills in El Salto, Durango; 388 pine logs, 32.91 m³ without bark; about 5.8 hours to produce 1000 board feet of pallet lumber; mean yield 56 %, about 240 board feet of pallet lumber per m³ of log, and 4.16 m³ of log for 1000 board feet; mean productivity 0.54 m³/h; yield rose with log diameter and did not depend on taper."
  - "Board foot calculator: board feet = thickness (in) × width (in) × length (ft) ÷ 12, and 1 board foot = 0.00235974 m³, as in the tool (checked 2026-12-05). Timber is measured and sold differently from place to place: check the official source."
paper:
  title: "Short communication. Lumber yield and production time in sawmilling of pallets in Durango, Mexico"
  authors: "Najera Luna JA, Sanchez Medrano JA, Mendez Gonzalez J"
  journal: "Forest Systems"
  year: 2013
  doi: "10.5424/fs/2013223-02693"
  url: "https://fs.revistas.csic.es/index.php/fs/article/view/2693"
  licence: "CC BY 4.0"
  reviewed: true
---

A large share of the world's pine ends up as pallets, and the small sawmills that cut them live on two numbers: how much lumber a log gives, and how long it takes. A short study in *Forest Systems* measured both at four pallet sawmills in El Salto, in the pine forests of Durango, Mexico. It followed **388 logs (32.91 m³)** through the saws and reported a mean yield of **56 %**, which it also wrote as **240 board feet per cubic metre** of log and as **4.16 m³ of log per 1000 board feet**, with about **5.8 hours** to cut 1000 board feet. These numbers mix metric logs with board-foot lumber, so we checked them with fibub's [[board-foot-calculator]], which uses the same conversion. The three yield figures agree; the productivity figure does not fit the time figure on either reading. Break the lumber into pieces with the [[cut-list]], or price a build with the [[deck-calculator]].

## The paper in brief

The authors timed pine logs through four sawmills that cut pallet parts, grouped the logs by diameter and taper (how fast a log narrows), and measured the lumber that came out. Yield, the share of the log's volume that ends up as lumber, averaged 56 %, and rose with log diameter; taper made no significant difference. Making 1000 board feet of pallet lumber took about 5.8 hours, and mean productivity was given as 0.54 m³ an hour. Only the abstract could be read for this article, so everything below rests on its numbers, and we say where the full paper may explain more.

A **board foot** is a piece 1 inch thick, 12 inches wide and 1 foot long: 144 cubic inches, or 0.00235974 m³. One cubic metre is 423.78 board feet; Mexican sawmills often round that to 424.

## Checked with the tools

The Board foot calculator multiplies thickness in inches by width in inches by length in feet and divides by 12, then converts to cubic metres at 0.00235974 m³ per board foot. Its formula sits in the page's script, so our figure script copies those lines exactly. Everything below is **recomputation** from the abstract's numbers.

**Step 1: the definition.** A 1 × 12 inch board 1 foot long is 1 board foot in the tool, and 1000 board feet are **2.3597 m³**.

**Step 2: three ways of writing one yield.** If a cubic metre of log gives 240 board feet, it gives 240 × 0.00235974 = **0.5663 m³** of lumber: a yield of **56.6 %**. Turning that round, 1000 board feet need 1000 ÷ 240 = 4.167 m³ of log. The paper prints 4.16, which matches 240.4 board feet per m³ and a yield of 56.7 %. And a yield of exactly 56 % would give 237.3 board feet per m³ (Figure 1).

| Printed figure | Board feet per m³ of log | Yield | m³ of log per 1000 bft |
|---|---|---|---|
| 240 bft per m³ | 240 | 56.6 % | 4.167 |
| 4.16 m³ per 1000 bft | 240.4 | 56.7 % | 4.16 |
| Mean yield 56 % | 237.3 | 56 % | 4.214 |

So the three figures agree to within about 1 %, and the two volume figures agree with each other to within rounding. The small gap to "56 %" probably has an ordinary cause: a mean yield is usually the average of each log's own yield, while 240 board feet per m³ is more likely total lumber divided by total logs, and the two need not match when small logs yield less (which the paper found). The full paper would settle it.

<!-- fig:yield -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Board feet per cubic metre of log rise in a straight line with yield, 4.24 bft for every percentage point. The paper's 56 % yield gives 237.3, its 240 bft per m³ gives 56.6 %, and its 4.16 m³ per 1000 bft gives 240.4 bft and 56.7 %: all three agree within rounding." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Board feet per cubic metre of log, by yield</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Board feet per cubic metre of log, by yield</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="222.3" y2="222.3" style="stroke:var(--line)"/><text x="52" y="226.3" text-anchor="end" style="fill:var(--muted)">140</text><line x1="58" x2="546" y1="190.6" y2="190.6" style="stroke:var(--line)"/><text x="52" y="194.6" text-anchor="end" style="fill:var(--muted)">160</text><line x1="58" x2="546" y1="158.9" y2="158.9" style="stroke:var(--line)"/><text x="52" y="162.9" text-anchor="end" style="fill:var(--muted)">180</text><line x1="58" x2="546" y1="127.1" y2="127.1" style="stroke:var(--line)"/><text x="52" y="131.1" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="95.4" y2="95.4" style="stroke:var(--line)"/><text x="52" y="99.4" text-anchor="end" style="fill:var(--muted)">220</text><line x1="58" x2="546" y1="63.7" y2="63.7" style="stroke:var(--line)"/><text x="52" y="67.7" text-anchor="end" style="fill:var(--muted)">240</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">260</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="139.3" x2="139.3" y1="254" y2="258" style="stroke:var(--muted)"/><text x="139.3" y="271" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="220.7" x2="220.7" y1="254" y2="258" style="stroke:var(--muted)"/><text x="220.7" y="271" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">45</text><line x1="383.3" x2="383.3" y1="254" y2="258" style="stroke:var(--muted)"/><text x="383.3" y="271" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="464.7" x2="464.7" y1="254" y2="258" style="stroke:var(--muted)"/><text x="464.7" y="271" text-anchor="middle" style="fill:var(--muted)">55</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Yield (% of the log volume that becomes lumber)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Board feet per m³ of log</text><line x1="58" x2="546" y1="63.7" y2="63.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="58.7" text-anchor="end" style="fill:var(--muted)">paper: 240 bft per m³</text><path d="M58 242.7L66.1 239.3L74.3 236L82.4 232.6L90.5 229.2L98.7 225.9L106.8 222.5L114.9 219.2L123.1 215.8L131.2 212.5L139.3 209.1L147.5 205.7L155.6 202.4L163.7 199L171.9 195.6L180 192.3L188.1 188.9L196.3 185.6L204.4 182.2L212.5 178.9L220.7 175.5L228.8 172.1L236.9 168.8L245.1 165.4L253.2 162L261.3 158.7L269.5 155.3L277.6 152L285.7 148.6L293.9 145.3L302 141.9L310.1 138.5L318.3 135.2L326.4 131.8L334.5 128.5L342.7 125.1L350.8 121.7L358.9 118.4L367.1 115L375.2 111.7L383.3 108.3L391.5 104.9L399.6 101.6L407.7 98.2L415.9 94.9L424 91.5L432.1 88.1L440.3 84.8L448.4 81.4L456.5 78L464.7 74.7L472.8 71.3L480.9 68L489.1 64.6L497.2 61.3L505.3 57.9L513.5 54.5L521.6 51.2L529.7 47.8L537.9 44.4L546 41.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="480.9" cy="68" r="4" style="fill:var(--ink);opacity:1"/><circle cx="491.2" cy="63.7" r="4" style="fill:var(--ink);opacity:1"/><circle cx="492.6" cy="63.1" r="4" style="fill:var(--ink);opacity:1"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Board feet of pallet lumber per cubic metre of log against yield, from the Board foot calculator's own conversion (1 board foot = 0.00235974 m³). Black dots: the paper's 56 % yield, 240 bft per m³ and 4.16 m³ per 1000 bft, each converted with the same constant.</figcaption></figure>
<!-- /fig:yield -->

**Step 3: the whole sample.** At 240 board feet per m³, the 32.91 m³ of logs made about **7,898 board feet**, or 18.64 m³ of pallet lumber. At 5.8 hours per 1000 board feet that is about 45.8 hours of sawing.

**Step 4: the productivity figure.** Here the numbers stop agreeing. Cutting 1000 board feet in 5.8 hours is 172.4 board feet an hour, which is **0.407 m³ of lumber an hour**, from **0.717 m³ of logs an hour** (4.16 m³ ÷ 5.8 h). The abstract's **0.54 m³ an hour** fits neither: as lumber it would mean 4.37 hours per 1000 board feet, and as logs 7.70 hours. It falls between the two, 1.33 times the lumber rate and 0.75 times the log rate. The likeliest explanation is that productivity was worked out on a different basis, such as a different time count (with or without delays) or the average of each sawmill's own rate, but the abstract does not say. We report it as **unresolved** rather than as an error.

**Step 5: what 1000 board feet looks like.** As an illustration only (**our assumption**, not the paper's sizes), a pallet deck board of 3/4 × 4 inches by 40 inches is 0.8333 board feet in the tool, so 1000 board feet is 1,200 such boards, and each cubic metre of log at the paper's yield gives about 288 of them.

## How we made the graphs

The script `scripts/blog-figures/pallet-sawmill-durango-240-board-feet-per-cubic-metre-is-a-56-percent-yield.mjs` copies the board-foot and cubic-metre lines from `src/tools/board-foot-calculator/Tool.astro` and works out every number above from the abstract's values. Figure 1 is the tool's conversion drawn as a line (board feet per m³ of log = yield ÷ 0.00235974), with the paper's three figures converted the same way.

## How we test the maths

`tests/tools/board-foot-calculator.mjs` already checks the page in a browser: ten 2 × 4s 8 feet long and four 1 × 6s 10 feet long make 73.33 board feet, 0.173 m³, and 80.67 board feet with 10 % waste. New with this article, a browser-free block at the top of the same file runs the copied formula on the paper's numbers: 240 board feet is 0.5663 m³ (a 56.6 % yield), 1000 board feet is 2.3597 m³, and 4.16 m³ per 1000 board feet is 240.4 board feet per m³.

## Check it yourself

1. Open the [[board-foot-calculator]] with **Units** on inches and feet. Press **Remove** on the second piece.
2. On the first piece choose **1 × 12 in** as the size, type **1** in **Length (ft)** and **240** in **Quantity**. The result reads **240 board feet** and **= 0.5663 m³ (20 cubic feet)**: the lumber from one cubic metre of log at the paper's rate, a 56.6 % yield.
3. Type **1000** in **Quantity**: **1,000 board feet** and **= 2.3597 m³**. Divide 2.3597 by the paper's 4.16 m³ of log and you get its yield again, 56.7 %.

## What researchers can use it for

- **Checking mixed-unit yield figures.** Sawmill studies often report logs in m³ and lumber in board feet; the tool's constant turns one into the other in a line.
- **Separating a mean of ratios from a ratio of totals.** A small gap between a printed mean yield and the printed volume ratio is a hint about which was computed, worth stating in a methods section.
- **Auditing time and productivity together.** Hours per 1000 board feet and m³ per hour should be the same fact; when they are not, the basis of each needs saying.
- **Teaching timber measurement.** One cubic metre, 424 board feet and a 56 % yield make a clear classroom example of why log scale and lumber tally differ.

## The fine print

Only the abstract was available, so the per-sawmill and per-diameter results, the exact definitions of yield and productivity, and the pallet piece sizes were not seen; the full paper may resolve the productivity question. The paper is from 2013, and sawmill practice and log sizes change. The board foot used here is the standard 144 cubic inches; local timber scales and nominal sizes differ, so check the official source.
