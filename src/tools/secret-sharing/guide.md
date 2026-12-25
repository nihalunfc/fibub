---
name: Secret sharing
num: 4200
shelf: science
code: T1900
section: information-theory-and-cryptography
title: "Secret sharing: split a secret so any k of n shares rebuild it (Shamir)"
summary: "See Shamir's k-of-n secret sharing as curves and points, then split and rebuild a short text in your browser. Includes XOR splitting and two broken cases: real-number shares that leak and a reused polynomial."
seoTitle: "Secret sharing (Shamir k-of-n): split and rebuild a secret"
status: live
ads: false
order: 4200
icon: lock
works: offline
updated: 2026-12-08
related: [cipher-teacher, text-encryption, number-theory-toolkit, error-correcting-codes, polynomial-zeros, entropy-calculator]
sources:
  - "A. Shamir, How to share a secret, Communications of the ACM 22(11), 612-613 (1979). The scheme drawn here: the secret is the value at 0 of a random polynomial of degree k - 1 over a prime field, and share i is the point (i, f(i))."
  - "G. R. Blakley, Safeguarding cryptographic keys, Proceedings of the AFIPS National Computer Conference 48, 313-317 (1979): the independent geometric version, where the secret is a point and each share is a plane through it."
  - "The worked example (prime 1613, f(x) = 1234 + 166x + 94x^2) is the standard textbook one; the test files check every share and every rebuild."
flow:
  - { icon: sliders, label: "Choose k, n" }
  - { icon: curve, label: "See curve" }
  - { icon: lock, label: "Split text" }
  - { icon: check, label: "Rebuild" }
---

## What it does

A secret can be split into n shares so that any k of them rebuild it and any k − 1 of them tell you nothing at all. Shamir's 1979 trick is plain school geometry: two points fix a straight line, three points fix a parabola, and k points fix a curve of degree k − 1. Hide the secret as the height where the curve crosses the vertical axis, pick the other coefficients at random, and hand out n different points on the curve. With k points you can draw the one curve and read off the secret. With k − 1 points there is a whole family of curves, one for every possible secret, and nothing favours any of them.

The Picture tab draws exactly this, on real numbers so you can see the curves and on small finite fields (arithmetic mod 17, 257 or 1613) where the curve becomes a cloud of dots. Tap shares to hand them to a would-be reader and watch the curve snap into place at k shares or fan out into eight possible curves below that. The Split text tab does it for real on a typed message, byte by byte, and gives you share strings you can copy and rebuild from. XOR shows the simplest n-of-n split. The Broken tab shows two ways it goes wrong. This is a teaching tool, not audited cryptography: do not protect anything that matters with it. For a first look at the cryptography around it, try [[cipher-teacher]] and [[text-encryption]], and for the prime-field arithmetic [[number-theory-toolkit]].

## How to use it

1. Pick a ready-made example or choose the numbers: k shares needed, n shares made, a secret.
2. In Picture, tap the share buttons to give shares away. At k shares the rebuilt curve and the Lagrange working appear; below k you see possible curves.
3. In Split text, type a message, choose k and n, and press Split it. Copy any k shares into the Rebuild box (the first k are already there).
4. Try the Damage one share button: the text changes without any warning, because plain Shamir has no way to check a share.

## What each setting does

- **Numbers**: real numbers for the picture only; GF(p) means whole numbers mod a prime p, which is what real use needs.
- **k, n**: shares needed and shares made. A higher k is safer against thieves and harder if shares get lost.
- **Secret**: the number hidden at x = 0 (0 to p − 1 in a finite field).
- **Field for text**: GF(257) shares one byte at a time; GF(2^31 − 1) shares three bytes at a time, so shares are shorter.
- **XOR**: n − 1 random strings plus one that makes them all XOR to the secret; every share is needed.

## Worked example

Take the prime p = 1613, the secret 1234 and the polynomial f(x) = 1234 + 166x + 94x². The six shares are (1, 1494), (2, 329), (3, 965), (4, 176), (5, 1188), (6, 775). Take any three, say x = 2, 4, 5. The Lagrange weights at 0 are 10/3, −5 and 8/3, which mod 1613 are the whole numbers 541, 1608 and 1078, and 329·541 + 176·1608 + 1188·1078 mod 1613 is 1234. Two shares leave all 1613 values of the secret possible.

## When it breaks

- **Real numbers leak.** You cannot pick evenly from all real numbers, so a dealer must limit the coefficients (say to between −10 and 10). One share of a 2-of-3 scheme then confines a secret in a −100 to 100 range to a band 20 wide, ruling out 90% of the values. Finite fields have no such problem: every value is equally likely.
- **Reusing the polynomial.** If two secrets are shared with the same random coefficients, every person's two shares differ by exactly the difference of the secrets. One person alone learns that, and if either secret is ever known the other falls too.
- **Damaged or fake shares go unnoticed.** Plain Shamir gives wrong output, not an error. Real systems add checks (verifiable secret sharing).
- **Shares are not encrypted.** Whoever gets k shares gets the secret; keep them apart.

Blakley's version of the same idea uses geometry in higher dimensions: the secret is a point in k-dimensional space and each share is a plane through it; k planes meet in exactly that point, and fewer planes meet in a line or sheet that still contains it.

## FAQs

**Is this safe for real passwords?** No. It is for learning. Use an audited tool for anything that matters.

**Do the shares leave my device?** No. Everything is computed in your browser and works offline.

**Why does the text version use GF(257)?** 257 is the smallest prime above 255, so every byte is a valid number. Shares need a ninth bit, which is why they are three hex digits per byte.

**Can I get the secret with fewer than k shares?** Not if the shares were made over a finite field with random coefficients. That is the point of the scheme.

**Why a prime?** The arithmetic needs division (to find the curve through the points), and mod a prime every nonzero number has an inverse.
