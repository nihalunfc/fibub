---
title: "How EMI is calculated, and why prepaying early saves so much"
summary: "The reducing-balance EMI formula in plain words, why early instalments are mostly interest, and what a part prepayment really saves, with a home loan example."
tools: [emi-calculator, loan-payoff-planner, loan-comparison, home-loan-prepayment-calculator]
updated: 2026-12-05
sources:
  - "The EMI formula is the standard reducing-balance loan formula (EMI = P r (1+r)^n / ((1+r)^n - 1)). fibub's own arithmetic; prepayment handling follows how banks apply a part payment to the outstanding principal. Your lender's statement is the final word: check the official source."
---

An EMI, or equated monthly instalment, is the same payment you make every month until a loan is cleared. Inside it, the split between interest and principal changes every month, and that split decides what a prepayment is worth. This article explains the maths behind the EMI calculator, for anyone with a home, car, education or personal loan. It is general education, not financial advice. To weigh offers from different lenders first, use [[loan-comparison]]; to plan clearing a loan early, see [[loan-payoff-planner]]; and for a home loan prepayment on its own, try [[home-loan-prepayment-calculator]].

## What it is

Most loans in India and elsewhere are **reducing-balance** loans. Each month the lender charges interest only on what you still owe, at one twelfth of the yearly rate. Your EMI pays that interest first, and whatever is left over cuts the balance.

The EMI is the one fixed payment that brings the balance to exactly zero after the last month:

**EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)**

- **P** is the amount borrowed (the principal).
- **r** is the monthly rate: the yearly rate in per cent ÷ 1,200. A 9% loan has r = 0.0075.
- **n** is the number of monthly instalments: 15 years is 180.

If the rate is 0, the formula breaks down (it divides by zero), and the EMI is simply P ÷ n.

Because the balance is largest at the start, so is the interest. Early EMIs are mostly interest; late EMIs are mostly principal. A **part prepayment** is extra money paid straight off the balance. Every rupee of balance removed early stops earning interest for every month that would have followed, which is why the same lump sum saves far more in year 2 than in year 12.

After a prepayment there are two choices. **Keep the EMI** and the loan ends sooner. **Keep the end date** and the EMI is worked out again for the smaller balance over the months that remain.

## How to use it

1. Pick the currency, then type the loan amount, the yearly interest rate and the loan length, switching between years and months.
2. Read the EMI, the total interest and the total you pay back, which appear as you type.
3. Open **Part prepayments (optional)**. Type a one-off amount and the EMI number it is paid after, a yearly amount with the EMI number of the first one, or both.
4. Under **After a prepayment**, choose "Keep EMI, finish sooner" or "Keep end date, lower the EMI", and compare the interest saved.
5. Look at the **Balance owed over time** chart, then switch the schedule between **Yearly** and **Monthly**.
6. Press **Copy result**, or **Download schedule (CSV)** to open the schedule in a spreadsheet.

## A worked example

Priya borrows ₹25,00,000 for a flat at 9% a year for 15 years.

- r = 9 ÷ 1,200 = 0.0075 a month, n = 180, and (1.0075)¹⁸⁰ ≈ 3.838.
- EMI = 25,00,000 × 0.0075 × 3.838 ÷ 2.838 ≈ **₹25,356.66** a month.
- Total paid: 25,356.66 × 180 = **₹45,64,199.63**, so total interest is **₹20,64,199.63**, more than four fifths of the amount borrowed.

The first EMI pays ₹18,750 of interest (0.75% of ₹25,00,000) and only ₹6,606.66 of principal. In the whole first year she pays ₹3,04,279.98, and ₹2,21,646.55 of it, about 73%, is interest. By the last month the interest is just ₹188.76.

Now she adds a one-off prepayment of ₹2,00,000 after EMI number 24. Just before it, she owes ₹23,26,981.56; it drops to ₹21,26,981.56.

- **Keep the EMI:** the loan ends after **157 months** (13 years 1 month) instead of 180, with a smaller last instalment of ₹18,914.28. Total interest falls to ₹16,74,553.96, a saving of **₹3,89,645.67**.
- **Keep the end date:** from month 25 the EMI drops to **₹23,177.30**. Total interest is ₹19,24,219.31, a saving of **₹1,39,980.32**.

Keeping the EMI saves almost three times as much, because the balance falls faster in every later month.

## Checked with the tools

Every figure above was run through the calculator's own maths (`src/lib/money3/emi.ts`) in Node: `emi()` for the EMI and totals, `schedule()` for the monthly rows, the 157-month finish and both savings, and `yearly()` for the first-year totals. The formula and the 180-row schedule agree on total interest to the paisa.

## Where it is used

- **Home loans.** Buyers compare tenures (15 versus 20 years) and decide whether a bonus should go to the loan or elsewhere.
- **Car and two-wheeler loans.** Dealers quote an EMI; checking it against the formula shows whether fees have been built in.
- **Education loans.** Students see what a lower rate does to the payment after graduation.
- **Personal finance teaching.** The schedule is a clear picture of compound interest working against the borrower.

## Common mistakes

- **Using the yearly rate as the monthly rate.** 9% a year is 0.75% a month, not 9%. Always divide by 12.
- **Adding flat-rate and reducing-balance quotes together.** A "flat" rate charges interest on the original amount for the whole term, so a 9% flat loan costs far more than 9% reducing. Compare like with like.
- **Forgetting fees and insurance.** Processing fees and bundled insurance are not in the EMI here. Add them yourself to see the full cost.
- **Ignoring prepayment charges and floating rates.** Some lenders charge for part payments and most home loans float. Check the official source: your loan agreement and lender's statement.

## Questions people ask

**Why did my EMI stay the same when the bank cut the rate?** Many lenders keep the EMI and shorten the tenure when a floating rate falls (or lengthen it when it rises). Ask which one they applied.

**Is a shorter tenure always better?** It costs less interest overall, but the EMI is higher. The right choice depends on how much monthly payment you can carry safely.

**Why does my bank's schedule differ by a few rupees?** Banks round the EMI and may count actual days in each month. The method is the same.
