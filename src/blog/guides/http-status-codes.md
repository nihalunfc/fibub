---
title: "How HTTP status codes work: the five classes and how to read an error"
seoTitle: "How HTTP status codes work, and how to read an error"
summary: "What the three digits of an HTTP status code tell you, why the first digit matters most, and how to work out whether a problem is on your side or the server's."
tools: [http-status-codes, chmod-calculator, robots-txt-generator, subnet-calculator]
updated: 2026-12-06
sources:
  - "Status codes and their meanings: RFC 9110, HTTP Semantics (rfc-editor.org/rfc/rfc9110, checked 2026-12-05), the IANA HTTP Status Code Registry, and RFC 6585, 7725, 8297, 8470, 4918 and 5842 for the extra codes. The plain-language meaning, cause and fix text is fibub's own. Check the official source."
  - "Codes 499 (nginx) and 520 to 526 (Cloudflare) are not in the standard; they are marked as such because they are common in error logs and on error pages."
---

Every answer a web server sends starts with a three-digit number, and that number is often the only clue you get when a page or an app stops working. This article explains how the numbers are organised, how to read one quickly, and how to tell whether the fix is yours or someone else's. When the code points at the server's own setup, a 403 often traces back to file permissions you can work out with the [[chmod-calculator]], crawler trouble to a rule you can write with the [[robots-txt-generator]], and blocked visitors to a firewall range you can check with the [[subnet-calculator]].

## What it is

HTTP is the language browsers and apps use to ask servers for things. Each request gets a **response**, and the first line of the response holds the **status code**.

The **first digit** says which of five classes the code belongs to, and it is the most useful thing to read:

- **1xx, informational**: the request is still going, for example 101 when a WebSocket connection starts.
- **2xx, success**: it worked. 200 is the everyday answer, 201 means something new was created, 204 means "done, nothing to send back".
- **3xx, redirection**: what you want is somewhere else. The new address is in a header called Location.
- **4xx, client error**: the request itself is wrong, unwelcome or too much. Sending it again unchanged will fail again.
- **5xx, server error**: the request may be fine, but the server or something behind it failed. Trying again later can work.

The last two digits pick the exact case inside the class. A program that meets a code it does not know is told to treat it like the x00 code of its class, so an unknown 499 is handled like 400.

Some codes in logs are not in the standard: **499** comes from nginx when the visitor gave up waiting, and **520 to 526** are Cloudflare's own. The tool marks these as vendor codes.

## How to use it

1. Open the lookup page and type the number from your error page or log, such as 413.
2. Or type a word you know, such as "timeout", "redirect" or "rate limit", to see every code about it.
3. Type only the first digit or two (for example 30) to list a whole family.
4. Tap a class chip (1xx to 5xx) to narrow the list to one class.
5. Read the card: what it means, the usual cause and what to do. The grey line names the class and the document that defines the code.

## A worked example

You write a small script that sends orders to a shop's API, and over one afternoon it meets four different codes.

- **401** on the first call. The card says you are not signed in or the token is wrong or expired. You renew the token.
- **429** after 120 quick calls in a row. This is rate limiting: you sent too many requests in a short time. The answer carries a Retry-After header of 30 seconds, so the script waits 30 seconds and slows to one call every second.
- **201** on the next order. Success, and a new order was made; its address is in the Location header.
- **502** at 17:00. The class is 5, so the problem is on the server side: the gateway in front of the shop's app got no good answer from it. Your request was not the cause, so the script retries a minute later and gets 201 again.

## Checked with the tools

The examples above were looked up with the tool's own search code (`filterCodes` in `src/lib/everyday/httpcodes.ts`) run in Node. The chart below counts the tool's list by class with the script `scripts/blog-figures/http-status-codes-guide.mjs`. The list holds 70 codes: 4 informational, 10 success, 8 redirects, 30 client errors and 18 server errors. Of the 18 server errors, 7 are vendor codes (Cloudflare's 520 to 526).

<!-- fig:classes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Of 70 codes, 4xx has 30, 5xx 18 (7 of them vendor codes), 2xx 10, 3xx 8 and 1xx 4." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many codes the list holds in each class</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many codes the list holds in each class</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="175.1" y2="175.1" style="stroke:var(--line)"/><text x="52" y="179.1" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="118.3" y2="118.3" style="stroke:var(--line)"/><text x="52" y="122.3" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="61.4" y2="61.4" style="stroke:var(--line)"/><text x="52" y="65.4" text-anchor="end" style="fill:var(--muted)">30</text><line x1="106.8" x2="106.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="106.8" y="249" text-anchor="middle" style="fill:var(--muted)">1xx</text><line x1="204.4" x2="204.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="204.4" y="249" text-anchor="middle" style="fill:var(--muted)">2xx</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">3xx</text><line x1="399.6" x2="399.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="399.6" y="249" text-anchor="middle" style="fill:var(--muted)">4xx</text><line x1="497.2" x2="497.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="497.2" y="249" text-anchor="middle" style="fill:var(--muted)">5xx</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Class</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Codes listed</text><circle cx="106.8" cy="209.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="175.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="186.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="61.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="129.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="220.6" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="192.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="192.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="399.6" cy="112.6" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="197.9" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="106.8" cy="232" r="5" style="fill:var(--ink);opacity:1"/><circle cx="204.4" cy="232" r="5" style="fill:var(--ink);opacity:1"/><circle cx="302" cy="232" r="5" style="fill:var(--ink);opacity:1"/><circle cx="399.6" cy="226.3" r="5" style="fill:var(--ink);opacity:1"/><circle cx="497.2" cy="192.2" r="5" style="fill:var(--ink);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">All listed</text><circle cx="161" cy="36" r="4" style="fill:var(--c-tools)"/><text x="172" y="40" style="fill:var(--muted)">Defined in RFC 9110</text><circle cx="323.8" cy="36" r="4" style="fill:var(--ink)"/><text x="334.8" y="40" style="fill:var(--muted)">Vendor, not standard</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The 70 codes in the tool's list, counted by class from its own data. Client errors (4xx) are the biggest group; most vendor codes are Cloudflare 52x server errors.</figcaption></figure>
<!-- /fig:classes -->

While checking, we found the tool page's own worked example said a search for "timeout" lists 522. It does not: 522's name is "Connection Timed Out", which does not contain the word "timeout". The real list is 408, 499, 504 and 524, and the tool page now says so.

## Where it is used

- **Running a website.** Server logs list a code for every visit. A sudden rise in 404s points to a broken link, and a rise in 5xx means something on the server failed.
- **Search engines.** Crawlers treat 301 as "moved for good" and pass the old page's standing to the new address, while 404 and 410 pages drop out of results.
- **Building and testing APIs.** Clear codes let other programs react correctly: retry on 503, ask for a new login on 401, fix the fields on 422.

## Common mistakes

- **Retrying a 4xx unchanged.** A 400 or 403 will come back the same way. Change the request, the login or the permission first.
- **Using 302 for a permanent move.** Search engines may keep the old address. Use 301 or 308 when a page has moved for good.
- **Mixing up 401 and 403.** 401 means "who are you?", 403 means "I know who you are, and no". Signing in again will not fix a 403.
- **Blaming the visitor for a 502 or 504.** Both come from a proxy in front of your app. Look at the app behind it first.

## Questions people ask

**Can a page show an error but send 200?** Yes. Some sites show a "not found" page with a 200 code, called a soft 404. Search engines may then index the error page, so send a real 404.

**What is the most common code?** On a healthy site, 200 by far. 304 is often common too, for files the browser already has in its cache.
