---
title: "How India's post office schemes pay interest: MIS, SCSS, NSC, KVP and TD compared"
seoTitle: "MIS, SCSS, NSC, KVP and TD: how post office interest works"
summary: "Why some post office schemes pay you every month and others only at the end, how yearly and quarterly compounding differ, and what Rs 2 lakh becomes in each."
tools: [post-office-savings-calculator, fd-calculator, ppf-calculator, sukanya-samriddhi-calculator]
updated: 2026-12-06
sources:
  - "Interest rates for October to December 2026 (MIS 7.4%, SCSS 8.2%, NSC 7.7%, KVP 7.5% with maturity in 115 months, Time Deposit 6.9% / 7.0% / 7.1% / 7.5% for 1, 2, 3, 5 years): Ministry of Finance, Department of Economic Affairs quarterly notification, https://dea.gov.in/budget-division/475 (checked 2026-12-05). The latest notification listed there that we could open is for Q4 FY 2025-26 (31 December 2025); press reports (Business Today, 30 September 2026) say the rates were left unchanged for October to December 2026. We could not open the October 2026 notification, so check the official source and India Post, https://www.indiapost.gov.in."
  - "Limits and payout rules (MIS Rs 9 lakh single or Rs 15 lakh joint; SCSS Rs 30 lakh; NSC and KVP no upper limit; Time Deposit quarterly compounding): Post Office Monthly Income Account Rules 2019, SCSS Rules 2019, NSC (VIII Issue) and KVP Rules 2019, India Post (checked 2026-12-05). Check the official source."
  - "Section 80C of the Income Tax Act, 1961 covers NSC, SCSS and the 5-year post office Time Deposit (old regime only). Written from fibub's knowledge of the Act and not re-checked online on 2026-12-06. Check the official source."
---

India's post office runs a family of small savings schemes backed by the Government of India, with interest rates reset every quarter. They look alike at first, but they differ in one big way: some pay your interest out as income, and others keep it and pay a lump sum at the end. This guide explains how each one works, for families comparing safe places to keep savings, retired people planning a monthly income and anyone who has been handed a post office form. To compare with a bank deposit, use the [[fd-calculator]]; for long-term, tax-free saving there is the [[ppf-calculator]]; and for a daughter's education, the [[sukanya-samriddhi-calculator]]. Rates and rules change, so check the official source before you invest.

## What it is

The five schemes fall into two groups.

**Income schemes** pay the interest out as it is earned, and give back exactly what you put in at the end.

- **Monthly Income Scheme (MIS)**: 5 years, interest every month. Each payment = deposit × rate ÷ 12. Up to Rs 9 lakh in a single account or Rs 15 lakh in a joint one.
- **Senior Citizens Savings Scheme (SCSS)**: for people aged 60 and over (some early retirees qualify), 5 years, interest every quarter. Each payment = deposit × rate ÷ 4. Up to Rs 30 lakh.

**Growth schemes** add the interest to the balance, so later interest is earned on earlier interest (**compounding**), and pay everything at the end.

- **National Savings Certificate (NSC)**: 5 years, compounded once a year. Value after n years = deposit × (1 + rate)ⁿ.
- **Time Deposit (TD)**: 1, 2, 3 or 5 years, each with its own rate, compounded every quarter. Value = deposit × (1 + rate ÷ 4)^(4 × years). Quarterly compounding makes 7.5 % a year worth about 7.71 % once a year.
- **Kisan Vikas Patra (KVP)**: described by the time it takes to **double** your money, now 115 months (9 years 7 months). That matches 7.5 % a year, compounded yearly.

The rate on the day you invest is locked for the whole term, even if later quarters change it.

## How to use it

1. Under **Pick a scheme**, choose MIS, SCSS, NSC, KVP or Time Deposit. Its current notified rate fills the **Interest rate** box.
2. Type the **Amount to invest (₹)**. The page warns if it is under the minimum, over a limit or not in the right multiple.
3. For a Time Deposit, choose 1, 2, 3 or 5 years. For MIS, choose **Single (up to Rs 9 lakh)** or **Joint (up to Rs 15 lakh)**.
4. If the rate has changed, type the new one.
5. Read **Total interest**, **You get back at the end** and the **Year by year** table, then **Copy result** or **Download the table (CSV)**.

## A worked example

A family has Rs 2,00,000 to keep safe for at least five years, at the October to December 2026 rates.

