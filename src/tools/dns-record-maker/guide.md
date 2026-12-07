---
name: Email DNS records
num: 3515
shelf: everyday
code: T1415
section: web-servers
title: "Email Records: SPF, DMARC, CSP and SRI generator"
summary: "Make an SPF record (with a DNS lookup counter), a DMARC record, a Content-Security-Policy header and an SRI hash. It only builds text and never checks live sites."
status: live
ads: false
order: 3515
icon: sliders
works: offline
updated: 2026-12-07
related: [meta-tag-maker, robots-txt-generator, hash-checker]
sources:
  - "RFC 7208 (SPF, 10 DNS lookup limit), RFC 7489 (DMARC), W3C Content Security Policy Level 3 and Subresource Integrity (all checked 2026-12-07). Check the official source and your mail provider before publishing."
flow:
  - { icon: sliders, label: "Pick type" }
  - { icon: pencil, label: "Fill in" }
  - { icon: copy, label: "Copy" }
---

## What it does

Four small text jobs that website and email owners meet again and again. SPF says which servers may send email for your domain. DMARC says what receivers should do when a message fails the checks, and where to send reports. A Content-Security-Policy header tells browsers which sources a page may load from. An SRI hash lets a browser check that a script or style file from another site has not been changed.

The page only builds text. It does not look up your live domain or fetch your site, so nothing about you leaves the device. After you publish, set page details with [[meta-tag-maker]], control crawlers with [[robots-txt-generator]], and compare file fingerprints with [[hash-checker]].

## How to use it

1. Pick SPF, DMARC, CSP header or SRI hash.
2. Fill in the boxes. The result updates as you type.
3. Read the warnings under the result.
4. Press Copy and paste it into your DNS panel (TXT record) or your server settings.

## What each setting does

- **SPF include**: a service that sends for you, like your email provider. Each include costs DNS lookups.
- **SPF ~all or -all**: what to do with other senders. `~all` marks them suspicious; `-all` rejects them. Start with `~all`.
- **Lookup counter**: SPF may use at most 10 DNS lookups (include, a, mx). More than that and receivers may reject your mail. The counter counts the lookups visible here; the services you include have their own.
- **DMARC p**: none (watch only), quarantine (spam folder) or reject.
- **DMARC pct**: the share of failing mail the policy applies to, for a slow roll-out.
- **rua and ruf**: where daily summary and failure reports go.
- **adkim and aspf**: relaxed lets subdomains match; strict needs an exact match.
- **CSP rows**: one allowed-sources list per kind of content. `default-src 'self'` is a good base.
- **SRI**: the hash is SHA-384 by default, written in base64, as browsers expect.

## Worked example

Includes `_spf.google.com` and `sendgrid.net`, one IPv4 range `203.0.113.0/24`, mx allowed, soft fail gives `v=spf1 mx ip4:203.0.113.0/24 include:_spf.google.com include:sendgrid.net ~all`, with 3 DNS lookups counted. For DMARC, policy quarantine at 50% with reports to dmarc@example.com and strict DKIM gives `v=DMARC1; p=quarantine; pct=50; rua=mailto:dmarc@example.com; adkim=s`.

## FAQs

**Can I have two SPF records?** No. A domain must have only one SPF TXT record; two cause an error. Merge them.

**Should I start DMARC with reject?** Start with `p=none` and read the reports. Move to quarantine and reject when your real mail passes.

**Does this check my live DNS?** No. Checking live sites is left out on purpose, so nothing is sent from this page.

**Why does my SRI check fail?** The text must match the file exactly. A different line ending or a trailing space changes the hash.
