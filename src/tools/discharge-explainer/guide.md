---
name: Discharge note explainer
num: 3105
shelf: prototypes
code: T1086
section: health-prototypes
title: "Discharge note explainer: what your hospital note asks you to do"
summary: "Prototype. Paste a discharge or after-visit note and see its own sentences sorted into medicines, appointments, tests, care at home and when to get help, then have MedGemma 2 on your computer rewrite it in plain words or another language. Not for real use."
status: live
ads: false
order: 3105
icon: book
works: offline
updated: 2026-12-05
related: [medical-terms, visit-prep, er-wait-companion]
sources:
  - "Sorting is by keywords in the note's own sentences, fibub's own rules; nothing is added. Not clinically validated."
  - "Optional AI: Google MedGemma 2 (December 2026), Health AI Developer Foundations terms, running in Ollama on the visitor's own computer. Google says MedGemma is not clinical-grade."
flow:
  - { icon: pencil, label: "Paste note" }
  - { icon: check, label: "Sorted" }
  - { icon: book, label: "Plain words" }
---

## What it does

This is a **prototype**: a working model of a tool that would need checks and approval before anyone relied on it. It is here to show what could be built.

People leave emergency departments and hospital wards with a note full of abbreviations, dose changes and "return if..." instructions, often after a long night and sometimes in their second language. Missing a follow-up or a stopped medicine is a common reason for coming back. This page sorts the note's **own sentences** into five lists: when to get help, medicines, follow-up appointments, tests to chase, and care at home. It does not add or change anything. If Google's MedGemma 2 model runs on your computer, the page can ask it to rewrite the note in short, plain sentences, or in French, Hindi, Punjabi, Tamil, Malayalam and other languages, keeping every dose and date.

For single words and abbreviations, see [[medical-terms]]; to prepare for the follow-up appointment, [[visit-prep]].

## How to use it

1. Paste the note, or press **Try a sample note**.
2. Read the five lists. A sentence can appear in more than one list. A list that says "nothing found" may still apply: ask your care team.
3. Optional: pick a language, connect to MedGemma 2 on your computer and press **Rewrite my note**.

## What each setting does

- **Region**: guessed from your device. It shows the emergency number and the rules that would apply to a real version.
- **Rewrite in**: the language for the AI rewrite. "English (plain)" keeps English but uses simpler words.

## Worked example

The sample pneumonia note gives one "when to get help" line (trouble breathing, chest pain, confusion, fever above 39 °C) and three medicine lines (start amoxicillin 500 mg three times daily, continue ramipril, stop ibuprofen). It also gives a follow-up with the family doctor in a week, a repeat chest X-ray in 6 weeks, and rest and fluids.

## FAQs

**Is my note sent anywhere?** No. Sorting happens on this page, and the optional rewrite runs on your own computer.

**Can I trust the rewrite?** Not on its own. AI rewrites can drop or change details. Always check against the original and ask your pharmacist or care team.

**What would it need to be real?** Testing with patients and clinicians, and approval where it is used: Health Canada, CDSCO in India, the EU MDR and AI Act, the MHRA in the UK, or the FDA in the USA.
