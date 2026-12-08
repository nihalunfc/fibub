---
title: "Graphical Stirling numbers checked against chromatic polynomials"
summary: "An Axioms paper counts the ways to split a graph's vertices into independent sets. We rebuilt every formula two ways — from the Stirling triangle and from the chromatic polynomial — and all 39 values agree, with two of its results falling out of a general identity."
tools: [combinatorics-calculator, graph-colouring, integer-partitions, graph-algorithms]
updated: 2026-12-08
sources:
  - "Allagan, J., Morgan, G. and Sinclair, D. (2026), Proper Partitions, Graphical Stirling Numbers, and Bell Numbers for Multipartite and Mycielskian Graphs, Axioms 15(7): 476, doi:10.3390/axioms15070476. Licence CC BY 4.0, taken from Crossref (the MDPI page's own rights metadata says CC BY 3.0, which it reports for CC BY 4.0 articles); no update-to record in Crossref; checked 2026-12-08."
  - "Statements used from the paper: the definitions of a proper partition, S(G; k) and B(G); Theorem 1 formula (4), S(G; k) = sum over j1 + ... + jl = k with each ji >= 1 of the product of the Stirling numbers {ni, ji} for the complete multipartite graph K(n1, ..., nl); formula (5), B(G) = product of the Bell numbers B(ni); Corollary 1, S(K(n,n); 4) = 2 - 2^(n+1) + 3^(n-1) + 4^(n-1); Corollary 2, S(K(n,n); 5) = 6^(n-1) - (5/3)4^(n-1) - 2*3^(n-1) + 2^(n+1) - 4/3; Corollary 3, S(K(n,n,n); 5) = (1/4)(18 - 18*2^n + 2*3^n + 3*4^n); formula (3) for the Mycielskian of a star, S(M(St n); q) = 2 sum over a of C(n-1, a){2n-2-a, q-2} + {2n-1, q-2}, with its evaluations S(M(St n); 3) = 2^n + 1 and S(M(St n); 2n) = 2n^2 - 3n + 3; the Example 1 values for K(2,2); and the sequence B(M(St n)) = 11, 106, 1695, 39325 for n = 2 to 5. The paper attributes the notion of a graphical Stirling number to Duncan and Peele."
  - "Birkhoff, G. D. (1912), A determinant formula for the number of ways of coloring a map (the chromatic polynomial) and Mycielski, J. (1955), Sur le coloriage des graphes, Colloquium Mathematicum 3: 161-162 (the construction). The change of basis P(G, k) = sum_j S(G; j) (k)_j is standard; we use it in the direction S(G; j) = sum_i a_i S(i, j), with S(i, j) the Stirling numbers of the second kind."
paper:
  title: "Proper Partitions, Graphical Stirling Numbers, and Bell Numbers for Multipartite and Mycielskian Graphs"
  authors: "Allagan J, Morgan G, Sinclair D"
  journal: "Axioms"
  year: 2026
  doi: "10.3390/axioms15070476"
  url: "https://www.mdpi.com/2075-1680/15/7/476"
  licence: "CC BY 4.0"
  reviewed: true
---

The Stirling number of the second kind, written {*n*, *k*}, counts the ways to split *n* labelled things into *k* non-empty groups, and the Bell number *B*(*n*) is the total over all *k*. Now put the *n* things at the vertices of a graph and insist that no group contains two vertices joined by an edge. The counts that come out are the **graphical Stirling numbers** *S*(*G*; *k*) and the **graphical Bell number** *B*(*G*), and they reduce to the ordinary ones when the graph has no edges. A 2026 paper in *Axioms* works them out for complete multipartite graphs and for Mycielskian graphs. Every formula in it is built from the Stirling triangle, which is what the [[combinatorics-calculator]] computes exactly; and every one can be checked a second, completely different way, from the chromatic polynomial that [[graph-colouring]] produces. Both routes agree on all 39 values we tested. For the integer-partition cousin of the same counting, see [[integer-partitions]].

