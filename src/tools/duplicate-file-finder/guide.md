---
name: Duplicate file finder
num: 3707
shelf: documents
code: T1577
section: convert-files
title: "Duplicate file finder: find identical files in a folder"
summary: "Pick a folder and find files with exactly the same content, even under different names. See how much space the copies waste and export the list. Nothing is uploaded."
status: live
ads: false
order: 3707
icon: search
works: offline
updated: 2026-12-08
related: [hash-checker, zip-maker, records-organiser]
sources:
  - "SHA-256 as defined in NIST FIPS 180-4 (checked 2026-12-07). Average hash idea from perceptual hashing of images (checked 2026-12-07)."
flow:
  - { icon: file, label: "Pick folder" }
  - { icon: search, label: "Compare" }
  - { icon: copy, label: "See copies" }
  - { icon: download, label: "Get list" }
---

## What it does

The duplicate file finder looks through a folder you pick and groups files that are exactly the same. It first compares sizes, because files of different sizes cannot match, and only then reads the files that share a size and works out a SHA-256 fingerprint for each. Two files with the same fingerprint have the same content, whatever they are called. Big files are read in pieces with a progress bar.

Each group shows every path and how much space the extra copies waste. A browser page is not allowed to delete files, so you use the list to find copies and delete them yourself. To check one file against a published fingerprint use [[hash-checker]]; to bundle what you keep, [[zip-maker]]; to sort the keepers, [[records-organiser]].

## How to use it

1. Tap **Pick a folder** (all sub-folders are included) or **Pick files**. You can add more than once.
2. Wait for the bar to finish. Results appear as groups.
3. Read the wasted space line, then tap **Download list as CSV** if you want the list in a spreadsheet.
4. Delete the extra copies in your own file manager.

## What each setting does

- **Exact mode** (always on): identical content, byte for byte. Empty files are ignored.
- **Similar photos**: tick it to also look for pictures that look alike, such as a resized or re-saved copy. Each picture is shrunk to 8 by 8 grey squares and compared with the others. This is approximate: it can miss some and can group pictures that are only alike.
- **How alike**: 0 allows almost no difference, 10 is loose. Start at 4.

## Worked example

You pick a folder with three copies of a 10 MB video, called trip.mp4, trip (1).mp4 and backup/trip.mp4. They are one group of three, with 20 MB wasted (two extra copies). The CSV has one row per file.

## FAQs

**Can it delete the duplicates?** No. Browsers do not let a page delete your files, so it lists them only.

**Is it safe to delete any copy?** If the content is exactly the same, yes, but keep one. Check that other programs do not point at a particular path.

**Is it slow on big folders?** Only files with the same size are read, so it is quicker than reading everything.

**Are my files uploaded?** No, nothing leaves your device.

**Why are two photos not flagged although they look the same?** Exact mode needs identical bytes. Use similar-photo mode for re-saved pictures.
