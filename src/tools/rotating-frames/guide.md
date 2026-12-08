---
name: Rotating frames
num: 3987
shelf: science
code: T1687
section: applied-mathematics
title: "Rotating frames: Coriolis, centrifugal force, Foucault pendulum and cyclones (free)"
summary: "See the same motion from the room and from a turning frame: a ball on a turntable, a Foucault pendulum at any latitude, inertial circles in the ocean, and why storms turn opposite ways in the two hemispheres, with the numbers shown."
seoTitle: "Rotating frames: Coriolis effect and Foucault pendulum"
status: live
ads: false
order: 3987
icon: compass
works: offline
updated: 2026-12-08
related: [kepler-orbits, ocean-currents, cyclone-builder, pendulum-lab, projectile-drag, flight-time-calculator]
sources:
  - "The fictitious accelerations in a frame turning at Omega: Coriolis -2 Omega x v and centrifugal -Omega x (Omega x r) (Landau and Lifshitz, Mechanics, section 39; Goldstein, chapter 4)."
  - "Foucault pendulum: the plane turns at Omega sin(latitude), so 360 sin(latitude) degrees per sidereal day; the day used is 86,164.09 s (IERS). Foucault's first public demonstration was at the Pantheon in Paris in 1851."
  - "Inertial oscillations have f = 2 Omega sin(latitude), period 2 pi / f, radius v / f (Cushman-Roisin and Beckers, Introduction to Geophysical Fluid Dynamics)."
  - "Checked in tests/eqviz2/rotating-frames.mjs: the turntable acceleration equals Coriolis plus centrifugal, the closed formula for the pendulum matches a numerical integration, and the cyclone sense is mirrored between hemispheres."
flow:
  - { icon: pencil, label: "Pick" }
  - { icon: play, label: "Compare" }
  - { icon: compass, label: "Latitude" }
  - { icon: target, label: "Break it" }
---

## What it does

Some forces exist only because you are in a turning frame: the Coriolis effect and the centrifugal force. This tool shows the same motion from two views, the fixed room (or fixed stars) and the turning frame, so you can see where the "forces" come from. In the room a rolled ball just goes straight. On the turntable its path curves, and the curve is explained by a sideways Coriolis push and an outward centrifugal push that no one is applying.

Four views are included. The turntable lets you set the spin, the rolling speed and the aim. The Foucault pendulum shows the swing plane staying fixed in space while the floor turns beneath it, at 360 degrees times the sine of your latitude per day. Ocean circles show water set in motion running in a circle of radius v / f, with f = 2 x the Earth's rate x sin(latitude). Cyclones show why air spiralling into a low turns anticlockwise in the north and clockwise in the south. See [[kepler-orbits]] for another frame-change problem, and [[ocean-currents]] and [[cyclone-builder]] for the real flows.

## How to use it

1. Choose an example, or pick one of the four views with the buttons.
2. Set the numbers: turntable spin and speed, or a latitude (north positive, south negative), pendulum length and how many times faster the Earth turns for display.
3. Press Pause or drag the Time slider to look at one moment. Read the numbers underneath.
4. Use PNG for the pictures and Copy result for the numbers.

## What each setting does

- **Turntable spin**: how fast the turntable turns, in radians per second. Positive is anticlockwise, negative clockwise, and zero turns it off.
- **Rolling speed and aim**: how fast the ball is rolled and how far off the centre it is aimed.
- **Latitude**: where on Earth. It sets the Coriolis effect: zero at the equator, largest at the poles.
- **Earth made faster**: a real Foucault plane turns about 0.05 degrees per swing, too slow to see in a few swings, so you can speed up the Earth by a factor.

## Worked example

At Paris (latitude 48.85 degrees) the Foucault plane turns 360 x sin(48.85) = 271 degrees per sidereal day, which is 11.3 degrees an hour, and takes 31.8 hours to make a full turn, clockwise seen from above. At the North Pole it is 360 degrees a day (23.93 hours), at 30 degrees it is 180 degrees a day (47.9 hours), and at the equator it is zero. A 67 m pendulum swings once every 16.4 seconds, so in real life the plane turns only 0.05 degrees per swing. For a ball rolled at 1.5 m/s across a 1 m radius turntable spinning at 1 radian per second, the straight path takes 0.92 seconds and the ball reaches the rim 60 degrees from the thrower. A 0.5 m/s ocean current at 45 degrees runs in a circle of radius 4.85 km, one lap taking 16.9 hours.

## What it cannot do

The Earth is modelled in a local flat patch with a steady turning rate. It does not include the curvature of the Earth, friction, real weather maps or ocean boundaries. Foucault's pendulum is the ideal point-mass version with no air drag.

## FAQs

**Is the Coriolis force real?** It is real in the sense that you feel it in a turning frame, but it has no source; in a fixed frame the motion is a plain straight line.

**Does water really drain the other way in the southern hemisphere?** No. For a sink or a toilet the Coriolis effect is tiny compared with the shape of the basin. It only decides the spin of huge systems like storms and ocean gyres.

**Why no cyclones at the equator?** The Coriolis effect goes to zero there, so air flows straight into the low without turning, and storms hardly ever form within about 5 degrees.
