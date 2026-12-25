---
name: Doctor visit prep
num: 3103
shelf: science
code: T1084
section: referrals-admin
title: "Doctor visit prep: one page for a short appointment"
seoTitle: "Prepare for a doctor's appointment, free checklist sheet"
summary: "Get ready for a short doctor's appointment. Write your main concern, a timeline, your medicines and your top questions, and get a one-page sheet the doctor can read in under a minute. Nothing leaves your device."
status: live
ads: false
order: 3103
icon: pencil
works: offline
updated: 2026-12-05
related: [referral-checker, referral-wait-tracker, health-summary-card, health-log]
sources:
  - "Sheet layout and questions are fibub's own, in the spirit of the 'ask these questions' lists that patient-safety groups publish."
  - "Optional AI: Google MedGemma 2 (December 2026), Health AI Developer Foundations terms, running in Ollama on the visitor's own computer."
flow:
  - { icon: pencil, label: "Concern" }
  - { icon: calendar, label: "Timeline" }
  - { icon: check, label: "Questions" }
  - { icon: download, label: "Sheet" }
---

## What it does

Family doctor and walk-in appointments are often only 10 to 15 minutes long. After a long wait for an appointment, it is easy to forget the one detail that mattered or to run out of time before your main question. This page turns your notes into a one-page sheet in the order a doctor reads: the main concern and since when, what you hope to get from the visit, a dated timeline, what makes it better or worse, what you have tried, your medicines and allergies, and your questions, most important first.

It tells you roughly how long the sheet takes to read, so you can trim it to under a minute. It does not look at your symptoms or suggest what they mean.

To bring your history in one card, use the [[health-summary-card]]; for readings over time, the [[health-log]]; and if the visit ends in a referral, follow it up with the [[referral-wait-tracker]].

## How to use it

1. Pick who you are seeing. A short tip for that kind of visit appears underneath.
2. Write your **main concern** in one line and when it started.
3. Tick what you hope to get from the visit.
4. Add timeline lines with dates, then what helps, what makes it worse and what you have tried.
5. List medicines with doses (vitamins and over-the-counter ones too) and allergies.
6. Write up to three questions, the most important first.
7. Copy, print or save the sheet and bring it, or read it at the start of a phone visit.

## What each setting does

- **Who you are seeing**: changes the tip, not the sheet.
- **Questions worth asking at every visit**: adds four questions about cause, warning signs, side effects and results.
- **Region**: guessed from your device. It names the right privacy law and referral route.
- **Shorten it with MedGemma 2** (optional): asks the model on your own computer for a 30-second summary to read aloud.

## Worked example

Knee pain since early October, worse on stairs, better with rest, ibuprofen tried for a week with little change, metformin 500 mg twice a day, no allergies, and one question: "Do I need an X-ray?". With the standard questions added, the sheet is about 120 words, which takes a doctor about 35 seconds to read.

## FAQs

**Is anything saved?** No. Nothing is stored or sent, so save or print the sheet before you close the tab.

**Will the doctor mind?** Most doctors welcome a short, clear list. Hand it over at the start, not at the end.

**Can I bring more than one problem?** You can list them, but many clinics only have time for one or two per visit. Put the most important first and ask whether to book again for the rest.
