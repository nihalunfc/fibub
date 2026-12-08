---
name: Username generator
num: 3715
shelf: everyday
code: T1585
section: random-games
title: "Username generator: ideas from your name and hobby"
summary: "Make username ideas from your own name and hobby, or from adjective and noun pairs, with numbers, leet, short and underscore or dot styles and a length limit."
status: live
ads: false
order: 3715
icon: pencil
works: offline
updated: 2026-12-08
related: [password-generator, random-word-generator, fancy-text]
sources:
  - "Random numbers: the Web Crypto API method crypto.getRandomValues (MDN Web Docs and the W3C Web Cryptography specification, checked 2026-12-07)."
  - "Leet substitutions (a to 4, e to 3, i to 1, o to 0, s to 5, t to 7) are the common informal convention. The adjective and noun word list is fibub's own."
flow:
  - { icon: pencil, label: "Add words" }
  - { icon: sliders, label: "Pick style" }
  - { icon: copy, label: "Copy" }
---

## What it does

The username generator turns your own words into handles you can use for games, social accounts, forums and email. Type your name or nickname and a hobby, pick the styles you like, and it makes a list of names that follow your limits. You can mix your words, add numbers, swap letters for look-alike digits (leet), shorten the words, or join them with an underscore or a dot. If you have no ideas yet, the adjective and noun style makes pairs such as swiftfox or cosmicpanda from a built-in word list.

Every name has its own Copy button. The names are made in your browser using its secure random numbers, so nothing you type is sent anywhere. A good username is not a password, so use [[password-generator]] for that, [[random-word-generator]] when you want more word ideas, and [[fancy-text]] to dress up a display name.

## How to use it

1. Type your name or nickname and a hobby or favourite thing. Both are optional.
2. Tick the styles you want. You can tick several.
3. Choose what goes between words, the longest name you can use, and how many names you want.
4. Press Make more for a fresh list, then press Copy next to the one you like.

## What each setting does

- **Combine my words**: joins your name and hobby, in either order.
- **Adjective and noun**: makes pairs from the built-in list, sometimes using your hobby or name as the noun.
- **Add numbers**: adds a 2 or 3 digit number or a year-like number to the end.
- **Leet**: swaps most letters a, e, i, o, s and t for similar digits.
- **Short**: cuts each word to 3 to 5 letters.
- **Between words**: nothing, an underscore or a dot. Many sites allow these two.
- **Longest allowed**: names are shortened to fit, so they pass sites with a character limit.

## Worked example

Enter "Sam" and "chess" and tick Combine. The tool can only join those two words, so you get exactly two names, samchess and chesssam. Tick "Add numbers" and each one gets digits on the end, such as samchess42. Set the longest allowed to 8 and the names are cut to fit. Tick "Adjective and noun" with the underscore option and you get names like brave_otter.

## FAQs

**Is the username available?** The tool cannot check, because it never looks anything up online. Try each name on the site you want and keep a few spares.

**Is it safe to use my real name?** A username is often public. Many people avoid full names, birth years and places, so try the Short or word pair styles to keep things private.

**Why do I get fewer names than I asked for?** With only two words and no numbers there are just a few different ways to join them. Add numbers or the word pair style for more.

**Are the names truly random?** They use the browser's secure random number generator, not Math.random.
