---
title: "Little red dots as globular clusters in formation: the number density, the star and the mass loss checked"
summary: "A 2026 paper argues Webb's little red dots are newborn globular clusters, each lit by one supermassive star. We recompute its 0.3 per cubic megaparsec and show what that number rests on."
tools: [numerical-methods, blackbody-calculator, cosmology-calculator, uncertainty-calculator]
updated: 2026-12-23
published: 2026-12-24
sources:
  - "Chisholm, J., Berg, D. A., Boylan-Kolchin, M., de Graaff, A., Furtak, L. J., Kokorev, V., Matthee, J., Muñoz, J. B., Naidu, R. P. and Sander, A. A. C. (2026), Little Red Dots as Globular Clusters in Formation, The Astrophysical Journal Letters 1004, L4, doi:10.3847/2041-8213/ae6dae. Licence CC BY 4.0, checked in the publisher's Crossref record, 2026-12-23; no correction recorded. Numbers read in the authors' version, arXiv:2602.15935v2: UV luminosity function with faint-end slope −1.5 ± 0.4, M* = −20.7 ± 0.7 and φ* = (5 ± 2) × 10⁻⁶ per Mpc³ (which the paper takes from Kokorev et al.), integrated from M_UV = −23 to −15; about 1 × 10⁻⁴ per Mpc³ at any moment; 1 million year lifetime; redshifts 2 to 10; about 0.3 per Mpc³ in total, 0.1 if 30 % survive; 150 clusters per large galaxy × 0.005 galaxies per Mpc³; 16 % of the UV light from the cluster; 10⁵ Suns of mass loss; H0 = 67.4, Ωm = 0.315; the example star of 10^5.5 Suns with a radius of 1,000 au and escape speed above 750 km/s; the 7,000 K model of 53,956 Suns and 10⁹ solar luminosities."
  - "Press coverage: ScienceDaily, 21 December 2026, on the little red dots study."
  - "Our assumptions, not the paper's: independent, normal errors on the three luminosity function numbers; a constant mass loss that is the same for every cluster; hydrogen makes up 75 % of the star and releases 0.7 % of its mass as energy."
paper:
  title: "Little Red Dots as Globular Clusters in Formation"
  authors: "Chisholm J, Berg DA, Boylan-Kolchin M, de Graaff A, Furtak LJ, Kokorev V, Matthee J, Muñoz JB, Naidu RP, Sander AAC"
  journal: "The Astrophysical Journal Letters"
  year: 2026
  doi: "10.3847/2041-8213/ae6dae"
  url: "https://doi.org/10.3847/2041-8213/ae6dae"
  licence: "CC BY 4.0"
  reviewed: true
---

The James Webb Space Telescope keeps finding **little red dots**: tiny, very red points of light from the first two billion years or so of cosmic history. Many astronomers think they are growing black holes. A 2026 paper back in the news this week makes a different case: each could be a **globular cluster being born**, outshone for about a million years by a single supermassive star. Part of the argument is a head count, and a head count can be checked. We redid it with the [[numerical-methods|Numerical methods teacher]], the [[blackbody-calculator]], the [[cosmology-calculator]] and the [[uncertainty-calculator]]. For a different kind of little red dot, see our piece on [[blog:discoveries/radio-bright-little-red-dot-analog-radio-luminosity-from-3ghz-flux|a radio-bright nearby one]].

## The paper in brief

- **The idea.** Globular clusters are tight balls of old stars; the Milky Way has about 150. Their odd chemistry has long suggested that a star of more than 10,000 Suns once polluted them. Such a star would be huge, cool and red, much like a little red dot.
- **The count.** Adding up the observed dots gives about **1 × 10⁻⁴ per cubic megaparsec** (Mpc³) at any one moment. If each shines for only about 1 million years, many generations came and went, and the total made between redshifts 10 and 2 is about **0.3 per Mpc³**. Globular clusters today number about **0.8 per Mpc³**.
- **The masses.** Turned into cluster masses and allowed to lose some stars, the dots end up with a typical mass near 10^5.3 Suns, like real globular clusters.
- **The caution.** The authors call the counts order-of-magnitude estimates and say that no definitive conclusion can be made yet.

