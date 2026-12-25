---
name: Nursing station helper
num: 3102
shelf: prototypes
code: T1083
section: health-prototypes
title: "Nursing station helper: vital signs and SBAR call script"
summary: "Prototype for remote and rural nursing stations: flag vital signs against broad age ranges, build an SBAR script for the call to the on-call doctor, and ask MedGemma 2 about your own protocol offline. Not for real use."
status: live
ads: false
order: 3102
icon: phone
works: offline
updated: 2026-12-04
related: [clinical-scores, referral-checker, er-wait-companion]
sources:
  - "Vital-sign ranges: broad awake resting ranges by age as commonly printed in paediatric teaching references; not validated, not a protocol."
  - "SBAR (Situation, Background, Assessment, Recommendation): a widely used structure for handover and escalation calls."
  - "Optional AI: Google MedGemma 2 (December 2026), Health AI Developer Foundations terms, running in Ollama on the visitor's own computer, which keeps working offline."
flow:
  - { icon: pencil, label: "Vitals" }
  - { icon: flag, label: "Flags" }
  - { icon: phone, label: "SBAR call" }
---

## What it does

This is a **prototype**: a working model of a tool that would need medical-device approval and clinical validation before anyone relied on it. It is here to show what could be built.

Nurses at remote and rural stations, such as those serving many First Nations and northern communities in Canada, often work far from a doctor, with a weak or no internet link, and phone an on-call physician for advice. This page helps with two parts of that job. It flags vital signs that fall outside broad ranges for the patient's age, and it builds a clear SBAR script (Situation, Background, Assessment, Recommendation) for the call. If Google's MedGemma 2 model runs on the station's own computer, the nurse can also ask questions about a protocol they paste in, and the model must answer only from that text. That part works with no internet at all.

For the score lines in your SBAR call, use [[clinical-scores]]; when the patient needs a specialist, check the letter with the [[referral-checker]].

## How to use it

1. Pick the **age group** and **units** (set from your region; change them if needed).
2. Enter the vital signs you have. Each one shows as in range, borderline or outside range.
3. Fill in the SBAR boxes: patient label, problem, why you are worried, background, findings and what you need.
4. Read or copy the **script** for the call.
5. Optional: paste a section of your protocol, type a question, and ask MedGemma 2 on this computer.

## What each setting does

- **Region**: guessed from your device's time zone. It sets units and the rules shown.
- **Age group**: changes the heart rate, breathing rate and blood pressure ranges.
- **Units**: °C or °F for temperature, mmol/L or mg/dL for glucose. Flags work the same either way.

## Worked example

An adult with heart rate 118, breathing rate 26, blood pressure 96/60, SpO₂ 90% and temperature 38.6 °C shows heart rate, breathing rate and SpO₂ outside range and blood pressure and temperature borderline. The script's Assessment line reads: "Vital signs: Heart rate 118 /min (outside the usual range), Breathing rate 26 /min (outside the usual range), ..." ready to read down the phone.

## FAQs

**Is any patient data saved or sent?** No. Nothing is stored and nothing leaves the device. Use initials, not names.

**Can I use the ranges to decide care?** No. They are broad teaching ranges, not your station's guideline, and they have not been validated.

**What would it need to be real?** Clinical validation and approval as a medical device where it is used: Health Canada, CDSCO in India, a notified body under the EU MDR, the MHRA in the UK, or the FDA in the USA. The region box lists the rules.
