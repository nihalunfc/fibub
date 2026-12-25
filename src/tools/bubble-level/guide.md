---
name: Bubble level
num: 3701
shelf: everyday
code: T1571
section: screen-sensors
title: "Bubble level: bubble level app online for your phone"
summary: "Turn your phone into a spirit level. Flat mode shows a bubble in a circle, edge mode shows one angle along the edge, in degrees, percent slope or mm per metre. Nothing is recorded."
status: live
ads: false
order: 3701
icon: sliders
works: offline
updated: 2026-12-08
related: [phone-clinometer, g-force-meter, stair-calculator]
sources:
  - "Orientation angles: W3C Device Orientation Event Specification (alpha, beta and gamma as Z-X'-Y'' rotations), checked 2026-12-07. Slope: percent = tan(angle) x 100 and mm per metre = tan(angle) x 1000. Phone motion sensors are typically good to about 0.5 to 1 degree; calibrate on a surface you trust."
flow:
  - { icon: phone, label: "Start" }
  - { icon: target, label: "Zero it" }
  - { icon: check, label: "Read" }
---

## What it does

This tool turns a phone or tablet into a bubble level (spirit level). It reads the motion sensor in your phone and moves a bubble the way a real one would. In **flat mode** you lay the phone on its back on a shelf, a table or a washing machine and watch the bubble in the circle, with the tilt shown in two directions and as one total. In **edge mode** you stand the phone on its long edge, like a builder's level against a picture frame or a pipe, and read a single angle.

You can show the reading in degrees, as a percent slope (rise per 100 units along the ground), or as millimetres per metre, which is handy for drains and shelves. When the surface is within half a degree of level the bubble turns green and the phone beeps once. Nothing is recorded or sent. This tool needs a phone or tablet; on a computer it only shows a message. Related tools are [[phone-clinometer]] for angles of rock and slopes, [[g-force-meter]] for the same sensors measuring acceleration, and [[stair-calculator]] for planning a rise and run.

## How to use it

1. Open the page on your phone and press **Start the level**. On iPhone, allow motion access when asked.
2. Choose Flat or Edge, and put the phone on the surface.
3. Read the bubble and the number. Press **Hold reading** to freeze it while you pick the phone up.
4. For a more exact result, press **Set zero on this surface** (see below).

## What each setting does

- **Flat (on its back)**: the bubble moves toward the lower side. Left-right and front-back angles are shown with the total tilt.
- **Edge (on its side)**: one angle along the long edge. Positive means the top end is higher.
- **Set zero on this surface**: treats the current tilt as level. Do this on a surface you trust is level, then the phone's own small error is removed. Clear zero goes back to the sensor's own zero.
- **Hold reading**: freezes the numbers until you press again.
- **Show as**: degrees, percent slope or millimetres per metre.
- **Beep when level**: one short beep when the tilt drops to 0.5 degrees or less.

## Worked example

A shelf is 1 metre long and its right end is 10 mm higher than the left. Stand the phone on its edge along it: the reading is 0.6 degrees, which is 1.0% or 10 mm per metre. A 10% ramp slope is 5.7 degrees.

## FAQs

**How accurate is it?** Phone sensors are usually good to about half a degree to one degree. Setting zero on a known flat surface, then turning the phone round and checking, takes out most of the error. Use a proper level for anything structural.

**Why does it say it needs a phone?** Computers do not have a tilt sensor, so there is nothing to read.

**Why do I have to tap Start on an iPhone?** Safari only gives motion data after you give permission with a tap. Allow it when asked.

**Does it work with a phone case on?** Yes, but a thick case can sit unevenly. Put the bare phone on the surface for the best result.
