---
name: Notepad
num: 3561
shelf: documents
code: T1461
section: text-tools
title: "Online notepad: write plain-text notes in your browser"
summary: "A simple private notepad with several notes, a word count, find, and downloads as .txt or .md. Notes stay in this tab unless you choose to keep them on your device."
status: live
ads: false
order: 3561
icon: pencil
works: offline
updated: 2026-12-07
related: [word-counter, find-replace, markdown-to-pdf]
sources:
  - "Browser storage (localStorage) and the beforeunload event as described in the WHATWG HTML Standard and MDN Web Docs (checked 2026-12-07). Drawings and code are fibub's own."
flow:
  - { icon: pencil, label: "Write" }
  - { icon: search, label: "Find" }
  - { icon: download, label: "Download" }
---

## What it does

This is a plain-text notepad that runs in your browser. You can keep several notes in a list, see a live word and character count, search inside a note, open a .txt or .md file, and download any note as .txt or .md. There is no sign-up, no account and nothing is uploaded.

Privacy first: by default your notes live only in this tab. Close the tab and they are gone, so the page asks before you leave if there is text in it. If you want them next time, tick "Keep notes on this device". They are then saved in this browser on this device only. The Clear all notes button removes them. For longer counts and checks use [[word-counter]], to change words in bulk use [[find-replace]], and to turn Markdown notes into a document use [[markdown-to-pdf]].

## How to use it

1. Type in the big box. The first line becomes the note's title in the list.
2. Press New note to start another one. Tap a title in the list to switch.
3. Use Find to search the open note. Find next jumps to the next match.
4. Download .txt or .md to save a copy, or Open a file to bring one in.
5. Tick Keep notes on this device only if you want them back on your next visit.

## What each setting does

- **Keep notes on this device**: off by default. When on, notes are saved in this browser's local storage and never sent anywhere. Turning it off deletes the saved copy (your notes stay in the tab).
- **Clear all notes**: wipes every note, here and in storage.
- **Match case**: makes Find care about capital letters.
- **Download .md**: the same text with a .md name, for Markdown apps.

## Worked example

Type "Hello big world" on the first line and "second line" on the second. The counter shows 5 words, 27 characters (23 without spaces) and 2 lines. Search "big" and it shows "Match 1 of 1". Download .txt gives a file called hello-big-world.txt.

## FAQs

**Are my notes safe?** They never leave your device. If you keep them on the device, anyone who uses this browser profile could open the page and read them, so do not keep secrets on a shared computer.

**Why did the page ask before closing?** Without Keep notes on, closing the tab loses your text. Download it first or tick the box.

**Do notes sync between my phone and computer?** No. Download a file and open it on the other device.

**Is there a size limit?** Browser storage allows a few megabytes in total, which is plenty of text.
