---
title: "Mixed-polarity controls cut reversible gate counts 46% across all 256 three-input functions"
summary: "A 2026 synthesis paper reports summed gate counts of 32 to 21 and 1024 to 549. Both reproduce exactly, the positive-control totals turn out to be a closed formula, and the stated eight-to-three worst case cannot be one function."
tools: [logic-simplifier, quantum-circuit, circuit-simulator, combinatorics-calculator]
updated: 2026-12-08
sources:
  - "Bandyopadhyay, C., Majumder, S. and Sharma, H. K. (2026), SAT-Guided Conversion of Boolean Functions into Reversible Quantum Logic: Minimal Embedding, Exact Synthesis, and Cost-Aware Mapping, Quantum Reports 8(4), 111, doi:10.3390/quantum8040111. Licence CC BY 4.0, taken from Crossref (version of record and text-and-data-mining entries, both creativecommons.org/licenses/by/4.0/, from 2026-10-26); the MDPI page's own rights metadata reports CC BY 3.0, which is wrong for this article. Checked 2026-12-08: the Crossref record carries no update-to and no updated-by, so there is no correction or retraction. Values used, all from the paper's running text because Tables 1 to 8 are served as images: the two-input aggregate exact target-gate count falling 'from 32 to 21 over all two-input functions'; the three-input aggregate 'from 1024 to 549 over all three-input functions'; the abstract's reductions of 34.38 % and 46.39 %; 9 of 16 and 223 of 256 functions improved; 'giving 6 of 16 functions' and '70 of 256' balanced; the sentence 'Table 7 shows that the three-input worst case falls from eight positive-polarity target gates to three MPMCT target gates'; the worked function of Equation (19), F(a,b,c) = a b-bar OR b c; the XNOR example at 2 positive-control gates against 1 mixed-polarity gate, and the OR example at 3 against 2; and the resource model of seven T gates per Toffoli at T depth 3."
  - "Quine, W. V. (1952) and McCluskey, E. J. (1956): the prime-implicant method with an exact minimum cover, as implemented in fibub's src/lib/sci/logic.ts."
  - "Reed, I. S. (1954) and Muller, D. E. (1954): the positive-polarity Reed-Muller (algebraic normal form) expansion, which is unique for every Boolean function. Our identification of a positive-control Toffoli network with that expansion, and of a mixed-polarity network with a minimal exclusive sum of products, is stated in the article as our reading of the paper's cost model."
paper:
  title: "SAT-Guided Conversion of Boolean Functions into Reversible Quantum Logic: Minimal Embedding, Exact Synthesis, and Cost-Aware Mapping"
  authors: "Bandyopadhyay C, Majumder S, Sharma HK"
  journal: "Quantum Reports"
  year: 2026
  doi: "10.3390/quantum8040111"
  url: "https://www.mdpi.com/2624-960X/8/4/111"
  licence: "CC BY 4.0"
  reviewed: true
---

A reversible circuit may not throw information away, so it is built from gates that are their own undoing. The workhorse is the **Toffoli gate**: pick some control lines, pick one target line, and flip the target whenever every control is 1. A plain Toffoli tests its controls for 1. A **mixed-polarity** Toffoli is allowed to test some of them for 0 instead, which costs nothing extra in most hardware models. A 2026 paper in *Quantum Reports* asks how much that freedom is worth, and reports summed minimum gate counts falling from 32 to 21 over every Boolean function of two variables and from 1024 to 549 over every function of three. This article rebuilds both numbers from scratch, checks them against the minimal AND-OR form that the [[logic-simplifier]] computes, and finds that one sentence about the worst case cannot be describing a single function. If you want to lay the resulting gates out and run them, the [[quantum-circuit]] builder and the [[circuit-simulator]] both take it from here, and [[combinatorics-calculator]] does the counting arguments that turn out to explain half the paper's table.

## The paper in brief

The authors build an exact synthesis route from a Boolean function to a reversible circuit. A Boolean satisfiability solver is asked for the smallest set of controlled gates whose combined effect is the wanted function, with the target written on its own line. They do this twice: once allowing only positive controls, once allowing mixed polarity (the MPMCT gate, a multiple-control Toffoli with some controls inverted). Then they add every function of two variables, and every function of three, and compare the two totals.

