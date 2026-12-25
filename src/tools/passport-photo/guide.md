---
name: Passport photo
num: 1709
shelf: documents
code: T743
section: images-scans
title: "Passport photo maker: crop to Canada, US, UK and India sizes, free"
summary: "Crop your own photo to the right passport size with head-height guide lines, whiten the background, and print a 4 x 6 in or 10 x 15 cm sheet. Nothing is uploaded."
status: live
ads: false
order: 1709
icon: camera
works: offline
updated: 2026-11-24
related: [image-resizer, compress-file, background-remover, photo-print-sizer]
sources:
  - "Canada, 50 x 70 mm, face 31 to 36 mm: https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos (read 2026-11-10)"
  - "United States, 2 x 2 in (51 x 51 mm), head 1 to 1 3/8 in (25 to 35 mm): https://travel.state.gov/en/passports/apply/help/photos.html (read 2026-11-10)"
  - "United Kingdom, 45 x 35 mm, head 29 to 34 mm: https://gov.uk/photos-for-passports/photo-requirements (read 2026-11-10)"
  - "India, ICAO digital photo from 1 September 2025: 630 x 810 pixels, white background, face 80 to 85% of the photo: Embassy of India, Manila, Guidelines for ICAO Compliant Photographs for Passport Applications, https://eoimanila.gov.in/docs/Guidelines_for_ICAO_Compliant_Photographs_for_Passport_Applications.pdf, and Consulate General of India, Toronto, https://www.cgitoronto.gov.in/news_detail/?newsid=180 (read 2026-11-24). The 35 x 45 mm print size is fibub's choice for the same 7:9 shape. Check passportindia.gov.in or your mission for your own application."
  - "India, older 2 x 2 in (51 x 51 mm), head 35 to 40 mm, used before September 2025: Consulate General of India, Toronto photo specification, https://cgitoronto.gov.in/docs/1717007167Photo_Specification.pdf (read 2026-11-10). Check passportindia.gov.in for your own application."
  - "United Arab Emirates, 35 x 45 mm, white background: Federal Authority for Identity, Citizenship, Customs and Port Security FAQ, https://icp.gov.ae/en/faq/ (checked 2026-11-16). The page gives no head size, so the guide lines use the ICAO range of 70 to 80% of photo height. Check the official source."
  - "Not included (checked 2026-11-16): UAE visa and Emirates ID sizes (no size on the ICP pages), Saudi Arabia, Qatar, Kuwait, Oman, Bahrain and Schengen, because no official page stating a size could be confirmed."
flow:
  - { icon: image, label: "Photo" }
  - { icon: crop, label: "Align" }
  - { icon: sliders, label: "Options" }
  - { icon: download, label: "Save" }
---

## What it does

Passport photo crops a picture of your face to the exact size a passport office asks for. Pick a country, drag and zoom your photo under the frame, and use the guide lines to check how big your head is. Then save a single photo, or a print sheet that fills a 4 x 6 inch or 10 x 15 cm piece of photo paper.

Everything happens on your device and nothing is stored. The sizes come from the government pages listed under Sources, but rules change and offices can reject photos for other reasons, so always check the official page. Resize or shrink the result with [[image-resizer]] and [[compress-file]] if an online form wants a smaller file.

The list is in alphabetical order and now includes the United Arab Emirates passport photo (35 x 45 mm), from the ICP site. Its head-size lines follow the general ICAO range because the official page gives only the size. Other Gulf sizes are left out until an official page states them.

## How to use it

1. Take a photo facing the camera, in even light, in front of a plain light wall. Ask someone to take it so the camera is at eye level.
2. Choose the photo, then your country.
3. Drag the photo until the top of your head touches the blue line and your chin falls between the two red lines. Use Zoom to make your head bigger or smaller.
4. Tick **Make the background white** if the wall is not white.
5. Open **More options** to turn the photo left or right, or to keep the single photo under a size such as 240 KB for an online form (we lower the JPG quality until it fits).
6. Press **Download photo** for one picture, or **Download print sheet** and print it at 100% size.

## What each setting does

- **Photo size**: the width and height of the print, saved at 300 dpi.
- **Guide lines**: the blue line marks the top of the head; the red lines mark the smallest and largest head height allowed.
- **White background**: turns pixels close to the colour in the top corners white. It works best on a plain, evenly lit wall.
- **Print sheet**: repeats the photo as many times as it fits on the paper, with small marks at the edges for cutting.

## Worked example

Canada asks for 50 x 70 mm with a face 31 to 36 mm tall. At 300 dpi that is 591 x 827 pixels. Four of them fit on a 4 x 6 inch sheet, so one print gives you four photos.

## FAQs

**Can I smile or wear glasses?** The rules differ by country and change; read the official page for expressions, glasses and head coverings.

**Does it check my photo for me?** No. It only helps with size and position.

**Why is the print too small or large?** Print at 100% or actual size and turn off fit-to-page.

**Are my photos kept?** No. They never leave your browser.
