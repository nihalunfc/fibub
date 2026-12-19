---
name: GIF maker
num: 3580
shelf: everyday
code: T1480
section: images-icons
title: "GIF maker: turn several pictures into an animated GIF"
summary: "Add pictures, put them in order, set how long each shows, and download an animated GIF. Everything happens in your browser and nothing is uploaded."
status: live
ads: false
order: 3580
icon: image
works: offline
updated: 2026-12-07
related: [video-to-gif, collage-maker, image-resizer, animated-text, slideshow-maker]
sources:
  - "GIF89a file format (CompuServe, 1990) with LZW compression, written by fibub's own encoder; median-cut colour reduction (Heckbert, 1982) and Floyd-Steinberg dithering (Floyd and Steinberg, 1976). Viewers treat frame delays under 0.02 s as slower, so fibub never goes below 0.02 s (checked 2026-12-07)."
flow:
  - { icon: image, label: "Add" }
  - { icon: sliders, label: "Order, time" }
  - { icon: convert, label: "Make GIF" }
  - { icon: download, label: "Download" }
---

## What it does

This tool joins several pictures into one animated GIF, like a slideshow that loops on its own. Add pictures from a file picker, drag them onto the page or paste them, put them in order, choose how long each one shows, and download the GIF. Your browser does all the work, so nothing is uploaded and it keeps working offline once the page has loaded.

GIFs are large compared with video, so a few small frames work best. To turn a video into a GIF use the [[video-to-gif]], to arrange several photos on one page use the [[collage-maker]], and to shrink the pictures first use the [[image-resizer]].

## How to use it

1. Add pictures. You can choose several at once, drop them on the box or paste with Ctrl+V (Cmd+V on a Mac).
2. Drag the frames, or use the arrow buttons, to change the order. Press the cross to remove one.
3. Choose the output width, the time per frame, how pictures fit, and the colours.
4. Press **Make the GIF**. The preview and file size appear. Press **Download the GIF** to save it.

## What each setting does

- **Output width**: the width of the GIF in pixels. The height follows the first picture's shape.
- **Time per frame**: how many seconds each picture shows. Tick **Use each frame's own time** to set a different time for each picture.
- **Picture inside the frame**: *Fit* shows the whole picture with bars if the shape differs, *Fill* crops the edges to cover the frame, *Stretch* squashes it.
- **Background colour**: the colour of the bars when you use Fit.
- **Plays**: how many times it plays. 0 means loop forever, 1 plays once.
- **Colours**: GIF allows at most 256 colours per frame. Fewer colours make a smaller file. *Best for each frame* chooses colours that suit each picture.
- **Dithering**: mixes dots of nearby colours so gradients look smoother, at the cost of a larger file.

## Worked example

Three pictures at 1 second each, played once through, make a GIF that lasts 3.00 seconds. At 400 pixels wide with 4:3 pictures the GIF is 400 × 300 pixels. Make it 200 pixels wide and the file gets roughly a quarter of the pixels, so it is much smaller.

## FAQs

**Why is my GIF so big?** GIF stores every frame as a picture. Lower the width, use fewer frames or choose fewer colours.

**Can I use animated GIFs as input?** The browser reads only the first frame of an animated picture.

**Why does a very short time look slower than I set?** Many viewers slow frames shorter than 0.02 seconds, so this tool will not go below that.

**Are my pictures uploaded?** No. They are read and combined on your device only.
