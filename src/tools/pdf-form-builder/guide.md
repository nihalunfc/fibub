---
name: PDF form builder
num: 3170
shelf: documents
code: T1151
section: pdf-sign
title: "PDF form builder: make a fillable PDF form online, free"
summary: "Open any PDF, place text boxes, checkboxes, dropdowns, radio buttons and date fields where you want them, and save a fillable PDF form. Nothing is uploaded."
status: live
ads: false
order: 3170
icon: pencil
works: offline
updated: 2026-12-05
related: [fill-pdf, sign-pdf, organise-pdf, markdown-to-pdf, pdf-crop]
sources:
  - "Fields are written as an AcroForm, the form format defined in the PDF specification (ISO 32000), with pdf-lib (MIT). Date fields use the standard Acrobat date format scripts (AFDate_FormatEx). Page pictures use pdf.js (Apache 2.0). All of it runs in your browser."
flow:
  - { icon: file, label: "Open PDF" }
  - { icon: pointer, label: "Place fields" }
  - { icon: pencil, label: "Name them" }
  - { icon: download, label: "Save form" }
---

## Turn a PDF into a fillable form

Got a PDF with lines and blank boxes that people have to print and write on? Open it here, pick a field type, tap the page where it should go, and save. The new file is a real fillable PDF: anyone can open it in a browser, Acrobat, Preview or a phone viewer, type into the boxes, tick the checkboxes and choose from the dropdowns.

You can add **text boxes**, **checkboxes**, **dropdown lists**, **radio buttons** (pick one from a group) and **date fields** that ask for a date in the format you choose. Everything runs on your device: the PDF is never uploaded, and the page works with no internet once it is open. People who receive the form can fill it with [[fill-pdf]] or add a signature with [[sign-pdf]].

## How to use it

1. Choose a PDF. Each page appears as a picture.
2. Press a field type, then tap the page. A blue box appears. Drag it to move it and pull its square corner to resize it.
3. In the list under the pages, give each field a clear **name** such as `full_name` or `date_of_birth`. Names must be different, and cannot contain a full stop.
4. For a dropdown, type the choices separated by commas. For radio buttons, give every button in the same question the **same group name** and a different **choice**.
5. Press **Download fillable PDF**.

## What each option does

- **Name**: what the field is called inside the PDF. People who collect the answers by software see these names.
- **Several lines**: lets a text box take more than one line.
- **Must be filled in**: marks the field as required in viewers that check it.
- **Date format**: dd/mm/yyyy, mm/dd/yyyy or yyyy-mm-dd. Viewers that run form scripts check what is typed; others accept any text.

## Worked example

A sign-up sheet needs a name, a date of birth, a city and a yes or no. You place one text box (`full_name`), one date field (`dob`, dd/mm/yyyy), one dropdown (`city`, choices Delhi, Toronto) and two radio buttons both named `member` with choices `Yes` and `No`. That is 5 widgets on the page but 4 fields in the form, because the two radio buttons are one group.

## FAQs

**Can I edit a PDF that already has form fields?** Yes. Existing fields stay as they are, and new ones need different names.

**Do people need special software to fill it?** No. Browsers and phone viewers fill standard PDF forms. Some basic viewers ignore date scripts or dropdowns.

**Is anything saved on my device or sent?** No. The PDF stays on this page until you close it.

**Why do the page pictures look blank?** If your browser cannot draw the page, the form still works and fields still go to the right place.
