---
title: "Harbour seal time budgets: two of five add up to 100 %, and the transition counts give bout lengths of 11 to 26 seconds"
summary: "A 2025 study of four harbour seals publishes time budgets and transition totals. fibub's ethogram logger reproduces the sampling protocol exactly, finds that only two of the five budgets add to 100 %, and turns the transition counts into the mean bout lengths the paper never prints."
tools: [ethogram-logger, unit-converter, descriptive-stats]
updated: 2026-12-07
sources:
  - "Briguori, M., Carlino, P., Carpino, C., Giglio, G., Leonetti, F. L., Romano, V., Castiglioni, R. and Sperone, E. (2025), From Ethogram to Flow: Behavioral Time Budgets and Transition Networks in Female Harbor Seals Under Human Care, Journal of Zoological and Botanical Gardens 6(4): 64, doi:10.3390/jzbg6040064. Licence CC BY 4.0, taken from the Crossref record for the DOI, checked 2026-12-07; the MDPI page's own rights metadata says CC BY 3.0, which MDPI returns for CC BY 4.0 articles, so we use Crossref. The Crossref record has no update-to field, so there is no retraction or correction. Values used here, all printed in the paper: scan sampling 8 March to 4 April 2022, 09:00 to 16:30, 5 min interval, 'an average of over 90 scans per day', feeding periods excluded; focal sampling 13 March to 1 April 2022, 09:00 to 16:30 with a break from 12:00 to 13:30, 15 min focal sessions, '6 h of observation per day (1 h 30 min per individual)'; group budget Moving about 65 %, Resting 28 %, Playing about 4.5 %, interaction plus social interaction plus out of view around 3 %; Zoe Moving 87 % (SUW-U 50 %, SUW-D plus SHAW 37 %), Resting about 12 % (R-D 10 %, R-V 1.5 %), play and affiliative about 1 %; Schizzo Resting 50 % (R-D 48 %), Moving 40.5 % (SUW-U 21 %, SHAW 16 %, SUW-D 4 %, ML under 0.1 %), SI-SF 1.22 %, OUT 9 %; Mohana Moving 70 % (SUW-U 35 %, SHAW 22 %, SUW-D 13 %), Playing 12 % (PL-E 11 %), Resting 18 %; Rhea Moving about 61 % (SUW-U 37 %, SUW-D 15 %), Resting 32 %, PL-C 1.58 %, SI 0.2 %, I 0.3 %, OUT under 1 %; transition totals Zoe 10,009, Schizzo 4,043, Mohana 8,557, Rhea 7,443; Schizzo R-D to SUW-U 5.37 % of his transitions. The paper's Tables S1 and S3 to S7 are supplementary files we could not read, and its ethogram table did not extract, so the behaviour names come from its running text."
paper:
  title: "From Ethogram to Flow: Behavioral Time Budgets and Transition Networks in Female Harbor Seals Under Human Care"
  authors: "Briguori M, Carlino P, Carpino C, Giglio G, Leonetti FL, Romano V, Castiglioni R, Sperone E"
  journal: "Journal of Zoological and Botanical Gardens"
  year: 2025
  doi: "10.3390/jzbg6040064"
  url: "https://www.mdpi.com/2673-5636/6/4/64"
  licence: "CC BY 4.0"
  reviewed: true
---

A time budget is one of the oldest measurements in animal behaviour and one of the easiest to check: the shares have to add up to the whole day. A 2025 paper in the *Journal of Zoological and Botanical Gardens* watched four female harbour seals for a month, scored their behaviour against an ethogram, and published a time budget for the group and for each seal, plus the number of times each seal changed what she was doing. This article runs those numbers through the [[ethogram-logger]], which is built to do exactly this arithmetic — shares, bouts, bout lengths and transitions from a timed log. The protocol itself turns out to be reproducible to the minute; two of the five budgets do not close; and the transition totals, which the paper prints only as network sizes, contain the bout lengths it never states. For the arithmetic either side of this, the [[unit-converter]] handles the percentage-to-minutes step and [[descriptive-stats]] the spread.

## The paper in brief

Four female harbour seals (*Phoca vitulina*) at an Italian facility were watched in March and early April 2022 in two ways. **Scan sampling**: every five minutes between 09:00 and 16:30, from 8 March to 4 April, the observer recorded what each seal was doing, which gives the time budget. **Focal sampling**: from 13 March to 1 April, each seal was followed continuously in 15-minute sessions, which gives the sequence of behaviours and so the transitions between them.

