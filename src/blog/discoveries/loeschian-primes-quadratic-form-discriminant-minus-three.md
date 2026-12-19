---
seoTitle: "Löschian primes: the mod 3 rule checked | fibub"
title: "Löschian primes: the mod 3 rule checked to ten million, and the Mersenne case proved"
summary: "A 2026 AppliedMath paper visualises which primes are values of a² − ab + b². The form has class number one, so a fibub tool derives the paper's criterion rather than quoting it, confirms it for all 664,579 primes below ten million, and turns one of the paper's hypotheses into a one-line proof."
tools: [quadratic-forms, gaussian-integers, prime-races, number-theory-toolkit, modular-forms]
updated: 2026-12-08
sources:
  - "Griffith, D. A. (2026), Löschian Primes: Some Insights into Individual Prime Numbers via Their Novel Scientific Visualization, AppliedMath 6(11): 186, doi:10.3390/appliedmath6110186. Licence CC BY 4.0, taken from Crossref (the MDPI page's own rights metadata says CC BY 3.0, which it reports for CC BY 4.0 articles); no update-to record in Crossref; checked 2026-12-08."
  - "Statements used from the paper, all from its running text: the definition \"quadratic form K = a² − ab + b² (a, b in Z≥0, a > 0, 0 <= b <= a/2)\"; the criterion that a prime is representable by the Eisenstein norm \"precisely when p = 3 or p = 1 (mod 3)\"; the examples 3, 7, 13 = (4, 1), 19 = (5, 2), 37 = (7, 3), and the non-Löschian primes 11, 17, 23; the Gaussian representations 13 = (3, 2), 17 = (4, 1), 37 = (6, 1); \"Mersenne p with exponent p >= 2, which are hypothesized always to be Löschian\"; \"approximately 50 % are Gaussian, and, independently, roughly 50 % are Löschian\"; the stated 25 % Gaussian-Löschian commonality; and \"for all twin p pairs (p, p + 2) with p > 3, the smaller p is non-Löschian\"."
  - "Gauss, Disquisitiones Arithmeticae (1801), articles 153-222 (reduction and class number) and Cox, Primes of the Form x² + ny² (2nd ed., 2013), chapters 1 and 3: when representability by a form is a congruence condition, which is the maths behind the tool's own congruence note."
paper:
  title: "Löschian Primes: Some Insights into Individual Prime Numbers via Their Novel Scientific Visualization"
  authors: "Griffith DA"
  journal: "AppliedMath"
  year: 2026
  doi: "10.3390/appliedmath6110186"
  url: "https://www.mdpi.com/2673-9909/6/11/186"
  licence: "CC BY 4.0"
  reviewed: true
---

A **Löschian number** is a whole number of the form *a*² − *ab* + *b*². They are the distances between points of a triangular lattice, which is why they turn up in geography — August Lösch used them for his hexagonal market areas — and in crystallography. A 2026 paper in *AppliedMath* asks which *primes* are Löschian, and builds a visualisation of the triangular lattice to show them. The arithmetic behind that question is the theory of binary quadratic forms, and it is exactly what the [[quadratic-forms]] tool does. The pleasant surprise is that the tool does not merely confirm the paper's criterion: it *derives* it, and in the same run one of the paper's stated hypotheses turns into a one-line proof. For the Gaussian side of the story see [[gaussian-integers]]; for why the shares in the article approach their limits from below, [[prime-races]].

## The paper in brief

The paper defines the form as *K* = *a*² − *ab* + *b*² with *a* > 0 and 0 ≤ *b* ≤ *a*/2, states that a prime is representable by it precisely when *p* = 3 or *p* ≡ 1 (mod 3), and gives the examples 13 = (4, 1), 19 = (5, 2) and 37 = (7, 3), with 11, 17 and 23 as non-Löschian primes. It then makes several claims about how Löschian primes sit among the others:

