---
name: Journal abbreviator
num: 4010
shelf: science
code: T1710
section: writing-and-publishing
title: "Journal abbreviator: ISO 4 journal title abbreviations, one or a whole .bib"
summary: "Abbreviate journal titles by ISO 4 rules (J. Am. Chem. Soc.), in one title or a whole BibTeX file or reference list, and expand known abbreviations back. Runs in your browser."
status: live
ads: false
order: 4010
icon: bold
works: offline
updated: 2026-12-08
related: [bibtex-cleaner, reference-list-checker, reference-library]
sources:
  - "Method: ISO 4:1997 Information and documentation: Rules for the abbreviation of title words and titles of publications. The word table is fibub's own list of about 900 common stems in the style of the ISSN List of Title Word Abbreviations (LTWA), which is the official list; it is not a copy of the LTWA. NLM forms follow the NLM Catalog (MEDLINE) style: no full stops. The known-journal table was written by fibub and checked against the rules."
flow:
  - { icon: pencil, label: "Paste" }
  - { icon: sliders, label: "Choose style" }
  - { icon: eye, label: "Review" }
  - { icon: download, label: "Save .bib" }
---

## What it does

Many journals ask for journal names in their short ISO 4 form: "Journal of the American Chemical Society" becomes "J. Am. Chem. Soc.". Doing it by hand for a whole reference list is slow and easy to get wrong. This tool applies the ISO 4 rules to one title or to every journal field in a pasted or opened BibTeX file, and shows exactly what changed. It does the job people use JabRef's journal abbreviation lists or a CASSI lookup for, offline in a web page.

It works in three ways: type one title and see each word handled; paste a .bib file, a list of titles or a reference list and get a converted copy; or search the built-in table of about 370 well-known journals. It can also go back: a known abbreviation such as "Phys. Rev. Lett." is expanded to the full title.

Privacy: your files and text stay in your browser and nothing is uploaded. To tidy the rest of a .bib file use the [[bibtex-cleaner]]; to check a finished list use the [[reference-list-checker]]; to keep your sources in one place use the [[reference-library]].

![The journal abbreviator showing how each word of a journal title is handled](/guides/journal-abbreviations/figure.png)

## How to use it

1. For one title, type or paste it under **One title**. The three forms appear (with dots, without dots, NLM) and a table shows what happened to each word.
2. For many, choose **Many**, paste a .bib file or a list (one title per line) or open a file. Pick the style and the direction (abbreviate or expand).
3. Read the **Changes** table. Removed text is marked red, new text green. Unknown journals follow the rules and are worth a look.
4. Download the result or copy it.

## What each setting does

- **ISO 4 with dots**: the standard form, such as J. Chem. Phys.
- **No dots**: the same words without full stops, as many reference managers store them.
- **NLM / MEDLINE**: no dots, and the form PubMed uses when it differs from the plain rule, for example "Angew Chem Int Ed Engl" and "Proc Natl Acad Sci U S A".
- **Abbreviate or expand**: expand turns known abbreviations back into full titles.

## The rules used

- Articles, prepositions and conjunctions (the, of, and, for, in, et, der, de ...) are left out, except that a title that opens with a preposition keeps it.
- A title with one word is never abbreviated: Nature, Science, Cell, Lancet.
- Each other word is shortened from the word table when it has an entry (journal gives J., physical gives Phys., review gives Rev.). A word with no entry is written in full.
- Acronyms and names with capitals (IEEE, ACS, PLoS, eLife) and numbers are kept. A section letter at the end (Physical Review B) is kept.
- Commas and semicolons are removed; a colon, brackets and hyphens stay. United States of America is written U. S. A.
- Capitals follow the title you typed: all capitals in, all capitals out.

## Worked example

"Proceedings of the National Academy of Sciences of the United States of America" drops "of the" and "of", writes "United States of America" as U. S. A. and shortens the other words: Proc. Natl. Acad. Sci. U. S. A. Without dots (NLM style) it is Proc Natl Acad Sci U S A. "Physical Review Letters" gives Phys. Rev. Lett. The checks in the test suite run more than 35 such pairs and a BibTeX file whose layout must come back unchanged except for the journal fields.

## Limits

- The word table has about 900 common words in science titles. It is not the official LTWA, which has tens of thousands of entries in many languages. For rare words check the LTWA from the ISSN centre, and for CAS journals the CASSI index.
- Some journals use their own irregular abbreviations; the built-in table covers a few (for example N. Engl. J. Med. and Acta Crystallogr. A). Unknown journals follow the rules only.
- Your target journal's reference style wins. If its instructions say "use MEDLINE abbreviations" pick the NLM style, and look unusual ones up in the NLM Catalog.
- Reference lists in free text are only searched for journal names the tool knows; use BibTeX for full coverage.

## FAQs

**Does it change anything except the journal?** No. In BibTeX only the journal, journaltitle and shortjournal values are rewritten.

**Why was my journal left in full?** It is a single word, or none of its words is in the table. The table lists these in the "How each word was handled" box.

**Can I get the full title back?** Yes, for the known journals: choose Expand, or type the abbreviation under One title.

**Is anything uploaded?** No. Everything runs in your browser and works offline once the page has loaded.
