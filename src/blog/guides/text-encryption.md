---
title: "How passphrase encryption works: AES-GCM, salt and PBKDF2 in plain words"
seoTitle: "How passphrase encryption works: AES-GCM and PBKDF2"
summary: "How a passphrase becomes a key, what the salt and IV are for, why the same message never locks the same way twice, and why the passphrase matters most."
tools: [text-encryption, password-generator, password-strength, hash-checker]
updated: 2026-12-07
sources:
  - "AES-GCM (NIST SP 800-38D) and PBKDF2 with HMAC-SHA-256 (RFC 8018) as built into the Web Crypto API of your browser. The 600,000 rounds follow OWASP's Password Storage Cheat Sheet figure for PBKDF2-HMAC-SHA256 (checked 2026-12-05). The packing format (fibub1, salt, IV, ciphertext) is fibub's own and is described in the guide. fibub has not had this tool audited by a third party: for secrets that could cause serious harm, use well-known tools such as GnuPG or age."
---

Encrypting text with a passphrase means turning a readable message into a string that looks like noise, which only someone who knows the passphrase can turn back. This guide explains the three parts that make that safe: a slow key recipe, a random salt and nonce, and a built-in tamper check. It is for anyone who wants to keep a note, a recovery code or a message private, and for students meeting real cryptography for the first time. A strong passphrase matters most, so make one with [[password-generator]] and test it with [[password-strength]]; to prove a file has not changed rather than hide it, use [[hash-checker]].

## What it is

A cipher such as **AES-256** needs a key of exactly 256 random bits. A passphrase like "orbit lantern cobalt meadow" is not that, so it goes through a **key derivation function** first:

**key = PBKDF2(passphrase, salt, 600,000 rounds, SHA-256)**

- **PBKDF2** runs a hash function over and over. Each guess an attacker makes costs those same 600,000 rounds, so guessing billions of passphrases becomes very slow.
- The **salt** is 16 random bytes, made fresh for every lock. Two people with the same passphrase still get different keys, and an attacker cannot pre-compute a table of common passphrases.

Then **AES-GCM** encrypts the message with that key and a 12-byte random **IV** (initial value, also called a nonce). GCM adds a 16-byte **authentication tag**: a check that fails if a single bit of the locked text, salt or IV is changed, so unlocking refuses rather than giving you altered words.

The output packs it all together: `fibub1.` + the number of rounds + `.` + base64url of salt (16 bytes) + IV (12 bytes) + encrypted text and tag. Base64url turns every 3 bytes into 4 letters, digits, `-` or `_`, so the string is safe to paste into email or chat. Its length is

**14 + ⌈(44 + message bytes) × 4 ÷ 3⌉ characters**

where 44 is the salt, IV and tag together, and 14 is the `fibub1.600000.` prefix.

## How to use it

1. Open the text encryption page and choose Lock text.
2. Type or paste the message, then the passphrase twice; a hint says whether the passphrase looks weak.
3. Press Lock it, then copy the result or save it as a .txt file.
4. To read it later, choose Unlock text, paste the whole string, type the passphrase and press Unlock it.

## A worked example

Sam locks the note **"Meet at 6 pm, gate B"** with the passphrase **"orbit lantern cobalt meadow"**.

- The note is 20 characters of plain English, so **20 bytes**. Letters with accents or symbols such as ₹ take 2 or 3 bytes each.
- Bytes packed: 16 + 12 + 20 + 16 = **64 bytes**.
- 64 × 4 ÷ 3 = 85.3, rounded up to **86 characters** of base64url, plus the 14-character prefix: **100 characters** in all.

Sam presses Lock it again with the same note and passphrase. The string is completely different, because the salt and IV are new; both still unlock to the same note. Typing "meadows" instead of "meadow" fails, and so does changing one character near the end of the string: the tag no longer matches.

The four-word passphrase gets the "strong" hint because it has 4 words. Its real strength depends on the words being picked at random, not taken from a song or saying.

## Checked with the tools

Everything above was run with the tool's own code (`src/lib/dev/crypt.ts`) in Node 22, which has the same Web Crypto as browsers. `lock()` returned a 100-character string starting `fibub1.600000.`, a second `lock()` gave a different string, `unlock()` returned the note with the right passphrase and "wrong" with "meadows" or with one changed character, and `passHint()` rated the passphrase strong. Key making took under a tenth of a second on our test machine; phones take longer.

The chart locks notes of 0 to 200 characters with the same `lock()` and measures what comes out.

<!-- fig:length -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="An empty note locks to 73 characters, a 100-character English note to 206 and 200 characters to 340; 100 rupee signs need 473." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How long the locked text is</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How long the locked text is</text><line x1="58" x2="546" y1="196.5" y2="196.5" style="stroke:var(--line)"/><text x="52" y="200.5" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="155.8" y2="155.8" style="stroke:var(--line)"/><text x="52" y="159.8" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="115.2" y2="115.2" style="stroke:var(--line)"/><text x="52" y="119.2" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="74.6" y2="74.6" style="stroke:var(--line)"/><text x="52" y="78.6" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="232" y2="236" style="stroke:var(--muted)"/><text x="180" y="249" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="424" x2="424" y1="232" y2="236" style="stroke:var(--muted)"/><text x="424" y="249" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Characters in the note</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Characters to copy</text><path d="M58 222.3L82.4 219.6L106.8 216.8L131.2 214.1L155.6 211.5L180 208.6L204.4 206L228.8 203.4L253.2 200.5L277.6 197.9L302 195.2L326.4 192.4L350.8 189.8L375.2 187.1L399.6 184.3L424 181.6L448.4 179L472.8 176.1L497.2 173.5L521.6 170.9L546 168" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 222.3L82.4 214.1L106.8 206L131.2 197.9L155.6 189.8L180 181.6L204.4 173.5L228.8 165.4L253.2 157.3L277.6 149.1L302 141L326.4 132.9L350.8 124.8L375.2 116.6L399.6 108.5L424 100.4L448.4 92.3L472.8 84.1L497.2 76L521.6 67.9L546 59.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Plain English (1 byte each)</text><line x1="278.4" x2="290.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="294.4" y="40" style="fill:var(--muted)">₹ signs (3 bytes each)</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Length of the string the tool's lock() returns for notes of 0 to 200 characters, in plain English letters and in ₹ signs. The fixed part is the prefix, salt, IV and tag; after that every 3 bytes of message add 4 characters.</figcaption></figure>
<!-- /fig:length -->

## Where it is used

- **Recovery codes and notes.** Keep backup codes in a cloud note without the provider being able to read them.
- **Sending one secret.** Send the locked string by email and the passphrase by a different route, such as a phone call.
- **Teaching.** Salt, nonce and tag are the same building blocks used in messaging apps and disk encryption.
- **Printed backups.** A locked string can be printed and stored, then typed back in.

## Common mistakes

- **A short or famous passphrase.** The rounds slow guessing, but "Summer24" is still among the first guesses. Use four or more random words.
- **Sending the passphrase with the message.** If both travel together, anyone who sees one sees both.
- **Cutting the string.** Missing even one character breaks it. Copy it whole.
- **Forgetting the passphrase.** There is no reset. Store it somewhere safe, such as a password manager.

## Questions people ask

**Is AES-256 breakable?** No practical attack on AES itself is known. Real failures come from weak passphrases, malware on the device, or the passphrase being shared carelessly.

**Why does the same text give a different result each time?** The salt and IV are random every time, so nobody can tell that two locked strings hold the same message.

**What is the difference between hashing and encrypting?** A hash is one-way: you can check text against it but not get the text back. Encryption is two-way with the right key.