## Checked with the tools

Everything here is **our recomputation** from numbers stated in the paper. We did not fit any Webb data.

**Step 1: the dots visible at one moment.** The paper describes how many dots there are at each ultraviolet brightness with a Schechter function, a power law that cuts off at the bright end. Integrating it with Simpson's rule from magnitude −23 to −15 gives **1.21 × 10⁻⁴ per Mpc³**, the paper's 1 × 10⁻⁴.

**Step 2: the total ever made.** In the paper's cosmology the universe is 0.472 billion years old at redshift 10 and 3.273 at redshift 2, a span of **2.80 billion years**. That is room for 2,801 generations of 1 million years, so the total is **0.34 per Mpc³**, against the paper's 0.3. It depends on the redshift range:

| Dots form between | Time available | Total formed |
|---|---|---|
| z = 10 and 2 (paper) | 2.80 billion years | 0.34 per Mpc³ |
| z = 10 and 3 | 1.67 billion years | 0.20 per Mpc³ |
| z = 8 and 4 | 0.90 billion years | 0.11 per Mpc³ |

About **62 %** of the total comes from between redshifts 4 and 2, because that is where most of the time is. The calculation assumes that dots are as common there as earlier on, so counts of dots at redshift 2 to 4 are the most useful test of this step.

**Step 3: the faint end carries the count.** Only **32 %** of the dots are brighter than magnitude −17. The rest sit on the faint slope, −1.5 ± 0.4. A slope of −1.1 gives a total of 0.09, and −1.9 gives 1.7 (Figure 1).

