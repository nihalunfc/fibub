---
name: Certificate decoder
num: 3762
shelf: everyday
code: T1565
section: encode-decode
title: "Certificate decoder: read a PEM SSL/TLS certificate or CSR online"
summary: "Paste a PEM certificate or certificate request (CSR) to see who it is for, who issued it, when it expires and how many days are left, the names it covers, the key type and size, and the SHA-1 and SHA-256 fingerprints. It is read in your browser and nothing is sent anywhere."
status: live
ads: false
order: 3762
icon: sliders
works: offline
updated: 2026-12-08
related: [jwt-decoder, hash-checker, base64-converter, dns-record-maker]
sources:
  - "RFC 5280, Internet X.509 Public Key Infrastructure Certificate and CRL Profile (IETF), for the certificate layout, names, dates and extensions; RFC 2986 (PKCS #10) for certificate requests; RFC 7468 for the PEM text format. Fingerprints are the SHA-1 and SHA-256 hash of the certificate's DER bytes, as browsers and OpenSSL show them. Checked against OpenSSL output for the sample. Drawings are fibub's own."
flow:
  - { icon: copy, label: "Paste" }
  - { icon: eye, label: "Read" }
  - { icon: lock, label: "Check" }
  - { icon: copy, label: "Copy" }
---

## What it does

Paste the text of an SSL/TLS certificate (the block that starts with BEGIN CERTIFICATE) or a certificate request (BEGIN CERTIFICATE REQUEST) and this tool lays it out in plain words. You see who the certificate is for (the subject), who issued it, the dates it is valid, and a clear line such as "Valid. 120 days left" or "Expired 3 days ago". It also lists every name the certificate covers (the subject alternative names, or SANs), the key type and size, what the key may be used for, and the SHA-1 and SHA-256 fingerprints.

The certificate is read by this page itself, with a small reader for the ASN.1 DER format that certificates use. Nothing is uploaded, and the page keeps working offline once it has loaded. If you paste a whole chain with several certificates, each one gets its own card. Pair it with [[jwt-decoder]] for tokens, [[hash-checker]] to compare other hashes, or [[dns-record-maker]] when you are pointing a name at a server.

## How to use it

1. Paste the certificate text into the box, or press "Open a file" and pick a .pem, .crt, .cer, .csr or .der file. Press "Try a sample" to see a made-up example first.
2. Read the status line at the top of the card, then the details underneath.
3. Press "Copy summary" or "Download summary" to keep a plain-text copy, for a ticket or a renewal checklist.

## What each part means

- **Subject**: who the certificate was issued to. CN is the common name, O the organisation, C the country.
- **Issuer**: the authority that signed it. If it is the same as the subject, the certificate is self-signed.
- **Valid from / to**: the dates in UTC. Browsers refuse a certificate outside this window.
- **Names (SAN)**: the host names, IP addresses and emails it is good for. Browsers check these, not the CN.
- **Public key**: RSA 2048 bits or more, or an elliptic curve such as P-256, is normal today.
- **Fingerprints**: a short hash of the whole certificate. Two certificates with the same SHA-256 are the same file.
- **Basic constraints**: says whether this certificate is a CA, which can sign other certificates.

## Worked example

The sample certificate is for www.example.test. It is valid from 8 December 2026 to 8 December 2027 (365 days), uses a 2048-bit RSA key with exponent 65537, is signed with sha256WithRSAEncryption, and covers www.example.test, example.test, the IP address 192.0.2.10 and one email address. Its SHA-256 fingerprint starts 3B:BA:E4:6D, the same as OpenSSL prints for the same file. Because subject and issuer match, the tool says it is self-signed.

## FAQs

**Is it safe to paste a certificate here?** A certificate is public by design, and nothing leaves your device. Never paste a private key. If the tool sees one it refuses and clears the box.

**Does it check that the certificate is trusted?** No. It reads what is written in the file. It does not check the signature, the chain or revocation, so use your browser or server tools for that.

**Why do the fingerprints differ from another site?** Fingerprints are of the DER bytes. If you paste a different certificate in the chain (such as the intermediate) you get a different value.

**Which formats work?** PEM text, a .der file, and certificate requests (CSRs). PKCS#12 (.pfx) files hold private keys and are not supported.
