---
name: HTTP status codes
num: 3141
shelf: everyday
code: T1122
section: web-servers
title: "HTTP status codes: searchable list with meanings, causes and fixes"
summary: "Look up any HTTP status code from 100 to 526: what it means in plain words, the usual cause, and what to do about it. Search by number or word and filter by 1xx to 5xx."
status: live
ads: false
order: 3141
icon: search
works: offline
updated: 2026-12-05
related: [chmod-calculator, robots-txt-generator, subnet-calculator]
sources:
  - "Status codes and their meanings: RFC 9110, HTTP Semantics (rfc-editor.org/rfc/rfc9110, checked 2026-12-05), the IANA HTTP Status Code Registry, and RFC 6585, 7725, 8297, 8470, 4918 and 5842 for the extra codes. The plain-language meaning, cause and fix text is fibub's own. Check the official source."
  - "Codes 499 (nginx) and 520 to 526 (Cloudflare) are not in the standard; they are marked as such because they are common in error logs and on error pages."
flow:
  - { icon: search, label: "Search" }
  - { icon: eye, label: "Read" }
  - { icon: check, label: "Fix" }
---

## What it does

Every time your browser or an app asks a web server for something, the server begins its answer with a three-digit status code. 200 means all is well, 404 means not found, 500 means the server broke. This page lists the codes you are likely to meet, from 1xx to 5xx, with what each one means, the usual reason it appears and what to do next.

It runs on this page and works offline. Nothing you type is sent anywhere. Server owners may also need [[chmod-calculator]] for file permissions that cause 403 errors, [[robots-txt-generator]] to guide search crawlers, and [[subnet-calculator]] when firewall rules block visitors.

## How to use it

1. Type a number (404) or a word (redirect, timeout, rate limit) in the search box. A partial number such as 30 shows every 30x code.
2. Press a class chip to see only informational, success, redirect, client-error or server-error codes.
3. Read the card: what it means, the typical cause and what to do. The small grey line shows the class and where the code is defined.

## What each setting does

- **1xx Informational**: the request is still in progress, for example 101 for a WebSocket.
- **2xx Success**: it worked (200 OK, 201 Created, 204 No Content).
- **3xx Redirection**: go somewhere else (301 moved for good, 302 or 307 for now, 304 use your cached copy).
- **4xx Client error**: the request has a problem (404 not found, 403 forbidden, 429 too many requests).
- **5xx Server error**: the server failed (500, 502 bad gateway, 503 unavailable, 504 gateway timeout).

## Worked example

A visitor sees 502 after you restart your app. Search 502: Bad Gateway means the proxy (nginx or a CDN) got a bad or no answer from the app behind it. The usual cause is the app being down or restarting, so check that it is running and read its log. A 504 would instead mean the app answered too slowly, and a 521 from Cloudflare means it could not connect at all. Searching "timeout" lists 408, 504, 522 and 524 together.

## FAQs

**What is the difference between 401 and 403?** 401 means you are not signed in or your login is wrong; 403 means the server knows you and still says no.

**301 or 302 for a moved page?** Use 301 (or 308) for a permanent move and 302 (or 307) for a temporary one. Search engines treat them differently.

**Is 418 real?** It began as an April Fools' joke in 1998 and is now reserved, so servers can use it for fun.
