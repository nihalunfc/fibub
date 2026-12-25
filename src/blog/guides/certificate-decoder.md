---
title: "What is inside an SSL certificate, and how to read its expiry date"
seoTitle: "What is inside an SSL certificate and how to read it"
summary: "A plain guide to the fields in an SSL/TLS certificate: subject, issuer, validity dates, names, key size and fingerprints, and what each one tells you."
tools: [certificate-decoder, jwt-decoder, hash-checker, dns-record-maker]
updated: 2026-12-06
sources:
  - "RFC 5280, Internet X.509 Public Key Infrastructure Certificate and CRL Profile (IETF), for the certificate layout, names, dates and extensions; RFC 2986 (PKCS #10) for certificate requests; RFC 7468 for the PEM text format. Fingerprints are the SHA-1 and SHA-256 hash of the certificate's DER bytes, as browsers and OpenSSL show them. Checked against OpenSSL output for the sample."
---

The padlock in your browser rests on a small text file that few people ever open. If you run a website, a mail server or an internal tool, sooner or later someone asks "when does the certificate run out?" or "does it cover the www name?". This guide explains what is in that file and how to read it, so the answer takes a minute instead of a search through documentation. To read one without typing commands, paste it into the [[certificate-decoder]]. Related tools: the [[jwt-decoder]] opens login tokens in the same spirit, the [[hash-checker]] gives other checksums, and [[dns-record-maker]] helps when you are pointing a name at a server.

## What it is

A certificate is a signed statement that says "this public key belongs to these names, from this date to that date". The signer is a certificate authority (CA). Your browser already trusts a list of CAs, so when a server shows a certificate signed by one of them, the browser accepts it.

The text you copy around is called PEM. It starts with `-----BEGIN CERTIFICATE-----`, then base64 letters, then an END line. Underneath, the bytes follow a format called ASN.1 DER, which nests labelled values inside each other. A certificate request (CSR) has the same layout, without the dates, because the CA picks those when it signs.

The parts worth knowing:

- **Subject and issuer.** Who it is for and who signed it. When both are the same, the certificate is self-signed: nobody else vouches for it, so browsers warn unless you add it to the trusted list yourself.
- **Valid from and valid to.** The window in UTC. Outside it, browsers refuse the certificate.
- **Subject alternative names (SANs).** The host names, IP addresses and emails it covers. Browsers check these, not the older common name (CN).
- **Public key.** The type (RSA or elliptic curve) and size. Bigger RSA keys are slower; a 256-bit elliptic curve is roughly comparable in strength to a much larger RSA key.
- **Fingerprint.** A hash of the whole file. Two certificates with the same SHA-256 fingerprint are the same certificate, which is how you confirm you were handed the right one.

## How to use it

1. Copy the whole block, including the BEGIN and END lines. If your file is a chain, paste all of it: each certificate gets its own card.
2. Read the status line first. It says how many days are left, or that the certificate has expired or has not started yet.
3. Check the names list against the address people actually type. A missing `www` variant is a common reason for a browser warning.
4. Compare the SHA-256 fingerprint with the one your colleague or provider quotes.
5. Press "Copy summary" and paste it into the ticket or renewal checklist.

## A worked example

The tool's sample certificate is for www.example.test. It is valid from 8 December 2026 to 8 December 2027, which is 365 days, with a 2048-bit RSA key (public exponent 65537), signed with sha256WithRSAEncryption. It covers www.example.test, example.test, the address 192.0.2.10 and one email address. Subject and issuer are identical, so it is self-signed. The SHA-256 fingerprint starts 3B:BA:E4:6D, the same as OpenSSL prints for that file.

Now ask what the status line would say on different days. On 1 January 2027 it reads "Valid. 340 days left." On 10 November 2027 it reads "Expires soon: 27 days left." Three days after the end date it reads "Expired 3 days ago." Before 8 December 2026 it says it is not valid yet and counts the days to the start. The tool's second sample, an elliptic-curve certificate for ec.example.test, has a P-256 key (256 bits) and is valid for only 30 days, from 8 December 2026 to 7 January 2027, a reminder that lifetimes differ widely.

## Checked with the tools

The chart below was drawn by running the tool's own code. The script reads the sample with the tool's PEM and DER reader, then asks the tool's status function what it would say on every day of the certificate's life and the 30 days after it.

