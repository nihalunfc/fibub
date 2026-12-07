---
name: File type detector
num: 3517
shelf: everyday
code: T1417
section: encode-decode
title: "File Type: check what a file really is, free file type checker"
summary: "Pick a file and see what it really is from its first bytes, whether its extension fits, a hex dump of the start and its entropy. The file never leaves your device."
status: live
ads: false
order: 3517
icon: sliders
works: offline
updated: 2026-12-07
related: [zip-checker, hash-checker, base64-converter]
sources:
  - "File signatures (magic numbers) from public format references and the format specifications for PDF, PNG, ZIP (PKWARE APPNOTE), ISO base media and others (checked 2026-12-07). Check the official source for any single format."
flow:
  - { icon: file, label: "Pick file" }
  - { icon: search, label: "Read bytes" }
  - { icon: check, label: "Type" }
---

## What it does

A file's name can say .pdf while the inside is something else. This tool reads the first bytes of the file you pick, matches them against known signatures (called magic numbers), and tells you what the file really is. It checks whether the extension fits, shows a hex dump of the first 64 bytes, and measures the entropy of the first 1 MB, which shows how random the bytes look.

The file never leaves your device. It knows PDF, PNG, JPEG, GIF, WebP, ZIP and the formats built on it (DOCX, XLSX, PPTX, EPUB, ODT), GZIP, 7-Zip, RAR, MP3, MP4 and MOV, WAV, Ogg, FLAC, Windows and Linux programs, SQLite, HEIC, TIFF, BMP, ICO, WebAssembly and plain text. To list what is inside an archive, open [[zip-checker]]; to fingerprint a file, use [[hash-checker]]; to turn bytes into text and back, see [[base64-converter]].

## How to use it

1. Press the file box and pick a file.
2. Read the type at the top and the extension message under it.
3. Look at the hex dump if you want to see the signature yourself.
4. Check the entropy meter. Very high values mean compressed or encrypted data.

## What each setting does

There are no settings. The parts of the result mean:

- **Type**: found from the signature. "Looks like" means the signature is weak, as with plain text.
- **Extension check**: a warning if the name's ending does not fit the content.
- **Hex dump**: position, 16 bytes in hex, and the same bytes as text.
- **Entropy**: 0 to 8 bits per byte. Text is usually 4 to 5. Zip, JPEG and MP4 files are near 8.
- **ZIP inner names**: for ZIP files, the list of names inside tells a Word file from an Excel file or an EPUB.

## Worked example

A file called `photo.jpg` that starts with the bytes `25 50 44 46 2d` ("%PDF-") is a PDF. The tool reports PDF document and warns that .jpg does not fit. A real JPEG starts with `ff d8 ff`.

## FAQs

**Does a matching signature mean the file is safe?** No. It only shows what the file starts like. A program or document can still carry harmful content.

**Why does a DOCX show as a ZIP sometimes?** DOCX files are ZIP files with Word parts inside. If the inside names cannot be read, it shows as a plain ZIP.

**Why can it not tell my text file's kind?** Text has no signature. A CSV, a log and a script all look like plain text.

**Is the file uploaded?** No. It is read in your browser, and only the first megabyte is looked at.
