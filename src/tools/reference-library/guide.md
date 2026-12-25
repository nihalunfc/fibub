---
name: Reference library
num: 3414
shelf: science
code: T1354
section: writing-and-publishing
title: "Reference library: a free Zotero-style reference manager in your browser"
summary: "Import .bib, .ris or CSL-JSON, add references by hand, tag them, sort them into collections, add notes, find duplicates and export BibTeX, RIS, CSL-JSON or a formatted list in APA 7, Vancouver, IEEE, Harvard or Chicago. Kept only if you choose, on this device."
status: live
ads: false
order: 3415
icon: book
works: offline
updated: 2026-12-07
related: [bibtex-cleaner, citation-generator, reference-list-checker, manuscript-annotator, review-screening]
sources:
  - "BibTeX, RIS and CSL-JSON are read and written with the same parsers as fibub's BibTeX cleaner. The formats are public: BibTeX (Patashnik), RIS (Research Information Systems) and CSL-JSON (citationstyles.org)."
  - "The reference styles (APA 7, IEEE, Harvard, Chicago author-date, Vancouver) are written by fibub from the published style rules for the common source types. They are not the official style files: check against your journal's instructions."
flow:
  - { icon: file, label: "Import" }
  - { icon: star, label: "Organise" }
  - { icon: search, label: "Find" }
  - { icon: download, label: "Export" }
---

## What it does

A small reference manager that lives in one web page. Import the references you already have, tag them, put them in collections, keep notes and mark what you have read, then export a bibliography in the format your word processor or journal wants. There are no accounts and no online look-ups: nothing is fetched and nothing is sent, so it works offline once the page has loaded.

Your library is held in the tab. If you tick **Keep my library in this browser** it is also saved in this browser's own storage (IndexedDB) on this device only; the box starts unticked, and untick it or press Clear to remove it. You can always download a backup file and bring it back later. For tidying a single .bib file use the [[bibtex-cleaner]], to build one reference from scratch use the [[citation-generator]], and to check a finished list use the [[reference-list-checker]].

## How to use it

1. Press **Import** and choose one or more .bib, .ris or .json (CSL-JSON, or this tool's own backup) files, or paste text. The format is detected for you.
2. Search, filter by collection, tag or status (unread, read, starred) and sort by author, year, title or date added. Search words must all match; narrow with `tag:`, `coll:`, `year:`, `author:`, `journal:` or `doi:`.
3. Tick references, then add them to a collection, tag them or mark them read. Open **Edit** to change any detail or write notes.
4. Press **Find duplicates** to see references with the same DOI, the same title or a very close title (same first author, year within one) and merge them.
5. Choose the references to export (selected, shown or all), the format and the style, then copy or download.

## What each setting does

- **Keep my library in this browser**: off by default. Backups (.json) keep tags, collections, notes, read and starred marks.
- **Export formats**: BibTeX and RIS and CSL-JSON carry your tags as keywords; your private notes are left out. The formatted list is plain text, or a web page that keeps italics.
- **Styles**: APA 7, Harvard and Chicago author-date are sorted by author; IEEE and Vancouver are numbered in the order shown.

## Worked example

Import this made-up pair: an article (Okafor and Lindqvist, 2020, volume 12(3), pages 123--130) and a book (Doe, 2015). Vancouver gives "Okafor N, Lindqvist S. Tidal heating in small moons. Journal of Example Planetary Science. 2020;12(3):123-30. doi:10.5555/example.0001", with the end page shortened as that style asks. Import the same file twice and Find duplicates reports two groups with the same DOI or title.

## FAQs

**Where is my library stored?** In the page while it is open, and, only if you tick the box, in this browser on this device. Clearing browser data removes it, so download a backup now and then.

**Can it look up a DOI or a title online?** No: that would send data to another site. Import a file from your reference manager or the publisher instead.

**Will it replace Zotero or Mendeley?** For everyday collecting, tagging and exporting, yes. It has no browser connector, PDF storage or word-processor plug-in.