## The paper in brief

A **proper partition** of a graph *G* splits its vertex set into non-empty independent sets — exactly a proper colouring where the colours have no names. *S*(*G*; *k*) counts those with *k* blocks, and *B*(*G*) adds them up over all *k*.

The paper's results that we check are:

- **Theorem 1, formula (4).** For the complete multipartite graph *K*(*n*₁, …, *n*ₗ), *S*(*G*; *k*) is the sum, over all ways to write *k* = *j*₁ + … + *j*ₗ with every *j*ᵢ ≥ 1, of the product {*n*ᵢ, *j*ᵢ}.
- **Formula (5).** *B*(*G*) = *B*(*n*₁)·*B*(*n*₂)·…·*B*(*n*ₗ), a product of ordinary Bell numbers.
- **Corollaries 1 to 3**, closed forms for *S*(*K*(*n*,*n*); 4), *S*(*K*(*n*,*n*); 5) and *S*(*K*(*n*,*n*,*n*); 5).
- **Formula (3)**, for the Mycielskian of the *n*-vertex star: *S*(*M*(St *n*); *q*) = 2·Σₐ C(*n*−1, *a*)·{2*n*−2−*a*, *q*−2} + {2*n*−1, *q*−2}, with the evaluations *S*(*M*(St *n*); 3) = 2ⁿ + 1 and *S*(*M*(St *n*); 2*n*) = 2*n*² − 3*n* + 3.
- The sequence *B*(*M*(St *n*)) = 11, 106, 1695, 39325 for *n* = 2 to 5.

## Checked with the tools

**The bridge: a chromatic polynomial *is* a list of graphical Stirling numbers.** The number of proper colourings with *k* named colours is P(*G*, *k*), and a proper partition into *j* blocks can be coloured in *k*(*k*−1)…(*k*−*j*+1) ways, so

> P(*G*, *k*) = Σⱼ *S*(*G*; *j*) · (*k*)ⱼ

where (*k*)ⱼ is the falling factorial. Turning the polynomial's ordinary coefficients into that basis needs exactly the identity *k*ⁱ = Σⱼ {*i*, *j*}·(*k*)ⱼ, so if P(*G*, *k*) = Σᵢ *aᵢkⁱ* then

> *S*(*G*; *j*) = Σᵢ *aᵢ* · {*i*, *j*}.

The change of basis is the Stirling triangle of the second kind — the [[combinatorics-calculator]]'s own **Triangles** table. So the tool that computes the paper's formulas is also the tool that converts the independent check into the same units. Nothing is hand-typed on either side.

**Theorem 1 and formula (5) hold on every graph we tried.** For nine complete multipartite graphs we computed *S*(*G*; *k*) from formula (4) and, separately, from the chromatic polynomial:

| graph | *S*(*G*; *k*) for *k* = 1, 2, 3, … | *B*(*G*) | Π *B*(*n*ᵢ) |
|---|---|---|---|
| *K*(2,2) | 0, 1, 2, 1 | 4 | 2·2 = 4 |
| *K*(3,2) | 0, 1, 4, 4, 1 | 10 | 5·2 = 10 |
| *K*(3,3) | 0, 1, 6, 11, 6, 1 | 25 | 5·5 = 25 |
| *K*(2,2,2) | 0, 0, 1, 3, 3, 1 | 8 | 2·2·2 = 8 |
| *K*(4,3) | 0, 1, 10, 28, 26, 9, 1 | 75 | 15·5 = 75 |
| *K*(5,2) | 0, 1, 16, 40, 35, 11, 1 | 104 | 52·2 = 104 |
| *K*(1,2,3) | 0, 0, 1, 4, 4, 1 | 10 | 1·2·5 = 10 |
| *K*(4,4) | 0, 1, 14, 61, 86, 50, 12, 1 | 225 | 15·15 = 225 |
| *K*(3,3,3) | 0, 0, 1, 9, 30, 45, 30, 9, 1 | 125 | 5·5·5 = 125 |

