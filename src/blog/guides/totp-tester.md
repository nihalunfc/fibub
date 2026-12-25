---
title: "How 2FA authenticator codes work: TOTP and HOTP explained step by step"
seoTitle: "How 2FA authenticator codes work: TOTP explained"
summary: "How a shared secret and the clock make a new 6-digit code every 30 seconds, why phone and server agree without talking, and why codes get rejected."
tools: [totp-tester, hmac-bcrypt, password-generator, qr-code-reader]
updated: 2026-12-07
sources:
  - "TOTP: RFC 6238 (IETF, 2011), including its published test vectors. HOTP: RFC 4226 (IETF, 2005). The otpauth:// link layout follows the Google Authenticator key URI format. Checked 2026-12-05."
  - "HMAC: RFC 2104. Base32: RFC 4648."
---

The six digits in an authenticator app look random, but your phone and the website work them out separately, from the same secret and the same clock, and arrive at the same number without ever contacting each other. This guide walks through that recipe one step at a time, for developers adding two-factor login, support staff answering "my code doesn't work", and anyone curious about what the app really does. The heart of it is an HMAC, which you can try on its own with [[hmac-bcrypt]]; strong backup passwords come from [[password-generator]]; and the setup QR code a site shows can be read with [[qr-code-reader]] (only ever for a test account).

## What it is

When you turn on two-factor login, the site makes a random **secret**, usually 20 bytes, and shows it as a QR code or as **Base32** text: the letters A to Z and digits 2 to 7, five bits per character. Your app stores it. From then on, both sides run the same steps.

1. **Counter.** For TOTP (time-based one-time password), the counter is the number of 30-second steps since 1 January 1970 UTC: **counter = ⌊Unix time ÷ 30⌋**. For HOTP (counter-based), it is a number that goes up by one each time a code is used.
2. **HMAC.** The counter is written as 8 bytes and signed with the secret: **HMAC-SHA-1(secret, counter)**, giving 20 bytes. An HMAC is a keyed hash: without the secret, the output cannot be predicted.
3. **Dynamic truncation.** The last 4 bits of the last byte give an **offset** from 0 to 15. Four bytes are read from that offset, the top bit is cleared, and the result is a number up to about 2.1 billion.
4. **Digits.** That number mod 1,000,000 gives the 6-digit code, padded with leading zeros.

Since both sides know the secret and the time, both get the same code. To allow for clocks a few seconds apart, servers usually also accept the code from one step before and one step after.

## How to use it

1. Open the 2FA code tester and paste a test secret in Base32, or a whole `otpauth://` link, which fills in the settings.
2. Choose Time-based (TOTP) or Counter-based (HOTP), and set the hash, digits and step (or the counter for HOTP) to match the service.
3. Read the current code, the time bar and the next code.
4. For a repeatable result, type a Unix time in the fixed-time box.
5. Type a code into Check a code you were given to see whether it matches now, one step before or one step after.

## A worked example

We made a test secret from the 20 characters `fibub-demo-key-2026!`. In Base32 it is **MZUWE5LCFVSGK3LPFVVWK6JNGIYDENRB** (32 characters, since 20 bytes × 8 bits ÷ 5 = 32).

Take the moment **1 January 2026, 00:00:00 UTC**, which is Unix time **1,767,225,600**.

- Counter: 1,767,225,600 ÷ 30 = **58,907,520** exactly.
- HMAC-SHA-1 of that counter with the secret begins `85f8053c0610c76f…` and ends in byte `a4`.
- The last 4 bits of `a4` are 4, so read bytes 4 to 7: `06 10 c7 6f`, which is **101,762,927**.
- 101,762,927 mod 1,000,000 = **762927**.

That code holds from second 0 to second 29 of the step. Thirty seconds earlier the code was **181985**; thirty seconds later it is **936336**. A server with a window of one step accepts all three at midnight exactly. With SHA-256 instead of SHA-1 the code would be **441676**, which is why the hash setting must match the app. As HOTP with counter 0 and 1, the same secret gives **560424** and **724158**.

## Checked with the tools