The headline numbers in the running text are these. Over all 16 two-input functions the summed minimum target-gate count falls from **32 to 21**; over all 256 three-input functions, from **1024 to 549**. The abstract gives those as reductions of **34.38 %** and **46.39 %**. **9 of 16** and **223 of 256** functions improve. Two small examples are given in words: XNOR needs 2 positive-control gates but 1 mixed-polarity gate, and OR needs 3 against 2. The paper also counts **balanced** functions (as many zeros as ones): 6 of 16, and 70 of 256. And it says, of the larger case, that "the three-input worst case falls from eight positive-polarity target gates to three MPMCT target gates".

Tables 1 to 8 are served as images, so everything above comes from sentences, not cells. That turns out to be enough, because the quantities are totals over complete function spaces, and a complete function space can be enumerated.

## Checked with the tools

### Step 1: fix the cost model, and let the totals decide whether we have it right

Nothing can be checked until "target-gate count" is pinned down. Our reading is the standard one. Each gate exclusive-ORs one product of literals into the target, so a network is a sum of products **over exclusive-OR**, not over OR:

- **positive controls only** — every product uses uncomplemented variables, so the network is the positive-polarity Reed-Muller expansion (also called the algebraic normal form). That expansion is **unique**: there is exactly one way to write a function as an XOR of products of plain variables. So the gate count is forced, with no search at all: it is the number of monomials present.
- **mixed polarity** — each variable in a product may appear plain, complemented, or not at all, so there are 3ⁿ possible products, and the gate count is the smallest number of them whose XOR is the function. That one does need a search.

We computed both by exhaustive search: the Reed-Muller weight by a Möbius transform, and the minimal mixed-polarity cover by breadth-first search over the 2^(2ⁿ)-element space of functions with the 3ⁿ products as steps. Here is what came out, against the paper.

| Quantity | Paper says | Our recomputation |
| --- | --- | --- |
| Two inputs, positive controls, summed | 32 | **32** |
| Two inputs, mixed polarity, summed | 21 | **21** |
| Two inputs, reduction | 34.38 % | **34.375 %** |
| Two inputs, functions improved | 9 of 16 | **9 of 16** |
| Three inputs, positive controls, summed | 1024 | **1024** |
| Three inputs, mixed polarity, summed | 549 | **549** |
| Three inputs, reduction | 46.39 % | **46.387 %** |
| Three inputs, functions improved | 223 of 256 | **223 of 256** |
| Balanced functions, two inputs | 6 of 16 | **6 of 16** |
| Balanced functions, three inputs | 70 of 256 | **70 of 256** |

Ten for ten. That agreement is the result that matters most here, because it means our reading of the paper's cost model *is* the paper's cost model. Everything afterwards rests on it.

### Step 2: half the table is a formula, not a search

Look again at the positive-control column. Because the Reed-Muller expansion is unique, choosing a function of n variables is the same as choosing which of the 2ⁿ monomials to include — any subset, freely. So:

- the number of functions needing exactly k positive-control gates is **C(2ⁿ, k)**, the plain binomial coefficient;
- the summed count over all functions is **2ⁿ × 2^(2ⁿ−1)**, since each monomial is present in half of the functions.

For n = 2 that is 4 × 8 = 32. For n = 3 it is 8 × 128 = 1024. The paper's two baseline totals are not measurements; they are a one-line identity, and the same identity says the mean function needs exactly half the monomials. The balanced counts come out the same way: a balanced function is a choice of 2^(n−1) rows out of 2ⁿ to set to 1, so there are C(4, 2) = 6 and C(8, 4) = 70 of them, which is where the paper's 6 and 70 come from. [[combinatorics-calculator]] gives both binomials directly.

This is worth saying plainly because it changes how the 46 % should be read. It is not "two search procedures, one better than the other". It is a measured quantity (the mixed-polarity minimum) divided by a known constant.

