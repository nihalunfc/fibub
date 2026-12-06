---
title: "What robots.txt and a sitemap really do, and what they cannot do"
seoTitle: "What robots.txt and sitemap.xml do, and their limits"
summary: "How crawlers read robots.txt, why Disallow does not hide a page, how the longest rule wins, and what a sitemap can and cannot tell a search engine."
tools: [robots-txt-generator, meta-tag-maker, http-status-codes, slug-maker]
updated: 2026-12-06
sources:
  - "Robots Exclusion Protocol, RFC 9309 (rfc-editor.org): User-agent, Allow and Disallow rules. Crawl-delay is not part of the standard; Google ignores it, Bing and some others obey it."
  - "sitemaps.org protocol: <loc>, <lastmod>, <changefreq> and <priority>; at most 50,000 addresses and 50 MB per file. Google says it ignores changefreq and priority; they are optional hints."
  - "AI crawler names (GPTBot, ClaudeBot, CCBot, Google-Extended, PerplexityBot and others) come from each company's own crawler page and change over time. Check the official source for the current list."
---

Every website has two small files that talk only to machines: robots.txt, which asks crawlers to stay out of some paths, and sitemap.xml, which lists the pages you would like found. Each does less than people expect. This article explains how crawlers actually read them, for anyone running a small site or blog. To control how a single page looks in search results, the [[meta-tag-maker]] writes the tags that go inside the page; to check what your server answers for an address, look it up in [[http-status-codes]]; and to tidy page addresses before you list them, use the [[slug-maker]].

## What it is

**robots.txt** is a plain text file that must sit at the very top of a site, at `https://yoursite/robots.txt`. It is made of groups. Each group starts with one or more `User-agent:` lines naming crawlers (`*` means any crawler), followed by rules:

- `Disallow: /path` asks the crawler not to fetch any address that **starts with** that path.
- `Allow: /path` makes an exception inside a wider Disallow.

Two details catch people out. The match is on the start of the address, so `Disallow: /search` also blocks `/searchlight/` and `/search-tips`. Add a closing slash, `/search/`, if you mean the folder only. And when an Allow and a Disallow both match, the crawler follows the **longest** (most specific) rule, and if they are equally long, Allow wins. (RFC 9309, the standard crawlers follow).

A crawler that finds a group naming it by name uses that group and ignores the `*` group. That is why the AI-crawler block in the generator is a separate group with `Disallow: /`.

Above all, robots.txt is a **request about visiting**, not about showing. A disallowed page can still appear in results, with no description, if other sites link to it. To keep a page out of results, let it be crawled and give it a noindex tag, or put it behind a password.

**sitemap.xml** is the opposite: a list of addresses you want crawled, each in a `<url>` block with `<loc>` (the full address) and, if you like, `<lastmod>` (the date it last changed). The protocol also has `<priority>` and `<changefreq>`, but Google says it ignores both. A real, honest `lastmod` is the one extra that helps. One file may hold at most 50,000 addresses and 50 MB.

## How to use it

1. Type your site address. The tool tidies it and fills in the sitemap address.
2. In **Keep crawlers out of these paths**, put one path per line. Lines without a leading slash get one.
3. Add any exceptions in **Always allow these paths**.
4. Tick the AI-crawler box only if you want to ask AI-training bots to stay away. Leave crawl delay at 0 unless a crawler is overloading your server.
5. In the sitemap box, paste one page per line: the path or full address, then an optional date (YYYY-MM-DD) and priority.
6. Read any warnings under the box, then copy or download both files and put them in your site's top folder.

## A worked example

A bakery site, `www.riverbakery.example/`, wants crawlers out of the cart, customer accounts and its search results, but its account help page should stay crawlable. Typed into the tool:

- Disallow: `/cart/`, `account/`, `/search`
- Allow: `/account/help/`

The tool adds the missing slash to `account/` and writes:

```
User-agent: *
Allow: /account/help/
Disallow: /cart/
Disallow: /account/
Disallow: /search

Sitemap: https://www.riverbakery.example/sitemap.xml
```

For `/account/help/faq/`, two rules match: `/account/` (9 characters) and `/account/help/` (14 characters). The longer Allow wins, so the help pages stay open. But `/search` with no closing slash would also block a future `/searchable-menu/` page, so `/search/` is the safer choice.

