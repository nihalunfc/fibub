---
name: PDF editor
num: 4687
shelf: documents
code: T2387
section: pdf-edit
title: "PDF editor: change text, dates and words in a PDF, free"
seoTitle: "PDF editor: change text in a PDF online, free"
seoDescription: "Tap a line in your PDF and change a date, name, number or word. Add text and pictures, erase or highlight. Free, no sign-up, and nothing is uploaded."
summary: "Tap any line of text in a PDF and change it: fix a date, a name or a price. Add text and pictures, erase an area or highlight. Nothing is uploaded."
status: live
ads: false
order: 4687
icon: pencil
works: offline
updated: 2026-12-30
related: [fill-pdf, organise-pdf, sign-pdf, redact-pdf, merge-documents, watermark-pdf]
sources:
  - "Pages are shown with PDF.js (Apache 2.0) and the new file is written with pdf-lib (MIT), both in your browser. The part that finds and replaces letters inside a page is fibub's own. No figures or rules."
flow:
  - { icon: file, label: "Open PDF" }
  - { icon: pencil, label: "Tap text" }
  - { icon: check, label: "Change it" }
  - { icon: download, label: "Download" }
---

## Change text that is already in a PDF

Open a PDF, tap a line and type. The editor takes the old letters out of the page and writes the new ones in the same place, size and colour, using the PDF's own font whenever that font holds the letters you typed. Only the part you changed is touched: fix the year in a date and every other word on the page stays exactly where it was.

You can also add new text, place a picture, erase an area and highlight words. The page you see after each change is the edited PDF itself, so the download looks the same. Your file is never uploaded, and the page keeps working with no internet once it is open. For a form with boxes to fill in, use [[fill-pdf]]; to move, turn or delete whole pages, use [[organise-pdf]]; to add your signature, use [[sign-pdf]].

## How to edit a PDF

1. Choose your PDF, or drop it on the box. Lines of text get a thin dashed outline.
2. Tap the line you want to change. A small box opens under it with the words in it.
3. Type the new words and press **Apply**. The page is drawn again with the change.
4. Use **Add text**, **Add picture**, **Erase area** or **Highlight** for anything else. **Undo** takes back the last change.
5. Press **Download edited PDF**, then open the file and check it. Your original is not changed.

## What each setting does

- **Font**: "Same as now" keeps the PDF's own font. Sans, Serif and Typewriter write the whole line in a standard PDF font, and then **Bold** and **Italic** appear.
- **Size** and **Colour**: start at what the line uses now. Size is in points.
- **Move**: nudges the line one point at a time.
- **− and +**: make the page bigger on screen, up to 300%. Handy for small print on a phone.
- **Delete text**: takes the whole line out.
- **Erase area**: drag a box. Letters inside it are removed and the area is painted in the page colour. A picture under it is only covered.
- **Highlight**: drag a box to put yellow behind the words.

## Worked example

A rental agreement says "This agreement starts on 12 March 2026". Tap that line, change 2026 to 2027 and press Apply. Only those four digits are rewritten. "This agreement starts on 12 March" and the rest of the page keep their exact place, and searching the new file for 12 March 2027 finds it.

## FAQs

**Why does it say the font does not include a letter?** Most PDFs carry only the letters they use. If the document never uses a 7, its font has no 7 to give. The changed word is then written in the closest standard font (Helvetica, Times or Courier), which can look slightly different.

**Does the text move to the next line when I add more words?** No. A PDF stores each line on its own, so every line is edited by itself. If the new line is longer than the old one, the editor tells you, so you can shorten it, make it smaller or carry the rest to the line below.

**Can I edit a scanned PDF?** A scan is a picture, so there are no letters to change. Use **Erase area** to cover the old words and **Add text** to write new ones. If the scan has a hidden text layer, you can tap its lines; the old words are covered with the page colour.

**Is the old text really gone?** The replaced letters are taken out of the page and out of the saved file, except where the editor says it covered them. For private details, use [[redact-pdf]], which is made for that job.

**Can I edit a locked or signed PDF?** A PDF with a password has to be unlocked first in the program that made it. Changing a digitally signed PDF breaks its signature, as it should. Only change documents you have the right to change.

**Which letters work?** English and Western European letters are written as normal text. Others, such as Hindi, Malayalam or Arabic, are drawn as a sharp picture when the PDF's own font cannot write them.