Formula (4) matched the chromatic-polynomial route on 9 of 9 graphs, and *B*(*G*) = Π *B*(*n*ᵢ) on 9 of 9. The *K*(2,2) row is the paper's own Example 1, and it comes out 1, 2, 1 with *B* = 4 as printed. The product rule has a one-line reason worth stating: in a complete multipartite graph two vertices are joined unless they are in the same part, so a block of a proper partition has to live inside one part — a proper partition is nothing but an independent choice of an ordinary set partition of each part. Hence the product of Bell numbers, and hence the convolution of Stirling numbers.

**Corollaries 1 to 3: 24 of 24 values agree.**

| *n* | *S*(*K*(*n*,*n*); 4) | *S*(*K*(*n*,*n*); 5) | *S*(*K*(*n*,*n*,*n*); 5) |
|---|---|---|---|
| 2 | 1 | 0 | 3 |
| 3 | 11 | 6 | 30 |
| 4 | 61 | 86 | 165 |
| 5 | 275 | 770 | 750 |
| 6 | 1,141 | 5,710 | 3,153 |
| 7 | 4,571 | 38,626 | 12,810 |
| 8 | 18,061 | 248,766 | 51,285 |

Each cell was produced twice, by the corollary and by the convolution, and the pairs are equal as whole numbers. Corollary 2 is worth a remark: it carries the fractional coefficients −5/3 and −4/3, so it does not look like a count. It always is one, because 4^(*n*−1) ≡ 1 (mod 3), which makes (5·4^(*n*−1) + 4)/3 a whole number for every *n* ≥ 1. We checked that for *n* up to 8, and the reason is one congruence rather than a coincidence.

<!-- fig:profile -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Number of proper partitions of the complete bipartite graph K(n, n) into k blocks, for n from 3 to 6, on a log scale." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Proper partitions of K(n, n) by number of blocks</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Proper partitions of K(n, n) by number of blocks</text><line x1="58" x2="546" y1="260.1" y2="260.1" style="stroke:var(--line)"/><text x="52" y="264.1" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="163.5" y2="163.5" style="stroke:var(--line)"/><text x="52" y="167.5" text-anchor="end" style="fill:var(--muted)">10²</text><line x1="58" x2="546" y1="66.8" y2="66.8" style="stroke:var(--line)"/><text x="52" y="70.8" text-anchor="end" style="fill:var(--muted)">10⁴</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">blocks k</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">S(K(n,n); k), log scale</text><line x1="155.6" x2="155.6" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="159.6" y="62" text-anchor="start" style="fill:var(--muted)">Cor. 1</text><line x1="204.4" x2="204.4" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="208.4" y="76" text-anchor="start" style="fill:var(--muted)">Cor. 2</text><path d="M58 260.1L106.8 222.5L155.6 209.8L204.4 222.5L253.2 260.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L106.8 204.7L155.6 173.8L204.4 166.6L253.2 178L302 208L350.8 260.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L106.8 188.7L155.6 142.2L204.4 120.6L253.2 116.7L302 128.4L350.8 154.9L399.6 197.2L448.4 260.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L106.8 173.5L155.6 112.4L204.4 78.6L253.2 62.7L302 61.9L350.8 74.3L399.6 99.3L448.4 136.9L497.2 188.7L546 260.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">n = 3</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">n = 4</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="198" y="40" style="fill:var(--muted)">n = 5</text><line x1="244" x2="256" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="260" y="40" style="fill:var(--muted)">n = 6</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The whole distribution, not just the two values the paper gives closed forms for. The count rises to a peak near k = n + 1 and falls to exactly 1 at k = 2n, where every vertex is its own block.</figcaption></figure>
<!-- /fig:profile -->

The paper gives closed forms at *k* = 4 and *k* = 5 only. The convolution gives the whole distribution, which peaks around *k* = *n* + 1 and ends at exactly 1 when *k* = 2*n* and every vertex is alone.

**Formula (3) holds, and the paper's Bell sequence reproduces exactly.** For the Mycielskian of the *n*-vertex star:

