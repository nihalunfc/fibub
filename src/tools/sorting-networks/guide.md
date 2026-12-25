---
name: Sorting networks
num: 4350
shelf: science
code: T2050
section: computer-science
title: "Sorting network visualiser: comparators, Batcher, bitonic and the 0-1 test"
summary: "Draw sorting networks as wires and rungs, run numbers through layer by layer, count size and depth, and break one to see the 0-1 test find the input it fails on."
status: live
ads: false
order: 4350
icon: sliders
works: offline
updated: 2026-12-08
related: [algorithm-visualiser, big-o-plotter, graph-algorithms, bloom-filters, combinatorics-calculator]
sources:
  - "Sorting networks, the 0-1 principle, odd-even transposition, Batcher's odd-even merge sort and bitonic sort, and the table of smallest known networks: Knuth, D. E., The Art of Computer Programming, vol. 3, Sorting and Searching, 2nd ed. (1998), section 5.3.4."
  - "Batcher, K. E. (1968), Sorting networks and their applications, AFIPS Spring Joint Computer Conference, 307-314."
  - "Sizes of the best known networks (1, 3, 5, 9, 12, 16, 19, 25 comparators for 2 to 9 wires; 29, 35, 39, 45, 51, 56 and 60 for 10 to 16) are from Knuth's table and are shown in the chart. Only networks drawn here are re-checked."
  - "Checked in tests/eqviz2/sorting-networks.mjs: every family sorts every 0-1 input for 2 to 16 wires, the drawn best networks have Knuth's sizes (n = 4: 5 comparators, depth 3; n = 8: 19, depth 6), Batcher and bitonic sizes match their closed forms (63 and 80 for 16 wires), and removing any one comparator from the 8-wire network is caught. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick one" }
  - { icon: chart, label: "Run numbers" }
  - { icon: curve, label: "Edit rungs" }
  - { icon: check, label: "0-1 test" }
---
## What it does

A **sorting network** is a sorting method with no decisions in it. You have n wires, each carrying a number. A **comparator** joins two wires and puts the smaller number on the upper wire and the larger on the lower one. The list of comparators is fixed in advance, whatever the numbers are, so the network is just a picture of rungs on wires. If every list of n numbers comes out in order, it is a sorting network. Because nothing depends on the data, all the comparators in a column can run at the same time, which is why networks are used in chips, graphics cards and in the base cases of fast sorting libraries.

This tool draws bubble sort, insertion sort, odd-even transposition, Batcher's odd-even merge sort, bitonic sort and the smallest known networks for 2 to 9 wires. You can type your own numbers and play the network layer by layer, watching which rungs swap. It counts the **size** (number of comparators) and the **depth** (number of layers, which is the running time if each layer is done at once) and plots size against n. Its centrepiece is the **0-1 test**: a network sorts every list of numbers if and only if it sorts every list made only of 0s and 1s, so checking all 2<sup>n</sup> binary lists proves it. Tap a rung to delete it and the tool finds an input it now fails on. For the sorting methods behind these pictures see [[algorithm-visualiser]], for growth rates [[big-o-plotter]], and for another trade of exactness for memory [[bloom-filters]].

## How to use it

1. Pick a ready-made example, or choose a network and the number of wires (2 to 16).
2. Type n numbers, or press Random numbers, then Play or Step to move the numbers through one layer at a time. Orange rungs swapped, blue rungs did nothing.
3. Tap a rung to delete it, or tap two wires to add a rung at the end. Put the network back restores the original.
4. Read the 0-1 test. If it fails it shows one failing input; Run the failing input sends it through the network so you can see it come out wrong.
5. Use the chart to compare how size grows with n.

## What each setting does

- **Network**: which family to draw. Bubble and insertion use n(n-1)/2 rungs; odd-even transposition has depth n; Batcher and bitonic have depth (log n)(log n + 1)/2 for powers of two.
- **Wires**: n, from 2 to 16. Best known drawings exist here for 2 to 9; the chart includes Knuth's sizes up to 16.
- **Size and depth**: size is the work, depth is the delay when every layer runs in parallel.
- **Random lists sorted**: the share of 5,000 random shuffles that come out in order. A broken network can score high here and still be wrong.

## Worked example

Take the best 4-wire network: 5 comparators in 3 layers, (1,3)(2,4), then (1,2)(3,4), then (2,3) in wire numbers from the top. Feed it 4 3 2 1. The first layer gives 2 1 4 3, the second gives 1 2 3 4, and the last rung has nothing to do. Now delete the last rung. The 0-1 test checks all 16 binary inputs and finds 2 failures, for example 1010, which comes out as 0101. Larger example: Batcher's network for 16 wires has 63 comparators in 10 layers, while the best known has 60, and bitonic sort uses 80.

## FAQs

**Why not just use a normal sort?** Normal sorts decide what to compare next from the data. A network compares the same pairs every time, which is what hardware and parallel machines want.

**Can a broken network look fine?** Yes. Remove one rung from the best 8-wire network and about 86 of every 100 random lists still come out sorted. Only the 0-1 test, which looks at all binary inputs, is sure.

**Are the best networks proved smallest?** Sizes are the best known (Knuth). Smallest-possible has been proved only for small n, and this page does not claim more for larger n.
