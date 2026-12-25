---
title: "Is it safe to scan a QR code? What a code can hold and how to spot a bad link"
seoTitle: "Is it safe to scan a QR code? How to spot a bad link"
summary: "What is inside a QR code (links, Wi-Fi logins, contacts), why scanning is safe but opening can be risky, and five signs of a disguised link, with real examples."
tools: [qr-code-reader, barcode-generator, webcam-test, image-resizer]
updated: 2026-12-07
sources:
  - "QR code symbol: ISO/IEC 18004. The page uses the browser's built-in BarcodeDetector where it exists, and the open-source jsQR library (Apache-2.0) otherwise; both run on the device."
  - "Wi-Fi (WIFI:), contact (MECARD and vCard), sms, tel, mailto and geo contents follow common conventions used by phone scanner apps. Link warnings are fibub's own checks on the address text only; they do not look the site up anywhere."
---

A QR code is only text printed as a square pattern of dots. Reading that text can do no harm; the risk starts when a phone opens what the text points to, often a web address you never saw. This article explains what a code can hold, why stickers on parking meters and restaurant tables are a favourite trick, and how to read a link before you trust it. It is for anyone who scans menus, tickets, posters or bills. To make a barcode of your own, see [[barcode-generator]]; if the camera will not start, check it with [[webcam-test]]; and if a screenshot is too large to read well, shrink it with [[image-resizer]].

## What it is

A QR code stores up to a few thousand characters, with spare **error correction** so it still reads when part of it is dirty or covered. The scanner does not know what the text means. Apps recognise a few common shapes of text:

- **Web link:** starts with `https://` or `http://`.
- **Wi-Fi login:** `WIFI:T:WPA;S:network name;P:password;;`, where T is the security, S the name and P the password.
- **Contact card:** begins `BEGIN:VCARD` or `MECARD:`.
- **Phone, text, email and map point:** `tel:`, `smsto:`, `mailto:` and `geo:` followed by the details.
- Anything else is plain text.

A web address has a structure worth knowing. In `https://shop.example.com/pay`, the part between `//` and the next `/` is the **host**. The last two parts of the host (here `example.com`) say who controls the site; everything before is chosen freely by that owner. Scammers rely on people reading the left end of an address instead of the right.

The reader shows the host separately and raises a warning when the address itself looks suspicious: plain `http` (not encrypted), a bare number instead of a name, look-alike letters (punycode, written `xn--`), a user name before an `@`, a known link shortener, or a host with more than four parts. These checks look only at the text; nothing is sent to any service.

## How to use it

1. Open the QR code reader and choose a photo or screenshot, or drop it on the box.
2. Or press Start camera and hold the code steady; scanning stops by itself when a code is read.
3. Look at the type and the fields: site, network name, contact details.
4. Read any warnings, then use Open link only if the site is the one you expected, or Copy text to keep the raw text.

## A worked example

We gave the reader's classifier five texts of the kind found on stickers and flyers (all addresses are made up).

1. `https://mybank.example@login-check.example/verify`. It looks like a bank address, but the host is **login-check.example**: everything before `@` is a user name. Warning: a user name or password part before the site name.
2. `http://203.0.113.7/pay`. Two warnings: **not encrypted**, and the address is a **bare IP number**.
3. `https://bit.ly/3xYzAbc`. A **link shortener**, so the real destination is hidden until you open it.
4. `https://secure.account.bank.login.example.net/`. Six parts; the owner is **example.net**, and "bank" is just a word they chose. Warning: many parts.
5. `WIFI:T:WPA;S:Cafe\;Corner;P:latte2026;H:true;;`. A Wi-Fi network named **Cafe;Corner** (the backslash lets a semicolon sit inside the name), password **latte2026**, WPA security, hidden network **yes**.

## Checked with the tools

All five results come from the reader's own code (`src/lib/qr/classify.ts`), run in Node with `classify()` and `linkWarnings()`. While testing, we found that the shortener check matched only the end of the name, so harmless sites such as `notbit.ly` or `react.co` (ends in "t.co") were flagged as shorteners. It now matches the whole name or a real subdomain, such as `www.bit.ly`, and a test covers it.

