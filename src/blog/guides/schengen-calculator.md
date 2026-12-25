---
title: "How the Schengen 90 in 180 rule really counts your days"
seoTitle: "How the Schengen 90 in 180 Day Rule Counts Your Stay"
summary: "The rolling 180-day window explained: why days drop out, how to find your last legal day, and when you can return, with a worked example."
tools: [schengen-calculator, tax-residency-days, citizenship-days, flight-time-calculator]
updated: 2026-12-08
sources:
  - "European Commission, Migration and Home Affairs, border crossing and short-stay calculator pages (home-affairs.ec.europa.eu and ec.europa.eu/assets/home/visa-calculator, checked 2026-12-08 through a stored copy of each page): short stays are limited to 90 days in any 180-day period; the Entry/Exit System has been fully operational since 10 April 2026. The EU calculator is 'a helping tool only'. Check the official source."
  - "ETIAS: the page opened gave no start date, so none is stated here; check the official source. The day counting is fibub's own arithmetic."
---

If you visit Europe without a long-stay visa, the rule that limits you is easy to say and hard to count: 90 days in any 180. This article explains the counting, so that the [[schengen-calculator]] gives you answers you understand. If you also track days for tax, [[tax-residency-days]] counts a different kind of day, and [[citizenship-days]] counts days for a residency clock. To plan the journey itself, [[flight-time-calculator]] helps with the flights.

## What it is

The rule applies to short stays in the Schengen area, a group of European countries with shared border rules. It says a visitor may spend at most 90 days there in any period of 180 days. Two things make it tricky.

**The window moves.** There is no fixed "180-day period" starting on 1 January. On every day, an officer can look back 179 days and the day itself, 180 in all, and count the days you were inside. That count must never be above 90. A rule that must hold on every day is stricter than one that is checked once.

**Days leave the window.** When a day is more than 179 days old it stops counting. That is why people who have used up their 90 days can come back later: the old days slide out of the back of the window one at a time.

**Entry and exit days both count** as days in the area, even if you were there only for part of the day. A trip from the 1st to the 5th is 5 days, not 4.

## How to use it

1. List every trip to the Schengen area in roughly the last six months, with the entry and exit date.
2. Add the trips you are planning, too.
3. Choose the date to check. The window is that day and the 179 days before it.
4. Read the days used. Anything under 90 is what you have left.
5. Type the day you plan to arrive. The tool shows how many days in a row you may stay and your latest legal exit.
6. Type how long you want to stay. The tool shows the first arrival date that fits.

## A worked example

A visitor made three trips in 2027: 5 January to 3 February (30 days), 1 to 20 March (20 days) and 10 May to 8 June (30 days). On 20 June 2027 the window runs from 23 December 2026 to 20 June, and all three trips are inside it: 80 days used, 10 left.

- Staying on from 20 June, the visitor may stay only 10 days, with a last legal day of 29 June.
- A 14-day stay does not fit until 24 June. From that date the early January days start to slide out of the back of the window.
- Arriving on 1 July allows 40 days, up to 9 August, because January's 30 days are gone by early July.

## Checked with the tools

The example numbers above were run through the tool's own code (`src/lib/everyday/schengen-calculator.ts`): `analyse()` gave 80 used, 10 left, a 10-day stay from 20 June with the last day 29 June, a first 14-day entry on 24 June, and a 40-day stay from 1 July. The chart uses the same `usedOn()` function to plot the rolling count for the tool page's example trips, with and without a planned 25-day stay.

