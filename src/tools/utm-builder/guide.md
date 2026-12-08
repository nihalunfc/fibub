---
name: UTM builder
num: 3512
shelf: everyday
code: T1412
section: web-servers
title: "UTM Builder: free campaign link builder for Google Analytics"
summary: "Add utm_source, utm_medium, utm_campaign, utm_term, utm_content and utm_id to any link, one at a time or in bulk, and read a tracked link back into its parts."
status: live
ads: false
order: 3512
icon: sliders
works: offline
updated: 2026-12-07
related: [link-cleaner, url-encoder, meta-tag-maker]
sources:
  - "UTM parameters as used by Google Analytics (Google Analytics Help, Campaigns and traffic sources, checked 2026-12-07). Check the official source for how your analytics tool reads them."
flow:
  - { icon: link, label: "Paste link" }
  - { icon: sliders, label: "Add tags" }
  - { icon: copy, label: "Copy" }
---

## What it does

A UTM link is a normal web link with a few extra labels on the end, like `?utm_source=newsletter&utm_medium=email&utm_campaign=spring-sale`. When someone clicks it, your analytics tool reads the labels and tells you which email, ad or post brought the visit. This page adds those labels for you, keeps any other query parts and the `#hash` that were already in the link, and never loads the page.

It also works the other way. Paste a tracked link and it splits it into source, medium, campaign, term, content, ID, the other query parts and the hash. For one link at a time it is quick; for a whole campaign, switch on bulk mode and add the same tags to a list of links. It is the opposite of the link cleaner, which strips these labels. Next you might check the escaping with [[url-encoder]], or tidy a link first with [[link-cleaner]]. Page descriptions are covered by [[meta-tag-maker]].

## How to use it

1. Type or paste the page address. If you leave out `https://`, it is added.
2. Fill in source, medium and campaign. These three are the ones analytics tools expect. Term, content and ID are optional.
3. Leave "lowercase" ticked unless you have a reason not to.
4. Press Copy and use the link in your email, ad or post.
5. For many links, tick Bulk mode and paste one link per line. You get one tracked link per line.

## What each setting does

- **Source**: who sends the visitor, like `newsletter`, `google` or `linkedin`.
- **Medium**: the type of channel, like `email`, `cpc` or `social`.
- **Campaign**: your name for the push, like `spring-sale`.
- **Term**: the paid search keyword, if you run search ads.
- **Content**: tells apart two links to the same page in one message, like `header-button` and `footer-link`.
- **Campaign ID**: an ID from your ad or analytics tool.
- **Lowercase**: analytics tools count `Email` and `email` as two rows. Lowercase keeps them together.
- **Bulk mode**: applies the same tags to every link you paste, one per line.

## Worked example

Link `https://example.com/shop`, source `newsletter`, medium `email`, campaign `spring sale`. The result is `https://example.com/shop?utm_source=newsletter&utm_medium=email&utm_campaign=spring%20sale`. If the link already ends in `?x=1#top`, the result keeps `x=1` and `#top` and adds the tags between them.

## FAQs

**Do UTM tags change what visitors see?** No. The page looks the same; only your analytics tool reads the labels.

**Should I use UTM tags on links inside my own site?** Usually not. They can start a new visit in analytics and hide where people really came from.

**Are spaces and capital letters a problem?** Spaces become `%20`, which works but looks messy. Short lowercase words with hyphens are easiest to read and group.

**Is my link sent anywhere?** No. Everything is worked out in your browser.
