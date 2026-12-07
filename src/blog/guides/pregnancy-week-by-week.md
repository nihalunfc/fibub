---
title: "How pregnancy weeks are counted, and why you are '2 weeks' at conception"
summary: "Why pregnancy is dated from the last period, how cycle length shifts the due date, how weeks and trimesters are counted, and when the usual scans and tests fall."
tools: [pregnancy-week-by-week, due-date-calculator, ovulation-calendar, health-log]
updated: 2026-12-07
sources:
  - "NHS, due date calculator and pregnancy pages (nhs.uk, checked 2026-12-05): the due date is worked out from the first day of the last period, adjusted if the cycle is not 28 days; pregnancy normally lasts 37 to 42 weeks from the first day of the last period; the 12-week and 20-week scans are offered as part of antenatal care."
  - "ACOG (acog.org, checked 2026-12-05): early term 37 weeks 0 days to 38 weeks 6 days, full term 39 weeks 0 days to 40 weeks 6 days, late term 41 weeks to 41 weeks 6 days; gestational diabetes screening usually at 24 to 28 weeks; Tdap vaccine between 27 and 36 weeks. These are general windows: your own care team sets your dates. Trimester boundaries (13 and 28 weeks) are the common convention."
---

"How many weeks am I?" sounds like a simple count, but pregnancy weeks follow a convention that surprises many people: the count starts about two weeks before the baby is conceived. This article explains how the pregnancy week by week tool dates a pregnancy, how cycle length moves the due date, and how the weeks map onto trimesters and the usual scans and tests. It is for expecting parents, partners and students of health. **It is general education and an estimate, not medical advice**: your midwife or doctor sets your own dates, and an early scan may change them. If you only need the due date, [[due-date-calculator]] is quicker; before a pregnancy, [[ovulation-calendar]] estimates fertile days; and [[health-log]] keeps notes of symptoms and appointments.

## What it is

**Day 1 is the first day of the last period.** Few people know the exact day they conceived, but most remember when their last period started, so doctors count from there. This is called **gestational age**. In a 28-day cycle, ovulation and conception happen about 14 days later, so on the day of conception you are already counted as **2 weeks 0 days** pregnant.

The **due date** is 280 days (40 weeks) after day 1. The NHS calculator adjusts it when the cycle is not 28 days: a longer cycle means later ovulation, so the due date moves later by the same number of days, and a shorter cycle moves it earlier. From a known conception date, the due date is conception + 266 days, which is the same thing counted from two weeks later.

Weeks are written as **weeks + days**: 16 weeks 1 day means 113 days since day 1 (16 × 7 + 1). The tool uses the common trimester boundaries of **13 weeks** and **28 weeks**: the first trimester is up to 12 weeks 6 days, the second from 13 weeks 0 days, the third from 28 weeks 0 days. Some clinics count the second trimester from 14 weeks, so books differ by a week.

Only a small share of babies arrive on the due date. A pregnancy normally lasts 37 to 42 weeks; ACOG calls 37 weeks 0 days to 38 weeks 6 days **early term**, 39 weeks 0 days to 40 weeks 6 days **full term** and 41 weeks **late term**.

## How to use it

1. Under **I know my**, choose first day of my last period, due date, or conception date.
2. Pick the date. For the last period, type your **usual cycle length** if it is not 28 days.
3. Read the weeks and days, the trimester, the due date and the progress bar.
4. Use **Show where I am on** to check another day, such as a future appointment.
5. Look at **Typical key dates** for the usual scan and test windows as real dates.
6. Press **Copy result** or **Print**, or **Clear** to start again.

## A worked example

Ritu's last period began on **10 August 2026**, and her cycles are usually **32 days**, 4 days longer than 28.

- Day 1 is moved 4 days later, to 14 August 2026.
- Due date: 14 August + 280 days = **21 May 2027**. With a 28-day cycle it would be 17 May.
- On **5 December 2026**, 113 days have passed since 14 August: **16 weeks 1 day**, in the **second trimester**, about 40% of the way, with 167 days to go.

Her partner remembers that they conceived around **28 August 2026**. Starting from that date gives exactly the same answer: day 1 is 14 days earlier (14 August), and the due date is 28 August + 266 days = 21 May 2027.

The typical windows in her table become real dates:

- Dating scan (10 to 14 weeks): 23 October to 26 November 2026, already past.
- Mid-pregnancy scan (18 to 21 weeks): **18 December 2026 to 14 January 2027**.
- Glucose screening (24 to 28 weeks): 29 January to 4 March 2027.
- Full term (39 weeks 0 days to 40 weeks 6 days): 14 to 27 May 2027.

## Checked with the tools

These dates came from the tool's own maths (`src/lib/everyday/pregnancy.ts`) run in Node: `pregnancy()` from the last period with a 32-day cycle, and from the conception date, both on 5 December 2026, and `weekStart()` and `weekEnd()` for each window. While checking, we found the tool moved the due date the wrong way for cycles longer or shorter than 28 days; it now moves it later for a longer cycle, as the NHS calculator and our due date calculator do, and both starting points agree.

The chart puts Ritu's whole pregnancy on a calendar: `pregnancy()` gives the week for each date, and the shaded windows come from the tool's own milestone table.