The authors report that moving dominates — about 65 % of the group's budget — with resting at 28 % and play at about 4.5 %, and that the four seals differ sharply: Zoe spends 87 % of her time moving, while Schizzo rests for 50 % of his. They then build a transition network per seal, with 10,009 transitions for Zoe down to 4,043 for Schizzo, and read the structure of each seal's day off it: Zoe flips between swimming belly-up and belly-down for over 46 % of her transitions, Schizzo cycles between surface swimming and underwater swimming.

## Checked with the tools

### The sampling protocol reproduces exactly

Everything about the effort is forced by the printed times, so it can be checked without any data at all.

- 09:00 to 16:30 is **450 minutes**. At a five-minute interval that is **90 intervals and 91 scans** a day.
- Take out the 12:00 to 13:30 break and the focal window is **360 minutes, exactly the 6 hours a day the paper states**.
- 360 minutes in 15-minute sessions is **24 sessions a day**; across four seals that is **6 sessions and 90 minutes each**, exactly the "1 h 30 min per individual" the paper states.
- Over the 20 days from 13 March to 1 April inclusive, that comes to **120 focal sessions and 30 hours per seal**.

Four independent statements, all consistent. This is a well-specified protocol, and the 30-hour figure per seal — which the paper never prints — is what makes everything below possible.

One sentence does not fit, though. The paper says the scan protocol "yielded an average of over 90 scans per day", and also that feeding periods were excluded. **91 is the ceiling**, reached only if nothing at all is taken out of the 09:00-to-16:30 window. Every five minutes of feeding removed costs one scan, so an average above 90 and an exclusion of feeding periods cannot both hold unless feeding happened outside the observation window. It is a small thing, but it is the kind of small thing that decides whether a reader can work out the denominator: at 91 scans a day for 28 days the study has at most **2,548 scans**.

### Only two of the five budgets add up to 100 %

Added up as printed, the five time budgets give **100.5 %** (group), **100.0 %** (Zoe), **100.72 %** (Schizzo), **100.0 %** (Mohana) and at most **96.08 %** (Rhea, taking her "less than 1 %" out of view as a full 1 %).

<!-- fig:sums -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The five time budgets the paper prints add up to 100.5, 100, 100.72, 100 and 96.08 per cent. Only two reach exactly 100." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Each published time budget, added up</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Each published time budget, added up</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">94</text><line x1="58" x2="546" y1="212.1" y2="212.1" style="stroke:var(--line)"/><text x="52" y="216.1" text-anchor="end" style="fill:var(--muted)">96</text><line x1="58" x2="546" y1="162.2" y2="162.2" style="stroke:var(--line)"/><text x="52" y="166.2" text-anchor="end" style="fill:var(--muted)">98</text><line x1="58" x2="546" y1="112.4" y2="112.4" style="stroke:var(--line)"/><text x="52" y="116.4" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="62.5" y2="62.5" style="stroke:var(--line)"/><text x="52" y="66.5" text-anchor="end" style="fill:var(--muted)">102</text><line x1="97" x2="97" y1="262" y2="266" style="stroke:var(--muted)"/><text x="97" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="194.6" x2="194.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="194.6" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="292.2" x2="292.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="292.2" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="389.8" x2="389.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="389.8" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="487.4" x2="487.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="487.4" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Budget (1 group, 2 Zoe, 3 Schizzo, 4 Mohana, 5 Rhea)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Sum of the printed shares (%)</text><line x1="58" x2="546" y1="112.4" y2="112.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="107.4" text-anchor="end" style="fill:var(--muted)">a whole day of behaviour</text><circle cx="97" cy="99.9" r="4.4" style="fill:var(--c-tools);opacity:1"/><circle cx="194.6" cy="112.4" r="4.4" style="fill:var(--c-tools);opacity:1"/><circle cx="292.2" cy="94.4" r="4.4" style="fill:var(--c-tools);opacity:1"/><circle cx="389.8" cy="112.4" r="4.4" style="fill:var(--c-tools);opacity:1"/><circle cx="487.4" cy="210.1" r="4.4" style="fill:var(--c-tools);opacity:1"/><circle cx="208.3" cy="124.8" r="3.4" style="fill:var(--ink);opacity:1"/><circle cx="305.9" cy="79.4" r="3.4" style="fill:var(--ink);opacity:1"/><circle cx="403.5" cy="112.4" r="3.4" style="fill:var(--ink);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-tools)"/><text x="74" y="40" style="fill:var(--muted)">Main categories</text><circle cx="197" cy="36" r="4" style="fill:var(--ink)"/><text x="208" y="40" style="fill:var(--muted)">Sub-behaviours where printed</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The five time budgets in the paper, each added up. Blue points are the main behaviour categories; black points, offset slightly to the right, are the sub-behaviours where the paper prints them. The dashed line is 100 per cent, which a complete time budget has to reach.</figcaption></figure>
<!-- /fig:sums -->