<!-- fig:saving -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Mean minimal gate or term count against the positive-polarity Reed-Muller weight, over all 256 Boolean functions of three variables." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Three-input functions: what mixed polarity buys</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Three-input functions: what mixed polarity buys</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.1" y2="219.1" style="stroke:var(--line)"/><text x="52" y="223.1" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="166.3" y2="166.3" style="stroke:var(--line)"/><text x="52" y="170.3" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="60.6" y2="60.6" style="stroke:var(--line)"/><text x="52" y="64.6" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="119" x2="119" y1="272" y2="276" style="stroke:var(--muted)"/><text x="119" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="241" x2="241" y1="272" y2="276" style="stroke:var(--muted)"/><text x="241" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="485" x2="485" y1="272" y2="276" style="stroke:var(--muted)"/><text x="485" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Positive-control gates needed (Reed-Muller weight)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Mean minimal count</text><path d="M58 272L119 245.6L180 219.1L241 192.7L302 166.3L363 139.9L424 113.4L485 87L546 60.6" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><path d="M58 272L119 245.6L180 230.5L241 215.4L302 217.6L363 204.1L424 204.1L485 219.1L546 245.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L119 245.6L180 226.7L241 209.2L302 213.9L363 198.8L424 201.2L485 215.8L546 245.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:4 4"/><text x="74" y="40" style="fill:var(--muted)">No saving</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">Mixed polarity</text><line x1="275.6" x2="287.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="291.6" y="40" style="fill:var(--muted)">AND-OR terms</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Over all 256 three-variable functions, grouped by how many positive-control Toffoli gates the target needs. The dashed line is no saving. Mixed-polarity controls never cost more, and the minimal AND-OR cover never beats them.</figcaption></figure>
<!-- /fig:saving -->

### Step 3: the eight-to-three worst case cannot be one function

Now the sentence about the worst case. Read as a statement about one function — a function needing eight positive-control gates and three mixed-polarity gates — it is impossible, and the reason is short.

Eight positive-control gates means all eight monomials are present: f = 1 ⊕ a ⊕ b ⊕ c ⊕ ab ⊕ ac ⊕ bc ⊕ abc. But that sum factorises:

(1 ⊕ a)(1 ⊕ b)(1 ⊕ c) = 1 ⊕ a ⊕ b ⊕ c ⊕ ab ⊕ ac ⊕ bc ⊕ abc.

So f is **a′b′c′** — a single product with three inverted controls, which is one mixed-polarity gate. There is exactly one three-variable function with a Reed-Muller weight of eight, and it is the cheapest possible case for mixed polarity, not the dearest. Eight goes to **one**, and that is the largest drop anywhere in the space.

From the other end: the most any three-variable function needs in mixed polarity is **three** gates, and 66 of the 256 functions need that many. Their positive-control counts are 3 (8 functions), 4 (10), 5 (32) and 6 (16). The largest is **six**. No function needing three mixed-polarity gates needs more than six positive-control gates, so there is no row anywhere in the space reading 8 → 3.

Read instead as two separate maxima — the largest positive-control count in the space is 8, and the largest mixed-polarity count is 3 — both numbers are correct, and that is almost certainly what Table 7 tabulates. We cannot see the table, so we give both readings: as a per-function worst case the sentence is impossible, and as a pair of column maxima it is right. The honest version of the per-function claim is **six to three**, and the honest version of the biggest saving is **eight to one**.

The example the paper does print in full lands in the same place. Equation (19) is F(a,b,c) = a·b′ ∨ b·c. Its Reed-Muller form is a ⊕ ab ⊕ bc, weight **3**; its minimal mixed-polarity cover is ab′ ⊕ bc, **2** gates. A 3 → 2 saving, consistent with the totals.

