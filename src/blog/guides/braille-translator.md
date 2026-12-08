---
title: "How braille cells work: dots, number signs and capital signs"
seoTitle: "How braille cells work: dots, numbers and capitals"
summary: "Six dots make 63 cells. See how letters, numbers and capitals are built in Grade 1 braille, and why one capital letter costs an extra cell."
tools: [braille-translator, morse-code-translator, dyslexia-friendly-reader, reading-ruler]
updated: 2026-12-06
sources:
  - "Unicode Standard, Braille Patterns block (U+2800 to U+28FF): the 6-dot cell codes used here. unicode.org, checked 2026-12-08."
  - "Unified English Braille (UEB) rules for Grade 1: letters, number sign, capital sign, capital word indicator, grade 1 symbol indicator and punctuation. International Council on English Braille, iceb.org, checked 2026-12-08. fibub uses only the uncontracted part; check the official source for the full code."
  - "Dot drawings are fibub's own."
---

Braille looks like a secret alphabet of bumps, but it is a small, tidy system: every symbol is a cell of six positions, each either raised or flat. This guide explains how the cells are numbered, how letters, digits and capitals are made from them, and what "Grade 1" means. It is for learners, teachers, parents of a blind or low-vision child, and anyone making a label or puzzle. Another dot-and-dash code to compare is [[morse-code-translator]]; for easier on-screen reading, try the [[dyslexia-friendly-reader]] or the [[reading-ruler]].

## What it is

A braille cell is two columns of three dots. The left column is dots 1, 2, 3 from top to bottom and the right column is dots 4, 5, 6. Each dot is raised or not, so a cell has 2 x 2 x 2 x 2 x 2 x 2 = 64 patterns. One of them is blank, which leaves **63 marks**. Unicode stores them in one block: the blank cell is U+2800 and every other cell adds 1 for dot 1, 2 for dot 2, 4 for dot 3 and so on up to 32 for dot 6.

The first ten letters, a to j, use only the top four dots (1, 2, 4 and 5). Adding dot 3 gives k to t, and adding dots 3 and 6 gives u, v, x, y and z (with w as a special case). So once you know a to j, you know most of the alphabet.

**Grade 1** braille, also called uncontracted, writes every letter out. **Grade 2** shortens common words and letter groups, which is what most books use. fibub only does Grade 1, so it suits learning, names, labels and short notes.

Three small signs matter:

- The **capital sign** is dot 6, placed before one letter. Two of them before a word mark a whole word in capitals.
- The **number sign** is dots 3, 4, 5, 6. After it, the letters a to j mean 1 to 9 and 0, until the next space.
- The **letter sign** is dots 5, 6. It stops a letter from a to j being read as a digit when it follows a number, as in 12a.

## How to use it

1. Choose **Text to braille** to write, or **Braille to text** to read.
2. Type or paste into the box. The braille appears as you type.
3. Check the drawn **dot chart** under the result. A filled dot is a raised one.
4. Press **Copy result** to use the Unicode braille elsewhere, or **Print dot chart** for paper.
5. Use the **Dot pad** to tap dots 1 to 6 and build a cell yourself.
6. Look at the line of skipped characters. Emoji, accents and symbols are left out and listed.

## A worked example

Take the label **Room 12a**.

- R, o, o, m: the capital sign for R, then the cells for r, o, o, m.
- A blank cell for the space.
- The number sign, then a (for 1) and b (for 2).
- The letter sign, then a, so the final "a" is not read as a 1.

That is 11 cells: ⠠⠗⠕⠕⠍⠀⠼⠁⠃⠰⠁. Reading it back gives Room 12a again. The second label, **Tea 4.5, NASA!**, becomes 18 cells: ⠠⠞⠑⠁⠀⠼⠙⠨⠑⠂⠀⠠⠠⠝⠁⠎⠁⠖. Here the 4.5 uses the number sign once and a decimal point (dots 4, 6), and NASA starts with two capital signs because it is a whole word in capitals.

## Checked with the tools

Every example here was run through the translator's own code (`src/lib/everyday/braille-translator.ts`) in Node. `toBraille()` gave the 11 and 18 cells above, and `fromBraille()` turned each back into the exact text, including "Hello 42", with nothing lost.

The chart asks `toBraille()` for made-up words and digit strings of 2 to 12 characters and counts the cells. A lower case word needs one cell per letter. A capitalised word needs one more, an all capitals word two more, and a number one more than its digits.

<!-- fig:cells -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A lower case word needs one cell per letter, a capitalised word one more, an ALL CAPS word two more, and a number one more than its digits." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Braille cells needed for a word of n characters</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Braille cells needed for a word of n characters</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Characters in the word</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Braille cells</text><path d="M58 242.4L106.8 227.6L155.6 212.8L204.4 198L253.2 183.2L302 168.4L350.8 153.6L399.6 138.8L448.4 124L497.2 109.2L546 94.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 227.6L106.8 212.8L155.6 198L204.4 183.2L253.2 168.4L302 153.6L350.8 138.8L399.6 124L448.4 109.2L497.2 94.4L546 79.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 212.8L106.8 198L155.6 183.2L204.4 168.4L253.2 153.6L302 138.8L350.8 124L399.6 109.2L448.4 94.4L497.2 79.6L546 64.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 227.6L106.8 212.8L155.6 198L204.4 183.2L253.2 168.4L302 153.6L350.8 138.8L399.6 124L448.4 109.2L497.2 94.4L546 79.6" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">lower case</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">Capitalised</text><line x1="261.2" x2="273.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="277.2" y="40" style="fill:var(--muted)">ALL CAPS</text><line x1="344.8" x2="356.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:4 3"/><text x="360.8" y="40" style="fill:var(--muted)">digits</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Cells counted by toBraille() for made-up words and digit strings of 2 to 12 characters. Capitals and numbers cost extra indicator cells; the digit line sits one above the lower case line.</figcaption></figure>
<!-- /fig:cells -->

## Where it is used

- **Labels and signs.** Short Grade 1 labels on shelves, medicine boxes (check local rules), lift buttons and room numbers.
- **Teaching.** Sighted teachers and families learn the dot patterns before moving to contracted braille.
- **Puzzles and escape rooms.** Spelling a clue in braille cells is a quick cipher for people who know the code.
- **Accessibility checks.** Seeing how many cells a name takes helps when planning a tactile label with limited space.

## Common mistakes

- **Treating Unicode braille as an embosser file.** It is for screens and printing. An embosser or a braille display needs its own file or table settings.
- **Expecting Grade 2.** Words like "and" or "the" are not shortened here. A certified transcriber is needed for books and exams.
- **Forgetting the letter sign.** A letter a to j straight after a number needs it, or it reads as a digit.
- **Counting characters, not cells.** Capitals and numbers add cells, so a label with a long name may not fit the space you planned.

## Questions people ask

**Why are there 63 cells and not 64?** The sixty-fourth pattern is the empty cell. It is used as the space between words.

**Do the same dots mean different things?** Yes. Dots 1 and 2 are the letter b, but after a number sign they mean 2. The signs before them tell you which reading applies.

**How long does it take to learn?** Learning the alphabet is quicker than reading smoothly by touch, which takes regular practice. A teacher of braille can guide you.
