---
title: "APA vs MLA references: the small differences that cost marks"
seoTitle: "APA vs MLA references: the small differences explained"
summary: "How APA 7 and MLA 9 differ in author names, dates, pages and DOIs, why one reference can be right in one style and wrong in the other, and slips to avoid."
tools: [reference-list-checker, citation-generator, word-counter, essay-outline-maker]
updated: 2026-12-06
sources:
  - "The rules are fibub's own plain-language reading of the usual APA 7 and MLA 9 conventions. They were written for this tool, not copied from either manual, and were not re-checked against the official pages in this build. Always check the official source: apastyle.apa.org and style.mla.org, and your teacher's or journal's own instructions."
---

A reference list is the last thing written and the first thing a marker scans. APA and MLA, the two styles most students meet, hold almost the same facts about a source but arrange them differently, so a habit from one style becomes a mistake in the other. This article sets out the differences that matter most and shows how the Reference list checker spots them. It describes fibub's own reading of the usual conventions, not the official manuals, so check the official source and your teacher's instructions. To build a reference correctly from the start, use the [[citation-generator]]; to check that the essay itself is the right length, the [[word-counter]]; and to plan it before you write, the [[essay-outline-maker]].

## What it is

Both styles answer the same questions: who wrote it, when, what it is called and where to find it. They differ in order and punctuation.

**Authors.**
- APA 7: surname, then initials with full stops: `Okafor, C., & Lee, H.` An ampersand goes before the last author, and all authors are listed (up to 20).
- MLA 9: the first author reversed, the rest in normal order, with the first name in full where known: `Okafor, Chinedu, and Hana Lee.` With three or more authors, MLA gives the first author and "et al."

**Date.**
- APA puts the year in round brackets straight after the authors, followed by a full stop: `(2021).`
- MLA puts the date near the end, with the publisher or the journal details.

**Journal details.**
- APA: `*Journal of City Climate*, 8(2), 101–118.` Volume in italics, issue in brackets.
- MLA: `*Journal of City Climate*, vol. 8, no. 2, 2021, pp. 101–118.`

**Page ranges** use an en dash (–), not a hyphen, in both styles.

**DOIs.** A DOI (digital object identifier) is a permanent name for an article. APA 7 writes it as a full link, `https://doi.org/10.5555/...`, with no full stop after it. Older forms such as `doi:10...` or `http://dx.doi.org/` are out of date.

**Order.** Both lists run A to Z by the first word of each entry, usually the first author's surname.

**Italics** mark the larger work: the book or the journal. Pasted text loses italics, so the checker reads `*asterisks*` around a title as italics.

## How to use it

1. Paste your list into the box. Leave a blank line between references, or put one on each line.
2. Choose **APA 7** or **MLA 9** under Style.
3. Read the notes under each reference. **Fix** means a clear fault; **Check** means it may be fine but is worth a look.
4. Read the summary line for the counts and the reminder about italics.
5. Press **Copy result** to paste the report, or **Download CSV** to keep it.

## A worked example

A student pastes three references (the sources are made up) and chooses APA 7:

1. `Okafor, Chinedu, and Lee, H. (2021) Urban trees and summer heat. *Journal of City Climate*, 8(2), 101-118. https://dx.doi.org/10.5555/jcc.2021.08`
2. `Garcia, M. L. (2019). *Soil for beginners*. Green Press.`
3. `Baker, T., & Ito, Y. (2022). Rainfall and roofs. *Water Notes*, 3(1), 12–20. https://doi.org/10.5555/wn.3.1`

The checker reports:

- Reference 1: **4 fixes and 1 check**. Use initials, not full first names; use & before the last author, not "and"; put a full stop after the year bracket; use `https://doi.org/`, not `dx.doi.org`; and check the hyphen in 101-118.
- References 2 and 3: **Out of alphabetical order**. The checker compares each entry with the one above it, so G after O and B after G are both flagged.

The corrected list puts Baker first, then Garcia, then `Okafor, C., & Lee, H. (2021). ... 101–118. https://doi.org/10.5555/jcc.2021.08`, and every entry shows "Nothing found".