Two of the five close. The group's 100.5 % and Schizzo's 100.72 % are small overshoots, consistent with each share having been rounded on its own. Rhea's budget is the one that matters: it is **about four percentage points short**, which on a 30-hour focal record is **more than an hour of unaccounted behaviour**.

The sub-behaviours give the same picture more sharply. Schizzo's moving sub-categories (SUW-U 21 %, SHAW 16 %, SUW-D 4 %, ML under 0.1 %) add to **41.1 %** against a stated Moving total of **40.5 %**, and his full sub-behaviour list reaches **101.32 %**. Zoe's resting parts (R-D 10 %, R-V 1.5 %) add to 11.5 % against a stated "about 12 %". Mohana's budget is the clean one: her three moving parts add to exactly 70 %, her play parts to exactly 12 %, and her categories to exactly 100 %. For Rhea the two printed moving parts (SUW-U 37 %, SUW-D 15 %) add to 52 % against a moving total of about 61 %, so her surface swimming is an unprinted **9 %**.

Feeding each published budget into the Ethogram logger's `analyse` makes the arithmetic visible as clock time. Build a 30-hour focal record whose shares are exactly the printed ones and the tool reports the session length back: **30.000 hours for Zoe and Mohana, 30.216 hours for Schizzo and 28.824 hours for Rhea**. Schizzo's day is 13 minutes too long and Rhea's is 70 minutes too short. A time budget that does not close cannot be turned back into a day.

### The transition counts are bout lengths in disguise

A focal record is a chain of bouts. Each focal session starts a bout, and every transition starts another, so the number of bouts is the transition count plus the number of sessions — 120 per seal here. Divide the 30 hours by that and you have the **mean bout length**, which the paper does not report:

| Seal | Transitions | Bouts (transitions + 120 sessions) | Mean bout length | State changes per minute | Resting share |
| --- | --- | --- | --- | --- | --- |
| Zoe | 10,009 | 10,129 | **10.7 s** | 5.56 | 12 % |
| Mohana | 8,557 | 8,677 | **12.4 s** | 4.75 | 18 % |
| Rhea | 7,443 | 7,563 | **14.3 s** | 4.13 | 32 % |
| Schizzo | 4,043 | 4,163 | **25.9 s** | 2.25 | 50 % |

The order is exactly the order of resting share, and nothing in the paper forced that: the budgets come from scan sampling and the transition totals from focal sampling, two separate data sets. The seal who rests half her day changes behaviour once every 26 seconds; the seal who swims 87 % of the time changes every 11 seconds. The two measurements agree with each other, which is the strongest internal evidence in the paper that both were scored consistently (Figure 2).