| *n* | vertices | edges | *S*(;3) | 2ⁿ+1 | *S*(;2*n*) | 2*n*²−3*n*+3 | *B*(*M*(St *n*)) | paper |
|---|---|---|---|---|---|---|---|---|
| 2 | 5 | 5 | 5 | 5 | 5 | 5 | 11 | 11 |
| 3 | 7 | 9 | 9 | 9 | 12 | 12 | 106 | 106 |
| 4 | 9 | 13 | 17 | 17 | 23 | 23 | 1,695 | 1,695 |
| 5 | 11 | 17 | 33 | 33 | 38 | 38 | 39,325 | 39,325 |
| 6 | 13 | 21 | 65 | 65 | 57 | 57 | 1,224,464 | — |
| 7 | 15 | 25 | 129 | 129 | 80 | 80 | 48,674,731 | — |

Formula (3) agreed with the chromatic polynomial on all six graphs whose polynomial we could compute (*n* = 2 to 7); beyond that the deletion–contraction recursion runs past its budget, and the formula is the only route. The *n* = 2 case is a good sanity check in itself: *M*(St 2) is the Mycielskian of a single edge, which is the 5-cycle, and *S*(*C*₅; *k*) = 0, 5, 5, 1 for *k* = 2, 3, 4, 5, adding to the paper's 11.

Carrying formula (3) on with the Combinatorics calculator's Stirling triangle extends the paper's four-term sequence:

<!-- fig:bell -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Graphical Bell number of the Mycielskian of the n-vertex star on a log scale, from the paper's formula, with the four values the paper prints marked." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Graphical Bell number of the Mycielskian of an n-vertex star</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Graphical Bell number of the Mycielskian of an n-vertex star</text><line x1="58" x2="546" y1="248.1" y2="248.1" style="stroke:var(--line)"/><text x="52" y="252.1" text-anchor="end" style="fill:var(--muted)">10²</text><line x1="58" x2="546" y1="210.5" y2="210.5" style="stroke:var(--line)"/><text x="52" y="214.5" text-anchor="end" style="fill:var(--muted)">10⁵</text><line x1="58" x2="546" y1="172.9" y2="172.9" style="stroke:var(--line)"/><text x="52" y="176.9" text-anchor="end" style="fill:var(--muted)">10⁸</text><line x1="58" x2="546" y1="135.3" y2="135.3" style="stroke:var(--line)"/><text x="52" y="139.3" text-anchor="end" style="fill:var(--muted)">10¹¹</text><line x1="58" x2="546" y1="97.7" y2="97.7" style="stroke:var(--line)"/><text x="52" y="101.7" text-anchor="end" style="fill:var(--muted)">10¹⁴</text><line x1="58" x2="546" y1="60.1" y2="60.1" style="stroke:var(--line)"/><text x="52" y="64.1" text-anchor="end" style="fill:var(--muted)">10¹⁷</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="106.8" x2="106.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="106.8" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="204.4" x2="204.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="204.4" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="399.6" x2="399.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="399.6" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="497.2" x2="497.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="497.2" y="289" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">n (vertices of the star)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">B(M(St n)), log scale</text><path d="M58 260.1L106.8 247.8L155.6 232.7L204.4 215.6L253.2 196.9L302 176.8L350.8 155.6L399.6 133.4L448.4 110.4L497.2 86.5L546 61.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="260.1" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="106.8" cy="247.8" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="232.7" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="215.6" r="3.2" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">formula (3)</text><circle cx="168.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="179.2" y="40" style="fill:var(--muted)">paper</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The number of ways to split the vertices of M(St n) into independent sets. The paper prints the first four (11, 106, 1695 and 39,325, the dots); the same formula, summed with the Combinatorics calculator’s Stirling triangle, carries on past them.</figcaption></figure>
<!-- /fig:bell -->

