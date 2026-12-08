---
name: ZIP maker
num: 3705
shelf: documents
code: T1575
section: convert-files
title: "ZIP maker: make a ZIP file online from files and folders"
summary: "Put files and whole folders into one ZIP, choose how much to compress, and download it. You can also open a ZIP, see what is inside and save single files. Nothing is uploaded."
status: live
ads: false
order: 3705
icon: zip
works: offline
updated: 2026-12-08
related: [zip-checker, compress-file, batch-file-renamer]
sources:
  - "ZIP file format (PKWARE APPNOTE.TXT, checked 2026-12-07). Compression with the open-source fflate library."
flow:
  - { icon: file, label: "Add files" }
  - { icon: sliders, label: "Pick level" }
  - { icon: zip, label: "Make ZIP" }
  - { icon: download, label: "Save" }
---

## What it does

The ZIP maker bundles many files into a single ZIP file that is easier to email, upload or keep. You can add single files, a whole folder (its sub-folders and names are kept) or drop things onto the box. Each file is read in small pieces, so large sets do not fill your memory the way a one-shot tool would.

It also works the other way round: open any ZIP, see the file names and sizes, and save one file or all of them. Everything happens in your browser, so private documents never leave your device. Once the ZIP is made, [[zip-checker]] can show how well it is packed, [[compress-file]] can shrink single files, and [[batch-file-renamer|the batch file renamer]] can tidy names first.

## How to use it

1. Tap **Add files** or **Add a folder**, or drop files and folders on the dashed box.
2. Check the list. Tap **Remove** next to anything you do not want. Two files with the same path get a number so none is lost.
3. Choose a compression level and a file name.
4. Tap **Make ZIP and download**. The result line shows the final size and how much smaller it is.
5. To unpack, tap **Open a ZIP**, then **Save** next to a file, or **Save all files**.

## What each setting does

- **Normal**: a good balance of speed and size. Use this unless you have a reason not to.
- **Fast**: quicker, with a slightly bigger file.
- **Best**: smaller files, takes longer on big sets.
- **None (store only)**: no compression, just packing. Quickest, and right for photos, videos and PDFs, which are already compressed.
- **Save all files** writes into a folder you choose where your browser allows it (Chrome and Edge). Elsewhere it downloads the files one by one, without their folders.

## Worked example

You have a folder with a 4 MB text report, a 2 MB spreadsheet and a 3 MB photo, 9 MB in all. At Normal the text and spreadsheet shrink a lot while the photo barely changes, so the ZIP might be about 4 MB, around 55% smaller. The exact figure depends on your files; the result line shows it.

## FAQs

**Can I put a password on the ZIP?** No. ZIP passwords are weak and not supported here. To lock a file properly, use the file encryption tool.

**Is there a size limit?** The ZIP format used here goes up to about 4 GB in total. Very large sets also depend on your browser and free memory.

**Will the ZIP open on Windows, Mac and phones?** Yes, it is a standard ZIP.

**Why did my ZIP barely get smaller?** Photos, videos, music and PDFs are already compressed. Text, code and spreadsheets shrink most.

**Are my files uploaded?** No. The page works offline once it has loaded.