The chart below counts the cautions `linkWarnings()` gives for links 1 to 4 above, two ordinary links (A: `https://www.example.com/menu`, B: `https://shop.example.co.uk/`) and one made-up link that piles up tricks (C: an http link with a user-name part and look-alike letters on a shortener). Ordinary links get none, and a caution never says a link is safe or unsafe, only what looks odd.

<!-- fig:warnings -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 230" role="img" aria-label="Cautions per link: 1 1, 2 2, 3 1, 4 1, A 0, B 0, C 4." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cautions the reader shows for each test link</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cautions the reader shows for each test link</text><line x1="58" x2="546" y1="184" y2="184" style="stroke:var(--line)"/><text x="52" y="188" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="158.7" y2="158.7" style="stroke:var(--line)"/><text x="52" y="162.7" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="133.3" y2="133.3" style="stroke:var(--line)"/><text x="52" y="137.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="108" y2="108" style="stroke:var(--line)"/><text x="52" y="112" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="82.7" y2="82.7" style="stroke:var(--line)"/><text x="52" y="86.7" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="57.3" y2="57.3" style="stroke:var(--line)"/><text x="52" y="61.3" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">6</text><line x1="92.9" x2="92.9" y1="184" y2="188" style="stroke:var(--muted)"/><text x="92.9" y="201" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="162.6" x2="162.6" y1="184" y2="188" style="stroke:var(--muted)"/><text x="162.6" y="201" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="232.3" x2="232.3" y1="184" y2="188" style="stroke:var(--muted)"/><text x="232.3" y="201" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="302" x2="302" y1="184" y2="188" style="stroke:var(--muted)"/><text x="302" y="201" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="371.7" x2="371.7" y1="184" y2="188" style="stroke:var(--muted)"/><text x="371.7" y="201" text-anchor="middle" style="fill:var(--muted)">A</text><line x1="441.4" x2="441.4" y1="184" y2="188" style="stroke:var(--muted)"/><text x="441.4" y="201" text-anchor="middle" style="fill:var(--muted)">B</text><line x1="511.1" x2="511.1" y1="184" y2="188" style="stroke:var(--muted)"/><text x="511.1" y="201" text-anchor="middle" style="fill:var(--muted)">C</text><line x1="58" x2="546" y1="184" y2="184" style="stroke:var(--muted)"/><text x="302" y="222" text-anchor="middle" style="fill:var(--ink)">Test link (see the list below the chart)</text><text transform="translate(14 108) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cautions shown</text><circle cx="92.9" cy="158.7" r="6" style="fill:var(--c-blog);opacity:1"/><circle cx="162.6" cy="133.3" r="6" style="fill:var(--c-blog);opacity:1"/><circle cx="232.3" cy="158.7" r="6" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="158.7" r="6" style="fill:var(--c-blog);opacity:1"/><circle cx="371.7" cy="184" r="6" style="fill:var(--c-blog);opacity:1"/><circle cx="441.4" cy="184" r="6" style="fill:var(--c-blog);opacity:1"/><circle cx="511.1" cy="82.7" r="6" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="222" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>How many plain-language cautions linkWarnings() gives for links 1 to 4 of the worked example, two ordinary links (A and B) and one made-up link that packs in every trick (C). Run in Node on the reader's own code.</figcaption></figure>
<!-- /fig:warnings -->

## Where it is used

- **Restaurants and shops.** Menus, payment pages and loyalty sign-ups.
- **Travel and events.** Boarding passes and tickets, which usually hold a code number, not a link.
- **Offices and homes.** Wi-Fi guest codes on a card, so visitors do not type a long password.
- **Teaching online safety.** Showing a class how the host is read from the right is a five-minute lesson that sticks.

## Common mistakes

- **Trusting the place, not the link.** A sticker can be pasted over a real code on a meter or poster. Check the host every time.
- **Paying through a scanned link.** For bills and parking, type the official address or use the official app instead.
- **Reading the left side of the address.** `bank.secure-login.example` belongs to `secure-login.example`, not to a bank.
- **Joining any Wi-Fi code.** A café code can be swapped too. Ask staff for the network name.

## Questions people ask

**Can scanning a QR code hack my phone?** Reading the text is safe. Harm comes from opening a bad site, installing an app it offers, or typing passwords or card details there.

**Why is https not enough?** Encryption hides your traffic from others on the network, but scam sites use https too. It says nothing about who runs the site.

**What should I do with a suspicious code?** Do not open it. Tell the business or venue so they can remove it.
