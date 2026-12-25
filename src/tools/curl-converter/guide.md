---
name: Curl converter
num: 3514
shelf: everyday
code: T1414
section: dev-text
title: "Curl Converter: convert curl to JavaScript fetch and Python requests"
summary: "Paste a curl command and get the same request as JavaScript fetch, Python requests or a plain HTTP request. It only reads the text and never sends anything."
status: live
ads: false
order: 3514
icon: sliders
works: offline
updated: 2026-12-07
related: [http-status-codes, json-formatter, code-beautifier]
sources:
  - "curl options as described in the curl manual, curl.se/docs/manpage.html (checked 2026-12-07). Check the official source for options not listed here."
flow:
  - { icon: copy, label: "Paste curl" }
  - { icon: file, label: "Pick code" }
  - { icon: check, label: "Copy" }
---

## What it does

API guides and browser developer tools love to show a request as a `curl` command. This page turns that command into code you can use in your own project: JavaScript `fetch`, Python `requests`, or a plain HTTP request as it travels over the wire. It understands the method, headers, request body, passwords, form uploads, line continuations and the usual kinds of quotes.

It only reads the text you paste. It never runs the request, never contacts the address and never sends your tokens anywhere. Once you have the code, [[json-formatter]] can tidy a JSON body, [[code-beautifier]] can clean up the result, and [[http-status-codes]] explains the answer you get back.

## How to use it

1. Paste the curl command into the box. Multi-line commands ending in `\` work.
2. Pick JavaScript fetch, Python requests or HTTP request.
3. Check the code, then press Copy.

## What each setting does

- **-X or --request**: the method. If you leave it out, curl uses GET, or POST when there is a body.
- **-H**: a header, such as `Authorization` or `Content-Type`.
- **-d, --data-raw, --data-binary**: the request body. Several -d flags are joined with `&`.
- **--json**: sends the body as JSON and adds the JSON headers.
- **-u user:pass**: basic sign-in, written as an `Authorization` header (fetch, HTTP) or `auth=` (Python).
- **-F**: a form field. `@file` means a file upload.
- **-G**: puts the -d data on the end of the address instead.

## Worked example

`curl 'https://api.example.com/v1/users' -H 'Content-Type: application/json' -H 'Authorization: Bearer abc' -d '{"name":"Asha","age":30}'` becomes a POST. In fetch the body is written with `JSON.stringify`; in Python it is `requests.post(url, headers=headers, json=payload)`; as plain HTTP it starts with `POST /v1/users HTTP/1.1` and `Host: api.example.com`.

## FAQs

**Does it send my request?** No. It only converts text. Nothing is run or uploaded.

**Which options are not supported?** Options that change how curl itself behaves, like -k, -L, -s or proxies, are skipped. The request is still converted.

**Why does fetch use FormData for -F?** Because that is how browsers send forms. For files, you swap in your own file input.

**Should I paste real tokens?** Pasting stays on your device, but treat any token you share elsewhere as private.