- **NSC at 7.7 %**: 2,00,000 × 1.077⁵ = **Rs 2,89,807**, so Rs 89,807 interest, paid at the end.
- **5-year TD at 7.5 %**, compounded quarterly: 2,00,000 × (1 + 0.075 ÷ 4)²⁰ = **Rs 2,89,990**. Slightly more than NSC despite the lower headline rate.
- **KVP at 7.5 %**: Rs 4,00,000 after 115 months. At the 5-year mark it is worth about Rs 2,87,137.
- **MIS at 7.4 %**: 2,00,000 × 0.074 ÷ 12 = **Rs 1,233.33 a month**, or Rs 74,000 over 5 years, with the Rs 2,00,000 returned at the end.

Their grandparents, both over 60, look at income. Rs 12,00,000 in a **joint** MIS pays 12,00,000 × 0.074 ÷ 12 = **Rs 7,400 a month**; in a single account the page would say the most is Rs 9,00,000. Rs 15,00,000 in SCSS at 8.2 % pays 15,00,000 × 0.082 ÷ 4 = **Rs 30,750 a quarter**.

## Checked with the tools

Every number above came from the calculator's own code, `calc()` and `limitMessage()` in `src/lib/money/post-office.ts`, run in Node at the rates in the tool. The chart follows Rs 2 lakh year by year.

<!-- fig:growth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="After 5 years NSC reaches Rs 289807, the Time Deposit Rs 289990, and MIS has paid Rs 74000 in interest; KVP doubles to Rs 4 lakh at 115 months." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Rs 2 lakh in four post office schemes</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Rs 2 lakh in four post office schemes</text><line x1="58" x2="546" y1="253.5" y2="253.5" style="stroke:var(--line)"/><text x="52" y="257.5" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="207.3" y2="207.3" style="stroke:var(--line)"/><text x="52" y="211.3" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="114.8" y2="114.8" style="stroke:var(--line)"/><text x="52" y="118.8" text-anchor="end" style="fill:var(--muted)">3.5</text><line x1="58" x2="546" y1="68.5" y2="68.5" style="stroke:var(--line)"/><text x="52" y="72.5" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="106.8" x2="106.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="106.8" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="204.4" x2="204.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="204.4" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="399.6" x2="399.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="399.6" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="497.2" x2="497.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="497.2" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Years</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Value (Rs lakh)</text><path d="M58 253.5L106.8 239.6L155.6 224.7L204.4 208.6L253.2 191.4L302 172.9L350.8 153L399.6 131.6L448.4 108.6L497.2 83.8L525.7 68.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 253.5L106.8 239.3L155.6 223.9L204.4 207.3L253.2 189.5L302 170.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 253.5L106.8 239.3L155.6 223.9L204.4 207.4L253.2 189.6L302 170.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 253.5L106.8 239.8L155.6 226.1L204.4 212.4L253.2 198.7L302 185.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">KVP</text><line x1="105.6" x2="117.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="121.6" y="40" style="fill:var(--muted)">Time Deposit, 5 years</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="298.8" y="40" style="fill:var(--muted)">NSC</text><line x1="330.4" x2="342.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:2 3"/><text x="346.4" y="40" style="fill:var(--muted)">MIS (interest paid out)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Rs 2,00,000 at the October to December 2026 rates (NSC 7.7 %, Time Deposit 7.5 %, KVP 7.5 %, MIS 7.4 %), from the calculator's own calc(). NSC and the Time Deposit almost overlap; MIS shows the deposit plus the monthly interest added up, not reinvested. Check the official source for today's rates.</figcaption></figure>
<!-- /fig:growth -->

NSC and the Time Deposit almost overlap, because 7.5 % compounded quarterly and 7.7 % compounded yearly come out within Rs 200 of each other. MIS is lower because the interest is paid out, not compounded, and KVP needs nearly ten years to reach its doubling. While checking, we also corrected a note on the tool page that said only NSC counts under section 80C; SCSS and the 5-year Time Deposit count too.

## Where it is used

- **Retirement income.** SCSS and MIS turn savings into a steady payment for bills.
- **Saving towards a date.** NSC or a TD of the right length matures when school fees or a wedding are due.
- **Teaching interest.** The same deposit in each scheme shows simple payout against compounding.

## Common mistakes

- **Comparing headline rates only.** A quarterly-compounded 7.5 % beats a yearly 7.5 %, and can match a yearly 7.7 %.
- **Expecting MIS to grow.** It pays the interest out; the deposit comes back unchanged.
- **Forgetting tax.** The interest is taxable income in all five schemes, and TDS can apply. Check the official source.
- **Ignoring early-closure rules.** Most schemes allow it only after a minimum time and with a deduction.

## Questions people ask

**Can MIS interest be reinvested?** Not inside MIS. Some people move it into a post office recurring deposit; the calculator does not model that.

**How does 7.5 % give 115 months?** 1.075 raised to the power 115 ÷ 12 is 2.00, so the money doubles in exactly that time.

**Do the rates change during my deposit?** No. New quarters only affect new deposits.
