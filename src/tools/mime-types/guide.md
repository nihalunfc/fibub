---
name: MIME types
num: 3568
shelf: everyday
code: T1468
section: web-servers
title: "MIME types: file extension to Content-Type lookup"
summary: "Search more than 300 file extensions and their MIME (media) types, both ways, with what each file is and the Content-Type header to send."
status: live
ads: false
order: 3568
icon: sliders
works: offline
updated: 2026-12-07
related: [file-type-detector, http-status-codes, robots-txt-generator]
sources:
  - "IANA media types registry, https://www.iana.org/assignments/media-types (checked 2026-12-07). A few common types that are not registered (for example font and archive types servers use anyway) are included; check the official source for anything that must be exact."
flow:
  - { icon: search, label: "Type" }
  - { icon: table, label: "Match" }
  - { icon: copy, label: "Copy" }
---

## What it does

A MIME type (also called a media type) is a short label such as `image/png` or `application/pdf` that tells a browser, an email program or an API what kind of file it is getting. Web servers send it in the Content-Type header. If it is wrong, a page may download instead of opening, a script may be blocked, or a font may not load.

This tool is a searchable table of more than 300 extensions. Type an extension to get its type, type a type to see which extensions use it, or type a word like "spreadsheet" to browse. If you are not sure what a file really is, try [[file-type-detector]]; if a server answers with a number, see [[http-status-codes]]; for crawler rules see [[robots-txt-generator]].

## How to use it

1. Type into the search box: an extension (`.webp`, or a whole file name like `report.final.xlsx`), a media type (`image/svg+xml`) or a word.
2. Optionally pick a top-level type such as `font/` to narrow the list.
3. The best match shows at the top with the matching Content-Type header. Press Copy header to paste it into your server settings.
4. Tap any row in the table to see its header.

## What each setting does

- **Search box**: matches extensions, media types and the plain description. Several words must all match.
- **Only this top-level type**: keeps only types that start with application/, audio/, font/, image/, text/ and so on.
- **Copy header**: copies a Content-Type line. Text types get `; charset=utf-8` added, because text without a charset can show as garbled letters.

## Worked example

Type `.png`. The result is `image/png`, and the header is `Content-Type: image/png`. Type `image/jpeg` and you see it is used by `.jpg`, `.jpeg`, `.jpe` and `.jfif`. Type `json` and the header is `Content-Type: application/json; charset=utf-8`.

## FAQs

**Is MIME type the same as file extension?** No. The extension is part of a file name and anyone can change it. The MIME type is what the server or sender says the content is. Browsers mostly go by the header, not the name.

**What do I send when I do not know the type?** Use `application/octet-stream`, which means "some bytes". Browsers will usually offer to download it.

**Why is `.ts` video?** The registry lists `.ts` as MPEG transport stream video. TypeScript files share the ending, so servers that host code often send `text/typescript` or `text/javascript` for them instead.

**Why do some types start with `vnd.` or `x-`?** `vnd.` marks a vendor's own registered type, such as Microsoft Office files. `x-` marks an older unregistered type that stuck around.

**Does this send my search anywhere?** No. The table is in the page and works offline.
