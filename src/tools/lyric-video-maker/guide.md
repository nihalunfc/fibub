---
name: Lyric video
num: 4633
shelf: everyday
code: T2333
section: short-video
title: "Lyric video maker: tap along to time lyrics, export MP4 and LRC"
seoTitle: "Free lyric video maker with karaoke text and LRC export"
summary: "Paste lyrics, tap along to the song to time each line (or open an LRC file), pick a karaoke or caption style over a colour, picture or video, and export an MP4 and an LRC file. Nothing is uploaded."
status: live
ads: false
order: 4633
icon: pencil
works: offline
updated: 2026-12-19
related: [video-editor, text-on-video, subtitle-fixer, add-audio-to-video, beat-sync-video]
sources:
  - "The LRC format: lines like [mm:ss.xx]text, with [offset:ms] (the common 'Enhanced LRC' word marks are ignored). It is an informal format, so players differ in small details."
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C)."
flow:
  - { icon: wave, label: "Song" }
  - { icon: pencil, label: "Paste lyrics" }
  - { icon: pointer, label: "Tap along" }
  - { icon: download, label: "Download" }
---

## What it does

Lyric videos are a staple of music channels and Reels: a song with its words on screen, the current word lighting up. Making one usually means typing a time for every line. Here you paste the lyrics, press **Start tapping**, and tap the big button each time the next line begins; the page records the song's time for every tap. Mistakes are easy to fix: tap **Back one line**, or just type a time in the list. If you already have an LRC file (the format music players use for synced lyrics), open it instead.

Choose a look (bold with outline, yellow pop, a box behind, and more) and an animation, including karaoke where each word changes colour as it is sung. Put the words over a colour, a picture, or a looping video, and download an MP4 with the song as its sound, plus an LRC file of your timing. All of it runs on your device. To add words to a clip rather than a song, use [[text-on-video]]; to fix timings of an existing subtitle file use the [[subtitle-fixer]]; for a full timeline use the [[video-editor]].

## How to use it

1. Pick the song and paste the lyrics, one line per row. Press **Use these lyrics**.
2. Press **Start tapping**. The song plays; the next line is shown big. Tap the button (or press Space) the moment that line starts.
3. Check the list: every line has a time you can type over. Press **Play** to check the look and timing.
4. Choose the look, the background and the shape. Set the video length (it defaults to the whole song).
5. Press **Make the video**, then download it. **Download LRC** saves your timing.

## What each setting does

- **Animation**: karaoke colours each word in turn, spread over the line by word length; typewriter types the line; pop and fade animate it in.
- **Keep each line up until the next one starts**: off means a line disappears after at most 8 seconds or when the next one begins.
- **Background**: one colour, a picture, or a video that loops.
- **Video length**: the video stops here; the song fades out over the last second.

## Worked example

Lines at 0.5 s, 2.5 s and 5 s are saved as `[00:00.50]`, `[00:02.50]` and `[00:05.00]`. The first line shows from 0.5 s to 2.5 s; in karaoke "Hello darkness my old friend" (5 words) lights each word in turn across those 2 s.

## FAQs

**Is anything uploaded?** No. The song, lyrics and video stay on your device.

**I tapped late.** Tapping always lags a little. Type a smaller time in the list, or use **Back one line** and tap again.

**Does it find the words from the song?** No. You paste the lyrics yourself; the tool only times and styles them.

**Which LRC files work?** Normal LRC with [mm:ss.xx] stamps, including lines with several stamps and an [offset:] line.

**Can I use someone else's song?** Check the rules of the app you post to and the song's licence.
