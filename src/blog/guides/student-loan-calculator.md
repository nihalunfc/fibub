---
title: "How UK student loan repayments work: thresholds, interest and write-off"
seoTitle: "How UK student loan repayments and write-off work"
summary: "Why UK student loan repayments depend on pay, not the balance, how interest and the write-off date decide the total, and why some people never clear it."
tools: [student-loan-calculator, uk-income-tax, uk-pension-relief, loan-payoff-planner]
updated: 2026-12-07
sources:
  - "Repayment thresholds for 2026/27 (Plan 1 £26,900, Plan 2 £29,385, Plan 4 £33,795, Plan 5 £25,000 a year, 9% of pay above; Postgraduate Loan £21,000, 6%): GOV.UK, Repaying your student loan, https://www.gov.uk/repaying-your-student-loan/what-you-pay (checked 2026-12-05). Check the official source."
  - "Interest from 1 September 2026 (RPI 4.1%; Plan 2 and Postgraduate Loan capped at 6%): GOV.UK, Student loans interest rates and repayment threshold announcement, https://www.gov.uk/government/news/student-loans-interest-rates-and-repayment-threshold-announcement--7 (checked 2026-12-05). The page does not give Plan 2's income bands, so the interest box is yours to set; the default for Plan 2 is the lowest rate, 4.1%."
  - "Write-off: GOV.UK, https://www.gov.uk/repaying-your-student-loan/when-your-student-loan-gets-written-off-or-cancelled (checked 2026-12-05): Plan 1 after 25 years, Plan 2 and Postgraduate after 30, Plan 4 after 30, Plan 5 after 40, counted from the April you were first due to repay. Older Plan 1 and Plan 4 loans can be written off at 65; this tool does not model that. Plan 1's threshold rises to £28,005 from April 2027, which the tool does not apply unless you raise the thresholds box."
---

A UK student loan does not behave like a bank loan. What you pay each month depends only on what you earn, interest keeps being added, and whatever is left on the write-off date is cancelled. So the balance tells you surprisingly little about what you will actually repay. This article explains the rules behind the UK student loan calculator, for graduates, students choosing a course and parents helping them. It is general education, not financial advice, and the figures change each year, so check the official source. To see the deduction on a payslip next to tax and National Insurance, use [[uk-income-tax]]; to see how salary sacrifice into a pension lowers the pay the loan is worked out on, try [[uk-pension-relief]]; and for an ordinary loan you can clear early, see [[loan-payoff-planner]].

## What it is

There are several loan **plans**, set by where and when you started studying. Each has a yearly **threshold**. For 2026/27:

- Plan 1: £26,900. Plan 2: £29,385. Plan 4 (Scotland): £33,795. Plan 5 (courses from August 2023 in England): £25,000.
- All of these take **9%** of pay above the threshold.
- A Postgraduate Loan takes **6%** of pay above £21,000, on top of any undergraduate plan.

So the yearly repayment is:

**Repayment = rate × (pay − threshold)**, and nothing if pay is under the threshold.

**Interest** is added to the balance every month. From 1 September 2026 it is 4.1% (the RPI figure) for most plans; Plan 2 can be higher for higher earners, up to 6%, and the Postgraduate Loan is 6%.

**Write-off** cancels what is left after a fixed time from the April you first had to repay: 25 years for Plan 1, 30 for Plans 2 and 4 and the Postgraduate Loan, 40 for Plan 5.

Put these together and there are two kinds of borrower. If your repayments are bigger than the interest, the balance falls and you clear it; a higher salary clears it faster. If interest is bigger than your repayments, the balance grows, and you simply pay 9% above the threshold until the write-off date. For that second group, the loan works much more like a time-limited extra tax on income than a debt.

## How to use it

1. Choose your plan, then type the balance and your yearly salary.
2. Set a yearly pay rise; 3% is a common guess, but try a few.
3. Tick the Postgraduate Loan box if you have one and type its balance.
4. Open **More options** to set the interest rate, how fast thresholds rise and how many years you have already been repaying.
5. Read the amount taken each month now, the total you repay, the number of years and the amount written off, with one table row per loan.
6. Press **Copy result** to keep a one-line summary.

## A worked example

Alex has a **Plan 5** loan of **£50,000**. We use 4.1% interest, thresholds rising 3% a year, and pay rising 3% a year.

**On a starting salary of £32,000:**

- 9% × (£32,000 − £25,000) = £630 a year, which is **£52.50 a month**.
- The first year's interest is about £2,050 (4.1% of £50,000), more than three times the repayment, so the balance grows.
- Over 40 years Alex repays **£47,503**. Interest of £152,150 is added along the way, and **£154,647** is written off at the end.

**On a starting salary of £45,000:**

