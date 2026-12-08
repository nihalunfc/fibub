---
name: Lab notebook
num: 3415
shelf: science
code: T1355
section: lab-management
title: "Lab notebook: a free electronic lab notebook with signed, locked entries"
summary: "Keep projects with dated entries: aim, method, observations in Markdown with tables, and pictures. Sign an entry to lock it with a SHA-256 hash chain so later changes show. Add amendments, search, and export a PDF with hashes, a Markdown ZIP or a JSON backup."
status: live
ads: false
order: 3416
icon: book
works: offline
updated: 2026-12-07
related: [protocol-timer, lab-report-template, data-management-plan, reagent-inventory, instrument-logbook]
sources:
  - "Hashes use SHA-256 (FIPS 180-4) through the browser's own Web Crypto. A hash chain (each entry's fingerprint includes the previous one) is a standard way to make later changes visible."
  - "Good practice for keeping notebooks (dated entries, no overwriting, corrections as new entries) follows the general guidance in research-integrity guidelines; your institution's rules decide what counts as an official record."
flow:
  - { icon: pencil, label: "Write" }
  - { icon: lock, label: "Sign" }
  - { icon: search, label: "Search" }
  - { icon: download, label: "Export" }
---

## What it does

A paper notebook can't be searched and an ordinary document can be quietly edited. This electronic lab notebook keeps projects with dated entries (title, aim, method and observations in Markdown, with tables, lists and pictures) and lets you sign each one. Signing locks the entry and gives it a SHA-256 fingerprint of its text, pictures, name and time, plus the fingerprint of the entry before it. If a signed entry is changed afterwards, the check fails and the entry is flagged. To correct one, you add an amendment: a new entry that points to the old one.

The chain makes changes visible; it does not make them impossible, and the time comes from this device's clock. For a record that must stand up as evidence, keep the chain head (the last hash) somewhere you cannot edit and follow your institution's rules. It pairs with the [[protocol-timer]] for timed steps, the [[lab-report-template]] for write-ups and the [[data-management-plan]] for where files go.

Everything stays on your device. The notebook lives in the page; if you tick **Keep my notebook in this browser** it is also saved in this browser's own storage (IndexedDB), on this device only. The box starts unticked, and Clear removes it.

## How to use it

1. Add a project, then press **New entry**. Write the aim, method and observations; Markdown tables look like `| Sample | Result |` with a `|---|---|` line under the header.
2. Add pictures if you want. They are shrunk on your device and kept with the entry.
3. Press **Save draft** to come back later, or type your name and press **Sign and lock** (twice, to confirm).
4. Use **Add amendment** on any signed entry to correct or add to it. Search all entries by words or `tag:name`.
5. **Check the chain** whenever you like, then export a printable **PDF** (with every hash), a **Markdown ZIP** (one file per entry, with pictures) or a **JSON backup**. Import a backup to restore or combine notebooks.

## What each setting does

- **Image width**: how large pictures are kept (800, 1,200 or 1,600 px wide).
- **All projects**: searches across every project instead of the selected one.
- **Delete draft**: only unsigned drafts can be deleted; signed entries stay so the chain stays whole.

## Worked example

Write entry 1 "Buffer pH check", sign it as "A. Rahman": it gets chain number 1 and a 64-character hash, with 64 zeros as its "previous" value. Write entry 2 and sign it: its previous value is entry 1's hash. Change one word of entry 1 in a backup file and import it into a fresh notebook, and **Check the chain** reports that entry 1 "no longer matches its fingerprint".

## FAQs

**Can I edit a signed entry?** No. Add an amendment. That is the point: the original stays as written.

**Is this legally a lab notebook?** It follows good practice, but whether it counts as an official record is up to your institution or funder. Ask them, and keep external copies of the chain head.

**Can I lose everything?** If you do not tick the keep box, closing the tab loses it, and the page asks first. If you do, clearing browser data loses it. Download backups.
