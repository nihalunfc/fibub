---
title: "Do reading rulers help? Line tracking, visual stress and magnifiers explained"
seoTitle: "Do reading rulers help? Line tracking and magnifiers"
summary: "Why readers lose their place on a page, what reading rulers and coloured bands are meant to do, what the evidence says, and how much a magnifier shows."
tools: [reading-ruler, dyslexia-friendly-reader, read-aloud, ebook-reader]
updated: 2026-12-06
sources:
  - "Reading rulers and coloured overlays are common aids, but research on their benefit is mixed: some readers find them helpful and others do not. See the British Dyslexia Association's advice on dyslexia-friendly materials and ask a teacher or specialist about what suits you (checked 2026-12-05, no single figure is quoted here)."
  - "PDF pages are drawn with pdf.js in your browser. Keyboard behaviour follows normal page conventions: the area takes focus and the arrow keys act on it."
---

Some readers skip lines, reread them, or find that dense print seems to swim. A reading ruler, which shows one line and dims the rest, is one of the oldest aids for that, and a magnifier helps with print that is too small. This article explains what these aids do, what is known about them, and how to set them up. It is general information, not medical advice: if reading is hard or your eyes hurt, see an optometrist, and ask a teacher or specialist about dyslexia support. To change the text itself (spacing, font, tint), use the [[dyslexia-friendly-reader]]; to listen instead of reading, try [[read-aloud]]; and for long books, open them in the [[ebook-reader]].

## What it is

**Losing your place.** When we read, our eyes jump along a line in small steps and then make a long sweep back to the start of the next one. With long lines or tight spacing, that sweep can land on the wrong line. A ruler cuts the page down to one line, so the next line is the only obvious place to land.

**Visual stress.** Some people report that print blurs, flickers or seems to move, especially black text on bright white. This is often called visual stress (or Meares-Irlen syndrome). Coloured overlays and tinted rulers are sold for it, with or without dyslexia.

**What the evidence says.** Research on coloured overlays and rulers is mixed. Some readers find them clearly helpful and others notice no difference, and studies have not settled who benefits or why. That is why the British Dyslexia Association and others suggest trying aids with a teacher or specialist and keeping what works for you, rather than expecting any one tool to help everyone. A free on-screen ruler is a low-risk way to find out.

**Magnifiers.** A magnifier makes letters bigger by a zoom factor: text 12 px tall at 2.5x looks 30 px tall. The cost is a smaller field of view. A circle of a given width shows only width ÷ zoom of the real page, so the more you zoom, the fewer words fit inside the lens at once.

## How to use it

1. Paste text into **Paste text, or open a PDF or an image**, press **Open a PDF or image**, or **Load a sample**. Scanned PDFs and photos of pages work too.
2. Keep **Reading ruler** ticked. With a mouse, the band follows the pointer. On a touch screen, drag the **drag** handle on the band.
3. Choose a **Band colour** (or no tint) and set **Band height** to just over one line of your text.
4. Set **Dimming outside the band**: around 50% still lets you see where you are on the page; 85% almost hides the rest.
5. For small print, tick **Magnifier** and set **Magnifier zoom** and **Magnifier size**. Tap the page to place it on a phone.
6. On a keyboard: click the reading area, then **Up** and **Down** move the band 10 px (50 px with Shift), **[** and **]** change its height, **+** and **−** the zoom, **L** turns the magnifier on and off and **R** the ruler.

## A worked example

A scanned letter is shown 1,200 px tall, and its lines are about 40 px apart. Set **Band height** to 40 px and move the band so its top is at 300 px.

- The shade above the band covers **300 px**.
- The band shows 300 to 340 px, exactly one line.
- The shade below covers 1,200 − 300 − 40 = **860 px**.

Each **Down** press moves the band 10 px, so four presses move it one line.