- roughly 50 % of primes are Löschian, approximately 50 % are **Gaussian** (of the form *a*² + *b*²), independently, giving about 25 % that are both;
- in a twin pair (*p*, *p* + 2) with *p* > 3, the smaller prime is never Löschian;
- Mersenne primes with exponent at least 2 are "hypothesised always to be Löschian".

Those are all statements a tool can settle rather than illustrate.

## Checked with the tools

**The form is the principal form of discriminant −3, and that is the whole story.** Typing *a* = 1, *b* = −1, *c* = 1 into [[quadratic-forms]] gives discriminant *b*² − 4*ac* = −3, and the reduction finishes in a single step — "flip the sign of *b* (a tie)" — landing on *x*² + *xy* + *y*². So the paper's form and the familiar Eisenstein norm are the same form in disguise, and they represent exactly the same numbers.

The Class number card then gives **h(−3) = 1**: there is only one class of forms with this discriminant, and 6 automorphs (the symmetries of the hexagonal lattice). That single fact is why a clean congruence rule exists. When the class number equals the number of genera, representability by a form is decided by a congruence on *p*; when it is larger, nothing of the form "*p* ≡ *r* mod *m*" can decide it. The tool says so itself, in the note under *Primes it represents*:

> Looking at primes up to 3000, the represented primes (apart from those dividing 2D) are exactly those with p mod 12 in {1, 7}.

Primes that are 1 or 7 mod 12 are precisely the odd primes that are 1 mod 3. Together with *p* = 3 itself, that **is** the paper's criterion — recovered from the discriminant, not assumed.

**Checked for every prime below ten million.** We swept the form over the whole lattice once with the tool's `representationCounts` and compared "represented" with "*p* = 3 or *p* ≡ 1 mod 3" for all 664,579 primes below 10⁷: **zero mismatches**. The same check on *a*² + *b*² against "*p* = 2 or *p* ≡ 1 mod 4" (discriminant −4, also class number 1, tool rule *p* mod 16 in {1, 5, 9, 13}): zero mismatches.

**The 50 %, 50 % and 25 % all hold, and they approach from below.**

| primes below | Löschian | Gaussian | both |
|---|---|---|---|
| 10² (25 primes) | 48.000 % | 48.000 % | 20.000 % |
| 10³ (168) | 48.214 % | 48.214 % | 21.429 % |
| 10⁴ (1,229) | 49.797 % | 49.634 % | 24.410 % |
| 10⁵ (9,592) | 49.885 % | 49.875 % | 24.750 % |
| 10⁶ (78,498) | 49.978 % | 49.907 % | 24.923 % |
| 10⁷ (664,579) | 49.986 % | 49.984 % | 24.980 % |

