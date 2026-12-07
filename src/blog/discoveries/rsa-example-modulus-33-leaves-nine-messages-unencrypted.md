---
title: "An RSA teaching example checked: 9 of its 33 messages come out unchanged"
summary: "A 2021 e-voting security paper works RSA through with p = 3 and q = 11. Every step of its arithmetic is right, but enumerating the whole key with fibub's number theory toolkit shows nine of the 33 messages encrypt to themselves and twelve hand over the factorisation."
tools: [number-theory-toolkit, cipher-teacher, combinatorics-calculator]
updated: 2026-12-07
sources:
  - "Suwarjono, S., Sumaryanti, L. and Lamalewa, L. (2021), Cryptography Implementation for electronic voting security, E3S Web of Conferences 328: 03005 (ICST 2021), doi:10.1051/e3sconf/202132803005. Licence: the article page states it is 'distributed under the terms of the Creative Commons Attribution License 4.0' (CC BY 4.0), checked on e3s-conferences.org, 2026-12-07. Values used here: the worked example p = 3, q = 11, n = 33, m = (p-1)(q-1) = 20, e = 3 with gcd(3, 20) = 1, d = 7, plaintext 9, ciphertext 3, the decryption back to 9, and the sentence about primes of more than 512 bits being 'numbers greater than 10^154'."
  - "Rivest, R. L., Shamir, A. and Adleman, L. (1978), Communications of the ACM 21(2): 120-126 (RSA itself); Blakley, G. R. and Borosh, I. (1979), Computers & Mathematics with Applications 5(3): 169-178 (the count of messages an RSA key leaves unchanged). Standard results, not taken from the paper."
paper:
  title: "Cryptography Implementation for electronic voting security"
  authors: "Suwarjono S, Sumaryanti L, Lamalewa L"
  journal: "E3S Web of Conferences"
  year: 2021
  doi: "10.1051/e3sconf/202132803005"
  url: "https://doi.org/10.1051/e3sconf/202132803005"
  licence: "CC BY 4.0"
  reviewed: true
---

Almost every paper that uses RSA includes a small worked example, because the method is easy to state and easy to get wrong. Those examples are also the one part of a security paper an outside reader can check completely: a modulus small enough to print is small enough to enumerate. A 2021 paper on securing electronic voting works RSA through with p = 3 and q = 11, and its arithmetic turns out to be flawless. Running the whole key through the [[number-theory-toolkit]] — all 33 messages, encrypted and decrypted — shows something the example cannot show on one message: **nine of the 33 come out of the encryption unchanged**, and twelve of them hand an attacker the factorisation of the modulus in a single step. Neither is a mistake by the authors; both are properties of toy moduli that vanish at real sizes, and knowing how fast they vanish is the useful part. For the classical ciphers behind the same ideas see [[cipher-teacher]], and for counting the size of a key space, [[combinatorics-calculator]].

## The paper in brief

The paper proposes RSA for protecting ballots in an electronic voting system, and sets the method out with the smallest example that works. Its steps, as printed: pick p = 3 and q = 11; the modulus is n = 33; the totient is (p − 1)(q − 1) = 20; choose a public exponent e = 3, which is allowed because gcd(3, 20) = 1; find the private exponent d = 7 from Bézout's identity 1 = (−1) × 20 + 7 × 3. Encrypting the message 9 gives 9³ = 729, and 729 mod 33 = 3. Decrypting gives 3⁷ = 2187, and 2187 mod 33 = 9, the original message.

It also states that primes of more than 512 bits are "numbers greater than 10¹⁵⁴", which is where the security is supposed to come from.

## Checked with the tools

The [[number-theory-toolkit]] works in exact whole numbers of any length (BigInt), so none of this involves rounding. Its **Modular** mode does aᵉ mod m, the inverse of a, the order of a and the congruence a·x ≡ b (mod m); its **Primes and factors** mode factorises n and gives Euler's φ.

Every arithmetic step in the paper is right:

| Paper says | Tool gives | |
| --- | --- | --- |
| n = 3 × 11 = 33 | 33, and factorising 33 returns 3 × 11 | ✓ |
| totient 20 | φ(33) = 20 | ✓ |
| d = 7 | the inverse of 3 mod 20 is 7, and it is the only one | ✓ |
| 9³ mod 33 = 3 | 3 | ✓ |
| 3⁷ mod 33 = 9 | 9 | ✓ |
| "more than 512 bits … greater than 10¹⁵⁴" | 2⁵¹² = 1.34 × 10¹⁵⁴, a 155-digit number | ✓ |

Decryption also works for **all 33** messages, not just the one shown: zero failures. That is worth saying because it is not obvious — 12 of the messages share a factor with 33, which the textbook proof of RSA usually sets aside, and they still come back correctly, because e·d = 21 is 1 more than a multiple of λ(n) = lcm(2, 10) = 10 as well as of φ(n) = 20.

### Nine messages are not encrypted at all

<!-- fig:map -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The ciphertext of every one of the 33 possible messages under the paper’s key. Nine of them land on the dashed diagonal, meaning the ciphertext equals the message and the encryption has done nothing." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Every message under the paper’s own key (n = 33, e = 3)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Every message under the paper’s own key (n = 33, e = 3)</text><line x1="58" x2="546" y1="255.8" y2="255.8" style="stroke:var(--line)"/><text x="52" y="259.8" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="193.4" y2="193.4" style="stroke:var(--line)"/><text x="52" y="197.4" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="131.1" y2="131.1" style="stroke:var(--line)"/><text x="52" y="135.1" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="68.7" y2="68.7" style="stroke:var(--line)"/><text x="52" y="72.7" text-anchor="end" style="fill:var(--muted)">30</text><line x1="65.4" x2="65.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="65.4" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="124.5" x2="124.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="124.5" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="183.7" x2="183.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="183.7" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="242.8" x2="242.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="242.8" y="279" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="361.2" x2="361.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="361.2" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="420.3" x2="420.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="420.3" y="279" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="479.5" x2="479.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="479.5" y="279" text-anchor="middle" style="fill:var(--muted)">28</text><line x1="538.6" x2="538.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="538.6" y="279" text-anchor="middle" style="fill:var(--muted)">32</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Message x</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Ciphertext x³ mod 33</text><circle cx="65.4" cy="255.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="80.2" cy="249.5" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="95" cy="205.9" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="109.8" cy="87.4" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="124.5" cy="62.5" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="139.3" cy="93.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="154.1" cy="143.5" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="168.9" cy="174.7" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="183.7" cy="149.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="198.5" cy="237.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="213.3" cy="193.4" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="228.1" cy="187.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="242.8" cy="180.9" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="257.6" cy="137.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="272.4" cy="224.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="287.2" cy="199.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="230.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="316.8" cy="74.9" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="331.6" cy="106.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="346.4" cy="81.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="361.2" cy="168.5" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="375.9" cy="124.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="390.7" cy="118.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="405.5" cy="112.4" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="420.3" cy="68.7" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="435.1" cy="156" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="449.9" cy="131.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="162.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="479.5" cy="212.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="494.2" cy="243.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="509" cy="218.4" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="523.8" cy="99.9" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="538.6" cy="56.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="65.4" cy="255.8" r="6.5" style="fill:var(--c-blog);opacity:1"/><circle cx="80.2" cy="249.5" r="6.5" style="fill:var(--c-blog);opacity:1"/><circle cx="213.3" cy="193.4" r="6.5" style="fill:var(--c-blog);opacity:1"/><circle cx="228.1" cy="187.2" r="6.5" style="fill:var(--c-blog);opacity:1"/><circle cx="242.8" cy="180.9" r="6.5" style="fill:var(--c-blog);opacity:1"/><circle cx="375.9" cy="124.8" r="6.5" style="fill:var(--c-blog);opacity:1"/><circle cx="390.7" cy="118.6" r="6.5" style="fill:var(--c-blog);opacity:1"/><circle cx="405.5" cy="112.4" r="6.5" style="fill:var(--c-blog);opacity:1"/><circle cx="538.6" cy="56.2" r="6.5" style="fill:var(--c-blog);opacity:1"/><path d="M65.4 255.8L538.6 56.2" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:3 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Encrypted</text><circle cx="153.8" cy="36" r="4" style="fill:var(--c-blog)"/><text x="164.8" y="40" style="fill:var(--muted)">Unchanged (x³ ≡ x)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The ciphertext of all 33 possible messages under the paper’s own key. The nine larger points sit on the dashed diagonal: for those messages the ciphertext is the message. The map is still one-to-one, so decryption works — there is just nothing to decrypt for a quarter of the inputs.</figcaption></figure>
<!-- /fig:map -->

