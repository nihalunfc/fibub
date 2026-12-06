---
title: "What an HMAC signature proves, and why bcrypt is slow on purpose"
seoTitle: "HMAC signatures and bcrypt cost, explained"
summary: "How a keyed HMAC proves a webhook was not changed, why a plain hash cannot, and how bcrypt's salt and cost factor protect stored passwords."
tools: [hmac-bcrypt, hash-checker, password-generator, jwt-decoder]
updated: 2026-12-06
sources:
  - "HMAC: RFC 2104; test vectors from RFC 2202 (SHA-1) and RFC 4231 (SHA-2). bcrypt: Provos and Mazieres, 'A Future-Adaptable Password Scheme' (USENIX 1999); test vector from the OpenBSD bcrypt tests. Checked 2026-12-05."
---

Two ideas sit behind most "is this genuine?" and "is this password right?" checks on the web: the HMAC, which signs a message with a shared secret, and bcrypt, which stores a password so that it is slow to guess. This article explains both, for developers wiring up webhooks and anyone curious about logins. For a hash with no key, such as a download checksum, use the [[hash-checker]]; to make a strong password before hashing it, use the [[password-generator]]; and to read the parts of a signed token, try the [[jwt-decoder]].

## What it is

**A hash** such as SHA-256 turns any input into a fixed-length fingerprint (32 bytes for SHA-256). Change one character and the fingerprint changes completely. But anyone can compute it, so a hash alone proves nothing about who sent a message: an attacker who changes the message just computes a fresh hash.

**An HMAC** (hash-based message authentication code, RFC 2104) mixes a **secret key** into the hash in two rounds:

HMAC(K, m) = H((K ⊕ opad) ‖ H((K ⊕ ipad) ‖ m))

Here H is the hash (say SHA-256), K is the key padded to the hash's block size, ⊕ is bitwise XOR, ‖ means "joined to", and ipad and opad are two fixed byte patterns. Without K nobody can make the right output, and the two rounds block tricks that work on a plain "hash of key plus message".

**bcrypt** solves a different problem. A website should never store your password, only something it can check against. A fast hash is a poor choice because attackers with a leaked database can try billions of guesses a second. bcrypt is built to be slow and adjustable:

- A random 16-byte **salt** is mixed in, so two people with the same password get different hashes and pre-computed tables are useless.
- The **cost** sets the work: 2^cost rounds of key setup. Each step up doubles the time for the site, and for every guess an attacker makes.
- Everything needed to check is stored in one 60-character string: `$2b$` (version), the cost, 22 characters of salt, then 31 of hash.

## How to use it

1. On the [[hmac-bcrypt|HMAC and bcrypt page]], stay on the **HMAC** tab and paste the exact message, byte for byte.
2. Type the secret key, and set **Key as** to Hex bytes if your provider gives the key in hex.
3. Pick the **Hash** (SHA-256 unless the API says otherwise) and the **Output** your provider uses, hex or Base64. Compare the result with the signature header.
4. For passwords, switch to the **bcrypt** tab, type a test password, choose a cost from 4 to 14 and press **Make hash**.
5. To check a password, paste a stored hash in the second box and press **Check**. Use a made-up password, never one you still use.

## A worked example

A shop receives a payment webhook with the body `{"id":42,"status":"paid"}` and shares the signing key `demo-signing-key` with the payment service (both made up for this example).

- With HMAC-SHA256 and hex output the page gives `f4198f8f89d268e193c225e920f6ba93326733a4f7f90fb84626f6bd458ae4ae`. In Base64 the same 32 bytes read `9BmPj4nSaOGTwiXpIPa6kzJnM6T3+Q+4Rib2vUWK5K4=`.
- If the header matches, the body was not changed and came from someone who knows the key.
- Change `42` to `43` and the HMAC becomes `cb1481854dbf9ad105873dc50793fb209f2ccb371b9da10adc09e8d861463024`: no pattern links the two.

For bcrypt, hashing the same password twice at cost 10 gives two different strings, because each has its own salt. Both still pass **Check**, because the check reads the salt and cost back out of the stored string.