<!-- fig:shares -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Share of primes below x that the discriminant -3 form represents, that the sum-of-two-squares form represents, and that both represent, from 100 to ten million." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Share of the primes below x represented by each form</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Share of the primes below x represented by each form</text><line x1="58" x2="546" y1="259.7" y2="259.7" style="stroke:var(--line)"/><text x="52" y="263.7" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">0.3</text><line x1="58" x2="546" y1="136.3" y2="136.3" style="stroke:var(--line)"/><text x="52" y="140.3" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--line)"/><text x="52" y="78.7" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">10²</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">10³</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">10⁴</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">10⁵</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">10⁶</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">10⁷</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">x</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">share of primes below x</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="69.7" text-anchor="end" style="fill:var(--muted)">1/2</text><line x1="58" x2="546" y1="228.8" y2="228.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="223.8" text-anchor="end" style="fill:var(--muted)">1/4</text><path d="M58 87L66.1 95.2L74.3 92.8L82.4 90.1L90.4 81.2L98.7 91.5L106.8 88.9L114.9 82.8L123.1 81.5L131.2 86.8L139.3 87.2L147.4 81.1L155.6 85.7L163.7 82.5L171.9 82.6L180 78L188.1 81.3L196.3 82L204.4 83L212.5 77.6L220.7 77.6L228.8 79.3L236.9 77.5L245.1 79.7L253.2 75.9L261.3 77.4L269.5 77.9L277.6 76.8L285.7 75.8L293.9 76L302 76.2L310.1 76L318.3 76.1L326.4 76.1L334.5 76.2L342.7 76L350.8 75.4L358.9 75.5L367.1 75.7L375.2 75.7L383.3 75.2L391.5 75.5L399.6 75.1L407.7 75.2L415.9 75L424 75.1L432.1 75.2L440.3 75.1L448.4 74.8L456.5 74.9L464.7 75L472.8 74.9L480.9 74.9L489.1 74.8L497.2 74.9L505.3 74.9L513.5 74.8L521.6 74.7L529.7 74.9L537.9 74.8L546 74.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 87L66.1 74.7L74.3 92.8L82.4 90.1L90.4 94.3L98.7 91.5L106.8 88.9L114.9 90.9L123.1 74.7L131.2 86.8L139.3 82.2L147.4 81.1L155.6 85.7L163.7 79.4L171.9 80L180 80.3L188.1 81.3L196.3 80.4L204.4 77.4L212.5 78.7L220.7 78.6L228.8 80.9L236.9 78.2L245.1 76.8L253.2 76.9L261.3 78.7L269.5 76.5L277.6 78.3L285.7 77.1L293.9 75.7L302 76L310.1 76.6L318.3 76.3L326.4 75.6L334.5 75.8L342.7 75.7L350.8 75.4L358.9 76.2L367.1 75.5L375.2 75.3L383.3 75.3L391.5 75.3L399.6 75.1L407.7 75.1L415.9 75.1L424 75.1L432.1 75L440.3 75.1L448.4 75.2L456.5 75L464.7 75L472.8 74.9L480.9 74.8L489.1 74.9L497.2 74.8L505.3 74.8L513.5 74.8L521.6 74.9L529.7 74.8L537.9 74.8L546 74.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><path d="M58 259.7L66.1 259.7L74.3 274.2L82.4 275.1L90.4 264.9L98.7 259.7L106.8 259.7L114.9 253.2L123.1 239.1L131.2 250L139.3 247.6L147.4 249.3L155.6 250.9L163.7 242.1L171.9 242.1L180 239.5L188.1 238.8L196.3 238.2L204.4 237.8L212.5 234.3L220.7 237.2L228.8 238.6L236.9 235.9L245.1 233.5L253.2 232.5L261.3 234.3L269.5 232.6L277.6 233.1L285.7 232L293.9 231.2L302 231.6L310.1 231.5L318.3 232L326.4 230.3L334.5 230.2L342.7 231L350.8 230.4L358.9 230.8L367.1 230.2L375.2 230.3L383.3 229.9L391.5 229.8L399.6 229.4L407.7 229.5L415.9 229.4L424 229.4L432.1 229.6L440.3 229.6L448.4 229.3L456.5 229.2L464.7 229.3L472.8 229.2L480.9 229L489.1 229.1L497.2 229.1L505.3 229.2L513.5 229.1L521.6 229L529.7 229L537.9 229L546 229" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">a²−ab+b²</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="157.6" y="40" style="fill:var(--muted)">a²+b²</text><line x1="203.6" x2="215.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="219.6" y="40" style="fill:var(--muted)">both</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Each form represents half the primes and both represent a quarter, exactly as the paper says — and both shares approach their limits from below, because of the Chebyshev bias in the residue classes mod 3 and mod 4.</figcaption></figure>
<!-- /fig:shares -->

The paper's word "independently" is exactly right, and it has a reason: being Löschian is a condition mod 3 and being Gaussian is a condition mod 4, and 3 and 4 are coprime, so by the Chinese remainder theorem the two conditions are independent. "Both" means *p* ≡ 1 mod 12, one of the four residue classes coprime to 12, hence a quarter.