<!-- fig:window -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With trips of 45 and 20 days the count peaks at 65. Adding a 25-day stay from 8 December brings it to exactly 90 on 1 January, then it falls as September drops out." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Days used in the rolling 180 days</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Days used in the rolling 180 days</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="183.1" x2="183.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="183.1" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="308.3" x2="308.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="308.3" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="433.4" x2="433.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="433.4" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Days since 1 Sep 2026</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days used</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="65.2" text-anchor="end" style="fill:var(--muted)">limit: 90</text><path d="M58 250L63 245.9L68 241.9L73 237.9L78 233.8L83 229.8L88 225.7L93 221.7L98 217.7L103 213.6L108.1 209.6L113.1 205.5L118.1 201.5L123.1 197.5L128.1 193.4L133.1 189.4L138.1 185.3L143.1 181.3L148.1 177.3L153.1 173.2L158.1 169.2L163.1 165.1L168.1 161.1L173.1 161.1L178.1 161.1L183.1 161.1L188.1 161.1L193.1 161.1L198.1 161.1L203.1 161.1L208.2 161.1L213.2 161.1L218.2 161.1L223.2 161.1L228.2 161.1L233.2 159.1L238.2 155L243.2 151L248.2 147L253.2 142.9L258.2 138.9L263.2 134.8L268.2 130.8L273.2 126.8L278.2 122.7L283.2 120.7L288.2 120.7L293.2 120.7L298.2 120.7L303.3 120.7L308.3 120.7L313.3 120.7L318.3 120.7L323.3 120.7L328.3 120.7L333.3 120.7L338.3 120.7L343.3 120.7L348.3 120.7L353.3 120.7L358.3 120.7L363.3 120.7L368.3 120.7L373.3 120.7L378.3 120.7L383.3 120.7L388.3 120.7L393.3 120.7L398.3 120.7L403.4 120.7L408.4 120.7L413.4 120.7L418.4 120.7L423.4 120.7L428.4 120.7L433.4 120.7L438.4 120.7L443.4 120.7L448.4 120.7L453.4 120.7L458.4 120.7L463.4 120.7L468.4 120.7L473.4 120.7L478.4 120.7L483.4 120.7L488.4 120.7L493.4 120.7L498.5 120.7L503.5 120.7L508.5 122.7L513.5 126.8L518.5 130.8L523.5 134.8L528.5 138.9L533.5 142.9L538.5 147L543.5 151" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 250L63 245.9L68 241.9L73 237.9L78 233.8L83 229.8L88 225.7L93 221.7L98 217.7L103 213.6L108.1 209.6L113.1 205.5L118.1 201.5L123.1 197.5L128.1 193.4L133.1 189.4L138.1 185.3L143.1 181.3L148.1 177.3L153.1 173.2L158.1 169.2L163.1 165.1L168.1 161.1L173.1 161.1L178.1 161.1L183.1 161.1L188.1 161.1L193.1 161.1L198.1 161.1L203.1 161.1L208.2 161.1L213.2 161.1L218.2 161.1L223.2 161.1L228.2 161.1L233.2 159.1L238.2 155L243.2 151L248.2 147L253.2 142.9L258.2 138.9L263.2 134.8L268.2 130.8L273.2 126.8L278.2 122.7L283.2 120.7L288.2 120.7L293.2 120.7L298.2 120.7L303.3 118.7L308.3 114.6L313.3 110.6L318.3 106.6L323.3 102.5L328.3 98.5L333.3 94.4L338.3 90.4L343.3 86.4L348.3 82.3L353.3 78.3L358.3 74.2L363.3 70.2L368.3 70.2L373.3 70.2L378.3 70.2L383.3 70.2L388.3 70.2L393.3 70.2L398.3 70.2L403.4 70.2L408.4 70.2L413.4 70.2L418.4 70.2L423.4 70.2L428.4 70.2L433.4 70.2L438.4 70.2L443.4 70.2L448.4 70.2L453.4 70.2L458.4 70.2L463.4 70.2L468.4 70.2L473.4 70.2L478.4 70.2L483.4 70.2L488.4 70.2L493.4 70.2L498.5 70.2L503.5 70.2L508.5 72.2L513.5 76.3L518.5 80.3L523.5 84.3L528.5 88.4L533.5 92.4L538.5 96.5L543.5 100.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Two trips only</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">Plus a 25-day stay from 8 Dec</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From usedOn() in the Schengen calculator. The count is the days spent in the 180 days ending on each date. The 25-day stay reaches 90 on 1 January and no further, which is the latest legal exit the tool gives.</figcaption></figure>
<!-- /fig:window -->

Notice that the plan stops at exactly 90 and the count then falls without any action from the traveller. That is the sliding window at work.

## Where it is used

Remote workers and digital nomads who hop between Europe and elsewhere use it to split their year. Retirees who spend winters in Spain or Portugal plan each season by it. Students on exchange, business travellers, cruise passengers and anyone with family in Europe meet it too. People who split time between two homes use it to see when the other home becomes available again.

## Common mistakes

- **Counting calendar halves.** The window is not January to June. It moves every day.
- **Forgetting part days.** The days you arrive and leave count in full.
- **Leaving out short trips.** A weekend in Paris in the window still takes 3 days.
- **Treating the tool as permission.** It is a planning aid. Border officers decide, and the EU's Entry/Exit System records your entries and exits automatically. Check the official source for your passport's rules.
- **Mixing up rules.** Residents, long-stay visa holders and some bilateral agreements follow other rules; this guide covers the short-stay rule only.

## Questions people ask

**Do I have to leave for 90 days to reset the clock?** No. There is no reset. Each day drops out of the window 180 days after it. A short break only helps once enough old days have dropped out.

**Does time in Ireland or the UK count?** They are outside the Schengen area for this rule. Check the official source for the current list of countries.

**What if my plans change?** Change the dates and the answer updates at once. Nothing you type leaves the page.
