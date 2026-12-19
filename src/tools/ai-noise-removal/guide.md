---
name: AI noise removal
num: 4666
shelf: everyday
code: T2366
section: ai-photo
title: "AI noise removal: take background noise out of a voice, free"
seoTitle: "Free AI noise removal for voice and video, private"
summary: "Remove background noise such as fans, hum, traffic and crowds from a voice recording or a video's sound. A small neural network runs on your device; nothing is uploaded."
status: live
ads: false
order: 4666
icon: wave
works: offline
updated: 2026-12-19
related: [audio-repair, studio-voice, add-audio-to-video, voice-recorder]
sources:
  - "Noise removal: RNNoise by Jean-Marc Valin and contributors (BSD-3-Clause), compiled to WebAssembly in the npm package @shiguredo/rnnoise-wasm by Shiguredo Inc. (Apache-2.0). Credited in NOTICE."
  - "Method: J.-M. Valin, 'A Hybrid DSP/Deep Learning Approach to Real-Time Full-Band Speech Enhancement', IEEE MMSP 2018. The network works on 10 ms frames (480 samples) at 48 kHz."
  - "MP3 saving uses lamejs (LGPL-3.0) and video uses Mediabunny (MPL-2.0), both credited in NOTICE. Nothing is uploaded."
flow:
  - { icon: file, label: "Open sound" }
  - { icon: sliders, label: "Strength" }
  - { icon: play, label: "Compare" }
  - { icon: download, label: "Download" }
---

## What it does

Fans, air conditioners, hum, traffic, a crowd in the next room, a keyboard: most recordings made outside a studio have some of it. This tool removes that background from a voice using RNNoise, a small neural network built for exactly this job. It listens in 10-millisecond slices, works out how much of each frequency band is voice and how much is noise, and turns the noise down. Unlike a "noise sample" tool, it needs no sample of the noise and it follows noise that changes.

You can open a recording (MP3, WAV, M4A, OGG) or a video. For a video, the picture is copied untouched and only the sound is replaced, so nothing is re-encoded and no quality is lost. Press **Before** and **After** to compare, and use **Strength** to keep some of the original room sound if full cleaning sounds too dry. The network's numbers are inside the page's own code, so there is no separate model to download; the page loads about 5 MB of code once when you press **Clean the sound**, and everything runs on your device. Nothing is uploaded and no watermark is added. For a hiss or hum that is steady, [[audio-repair]] gives finer control; to polish a cleaned voice use [[studio-voice]]; to put the cleaned sound on a video yourself use [[add-audio-to-video]].

## How to use it

1. Open a recording or a video.
2. Leave **Strength** at 100 and press **Clean the sound**. A 5-minute recording takes well under a minute on most phones and computers.
3. Listen to **Before** and **After**. The line under them shows the background level in decibels before and after.
4. If the voice sounds thin or a little robotic, lower **Strength** to 70 or 80. The mix updates at once.
5. Pick a format and press **Download**. A video comes back as a video with the clean sound.

## What each setting does

- **Strength**: how much of the cleaned sound is used. 100 is fully cleaned; 0 is the original. In between mixes the two, which keeps a little natural room sound.
- **Save as (sound)**: WAV is lossless, MP3 192 is a good all-round choice, MP3 64 mono is the smallest and fine for speech.
- **Save as (video)**: the same picture as the original, with the cleaned sound. It is an MP4 where the browser can write AAC sound, otherwise a WebM.
- **Background level**: the average loudness of the quietest tenth of the recording, in dBFS. Every 6 dB lower is about half the sound pressure, and 20 dB lower is a tenth.

## Worked example

A 60-second phone recording of a talk with a fan running. The background level reads -38 dB before and -62 dB after, a drop of 24 dB, which is a fan about sixteen times quieter in sound pressure (24 dB is a factor of 10 to the power 24/20 = 15.8). The words are still clear because the network keeps frequencies that look like speech. At strength 80 the level reads about -52 dB and a little room sound stays, which many people find more natural.

## FAQs

**Is my recording uploaded?** No. The network runs inside your browser, on your own device. Nothing is sent anywhere.

**Why does music sound dull after cleaning?** RNNoise is trained on speech. It treats most steady music as noise. Use it on voices only.

**Can it fix echo or a very distant voice?** Only a little. It removes noise, not room echo. Record closer to the microphone when you can.

**Which sound does it use for stereo?** Each side is cleaned on its own, so a stereo recording stays stereo. Files with more than two channels are cut to the first two.

**Does the video get re-encoded?** No. Only the sound is replaced; the picture is copied as it is.
