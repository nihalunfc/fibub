---
name: EXIF viewer
num: 3708
shelf: documents
code: T1578
section: images-scans
title: "EXIF viewer: see the camera, date and GPS location in a photo"
summary: "Open a photo to see the camera, lens, shutter speed, aperture, ISO, date and any GPS location hidden inside it. Read on your device and never uploaded."
status: live
ads: false
order: 3708
icon: camera
works: offline
updated: 2026-12-08
related: [metadata-cleaner, blur-faces, image-resizer]
sources:
  - "EXIF standard CIPA DC-008 (Exif 2.32) and TIFF 6.0 structure (checked 2026-12-07). Adobe XMP specification (checked 2026-12-07)."
flow:
  - { icon: image, label: "Open photo" }
  - { icon: camera, label: "Read details" }
  - { icon: eye, label: "Check place" }
  - { icon: copy, label: "Copy" }
---

## What it does

Most phone and camera photos carry a hidden block of details called EXIF. This tool reads it and shows it in plain words: the camera make and model, lens, shutter speed, aperture, ISO, focal length (and the 35 mm equivalent), when the photo was taken, the orientation and the software that last saved it. It reads JPG, HEIC, TIFF, PNG and WebP.

If the photo has a GPS position you see it as decimal coordinates and as degrees, minutes and seconds, ready to copy. No map is loaded, so nothing about the place is sent anywhere. A warning tells you when a location is present, because sharing the original file shares the place. To strip it, use the [[metadata-cleaner]]; to hide faces, [[blur-faces]]; to make a smaller copy to share, [[image-resizer]].

## How to use it

1. Tap **Choose a photo**.
2. Read the sections: File, Camera, Exposure, Date and time, Location and XMP.
3. Tap **Copy all details** to put everything on the clipboard.

## What each setting does

- **Shutter speed**: how long the sensor was exposed, such as 1/250 s.
- **Aperture**: the lens opening, such as f/2.8. A smaller number lets in more light.
- **ISO**: how sensitive the sensor was. Higher means brighter but grainier.
- **Focal length / 35 mm equivalent**: how much it zoomed, and what that would be on a full-frame camera.
- **Orientation**: how the camera was turned. Viewers use it to show the photo upright.
- **Location**: where the phone or camera was when it took the picture, if location was on.

## Worked example

A photo with latitude 40 degrees 26 minutes 46.08 seconds North and longitude 79 degrees 58 minutes 30 seconds West shows as 40.446133, -79.975000. The same values appear in degrees form.

## FAQs

**Why does my photo show no details?** Messaging apps, social sites and screenshots usually strip them. Original files from the camera keep them.

**Is my photo uploaded?** No. It is read in this page only.

**Does it show a map?** No, so that nothing leaves your device. Paste the coordinates into any map you trust.

**Can it edit or remove the details?** It only reads. Use the metadata cleaner to remove them.

**Do HEIC files work?** The tool scans the file for its EXIF block, so most do. The preview image may not show in browsers that cannot display HEIC.
