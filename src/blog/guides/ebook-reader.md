---
title: "What is an EPUB file, and why does it have no fixed pages?"
seoTitle: "What is an EPUB file? Reflowing e-books explained"
summary: "What is inside an EPUB, why e-books reflow instead of keeping pages, how reading time is estimated, and what DRM means for opening a book."
tools: [ebook-reader, read-aloud, word-counter, dyslexia-friendly-reader]
updated: 2026-12-06
sources:
  - "EPUB 3 and EPUB 2 books are read as described in the EPUB specifications of the W3C (the contents list comes from the book's nav document or its NCX file). The file is unzipped in your browser with fflate (MIT). Reading speed uses 238 words a minute (Brysbaert, 2019)."
---

EPUB is the most common e-book format, but few readers know that an EPUB is really a small website packed into a zip file. Knowing that explains why the text reflows to your screen, why there are chapters and no page numbers, and why some books will not open outside a store's app. This article walks through the format and how the E-book reader shows it, for students, library borrowers and anyone with free classics on their phone. To listen to a chapter instead, paste it into [[read-aloud]]; to count the words in an extract for an essay, use the [[word-counter]]; and for extra spacing and reading aids, try the [[dyslexia-friendly-reader]].

## What it is

**An EPUB is a zip archive with a fixed layout inside.** Rename `book.epub` to `book.zip` and you can open it. Inside are:

- a file called `mimetype` that says `application/epub+zip`;
- `META-INF/container.xml`, which points to the **package file** (often `content.opf`);
- the package file, which lists every file in the book (the *manifest*) and the reading order of the chapters (the *spine*), plus the title and author;
- the chapters themselves, written in XHTML, the same kind of markup as a web page, with pictures and style sheets beside them;
- a contents list: in EPUB 3 a `nav` page, in older EPUB 2 books an `ncx` file.

**Why no fixed pages?** Because each chapter is a web page, its text wraps to whatever width and text size you choose. A "page" on a phone at 24 px holds far fewer words than a page on a tablet at 16 px, so page numbers would change every time you changed a setting. Instead, the book is split into the parts listed in the spine.

**Reading time** is estimated from words, not pages. The reader counts the words in the part you are on and divides by 238 words a minute, an average silent reading speed for adults reading non-fiction in English from a large review of studies:

minutes = words ÷ 238, rounded to the nearest whole minute (at least 1)

**DRM** (digital rights management) is copy protection. A protected EPUB has its chapters encrypted, and a file called `encryption.xml` says how. The reader looks at that file: if it shows only *font obfuscation*, a light scrambling that some publishers use on embedded fonts, the book opens; any other encryption means the chapters are locked, so the reader stops and says so. fibub never removes copy protection.

## How to use it

1. Press **Choose an EPUB book to read**, or drop the file on the box. The title and author appear, with the first part of the book.
2. Press **Contents** to open the chapter list and jump to any entry.
3. Move with **Previous** and **Next**, or the left and right arrow keys on a keyboard.
4. Use **A-** and **A+** to change the text size, and pick a **Theme** (light, dark or sepia) and a **Font**.
5. Tick **Remember my place and settings on this device** if you want to come back to the same spot later; press **Clear** to forget it.
6. Press **Open another book** to start again.

## A worked example

You download a public-domain novel of about 85,000 words. Its spine has 24 parts, and chapter 7 holds 4,100 words.

- **This part:** 4,100 ÷ 238 = 17.2, so the line under the title says **about 17 min**.
- **The whole book:** 85,000 ÷ 238 = 357 minutes, which is just under **6 hours** of reading, or about 21 sittings of 17 minutes.
- **Text size:** the page starts at 18 px. Three presses of A+ give 24 px; the size goes from 12 to 36 px in steps of 2, so there are 13 sizes to choose from.

If the next book you open gives a message about copy protection, it came from a store that locks books to its own app, and it has to be read there.

## Checked with the tools

The reading times above were run in Node through the reader's own `readingStats()` function in `src/lib/docs/epub.ts`: 4,100 words gave 17 minutes, and 85,000 words gave 357. The page itself uses the same sum, `Math.max(1, Math.round(words / 238))`, in its `Tool.astro`. The chart, drawn by `scripts/blog-figures/ebook-reader-guide.mjs`, shows how the minutes line grows with the length of a part.

