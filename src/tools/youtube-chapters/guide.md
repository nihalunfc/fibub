---
name: YouTube chapters
num: 4635
shelf: everyday
code: T2335
section: short-video
title: "YouTube chapters: mark chapters while you watch and get a paste-ready timestamp list"
summary: "Play your video and press to mark each chapter, or type the times. Name them and copy a list ready for your YouTube description, checked against YouTube's rules. Paste an old list to validate or fix it."
status: live
ads: false
order: 4635
icon: clock
works: offline
updated: 2026-12-19
related: [video-info, video-trimmer, frame-grabber]
sources:
  - "YouTube Help, Add chapters to your videos: the first timestamp must be 0:00, there must be at least three timestamps in ascending order, and each chapter must be at least 10 seconds long. Checked 2026-12-19, but the live official page could not be opened to confirm the wording: check the official source. Code is fibub's own."
flow:
  - { icon: file, label: "Watch" }
  - { icon: clock, label: "Mark" }
  - { icon: copy, label: "Copy" }
---

## What it does

YouTube turns timestamps in your description into chapters, but only if they follow a few rules. This tool helps you make a correct list fast: play your video and press a button at each topic change, or type times directly, name each chapter, and copy the finished list. A live check tells you in plain words what is wrong, and one button fixes the common problems.

The video is only played on your device; nothing is uploaded. You can skip the video and type times, or paste a list you already have to validate it. To find exact moments, use [[frame-grabber]]; to cut a video first, [[video-trimmer]]; to read its length, [[video-info]].

## How to use it

1. Optionally open your video. A chapter at 0:00 is added for you.
2. Play it and press **Mark a chapter here** (or the M key) at each new topic. Name each chapter in the list. Use the play button beside a row to jump back to it.
3. Or type a time like 1:30 and press **Add chapter**, or open **Paste a list** and press **Use this list**.
4. Watch the checks. If something is wrong, press **Fix it for me** or edit the rows.
5. Press **Copy the list** and paste it into your video description.

## What the checks mean

- **First chapter at 0:00**: YouTube ignores the list otherwise.
- **At least 3 chapters**, in order of time.
- **Each chapter at least 10 seconds long**, including the last one if you give the video's length.
- **Every chapter needs a name** so viewers know what is in it.

**Fix it for me** moves the first chapter to 0:00, sorts the list and drops any chapter that starts less than 10 seconds after the one before it, and tells you what it did.

## Worked example

You paste: 0:05 Hello, 0:12 Quick bit, 0:19 Tiny, 0:45 Main. The checks say the first chapter must start at 0:00 and some chapters are only 7 seconds long. Fix it moves Hello to 0:00 and drops Tiny (19 seconds is only 7 after 12), leaving 0:00 Hello, 0:12 Quick bit, 0:45 Main: three chapters, all at least 10 seconds.

## FAQs

**Where do the rules come from?** YouTube's help page on chapters, checked 2026-12-19. Check the official source if they change.

**Does the video get uploaded?** No. It plays in your browser.

**Why are times like 1:02:03 allowed?** Videos over an hour use hours:minutes:seconds.
