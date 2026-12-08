---
name: Word frequency counter
num: 4279
shelf: documents
code: T1979
section: text-tools
title: "Word frequency counter: count how often each word appears"
summary: "Paste text to rank how often each word and 2 or 3 word phrase appears, with percent of all words. Hide common words, set a minimum length, download a CSV."
status: live
ads: false
order: 4279
icon: table
works: offline
updated: 2026-12-08
related: [word-counter, keyword-density, readability-checker, sort-lines]
sources:
  - "Standard text counting: percent = count / total words x 100. Words are runs of letters and digits from any language, with inner apostrophes and hyphens kept. The list of common words is fibub's own short English list (about 120 words)."
flow:
  - { icon: pencil, label: "Paste text" }
  - { icon: sliders, label: "Filter" }
  - { icon: table, label: "Ranked list" }
  - { icon: download, label: "CSV" }
---

## What it does

Paste an essay, article, speech, review or any other text and this tool lists every word with how many times it appears, ranked from most to least used, with its share of all the words. Switch to two or three word phrases to find repeated expressions. You can hide common words such as "the" and "and", ignore very short words or numbers, sort A to Z, and download the whole list as a CSV file for a spreadsheet. If you only need totals, use the [[word-counter]]; for a target phrase and a density check, try [[keyword-density]]; and to see how hard the text is to read, use the [[readability-checker]].

## How to use it

1. Paste your text into the box. Counts update as you type.
2. Choose **single words**, **2-word phrases** or **3-word phrases** under **Count**.
3. Tick **Leave out common words** to see the content words. Set **Shortest word** to drop little words.
4. Use **Seen at least** to hide words that appear once, and **Rows to show** to pick how long the list is.
5. Press **Download CSV** to open the full list (every row, not only those shown) in a spreadsheet, or **Copy table**.

## What each setting does

- **Sort by**: most used first, A to Z, or longest first (handy for spotting long, hard words).
- **Count numbers**: switch off to ignore figures such as 2026 or 12.
- **Treat Apple and apple as different**: off by default, so capitals do not split a word in two.
- Phrases are built from neighbouring words and never run across a full stop, a question mark or a new line.

## Worked example

Take: "The cat sat on the mat. The dog sat on the log. A cat and a dog sat together, and the mat was warm." It has **24 words, 12 different**. "the" appears 5 times, which is 5 ÷ 24 = **20.83%**. "sat" appears 3 times (12.5%). With common words hidden, "sat" is on top. In 2-word phrases, "sat on" appears twice.

## FAQs

**Does it keep my text?** No. Everything is counted in your browser and nothing is uploaded.

**Why is a word like "don't" counted as one word?** Apostrophes and hyphens inside a word are kept, so "don't" and "well-known" are each one word.

**Does it work in other languages?** It counts words in any language that separates words with spaces, including accents. The common-word list is English only, so leave that box off for other languages.
