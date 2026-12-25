---
name: ATS resume checker
num: 7
shelf: documents
section: jobs
code: T7
title: "Free ATS resume checker: score your resume out of 100 (no upload)"
summary: "See your resume the way hiring software reads it, get a score out of 100, then fix the layout in one click and download it as PDF or Word."
status: live
ads: false
order: 25
related: [resume-builder, file-converter, linkedin-post-formatter, prompt-pruner, readability-checker, job-application-tracker]
icon: resume
works: offline
updated: 2026-11-10
flow:
  - { icon: resume, label: "Add resume" }
  - { icon: search, label: "Read as ATS" }
  - { icon: check, label: "Score /100" }
  - { icon: sliders, label: "Fix it" }
---

## What an ATS is, and why it matters

Most medium and large employers put every application through an applicant tracking system (ATS) before a person looks at it. The ATS pulls the text out of your file, splits it into sections such as contact details, experience, education and skills, and lets recruiters search and filter by keywords. If the software cannot read your resume properly, your experience can end up jumbled, in the wrong field, or missing, and a recruiter searching for "SQL" may never see you even though it is on your page.

This checker reads your resume the same way: it pulls out the plain text, looks for the layout features that commonly trip ATS parsers up, and scores the result out of 100. Your file is read inside your browser and is never uploaded, stored or sent anywhere. Once the page has loaded, it works with no internet connection.

No resume yet, or want a clean start? The [[resume-builder]] makes a one-column resume that scores well here.

## How to use it

1. Choose your resume. PDF and Word (.docx) are what most job portals accept, and both are supported. Plain text and Markdown work too.
2. Optional: open "Add the job ad" and paste the full job description. The checker picks out the job's key terms and shows which ones your resume already uses and which are missing.
3. Read your score and the checks. Problems are listed first, biggest first, each with a one-line fix.
4. Open "What the ATS sees" to read the plain text that was pulled from your file. If the order looks wrong there, it will look wrong to an employer's system too.

5. Press **Fix it for me** to get a clean copy (see below), or change your resume yourself, save it, and check it again until you are happy. Starting from scratch? The [ATS resume builder](/documents/resume-builder/) makes a resume in this format for you, as PDF or Word.

## Fix it in one click

Under your score, **Fix it for me** takes the text the checker read and lays it out again in the [[resume-builder]]'s one-column ATS style. It fixes the layout only:

- two columns become one, read column by column so your jobs and skills don't get mixed up;
- text in tables, text boxes and the Word page header moves into the main body;
- creative headings get the standard names an ATS looks for ("Work History" becomes "Experience", "Core Skills" becomes "Skills");
- every date is written the same way ("Jan 2023 – Present"), and a skills list with one skill per line becomes one comma-separated line;
- icons and emoji are removed, bullets become real bullets, and the fonts are ones every system has.

It never adds, rewords or summarises anything: every word in the new resume comes from your file. Points the score still asks for, such as numbers in your bullets or a missing section, need your own words. The builder then opens with your details in its boxes and shows the old score next to the new one. Check each section (the reader can put a line in the wrong box, and any line it could not place is shown so you can copy it), then press **Download PDF** or **Download Word**. A scanned PDF is read with OCR on your device first, so check its words closely.

## What each check means

- **Text can be read:** a scanned or image-only PDF has no text, so an ATS sees a blank page. This is the most serious problem and caps the score at 20.
- **Contact details:** email and phone in the main body, near the top. Many ATS skip Word headers and footers, so contact details placed only there are flagged.
- **Standard headings:** "Experience", "Education" and "Skills" on their own lines. Creative headings such as "Where I've been" are often missed.
- **Dates for each role:** consistent date ranges such as "Jan 2023 – Present" let the ATS work out how long you held each job.
- **Bullets, numbers and action verbs:** short bullets that start with a verb and include a result ("Reduced report time by 40%") read well to both software and people.
- **Single column, no tables or text boxes:** many ATS read straight across the page, mixing two columns together, and some skip text boxes completely.
- **No icons or photos:** icon fonts show up as boxes or question marks, and photos are ignored (and discouraged in Canada, the US and the UK).
- **Job ad match:** the share of the job's key terms found in your resume. Aim for 60% or more, using only skills you genuinely have.

## Worked example

Priya uploads a two-column PDF made from a design template and scores 58. The checker flags "Single-column layout" and "No icons or emoji" (the template uses a phone icon instead of the word "Phone"). In "What the ATS sees" her job titles appear in the middle of her skills list. She copies the content into a plain one-column Word document, writes "Phone:" and "Email:" in words, pastes the job ad, and adds two missing terms she really has ("stakeholder reporting" and "Power BI"). Her new score is 91.

## Pasting text and copying missing keywords

No file to hand? Open **No file? Paste your resume text instead**, paste your resume as plain text and press **Check pasted text**. It is scored with the same checks as a text file (layout checks for columns and tables need a real PDF or Word file). When you add a job ad, **Copy the missing keywords** puts the terms your resume lacks on your clipboard, ready to paste into your notes. Add only the ones you truly have.

## FAQs

**Is my resume uploaded?** No. Everything happens in your browser. Nothing is saved, and you can disconnect from the internet after the page loads.

**Does a high score guarantee an interview?** No. Every ATS is different and people make the final decision. A high score means the software can read your resume cleanly and find the right words in it.

**PDF or Word?** Both are fine for most modern systems if the PDF is text-based (made with "Save as PDF", not scanned). If a job portal asks for Word, send .docx.

**Why is my .doc file not accepted?** Old .doc files use a format that cannot be read reliably in the browser, and some ATS struggle with it too. Save it as .docx or PDF.

**Does "Fix it for me" upload my resume?** No. The text moves from this page to the builder inside your browser tab, and is deleted from the tab's storage as soon as the builder reads it.

**Will the fix change what my resume says?** No. It only moves your words into standard sections and one layout. If a date or job title lands in the wrong box, correct it in the builder before you download.

**How is the score worked out?** Each check is worth a fixed number of points, weighted by how much it affects ATS reading. The score is the points earned out of the points available for your file type.
