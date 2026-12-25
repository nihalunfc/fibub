---
name: Thumbnail preview
num: 4639
shelf: everyday
code: T2339
section: creator-images
title: "Thumbnail preview: see your YouTube thumbnail at real sizes, free"
summary: "See a YouTube thumbnail on a mock home page, search list and phone list, in light and dark, and compare up to three versions. Nothing is uploaded."
status: live
ads: false
order: 4639
icon: sliders
works: offline
updated: 2026-12-19
related: [social-image-resizer, image-resizer, photo-editor, collage-maker, thumbnail-maker, best-frame-picker]
sources:
  - "Thumbnail limits (1280 x 720, 16:9, at least 640 px wide, under 2 MB, JPG, GIF or PNG) follow YouTube Help, Add video thumbnails. The official page could not be opened when this tool was built (2026-12-19), so the numbers were not re-checked that day: check the official source. The mock layouts and displayed widths are approximations drawn by fibub, not YouTube's own and not affiliated with YouTube."
flow:
  - { icon: image, label: "Add versions" }
  - { icon: eye, label: "See sizes" }
  - { icon: check, label: "Check" }
  - { icon: pointer, label: "Pick best" }
---

## What it does

A thumbnail that looks great at 1280 x 720 on your editor can be unreadable when YouTube shows it as a small square on a phone. Thumbnail preview puts your picture into mock YouTube places at the sizes people really see: the home page on a computer and on a phone, search results, the "up next" sidebar and a phone list. You can load up to three versions and compare them side by side, in light or dark mode, with a title, channel name and length you type yourself.

It also checks your file against the usual rules for thumbnails (16:9, at least 640 pixels wide, under 2 MB, JPG, PNG or GIF) and can show the red area where the time badge covers the corner. A squint test blurs the pictures so you can see whether the idea still reads. Nothing is uploaded and the mock is only drawn on your screen; it is not YouTube and is not affiliated with it. To make a thumbnail in the right size use the [[social-image-resizer]], to add text or touch up use the [[photo-editor]], and to shape a set of pictures use the [[collage-maker]].

## How to use it

1. Choose a thumbnail for **Version A**. Add B and C if you are choosing between versions. **Try three sample thumbnails** shows how it works.
2. Type your real **title**, **channel name** and **length**: long titles are cut after two lines, as on YouTube.
3. Look at every place. Your face, your words and your main object should still be clear at the smallest size.
4. Turn on **Show what the time badge covers** to see the corner that the video length hides, and **Squint test** to blur the pictures.
5. Switch **Dark mode** on to check the picture against a dark page.
6. Open **Sizes used** if what you see on YouTube is different: change the widths and the previews follow.

## What each setting does

- **Dark mode**: draws the mock pages in YouTube's dark colours.
- **Show what the time badge covers**: a red dashed box over the bottom-right corner, about 14% of the width and 12% of the height.
- **Squint test**: blurs and greys the picture. If you cannot tell what it shows, simplify it.
- **Sizes used**: the width, in CSS pixels, at which each place is drawn.

## Worked example

A 1280 x 720 thumbnail shown in the up-next sidebar at 168 pixels wide is drawn at 168 x 95 pixels (1280 / 168 = 7.6 times smaller). For text to stay at least 9 pixels tall there, it must be at least 69 pixels tall in the original. At the home page width of 360 pixels the same picture is 360 x 203 and the time badge covers about 1.6% of it.

## FAQs

**Are these the exact sizes YouTube uses?** No. YouTube changes its layout and sizes depend on your screen, so the widths are typical values you can edit. Check what you see on the real site.

**What are the thumbnail rules?** The usual guidance is 1280 x 720 (16:9), at least 640 pixels wide, under 2 MB, as JPG, GIF or PNG. YouTube changes these now and then, so check the official source (YouTube Help, "Add video thumbnails").

**Are my pictures sent anywhere?** No. They are shown from your own device and work offline once the page has loaded.

**Does it work for Shorts or Instagram?** This tool is built for YouTube's 16:9 thumbnails. Square and vertical pictures will be cropped in the mock.
