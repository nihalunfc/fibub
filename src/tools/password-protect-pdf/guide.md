---
name: Protect PDF
num: 3165
shelf: documents
code: T1146
section: pdf-edit
title: "Password protect a PDF: lock it so it needs a password to open, free"
summary: "Add a password to a PDF so only people who know it can open it, and optionally limit printing and copying. Strong AES-256 locking, done on your device. Nothing is uploaded."
seoTitle: "Password protect a PDF: lock it with AES-256, free"
status: live
ads: false
order: 3165
icon: lock
works: offline
updated: 2026-12-05
related: [watermark-pdf, redact-pdf, organise-pdf, compress-file]
sources:
  - "The lock follows the PDF Standard Security Handler, version 5 revision 6 (AES-256), in ISO 32000-2:2020, section 7.6 and algorithms 2.A, 2.B, 8, 9 and 10. Permission bit meanings are from table 22 of the same standard. Checked 2026-12-05 against the open-source PDF.js reader, which opens the result only with the password. Check the official source (ISO 32000-2) for the full text."
flow:
  - { icon: file, label: "Choose PDF" }
  - { icon: lock, label: "Password" }
  - { icon: sliders, label: "Limits" }
  - { icon: download, label: "Download" }
---

## What it does

Protect PDF puts a password on a PDF. Once locked, nobody can read the pages, the text or the pictures without typing the password first. The file is encrypted with AES-256, the strongest method the PDF standard has, and all of it happens on your device: the PDF and the password are never uploaded, stored or logged.

You can also set an owner password and switch off printing, copying text, editing, comments, form filling or page changes. Most PDF apps respect those limits. They are a polite request, though, not a vault, so rely on the open password when something is truly private. Take things out of a PDF for good first with [[redact-pdf]], or put the pages in order with [[organise-pdf]] before you lock it. fibub does not remove passwords from PDFs, so keep the password somewhere safe: there is no way to get it back.

## How to use it

1. Choose your PDF.
2. Type the password people will need to open the file. Tick "Show the passwords" to check what you typed.
3. Optional: open "Limits on printing and copying", type an owner password and untick what you do not want to allow.
4. Press **Lock the PDF and download**. The new file is named like the old one with "-locked" added.
5. Open the new file in any PDF reader. It asks for the password. Keep the original too.

## What each setting does

- **Password to open the file**: the reader asks for this before showing anything. Without it the pages stay scrambled.
- **Owner password**: lets someone change the limits later. If you leave it blank we use the open password for both.
- **Allow printing, copying, editing, comments, forms, pages**: each box is one permission bit stored in the file. Untick one to ask PDF apps not to allow it.
- **Show the passwords**: only changes what you see on screen.

## Worked example

You want to email a 2-page rental agreement and keep it from being printed or copied. Type the password "correct horse battery" (a longer phrase beats a short word), open the limits and untick printing and copying. The file stores the permission number -2584 (all allowed would be -4). Send the PDF in one message and tell your friend the password in another, by phone or chat. They type the password, read both pages, and their PDF app greys out Print and Copy.

## FAQs

**Can you open a PDF I forgot the password for?** No. The password is the key, and nothing is kept anywhere, so nobody can reset it. fibub never removes or guesses passwords.

**Is it really safe?** AES-256 with a long, unique password is far beyond what anyone can break by guessing. A short or common password is the weak part, so use 12 or more characters.

**Why will my old PDF app not open it?** AES-256 locking arrived with PDF 2.0. Current versions of Adobe Reader, Chrome, Edge, Firefox, macOS Preview and most phone apps open it. Very old software may not.

**Does the locked file look the same?** Yes. Only the bytes are scrambled; pages, fonts and pictures are unchanged. Shrink big files first with [[compress-file]].
