---
name: Reionization
num: 4337
shelf: science
code: T2037
section: galactic-and-extragalactic-astronomy
title: "Reionization: CMB optical depth, ionisation history, Stromgren spheres and the global 21-cm signal"
seoTitle: "Reionization calculator: tau, Stromgren, 21-cm signal"
summary: "Turn a reionization history into the CMB optical depth tau and compare it with Planck, solve the Madau-Haardt-Rees ionisation equation from star formation, size a Stromgren sphere, and plot the global 21-cm brightness temperature with spin-temperature coupling."
status: live
ads: true
order: 4337
icon: sliders
works: offline
updated: 2026-12-08
related: [cosmology-calculator, cosmic-recombination, spectral-line-identifier, spectral-index-calculator]
sources:
  - "Lewis, A. (2008), Cosmological parameters from WMAP 5-year temperature maps, Phys. Rev. D 78, 023002, Appendix B: the tanh reionization history in y = (1+z)^1.5 with width 1.5 sqrt(1+z_re) dz and dz = 0.5, as used in CAMB; helium as f_He."
  - "Madau, P., Haardt, F. and Rees, M. J. (1999), Radiative transfer in a clumpy universe III, ApJ 514, 648 (ionisation equation with clumping factor). Madau, P. and Dickinson, M. (2014), Cosmic star-formation history, ARA&A 52, 415 (psi(z) = 0.015 (1+z)^2.7 / (1 + ((1+z)/2.9)^5.6) Msun/yr/Mpc^3, equation 15)."
  - "Hui, L. and Gnedin, N. Y. (1997), MNRAS 292, 27 (case B recombination coefficient fit); Shapiro, P. R. and Giroux, M. L. (1987), ApJ 321, L107 (growth of an ionised region)."
  - "Pritchard, J. R. and Loeb, A. (2012), 21 cm cosmology in the 21st century, Rep. Prog. Phys. 75, 086901 (brightness temperature, spin temperature, collisional coupling fits); Furlanetto, S., Oh, S. P. and Briggs, F. (2006), Phys. Rep. 433, 181."
  - "Planck Collaboration (2020), Planck 2018 results VI, A&A 641, A6: tau = 0.0544 +/- 0.0073, z_re = 7.67 +/- 0.73. The cosmology preset uses their Omega_b h^2 and the other values rounded."
  - "Checked against an independent scipy implementation (quad for tau, solve_ivp for the ionisation equation) written for the tests."
flow:
  - { icon: sliders, label: "History" }
  - { icon: curve, label: "tau(z)" }
  - { icon: check, label: "Planck" }
  - { icon: flask, label: "21-cm" }
---

## What it does

The first stars and galaxies ionised the hydrogen gas that fills space, a few hundred million years after the Big Bang. Three kinds of numbers describe that event, and this tool connects them: the **optical depth tau** that the cosmic microwave background (CMB) photons pick up on the free electrons (Planck measured about 0.054), the **history of the ionised fraction** (when it started, when it was half done, when it ended), and the **21-cm line** of neutral hydrogen, whose global signal rises and falls with the same story. It covers the small calculations people usually open a simulation package such as 21cmFAST for, without the simulation: pick a reionization history, read tau and compare it with Planck, find the midpoint redshift that gives a given tau, grow the ionised fraction from a star formation history, size an ionised bubble around a quasar, and sketch the global 21-cm signal for a cold, heated or uncoupled intergalactic medium.

Compare the background cosmology with the [[cosmology-calculator]], follow the earlier epoch in [[cosmic-recombination]], and look up the line itself with the [[spectral-line-identifier]].

## How to use it

1. Pick an **example** or the **history model**. The tanh model is the one CAMB uses: the free-electron fraction rises smoothly across a width Delta z around the midpoint z_re. The two-width version lets the early side and the late side differ, so you can test a long tail or a sharp finish. Madau-Haardt-Rees builds the history from star formation instead.
2. For star formation: **clumping factor** C raises the recombination rate; **escape fraction** is the share of ionising photons that leave their galaxy; **photons per stellar baryon** is how many ionising photons stars make for each baryon turned into stars (about 4000 for ordinary stars); the **star formation factor** scales the Madau and Dickinson fit.
3. Read **tau**, the half-ionised redshift and the comparison with Planck's measured 0.0544 +/- 0.0073. **Find z_re** inverts the tanh model: it gives the midpoint that produces a chosen tau.
4. For the 21-cm signal give when the Lyman-alpha coupling switches on, how strong it gets, and when and how much the gas is heated.
5. For a **Stromgren sphere** give the photon rate, redshift, clumping and gas temperature.

## The method

The free-electron fraction x_e(z) = (1 + f_He)/2 [1 + tanh((y_re - y)/Delta y)], with y = (1+z)^1.5 and Delta y = 1.5 sqrt(1+z_re) Delta z. The optical depth is tau = c sigma_T n_H0 times the integral of x_e (1+z)^2 / H(z) dz. The ionisation equation is dQ/dt = ndot / n_H - Q / t_rec, with t_rec = 1 / (C alpha_B (1 + f_He) n_H (1+z)^3), ndot the photons escaping per comoving volume, and the recombination coefficient alpha_B of the Hui and Gnedin fit. A Stromgren sphere has R^3 = 3 Ndot / (4 pi alpha_B C n_H^2); after a time t the front sits at R (1 - exp(-t/t_rec))^(1/3). The 21-cm brightness is 27 x_HI (1 - T_gamma/T_S) sqrt((1+z)/10 * 0.15/(Omega_m h^2)) (Omega_b h^2/0.023) mK with 1/T_S = (1/T_gamma + (x_c + x_alpha)/T_K) / (1 + x_c + x_alpha).

## Worked example

With Planck 2018 cosmology (h = 0.6736, Omega_m = 0.3153, Omega_b h^2 = 0.02237, helium fraction 0.245) the tanh history with z_re = 7.67 and Delta z = 0.5 gives tau = 0.0542, the value Planck reports for that midpoint; asking for tau = 0.0544 returns z_re = 7.69. The star-formation example (C = 3, f_esc = 0.2, 4000 photons per baryon) reaches half ionisation near z = 6.7. A source of 10^57 photons per second at z = 7 in gas at 2 x 10^4 K has a recombination time of about 2.3 Gyr, so after 10 Myr its ionisation front has reached about 3 kpc. These numbers were checked in Node and against scipy.

## Limits

Everything is a one-zone, global calculation: no patchy reionization, no density fluctuations, no radiative transfer, no X-ray or Lyman-alpha source models (the coupling and heating histories are simple tanh steps you set), and the gas temperature before heating is the adiabatic approximation with a fixed decoupling redshift. Residual ionisation after recombination (about 2 x 10^-4) is ignored in tau, and helium second ionisation is a fixed step at z = 3.5. For full simulations use a dedicated code.

## FAQs

**Why is tau only 0.05 when the whole universe is ionised?** Most electrons are at low redshift where space is thin; tau grows slowly with redshift.

**What does Delta z mean?** The transition width: with Delta z = 0.5 it takes about one redshift unit to go from 10 % to 90 % ionised.

**Why is the 21-cm signal negative?** When the gas is colder than the CMB, hydrogen absorbs CMB photons at 21 cm.
