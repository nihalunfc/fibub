---
name: Text encryption
num: 3152
shelf: everyday
code: T1133
section: passwords
title: "Text encryption: lock and unlock text with a passphrase online"
summary: "Lock any text with a passphrase into one string you can copy, send or store, and unlock it again later. Uses AES-256-GCM and PBKDF2 in your browser, so nothing is uploaded. A lost passphrase cannot be recovered."
status: live
ads: false
order: 3152
icon: sliders
works: offline
updated: 2026-12-05
related: [password-generator, password-strength, base64-converter, hash-checker]
sources:
  - "AES-GCM (NIST SP 800-38D) and PBKDF2 with HMAC-SHA-256 (RFC 8018) as built into the Web Crypto API of your browser. The 600,000 rounds follow OWASP's Password Storage Cheat Sheet figure for PBKDF2-HMAC-SHA256 (checked 2026-12-05). The packing format (fibub1, salt, IV, ciphertext) is fibub's own and is described in the guide. fibub has not had this tool audited by a third party: for secrets that could cause serious harm, use well-known tools such as GnuPG or age."
flow:
  - { icon: pencil, label: "Type text" }
  - { icon: lock, label: "Passphrase" }
  - { icon: check, label: "Lock it" }
  - { icon: copy, label: "Copy" }
---

## What it does

This tool turns a piece of text into scrambled text that only someone with your passphrase can read. You type or paste a message, choose a passphrase, and get one string that starts with `fibub1.` which you can copy, email, store in a note or print. To read it again, paste the string back, switch to **Unlock text** and type the same passphrase.

It uses the encryption built into your browser (AES-256-GCM, with the key made from your passphrase by PBKDF2 and a random salt). The page sends nothing and stores nothing; close it and the text and passphrase are gone. **A lost passphrase cannot be recovered by anyone, including fibub.**

To make a long random passphrase, use [[password-generator]]; to check one, [[password-strength]]; and to confirm a file or text has not changed, [[hash-checker]].

## How to use it

1. Choose **Lock text**, type your message and a passphrase, and type the passphrase again to catch typing slips.
2. Press **Lock it**. Copy the result or download it as a .txt file.
3. To open it later, choose **Unlock text**, paste the whole string, type the passphrase and press **Unlock it**.

## What each part does

- **Passphrase**: the only secret. Use at least 12 characters or four or more random words. A short or common one can be guessed by a computer.
- **Random salt and IV**: every lock gives a different string even for the same text and passphrase, which stops anyone matching two messages.
- **600,000 rounds**: the key is made slowly on purpose (a moment's wait) so that guessing passphrases takes an attacker a very long time.
- **Tamper check**: GCM mode detects any change. If even one character of the locked text is altered, unlocking fails instead of giving wrong text.

## Worked example

Locking the 5-letter word "Hello" gives a string of 80 characters: the 14-character start `fibub1.600000.`, then 66 characters that hold 16 bytes of salt, 12 bytes of IV, the 5 bytes of text and a 16-byte check. Longer text gives a longer string, and every lock of the same word gives a different one. Unlocking with the right passphrase gives "Hello" back; a wrong passphrase gives "Could not unlock".

## FAQs

**Can fibub recover my passphrase?** No. It is never sent to fibub. If you forget it, the text cannot be opened.

**Is this safe enough for real secrets?** The method is standard and strong, and the strength comes mostly from your passphrase. The tool itself has not been audited, and anyone with access to your device could read the page while you type. For high-stakes secrets use an audited tool.

**Can I open it in another program?** The string is fibub's own format, so use this page to open it. Keep the page's address, or save this tool for offline use.

**Does it work for files or images?** No, only text. For files, use a file archiver with encryption.