*B*(*M*(St *n*)) continues 1,224,464 · 48,674,731 · 2,385,316,419 · 140,411,774,446 · 9,731,202,642,439 · 781,433,334,251,525 · 71,764,435,988,455,212 for *n* = 6 to 12.

**Two of the paper's results are instances of a general identity.** This is the part worth taking away. For *any* graph *G* on *N* vertices:

- *S*(*G*; *N*) = 1. Every vertex in its own block is always a proper partition, and it is the only one with *N* blocks.
- *S*(*G*; *N* − 1) = the number of **non-edges** of *G*. A partition into *N* − 1 blocks has exactly one block of size 2 and the rest singletons, and that pair has to be a non-adjacent pair.

*M*(St *n*) has *N* = 2*n* + 1 vertices and 4*n* − 3 edges, so its non-edges number C(2*n*+1, 2) − (4*n* − 3) = *n*(2*n*+1) − 4*n* + 3 = **2*n*² − 3*n* + 3**. That is the paper's *S*(*M*(St *n*); 2*n*), and it needs no Stirling numbers at all. We also get, for free from formula (3), that *S*(*M*(St *n*); 2*n* + 1) = 1 and *S*(*M*(St *n*); 2) = 0 for every *n* from 2 to 12 — the second of which simply says every one of these graphs needs three colours, as Mycielski's construction guarantees for a bipartite starting graph.

So of the two evaluations the paper highlights, *S*(;2*n*) = 2*n*² − 3*n* + 3 is a vertex-and-edge count in disguise, while *S*(;3) = 2ⁿ + 1 is the genuinely graph-specific one. Both check out; it is useful to know which is which.

## How we made the graphs

The script is `scripts/blog-figures/graphical-stirling-numbers-mycielskian-of-a-star.mjs`. It uses two libraries and nothing else:

- `src/lib/sci/combinatorics.ts` (the Combinatorics calculator): `stirling2` for the triangle {*n*, *k*}, `bell` for *B*(*n*) and `choose` for the binomial coefficients in formula (3). All of these return exact big integers.
- `src/lib/sci/graph-colouring.ts` (the Graph colouring tool): `makeGraph`, `edgesOf`, `chromaticPolynomial` and `chiFromPoly` for the independent route.

The graphs are built in the script from their definitions: a complete multipartite graph joins two vertices unless they share a part; a star is one centre and *n* − 1 leaves; the Mycielskian of *G* keeps *G*, adds a twin of each vertex joined to that vertex's neighbours, and adds one apex joined to all the twins. The vertex and edge counts in the table above are counted on those graphs, not assumed.

From the paper we take only the formulas and the printed values quoted in `sources`. Everything else — the nine multipartite rows, the 24 corollary values, the six Mycielskian comparisons, the extension to *n* = 12 — is the script's own output. The first chart plots *B*(*M*(St *n*)) on a log scale with the paper's four printed values marked; the second plots the whole *k*-profile of *S*(*K*(*n*,*n*); *k*).

## How we test the maths

`tests/sci-tools/combinatorics-calculator.mjs` already pins the triangles hard: Stirling numbers of both kinds against sympy for every value up to *n* = 40, Bell numbers up to *B*(300), Catalan up to *C*(1000), partition numbers up to *p*(20000), the row sums Σ{*n*,*k*} = *B*(*n*) and Σ C(*n*,*k*) = 2ⁿ, and the textbook C(52,5) = 2,598,960.

New with this article, in the same file: formula (4) must reproduce the *S*(*G*; *k*) rows for *K*(2,2), *K*(3,3), *K*(4,4), *K*(2,2,2) and *K*(1,2,3) and must agree with Π *B*(*n*ᵢ) on each; Corollaries 1, 2 and 3 must match the convolution for *n* = 1 to 8; formula (3) must give the paper's *B*(*M*(St *n*)) = 11, 106, 1695 and 39,325; *S*(*M*(St *n*); 3) must equal 2ⁿ + 1 and *S*(*M*(St *n*); 2*n*) must equal both 2*n*² − 3*n* + 3 and the non-edge count C(2*n*+1, 2) − (4*n* − 3), for *n* up to 12. The chromatic-polynomial side is checked in `tests/sci-tools/graph-colouring.mjs`, which pins P(myciel3, 4) = 12,480.