## Checked with the tools

The HMAC values came from the tool's own helper (`hmacHex` in `src/lib/sec/hmac.ts`, which uses the browser's Web Crypto just as the page does) run in Node, and match `openssl dgst -sha256 -hmac`. The same run reproduced RFC 4231 test case 2 and the OpenBSD bcrypt test pair from the tool page. The chart times bcryptjs, the library the page loads, at costs 4 to 12.

<!-- fig:cost -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="bcrypt time per hash measured at costs 4 to 12: about 1.5 ms at cost 4 and 260.4 ms at cost 12, close to doubling per step." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Each step of bcrypt cost doubles the time</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Each step of bcrypt cost doubles the time</text><line x1="58" x2="546" y1="166.7" y2="166.7" style="stroke:var(--line)"/><text x="52" y="170.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="99.2" y2="99.2" style="stroke:var(--line)"/><text x="52" y="103.2" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="119" x2="119" y1="232" y2="236" style="stroke:var(--muted)"/><text x="119" y="249" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="180" x2="180" y1="232" y2="236" style="stroke:var(--muted)"/><text x="180" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="241" x2="241" y1="232" y2="236" style="stroke:var(--muted)"/><text x="241" y="249" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="363" x2="363" y1="232" y2="236" style="stroke:var(--muted)"/><text x="363" y="249" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="424" x2="424" y1="232" y2="236" style="stroke:var(--muted)"/><text x="424" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="485" x2="485" y1="232" y2="236" style="stroke:var(--muted)"/><text x="485" y="249" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">bcrypt cost</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Time per hash (ms, log scale)</text><path d="M58 222.3L119 204L180 185.3L241 171.8L302 152L363 131.8L424 112.2L485 91.5L546 71.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 222.3L119 201.9L180 181.6L241 161.3L302 141L363 120.7L424 100.4L485 80.1L546 59.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Measured (bcryptjs, one laptop core)</text><line x1="343.2" x2="355.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:4 4"/><text x="359.2" y="40" style="fill:var(--muted)">Doubling from cost 4</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Time to make one bcrypt hash with bcryptjs (the library the page uses) in Node on one laptop core, best of a few runs. Cost 10 took about 64.1 ms and cost 12 about 260.4 ms. Your phone or computer will be faster or slower, but the doubling is the same.</figcaption></figure>
<!-- /fig:cost -->

Going from cost 10 to 12 makes each login about four times slower for the site, which is barely noticed once, and makes every guess four times dearer for an attacker, which adds up over billions of guesses.

## Where it is used

- **Webhooks and APIs:** payment, chat and code-hosting services sign each request body with HMAC-SHA256 so the receiver can reject forged calls.
- **Signed tokens:** JSON Web Tokens with the HS256 algorithm are an HMAC over the token's header and body.
- **Login systems:** many web frameworks store passwords as bcrypt hashes by default.

## Common mistakes

- **Signing a changed body.** Many frameworks parse JSON and re-print it, which changes spaces and key order. Compute the HMAC over the raw bytes you received.
- **Mixing hex and Base64.** The same signature looks completely different in each. Match the provider's format before deciding it is wrong.
- **Comparing with plain `==` in code.** Use a constant-time compare so the time taken does not leak how many characters matched.
- **Using SHA-256 alone for passwords.** It is far too fast. Use bcrypt, scrypt or Argon2.
- **Passwords over 72 bytes.** bcrypt ignores the rest, so two long passwords that share their first 72 bytes match each other.

## Questions people ask

**Can an HMAC be reversed to get the message or the key?** No. It is a one-way fingerprint. With a weak, guessable key, though, someone holding a message and its HMAC can try keys until one fits, so use a long random key.

**Is HMAC-SHA1 still safe?** For HMAC, SHA-1's known collision attacks do not give a practical forgery, but new systems should use SHA-256.

**What cost should a website pick?** One that keeps a login check to roughly a tenth to a quarter of a second on its own servers. That is often 10 to 12 today, and it should rise as hardware gets faster.

