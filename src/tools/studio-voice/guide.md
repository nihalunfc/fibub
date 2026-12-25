---
name: Studio voice
num: 4664
shelf: everyday
code: T2364
section: video-audio
title: "Studio voice: make a voice recording sound professional (denoise, EQ, loudness) free online"
summary: "Open a voice recording or a video's sound and make it sound like a studio: noise and hum removed, harsh S sounds softened, voice EQ, gentle compressor and loudness set to -16 LUFS for podcasts or -14 for social. Listen before and after."
status: live
ads: false
order: 4664
icon: mic
works: offline
updated: 2026-12-19
related: [audio-repair, audio-mastering, loudness-normaliser, voice-recorder, ai-noise-removal]
sources:
  - "Spectral-subtraction noise reduction (S. F. Boll, IEEE Trans. ASSP 27(2), 1979); hum notches and EQ filters (R. Bristow-Johnson, Audio EQ Cookbook); loudness per ITU-R BS.1770 / EBU R 128 with a -1 dB true-peak ceiling. -16 LUFS for podcasts (Apple's guidance) and -14 LUFS for social video are commonly quoted levels; platforms differ, so check each. MP3 by lamejs (LGPL-3.0). Code is fibub's own."
flow:
  - { icon: file, label: "Open" }
  - { icon: mic, label: "Polish" }
  - { icon: download, label: "Save" }
---

## What it does

A phone or laptop microphone recording usually has background hiss, a little room echo, sharp S sounds and a volume that wanders. Studio voice runs a ready-made chain used by podcast editors, in the right order: remove mains hum, take away steady background noise, shape the voice with an equaliser, soften harsh S sounds (a de-esser), even out the volume with a compressor, and finally set the loudness to a target with a limiter so nothing clips. One button, and you hear the before and after.

It works on voice recordings, voice notes, or the sound of a video. For a detailed repair use [[audio-repair]], for music-style mastering [[audio-mastering]], and for loudness alone [[loudness-normaliser]].

## How to use it

1. Open a recording (WAV, MP3, M4A, OGG, FLAC...) or a video. If you can, keep half a second of quiet at the start: noise reduction learns from the quietest half second.
2. Pick where it will be heard: podcast (-16 LUFS) or TikTok, Reels and Shorts (-14 LUFS), or set your own number.
3. Press **Make it sound like a studio**. Steps are named as they run; **Cancel** stops it.
4. Press the Original and Studio voice buttons to compare.
5. Choose WAV (best quality) or MP3 and press **Save**.

## What each setting does

- **Loudness target (LUFS)**: how loud the whole recording is overall. Podcasts use -16, social video -14. Lower numbers are quieter.
- **Background noise**: Gentle, Normal or Strong reduction. Strong can sound watery.
- **Harsh S sounds**: strength of the de-esser, which only turns the high band down while a hiss is loud.
- **Hum, Voice EQ, Compressor**: switch each stage on or off.

## Worked example

A voice note measures -24 LUFS. Choosing the podcast target of -16 LUFS needs +8 dB, which the limiter adds while keeping peaks at or under -1 dB, and the report says "Loudness went from -24.0 to -16.0 LUFS (target -16)".

## FAQs

**Is it AI?** No. It uses classic signal processing (filters, compression, spectral subtraction), so it runs fast on your device and nothing is downloaded.

**Can it remove traffic or other voices?** It removes steady noise. Changing sounds like chatter are beyond classic noise reduction.

**Is my recording uploaded?** No. All processing happens in your browser.

**Why MP3 and WAV?** WAV keeps full quality for further editing; MP3 is small enough to share.
