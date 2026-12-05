---
name: User-agent reader
num: 3145
shelf: everyday
code: T1126
section: web-servers
title: "User agent reader: what browser, device and system is behind a user-agent string?"
summary: "Paste any user-agent string to see the browser, version, engine, operating system and device type, or read your own browser's. Explains why Chrome now hides details and what client hints are. Nothing is sent or stored."
status: live
ads: false
order: 3145
icon: sliders
works: offline
updated: 2026-12-05
related: [device-info, robots-txt-generator, url-encoder]
sources:
  - "fibub's own parser, tested against the sample strings shown on the page. Real strings vary: check against your own logs. How strings are reduced: Chrome's User-Agent Reduction (developer.chrome.com/docs/privacy-sandbox/user-agent, checked 2026-12-05) and the Client Hints specification (WICG). Mozilla and Apple also send trimmed strings."
flow:
  - { icon: pencil, label: "Paste text" }
  - { icon: search, label: "Read it" }
  - { icon: check, label: "See parts" }
  - { icon: copy, label: "Copy" }
---

## What it does

A user-agent string is a line of text that a browser sends with every page request. It looks like `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ... Chrome/126.0.0.0 Safari/537.36`. This tool pulls it apart into the **browser and version**, the **engine** (Blink, WebKit or Gecko), the **operating system**, the **device type** (desktop, phone, tablet, TV, console or robot) and, where the string gives it, the phone model.

It also reads your own browser on request and explains why modern strings often hide details. The text is read on your device and goes nowhere. To see more about your device, use [[device-info]]; for the next steps for a web page, see [[url-encoder]] and [[meta-tag-maker]].

## How to use it

1. Paste a string from a server log, an analytics export or a bug report. A reduced Chrome example is already in the box.
2. Read the table. Notes underneath explain anything odd, such as a frozen version number.
3. Try the sample buttons to compare Chrome, Safari, Firefox, a Samsung phone and Googlebot.
4. Press **Read my own browser** to put your own string in the box. You also see the client hints your browser offers. They are shown on the screen only.

## What each result means

- **Browser**: the program. Edge, Opera and Samsung Internet are built on Chrome's code and say "Chrome" too, so the tool looks for their own names first.
- **Engine**: the part that draws pages. Every browser on iPhone and iPad uses WebKit, even one called Chrome or Firefox.
- **System**: Windows always reads "10 or 11" because both send NT 10.0; Macs always say 10.15.7.
- **Reduced string**: yes when the version ends in .0.0.0 or an Android phone shows only "K".

## Worked example

The pre-filled string is `Mozilla/5.0 (Linux; Android 10; K) ... Chrome/126.0.0.0 Mobile Safari/537.36`. The tool reports Chrome 126.0.0.0, the Blink engine, Android 10, a phone, and "Reduced: yes", because Chrome hides the real Android version and the model behind "Android 10; K".

## FAQs

**Why does Chrome show 126.0.0.0?** Chrome froze the minor numbers in its string so sites cannot use them to recognise you. The real build is only offered through client hints.

**What are client hints?** Short headers (`Sec-CH-UA` and friends) and a script object (`navigator.userAgentData`) that give browser details only when a site asks and the browser agrees. Firefox and Safari do not offer them.

**Can the string be faked?** Yes. Any program can send any text, so treat it as a hint, never as proof. Robots often pretend to be Googlebot.

**Is my own string stored?** No. It is read, shown on the screen and forgotten when you leave. Nothing is uploaded.
