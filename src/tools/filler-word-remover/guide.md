---
name: Filler word remover
num: 4603
shelf: everyday
code: T2303
section: short-video
title: "Remove um and uh from video automatically (filler word remover)"
seoTitle: "Remove filler words (um, uh) from video, free"
summary: "An AI model on your device writes down every word of a talking video, finds um, uh, repeated words and other fillers you pick, and cuts them with smooth sound joins. Untick any cut. Nothing is uploaded."
status: live
ads: false
order: 4603
icon: scissors
works: offline
updated: 2026-12-25
related: [silence-cutter, caption-styler, video-trimmer, clean-video-sound]
sources:
  - "On-device AI: models run in your browser with Transformers.js by Hugging Face (Apache-2.0) on ONNX Runtime Web by Microsoft (MIT), both served by fibub and credited in NOTICE. Nothing is uploaded; the model is downloaded once from fibub."
  - "Speech recognition with word times: Whisper tiny and base by OpenAI (MIT licence), Radford et al., 2022, timestamped ONNX builds by onnx-community."
  - "Joining the kept parts with short crossfades is shared with fibub's Silence cutter. Video reading and writing with Mediabunny (MPL-2.0) and the browser's WebCodecs."
flow:
  - { icon: file, label: "Open video" }
  - { icon: mic, label: "AI listens" }
  - { icon: check, label: "Untick cuts" }
  - { icon: download, label: "Download" }
---

## What it does

Everyone says um. On camera, every um and uh makes you sound less sure, and cutting them by hand means scrubbing through the timeline word by word. This tool lets an open speech model (Whisper) listen to your talking video on your own device and write down every word with its exact time. It then marks the fillers you choose, such as um, uh, er and hmm, repeated words like "I I think", phrases like "you know" or "basically", and, if you want, long pauses. Every cut is a tickbox, so nothing is removed that you want to keep.

When you press **Cut them out**, the tool joins the remaining parts with tiny sound crossfades, about 12 thousandths of a second, so there are no clicks. Your video never leaves your device. To cut pauses by loudness instead of by words, use the [[silence-cutter]]; to add captions afterwards, the [[caption-styler]] or Auto captions; and for a cleaner voice, [[clean-video-sound]].

## How to use it

1. Press **Download the AI model** once (about 67 MB, kept in this browser).
2. Press **Open a talking video**.
3. Press **Find filler words**. The AI listens and the list fills with every filler it found, with its time.
4. Tick or untick the kinds of filler to look for. Press a line to jump the preview there and check it. Untick any line you want to keep.
5. Press **Cut them out**, then download the new video.

## What each setting does

- **um, uh, er, hmm**: sounds that are almost never meaningful. On by default.
- **like, you know, I mean, basically, actually, literally, kind of**: words that are fillers only sometimes ("I like it" is not a filler). Off by default; turn them on and untick the real uses.
- **so (at the start of a sentence)**: only counts "so" after a full stop or a pause, so "and so on" is never cut.
- **Repeated words**: a stutter such as "the the". The first copy is cut.
- **Long pauses**: gaps between words longer than the slider. A quarter of a second is left on each side so speech still breathes.
- **Extra trim around each cut**: widens each cut slightly, which helps when a filler runs into the next word.
- **More accurate model**: Whisper base instead of tiny, 76 MB more, slower, better with accents.

## Worked example

An 11-second clip says "So, um, I I think you know it is like good. ... Uh yes". With the default choices the tool finds 3 cuts: "um," at 0:00.4, the repeated "I" at 0:00.8 and "Uh" at 0:05.0. Ticking "you know" and "like" adds 2 more. With all 5 ticked and an extra trim of 0.03 s, about 1.5 seconds are removed (the 11.0 s clip becomes 9.5 s).

## FAQs

**Why did it miss some ums?** Speech models are trained mostly on tidy text, so they sometimes leave out a quiet um rather than write it down. Use the more accurate model, or cut the rest with the [[video-trimmer]].

**Which languages work?** The filler list is English. The speech model is set to English for this tool.

**Is my video uploaded?** No. The model runs in your browser; the video and its sound stay on your device.

**Will the cuts look jumpy?** On a talking head, short jump cuts are normal on Reels and Shorts. For a smoother look, keep a little more trim and fewer cuts.
