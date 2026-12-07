---
name: ODE solver
num: 548
shelf: science
code: T376
section: applied-mathematics
title: "ODE solver"
summary: "Type a system of differential equations and solve it in your browser with RK4 or adaptive RK45 (as SciPy). Time plots, phase portrait with direction field and nullclines, equilibria with eigenvalues, a bifurcation diagram, and a heat and wave equation playground."
status: live
ads: true
order: 548
icon: curve
works: offline
<<<<<<< HEAD
updated: 2026-12-07
related: [plot-maker, period-finder, trend-analyser, chaos-explorer, numerical-methods, pathway-ode-builder, lotka-volterra-simulator, epidemic-model, coupled-oscillators, vector-field-plotter, eigen-visualiser, pde-explorer, equation-atlas]
=======
updated: 2026-11-09
related: [plot-maker, period-finder, trend-analyser, chaos-explorer, numerical-methods, pathway-ode-builder, lotka-volterra-simulator, epidemic-model, coupled-oscillators, vector-field-plotter, eigen-visualiser, pde-explorer, equation-atlas, poincare-sections]
>>>>>>> origin/main
sources:
  - "Methods: Dormand and Prince (1980) RK5(4) pair with Shampine's (1986) dense output, step control as SciPy's solve_ivp RK45; classic RK4; explicit finite differences (FTCS, leapfrog). Example systems are textbook models with round, made-up parameter values."
flow:
  - { icon: pencil, label: "Equations" }
  - { icon: sliders, label: "Start values" }
  - { icon: curve, label: "Solve" }
  - { icon: target, label: "Equilibria" }
---

## What it does

Type a system of ordinary differential equations (ODEs), one per line, and this tool solves it in your browser. You get:

- **A time plot** of every variable, and the solution as a CSV file.
- **A phase portrait**: one variable against another, with a **direction field** (little arrows showing where the system is heading from each point) and the **nullclines** (curves where one variable stops changing). Tap the picture to start another path from any point.
- **Equilibria** (points where nothing changes), found by Newton's method, with the **eigenvalues of the Jacobian** and what they mean: stable or unstable node, spiral, saddle or centre.
- **A bifurcation diagram**: sweep a parameter and see where the behaviour changes, for example where a resting state starts to oscillate.
- **A heat and wave equation playground**: the 1D diffusion and wave equations solved by explicit finite differences, with the stability limit shown, so you can watch a too-large time step blow up.

See how the step-by-step methods behind it work in the [[numerical-methods|numerical methods teacher]], and watch nonlinear systems turn chaotic in the [[chaos-explorer]].

## How to use it

1. Pick an example, or type your own. Write equations as `x' = y` or `dx/dt = y`, and parameters as `mu = 1`. You may use `t`, `pi`, brackets and functions such as `sin`, `exp`, `ln` and `sqrt`.
2. Set the start value of each variable, and the start and end time.
3. Choose the method. **Adaptive RK45** (Dormand-Prince) picks its own step size to keep each step's estimated error below the tolerance; it takes exactly the same steps as SciPy's `solve_ivp` with `method="RK45"`. **RK4** uses equal steps you choose.
4. Below the time plot, choose which variables go across and up in the phase portrait. Leave the window on "auto" or type the range.
5. To draw a bifurcation diagram, pick a parameter and its range and press **Draw the diagram**.

## Worked example

The default is the Van der Pol oscillator, x' = y, y' = μ(1 − x²)y − x with μ = 1, starting at x = 2, y = 0. With tolerance 10⁻⁶ the solver takes 262 steps (and rejects 92 that were too large) to reach t = 30, where x = −2.00791 and y = 0.0519762. The path settles on a closed loop, a **limit cycle**, whose largest x is about 2.01. The only equilibrium is the origin. Its Jacobian has eigenvalues 0.5 ± 0.866i, so it is an **unstable spiral**: paths spiral out of it onto the loop. Sweep μ from −1 to 3 and the diagram shows the origin is stable for μ < 0 and that a swing of size about 2 appears for μ > 0, a **Hopf bifurcation** at μ = 0.

In the heat equation playground, with D = 0.1, 51 grid points (Δx = 0.02) and Δt = 0.001, the number r = DΔt/Δx² is 0.25, below the limit of ½, so the scheme is stable. The middle of the bar falls from 1 to 0.61045 at t = 0.5; the exact answer is e^(−0.05π²) = 0.61050. Change Δt to 0.0025 (r = 0.625) and the numbers blow up.

## Following equilibria as a parameter moves (bifurcation continuation)

The sweep above simulates and records where the system ends up, so it only shows stable behaviour and jumps over folds. **Follow the equilibria** works differently: it walks along the curve of equilibria itself, in small steps along the curve's own length (pseudo-arclength continuation), correcting each step with Newton's method. That lets it go round a turn where the curve doubles back, and follow unstable branches too. At every point it works out the Jacobian's eigenvalues: the line is **solid where all have negative real part (stable) and dashed where not**. It marks and lists:

- a **fold** (saddle-node), where the curve turns back and two equilibria meet and vanish: a diamond;
- a **Hopf point**, where a pair of complex eigenvalues crosses the imaginary axis, so a steady state starts to oscillate: a square, with the frequency of the arriving oscillation;
- a **transcritical** point (two branches cross and swap stability) and a **pitchfork** (one branch splits in three): when it reaches one it switches to the crossing branches by itself.

