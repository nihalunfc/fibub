---
name: Auto captions
num: 4600
shelf: everyday
code: T2300
section: short-video
title: "Auto captions: add subtitles to a video automatically, free and private"
seoTitle: "Auto captions for video, free AI subtitles"
summary: "An AI model on your own device listens to your video and writes captions with a time for every word. Fix any word, download SRT or VTT, or burn them in with bold karaoke styles. Nothing is uploaded."
status: live
ads: false
order: 4600
icon: mic
works: offline
updated: 2026-12-25
related: [caption-styler, subtitle-fixer, text-on-video, silence-cutter]
sources:
  - "On-device AI: models run in your browser with Transformers.js by Hugging Face (Apache-2.0) on ONNX Runtime Web by Microsoft (MIT), both served by fibub and credited in NOTICE. Nothing is uploaded; the model is downloaded once from fibub."
  - "Speech recognition: Whisper tiny and base by OpenAI (MIT licence), Radford et al., 'Robust Speech Recognition via Large-Scale Weak Supervision', 2022, in the timestamped ONNX builds by onnx-community, which give a time for each word."
  - "Caption drawing and styles are shared with fibub's Caption styler. Video reading and writing with Mediabunny (MPL-2.0) and the browser's WebCodecs."
flow:
  - { icon: file, label: "Open video" }
  - { icon: mic, label: "AI listens" }
  - { icon: pencil, label: "Fix words" }
  - { icon: download, label: "Download" }
---

## What it does

Most viewers watch short videos with the sound off, so captions decide whether they keep watching. Typing them by hand takes longer than making the video, and the apps that do it for you usually want a subscription and send your video to their servers. This tool does the listening on your own phone or computer. An open speech model (Whisper, made by OpenAI and free to use) hears every word and gives each one a start and end time.

You get the words in a plain text box in the standard SRT subtitle format, so you can fix a name or a word the AI misheard. Then download the captions as SRT or WebVTT for YouTube, Instagram, TikTok or any editor, download a plain transcript, or burn them straight into the video with big bold styles, including the karaoke look where each word lights up as it is spoken. To restyle captions you already have, use the [[caption-styler]]; to fix the timing of a subtitle file, the [[subtitle-fixer]]; and to cut the pauses before you caption, the [[silence-cutter]].

## How to use it

1. Press **Download the AI model** once. It is about 67 MB and is kept in this browser, so next time it starts at once, even offline.
2. Press **Open a video** and pick your clip. It never leaves your device.
3. Choose the **spoken language**, or leave it on automatic, then press **Write the captions**. A one-minute clip takes roughly 10 to 60 seconds, depending on your device.
4. Read through the text box and fix any word. Keep the time lines (the ones with -->) as they are.
5. Download SRT, VTT or the transcript, or pick a style and press **Burn in the captions** to make a new video with them.

## What each setting does

- **Spoken language**: tells the model what to expect. Automatic works for most clips; picking the language helps with short clips and accents.
- **More accurate model**: switches from Whisper tiny to Whisper base, about 76 MB more and two to three times slower, with fewer mistakes, especially for languages other than English.
- **Words per caption file line**: how many words go in each subtitle in the downloaded file. A new line also starts after a full stop or a pause.
- **Style, Position, Size, Font, colours**: how burned-in captions look. Lower middle keeps them clear of the buttons apps put at the bottom.
- **Words on screen at once**: 1 to 3 words gives the fast, punchy look of Reels and Shorts; 6 or more reads like TV subtitles.
- **CAPITAL LETTERS**: shows burned-in captions in capitals.

## Worked example

A 10-second clip of a famous speech: "And so, my fellow Americans, ask not what your country can do for you, ask what you can do for your country." With 6 words per line, the SRT starts:

```
1
00:00:00,700 --> 00:00:03,780
And so my fellow Americans
```

and each later line starts when its first word is spoken. With the karaoke style and 3 words on screen, "And so my" shows first and each word turns yellow as it is said.

## FAQs

**Is my video uploaded?** No. The model is a file that fibub serves; your browser downloads it once and runs it. Your video and its sound stay on your device, and the tool keeps working with Wi-Fi off once the model is kept.

**Which languages work?** Whisper understands about 100 languages. English is the most accurate. For Hindi, Malayalam, Tamil and other Indian languages, use the more accurate model and check the words.

**Why are some words wrong?** Background music, crosstalk and unusual names are hard for any speech model. Fix them in the text box before you download.

**Does it work on a phone?** Yes, on recent phones. Long videos take longer and use more memory, so split very long recordings into parts.
