---
name: Beat sync
num: 4621
shelf: everyday
code: T2321
section: short-video
title: "Beat sync video: cut your clips and photos on the beat of a song"
seoTitle: "Beat sync video maker: cut clips to the beat, free"
summary: "Pick a song and the page finds its beats. Edit them on a waveform, then cut your clips and photos on every beat, every 2nd or every 4th, and download the video with the song. Nothing is uploaded."
status: live
ads: false
order: 4621
icon: wave
works: offline
updated: 2026-12-19
related: [tempo-detector, video-editor, slideshow-maker, add-audio-to-video]
sources:
  - "Beats are found with fibub's tempo detector maths: spectral flux onset strength, tempo by autocorrelation and beat times by dynamic programming (Ellis 2007, 'Beat tracking by dynamic programming', Journal of New Music Research 36(1))."
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C)."
flow:
  - { icon: wave, label: "Pick song" }
  - { icon: file, label: "Add clips" }
  - { icon: sliders, label: "Cut on beat" }
  - { icon: download, label: "Download" }
---

## What it does

The edits that look best on Reels, Shorts and TikTok change picture exactly on the beat. Doing that by hand means zooming in on a waveform and snapping every cut. This tool does it for you: pick a song, it finds the beat, and your clips and photos take turns, changing picture on every beat, every second beat or every fourth beat. A video that comes round again carries on from where it stopped, so repeats do not look the same.

You stay in charge. The beats show as red lines on the waveform; tap one to remove it, tap an empty place to add one. Choose which part of the song to use, add a small zoom pulse on every cut, and get a video with the song as its sound. Nothing is uploaded. To see the tempo in detail first, use the [[tempo-detector]]; for a full timeline with text use the [[video-editor]], and for photos only try the [[slideshow-maker]].

## How to use it

1. Press **Pick a song**. Wait a moment while the beats are found. You see the tempo and the beat count.
2. Check the red lines on the waveform. Press **Hear the song** if you want to listen. Fix any beat that is wrong by tapping.
3. Press **Add clips and photos** and choose several.
4. Choose **Cut on** every beat, every 2nd or every 4th, set where in the song to start and how long the video is (15 seconds is typical for a Reel).
5. Press **Play** to preview, then **Make the video**.

## What each setting does

- **Cut on**: every beat gives fast cuts, every 4th gives one cut per bar in 4/4 music.
- **Start the cuts on beat**: moves which beats count, useful if the cuts feel off by one.
- **Song starts at**: the second of the song the video begins on.
- **Order**: the order you added the clips, or shuffled.
- **Small zoom pulse**: a quick 7% zoom after each cut that settles back, which makes cuts feel punchier.
- **Shape and fit**: 9:16, 16:9, 1:1 or 4:5; clips of another shape are cropped, or shown whole with bars or a blurred background.

## Worked example

A click track at 120 beats per minute has a beat every 0.5 s (60 ÷ 120). With 15 seconds of song and a cut on every 2nd beat, there is a cut about every 1 s, so roughly 14 or 15 cuts. Cut on every beat and you get about 29. With three clips they take turns: clip 1, 2, 3, 1, 2, 3 and so on.

## FAQs

**Is anything uploaded?** No. The song and clips are read and drawn on your device.

**The beats are wrong.** Songs with a very soft or changing beat are hard. Press **Find beats again**, or tap to add and remove beats yourself.

**Why is my clips' own sound gone?** The song is the sound of the video. Use the [[video-editor]] if you want to mix clip sound with music.

**Can I use a copyrighted song?** Check the rules of the app you post to; this tool only edits files you already have.

**How long can the song be?** Beats are looked for in the first 6 minutes.