<!-- fig:bouts -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Mean bout length against resting share for the four seals, with each seal's transition total in brackets. Zoe rests 12 per cent of the time and changes behaviour every 10.66 seconds; Schizzo rests 50 per cent and changes every 25.94 seconds." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The quieter the seal, the longer her bouts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The quieter the seal, the longer her bouts</text><line x1="58" x2="546" y1="214.8" y2="214.8" style="stroke:var(--line)"/><text x="52" y="218.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="166.7" y2="166.7" style="stroke:var(--line)"/><text x="52" y="170.7" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="118.6" y2="118.6" style="stroke:var(--line)"/><text x="52" y="122.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="70.5" y2="70.5" style="stroke:var(--line)"/><text x="52" y="74.5" text-anchor="end" style="fill:var(--muted)">25</text><line x1="78.3" x2="78.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="78.3" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="180" x2="180" y1="234" y2="238" style="stroke:var(--muted)"/><text x="180" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="281.7" x2="281.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="281.7" y="251" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="383.3" y="251" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="485" x2="485" y1="234" y2="238" style="stroke:var(--muted)"/><text x="485" y="251" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Resting share of the time budget (%)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Mean bout length (seconds)</text><circle cx="98.7" cy="208.4" r="4.4" style="fill:var(--c-tools);opacity:1"/><circle cx="485" cy="61.4" r="4.4" style="fill:var(--c-tools);opacity:1"/><circle cx="159.7" cy="191.2" r="4.4" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="173.6" r="4.4" style="fill:var(--c-tools);opacity:1"/><circle cx="98.7" cy="208.4" r="0.1" style="fill:var(--c-tools);opacity:1"/><text x="106.7" y="212.4" text-anchor="start" style="fill:var(--ink)">Zoe (10,009)</text><circle cx="485" cy="61.4" r="0.1" style="fill:var(--c-tools);opacity:1"/><text x="493" y="65.4" text-anchor="start" style="fill:var(--ink)">Schizzo (4,043)</text><circle cx="159.7" cy="191.2" r="0.1" style="fill:var(--c-tools);opacity:1"/><text x="167.7" y="195.2" text-anchor="start" style="fill:var(--ink)">Mohana (8,557)</text><circle cx="302" cy="173.6" r="0.1" style="fill:var(--c-tools);opacity:1"/><text x="310" y="177.6" text-anchor="start" style="fill:var(--ink)">Rhea (7,443)</text><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Mean bout length for each seal, worked out from her printed transition total and the paper's stated focal effort, against her printed resting share. Transition totals are in brackets. The focal window is 30 hours per seal; a shorter window shortens every bout in proportion.</figcaption></figure>
<!-- /fig:bouts -->

These are mean bouts across all behaviours. One per-behaviour bout length can be bounded without any assumption. Schizzo spends 48 % of his time in ventral resting, which on 30 hours is **14 hours 24 minutes**, and the paper says 5.37 % of his 4,043 transitions run from ventral resting to belly-up swimming — **217 transitions**. A behaviour's bout count is at least the number of transitions out of it, so his mean ventral-resting bout is **at most 239 seconds, about 4 minutes**, and shorter to the extent that he leaves resting for anything else. A seal that rests half the day in four-minute pieces is a very different animal from one that rests in half-hour pieces, and that distinction is recoverable from numbers already in print.

### What a published percentage is worth

Two last conversions, both of which the tool does as a matter of course. On 30 hours per seal, the small shares become readable: **1.22 % is 22 minutes**, 1.58 % is 28 minutes, 0.3 % is 5 minutes 24 seconds, 0.2 % is 3 minutes 36 seconds, and "under 0.1 %" is under 1 minute 48 seconds. Schizzo's 9 % out of view is **2 hours 42 minutes**.

And on the precision side: a share measured by 2,548 independent scans carries a 95 % interval of about **±1.9 percentage points at 65 %**, ±1.7 at 28 % and ±0.8 at 4.5 %. Those are floors, not estimates — consecutive scans five minutes apart on a resting seal are not independent, so the real intervals are wider. A budget printed as "1.22 %" is therefore stating far more precision than 2,548 scans can support, and the paper gives no intervals at all. That is the single easiest improvement available to a study of this shape: print the denominator and the interval beside each share.

| Check | The paper says | Our tool gives |
| --- | --- | --- |
| Scans per day | "an average of over 90" | 91 is the ceiling, and excluding feeding puts it below 90 |
| Focal hours per day | "6 h (1 h 30 min per individual)" | 360 min from the printed window; 90 min each across 4 seals — exact |
| Focal effort per seal | not stated | 120 sessions, 30 hours |
| Budgets adding to 100 % | 5 budgets printed | 100.5, 100.0, 100.72, 100.0 and at most 96.08 |
| Rhea's surface swimming | not printed | about 9 %, from 61 − (37 + 15) |
| Mean bout length | not printed | 10.7 s (Zoe) to 25.9 s (Schizzo), ordered by resting share |
| Schizzo's ventral-resting bout | not printed | at most 239 s |

## How we made the graphs

The charts and every number in this article come from `scripts/blog-figures/harbor-seal-time-budgets-sum-to-100-7-and-what-a-transition-count-implies.mjs` in fibub's public code. It calls `analyse` from `src/lib/sci/ethogram.ts`, the maths behind the [[ethogram-logger]], and does the protocol arithmetic from the paper's printed times.

