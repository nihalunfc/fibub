---
title: "How PDF passwords work: open vs owner passwords, AES-256 and what limits really do"
seoTitle: "How PDF passwords work: open vs owner, explained"
summary: "What a PDF open password actually encrypts, why print and copy limits are only requests, how long a password needs to be, and how to share a locked file safely."
tools: [password-protect-pdf, redact-pdf, organise-pdf, watermark-pdf]
updated: 2026-12-07
sources:
  - "The lock follows the PDF Standard Security Handler, version 5 revision 6 (AES-256), in ISO 32000-2:2020, section 7.6 and algorithms 2.A, 2.B, 8, 9 and 10. Permission bit meanings are from table 22 of the same standard. Checked 2026-12-05 against the open-source PDF.js reader, which opens the result only with the password. Check the official source (ISO 32000-2) for the full text."
---

Payslips, tax forms, medical letters and contracts often travel as PDFs, and many people are asked to "send it password-protected". But a PDF can carry two different passwords and a set of limits, and they protect very different things. This guide explains what each one does inside the file, how strong the lock is, and how to share a locked PDF without giving the password away in the same message. Protect PDF adds the lock on your own device; nothing is uploaded. Before locking, take out anything the reader should never see with [[redact-pdf]], put the pages in order with [[organise-pdf]], or mark the copy as yours with [[watermark-pdf]].

## What it is

A PDF is a set of objects: page descriptions, text strings, fonts and images. **Encrypting** a PDF scrambles every string and stream with a key, so the file still has its structure but the content is unreadable without the key.

The PDF standard (ISO 32000-2) describes the **Standard Security Handler**. Its strongest form, version 5 revision 6, uses **AES-256**: a random 256-bit file key encrypts the content, and the passwords unlock that key. Each password is run through a deliberately slow hash (at least 64 rounds of SHA-2 and AES), so every guess costs an attacker real work.

There are two passwords:

- **Open (user) password.** Needed to decrypt the file at all. This is the real protection.
- **Owner password.** Lets someone change the permissions. Without it, a reader opens the file with the open password and is asked to respect the limits.

The **permissions** are a single number stored in the file, the /P value. Each allowed action is one bit: printing, copying, editing, comments, forms and page changes. With everything allowed, /P is −4; each action you switch off clears its bit. Honest PDF apps grey out the matching menu items, but the content is already decrypted on screen, so the limits are requests, not locks.

## How to use it

1. Choose your PDF. It is read on your device and never sent anywhere.
2. Type the password people will need to open the file. Tick "Show the passwords" to check it; the strength line under it says Short, Fair or Good.
3. Optional: open the limits section, type an owner password and untick any action you want PDF apps to block.
4. Press **Lock the PDF and download**. The new file has "-locked" added to its name.
5. Open the locked copy to check it asks for the password, and keep your original somewhere safe.

## A worked example

A small office sends a 3-page payslip each month. They lock it with the open password **river-lamp-orbit-47** (19 characters) and switch off editing and page changes, leaving printing and copying on.

- The permission number becomes **−1036** (all allowed would be −4; printing and copying off instead would be −2584).
- Opened without a password, the reader refuses. With a wrong password, it refuses again. With the right one, all 3 pages show, and the reader reports printing and copying allowed but editing and page changes not.

How strong is that? Suppose, generously, an attacker could test ten billion passwords a second. A random 12-character password from the 94 printable keyboard symbols has 94^12, about 4.76 × 10^23, possibilities: about **1.5 million years** to try them all. Eight random lowercase letters have 26^8, about 2.09 × 10^11: about **21 seconds**. Length beats cleverness.

They send the PDF by email and the password by text message, so someone who sees one channel does not have both.

## Checked with the tools

The example was run with the tool's own code (`src/lib/docs/pdfprotect.ts`) in Node. `permBits()` gave −4 for all allowed, −2584 with printing and copying off, and −1036 with editing and page changes off. `protectPdf()` locked a 3-page test PDF; the result carried /V 5, /R 6 and /P −1036. The PDF.js reader refused it with no password and with a wrong one (PasswordException), opened all 3 pages with the right one, read the page text back, and listed print and copy among the allowed actions. The guess counts are plain arithmetic, with the ten-billion-a-second rate our own assumption.

The chart below locks plain test PDFs of 1 to 50 pages with `protectPdf()` and the example's settings, and compares the file sizes. Locking adds a few hundred bytes per page in these small test files, because every string and stream gets its own starting block and padding and the file is written without compressed object streams.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="A 1-page test PDF grows from 0.84 to 2.19 KB when locked and a 50-page one from 10.71 to 23.54 KB, about 240 bytes more per extra page." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>File size before and after locking</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">File size before and after locking</text><line x1="58" x2="546" y1="218.5" y2="218.5" style="stroke:var(--line)"/><text x="52" y="222.5" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="150.8" y2="150.8" style="stroke:var(--line)"/><text x="52" y="154.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="83.2" y2="83.2" style="stroke:var(--line)"/><text x="52" y="87.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="222" y2="226" style="stroke:var(--muted)"/><text x="58" y="239" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="222" y2="226" style="stroke:var(--muted)"/><text x="155.6" y="239" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="253.2" x2="253.2" y1="222" y2="226" style="stroke:var(--muted)"/><text x="253.2" y="239" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="350.8" x2="350.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="350.8" y="239" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="448.4" x2="448.4" y1="222" y2="226" style="stroke:var(--muted)"/><text x="448.4" y="239" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="546" x2="546" y1="222" y2="226" style="stroke:var(--muted)"/><text x="546" y="239" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Pages (one line of text each)</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">File size (KB)</text><path d="M67.8 212.8L77.5 211.4L106.8 207.4L155.6 200.7L253.2 187.5L350.8 174.2L448.4 161L546 146" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M67.8 203.7L77.5 200.7L106.8 191.9L155.6 177.1L253.2 147.7L350.8 118.3L448.4 88.8L546 59.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:6 4"/><text x="74" y="40" style="fill:var(--muted)">Before</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">Locked with AES-256</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Plain test PDFs of 1 to 50 pages, locked by the tool's protectPdf() with the example's settings. Locking adds a 16-byte starting block and padding to every string and stream, and writes the file without compressed object streams. Real files with images grow by a smaller share.</figcaption></figure>
<!-- /fig:size -->

## Where it is used

- **Payroll and HR.** Sending payslips and offer letters to personal email addresses.
- **Accountants and tax preparers.** Exchanging returns and statements with clients.
- **Health and legal letters.** Sharing reports that contain personal details.
- **Students and job seekers.** Sending ID-free documents, such as transcripts, that should not be edited.
- **Internal reports.** Limiting casual copying of a draft before it is final, knowing the limits are only a request.

## Common mistakes

- **Relying on the owner password alone.** Without an open password, anyone can read the file; the limits only ask apps to behave.
- **Sending the password with the file.** Use a different channel: a call, a text or a chat.
- **Choosing a short or common password.** Use 12 or more characters, or a few unrelated words.
- **Losing the password.** It cannot be recovered or reset; nothing is stored anywhere. Keep the original unlocked copy safe.
- **Locking before redacting.** Encryption hides content only from people without the password. Anyone with it sees everything, so remove what they should not see first.

## Questions people ask

**Does locking a PDF change how it looks?** No. Pages, fonts and pictures are the same once opened.

**Are the limits worth setting at all?** Yes, for honest readers: they make the intent clear and stop accidental edits.

**Is AES-256 the same as "PDF 2.0 encryption"?** Revision 6 of the security handler is the AES-256 method described in the PDF 2.0 standard, ISO 32000-2.
