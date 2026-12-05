---
title: "How UK student loan repayments work: thresholds, interest and write-off"
seoTitle: "How UK student loan repayments and write-off work"
summary: "Why UK student loan repayments depend on pay, not the balance, how interest and the write-off date decide the total, and why some people never clear it."
tools: [student-loan-calculator, uk-income-tax, uk-pension-relief, loan-payoff-planner]
updated: 2026-12-05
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