Encrypting every possible message in turn gives a one-to-one map, as it must — but **nine of the 33 messages map to themselves**: 0, 1, 10, 11, 12, 21, 22, 23 and 32. For those, the ciphertext *is* the plaintext. That is **27.3 % of the whole message space**.

The count is not an accident of this key. The number of messages an RSA key leaves unchanged is

**(1 + gcd(e − 1, p − 1)) × (1 + gcd(e − 1, q − 1))**,

which here is (1 + gcd(2, 2)) × (1 + gcd(2, 10)) = 3 × 3 = **9**, exactly the nine the enumeration found. Since p and q are odd and e is odd, each gcd is at least 2, so **every** RSA key leaves at least nine messages unencrypted. That is the whole point: nine is a floor, not a fraction, so it is a quarter of the traffic when n = 33 and nothing at all when n has 617 digits.

### Twelve messages give away the factorisation, and the example uses one

The message the paper chooses to encrypt is 9, and gcd(9, 33) = 3. So does its ciphertext: gcd(3, 33) = 3. Either number tells an attacker that 3 divides the modulus, which is the entire secret. Twelve of the 32 non-zero messages (37.5 %) share a factor with 33, because 1 − φ(n)/n = 1/3 + 1/11 − 1/33.

The toolkit shows this directly: ask it for the inverse of 9 modulo 33 and it answers "**9 has no inverse mod 33**", which is the same fact in the form a cryptographic library would hit it.

### How fast both problems disappear

<!-- fig:scale -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The share of messages that encryption leaves unchanged, and the share that share a factor with the modulus, against the size of the modulus. Both are large fractions for a 6-bit modulus and vanish for a real one, because the count of unchanged messages stays at nine however big n gets." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Why a toy modulus is not a small version of the real thing</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Why a toy modulus is not a small version of the real thing</text><line x1="58" x2="546" y1="55.2" y2="55.2" style="stroke:var(--line)"/><text x="52" y="59.2" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="81" y2="81" style="stroke:var(--line)"/><text x="52" y="85" text-anchor="end" style="fill:var(--muted)">1e-10</text><line x1="58" x2="546" y1="106.9" y2="106.9" style="stroke:var(--line)"/><text x="52" y="110.9" text-anchor="end" style="fill:var(--muted)">1e-20</text><line x1="58" x2="546" y1="132.7" y2="132.7" style="stroke:var(--line)"/><text x="52" y="136.7" text-anchor="end" style="fill:var(--muted)">1e-30</text><line x1="58" x2="546" y1="158.6" y2="158.6" style="stroke:var(--line)"/><text x="52" y="162.6" text-anchor="end" style="fill:var(--muted)">1e-40</text><line x1="58" x2="546" y1="184.4" y2="184.4" style="stroke:var(--line)"/><text x="52" y="188.4" text-anchor="end" style="fill:var(--muted)">1e-50</text><line x1="58" x2="546" y1="210.3" y2="210.3" style="stroke:var(--line)"/><text x="52" y="214.3" text-anchor="end" style="fill:var(--muted)">1e-60</text><line x1="58" x2="546" y1="236.1" y2="236.1" style="stroke:var(--line)"/><text x="52" y="240.1" text-anchor="end" style="fill:var(--muted)">1e-70</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">1e-80</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="151.8" x2="151.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="151.8" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="245.7" x2="245.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="245.7" y="279" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="339.5" x2="339.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="339.5" y="279" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="433.4" x2="433.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="433.4" y="279" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="527.2" x2="527.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="527.2" y="279" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Size of the modulus n (bits)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of all messages</text><line x1="63.6" x2="63.6" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="67.6" y="62" text-anchor="start" style="fill:var(--muted)">the paper’s n = 33</text><path d="M63.6 56.7L65.5 58.3L66.4 59.2L70.2 62.2L74 65.2L81.5 71.4L89 77.6L104 90.1L119 102.5L149 127.4L179.1 152.3L239.1 202.1L299.2 251.9L419.3 351.6L539.4 451.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M63.6 56.5L65.5 57.2L66.4 57.7L70.2 59.2L74 60.6L81.5 63.7L89 66.8L104 73.1L119 79.3L149 91.7L179.1 104.2L239.1 129.1L299.2 154L419.3 203.8L539.4 253.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="63.6" cy="56.6" r="5" style="fill:var(--ink);opacity:1"/><circle cx="63.6" cy="56.2" r="5" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Unchanged by encryption</text><line x1="249.6" x2="261.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="265.6" y="40" style="fill:var(--muted)">Share a factor with n</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The same two weaknesses as the modulus grows, with the paper’s n = 33 marked. The number of messages left unchanged is nine whatever the size of n, so its share falls as 9/n; the share of messages with a factor in common with n falls as about 1/p + 1/q. Both are a quarter to a third of the message space at 6 bits and nothing at all at 2048.</figcaption></figure>
<!-- /fig:scale -->