<!-- fig:countdown -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The sample certificate counts down from 364 days left to 0 days left; from day 334 the tool says "Expires soon", and after day 365 it says "Expired"." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Days left on a 365-day certificate</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Days left on a 365-day certificate</text><rect x="470.6" y="32" width="38.3" height="202" style="fill:var(--accent-soft)"/><text x="489.8" y="46" text-anchor="middle" style="fill:var(--muted)">soon</text><rect x="508.9" y="32" width="37.1" height="202" style="fill:var(--accent-soft)"/><text x="527.5" y="46" text-anchor="middle" style="fill:var(--muted)">expired</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="183.5" y2="183.5" style="stroke:var(--line)"/><text x="52" y="187.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="133" y2="133" style="stroke:var(--line)"/><text x="52" y="137" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="82.5" y2="82.5" style="stroke:var(--line)"/><text x="52" y="86.5" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="132.1" x2="132.1" y1="234" y2="238" style="stroke:var(--muted)"/><text x="132.1" y="251" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="206.3" x2="206.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="206.3" y="251" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="280.4" x2="280.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="280.4" y="251" text-anchor="middle" style="fill:var(--muted)">180</text><line x1="354.5" x2="354.5" y1="234" y2="238" style="stroke:var(--muted)"/><text x="354.5" y="251" text-anchor="middle" style="fill:var(--muted)">240</text><line x1="428.6" x2="428.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="428.6" y="251" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="508.9" x2="508.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="508.9" y="251" text-anchor="middle" style="fill:var(--muted)">365</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">395</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Days since the certificate became valid</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days left (as the tool says)</text><path d="M58 50.2L59.2 50.7L60.5 51.2L61.7 51.7L62.9 52.2L64.2 52.7L65.4 53.2L66.6 53.7L67.9 54.2L69.1 54.7L70.4 55.2L71.6 55.7L72.8 56.2L74.1 56.7L75.3 57.3L76.5 57.8L77.8 58.3L79 58.8L80.2 59.3L81.5 59.8L82.7 60.3L83.9 60.8L85.2 61.3L86.4 61.8L87.7 62.3L88.9 62.8L90.1 63.3L91.4 63.8L92.6 64.3L93.8 64.8L95.1 65.3L96.3 65.8L97.5 66.3L98.8 66.8L100 67.4L101.2 67.9L102.5 68.4L103.7 68.9L104.9 69.4L106.2 69.9L107.4 70.4L108.7 70.9L109.9 71.4L111.1 71.9L112.4 72.4L113.6 72.9L114.8 73.4L116.1 73.9L117.3 74.4L118.5 74.9L119.8 75.4L121 75.9L122.2 76.4L123.5 76.9L124.7 77.4L125.9 78L127.2 78.5L128.4 79L129.7 79.5L130.9 80L132.1 80.5L133.4 81L134.6 81.5L135.8 82L137.1 82.5L138.3 83L139.5 83.5L140.8 84L142 84.5L143.2 85L144.5 85.5L145.7 86L147 86.5L148.2 87L149.4 87.6L150.7 88.1L151.9 88.6L153.1 89.1L154.4 89.6L155.6 90.1L156.8 90.6L158.1 91.1L159.3 91.6L160.5 92.1L161.8 92.6L163 93.1L164.2 93.6L165.5 94.1L166.7 94.6L168 95.1L169.2 95.6L170.4 96.1L171.7 96.6L172.9 97.1L174.1 97.6L175.4 98.2L176.6 98.7L177.8 99.2L179.1 99.7L180.3 100.2L181.5 100.7L182.8 101.2L184 101.7L185.3 102.2L186.5 102.7L187.7 103.2L189 103.7L190.2 104.2L191.4 104.7L192.7 105.2L193.9 105.7L195.1 106.2L196.4 106.7L197.6 107.2L198.8 107.8L200.1 108.3L201.3 108.8L202.5 109.3L203.8 109.8L205 110.3L206.3 110.8L207.5 111.3L208.7 111.8L210 112.3L211.2 112.8L212.4 113.3L213.7 113.8L214.9 114.3L216.1 114.8L217.4 115.3L218.6 115.8L219.8 116.3L221.1 116.8L222.3 117.3L223.5 117.9L224.8 118.4L226 118.9L227.3 119.4L228.5 119.9L229.7 120.4L231 120.9L232.2 121.4L233.4 121.9L234.7 122.4L235.9 122.9L237.1 123.4L238.4 123.9L239.6 124.4L240.8 124.9L242.1 125.4L243.3 125.9L244.6 126.4L245.8 126.9L247 127.4L248.3 128L249.5 128.5L250.7 129L252 129.5L253.2 130L254.4 130.5L255.7 131L256.9 131.5L258.1 132L259.4 132.5L260.6 133L261.8 133.5L263.1 134L264.3 134.5L265.6 135L266.8 135.5L268 136L269.3 136.5L270.5 137L271.7 137.5L273 138.1L274.2 138.6L275.4 139.1L276.7 139.6L277.9 140.1L279.1 140.6L280.4 141.1L281.6 141.6L282.9 142.1L284.1 142.6L285.3 143.1L286.6 143.6L287.8 144.1L289 144.6L290.3 145.1L291.5 145.6L292.7 146.1L294 146.6L295.2 147.1L296.4 147.6L297.7 148.2L298.9 148.7L300.1 149.2L301.4 149.7L302.6 150.2L303.9 150.7L305.1 151.2L306.3 151.7L307.6 152.2L308.8 152.7L310 153.2L311.3 153.7L312.5 154.2L313.7 154.7L315 155.2L316.2 155.7L317.4 156.2L318.7 156.7L319.9 157.2L321.1 157.7L322.4 158.3L323.6 158.8L324.9 159.3L326.1 159.8L327.3 160.3L328.6 160.8L329.8 161.3L331 161.8L332.3 162.3L333.5 162.8L334.7 163.3L336 163.8L337.2 164.3L338.4 164.8L339.7 165.3L340.9 165.8L342.2 166.3L343.4 166.8L344.6 167.3L345.9 167.8L347.1 168.4L348.3 168.9L349.6 169.4L350.8 169.9L352 170.4L353.3 170.9L354.5 171.4L355.7 171.9L357 172.4L358.2 172.9L359.4 173.4L360.7 173.9L361.9 174.4L363.2 174.9L364.4 175.4L365.6 175.9L366.9 176.4L368.1 176.9L369.3 177.4L370.6 177.9L371.8 178.5L373 179L374.3 179.5L375.5 180L376.7 180.5L378 181L379.2 181.5L380.5 182L381.7 182.5L382.9 183L384.2 183.5L385.4 184L386.6 184.5L387.9 185L389.1 185.5L390.3 186L391.6 186.5L392.8 187L394 187.5L395.3 188L396.5 188.6L397.7 189.1L399 189.6L400.2 190.1L401.5 190.6L402.7 191.1L403.9 191.6L405.2 192.1L406.4 192.6L407.6 193.1L408.9 193.6L410.1 194.1L411.3 194.6L412.6 195.1L413.8 195.6L415 196.1L416.3 196.6L417.5 197.1L418.7 197.6L420 198.1L421.2 198.7L422.5 199.2L423.7 199.7L424.9 200.2L426.2 200.7L427.4 201.2L428.6 201.7L429.9 202.2L431.1 202.7L432.3 203.2L433.6 203.7L434.8 204.2L436 204.7L437.3 205.2L438.5 205.7L439.8 206.2L441 206.7L442.2 207.2L443.5 207.7L444.7 208.2L445.9 208.8L447.2 209.3L448.4 209.8L449.6 210.3L450.9 210.8L452.1 211.3L453.3 211.8L454.6 212.3L455.8 212.8L457 213.3L458.3 213.8L459.5 214.3L460.8 214.8L462 215.3L463.2 215.8L464.5 216.3L465.7 216.8L466.9 217.3L468.2 217.8L469.4 218.3L470.6 218.9L471.9 219.4L473.1 219.9L474.3 220.4L475.6 220.9L476.8 221.4L478.1 221.9L479.3 222.4L480.5 222.9L481.8 223.4L483 223.9L484.2 224.4L485.5 224.9L486.7 225.4L487.9 225.9L489.2 226.4L490.4 226.9L491.6 227.4L492.9 227.9L494.1 228.4L495.3 229L496.6 229.5L497.8 230L499.1 230.5L500.3 231L501.5 231.5L502.8 232L504 232.5L505.2 233L506.5 233.5L507.7 234" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The sample certificate (valid 2026-12-08 to 2027-12-08), read by decodeDer(), then validityText() asked what it would say on every day of its life. The shaded strip on the right of the line is the "Expires soon" warning, which starts at 30 days left; the strip after it is "Expired". Drawn from the real decoder, not by hand.</figcaption></figure>
<!-- /fig:countdown -->

