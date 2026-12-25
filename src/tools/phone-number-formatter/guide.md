---
name: Phone number checker
num: 3551
shelf: everyday
code: T1451
section: reminders-travel
title: "Phone number checker: validate and format numbers for any country"
summary: "Check whether a phone number is valid for a country, see if it is mobile or landline, and get its E.164, international, national and tel: forms. Paste a list to check many at once."
seoTitle: "Phone number validator and formatter (free)"
status: live
ads: false
order: 3551
icon: phone
works: offline
updated: 2026-12-07
related: [dialling-codes, contacts-file-tool, text-extractor]
sources:
  - "Number formats: ITU-T Recommendation E.164 (itu.int), RFC 3966 'The tel URI for Telephone Numbers' (rfc-editor.org/rfc/rfc3966), checked 2026-12-07."
  - "Numbering plans and validity rules: libphonenumber-js, MIT licence (gitlab.com/catamphetamine/libphonenumber-js), built on Google's open libphonenumber metadata. Plans change, so check the official source (the country's telecom regulator). Checked 2026-12-07."
flow:
  - { icon: phone, label: "Type number" }
  - { icon: flag, label: "Country" }
  - { icon: check, label: "Check" }
  - { icon: copy, label: "Copy" }
---

## What it does

A phone number can be written many ways: 098765 43210, +91 98765 43210, (650) 253-0000 or tel:+16502530000. Systems that store or send messages to numbers usually want one standard form, called E.164, which is a plus sign, the country code and the number with no spaces. This checker reads a number, tells you whether it is valid for a country, whether it is a mobile or a landline where that can be known, and gives you the number in each common format.

Type one number to see everything about it, or paste a list, one number per line, to get a table you can copy or download as CSV. It checks the format and numbering rules only. It does not call the number, look anyone up or say whether it is in service. Everything runs in your browser and nothing you type is sent anywhere. To look up country codes and how to dial abroad use [[dialling-codes]], to tidy a contacts export use [[contacts-file-tool]], and to pull numbers out of a document use [[text-extractor]].

## How to use it

1. Choose the country the number belongs to. This is used for numbers written the local way without a + code.
2. Type or paste the number. The result updates as you type.
3. Read the verdict, then copy the E.164, international or national form.
4. For many numbers, paste them in the box below, one per line, and copy or download the CSV.

## What each result means

- **Valid**: the number fits a real numbering pattern for that country (length and starting digits).
- **Possible but not valid**: the length is allowed there, but no numbers like it are in use.
- **Type**: mobile, fixed line, toll free, premium rate and so on. In some countries, such as the US and Canada, mobile and landline numbers look the same, so it says "fixed line or mobile".
- **E.164**: +, country code and number with no spaces, the form most apps and SMS services expect.
- **International**: the readable form with the country code, such as +91 98765 43210.
- **National**: how people write it inside the country, such as 098765 43210.
- **RFC 3966**: the tel: link that makes a number tappable on a web page.

## Worked example

With India chosen, typing 098765 43210 shows a valid Mobile number in India. E.164 is +919876543210, international is +91 98765 43210, national is 098765 43210 and the link is tel:+919876543210. Typing +44 20 7946 0958 with India still chosen gives a United Kingdom landline, because the + code is read first.

## FAQs

**Does valid mean the number is in service?** No. It means the number has a possible shape in that country. Only calling it (or a carrier lookup) can tell you more.

**Why do some US numbers say fixed line or mobile?** North American numbering does not separate them, so nobody can tell from the digits.

**Why is my number "possible but not valid"?** The length is right but the starting digits do not match any range. Check for a typo.

**Is the list saved?** No. It stays in this page and disappears when you close it.
