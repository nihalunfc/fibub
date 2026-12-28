---
title: "Euclid’s record quasar at redshift 8.13: its black hole mass, light and starting seed checked"
summary: "Euclid and Webb found a quasar 630 million years after the Big Bang. Its printed numbers fit together, and black hole spin decides how big the seed had to be."
tools: [accretion-disks, cosmology-calculator, magnitude-flux-converter]
updated: 2026-12-28
published: 2026-12-29
sources:
  - "Wolf, J. et al. (2026), Euclid: Discovery of a quasar at z = 8.13 hosting a 360-million-solar-mass black hole, Astronomy & Astrophysics 715, A356. Licence CC BY 4.0, checked on the article page, 2026-12-28. Values used: redshift, cosmology, Hβ width, luminosities, bolometric correction, flux at 1450 Å, black hole masses, Eddington ratios, growth assumptions, survey areas."
  - "Most distant quasar, reported by ScienceDaily, 26 December 2026."
  - "Thin disk with relativity: Novikov and Thorne (1973); Page and Thorne (1974), ApJ 191, 499. Orbits around a spinning hole: Bardeen, Press and Teukolsky (1972), ApJ 178, 347."
  - "Our simplifications: spin and growth rate are held fixed, the hole grows by gas only, and the disk light is averaged over all directions with no dust."
paper:
  title: "Euclid: Discovery of a quasar at z = 8.13 hosting a 360-million-solar-mass black hole"
  authors: "Wolf J, Belladitta S, Yang D, Guarneri F, Bañados E, Hennawi JF, Schindler J-T, Hviding RE, Jahnke K, Mortlock DJ et al."
  journal: "Astronomy & Astrophysics"
  year: 2026
  doi: "10.1051/0004-6361/202662243"
  url: "https://www.aanda.org/articles/aa/full_html/2026/11/aa62243-26/aa62243-26.html"
  licence: "CC BY 4.0"
  reviewed: true
---

A quasar is a giant black hole swallowing gas so fast that the hot gas outshines its whole galaxy. The Euclid space telescope has found one whose light left about 630 million years after the Big Bang, the most distant quasar confirmed so far. Its black hole already weighed about 360 million Suns. How could it grow that big so soon? We rebuilt the paper's main numbers, then tested the answer with the [[accretion-disks]] tool, the [[cosmology-calculator]] and the [[magnitude-flux-converter]].

## The paper in brief

- **The object.** It is called J1504+6252. Euclid's images picked it out, and other telescopes, including Webb, took its **spectrum**, which spreads its light out by wavelength.
- **The distance.** Its redshift is **8.129**: every wave has been stretched 9.129 times. It is the first quasar confirmed beyond redshift 8.
- **The black hole.** Gas near the hole moves at thousands of kilometres a second. That speed and the brightness give a mass. Five versions of the method give **210 to 780 million Suns**.
- **The appetite.** It shines at **12 to 44 %** of the Eddington limit, the brightness at which light pushes gas away as hard as gravity pulls it in.
- **The puzzle.** The authors say it needed a heavy starting black hole, or very efficient early growth. They cannot yet tell which.

## Checked with the tools

These are **our calculations** from numbers printed in the paper. We did not process any telescope data.

**Step 1: do the printed numbers agree?**

| Quantity | Paper | Our calculation |
|---|---|---|
| Age of the universe at redshift 8.129 | about 630 million years | **626 million years** |
| Earlier than the last record (redshift 7.77) by | about 39 million years | **38.8 million years** |
| Ultraviolet brightness (absolute magnitude at 1450 Å) | −24.08 | **−24.08** |
| Total light, log₁₀ of erg/s | 46.08 | **46.08** |
| Black hole mass, log₁₀ of Suns | 8.56 | **8.56** |
| Share of the Eddington limit | 0.26 | **0.26** |

All six match. The mass comes from the paper's formula, with a gas speed of 3,160 km/s and its brightness at 5100 Å. The uncertainty is still large: the paper gives ±0.43 in the logarithm, a factor of about **2.7** either way.

