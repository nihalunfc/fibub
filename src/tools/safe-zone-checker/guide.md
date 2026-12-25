---
name: Safe zones
num: 4625
shelf: everyday
code: T2325
section: short-video
title: "Safe zones: check your text is not hidden by TikTok, Reels or Shorts buttons"
summary: "See exactly where TikTok, Instagram Reels, Stories and YouTube Shorts cover your video with their buttons and captions, draw your text box on it and get a plain yes or no. Edit every number."
status: live
ads: false
order: 4625
icon: target
works: offline
updated: 2026-12-19
related: [video-info, crop-video, video-compressor, image-resizer]
sources:
  - "Meta Business Help Center, Reels and Stories ad specs and safe zones (about 14% top, 35% bottom, 6% sides for Reels). TikTok for Business, safe zone guide. YouTube Help, Shorts. Checked 2026-12-19, but the live official pages could not be opened to confirm each figure, so the numbers are a close guide: check the official source. The drawings and the overlap maths are fibub's own."
flow:
  - { icon: file, label: "Open" }
  - { icon: target, label: "Draw box" }
  - { icon: check, label: "Check" }
---

## What it does

Every short-video app puts its own things on top of your picture: the account name and caption along the bottom, the like, comment and share buttons down the right side, a bar across the top. If your title or subtitles sit under them, viewers cannot read them. This tool shows those covered areas as red strips on a 9:16 frame, lets you draw a box where your text goes, and tells you in plain words whether it is clear, and by how many pixels it is not.

Open a picture or a video to see it behind the overlay (it is only shown here, never uploaded), or skip the file and just test where a box would land. To fix a video's shape first, use [[crop-video]]; to check a finished file against each app's limits, use [[upload-checker]] or [[video-info]].

## How to use it

1. Pick the app. Its numbers load: how much of the top, bottom, left and right the app covers, in percent of the frame.
2. Optionally open your picture or video, and choose whether it fills the frame (cropped, like the apps do) or shows whole with bars.
3. Drag on the frame to draw a box around your text. The box turns green when it is clear and red when it is not, and the list says which edge is the problem.
4. Press **Move my text inside** to see the nearest safe place for the box, then place your text there in your editor.
5. Tick **Show the app's buttons and caption** to see mock-ups of the real controls on top of the picture.

## What each setting does

- **App**: loads that app's starting numbers. Changing it keeps your box.
- **Picture in the frame**: *Fill* crops the picture to 9:16 as the apps do; *Whole picture* shows all of it with bars.
- **Edit the numbers**: top, bottom, left and right are percents of the frame height or width. Apps change their layout, so if you learn a new figure, type it in. *Back to the starting numbers* undoes it.
- **Show the app's buttons and caption**: draws a mock button column and caption lines so you can see what they hide.

## Worked example

On Instagram Reels the bottom 35% of a 1080 × 1920 frame is covered, which is 672 px. A subtitle box drawn from 80% to 90% of the height reaches 25% into that area: 480 px too low. The tool says so, and **Move my text inside** lifts it until its bottom edge is at 65% (1248 px from the top).

## FAQs

**Are these numbers official?** They follow what Meta, TikTok and YouTube publish for creators, checked 2026-12-19, but the official pages could not be opened from here to confirm every figure, and the apps change their layout from time to time. Check the official source before you rely on an edge case; every number can be edited.

**Is my video uploaded?** No. The file is shown by your browser on this device only. Nothing is encoded or sent anywhere.

**Why is the right side wider on TikTok?** The button column (like, comment, share) sits there, so the tool keeps a wider strip clear.

**Does it change my video?** No. It only shows a preview and a check. To change the shape use the crop tool, then add your text in your editor.
