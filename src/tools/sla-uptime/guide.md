---
name: Uptime budget
num: 3524
shelf: everyday
code: T1424
section: web-servers
title: "Uptime budget: how much downtime 99.9% allows (SLA calculator)"
summary: "Type an uptime percentage such as 99.9 and see the downtime allowed per day, week, month, quarter and year. Work backwards from downtime, or combine parts in a chain or in copies."
status: live
ads: false
order: 3524
icon: sliders
works: offline
updated: 2026-12-07
related: [cron-explainer, subnet-calculator, http-status-codes]
sources:
  - "Availability = uptime / total time, and downtime = (100 - availability) % of the period: standard definitions. Series availability multiplies the parts; parallel availability is 1 minus the product of the failure chances (standard reliability engineering, assuming independent failures). Checked 2026-12-07. Your provider's contract decides what counts as downtime: check the official source."
flow:
  - { icon: percent, label: "Uptime %" }
  - { icon: clock, label: "Downtime" }
  - { icon: calculator, label: "Combine" }
  - { icon: copy, label: "Copy" }
---

## What it does

A service level agreement (SLA) often promises something like "99.9% uptime". That sounds nearly perfect, but it still allows almost nine hours of downtime in a year. This tool turns the percentage into real time, for a day, a week, a month, a quarter and a year, so you can see what a promise really means.

It also works backwards (you had 43 minutes of downtime this month, so what was your uptime?) and it combines several parts. A website that needs a server, a database and a network is only as reliable as all of them together, while two servers behind a load balancer are more reliable than either alone. To plan the checks behind these numbers, see [[cron-explainer]] and [[http-status-codes]], and for the network side [[subnet-calculator]].

## How to use it

1. Type your uptime target in the first box, for example 99.9. The table updates at once.
2. To measure what you got, type the downtime, pick seconds, minutes or hours, and pick the period.
3. To combine parts, choose "In a chain" or "Copies", then add a box for each part and type its availability.
4. Use Copy table to paste the numbers into a document or ticket.

## What each setting does

- **Availability %**: the share of time the service works. 99.9 means it may be down 0.1% of the time.
- **Unit and period**: how long the outage lasted and over what stretch of time you measure it.
- **In a chain**: every part must work, so the availabilities multiply. Two parts at 99.9% give 99.8001%.
- **Copies**: any one part is enough, so the chance that all fail at once is multiplied. Two copies at 99% give 99.99%.

A year here is 365 days and a month is a twelfth of a year, so figures may differ by a few seconds from a provider that counts 30-day months.

## Worked example

At 99.9% uptime, a year of 365 days allows 31,536 seconds of downtime, which is 8 hours 45 minutes 36 seconds. A month allows about 43.8 minutes and a day allows about 1 minute 26 seconds. At 99.99% a day allows only 8.64 seconds. Now chain a 99.9% server with a 99.95% database: 0.999 x 0.9995 = 99.85%, so the pair is worse than either. Run the same two as copies and the result is 99.99995%.

## FAQs

**What is the difference between 99.9% and 99.99%?** Ten times less downtime. Per year that is about 8.8 hours against about 53 minutes.

**Does planned maintenance count?** That depends on your contract. Many SLAs leave out announced maintenance. Read the terms and check the official source from your provider.

**Why is a chain worse than its weakest part?** Each part adds its own chance of failing, and the chances add up.

**Do copies always give the maths shown?** Only if failures are independent. Two servers in the same building on the same power can fail together, so the real figure is lower.
