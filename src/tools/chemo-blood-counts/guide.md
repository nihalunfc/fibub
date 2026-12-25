---
name: Blood counts during chemotherapy
num: 4536
shelf: documents
code: T2236
section: health-logs
title: "Blood counts during chemotherapy: neutrophil (ANC) tracker with CTCAE grades"
summary: "Track white cells, neutrophils, haemoglobin and platelets through chemotherapy. Works out the absolute neutrophil count (ANC) from white cells and %, grades each result (CTCAE v5.0), charts it against your cycles and makes a report. Stays on your device."
status: live
ads: false
order: 4536
icon: chart
works: offline
updated: 2026-12-19
related: [chemo-calendar, side-effect-diary, lab-results-tracker]
sources:
  - "Absolute neutrophil count = white cells × (neutrophils % + bands %) ÷ 100. Grades: US National Cancer Institute, Common Terminology Criteria for Adverse Events (CTCAE) version 5.0 (2017): neutrophil count decreased, white blood cell decreased, platelet count decreased, anaemia."
  - "Lower limits of normal used for grade 1 (neutrophils 2.0, white cells 4.0, platelets 150 ×10⁹/L, haemoglobin 12 g/dL) are common adult values; labs differ. Checked 19 December 2026."
flow:
  - { icon: pencil, label: "Results" }
  - { icon: calculator, label: "ANC" }
  - { icon: chart, label: "Over time" }
---

## What it does

Chemotherapy slows the bone marrow, so blood counts drop during each cycle and recover before the next. Teams check a full blood count before each cycle, and sometimes in between, to decide whether it is safe to go ahead. This tool keeps those results in one place. It works out the **absolute neutrophil count (ANC)**, the number of infection-fighting cells, from the white cell count and the neutrophil percentage when the report does not give it, grades each result with the National Cancer Institute's CTCAE scale, and charts it with your cycle start dates so the dip and recovery of each cycle can be seen.

It accepts counts in ×10⁹/L or per µL, and haemoglobin in g/dL or g/L.

Plan the cycle dates with the [[chemo-calendar]], note how you feel in the [[side-effect-diary]], and for any other lab test over time use the [[lab-results-tracker]].

## How to use it

1. Pick the test date and type the results you have: white cells, neutrophils (or their %), haemoglobin and platelets.
2. Press **Add**. Adding the same date again replaces it.
3. Type your cycle start dates to mark them on the chart.
4. Choose which count to chart, and download a CSV or report for your appointment.

## What each result means

- **Neutrophils (ANC)**: grade 1 below 2.0, grade 2 below 1.5, grade 3 below 1.0, grade 4 below 0.5 ×10⁹/L. Grade 3 and 4 is called severe neutropenia: infections can become serious quickly.
- **White cells (WBC)**: all white cells together; grade 2 below 3.0, grade 3 below 2.0, grade 4 below 1.0.
- **Haemoglobin**: carries oxygen; grade 2 below 10 g/dL, grade 3 below 8 g/dL. Low values cause tiredness and breathlessness.
- **Platelets**: help blood clot; grade 2 below 75, grade 3 below 50, grade 4 below 25 ×10⁹/L.

## Worked example

A report gives white cells as 3,200 per µL with 45 % neutrophils. The tool reads 3,200 as 3.2 ×10⁹/L and works out ANC = 3.2 × 45 ÷ 100 = **1.44 ×10⁹/L**, grade 2 (moderate). A haemoglobin of 112 g/L is 11.2 g/dL, grade 1. A later ANC of 0.4 is grade 4.

## FAQs

**Will my treatment be delayed with these numbers?** Your team decides, using their own thresholds, which are often an ANC of 1.0 to 1.5 and platelets of 75 to 100 before a cycle.

**Is the remembered data safe?** Nothing is stored unless you tick "Remember my results", and then only in this browser. Nothing is ever uploaded.

**What if my lab uses different normal ranges?** Grade 1 starts at your lab's lower limit; the tool uses common adult values, so grade 1 may differ slightly.

Not medical advice. With a temperature of 38 °C (100.4 °F) or more during chemotherapy, call your treatment helpline at once.
