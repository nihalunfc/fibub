---
name: Spinning bodies
num: 3945
shelf: science
code: T1646
section: applied-mathematics
title: "Spinning bodies: Euler's equations, the tennis racket flip and free precession (free)"
summary: "Spin a rigid body with moments of inertia you type, in no outside torque. See stable spin about the smallest and largest axis, the Dzhanibekov flip about the middle one, polhodes on the momentum sphere, and the conserved energy and angular momentum."
seoTitle: "Spinning bodies: Euler's equations and the tennis racket flip"
status: live
ads: false
order: 3945
icon: orbit
works: offline
updated: 2026-12-08
related: [pendulum-lab, kepler-orbits, ode-solver, dh-kinematics, four-d-viewer, numerical-methods]
sources:
  - "Euler's equations for a torque-free rigid body (Landau and Lifshitz, Mechanics, section 37; Goldstein, Classical Mechanics, chapter 5). The growth rate w sqrt((I2 - I1)(I3 - I2) / (I1 I3)) and the wobble frequency come from linearising them."
  - "Poinsot's construction (1834): the polhodes are the curves where the energy ellipsoid meets the momentum sphere. The tennis racket (intermediate axis) theorem is also known as the Dzhanibekov effect."
  - "Checked in tests/eqviz2/rigid-body-rotation.mjs: energy and angular momentum stay constant to 1e-9, the growth rate and wobble frequency match the formulas, and the symmetric top turns at (I3 - I1) / I1 times the spin."
flow:
  - { icon: pencil, label: "Set body" }
  - { icon: play, label: "Spin it" }
  - { icon: orbit, label: "Polhodes" }
  - { icon: target, label: "Break it" }
---

## What it does

When nothing pushes or twists a spinning object (a thrown book, a tumbling satellite, a tennis racket in the air), the way it spins is fixed by three numbers: how hard it is to turn about each of its three main axes. These are the principal moments of inertia. This tool takes your three numbers and your starting spin, solves Euler's equations for the motion, and draws what happens in three ways: the body tumbling in the room, the path of the angular momentum on a sphere as seen from the body (the polhodes), and the three components of the spin over time. The energy and the size of the angular momentum are shown too, and they should never change.

The main discovery is the intermediate axis theorem. A body spins steadily about its smallest and its largest axis, but spin it about the middle one and a tiny wobble grows exponentially, so the body flips over and over (the Dzhanibekov effect, easy to try with a tennis racket or a phone in a case). Hold two moments equal and you get a symmetric top that wobbles at a steady rate, the free precession of a frisbee or of the Earth. To see how such equations are solved step by step, read about [[ode-solver]]; for rotations in three dimensions see [[four-d-viewer]] and [[dh-kinematics]].

## How to use it

1. Choose an example, or type three moments of inertia and the starting spin about each axis.
2. Watch the body in the room, the red dot moving on the sphere, and the lines of the spin over time.
3. Turn and tilt the sphere with the two sliders. Blue curves circle the axis with the largest moment, green curves the axis with the smallest, and the orange curves are the border between them and meet at the middle axis.
4. Use Speed to run faster, Pause to stop, and PNG or CSV to save the picture or the numbers.

## What each setting does

- **I1, I2, I3**: the moments of inertia about the three axes. Any positive numbers will run, but a real body needs the largest to be at most the sum of the other two, and the page says so if not.
- **Spin about each axis**: where the body starts. Put nearly all the spin on one axis and a small wobble on the others to see stability.
- **Speed**: how fast time runs. One time unit is about a turn of the spin when the spin is 1 radian per unit.

## Worked example

Take moments 1, 2 and 3. Spinning mostly about the largest axis (3), a small wobble just oscillates at a steady frequency, sqrt((3 - 1)(3 - 2) / (1 x 2)) = 1 radian per unit time for a spin of 1. Spinning mostly about the middle axis, a wobble of 0.000001 grows by a factor e every 1 / 0.577 = 1.73 time units, because the growth rate is the spin times sqrt((2 - 1)(3 - 2) / (1 x 3)) = 0.577. After about 24 time units it has grown to full size and the body flips, and then does it again. For a symmetric disc with moments 1, 1 and 2 spinning at 1, the spin vector circles the axis at (2 - 1) / 1 x 1 = 1 radian per unit time. For the Earth the ratio is 1 / 305, so a rigid Earth would wobble every 305 days; the real wobble is about 433 days because the Earth is not rigid.

## What it cannot do

It models a rigid body with no torque and no air. It does not model spinning tops under gravity, friction, flexible bodies or sloshing fuel, all of which change what happens.

## FAQs

**Why does the middle axis flip?** It is a balance point like a pencil standing on its tip. The smallest and largest axes are valleys; the middle one is a ridge, so any push, however small, runs away from it.

**Is the flip a numerical error?** No. The same flip is in the exact solution (it uses elliptic functions). The energy and angular momentum stay constant to about 9 digits.

**Why does the perfect middle-axis spin never flip?** With exactly zero wobble the equations stay exactly at the balance point. Real bodies always have some wobble.
