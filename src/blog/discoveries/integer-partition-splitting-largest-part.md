---
title: "Integer partitions in parallel: why the largest part is the right split"
summary: "A 2025 paper splits the partitions of n into blocks for several threads. We count every block: one of its two families balances the work, the other cannot."
tools: [integer-partitions, number-theory-toolkit, number-patterns, recurrence-explorer]
updated: 2026-12-08
sources:
  - "Bouyukliev, I., Bikov, D. and Pashinska-Gadzheva, M. (2025), Strategies for Parallelization of Algorithms for Integer Partition, Algorithms 18(10): 655, doi:10.3390/a18100655. Licence CC BY 4.0, taken from the Crossref record on 2026-12-08 (the MDPI page's own rights metadata says CC BY 3.0, which for this journal is wrong). Values used here, all from the paper's running text: the two families P-hat(n, k) (partitions of n whose smallest part is at least k) and P*(n, k) (partitions of n whose largest part is at most k); the worked values p-hat(8, 2) = 7 and p*(8, 2) = 5; and the recurrence p*(n, k) = p*(n - k, k) + p*(n, k - 1) with p*(n, 0) = 0, for k < n. The paper's Table 1 is published as an image and was not used."
  - "p(n) is OEIS A000041. The known values p(8) = 22, p(100) = 190569292 and p(200) = 3972999029388 are the ones the Integer partitions tool is already pinned against."
  - "Longest-processing-time-first list scheduling (Graham, R. L. (1969), SIAM Journal on Applied Mathematics 17: 416-429) is the rule we use to turn block sizes into a best-case speed-up."
paper:
  title: "Strategies for Parallelization of Algorithms for Integer Partition"
  authors: "Bouyukliev I, Bikov D, Pashinska-Gadzheva M"
  journal: "Algorithms"
  year: 2025
  doi: "10.3390/a18100655"
  url: "https://www.mdpi.com/1999-4893/18/10/655"
  licence: "CC BY 4.0"
  reviewed: true
---

There are 3,972,999,029,388 ways to write 200 as a sum of positive whole numbers, and listing them all is a job for more than one processor core. The hard part is not the listing; it is cutting the job into pieces of roughly equal size before you start, because once a thread has its piece you cannot take work back. A 2025 paper in *Algorithms* sets out two ways to cut it, and this article uses the [[integer-partitions]] tool to count every piece exactly. The counts say that one of the two cuts balances almost perfectly and the other can never give more than a 1.09-fold speed-up, however many cores you own. For the number theory around p(n) see the [[number-theory-toolkit]], and for the sequences the blocks make, [[number-patterns]] and the [[recurrence-explorer]].

## The paper in brief

A **partition** of n is a way of writing n as a sum of positive whole numbers, where the order does not matter: 8 = 5 + 2 + 1 is one partition of 8, and there are 22 in all. Generating them one after another is easy. Generating them on several threads at once means handing each thread a **block**: a described subset that the thread can walk through on its own, without talking to the others.

The authors build their blocks from two families. **P\*(n, k)** holds the partitions of n whose **largest part is at most k**; its size is written p\*(n, k). **P-hat(n, k)** holds the partitions of n whose **smallest part is at least k**, of size p-hat(n, k). Both families are nested, so the blocks a thread actually gets are the differences: "largest part exactly k", or "smallest part exactly k".

The paper works both ideas through for n = 8 and k = 2, where p-hat(8, 2) = 7 and p\*(8, 2) = 5, and proves a recurrence that lets p\* be filled in a table:

> p\*(n, k) = p\*(n − k, k) + p\*(n, k − 1), for k < n, with p\*(n, 0) = 0.

It then describes how to spread the resulting blocks over threads. What it does not print is how big the blocks are, and that is the number that decides whether the parallel version is worth writing.

## Checked with the tools

Everything below comes from the Integer partitions tool's own counting functions, not from a separate program. The tool counts partitions under a restriction by multiplying out the generating function, so "largest part at most k" and "every part at least k" are both one call.

**Step 1: the paper's stated values all reproduce.** p-hat(8, 2) = **7**, p\*(8, 2) = **5** and p(8) = **22**. We also got the same two numbers a second way, by listing all 22 partitions of 8 with the tool's partition lister and filtering them by hand, which rules out a coincidence in the generating-function code.

**Step 2: the recurrence holds, exhaustively.** We tested p\*(n, k) = p\*(n − k, k) + p\*(n, k − 1) at every one of the **1,770** pairs with 1 ≤ k < n ≤ 60. All 1,770 agree. The companion identity that makes the family useful — "largest part at most k" counts the same partitions as "at most k parts", because conjugating a Ferrers diagram swaps the two — also holds at all 1,830 pairs with k ≤ n ≤ 60.

