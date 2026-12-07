---
name: Read aloud
num: 3122
shelf: documents
code: T1103
section: read-dictate
title: "Read aloud: text to speech for pasted text, PDF and TXT files"
summary: "Paste text or open a PDF or text file and hear it read aloud in your browser. Choose the voice, speed and pitch, follow the highlighted sentence, and pause or resume. On-device voices are listed first."
status: live
ads: false
order: 3122
icon: sliders
works: offline
updated: 2026-12-05
related: [ocr, text-cleaner, word-counter, readability-checker, teleprompter, ebook-reader, dyslexia-friendly-reader, reading-ruler, speech-to-text]
sources:
  - "Speech uses the browser's built-in Web Speech API (speechSynthesis). PDF text is extracted with pdf.js (Mozilla, Apache-2.0) in the page. Sentence splitting and the reading-time estimate (about 150 words a minute) are fibub's own."
flow:
  - { icon: file, label: "Add text" }
  - { icon: mic, label: "Voice" }
  - { icon: play, label: "Read" }
  - { icon: eye, label: "Follow" }
---

## What it does

Read aloud turns text into speech so you can listen instead of reading. Paste text, or open a PDF or plain text file, pick a voice and press Read. The sentence being spoken is highlighted so you can follow along, and you can pause, resume, skip back or forward, or tap any sentence to start from there.

It uses the voices already built into your phone or computer. Voices marked "On this device" are spoken without sending your text anywhere. Some browsers also list online voices, and those may send the text to the browser maker's speech server, so they are labelled online and listed last. Nothing is uploaded by fibub in either case. If your PDF is a scan with no text, run it through [[ocr]] first. Clean up messy pasted text with [[text-cleaner]] or check its length with [[word-counter]].

## How to use it

1. Paste text into the box, or press "Open PDF or TXT". Press "Use a sample" to try it.
2. Choose a voice from the list. Set speed (0.5x to 2x) and pitch.
3. Press Read. Press Pause to stop where you are (Resume starts again from the beginning of that sentence), Back and Next to skip, or Stop to finish.

## What each setting does

- **Voice**: the list your device provides. On-device voices come first, voices for your language ahead of others.
- **Speed**: 1x is normal speech. Lower is easier for study or learning a language; 1.5x to 2x is quick listening.
- **Pitch**: raises or lowers the voice a little.
- **Tap a sentence**: starts reading from that sentence.

## Worked example

A text of 300 words is about 2 minutes at normal speed (300 ÷ 150 words a minute). At 1.5x it takes about 1 minute 20 seconds. The page shows the estimate under the controls, and the number of sentences, as soon as you add text.

## FAQs

**Why are there no voices, or only a few?** Voices come from your device and browser. Install more in your system's speech or accessibility settings and reload the page.

**Why does the sentence start again when I resume?** Browsers cannot always pause speech mid-word, so the tool restarts the sentence for a clean listen.

**Can it read a scanned PDF?** Only if it has real text. For scans, use the image to text tool first.

**Is my text uploaded?** No. Text and files stay on your device. See the note above about online voices.
