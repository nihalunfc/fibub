---
name: Token counter
num: 3717
shelf: everyday
code: T1587
section: encode-decode
title: "Token counter: count LLM tokens for GPT and other models"
summary: "Paste text to count its tokens as GPT models see them, with words, characters, coloured token boundaries, a context-window fit bar and a cost estimate from your own price."
status: live
ads: false
order: 3717
icon: sigma
works: offline
updated: 2026-12-08
related: [word-counter, jwt-decoder, json-formatter]
sources:
  - "Tokenizer: the gpt-tokenizer library (MIT licence), a JavaScript port of OpenAI's byte-pair encodings o200k_base and cl100k_base (github.com/niieani/gpt-tokenizer, checked 2026-12-08)."
  - "What a token is and rough sizes (about 4 characters or three quarters of a word in English): OpenAI's help article 'What are tokens and how to count them' (help.openai.com, checked 2026-12-08). Check the official source for your model's exact rules."
  - "Claude, Gemini and Llama use their own tokenizers, so counts here are estimates for them. Prices and context windows change; check your provider's pricing page."
flow:
  - { icon: pencil, label: "Paste" }
  - { icon: sigma, label: "Count" }
  - { icon: chart, label: "Fit" }
  - { icon: coin, label: "Cost" }
---

## What it does

Language models do not read letters or words. They read tokens, which are small chunks of text such as a whole common word, part of a longer word, a space or a punctuation mark. Prompt limits and prices are measured in tokens, so a quick count helps you plan. This token counter cuts your text the way OpenAI's GPT models do and shows the number of tokens, words, characters and tokens per word.

It also colours each token so you can see where the cuts fall, shows how much of several context windows your text fills, and works out a cost from a price you type. Everything runs in your browser and your text is never uploaded. To go from here to other text jobs, try [[word-counter]], [[json-formatter]] or [[jwt-decoder]].

## How to use it

1. Paste or type your text into the box. The counts update as you type.
2. Choose a tokenizer: o200k_base for GPT-4o, GPT-4.1, GPT-5 and the o-series, or cl100k_base for GPT-4 and GPT-3.5.
3. Look at the fit bars to see if the text fits in each context window. Type your own size if yours is missing.
4. Type your provider's price per million tokens to see the estimated cost.

## What each setting does

- **Tokenizer**: the rulebook that cuts text into tokens. Different model families use different ones, so counts differ a little.
- **Context window fit**: the percentage of a window your text fills, or how many tokens you are over. A model also needs room for its reply, so leave some space.
- **Price per million tokens**: you type it, because prices change often and none are built in. Use the input price for prompts and the output price for replies.
- **Token boundaries**: coloured blocks showing each token, up to the first 2000.

## Worked example

The text "hello world" is 2 tokens in both tokenizers: one for "hello" and one for " world" (the space belongs to the second token). That is 2 words and 11 characters, so 1 token per word. If you type a price of 3 per million tokens and have 250,000 tokens, the cost is 0.75. In the fit bars, 5,000 tokens does not fit in a 4,096 window and is over by 904.

## FAQs

**Is the count exact for Claude, Gemini or Llama?** No. They use their own tokenizers, so this is an estimate. For English the numbers are usually in the same range, but code, other languages and emoji can differ more.

**Why are tokens fewer than characters but more than words?** Common words are often one token, while rare words, numbers and non-English text are split into several. English averages about 1.3 tokens per word.

**Does my text leave my device?** No. The tokenizer runs in your browser and nothing is sent anywhere.

**Why is there no built-in price list?** Prices and models change often, so a stored list would go out of date. Typing your own price keeps the estimate right.

**Does the count include chat formatting?** No. Chat messages add a few extra tokens for roles and separators, so the real total can be slightly higher.