**Step 3: the blocks, counted.** Both splits are genuine: for every n we tried, the block sizes add up to exactly p(n), so no partition is produced twice or missed. But the two shapes could hardly be less alike.

<!-- fig:blocks -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="For n = 100 the largest-part blocks rise to about 11 million near k = 18 and fall away smoothly, while the smallest-part blocks start at 169 million for k = 1 and collapse at once." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Block sizes for n = 100, by which part you fix</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Block sizes for n = 100, by which part you fix</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">1e0</text><line x1="58" x2="546" y1="196.8" y2="196.8" style="stroke:var(--line)"/><text x="52" y="200.8" text-anchor="end" style="fill:var(--muted)">1e2</text><line x1="58" x2="546" y1="151.6" y2="151.6" style="stroke:var(--line)"/><text x="52" y="155.6" text-anchor="end" style="fill:var(--muted)">1e4</text><line x1="58" x2="546" y1="106.5" y2="106.5" style="stroke:var(--line)"/><text x="52" y="110.5" text-anchor="end" style="fill:var(--muted)">1e6</text><line x1="58" x2="546" y1="61.3" y2="61.3" style="stroke:var(--line)"/><text x="52" y="65.3" text-anchor="end" style="fill:var(--muted)">1e8</text><line x1="151.7" x2="151.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="151.7" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="250.2" x2="250.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="250.2" y="259" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="348.8" x2="348.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="348.8" y="259" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="447.4" x2="447.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="447.4" y="259" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">k (the part that is fixed)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">partitions in the block (log scale)</text><path d="M58 242L62.9 203.6L67.9 176L72.8 154.9L77.7 138.5L82.6 125.5L87.6 115.3L92.5 107.2L97.4 100.8L102.4 95.8L107.3 91.9L112.2 88.9L117.2 86.7L122.1 85.1L127 84L131.9 83.3L136.9 82.9L141.8 82.9L146.7 83L151.7 83.4L156.6 84L161.5 84.7L166.4 85.5L171.4 86.3L176.3 87.3L181.2 88.4L186.2 89.5L191.1 90.7L196 91.9L200.9 93.1L205.9 94.4L210.8 95.7L215.7 97L220.7 98.4L225.6 99.7L230.5 101.1L235.5 102.5L240.4 103.9L245.3 105.4L250.2 106.8L255.2 108.3L260.1 109.8L265 111.3L270 112.8L274.9 114.3L279.8 115.8L284.7 117.4L289.7 118.9L294.6 120.5L299.5 122.1L304.5 123.7L309.4 125.3L314.3 126.9L319.3 128.5L324.2 130.2L329.1 131.9L334 133.6L339 135.2L343.9 137L348.8 138.7L353.8 140.5L358.7 142.3L363.6 144.1L368.5 145.9L373.5 147.7L378.4 149.6L383.3 151.5L388.3 153.4L393.2 155.4L398.1 157.3L403.1 159.3L408 161.4L412.9 163.4L417.8 165.5L422.8 167.6L427.7 169.8L432.6 172L437.6 174.2L442.5 176.5L447.4 178.8L452.3 181.2L457.3 183.6L462.2 186.1L467.1 188.6L472.1 191.3L477 193.9L481.9 196.7L486.8 199.4L491.8 202.5L496.7 205.3L501.6 208.6L506.6 211.7L511.5 215.4L516.4 218.5L521.4 222.9L526.3 226.2L531.2 231.2L536.1 235.2L541.1 242L546 242" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 56.1L62.9 78.7L67.9 95.3L72.8 108.6L77.7 119.8L82.6 129.5L87.6 138L92.5 145.6L97.4 152.5L102.4 158.7L107.3 164.4L112.2 169.6L117.2 174.5L122.1 179L127 183.3L131.9 187.2L136.9 191L141.8 194.4L146.7 197.9L151.7 200.8L156.6 203.6L161.5 206.3L166.4 209.7L171.4 212.6L176.3 215.4L181.2 216.8L186.2 218.5L191.1 219.4L196 221.6L200.9 222.9L205.9 226.2L210.8 228.4L215.7 235.2L220.7 242L225.6 242L230.5 242L235.5 242L240.4 242L245.3 242L250.2 242L255.2 242L260.1 242L265 242L270 242L274.9 242L279.8 242L284.7 242L289.7 242L294.6 242L299.5 242L546 242" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">largest part = k</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">smallest part = k</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. How many partitions of 100 sit in each block of the two one-level splits, on a log scale. Fixing the largest part spreads the 190,569,292 partitions over 100 blocks of comparable size; fixing the smallest part puts 169,229,875 of them (88.8 %) in the single block k = 1. Computed with the Integer partitions tool's own counting functions.</figcaption></figure>
<!-- /fig:blocks -->

