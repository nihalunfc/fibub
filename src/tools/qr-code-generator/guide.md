---
name: QR code generator
num: 3547
shelf: everyday
code: T1447
section: sharing
title: "QR code generator: links, Wi-Fi, contacts, email and text"
summary: "Make a QR code for a link, Wi-Fi login, contact card, email, text message, phone number or plain text. Pick the size and colours, download PNG or SVG, or make many at once. Nothing is uploaded."
seoTitle: "QR code generator: free, no sign-up, no tracking"
status: live
ads: false
order: 20
icon: qr
works: offline
updated: 2026-12-07
related: [qr-code-reader, link-cleaner, barcode-generator, favicon-maker, tear-off-flyer-maker]
sources:
  - "QR Code symbology: ISO/IEC 18004 (versions 1 to 40, byte mode, Reed-Solomon error correction at levels L, M, Q and H, eight mask patterns). The encoder is fibub's own and is checked by decoding its output with a separate reader (checked 2026-12-07)."
  - "Wi-Fi code text WIFI:T:WPA;S:name;P:password;; as used by the ZXing project's barcode contents guide (github.com/zxing/zxing/wiki/Barcode-Contents, checked 2026-12-07). vCard 3.0: RFC 2426. mailto: RFC 6068. Phone support for SMSTO and tel links varies by phone, so test the code before printing."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: sliders, label: "Style" }
  - { icon: download, label: "Download" }
---

## What it does

This tool turns text into a **QR code** you can print, put on a slide or stick on a door. It makes codes for a web link, a Wi-Fi login (so guests join by scanning), a contact card, an email, a text message, a phone number or any plain text. You choose the error correction, the size and the colours, then download a PNG or an SVG.

The code is drawn on your own device. Nothing you type is sent anywhere and no link is shortened or tracked, so the code keeps working for as long as the address inside it does. Tidy a link first with [[link-cleaner]], check a finished code with [[qr-code-reader]], or make a product-style code with [[barcode-generator]].

## How to use it

1. Pick what the code should hold: Link or text, Wi-Fi, Contact, Email, Text message or Phone number.
2. Fill in the boxes. The code updates as you type.
3. Choose the error correction and size, and change the colours if you want.
4. Press Download PNG for a picture or Download SVG for a sharp file that scales to any size.
5. For many codes at once, switch to Bulk, put one item on each line and download a zip.

## What each setting does

- **Error correction**: how much damage the code can survive and still scan. L fixes about 7 percent, M about 15, Q about 25 and H about 30. Higher levels make the code denser. M is a good everyday choice; use Q or H if the code will be scuffed or have a logo over it.
- **Size**: the width of the PNG in pixels. SVG always scales without losing sharpness.
- **Colours**: dark squares on a light background scan best. If the dark colour is not clearly darker than the background, the tool warns you, and inverted codes (light on dark) fail on many scanners.
- **Wi-Fi security**: WPA covers WPA2 and WPA3 networks. Choose None for an open network.
- **Bulk**: each line becomes its own code, named 1.png, 2.png and so on in a zip.

## Worked example

Type `https://fibub.com/` with error correction M. The code is version 2 (25 by 25 squares) and scans straight away. Switch to H and the same link needs a larger, denser code, because more of the squares are spare copies used to repair damage. For a Wi-Fi code, enter the network name Home and the password; the tool writes `WIFI:T:WPA;S:Home;P:yourpassword;;` and draws it. Characters like a semicolon or colon in the name or password are escaped for you.

## FAQs

**Does the QR code expire?** No. The code holds the text itself, so it works forever. It only stops being useful if the web address inside it stops working.

**How big should I print it?** At least 2 cm (about 0.8 inch) wide for close-up scanning, and about 10 cm for each metre of reading distance. Keep the white border around it.

**Can I add a logo?** Not here. A logo covers squares and needs a higher error correction level, and every logo reduces how well it scans. Test any code you edit by scanning it with two phones.

**Is my Wi-Fi password safe?** The password is written into the picture, so anyone who scans the code can read it. Only share it where you would share the password. It never leaves this page while you make the code.

**Why does my code look different on another site?** Every tool picks its own mask pattern and version, but all valid codes decode to the same text.