For the sitemap, four lines: `/ 2026-12-01 1.0`, `/menu/ 2026-11-28 0.8`, `/menu/sourdough/ 2026-11-20` and `/about 2026-13-01`, with "Priority for lines without one" set to 0.5. The tool builds four `<url>` entries. It writes priority 1.0 as `1`, gives the sourdough page 0.5, and warns that `2026-13-01` is not a real date, so the about page goes in with no `lastmod` at all rather than a wrong one.

## Checked with the tools

The robots.txt above and the four sitemap entries were produced by the generator's own code (`src/lib/web/robots.ts`) run in Node: `normaliseSite()`, `cleanPaths()`, `buildRobots()`, `parseUrls()` and `buildSitemap()`. The chart below uses the same `buildSitemap()` to measure how big a file of 50,000 pages gets as the addresses grow longer.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 260" role="img" aria-label="A 50,000-entry sitemap is 5.3 MB with 40-character addresses and reaches 50 MB only when addresses average more than about 930 characters." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Size of a 50,000-page sitemap.xml</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Size of a 50,000-page sitemap.xml</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="172.6" y2="172.6" style="stroke:var(--line)"/><text x="52" y="176.6" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="131.3" y2="131.3" style="stroke:var(--line)"/><text x="52" y="135.3" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="89.9" y2="89.9" style="stroke:var(--line)"/><text x="52" y="93.9" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="48.5" y2="48.5" style="stroke:var(--line)"/><text x="52" y="52.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="214" y2="218" style="stroke:var(--muted)"/><text x="58" y="231" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="214" y2="218" style="stroke:var(--muted)"/><text x="180" y="231" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="302" x2="302" y1="214" y2="218" style="stroke:var(--muted)"/><text x="302" y="231" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="424" x2="424" y1="214" y2="218" style="stroke:var(--muted)"/><text x="424" y="231" text-anchor="middle" style="fill:var(--muted)">1.5e+3</text><line x1="546" x2="546" y1="214" y2="218" style="stroke:var(--muted)"/><text x="546" y="231" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--muted)"/><text x="302" y="252" text-anchor="middle" style="fill:var(--ink)">Average address length (characters)</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">File size (MB)</text><line x1="58" x2="546" y1="131.3" y2="131.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="126.30000000000001" text-anchor="end" style="fill:var(--muted)">50 MB limit</text><path d="M67.8 205.2L82.4 200.3L106.8 192L155.6 175.4L204.4 158.9L253.2 142.4L302 125.8L350.8 109.3L424 84.4L546 43.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="67.8" cy="205.2" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="82.4" cy="200.3" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="192" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="175.4" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="158.9" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="142.4" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="125.8" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="109.3" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="84.4" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="43.1" r="2.2" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Sitemap size for 50,000 pages, each with a lastmod date, measured from the XML the generator writes. The dashed line is the 50 MB limit per file in the sitemaps.org protocol.</figcaption></figure>
<!-- /fig:size -->

With 40-character addresses, 50,000 entries come to under 6 MB, so the 50,000-address limit bites long before the 50 MB one. Only addresses averaging more than about 930 characters would reach 50 MB first.

## Where it is used

- **Staging sites.** A test copy is often disallowed so it does not compete with the real site; a password is safer.
- **Online shops.** Filter and sort pages (`?colour=red&sort=price`) can create thousands of near-copies. Disallowing them saves crawl time for real product pages.
- **Publishers and artists.** The AI-crawler group states that a site does not want its pages used for AI training. It is a request, not a lock.

## Common mistakes

- **Blocking a page to hide it.** Disallow stops the visit, so the crawler never sees a noindex tag on that page. Use noindex or a password instead.
- **Forgetting that paths are prefixes.** `/blog` blocks `/blogroll/` too. End folder rules with a slash.
- **Putting robots.txt in a subfolder.** Crawlers only read it at the top of the host. `example.com/shop/robots.txt` is ignored.
- **Faking lastmod dates.** Setting every page to today teaches search engines to ignore your dates. Use the day the content really changed.

## Questions people ask

**Is robots.txt case-sensitive?** The paths are: `/Admin/` and `/admin/` are different rules. Crawler names in `User-agent:` lines are matched without regard to case.

**Does a subdomain need its own file?** Yes. `shop.example.com` and `www.example.com` are separate hosts, each with its own robots.txt and its own sitemap.

**How long until changes take effect?** Search engines cache robots.txt, usually for up to a day, so a new rule is not obeyed instantly.