The small print at the bottom is 10 px tall. With the magnifier at **2.5x** and **180 px** wide, it looks 25 px tall, and the lens shows 180 ÷ 2.5 = **72 px** of the page, about nine characters if each is about 8 px wide. Turn the zoom up to 4x and the text looks 40 px tall, but the lens now shows only 45 px of page, about five or six characters. Widen the lens to 300 px and you are back to 75 px of page. So: raise the zoom until the letters are clear, then widen the lens rather than zooming further.

## Checked with the tools

The ruler and lens maths lives inside the page script (`src/tools/reading-ruler/Tool.astro`), so the lines that set the shade heights and the lens transform were copied into the chart script with a comment naming that file. Run in Node they gave the 300 px and 860 px shades for the letter above, and lens views of 72 px at 2.5x and 45 px at 4x for a 180 px circle. The same copied lines produce the chart, for lens widths of 100, 180 (the default) and 300 px across the page's zoom range.

<!-- fig:lens -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="A 180 px lens shows 120 px of the page at 1.5x, 72 px at 2.5x and 36 px at 5x." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How much of the page the magnifier shows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How much of the page the magnifier shows</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="196.3" y2="196.3" style="stroke:var(--line)"/><text x="52" y="200.3" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="150.6" y2="150.6" style="stroke:var(--line)"/><text x="52" y="154.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="104.9" y2="104.9" style="stroke:var(--line)"/><text x="52" y="108.9" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="59.1" y2="59.1" style="stroke:var(--line)"/><text x="52" y="63.1" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">1.5x</text><line x1="127.7" x2="127.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="127.7" y="259" text-anchor="middle" style="fill:var(--muted)">2x</text><line x1="197.4" x2="197.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="197.4" y="259" text-anchor="middle" style="fill:var(--muted)">2.5x</text><line x1="267.1" x2="267.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="267.1" y="259" text-anchor="middle" style="fill:var(--muted)">3x</text><line x1="336.9" x2="336.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="336.9" y="259" text-anchor="middle" style="fill:var(--muted)">3.5x</text><line x1="406.6" x2="406.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="406.6" y="259" text-anchor="middle" style="fill:var(--muted)">4x</text><line x1="476.3" x2="476.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="476.3" y="259" text-anchor="middle" style="fill:var(--muted)">4.5x</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">5x</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Magnifier zoom (x)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Page width inside the lens (px)</text><path d="M58 181L127.7 196.3L197.4 205.4L267.1 211.6L336.9 215.9L406.6 219.1L476.3 221.7L546 223.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 132.3L127.7 159.7L197.4 176.2L267.1 187.1L336.9 195L406.6 200.9L476.3 205.4L546 209.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 59.1L127.7 104.9L197.4 132.3L267.1 150.6L336.9 163.6L406.6 173.4L476.3 181L546 187.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:2 3"/><text x="74" y="40" style="fill:var(--muted)">100 px lens</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">180 px lens (default)</text><line x1="340.4" x2="352.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:6 4"/><text x="356.4" y="40" style="fill:var(--muted)">300 px lens</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The width of the page seen through the reading ruler's magnifier, from the lens transform copied from the page script, for the three lens sizes and every zoom step the sliders allow.</figcaption></figure>
<!-- /fig:lens -->

The curves fall quickly at first: going from 1.5x to 2.5x cuts the view by 40%, while 4x to 5x cuts it by only a fifth. The character counts in the example assume letters about 8 px wide, which varies with the font.

## Where it is used

- **Schools and homework.** A ruler on a worksheet or reading book, at home or in class.
- **Older readers.** A magnifier for leaflets, bills and small print.

## Common mistakes

- **A band that is too tall.** If it shows two lines, it no longer guides the eye. Shrink it to one line plus a little space.
- **Dimming everything.** At 85% you can lose track of where you are on the page. Try 40 to 60% first.
- **Zooming too far.** At 5x a small lens shows only a word or two. Widen the lens instead.

## Questions people ask

**Is a reading ruler a test for dyslexia?** No. It is a reading aid only. Dyslexia is assessed by a qualified specialist.

**Does anything get saved?** No. The text, PDFs and pictures stay on the page and disappear when you close it.
