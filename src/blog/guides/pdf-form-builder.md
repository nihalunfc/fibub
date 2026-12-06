---
title: "What makes a PDF fillable? Form fields, names and radio groups explained"
seoTitle: "What makes a PDF fillable? Form fields explained"
summary: "A fillable PDF is an ordinary PDF plus named form fields. How text boxes, checkboxes, dropdowns, radio groups and date fields work, and why names matter."
tools: [pdf-form-builder, fill-pdf, sign-pdf, organise-pdf]
updated: 2026-12-06
sources:
  - "Fields are written as an AcroForm, the form format defined in the PDF specification (ISO 32000), with pdf-lib (MIT). Date fields use the standard Acrobat date format scripts (AFDate_FormatEx). Page pictures use pdf.js (Apache 2.0). All of it runs in your browser."
---

Some PDFs let you click into a box and type; others only let you look. The difference is not the drawing on the page: lines and boxes printed on a form are just pictures. What makes a PDF fillable is a hidden list of **form fields** stored alongside the pages. This article explains what those fields are and how to plan a form people can actually fill in, using the PDF form builder. The people who receive your form can type into it with [[fill-pdf]] and add a signature with [[sign-pdf]]; if the PDF needs pages reordered or removed first, use [[organise-pdf]].

## What it is

The PDF standard (ISO 32000) defines an interactive form called an **AcroForm**. It is a list of fields, and each field has:

- **A name**, such as `full_name`. Software that collects the answers reads them by name, so every field needs its own.
- **A type**: text, checkbox, choice (dropdown) or radio button.
- **One or more widgets**: the boxes you see on the page. A widget has a rectangle measured in **points** (1/72 inch) from the bottom-left corner of the page. An A4 page is about 595 by 842 points.

Most fields have exactly one widget. **Radio buttons are the exception**: a question like "Paid? Yes / No" is **one field with two widgets**. All the buttons share the field's name, and each button carries its own **choice** value. Picking one switches the others off, because they belong to one field. That is why the builder asks for the same group name and a different choice on each button.

A **date field** is a text field with two small scripts attached: one checks keystrokes and one formats what was typed, in a pattern such as dd/mm/yyyy. Viewers that run form scripts (Acrobat, for example) use them; simpler viewers treat it as an ordinary text box.

**Required** is a flag on the field. Viewers that check it warn when the form is submitted or saved empty; others ignore it.

Field names cannot contain a full stop, because the PDF format uses the dot to mean "a field inside another field" (for example `address.city`).

## How to use it

1. Choose a PDF. Each page appears as a picture.
2. Press a field type (**Text box**, **Checkbox**, **Dropdown**, **Radio button** or **Date field**), then tap the page where it belongs.
3. Drag the blue box into place and pull its corner to size it to the printed line.
4. In **Your fields**, give each one a clear name, and fill in the extras: choices for a dropdown, a group name and choice for each radio button, a format for a date, and whether it must be filled in.
5. Press **Download fillable PDF**. If something is wrong, a message says what to fix.
6. Open the saved file in your usual viewer and try filling it in before you send it.

## A worked example

A sports club wants a one-page membership form on A4. It places:

1. a text box `full_name`,
2. a text box `email`,
3. a date field `date_of_birth`, format dd/mm/yyyy,
4. a dropdown `plan` with Junior, Adult, Family,
5. two radio buttons, both named `paid`, with choices Yes and No,
6. a checkbox `agree_rules`, marked as must be filled in.

That is **7 widgets but 6 fields**, because the two radio buttons form one group. Reading the saved file back gives 3 text fields (the date is a text field with its scripts), 1 dropdown, 1 checkbox and 1 radio group with 2 buttons. The `full_name` box, placed a tenth of the way in and about 8% down the page, sits roughly 59 points from the left edge and 740 points up from the bottom.

Now suppose the first box had been named `full.name`, the email box had been added twice, and one radio button had no choice. The builder would refuse to save and list three problems: the full stop in the name, the two fields called `email`, and the radio button in `paid` that needs a choice name.

## Checked with the tools

The example form was built in Node with the builder's own code (`src/lib/docs/pdfform.ts`) by `scripts/blog-figures/pdf-form-builder-guide.mjs`: `buildForm()` wrote it, `listFields()` read back 6 fields with 7 widgets, and `check()` returned the three messages above. The blank page saved at 584 bytes and the finished form at about 11 KB. The chart repeats the build with 0 to 60 text boxes on one blank A4 page to show what each field adds to the file.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 250" role="img" aria-label="A blank A4 page saved with 0 to 60 text boxes: 0.85, 5.34, 9.41, 17.62, 25.82, 34.13, 42.47, 50.83 KB. After the form set-up each box adds about 0.83 KB." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>File size as text boxes are added to a blank A4 page</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">File size as text boxes are added to a blank A4 page</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--line)"/><text x="52" y="208" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="146.7" y2="146.7" style="stroke:var(--line)"/><text x="52" y="150.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="89.3" y2="89.3" style="stroke:var(--line)"/><text x="52" y="93.3" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="204" y2="208" style="stroke:var(--muted)"/><text x="58" y="221" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="204" y2="208" style="stroke:var(--muted)"/><text x="139.3" y="221" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="204" y2="208" style="stroke:var(--muted)"/><text x="220.7" y="221" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="204" y2="208" style="stroke:var(--muted)"/><text x="302" y="221" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="204" y2="208" style="stroke:var(--muted)"/><text x="383.3" y="221" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="204" y2="208" style="stroke:var(--muted)"/><text x="464.7" y="221" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="204" y2="208" style="stroke:var(--muted)"/><text x="546" y="221" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--muted)"/><text x="302" y="242" text-anchor="middle" style="fill:var(--ink)">Text boxes on the page</text><text transform="translate(14 118) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Saved PDF (KB)</text><path d="M58 201.6L98.7 188.7L139.3 177L220.7 153.5L302 130L383.3 106.2L464.7 82.3L546 58.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="201.6" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="98.7" cy="188.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="139.3" cy="177" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="220.7" cy="153.5" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="130" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="383.3" cy="106.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="82.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="58.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="242" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Saved file size for a blank A4 page with 0 to 60 text boxes, built with buildForm() from the PDF form builder in Node. The form set-up costs a few KB once; after that each box adds about 0.83 KB, so even a long form stays small.</figcaption></figure>
<!-- /fig:size -->

## Where it is used

- **Clubs, schools and charities.** Sign-up sheets, permission slips and volunteer forms that people fill on a phone instead of printing.
- **Small businesses.** Order forms, client intake sheets and job request forms, with a dropdown for the service.
- **Offices.** Leave requests or equipment sign-out forms with named fields, so answers can be pulled into a spreadsheet by name.

## Common mistakes

- **Vague names like text1, text2.** Whoever collects the answers sees only names. Use `phone`, `start_date` and so on.
- **Radio buttons with different names.** They then act as separate fields, and more than one can be on. Give the group one name.
- **A checkbox where you mean "pick one".** Use radio buttons for Yes or No, so both cannot be ticked.
- **Boxes too small for the answer.** Size each text box to the longest likely answer, or tick Several lines for addresses.
- **Not testing.** Fill the form once yourself in a browser and on a phone before sending it.

## Questions people ask

**Is a fillable PDF the same as an online form?** No. The answers stay in the PDF file; nothing is sent anywhere unless the person emails the file back.

**Can a scanned form be made fillable?** Yes. The scan is just a picture, so place the fields over its printed lines.

**Why does my date field accept any text on some phones?** The format check is a script, and some viewers do not run form scripts. The field still works as a text box.
