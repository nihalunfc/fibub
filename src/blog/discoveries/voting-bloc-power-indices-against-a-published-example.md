---
title: "A voting bloc costs its own members a sixth of their power, from one published worked example"
summary: "An algorithms paper gives one small weighted voting game with a three-member bloc and three precoalition index values. Recomputing the plain indices with fibub's power-indices tool reproduces one of them exactly, explains two more, and shows what joining the bloc is worth."
tools: [power-indices, voting-systems, nash-equilibrium-solver]
updated: 2026-12-08
sources:
  - "The game [5; 3, 1, 1, 1, 3], the coalition structure {{1}, {2,3,4}, {5}} and the Banzhaf-Owen, symmetric coalitional Banzhaf and Owen values quoted here are the ones printed in the paper's Section 2.3 worked example, read on 2026-12-08."
  - "Licence from Crossref (https://creativecommons.org/licenses/by/4.0/, content-version vor), checked 2026-12-08, with no update-to field; the publisher's page metadata says CC BY 3.0, which for this journal is wrong."
  - "Index definitions, named only: Shapley, L. S. and Shubik, M. (1954); Banzhaf, J. F. (1965); Owen, G. (1977) for the coalition-structure value; Deegan, J. and Packel, E. W. (1978); Holler, M. J. (1982); Johnston, R. J. (1978). The tool's own test file already pins it against the 1958 EEC Council game."
paper:
  title: "Dynamic Programming for Computing Power Indices for Weighted Voting Games with Precoalitions"
  authors: "Staudacher J, Wagner F, Filipp J"
  journal: "Games"
  year: 2021
  doi: "10.3390/g13010006"
  url: "https://www.mdpi.com/2073-4336/13/1/6"
  licence: "CC BY 4.0"
  reviewed: true
---

In a **weighted voting game** each player carries a number of votes and a group wins when its votes reach a quota. How much a player's weight is actually worth is not the weight itself: a player with ten per cent of the votes may be able to decide everything or nothing. **Power indices** measure that, and a 2021 paper in *Games* gives fast algorithms for the harder case where some players have agreed in advance to vote together as a **bloc**. Its Section 2.3 worked example is small enough to check by hand, and we did it with fibub's [[power-indices|voting power indices]] tool. Three things came out: one of its three published vectors is exactly the plain index the tool gives with no bloc at all, a second is a different plain index entirely, and the third lets us put a precise number on what the bloc costs its members. If you want the step before this one, [[voting-systems]] turns votes into seats, and [[nash-equilibrium-solver]] handles games where players move rather than vote.

## The paper in brief

The paper's subject is speed. Owen's value and the Banzhaf-Owen index, which take account of a pre-agreed coalition structure, are normally worked out by listing coalitions, which doubles in cost with every extra player. The paper gives dynamic-programming algorithms that handle far larger games, and it introduces its notation on one small example:

- the game **[5; 3, 1, 1, 1, 3]** — five players with weights 3, 1, 1, 1 and 3, total weight 9, and a quota of 5;
- the coalition structure **P = {{1}, {2, 3, 4}, {5}}** — the three weight-1 players have agreed to vote as one bloc; the two weight-3 players stand alone.

For that game and that structure it prints three index vectors: the **Banzhaf-Owen** index (1/2, 1/4, 1/4, 1/4, 1/2), the **symmetric coalitional Banzhaf** index (1/2, 1/6, 1/6, 1/6, 1/2) and the **Owen** value (1/3, 1/9, 1/9, 1/9, 1/3). Those nine numbers, the game and the structure are everything we take from it. Its tables are not reproduced, and the algorithms are its contribution, not ours to restate.

## Checked with the tools

### The game with no bloc at all

Typed into the tool as five players with weights 3, 1, 1, 1, 3 and a quota of 5, the plain game comes out like this. All of these are exact rational numbers; the tool counts coalitions and orderings rather than sampling.

| Quantity | Weight-3 player | Weight-1 player |
| --- | --- | --- |
| Swings (coalitions it turns from losing to winning) | 8 | 4 |
| Banzhaf index, absolute | 1/2 | 1/4 |
| Banzhaf index, normalised | 2/7 | 1/7 |
| Shapley–Shubik index | 3/10 | 2/15 |
| Johnston index | 1/3 | 1/9 |
| Deegan–Packel index | 3/14 | 4/21 |
| Holler (public good) index | 1/5 | 1/5 |

