---
name: Keyword density
num: 3761
shelf: documents
code: T1564
section: text-tools
title: "Keyword density: word and phrase counts with density percent"
summary: "Paste text to see how often each word and two or three word phrase appears, as a count and a percent of all words. Leave out common words and check one target phrase."
status: live
ads: false
order: 3761
icon: sliders
works: offline
updated: 2026-12-08
related: [word-counter, readability-checker, abstract-word-counter, reading-time-calculator, word-frequency-counter]
sources:
  - "Density is occurrences divided by total words x 100, the usual definition. The 0.5% and 3% bands for the target phrase are a rule of thumb used by fibub, not a rule from any search engine; search engines publish no ideal keyword density."
  - "The list of common words is fibub's own short English list (about 120 words)."
flow:
  - { icon: pencil, label: "Paste text" }
  - { icon: sliders, label: "Choose" }
  - { icon: chart, label: "Counts" }
  - { icon: check, label: "Target" }
---

## What it does

Paste an article, a product description or an essay and this page counts every word and every two or three word phrase, and shows each as a count and a percent of the whole text. It can leave out common words such as "the" and "and" so the useful words come to the top, and it can check one target phrase of your own.

Use it to spot words you lean on too much, or to see whether the topic you mean to write about really shows up. It does not score your writing for search engines. For plain totals use [[word-counter]], and for how easy the text is to read use [[readability-checker]].

## How to use it

1. Paste your text. A short sample is there to show how it works; delete it first.
2. Choose 1, 2 or 3 word phrases and how many times a phrase must appear to be listed.
3. Type a target phrase, if you have one, to see its count and density.
4. Download the CSV for a spreadsheet, or copy the table.

## What each setting does

- **Leave out common words**: hides one-word stop words and phrases that start or end with one, so "of the" and "the cat" are hidden while "bag of tricks" is kept. The percent is still worked out against all words.
- **Only seen at least**: hides phrases that appear fewer times than this.
- **Target phrase**: counts exact word-for-word matches, ignoring capitals.

## Worked example

The sample text has 32 words. "Free" appears 3 times, so its density is 3 / 32 x 100 = 9.38%. The phrase "free online" also appears 3 times (9.38%) and "free online tools" 2 times (6.25%). A target of "free online" is over the 3% rule of thumb, so the page warns it may read as repeated. In a 200-word text, one mention of a phrase is 0.5%.

## FAQs

**What is a good keyword density?** There is no number search engines ask for. Many writers keep a main phrase to a few percent at most and use it where it fits naturally. Treat the bands here as a prompt to reread, not a target.

**Do phrases run across sentences?** No. Phrases never cross a full stop, question mark, colon or line break.

**Does it work for other languages?** It splits words on letters and digits from any language, but the common-word list is English only.

**Is my text uploaded?** No. Everything is counted in your browser and nothing is stored.