**Step 2: how big was the seed?** The paper starts the clock at redshift 20, when the universe was 179 million years old. That leaves **446 million years** to grow.

A black hole cannot keep everything it pulls in. Some of the gas's energy leaves as light, and that share is the **efficiency**. With the paper's 10 %, a hole feeding at the Eddington limit grows 2.7 times bigger every **50 million years**. There is time for about 9 such steps.

- For a final mass of 360 million Suns, the seed must be about **49,000 Suns**.
- Across the paper's range of masses it is **29,000 to 104,000 Suns**. The paper says about 100,000, which is the same order.
- At today's 26 % rate the hole would have grown only **10 times** in all that time. So it must have eaten faster before, or started very heavy.

**Step 3: spin changes the answer.** Efficiency is not a free choice. It depends on how fast the black hole spins, because gas can orbit closer to a spinning hole and gives up more energy as light. Our tool works that out:

| Spin | Efficiency | Time to grow 2.7 times | Seed needed at full speed |
|---|---|---|---|
| 0 | 5.7 % | 27 million years | **29 Suns** |
| 0.674 | 10.0 % | 50 million years | **48,000 Suns** |
| 0.9 | 15.6 % | 83 million years | **1.7 million Suns** |
| 0.998 | 32.1 % | 213 million years | **45 million Suns** |

