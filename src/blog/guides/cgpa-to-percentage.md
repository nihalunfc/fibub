---
title: "Why CGPA to percentage formulas differ between boards and universities"
seoTitle: "Why CGPA to percentage formulas differ"
summary: "Why CBSE multiplies by 9.5, why VTU and Mumbai University use other rules, which one an employer accepts, and how a marks percentage differs from a CGPA."
tools: [cgpa-to-percentage, gpa-converter, board-percentage, weighted-grade-calculator]
updated: 2026-12-07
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

The chart runs `toPercent()` for every half point from CGPA 5 to 10 under four rules, so you can see where the lines cross the 70% cut-off.

<!-- fig:rules -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="At CGPA 7.6: CBSE × 9.5 72.2 %, VTU 68.5 %, Mumbai 10-pt 64.96 %, CGPA × 10 76 %. At CGPA 10 the Mumbai rule gives 82 % and VTU 92.5 %." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The same CGPA under four rules</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The same CGPA under four rules</text><line x1="58" x2="546" y1="245.7" y2="245.7" style="stroke:var(--line)"/><text x="52" y="249.7" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="180.5" y2="180.5" style="stroke:var(--line)"/><text x="52" y="184.5" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="115.2" y2="115.2" style="stroke:var(--line)"/><text x="52" y="119.2" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">CGPA out of 10</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Percentage</text><line x1="58" x2="546" y1="147.8" y2="147.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="142.8" text-anchor="end" style="fill:var(--muted)">70 % cut-off</text><line x1="311.8" x2="311.8" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="315.8" y="62" text-anchor="start" style="fill:var(--muted)">Ananya, 7.6</text><path d="M58 221.2L106.8 205.7L155.6 190.2L204.4 174.8L253.2 159.3L302 143.8L350.8 128.3L399.6 112.8L448.4 97.3L497.2 81.8L546 66.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 237.5L106.8 221.2L155.6 204.9L204.4 188.6L253.2 172.3L302 156L350.8 139.7L399.6 123.4L448.4 107.1L497.2 90.8L546 74.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 224.5L106.8 212.9L155.6 201.3L204.4 189.8L253.2 178.2L302 166.6L350.8 155L399.6 143.4L448.4 131.9L497.2 120.3L546 108.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 213.1L106.8 196.8L155.6 180.5L204.4 164.2L253.2 147.8L302 131.5L350.8 115.2L399.6 98.9L448.4 82.6L497.2 66.3L546 50" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">CBSE × 9.5</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="172" y="40" style="fill:var(--muted)">VTU</text><line x1="203.6" x2="215.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="219.6" y="40" style="fill:var(--muted)">Mumbai 10-pt</text><line x1="316" x2="328" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="332" y="40" style="fill:var(--muted)">CGPA × 10</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Percentage for CGPA 5 to 10 under four of the rules in the converter, from toPercent(). The lines are not parallel: Mumbai's 10-point rule is the flattest, so it is just above VTU below a CGPA of about 6.4 and below the other three above it. Only your own university's rule counts.</figcaption></figure>
<!-- /fig:rules -->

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
