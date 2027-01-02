---
title: "TRAPPIST-1's ultraviolet light could make a lifeless planet look alive: the gas budget and JWST transits, checked"
summary: "A model shows uncertain ultraviolet light from TRAPPIST-1 can put methane and ozone together on a lifeless planet. We check the gas budget and JWST's odds."
seoTitle: "TRAPPIST-1 e false signs of life: gas budget checked"
seoDescription: "Uncertain ultraviolet light from TRAPPIST-1 can put methane and ozone together on a lifeless planet. We check the carbon monoxide budget and JWST transits."
tools: [transmission-spectra, gas-law-calculator, em-spectrum]
updated: 2027-01-02
published: 2027-01-03
sources:
  - "Sneed, E. L., Schwieterman, E. W., Peacock, S. R., Wogan, N. F. and Lyons, T. W. (2026), Ultraviolet-driven Atmospheric Degeneracies Challenge Conventional Biosignature Frameworks for Terrestrial Planets with Ultracool M Dwarf Hosts: an Archean-analog TRAPPIST-1 e Case Study, The Astrophysical Journal 1013, 146, doi:10.3847/1538-4357/aeb937. Licence CC BY 4.0, checked in the Crossref record, 2027-01-02; no correction recorded. Values read in the authors' version, arXiv:2606.05451: 1 bar of air with 0.1 bar of CO₂, 288.4 K at the surface and 180 K in the stratosphere, CO deposition speeds of 1.2 × 10⁻⁴ cm/s (life) and 1.0 × 10⁻⁸ cm/s (no life), surface O₂ of 5.3 % and about 390 ppm in two cases, CO three to four orders of magnitude lower with life."
  - "Planet and star: Agol, E. et al. (2021), Planetary Science Journal 2, 1, as listed by the NASA Exoplanet Archive (read 2027-01-02): planet e 0.920 R⊕ and 0.692 M⊕, transit 0.9293 h; star 0.1192 R☉ and 2,566 K, J = 11.354, K = 10.296."
  - "News coverage: University of California, Riverside, on SciTechDaily, 1 January 2027. Our own assumptions: air of 90 % N₂ and 10 % CO₂ (mean molecular weight 29.6), a distance of 12.43 pc, band widths of 0.3, 0.2 and 0.6 µm, band heights of 2 to 6 scale heights, 25 m² of mirror, 30 % efficiency and a noise floor of 10 ppm per transit."
paper:
  title: "Ultraviolet-driven Atmospheric Degeneracies Challenge Conventional Biosignature Frameworks for Terrestrial Planets with Ultracool M Dwarf Hosts: an Archean-analog TRAPPIST-1 e Case Study"
  authors: "Sneed EL, Schwieterman EW, Peacock SR, Wogan NF, Lyons TW"
  journal: "The Astrophysical Journal"
  year: 2026
  doi: "10.3847/1538-4357/aeb937"
  url: "https://doi.org/10.3847/1538-4357/aeb937"
  licence: "CC BY 4.0"
  reviewed: true
---

Methane and ozone together are one of the best-known signs of life to look for in a planet's air, because they destroy each other and something must keep making both. A paper in *The Astrophysical Journal* now warns that around TRAPPIST-1, a small red star about 40 light-years away, starlight could do the job. Nobody has measured the star's ultraviolet light well, and with one of the four published estimates a **lifeless** planet like TRAPPIST-1 e ends up with both gases. The clue that could tell the two cases apart is **carbon monoxide**. We checked that clue with a simple gas budget, using the [[gas-law-calculator]], and used the [[transmission-spectra]] tool to see how many transits the James Webb Space Telescope (JWST) would need. The [[em-spectrum]] tool turns the ultraviolet bands into photon energies.

## The paper in brief

- **The question.** The authors modelled TRAPPIST-1 e with air like the early Earth's: nitrogen, 10 % carbon dioxide, water vapour and no oxygen-making life. They ran the chemistry with four different estimates of the star's ultraviolet spectrum, both with and without simple microbes.
- **Light changes everything.** For the same supply of methane, swapping the spectrum changes the methane level by about ten times.
- **The false positive.** One spectrum is strong in far-ultraviolet (120 to 175 nm) compared with near-ultraviolet (175 to 312.5 nm). It lets ozone build up beside methane with no life at all, with oxygen at **5.3 %** of the air near the ground.
- **A second route.** Microbes that eat carbon monoxide can also let some oxygen build up, about 390 parts per million (ppm) in one case, though none of them makes oxygen.
- **The tell-tale.** With microbes, carbon monoxide is three to four orders of magnitude lower.

The two ultraviolet bands do different work. Far-ultraviolet photons carry **7.1 to 10.3 eV** and split carbon dioxide well, which frees oxygen. Near-ultraviolet photons carry **4.0 to 7.1 eV** and are better at breaking ozone.

