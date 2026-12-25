---
title: "How text to speech works in a browser, and why voices differ"
summary: "Where browser voices come from, on-device versus online voices, why speech goes sentence by sentence, and how long a text takes to listen to at each speed."
tools: [read-aloud, ocr, text-cleaner, readability-checker]
updated: 2026-12-07
sources:
  - "Speech uses the browser's built-in Web Speech API (speechSynthesis). PDF text is extracted with pdf.js (Mozilla, Apache-2.0) in the page. Sentence splitting and the reading-time estimate (about 150 words a minute) are fibub's own."
---

Text to speech lets you listen to an article, a chapter or your own draft instead of reading it. Phones and computers already carry voices for this, and a web page can use them without any app or account. This article explains how that works in the read aloud tool: where the voices come from, which ones keep your text on your device, how the text is cut into sentences, and how long listening will take. It is for students who learn better by ear, people with dyslexia or tired eyes, language learners and writers who want to hear a draft. If your PDF is a scan with no real text, run it through [[ocr]] first; to fix broken lines from a copied PDF, use [[text-cleaner]]; and to see how hard a text is before you listen, try [[readability-checker]].

## What it is

Browsers have a built-in speech feature, the **Web Speech API**. A page hands it a piece of text and a voice, and the browser speaks it. The voices are not part of the page: they come from your operating system and your browser.

That is why the list changes from device to device:

- **On-device voices** are installed on your phone or computer. Speech is made locally, so your text stays on the device and works offline.
- **Online voices**, offered by some browsers, often sound more natural, but the browser may send the text to its maker's speech server. The tool lists these last and labels them.

The tool sorts the list so on-device voices for your language come first, then other on-device voices, then online ones.

Speech is sent **one sentence at a time**. That lets the page highlight the sentence being read, skip back and forward, and start from any sentence you tap. Browsers cannot always pause cleanly mid-word, so resuming starts that sentence again. Sentences end at `.`, `!`, `?` or a line break. A very long sentence (over 220 characters) is cut at a comma, semicolon or colon, so no single piece runs on too long for the speech engine.

The time estimate assumes about **150 words a minute** at normal speed, divided by the speed you set:

**minutes ≈ words ÷ (150 × speed)**

## How to use it

1. Paste text into the box, press **Open PDF or TXT**, or press **Use a sample**.
2. Pick a **Voice**. On-device voices are at the top.
3. Set **Speed** (0.5x to 2x) and **Pitch** with the sliders, and read the estimate of sentences and minutes.
4. Press **Read**. Follow the highlighted sentence under **Reading**.
5. Use **Pause**, **Back**, **Next** and **Stop**, or tap any sentence to jump there.

## A worked example

Nisha wants to listen to an 1,800-word history chapter on her way to school.

- At 1x: 1,800 ÷ 150 = **12 minutes**.
- At 0.8x, for difficult parts: 1,800 ÷ (150 × 0.8) = **15 minutes**.
- At 1.3x, for revision: 1,800 ÷ (150 × 1.3) ≈ 9.2 minutes, which the page rounds to **9 minutes**.
- At 2x: **6 minutes**.

Before that, she tests the sentence splitting on a short note:

*Photosynthesis needs light. Dr. Rao showed this in class! Did the leaf in the dark box make starch?* and, on a new line, *No.*

The tool makes **five** pieces, not four: "Photosynthesis needs light.", "Dr.", "Rao showed this in class!", "Did the leaf in the dark box make starch?" and "No.". The full stop after "Dr" looks like the end of a sentence. The voice will still read it correctly, with a short pause, but the highlight jumps twice. Writing "Dr Rao" without the full stop avoids that.

Finally, a 286-character sentence listing five measurements from an experiment is longer than 220 characters, so it is read in two pieces, split at the comma before "and finally the colour of the solution".

## Checked with the tools

The times and splits above come from the tool's own code (`src/lib/docs/readaloud.ts`) run in Node. `readMinutes()` gave 12, 15, 9.23 and 6 minutes for 1,800 words at 1x, 0.8x, 1.3x and 2x, and the page rounds to whole minutes. `splitSentences()` returned the five pieces and the two-part split. `sortVoices()` put sample voices in the order on-device English, on-device other language, then online.

