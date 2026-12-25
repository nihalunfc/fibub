---
name: NATO phonetic alphabet
num: 3278
shelf: everyday
code: T1259
section: encode-decode
title: "NATO phonetic alphabet: spell any text as Alfa, Bravo, Charlie"
summary: "Type any text and get it spelled in the ICAO and NATO phonetic alphabet, with digits and a printable chart. Optional speech reads it out with voices already on your device."
status: live
ads: false
order: 3278
icon: mic
works: offline
updated: 2026-12-05
related: [morse-code-translator, text-encoder, number-base-converter]
sources:
  - "Spellings follow the ICAO radiotelephony alphabet (ICAO Annex 10, Volume II), used by NATO and most call centres. Check the official source for aviation or military use."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: table, label: "Spelled" }
  - { icon: play, label: "Hear it" }
  - { icon: file, label: "Print" }
---

## What it does

When you spell a name, a booking code or an email address over a bad phone line, "B" and "D" sound the same. The phonetic alphabet fixes that by giving each letter a word that cannot be mistaken: Alfa, Bravo, Charlie, Delta, and on to Zulu. This tool turns any text you type into those words as you type, with the letter shown beside each word. Digits and a few marks (full stop, comma and dash) are spelled too.

Letters keep the official spellings, so "Alfa" and "Juliett" are spelt that way on purpose. A switch gives digits the ICAO way, said Tree, Fower, Fife and Niner, which stay clear over radio. A Speak button reads the words aloud using the speech voices already on your device, listing on-device voices first; if your browser has none, the spelling still works. A printable chart lists all 26 letters and 10 digits. For dots and dashes use the [[morse-code-translator]], for other text conversions the [[text-encoder]], and for numbers in other bases the [[number-base-converter]].

## How to use it

1. Type or paste the text. The spelling appears at once.
2. Tick **Say digits the ICAO way** if you will read the digits aloud on a radio-style line.
3. Press **Copy result** to paste the words, or **Speak it** to hear them; choose a voice and speed.
4. Press **Print chart** for a one-page chart of the whole alphabet.

## What each setting does

- **ICAO digits**: Zero, Wun, Too, Tree, Fower, Fife, Six, Seven, Ait, Niner instead of the plain English numbers.
- **Show the letter**: the small letter before each word.
- **Voice and speed**: only appear if your browser has speech voices. Nothing is sent anywhere.
- **Accents**: accents are dropped, so é is spelled as E. Symbols with no word are skipped and counted.

## Worked example

Type "Hello 42". You get Hotel Echo Lima Lima Oscar, a space, then Four Two. With ICAO digits on it ends Fower Too. A booking code K7P2 becomes Kilo Seven Papa Two.

## FAQs

**Is it NATO or ICAO?** They are the same list. ICAO made it for aviation in 1951 and NATO adopted it.

**Why Alfa and Juliett?** So that people of every language say them the same way.

**Does Speak send my text anywhere?** No. It uses voices on your device. Some browsers offer online voices, which the list marks; pick an on-device one to be sure nothing leaves.