For prime pairs from 2 bits up to 256 bits each, the number of unchanged messages stays at nine while n grows, so their share falls as 9/n; the share of messages with a factor in common with n falls as roughly 1/p + 1/q. At the paper's 6-bit modulus they are 27 % and 39 %. At a 129-bit modulus they are 2.6 × 10⁻³⁸ and 4.7 × 10⁻¹⁰, and at the sizes used in practice they are far beyond anything that could be met by chance. A small modulus is therefore not a scale model of a real one: it fails in ways that have no analogue at full size, which is why a teaching example should say so.

### One admissible exponent does nothing whatever

The paper's own test for a usable public exponent is gcd(e, 20) = 1. Checking every exponent that passes it:

| e | d | Messages left unchanged |
| --- | --- | --- |
| 3 | 7 | 9 |
| 7 | 3 | 9 |
| 9 | 9 | 9 |
| **11** | **11** | **33 — all of them** |
| 13 | 17 | 9 |
| 17 | 13 | 9 |
| 19 | 19 | 9 |

e = 11 satisfies gcd(11, 20) = 1, so the paper's rule admits it, and x¹¹ ≡ x (mod 33) for every x: encryption is the identity map and the ciphertext equals the plaintext for all 33 messages. The reason is that the right modulus for the exponents is **λ(n) = lcm(p − 1, q − 1) = 10**, not φ(n) = 20, and 11 ≡ 1 (mod 10). Any e that is 1 more than a multiple of λ(n) is a do-nothing key, and testing against φ(n) alone does not catch it. With a realistic modulus this is a vanishing risk; in a worked example with a printed rule, it is one line of extra advice worth giving.

## How we made the graphs

The script is `scripts/blog-figures/rsa-example-modulus-33-leaves-nine-messages-unencrypted.mjs`, and every number above comes from running it.

- `modPow`, `modInv`, `gcd`, `lcm`, `factorise`, `factorText`, `phi` and `nextPrime` from `src/lib/sci/numtheory.ts` are the maths behind the [[number-theory-toolkit]]'s **Modular**, **GCD and LCM** and **Primes and factors** modes. The encryption map in Figure 1 is 33 calls to the same `modPow` the tool's page calls.
- The prime pairs in Figure 2 come from the tool's own `nextPrime`, starting from 2ᵏ for k = 2 … 256, so the moduli are real primes, not round numbers.
- Inputs from the paper: p, q, n, the totient, e, d, the message 9 and its ciphertext 3. Everything else is computed.
- The formula for the number of unchanged messages is a standard result (Blakley and Borosh, 1979), used here as a prediction and confirmed against the enumeration, not assumed.
- Nothing is simulated or fitted; every value is exact integer arithmetic.

