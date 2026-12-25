---
title: "Why every browser says Mozilla: how user-agent strings work"
seoTitle: "Why every browser says Mozilla: user-agent strings explained"
summary: "Where the odd words in a user-agent string come from, why Chrome now freezes its version at .0.0.0, what client hints are, and how to read a string from a log."
tools: [user-agent-reader, device-info, url-encoder, robots-txt-generator]
updated: 2026-12-06
sources:
  - "fibub's own parser, tested against the sample strings shown on the page. Real strings vary: check against your own logs. How strings are reduced: Chrome's User-Agent Reduction (developer.chrome.com/docs/privacy-sandbox/user-agent, checked 2026-12-05) and the Client Hints specification (WICG). Mozilla and Apple also send trimmed strings."
---

Open any web server log and every visit carries a line such as `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36`. That one line names four different browsers, yet it comes from Chrome. This article explains how the string grew so strange, which parts still tell you something, and how the User-agent reader picks it apart. To see everything your own device reports, open [[device-info]]; to tell crawlers which pages to skip, write a file with the [[robots-txt-generator|robots.txt generator]]; and to decode the odd `%20` codes in the same log lines, use the [[url-encoder]].

## What it is

A **user-agent string** is a line of text a browser sends in the `User-Agent` header of every request. It was meant to say "I am this browser, version so-and-so, on this system".

It filled up with borrowed names because of **browser sniffing**. In the 1990s many sites sent their best pages only to Netscape, whose string began `Mozilla/`. Other browsers copied `Mozilla` so they would get those pages too. Later, Safari's engine WebKit added `(KHTML, like Gecko)` to be treated like Firefox. Chrome, built on WebKit, kept `AppleWebKit` and `Safari`. Edge and Opera, built on Chrome, keep `Chrome` too. Each new browser had to look like the old ones, so the string only grew.

So reading one is a matter of order: look for the **most specific** name first. `Edg/` means Edge even though `Chrome/` is also there; `SamsungBrowser/` means Samsung Internet. The reader checks about twenty such names before falling back to Chrome or Safari.

The parts that still say something useful:

- **The platform in brackets**: `Windows NT 10.0`, `Android 14`, `iPhone OS 17_5`, `Macintosh`.
- **The browser token**: `Firefox/128.0`, `Edg/126.0.2592.81`, `CriOS/` (Chrome on iPhone).
- **`Mobile`**: usually a phone rather than a tablet.

**User-agent reduction.** Because the full string helped sites recognise a visitor without cookies, Chrome began freezing parts of it. The version now ends in `.0.0.0`, Android phones all claim `Android 10; K`, and Macs always say `10_15_7`. Firefox and Safari trim theirs too. Exact details are now offered only through **client hints**: extra `Sec-CH-UA` headers, or `navigator.userAgentData` in a script, which a browser gives out only when a site asks.

## How to use it

1. Copy one user-agent string from a log, an analytics export or a bug report.
2. Paste it into the box. The table fills in at once: browser, engine, system, device type, model and whether the string is reduced.
3. Read the notes under the table. They explain frozen numbers, iPhone engines and other traps.
4. Press a sample button (Chrome, Safari, Firefox, Samsung phone, Googlebot) to compare a known string.
5. Press **Read my own browser** to see your own string and, where the browser offers them, its client hints.

## A worked example

Three strings from an imaginary log:

- `Mozilla/5.0 (Android 14; Mobile; rv:128.0) Gecko/128.0 Firefox/128.0` (68 characters). The reader gives **Firefox 128.0, Gecko engine, Android 14, a phone**, with no model. Firefox for Android never names the handset.
- `Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.54 Mobile/15E148 Safari/604.1` (142 characters). This is **Chrome 126.0.6478.54 on iOS 17.5, an iPhone**, but the engine is **WebKit 605.1.15**, because every iPhone browser must use Apple's engine. This string is not reduced, so the full version shows.
- `curl/8.5.0` (10 characters). No browser at all: the reader calls it a **command-line client**, filed with robots and crawlers.

Compare the reduced Chrome sample `... (Linux; Android 10; K) ... Chrome/126.0.0.0 Mobile ...`: the reader shows Android 10 and model "K", then flags the string as reduced, because both are placeholders.

## Checked with the tools

