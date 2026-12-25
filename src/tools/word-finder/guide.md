---
name: Word finder
num: 3572
shelf: everyday
code: T1472
section: random-games
title: "Word finder: unscramble letters, crossword and Wordle helper"
summary: "Unscramble letters into words, solve crossword patterns like c?t, and narrow down 5-letter Wordle guesses. Shows word game points for each word."
status: live
ads: false
order: 3572
icon: search
works: offline
updated: 2026-12-07
related: [random-word-generator, sudoku-solver, word-counter]
sources:
  - "ENABLE word list (Enhanced North American Benchmark Lexicon), public domain, checked 2026-12-07. Different games use different dictionaries, so check your game's own rules."
  - "Standard English tile values (A=1, D=2, B=3, F=4, K=5, J=8, Q=10 and so on), checked 2026-12-07."
flow:
  - { icon: pointer, label: "Pick mode" }
  - { icon: pencil, label: "Type" }
  - { icon: check, label: "Get words" }
---

## What it does

Word finder helps when you are stuck on a word game. Type the letters you have and it lists every word you can make, grouped by length, with the word game points for each one. Type a crossword pattern such as c?t and it lists the words that fit. Or use the 5-letter helper to narrow down a Wordle-style puzzle from the green, yellow and grey clues you already have.

It uses the ENABLE word list of about 173,000 English words, which is public domain. The list loads once, your browser keeps it, and after that everything works without a connection. Nothing you type leaves your device. For a bit of random inspiration, try [[random-word-generator]], and for puzzles with numbers instead of letters, [[sudoku-solver]].

## How to use it

1. Pick a mode: Unscramble, Crossword pattern or 5-letter helper.
2. Fill in the boxes. Results update as you type.
3. Words are grouped by length, longest first. Press "Show more" under a group to see the rest.

## What each setting does

- **Your letters**: the tiles you hold. A ? is a blank tile that can stand for any letter (and scores 0 points).
- **Shortest word**: hides words shorter than this.
- **Must contain**: keeps only words that contain these letters side by side, for example "qu".
- **Use every letter**: only shows words that use all your tiles, which is a true anagram.
- **Pattern**: ? is exactly one letter, * is any number of letters, including none.
- **Green**: the five places, with a dot where you do not know the letter, like ..a..
- **Yellow**: for each place, letters you know are in the word but not in that place.
- **Grey**: letters that are not in the word at all.

## Worked example

Type the letters tca with a shortest word of 3. You get act, cat and tac. The word cat scores 3 + 1 + 1 = 5 word game points, because C is worth 3 and A and T are worth 1 each. Add a blank to make tca? and you also get cot and cut, with the blank scoring 0.

In the crossword mode, c?t finds cat, cot and cut, while c*t also finds words like coast and chart.

## FAQs

**Which words does it know?** The ENABLE list, a free list widely used for word games. Some games accept words it lacks and the other way round, so check your game's own dictionary.

**What are word game points?** The standard English tile values used in many tile games. Scrabble(R) is a trademark of its owners, and fibub is not connected to them. Board bonuses (double letter, triple word) are not included.

**How does the 5-letter helper rank guesses?** By how many of the remaining words contain each letter. A word made of common letters tells you the most with your next guess.

**Does it need the internet?** Only for the first load of the word list. After that it works offline.