The codes were worked out with the tool's own functions (`src/lib/sec/otp.ts`) in Node: `base32Encode()` for the secret, `totpCounter()` and `totp()` for the times, and `hotp()` for the counters. The 762927 code was confirmed a second way with Node's own HMAC, which gave the same bytes and offset. The same code also reproduces the RFC 6238 test value **94287082** at time 59 seconds (8 digits, SHA-1).

The chart asks `totp()` for the test secret's code in each 30-second step of the first 12 minutes of 2026, with both hashes.

<!-- fig:steps -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="First codes with SHA-1: 762927, 936336, 698544, 092482; with SHA-256: 441676, 953247, 047491, 546368. Each step's code bears no visible relation to the one before." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The test secret's code every 30 seconds after midnight</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The test secret's code every 30 seconds after midnight</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="203.6" y2="203.6" style="stroke:var(--line)"/><text x="52" y="207.6" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="165.2" y2="165.2" style="stroke:var(--line)"/><text x="52" y="169.2" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="126.8" y2="126.8" style="stroke:var(--line)"/><text x="52" y="130.8" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="88.4" y2="88.4" style="stroke:var(--line)"/><text x="52" y="92.4" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="77.5" x2="77.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="77.5" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="175.1" x2="175.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="175.1" y="259" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="272.7" x2="272.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="272.7" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="370.3" x2="370.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="370.3" y="259" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="467.9" x2="467.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="467.9" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Minutes after 00:00:00 UTC, 1 Jan 2026</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Code ÷ 1000</text><circle cx="77.5" cy="95.5" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="97" cy="62.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="116.6" cy="107.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="136.1" cy="224.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="127.6" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="175.1" cy="105.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="194.6" cy="201.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="214.2" cy="151.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="233.7" cy="170.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="167.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="272.7" cy="197.5" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="292.2" cy="173.5" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="311.8" cy="96.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="331.3" cy="130" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="133.6" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="370.3" cy="175.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="389.8" cy="186" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="409.4" cy="201" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="428.9" cy="231.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="65.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="467.9" cy="102.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="487.4" cy="190" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="507" cy="117.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="526.5" cy="53.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="77.5" cy="157.2" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="97" cy="59" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="116.6" cy="232.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="136.1" cy="137.1" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="54.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="175.1" cy="192.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="194.6" cy="131.2" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="214.2" cy="191" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="233.7" cy="151.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="112.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="272.7" cy="200" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="292.2" cy="81.7" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="311.8" cy="218.2" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="331.3" cy="192.3" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="222.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="370.3" cy="86" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="389.8" cy="228.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="409.4" cy="139.3" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="428.9" cy="149.7" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="181.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="467.9" cy="85.3" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="487.4" cy="98.8" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="507" cy="241.3" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="526.5" cy="114.8" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">SHA-1</text><circle cx="125" cy="36" r="4" style="fill:var(--c-tools)"/><text x="136" y="40" style="fill:var(--muted)">SHA-256</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The six-digit code for the test secret in each 30-second step from midnight, from totp() with SHA-1 and SHA-256 (dots, code divided by 1,000). The codes jump around the whole range from one step to the next and the two hashes never agree, so a code that is off by one step or made with the wrong hash is simply a different number.</figcaption></figure>
<!-- /fig:steps -->

## Where it is used

- **Building a login.** Developers check that their server and an authenticator app agree before going live.
- **Support desks.** "Code rejected" is nearly always a clock or settings mismatch, which the tester shows quickly.
- **Hardware tokens.** Some key-fob tokens use HOTP, where the counter moves on each button press.
- **Security lessons.** The four steps are a clear example of hashing, keys and time used together.

## Common mistakes

- **A wrong clock.** A server or PC a minute off fails every code. Turn on automatic time.
- **Mismatched settings.** SHA-256, 8 digits or a 60-second step in the server but defaults in the app gives different codes.
- **Confusing 0 and O, or 1 and I.** Base32 has no 0, 1, 8 or 9; a typed secret with those is wrong.
- **Sharing real secrets.** Anyone with the secret can make your codes forever. Test with a throwaway account.

## Questions people ask

**Does the app need the internet?** No. It needs only the secret and a correct clock.

**Why 30 seconds?** It is the default in RFC 6238: short enough that a stolen code soon expires, long enough to type.

**Can a code be reused?** Within its step it is the same number, so careful servers remember the last code accepted and refuse it twice.
