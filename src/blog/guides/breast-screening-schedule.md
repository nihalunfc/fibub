---
title: "Why breast screening starts at 40 in some countries and 50 in others"
seoTitle: "Why breast screening ages differ: 40 vs 50, 2 vs 3 years"
summary: "Why the US and Ontario screen from 40 every 2 years, the UK from 50 every 3 years and India by clinical examination from 30, what a screening programme weighs up, and what changes for women at higher risk."
tools: [breast-screening-schedule, breast-cancer-risk, oncology-questions, risk-icon-array]
updated: 2026-12-19
sources:
  - "US Preventive Services Task Force (2024), Breast Cancer: Screening, final recommendation (biennial mammography 40 to 74, grade B), uspreventiveservicestaskforce.org, checked 2026-12-19."
  - "Ontario Health, Ontario Breast Screening Program: self-referral from age 40 since October 2024, ontariohealth.ca, checked 2026-12-19."
  - "NHS, Breast screening (mammogram): invited every 3 years from 50 up to the 71st birthday, nhs.uk, checked 2026-12-19. Independent UK Panel on Breast Cancer Screening (2012), Lancet 380: 1778-1786 (benefits and overdiagnosis)."
  - "Ministry of Health and Family Welfare, India, operational guidelines for population-based screening of common NCDs (clinical breast examination every 5 years from 30 to 65), checked 2026-12-19."
  - "Hubbard RA et al. (2011), Cumulative probability of false-positive recall or biopsy recommendation after 10 years of screening mammography, Ann Intern Med 155: 481-492."
  - "Screening rules change. Check the official source where you live."
---

> **For learning, not medical advice.** Screening rules change and differ by province, state and country. Check the official source where you live, and ask a doctor if you have symptoms: screening is for women with no symptoms.

The breast screening schedule tool shows when routine screening starts and stops in the United States, Ontario, the UK and India, which ages your future screens fall at, and when your next one is due. This guide explains why those rules differ so much between countries that read the same research. If you think your risk may be higher than average, the [[breast-cancer-risk|breast cancer risk estimate]] gives a first number, the [[risk-icon-array]] shows what it means in 100 women, and the [[oncology-questions|question list]] has questions for your doctor.

## What it is

A screening programme invites healthy women for a test, usually a mammogram (an X-ray of the breast), to find cancers before they cause symptoms. Every programme has to choose three things: **the age to start, the age to stop and the gap between tests**. Each choice trades benefits against harms:

- **Benefit**: fewer deaths from breast cancer, because cancers found early are smaller and easier to treat.
- **False alarms**: recalls for more pictures or a biopsy that turn out to be nothing. In a large US study, about 6 in 10 women screened every year for ten years had at least one false alarm, and about 4 in 10 of those screened every two years.
- **Overdiagnosis**: finding slow cancers that would never have caused harm, which then get treated.
- **Cost and capacity**: radiographers, readers and machines.

In younger women breast cancer is rarer and breast tissue is denser, so each mammogram finds fewer cancers and gives more false alarms. That is why programmes used to start at 50. Cancers in women in their 40s have become more common, and newer models suggested starting earlier saves more lives, so the US moved to 40 in 2024 and Ontario let women book from 40 the same year. The UK has kept 50, with a 3-year gap, judging that the extra benefit of earlier or more frequent tests does not outweigh the harms and cost for its system.

India takes a different route: with fewer mammography machines and more cancers found late, the national programme trains health workers to do a **clinical breast examination** every 5 years from 30 to 65, and refers anyone with a finding for imaging.

## How to use it

1. Choose your **country or programme** and type your **age**.
2. Optionally give the date of your **last screen** to get the next due date.
3. Tick any **higher-risk** boxes that apply (a gene change, chest radiotherapy when young, a close relative with breast cancer, dense breasts).
4. Read your status, the list of ages your routine screens fall at, the notes and the source with the date it was checked.

## A worked example

A woman of 47 compares the rules:

- **United States** and **Ontario**: she is already in the screening ages. Counting from 40 every 2 years, her remaining routine screens fall at 48, 50, 52 and so on to 74: **14 more**. If her last mammogram was on 10 March 2026, the next is due around 10 March 2028.
- **UK**: routine invitations start at 50, in 3 years, then every 3 years to 71: **8 screens**.
- **India**: she is in the 30 to 65 range for a clinical breast examination every 5 years: **4 more** (50, 55, 60 and 65).

Same woman, very different counts: 14 against 8 over the same years.

## Checked with the tools

The chart counts the routine screens a woman would have by each age under each programme, using the tool's own rules (`src/lib/screening.ts`), starting at the first eligible age.

