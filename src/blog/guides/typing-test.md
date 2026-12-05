---
title: "How words per minute is measured: net vs gross WPM and accuracy"
summary: "Why a typing 'word' is five characters, how net speed takes off mistakes, and why one skipped letter can wreck a score, with worked numbers."
tools: [typing-test, word-counter, study-timer, text-cleaner]
updated: 2026-12-05
sources:
  - "Words per minute use the standard where one word is five characters (typing-test convention). Net speed subtracts uncorrected wrong characters. fibub's own arithmetic; the practice passages are original text."
---

A typing score is usually one number, words per minute, but behind it sit three: how much you typed, how long it took, and how much of it was wrong. This article explains how those are turned into gross speed, net speed and accuracy in the typing test, and why the way mistakes are counted matters so much. It is for students practising for a typing exam or a job test, teachers running a class, and anyone who wants to know what their number really means. To see how long a passage is before you practise it, use [[word-counter]]; to keep practice sessions short and regular, try [[study-timer]]; and to remove odd spaces from pasted text, run it through [[text-cleaner]].

## What it is

**A typing "word" is five characters**, counting spaces and punctuation. Real words vary in length, so counting characters and dividing by five makes scores fair between passages with long or short words.

**Gross speed** is how fast your fingers moved:

**gross WPM = (characters typed ÷ 5) ÷ minutes**

**Net speed** takes off the mistakes you left in:

**net WPM = (characters typed ÷ 5 − wrong characters) ÷ minutes**

Each uncorrected wrong character costs one "word" per minute of the test. On a short test that is a heavy penalty; on a long one it is lighter. If the mistakes outweigh the words, net speed stops at zero.

**Accuracy** is the share of typed characters that match the passage:

**accuracy = correct characters ÷ characters typed × 100%**

The test compares your text with the passage **position by position**: your 10th character against its 10th, and so on. It judges the text as it stands at the end, so a mistake you fix with Backspace does not count against you, though the time spent fixing it does.

## How to use it

1. Choose the **Time**: 1 minute, 3 minutes or 5 minutes.
2. Under **Text**, choose **Built-in passages**, or **Write my own** and paste your passage.
3. Press **Start**, click in the box and type. The clock starts at your first key.
4. Fix mistakes with Backspace as you go. Wrong letters are highlighted with a wavy underline.
5. When time runs out, or you press **Finish now**, read net and gross speed, accuracy and the words to practise.
6. Press **Copy result** or **Try again**. If you ticked the box to keep your best score, **Clear saved scores** removes it.

## A worked example

The passage is a 90-character sentence:

*Rain fell on the old tin roof all night, and by morning the garden path had turned to mud.*

Arun types all 90 characters in 20 seconds (1/3 of a minute), but writes "nigth" instead of "night".

- Characters typed: 90, so 90 ÷ 5 = **18 words**.
- Gross speed: 18 ÷ (1/3) = **54 WPM**.
- Wrong characters: 2 (the swapped "t" and "h"), so net speed = (18 − 2) ÷ (1/3) = **48 WPM**.
- Accuracy: 88 ÷ 90 = **97.8%**.
- Word to practise: "night,".

Now Meera types the same sentence in the same time but **skips** the "i" in "night", typing "nght", and does not go back. Her text is 89 characters long. Because the test compares position by position, every character after the gap is one place out of step with the passage.

- Correct characters: only **35** of 89, so accuracy is **39.3%**.
- Wrong characters: **54**, far more than the 17.8 words she typed, so net speed is **0 WPM**, although gross speed is still 53.4 WPM.
- Words flagged: "night," and every word after it, 11 in all.

A missing or extra letter is far more costly than a wrong one. The lesson is simple: when you notice you have skipped or doubled a letter, go back and fix it.

## Checked with the tools

Both results were worked out with the test's own maths (`src/lib/money3/typing.ts`), running `typingStats()` in Node on the passage and the two typed versions with 20 seconds. It returned 54 and 48 WPM, 97.8% and one flagged word for the swap, and 53.4 and 0 WPM, 39.3% and 11 flagged words for the skipped letter.

## Where it is used

- **Job applications.** Data entry, transcription, customer support and office jobs often ask for a minimum net speed.
- **Exams.** Some government and clerical exams in India and elsewhere include a timed typing test with their own rules for mistakes; check the official notice for yours.
- **Classrooms.** Teachers track progress over a term with the same passage length and time.
- **Personal practice.** Pasting your own text, such as code, a speech or language practice, trains the words you actually use.

## Common mistakes

- **Chasing speed before accuracy.** Each left-in mistake costs a full word per minute on a 1-minute test. Slow down until accuracy is high, then speed up.
- **Ignoring a skipped letter.** As the example shows, it shifts everything after it. Fix it at once.
- **Comparing scores from different tests.** Some sites count errors per word, not per character, or ignore corrections. Compare like with like.
- **Testing on a phone and expecting keyboard scores.** Touch typing on glass is slower for most people; test on the device you will use.

## Questions people ask

**Why does a 1-minute test feel harsher than a 5-minute one?** The same number of mistakes is divided by fewer minutes, so each costs more WPM.

**Does pressing Backspace lower my score?** Only through the time it takes. The final text is what is judged.

**Is 97% accuracy good?** It sounds high, but it means about 3 wrong characters in every 100. Each test sets its own bar, so check the rule for the one you are taking.
