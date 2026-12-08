---
name: Turing machines
num: 4392
shelf: science
code: T2092
section: computer-science
title: "Turing machines: run one on a tape, with busy beavers and the halting problem"
summary: "Type or load a Turing machine, watch its head, state and tape step by step, run the busy beavers up to 47 million steps, draw the space-time diagram and see why no program can decide whether every machine halts."
seoTitle: "Turing machine simulator with busy beavers"
status: live
ads: false
order: 4392
icon: sliders
works: offline
updated: 2026-12-08
related: [computing-functions, cellular-automata, lz-compression, regex-fsm-visualiser, collatz-dynamics]
sources:
  - "A. M. Turing, On computable numbers, with an application to the Entscheidungsproblem, Proceedings of the London Mathematical Society 42 (1936), 230-265: the machine and the halting argument."
  - "T. Rado, On non-computable functions, Bell System Technical Journal 41 (1962), 877-884: the busy beaver function. S. Lin and T. Rado, Computer studies of Turing machine problems, Journal of the ACM 12 (1965), 196-212. A. H. Brady, The determination of the value of Rado's noncomputable function Sigma(k) for four-state Turing machines, Mathematics of Computation 40 (1983), 647-665."
  - "H. Marxen and J. Buntrock, Attacking the busy beaver 5, Bulletin of the EATCS 40 (1990), 247-251: the 5-state machine with 47,176,870 steps and 4,098 ones. The bbchallenge collaboration announced in 2024 that it had proved these are the maximum for 5 states, with the proof checked in the Coq system (bbchallenge.org)."
  - "Steps count every transition, including the one that enters the halt state. The loop detector is sound but not complete: it reports a loop only when it has proved one (an exact repeat of state, head and tape, or a pattern that repeats shifted over blank tape). Machines that run forever in other ways are stopped by the step limit."
flow:
  - { icon: pencil, label: "Write rules" }
  - { icon: play, label: "Run it" }
  - { icon: curve, label: "See history" }
  - { icon: check, label: "Halts?" }
---

## What it does

A Turing machine is the simplest model of a computer: a tape of cells, a head that reads and writes one cell at a time, and a short table of rules. Each rule says: if I am in this state and read this symbol, write that symbol, move left or right, and go to this state. Despite this, anything a computer can compute can be computed by some Turing machine.

Pick a ready-made machine or type your own rules, give it a starting tape, and press **Step** or **Run** to watch the head move and the state change, or **Run fast** to run up to a step limit and see the result. Ready-made machines add and copy numbers written in 1s, increment a binary number and check palindromes. The busy beavers are the champions: the halting machines with a given number of states that run longest or leave the most 1s. The 5-state champion needs 47,176,870 steps and the page runs it in a second or two. The space-time diagram draws the tape at evenly spaced moments, and the last card explains the halting problem. For other tiny machines that compute see [[cellular-automata]], for functions built from simple rules see [[computing-functions]], and for the steps of a famous never-ending conjecture see [[collatz-dynamics]].

## How to use it

1. Choose a ready-made machine, or type rules in the box, one per line: `state read write move next`, for example `A _ 1 R B`. Write `_` for a blank, `L`, `R` or `S` (stay) for the move, and name a state `halt`, `accept`, `reject` or `H` to stop.
2. Type the starting tape. The head starts on its first symbol.
3. Press **Load machine**. A mistake is explained with its line number.
4. **Step** does one rule. **Run** plays on at the chosen speed. **Run fast to the limit** does millions of steps a second and stops at the halt, a loop or the step limit.
5. Draw the space-time diagram to see the whole history.

## What each setting does

- **`*` as a symbol**: matches any symbol with no rule of its own for that state; writing `*` leaves the cell as it was.
- **Look for loops**: after each step the page checks for a proven repeat. Turn it off to run a looping machine to the limit.
- **Step limit**: the most steps a fast run will take. A machine that reaches it has not halted yet, which does not mean it never will.
- **Speed**: steps per second for the animated run.

## Worked example

Unary addition: the tape `111+11` is 3 + 2. The machine runs right over the 1s, turns the + into a 1, runs to the end and erases the last 1. It halts after 8 steps with `11111` on the tape. The 2-state busy beaver halts after 6 steps with four 1s; the 3-state champions are 21 steps (leaving five 1s) and, from a different machine, six 1s; the 4-state champion takes 107 steps for 13 ones; the 5-state champion takes 47,176,870 steps for 4,098 ones, and its diagram shows a tape of about 12,000 cells filled with a long-lived, slowly changing pattern.

## What goes wrong

- **A machine that never halts.** `s _ 1 R s` writes a 1 and moves right forever; the detector sees the same pattern repeating one cell further along and says so. A machine that bounces between two cells is an exact cycle. A binary counter that never stops is not flagged: its tape keeps changing, so only the step limit ends the run.
- **No general loop detector exists.** The halting problem (Turing, 1936) shows that no program can say, for every machine and input, whether it halts. The last card shows the diagonal argument: any claimed table of verdicts is beaten by the machine that does the opposite on the diagonal.
- **A missing rule halts a machine by accident.** If no rule matches the current state and symbol, the machine stops without reaching a halt state. The page flags it as stuck.
- **The busy beaver function cannot be computed.** It grows faster than every computable function, which is why the 6-state value is out of reach; the page cannot show it.

This page runs one-tape, one-head machines with a two-way infinite tape, single-character symbols and deterministic rules. It does not do multi-tape or non-deterministic machines.

## FAQs

**Why is it called busy beaver?** Tibor Rado's 1962 name for the machine that is busiest: most 1s or most steps before it stops.

**Why do 3-state machines have two records?** The machine that runs longest (21 steps) is not the one that leaves the most 1s (6). For 1, 2, 4 and 5 states one machine holds both.

**Does anything leave my device?** No. Machines and tapes stay in the page.
