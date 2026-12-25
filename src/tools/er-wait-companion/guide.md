---
name: ER wait companion
num: 3101
shelf: prototypes
code: T1082
section: health-prototypes
title: "ER wait companion: re-check yourself while you wait"
summary: "Prototype. While you wait in the emergency department, check for warning signs every 15 to 60 minutes and get a short, timed note to show the triage nurse when something changes. Not for real use."
status: live
ads: false
order: 3101
icon: clock
works: offline
updated: 2026-12-04
related: [referral-checker, nursing-station-helper]
sources:
  - "Warning-sign wording is fibub's own, after the public lists that emergency departments and health lines publish. It is not a triage tool and has not been clinically validated."
  - "Triage scales named by region: CTAS (Canada), ESI (USA, many Indian hospitals), Manchester Triage System (UK and much of the EU)."
  - "Optional AI: Google MedGemma 2 (December 2026), Health AI Developer Foundations terms, running in Ollama on the visitor's own computer."
flow:
  - { icon: clock, label: "Check in" }
  - { icon: check, label: "Re-check" }
  - { icon: flag, label: "Tell nurse" }
---

## What it does

This is a **prototype**: a working model of a tool that would need medical-device approval before anyone relied on it. It is here to show what could be built.

After triage, patients with less urgent problems can wait many hours. Triage nurses re-check people when they can, but a busy waiting room makes that hard, and some people leave before they are seen. This page helps the person waiting notice when things change and say so clearly. Every so often it asks a short list of warning signs. If any is ticked, it says plainly: tell the triage nurse now. It keeps a timed note of what changed (pain score, new symptoms) to hold up to the triage window.

It never gives a triage level, a diagnosis or advice on treatment. Staff do that. For the referral that often follows an emergency visit, see the [[referral-checker]]; for the clinic side of the same idea, the [[nursing-station-helper]].

## How to use it

1. Set the **triage time** (now, by default), who is waiting, and pain at check-in if you know it.
2. Write **why you came** in a few words.
3. When a check is due, tick any warning sign that is there now, add your pain score and anything new, and press **Save this check**.
4. If the page says **Tell the triage nurse now**, do it, and show the note.

## What each setting does

- **Region**: guessed from your device's time zone. It sets the emergency number and the rules shown.
- **Who is waiting**: a child gets child-specific signs (floppy, breathing hard, blue lips, not drinking).
- **Check again every**: 15, 30 or 60 minutes. The page title shows "(Check due)" when it is time.
- **Large text**: makes the note easy to read through the triage window.

## Worked example

Checked in at 14:00 with tummy pain, pain 4 out of 10. At 14:30 nothing has changed: the note says "14:30: pain 4/10." At 15:00 the pain is 8: the page asks you to let the nurse know, because pain rose by 3 or more. Tick "fainted" at any check and it says to tell the nurse now.

## FAQs

**Is anything saved or sent?** No. Everything lives in this tab and is cleared when you close it. The optional MedGemma box talks only to your own computer.

**What would it need to be real?** Clinical validation, and approval as a medical device where it is used: Health Canada, CDSCO in India, a notified body under the EU MDR, the MHRA in the UK, or the FDA in the USA. The region box lists the rules.

**Can I leave if the wait is long?** Tell the triage nurse before you leave. They may be able to tell you how long the wait will be or what to watch for.