There are 16 winning coalitions out of 32, seven of them minimal, and 12 in which at least one member is critical. The game is **proper** (no two disjoint groups can both win), nobody has a veto and nobody is a dummy. The orderings count confirms the Shapley values exactly: a weight-3 player is pivotal in 36 of the 120 orderings and a weight-1 player in 16, and 2 × 36 + 3 × 16 = 120.

<!-- fig:quota -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Both indices for a weight-3 and a weight-1 player in the five-player game, against the quota from 1 to 9; the quota of 5 the paper uses is marked." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Power in [q; 3, 1, 1, 1, 3] as the quota rises</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Power in [q; 3, 1, 1, 1, 3] as the quota rises</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="212.8" y2="212.8" style="stroke:var(--line)"/><text x="52" y="216.8" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="153.6" y2="153.6" style="stroke:var(--line)"/><text x="52" y="157.6" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="119" x2="119" y1="272" y2="276" style="stroke:var(--muted)"/><text x="119" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="241" x2="241" y1="272" y2="276" style="stroke:var(--muted)"/><text x="241" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="485" x2="485" y1="272" y2="276" style="stroke:var(--muted)"/><text x="485" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">quota q (total weight 9)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">index value</text><line x1="302" x2="302" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="76" text-anchor="start" style="fill:var(--muted)">the paper’s quota</text><path d="M58 212.8L119 168.4L180 138.8L241 168.4L302 183.2L363 168.4L424 138.8L485 168.4L546 212.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 212.8L119 242.4L180 262.1L241 242.4L302 232.5L363 242.4L424 262.1L485 242.4L546 212.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><path d="M58 253.5L119 235L180 253.5L241 235L302 198L363 235L424 253.5L485 235L546 253.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Shapley–Shubik, a weight-3 player</text><line x1="321.6" x2="333.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="337.6" y="40" style="fill:var(--muted)">Shapley–Shubik, a weight-1 player</text><line x1="585.2" x2="597.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="601.2" y="40" style="fill:var(--muted)">Banzhaf (absolute), a weight-1 player</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The five-player game along its quota, with no bloc. Made with power() from src/lib/sci/powerindex.ts.</figcaption></figure>
<!-- /fig:quota -->

### The first surprise: Banzhaf–Owen here is the plain Banzhaf index

Line up the paper's Banzhaf–Owen vector with the tool's **absolute** Banzhaf index for the game with no structure:

| Player | Paper's Banzhaf–Owen, with the bloc | Tool's absolute Banzhaf, no bloc |
| --- | --- | --- |
| Weight 3 | 1/2 | 1/2 |
| Each weight 1 | 1/4 | 1/4 |

They are the same five numbers. For this game and this structure the Banzhaf-Owen index is blind to the bloc: the three players agreeing to vote together changes nothing it measures. That is a fair illustration of how to compute the index and a poor illustration of why anyone would want it, and it is worth knowing before using this example as a test case — a buggy implementation that simply ignored the coalition structure would pass it.

It also exposes a property of the index that the tool makes plain. Add up the Banzhaf-Owen values bloc by bloc and you get 1/2, 3/4 and 1/2, a total of 7/4. Now run the tool on the **quotient game** — the game between the three blocs, which is [5; 3, 3, 3], because the bloc's three single votes add to 3 — and every bloc there has an absolute Banzhaf index of exactly 1/2. The bloc's own members add up to 3/4, half again as much. Banzhaf-Owen does not hand a bloc what the bloc is worth.

### The second: the Owen value does, exactly

