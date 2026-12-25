---
name: Circle maps
num: 4110
shelf: science
code: T1810
section: applied-mathematics
title: "Circle map: Arnold tongues, rotation number and the devil's staircase (free)"
seoTitle: "Circle map and Arnold tongues explorer, free online"
summary: "Explore the standard circle map: rotation number, mode locking, Arnold tongues in the (Ω, K) plane, the devil's staircase at K = 1, Lyapunov exponent, and what breaks when K goes above 1."
status: live
ads: false
order: 4110
icon: sliders
works: offline
updated: 2026-12-08
related: [chaos-explorer, kuramoto-model, coupled-oscillators, lyapunov-fractal, continued-fractions, symplectic-maps]
sources:
  - "Arnold, V. I. (1961), Small denominators I: on the mapping of a circle into itself, Izv. Akad. Nauk SSSR Ser. Mat. 25: the circle map and the tongues of rational rotation number."
  - "Jensen, M. H., Bak, P. and Bohr, T. (1983), Complete devil's staircase, fractal dimension and universality of mode-locking structure in the circle map, Physical Review Letters 50, 1637: K = 1, the golden-mean point Omega = 0.6066606... and the staircase whose gaps have dimension about 0.87."
  - "Strogatz, S. H., Nonlinear Dynamics and Chaos (2nd ed., Westview, 2015), chapter 8 and 'Circle maps': rotation number, locking and tongues. Glass, L. and Mackey, M. C. (1988), From Clocks to Chaos, Princeton: phase locking of heart rhythms. This page is a toy model, not medical advice."
  - "Checked in tests/eqviz2/circle-maps.mjs: rho = Omega at K = 0, the 0/1 tongue width K/pi exactly, symmetry rho(1 - Omega) = 1 - rho(Omega), the golden-mean rotation number at K = 1, tongue widths growing like K^q, Farey order, two attractors above K = 1 (rotation numbers 1/3 and 1/4 at Omega = 0.34, K = 1.5), and a positive Lyapunov exponent at K = 4."
flow:
  - { icon: sliders, label: "Set Ω and K" }
  - { icon: curve, label: "See orbit" }
  - { icon: pointer, label: "Tap tongues" }
  - { icon: check, label: "Read lock" }
---
## What it does

Take a point on a circle (an angle θ from 0 to 1 turns) and move it by a fixed amount Ω each step, plus a wobble that depends on where it is: θ → θ + Ω − (K/2π) sin 2πθ, counting angles modulo 1. This is the **standard circle map**. It models anything that cycles and is nudged by a periodic push: a heart cell and a pacemaker, a pendulum clock and its neighbour, a firefly and a flash, a spinning body and a tide. Ω is how far it would go without the push; K is how hard the push is.

The **rotation number** ρ is the average number of turns per step. With K = 0 it is just Ω. With K > 0 the system locks on: for a whole range of Ω the rotation number stays exactly equal to a fraction p/q, so the cycle repeats every q steps. In the (Ω, K) plane these locked ranges are the wedges called **Arnold tongues**, widening as K grows. At K = 1 the tongues cover almost the whole line: the **devil's staircase**. Above K = 1 the map is no longer one-to-one and things go wrong. To compare with other maps use [[chaos-explorer]], for phase locking of many oscillators see [[kuramoto-model]], and for the ratios that decide which tongue is widest see [[continued-fractions]].

## How to use it

1. Choose an example, or type Ω and K and watch the readout: locked ratio or quasi-periodic, the Lyapunov exponent and the type of motion.
2. The left picture is the map as a curve with the cobweb of the orbit; the right one shows the points on the circle. Use "Play the steps" and "Skip the first 100 steps" to see the long-term behaviour.
3. Tap the Arnold tongue picture to move your point to Ω and K there. Switch the colouring between locked ratio, rotation number and Lyapunov exponent.
4. Slide K for the staircase and see how much of Ω is locked. The last card shows how tongue widths grow with K.

## What each setting does

- **Ω**: the plain step. Only its fractional part matters.
- **K**: the strength of the coupling. 0 is none, 1 is critical, above 1 is the not-invertible (broken) region.
- **Start angle**: where the orbit starts. It does not matter below K = 1, and it does matter above.
- **Colour by**: locked ratio p/q (colour = q), rotation number, or Lyapunov exponent (blue negative = order, orange positive = chaos).

## Worked example

Take Ω = 0.48 and K = 0.9. Without coupling you would drift past 1/2, but the coupling pulls the orbit into a repeating pair of points: ρ = 1/2 exactly. This holds for all Ω from about 0.4697 to 0.5303 at K = 0.9, a tongue 0.0606 wide. The tongue for ρ = 0 has width exactly K/π, so 0.286 at K = 0.9. At K = 1 and Ω = 0.6066606 the rotation number is the golden mean 0.6180340, the most irrational number and the last to be locked.

## What can go wrong

- **K above 1.** The slope 1 − K cos 2πθ goes negative, so two angles can go to the same place and the map cannot be undone. Tongues overlap, so one (Ω, K) can have two stable rhythms: at Ω = 0.34, K = 1.5 some starts give ρ = 1/3 and others 1/4. "The" rotation number no longer exists, and larger K brings chaos (positive Lyapunov exponent).
- **Narrow tongues.** Near the edge of a thin tongue the orbit takes hundreds of steps to lock, so a picture made with a finite number of steps misses the thinnest tongues. The picture uses 600 steps and counts "locked" when the orbit repeats to 4 decimals.

## FAQs

**What is the Farey order?** Fractions p/q with small q in order along the Ω axis. The widest tongues belong to the smallest denominators, and between two neighbouring tongues p/q and p'/q' sits the tongue (p+p')/(q+q').

**Why is the 0/1 tongue exactly K/π wide?** Locking at 0 means a fixed point: Ω = (K/2π) sin 2πθ, which has a solution only when |Ω| ≤ K/2π.

**Is this a model of a real heart?** No. It shows the kind of locking (such as 2:3 patterns) that more detailed cardiac models also show. It is not medical advice.
