---
name: Bloom filters
num: 4260
shelf: science
code: T1960
section: computer-science
title: "Bloom filter simulator: false positives, counting filters, count-min and HyperLogLog"
summary: "Add words to a Bloom filter and watch bits light up. See false positives against the formula, the best number of hashes, deleting with a counting filter, a count-min sketch and HyperLogLog."
status: live
ads: false
order: 4260
icon: sliders
works: offline
updated: 2026-12-08
related: [algorithm-visualiser, big-o-plotter, combinatorics-calculator, entropy-calculator, distribution-explorer]
sources:
  - "Bloom filter and its false positive formula: Bloom, B. H. (1970), Space/time trade-offs in hash coding with allowable errors, Communications of the ACM 13(7), 422-426."
  - "Counting Bloom filters: Fan, L., Cao, P., Almeida, J. and Broder, A. Z. (2000), Summary cache: a scalable wide-area web cache sharing protocol, IEEE/ACM Transactions on Networking 8(3), 281-293."
  - "Count-min sketch: Cormode, G. and Muthukrishnan, S. (2005), An improved data stream summary: the count-min sketch and its applications, Journal of Algorithms 55(1), 58-75. HyperLogLog: Flajolet, P., Fusy, E., Gandouet, O. and Meunier, F. (2007), HyperLogLog: the analysis of a near-optimal cardinality estimation algorithm, AofA 2007. Hash: MurmurHash3 by Austin Appleby (public domain)."
  - "Checked in tests/eqviz2/bloom-filters.mjs: MurmurHash3 published test vectors, 9.585 bits per item for 1% and 14.378 for 0.1%, best k = 6.64 for 9,586 bits and 1,000 items, measured rate against the formula, an overfilled filter near 100%, false negatives after clearing bits, counting-filter removal, count-min never underestimating, and HyperLogLog error about 1.04/sqrt(m). Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Size it" }
  - { icon: chart, label: "Add words" }
  - { icon: curve, label: "Look up" }
  - { icon: check, label: "Check rate" }
---
## What it does

A **Bloom filter** answers "have I seen this word before?" using far less memory than a list of the words. It is an array of m bits, all 0 at the start. To add a word, run it through k hash functions and set the k bits they point to. To look a word up, check its k bits: if any is 0 the word is **definitely not** in; if all are 1 it is **probably** in. The filter never forgets an added word, but a word that was never added can be fooled when other words happen to have lit all of its bits. That wrong "yes" is a **false positive**, and its rate is about (1 − e<sup>−kn/m</sup>)<sup>k</sup> for n words.

This tool lets you type words and watch the bits light up, look words up, and compare the formula with a measurement. It shows the best number of hash functions, (m/n) ln 2, and a planner for how many bits per word you need for a target rate (9.6 bits for 1%). Three cousins are included: a **counting Bloom filter** with counters instead of bits, so words can be deleted; a **count-min sketch** that estimates how often each word occurred and only ever overestimates; and **HyperLogLog**, which estimates how many different words went by in a few hundred bytes. The broken examples show a filter overfilled until it says yes to everything, and a plain filter that loses words when you try to delete. For where hashing and algorithms fit see [[algorithm-visualiser]], for growth rates [[big-o-plotter]], and for the probability behind collisions [[combinatorics-calculator]].

## How to use it

1. Pick an example, or set the bits (m), the hash functions (k) and the words to add.
2. Press "Add words", then look a word up: bits it uses are ringed, orange if lit and red if 0.
3. Add made-up words until the filter fills, and watch the "bits set" and the false positive rate rise.
4. Read the two charts: rate against items, and rate against k, with the best k marked.
5. Switch to Counting, Count-min or HyperLogLog with the buttons at the top.
6. Use the planner to size a filter for n items and the rate you can accept.

## What each setting does

- **m and k**: bits and hash functions. More bits lowers the rate; k has a best value.
- **Remove it**: on a plain filter this clears the word's bits, and the page lists the other words that now get a wrong "definitely not". On a counting filter it lowers the counters instead.
- **Count-min d and w**: d rows with one hash each and w counters per row. The error is at most e/w times the total count, with failure chance e<sup>−d</sup>.
- **HyperLogLog p**: 2<sup>p</sup> registers. The typical error is 1.04 divided by the square root of the number of registers.

## Worked example

1,000 words in 9,586 bits with 7 hash functions: the formula gives 1.003% false positives, and a test of 20,000 words never added gives about the same. The best k is (9,586 / 1,000) ln 2 = 6.64, so 7. For a million items at 1% the planner says 9.585 bits per item: 1.2 MB, against about 12 MB if you stored 12-byte items.

## FAQs

**Can a Bloom filter give a false negative?** Not if nothing is deleted. That is why plain filters cannot delete.

**Why not just use a hash set?** A set stores every item. A Bloom filter stores about one byte per item at 1%, which matters for caches, spell checkers and databases that want to skip a slow lookup for items that are not there.

**What does the count-min sketch not do?** It cannot tell you which words are frequent without a list of candidates, and it only ever overcounts.

**Is HyperLogLog exact?** No. With 1,024 registers the typical error is 3.25%. It cannot list the items.
