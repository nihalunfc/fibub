---
title: "What batting average, OBP, SLG and ERA really measure, and why innings use thirds"
seoTitle: "What AVG, OBP, SLG and ERA measure in baseball"
summary: "What each baseball stat counts and leaves out, why on-base percentage has a different bottom number, and why 6.2 innings means 6 and 2/3, not 6.2."
tools: [baseball-stats, cricket-calculator, elo-calculator, percentage-calculator]
updated: 2026-12-06
sources:
  - "MLB Glossary, Standard Stats (mlb.com/glossary/standard-stats): AVG, OBP, SLG, OPS, ERA, WHIP definitions; the OBP page (mlb.com/glossary/standard-stats/on-base-percentage) checked 2026-12-08: times on base are hits, walks and hit by pitch, and sacrifice bunts are left out. Official Baseball Rules 9.02 (batting average, slugging), 9.21 (earned run average) and 9.22 (innings pitched). Check the official source."
  - "Per-nine rates for strikeouts and walks are strikeouts (or walks) times the innings in a game divided by innings pitched. Everything is plain arithmetic done in your browser."
---

Baseball is full of numbers that look like decimals but behave differently: a .300 hitter, a 3.00 ERA, 6.2 innings. Each one answers one question, and each leaves something out. This guide explains what the common stats count, how to work them out from a box score, and why innings use thirds. It is for fans, scorekeepers, fantasy players, and parents of Little League players. The [[cricket-calculator]] is the sister tool for another bat-and-ball game; [[elo-calculator]] rates teams or players by results; and [[percentage-calculator]] covers other ratios.

## What it is

**Batting stats** use counts from the scorebook:

- **AVG** = hits / at-bats. At-bats leave out walks, hit by pitch and sacrifices.
- **OBP** (on-base percentage) = (hits + walks + hit by pitch) / (at-bats + walks + hit by pitch + sacrifice flies). It asks how often the batter reaches base.
- **SLG** (slugging) = total bases / at-bats, where a single is 1 base, a double 2, a triple 3 and a home run 4.
- **OPS** = OBP + SLG. It is just the two added, a quick way to combine "gets on" and "hits hard".

**Pitching stats** use innings:

- **ERA** = earned runs x innings in a game (9 in MLB) / innings pitched. It is earned runs per nine innings.
- **WHIP** = (hits + walks) / innings pitched, the number of runners allowed per inning.
- **K/9** and **BB/9** = strikeouts (or walks) x 9 / innings pitched.

**Innings are counted in outs.** Three outs make an inning, so one out is a third. The scorebook writes 6.1 for 6 and 1/3 and 6.2 for 6 and 2/3. The digit after the point is never above 2. Treat 6.2 as 6.2 and you divide by too much.

## How to use it

1. Type at-bats, hits, doubles, triples and home runs in the Batting box. Hits means all hits, singles included.
2. Add walks, hit by pitch and sacrifice flies.
3. For pitching, type innings pitched (like 7.2), earned runs, hits, walks and strikeouts.
4. Set **Innings in a game** to 9 for MLB, or 7 for softball and many youth leagues.
5. Press **Copy result** to share the numbers, or **Reset** to start again.

## A worked example

A made-up hitter has 420 at-bats and 126 hits: 24 doubles, 2 triples and 14 home runs, so 126 - 40 = 86 singles. They also have 45 walks, 3 hit by pitch and 4 sacrifice flies.

- Total bases: 86 + 2 x 24 + 3 x 2 + 4 x 14 = 86 + 48 + 6 + 56 = **196**.
- AVG = 126 / 420 = **.300**.
- OBP = (126 + 45 + 3) / (420 + 45 + 3 + 4) = 174 / 472 = **.369**.
- SLG = 196 / 420 = **.467**.
- OPS = .369 + .467 = **.835** (worked from the unrounded values, .3686 + .4667).

A made-up pitcher throws 7.2 innings: 23 outs, which is 7.667 innings. With 3 earned runs, 6 hits, 2 walks and 9 strikeouts, ERA = 3 x 9 / 7.667 = **3.52** and WHIP = 8 / 7.667 = **1.04**. K/9 is 10.57 and BB/9 is 2.35. Dividing by 7.2 by mistake would give an ERA of 3.75.

## Checked with the tools

Every number above came from the tool's own code (`src/lib/sports/baseball-stats.ts`): `batting()` gave 86 singles, 196 total bases, .300, .3686, .4667 and .8353, `ipToOuts('7.2')` gave 23 outs, and `pitching()` gave ERA 3.52, WHIP 1.04, K/9 10.57 and BB/9 2.35.

The first chart shows ERA for a pitcher with 3 earned runs and 4.0 to 9.2 innings, worked out two ways: from outs, which is correct, and by dividing by the written number. The wrong line is too high at every .1 and .2 and is off by up to 0.64 runs per nine. At 6.2 innings the correct ERA is 4.05 and the wrong one 4.35. The second chart uses `batting()` for a made-up hitter whose hits are all singles, with walks, hit by pitch and sacrifice flies fixed. OBP sits above AVG because walks count, and OPS adds slugging.

