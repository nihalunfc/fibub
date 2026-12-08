---
name: Funnel and cohorts
num: 3550
shelf: money
code: T1450
section: small-business
title: "Funnel and cohort analysis: conversion, drop-off and retention"
summary: "Type your funnel steps or open a user-and-event file to see step and overall conversion, drop-off and a bar chart. Or load signup and activity dates for a retention table by signup month."
seoTitle: "Funnel and cohort retention calculator (free)"
status: live
ads: false
order: 3550
icon: chart
works: offline
updated: 2026-12-07
related: [saas-metrics, marketing-metrics, kpi-dashboard]
sources:
  - "Conversion rate = people at a step divided by people at the step before (step) or at the first step (overall); drop-off = 1 minus step conversion. Standard product-analytics definitions, worked by fibub. Checked 2026-12-07."
  - "Cohort retention: users grouped by signup period, with the share active in each later period (the usual retention-table layout used in product analytics). Checked 2026-12-07."
flow:
  - { icon: pencil, label: "Add data" }
  - { icon: table, label: "Pick columns" }
  - { icon: chart, label: "Read" }
  - { icon: copy, label: "Copy" }
---

## What it does

Two questions come up again and again when you run an online business or an app. First: of the people who start, how many get all the way through, and where do they leave? That is a funnel. Second: of the people who joined in a given month, how many are still coming back a month later, two months later and so on? That is cohort retention.

This tool does both. In Funnel mode you type steps and counts (or open a file with a user and an event on each row) and get the conversion from step to step, the overall conversion, the drop-off and a bar chart. In Cohorts mode you open a file with a user id, a signup date and an activity date, choose the columns, and get a retention table by signup month or week, shaded darker where more people came back. Everything stays in your browser, so customer data is not uploaded. For the revenue side see [[saas-metrics]], for ad and campaign numbers [[marketing-metrics]], and to keep the figures on one page [[kpi-dashboard]].

## How to use it

1. Choose Funnel or Cohorts at the top.
2. Funnel: write one step per line, name then number ("Signed up, 300"), or choose the events file and pick the user and event columns.
3. Cohorts: paste or open your file, then choose which column holds the user id, the signup date and the activity date. Pick month or week, and say whether 03/04/2026 means 3 April or 4 March.
4. Read the table, then press Copy table to paste it into a sheet or a report.

## What each setting does

- **Step conversion**: the share of the people at the step before who reached this step.
- **Overall**: the share of the people at the first step who reached this step.
- **Drop-off**: the people lost since the step before, as a count and a share.
- **Only counts if earlier steps were done**: for event files, a person is counted at a step only if they also did every step before it. Switch it off if people can skip steps.
- **Group by**: people are grouped by the month or week of their earliest signup date.
- **Month 0**: the signup period itself. Everyone in the cohort counts as active there. Later columns count a person if they had any activity row in that period. Blank cells are periods that have not happened yet in your data.

## Worked example

A shop has 1,000 visitors, 300 sign up, 120 start a trial and 36 pay. Step conversion is 30%, 40% and 30%. Overall conversion is 3.6%. The biggest loss is at "Signed up": 70% of visitors leave there. For cohorts, take four people: two who joined in January (one came back in February, the other in March) and two who joined in February (one came back in March). The January cohort reads 100%, 50%, 50% and the February cohort 100%, 50%.

## FAQs

**What is a good conversion rate?** It depends on the step and the market, so compare each step with your own earlier months rather than with someone else's number.

**Why is a step bigger than the one before?** People may skip a step, or the counts come from different sources. The tool warns you so you can check.

**Can I use week cohorts?** Yes. Weeks start on Monday and are labelled by that Monday's date.

**Is my file uploaded?** No. It is read in this page and nothing is sent anywhere.