<!-- fig:calendar -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="From day 1 on 2026-08-14 to the due date 2027-05-21. On 2026-12-05 Ritu is 16 weeks 1 day. Shaded: dating 2026-10-23 to 2026-11-26; anomaly 2026-12-18 to 2027-01-14; glucose 2027-01-29 to 2027-03-04; term 2027-05-14 to 2027-05-27." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Ritu's pregnancy on the calendar</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Ritu's pregnancy on the calendar</text><rect x="175.8" y="32" width="58.9" height="202" style="fill:var(--accent-soft)"/><text x="205.2" y="46" text-anchor="middle" style="fill:var(--muted)">dating</text><rect x="270" y="32" width="47.1" height="202" style="fill:var(--accent-soft)"/><text x="293.6" y="46" text-anchor="middle" style="fill:var(--muted)">anomaly</text><rect x="340.7" y="32" width="58.9" height="202" style="fill:var(--accent-soft)"/><text x="370.2" y="46" text-anchor="middle" style="fill:var(--muted)">glucose</text><rect x="517.4" y="32" width="23.6" height="202" style="fill:var(--accent-soft)"/><text x="529.2" y="46" text-anchor="middle" style="fill:var(--muted)">term</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="185.9" y2="185.9" style="stroke:var(--line)"/><text x="52" y="189.9" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="137.8" y2="137.8" style="stroke:var(--line)"/><text x="52" y="141.8" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="89.7" y2="89.7" style="stroke:var(--line)"/><text x="52" y="93.7" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="41.6" y2="41.6" style="stroke:var(--line)"/><text x="52" y="45.6" text-anchor="end" style="fill:var(--muted)">40</text><line x1="88.3" x2="88.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="88.3" y="251" text-anchor="middle" style="fill:var(--muted)">Sep</text><line x1="138.8" x2="138.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="138.8" y="251" text-anchor="middle" style="fill:var(--muted)">Oct</text><line x1="190.9" x2="190.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="190.9" y="251" text-anchor="middle" style="fill:var(--muted)">Nov</text><line x1="241.4" x2="241.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="241.4" y="251" text-anchor="middle" style="fill:var(--muted)">Dec</text><line x1="293.6" x2="293.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="293.6" y="251" text-anchor="middle" style="fill:var(--muted)">Jan</text><line x1="345.8" x2="345.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="345.8" y="251" text-anchor="middle" style="fill:var(--muted)">Feb</text><line x1="392.9" x2="392.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="392.9" y="251" text-anchor="middle" style="fill:var(--muted)">Mar</text><line x1="445" x2="445" y1="234" y2="238" style="stroke:var(--muted)"/><text x="445" y="251" text-anchor="middle" style="fill:var(--muted)">Apr</text><line x1="495.5" x2="495.5" y1="234" y2="238" style="stroke:var(--muted)"/><text x="495.5" y="251" text-anchor="middle" style="fill:var(--muted)">May</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Date (day 1 = 14 Aug 2026)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Weeks pregnant</text><line x1="248.2" x2="248.2" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="252.2" y="60" text-anchor="start" style="fill:var(--muted)">5 Dec: 16w 1d</text><path d="M58 234L66.4 230.6L74.8 227.1L83.2 223.7L91.7 220.3L100.1 216.8L108.5 213.4L116.9 210L125.3 206.5L133.7 203.1L142.1 199.6L150.6 196.2L159 192.8L167.4 189.3L175.8 185.9L184.2 182.5L192.6 179L201 175.6L209.4 172.2L217.9 168.7L226.3 165.3L234.7 161.9L243.1 158.4L251.5 155L259.9 151.6L268.3 148.1L276.8 144.7L285.2 141.2L293.6 137.8L302 134.4L310.4 130.9L318.8 127.5L327.2 124.1L335.7 120.6L344.1 117.2L352.5 113.8L360.9 110.3L369.3 106.9L377.7 103.5L386.1 100L394.6 96.6L403 93.1L411.4 89.7L419.8 86.3L428.2 82.8L436.6 79.4L445 76L453.4 72.5L461.9 69.1L470.3 65.7L478.7 62.2L487.1 58.8L495.5 55.4L503.9 51.9L512.3 48.5L520.8 45.1L529.2 41.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Weeks pregnant on each date for Ritu (32-day cycle), from pregnancy(), with four of the typical windows from the tool's table shaded: dating scan, anomaly scan, glucose screening and full term. Typical dates only, an estimate and not medical advice; your care team sets your own.</figcaption></figure>
<!-- /fig:calendar -->

## Where it is used

- **Antenatal care.** Clinics book scans and tests by gestational week, so knowing your week helps you plan.
- **Work and leave planning.** Parental leave forms and employers often ask for the expected week of childbirth; check the official source for your country's rules.
- **Family planning.** Partners and relatives use the due date to plan travel and help.
- **Health education.** Nursing and biology students practise the same dating rules.

## Common mistakes

- **Counting from conception.** Pregnancy weeks start about two weeks earlier, from the last period.
- **Forgetting the cycle length.** A 35-day cycle moves the due date a week later than a 28-day one.
- **Treating the due date as a deadline.** Birth anywhere from 37 to 42 weeks is common.
- **Keeping the old date after a scan.** If your dating scan gives a new due date, use that one here instead.

## Questions people ask

**Why does my app say a different week from my doctor?** The doctor may have changed the date after a scan, or counted the trimesters differently.

**Is 40 weeks the same as 9 months?** Roughly. Forty weeks is 280 days, a little over nine calendar months.

**Does the tool store my dates?** No. Nothing you type is stored or sent anywhere.
