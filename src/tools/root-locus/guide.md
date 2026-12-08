---
name: Root locus
num: 3327
shelf: science
code: T1304
section: control-and-robotics
title: "Root locus plotter: Bode, Nyquist, margins and Routh table online"
summary: "Type a transfer function and get its root locus with a gain slider, Routh table, Bode and Nyquist plots with gain and phase margins, and the closed-loop step response with rise time, overshoot and settling time."
status: live
ads: true
order: 3327
icon: sliders
works: offline
updated: 2026-12-08
related: [pid-simulator, pole-placement, filter-designer, circuit-simulator, ode-solver, equation-atlas]
sources:
  - "Method: Evans (1948), Graphical analysis of control systems, Trans. AIEE 67; Routh (1877) and Hurwitz (1895) stability criterion; Nyquist (1932), Regeneration theory, Bell System Technical Journal 11; Pade approximation of the delay. Textbook reference: Franklin, Powell and Emami-Naeini, Feedback Control of Dynamic Systems. Checked against scipy.signal and numpy.roots."
flow:
  - { icon: pencil, label: "Type G(s)" }
  - { icon: sliders, label: "Slide K" }
  - { icon: curve, label: "Read plots" }
  - { icon: check, label: "Margins" }
---

## What it does

Type the transfer function of a plant, G(s), and this tool does the everyday jobs people open the MATLAB Control Toolbox for: it draws the **root locus** (the paths the closed-loop poles take as the loop gain K grows from 0), shows the **Routh-Hurwitz table** and the range of K that keeps the loop stable, draws the **Bode** and **Nyquist** plots with the **gain and phase margins**, and simulates the **step and impulse response** of the closed loop with its rise time, overshoot, settling time and steady-state error. Everything runs in your browser and updates as you type or slide the gain.

The loop is K·G(s)·H(s): K is the gain you can change, G the plant (and any compensator you multiply into it) and H the feedback path, 1 by default. You can type G as polynomials (`s(s+1)(s+2)` or the coefficients `1 3 2 0`) or as zeros, poles and a gain (`-1±2j` adds the conjugate pair too), and add a time delay that is handled as a Pade fraction. For tuning a PID controller go to the [[pid-simulator]], to place poles by state feedback use [[pole-placement]], and to design a filter from a transfer function try the [[filter-designer]].

## How to use it

1. Pick an example, or type your own numerator and denominator. Powers are written `s^2`, products can be written side by side: `(s+1)(s+2)`.
2. Drag the **gain slider** (or type K). The squares on the plot are the closed-loop poles at that gain; the heading says whether the loop is stable. Tap or drag on the locus itself to choose the gain at that point, as `rlocfind` does.
3. Read the numbers under the plot: asymptotes and where they meet (the centroid), breakaway points, and the gain and frequency where the locus crosses the imaginary axis.
4. Scroll down for the Routh table at your K, the Bode plot with margins, the Nyquist plot with its encirclement count, and the response of the closed loop.
5. Download the figures as SVG, the data as CSV, or the whole analysis as an image, PDF or Word file.

## What each setting does

- **Polynomials / zeros, poles and gain**: two ways to type G(s). The coefficient form lists numbers from the highest power down.
- **Feedback H(s)**: a sensor or filter in the feedback path. Leave it at 1 for plain unity feedback.
- **Time delay and Pade order**: a delay e^(-sT) is not a polynomial fraction, so the locus, Routh table and time response use a Pade fraction of the chosen order (higher is more accurate for longer delays). Bode, Nyquist and the margins use the exact delay.
- **Gain K and slider top**: K is at least 0. The slider runs from 0 to the top gain (set automatically to where the branches have gone far past the poles); type your own top gain to zoom in on small K.
- **Nyquist view**: the whole curve, or a close-up around the critical point -1.
- **Step / impulse and end time**: the time response of the closed loop T = KG / (1 + KGH); the end time is chosen from the slowest pole unless you type one.

## How it works

For L(s) = K·N(s)/D(s) the closed-loop poles are the roots of D(s) + K·N(s) = 0. The locus is that equation solved for many K, with branches followed from one gain to the next and extra points added where a branch moves fast. **Breakaway points** are the real s where d/ds (D/N) = 0 that belong to the locus with K = -D/N positive. With n poles and m zeros there are n-m **asymptotes** at angles (2k+1)·180°/(n-m) meeting at the centroid (sum of poles minus sum of zeros)/(n-m). **Imaginary-axis crossings** are found as the gains where the number of right-half-plane roots changes, refined by bisection.

