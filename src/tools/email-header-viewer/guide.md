---
name: Email header viewer
num: 3557
shelf: everyday
code: T1457
section: web-servers
title: "Email header viewer: read and check an email's headers"
summary: "Paste raw email headers to see who sent it, the route it took, how long each hop took, and whether SPF, DKIM and DMARC passed. Spots common phishing signs."
status: live
ads: false
order: 3557
icon: search
works: offline
updated: 2026-12-07
related: [dns-record-maker, link-cleaner, user-agent-reader]
sources:
  - "RFC 5322 (message format), RFC 2047 (encoded words), RFC 8601 (Authentication-Results), RFC 7208 (SPF), RFC 6376 (DKIM), RFC 7489 (DMARC), checked 2026-12-07. Drawings are fibub's own."
flow:
  - { icon: copy, label: "Copy" }
  - { icon: file, label: "Paste" }
  - { icon: check, label: "Read" }
---

## What it does

Every email carries a block of headers that most mail apps hide. They show which servers handled the message, when, and whether the sender's domain vouched for it. This tool reads that block for you. It joins folded lines, decodes names and subjects that are encoded (the odd `=?UTF-8?B?...?=` text), and lists From, To, Subject, Date, Message-ID and Return-Path in plain form.

It then lists each Received hop from oldest to newest with the time between hops and the total delay, explains the SPF, DKIM and DMARC results in one line each, and points out common phishing signs such as a Reply-To on a different domain or a display name that shows another address. Nothing is looked up online: it only reads what you paste. To set up the sender's own records see [[dns-record-maker]], to tidy a suspicious link see [[link-cleaner]], and for another kind of text clue see [[user-agent-reader]].

## How to use it

1. Get the headers: in Gmail choose "Show original" and copy it, in Outlook web use "View message source". Steps are shown on the page.
2. Paste them into the box. The report appears as you paste.
3. Read the Checks section first, then the route.
4. Press "Copy a summary" to paste it into a support ticket or a message to your IT team.

## What each part means

- **SPF**: whether the server that sent the mail is on the domain's approved list.
- **DKIM**: whether the message carries a valid signature from the domain, so it was not changed on the way.
- **DMARC**: whether the visible From domain passed its own rules using SPF or DKIM.
- **Received hops**: each server that passed the message on. The time gap shows where it waited.
- **Reply-To**: where a reply goes. If it differs from From, be careful.

## Worked example

Use "Try an example". The message has two hops, 7 seconds apart, so the total delay is 7 seconds. SPF and DKIM pass, but DMARC fails and the Reply-To is on another domain. The tool shows a warning for each. The subject shows as "Café menu for you", decoded from its encoded form.

## FAQs

**Can this prove an email is fake?** No. It reads common signs. A clean report does not prove a message is safe, and a warning has innocent causes too, such as mailing services.

**Is my email sent anywhere?** No. Parsing happens in this page and works offline once loaded.

**Why are some times missing?** Some servers write dates in unusual formats. The tool then skips the delay for that hop.

**Why is there no Authentication-Results?** The header is added by the receiving server. If you copied only part of the message, it may be missing. Copy the full original source.

**Should I paste private mail?** You can, since nothing leaves your device, but headers can include addresses, so share the summary with care.
