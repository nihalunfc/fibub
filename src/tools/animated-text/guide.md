---
name: Animated text
num: 4661
shelf: everyday
code: T2361
section: creator-images
title: "Animated text maker: text that types, pops or bounces as a GIF or video"
summary: "Make a short GIF or video of text that types, pops, bounces, waves, fades up or gets highlighted. Square, 9:16 or wide, with a transparent WebM option. Free, no watermark, nothing uploaded."
status: live
ads: false
order: 4661
icon: play
works: offline
updated: 2026-12-19
related: [images-to-gif, gif-to-mp4, meme-maker, post-designer, video-to-gif]
sources:
  - "GIFs are written with fibub's own GIF89a encoder (median-cut colours, LZW) at 15 frames a second. Videos are written with mediabunny and the browser's WebCodecs encoder: H.264 in MP4 where available, otherwise VP9 or VP8 in WebM; transparency uses VP9 alpha in WebM, which plays in Chrome, Edge and Firefox and in most editors but not in every app (checked 2026-12-19). Easing curves are the standard out-back and bounce functions."
flow:
  - { icon: pencil, label: "Type text" }
  - { icon: play, label: "Pick effect" }
  - { icon: eye, label: "Preview" }
  - { icon: download, label: "GIF or video" }
---

## What it does

Animated text is the quick way to add motion to a story, a title card, a sticker or a reel intro without opening a video editor. Type your words, choose an effect, watch the live preview, and save a GIF or a video. The effects are a **typewriter** with a blinking cursor, a **pop** with a small overshoot, a **bounce**, a rolling **wave** that loops smoothly, **fade up**, and a **highlighter** that swipes a marker behind the words.

Choose 9:16 for stories, Reels, Shorts and TikTok, square for feeds, or wide for YouTube. Tick **Transparent background** and make a video to get a WebM with see-through background that you can lay over footage. Everything is made in your browser, nothing is uploaded and nothing is added to your file. To turn the result into a different format use the [[gif-to-mp4]]; to build a GIF from your own pictures use the [[images-to-gif]]; for a still version use the [[post-designer]].

## How to use it

1. Type your text. Use Enter for a new line; long lines wrap.
2. Choose an effect. The preview plays on a loop; **Pause** and the slider let you look at any moment.
3. Set the **Length** (1 to 10 seconds), **Text size**, **Font**, colours and optional **Outline**.
4. Press **Make GIF** or **Make video**. A progress bar shows and **Cancel** stops it.

## What each setting does

- **Length**: the whole clip. The text animates in first, then holds still (the wave moves for the whole clip so it loops without a jump).
- **Marker colour**: used only by the highlighter.
- **Outline width**: a dark border round each letter so it stays readable on bright footage.
- **Transparent background**: only for video, and always WebM. GIFs here have no transparency.

## Worked example

Text "Hi", square, 1 second: the GIF is 640 × 640 pixels with 15 frames (1 s × 15 fps, which the page's check confirms), each shown for 7 hundredths of a second. The same clip as a video is 1,080 × 1,080 pixels at 30 frames a second, 30 frames. In the typewriter effect on a 10-letter word, half the letters are showing halfway through the typing time.

## FAQs

**GIF or video?** Video is far smaller and sharper; GIF works everywhere, including chats and comments.

**Why is my transparent video black in some apps?** Not every app supports WebM alpha. Chrome, Edge and Firefox do; if yours does not, use a solid background and key it out.

**Is anything uploaded?** No.

**Will the text look the same on another device?** The saved file is fixed. Fonts in the preview are your device's own.