Fixing the largest part gives a broad hump. For n = 100 the biggest block holds 11,087,828 partitions, 5.8 % of the total, and it sits at k = 18 — close to the textbook typical largest part, about √(6n)·ln n / (2π), which is 20.1 for n = 100. Fixing the smallest part gives the opposite: the k = 1 block alone holds 169,229,875 partitions, 88.8 % of everything, because nearly every partition of a large number contains a 1.

**Step 4: the k = 1 block has a closed form, and it is the whole story.** The partitions of n whose smallest part is exactly 1 are the partitions of n that contain a 1, and deleting that 1 matches them one-for-one with the partitions of n − 1. So the biggest block of the smallest-part split is exactly **p(n − 1)**, which we confirmed at every n we tested. That turns the imbalance into a ratio of two known numbers, and it goes the wrong way as n grows:

<!-- fig:imbalance -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="As n grows from 20 to 200 the biggest largest-part block falls from 14.4 % to 4.0 % of all partitions, while the biggest smallest-part block rises from 78.1 % to 91.8 %." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The biggest block, as a share of all p(n) partitions</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The biggest block, as a share of all p(n) partitions</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.6" y2="195.6" style="stroke:var(--line)"/><text x="52" y="199.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="159.2" y2="159.2" style="stroke:var(--line)"/><text x="52" y="163.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="122.8" y2="122.8" style="stroke:var(--line)"/><text x="52" y="126.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="86.4" y2="86.4" style="stroke:var(--line)"/><text x="52" y="90.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="139.3" x2="139.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="139.3" y="249" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="274.9" x2="274.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="274.9" y="249" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="410.4" x2="410.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="410.4" y="249" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">n</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">biggest block (% of p(n))</text><path d="M58 205.9L85.1 211.3L112.2 214.5L139.3 216.4L166.4 218L220.7 220L274.9 221.4L329.1 222.4L410.4 223.5L546 224.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 89.8L85.1 83.7L112.2 80L139.3 77.4L166.4 75.4L220.7 72.4L274.9 70.4L329.1 68.8L410.4 67L546 65" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">split on largest part</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="251.2" y="40" style="fill:var(--muted)">split on smallest part</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The biggest block as a percentage of p(n), for n from 20 to 200. The largest-part split improves as n grows; the smallest-part split gets steadily worse, because its first block is exactly p(n - 1).</figcaption></figure>
<!-- /fig:imbalance -->

**Step 5: what that costs in speed-up.** A thread cannot be given less than one whole block, so the best any schedule can do is the biggest block. Using longest-processing-time-first scheduling on the real block sizes:

| Split | n | 8 threads | 64 threads | 256 threads |
|---|---|---|---|---|
| Largest part | 100 | 8.00× | 17.19× | 17.19× |
| Largest part | 200 | 8.00× | 25.14× | 25.14× |
| Smallest part | 100 | 1.13× | 1.13× | 1.13× |
| Smallest part | 200 | 1.09× | 1.09× | 1.09× |

The largest-part split is perfect on 8 threads and then runs into its own biggest block, which caps it at 17.2× for n = 100 and 25.1× for n = 200 — and that cap *rises* with n, so the method scales in the direction you want. The smallest-part split is stuck at p(n) / p(n − 1): **1.126× at n = 100, 1.090× at n = 200**, no matter how many threads you add. Those two ceilings are not fitted; they are the ratio of two tabulated partition numbers, and the scheduler reproduced them to four decimals.

| Check | Paper | Tool gives |
|---|---|---|
| p-hat(8, 2) | 7 | 7 (and 7 by listing all 22 partitions of 8) |
| p\*(8, 2) | 5 | 5 (and 5 by listing) |
| p\*(n, k) = p\*(n−k, k) + p\*(n, k−1) | stated for k < n | holds at all 1,770 pairs with n ≤ 60 |
| block sizes sum to p(n) | implied | exact for both splits, n = 20 to 200 |
| biggest block, smallest-part split | not given | exactly p(n − 1): 88.8 % of p(100), 91.8 % of p(200) |
| best speed-up, smallest-part split | not given | p(n)/p(n−1): 1.126× (n = 100), 1.090× (n = 200) |

None of this contradicts the paper. It says which of the two families the paper offers should be the one you build on, and it gives the block sizes for free: by the paper's own recurrence, the number of partitions of n whose largest part is exactly k is p\*(n − k, k).

