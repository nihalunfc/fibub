---
name: Cosmic history
num: 4522
shelf: science
code: T2222
section: galactic-and-extragalactic-astronomy
title: "Cosmic history: animated timeline of the universe from the Big Bang to its fate"
seoTitle: "Universe timeline animation: Big Bang to Big Rip or Freeze"
seoDescription: "Watch the universe grow from the Big Bang to its far future for 13 dark energy models: ΛCDM, phantom w, CPL, DESI DR2 fits. Big Freeze, Big Rip or Big Crunch."
summary: "Watch a universe being born and growing up, from the Big Bang through the first nuclei, the CMB, the dark ages and the first stars to today and its end: a Big Freeze, a Big Rip or a Big Crunch. Works for all 13 dark energy models in the Cosmology calculator, side by side."
status: live
ads: true
order: 11
icon: orbit
works: offline
updated: 2026-12-15
related: [cosmology-calculator, cosmic-recombination, reionization, matter-power-spectrum, gravitational-lensing]
sources:
  - "Expansion, ages and horizons: the Friedmann equation, solved numerically here (Hogg 1999, Distance measures in cosmology, for the conventions); Planck 2018 starting values (Planck Collaboration 2020, A&A 641, A6)."
  - "Dark energy models and measured fits: the same library as the Cosmology calculator (Turner & White 1997; Efstathiou 1999; Cooray & Huterer 1999; Chevallier & Polarski 2001; Linder 2003; Jassal, Bagla & Padmanabhan 2005; Doran & Robbers 2006; Barboza & Alcaniz 2008; Planck 2018; DESI Collaboration 2025)."
  - "Growth of structure: the linear growth equation for pressureless matter (Peebles 1980, The Large-Scale Structure of the Universe)."
  - "Big Rip timing for bound systems: Caldwell, Kamionkowski & Weinberg (2003), Phys. Rev. Lett. 91, 071301."
  - "Cosmic noon: Madau & Dickinson (2014), ARA&A 52, 415. End of reionization by z ≈ 6: quasar spectra (Fan et al. 2006, ARA&A 44, 415)."
  - "Early events before about one second (Planck time, inflation, electroweak and quark–hadron transitions, neutrino decoupling) are standard textbook values and are marked as such; drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick model" }
  - { icon: play, label: "Watch" }
  - { icon: chart, label: "Compare" }
---

## What it does

Pick a universe and press Play. The animation follows it from the hot Big Bang through about a dozen chapters: the quark soup, protons and neutrons, the first nuclei, the glowing fog of plasma, the release of the cosmic microwave background, the dark ages, cosmic dawn, the growth of galaxies, the takeover by dark energy, today, and the far future. That future depends on the dark energy model. With Einstein's cosmological constant the universe expands and cools forever (a **Big Freeze**). With phantom dark energy (w below −1), such as the Planck 2018 constant-w fit taken at face value, it ends in a **Big Rip** that tears apart clusters, galaxies, planetary systems and stars. With DESI's 2025 evolving fits taken literally, dark energy fades, the acceleration stops and matter takes over again. Raise the matter density in a curved universe and you can watch a **Big Crunch**.

Everything that depends on the model is worked out from the Friedmann equation in your browser: the size of the universe a(t), the time of every era, the temperature, the expansion rate, the mix of radiation, matter and dark energy, when the expansion started to speed up, the particle and event horizons, how fast structure grows, and the fate. The same 13 dark energy models as the [[cosmology-calculator]] are here, with their history and sources one tap away. For the physics behind the CMB chapter use [[cosmic-recombination]], and for cosmic dawn the [[reionization]] tool.

## How to use it

1. Choose a **dark energy model**. The list runs from Einstein's Λ (1917) through constant w, the 1999 to 2008 ways of letting w change with time, to the measured best fits from Planck 2018 and DESI's second data release (2025). Models with parameters show boxes for w0 and wa (or w1, or Ωe); type your own values to see what they do.
2. Press **Play**. Each chapter takes about six seconds at 1×; change the speed, drag the time bar, tap a chapter name, or use ◀ and ▶ to step.
3. Read the numbers under the picture: the time since the Big Bang, how much smaller or larger the universe is than today, the temperature of the background light, the expansion rate, what the universe is made of, whether the expansion is speeding up, and how far the horizons are.
4. Open **Milestones** to see every event with its time and redshift. Each one says whether it was computed from this model, is a standard textbook value, is schematic (an idea or rough value, such as inflation), or is local (our own Sun).
5. In **Compare universes**, tick any of the 13 models to draw their sizes and their acceleration side by side, with a table of ages and fates.