What the table also shows is that all three shares sit *just under* their limits at every scale. That is not an accident of this data set but the Chebyshev bias: the primes 2 mod 3 keep a small lead over the primes 1 mod 3.

<!-- fig:race -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="The excess of primes congruent to 2 mod 3 over primes congruent to 1 mod 3, up to x, from 100 to ten million." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Why the half is approached from below: the mod 3 prime race</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Why the half is approached from below: the mod 3 prime race</text><line x1="58" x2="546" y1="242.8" y2="242.8" style="stroke:var(--line)"/><text x="52" y="246.8" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="103.7" y2="103.7" style="stroke:var(--line)"/><text x="52" y="107.7" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="34.2" y2="34.2" style="stroke:var(--line)"/><text x="52" y="38.2" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">10²</text><line x1="155.6" x2="155.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="155.6" y="271" text-anchor="middle" style="fill:var(--muted)">10³</text><line x1="253.2" x2="253.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="253.2" y="271" text-anchor="middle" style="fill:var(--muted)">10⁴</text><line x1="350.8" x2="350.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="350.8" y="271" text-anchor="middle" style="fill:var(--muted)">10⁵</text><line x1="448.4" x2="448.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="448.4" y="271" text-anchor="middle" style="fill:var(--muted)">10⁶</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">10⁷</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">x</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">non-Löschian minus Löschian primes</text><line x1="58" x2="546" y1="242.8" y2="242.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="237.8" text-anchor="end" style="fill:var(--muted)">tie</text><path d="M58 242.1L66.1 241.4L74.3 241.4L82.4 241.4L90.4 242.1L98.7 240.7L106.8 240.7L114.9 241.4L123.1 241.4L131.2 240L139.3 239.3L147.4 240.7L155.6 238.6L163.7 239.3L171.9 238.6L180 240.7L188.1 237.9L196.3 236.5L204.4 234.5L212.5 239.3L220.7 238.6L228.8 235.2L236.9 237.2L245.1 231L253.2 239.3L261.3 233.8L269.5 230.3L277.6 233.1L285.7 236.5L293.9 234.5L302 231L310.1 231L318.3 226.8L326.4 224L334.5 219.9L342.7 219.2L350.8 227.5L358.9 220.5L367.1 212.2L375.2 203.9L383.3 217.8L391.5 199.7L399.6 214.3L407.7 200.4L415.9 215.7L424 197.6L432.1 178.1L440.3 176L448.4 219.2L456.5 187.9L464.7 160.7L472.8 164.2L480.9 171.2L489.1 170.5L497.2 115.5L505.3 108.6L513.5 157.3L521.6 186.5L529.7 43.9L537.9 95.4L546 111.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Counting the primes above 3: those that are 2 mod 3 (never Löschian) stay ahead of those that are 1 mod 3 (always Löschian) all the way to ten million, ending 189 ahead out of 664,577. The deficit shrinks as a share but not in absolute size, which is why the measured share of Löschian primes is 49.986 % and not 50.000 %.</figcaption></figure>
<!-- /fig:race -->

Up to ten million the non-Löschian primes lead by 189 out of 664,577 primes above 3 — tiny as a share, but still a lead, and it is the entire difference between 49.986 % and 50 %.

**The twin-prime statement, and its other half.** For all 58,979 twin pairs (*p*, *p* + 2) with *p* > 3 below ten million, the smaller prime is non-Löschian — 58,979 out of 58,979. The reason is one line: any prime above 3 is 1 or 5 mod 6, and if *p* ≡ 1 mod 6 then *p* + 2 ≡ 3 mod 6 is divisible by 3, so a twin pair forces *p* ≡ 5 mod 6, hence *p* ≡ 2 mod 3, hence non-Löschian. But then *p* + 2 ≡ 1 mod 3, so the *larger* prime of every twin pair is always Löschian. The paper states half of this; the tool's run gives both halves, and they are the same observation.

