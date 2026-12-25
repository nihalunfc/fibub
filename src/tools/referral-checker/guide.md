---
name: Referral checker
num: 3100
shelf: science
code: T1081
section: referrals-admin
title: "Referral checker: is my specialist referral complete?"
seoTitle: "Specialist referral checklist, free online checker"
summary: "Check a specialist referral letter before you send it: paste it in, pick the specialty, and see which items clinics usually ask for are still missing. Rules shown for Canada, India, the EU, the UK and the USA. Nothing leaves your device."
status: live
ads: false
order: 3100
icon: check
works: offline
updated: 2026-12-04
related: [clinical-scores, lab-unit-converter, er-wait-companion, nursing-station-helper]
sources:
  - "Checklist items are fibub's own, written from the kinds of fields found on standard specialist referral forms. They are not any province's, NHS trust's, state's or hospital's official form."
  - "Region rules: Health Canada (Medical Devices Regulations, SOR/98-282), CDSCO (Medical Devices Rules, 2017), EU Medical Device Regulation 2017/745 and AI Act 2024/1689, MHRA (UK Medical Devices Regulations 2002), FDA Digital Health Center of Excellence, and each region's health privacy law. Checked 2026-12-04."
  - "Optional AI: Google MedGemma 2 (December 2026), used under the Health AI Developer Foundations terms, running in Ollama on the visitor's own computer."
flow:
  - { icon: pencil, label: "Paste letter" }
  - { icon: check, label: "Tick items" }
  - { icon: target, label: "See gaps" }
  - { icon: download, label: "Save" }
---

## What it does

A referral that is missing a test result, a medication list or a clear question is often sent back, and the patient's wait starts again. In Canada a large share of the wait for specialist care is the time between the family doctor's referral and the specialist's first look, so a referral that is complete the first time saves real weeks.

This checker lists what specialists usually ask for: the items every referral needs (patient details, your details, the question, urgency, history, medications, allergies, tests, what has been tried, consent and access needs) plus extra items for the specialty you pick, such as an ECG for cardiology or visual acuity for ophthalmology. Paste the letter and the items whose words appear in it are ticked for you; you confirm each one. It never looks at the patient, gives a diagnosis or decides urgency: it checks paperwork.

Before you write the letter, [[lab-unit-converter|convert lab results]] into the units the receiving clinic uses; for scores you include, the [[clinical-scores]] page lays them out.

## How to use it

1. Check the **Rules where you are** box. Your region is guessed from your device's time zone; change it if it is wrong.
2. Pick the **specialty**.
3. Paste the **letter**, or skip this and tick the list by hand.
4. Untick anything the scan ticked that is not really in the letter, and tick what you will add.
5. Read the **Result**: what is covered, and a list of what is still missing. Copy that list or save the checklist as an image, PDF or Word file.

## What each setting does

- **Region**: changes the name of the health number (health card, NHS number, ABHA, insurance member ID) and the privacy and referral rules shown.
- **Specialty**: adds the items that specialty usually asks for. "Any specialty" shows the common items only.
- **Letter**: read only on your device. The scan looks for words, not meaning, so it can tick an item that is mentioned but empty.
- **Ask MedGemma 2** (optional): if you run Google's MedGemma model in Ollama on your own computer, the page can ask it to list missing or unclear information. Your letter goes only to your computer.

## Worked example

A cardiology referral reads: "Dear Dr Lee, please assess Mr B, DOB 1958-03-11, for chest pain on exertion for the past 3 months. ECG attached. Medications: amlodipine 5 mg daily. No known allergies." The scan ticks the patient details, the question, history, medications, allergies, tests and the ECG: 7 of 17 covered. Still missing: phone number, your billing number, urgency, past history, what has been tried, consent, access needs, blood pressure, lipids and A1c, and whether an echo or stress test was done. Adding three lines saves a round trip.

## FAQs

**Is my letter uploaded?** No. The page has no server to send it to. The optional MedGemma box talks only to an address on your own computer (localhost).

**Is this a medical device?** No. It checks whether a document contains certain items; it does not diagnose, triage or recommend treatment. Rules for software that does are shown in the region box.

**Which form should I use?** Always the receiving clinic's or your province's, trust's or system's own form when there is one. Use this to check you filled it well.

**Why do some items not apply?** Not every referral needs every item. Say "not done" or "not applicable" in the letter so the clinic does not ask.
