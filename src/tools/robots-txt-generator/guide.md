---
name: Robots txt
num: 3114
shelf: everyday
code: T1095
section: web-servers
title: "Robots.txt and sitemap.xml generator: make both files for your website"
summary: "Make a robots.txt (allow, disallow, crawl delay, sitemap line, optional AI-crawler blocks) and a sitemap.xml from a pasted list of pages with dates and priorities. Copy or download both."
status: live
ads: true
order: 3114
icon: file
works: offline
updated: 2026-12-05
related: [slug-maker, favicon-maker, csv-profiler, http-status-codes, meta-tag-maker]
sources:
  - "Robots Exclusion Protocol, RFC 9309 (rfc-editor.org): User-agent, Allow and Disallow rules. Crawl-delay is not part of the standard; Google ignores it, Bing and some others obey it."
  - "sitemaps.org protocol: <loc>, <lastmod>, <changefreq> and <priority>; at most 50,000 addresses and 50 MB per file. Google says it ignores changefreq and priority; they are optional hints."
  - "AI crawler names (GPTBot, ClaudeBot, CCBot, Google-Extended, PerplexityBot and others) come from each company's own crawler page and change over time. Check the official source for the current list."
flow:
  - { icon: pencil, label: "Site" }
  - { icon: table, label: "Pages" }
  - { icon: check, label: "Check" }
  - { icon: download, label: "Download" }
---

## What it does

A robots.txt file is a short text file at the top of your website that tells search engines and other crawlers which parts of the site they may visit. A sitemap.xml is a list of the pages you want found, with the date each one last changed. This page writes both from a few boxes, and updates them as you type.

Everything happens in your browser; the addresses you type are never sent anywhere. When your pages have friendly addresses, [[slug-maker]] can tidy the titles first, and [[favicon-maker]] covers the small icon search results show.

## How to use it

1. Type your site address, then list the paths crawlers should stay out of (one per line) and any paths to allow inside them.
2. Tick the AI-crawler box if you want to ask AI-training bots to stay away. Leave crawl delay at 0 unless your server struggles.
3. Paste your pages in the sitemap box: the address (or just the path), then an optional date and priority, separated by spaces or commas.
4. Copy or download each file. Put robots.txt and sitemap.xml in the top folder of your site, then submit the sitemap in Google Search Console and Bing Webmaster Tools.

## What each setting does

- **Keep out of these paths**: each line becomes a `Disallow:` rule. `/admin/` blocks everything under it.
- **Always allow**: an `Allow:` rule that wins over a wider Disallow, like `/admin/help/`.
- **Let every crawler see everything**: removes the Disallow lines, so the file says nothing is blocked.
- **Crawl delay**: asks bots to wait that many seconds between visits. Google ignores it.
- **Sitemap address**: becomes the `Sitemap:` line. It defaults to your site plus `/sitemap.xml`.
- **AI crawlers**: adds a block that disallows a list of known AI-training bots. It is a request, not a lock.
- **Date, priority, change hint**: optional extras. A real last-changed date is the most useful one.

## Worked example

For `https://example.com` with `/admin/` and `/tmp/` blocked, the file is `User-agent: *`, `Disallow: /admin/`, `Disallow: /tmp/`, then `Sitemap: https://example.com/sitemap.xml`. Pasting `/about/ 2026-11-15 0.8` gives a sitemap entry whose address is `https://example.com/about/`, last changed 2026-11-15, with priority 0.8.

## FAQs

**Does Disallow hide a page?** No. It only asks crawlers not to visit it, and a blocked address can still show in results if other sites link to it. Use a password or a noindex tag for private pages.

**Where does the file go?** At `https://yoursite/robots.txt`, not in a subfolder.

**Is the AI block reliable?** Reputable crawlers say they obey it; others may not. The bot names change, so check each company's page.