## Checked with the tools

**Is the carbon monoxide clue sound?** Suppose carbon monoxide is lost only at the ground. Its level is then the supply divided by the deposition speed and the number of molecules in each cubic centimetre. Deposition speed says how quickly the surface takes the gas up. At 1 bar and 288.4 K, the gas law gives **2.51 × 10¹⁹** molecules per cm³.

| CO reaching the ground (per cm² per second) | Level, no life | Level, CO-eating microbes |
|---|---|---|
| 10⁹ | 0.40 % | 0.33 ppm |
| 10¹⁰ | 4.0 % | 3.3 ppm |
| 10¹¹ | 40 % | 33 ppm |

<!-- fig:co -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Two parallel lines a factor of 12,000 apart: for the same supply of carbon monoxide, microbes hold it 4.08 orders of magnitude lower." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Carbon monoxide near the ground</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Carbon monoxide near the ground</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">−8</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">−6</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">−4</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">−2</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">CO reaching the ground (log₁₀ per cm² per s)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">CO share of the air (log₁₀)</text><path d="M58 144.4L98.7 137.4L139.3 130.5L180 123.5L220.7 116.6L261.3 109.7L302 102.7L342.7 95.8L383.3 88.9L424 81.9L464.7 75L505.3 68L546 61.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 257.5L98.7 250.6L139.3 243.7L180 236.7L220.7 229.8L261.3 222.9L302 215.9L342.7 209L383.3 202L424 195.1L464.7 188.2L505.3 181.2L546 174.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">no life</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 4"/><text x="150.4" y="40" style="fill:var(--muted)">CO-eating microbes</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Our balance, not the paper's chemistry model: if the ground is the only place CO is lost, its level is supply ÷ (deposition speed × air density). With the paper's two speeds the lines sit 12,000 times apart whatever the supply. On the left axis −2 is 1 % and −6 is one part per million.</figcaption></figure>
<!-- /fig:co -->

The paper's two speeds differ by 12,000 times, so this balance puts the cases **4.08 orders of magnitude** apart whatever the supply. That is the largest gap the ground alone can make. The full model finds three to four, just under our ceiling. That is what we would expect, because chemistry in the air also destroys carbon monoxide and weakens the effect of the ground. So the clue rests mostly on one assumption, the speed at which living and lifeless ground takes up the gas.

**Could JWST see it?** During a transit, starlight passes through the planet's thin ring of air. In the cold 180 K stratosphere, one scale height (the climb over which air thins by 2.7 times) is **6.3 km**. It changes the transit depth by only **10.8 ppm**, on top of 5,007 ppm for the planet itself. A puffy hydrogen atmosphere would give 139 ppm.

| Band 4 scale heights tall (43 ppm) | Transits for 3σ | Transits for 5σ |
|---|---|---|
| Methane, 3.3 µm | 11 | 29 |
| Carbon monoxide, 4.65 µm | 34 | 93 |
| Ozone, 9.65 µm | 68 | 187 |

<!-- fig:transits -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Ozone needs the most transits, then carbon monoxide, then methane; at four scale heights 187, 93 and 29." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Transits JWST would need for 5σ</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Transits JWST would need for 5σ</text><line x1="58" x2="546" y1="235" y2="235" style="stroke:var(--line)"/><text x="52" y="239" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">1,000</text><line x1="95.5" x2="95.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="95.5" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="245.7" x2="245.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="245.7" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="395.8" x2="395.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="395.8" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Height of the band (scale heights)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Transits</text><line x1="58" x2="546" y1="177.5" y2="177.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><path d="M58 137.8L76.8 147.8L95.5 156.3L114.3 163.9L133.1 170.7L151.8 176.8L170.6 182.4L189.4 187.6L208.2 192.3L226.9 196.7L245.7 200.9L264.5 204.8L283.2 208.5L302 212L320.8 215.3L339.5 218.4L358.3 221.5L377.1 224.3L395.8 227L414.6 229.7L433.4 232.2L452.2 234.6L470.9 237L489.7 239.2L508.5 241.4L527.2 243.5L546 245.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 100.5L76.8 110.4L95.5 119L114.3 126.6L133.1 133.3L151.8 139.5L170.6 145.1L189.4 150.2L208.2 155L226.9 159.4L245.7 163.6L264.5 167.5L283.2 171.1L302 174.6L320.8 177.9L339.5 181.1L358.3 184.1L377.1 187L395.8 189.7L414.6 192.3L433.4 194.9L452.2 197.3L470.9 199.6L489.7 201.9L508.5 204.1L527.2 206.2L546 208.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 77.9L76.8 87.8L95.5 96.4L114.3 103.9L133.1 110.8L151.8 116.9L170.6 122.4L189.4 127.6L208.2 132.4L226.9 136.9L245.7 141L264.5 144.9L283.2 148.6L302 152L320.8 155.4L339.5 158.5L358.3 161.5L377.1 164.4L395.8 167.1L414.6 169.7L433.4 172.2L452.2 174.7L470.9 177.1L489.7 179.3L508.5 181.5L527.2 183.6L546 185.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">CH₄ 3.3 µm</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 4"/><text x="172" y="40" style="fill:var(--muted)">CO 4.65 µm</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="270" y="40" style="fill:var(--muted)">O₃ 9.65 µm</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Transits needed with photon noise and a 10 ppm floor only. The band heights are our assumption; each scale height is 10.8 ppm. Ozone is the hardest of the three, because the star is faint at 9.7 µm. The dashed level line marks 60 transits, one full year of them.</figcaption></figure>
<!-- /fig:transits -->