Every result above came from the reader's own parser, `parseUA()` in `src/lib/dev/ua.ts`, run in Node on the six sample strings from the tool page and the three strings in the example. Checking them turned up one fault, now fixed: Firefox for Android writes `Android 14; Mobile;`, and the parser took the word "Mobile" for the phone model. It now leaves the model empty, and a check for this string runs with the tool's tests.

The chart shows how long the nine strings are. Length says little about content: the 142-character Chrome on iPhone string has fewer real facts than the 68-character Firefox one, because so much of it is borrowed names.

<!-- fig:length -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 250" role="img" aria-label="From 10 characters (curl) to 142 (Chrome on iPhone)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Nine user-agent strings, by length</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Nine user-agent strings, by length</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--line)"/><text x="52" y="208" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="150.3" y2="150.3" style="stroke:var(--line)"/><text x="52" y="154.3" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="96.5" y2="96.5" style="stroke:var(--line)"/><text x="52" y="100.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="42.8" y2="42.8" style="stroke:var(--line)"/><text x="52" y="46.8" text-anchor="end" style="fill:var(--muted)">150</text><line x1="85.1" x2="85.1" y1="204" y2="208" style="stroke:var(--muted)"/><text x="85.1" y="221" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="139.3" x2="139.3" y1="204" y2="208" style="stroke:var(--muted)"/><text x="139.3" y="221" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="193.6" x2="193.6" y1="204" y2="208" style="stroke:var(--muted)"/><text x="193.6" y="221" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="247.8" x2="247.8" y1="204" y2="208" style="stroke:var(--muted)"/><text x="247.8" y="221" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="204" y2="208" style="stroke:var(--muted)"/><text x="302" y="221" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="356.2" x2="356.2" y1="204" y2="208" style="stroke:var(--muted)"/><text x="356.2" y="221" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="410.4" x2="410.4" y1="204" y2="208" style="stroke:var(--muted)"/><text x="410.4" y="221" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="464.7" x2="464.7" y1="204" y2="208" style="stroke:var(--muted)"/><text x="464.7" y="221" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="518.9" x2="518.9" y1="204" y2="208" style="stroke:var(--muted)"/><text x="518.9" y="221" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--muted)"/><text x="302" y="242" text-anchor="middle" style="fill:var(--ink)">String (shortest to longest)</text><text transform="translate(14 118) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Characters</text><circle cx="85.1" cy="193.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="139.3" cy="130.9" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="193.6" cy="126.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="247.8" cy="120.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="84.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="356.2" cy="84.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="410.4" cy="71.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="58.9" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="518.9" cy="51.4" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="242" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Length of the nine strings read in this article: 1 curl, 2 Firefox on Android, 3 Googlebot, 4 Firefox on Linux, 5 Chrome on Windows, 6 Reduced Chrome on Android, 7 Samsung phone, 8 Safari on iPhone, 9 Chrome on iPhone. Each was read by the User-agent reader's own parser; the longest strings carry the most borrowed tokens, not the most facts.</figcaption></figure>
<!-- /fig:length -->

## Where it is used

- **Web analytics and logs.** Splitting visits by browser and phone versus computer helps decide what to test.
- **Bug reports.** A string pasted into a ticket tells a developer the browser and system without a long back-and-forth.
- **Spotting robots.** Crawlers such as Googlebot and tools such as curl name themselves, though anyone can fake a name.
- **Support desks.** Asking a customer to read out their string is quicker than asking which browser version they run.

## Common mistakes

- **Trusting the name.** Any program can send any text. Check a claimed Googlebot with a reverse DNS lookup before treating it as Google.
- **Reading `Chrome` as Chrome.** Edge, Opera, Samsung Internet and many others include it. Look for their own name first.
- **Reading Windows 10 as Windows 10.** Windows 11 also sends `Windows NT 10.0`, so the string cannot tell them apart.
- **Taking `Android 10; K` literally.** It is a fixed placeholder in reduced Chrome strings, not a real phone or Android version.

## Questions people ask

**Does changing my user agent make me anonymous?** No. Sites can still see your screen size, language, fonts and much more. It mainly changes which version of a page you are sent.

**Why does my Mac say 10.15.7 when I run a newer macOS?** Browsers froze the number so sites that compared versions badly would not break, and so the string gives away less.

**Will user-agent strings go away?** Not soon. Too many sites read them, so browsers keep sending a reduced string and move the details into client hints.