<!-- fig:quotient -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="In the three-bloc quotient game every bloc is symmetric, so Shapley-Shubik is one third and the absolute Banzhaf index one half for quotas of 4, 5 and 6." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The game between the three blocs</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The game between the three blocs</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.1" y2="219.1" style="stroke:var(--line)"/><text x="52" y="223.1" text-anchor="end" style="fill:var(--muted)">0.25</text><line x1="58" x2="546" y1="166.3" y2="166.3" style="stroke:var(--line)"/><text x="52" y="170.3" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">0.75</text><line x1="58" x2="546" y1="60.6" y2="60.6" style="stroke:var(--line)"/><text x="52" y="64.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="119" x2="119" y1="272" y2="276" style="stroke:var(--muted)"/><text x="119" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="241" x2="241" y1="272" y2="276" style="stroke:var(--muted)"/><text x="241" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="485" x2="485" y1="272" y2="276" style="stroke:var(--muted)"/><text x="485" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">quota q (total weight 9)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">index value per bloc</text><line x1="302" x2="302" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="298" y="76" text-anchor="end" style="fill:var(--muted)">two blocs of three win</text><path d="M58 201.5L119 201.5L180 201.5L241 201.5L302 201.5L363 201.5L424 201.5L485 201.5L546 201.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 219.1L119 219.1L180 219.1L241 166.3L302 166.3L363 166.3L424 219.1L485 219.1L546 219.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><path d="M58 87L119 87L180 87L241 166.3L302 166.3L363 166.3L424 245.6L485 245.6L546 245.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Shapley–Shubik</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="200.8" y="40" style="fill:var(--muted)">Banzhaf (absolute)</text><line x1="340.4" x2="352.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="356.4" y="40" style="fill:var(--muted)">winning coalitions ÷ 8</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The quotient game between the three blocs, [q; 3, 3, 3]. Made with power() from src/lib/sci/powerindex.ts.</figcaption></figure>
<!-- /fig:quotient -->

The quotient game [5; 3, 3, 3] is "any two of three": four winning coalitions out of eight, every bloc symmetric, Shapley-Shubik **1/3** each and absolute Banzhaf **1/2** each. Against that:

- the paper's **Owen** values add up bloc by bloc to 1/3, 1/3 and 1/3 — exactly the quotient game's Shapley-Shubik values, and exactly 1 in total, as an efficient index must be;
- the paper's **symmetric coalitional Banzhaf** values add up to 1/2, 1/2 and 1/2 — exactly the quotient game's absolute Banzhaf values;
- the **Banzhaf-Owen** values add up to 1/2, 3/4, 1/2, which match nothing.

Two of the three vectors pass a check the paper never asks of them, and one fails it. That is not a criticism of the paper, which is about algorithms, but it is a cheap and useful audit: any published coalition-structure index can be summed over blocs and compared with the quotient game, which a two-line run of the tool produces.

### What the bloc is actually worth

Now the quantitative part, which needs both the paper's numbers and the tool's. On the Shapley–Shubik scale, where the five shares always add to 1:

