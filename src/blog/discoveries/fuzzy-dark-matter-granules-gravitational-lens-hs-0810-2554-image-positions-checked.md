---
title: "Fuzzy dark matter and the lensed quasar HS 0810+2554: image positions checked"
summary: "A 2026 paper says wave-like dark matter explains why a quasar's four images sit slightly off. We fitted a smooth lens, added random granules and got similar misfits."
tools: [gravitational-lensing, cosmology-calculator, wave-packet]
updated: 2026-12-30
published: 2026-12-31
sources:
  - "Zhou, J., Li, Z., Alfred, A., Gao, R., Lim, J. and Zhu, Z.-H. (2026), Gravitational Lensing Predictions from Wave Simulations of Fuzzy Dark Matter, The Astrophysical Journal Letters 1008, L58. Licence CC BY 4.0, checked on the journal page and Crossref, 2026-12-30. Values used: redshifts 0.89 and 1.51, dark matter mass, particle masses, the wavelength formula, box and grid, the position misfits and the formula for the size of the density ripples (read in the arXiv version, 2607.20614)."
  - "Image positions and errors: Hartley, P. et al. (2019), Strong lensing reveals jets in a sub-microJy radio-quiet quasar, arXiv:1901.05791, as listed in Miller and Williams (next line)."
  - "The other explanation: Miller, J. and Williams, L. (2025), A Fuzzy Situation Eased: Cold Dark Matter with Multipoles Can Explain The Double Radio Quad Lens HS 0810+2554, arXiv:2506.03132."
  - "Dark matter waves and lensing, reported by ScienceDaily, 28 December 2026."
  - "Our assumptions: Planck-like distances (H0 = 67.4, Ωm = 0.315), an isothermal lens galaxy, and granules drawn as a random field instead of the paper's full wave simulation."
paper:
  title: "Gravitational Lensing Predictions from Wave Simulations of Fuzzy Dark Matter"
  authors: "Zhou J, Li Z, Alfred A, Gao R, Lim J, Zhu ZH"
  journal: "The Astrophysical Journal Letters"
  year: 2026
  doi: "10.3847/2041-8213/ae9a9e"
  url: "https://iopscience.iop.org/article/10.3847/2041-8213/ae9a9e"
  licence: "CC BY 4.0"
  reviewed: true
---

A galaxy in front of the quasar HS 0810+2554 bends its light into four images. Radio telescopes have measured those images to about a thousandth of an arcsecond, and they are not quite where a smooth galaxy would put them. One idea is that dark matter is made of extremely light particles that behave as waves. Waves interfere, so the galaxy's dark matter would be lumpy, and the lumps would nudge the images. We tested the size of that nudge with the [[gravitational-lensing]] tool. For the distances alone, use the [[cosmology-calculator]]; to watch a matter wave move, try [[wave-packet]].

## The paper in brief

- **The idea.** This kind of dark matter is called fuzzy dark matter. A particle of 10⁻²² electronvolts has a wavelength of hundreds of light years inside a galaxy. Overlapping waves make bright and dark patches, called granules, about one wavelength across.
- **What is new.** Earlier work drew the granules as random noise. This team solved the wave equations in three dimensions, then looked through the result from 1,000 directions.
- **The result.** The quasar has two radio spots, each seen four times. With 10⁻²² eV particles, a typical simulated lens misses the four images by about 12 milliarcseconds (mas) for one spot and 6 mas for the other. The best cases miss by about 3 mas. The best standard smooth halo misses by about 12 mas.
- **A lighter particle fails.** At 10⁻²³ eV the typical miss is about 50 mas.

## Checked with the tools

**The size of the granules.** The paper gives a formula for the wavelength: 150 parsecs for a 10¹² Sun halo and a 10⁻²² eV particle, growing slowly for lighter halos. For its 4 × 10¹¹ Suns of dark matter that is **204 parsecs**. The text also quotes about 100 and 120 parsecs, because "the wavelength" has several definitions. We ran both 120 and 204.