Pick the parameter, From, To and the variable to show in the boxes of the bifurcation section, then press the button. The search for equilibria uses the phase portrait's window and the start values of the variables that are not plotted.

**Worked example.** Choose the example "Pitchfork: x' = rx − x³" and press the button. For r < 0 only x = 0 exists and it is stable (solid). At r = 0 it turns dashed (unstable) and two new solid branches x = ±√r appear: at r = 2 they sit at ±1.41421. For the Brusselator (a = 1) the equilibrium (x, y) = (a, b/a) turns unstable at b = 1 + a² = 2, with oscillation frequency a = 1 (a Hopf point). For x' = r + x − x³ the two folds are at r = ±2/(3√3) = ±0.3849.

**Broken on purpose.**
- *A fold turns the curve back.* In "Fold turning back" a plain sweep of r from −1 to 1 jumps between the upper and lower branch at the folds and never shows the middle, unstable branch. Continuation follows the curve round both turns.
- *A Hopf where the equilibrium stays but a cycle appears.* In the Selkov example the continuation line just turns dashed at b ≈ 0.346 and solid again at b ≈ 0.849; the cycle that lives between them is not an equilibrium, so it is not on the curve. Tick "Also show the swings of cycles" and the simulated peaks and troughs are added as dots.
- The tool only follows equilibria it can find from Newton starts in and around the window, and it does not follow cycles, so a diagram can miss isolated branches.

## Basins of attraction

A **basin of attraction** is the set of start points that end up at the same attractor. **Draw the basins** runs a grid of start points (30 to 120 per side) across the phase portrait's window. Each is followed with fixed-step RK4 and coloured by the stable equilibrium it reaches (found automatically); grey means the run escapes to infinity and dark means it had not settled by the end time (a cycle, chaos or just slow). The work is done in short slices so the page stays usable, and you can stop it. For one equation you get a coloured strip.

**Worked example.** For x' = x − x³ the strip is split exactly at x = 0: starts above go to +1, below go to −1. For the damped Duffing double well x' = v, v' = −0.3v + x − x³, the two wells (±1, 0) share the plane, separated by a curve that spirals out of the saddle at the origin (its stable manifold). Starts very near that curve are sensitive to tiny changes.

**Broken on purpose: a fractal boundary.** For a forced pendulum, θ' = w, w' = −sin θ − 0.1w + A cos(Ωt), the equations depend on time, so the tool advances every start by whole forcing periods (a Poincaré, or stroboscopic, map) and colours it by the state it settles into. Type the forcing period (2π/Ω) and mark θ as the angle variable. The boundary between colours is fractal: zooming (change the window) never gives a clean edge, so a finer grid keeps finding new detail and the colour of a start point close to the edge cannot be trusted. The dark cells did not settle into a steady swing.

**How these were checked.** Folds at r = ±2/(3√3) for x' = r + x − x³; the pitchfork of x' = rx − x³ and its branches ±√r; the Brusselator's Hopf at b = 1 + a² with frequency a; van der Pol's Hopf at μ = 0; the two Hopf points of the Selkov model, b² = (1 − 2a ± √(1 − 8a))/2 (Strogatz, *Nonlinear Dynamics*); basins of x' = x − x³ and of the damped Duffing oscillator (point symmetry).

## How the maths was checked

RK45 was compared with SciPy 1.18.1: for the Van der Pol example at SciPy's default tolerance, both take 52 steps and 434 evaluations and agree to 10⁻¹¹; dense output at chosen times agrees to 10⁻¹³. The Lorenz system agrees with SciPy's DOP853 at tight tolerance. Eigenvalues were compared with NumPy, and the heat and wave schemes with the same schemes written in NumPy and with exact solutions.

## Good to know

- **Stiff equations** (very fast and very slow parts together, as in some chemistry) need tiny steps with these explicit methods. The tool stops after 200,000 steps and says so. It has no implicit (stiff) solver.
- **Values are capped at 10¹².** Anything bigger is treated as a blow-up and the run stops. Systems written in
  absolute counts (atoms per cm³, molecules, cells per litre) start above that ceiling, so divide every variable
  by a constant and scale the rates to match: the shape of the solution is unchanged and the numbers come back
  into range.
- **An explicit step size is its own limit on the rates.** Runge-Kutta 4 is only stable while the fastest rate
  constant times the step is below about 2.79 (plain Euler, 2). If a published model gives you both a step size
  and its coefficients, that inequality checks one against the other before you run anything.
- A **centre** found by the linear test may really be a slow spiral: the nonlinear terms decide.
- The simulated bifurcation diagram follows one path: it can miss branches you never visit. The equilibrium continuation follows equilibria only, not cycles (unstable or stable).
- For the heat equation the explicit scheme needs r = DΔt/Δx² ≤ ½; for the wave equation the Courant number cΔt/Δx must be ≤ 1. Halving Δx means a four times smaller step for heat.

## Frequently asked questions

**Is anything uploaded?** No. All the solving happens in your browser, and nothing is stored.

**How do I solve a second-order equation?** Write it as two first-order ones: for x'' = −x, use x' = v and v' = −x.

**Why does the direction field ignore t?** If your equations depend on time, the arrows show the directions at the start time only.

**What is the CSV?** 1001 evenly spaced times (RK45, from its dense output) or every step (RK4), one column per variable.