| Player | No bloc (tool) | With the bloc (paper's Owen) | Change |
| --- | --- | --- | --- |
| Each weight-3 outsider | 3/10 = 0.3000 | 1/3 = 0.3333 | ×10/9, **+11.11 %** |
| Each weight-1 bloc member | 2/15 = 0.1333 | 1/9 = 0.1111 | ×5/6, **−16.67 %** |

Forming the bloc makes its own members **a sixth less powerful** and the two players outside it **a ninth more**. Both ratios are exact rational numbers, not rounded outputs. The reason is visible in the quotient game: three players who were worth 3 × 2/15 = 2/5 of the total between them become one bloc worth 1/3, because once they vote as one they can no longer be split, and a block of three votes is worth no more than either of the standing-alone threes.

The paper's Owen vector is also, number for number, the tool's **Johnston** index for the plain game with no structure at all: 1/3, 1/9, 1/9, 1/9, 1/3. The Johnston index shares each winning coalition equally among its critical members, which has nothing to do with precoalitions; the agreement here is a coincidence of this particular game, and we say so rather than reading anything into it. But it is one more reason not to use this example alone to validate an implementation.

<!-- fig:weight -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The Shapley-Shubik index of a weight-3 player and of one of the three middle players, as the middle weight runs from 0.1 to 3 at a fixed quota of 5." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How much a small player’s weight buys</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How much a small player’s weight buys</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="222.7" y2="222.7" style="stroke:var(--line)"/><text x="52" y="226.7" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">0.3</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--line)"/><text x="52" y="78.7" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="125.3" x2="125.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="125.3" y="289" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="209.4" x2="209.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="209.4" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="293.6" x2="293.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="293.6" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="377.7" x2="377.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="377.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="461.9" x2="461.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="461.9" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">common weight of the three middle players</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Shapley–Shubik index</text><line x1="58" x2="546" y1="217.2" y2="217.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="212.2" text-anchor="end" style="fill:var(--muted)">the paper’s Owen value for a bloc member, 1/9</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="168.3" text-anchor="end" style="fill:var(--muted)">five equal players, 1/5</text><line x1="209.4" x2="209.4" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="213.4" y="90" text-anchor="start" style="fill:var(--muted)">the paper’s game</text><path d="M58 25.3L74.8 25.3L91.7 25.3L108.5 25.3L125.3 25.3L142.1 25.3L159 99.3L175.8 99.3L192.6 99.3L209.4 124L226.3 124L243.1 124L259.9 124L276.8 124L293.6 124L310.4 124L327.2 148.7L344.1 148.7L360.9 148.7L377.7 124L394.6 124L411.4 124L428.2 124L445 124L461.9 173.3L478.7 173.3L495.5 173.3L512.3 173.3L529.2 173.3L546 173.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L74.8 272L91.7 272L108.5 272L125.3 272L142.1 272L159 222.7L175.8 222.7L192.6 222.7L209.4 206.2L226.3 206.2L243.1 206.2L259.9 206.2L276.8 206.2L293.6 206.2L310.4 206.2L327.2 189.8L344.1 189.8L360.9 189.8L377.7 206.2L394.6 206.2L411.4 206.2L428.2 206.2L445 206.2L461.9 173.3L478.7 173.3L495.5 173.3L512.3 173.3L529.2 173.3L546 173.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">a weight-3 player</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="222.4" y="40" style="fill:var(--muted)">one of the three</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Shapley–Shubik against the common weight of the three middle players, quota fixed at 5. Made with power() from src/lib/sci/powerindex.ts.</figcaption></figure>
<!-- /fig:weight -->

The last chart puts the paper's game in context. Holding the quota at 5 and sliding the three middle weights together, a middle player's Shapley-Shubik index climbs in steps; the paper's game sits at weight 1, where it is 2/15, and at weight 3 all five players are equal at 1/5. The bloc's Owen value of 1/9 is below the no-bloc value at every middle weight from 1 upwards.

## How we made the graphs

`scripts/blog-figures/voting-bloc-power-indices-against-a-published-example.mjs` makes all three charts, using two functions from `src/lib/sci/powerindex.ts`, the module behind the Voting power indices tool:

- `power({ quota, weights })` returns the swing counts, the normalised and absolute Banzhaf indices, the Shapley-Shubik index, the exact number of orderings in which each player is pivotal (as big integers), the number of winning coalitions, and which players have a veto or are dummies. It counts coalitions by size and total weight with generating functions, so the answers are exact rather than sampled;
- `mwcIndices({ quota, weights })` lists the minimal winning coalitions and returns the Deegan-Packel, Holler and Johnston indices.

The inputs are the paper's own game, [5; 3, 1, 1, 1, 3], and the quotient game [5; 3, 3, 3] that its coalition structure implies. The quota sweeps and the weight sweep are **ours**, to put the paper's single point in context; the three published index vectors are quoted, not recomputed, because the tool does not implement coalition-structure indices.

## How we test the maths

`tests/sci-tools/power-indices.mjs` already pins the tool against the 1958 EEC Council game, [12; 4, 4, 4, 2, 2, 1], where Luxembourg is the textbook dummy and the Shapley values are 7/30, 7/30, 7/30, 3/20, 3/20 and 0. The checks added with this article are all closed forms:

