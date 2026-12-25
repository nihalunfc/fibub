---
title: "What meta tags do: page titles, descriptions, canonical links and Open Graph explained"
seoTitle: "What meta tags do, from canonical links to Open Graph"
summary: "What each line in a page's head does for search and shared links: title, description, canonical, robots, Open Graph and Twitter cards, and good lengths."
tools: [meta-tag-maker, robots-txt-generator, slug-maker, url-encoder]
updated: 2026-12-06
sources:
 - "Length guides are rules of thumb from Google Search Central (titles of about 50 to 60 characters or 600 px, descriptions of about 120 to 160 characters; Google may rewrite either). Tag names follow the Open Graph protocol (ogp.me) and X's Twitter card markup. The pixel width is measured in your browser with an Arial font, so it is an estimate. Checked 2026-12-05; check the official source of each search engine."
---

Meta tags are the few hidden lines at the top of a web page that tell search engines and chat apps what the page is called, what it is about and which picture to show. This article explains what each tag does and how they fit together, for bloggers, small business owners and anyone building a first website. To control which parts of a site crawlers may visit at all, write a file with the [[robots-txt-generator]]; for short, readable page addresses use the [[slug-maker]]; and to make sure an address with spaces or accents is safe, run it through the [[url-encoder]].

## What it is

Everything here lives inside the page's `<head>` element. The main lines are:

- **`<title>`**: the page's name. Browsers show it on the tab, and search engines usually use it as the headline of the result. Google shows roughly the first 600 pixels, which is about 50 to 60 characters.
- **Meta description**: a one- or two-sentence summary. Search engines often show it under the headline, cut at around 155 to 160 characters.
- **Canonical link**: names the one main address of the page. A shop page reachable with and without `?sort=price` should point both at one canonical address.
- **Robots meta**: page-level instructions. `noindex` asks to keep the page out of results; `nofollow` asks crawlers not to follow its links. `max-image-preview:large` allows a big image in results and Discover. With none of these, the default is "index, follow", so the line can be left out.
- **Open Graph (`og:`) tags**: a standard first written for Facebook and now read by LinkedIn, WhatsApp, Slack, Discord and many more. `og:title`, `og:description`, `og:image`, `og:url` and `og:type` build the share card.
- **Twitter card tags**: X reads its own `twitter:card` line (small or large picture) and can fall back to Open Graph for the rest.

## How to use it

1. Open the Meta tag maker and type the page title. Watch the meter under it: green is a good length, amber is short, red will probably be cut.
2. Write the description and check its meter the same way.
3. Fill in the page address (the canonical link) and the site name.
4. Add a share image address if you have a picture, ideally 1200 x 630 pixels.
5. Open **More options** to set the page type, language code, robots choices, Twitter handle or browser bar colour.
6. Look at the two previews, then press **Copy HTML** (or **Download**) and paste the lines inside your page's `<head>`.

## A worked example

A baking blog has a post at `https://example.com/sourdough/feeding/`.

- **Title:** "How to feed a sourdough starter: a beginner's schedule" is **54 characters**, inside the 30 to 60 range, so the meter is green.
- **Description:** "Feed your starter once a day at room temperature, or once a week in the fridge. Ratios, timings and signs it is ready to bake with." is **131 characters**, inside 70 to 160, also green.
- **Site name** Crumb Notes, **page type** Article, no image yet.

The tool writes **14 lines**: charset, viewport, title, description, canonical, robots (`index, follow, max-image-preview:large`, because large previews are allowed), five Open Graph lines (title, description, type, url, site name) and three Twitter lines. The Twitter card is `summary`, the small one, because there is no image to make large.

Add a share image and a picture description and the output grows to **18 lines**: `og:image`, `og:image:alt`, `twitter:image` and `twitter:image:alt` appear, and the card switches to `summary_large_image`. Untick **Allow large image previews** instead, and the robots line disappears altogether (13 lines), since plain "index, follow" is what search engines do anyway.

## Checked with the tools

