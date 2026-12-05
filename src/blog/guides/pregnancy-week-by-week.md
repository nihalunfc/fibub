---
title: "How pregnancy weeks are counted, and why you are '2 weeks' at conception"
summary: "Why pregnancy is dated from the last period, how cycle length shifts the due date, how weeks and trimesters are counted, and when the usual scans and tests fall."
tools: [pregnancy-week-by-week, due-date-calculator, ovulation-calendar, health-log]
updated: 2026-12-05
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
