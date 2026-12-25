---
name: Stabilizer codes
num: 3608
shelf: science
code: T1384
section: quantum-mechanics
title: "Stabilizer codes simulator: surface code, Shor and Steane codes, decoders and threshold online"
summary: "Simulate quantum error correction in your browser: a stabilizer tableau for Clifford circuits, the repetition, Shor, Steane, five-qubit and rotated surface codes, matching and union-find decoders, and logical error rate against physical error rate."
status: live
ads: true
order: 3608
icon: sliders
works: offline
updated: 2026-12-07
related: [quantum-circuit, bloch-sphere, operator-algebra, spin-chains, error-correcting-codes]
sources:
  - "Tableau: Aaronson and Gottesman (2004), Improved simulation of stabilizer circuits, Phys. Rev. A 70, 052328. Codes: Shor (1995), Phys. Rev. A 52, R2493; Steane (1996), Phys. Rev. Lett. 77, 793; Laflamme, Miquel, Paz and Zurek (1996), Phys. Rev. Lett. 77, 198; Bombin and Martin-Delgado (2007) for the rotated surface code; Dennis, Kitaev, Landahl and Preskill (2002), J. Math. Phys. 43, 4452 for the surface code and its threshold."
  - "Decoders: Edmonds (1965) blossom algorithm as implemented by van Rantwijk (public domain); Delfosse and Nickerson (2021), Almost-linear time decoding algorithm for topological codes, Quantum 5, 595. Checked against numpy state vectors, exhaustive matching and exact formulas."
flow:
  - { icon: flask, label: "Pick code" }
  - { icon: sliders, label: "Set noise" }
  - { icon: play, label: "Decode" }
  - { icon: curve, label: "Threshold" }
---

## What it does

This tool does the basic jobs people open Stim and PyMatching for when they want to see quantum error correction work. It has three parts. First, a **stabilizer tableau simulator** (the Aaronson and Gottesman method) runs Clifford circuits of up to 40 qubits: it prints the stabilizer generators of the state and the statistics of measurements. Second, it holds five **codes**: the repetition code, the Shor 9-qubit code, the Steane 7-qubit code, the five-qubit code and the **rotated surface code** of distance 3 to 11. For each one you can add random errors, see which checks fire (the **syndrome**), decode, and see whether the stored quantum bit survived. Third, it runs a **Monte Carlo sweep** of logical error rate against physical error rate for several distances and finds where the curves cross, the **threshold**.

Noise can be bit flips, phase flips, depolarising noise (X, Y and Z equally likely), or a **phenomenological** model where the check measurements can also be wrong and the decoder works on several rounds. Three decoders are included: a lookup table for small codes, **union-find** and **minimum-weight perfect matching**. For the matching, the tool implements Edmonds' blossom algorithm exactly (no approximation); the distances between fired checks are shortest paths on the decoding graph. Build the circuits themselves in the [[quantum-circuit]] simulator, look at single qubits on the [[bloch-sphere]], or see the operators in [[operator-algebra]].

## How to use it

1. Pick an example or choose a code, its size, a noise model, an error rate p and a decoder. The default is a distance-5 surface code with bit-flip noise at 8 percent.
2. Press **Draw a new shot**. The picture shows the errors (orange X, blue Z, purple Y), the checks that fired and the qubits the decoder flipped. The line above it says whether the shot was corrected or ended in a logical error.
3. In the sweep box choose the distances and the range of p, then **Run the sweep**. It runs in the background with a Stop button. The plot has both axes logarithmic; the text above says where neighbouring distances cross.
4. In the circuit box write Clifford gates, one per line, and press **Run the circuit** to see the stabilizers and measurement counts. The syndrome-extraction button encodes the chosen small code on the tableau, adds an error you type, measures the checks with an ancilla, decodes and checks the logical bit.
5. Download the sweep data as CSV, the plot as SVG or PNG, or a report as an image, PDF or Word file.

## What each setting does

- **Distance d** of a code is the smallest number of qubit errors that can change the stored bit. A code with distance d always fixes up to (d-1)/2 errors.
- **Bit flips, phase flips, depolarising**: in the repetition code only bit flips matter. The surface code has X checks and Z checks, decoded separately (so a Y error counts as one of each).
- **Phenomenological**: the data qubits suffer errors in each of d rounds, each measurement is wrong with probability q = p times the factor you choose, and the last round reads the data qubits perfectly.
- **Decoder**: lookup picks the lightest error with the observed syndrome (small codes only); union-find grows clusters around fired checks and peels them (fast, slightly weaker); matching pairs fired checks to minimise the total length of the error chains (the best simple decoder).
- **Seed**: the same seed gives the same shots and curves.

## How it works

The tableau stores 2n+1 rows of X and Z bits and a sign for each; H, S and CNOT gates update the rows in O(n) time, and a measurement is either random or fixed by the state. Syndromes are the commutation of the error with each check. For the surface code, a bit-flip error flips the one or two Z checks that touch the qubit, so fired checks are the ends of error chains on a graph with a boundary. A decoder chooses chains matching the fired checks, and the shot fails when the real error and the chosen chains together cross the lattice and form a logical operator. In the phenomenological model, the graph has a time direction: a wrong measurement is an edge that joins the same check in two rounds.

## Worked example

For the repetition code with n = 5 qubits and bit flips at p = 0.1, majority voting fails when 3 or more qubits flip: the exact logical error rate is 0.00856, and 30 000 matching shots give 0.00823 within statistical error. For the surface code with bit flips and matching, the curves for d = 5 and d = 9 cross at p = 10.0 percent, close to the known threshold of about 10.3 percent. With noisy measurements the crossing of d = 5 and d = 7 is at about 2.9 percent. The test suite checks the tableau against numpy state vectors for random circuits, and every single-qubit error on every code against every decoder.

## Limits

This is not Stim: there is no detector error model from a circuit, no circuit-level noise (errors during the check circuits), no Pauli frame sampling at millions of shots per second, and no codes beyond those listed. The surface code threshold under circuit noise (about 1 percent) is lower than the values here. The sweep treats X and Z errors independently when decoding depolarising noise. The matching decoder does not weight edges by error probability and there is no correlated (Y) decoding. Large distances with noisy measurements and matching are slow in a browser.

## FAQs

**What is a logical error?** An error pattern that the checks cannot tell from nothing, which changes the stored quantum bit even after the decoder has done its best.

**Why do the curves cross?** Below the threshold, adding more qubits helps because the chance of enough errors to fool the decoder falls faster than the number of ways it can happen grows. Above it, errors win and bigger codes are worse.

**Why is the union-find threshold lower?** It does not find the globally cheapest matching, so it fails a little more often. In return it is almost linear in time.

**Does it work offline?** Yes. Everything runs in your browser and nothing is uploaded.