**How lumpy the galaxy looks.** Along one line of sight the granules partly average out. For a simple isothermal halo the paper's formula shortens to √(λ / 2πR), where λ is the wavelength and R the distance from the centre. The images sit 3.8 kiloparsecs out, so the ripples should be **7 %** for 120 parsecs and **9 %** for 204. The paper's simulation gives about 10 %.

**One smooth galaxy does not fit.** We fitted a single smooth lens to all eight measured positions. Its Einstein radius, the size of the ring it would make, is **0.478 arcseconds**. That means about 1.5 × 10¹¹ Suns inside the ring. The model misses the images by **12.2 mas** on average (root mean square), and by up to 20 mas. Adding an outside pull from neighbouring galaxies only brings that to 10.7 mas. The measurement errors are mostly 1 to 2 mas.

<!-- fig:images -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 438" role="img" aria-label="Four pairs of radio images around a lens galaxy. The images of the smooth model fall within about 20 milliarcseconds of the observed ones, but not on them." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Eight radio images and one smooth galaxy</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Eight radio images and one smooth galaxy</text><line x1="58" x2="546" y1="340.1" y2="340.1" style="stroke:var(--line)"/><text x="52" y="344.1" text-anchor="end" style="fill:var(--muted)">-250</text><line x1="58" x2="546" y1="263.8" y2="263.8" style="stroke:var(--line)"/><text x="52" y="267.8" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="187.4" y2="187.4" style="stroke:var(--line)"/><text x="52" y="191.4" text-anchor="end" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="111.1" y2="111.1" style="stroke:var(--line)"/><text x="52" y="115.1" text-anchor="end" style="fill:var(--muted)">500</text><line x1="102.4" x2="102.4" y1="392" y2="396" style="stroke:var(--muted)"/><text x="102.4" y="409" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="191.1" x2="191.1" y1="392" y2="396" style="stroke:var(--muted)"/><text x="191.1" y="409" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="279.8" x2="279.8" y1="392" y2="396" style="stroke:var(--muted)"/><text x="279.8" y="409" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="368.5" x2="368.5" y1="392" y2="396" style="stroke:var(--muted)"/><text x="368.5" y="409" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="457.3" x2="457.3" y1="392" y2="396" style="stroke:var(--muted)"/><text x="457.3" y="409" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="58" x2="546" y1="392" y2="392" style="stroke:var(--muted)"/><text x="302" y="430" text-anchor="middle" style="fill:var(--ink)">East of image A1 (milliarcseconds)</text><text transform="translate(14 221) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">North (mas)</text><circle cx="102.4" cy="263.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="141.2" cy="313.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="475.2" cy="317.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="361.9" cy="86.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="113.8" cy="278.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="192.6" cy="341.1" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="420.9" cy="355.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="386.6" cy="95.1" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="107.7" cy="261.8" r="2.4" style="fill:var(--ink);opacity:1"/><circle cx="144.6" cy="311.7" r="2.4" style="fill:var(--ink);opacity:1"/><circle cx="474.3" cy="323.6" r="2.4" style="fill:var(--ink);opacity:1"/><circle cx="358.3" cy="85" r="2.4" style="fill:var(--ink);opacity:1"/><circle cx="113.7" cy="281.1" r="2.4" style="fill:var(--ink);opacity:1"/><circle cx="190.7" cy="344.9" r="2.4" style="fill:var(--ink);opacity:1"/><circle cx="419.7" cy="352.6" r="2.4" style="fill:var(--ink);opacity:1"/><circle cx="384.5" cy="92.5" r="2.4" style="fill:var(--ink);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">radio spot 1</text><circle cx="175.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="186.4" y="40" style="fill:var(--muted)">radio spot 2</text><circle cx="287.8" cy="36" r="4" style="fill:var(--ink)"/><text x="298.8" y="40" style="fill:var(--muted)">smooth model</text><text class="fibub-mark" x="546" y="430" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The eight radio images of HS 0810+2554 (large dots, positions measured by Hartley et al. 2019) and the images made by our best single smooth galaxy (small dots).</figcaption></figure>
<!-- /fig:images -->

**Then we added granules.** We made 100 random patterns for each granule size, added each to the smooth galaxy and refitted the quasar's position. The misfit is measured the paper's way: slide and rotate the four images onto the observed ones, then see what is left.

