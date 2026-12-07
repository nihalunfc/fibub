---
title: "What is a HEIC file? Why iPhones use it and when you need a JPG instead"
seoTitle: "What is a HEIC file, and when do you need a JPG?"
summary: "What HEIC and HEIF are, why iPhones save photos that way, why some sites and PCs refuse them, and what changes when you turn one into a JPG or PNG."
tools: [heic-to-jpg, image-resizer, metadata-cleaner, bulk-image-resizer]
updated: 2026-12-05
sources:
  - "HEIF (High Efficiency Image File Format) is ISO/IEC 23008-12; HEIC is HEIF holding pictures coded with HEVC (ISO/IEC 23008-2, also ITU-T H.265). Files start with an ISO base media 'ftyp' box naming brands such as heic, heix or mif1. Apple made HEIF/HEVC the default camera format with iOS 11 in 2017."
  - "JPEG is ISO/IEC 10918-1 (lossy); PNG is ISO/IEC 15948 (lossless). A browser canvas holds 4 bytes (red, green, blue, alpha) per pixel."
---

You email a photo from an iPhone to a Windows laptop, or try to upload it to a job portal or a print shop, and it is rejected: "file type not supported". The file ends in .HEIC. This guide explains what that format is, why phones use it, why so many places still do not accept it, and what happens to the picture when you change it to JPG or PNG. The HEIC to JPG tool does the change on your own device, many photos at a time, with nothing uploaded. Afterwards, make the pictures smaller for email or a form with the [[image-resizer]] (or the [[bulk-image-resizer]] for a whole batch), and strip hidden details from anything you share publicly with the [[metadata-cleaner]].

## What it is

**HEIF** (High Efficiency Image File Format) is a container for pictures, standardised as ISO/IEC 23008-12. **HEIC** is the common case where the pictures inside are compressed with **HEVC** (H.265), the same method many phones use for video. Apple made it the default camera format with iOS 11 in 2017, and some Android phones offer it too.

Its selling point is size: HEVC packs a photo into fewer bytes than JPEG at similar visible quality, so a phone holds more pictures. A HEIC file can also carry extras, such as several images (Live Photos, bursts), depth maps and wide colour.

The catch is support. JPEG has been readable everywhere for decades. HEVC decoding is newer and in some places needs a paid codec, so many browsers, Windows apps, web forms and printers still cannot open HEIC. Safari can; most other browsers cannot on their own.

Converting means **decoding** the HEIC into plain pixels and **encoding** those pixels again:

- **JPG** (JPEG) is lossy: it throws away fine detail the eye barely sees, controlled by a quality setting. It opens everywhere.
- **PNG** is lossless: every pixel is kept exactly, but files are much bigger for photos.

## How to use it

1. Choose your HEIC photos or drop them on the box; you can add more later.
2. Pick JPG or PNG under "Save as". For JPG, set the quality slider (40 to 100; 90 is the default).
3. The first photo waits while the decoder loads, then each row turns to "Done" with its size in pixels and the file size before and after.
4. Download single photos from their rows, or press **Download all (ZIP)**.
5. To start again, press **Clear list**. Changing the format or quality reconverts the list.

## A worked example

Maya has 25 iPhone photos for a rental application, all 4032 × 3024 pixels, and the portal accepts only JPG.

- Each photo has 4032 × 3024 = **12,192,768 pixels** (about 12.2 megapixels). Decoded, the browser holds 4 bytes per pixel, so each picture briefly takes **48,771,072 bytes**, about **46.5 MB** of memory. That is why the tool converts one photo after another instead of all at once, and why it refuses pictures over 120 megapixels (about 9.8 times this size).
- The new files keep the same 4032 × 3024 size and the same names with a new ending: IMG_2041.HEIC becomes **IMG_2041.jpg**.
- Two of her photos came from different folders and are both called IMG_2041. In the ZIP the second becomes **IMG_2041-2.jpg**. Names are compared without case, because Windows and macOS treat IMG_2041.jpg and img_2041.jpg as the same file.
- The converted pictures are drawn fresh, so they do not carry the original's GPS location or camera details.

## Checked with the tools

We ran the tool's own helpers (`src/lib/image/batch.ts`) with Node on the 64 × 48 HEIC test photo used by fibub's checks: `looksHeic()` found the ftyp box with the heic and mif1 brands and said yes, and the same libheif decoder the page loads gave 64 × 48 pixels with a red background (255, 0, 2) and a blue square (0, 0, 255). `uniqueNames()` turned IMG_2041.jpg, IMG_2042.jpg, img_2041.jpg, IMG_2041.jpg into IMG_2041.jpg, IMG_2042.jpg, img_2041-2.jpg, IMG_2041-3.jpg, and `fmtSize()` showed 48,771,072 bytes as 46.5 MB.

## Where it is used

- **Job, visa and rental portals.** Many upload forms accept only JPG or PNG.
- **Printing.** Photo kiosks and online print shops often want JPG.
- **Windows PCs and older software.** Photo editors and office apps that lack the HEVC codec.
- **Websites and blogs.** Most content systems expect JPG, PNG or WebP.
- **Sharing with family.** A JPG opens on any phone, tablet or TV without extra apps.

## Common mistakes

- **Renaming .HEIC to .jpg.** The bytes stay HEIC; programs still cannot read it. It has to be converted.
- **Choosing PNG for photos to "keep quality".** PNG is several times bigger, and at quality 90 a JPG looks the same to most eyes.
- **Converting over and over.** Each JPG save loses a little detail. Convert once from the original.
- **Expecting Live Photo motion.** Only the main still picture is converted.
- **Deleting the originals.** Keep the HEIC files; they are smaller and hold extras the JPG does not.

## Questions people ask

**Can I stop my iPhone saving HEIC?** Yes: in the camera's format settings, the "Most Compatible" option saves JPG. Files get bigger.

**Does converting make the photo worse?** At high JPG quality the change is very hard to see, but JPG is lossy, so a little detail is lost.

**Why is the converted file sometimes bigger?** HEVC compresses better than JPEG, so the same picture often needs more bytes as a JPG.