<!-- fig:hist -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Number of three-variable Boolean functions needing each gate or term count, for positive-control only, mixed polarity and minimal AND-OR." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many of the 256 functions need each count</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many of the 256 functions need each count</text><line x1="58" x2="546" y1="260.1" y2="260.1" style="stroke:var(--line)"/><text x="52" y="264.1" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198.9" y2="198.9" style="stroke:var(--line)"/><text x="52" y="202.9" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="137.8" y2="137.8" style="stroke:var(--line)"/><text x="52" y="141.8" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="76.6" y2="76.6" style="stroke:var(--line)"/><text x="52" y="80.6" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="119" x2="119" y1="272" y2="276" style="stroke:var(--muted)"/><text x="119" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="241" x2="241" y1="272" y2="276" style="stroke:var(--muted)"/><text x="241" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="485" x2="485" y1="272" y2="276" style="stroke:var(--muted)"/><text x="485" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Gates or product terms</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Functions</text><path d="M58 258.9L119 258.9L119 250.3L180 250.3L180 225.8L241 225.8L241 191.6L302 191.6L302 174.5L363 174.5L363 191.6L424 191.6L424 225.8L485 225.8L485 250.3L546 250.3L546 258.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 258.9L119 258.9L119 227.1L180 227.1L180 61.9L241 61.9L241 179.4L302 179.4L302 260.1L363 260.1L363 260.1L424 260.1L424 260.1L485 260.1L485 260.1L546 260.1L546 260.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 258.9L119 258.9L119 227.1L180 227.1L180 101L241 101L241 152.4L302 152.4L302 247.9L363 247.9L363 260.1L424 260.1L424 260.1L485 260.1L485 260.1L546 260.1L546 260.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Positive only</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">Mixed polarity</text><line x1="304.4" x2="316.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="320.4" y="40" style="fill:var(--muted)">AND-OR SOP</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The positive-control curve is the binomial C(8, k) exactly, because the Reed-Muller coefficients are a free choice of subset. Mixed polarity never needs more than three gates.</figcaption></figure>
<!-- /fig:hist -->

### Step 4: what the classical minimal AND-OR form costs for the same 256 functions

This is where the Logic simplifier does the work. For each of the 256 functions we handed its on-set to the tool's `minimise()`, which runs Quine-McCluskey prime implicants and then an exact minimum cover (fewest product terms, then fewest literals). Summed over the whole space:

| Form | Three-input total | Note |
| --- | --- | --- |
| Positive-control gates (Reed-Muller weight) | 1024 | forced by the identity above |
| Mixed-polarity gates | 549 | exhaustive search |
| Minimal AND-OR product terms | **591** | the tool, exact cover |
| Minimal AND-OR literals | **1218** | the tool |

So the XOR-based mixed-polarity network beats the classical minimal sum of products on term count for **42** of the 256 functions, ties on **214**, and loses on **none**. The tool reported an exact minimum cover for all 256 (its own regression suite already brute-force checks that), so the 591 is a true minimum, not a greedy answer.

The two-variable case is a tidy coincidence worth noting: there the two totals are both 21. The gap opens only at three variables.

The classic illustration is three-way XOR. a ⊕ b ⊕ c has Reed-Muller weight 3 and a minimal mixed-polarity cover of 3, but the tool's minimal AND-OR form is abc + ab′c′ + a′bc′ + a′b′c — **4 terms and 12 literals**, the worst any three-variable function does in AND-OR. Parity is cheap in XOR logic and dear in AND-OR logic, and the 42 functions where mixed polarity wins are the parity-flavoured ones.

## How we made the graphs

The script is `scripts/blog-figures/mixed-polarity-reversible-gates-three-input-functions.mjs`.

- The AND-OR side is the tool's own maths: `minimise`, `primeImplicants`, `literals`, `pattern` and `sopText` from `src/lib/sci/logic.ts`, which is what the [[logic-simplifier]] page runs in your browser. Nothing is approximated: `minimise` performs an exact minimum cover.
- The reversible side is computed in the script, because no fibub tool owns Reed-Muller or exclusive-sum-of-products synthesis yet. The Reed-Muller weight comes from a Möbius transform over the truth table; the minimal mixed-polarity cover from breadth-first search over all 2^(2ⁿ) functions with the 3ⁿ products as moves. For n = 3 that is 256 states and 27 moves, so it is exact and instant.
- Inputs. The function spaces are complete, so there is nothing to assume: every number in the charts is an exhaustive count over all 16 or all 256 functions. The only values taken from the paper are the ten in the comparison table and the Equation (19) function, all from its running text.
- Both figures are small on purpose: nine x-positions each, three series, under 4.1 KB of SVG apiece.

## How we test the maths

