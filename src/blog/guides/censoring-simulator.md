---
title: "What is censoring in survival analysis, and why it biases simple percentages"
seoTitle: "What is censoring in survival analysis? Why it matters"
summary: "Why people who leave a study or are still well at the end cannot simply be counted or dropped, how Kaplan-Meier uses them correctly, and a 400-person simulation that shows the size of the error."
tools: [censoring-simulator, survival-analysis, km-curve-reconstruction, concordance-index]
updated: 2026-12-19
sources:
  - "Kaplan EL and Meier P (1958), Nonparametric estimation from incomplete observations, J Am Stat Assoc 53: 457-481."
  - "Clark TG, Bradburn MJ, Love SB and Altman DG (2003), Survival analysis part I: basic concepts and first analyses, Br J Cancer 89: 232-238."
  - "Leung KM, Elashoff RM and Afifi AA (1997), Censoring issues in survival analysis, Annu Rev Public Health 18: 83-104 (informative censoring)."
  - "All data in this article are simulated with the tool's own code; no real patients."
---

The censoring simulator makes up a study of people followed over time, some of whom have an event (such as cancer coming back) while others leave early or are still event-free when the study ends. It then reads survival from those data three ways and compares each with the truth it was built from. This guide explains what censoring is and why it matters so much in cancer research. To analyse real data, open [[survival-analysis|survival analysis]]; to rebuild data from a published curve, use [[km-curve-reconstruction|Kaplan-Meier reconstruction]]; and to check how well a model ranks people, use the [[concordance-index|C-index]].

## What it is

In a study of time to an event, not everyone's story is finished when the data are analysed. A person is **censored** when we know they were event-free up to some time, but not what happened after. It happens in three common ways:

- **Administrative censoring.** The study closes. Someone who joined six months before the end can only be followed for six months.
- **Loss to follow-up.** Someone moves away or stops coming to clinic.
- **Competing reasons to stop**, such as withdrawing consent.

A censored time is **partial information**: "event-free for at least 18 months". Two tempting shortcuts both go wrong:

1. **Counting censored people as event-free.** Some of them would have had the event later, so the survival figure is too high.
2. **Leaving censored people out.** The ones who remain are tilted towards people who had the event early, so survival is too low.

The **Kaplan-Meier** method uses each person for exactly as long as they were watched. At each event time it asks: of the people still being followed, what share had the event? Survival is the running product of (1 − that share). A censored person counts in the denominator until their last visit, then leaves quietly. This is unbiased as long as censoring is **non-informative**: leaving the study must not be linked to how ill someone is.

## How to use it

1. Set the **number of people**, the **true median survival** and the **recruitment period**.
2. Set the **follow-up after the last person joins** and the **lost to follow-up** rate per year.
3. Choose the **time** to read survival at.
4. Read the chart: the true curve, Kaplan-Meier and the two shortcuts. Below it, the swimmer plot shows the first 25 people: a dot for an event, a bar for still event-free at the end, a cross for lost.
5. Press the button for a **new random study** to see how much each estimate moves by chance.

## A worked example

The chart below is one run: 400 made-up people with a true median survival of 30 months, recruited evenly over 24 months and followed 24 months after the last one joined, with 8 % a year lost to follow-up.

In this run, 202 people had the event, 155 were still event-free at the end and 43 were lost. At **36 months** the true event-free share is 43.5 %. Kaplan-Meier gives **43.7 %**. Counting censored people as event-free gives **51.5 %**, and leaving them out gives **23.9 %**. At 46 months, near the end of follow-up, leaving censored people out gives 2.4 % against a truth of 34.6 %: almost everyone still being followed by then is someone who had an event.

## Checked with the tools

The chart is drawn from the tool's own `simulate()`, `naive()` and Kaplan-Meier code, with the same seed the tool starts with.