| Case | Paper, typical miss (spot 1, spot 2) | Ours |
|---|---|---|
| Smooth galaxy | about 12 mas (its best standard halo) | 13.4 and 7.3 mas |
| 10⁻²² eV, granules of 120 pc | about 12 and 6 mas | 12.0 and 8.8 mas |
| 10⁻²² eV, granules of 204 pc | same case, longer wavelength | 11.9 and 13.3 mas |
| 10⁻²³ eV, granules of 2,036 pc | about 50 mas | 58 and 62 mas |

Our shortcut has no wave simulation in it, yet it lands close to the paper for both particle masses. The lighter particle is ruled out for the same simple reason: its granules are so big that they wreck the pattern.

<!-- fig:patterns -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 338" role="img" aria-label="Cumulative share of random granule patterns against how badly they miss the four observed images of radio spot 1. About six in ten patterns with granules of 120 or 204 parsecs beat the smooth model. With 2,036 parsec granules 4 per cent do." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How well a random granule pattern fits</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How well a random granule pattern fits</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--line)"/><text x="52" y="296" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="243.6" y2="243.6" style="stroke:var(--line)"/><text x="52" y="247.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="195.2" y2="195.2" style="stroke:var(--line)"/><text x="52" y="199.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="146.8" y2="146.8" style="stroke:var(--line)"/><text x="52" y="150.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="98.4" y2="98.4" style="stroke:var(--line)"/><text x="52" y="102.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="292" y2="296" style="stroke:var(--muted)"/><text x="58" y="309" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="292" y2="296" style="stroke:var(--muted)"/><text x="139.3" y="309" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="292" y2="296" style="stroke:var(--muted)"/><text x="220.7" y="309" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="292" y2="296" style="stroke:var(--muted)"/><text x="302" y="309" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="292" y2="296" style="stroke:var(--muted)"/><text x="383.3" y="309" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="292" y2="296" style="stroke:var(--muted)"/><text x="464.7" y="309" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="292" y2="296" style="stroke:var(--muted)"/><text x="546" y="309" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--muted)"/><text x="302" y="330" text-anchor="middle" style="fill:var(--ink)">Misfit of radio spot 1 (milliarcseconds)</text><text transform="translate(14 171) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Patterns this good or better (%)</text><line x1="167.1" x2="167.1" y1="50" y2="292" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="171.1" y="237" text-anchor="start" style="fill:var(--muted)">no granules</text><path d="M58 292L70.2 292L82.4 292L94.6 292L106.8 287.2L119 282.3L131.2 253.3L143.4 219.4L155.6 171L167.8 134.7L180 105.7L192.2 71.8L204.4 52.4L216.6 50L228.8 50L241 50L253.2 50L265.4 50L277.6 50L289.8 50L302 50L314.2 50L326.4 50L338.6 50L350.8 50L363 50L375.2 50L387.4 50L399.6 50L411.8 50L424 50L436.2 50L448.4 50L460.6 50L472.8 50L485 50L497.2 50L509.4 50L521.6 50L533.8 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 292L70.2 292L82.4 289.6L94.6 284.7L106.8 279.9L119 258.1L131.2 238.8L143.4 204.9L155.6 168.6L167.8 146.8L180 125L192.2 96L204.4 83.9L216.6 76.6L228.8 76.6L241 59.7L253.2 54.8L265.4 50L277.6 50L289.8 50L302 50L314.2 50L326.4 50L338.6 50L350.8 50L363 50L375.2 50L387.4 50L399.6 50L411.8 50L424 50L436.2 50L448.4 50L460.6 50L472.8 50L485 50L497.2 50L509.4 50L521.6 50L533.8 50L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 292L70.2 292L82.4 292L94.6 292L106.8 292L119 289.6L131.2 287.2L143.4 284.7L155.6 282.3L167.8 282.3L180 282.3L192.2 279.9L204.4 272.6L216.6 265.4L228.8 263L241 255.7L253.2 253.3L265.4 248.4L277.6 243.6L289.8 236.3L302 231.5L314.2 229.1L326.4 226.7L338.6 224.2L350.8 214.6L363 214.6L375.2 212.1L387.4 207.3L399.6 204.9L411.8 204.9L424 200L436.2 192.8L448.4 190.4L460.6 185.5L472.8 185.5L485 183.1L497.2 183.1L509.4 178.3L521.6 175.8L533.8 168.6L546 168.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">120 pc</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">204 pc</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:6 4"/><text x="212.4" y="40" style="fill:var(--muted)">2,036 pc</text><text class="fibub-mark" x="546" y="330" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Our simulation: 100 random patterns for each granule size, added to the smooth galaxy of Figure 1. The source position is refitted each time. The curve for the largest granules carries on beyond the right edge: half of those patterns miss by more than 58 mas.</figcaption></figure>
<!-- /fig:patterns -->

