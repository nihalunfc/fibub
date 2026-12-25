---
name: 3D rotations
num: 3980
shelf: science
code: T1680
section: geometry-and-topology
title: "3D rotations: Euler angles, rotation matrix, axis-angle and quaternion, gimbal lock and SLERP (free)"
summary: "See one 3D rotation as Euler angles in any of 12 orders, a matrix, axis and angle, and a quaternion, drag an object to turn it, and watch gimbal lock, order effects, SLERP and the belt trick."
seoTitle: "3D rotation converter: Euler, quaternion, matrix"
status: live
ads: false
order: 3980
icon: sliders
works: offline
updated: 2026-12-08
related: [matrix-transform,vector-lab-3d,quaternion-julia,four-d-viewer,equation-atlas, geometric-algebra]
sources:
  - "Formulas: rotation matrices about x, y and z; quaternion to matrix and back (Shepperd’s method); the quaternion q = (cos t/2, n sin t/2); all 12 Euler sequences, intrinsic or extrinsic (see Diebel 2006, Representing Attitude: Euler Angles, Unit Quaternions, and Rotation Vectors, Stanford)."
  - "SLERP: Shoemake, Animating Rotation with Quaternion Curves, SIGGRAPH 1985. The belt trick is drawn by moving a path of rotations in the unit quaternions; checked in tests/eqviz2/rotations-3d.mjs for continuity, plate orientation and the fact that the 720 degree belt retraces itself."
flow:
  - { icon: sliders, label: "Set angles" }
  - { icon: curve, label: "Drag it" }
  - { icon: target, label: "Gimbal lock" }
  - { icon: check, label: "Compare" }
---
## What it does

Every turn of an object in 3D, however complicated, is one single rotation about one axis. This tool shows that one rotation in four ways at once: as three Euler angles (in any of the twelve possible orders, about the object's own axes or the fixed world axes), as a 3 by 3 rotation matrix, as an axis and an angle, and as a unit quaternion. Drag the aeroplane on the screen to turn it and watch all four change together, or type a quaternion or an axis and angle of your own.

Four other views explain why rotations are tricky. Gimbal lock shows three rings carrying the three turns and what happens when two of them line up. "Order matters" does two turns in both orders. SLERP compares smooth interpolation of a quaternion with moving the Euler angles in a straight line. The belt trick shows why a 360 degree turn is not the same as no turn in the quaternion world, but 720 degrees is. Several examples are marked "Broken": gimbal lock, the long way round, and the wrong sign. To work with matrices in the plane see [[matrix-transform]], for 3D vectors [[vector-lab-3d]], and for quaternions in a fractal [[quaternion-julia]].

## How to use it

1. Choose an example or use the Rotate view and drag the object.
2. Open the Euler angles card, pick an order such as ZYX (yaw, pitch, roll) and move the three sliders.
3. Switch "Each turn is about" between the object's own axes (intrinsic) and the fixed axes (extrinsic) to see the same angles give a different result.
4. Read the quaternion, axis-angle and matrix under "The same rotation, four ways".
5. Try the other views: Gimbal lock, Order matters, SLERP and the Belt trick.

## What each setting does

- **Order of the three turns**: twelve sequences. Six use three different axes (such as XYZ, called Tait-Bryan) and six repeat the first axis (such as ZXZ, called proper Euler).
- **Intrinsic or extrinsic**: whether each turn is about the object's already turned axes or the original fixed ones. An intrinsic XYZ equals an extrinsic ZYX with the angles reversed.
- **Gimbal lock button**: sets the middle angle to 90 degrees (Tait-Bryan) or 0 (proper Euler) where the first and third axes line up.
- **SLERP checkboxes**: "short way" flips the sign of the end quaternion if needed, so SLERP takes the shorter of the two arcs. "End as -q" gives the same rotation with the other sign.
- **Plate angle (belt trick)**: how far the plate has turned, up to 720 degrees, then past it to flatten the belt.

## Worked example

Take a turn of 120 degrees about the axis (1, 1, 1). Its quaternion is (cos 60, sin 60 times 1/sqrt 3 for each axis) = (0.5, 0.5, 0.5, 0.5). It sends x to y, y to z and z to x. Now take 90 degrees about x and 90 degrees about y about the fixed axes. Doing x first then y gives a rotation of 120 degrees about (1, 1, -1)/sqrt 3, while y first then x gives 120 degrees about (1, 1, 1)/sqrt 3: the two orders end up 120 degrees apart. In Euler terms, the angles 40, 50, 60 degrees in XYZ order make a matrix whose first row is 0.3214, -0.5567, 0.7660, whereas the same three numbers in ZYX order give a first row of 0.4924, 0.1868, 0.8501.

## FAQs

**What is gimbal lock?** With three Euler angles, when the middle angle makes the first and third axes line up (90 degrees for XYZ), changing the first or the third angle turns the object about the same axis. The set of reachable turning directions drops from three to two, and many different angle triples give the same rotation. The angles jump, and an interpolation of angles breaks. Quaternions have no such lock.

**Why do q and -q give the same rotation?** A turn by angle t has half-angle t/2 in the quaternion, so t and t plus 360 degrees give opposite signs but the same turn. This is the double cover: the unit quaternions cover the rotations twice.

**What does the belt trick show?** Rotation by 360 degrees takes the quaternion to -1, not +1. Only after 720 degrees is the belt (the path of rotations) back to a form that can be shrunk to nothing. Electrons and other spin one-half particles behave like that.

**Why not just interpolate Euler angles?** Moving angles in a straight line does not give constant speed or the shortest path, and angles wrap (-170 and 170 degrees are only 20 degrees apart). SLERP moves at constant speed along the shortest arc.

**What can this tool not do?** It handles rotations only, not scaling, shear or reflection.
