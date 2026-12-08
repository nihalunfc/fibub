---
name: Hash tables
num: 4351
shelf: science
code: T2051
section: computer-science
title: "Hash table visualiser: chaining, linear probing, cuckoo hashing and Robin Hood"
summary: "Insert keys into a hash table and watch where they land. Compare chaining, probing, cuckoo and Robin Hood hashing, probes against load factor, the birthday paradox and a consistent hashing ring."
status: live
ads: false
order: 4351
icon: sliders
works: offline
updated: 2026-12-08
related: [algorithm-visualiser, hash-checker, cache-simulator, bloom-filters, combinatorics-calculator]
sources:
  - "Probe counts for linear probing (1/2 (1 + 1/(1-a)) when a key is found, 1/2 (1 + 1/(1-a)^2) when not), uniform hashing, separate chaining (1 + a/2 and a) and the analysis of hashing: Knuth, D. E., The Art of Computer Programming, vol. 3, Sorting and Searching, 2nd ed. (1998), section 6.4."
  - "Cuckoo hashing: Pagh, R. and Rodler, F. F. (2004), Cuckoo hashing, Journal of Algorithms 51(2), 122-144 (two tables work while the load stays below one half). Robin Hood hashing: Celis, P., Larson, P.-A. and Munro, J. I. (1985), Robin Hood hashing, FOCS 1985."
  - "Consistent hashing: Karger, D. et al. (1997), Consistent hashing and random trees, STOC 1997. Hash function: MurmurHash3 by Austin Appleby (public domain). Birthday problem: the usual 1 - (1 - 1/m)(1 - 2/m)... product and its approximation."
  - "Checked in tests/eqviz2/hash-tables.mjs: the 23-person birthday answer (50.73%), measured probes against Knuth's formulas at load 0.5 and 0.8, chaining 1 + a/2, a bad hash filling one slot, i-squared probing reaching only 4 of 16 slots, cuckoo failing above half full, Robin Hood giving the same average with a smaller worst case, and ring keys moving only from the removed server. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick method" }
  - { icon: chart, label: "Insert keys" }
  - { icon: curve, label: "See clusters" }
  - { icon: check, label: "Find keys" }
---
## What it does

A **hash table** stores keys so that you can find them without searching the whole list. A hash function turns a key into a slot number, and you look in that slot. The trouble is that two keys can want the same slot. This is a **collision**, and the way a table deals with it decides how fast it is. This tool lets you type keys (words or numbers), or add random ones, and watch where they land in a table of 4 to 64 slots, for seven ways of handling collisions: **separate chaining** (each slot holds a list), **linear probing** (try the next slot), two kinds of **quadratic probing**, **double hashing** (a second hash sets the step), **cuckoo hashing** (two tables, kick out the old key) and **Robin Hood** (the key that has travelled further keeps the slot).

You can see primary clustering in linear probing as long runs of full slots, watch cuckoo kick-out chains animate one step at a time, and see the table rehash when a chain loops. Below the table, a chart measures the average number of probes against the load factor (keys divided by slots) and sets it beside the textbook formulas. Two more panels cover the **birthday paradox** (why collisions arrive much sooner than you expect) and a **consistent hashing ring** with virtual nodes that shows how few keys move when a server leaves. For the checking side of hashing see [[hash-checker]], for another structure that trades exactness for space [[bloom-filters]], and for how the memory behind a table behaves [[cache-simulator]].

## How to use it

1. Pick a ready-made example, or choose a method and a size, and type some keys.
2. Press Insert these keys, or Insert one at a time to watch each key arrive. Orange numbers show the order of the slots tried.
3. Type a key under Find a key and press Find it to count the probes.
4. Switch to the weak hash (key mod m) and insert multiples of the size to see everything pile into one slot.
5. Read the probes chart, then try the birthday and ring panels.

## What each setting does

- **Collision method**: how a taken slot is handled. Chaining never fills up; the open methods (probing, cuckoo, Robin Hood) must keep some slots empty.
- **Slots**: the table size m. Cuckoo hashing needs an even number; double hashing works best with a prime; triangular probing reaches every slot when m is a power of two.
- **Hash function**: the good one mixes every letter (MurmurHash3). The weak one is the key itself mod m, or the sum of the letters for words.
- **Load factor**: keys divided by slots. Linear probing needs about 1/2 (1 + 1/(1 - a)) probes to find a key and 1/2 (1 + 1/(1 - a)<sup>2</sup>) to be sure a key is missing.

## Worked example

Chaining with load 1 finds a key in 1 + 1/2 = 1.5 probes on average. Linear probing at load 0.5 needs 1.5 probes to find a key and 2.5 to be sure it is missing; at load 0.8 that becomes 3 and 13; at 0.9 it is 5.5 and 50.5. The chart measures close to these: about 1.5 and 2.6 at 0.5, and 3.1 and 12 at 0.8 (a finite table of 1,000 slots, so a little under the limits). For the birthday panel, 23 keys in 365 slots collide with probability 50.7%, and a table with 2<sup>32</sup> slots sees its first collision after about 77,000 keys.

## FAQs

**Why does linear probing slow down so quickly?** A key that lands anywhere in a run joins its end, so runs grow and merge. The cost climbs steeply as the table fills.

**Why can cuckoo hashing fail?** Each key has only two possible homes. Past about half full, some groups of keys have more members than homes, and kicking never ends. The table then rehashes with new functions, and keeps failing if it is too full.

**What is the ring for?** It spreads keys over servers so that when a server joins or leaves, only about 1/n of the keys move, instead of nearly all of them with "hash mod n".