<!-- fig:sim -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The Kaplan-Meier line follows the true curve; counting censored people as event-free drifts too high and leaving them out drifts too low." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>One simulated study, read three ways</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">One simulated study, read three ways</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="159.7" x2="159.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="159.7" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="261.3" x2="261.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="261.3" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Months</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Event-free (%)</text><path d="M58 50L68.2 55L78.3 59.5L88.5 65.7L98.7 73.6L108.8 78.2L119 81.6L129.2 86.2L139.3 90.8L149.5 93.1L159.7 97.2L169.8 100.1L180 104.8L190.2 107.2L200.3 113.1L210.5 117.3L220.7 120.3L230.8 122.7L241 126.9L251.2 130.6L261.3 134.8L271.5 134.8L281.7 137.2L291.8 140.3L302 140.9L312.2 144.7L322.3 146L332.5 148.1L342.7 149.6L352.8 152.6L363 156.7L373.2 158.5L383.3 160.5L393.5 163.6L403.7 167L413.8 172.2L424 175L434.2 176.7L444.3 183.8L454.5 188.3L464.7 190.9L474.8 190.9L485 190.9L495.2 190.9L505.3 190.9L515.5 190.9L525.7 190.9L535.8 190.9L546 190.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L68.2 55L78.3 59.4L88.5 65.5L98.7 73.3L108.8 77.8L119 81.1L129.2 85.5L139.3 90L149.5 92.2L159.7 96.1L169.8 98.8L180 103.3L190.2 105.5L200.3 111.1L210.5 114.9L220.7 117.7L230.8 119.9L241 123.8L251.2 127.1L261.3 131L271.5 131L281.7 133.3L291.8 136L302 136.6L312.2 139.9L322.3 141L332.5 142.7L342.7 143.8L352.8 146L363 148.8L373.2 149.9L383.3 151L393.5 152.7L403.7 154.3L413.8 156.6L424 157.7L434.2 158.2L444.3 160.4L454.5 161.6L464.7 162.1L474.8 162.1L485 162.1L495.2 162.1L505.3 162.1L515.5 162.1L525.7 162.1L535.8 162.1L546 162.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 50L68.2 55L78.3 59.5L88.5 65.8L98.7 73.8L108.8 78.4L119 81.8L129.2 86.8L139.3 91.6L149.5 94.2L159.7 98.2L169.8 101.3L180 106.1L190.2 108.4L200.3 114.8L210.5 119.3L220.7 122.4L230.8 125L241 129.2L251.2 132.7L261.3 136.9L271.5 137.1L281.7 139.5L291.8 143.3L302 144.4L312.2 150.2L322.3 154.3L332.5 159.7L342.7 162.7L352.8 168.5L363 175.5L373.2 181.4L383.3 188.4L393.5 194.1L403.7 201.2L413.8 210.8L424 218.9L434.2 223.2L444.3 231.1L454.5 238.3L464.7 243.3L474.8 248.4L485 252.9L495.2 256.7L505.3 260.5L515.5 265.6L525.7 266.6L535.8 267.7L546 272" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 50L68.2 55.1L78.3 60L88.5 64.9L98.7 69.6L108.8 74.2L119 78.7L129.2 83.1L139.3 87.5L149.5 91.7L159.7 95.8L169.8 99.8L180 103.7L190.2 107.6L200.3 111.4L210.5 115L220.7 118.6L230.8 122.1L241 125.5L251.2 128.9L261.3 132.1L271.5 135.3L281.7 138.5L291.8 141.5L302 144.5L312.2 147.4L322.3 150.3L332.5 153L342.7 155.8L352.8 158.4L363 161L373.2 163.5L383.3 166L393.5 168.4L403.7 170.8L413.8 173.1L424 175.4L434.2 177.6L444.3 179.7L454.5 181.8L464.7 183.9L474.8 185.9L485 187.9L495.2 189.8L505.3 191.7L515.5 193.5L525.7 195.3L535.8 197.1L546 198.8" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Kaplan-Meier</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="186.4" y="40" style="fill:var(--muted)">Censored counted as event-free</text><line x1="412.4" x2="424.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="428.4" y="40" style="fill:var(--muted)">Censored left out</text><line x1="560.8" x2="572.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="576.8" y="40" style="fill:var(--muted)">True curve</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>400 made-up people, true median 30 months, recruited over 24 months, followed 24 more, 8 % a year lost to follow-up (seed 7). 202 had the event, 155 were still event-free at the end and 43 were lost. Simulated data, not a real study.</figcaption></figure>
<!-- /fig:sim -->

The Kaplan-Meier line stays within a couple of points of the truth throughout. The gaps for the two shortcuts grow with time, because more and more people are censored the longer you look.

## Where it is used

- **Reading cancer trials.** A "5-year survival" figure is nearly always a Kaplan-Meier estimate. If a paper reports a plain percentage instead, ask how censored patients were handled.
- **Teaching statistics.** The simulation makes a hard idea visible in a minute.
- **Planning studies.** Longer follow-up and fewer losses make the end of the curve more reliable, and the simulator shows how much.
- **Outside medicine.** The same problem appears with machines still running, customers still subscribed or loans not yet repaid.

## Common mistakes

1. **Trusting the tail.** Near the end of follow-up very few people are left, so the curve jumps in big steps. Look at the numbers at risk.
2. **Ignoring informative censoring.** If sicker people drop out, Kaplan-Meier is too optimistic too.
3. **Reading a median that is "not reached" as infinite.** It means the curve has not fallen to 50 % within follow-up.
4. **Treating death from another cause as censoring when you want the real risk of the event.** That calls for competing-risks methods.

## Questions people ask

**Is censoring the same as missing data?** No. A censored person gave real information up to their last visit; missing data is information never collected.

**Why does the Kaplan-Meier curve go down in steps?** It only changes at the moments when events happen.

**How much censoring is too much?** There is no fixed limit, but estimates late in follow-up, where few people remain, are always uncertain.