<!-- fig:total -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Total number of little red dots formed per cubic megaparsec between redshift 10 and 2, against the faintest UV magnitude included, for three faint-end slopes. At magnitude -15 the slopes -1.1, -1.5 and -1.9 give 0.09, 0.34 and 1.7." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The total depends on the faintest objects counted</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The total depends on the faintest objects counted</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0.001</text><line x1="58" x2="546" y1="206.7" y2="206.7" style="stroke:var(--line)"/><text x="52" y="210.7" text-anchor="end" style="fill:var(--muted)">0.01</text><line x1="58" x2="546" y1="141.4" y2="141.4" style="stroke:var(--line)"/><text x="52" y="145.4" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="76.1" y2="76.1" style="stroke:var(--line)"/><text x="52" y="80.1" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">-21</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">-20</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">-19</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">-18</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">-17</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">-16</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">-15</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Faintest UV magnitude counted (fainter to the right)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total formed (per Mpc³)</text><path d="M58 263.6L68.8 255.5L79.7 247.9L90.5 240.8L101.4 234.2L112.2 228L123.1 222.2L133.9 216.7L144.8 211.5L155.6 206.7L166.4 202L177.3 197.6L188.1 193.4L199 189.4L209.8 185.6L220.7 181.9L231.5 178.3L242.4 174.9L253.2 171.6L264 168.5L274.9 165.4L285.7 162.4L296.6 159.5L307.4 156.7L318.3 154L329.1 151.3L340 148.7L350.8 146.2L361.6 143.7L372.5 141.3L383.3 138.9L394.2 136.5L405 134.2L415.9 131.9L426.7 129.7L437.6 127.5L448.4 125.3L459.2 123.2L470.1 121.1L480.9 119L491.8 116.9L502.6 114.8L513.5 112.8L524.3 110.8L535.2 108.8L546 106.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 270.4L68.8 261.1L79.7 252.4L90.5 244.1L101.4 236.4L112.2 229.1L123.1 222.1L133.9 215.5L144.8 209.2L155.6 203.2L166.4 197.5L177.3 191.9L188.1 186.6L199 181.5L209.8 176.5L220.7 171.8L231.5 167.1L242.4 162.6L253.2 158.2L264 153.9L274.9 149.7L285.7 145.6L296.6 141.6L307.4 137.6L318.3 133.7L329.1 129.9L340 126.2L350.8 122.5L361.6 118.8L372.5 115.2L383.3 111.6L394.2 108.1L405 104.6L415.9 101.2L426.7 97.7L437.6 94.3L448.4 90.9L459.2 87.6L470.1 84.2L480.9 80.9L491.8 77.6L502.6 74.3L513.5 71L524.3 67.8L535.2 64.5L546 61.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 256.5L68.8 249.4L79.7 243L90.5 237L101.4 231.4L112.2 226.3L123.1 221.6L133.9 217.1L144.8 213L155.6 209.1L166.4 205.5L177.3 202.1L188.1 199L199 195.9L209.8 193.1L220.7 190.4L231.5 187.9L242.4 185.5L253.2 183.2L264 181L274.9 178.9L285.7 176.9L296.6 175L307.4 173.2L318.3 171.5L329.1 169.8L340 168.2L350.8 166.6L361.6 165.1L372.5 163.6L383.3 162.2L394.2 160.9L405 159.6L415.9 158.3L426.7 157L437.6 155.8L448.4 154.7L459.2 153.5L470.1 152.4L480.9 151.3L491.8 150.2L502.6 149.2L513.5 148.2L524.3 147.2L535.2 146.2L546 145.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 84.3L546 84.3" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">faint slope −1.5</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="215.2" y="40" style="fill:var(--muted)">−1.9</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:2 3"/><text x="270" y="40" style="fill:var(--muted)">−1.1</text><line x1="308.8" x2="320.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="324.8" y="40" style="fill:var(--muted)">globular clusters today</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Our integral of the paper's luminosity function, turned into a total formed between redshifts 10 and 2 for a 1-million-year lifetime. The grey line, 0.75, is the paper's estimate of globular clusters today (150 per large galaxy × 0.005 galaxies per Mpc³).</figcaption></figure>
<!-- /fig:total -->

Varying all three luminosity function numbers at once, 20,000 times, puts the middle 68 % of totals between **0.07 and 1.7 per Mpc³**. This is probably too wide, because we treated the errors as independent and fitted slopes and cut-offs usually move together. The globular cluster value of 0.75 falls well inside. So the counts **allow** the idea, but they are too loose to prove it.

**Step 4: does the star make sense?** The paper's example star has 10^5.5 (about 316,000) Suns of mass and a radius of 1,000 au. Shining at the Eddington limit, where light pressure balances gravity, it would give **1.04 × 10¹⁰** solar luminosities. Spread over that surface, the temperature is **3,970 K**, so it is red, with its peak near 730 nm. The escape speed from its surface is **749 km/s**, matching the paper's "above 750".

The lifetime can be bounded too. If a star at the Eddington limit burned all of its hydrogen, it would last **2.4 million years** whatever its mass. The assumed 1 million years is therefore reasonable. A longer life would lower the total: at 2 million years it halves to 0.17.

**Step 5: can the masses match?** With the paper's conversion from light to mass, magnitudes −15 to −23 mean birth masses of 10^4.1 to 10^7.3 Suns, in line with its 10⁴ to 10⁷. We then took 100,000 Suns from every cluster, the paper's figure for 13 billion years of slow loss. Those born lighter vanish. **27 % survive**, close to the 30 % the paper uses as an example, which leaves about 0.09 per Mpc³.

The steadily falling birth curve also becomes a hump that peaks at **10^5.2 Suns** (Figure 2). Real globular clusters peak at 10^5.3. The position follows the mass loss: half as much moves the peak to 10^4.95, and twice as much to 10^5.45. So the match supports the chosen loss as much as it supports the dots.