<!-- fig:seed -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 328" role="img" aria-label="The starting mass needed to reach 360 million Suns rises steeply with spin. At full speed it goes from about 29 Suns with no spin to 49,000 at spin 0.67 and 45 million at spin 0.998." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Starting mass needed at redshift 20</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Starting mass needed at redshift 20</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--line)"/><text x="52" y="286" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">1k</text><line x1="58" x2="546" y1="166" y2="166" style="stroke:var(--line)"/><text x="52" y="170" text-anchor="end" style="fill:var(--muted)">100k</text><line x1="58" x2="546" y1="108" y2="108" style="stroke:var(--line)"/><text x="52" y="112" text-anchor="end" style="fill:var(--muted)">10M</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1B</text><line x1="58" x2="58" y1="282" y2="286" style="stroke:var(--muted)"/><text x="58" y="299" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="282" y2="286" style="stroke:var(--muted)"/><text x="155.6" y="299" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="253.2" x2="253.2" y1="282" y2="286" style="stroke:var(--muted)"/><text x="253.2" y="299" text-anchor="middle" style="fill:var(--muted)">0.4</text><line x1="350.8" x2="350.8" y1="282" y2="286" style="stroke:var(--muted)"/><text x="350.8" y="299" text-anchor="middle" style="fill:var(--muted)">0.6</text><line x1="448.4" x2="448.4" y1="282" y2="286" style="stroke:var(--muted)"/><text x="448.4" y="299" text-anchor="middle" style="fill:var(--muted)">0.8</text><line x1="546" x2="546" y1="282" y2="286" style="stroke:var(--muted)"/><text x="546" y="299" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--muted)"/><text x="302" y="320" text-anchor="middle" style="fill:var(--ink)">Black hole spin</text><text transform="translate(14 166) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Starting mass (Suns)</text><line x1="386.9" x2="386.9" y1="50" y2="282" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="382.9" y="262" text-anchor="end" style="fill:var(--muted)">efficiency 10 %</text><path d="M58 268.5L67.8 266.1L77.5 263.6L87.3 261.1L97 258.6L106.8 256.1L116.6 253.6L126.3 251.1L136.1 248.5L145.8 246L155.6 243.4L165.4 240.8L175.1 238.2L184.9 235.5L194.6 232.9L204.4 230.2L214.2 227.5L223.9 224.8L233.7 222.1L243.4 219.4L253.2 216.6L263 213.8L272.7 211L282.5 208.1L292.2 205.2L302 202.3L311.8 199.3L321.5 196.3L331.3 193.3L341 190.2L350.8 187.1L360.6 184L370.3 180.7L380.1 177.5L389.8 174.1L399.6 170.8L409.4 167.3L419.1 163.7L428.9 160.1L438.6 156.3L448.4 152.5L458.2 148.5L467.9 144.3L477.7 139.9L487.4 135.3L497.2 130.4L507 125.1L516.7 119.2L521.6 115.9L526.5 112.4L531.4 108.3L536.2 103.6L538.7 100.9L541.1 97.6L543.6 93.2L545 89.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 165.7L67.8 164.4L77.5 163.2L87.3 161.9L97 160.7L106.8 159.4L116.6 158.2L126.3 156.9L136.1 155.6L145.8 154.4L155.6 153.1L165.4 151.8L175.1 150.5L184.9 149.2L194.6 147.8L204.4 146.5L214.2 145.1L223.9 143.8L233.7 142.4L243.4 141.1L253.2 139.7L263 138.3L272.7 136.9L282.5 135.4L292.2 134L302 132.5L311.8 131L321.5 129.5L331.3 128L341 126.5L350.8 124.9L360.6 123.4L370.3 121.7L380.1 120.1L389.8 118.4L399.6 116.8L409.4 115L419.1 113.2L428.9 111.4L438.6 109.5L448.4 107.6L458.2 105.6L467.9 103.5L477.7 101.4L487.4 99L497.2 96.6L507 93.9L516.7 91L521.6 89.4L526.5 87.6L531.4 85.6L536.2 83.2L538.7 81.8L541.1 80.2L543.6 78L545 76" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 116.3L67.8 115.6L77.5 115L87.3 114.3L97 113.7L106.8 113L116.6 112.4L126.3 111.7L136.1 111.1L145.8 110.4L155.6 109.7L165.4 109L175.1 108.4L184.9 107.7L194.6 107L204.4 106.3L214.2 105.6L223.9 104.9L233.7 104.2L243.4 103.5L253.2 102.8L263 102L272.7 101.3L282.5 100.5L292.2 99.8L302 99L311.8 98.3L321.5 97.5L331.3 96.7L341 95.9L350.8 95.1L360.6 94.3L370.3 93.4L380.1 92.6L389.8 91.7L399.6 90.8L409.4 89.9L419.1 89L428.9 88.1L438.6 87.1L448.4 86.1L458.2 85L467.9 84L477.7 82.8L487.4 81.6L497.2 80.4L507 79L516.7 77.4L521.6 76.6L526.5 75.7L531.4 74.6L536.2 73.4L538.7 72.7L541.1 71.8L543.6 70.7L545 69.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">always full speed</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">half the time</text><line x1="326" x2="338" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:6 4"/><text x="342" y="40" style="fill:var(--muted)">at today’s 26 %</text><text class="fibub-mark" x="546" y="320" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Starting mass needed at redshift 20 to reach 10^8.56 Suns by redshift 8.129. The spin sets the efficiency, from the Accretion disks tool. Spin is held fixed for the whole time, which is our simplification. k is thousand, M million, B billion.</figcaption></figure>
<!-- /fig:seed -->

This is a huge range. A hole that never spins could start from the remains of a single large star. A fast-spinning one would need a seed of millions of Suns. The paper's 10 % quietly stands for a spin of about 0.67.

The no-spin case is a limit, not a likely history. Gas that keeps falling in from one direction spins a hole up. Staying slow would need gas arriving from many directions, and non-stop feeding for 446 million years is demanding too. With feeding only half the time, the 10 % case needs a seed of **4.2 million Suns**.

**Step 4: does the light look like a disk?** We gave the tool the paper's mass and total light, and asked how bright a plain disk should be at three wavelengths. Nothing was fitted.

| Wavelength at the quasar | Measured | Disk, no spin | Disk, spin 0.674 |
|---|---|---|---|
| 1450 Å | 45.59 | **45.70** | **45.62** |
| 3000 Å | 45.51 | **45.44** | **45.31** |
| 5100 Å | 45.30 | **45.19** | **45.05** |

The values are log₁₀ of erg/s. The no-spin disk lands within **0.12**, or about 30 %, at every point.