The **Routh table** is built row by row from the characteristic polynomial: each sign change in its first column is one root in the right half plane. A zero in the first column is replaced by a tiny number, and a row of zeros by the derivative of the auxiliary polynomial. **Margins**: the gain margin is 1/|L| where the phase is -180°, the phase margin is 180° plus the phase where |L| = 1. The **Nyquist** count uses the argument principle: Z = N + P, where N is the number of clockwise encirclements of -1, P the number of open-loop poles in the right half plane and Z the number of closed-loop poles there; poles at the origin are handled with the usual detour. The step response uses the exact discrete solution of the closed-loop state space, so it needs no step-size choices.

## Worked example

The default is G(s) = 1/(s(s+1)(s+2)) with unity feedback. Its three branches start at 0, -1 and -2 and go to infinity along asymptotes at 60°, 180° and 300° that meet at -1. Two branches break away from the real axis at s = -1 + 1/√3 = -0.4226, reached at K = 2/(3√3) = 0.3849. The locus crosses the imaginary axis at s = ±1.4142j when K = 6, which is also what the Routh table gives: the s^1 entry (6 - K)/3 changes sign there, so the loop is stable for 0 < K < 6.

At K = 1 the closed-loop poles are -2.3247 and -0.3376 ± 0.5623j. The gain margin is 6 (15.56 dB) at 1.4142 rad/s and the phase margin is 53.41° at 0.4457 rad/s. The Nyquist curve does not encircle -1 (N = 0, P = 0, so Z = 0). The unit-step response has a peak of 1.1446 (overshoot 14.46 %), a 10 to 90 % rise time of 2.67 s and a 2 % settling time near 12.4 s, with zero steady-state error because the loop has an integrator. Raise K to 10 and the Routh table shows two sign changes and Nyquist shows two clockwise encirclements: two unstable closed-loop poles. These numbers were checked against scipy.signal and numpy.roots.

## How the maths was checked

The test script compares roots with numpy.roots, Bode points with scipy.signal.freqresp, step and impulse responses with scipy.signal.step and impulse (agreement to about 10^-12), margins with a direct evaluation of the frequency response, a delay example with the exact formula 180° - arctan(w) - w in degrees, and the Routh table, breakaway point, asymptotes and Kcrit = 6 with exact textbook results.

## PI and PID controllers

Choose "PI / PID controller" under "Controller in front of G(s)" and type kp, ki, kd and a derivative filter time Tf. The tool builds C(s) = kp + ki/s + kd s/(Tf s + 1), puts it in front of your plant and draws the locus over one gain: all three together (K times the controller), or kp, ki or kd alone with the others held fixed. The Bode plot, margins, Nyquist plot and step response always use the real controller at your K. Set kd to 0 for a PI controller. Example: the plant e^(-0.5 s)/(s + 1) with PI (kp, ki) = (1.0539, 1.1811) settles to within 2 % in 3.40 s, which matches the figure published by Daskin (2025). A derivative term needs Tf above 0 (a tenth of kd/kp is a common start), otherwise the controller would not be a proper transfer function.

## Limits

- Only K ≥ 0 (negative feedback) is drawn; for the complementary locus put a minus sign in the numerator.
- Single-input, single-output transfer functions only. State-space models, discrete time (Z-domain) systems and MIMO systems are not supported, and the Control Toolbox's other tools (LQR, Kalman filters, robust control) are not here.
- Poles on the imaginary axis other than the origin are not indented in the Nyquist count, and a delay in the locus is a Pade fraction, so it is not exact for long delays.
- Loops up to order 24 are accepted; very high orders and repeated roots lose a few digits.

## FAQs

**What do the colours and shapes on the locus mean?** Crosses are open-loop poles, circles are zeros, squares are the closed-loop poles at your K, diamonds are breakaway points and triangles are imaginary-axis crossings. Dashed lines are the asymptotes.

**Why is there no stable range?** Some plants, like the plain inverted pendulum 1/(s^2 - 1), cannot be stabilised by gain alone. Add a zero (a lead or PD compensator) in the numerator, as the second pendulum example does.

**What is the difference between gain margin and phase margin?** The gain margin is how much more gain the loop can take before it goes unstable; the phase margin is how much extra delay-like lag it can take. Aim for at least 6 dB and 30 to 60 degrees as a rule of thumb.

**Is anything uploaded or stored?** No. All the work happens in your browser and nothing is kept.