## How we test the maths

`tests/sci-tools/number-theory-toolkit.mjs` pins this tool against published values: known Carmichael numbers must pass Fermat and fail a strong test, Mersenne exponents must come out prime, the factorisations of large semiprimes must multiply back, and the continued fractions of √61 and π must match their classical expansions.

New with this article, in the same file:

- the paper's key is self-consistent — `modInv(3, 20)` is 7, `modPow(9, 3, 33)` is 3 and `modPow(3, 7, 33)` is 9;
- enumerating all 33 messages gives exactly **nine** unchanged ones (0, 1, 10, 11, 12, 21, 22, 23, 32), matching (1 + gcd(e−1, p−1))(1 + gcd(e−1, q−1)) = 9, with zero decryption failures;
- e = 11 leaves all 33 messages unchanged, which is the λ(n) = 10 trap.

`node tests/sci.mjs` runs these on every change.

## Check it yourself

1. Open the [[number-theory-toolkit|number theory toolkit]] and press **Modular**.
2. Type **a** = 9, **Power e** = 3, **Modulus m** = 33. The answer reads 9³ ≡ 3 (mod 33) — the paper's ciphertext.
3. Change **a** to 3 and **Power e** to 7: 3⁷ ≡ 9 (mod 33), the message back again.
4. Now set **a** = 3, **Power e** = 1, **Modulus m** = 20 and read the inverse: **3⁻¹ ≡ 7 (mod 20)**, which is the paper's private exponent, and the only one.
5. Go back to **a** = 9, **Modulus m** = 33 and look at the inverse line: **9 has no inverse mod 33**. That is the factor 3 showing through the message the example chose.
6. Try **a** = 10, **Power e** = 3, **Modulus m** = 33: the answer is 10. Then 11, 12, 21, 22, 23 and 32 — each is its own ciphertext.
7. Press **Primes and factors** and enter 33: the factors are 3 × 11 and φ(33) = 20. Enter 2^512 to see that a 512-bit number has 155 digits, so the paper's 10¹⁵⁴ is the right size — and that two such primes make a 1024-bit modulus of 309 digits.

## What researchers can use it for

- **Audit a worked cryptography example before reusing it in teaching.** Enumerating a small modulus takes seconds with [[number-theory-toolkit]] and catches unchanged messages, do-nothing exponents and plaintexts that share a factor with n.
- **Test exponents against λ(n), not φ(n).** The order of the group is lcm(p − 1, q − 1); the tool's **Modular** mode gives the order of a directly.
- **Say how a toy example differs from the real thing.** The 9/n and 1/p + 1/q laws above give a one-line, quantitative statement for any teaching modulus.
- **Check a key-space claim.** "2¹²⁸ possibilities" and "all 8-character passwords" are counting questions; [[combinatorics-calculator]] does them exactly, in whole numbers.
- **Build the Chinese remainder step of RSA-CRT decryption** and check it against the direct exponentiation, both of which the toolkit does exactly.

## The fine print

The paper is open access under CC BY 4.0; its licence line was read on the publisher's own page. The example's values (p, q, n, the totient, e, d, the message and the ciphertext) and the 10¹⁵⁴ sentence are facts taken from its text; every other number here is our own exact computation. Nothing above is a correction to the paper's arithmetic, which is right in every step, and the paper does not claim that n = 33 is secure. The unchanged-message count and the gcd leak are properties of small moduli, stated here because worked examples get copied into teaching material where the caveat is often lost. This is general education about a public algorithm and not advice on securing a real election system; key sizes and parameter choices for live systems should follow current national guidance. The paper also writes the encryption step with d in one section and with e in another, which is a typographical inconsistency rather than a mathematical one.