The count falls by one a day from 364 and the warning switches on when 30 days are left, on day 334. Dates and key details match the worked example above.

## Where it is used

- **Web teams** check the expiry and SAN list before and after a renewal.
- **Support staff** open a customer's certificate to see why a browser shows a name mismatch.
- **Security reviewers** look at key size, signature algorithm and whether a certificate is a CA.
- **Mail and device admins** confirm a client certificate says "Client authentication" before installing it.

## Common mistakes

- **Pasting the private key.** Never do this anywhere. The tool refuses it and clears the box, but keep the habit.
- **Reading the wrong certificate in a chain.** The first one is normally the server's own; the next ones are intermediates and have different dates and fingerprints.
- **Trusting a valid date as proof of trust.** Dates only say the file is current. The decoder does not check the signature, the chain or revocation.
- **Forgetting time zones.** Dates are UTC, so "expires on the 8th" can mean the evening of the 7th where you are.
- **Checking only the CN.** Modern browsers use the SAN list.

## Questions people ask

**Why do two copies of "the same" certificate show different fingerprints?** Fingerprints are a hash of the exact bytes. A renewed certificate, or the intermediate in the chain, has a different value even when the name is the same.

**Does a short lifetime mean something is wrong?** No. Some are deliberately short so that renewal is automated and a stolen key is useful for less time.

**Can I decode a .pfx file?** No. Those hold private keys and are not supported.
