---
name: Morse code
num: 3142
shelf: everyday
code: T1123
section: encode-decode
title: "Morse code translator: text to Morse and back, with sound and light"
summary: "Translate text to Morse code and Morse back to text, play it as sound at the speed you choose (including Farnsworth timing) or flash it on the screen, with the full ITU chart."
status: live
ads: false
order: 3142
icon: wave
works: offline
updated: 2026-12-05
related: [text-encoder, base64-converter, nato-phonetic-alphabet, braille-translator]
sources:
  - "Code table: International Morse code, ITU-R Recommendation M.1677-1 (itu.int, checked 2026-12-05): letters, digits and the punctuation . , : ? ' - / ( ) \" = + @. The marks ! & ; _ $ are not in the ITU list; the page labels them as extras. Check the official source."
  - "Timing: a dot is 1 unit, a dash 3, a gap inside a letter 1, between letters 3 and between words 7. One unit lasts 1.2 / WPM seconds (the word PARIS = 50 units). Farnsworth timing keeps the letters at the letter speed and stretches the gaps so the overall speed is lower (formula from the ARRL: delay = (60c - 37.2s) / (c x s) seconds per word, with 3/19 of it between letters and 7/19 between words)."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: convert, label: "Translate" }
  - { icon: play, label: "Play" }
  - { icon: copy, label: "Copy" }
---

## What it does

This Morse code translator turns text into dots and dashes and turns Morse back into text, as you type in either box. It uses the International (ITU) table of letters, numbers and common punctuation. You can play the message as a beeping tone, flash it as light on the screen, or both, at any speed.

Everything is made on this page, so it works offline and nothing is sent anywhere. The speed fields follow the standard "words per minute" measure, and the Farnsworth option helps learners: letters sound fast and clear, with longer pauses between them. For other ways to encode text see [[text-encoder]] and [[base64-converter]].

## How to use it

1. Type text in the top box. The Morse appears below, with letters separated by a space and words by a slash.
2. Or paste Morse in the bottom box. Use dots and dashes, a space between letters and a slash (or three spaces) between words.
3. Set the speed and pitch, tick Sound and Flash the light, and press Play. Press Stop to end it.
4. Copy the Morse or the text, or open the chart to look a symbol up.

## What each setting does

- **Letter speed**: how fast each letter is sent, in words per minute (WPM).
- **Overall speed**: lower than the letter speed adds longer gaps between letters and words (Farnsworth timing).
- **Pitch**: the tone in hertz; 600 is a common choice.
- **Flash the light**: the box turns white during each dot and dash, handy for signalling or for a silent room.

## Worked example

SOS is ... --- ... At 20 WPM one unit is 60 ms: S = 3 dots and 2 gaps = 5 units, gap 3, O = 3 dashes (9) and 2 gaps = 11, gap 3, S = 5. That is 27 units, so 1.62 seconds. "HELLO WORLD" becomes .... . .-.. .-.. --- / .-- --- .-. .-.. -.. and decodes back to the same words.

## FAQs

**Does Morse have lower case?** No. Letters are not case sensitive, so the text is shown in capitals.

**What about accented letters?** Common accents are folded to their base letter. Other characters are skipped, and the page tells you which.

**Why does the sound start a moment late?** The page waits a fraction of a second so the first beep is not clipped.
