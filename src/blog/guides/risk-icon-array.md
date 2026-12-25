---
title: "Relative vs absolute risk: why '25 % lower' can mean 1 in 1,000"
seoTitle: "Relative vs absolute risk: what '25 % lower risk' means"
summary: "Why the same treatment effect sounds big as a relative risk and small as an absolute one, how pictures of 100 or 1,000 people make risks easier to understand, and how to make a fair one."
tools: [risk-icon-array, hazard-ratio-to-absolute-risk, nnt-calculator, odds-risk-ratio]
updated: 2026-12-19
sources:
  - "Gigerenzer G, Gaissmaier W, Kurz-Milcke E, Schwartz LM and Woloshin S (2007), Helping doctors and patients make sense of health statistics, Psychol Sci Public Interest 8: 53-96."
  - "Galesic M, Garcia-Retamero R and Gigerenzer G (2009), Using icon arrays to communicate medical risks: overcoming low numeracy, Health Psychol 28: 210-216. Ancker JS et al. (2006), Design features of graphs in health risk communication: a systematic review, J Am Med Inform Assoc 13: 608-618."
  - "The risks in this article are made up; the counts come from the tool's own code."
---

> **For learning, not medical advice.** The examples are made up. Ask your care team for the real numbers that apply to you.

The risk icon array tool draws 100 or 1,000 little people (or circles or squares) and colours the ones who have an event, for up to three groups side by side, with a plain sentence comparing them. It exports SVG and PNG for slides, leaflets or patient letters. This guide explains why pictures like this help and why the absolute numbers they show matter. To get absolute numbers from a trial's hazard ratio, use the [[hazard-ratio-to-absolute-risk|hazard ratio converter]]; for a number needed to treat, the [[nnt-calculator|NNT calculator]]; and to turn odds into risks, [[odds-risk-ratio|odds and risk ratios]].

## What it is

There are two ways to describe how much a treatment changes a risk:

- **Absolute change**: the difference in how many people out of 100 (or 1,000) have the event. From 8 in 100 to 6 in 100 is **2 fewer in 100**, or 2 percentage points.
- **Relative change**: the difference as a share of the starting risk. From 8 % to 6 % is 2 ÷ 8 = **25 % lower**.

Both are true, but they feel very different. "Cuts your risk by 25 %" sounds large whatever the starting point. If the starting risk is tiny, say 4 in 1,000, the same 25 % is just **1 fewer in 1,000**. Studies show that people, and many doctors, overrate a treatment when they see only the relative number.

An **icon array** shows the absolute numbers directly. Each icon is one person. Seeing 6 coloured people among 100, next to 8 among 100, makes clear both how small the risk is and how many people the treatment changes things for. Icon arrays help most for people who are less comfortable with numbers, and work better than pie charts or bars for this job.

Good practice, built into the tool:

- **Same total for every group** (100 or 1,000), so the pictures can be compared.
- **Filled icons together** makes counting easy; **scattered** shows that we cannot know *which* people will be affected.
- **Say what the event is and over what time**, such as "cancer comes back in 10 years".

## How to use it

1. Name each group and type its **risk** as a percentage (12 %), a proportion (0.12) or "12 in 100" (up to three groups).
2. Choose **out of 100 or 1,000 people**. Use 1,000 for risks under about 2 %.
3. Type what **the event is**, including the time.
4. Choose the **icons** (people, circles or squares) and the **arrangement** (filled first or scattered).
5. Read the pictures and the sentence giving both the absolute and relative change, then download the SVG or PNG.

## A worked example

A made-up leaflet compares cancer coming back within 10 years: **8 %** without a treatment and **6 %** with it.

- Out of 100: 8 people coloured in one picture, 6 in the other. The sentence says **2 fewer in 100** (2.0 percentage points), a **25 % relative** reduction.
- The number needed to treat is 1 ÷ 0.02 = **50**: 50 people take the treatment for 1 to avoid a recurrence; 6 have one anyway, and 44 would have been fine without it.

Now a rarer event: **0.4 %** without and **0.3 %** with. Out of 100, both pictures round to 0 coloured icons, which hides everything. Switch to 1,000: **4 against 3**, **1 fewer in 1,000**, still a "25 % lower" risk.

## Checked with the tools

The chart uses the tool's own `compare()` (`src/lib/sci/iconarray.ts`) to show how many fewer people per 1,000 a **25 % relative reduction** means, at starting risks from 0.1 % to 50 %.

<!-- fig:rel -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="People spared per 1,000 grow in a straight line with the starting risk: 1 at 0.4 per cent, 20 at 8 per cent and 125 at 50 per cent." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What "25 % lower risk" means per 1,000 people</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What "25 % lower risk" means per 1,000 people</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="168.2" y2="168.2" style="stroke:var(--line)"/><text x="52" y="172.2" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="94.3" y2="94.3" style="stroke:var(--line)"/><text x="52" y="98.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="155.6" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="253.2" x2="253.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="253.2" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="350.8" x2="350.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="350.8" y="259" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="448.4" x2="448.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="448.4" y="259" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Starting risk (%)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Fewer people with the event per 1,000</text><line x1="136.1" x2="136.1" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="140.1" y="62" text-anchor="start" style="fill:var(--muted)">8 %</text><path d="M59 242L60 242L61.9 240.5L63.9 240.5L65.8 239L67.8 239L72.6 236.1L77.5 234.6L87.3 231.7L97 227.2L106.8 224.3L116.6 219.8L136.1 212.5L155.6 205.1L175.1 197.7L204.4 185.9L253.2 168.2L302 150.4L350.8 131.2L399.6 112L448.4 94.3L497.2 76.6L546 57.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="59" cy="242" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="60" cy="242" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="61.9" cy="240.5" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="63.9" cy="240.5" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="65.8" cy="239" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="67.8" cy="239" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="72.6" cy="236.1" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="77.5" cy="234.6" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="87.3" cy="231.7" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="97" cy="227.2" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="106.8" cy="224.3" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="116.6" cy="219.8" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="136.1" cy="212.5" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="205.1" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="175.1" cy="197.7" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="185.9" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="168.2" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="150.4" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="131.2" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="399.6" cy="112" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="94.3" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="76.6" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="57.4" r="2.2" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">25 % relative reduction</text><circle cx="254.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="265.6" y="40" style="fill:var(--muted)">points</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The same 25 % relative reduction at starting risks from 0.1 % to 50 %, counted out of 1,000 with the tool's own rounding.</figcaption></figure>
<!-- /fig:rel -->

A 25 % relative cut always sounds the same, but it is 1 fewer in 1,000 at a 0.4 % starting risk and 125 fewer at 50 %.

## Where it is used

- **Patient decision aids** in cancer, heart disease and screening.
- **Consent forms and leaflets**, to show common and rare side effects honestly.
- **Teaching** medical students and journalists to read headlines about risk.

## Common mistakes

1. **Different totals for each picture.** 3 in 100 next to 30 in 1,000 looks like a bigger risk; keep the total the same.
2. **Out of 100 for very small risks.** Rounding hides them; use 1,000.
3. **Leaving out the time.** "8 % risk" means nothing without "in 10 years".
4. **Showing only the treated group.** The comparison is what people need.

## Questions people ask

**Should icons be people or shapes?** Studies find both work; people can feel more personal, shapes look calmer for serious topics.

**Why scatter the icons?** Grouping is easier to count; scattering reminds the reader that risk falls on people at random.

**Can I use the pictures in my own work?** Yes. You make them on your own device, and they are yours to use.
