---
name: File encryption
num: 3704
shelf: everyday
code: T1574
section: passwords
title: "File encryption: encrypt a file with a password online"
summary: "Lock any file with a password using AES-256 in your browser, and unlock it again later. The file never leaves your device. A forgotten password cannot be recovered."
status: live
ads: false
order: 3704
icon: sliders
works: offline
updated: 2026-12-08
related: [text-encryption, password-generator, hash-checker]
sources:
  - "PBKDF2-HMAC-SHA-256 (RFC 8018) with 600,000 iterations, the figure in the OWASP Password Storage Cheat Sheet (2023), and AES-256-GCM (NIST SP 800-38D), both through the browser's Web Crypto API, checked 2026-12-07. The FIBUBENC1 file layout is fibub's own and is written out in the guide. fibub has not had this tool audited by a third party: for secrets that could cause serious harm, use well-known tools such as GnuPG or age."
flow:
  - { icon: file, label: "Pick files" }
  - { icon: lock, label: "Password" }
  - { icon: download, label: "Save" }
---

## What it does

This tool locks any file, such as a photo, a PDF, a spreadsheet or a zip, with a password, so only someone who knows the password can open it. You choose one or more files, type a password, and get back locked copies ending in `.fibubenc`. To open one again, switch to **Unlock files**, choose it and type the same password; the original file comes back with its original name.

Everything runs in your browser. The file and the password are never uploaded and are not stored. **If you forget the password, the file cannot be recovered by anyone, including fibub.** For locking a short message instead of a file, use [[text-encryption]]; to make a strong password use [[password-generator]]; to check that a file is unchanged use [[hash-checker]].

## How to use it

1. Choose **Lock files**, pick one or more files, and type a password twice. The strength note tells you if it is weak.
2. Press **Lock files** and download each locked copy.
3. Keep the password safe, and check that a locked copy unlocks before you delete the original.
4. To open a file, choose **Unlock files**, pick the `.fibubenc` file, type the password and download the result.

## What each part does

- **Password**: turns into the encryption key with PBKDF2 (SHA-256, 600,000 rounds, OWASP 2023) and a random salt. The rounds make each guess slow for an attacker.
- **Strength note**: estimates the strength of the password you type and nudges you to make it longer.
- **Locked file name**: the original name is stored inside the locked data, so someone who finds the file cannot read the name.
- **Several files**: each is locked separately with its own random salt and nonce.

## The file format

The `.fibubenc` file is plain bytes: the 9 letters `FIBUBENC1`, the number of PBKDF2 rounds (4 bytes), a 16-byte random salt, a 12-byte random IV, then the AES-256-GCM output (data plus a 16-byte check tag). The data inside is the length of the name (2 bytes), the name, then the file contents. The first 41 bytes are also covered by the check tag, so changing any of them makes unlocking fail. The format is simple on purpose, so anyone can write a program to open the files.

## Worked example

Lock a 5,000-byte file called notes.txt. The locked file is 41 bytes of header, 2 bytes for the name length, 9 bytes for the name `notes.txt`, 5,000 bytes of content and a 16-byte tag, so 5,068 bytes in total. Unlocking with the same password gives back notes.txt with all 5,000 bytes. A wrong password, or a locked file changed by even one bit, is refused.

## FAQs

**What if I forget the password?** The file is lost. There is no reset and no backdoor. Write the password down somewhere safe.

**Is this safe enough for secrets?** It uses standard strong methods from your browser. fibub has not had it audited, so for secrets that could cause serious harm use well-known tools such as GnuPG or age. A strong password matters most.

**How big a file can I lock?** Locking happens in memory, so keep files under about 500 MB; large files need a computer with enough free memory.

**Can I open the file in another program?** Not directly. The format is fibub's own and is written above. Keep this page's address with the password hint if you may need it later.
