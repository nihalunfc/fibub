---
name: Meta tag maker
num: 3143
shelf: everyday
code: T1124
section: web-servers
title: "Meta tag maker: write the title, description, Open Graph and Twitter tags for a page"
summary: "Fill in a page title, description and address and get ready-to-paste meta tags: canonical, robots, Open Graph and Twitter card. Length meters and a search-result and share-card preview show how it may look. Runs in your browser."
status: live
ads: false
order: 3143
icon: sliders
works: offline
updated: 2026-12-05
related: [robots-txt-generator, slug-maker, url-encoder]
sources:
  - "Length guides are rules of thumb from Google Search Central (titles of about 50 to 60 characters or 600 px, descriptions of about 120 to 160 characters; Google may rewrite either). Tag names follow the Open Graph protocol (ogp.me) and X's Twitter card markup. The pixel width is measured in your browser with an Arial font, so it is an estimate. Checked 2026-12-05; check the official source of each search engine."
flow:
  - { icon: pencil, label: "Fill in" }
  - { icon: eye, label: "Preview" }
  - { icon: check, label: "Check" }
  - { icon: copy, label: "Copy HTML" }
---

## What it does

Meta tags are small lines in the `<head>` of a web page that tell search engines and social sites what the page is. This tool writes them for you: the **title**, the **description**, the **canonical** link that names the main address of the page, the **robots** rule, and the **Open Graph** and **Twitter card** tags that decide how a link looks when it is shared.

As you type, two meters show whether the title and description are a good length, and two drawings show how the page may look in search results and as a share card. Nothing is sent anywhere. To control which pages crawlers may visit, use [[robots-txt-generator]]; for tidy web addresses, [[slug-maker]]; and to see your own browser's details, [[user-agent-reader]].

## How to use it

1. Type the page title, a short description, the page address and your site name. Examples are filled in.
2. Watch the meters. Green is a good length, amber is short, red is long enough to be cut off.
3. Optionally add a share image link, and open **More options** for page type, language and robots.
4. Press **Copy HTML** and paste the lines inside the `<head>` of your page, or **Download** them as a file.

## What each option does

- **Title and description**: used by search results and repeated in the share tags.
- **Page address (canonical)**: tells search engines which address is the main one when a page can be reached in several ways.
- **Search engines may**: "Keep it out of results" writes `noindex`. "Not follow its links" writes `nofollow`. The robots line is left out when you want the normal behaviour.
- **Allow large image previews**: writes `max-image-preview:large`, which lets Google show a big picture.
- **Twitter / X card**: a big picture card or a small one. Without an image link, the small card is used.

## Worked example

With the example title (55 characters) and description (119 characters) both meters are green. The output has 14 lines: charset, viewport, title, description, canonical, robots, five Open Graph tags and three Twitter tags. Adding a share image link adds the `og:image`, `twitter:image` and a `summary_large_image` card line.

## FAQs

**Does the description change my ranking?** Search engines say it is not a ranking signal, but a clear one can make more people click your result. Google also often writes its own.

**Why is my picture not shown in the preview?** To keep your browsing private, the tool does not load the picture from its address. Use the sharing debugger of the site you post on to check the image.

**What if a tag has quotes in it?** Quotes, ampersands and angle brackets are escaped, so the HTML stays valid.

**Does it upload my text?** No. Everything is built on your device.
