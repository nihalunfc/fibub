---
title: "Why CGPA to percentage formulas differ between boards and universities"
seoTitle: "Why CGPA to percentage formulas differ"
summary: "Why CBSE multiplies by 9.5, why VTU and Mumbai University use other rules, which one an employer accepts, and how a marks percentage differs from a CGPA."
tools: [cgpa-to-percentage, gpa-converter, board-percentage, weighted-grade-calculator]
updated: 2026-12-05
sources:
  - "CBSE: percentage = CGPA x 9.5 (CBSE circulars; official site cbse.gov.in). Checked 2026-12-05 against widely reported summaries; the circular itself was not opened in this check. Check the official source."
  - "VTU: (CGPA - 0.75) x 10 (vtu.ac.in). Reported by third-party guides only in this check; confirm on the VTU notice or your marks card."
  - "Mumbai University: 7.1 x CGPA + 11 (10-point) and 7.25 x CGPA + 11 (7-point) from University of Mumbai conversion circulars (mu.ac.in). Third-party guides disagree with each other on which scale gets which constant, so confirm on the circular for your year and programme."
  - "Anna University, AKTU and KTU: CGPA x 10 is the commonly quoted rule. We could not confirm it on an official university page in this check; ask your university for its conversion certificate."
  - "Universities change these rules. Employers and foreign universities accept the rule printed by your own university. Checked 2026-12-05; check the official source."
---

A CGPA (cumulative grade point average) and a percentage measure the same results in two different ways, and there is no single rule that turns one into the other. Each board or university publishes its own formula, which is why the same 7.6 can become 64.96%, 68.5%, 72.2% or 76%. This article explains where those differences come from, for students filling in job forms, admission portals and scholarship applications. To convert to a foreign scale such as the US 4.0 GPA, see the [[gpa-converter]]; for Class 10 or 12 results from subject marks, use [[board-percentage]]; and when subjects carry different weights, try the [[weighted-grade-calculator]].

## What it is

In a grade-point system, each mark range becomes a **grade point**, usually out of 10. For example, every mark from 91 to 100 might earn 10 points and every mark from 81 to 90 earn 9. The **CGPA** is the average of those points, weighted by credits where a course has them. Because a whole band of marks becomes one number, information is lost: you cannot recover the exact marks from a CGPA, only estimate a percentage.

Each institution's estimate is a straight line:

**Percentage = m × CGPA + c**

- **m** is the multiplier (how many percentage points one grade point is worth).
- **c** is a shift that lines up the bottom or top of the scale.

The rules the tool knows:

- **CBSE:** m = 9.5, c = 0. The board calls this an indicative percentage, not an exact one.
- **VTU:** (CGPA − 0.75) × 10, so m = 10 and c = −7.5. A CGPA below 0.75 gives no percentage at all.
- **Mumbai University:** 7.1 × CGPA + 11 on the 10-point scale and 7.25 × CGPA + 11 on the 7-point scale. Guides disagree on which constant goes with which scale, so check your circular.
- **Anna University, AKTU, KTU:** CGPA × 10 is the rule people usually quote, but we could not confirm it on an official page.

Going backwards just undoes the line: **CGPA = (percentage − c) ÷ m**.

A **marks percentage** is a different thing: total marks obtained ÷ total maximum marks × 100. It is exact, because it starts from the marks themselves.

## How to use it

1. Choose your board or university under **Board or university**. The formula and where it comes from appear underneath, with a note when it is not confirmed.
2. Type your CGPA under **Your CGPA** to see the percentage and the formula with your number in it.
3. Under **Your percentage**, type a percentage to see the CGPA that gives it.
4. If your university prints a different rule, pick **Your own formula** and type the multiplier, the number to add and the top CGPA.
5. In **Percentage from subject marks**, type the marks got and the maximum for each subject; **Add subject** for more.
6. Open **All rules side by side** to compare, then press **Copy result**.

## A worked example

Ananya has a CGPA of 7.6 out of 10.

- CBSE rule: 7.6 × 9.5 = **72.2%**.
- VTU rule: (7.6 − 0.75) × 10 = **68.5%**.
- Mumbai University, 10-point: 7.1 × 7.6 + 11 = **64.96%**.
- CGPA × 10: **76%**.

The gap between the lowest and highest answer is just over 11 percentage points: enough to decide whether she clears a "70% or above" cut-off. Only her own university's rule counts.

Going the other way, a job advert asks for 70%. The CGPA that meets it is **7.37** under CBSE, **7.75** under VTU, **8.31** under Mumbai's 10-point rule and **7.00** under × 10.

Her younger brother's marks are 68 out of 100, 41 out of 50, 55 out of 75 and 88 out of 100: **252 out of 325**, which is **77.54%**.

## Checked with the tools

Each number was run through the tool's own code (`src/lib/everyday/cgpa-to-percentage.ts`) in Node: `toPercent()` for 7.6 under every rule, `toCgpa()` for 70%, and `marks()` for the four subjects. While checking we found that a VTU CGPA under 0.75 gave a negative percentage; the tool now says the formula does not cover such a low CGPA, and a check for it was added to the tool's tests.

## Where it is used

- **Job applications.** Many forms ask for a percentage even when the marks card shows only a CGPA.
- **Postgraduate admissions.** Eligibility rules such as "60% in the qualifying degree" need the university's own conversion.
- **Studying abroad.** Foreign universities usually want the conversion certificate issued by your university, not a formula you worked out yourself.
- **Scholarships.** Cut-offs are often in percentages, so the rule decides who qualifies.

## Common mistakes

- **Using CBSE's 9.5 for a university CGPA.** That rule is for CBSE's own grades. Use your university's rule.
- **Typing a CGPA on the wrong scale.** A 7-point CGPA in a 10-point formula gives nonsense. Check the top of your scale.
- **Treating the result as your exact marks.** A converted percentage is an estimate. If an exact figure matters, use the marks on your transcript.
- **Trusting a website over the marks card.** If your marks card or university notice prints a formula, that is the one to use. Check the official source.

## Questions people ask

**What does VTU's 0.75 do?** It lowers every result by 7.5 points compared with CGPA × 10, so a perfect 10 gives 92.5%, not 100%. The reason is VTU's own choice; the formula is what counts.

**Can I convert a semester GPA (SGPA) the same way?** The formula is the same, but forms usually ask for the final CGPA. Say which one you used.

**What if my university prints no rule?** Ask the examination section or registrar for a conversion certificate. That letter is what employers and foreign universities accept.
