---
name: Contacts file tool
num: 3538
shelf: documents
code: T1438
section: records-files
title: "Contacts file tool: merge vCard (.vcf) files, find duplicates, CSV to vCard"
summary: "Open vCard (.vcf) contact files, list the contacts, merge files, find and merge duplicates, export a clean .vcf or a Google or Outlook CSV, or turn a CSV into vCard. Nothing is uploaded."
status: live
ads: false
order: 3538
icon: resume
works: offline
updated: 2026-12-07
related: [mail-merge, business-card-maker, text-cleaner]
sources:
  - "vCard 3.0 (RFC 2426) and 4.0 (RFC 6350), and the older vCard 2.1 layout with quoted-printable text (rfc-editor.org, checked 2026-12-07)."
  - "Google Contacts and Outlook CSV column names as used by their import and export pages (checked 2026-12-07). Check the official source of your app before importing."
flow:
  - { icon: file, label: "Open" }
  - { icon: search, label: "Find" }
  - { icon: convert, label: "Merge" }
  - { icon: download, label: "Download" }
---

## What it does

Contacts are stored in .vcf (vCard) files when you export them from a phone, Google, iCloud or Outlook. These files get messy: the same person appears twice after a move to a new phone, old files use odd encodings, and each app wants a different CSV. The contacts file tool opens one or several .vcf files, lists everyone, finds duplicates and tidies the lot.

It reads vCard versions 2.1, 3.0 and 4.0, including folded lines and names stored as quoted-printable text. You can download one clean .vcf, or a CSV with Google Contacts or Outlook column names. It also works the other way: open a CSV with a header row and download it as a vCard file. Everything stays on your device; nothing is uploaded and nothing is saved. To use a list for letters or emails see [[mail-merge]], and to turn a contact into a card see [[business-card-maker]].

## How to use it

1. Choose your .vcf or .csv files (several at once is fine) or paste the text.
2. Read the duplicate list. Each line shows cards that look like the same person.
3. Tick "Merge duplicates in the files I download" if you want them combined.
4. Pick Google or Outlook for the CSV style, then download the clean .vcf or the CSV.

## What each setting does

- **Duplicates**: two cards match when they share an email (capitals ignored) or a phone number with the same digits. Spaces, dashes and brackets are ignored, and for long numbers the last 10 digits are compared so +1 416 555 0100 matches 416-555-0100.
- **Merge duplicates**: joins matching cards into one that keeps every number, email and address once, and the longest name.
- **CSV style**: Google uses columns like "Phone 1 - Value"; Outlook uses "Mobile Phone" and "Home Street".

## Worked example

Two files hold René Dupont. One has the phone +1 (416) 555-0100 and the other has 4165550100 with his name stored as quoted-printable (Ren=C3=A9). Both digit strings end in 4165550100, so they are shown as one duplicate group, and a third person, Priya Shah, is left alone. With merging ticked the table shows 2 contacts instead of 3.

## FAQs

**Is anything uploaded?** No. The files are read in your browser and nothing is sent or stored.

**Will I lose photos?** Yes. The clean .vcf keeps names, phones, emails, addresses, web pages, company, title, birthday and notes only. Keep your original file.

**Why were two different people merged?** They share a phone or email, such as a family landline. Untick merging to keep them apart.

**Does it handle accents and other alphabets?** Yes, UTF-8 and quoted-printable names are read correctly.

**Which date format is used for birthdays?** The text is kept as written in the file.
