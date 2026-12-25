---
title: "How fast should a teleprompter scroll? Words a minute, text size and timing"
seoTitle: "How fast should a teleprompter scroll? Words a minute"
summary: "Why scroll speed is set in pixels but you speak in words a minute, how text size changes the timing, and how to pick a pace that sounds natural on camera."
tools: [teleprompter, word-counter, read-aloud, study-timer]
updated: 2026-12-06
sources:
  - "Read time is worked out from the text length and the scroll speed on this page. Typical speaking pace is 130 to 160 words a minute; a comfortable range for a prompter is the speed that gives you that. No outside rules."
---

A teleprompter lets you look into a lens and still read every word, but only if the text moves at the pace you speak. Too slow and you stall mid-sentence; too fast and you rush and lose your place. This guide explains how scroll speed, text size and speaking pace fit together, for video makers, teachers recording lessons, students giving online presentations and anyone reading a speech. Before you start, check the script's length and reading time in the [[word-counter]], hear how it sounds with [[read-aloud]], and time your practice runs with the [[study-timer]].

## What it is

A prompter moves the text up the screen at a steady speed while you read from a fixed spot near the top. The Teleprompter on fibub marks that spot about a third of the way down, so you can see the next few lines coming.

The page sets the scroll speed in **pixels a second (px/s)**, because that is what a screen can move smoothly. People speak in **words a minute (wpm)**. The link between the two is the height of your text on screen:

- **Time to read** = text height (px) ÷ speed (px/s).
- **Words a minute** = number of words ÷ time to read (s) × 60.

So the same speed can be slow or fast depending on the script. Bigger letters, a narrower screen or more blank lines all make the text taller, which means more pixels per word and a lower pace at the same speed. The page measures the height of your script as laid out on your own screen and works the sum out for you, showing both the time and the words a minute under the controls.

A natural speaking pace for most people is about **130 to 160 words a minute**. Slower suits careful explanations and audiences listening in a second language; faster suits lively, informal videos.

## How to use it

1. Paste your script into **Your script**. Leave a blank line between paragraphs so each one stands out.
2. Set **Text size** first, so you can read it comfortably from where the camera will be.
3. Move the **Speed** slider until the line under it shows a pace between about 130 and 160 words a minute.
4. Pick a **Mirror** setting if you use a glass rig, and a **Countdown** of 3, 5 or 10 seconds.
5. Press **Start** or the space bar. Use **Slower** and **Faster** (or the Up and Down keys) while it runs; tap the text to pause.
6. Press **Full screen** for the recording and **Back to start** for another take.

## A worked example

A teacher has a 390-word introduction for a recorded lesson and wants it to sound unhurried, at 130 words a minute. That is 390 ÷ 130 = **3 minutes, or 180 seconds**.

On their laptop, the script at the chosen text size is **5,400 px** tall. The speed that fits is 5,400 px ÷ 180 s = **30 px a second**. Checking the other way, 390 words ÷ 180 s × 60 = **130 words a minute**, which is the figure the page shows.

On the day, they move further from the screen and raise the text size, and the script grows to **7,200 px**. At the same 30 px a second it would now take 7,200 ÷ 30 = 240 s, and the pace drops to 390 ÷ 240 × 60 = **97.5, shown as 98 words a minute**: noticeably slow. Raising the speed to 7,200 ÷ 180 = **40 px a second** brings it back to 130.

## Checked with the tools

The Teleprompter's maths is two short lines inside its page (`src/tools/teleprompter/Tool.astro`), so we copied them word for word into the chart script, `scripts/blog-figures/teleprompter-guide.mjs`. With 390 words they give 180 s and 130 words a minute at 5,400 px and 30 px a second, 98 words a minute at 7,200 px, and 130 again at 40 px a second. The text heights are our example's assumption; on the real page they are measured from your screen.

<!-- fig:pace -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Words a minute rise in a straight line with scroll speed; taller text needs a faster scroll for the same pace." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Speaking pace for a 390-word script</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Speaking pace for a 390-word script</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="214.9" y2="214.9" style="stroke:var(--line)"/><text x="52" y="218.9" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="73.6" y2="73.6" style="stroke:var(--line)"/><text x="52" y="77.6" text-anchor="end" style="fill:var(--muted)">400</text><line x1="112.2" x2="112.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="112.2" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="329.1" x2="329.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="329.1" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="437.6" x2="437.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="437.6" y="279" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Scroll speed (px a second)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Words a minute</text><line x1="58" x2="546" y1="200.8" y2="200.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="195.8" text-anchor="end" style="fill:var(--muted)">130</text><line x1="58" x2="546" y1="186.6" y2="186.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="181.6" text-anchor="end" style="fill:var(--muted)">160 words a minute</text><path d="M58 241.7L85.1 231.4L112.2 221L139.3 211.1L166.4 200.8L193.6 190.4L220.7 180.5L247.8 170.1L274.9 159.8L302 149.9L329.1 139.5L356.2 129.1L383.3 119.3L410.4 108.9L437.6 98.5L464.7 88.6L491.8 78.3L518.9 67.9L546 58" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 246.5L85.1 238.9L112.2 231.4L139.3 223.8L166.4 215.8L193.6 208.3L220.7 200.8L247.8 193.2L274.9 185.2L302 177.7L329.1 170.1L356.2 162.6L383.3 154.6L410.4 147L437.6 139.5L464.7 132L491.8 124L518.9 116.4L546 108.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Text 5,400 px tall</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="229.6" y="40" style="fill:var(--muted)">Same script, larger text: 7,200 px</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The worked example's 390-word script, through the two formulas copied from the Teleprompter page. At 5,400 px tall, 30 px a second gives 130 words a minute; with larger text (7,200 px) the same pace needs 40 px a second. The dashed lines mark a usual speaking pace of 130 to 160 words a minute.</figcaption></figure>
<!-- /fig:pace -->

Pace rises in a straight line with speed, and the taller layout needs a third more speed for the same pace.

## Where it is used

- **Video and social media.** Presenters read scripts to camera without looking down at notes.
- **Teaching.** Recorded lessons and lecture introductions stay on time and on topic.
- **Speeches and toasts.** Practising with a prompter at the right pace builds the rhythm you will use without one.
- **Language learning.** Reading aloud at a steady, slightly slow pace helps pronunciation and fluency practice.

## Common mistakes

- **Setting the speed before the text size.** Changing the size afterwards changes the height and the pace. Set the size first.
- **Ignoring the reading time.** If the page says 4:30 and you have 3 minutes, cut words rather than rushing.
- **Reading from the bottom of the screen.** Keep your eyes on the marked line near the top so you see what is coming.
- **Mirroring for a plain screen.** Mirror only for a beam-splitter glass rig; otherwise the text is unreadable.
- **No pauses in the script.** A blank line between paragraphs gives you a natural breath.

## Questions people ask

**Why does a slower speaker need a different speed for the same script?** The speed is fixed per second, so it has to match how quickly you get through the words. Set it from your own practice reading, not from a number online.

**Should the pace stay the same all the way through?** Not always. Slow down for key points with the Down key and pick up again after; the reading time shown assumes a steady speed.

**Does a phone change the numbers?** Yes. A narrow screen fits fewer words per line, so the same script is taller and needs a faster scroll.
