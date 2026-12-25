---
name: Kinetic Monte Carlo
num: 4241
shelf: science
code: T1941
section: nanoscience
title: "Kinetic Monte Carlo simulator: adatom diffusion, island nucleation and growth modes online"
seoTitle: "Kinetic Monte Carlo crystal growth simulator: free"
seoDescription: "Residence-time kinetic Monte Carlo of crystal growth: Arrhenius adatom hopping, island nucleation, layer-by-layer or mound growth and island-density scaling."
summary: "Simulate crystal growth with rejection-free kinetic Monte Carlo: atoms are deposited and hop with Arrhenius rates, islands nucleate and coalesce, and you can scan flux or temperature to test the island-density scaling law."
status: live
ads: true
order: 4241
icon: sliders
works: offline
updated: 2026-12-08
related: [lattice-monte-carlo, gillespie-simulator, random-walk-diffusion, dla-growth, diffusion-calculator]
sources:
  - "Bortz, A. B., Kalos, M. H. and Lebowitz, J. L. (1975), J. Comput. Phys. 17, 10 (residence-time algorithm). Gillespie, D. T. (1976), J. Comput. Phys. 22, 403. Venables, J. A., Spiller, G. D. T. and Hanbucken, M. (1984), Rep. Prog. Phys. 47, 399 (island density scaling). Ehrlich, G. and Hudda, F. G. (1966), J. Chem. Phys. 44, 1039 and Schwoebel, R. L. and Shipsey, E. J. (1966), J. Appl. Phys. 37, 3682 (step-edge barrier). Boltzmann constant from the exact SI values."
  - "Checked in tests/research2/kinetic-monte-carlo.mjs against exact Boltzmann averages of a 3 x 3 periodic system (numpy enumeration of all 3003 states), scipy Poisson layer statistics for pure deposition, and exact hop counts."
flow:
  - { icon: sliders, label: "Set" }
  - { icon: curve, label: "Run" }
  - { icon: check, label: "Scan" }
---

## What it does

**Kinetic Monte Carlo (KMC)** follows a crystal surface one atomic event at a time: an atom lands, or it hops to a neighbouring site. Each event has an Arrhenius rate, k = ν exp(−E/kT), and the simulation picks the next event with probability proportional to its rate and advances the clock by an exponentially distributed waiting time (the residence-time or BKL algorithm, the same idea as Gillespie's method). Nothing is rejected, so it stays efficient even when nearly everything is slow. This tool is the small lattice model people write first: a solid-on-solid surface on a periodic square lattice, atoms deposited at flux F, hopping with a barrier E_d plus a cost E_b for every lateral bond to be broken, and an optional step-edge barrier E_s for hopping down. It does the everyday jobs of a KMC lattice code for epitaxy: adatom diffusion, island nucleation and coalescence, the island-density scaling law, and the difference between layer-by-layer and rough mound growth. Nothing is uploaded.

You can read off island density, monomer density, roughness and layer coverage against coverage, and a scan card repeats the run over a range of flux or temperature, fits N against D/F, and estimates the hop barrier from an Arrhenius plot. For the same Poisson-clock idea in chemistry see [[gillespie-simulator]]; for equilibrium lattice models [[lattice-monte-carlo]]; for diffusion-limited patterns [[dla-growth]].

## How to use it

1. Choose an example or type ν, E_d, E_b, E_s, T and F. The line under the inputs shows the free-atom hop rate D, the key ratio D/F and the bond factors. The run starts at once.
2. Watch the height map and the plots fill in. Stop pauses; Run restarts from a bare surface.
3. In the scaling card pick flux or temperature, a range, and how many runs to average, then Run scan.
4. Download the history or the scan as CSV, plots as PNG or SVG, the surface as PNG, or a PNG, PDF or Word report.

## What each setting does

- **ν** is the attempt frequency, normally 10^12 to 10^13 per second.
- **E_d** is the barrier for a free atom to hop to a neighbouring site. It sets D = ν exp(−E_d/kT).
- **E_b** is the energy per lateral bond. A hop from a site with n bonds has barrier E_d + n E_b, so bound atoms move far less than free ones. Large E_b/kT makes islands permanent (irreversible nucleation); small values let clusters dissolve again.
- **E_s** adds a barrier for an atom landing in a lower layer than it left (hopping down a step), the Ehrlich-Schwoebel barrier. It favours mounds.
- **T and F** set the ratio D/F: more hops per deposited atom gives fewer, larger islands.

## The method

The surface is an array of column heights. Only the top atom of a column can hop, to any of the four neighbouring columns, and it lands on top of the neighbour. Rates fall into ten classes (0 to 4 bonds, with or without the step-edge barrier); a list of moves is kept per class so each event is chosen and updated in constant time. Without E_s the rates obey detailed balance for the bond-counting energy, so a closed system relaxes to the Boltzmann distribution. The exponent for the saturation island density is N ∝ (D/F)^(−i/(i+2)) for critical nucleus size i (Venables 1984): 1/3 for i = 1.

## Worked example

With ν = 10^13 per second, E_d = 0.5 eV and T = 240 K, kT = 0.020683 eV and the hop rate is D = 3.2 × 10^2 per second; at F = 0.01 monolayers per second D/F = 3.2 × 10^4. The checks in the test file give: a lone atom makes 4kt hops in time t (20 041 against 20 002 expected); pure deposition to 2.5 monolayers gives layer coverages that equal the Poisson values 0.918, 0.713, 0.456 (scipy); a closed 3 × 3 system with six atoms and E_b = kT has a mean bond count of 6.542 against the exact 6.544; and island density at 0.1 monolayers falls with D/F with an exponent of −0.329 ± 0.012, against −1/3.

## Limits

This is one model, not a materials simulator: a simple-cubic solid-on-solid lattice without overhangs or vacancies, nearest-neighbour bonds only, no second-neighbour or strain interactions, no atomistic barriers from first principles, no multiple species and no surface reconstruction. Deposited atoms land at random sites without a transient mobility. For lattice-specific barriers and reaction networks, packages such as kmos or SPPARKS are used.

## FAQs

**What is a "monolayer" of flux?** The deposited number of atoms per lattice site. F = 0.01 per second means one atom per 100 sites per second.

**Why is my scan exponent not −1/3?** Islands that fall apart (weak bonds) have a larger critical nucleus; coalescence at high coverage lowers N; small lattices give noise. Raise E_b, lower the measurement coverage or the temperature, and average more runs.

**Is the time real?** Yes, in the model: the clock advances by exponential waiting times, so the time scale is set by ν and the barriers you give.

**Is anything stored?** No. Everything stays in this tab.