The focal records we hand to `analyse` are **reconstructions, not the paper's data**. Each one is built to have exactly the printed shares and exactly the printed transition total; the busiest category takes every other bout and the rest share the gaps in proportion to their shares, which is **our assumption**, made only so that no behaviour follows itself and the transition count lands on the paper's figure. The per-behaviour bout lengths that follow from that assumption are not reported here; the overall mean bout length is, because it depends only on the total time and the bout count.

The 30 hours per seal assumes focal sessions ran on each of the 20 days from 13 March to 1 April, at the 6 hours a day the paper states. If sessions ran on fewer days, every bout length above shrinks in proportion — at 14 days of 20 they would read 7.5 s to 18.2 s — but the ordering and the ratios between the seals do not move. The binomial intervals assume independent scans, which is why we call them floors.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs `tests/sci-tools/ethogram-logger.mjs`, which pins the logger against an independent Python check that samples the running state on a one-millisecond grid:

- on a made-up ten-minute session, every behaviour's total time, share, bout count, mean, median, shortest and longest bout, plus the event counts and the per-minute rate;
- the handling of a stop, a repeated key, a state still running at the end of the session, and behaviours in the ethogram that never occurred;
- **new with this article**: a 30-hour record built from Schizzo's printed shares must come back 108,777.6 seconds long (30.216 hours) rather than 108,000, and one built from Rhea's must come back 103,766.4 seconds (28.824 hours), so a budget that does not add to 100 % cannot be represented as a day; and a record of 4,163 alternating bouts in 30 hours must give a mean bout of 25.94 seconds.

## Check it yourself

On the [[ethogram-logger]]:

1. In the ethogram box, define Schizzo's four categories as states, one per line: **r, Resting, state**; **m, Moving, state**; **s, SI-SF, state**; **o, OUT, state**.
2. You do not need to sit through 30 hours to see the point. Scale the session down by 3,600: one second now stands for an hour. Start the session and press **r** for 0.50 s, **m** for 0.405 s, **s** for 0.0122 s and **o** for 0.09 s, then stop.
3. The time budget comes back as 50 %, 40.5 %, 1.22 % and 9 % — and the session length reads **1.007 s**, not 1.000. That 0.7 % is the overshoot in the published budget.
4. For the bout arithmetic, the number you want is the tool's **mean bout** column: 30 hours divided by 4,163 bouts is 25.9 seconds, and the tool's bout count is always the transition count plus one per session.

## What researchers can use it for

- **Add up a published time budget before reading anything into it.** It takes ten seconds and it is the only check that needs no access to the data. Two budgets in five not closing is not unusual in the behaviour literature.
- **Check the sub-categories against their parent.** A parent total and its parts are two measurements of one thing. Schizzo's parts beat his parent by 0.6 percentage points, which says the rounding was done twice.
- **A missing sub-category can often be recovered by subtraction** — Rhea's 9 % of surface swimming is 61 − (37 + 15) — provided the parent total closes.
- **A transition count is a bout count, and a bout count is a time scale.** Total time divided by (transitions + sessions) is the mean bout length, and it is often the most behaviourally meaningful number in a paper that does not print it.
- **A single transition probability bounds a bout length from above.** The count of transitions out of a behaviour is a lower bound on its bout count, so time-in-behaviour divided by that count is an upper bound on the mean bout.
- **Print the denominator.** A share without the number of scans behind it cannot be given an interval by anyone, including the authors.

## The fine print

This is an arithmetic audit of numbers printed in the paper, not a reanalysis of the seals' behaviour and certainly not an assessment of their care. We did not see the raw logs, the ethogram table or the supplementary files, which hold the full per-behaviour breakdown and the transition matrices; several of those would settle questions this article can only bound. Nothing here is advice about animal husbandry, veterinary care or welfare, and nothing here contradicts the paper's behavioural conclusions, which rest on the structure of the transition networks rather than on the last decimal of a share.

Where the paper writes "approximately", "about" or "less than", we used the stated figure and said so. The budget sums are therefore sums of rounded numbers, and a 0.5-point overshoot across four categories is exactly what independent rounding produces; the four-point shortfall in Rhea's budget is not. The 30-hour focal total is derived from the paper's own statement of 6 hours a day over a 20-day window and is the one input here that could be wrong if sessions were missed; the effect of that is given above.

The paper is open access under CC BY 4.0 (Crossref) and has no retraction or correction notice. MDPI's page metadata reports CC BY 3.0, which it does for CC BY 4.0 articles generally, so we took the licence from Crossref.