- **the plain game.** Swings 8, 4, 4, 4, 8; absolute Banzhaf 1/2 and 1/4; normalised Banzhaf 2/7 and 1/7; Shapley-Shubik 3/10 and 2/15; Johnston 1/3 and 1/9; Deegan-Packel 3/14 and 4/21; Holler 1/5 for everyone. Sixteen winning coalitions, seven minimal, twelve vulnerable, nobody a dummy, nobody with a veto, the game proper.
- **the orderings identity.** The pivot counts are integers and 2 × 36 + 3 × 16 must equal 5! = 120 exactly, which is a check on the big-integer path rather than on the floating-point one.
- **the quotient game.** [5; 3, 3, 3] gives 1/3 to every bloc on the Shapley scale and 1/2 on the absolute Banzhaf scale, with four winning coalitions.
- **the two quotient identities from the paper's own numbers.** The Owen values summed per bloc equal the quotient game's Shapley values, and the symmetric coalitional Banzhaf values summed per bloc equal its absolute Banzhaf values, both to 10⁻¹².
- **symmetry and scale invariance.** Multiplying every weight and the quota by the same whole number must leave every index alone, so [10; 6, 2, 2, 2, 6] has to give the same answers as [5; 3, 1, 1, 1, 3]. That catches a rounding bug in the integer scaling.

`node tests/sci.mjs` runs them on every change.

## Check it yourself

1. Open the [[power-indices|voting power indices]] tool.
2. In the players box type five lines: `Big A 3`, `Small 1 1`, `Small 2 1`, `Small 3 1`, `Big B 3`.
3. Set the **quota** to `5`.
4. Read the table. Big A should show 8 swings, an absolute Banzhaf index of 0.5 and a Shapley-Shubik index of 0.3; each small player 4 swings, 0.25 and 0.1333. The facts list should read *Game [5; 3, 1, 1, 1, 3]*, *Winning coalitions 16 of 32*, *Proper game Yes*, *Veto players None* and *Dummies (no power) None*, with 7 rows in the minimal winning coalitions table.
5. Now replace the players with three lines — `Bloc A 3`, `The three 3`, `Bloc B 3` — and keep the quota at `5`. Every row now reads 1/3 on the Shapley scale (0.3333) and 0.5 on the absolute Banzhaf scale. That is the quotient game the bloc creates.
6. Compare: 0.1333 each for the three small players alone, against 1/3 ÷ 3 = 0.1111 each if they move as one. The difference is what the bloc costs them.

## What researchers can use it for

- **Auditing a published coalition-structure index in two runs.** Sum the printed values bloc by bloc and compare with the quotient game that the tool computes directly. The Owen value and the symmetric coalitional Banzhaf index must match; if they do not, something is wrong. [[power-indices]].
- **Checking whether a worked example actually tests anything.** Here one of three vectors is identical to the no-structure index, so an implementation that ignored the structure would pass. Running the plain game first costs one minute and says whether a test case has teeth.
- **Pricing a coalition before forming one.** The tool gives the before; the quotient game gives the after. Here the answer is −1/6 for the members and +1/9 for everyone else, which is the sort of number a negotiation can use.
- **Teaching that weight is not power.** The weight-1 players hold 11 % of the votes each and 13.3 % of the Shapley power; the weight-3 players hold 33 % of the votes and 30 % of the power. Small players are worth more than their weight here, and the quota sweep shows where that reverses.
- **Sanity-checking a sampling implementation.** Monte Carlo estimates of these indices are common. For games this size the tool's answers are exact rationals, so they make a hard reference.

## The fine print

The paper is open access under CC BY 4.0, taken from Crossref on 2026-12-08, with no retraction or correction recorded; the publisher's page metadata reports CC BY 3.0, which is wrong for this journal. We quote only the game, the coalition structure and the three index vectors of its Section 2.3 example.

Two limits are worth stating plainly. First, the tool computes indices for a weighted voting game **without** a coalition structure, so the Owen, Banzhaf-Owen and symmetric coalitional Banzhaf values are the paper's, not ours; what we recompute is the plain game, the quotient game, and the identities that relate the three. Second, every coincidence noted above — Banzhaf-Owen equalling the plain absolute Banzhaf index, Owen equalling the plain Johnston index — is a statement about **this** game only. We have not shown either holds in general, and we would be surprised if the second did. The Deegan-Packel and Holler indices come from listing all 32 coalitions, which the tool does for up to 20 players; the Banzhaf and Shapley paths use the dynamic programme and handle far more.
