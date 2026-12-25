---
name: Treatment side-effect diary
num: 4535
shelf: documents
code: T2235
section: health-logs
title: "Chemotherapy side-effect diary: daily symptoms and temperature tracker"
summary: "Score tiredness, nausea, mouth sores, tingling and other side effects each day, log your temperature, and see warnings for fever or severe symptoms, a chart over time and a report to show your cancer team. Stays on your device."
status: live
ads: false
order: 4535
icon: pencil
works: offline
updated: 2026-12-19
related: [chemo-calendar, chemo-blood-counts, health-log]
sources:
  - "Symptom list and the 0 to 4 scale follow the patient-reported version of the US National Cancer Institute's adverse event criteria (PRO-CTCAE) in spirit, simplified to one score per symptom; it is not the official instrument."
  - "Fever threshold of 38.0 °C (100.4 °F) during chemotherapy: NHS and Cancer Research UK advice on neutropenic sepsis, and the American Cancer Society. Checked 19 December 2026. Follow the numbers your own team gave you."
flow:
  - { icon: pencil, label: "Each day" }
  - { icon: chart, label: "See trends" }
  - { icon: download, label: "Report" }
---

## What it does

Side effects of cancer treatment come and go through each cycle, and by the time of the next appointment it is hard to remember which day was worst or what helped. This diary takes a minute a day: give each symptom a score from 0 (none) to 4 (very severe), add your temperature if you took it, and a short note. It warns you at once if your temperature is 38.0 °C (100.4 °F) or more, or if any symptom is severe, because those need a call to your team.

The chart shows how symptoms rise and fall over the days, so patterns across cycles stand out. Download the diary as a CSV file to keep, open it again later, or print a PDF or Word report to hand to your nurse or doctor.

Plan the dates with the [[chemo-calendar]], track blood test results in [[chemo-blood-counts]], and for blood pressure, weight or sugar readings use the [[health-log]].

## How to use it

1. Pick the date and type your temperature, in °C or °F, if you took it.
2. Score any symptom you had; leave the others at 0.
3. Press **Save this day**. Saving the same date again replaces it.
4. Read the chart and table. Choose a symptom or temperature to chart on its own.
5. Download the CSV or a report before your appointment.

## What each setting does

- **Scores**: 1 mild (noticeable, does not get in the way), 2 moderate (gets in the way of some daily activities), 3 severe (stops you doing daily activities), 4 very severe.
- **Temperature**: values above 50 are read as °F. At 38.0 °C (100.4 °F) or more a warning appears.
- **Remember my diary**: off by default. When ticked, the diary is kept in this browser only and never sent anywhere; the button clears it.
- **Open a diary CSV**: loads a diary you downloaded earlier, on this or another device.

## Worked example

On 6 January the temperature is 37.1 °C, nausea 2 and tiredness 1: the day is saved with no warning. On 12 January the temperature is 100.8 °F and nausea 3: two warnings appear, one for the fever (above 100.4 °F) and one for severe nausea, and both values are marked in the table.

## FAQs

**Why does a temperature matter so much?** Chemotherapy can lower the white cells that fight infection. An infection then can become serious quickly, and fever may be the only early sign.

**Can my care team see this?** Only if you show them. Nothing is uploaded.

**Can I use it for radiotherapy or hormone therapy?** Yes. The symptom list includes hot flushes, joint aches and skin changes.

Not medical advice. If you feel unwell during treatment, call the helpline your team gave you.