**The Mersenne hypothesis is a theorem.** The paper calls it a hypothesis that Mersenne primes are always Löschian. It is not a hypothesis. For an odd exponent *q*, 2 ≡ −1 mod 3 gives 2^*q* ≡ −1 ≡ 2 mod 3, so 2^*q* − 1 ≡ 1 mod 3 and the criterion applies. The only even prime exponent is *q* = 2, which gives 2² − 1 = 3, Löschian by the *p* = 3 case. So **every** Mersenne prime is Löschian, with no exception and nothing left to check — and the same argument shows 2^*q* − 1 is divisible by 3 whenever *q* is even, which is why no other even exponent can give a prime anyway.

The tool supplies the explicit lattice points for the small ones:

| Mersenne prime | (a, b) |
|---|---|
| 3 | (2, 1) |
| 7 | (3, 1) |
| 31 | (6, 1) |
| 127 | (13, 6) |
| 8,191 | (91, 1) |
| 131,071 | (365, 6) |
| 524,287 | (762, 83) |

**The paper's canonical range is the right one.** The constraint 0 ≤ *b* ≤ *a*/2 picks a fundamental domain: the form is unchanged by (*a*, *b*) → (*a*, *a* − *b*) and by swapping *a* and *b*, so every representation can be pushed into that wedge. We checked it rather than assumed it. Among all 351,914 Löschian numbers up to two million, the number with **no** representation in the canonical range is **0**. Among the 74,413 Löschian primes up to two million, the number with other than **exactly one** canonical representation is **0**. Composites can have several: 49 has two, (7, 0) and (8, 3), and 172,910 of the Löschian numbers up to two million have more than one. So for primes the canonical pair is a genuine fingerprint; for composites it is not, and a visualisation that puts one point per Löschian number has to choose.

**Why this form is the easy case: the contrast at discriminant −23.** Put *a* = 1, *b* = 1, *c* = 6 into the tool. The discriminant is −23 and the class number is **3**, with reduced forms *x*² + *xy* + 6*y*², 2*x*² − *xy* + 3*y*² and 2*x*² + *xy* + 3*y*². Now the tool's note changes to:

> No rule of the type "p is r mod 92" separates the primes this form represents from the ones it does not (they overlap).

And it is easy to see why from the output: 47 and 599 are both ≡ 1 mod 23, but 47 is represented only by 2*x*² ± *xy* + 3*y*² and 599 only by *x*² + *xy* + 6*y*². No congruence can tell them apart; it takes class field theory. The Löschian criterion is clean *because* h(−3) = 1, and the paper's criterion is best read as a consequence of that rather than a fact about the number 3.

## How we made the graphs

The script is `scripts/blog-figures/loeschian-primes-quadratic-form-discriminant-minus-three.mjs`. Everything it computes comes from `src/lib/sci/quadratic-forms.ts`, the maths behind the Quadratic forms tool: `disc`, `reducePD`, `reducedForms`, `classNumber`, `units`, `isFundamental`, `evalForm`, `represent`, `representationCounts`, `primesRepresented` and `primesUpTo`. No formula is hand-typed; the congruence rule in the article is reproduced with the same code the tool page runs.

The two big sweeps take about a second and a half together: `representationCounts` walks the lattice once for each form and records how many (*x*, *y*) pairs land on every value up to ten million, and `primesUpTo` sieves the primes. The canonical-range check sweeps the wedge *a* > 0, 0 ≤ *b* ≤ *a*/2 up to two million with `evalForm` and counts how many canonical pairs hit each value. From the paper we take only its statements and its small examples; every number in the tables above is this script's output.

The first chart plots the three shares against *x* on a log axis; the second plots the mod 3 prime race, the quantity that explains the gap between the measured shares and their limits.

## How we test the maths