<!-- fig:hump -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Cluster mass function at birth, falling steadily with mass, and after every cluster loses 100,000 solar masses: a hump that peaks at log mass 5.2, close to the observed 5.3." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Losing 100,000 Suns turns a falling curve into a hump</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Losing 100,000 Suns turns a falling curve into a hump</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="191.3" y2="191.3" style="stroke:var(--line)"/><text x="52" y="195.3" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">4.5</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">5.5</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">6.5</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">log₁₀ cluster mass (Suns)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Clusters per Mpc³ per factor of 10</text><line x1="269.5" x2="269.5" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="273.5" y="62" text-anchor="start" style="fill:var(--muted)">observed peak, 5.3</text><path d="M58 89.8L64.5 97.6L71 105L77.5 112.2L84 119L90.5 125.5L97 131.8L103.5 137.7L110.1 143.4L116.6 148.8L123.1 154L129.6 159L136.1 163.7L142.6 168.3L149.1 172.6L155.6 176.8L162.1 180.8L168.6 184.5L175.1 188.2L181.6 191.7L188.1 195L194.6 198.2L201.1 201.2L207.7 204.1L214.2 206.9L220.7 209.6L227.2 212.2L233.7 214.6L240.2 217L246.7 219.3L253.2 221.4L259.7 223.5L266.2 225.5L272.7 227.4L279.2 229.3L285.7 231L292.2 232.7L298.7 234.4L305.3 236L311.8 237.5L318.3 238.9L324.8 240.3L331.3 241.7L337.8 243L344.3 244.2L350.8 245.4L357.3 246.6L363.8 247.7L370.3 248.8L376.8 249.8L383.3 250.8L389.8 251.7L396.3 252.6L402.9 253.5L409.4 254.3L415.9 255.1L422.4 255.8L428.9 256.5L435.4 257.2L441.9 257.8L448.4 258.3L454.9 258.8L461.4 259.3L467.9 259.7L474.4 260.1L480.9 260.5L487.4 260.8L493.9 261L500.5 261.2L507 261.4L513.5 261.6L520 261.7L526.5 261.8L533 261.8L539.5 261.9L546 261.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 257.5L64.5 257.1L71 256.7L77.5 256.3L84 255.9L90.5 255.4L97 254.9L103.5 254.4L110.1 253.8L116.6 253.3L123.1 252.7L129.6 252.1L136.1 251.5L142.6 250.9L149.1 250.2L155.6 249.6L162.1 249L168.6 248.3L175.1 247.7L181.6 247.1L188.1 246.6L194.6 246L201.1 245.5L207.7 245L214.2 244.6L220.7 244.3L227.2 244L233.7 243.7L240.2 243.5L246.7 243.4L253.2 243.4L259.7 243.4L266.2 243.4L272.7 243.6L279.2 243.8L285.7 244.1L292.2 244.4L298.7 244.8L305.3 245.2L311.8 245.7L318.3 246.2L324.8 246.8L331.3 247.4L337.8 248L344.3 248.6L350.8 249.3L357.3 250L363.8 250.6L370.3 251.3L376.8 252L383.3 252.7L389.8 253.4L396.3 254L402.9 254.7L409.4 255.3L415.9 256L422.4 256.6L428.9 257.1L435.4 257.7L441.9 258.2L448.4 258.7L454.9 259.1L461.4 259.6L467.9 259.9L474.4 260.3L480.9 260.6L487.4 260.8L493.9 261.1L500.5 261.3L507 261.4L513.5 261.6L520 261.7L526.5 261.8L533 261.8L539.5 261.9L546 261.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="74" y="40" style="fill:var(--muted)">at birth</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">after losing 10⁵ Suns each</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Our calculation. Dashed: birth masses from the luminosity function, using the paper's light-to-mass conversion. Solid: the same clusters after each loses 100,000 Suns, the paper's mass loss.</figcaption></figure>
<!-- /fig:hump -->

