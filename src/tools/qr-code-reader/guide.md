---
name: QR and barcode reader
num: 3159
shelf: everyday
section: sharing
code: T1140
title: "QR code reader: scan a QR or barcode from a photo or camera"
summary: "Read a QR code or a common barcode from a photo, a screenshot or your camera, see what it holds (link, Wi-Fi, contact) and get a warning before you open a link. Nothing is uploaded or recorded."
seoTitle: "QR code reader: scan from photo or camera, free"
status: live
ads: false
order: 3159
icon: qr
works: offline
updated: 2026-12-05
related: [barcode-generator, webcam-test, image-resizer, password-generator]
flow:
  - { icon: camera, label: "Photo or cam" }
  - { icon: qr, label: "Read code" }
  - { icon: eye, label: "Check it" }
---

## What it does

This page reads **QR codes** and common **barcodes** from a picture or from your camera and shows you what is inside, before anything is opened. It tells you what kind of thing the code holds: a web link, a Wi-Fi login, a contact card, an email address, a phone number, a text message, a map point or plain text.

Reading happens on your device. A photo you choose is not uploaded, and the camera view is not recorded or saved: the page only looks at the picture on the screen, again and again, until it finds a code. The browser's own barcode reader is used when it has one, with a small built-in QR reader as a backup. Links are shown in full with the site name pulled out, and they are **never opened by themselves**: you get a warning first, because QR codes on stickers and flyers are a common way to send people to fake sites. To make your own barcodes, use the [[barcode-generator]]; to check that your camera works, the [[webcam-test]]; and to make a screenshot small enough to scan, the [[image-resizer]].

## How to use it

1. Press **Choose a photo or screenshot** and pick the picture, or drop it on the box.
2. Or press **Start camera**, point it at the code and hold still. It stops by itself when it reads one.
3. Read the result. For a link, check the site name, then press **Open link** and confirm.

## What each part shows

- **Type**: what the text inside the code looks like (link, Wi-Fi, contact and so on).
- **Fields**: the pieces of a Wi-Fi code or contact card, split out for you.
- **Warnings**: short cautions for links, such as no encryption, a link shortener, an address made of numbers or look-alike letters.
- **Copy text**: puts the raw text on your clipboard.

## Worked example

A QR code on a cafe table holds `WIFI:T:WPA;S:HomeNet;P:secret123;;`. The reader shows it as a Wi-Fi network: name HomeNet, password secret123, security WPA. A second code holds `https://example.com/fibub-test?a=1`: the site is example.com, and because it starts with https there is no warning about encryption. Even so you must confirm before it opens.

## FAQs

**Does the camera record me?** No. Video frames are only looked at on the page and thrown away. Nothing is stored or sent. Press Stop camera when you are done.

**Which barcodes work?** QR codes work in every browser. Product and other barcodes (EAN, UPC, Code 128 and so on) work in browsers that have the built-in reader, such as Chrome on Android.

**Why does the camera not start?** The browser needs your permission and a secure (https) page. Check the camera is not used by another app.

**Is it safe to scan unknown codes?** Reading is safe. Opening the link is where the risk is, so look at the site name first.
