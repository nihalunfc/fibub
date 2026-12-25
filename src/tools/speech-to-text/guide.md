---
name: Speech to text
num: 3421
shelf: everyday
section: video-audio
code: T1338
title: "Speech to text: turn your voice into text on your device"
summary: "Speak and get editable text, with punctuation buttons, word counts, Copy and downloads. Recognition runs on your device, so your voice is never sent anywhere."
status: live
ads: false
order: 3421
icon: mic
works: online
updated: 2026-12-07
related: [read-aloud, voice-recorder, word-counter]
sources:
  - "MDN Web Docs, Web Speech API, SpeechRecognition.processLocally, SpeechRecognition.available() and SpeechRecognition.install(), checked 2026-12-07. Browser support changes, so check your browser's version. Counts and punctuation buttons are fibub's own."
flow:
  - { icon: mic, label: "Language" }
  - { icon: play, label: "Speak" }
  - { icon: pencil, label: "Edit" }
  - { icon: download, label: "Save" }
---

## What it does

This tool listens through your microphone and writes down what you say. You see grey words while you are still speaking, and they turn into normal text when the browser is sure of them. The text goes into a box you can edit, so you can fix names, add full stops and commas, and start new lines.

It only uses the speech recogniser that is built into your browser and runs on your own device. If your browser cannot do that, the tool says so and does not try anything else, because we never send your voice to a server. When you are happy, copy the text or download it as a .txt or Word (.docx) file. For the step before or after, try [[read-aloud]] to hear text spoken back, or [[voice-recorder]] to keep the audio, and [[word-counter]] for a fuller count.

## How to use it

1. Open this page in a recent Chrome or Edge on a computer. Check your browser's version if the tool says it is not supported.
2. Pick your language. If it says a language pack is needed, press Download language pack once. The pack is stored by your browser.
3. Press Start and allow the microphone. Speak normally; grey text is a draft.
4. Press Stop when finished. Click in the text to fix mistakes and use the punctuation buttons at the cursor.
5. Copy the text, or download it as .txt or .docx.

## What each setting does

- **Language**: the language and accent you speak. Only languages your browser can recognise on the device can start.
- **Start and Stop**: Start keeps listening until you press Stop, so you can pause between sentences.
- **Punctuation buttons**: add a full stop, comma, question mark or new line where your cursor is. Spoken words like "full stop" are not turned into symbols.
- **Keep my transcript on this device**: off by default. When ticked, your text is saved in this browser only and never sent anywhere. Clear removes it.
- **Clear**: empties the text and any saved copy.

## Worked example

Say "Meeting moved to Thursday at ten" and the text shows 6 words and 32 characters. Click after "Thursday" and press Comma. It now reads "Meeting moved to Thursday, at ten" with 6 words and 33 characters.

## FAQs

**Is my voice sent anywhere?** No. Recognition runs on your device using the browser's own on-device mode. If the browser cannot do that, this tool refuses to listen instead of sending audio to a cloud service.

**Why does my browser say it cannot transcribe?** Many browsers only offer cloud speech recognition, or none. On-device recognition is newer and is found in recent Chrome or Edge on computers. Check your browser's version and update it.

**Does it work offline?** Once the page and the language pack are on your device, recognition should work without internet. We mark it online because the page and pack must be downloaded first.

**What is the language pack?** A small download from your browser (not from fibub) that lets it recognise one language on the device.

**Why are my words wrong?** On-device models are smaller than cloud ones. Speak clearly, use a good microphone and fix mistakes in the box.
