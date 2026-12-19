---
name: Blur faces and plates
num: 3158
shelf: documents
section: privacy-clean
code: T1139
title: "Blur faces and number plates in a photo, free and private"
summary: "Draw boxes over faces, number plates, names or addresses in a photo and blur, pixelate or black them out. The saved copy also loses its EXIF details. Nothing is uploaded."
seoTitle: "Blur faces and number plates in photos, free"
status: live
ads: false
order: 3158
icon: eye
works: offline
updated: 2026-12-05
related: [metadata-cleaner, redact-pdf, image-resizer, passport-photo, photo-watermark, portrait-blur, blur-faces-video]
flow:
  - { icon: image, label: "Add photo" }
  - { icon: target, label: "Draw boxes" }
  - { icon: eye, label: "Pick effect" }
  - { icon: download, label: "Save" }
---

## What it does

Before you post a photo, you may want to hide a face, a car number plate, a house number or a name on a letter. This tool lets you **draw a box** over each thing and then blur it, turn it into big squares (pixelate) or cover it with a solid black box. There is no face detection: you choose what to hide, so nothing is guessed and nothing is sent to a server.

The picture you save is drawn fresh from the screen, so it **does not keep the EXIF details** of the original, such as the GPS location, the date and the camera model. For other kinds of document, see [[redact-pdf]]; to remove the hidden details from a photo without changing anything else, the [[metadata-cleaner]]; and to shrink the result before sending it, the [[image-resizer]].

## How to use it

1. Choose a photo (large ones are scaled to 4096 pixels on the long side).
2. Drag over each face or plate to draw a box. Use **Remove last** or the cross on a box to take it away.
3. Pick **Blur**, **Pixelate** or **Black box** and set the strength.
4. Press **Download** as JPG or PNG.

## What each option does

- **Blur**: smooths the area. Good looking, but a weak blur on a small area can sometimes be read. Raise the strength until you cannot make out the detail.
- **Pixelate**: replaces the area with big squares of average colour. Bigger strength means bigger squares.
- **Black box**: replaces every pixel with black. It is the safest for text, plates and addresses, because nothing of the original is left.
- **Strength**: how strong the blur or squares are, from 1 to 100. It grows with the size of each box.

## Worked example

A photo is 4000 x 3000 pixels and a number plate takes up a box of 400 x 120 pixels. With strength 60 the blur radius is 1 + 0.6 x 0.25 x 120 = 19 pixels, and the pixelate square is 2 + 0.6 x 0.3 x 120 = about 24 pixels, so the plate is only about 17 squares wide and cannot be read. A black box always works.

## FAQs

**Is the blur reversible?** Not by undoing it in this tool, and once the file is saved the original detail is gone. Still, for anything sensitive use the black box.

**Does it remove my location?** Yes: the saved picture is a fresh copy with no EXIF. Check by running it through a metadata viewer if you need to be sure.

**Why do you not find faces for me?** That would need an AI model. Drawing the boxes yourself keeps this page small, private and fully offline.
