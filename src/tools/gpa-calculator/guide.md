---
name: GPA calculator
num: 4230
shelf: everyday
code: T1930
section: grades
title: "GPA calculator: semester and cumulative GPA from grades and credits"
seoTitle: "GPA Calculator: Semester and Cumulative GPA"
seoDescription: "Work out semester and cumulative GPA from letter grades and credits on the 4.0 scale, with plus/minus, honors and AP options and the GPA you need next term."
summary: "Add your courses with a grade and credits to get your semester GPA, add your GPA so far for the cumulative GPA, and see what you need next term to reach a target. Plus and minus, A+ 4.3 and weighted options."
status: live
ads: false
order: 4230
icon: sliders
works: offline
updated: 2026-12-08
related: [gpa-converter, cgpa-to-percentage, weighted-grade-calculator, final-grade-calculator]
sources:
  - "GPA = sum of (grade points x credits) divided by sum of credits. Plus/minus points (A = 4.0, A- = 3.7, B+ = 3.3, B = 3.0 ... D- = 0.7, F = 0) are the common US college scale, not re-opened on 2026-12-08. Schools differ (some give A+ 4.3 or have no minus grades); check the official source: your school's grading policy."
  - "Honors +0.5 and AP/IB +1.0 are common weighting schemes in US high schools; your school may use different boosts. Fibub's own arithmetic."
flow:
  - { icon: pencil, label: "Courses" }
  - { icon: sliders, label: "Options" }
  - { icon: calculator, label: "GPA" }
  - { icon: target, label: "Target" }
---

## What it does

Your grade point average is the credit-weighted mean of your grade points. Add each course with its grade and credits and you get the semester GPA at once, with the working shown. Type your GPA and credits from before and it gives the cumulative GPA. A last box works backwards: say which cumulative GPA you want and how many credits you will take, and it shows the GPA you need next term.

Everything runs on the 4.0 scale, with options for plus and minus grades, A+ counted as 4.3, and weighted honors and AP courses. If your school uses CGPA or percentages, the [[gpa-converter]] and [[cgpa-to-percentage]] tools convert between scales, and the [[weighted-grade-calculator]] handles marks inside one course.

## How to use it

1. Choose a grade and type the credits for each course. Add or remove rows as needed.
2. Read the term GPA and the working under it.
3. For a cumulative GPA, type your GPA so far and the credits it covers.
4. For a target, type the cumulative GPA you want and next term's credits.

## What each setting does

- **Grade**: a letter. P, W and I are left out of the GPA.
- **Credits**: how much the course counts. A 4-credit course counts twice as much as a 2-credit one.
- **Plus and minus**: off gives A = 4, B = 3 and so on. On gives A- = 3.7, B+ = 3.3 and the rest.
- **A+ as 4.3**: only for schools that use it.
- **Weighted**: adds 0.5 for honors and 1.0 for AP or IB, only on passing grades.

## Worked example

A (4 credits), B+ (3), C (3) and A- (2): points are 16 + 9.9 + 6 + 7.4 = 39.3 over 12 credits, so the term GPA is 3.28. With 3.20 over 60 earlier credits the cumulative GPA is 3.21 over 72 credits. To reach 3.30 after 15 more credits, you need 3.70 next term.

## FAQs

**Is my school's scale the same?** Many are not. Check your school's grading policy, especially for A+, minus grades and repeated courses.

**What if the target is out of reach?** If it needs more than the top of the scale, the tool says so. Spread the climb over more terms.

**Do I need to use whole credits?** No. Half credits such as 1.5 work.