- 9% × £20,000 = £1,800 a year, or **£150 a month**.
- The loan is cleared after **34.1 years**, with **£104,194** repaid in total, of which £54,194 is interest.

The higher earner repays more than twice as much, even though both borrowed the same amount.

**Change one guess:** keep £32,000 but let pay rise 4% a year while thresholds rise only 2%. Now the total repaid jumps to **£137,769**, and only **£5,386** is written off. The gap between pay growth and threshold growth matters more than the balance.

## Checked with the tools

All figures were run through the calculator's own maths (`src/lib/money/uk-student-loan.ts`) in Node: `simulate()` steps month by month (interest first, then the deduction) for each case, and `monthlyDeduction()` gives the £52.50 and £150 figures. The thresholds come from the same table the UK income tax calculator uses.

The chart repeats Alex's case at every starting salary from £20,000 to £80,000. At £25,000 or less nothing is repaid, because that is the starting threshold; repayments then rise to a peak of £115,364 at £42,000, the highest salary that still reaches the 40-year write-off, and fall for higher earners, who clear the loan sooner and so pay less interest.

<!-- fig:salary -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="With pay and thresholds both rising 3 percent a year, total repayments climb from £0k at £20,000 to a peak of about £115k at £42k, then fall as higher earners clear the loan sooner." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Plan 5, £50,000: what you repay by starting salary</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Plan 5, £50,000: what you repay by starting salary</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="172.2" y2="172.2" style="stroke:var(--line)"/><text x="52" y="176.2" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="102.4" y2="102.4" style="stroke:var(--line)"/><text x="52" y="106.4" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="139.3" x2="139.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="139.3" y="259" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="220.7" x2="220.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="220.7" y="259" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="383.3" x2="383.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="383.3" y="259" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="464.7" x2="464.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="464.7" y="259" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Starting salary (£ thousand)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">£ thousand over the loan</text><line x1="58" x2="546" y1="207.1" y2="207.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="202.1" text-anchor="end" style="fill:var(--muted)">amount borrowed</text><path d="M58 242L74.3 242L90.5 242L106.8 237.3L123.1 227.8L139.3 218.3L155.6 208.8L171.9 199.4L188.1 189.9L204.4 180.4L220.7 170.9L236.9 161.5L253.2 165.5L269.5 172.4L285.7 177.3L302 181.1L318.3 184L334.5 186.3L350.8 188.2L367.1 189.8L383.3 191.1L399.6 192.3L415.9 193.3L432.1 194.2L448.4 194.9L464.7 195.6L480.9 196.2L497.2 196.8L513.5 197.3L529.7 197.7L546 198.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 62.5L74.3 62.5L90.5 62.5L106.8 72.8L123.1 93.2L139.3 113.6L155.6 134L171.9 154.5L188.1 174.9L204.4 195.3L220.7 215.7L236.9 236.2L253.2 242L269.5 242L285.7 242L302 242L318.3 242L334.5 242L350.8 242L367.1 242L383.3 242L399.6 242L415.9 242L432.1 242L448.4 242L464.7 242L480.9 242L497.2 242L513.5 242L529.7 242L546 242" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Repaid</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">Written off</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>simulate() run for a £50,000 Plan 5 loan at 4.1 % interest, with pay and thresholds both rising 3 % a year, at every £2,000 of starting salary from £20,000 to £80,000. Guesses, not forecasts; check the official source for current rates.</figcaption></figure>
<!-- /fig:salary -->

## Where it is used

- **Choosing whether to overpay.** If the loan will be written off anyway, overpaying just adds to what you hand over. The simulation shows which side you are on.
- **Comparing job offers.** A higher salary raises the deduction; the tool shows the real take-home difference.
- **Planning for a mortgage.** Lenders look at the monthly deduction as lower income.
- **Advising students.** Families can see that the sticker price of a course is a poor guide to what a graduate repays.

## Common mistakes

- **Treating the balance as the bill.** Many people repay less than they borrowed, and some repay much more. Run the numbers for your pay.
- **Using today's salary for 40 years.** Set a pay rise; flat pay understates repayments for most careers.
- **Forgetting the Postgraduate Loan is separate.** Its 6% comes on top of the 9%, from a lower threshold.
- **Guessing your plan.** It depends on where you lived and when your course began. Your Student Loans Company account says which one you have.
- **Overpaying for peace of mind without checking.** Compare the total repaid with and without the overpayment first.

## Questions people ask

**Does self-employment change anything?** The rates are the same, but you repay through your Self Assessment return instead of through payroll.

**What happens if I move abroad?** You still have to repay, with thresholds set for the country you live in. Check the official source before you go.

**Is a loan in my name forever?** No. Whatever is left on the write-off date is cancelled, and it is also cancelled if the borrower dies.