The chart runs `readMinutes()` at every step of the speed slider for the same 1,800 words. The rounding to whole minutes is copied from the page's status line.

<!-- fig:speed -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="At 150 words a minute, 1,800 words take 24 minutes at 0.5x, 12 at 1x, 9 at 1.3x and 6 at 2x." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Listening time for an 1,800-word chapter</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Listening time for an 1,800-word chapter</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="155.8" y2="155.8" style="stroke:var(--line)"/><text x="52" y="159.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="89.7" y2="89.7" style="stroke:var(--line)"/><text x="52" y="93.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="222" y2="226" style="stroke:var(--muted)"/><text x="58" y="239" text-anchor="middle" style="fill:var(--muted)">0.5x</text><line x1="155.6" x2="155.6" y1="222" y2="226" style="stroke:var(--muted)"/><text x="155.6" y="239" text-anchor="middle" style="fill:var(--muted)">0.8x</text><line x1="220.7" x2="220.7" y1="222" y2="226" style="stroke:var(--muted)"/><text x="220.7" y="239" text-anchor="middle" style="fill:var(--muted)">1x</text><line x1="318.3" x2="318.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="318.3" y="239" text-anchor="middle" style="fill:var(--muted)">1.3x</text><line x1="383.3" x2="383.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="383.3" y="239" text-anchor="middle" style="fill:var(--muted)">1.5x</text><line x1="546" x2="546" y1="222" y2="226" style="stroke:var(--muted)"/><text x="546" y="239" text-anchor="middle" style="fill:var(--muted)">2x</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Speed setting</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Minutes</text><path d="M58 63.2L90.5 89.7L123.1 108.6L155.6 122.8L188.1 133.8L220.7 142.6L253.2 149.8L285.7 155.8L318.3 160.9L350.8 165.3L383.3 169.1L415.9 172.4L448.4 175.3L480.9 177.9L513.5 180.2L546 182.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="63.2" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="90.5" cy="89.7" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="123.1" cy="109.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="122.8" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="188.1" cy="136" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="220.7" cy="142.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="149.2" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="285.7" cy="155.8" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="318.3" cy="162.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="162.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="383.3" cy="169.1" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="415.9" cy="169.1" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="175.7" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="480.9" cy="175.7" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="513.5" cy="182.3" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="182.3" r="3.5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Exact estimate</text><circle cx="189.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="200.8" y="40" style="fill:var(--muted)">Shown on the page</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The tool's readMinutes() for 1,800 words at each step of the speed slider (0.5x to 2x), and the whole minutes the page shows. Doubling the speed halves the time, so the first steps above 1x save the most minutes. Real voices vary around the 150 words a minute it assumes.</figcaption></figure>
<!-- /fig:speed -->

## Where it is used

- **Study and revision.** Listening while following the highlight helps many learners, including those with dyslexia.
- **Proofreading.** Hearing your own writing catches missing words and clumsy sentences that the eye skips.
- **Language learning.** A slower speed with a native voice helps with pronunciation and listening.
- **Accessibility at work.** Reports and long emails can be listened to while resting the eyes.

## Common mistakes

- **Expecting the same voices everywhere.** A voice on your laptop may not exist on your phone. Install more voices in your system's speech or accessibility settings.
- **Opening a scanned PDF.** A scan is a picture with no text to read. Use OCR first.
- **Reading copied PDF text with broken lines.** Line breaks end sentences here, so a paragraph copied with a break on every line is read in fragments. Join the lines first.
- **Picking an online voice for private text.** If the text is confidential, choose a voice marked as on this device.

## Questions people ask

**Why does the voice mispronounce names?** Speech engines guess from spelling. Spelling a name the way it sounds, just for listening, often helps.

**Can I save the speech as an audio file?** Browsers do not give pages the audio from their speech voices, so the tool can only play it live.

**Is listening at 2x useful?** For revision of familiar material, many people find 1.5x to 2x fine. For new material, 1x or slower helps understanding.