The planet transits about **60** times a year, and JWST can watch only some of those. So methane is within reach, while carbon monoxide and ozone need more than a year of every transit at 5σ. The paper ran no noise calculation but expected ozone to be difficult even with optimistic noise, and the carbon monoxide test to be challenging for JWST alone. Our estimate agrees, and it is a hopeful one: it leaves out starspots, which are a serious problem for this star.

## How we made the graphs

The charts come from `scripts/blog-figures/trappist-1e-ultraviolet-light-could-mimic-life-methane-ozone-carbon-monoxide-budget-and-jwst-transits-checked.mjs` in fibub's public code. The density uses `solveIdeal()` from `src/lib/sci/gas.ts`, the code of the [[gas-law-calculator]]. Scale height, feature size and detection strength are `scaleHeight()`, `featureSize()` and `bandSignificance()` from `src/lib/sci/transmission-spectra.ts`, the code of the [[transmission-spectra]] tool. Temperatures and deposition speeds are the paper's; planet and star sizes come from Agol et al. (2021). Band shapes and telescope settings are our assumptions. We did not run a photochemical model.

## How we test the maths

`tests/research2/transmission-spectra.mjs` checks the scale height, the photon noise and the ranking metrics against numbers worked out in Python, and that four transits halve the noise. `tests/sci-tools/transmission-spectra.mjs` gained a check with this article: TRAPPIST-1 e at 180 K and mean molecular weight 29.6 must give 6.31 km and 10.77 ppm per scale height, and a methane band four scale heights tall must reach 0.93σ in one transit.

## Check it yourself

On the [[gas-law-calculator]] page:

1. Solve for the amount, with a pressure of **1 bar**, a volume of **1 cm³** and a temperature of **288.4 K**. The answer is about **4.17 × 10⁻⁵ mol**. Multiply by 6.022 × 10²³ for 2.51 × 10¹⁹ molecules.
2. Divide 10¹⁰ by that number and by 1.0 × 10⁻⁸: **0.040**, or 4 %. Use 1.2 × 10⁻⁴ instead for 3.3 ppm.

On the [[transmission-spectra]] page:

3. Start from **Small planet, CO₂ atmosphere, M dwarf**. Set the radius to **0.92** R⊕, the mass to **0.692** M⊕, the temperature to **180** and the mean molecular weight to **29.6**. Set the star to radius **0.1192**, temperature **2566** and distance **12.43**.
4. The top line reads *One scale height is* **6.31 km**, changing the depth by **10.8 ppm**.
5. Change the absorber to CH₄, centre **3.3**, width **0.3**, height **4**. Set the range to **0.6** to **5.3** µm, resolving power **50**, transit duration **0.9293**, transits **29** and noise floor **10**. Methane is detected at about **5.01σ**.

## What researchers can use it for

- **Planning proposals.** Put in your own band heights from a full model and read off the transits needed before running a detailed simulator.
- **Testing surface assumptions.** The budget shows how a tenfold change in deposition speed moves carbon monoxide tenfold, if the ground is the main loss.
- **Comparing targets.** The paper also names Teegarden's Star b and c, LHS 1140 b and Proxima Centauri b as planets of interest. The same page gives a scale height and feature size for any planet whose mass, radius and star are known.
- **Teaching.** It shows why heavy air is hard to study: nitrogen air gives a signal 13 times smaller than hydrogen.

## The fine print

This is a modelled planet. Nobody has yet shown that TRAPPIST-1 e has air like this, or any life. The false positive appears with one of four ultraviolet estimates and a low methane supply, so it is a warning about what we do not know, not a prediction. Our budget treats the ground as the only loss of carbon monoxide and is a ceiling. Our transit counts assume simple bell-shaped bands, perfect knowledge of the spectrum around them and no starspots, so the real numbers would be higher.