## Checked with the tools

The example was run through the checker's own `checkList()` in `src/lib/reference-list-checker.ts`, which gave exactly the notes above. The chart starts from the corrected Okafor reference and adds the five mistakes one at a time. In APA mode each mistake adds one note, from 0 to 5. The same text checked as MLA draws 4 to 6 notes throughout, because a good APA reference breaks MLA's rules.

That test found a fault, now fixed: in MLA mode, two authors written APA-style (`Okafor, C., & Lee, H.`) were counted as four names and drew "with three or more authors, use et al." The checker now counts authors, not name parts, and a check for this runs with the tool's tests.

<!-- fig:faults -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="APA notes rise from 0 to 5; the same text checked as MLA gets 6 to 6." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Faults found as mistakes are added</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Faults found as mistakes are added</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="193.3" y2="193.3" style="stroke:var(--line)"/><text x="52" y="197.3" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="164.7" y2="164.7" style="stroke:var(--line)"/><text x="52" y="168.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="136" y2="136" style="stroke:var(--line)"/><text x="52" y="140" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="107.3" y2="107.3" style="stroke:var(--line)"/><text x="52" y="111.3" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="78.7" y2="78.7" style="stroke:var(--line)"/><text x="52" y="82.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6</text><line x1="98" x2="98" y1="222" y2="226" style="stroke:var(--muted)"/><text x="98" y="239" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="178" x2="178" y1="222" y2="226" style="stroke:var(--muted)"/><text x="178" y="239" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="258" x2="258" y1="222" y2="226" style="stroke:var(--muted)"/><text x="258" y="239" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="338" x2="338" y1="222" y2="226" style="stroke:var(--muted)"/><text x="338" y="239" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="418" x2="418" y1="222" y2="226" style="stroke:var(--muted)"/><text x="418" y="239" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="498" x2="498" y1="222" y2="226" style="stroke:var(--muted)"/><text x="498" y="239" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Mistakes added to a clean APA reference</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Notes from the checker</text><circle cx="98" cy="222" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="178" cy="193.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="258" cy="164.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="338" cy="136" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="418" cy="107.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="498" cy="78.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="107.6" cy="50" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="187.6" cy="50" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="267.6" cy="78.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="347.6" cy="107.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="427.6" cy="78.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="507.6" cy="50" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Checked as APA 7</text><circle cx="204.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="215.2" y="40" style="fill:var(--muted)">Checked as MLA 9</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>One made-up reference, with mistakes added one at a time (1 full first name, 2 "and", 3 no stop after year, 4 hyphen in pages, 5 dx.doi.org), counted by the checker's own checkList(). A correct APA reference still draws MLA notes, because the two styles differ.</figcaption></figure>
<!-- /fig:faults -->

## Where it is used

- **School and university essays.** Most courses set one style; switching between subjects is where mixed habits creep in.
- **Theses and dissertations.** Long lists are easy to let slip out of order.
- **Journal submissions.** Editors return papers with messy references before review.
- **Reports at work.** Policy and research reports often follow APA.

## Common mistakes

- **Mixing styles.** A year in brackets after the author in an MLA list, or "vol." in an APA one. Pick one style and stick to it.
- **Full stops after links.** APA ends a reference with the DOI or link and no full stop, because a stop could break the link.
- **Hyphens in page ranges.** Type an en dash, or copy one: 12–34.
- **Title Case in APA titles.** APA 7 uses sentence case for article and book titles: only the first word, names, and the first word after a colon take capitals.
- **Trusting any checker blindly.** Formatting can be perfect for a source that does not exist. Check every source yourself.

## Questions people ask

**Why does APA use initials?** Short author names keep long lists compact. MLA prefers full names where known, which helps readers tell authors apart.

**Do I need "Retrieved from" before a link?** Not for most sources in APA 7. MLA does not use it either; it can add an "Accessed" date.

**Can it check whether a DOI works?** No. It never goes online, so nothing you paste leaves your device. Paste the link into a browser to test it.
