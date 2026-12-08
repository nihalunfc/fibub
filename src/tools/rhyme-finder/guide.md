---
name: Rhyme finder
num: 3714
shelf: everyday
code: T1584
section: random-games
title: "Rhyme finder: words that rhyme and syllable counter"
summary: "Find perfect and near rhymes for any English word, grouped by syllable count, and count the syllables in a sentence or poem line by line."
status: live
ads: false
order: 3714
icon: search
works: offline
updated: 2026-12-08
related: [word-finder, random-word-generator, readability-checker]
sources:
  - "Pronunciations: the CMU Pronouncing Dictionary (Carnegie Mellon University, about 135,000 North American English words), checked 2026-12-07. Its licence file is kept with the data."
  - "Rhyme rule: two words rhyme perfectly when the sounds from the last stressed vowel to the end are the same, a standard definition in poetry and phonetics. Words missing from the dictionary get a spelling-based syllable estimate and are marked."
flow:
  - { icon: pencil, label: "Type a word" }
  - { icon: search, label: "Find" }
  - { icon: check, label: "Pick" }
---

## What it does

The rhyme finder lists words that rhyme with the one you type. Perfect rhymes sound the same from the last stressed vowel to the end of the word, so "cat" matches "hat" and "chat", and "hello" matches "below". Near rhymes are looser matches that songwriters use a lot: the same main vowel with a similar ending sound (love and rub), or the same vowel sounds in a row. Every list is grouped by how many syllables each word has, so it is easy to find a rhyme that fits a line.

A second mode counts syllables in anything you paste, a sentence, a poem or song lyrics, one line at a time. That helps with haiku (5-7-5), limericks and lyrics. Words that are not in the dictionary get an estimate from their spelling and are marked with a star. Everything runs in your browser, and nothing you type is sent anywhere. For more word help, try [[word-finder]] to build words from letters, [[random-word-generator]] for ideas, and [[readability-checker]] to see how your finished text reads.

## How to use it

1. Open "Find rhymes", type a word and read the lists. They update as you type.
2. Tap any word in a list to look up its rhymes instead.
3. Choose how many words to show if the list is long.
4. For syllables, open "Count syllables" and type or paste your text. Each line shows its total, and the last line shows the overall count.

## What each setting does

- **Show up to**: limits how many words appear in each list. Common words come first in the alphabet, so choose a bigger number for rare rhymes.
- **Perfect rhymes**: the same sounds from the last stressed vowel on.
- **Near rhymes**: the same main vowel and ending sound type, or the same vowel sounds. They are not exact, but they work well in songs.
- **Starred words**: not in the dictionary, so the syllable count is a guess based on groups of vowel letters.

## Worked example

Type "cat". It has 1 syllable, and its perfect rhymes include bat, hat, mat and chat. Near rhymes such as "bad" and "cap" share the same vowel but end differently. In the syllable counter, the line "banana split" counts as 3 + 1 = 4 syllables, and adding a line with the made-up word "zorblax" adds an estimated 2, marked with a star.

## FAQs

**Which accent does it use?** North American English, because the dictionary comes from Carnegie Mellon University. Some words rhyme in British English but not in American English, and the other way round.

**Why is a word I typed not found?** The dictionary has about 135,000 words, mostly common words and names. Rare words, new slang and very long compounds may be missing. Try a simpler word.

**Are the syllable counts always right?** Words in the dictionary use its real pronunciation. Starred words are estimated, and English spelling has many exceptions, so check those by ear.

**Does it work offline?** Yes. The word list loads once when the page opens, and after that the page keeps working with no internet.
