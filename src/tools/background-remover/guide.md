---
name: Background remover
num: 3155
shelf: everyday
code: T1136
section: images-icons
title: "Background remover: take a plain background off a photo, free"
summary: "Remove a plain or nearly plain background from a product photo, signature, logo or ID-style photo, then save it see-through or on white or a colour. Runs on your device with no AI model."
seoTitle: "Background remover for plain backgrounds, free and private"
status: live
ads: false
order: 3155
icon: image
works: offline
updated: 2026-12-05
related: [image-resizer, signature-maker, passport-photo, photo-watermark, collage-maker, green-screen, object-eraser, ai-background-remover]
flow:
  - { icon: image, label: "Add photo" }
  - { icon: sliders, label: "Tolerance" }
  - { icon: pencil, label: "Touch up" }
  - { icon: download, label: "Save PNG" }
---

## What it does

This tool removes a **plain background** from a picture. It looks at the colour around the edges of the photo, then clears every connected area that is close to that colour, starting from the edges and stopping where the subject begins. There is no AI model and nothing is downloaded or uploaded: it is a simple, honest colour method that runs on your device.

That means it **works best on plain backgrounds**: product photos on white or grey, signatures on paper, logos, scanned stamps and ID-style photos taken against a wall. It will not cut a person out of a busy street, and it can struggle when the subject has the same colour as the background. You can fix mistakes by hand with the keep and erase brushes. When you are happy, save the result as a see-through PNG or on white or any colour. For passport and visa sizes see the [[passport-photo]] tool, and to change the size afterwards use the [[image-resizer]]; to turn a signature photo into a clean signature, try the [[signature-maker]].

## How to use it

1. Choose a photo.
2. Move **Tolerance** up until the background clears but the subject stays. Low removes only colours very close to the edge colour; high removes more.
3. Raise **Soft edge** a little to smooth the cut.
4. Use the **Keep** brush to paint back anything removed by mistake, and the **Erase** brush to remove leftovers.
5. Pick what goes behind the subject: see-through, white or a colour, then **Download PNG**.

## What each option does

- **Background colour**: found from the edges by itself. Tap **Pick colour** and then the photo to choose a different one, such as a shadowed corner.
- **Tolerance**: how different from the background colour a pixel can be and still be removed.
- **Soft edge**: blurs the cut edge by a few pixels so it does not look jagged.
- **Keep and Erase brushes**: your marks win over the automatic result. **Clear marks** removes them.
- Large photos are scaled down to 2400 pixels on the long side to stay fast.

## Worked example

A photo of a mug on a white table: the edge colour is white (255, 255, 255). At tolerance 20 every pixel within about 88 colour steps of white that touches the edge is removed, which takes the table and a faint shadow edge. Raise the tolerance to 35 to take more of the shadow; if the white of the mug starts to vanish, lower it and paint the mug back with Keep.

## FAQs

**Why did part of my subject disappear?** If it is almost the same colour as the background and touches it, the fill leaks in. Lower the tolerance and use Keep.

**Why is there a halo of colour?** Raise Soft edge, or raise tolerance slightly so the edge pixels go too.

**Is my photo uploaded?** No. It is never sent anywhere and nothing is stored.
