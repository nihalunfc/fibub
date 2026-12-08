---
name: LZ compression
num: 4262
shelf: science
code: T1962
section: information-theory-and-cryptography
title: "LZ compression: see LZ77, LZ78 and LZW work step by step"
summary: "Type any text and step through LZ77 (sliding window copies), LZ78 and LZW (a growing dictionary), then compare their sizes with entropy and real DEFLATE, and measure how alike two texts are by how well they compress together."
seoTitle: "LZ77, LZ78 and LZW compression, step by step"
status: live
ads: false
order: 4262
icon: sliders
works: offline
updated: 2026-12-08
related: [huffman-coding, entropy-calculator, cipher-teacher, big-o-plotter, error-correcting-codes]
sources:
  - "J. Ziv and A. Lempel, A universal algorithm for sequential data compression, IEEE Transactions on Information Theory 23 (1977), 337-343 (LZ77), and Compression of individual sequences via variable-rate coding, IEEE Transactions on Information Theory 24 (1978), 530-536 (LZ78)."
  - "T. A. Welch, A technique for high-performance data compression, IEEE Computer 17 (1984), 8-19 (LZW). The example TOBEORNOTTOBEORTOBEORNOT and its 16 codes (84 79 66 69 79 82 78 79 84 256 258 260 265 259 261 263) is the standard textbook one."
  - "P. Deutsch, DEFLATE Compressed Data Format Specification 1.3, RFC 1951 (1996): DEFLATE is LZ77 followed by Huffman coding. The page's DEFLATE bar uses your browser's built-in CompressionStream when it has one."
  - "R. Cilibrasi and P. M. B. Vitanyi, Clustering by compression, IEEE Transactions on Information Theory 51 (2005), 1523-1545: the normalised compression distance. Here the compressor C is this page's LZ77 size, so the numbers are indicative, not the paper's."
  - "Bit counts are this page's own simple teaching format (see the note under the size bars), not any file format, so they differ a little from real tools."
flow:
  - { icon: pencil, label: "Type text" }
  - { icon: play, label: "Step through" }
  - { icon: curve, label: "Compare" }
  - { icon: check, label: "Check" }
---

## What it does

Most everyday compression (ZIP, PNG, gzip, web pages sent over the internet) is built on one idea from Abraham Lempel and Jacob Ziv: if some text has appeared before, say where instead of saying it again. This tool lets you type any text and watch three versions of that idea work, one token at a time.

**LZ77** keeps a sliding window of recent text and writes either a plain character or a pair "go back d, copy l". **LZ78** and **LZW** keep a growing dictionary of phrases instead: LZW starts with the 256 single bytes and adds one new phrase for every code it writes, so the decoder can rebuild the same dictionary without being told. The bars below the stepper compare the sizes with the entropy limit (what a code could do knowing only how often each character appears) and with real DEFLATE, which is LZ77 followed by Huffman coding. To see that Huffman half, go to [[huffman-coding]]; to measure the limit itself use the [[entropy-calculator]]; and for secret codes rather than short ones see the [[cipher-teacher]].

## How to use it

1. Pick a ready-made example or type your own text (up to 3,000 characters).
2. Choose LZ77, LZ78 or LZW. For LZ77 you can also change the window: 16 bytes means it can only look back a little.
3. Step through the tokens with the arrows, the slider, or Play. Dashed bytes in LZ77 are the ones being copied; the table lists every token so far.
4. Read the size bars: how many bytes each method needs against the original.
5. In the similarity card, compare two texts, or paste your own, and read the distance.

## What each setting does

- **LZ77 window**: how far back a copy may reach. A longer window finds more repeats but costs more bits to say how far.
- **Literal and copy**: a literal costs 9 bits (a flag and 8 bits of data); a copy costs 1 + log₂(window) + 8 bits. Copies are only used for 3 bytes or more, and a copy may overlap itself, which is how a long run costs one token.
- **LZ78 token**: (entry number, next character). Its number needs log₂ of the entries so far, so it grows slowly.
- **LZW code**: 9 bits at first, then 10, 11 and so on as the table grows. The new phrase it adds is the one it just wrote plus the next character.
- **Entropy bar**: bits per character × length. It ignores order, so repeated text can beat it.

## Worked example

The text "abracadabra abracadabra" is 23 bytes = 184 bits. LZ77 writes the seven literals a b r a c a d, then one copy "go back 7, copy 4" for "abra", then a literal space, then one copy "go back 12, copy 11" for the whole first word: 8 literals × 9 bits + 2 copies × 21 bits = 114 bits (15 bytes, 62% of the original). Order-0 entropy is 2.21 bits per character, 51 bits in total, but no real code reaches that without a table describing the letter frequencies.

LZW on TOBEORNOTTOBEORTOBEORNOT writes 16 codes of 9 bits = 144 bits instead of 192, and the first phrases it learns are TO = 256, OB = 257, BE = 258. Six repeats of "Compression finds repeats. " (162 bytes) squash to 264 bits (33 bytes) under LZ77.

## What goes wrong

- **Tiny inputs grow.** Three letters become 27 bits, more than the 24 they started with: every token carries bookkeeping and there is nothing to reuse.
- **Random text barely compresses.** Random letters have no repeats, so LZ77 spends 9 bits per letter. Even though 26 letters only need 4.7 bits each, LZ cannot see that.
- **Already compressed data cannot shrink.** Compressed files look random. The counting argument at the bottom of the page shows why no method can shrink everything: of 65,536 files of 16 bits, only 65,535 files are shorter, and at most 511 of them can shrink by 8 bits or more.
- **A window that is too small misses far repeats.** The "window matters" example copies a 100-letter block 100 letters later: a 256-byte window sees it, 64 bytes does not.
- **Short texts make noisy similarity numbers.** The distance needs a few hundred characters to mean much.

This page works on the bytes of your text (UTF-8), one dictionary at a time. It does not build real ZIP or gzip files, and it does not implement the extra tricks real tools use (hash chains, lazy matching, Huffman tables).

## FAQs

**Why does compression measure similarity?** If A and B share a lot, then A followed by B compresses to little more than A alone. The normalised compression distance turns that into a number between about 0 (alike) and about 1 (unrelated).

**Is LZW patented?** The LZW patents expired in 2003 and 2004, so it is free to use today (GIF and TIFF use it).

**Why can LZ beat entropy?** The entropy bar counts each character as independent. Real text and data have repeats and structure, which LZ exploits and the order-0 limit cannot see.

**Does anything leave my device?** No. The text stays in the page; the real DEFLATE bar uses your browser's own built-in compressor.
