---
name: Typing test
num: 3124
shelf: everyday
code: T1105
section: classroom
title: "Typing test: check your typing speed (WPM) and accuracy"
summary: "Test your typing speed for 1, 3 or 5 minutes or on a passage you write yourself. See net and gross words per minute, accuracy and the words you got wrong, with mistakes highlighted as you go."
status: live
ads: false
order: 3124
icon: sliders
works: offline
updated: 2026-12-05
related: [word-counter, study-timer, text-cleaner]
sources:
  - "Words per minute use the standard where one word is five characters (typing-test convention). Net speed subtracts uncorrected wrong characters. fibub's own arithmetic; the practice passages are original text."
flow:
  - { icon: pencil, label: "Pick time" }
  - { icon: play, label: "Type" }
  - { icon: chart, label: "Speed" }
  - { icon: check, label: "Accuracy" }
---

## What it does

This typing test measures how fast and how accurately you type. Choose 1, 3 or 5 minutes, type the passage shown, and when time is up you get your net words per minute, your gross speed, your accuracy and a list of the words you got wrong. While you type, correct letters stay plain and mistakes are highlighted in red with a wavy underline, so they are visible without relying on colour alone.

You can also paste your own passage, such as a speech, a lesson, an exam answer or a line of code, and practise on that. The test then ends when you finish the text. Count the words in any passage with [[word-counter]], time practice sessions with [[study-timer]], and tidy pasted text first with [[text-cleaner]].

## How to use it

1. Pick the time and whether to use the built-in passages or your own text, then press Start.
2. Click the box and type. The clock starts at your first key. Backspace works, so you can fix mistakes.
3. When time runs out, or you press "Finish now", read your results. Press "Try again" for a new passage.
4. To keep your best score, tick the box. It is off by default and the score stays on your device only.

## What each setting does

- **Net WPM**: (characters typed ÷ 5 − wrong characters) ÷ minutes. This is the fair speed because it takes mistakes into account.
- **Gross WPM**: the same without taking off mistakes.
- **Accuracy**: right characters as a share of all characters typed, judged on the text as it stands at the end.
- **Keep my best score**: saves your best net speed for each time length in this browser, with a button to clear it.

## Worked example

You type "the quick brown fax" for the target "the quick brown fox" in 12 seconds. That is 19 characters, so gross speed = (19 ÷ 5) ÷ 0.2 minutes = 19 WPM. One character is wrong, so net speed = (3.8 − 1) ÷ 0.2 = 14 WPM and accuracy = 18 ÷ 19 = 94.7%. The word "fox" is listed to practise.

## FAQs

**What is a good typing speed?** Many office jobs ask for 40 to 60 words a minute with good accuracy. Aim for accuracy first; speed follows.

**Why is my own-passage speed not saved?** Best scores are saved for the built-in passages only, so they can be compared fairly.

**Does it record what I type?** No. Your text stays in the page and is gone when you close it.

**Does it work on a phone?** Yes, though a keyboard gives a truer speed.