<!-- fig:disk -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 328" role="img" aria-label="Both disk curves fall from the ultraviolet to the red. The three measured points lie within about 0.12 of the no-spin curve, below it at 1450 ångströms and above it at 3000 and 5100." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The disk model against the measured light</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The disk model against the measured light</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">45</text><line x1="58" x2="546" y1="151.5" y2="151.5" style="stroke:var(--line)"/><text x="52" y="155.5" text-anchor="end" style="fill:var(--muted)">45.5</text><line x1="58" x2="546" y1="79" y2="79" style="stroke:var(--line)"/><text x="52" y="83" text-anchor="end" style="fill:var(--muted)">46</text><line x1="58" x2="58" y1="282" y2="286" style="stroke:var(--muted)"/><text x="58" y="299" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="282" y2="286" style="stroke:var(--muted)"/><text x="180" y="299" text-anchor="middle" style="fill:var(--muted)">2,000</text><line x1="302" x2="302" y1="282" y2="286" style="stroke:var(--muted)"/><text x="302" y="299" text-anchor="middle" style="fill:var(--muted)">4,000</text><line x1="424" x2="424" y1="282" y2="286" style="stroke:var(--muted)"/><text x="424" y="299" text-anchor="middle" style="fill:var(--muted)">6,000</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--muted)"/><text x="302" y="320" text-anchor="middle" style="fill:var(--ink)">Wavelength at the quasar (Å)</text><text transform="translate(14 166) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Light output, log₁₀ (erg/s)</text><path d="M76.3 229.5L77.2 217L78.1 205.6L79.1 195L80.1 185.3L81.2 176.4L82.3 168.3L83.6 160.9L84.8 154.1L86.1 148L87.5 142.5L88.9 137.6L90.4 133.2L92 129.5L93.6 126L95.4 123.1L97.2 120.6L99.1 118.4L101.1 116.7L103.2 115.3L105.4 114.2L107.7 113.4L110.2 112.9L112.7 112.8L115.3 112.8L118.1 113.1L121.1 113.5L124.1 114.2L127.4 115.1L130.7 116.3L134.3 117.4L138 118.9L141.9 120.3L146 122.1L150.3 123.8L154.7 125.8L159.5 127.9L164.4 129.9L169.6 132.2L175.1 134.5L180.8 137L186.8 139.5L193.1 142.1L199.6 144.7L206.5 147.4L213.7 150.2L221.4 153.1L229.3 156L237.6 158.9L246.4 161.9L255.6 165L265.2 168L275.3 171.2L285.9 174.4L297 177.6L308.6 180.8L320.9 184.1L333.7 187.5L347.1 190.8L361.2 194.1L376 197.6L391.5 200.9L407.8 204.4L424.8 207.9L442.7 211.4L461.4 214.9L481.1 218.5L501.7 222L523.3 225.6L546 229.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M76.3 164.7L77.2 157.4L78.1 150.9L79.1 145.1L80.1 139.8L81.2 135.1L82.3 130.9L83.6 127.1L84.8 124L86.1 121.2L87.5 118.9L88.9 116.8L90.4 115.3L92 113.9L93.6 112.9L95.4 112.3L97.2 111.9L99.1 111.8L101.1 111.9L103.2 112.3L105.4 112.9L107.7 113.7L110.2 114.7L112.7 115.7L115.3 117L118.1 118.4L121.1 120L124.1 121.8L127.4 123.7L130.7 125.5L134.3 127.7L138 129.9L141.9 132.1L146 134.5L150.3 137L154.7 139.5L159.5 142.1L164.4 144.7L169.6 147.4L175.1 150.3L180.8 153.1L186.8 156L193.1 159L199.6 162.1L206.5 165.1L213.7 168.2L221.4 171.4L229.3 174.6L237.6 177.7L246.4 180.9L255.6 184.3L265.2 187.6L275.3 190.9L285.9 194.3L297 197.6L308.6 201.1L320.9 204.6L333.7 208.1L347.1 211.5L361.2 215L376 218.5L391.5 222.1L407.8 225.6L424.8 229.2L442.7 232.8L461.4 236.5L481.1 240.1L501.7 243.7L523.3 247.3L546 251" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><circle cx="146.5" cy="139" r="5" style="fill:var(--ink);opacity:1"/><circle cx="241" cy="150.1" r="5" style="fill:var(--ink);opacity:1"/><circle cx="369.1" cy="180.5" r="5" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">disk, no spin</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="193.6" y="40" style="fill:var(--muted)">disk, spin 0.674</text><circle cx="323.8" cy="36" r="4" style="fill:var(--ink)"/><text x="334.8" y="40" style="fill:var(--muted)">measured</text><text class="fibub-mark" x="546" y="320" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Curves: a thin disk with the paper’s mass and total light, not fitted to the points. Points: the paper’s luminosities at 3000 and 5100 Å, and our conversion of its printed flux at 1450 Å.</figcaption></figure>
<!-- /fig:disk -->