`tests/sci-tools/logic-simplifier.mjs` already pins the tool hard. Two of its existing checks matter directly here: 160 random functions of 2 to 6 variables with don't-cares are compared term-for-term and literal-for-literal against SymPy's `SOPform` and `POSform` (the tool is never worse and is sometimes better), and **all 256 functions of three variables** are checked against a brute-force minimum. That second one is why we can quote 591 as a minimum rather than an upper bound.

New with this article, appended to the same file:

- Equation (19) of the paper, typed as the minterm list 3, 4, 5, 7 of (a, b, c): the tool must return the minimal sum of products **ab′ + bc** with 2 terms and 4 literals, must find **3** prime implicants (ac is the redundant one), and must report the cover as exact.
- The two space-wide totals: summed over all 256 three-variable functions, the minimal covers must come to exactly **591** product terms and **1218** literals, and no function may need more than 4 terms.
- Three-way XOR must come out at 4 terms and 12 literals, the maximum in the space.

These are exhaustive integer counts over a complete function space, so they can never drift with rounding; if the cover search ever stops being exact, the totals move.

## Check it yourself

On the [Logic simplifier](/science/logic-simplifier/) page:

1. Leave the mode on **Expression** and type `ab' + bc` into **Boolean expression**. That is Equation (19) of the paper.
2. Read the minterm list: **Σm(3, 4, 5, 7)**.
3. Read the minimal sum of products: **ab′ + bc**, two product terms and four literals. The paper's own expression is already minimal.
4. Look at the prime implicant chart: there are **three** prime implicants — bc, ac and ab′ — and ac is used by no minimal cover. That is the term a Karnaugh map tempts you into adding.
5. Now press **Example: 3-way XOR** (or type `a ^ b ^ c`). The minimal sum of products becomes **abc + ab′c′ + a′bc′ + a′b′c**: four terms, twelve literals. In mixed-polarity reversible logic the same function needs three gates.
6. For the extreme case of Step 3, switch to **Minterms**, set **Variables, most significant first** to `a b c` and **Minterms (rows where F = 1)** to `0`. The answer is **a′b′c′**: one product term. That single function is the one whose Reed-Muller weight is eight.

## What researchers can use it for

- **Checking a published gate count before citing it.** Any synthesis paper reporting totals over a complete function space of two, three or four variables has given you something falsifiable. Enumerate it; the baseline column is often a binomial identity in disguise.
- **Deciding whether a function belongs in XOR logic or AND-OR logic.** Run it through the [[logic-simplifier]] for the AND-OR cost and compare with its Reed-Muller weight. A parity-flavoured function will show a large AND-OR term count and a small XOR one, which is the whole of the 42-function gap found above.
- **Teaching why reversible logic is not ordinary logic.** The same function, side by side: four AND-OR terms for three-way XOR, three gates in reversible form, and one gate for the function with the heaviest Reed-Muller expansion. The [[quantum-circuit]] page then shows the gates acting on the lines.
- **Sanity-checking a hardware estimate.** The paper's model is seven T gates per Toffoli at T depth 3, so a gate count multiplies straight into a T count. Getting the gate count wrong by one gate is seven T gates, which is why worst-case rows are worth auditing.
- **Finding the redundant prime implicant.** The prime-implicant chart on the tool page marks which implicants are essential and which are used. The gap between "prime" and "used" is exactly the term a hand-drawn Karnaugh map adds by mistake.

## The fine print

- Our identification of positive-control target gates with Reed-Muller monomials, and of mixed-polarity target gates with a minimal exclusive sum of products, is **our reading** of the paper's cost model. We state it openly, and the ten-for-ten agreement in Step 1 is the evidence for it. If the paper means something else by "target gate", every number in Steps 2 and 3 would have to be redone — but then its own published totals would not be 32, 21, 1024 and 549.
- We could not read Tables 1 to 8; they are images on the publisher's page. The eight-to-three sentence is quoted from the running text, and our conclusion is about that sentence, not about the table it refers to. We give both readings of it.
- The paper's own synthesis route uses a satisfiability solver and also covers line counts, ancillas, garbage outputs and benchmark circuits (4mod5, 4gt4). None of that is checked here. We checked the complete-space totals, which are the part a reader can verify without the solver.
- The counts in this article are gate and term counts in an abstract model. They are not a physical cost, a runtime or a fidelity, and nothing here says anything about how a circuit would behave on hardware.
