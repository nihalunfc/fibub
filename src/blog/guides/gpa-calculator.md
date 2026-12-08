---
title: "How GPA is worked out, and what a good or bad term does to it"
seoTitle: "How GPA Works: Credits, Grade Points and Averages"
summary: "How a grade point average is built from grades and credits, why one big course moves it more, how a term changes a cumulative GPA, and how to raise it."
tools: [gpa-calculator, gpa-converter, weighted-grade-calculator, final-grade-calculator]
updated: 2026-12-08
sources:
  - "GPA = sum of (grade points x credits) / sum of credits, on the common US 4.0 scale with plus and minus grades (A- = 3.7, B+ = 3.3 ...). Schools differ on A+ and minus grades: check the official source, your school's grading policy. Not re-opened on 2026-12-08."
  - "Honors +0.5 and AP or IB +1.0 are common US weighting schemes; your school may differ. Fibub's own arithmetic."
---

A grade point average looks like a single mysterious number, but it is just a weighted average, and knowing how it works shows you where effort pays off. This guide explains the sum, the way a cumulative GPA moves slowly, and why raising a high GPA takes longer than lowering it. The [[gpa-calculator]] does the arithmetic, the [[gpa-converter]] moves between scales such as percentages and CGPA, the [[weighted-grade-calculator]] works out a grade inside one course, and the [[final-grade-calculator]] shows what an exam needs.

## What it is

Each letter grade is worth a number of grade points: on the common 4.0 scale A is 4, B is 3, C is 2, D is 1 and F is 0, and plus and minus grades sit in between (A- is 3.7, B+ is 3.3). Each course is also worth some credits. The GPA is:

GPA = sum of (grade points × credits) ÷ sum of credits

Credits are the weights. A 4-credit B (12 points) counts twice as much as a 2-credit B (6 points). Courses marked pass, withdrawn or incomplete usually carry no grade points and are left out of the sum, credits and all.

A cumulative GPA is the same sum over every term at once, which is the same as weighting each term's GPA by its credits. That is why it moves slowly: after 60 credits, one 15-credit term is only a fifth of the total.

Some high schools add a bonus for honors (+0.5) or AP and IB (+1.0), which is why a weighted GPA can be above 4.0. Many schools do not weight at all.

## How to use it

1. List each course with its grade and credits.
2. Read the term GPA and the grade points over credits working.
3. To get the cumulative GPA, add your GPA so far and the credits it covers.
4. To set a goal, enter the GPA you want and next term's credits.
5. Switch plus and minus, A+ 4.3 or weighted on only if your school does.

## A worked example

A term has A (4 credits), B+ (3), C (3) and A- (2).

- Points: 4 × 4 = 16, 3.3 × 3 = 9.9, 2 × 3 = 6 and 3.7 × 2 = 7.4, a total of 39.3.
- Credits: 4 + 3 + 3 + 2 = 12, so the term GPA is 39.3 ÷ 12 = 3.28.
- With 3.20 over 60 earlier credits, the cumulative GPA is (192 + 39.3) ÷ 72 = 3.21.
- To reach 3.30 after 15 more credits, the term needs (3.30 × 75 − 192) ÷ 15 = 3.70.

## Checked with the tools

These numbers were run through the calculator's own code (`src/lib/everyday/gpa-calculator.ts`) in Node: `semester()` gave 3.28 from 39.3 points over 12 credits, `cumulative()` gave 3.21 over 72 credits, and `needed()` gave 3.70. Letter grades without plus or minus give 3.25 for the same term, and making the first course AP (+1.0) gives 3.61. The chart plots `needed()` for two targets.

<!-- fig:need -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="To lift a 3.20 GPA over 60 credits to 3.30, a 15-credit term needs 3.7. Aiming for 3.50 needs 4.25 even over 24 credits, which is above the top of the scale." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>GPA needed next term (3.20 over 60 credits now)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">GPA needed next term (3.20 over 60 credits now)</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="188.9" y2="188.9" style="stroke:var(--line)"/><text x="52" y="192.9" text-anchor="end" style="fill:var(--muted)">3.5</text><line x1="58" x2="546" y1="125.7" y2="125.7" style="stroke:var(--line)"/><text x="52" y="129.7" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="62.6" y2="62.6" style="stroke:var(--line)"/><text x="52" y="66.6" text-anchor="end" style="fill:var(--muted)">4.5</text><line x1="104.5" x2="104.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="104.5" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="336.9" x2="336.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="336.9" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="453" x2="453" y1="252" y2="256" style="stroke:var(--muted)"/><text x="453" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Credits next term</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">GPA needed</text><line x1="58" x2="546" y1="125.7" y2="125.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="120.7" text-anchor="end" style="fill:var(--muted)">top of the scale (4.0)</text><path d="M58 50L127.7 87.9L197.4 129.5L267.1 151L336.9 163.6L406.6 172.5L476.3 177.5L546 182.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L127.7 50L197.4 50L267.1 50L336.9 50L406.6 62.6L476.3 80.3L546 94.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Target 3.30</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">Target 3.50</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The GPA you need next term for a target cumulative GPA of 3.30 or 3.50, starting from 3.20 over 60 credits, from the calculator's own code (values above 4.6 are cut off). More credits spread the climb, so the needed GPA falls.</figcaption></figure>
<!-- /fig:need -->

The more credits you take, the smaller the grade you need, because the new term carries a bigger share of the total. A target of 3.50 from 3.20 over 60 credits needs more than the top of the scale even in a 24-credit term, so it takes more than one term.

## Where it is used

- **University and college**, for honors, scholarships and probation rules.
- **High school**, for class rank and applications.
- **Applications to graduate programs**, which often ask for the last two years' GPA.
- **Planning a term**, to see what a target needs.

## Common mistakes

- **Averaging the term GPAs.** Without weighting by credits, a 3-credit term counts like a 15-credit one.
- **Counting withdrawn courses.** W and pass grades are usually left out, but check your school.
- **Using the wrong plus and minus scale.** Some schools have no A+ above 4.0, or no minus grades.
- **Forgetting repeats.** Some schools replace the old grade, others average both.
- **Assuming one term can fix it.** After many credits, a single term moves a GPA only a little.

## Questions people ask

**Is 3.0 a good GPA?** It is a B average. Whether it is good depends on the school, the program and what you apply for.

**Can a GPA be over 4.0?** Yes, on weighted scales with honors or AP boosts, or where A+ is worth 4.3.

**Do grade points matter more than letters?** Programs often use the number, so a single A- against an A matters: 0.3 points on the course.
