---
name: Word cloud maker
num: 3166
shelf: documents
code: T1147
section: text-tools
title: "Word cloud maker: make a word cloud from text, free"
summary: "Paste text or open a TXT file and get a word cloud you can save as a PNG or SVG, plus a table of how often each word is used. Nothing is uploaded."
status: live
ads: false
order: 3166
icon: pencil
works: offline
updated: 2026-12-05
related: [word-counter, text-cleaner, readability-checker, read-aloud, essay-outline-maker]
sources:
  - "Word counts are fibub's own: text is split into words, common English words are dropped from a built-in list, and sizes grow with the square root of the count. The layout is a spiral placement written for fibub. No outside rules or figures."
flow:
  - { icon: pencil, label: "Paste text" }
  - { icon: sliders, label: "Choose" }
  - { icon: image, label: "See cloud" }
  - { icon: download, label: "Save" }
---

## Make a word cloud from any text

A word cloud shows the words that appear most often in a text, with the most used words biggest. Paste an essay, a speech, survey answers or reviews, or open a TXT file, and fibub counts the words, leaves out the small everyday ones (the, and, of), and places the rest on a picture. Below the picture is a table with every count, so you can see the real numbers behind the sizes.

Everything happens in your browser. Your text is not uploaded and not saved, and the page keeps working with no internet once it is open. Save the picture as a PNG for slides and documents, or as an SVG if you want to edit it or print it large. If you also need the word totals, try the [[word-counter]], and to tidy messy pasted text first, use the [[text-cleaner]].

## How to use it

1. Paste your text into the box, or choose **Open a TXT file**. The sample text shows what it does.
2. Pick the **shape** and **colours**. The picture updates as you change anything.
3. Use **Shuffle layout** if you want the words placed differently.
4. Download the **PNG** or **SVG**, or the **counts as CSV** to open in a spreadsheet.

## What each setting does

- **Most words to show**: how many of the top words go into the picture. Fewer words look cleaner.
- **Skip words used fewer than N times**: hides words that appear only once or twice, which cuts clutter in long texts.
- **Shape**: fits the words inside a rectangle or a circle.
- **Colours**: a set of seven dark colours, or black only for printing.
- **Biggest word**: the size, in pixels, of the most used word. Smaller words scale down from it.
- **Leave out common words**: removes about 200 everyday English words such as "the", "and", "of" and "is". Turn it off to count everything.
- **Also leave out**: your own words to hide, such as a name that appears in every line.
- **Turn some words sideways**: rotates about one word in four, which fits more words in.

## Worked example

The sample text has 5 uses of "tools", and 2 each of "data", "free", "nothing" and "result". With common words removed, "tools" is the biggest word. Set the minimum to 2 and exactly 5 words stay. Turn off "Leave out common words" and "your" (5 uses) ties with "tools" for the top spot, because it is no longer filtered.

## FAQs

**Does it work in languages other than English?** The word counting works for any language that separates words with spaces, including accented letters. The list of common words to skip is English only, so for other languages turn that box off and use "Also leave out".

**Why is a word missing from the picture?** It either has fewer uses than your minimum, falls below the "most words" limit, or did not fit. Lower the biggest-word size or show fewer words.

**Are plurals counted together?** No. "tool" and "tools" are counted as two words, since changing them would need a language dictionary.

**Is my text kept?** No. It stays in the box on this page and disappears when you close or reload it.
