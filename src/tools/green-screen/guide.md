---
name: Green screen
num: 4617
shelf: everyday
code: T2317
section: short-video
title: "Green screen video: remove a green background and replace it"
seoTitle: "Green screen video editor online (chroma key), free"
summary: "Remove the green or blue background from a video (chroma key) and put a photo, another video or a colour behind you, with soft edges and green-spill removal. Nothing is uploaded."
status: live
ads: false
order: 4617
icon: image
works: offline
updated: 2026-12-19
related: [background-remover, crop-video, add-audio-to-video]
sources:
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Drawing and effects are fibub's own. Nothing is uploaded."
  - "Chroma key in the YCbCr colour space (ITU-R BT.601 coefficients), fibub's own code."
flow:
  - { icon: file, label: "Open video" }
  - { icon: image, label: "Add backdrop" }
  - { icon: sliders, label: "Fine-tune" }
  - { icon: download, label: "Download" }
---

## What it does

A green screen lets you stand in front of anything: a news desk, a game, a city skyline, or the product you are reviewing. This tool removes the green (or blue) background from your video, a technique called chroma key, and puts a picture, another video or a plain colour behind you. It compares colours by their tint rather than their brightness, so creases and shadows on the screen still disappear, and it takes the green glow off hair and shoulders. Your browser does all of it on this device.

Shot without a green screen? Try the [[background-remover]] for photos. To put the result into a tall frame use [[vertical-video-maker]]; to add music, [[add-audio-to-video]].

## How to use it

1. Press **Open the green-screen video**. The screen colour is picked for you from the edges of the picture.
2. Add a **Background picture** or **Background video**, or choose a **Background colour**.
3. If green is left around you, raise **How much to remove**; if parts of you turn see-through, lower it. Use **Soft edge** for smooth hair.
4. Set the **Size of the person** and place, then **Make the video** and **Download**.

## What each setting does

- **Screen colour**: the colour that is removed. Change it if the guess is wrong, for example for a blue screen.
- **How much to remove**: how different a colour can be from the screen and still be removed.
- **Soft edge**: a gradual edge instead of a hard cut-out.
- **Remove green glow on edges**: pulls green reflected onto you back to neutral.
- **Size, Left or right, Up or down**: scale and place yourself on the new background.
- **Shape**: keep the video's shape or make it 9:16, 16:9 or square.

## Worked example

With the default settings, the screen colour (red 0, green 177, blue 64) and a darker shadowed green (30, 160, 60) are both fully removed, while a skin tone (224, 172, 140) and a white shirt are fully kept. The test opens a green clip with a skin-coloured box, checks that the guessed colour is green, the corners turn into the chosen red background, and the box stays.

## FAQs

**What makes a good green screen?** Even light on the screen, no shadows from you on it, and no green clothes.

**Can the background be a video?** Yes. A shorter background video loops.

**Is my video uploaded?** No. It never leaves your device.