## Check it yourself

1. Open [[combinatorics-calculator]] and press **Triangles**.
2. Leave **Triangle** on *Stirling, second kind S(n, k)*, set **n** = 4 and **k** = 2. You get {4, 2} = 7, and the table shows the whole triangle.
3. Now do *K*(2,2) by hand from Theorem 1. The parts are 2 and 2, so *S*(*G*; 3) = {2,1}·{2,2} + {2,2}·{2,1} = 1·1 + 1·1 = **2**, and *S*(*G*; 4) = {2,2}·{2,2} = **1**. Those are the paper's Example 1 values.
4. Press **Special numbers**, set **n** = 4, and read the Bell number *B*(4) = 15. Then Π *B*(*n*ᵢ) for *K*(4,4) is 15 × 15 = **225**, which is the table above.
5. For the other route, open [[graph-colouring]], type the four edges of *K*(2,2) as `a-c, a-d, b-c, b-d`, and read the **Chromatic polynomial** card: P(*G*, *k*) = *k*⁴ − 4*k*³ + 6*k*² − 3*k*. Set *k* = 3 and it reports 18 colourings. Since 18 = *S*(;2)·3·2 + *S*(;3)·3·2·1 = 1·6 + 2·6, that is the same pair of numbers again.
6. For the non-edge shortcut: *K*(2,2) has 4 vertices and 4 edges, so C(4,2) − 4 = 2 non-edges, and indeed *S*(*K*(2,2); 3) = 2.

## What researchers can use it for

- **Check a counting formula two ways before publishing it.** A closed form for *S*(*G*; *k*) can be tested against the chromatic polynomial of the same graph for every small case, and the conversion needs nothing but the Stirling triangle. Agreement on a dozen cases is cheap and catches an index slip at once.
- **Know which of your corollaries are really about the graph.** *S*(*G*; *N*) = 1 and *S*(*G*; *N*−1) = non-edges hold for every graph, so any formula at those two values is a vertex-and-edge count. Checking that first saves presenting a general identity as a new result.
- **Extend a published sequence.** The paper's *B*(*M*(St *n*)) stops at *n* = 5 because the graphs get large; the formula does not, and [[combinatorics-calculator]]'s exact big-integer Bell and Stirling numbers carry it as far as you like.
- **Count timetables and groupings, not just check feasibility.** *S*(*G*; *k*) is the number of ways to split a conflict graph into *k* slots with the slots unnamed, which is usually the number you actually want; the chromatic number only says whether one exists.
- **Teach the Stirling-to-chromatic bridge.** It is one identity, it connects two tools, and it turns a colouring question into a counting question that students can do with a triangle table.

## The fine print

- The paper is open access. Crossref gives the licence as CC BY 4.0; MDPI's page metadata for it says CC BY 3.0, which MDPI reports for CC BY 4.0 articles, so we take Crossref and say so.
- Everything here is exact integer arithmetic. There is no fitting, no simulation and no rounding anywhere in the article.
- We checked the paper's formulas on the cases we could compute both ways: nine multipartite graphs, *n* up to 8 for the corollaries, and *n* up to 7 for the Mycielskian comparison. That is evidence the formulas are right, not a proof of them; the proofs are in the paper.
- The paper's tables are published as images in its appendix and we did not read them. The formulas and printed values we check are from its running text, quoted in `sources`.
- For *n* ≥ 8 the Mycielskian values come from formula (3) alone, with no independent route, because the chromatic polynomial runs past the tool's budget. We say so in the table rather than implying both routes were used.
- `St n` here means the star on *n* vertices, one centre and *n* − 1 leaves. That reading is forced by the paper's own evaluation at *q* = 2*n*, which only matches a graph on 2*n* + 1 vertices with 4*n* − 3 edges.