| Quantity | Paper | Tool gives |
|---|---|---|
| Dots at one moment | about 1 × 10⁻⁴ per Mpc³ | 1.21 × 10⁻⁴ |
| Total formed, z = 10 to 2 | about 0.3 per Mpc³ | 0.34 |
| Left after losses | about 0.1 per Mpc³ (30 %) | 0.09 (27 %) |
| Globular clusters today | about 0.8 per Mpc³ | 150 × 0.005 = 0.75 |
| Peak of the mass curve | 10^5.3 Suns | 10^5.2 Suns |
| Escape speed of the star | above 750 km/s | 749 km/s |

The survivors in this version are about **eight times fewer** than today's globular clusters. Given the spread in Step 3 that is not a contradiction, but it is the gap that better counts of faint dots will have to close.

## How we made the graphs

The script `scripts/blog-figures/little-red-dots-globular-clusters-in-formation-number-density-lifetime-and-mass-loss-checked.mjs` integrates the luminosity function with `simpson` from `src/lib/sci/numerics.ts` (the Numerical methods teacher). Ages come from `cosmology` in `src/lib/sci/cosmo.ts` (the Cosmology calculator), random draws from `rng` in `src/lib/sci/uncertainty.ts` (the Uncertainty calculator), and the radius and luminosity constants from `src/lib/sci/blackbody.ts` (the Blackbody calculator). The luminosity function, limits, lifetime, light-to-mass conversion and mass loss are the paper's. The script prints the numbers used here.

## How we test the maths

`tests/sci-tools/numerical-methods.mjs` checks Simpson's rule against SciPy for 2 to 64 intervals. This article adds a check that the little red dot integral gives **121.03 per million Mpc³**, and 39.04 down to magnitude −17. `tests/sci-tools/blackbody-calculator.mjs` checks the blackbody integrals against a brute-force sum. The Cosmology calculator's ages are compared in `tests/sci.mjs` with universes that have exact answers. They run with the site's test suite.

## Check it yourself

On the [[numerical-methods|Numerical methods teacher]] page:

1. Press **Integrals**.
2. In *Integrate f(x) =* type `4.605*10^(0.2*(x+20.7))*exp(-10^(-0.4*(x+20.7)))`. This is the luminosity function in dots per million Mpc³ per magnitude, with x as the magnitude.
3. Set *From a* to **-23**, *To b* to **-15** and *Intervals n* to **32**.
4. Simpson's rule gives about **121.03**, or 1.21 × 10⁻⁴ per Mpc³. Set *To b* to **-17** and it drops to **39.04**.

On the [[cosmology-calculator]], choose *My own values* with H0 = **67.4** and Ωm = **0.315**. The age of the universe is about **3.27** billion years at redshift 2 and **0.47** at redshift 10. The gap, 2,801 million years, times 1.21 × 10⁻⁴ is 0.34.

On the [[blackbody-calculator]], type a temperature of **4000** K and a radius of **215032** Suns, which is 1,000 au. The luminosity is about **1.07 × 10¹⁰** Suns, right at the Eddington limit of a star of 10^5.5 Suns.

## What researchers can use it for

- **Turn a luminosity function into a number density** and see how much of it rests on the faint limit.
- **Convert a snapshot into a total.** Any short-lived object, from quasars to starbursts, needs the same step: number seen ÷ lifetime × time available.
- **Test a proposed star or photosphere** by asking whether its mass, radius, temperature and luminosity agree.
- **Find what drives the error** before arguing about a match of a factor of two or three.

## The fine print

- This checks whether the paper's arithmetic hangs together. It does not test whether little red dots are star clusters or black holes, which needs spectra.
- We assumed the same mass loss for every cluster and no change with redshift. Real losses depend on orbit and environment.
- The hydrogen lifetime is an upper limit. Such a star may collapse or blow away its mass much sooner.
- We read the authors' arXiv version; the journal's own page was used only through its licence record.
