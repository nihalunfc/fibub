---
name: E-book reader
num: 3174
shelf: documents
code: T1155
section: read-dictate
title: "E-book reader: read EPUB files online, free and private"
summary: "Open an EPUB book from your device and read it in a clean page with a contents list, text size, light, dark or sepia themes and an optional saved place. Nothing is uploaded."
status: live
ads: false
order: 3174
icon: book
works: offline
updated: 2026-12-05
related: [read-aloud, word-counter, file-converter, compare-documents, ocr, dyslexia-friendly-reader]
sources:
  - "EPUB 3 and EPUB 2 books are read as described in the EPUB specifications of the W3C (the contents list comes from the book's nav document or its NCX file). The file is unzipped in your browser with fflate (MIT). Reading speed uses 238 words a minute (Brysbaert, 2019)."
flow:
  - { icon: file, label: "Open EPUB" }
  - { icon: book, label: "Read" }
  - { icon: sliders, label: "Adjust" }
---

## Read an EPUB in your browser

An EPUB is the common e-book file, used by most stores and libraries and by free sources such as Project Gutenberg. Choose one from your device and fibub unzips it, finds the chapters in reading order, and shows each one in a clean page with a contents list. Switch between light, dark and sepia, make the text bigger or smaller, and pick a serif or sans-serif font.

The book is opened in your browser only. It is never uploaded, and nothing is saved unless you tick the box to remember your place. For safety the page strips out scripts, styles, forms and anything that would load from the internet. Pictures that are inside the book are shown. Books with DRM (copy protection) cannot be opened, and fibub does not remove it. To hear a chapter read out, copy it into [[read-aloud]]; to count its words, use the [[word-counter]].

## How to use it

1. Choose an EPUB file, or drop it on the box.
2. Press **Contents** to jump to a chapter. Use **Previous** and **Next**, or the left and right arrow keys, to move between parts.
3. Change **A-**, **A+**, theme and font until it is comfortable.
4. Tick **Remember my place** if you want to carry on later on this device.

## What each setting does

- **A- and A+**: the text size, from 12 to 36 pixels.
- **Theme**: light is black on white, dark is light on near-black, sepia is a warm paper tone.
- **Font**: a book-style serif or a plain sans-serif.
- **Remember my place**: off by default. When ticked, the chapter, how far down you are, and your settings are stored in this browser only, with a Clear button. The book itself is not stored, so you open the file again next time and it jumps back.

## Worked example

A book with 12 parts and about 3,570 words in one of them shows "about 15 min", because 3,570 divided by 238 words a minute is 15. The line under the title shows this for the part you are on.

## FAQs

**Why will my book not open?** If it says copy protection, the book is locked to a store's app and cannot be read here. Otherwise the file may be damaged or not a real EPUB.

**Where do the page numbers go?** EPUBs reflow to the screen, so they have chapters and no fixed pages.

**Does it keep my book?** No. Close the page and it is gone.

**Can I read PDFs?** Use a PDF viewer for those. This reader is for EPUB files.