The line counts above came from the tool's own `buildMeta()` (`src/lib/dev/meta.ts`), run in Node with the same inputs. The chart repeats that for a page filled in one field at a time, to show which choices add lines. An empty form still gives 5 lines: charset, viewport, `og:type`, `twitter:card` and the robots line (because large image previews are on by default). The title and the description add three lines each (one for search, one for Open Graph, one for X), the address two (canonical and `og:url`), the site name one, and the image and its description two each, while also switching X to the large card.

<!-- fig:lines -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 600 260" role="img" aria-label="Empty: 5 lines, + title: 8 lines, + description: 11 lines, + address: 13 lines, + site name: 14 lines, + image: 16 lines, + image text: 18 lines" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Lines of tags written as the form fills up</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Lines of tags written as the form fills up</text><line x1="58" x2="586" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="586" y1="168.5" y2="168.5" style="stroke:var(--line)"/><text x="52" y="172.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="586" y1="123" y2="123" style="stroke:var(--line)"/><text x="52" y="127" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="586" y1="77.5" y2="77.5" style="stroke:var(--line)"/><text x="52" y="81.5" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="586" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">20</text><line x1="95.7" x2="95.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="95.7" y="231" text-anchor="middle" style="fill:var(--muted)">Empty</text><line x1="171.1" x2="171.1" y1="214" y2="218" style="stroke:var(--muted)"/><text x="171.1" y="231" text-anchor="middle" style="fill:var(--muted)">+ title</text><line x1="246.6" x2="246.6" y1="214" y2="218" style="stroke:var(--muted)"/><text x="246.6" y="231" text-anchor="middle" style="fill:var(--muted)">+ descr.</text><line x1="322" x2="322" y1="214" y2="218" style="stroke:var(--muted)"/><text x="322" y="231" text-anchor="middle" style="fill:var(--muted)">+ address</text><line x1="397.4" x2="397.4" y1="214" y2="218" style="stroke:var(--muted)"/><text x="397.4" y="231" text-anchor="middle" style="fill:var(--muted)">+ site name</text><line x1="472.9" x2="472.9" y1="214" y2="218" style="stroke:var(--muted)"/><text x="472.9" y="231" text-anchor="middle" style="fill:var(--muted)">+ image</text><line x1="548.3" x2="548.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="548.3" y="231" text-anchor="middle" style="fill:var(--muted)">+ image text</text><line x1="58" x2="586" y1="214" y2="214" style="stroke:var(--muted)"/><text x="322" y="252" text-anchor="middle" style="fill:var(--ink)">Field added</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Lines of HTML</text><path d="M95.7 168.5L171.1 141.2L246.6 113.9L322 95.7L397.4 86.6L472.9 68.4L548.3 50.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="95.7" cy="168.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="171.1" cy="141.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="246.6" cy="113.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="322" cy="95.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="397.4" cy="86.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="472.9" cy="68.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="548.3" cy="50.2" r="4" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="586" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Lines written by buildMeta() for the sourdough example, adding one field at a time, with the tool's default settings. Recomputed with the tool's own code.</figcaption></figure>
<!-- /fig:lines -->

## Where it is used

- **Blogs and news sites.** Each article needs its own title, description and share image, or every shared link looks the same.
- **Online shops.** Canonical links stop sorted and filtered versions of a product page from competing with each other.
- **Staging and private pages.** A `noindex` line keeps test pages, thank-you pages and internal tools out of search results.

## Common mistakes

- **One description for the whole site.** Search engines may ignore repeated descriptions and write their own. Give each page its own.
- **A canonical that points to the wrong page.** Copying a template and forgetting to change the address can tell search engines to drop the page. Always paste the page's own address.
- **Leaving `noindex` on after launch.** It is common to block a site while building it. Check the robots line before going live.
- **Relative image links.** `og:image` needs the full address starting with https://, or share cards show no picture.

## Questions people ask

**Do meta keywords still matter?** No. Major search engines have ignored the `keywords` meta tag for years, so the tool does not write one.

**Why does Google show a different title from mine?** It rewrites titles that are too long, too vague or do not match the page. A clear title that matches the main heading is changed less often.

**Do I need both Open Graph and Twitter tags?** X can fall back to Open Graph for the title, description and image, but it needs `twitter:card` to choose the card size, so writing both is the safe choice.
