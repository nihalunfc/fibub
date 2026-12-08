---
name: Batch file renamer
num: 3706
shelf: documents
code: T1576
section: convert-files
title: "Batch file renamer: rename many files at once online"
summary: "Rename hundreds of files with find and replace, prefixes, numbering, case changes and dates. See every new name before you save, then download renamed copies."
status: live
ads: false
order: 3706
icon: pencil
works: offline
updated: 2026-12-08
related: [zip-maker, bulk-image-resizer, records-organiser]
sources:
  - "File name rules for Windows (Microsoft Learn, naming files, checked 2026-12-07). Photo date from the EXIF DateTimeOriginal tag (CIPA DC-008, checked 2026-12-07)."
flow:
  - { icon: file, label: "Add files" }
  - { icon: pencil, label: "Add rules" }
  - { icon: eye, label: "Preview" }
  - { icon: download, label: "Save" }
---

## What it does

Pick many files, add a few rules, and watch the new names appear in a table. Rules run top to bottom, so you can first replace text, then add a number, then change the case. Names that would clash are marked in red and saving is blocked until none do.

Your originals are never touched. You get renamed copies, either as a ZIP or, in Chrome and Edge, saved straight into a folder you choose. Nothing is uploaded. For wrapping up or sorting the results, try [[zip-maker]], resize pictures first with [[bulk-image-resizer]], or file them with [[records-organiser]].

## How to use it

1. Tap **Add files** or **Add a folder**.
2. Under Rules, choose a rule type and tap **Add rule**. Add as many as you like. Use Up and Down to change the order.
3. Read the preview. Fix any red clash.
4. Tap **Download renamed copies as ZIP**, or **Save renamed copies into a folder** if you see it.

## What each setting does

- **Find and replace**: swaps text in the name. Tick regular expression for patterns such as digits (\d+). Tick ignore capitals to match any case.
- **Add text at the start / end**: a prefix or suffix before the extension.
- **Numbering**: start, step and digits. Start 5, step 5, digits 3 gives 005, 010, 015. Numbers follow the order the files were added.
- **Change case**: lowercase, UPPERCASE, Title Case or Sentence case.
- **Add a date**: from the file's modified date, or the date a photo was taken (read from the photo's own details, falling back to the modified date). Format uses YYYY, MM, DD, HH, mm, ss.
- **Keep the extension**: on by default, so .jpg stays .jpg.

## Worked example

Files IMG_001.JPG and IMG_002.JPG. Rule 1: replace "IMG_" with "Holiday ". Rule 2: numbering, start 1, step 1, 3 digits, at the end, separator "_". Results: Holiday 001_001.JPG and Holiday 002_002.JPG. Remove rule 1's text to simply get IMG_001_001.JPG, and so on.

## FAQs

**Does it rename my original files?** No. Browsers do not let a web page rename files in place, so it makes renamed copies.

**What happens to folders?** If you add a folder, each file keeps its folder in the ZIP or the save folder. Only the file name changes.

**Why is a name flagged in red?** Two files would end up with the same name (capital letters do not count as different). Add numbering or change a rule.

**Which characters are replaced?** The ones Windows does not allow in names (`\ / : * ? " < > |`) become an underscore.

**Does it work offline?** Yes, once the page has loaded.