## What each setting does

- **Dark energy model**: how dark energy's pressure-to-density ratio w changes as the universe grows. It sets the expansion today and, above all, the future.
- **w0, wa, w1, Ωe**: the model's parameters; each box explains its own in one line.
- **H0**: the expansion rate today, in km/s per megaparsec. It sets the overall clock: a larger H0 means a younger universe.
- **Ωm**: the share of matter (dark and ordinary) today.
- **Flat universe**: keeps the total at exactly 1. Untick it to set Ω_DE yourself; space is then curved. Ωm = 2 with Ω_DE = 0 recollapses.
- **Follow a universe that never ends to**: how far into the future to play when there is no Rip or Crunch.

## What is computed and what is drawn

The picture is a cartoon of a small patch of the universe. Positions follow the computed a(t) inside each chapter; between chapters the camera pulls back so the patch stays on screen, and the "Width shown" label gives the true physical width at that moment. How tightly matter clumps follows the computed growth factor D(a), but the clumps themselves are drawn, not simulated. The dashed event horizon circle and the galaxies fading behind it are computed. Before about one second after the Big Bang the background model does not track the changing particle mix, so times there are textbook values and temperatures are rough; the tool says so on the screen.

Measured fits (Planck and DESI) carry their own H0 and Ωm in their papers; here they use the values in your boxes, so you can compare dark energy alone. Fits made with data out to redshift 2 or so do not tell us what dark energy does in the far future: the animation follows each formula literally, which is the point of watching them diverge. Some 1999 forms (linear in z, and Efstathiou's logarithm) blow up at high redshift; the tool warns when a model's dark energy would swamp the early universe.

## Worked example

Planck 2018 values (H0 = 67.66, Ωm = 0.3111) with a cosmological constant: the universe is 13.79 billion years old today. Matter overtakes radiation about 51,000 years after the Big Bang, the CMB is released at about 370,000 years, and the expansion starts to speed up 7.6 billion years after the Big Bang (6.1 billion years ago, z ≈ 0.64), while dark energy only overtakes matter at 10.2 billion years (z ≈ 0.30). Helium forms about 4 minutes after the Big Bang. The particle horizon today is about 46 billion light years away and the event horizon about 16.6 billion light years. The Virgo cluster slips behind the event horizon about 113 billion years after the Big Bang. Switch to the Planck 2018 constant-w fit (w = −1.03) and the same universe ends in a Big Rip about 386 billion years from now, with the Milky Way torn apart about 830 million years before the end and the Earth a few hours before it.

## FAQs

**Is the Big Bang an explosion at a point?** No. It happened everywhere at once: every point of space was hot and dense, and space itself has been growing since. That is why the animation starts with the whole frame lit, not a spark in the middle.

**Why does the expansion speed up only after 7 or 8 billion years?** Matter thins as the universe grows, while a cosmological constant does not. Acceleration starts once the push of dark energy beats the pull of matter, which for Planck values is about 6 billion years ago.

**Will the universe really end in a Big Rip?** Only if dark energy is phantom (w below −1) forever. Current data allow w a little below −1 but are also fine with exactly −1, and DESI's 2025 results hint that w may instead be rising. Nobody knows yet.

**Why do DESI's fits stop accelerating?** The CPL formula w = w0 + wa(1 − a) with wa below zero makes w climb as a grows. Taken literally into the future, w passes −1/3 and dark energy thins faster than matter. The data say nothing about that far future; it is what the formula does.

**Where can I learn the physics properly?** The free [cosmology course](/learn/courses/cosmology/) covers it step by step, including [the first second](/learn/courses/cosmology/first-second/), [cosmic horizons](/learn/courses/cosmology/cosmic-horizons/), [DESI and dark energy](/learn/courses/cosmology/desi-dark-energy/) and [how the universe will end](/learn/courses/cosmology/fate-of-universe/).