<!-- fig:count -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="US and Ontario reach 18 mammograms by 74; the UK reaches 8 by 71; India reaches 8 clinical examinations by 65." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Routine screens by age, by programme</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Routine screens by age, by programme</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">20</text><line x1="102.4" x2="102.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="102.4" y="279" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="191.1" x2="191.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="191.1" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="279.8" x2="279.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="279.8" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="368.5" x2="368.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="368.5" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="457.3" x2="457.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="457.3" y="279" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Age (years)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Screens so far</text><path d="M58 262L191.1 262L191.1 251.4L208.8 251.4L208.8 240.8L226.6 240.8L226.6 230.2L244.3 230.2L244.3 219.6L262.1 219.6L262.1 209L279.8 209L279.8 198.4L297.6 198.4L297.6 187.8L315.3 187.8L315.3 177.2L333.1 177.2L333.1 166.6L350.8 166.6L350.8 156L368.5 156L368.5 145.4L386.3 145.4L386.3 134.8L404 134.8L404 124.2L421.8 124.2L421.8 113.6L439.5 113.6L439.5 103L457.3 103L457.3 92.4L475 92.4L475 81.8L492.8 81.8L492.8 71.2L546 71.2L546 71.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L191.1 262L191.1 251.4L208.8 251.4L208.8 240.8L226.6 240.8L226.6 230.2L244.3 230.2L244.3 219.6L262.1 219.6L262.1 209L279.8 209L279.8 198.4L297.6 198.4L297.6 187.8L315.3 187.8L315.3 177.2L333.1 177.2L333.1 166.6L350.8 166.6L350.8 156L368.5 156L368.5 145.4L386.3 145.4L386.3 134.8L404 134.8L404 124.2L421.8 124.2L421.8 113.6L439.5 113.6L439.5 103L457.3 103L457.3 92.4L475 92.4L475 81.8L492.8 81.8L492.8 71.2L546 71.2L546 71.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 262L279.8 262L279.8 251.4L306.4 251.4L306.4 240.8L333.1 240.8L333.1 230.2L359.7 230.2L359.7 219.6L386.3 219.6L386.3 209L412.9 209L412.9 198.4L439.5 198.4L439.5 187.8L466.1 187.8L466.1 177.2L546 177.2L546 177.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L102.4 262L102.4 251.4L146.7 251.4L146.7 240.8L191.1 240.8L191.1 230.2L235.5 230.2L235.5 219.6L279.8 219.6L279.8 209L324.2 209L324.2 198.4L368.5 198.4L368.5 187.8L412.9 187.8L412.9 177.2L546 177.2L546 177.2" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">US (mammogram)</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="200.8" y="40" style="fill:var(--muted)">Ontario (mammogram)</text><line x1="347.6" x2="359.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="363.6" y="40" style="fill:var(--muted)">UK (mammogram)</text><line x1="474.4" x2="486.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:2 3"/><text x="490.4" y="40" style="fill:var(--muted)">India (clinical exam)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Number of routine screens by each age if a woman joins at the first eligible age and never misses one, from the rules in the tool (checked 19 December 2026). The US and Ontario lines overlap. India counts clinical breast examinations, not mammograms.</figcaption></figure>
<!-- /fig:count -->

By 74, a woman screened every 2 years from 40 has had 18 mammograms, while a woman in the UK programme has had 8 by 71. India's line counts examinations, not mammograms.

## Where it is used

- **Women** check when to book, especially after moving between countries.
- **Family doctors** check what to tell a new patient from abroad.
- **Public health students** compare how programmes balance benefit, harm and cost.

## Common mistakes

1. **Waiting for a screen when you have a symptom.** A lump, skin change or nipple change needs a doctor now, not a screening appointment.
2. **Assuming one rule fits a whole country.** Canadian provinces differ, and some UK areas run trials with wider ages.
3. **Stopping at the upper age without asking.** Many women can still ask to be screened; the decision depends on health.
4. **Ignoring higher risk.** A gene change or chest radiotherapy when young needs a specialist plan, often with yearly MRI.

## Questions people ask

**Do dense breasts change my schedule?** Density makes mammograms harder to read. Some places tell women their density and offer extra ultrasound or MRI; the evidence is still being gathered.

**Is a 3D mammogram (tomosynthesis) better?** It finds a few more cancers and gives fewer recalls in some studies; whether it saves more lives is still being studied.

**Why does the UK stop at 71 and the US at 74?** Both are judgement calls on the same evidence: after the early 70s, the remaining years of life gained are fewer and overdiagnosis is more common.