The measured light is a little redder than either disk. Dust could do that, and so could extra light from the surrounding gas. This is not a measurement of the spin: the total light we put in was itself estimated from the 5100 Å brightness, and tilt alone can shift the curve by more than the gap between the two.

## How we made the graphs

The script `scripts/blog-figures/euclid-most-distant-quasar-redshift-8-13-black-hole-mass-seed-and-disk-light-checked.mjs` uses `efficiency`, `disk` and `spectrum` from `src/lib/sci/accretion-disks.ts`, which powers the Accretion disks tool, and `cosmology` from `src/lib/sci/cosmo.ts`, which powers the Cosmology calculator. The redshift, masses, light and starting redshift are the paper's. The growth sum is ours: the time to grow 2.7 times is the efficiency, divided by one minus the efficiency, times 450 million years.

## How we test the maths

`tests/sci-tools/accretion-disks.mjs` holds the tool to a published efficiency of **0.18 at spin 0.9375**, and to an inner edge of 6, 1 and 9 gravitational radii for no spin and for the fastest spin each way. `tests/sci.mjs` checks that the Cosmology calculator gives the Planck age of the universe, **13.787 billion years**. This article adds checks for the efficiency at spin 0.998, the 1450 Å disk light and the age at redshift 8.129.

## Check it yourself

1. Open the [[cosmology-calculator]]. Set *H0* to **67.66** and *Ωm* to **0.3111**, untick *Include radiation*, and type a *Redshift z* of **8.129**. The age of the universe then is **0.626 billion years**.
2. Type **20** instead. The age is about **0.18 billion years**, so the hole had about 446 million years to grow.
3. Open the [[accretion-disks]] tool. Type a *Mass* of **3.63e8** and an *L ÷ L_Edd* of **0.263**, and leave the *Spin* at **0**. The efficiency is **5.72 %**.
4. Change the *Spin* to **0.998**. The efficiency rises to **32.1 %**.
5. Work out the growth time: 0.0572 ÷ 0.9428 × 450 is about **27 million years**, and 0.321 ÷ 0.679 × 450 is about **213 million years**.

## What researchers can use it for

- **Test a growth story** by swapping the usual 10 % for the efficiency of a real spin.
- **Check a table of masses**: width, brightness and Eddington ratio should lead back to each other.
- **Compare a quasar's colour** with a plain disk of the same mass before blaming dust.
- **Teach** why early black holes are a puzzle, with one time limit and one formula.

## The fine print

- "Most distant" is for quasars with a confirmed spectrum. Fainter growing black holes may lie farther away, such as the little red dot in [[blog:discoveries/ember-most-distant-little-red-dot-redshift-10-36-line-fluxes-colour-and-age-checked|our article on EMBER]].
- The mass methods are tuned on nearby galaxies. Using them this early in the universe is an assumption.
- The paper also considers feeding above the Eddington limit, and black holes left from the Big Bang itself. We did not test those.
- Mergers with other black holes add mass too. The paper judges that they are unlikely to be enough alone.