The checks live in `tests/sci-tools/quadratic-forms.mjs` and run on every change. They pin the tool against textbook values and against this paper:

- the nine Heegner discriminants −3, −4, −7, −8, −11, −19, −43, −67 and −163 must all have class number 1, and −23 must have class number 3 with the three reduced forms above;
- *x*² + *xy* + *y*² must represent a prime *p* exactly when *p* = 3 or *p* ≡ 1 mod 3, for every prime below 20,000, and *x*² + *y*² exactly when *p* = 2 or *p* ≡ 1 mod 4;
- the paper's own examples must come out: 13 = 4² − 4·1 + 1², 19 = 5² − 5·2 + 2², 37 = 7² − 7·3 + 3², and 11, 17 and 23 must have no representation;
- the canonical wedge must cover every Löschian number up to 50,000 and give Löschian primes exactly one pair each;
- 524,287 (the Mersenne prime 2¹⁹ − 1) must come out as (762, 83).

## Check it yourself

1. Open [[quadratic-forms]].
2. Type **a** = 1, **b** = −1, **c** = 1. *What kind of form is it* reports a positive definite form of discriminant −3.
3. The **Reduction** card shows a single step, "flip the sign of b (a tie)", ending at *x*² + *xy* + *y*².
4. The **Class number** card gives h(−3) = 1 with one reduced form.
5. Set **Primes up to** to 100 under *Which numbers does it represent?*. The filled chips are 3, 7, 13, 19, 31, 37, 43, 61, 67, 73, 79, 97, and the note underneath says the represented primes are exactly those with *p* mod 12 in {1, 7}. 11, 17 and 23 are empty chips, as the paper says.
6. Type **Number n** = 524287. It reports 12 integer solutions; the one in the paper's canonical range is (762, 83).
7. Now change **b** to 1 and **c** to 6. The discriminant becomes −23, the class number 3, and the note changes to say that no congruence rule mod 92 separates the primes this form represents. That is the difference class number one makes.

## What researchers can use it for

- **Decide whether a representation question has a congruence answer at all.** Type the form into [[quadratic-forms]] and read the class number. One class means a clean rule mod 4|D| and the tool prints it; more classes mean there is no such rule, and no amount of searching will find one.
- **Generate the lattice points, not just the yes/no.** For a crystallographic or central-place application you usually want the actual (*a*, *b*), and the tool lists them for any *n*.
- **Audit a published criterion cheaply.** Sweeping a definite form to ten million takes a second, so "represented exactly when *p* ≡ r mod m" claims can be checked over hundreds of thousands of primes rather than the dozen a paper prints.
- **Teach why some forms are easy.** The pair of discriminants −3 and −23 makes the point in two clicks: same kind of object, but one has a congruence rule and the other cannot.
- **Watch the bias rather than assume the limit.** Any "about half the primes" claim converges slowly and from one side. [[prime-races]] shows the same effect, and it is worth knowing before quoting a measured share to three decimals.

## The fine print

- The paper is open access. The licence is CC BY 4.0 according to Crossref; MDPI's own page metadata for it says CC BY 3.0, which MDPI reports for CC BY 4.0 articles, so we take Crossref as authoritative and say which source we used.
- Everything here is exact integer computation, not a fit or a simulation. "Checked to ten million" means every prime below 10⁷ was tested, not a sample.
- A check over a finite range is evidence, not a proof. The congruence criterion itself is a theorem of nineteenth-century number theory; what we verified is that the tool and the paper agree with it over that range.
- The Mersenne argument is a proof, and a short one, but it is not new mathematics: it is the criterion applied to 2^*q* − 1. The point is that the paper's "hypothesised" is stronger language than the statement needs.
- We did not read the paper's tables, which are published as images, and we make no claim about them. The statements we check are the ones in its running text, quoted in `sources`.
- The paper's visualisation and its statistical analysis of twin primes are outside what a form-reduction tool can check, and nothing here speaks to them.
