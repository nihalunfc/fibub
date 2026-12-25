---
title: "How words per minute is measured: net vs gross WPM and accuracy"
summary: "Why a typing 'word' is five characters, how net speed takes off mistakes, and why one skipped letter can wreck a score, with worked numbers."
tools: [typing-test, word-counter, study-timer, text-cleaner]
updated: 2026-12-07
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

The chart below runs `typingStats()` on the passage with one letter left out at each position in turn, never corrected. The earlier the skip, the lower the accuracy; a swapped pair costs the same 2.2 points wherever it happens.

<!-- fig:skip -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="If one letter is skipped and not fixed, accuracy is 3.4% when it is the first letter, 50.6% halfway and 94.4% near the end; two swapped letters always give 97.8%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>One skipped letter in a 90-character test</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">One skipped letter in a 90-character test</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="187.6" y2="187.6" style="stroke:var(--line)"/><text x="52" y="191.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="153.2" y2="153.2" style="stroke:var(--line)"/><text x="52" y="157.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="118.8" y2="118.8" style="stroke:var(--line)"/><text x="52" y="122.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="84.4" y2="84.4" style="stroke:var(--line)"/><text x="52" y="88.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="162.2" x2="162.2" y1="222" y2="226" style="stroke:var(--muted)"/><text x="162.2" y="239" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="271.8" x2="271.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="271.8" y="239" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="381.5" x2="381.5" y1="222" y2="226" style="stroke:var(--muted)"/><text x="381.5" y="239" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="491.2" x2="491.2" y1="222" y2="226" style="stroke:var(--muted)"/><text x="491.2" y="239" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Where the letter was skipped (character number)</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Accuracy (%)</text><path d="M58 216.2L63.5 214.3L69 212.4L74.4 210.5L85.4 206.5L90.9 204.6L96.4 202.7L101.9 202.7L112.8 198.8L118.3 196.9L129.3 192.9L134.8 191L140.2 189.1L151.2 185.4L156.7 183.3L162.2 181.4L173.1 177.6L178.6 175.6L184.1 173.7L195.1 169.9L200.6 167.8L206 167.8L211.5 165.9L222.5 162.1L228 160.1L233.5 160.1L244.4 156.3L249.9 154.4L255.4 152.5L260.9 150.4L266.4 148.6L271.8 146.7L282.8 142.7L288.3 140.8L293.8 138.9L304.7 135L310.2 133.1L321.2 129.3L326.7 127.2L332.2 125.3L337.6 123.4L343.1 121.6L348.6 119.5L354.1 117.6L365.1 113.8L370.5 111.9L376 109.9L387 106.1L392.5 104.2L398 102.1L403.4 100.2L408.9 98.3L414.4 96.4L425.4 92.5L430.9 90.6L436.3 88.7L441.8 86.6L452.8 82.9L458.3 81L463.8 79.1L474.7 75.1L480.2 73.2L485.7 71.3L491.2 69.3L496.7 67.4L502.1 65.5L513.1 61.5L518.6 59.6L529.6 55.8L535 53.8L540.5 51.9L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 53.8L63.5 53.8L69 53.8L74.4 53.8L85.4 53.8L90.9 53.8L96.4 53.8L101.9 53.8L112.8 53.8L118.3 53.8L129.3 53.8L134.8 53.8L140.2 53.8L151.2 53.8L156.7 53.8L162.2 53.8L173.1 53.8L178.6 53.8L184.1 53.8L195.1 53.8L200.6 53.8L206 53.8L211.5 53.8L222.5 53.8L228 53.8L233.5 53.8L244.4 53.8L249.9 53.8L255.4 53.8L260.9 53.8L266.4 53.8L271.8 53.8L282.8 53.8L288.3 53.8L293.8 53.8L304.7 53.8L310.2 53.8L321.2 53.8L326.7 53.8L332.2 53.8L337.6 53.8L343.1 53.8L348.6 53.8L354.1 53.8L365.1 53.8L370.5 53.8L376 53.8L387 53.8L392.5 53.8L398 53.8L403.4 53.8L408.9 53.8L414.4 53.8L425.4 53.8L430.9 53.8L436.3 53.8L441.8 53.8L452.8 53.8L458.3 53.8L463.8 53.8L474.7 53.8L480.2 53.8L485.7 53.8L491.2 53.8L496.7 53.8L502.1 53.8L513.1 53.8L518.6 53.8L529.6 53.8L535 53.8L540.5 53.8L546 53.8" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Skipped letter</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:6 4"/><text x="200.8" y="40" style="fill:var(--muted)">Two letters swapped</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Accuracy when the passage is typed perfectly except for one letter left out (at each position in turn) and never corrected, against a swapped pair. Worked out with the test's typingStats(), which compares position by position, so every character after a gap counts as wrong.</figcaption></figure>
<!-- /fig:skip -->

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