<!-- fig:minutes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 260" role="img" aria-label="2,000 words show 8 min, 5,000 words 21 min and 10,000 words 42 min; anything short shows at least 1 min." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Minutes shown for one part of a book</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Minutes shown for one part of a book</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="173.6" y2="173.6" style="stroke:var(--line)"/><text x="52" y="177.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="133.1" y2="133.1" style="stroke:var(--line)"/><text x="52" y="137.1" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="92.7" y2="92.7" style="stroke:var(--line)"/><text x="52" y="96.7" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="52.2" y2="52.2" style="stroke:var(--line)"/><text x="52" y="56.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="214" y2="218" style="stroke:var(--muted)"/><text x="58" y="231" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="214" y2="218" style="stroke:var(--muted)"/><text x="155.6" y="231" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="253.2" x2="253.2" y1="214" y2="218" style="stroke:var(--muted)"/><text x="253.2" y="231" text-anchor="middle" style="fill:var(--muted)">4e+3</text><line x1="350.8" x2="350.8" y1="214" y2="218" style="stroke:var(--muted)"/><text x="350.8" y="231" text-anchor="middle" style="fill:var(--muted)">6e+3</text><line x1="448.4" x2="448.4" y1="214" y2="218" style="stroke:var(--muted)"/><text x="448.4" y="231" text-anchor="middle" style="fill:var(--muted)">8e+3</text><line x1="546" x2="546" y1="214" y2="218" style="stroke:var(--muted)"/><text x="546" y="231" text-anchor="middle" style="fill:var(--muted)">1e+4</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--muted)"/><text x="302" y="252" text-anchor="middle" style="fill:var(--ink)">Words in the part</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Minutes shown</text><path d="M58 210L60.4 210L62.9 210L65.3 210L67.8 210L70.2 210L72.6 210L75.1 210L77.5 205.9L80 205.9L82.4 205.9L84.8 205.9L87.3 201.9L89.7 201.9L92.2 201.9L94.6 201.9L97 201.9L99.5 197.8L101.9 197.8L104.4 197.8L106.8 197.8L109.2 197.8L111.7 193.8L114.1 193.8L116.6 193.8L119 193.8L121.4 193.8L123.9 189.7L126.3 189.7L128.8 189.7L131.2 189.7L133.6 185.7L136.1 185.7L138.5 185.7L141 185.7L143.4 185.7L145.8 181.6L148.3 181.6L150.7 181.6L153.2 181.6L155.6 181.6L158 177.6L160.5 177.6L162.9 177.6L165.4 177.6L167.8 177.6L170.2 173.6L172.7 173.6L175.1 173.6L177.6 173.6L180 169.5L182.4 169.5L184.9 169.5L187.3 169.5L189.8 169.5L192.2 165.5L194.6 165.5L197.1 165.5L199.5 165.5L202 165.5L204.4 161.4L206.8 161.4L209.3 161.4L211.7 161.4L214.2 161.4L216.6 157.4L219 157.4L221.5 157.4L223.9 157.4L226.4 157.4L228.8 153.3L231.2 153.3L233.7 153.3L236.1 153.3L238.6 149.3L241 149.3L243.4 149.3L245.9 149.3L248.3 149.3L250.8 145.2L253.2 145.2L255.6 145.2L258.1 145.2L260.5 145.2L263 141.2L265.4 141.2L267.8 141.2L270.3 141.2L272.7 141.2L275.2 137.2L277.6 137.2L280 137.2L282.5 137.2L284.9 133.1L287.4 133.1L289.8 133.1L292.2 133.1L294.7 133.1L297.1 129.1L299.6 129.1L302 129.1L304.4 129.1L306.9 129.1L309.3 125L311.8 125L314.2 125L316.6 125L319.1 125L321.5 121L324 121L326.4 121L328.8 121L331.3 116.9L333.7 116.9L336.2 116.9L338.6 116.9L341 116.9L343.5 112.9L345.9 112.9L348.4 112.9L350.8 112.9L353.2 112.9L355.7 108.8L358.1 108.8L360.6 108.8L363 108.8L365.4 108.8L367.9 104.8L370.3 104.8L372.8 104.8L375.2 104.8L377.6 100.8L380.1 100.8L382.5 100.8L385 100.8L387.4 100.8L389.8 96.7L392.3 96.7L394.7 96.7L397.2 96.7L399.6 96.7L402 92.7L404.5 92.7L406.9 92.7L409.4 92.7L411.8 92.7L414.2 88.6L416.7 88.6L419.1 88.6L421.6 88.6L424 84.6L426.4 84.6L428.9 84.6L431.3 84.6L433.8 84.6L436.2 80.5L438.6 80.5L441.1 80.5L443.5 80.5L446 80.5L448.4 76.5L450.8 76.5L453.3 76.5L455.7 76.5L458.2 76.5L460.6 72.4L463 72.4L465.5 72.4L467.9 72.4L470.4 68.4L472.8 68.4L475.2 68.4L477.7 68.4L480.1 68.4L482.6 64.4L485 64.4L487.4 64.4L489.9 64.4L492.3 64.4L494.8 60.3L497.2 60.3L499.6 60.3L502.1 60.3L504.5 60.3L507 56.3L509.4 56.3L511.8 56.3L514.3 56.3L516.7 56.3L519.2 52.2L521.6 52.2L524 52.2L526.5 52.2L528.9 48.2L531.4 48.2L533.8 48.2L536.2 48.2L538.7 48.2L541.1 44.1L543.6 44.1L546 44.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The "about N min" line for parts of different lengths: words divided by 238 a minute, rounded, never less than 1. Worked out with readingStats() from the tool.</figcaption></figure>
<!-- /fig:minutes -->

A 2,000-word part shows 8 minutes and a 10,000-word part 42 minutes. The estimate is a guide: fiction is often read faster than 238 words a minute, and textbooks slower.

## Where it is used

- **Public libraries and classics.** Project Gutenberg and many university presses publish free EPUBs, and library apps lend them.
- **Self-published books.** Writers export EPUBs from word processors to send to readers or reviewers.
- **Study.** Students reading set texts on a shared or school computer can open the file without installing anything.
- **Accessibility.** Reflowing text means large print is just a bigger text size, with no zooming sideways.

## Common mistakes

- **Expecting page numbers to match a printed copy.** Use chapter names when citing, or the printed edition if a teacher needs page numbers.
- **Trying a store-bought book with DRM.** It will not open here. Read it in the store's own app.
- **Thinking the book is saved.** Only your place and settings are kept, and only if you tick the box. Keep the file itself somewhere safe.
- **Renaming a PDF to .epub.** A PDF has fixed pages and a different structure; renaming it does not convert it.

## Questions people ask

**Are EPUB and MOBI the same?** No. MOBI and AZW are older formats from one e-reader maker. EPUB is the open standard published by the W3C.

**Why do some books look plain here?** The reader removes the book's own style sheets and scripts for safety, so every book uses the same clean layout.

**Can an EPUB contain audio or video?** EPUB 3 allows it, but this reader removes media for safety and shows the text and pictures only.