**Granules help by luck, not by rule.** With 120 parsec granules, 64 % of our patterns fit spot 1 better than the smooth galaxy, but only 25 % do so for spot 2. Just **13 of 100** improve both at once; with 204 parsecs it is 4 of 100. The closest patterns miss a single spot by 2 to 6 mas. So this kind of dark matter can produce shifts of the right size. That is weaker than showing that it did.

**There is a rival.** Miller and Williams fitted the same positions with ordinary cold dark matter by letting the galaxy be slightly boxy or lopsided, by under 1 %. Their conclusion is that fuzzy dark matter is not needed. Their most flexible model has more settings than data points, so eight positions alone cannot settle it.

## How we made the graphs

`scripts/blog-figures/fuzzy-dark-matter-granules-gravitational-lens-hs-0810-2554-image-positions-checked.mjs` uses `distances`, `massInEinstein`, `lensFromState`, `beta` and `imageNear` from `src/lib/sci/gravitational-lensing.ts`, the maths behind the Gravitational lensing tool. The granule patterns are ours and are made in the script. Redshifts, masses and wavelengths come from the paper, and image positions from Hartley et al.

## How we test the maths

`tests/sci.mjs` runs on every change to fibub. It checks the lensing code against a measured Einstein ring (NGC 6505: 1.53 × 10¹¹ Suns inside 2.5 arcseconds) and against SciPy for distances.

This article also fixed a fault. The tool's lens fit used a shortcut that breaks down when two images are close to merging, as two are here. For spot 1 it returned a model that was 159 mas off. It now refits with the true image positions and reaches 1.3 mas. That case is a new test.

## Check it yourself

1. Open [[gravitational-lensing]] and go to *Fit a lens to observed images*.
2. Replace the text with the four images of radio spot 1, one per line: `0, 0`, then `0.0875, -0.1618`, then `0.8405, -0.1763`, then `0.5851, 0.5799`.
3. Set *Lens centre x* to **0.474** and *Lens centre y* to **0.135**. Leave the default σ at 0.003, set *Slope γ′* to **2**, then press **Fit the lens**.
4. You should see θE = **0.4771″**, an angle of about **15°** and a root mean square offset of **1.33 mas**. One spot alone fits well.
5. Now use spot 2: `0.0258, -0.0472`, `0.2034, -0.2534`, `0.7179, -0.3001`, `0.6406, 0.5522`. It also fits, to **2.94 mas**, but with an angle of **155°**.

The two spots lie behind the same galaxy, yet each wants it turned by about 40° from the other. That disagreement is the puzzle.

## What researchers can use it for

- **Fit a four-image lens** from a table of positions, including images close to merging, with [[gravitational-lensing]].
- **Estimate granule effects** before a costly simulation: √(λ / 2πR) gives the ripple size for any particle mass.
- **Turn milliarcseconds into parsecs** at the lens (8.0 parsecs per mas here) with [[cosmology-calculator]].

## The fine print

- Our granules are random noise with a set size, close to the approximation the paper compares itself with. The paper reports that its full simulation fits better than that approximation; we cannot test that claim.
- We keep the smooth galaxy fixed while adding granules, and treat all the lensing mass as dark matter. Stars would make the ripples weaker.
- With 100 patterns per case, our percentages are uncertain by up to about 5 points.
- Smaller clumps of ordinary dark matter, brightness ratios and time delays are not tested here.