## How we made the graphs

The charts and every number come from `scripts/blog-figures/integer-partition-splitting-largest-part.mjs` in fibub's public code. It calls `restrictedCounts` (with the `maxpart` and `set` restrictions), `partitionCount` and `listPartitions` from `src/lib/sci/integer-partitions.ts`, the maths behind the [[integer-partitions]] tool. "Largest part at most k" is `restrictedCounts('maxpart', n, k)`; "every part at least k" is `restrictedCounts('set', n, 0, [k, k+1, ...])`; the block sizes are first differences of those.

Inputs from the paper: the definitions of the two families, the worked values p-hat(8, 2) = 7 and p\*(8, 2) = 5, and the recurrence. Everything else — the range n = 20 to 200, the thread counts 8, 64 and 256, and the choice of longest-processing-time-first scheduling as the balancing rule — is **our assumption**, chosen to be generous to both splits. This is exact counting, not a simulation and not a timing run: we never ran the paper's code, and we make no claim about its wall-clock times.

## How we test the maths

`tests/sci-tools/integer-partitions.mjs` pins the tool, and `node tests/sci.mjs` runs it on every change. New with this article:

- p(8) = 22, p(100) = 190,569,292 and p(200) = 3,972,999,029,388, from the exact bigint table.
- The paper's recurrence p\*(n, k) = p\*(n − k, k) + p\*(n, k − 1) at all 1,770 pairs with k < n ≤ 60, and the conjugation identity p\*(n, k) = (partitions into at most k parts) at all pairs with k ≤ n ≤ 60.
- p-hat(8, 2) = 7 and p\*(8, 2) = 5 both from the generating function and from filtering the full list of partitions of 8.
- The two sets of block sizes summing to exactly p(n) for n = 20, 50, 100 and 200, and the closed form "biggest smallest-part block = p(n − 1)" at each of them.

The last of those is pinned to the closed form, not to a decimal, so it cannot drift.

## Check it yourself

On the [[integer-partitions]] tool page:

1. Set **n (the number to split)** to `8` and press the **Count p(n)** tab. It reads **22**. Put `100` in the same box for 190,569,292 and `200` for 3,972,999,029,388.
2. Press the **Restricted** tab, leave n at `8`, choose the **Rule** *Every part at most k* and set **k** to `2`. You should see **5** — the paper's p\*(8, 2). The generating-function line underneath shows which coefficient you are reading.
3. Keep n at `8`, change the **Rule** to *Parts only from a list* and type `2 3 4 5 6 7 8` into **List of allowed parts**. You should see **7** — the paper's p-hat(8, 2), the partitions of 8 with no part equal to 1.
4. Go back to the **Diagrams** tab, type `5 3 1 1` into **Or type your own partition** and press **Flip to the conjugate**. You get 4, 2, 2, 1, 1: the move that turns "every part at most k" into "at most k parts".
5. For a block size, use *Every part at most k* twice on the same n and subtract. With n = `100`, k = `18` gives 75,772,412 and k = `17` gives 64,684,584; the difference, **11,087,828**, is the block "largest part exactly 18", the biggest block of the good split.

## What researchers can use it for

- **Sizing a parallel run before writing it.** Count the blocks of your proposed split with the restriction counter first. If one block is more than 1/T of the total, T threads cannot help, and you will know in a minute instead of a week.
- **Choosing which part to fix.** The same argument applies to any generation job split by a statistic: fix a statistic whose distribution is spread out, not one that is concentrated on a single value. The [[number-patterns]] tool is a quick way to look at a block-size sequence and see whether it has a hump.
- **Checking a published partition identity.** The [[integer-partitions]] tool's exact bigint counts settle a conjectured identity over a few thousand cases faster than deriving it, which is often enough to know whether it is worth proving.
- **Teaching conjugation.** The conjugate button makes the "largest part at most k = at most k parts" bijection visible in one click, which is the step most students take on trust.
- **Second-level splitting.** If a one-level split caps out, the same counting functions give the sizes of two-level blocks (largest part k, second largest part j), so you can find the level at which the biggest block drops below 1/T.

## The fine print

This is exact enumeration of the paper's own two families, not a reproduction of its experiments; the paper's timings, hardware and code are untouched here, and its Table 1 is published as an image and was not read. The speed-up figures are ceilings from block sizes alone: they ignore the cost of generating a partition, memory traffic and thread start-up, all of which can only make a real run slower. The paper is open access under CC BY 4.0; the licence was taken from its Crossref record, because the MDPI page's rights metadata reports CC BY 3.0 for this article, which does not match. We checked the Crossref record for a retraction or correction notice on 2026-12-08 and found none.