<!-- fig:innings -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Reading 6.2 innings as 6.2 instead of 6 and 2/3 gives an ERA of 4.35 instead of 4.05; the wrong line is higher at every .1 and .2." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>ERA for 3 earned runs, innings read two ways</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">ERA for 3 earned runs, innings read two ways</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="184.9" y2="184.9" style="stroke:var(--line)"/><text x="52" y="188.9" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="107.8" y2="107.8" style="stroke:var(--line)"/><text x="52" y="111.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">4.0</text><line x1="144.1" x2="144.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="144.1" y="279" text-anchor="middle" style="fill:var(--muted)">5.0</text><line x1="230.2" x2="230.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="230.2" y="279" text-anchor="middle" style="fill:var(--muted)">6.0</text><line x1="316.4" x2="316.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="316.4" y="279" text-anchor="middle" style="fill:var(--muted)">7.0</text><line x1="402.5" x2="402.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="402.5" y="279" text-anchor="middle" style="fill:var(--muted)">8.0</text><line x1="488.6" x2="488.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="488.6" y="279" text-anchor="middle" style="fill:var(--muted)">9.0</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Innings pitched (4.0 to 9.2, in the order of outs)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Earned run average</text><path d="M58 78.9L86.7 99L115.4 115.9L144.1 130.9L172.8 144.1L201.5 155.6L230.2 165.6L258.9 174.9L287.6 183L316.4 190.3L345.1 197.2L373.8 203.4L402.5 208.8L431.2 214.2L459.9 218.8L488.6 223.5L517.3 227.7L546 231.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 78.9L86.7 85.1L115.4 91.2L144.1 130.9L172.8 135.2L201.5 139L230.2 165.6L258.9 168.3L287.6 171.4L316.4 190.3L345.1 192.6L373.8 194.5L402.5 208.8L431.2 210.7L459.9 212.3L488.6 223.5L517.3 224.6L546 226.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Outs / 3 (correct)</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="229.6" y="40" style="fill:var(--muted)">Decimal (wrong)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. pitching() with ipToOuts() for 3 earned runs and 4.0 to 9.2 innings, against the common slip of dividing by the decimal. The gap is at most 0.64 runs per nine.</figcaption></figure>
<!-- /fig:innings -->

<!-- fig:rates -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="With walks and hit by pitch fixed, on-base percentage sits above batting average, and OPS adds slugging on top." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Singles only: AVG, OBP and SLG as hits grow</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Singles only: AVG, OBP and SLG as hits grow</text><line x1="58" x2="546" y1="247.9" y2="247.9" style="stroke:var(--line)"/><text x="52" y="251.9" text-anchor="end" style="fill:var(--muted)">0.20</text><line x1="58" x2="546" y1="191.3" y2="191.3" style="stroke:var(--line)"/><text x="52" y="195.3" text-anchor="end" style="fill:var(--muted)">0.40</text><line x1="58" x2="546" y1="134.8" y2="134.8" style="stroke:var(--line)"/><text x="52" y="138.8" text-anchor="end" style="fill:var(--muted)">0.60</text><line x1="58" x2="546" y1="78.3" y2="78.3" style="stroke:var(--line)"/><text x="52" y="82.3" text-anchor="end" style="fill:var(--muted)">0.80</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">140</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">160</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">180</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Hits in 420 at-bats</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rate</text><path d="M58 250.7L82.4 247.3L106.8 243.9L131.2 240.5L155.6 237.1L180 233.7L204.4 230.3L228.8 226.9L253.2 223.6L277.6 220.2L302 216.8L326.4 213.7L350.8 210.3L375.2 206.9L399.6 203.5L424 200.1L448.4 196.7L472.8 193.3L497.2 189.9L521.6 186.5L546 183.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 227.8L82.4 224.7L106.8 221.9L131.2 218.8L155.6 215.6L180 212.8L204.4 209.7L228.8 206.9L253.2 203.8L277.6 200.7L302 197.8L326.4 194.7L350.8 191.9L375.2 188.8L399.6 186L424 182.9L448.4 179.7L472.8 176.9L497.2 173.8L521.6 171L546 167.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 173.8L82.4 167.6L106.8 161.1L131.2 154.9L155.6 148.4L180 142.1L204.4 135.6L228.8 129.4L253.2 122.9L277.6 116.7L302 110.2L326.4 104L350.8 97.5L375.2 91.3L399.6 84.8L424 78.5L448.4 72L472.8 65.8L497.2 59.3L521.6 53.1L546 46.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">AVG</text><line x1="105.6" x2="117.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="121.6" y="40" style="fill:var(--muted)">OBP</text><line x1="153.2" x2="165.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 3"/><text x="169.2" y="40" style="fill:var(--muted)">OPS</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. batting() for a made-up hitter whose hits are all singles, with 45 walks, 3 hit by pitch and 4 sacrifice flies fixed. OBP counts walks, so it is above AVG while AVG is low.</figcaption></figure>
<!-- /fig:rates -->

## Where it is used

- **Scorekeeping.** Clubs and leagues work out season stats from scorebooks.
- **Fantasy and coaching.** OPS and WHIP compare players quickly; a coach can see who reaches base.
- **Youth baseball and softball.** Changing the innings in a game to 7 keeps ERA fair for shorter games.
- **Teaching ratios.** Each stat is a count divided by an opportunity count.

## Common mistakes

- **Reading 6.2 as 6.2 innings.** It is 6 and 2/3. Use outs, or the tool.
- **Using plate appearances for AVG.** AVG uses at-bats, which exclude walks and sacrifices.
- **Leaving walks out of OBP.** They are the point of OBP.
- **Entering hits without extra-base hits.** SLG then treats every hit as a single, so it is too low.

## Questions people ask

**Can OBP be below AVG?** Rarely. Walks and hit by pitch raise OBP, but sacrifice flies only add to its bottom number, so a hitter with almost no walks and several sacrifice flies can have OBP just under AVG.

**Is OPS a true average?** No. It adds two ratios with different bottoms, so it is a handy summary, not a rate of anything.

**What is a good ERA?** It depends on the league and the era, and a 3.00 in one league is not equal to a 3.00 in another. Compare within a league and season.
