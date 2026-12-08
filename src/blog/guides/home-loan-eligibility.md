---
title: "How banks decide how much home loan you can get (FOIR explained)"
seoTitle: "How banks decide your home loan amount (FOIR)"
summary: "How Indian lenders turn your income, existing EMIs and FOIR into a maximum home loan, and what a co-applicant, tenure or rate does to the number."
tools: [home-loan-eligibility, emi-calculator, home-loan-prepayment-calculator, debt-to-income]
updated: 2026-12-08
sources:
  - "Standard EMI formula on the numbers you type. FOIR limits (commonly about 40% to 60% of income), the tenure a lender allows and the share of the price it lends are lender practice, not law; none was re-checked on an official page on 2026-12-08. Check the official source and ask your lender."
---

Before you fall for a flat, it helps to know what a bank will lend you. Lenders in India do not guess; they apply a few rules to your income and your existing loans, and the largest loan falls out of the result. This guide explains the idea behind it, in general terms, so you can read a sanction letter with some confidence. The [[home-loan-eligibility]] tool does the sums, the [[emi-calculator]] shows the EMI of a loan you already have in mind, and the [[home-loan-prepayment-calculator]] shows what extra payments save.

## What it is

The key idea is the **fixed obligations to income ratio (FOIR)**: all your monthly EMIs, including the new one, as a share of your monthly income. A lender sets a limit, often somewhere between 40% and 60%, lower for smaller incomes. That is lender practice, not a law, so it varies.

- Room for a new EMI = income x FOIR - existing EMIs and card dues.
- Maximum loan = EMI x (1 - (1 + i)^-n) / i, where i is the monthly rate (yearly rate / 12) and n is the number of months.

A longer tenure raises n and so the loan, but you pay more interest overall. A **co-applicant**, such as a spouse, adds their income to the total. The lender may also cap the loan at a share of the property price, so you pay the rest as a down payment. Credit score, age, job type and the property itself also matter.

## How to use it

1. Type your take-home income, and a co-applicant's if you will apply together.
2. Type the EMIs and card dues you already pay.
3. Type your lender's FOIR, the rate and the tenure.
4. Optionally type the property price and the lender's share.
5. Read the loan, the EMI and the table at other FOIR levels, and try a co-applicant.

## A worked example

Income Rs 75,000 a month, existing EMIs Rs 8,000, FOIR 45%, 9% a year over 25 years. The allowed total is 0.45 x Rs 75,000 = Rs 33,750, so the room for a new EMI is Rs 25,750. That repays a loan of about **Rs 30.68 lakh** (Rs 25,750 x (1 - 1.0075^-300) / 0.0075). A property at Rs 60 lakh with an 80% lender share allows up to Rs 48 lakh, so income is the limit, and you would pay about **Rs 29.3 lakh** yourself. Add a co-applicant earning Rs 40,000: the allowed total is 0.45 x Rs 1,15,000 = Rs 51,750, the new EMI Rs 43,750, and the loan about **Rs 52.1 lakh**, which the price share cap of Rs 48 lakh would then limit.

## Checked with the tools

The numbers above were run through the tool's own maths (`src/lib/money/home-loan-eligibility.ts`) in Node 22 with `eligibility()`. The chart reruns it for the Rs 75,000 income and Rs 8,000 of EMIs at 9% over 25 years and plots the loan in lakh rupees as FOIR goes from 30% to 60%, alone and with a co-applicant of Rs 40,000.

<!-- fig:foirloan -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The loan rises in a straight line with FOIR; at 45% it is about Rs 30.7 lakh alone and Rs 52.1 lakh with a co-applicant earning Rs 40,000." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Loan by FOIR, 25 years at 9%</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Loan by FOIR, 25 years at 9%</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">45</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">55</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">FOIR (% of income)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Loan (Rs lakh)</text><path d="M58 208.4L139.3 197.1L220.7 185.8L302 174.5L383.3 163.2L464.7 152L546 140.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 172.3L139.3 155L220.7 137.7L302 120.4L383.3 103.1L464.7 85.8L546 68.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">You alone</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="164.8" y="40" style="fill:var(--muted)">With a co-applicant</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Maximum loan for Rs 75,000 income and Rs 8,000 of EMIs at 9% for 25 years as the lender FOIR rises, alone and with a co-applicant earning Rs 40,000, from eligibility() in the home loan eligibility tool.</figcaption></figure>
<!-- /fig:foirloan -->

## Where it is used

- **First-time buyers:** to set a realistic budget before house-hunting.
- **Couples:** to see what a joint application changes.
- **Refinancing:** to check room for a bigger loan or a top-up.
- **Clearing debts first:** to see what paying off a card or car loan unlocks.

## Common mistakes

- **Using gross income.** Lenders often work from take-home pay or documented income; ask which.
- **Forgetting small dues.** Card minimums and personal loans count.
- **Assuming one FOIR.** Each lender has its own; compare two or three.
- **Choosing the longest tenure by habit.** It raises the loan, but the interest grows a lot.
- **Treating this as an offer.** The bank's own check decides.

## Questions people ask

**Does a better credit score raise the loan?** It can lower your rate or help approval; it does not change the FOIR arithmetic.

**Is FOIR the same everywhere?** No. Ask for the lender's number, and check the official source for any rule you rely on.

**Will rent income count?** Some lenders count part of it. Ask.
