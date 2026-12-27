---
title: "EMBER, the most distant little red dot: its light, colour and age checked from the paper’s numbers"
summary: "Webb found a little red dot 450 million years after the Big Bang. Its printed line strengths, slopes and colour fit together, though most single lines are faint."
tools: [magnitude-flux-converter, cosmology-calculator, redshift-calculator]
updated: 2026-12-27
published: 2026-12-28
sources:
  - "Tanaka, T. S. et al. (2026), EMBER: A Little Red Dot Candidate at z_spec = 10.36 in the Seed Black Hole Era, The Astrophysical Journal Letters 1012, L27. Licence CC BY 4.0, checked on the article page, 2026-12-27. Values used: redshift; UV magnitude at 1450 Å; slopes and turning point; F444W − F770W colour; F115W limit; line fluxes, equivalent widths and signal-to-noise; Hα width estimate; cosmology. The last part of the page could not be read in full."
  - "Most distant little red dot, reported by ScienceDaily, 23 December 2026."
  - "Filters: MIRI F770W centre 7.7 µm and resolving power 3.5 (JWST MIRI Flight Performance: Imaging, arXiv 2403.16686); NIRCam F444W centre about 4.4 µm (University of Arizona NIRCam filter page)."
  - "Rest wavelengths of the lines: standard values, NIST Atomic Spectra Database, rounded."
  - "Our simplifications: each filter is treated as a single wavelength, and F770W as a box 2.2 µm wide."
paper:
  title: "EMBER: A Little Red Dot Candidate at z_spec = 10.36 in the Seed Black Hole Era"
  authors: "Tanaka TS, Akins HB, Silverman JD, Casey CM, Treister E, Aravena M, Harikane Y, Trakhtenbrot B, Inayoshi K, Shimasaku K et al."
  journal: "The Astrophysical Journal Letters"
  year: 2026
  doi: "10.3847/2041-8213/aebc8d"
  url: "https://iopscience.iop.org/article/10.3847/2041-8213/aebc8d"
  licence: "CC BY 4.0"
  reviewed: true
---

Little red dots are small, very red objects that the James Webb Space Telescope keeps finding in the early universe. Many astronomers think they hide growing black holes. The most distant one so far is called EMBER. Its light left when the universe was about 450 million years old. The paper prints its line strengths, slopes and colours, so we could test whether they agree with each other. We used the [[magnitude-flux-converter]], the [[cosmology-calculator]] and the [[redshift-calculator]].

## The paper in brief

- **The object.** EMBER was first picked out by its colours. Webb then took a **spectrum**, which spreads the light out by wavelength.
- **The distance.** The spectrum gives a redshift of **10.36**: every wave has been stretched 11.36 times. The main evidence is a sharp drop in the light near 1.4 µm. Several faint lines agree with it.
- **The shape.** The light is blue in the ultraviolet and turns red at longer wavelengths. This V shape is the mark of a little red dot.
- **The caution.** The authors call it a **candidate**, and call the single lines tentative.

## Checked with the tools

These are **our calculations** from numbers printed in the paper. We did not process any Webb data.

**Step 1: how old was the universe?** We used the paper's own cosmology in the Cosmology calculator.

| Quantity | Paper or news | Our calculation |
|---|---|---|
| Age of the universe at redshift 10.36 | about 450 million years | **450 million years** |
| Age at redshift 9.288, an earlier little red dot | not given | **522 million years** |
| Travel time of the light | not given | **13.35 billion years** |
| Drop caused by hydrogen (Lyman α) | near 1.4 µm | **1.38 µm** |

EMBER is seen about **70 million years** earlier than the redshift 9.288 object the paper compares it with.

**Step 2: do the lines and the glow agree?** The paper gives each line a **flux**, its total light, and an **equivalent width**, its strength compared with the smooth glow beneath it. Dividing one by the other gives back the brightness of the glow. The paper also describes that glow in a separate way, with one ultraviolet brightness, two slopes and a turning point. We worked it out both ways:

| Line | Seen at (µm) | From the line (nJy) | From the slopes (nJy) |
|---|---|---|---|
| C II | 1.52 | 40.0 | 40.1 |
| N IV] | 1.69 | 39.2 | 39.0 |
| C IV | 1.76 | 38.7 | 38.6 |
| [Ne III] 3869 | 4.40 | 40.6 | 40.5 |
| Hδ | 4.66 | 49.0 | 48.7 |
| Hγ | 4.93 | 59.4 | 58.4 |
| [O III] 4363 | 4.96 | 60.1 | 59.3 |

A nanojansky (nJy) is a tiny unit of brightness. The two columns agree within **2 %**, so the printed table, slopes, distance and brightness belong together. This is a test of the bookkeeping, not of the lines themselves: the authors used the same fitted glow to work out the widths.

<!-- fig:spectrum -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 328" role="img" aria-label="The brightness stays near 40 nanojanskys from 1.5 to 4 micrometres, then climbs to 239 at 7.7. The eight points from line fluxes lie on the curve, and the MIRI point sits slightly below it at 218." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>EMBER’s brightness, rebuilt from printed numbers</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">EMBER’s brightness, rebuilt from printed numbers</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--line)"/><text x="52" y="286" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="204.7" y2="204.7" style="stroke:var(--line)"/><text x="52" y="208.7" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="127.3" y2="127.3" style="stroke:var(--line)"/><text x="52" y="131.3" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">300</text><line x1="119" x2="119" y1="282" y2="286" style="stroke:var(--muted)"/><text x="119" y="299" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="241" x2="241" y1="282" y2="286" style="stroke:var(--muted)"/><text x="241" y="299" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="363" x2="363" y1="282" y2="286" style="stroke:var(--muted)"/><text x="363" y="299" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="485" x2="485" y1="282" y2="286" style="stroke:var(--muted)"/><text x="485" y="299" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--muted)"/><text x="302" y="320" text-anchor="middle" style="fill:var(--ink)">Observed wavelength (µm)</text><text transform="translate(14 166) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Brightness (nJy)</text><line x1="451.9" x2="451.9" y1="50" y2="282" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="447.9" y="62" text-anchor="end" style="fill:var(--muted)">Hα falls here</text><path d="M82.4 250.3L88.5 250.9L94.6 251.4L100.7 251.8L106.8 252.3L112.9 252.8L119 253.2L125.1 253.5L131.2 253.9L137.3 254.2L143.4 254.5L149.5 254.8L155.6 255L161.7 255.3L167.8 255.6L173.9 255.8L180 256L186.1 256.2L192.2 256.4L198.3 256.6L204.4 256.9L210.5 257L216.6 257.2L222.7 257.4L228.8 257.6L234.9 257.7L241 257.9L247.1 256.9L253.2 254.9L259.3 252.8L265.4 250.6L271.5 248.3L277.6 245.8L283.7 243.3L289.8 240.6L295.9 237.8L302 234.9L308.1 231.8L314.2 228.6L320.3 225.3L326.4 221.9L332.5 218.3L338.6 214.6L344.7 210.6L350.8 206.6L356.9 202.4L363 198L369.1 193.5L375.2 188.8L381.3 184L387.4 179L393.5 173.8L399.6 168.4L405.7 162.9L411.8 157.2L417.9 151.2L424 145.1L430.1 138.9L436.2 132.4L442.3 125.6L448.4 118.7L454.5 111.7L460.6 104.4L466.7 96.9L472.8 89.1L478.9 81.2L485 73L491.1 64.6L497.2 56" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="89.5" cy="251.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="99.9" cy="251.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="104.4" cy="252.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="265.2" cy="250.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="272" cy="247.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="281.3" cy="244.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="297.9" cy="236.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="299.4" cy="235.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="466.7" cy="114.1" r="5" style="fill:var(--ink);opacity:1"/><line x1="466.7" x2="466.7" y1="98.6" y2="129.6" style="stroke:var(--ink)"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">paper’s slopes</text><circle cx="189.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="200.8" y="40" style="fill:var(--muted)">line flux ÷ width</text><circle cx="338.2" cy="36" r="4" style="fill:var(--ink)"/><text x="349.2" y="40" style="fill:var(--muted)">MIRI, from the colour</text><text class="fibub-mark" x="546" y="320" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The curve uses only the paper’s redshift, ultraviolet brightness, slopes and turning point. The dots divide each printed line flux by its printed equivalent width. The MIRI point applies the printed colour to the curve’s value at 4.4 µm. No telescope data were processed.</figcaption></figure>
<!-- /fig:spectrum -->

**Step 3: does the colour need a special explanation?** Webb's MIRI camera sees EMBER **1.82 magnitudes** brighter at 7.7 µm than NIRCam does at 4.4 µm. That is a factor of **5.3**. The hydrogen line Hα lands at **7.46 µm**, inside that MIRI filter, so a strong line could be the cause.

Suppose the glow were flat and Hα did all the work. We find it would need an equivalent width of about **8,400 Å**, treating the filter as a simple box. Real filters let less through at their edges, which lowers this. The paper's own figure is about **6,000 ± 1,000 Å**. Both are far above the 4,000 Å the paper gives as a rough upper limit from theory.

Now use the slope measured from the spectrum, 1.17, and carry it on to 7.7 µm with **no line at all**. The colour comes out at **1.93 magnitudes**, against 1.82 ± 0.1 measured.

<!-- fig:colour -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="A smooth glow with the measured slope of 1.17 would show a colour of 1.93 magnitudes. EMBER's measured 1.82 plus or minus 0.1 lies on the line within its error." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Colour a smooth glow would have</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Colour a smooth glow would have</text><rect x="215.8" y="50" width="234.2" height="212" style="fill:var(--accent-soft)"/><text x="332.9" y="64" text-anchor="middle" style="fill:var(--muted)">slope from the spectrum</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="219.6" y2="219.6" style="stroke:var(--line)"/><text x="52" y="223.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">1.5</text><line x1="58" x2="546" y1="134.8" y2="134.8" style="stroke:var(--line)"/><text x="52" y="138.8" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="92.4" y2="92.4" style="stroke:var(--line)"/><text x="52" y="96.4" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">-0.5</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Optical slope β</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">F444W − F770W (magnitudes)</text><path d="M58 227.1L74.3 222L90.5 216.8L106.8 211.7L123.1 206.5L139.3 201.4L155.6 196.2L171.9 191L188.1 185.9L204.4 180.7L220.7 175.6L236.9 170.4L253.2 165.3L269.5 160.1L285.7 155L302 149.8L318.3 144.7L334.5 139.5L350.8 134.4L367.1 129.2L383.3 124.1L399.6 118.9L415.9 113.8L432.1 108.6L448.4 103.5L464.7 98.3L480.9 93.2L497.2 88L513.5 82.8L529.7 77.7L546 72.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="329.7" cy="150.1" r="5" style="fill:var(--c-tools);opacity:1"/><line x1="329.7" x2="329.7" y1="141.6" y2="158.5" style="stroke:var(--c-tools)"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">smooth glow, no lines</text><circle cx="240.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="251.2" y="40" style="fill:var(--muted)">EMBER</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The colour expected from a smooth glow of slope β, using nominal filter centres of 4.4 and 7.7 µm. The shaded band is the paper’s range for the slope.</figcaption></figure>
<!-- /fig:colour -->

So a smooth red glow is enough. The slope is uncertain, and its range allows anything from 1.5 to 2.4 magnitudes. That means the test cannot rule out some Hα as well. A slope of **1.00** would match the colour exactly.

**Step 4: how firm are the lines?** The strongest single lines are about 4 times their noise, and the hydrogen lines only about 2.5 times. We checked two ratios:

- **[O III] 4363 to Hγ.** The fluxes give a logarithm of **0.17 ± 0.21**, matching the paper's 0.17. The two lines could be equally strong within the error. The authors say it does not rule out light from star formation.
- **Hδ to Hγ.** The fluxes give **0.93 ± 0.53**. Hydrogen gas without dust usually gives about 0.55, which is within the error.

Neither ratio can say much yet. The well-known pair Hβ and [O III] 5007 would settle more, but they fall at **5.52** and **5.69 µm**, just past the 5.3 µm end of this spectrum. Webb's MIRI instrument could reach them.

## How we made the graphs

The script `scripts/blog-figures/ember-most-distant-little-red-dot-redshift-10-36-line-fluxes-colour-and-age-checked.mjs` uses `toJy` and `fromJy` from `src/lib/sci/photometry.ts`, which powers the Magnitude and flux converter, and `cosmology` from `src/lib/sci/cosmo.ts`, which powers the Cosmology calculator. The redshift, brightness, slopes, turning point, line fluxes and widths are the paper's. The curve in Figure 1 is not fitted to the dots.

## How we test the maths

`tests/sci.mjs` checks that magnitude 0 in the AB system is **3,631 Jy** and that converting a flux there and back returns the same number. `tests/sci-tools/magnitude-flux-converter.mjs` holds a radio source to its published brightness. This article adds two checks: magnitude 27.415 at 1.6473 µm is **39.27 nJy**, and the paper's Hγ flux and width give **59.4 nJy** at 4.933 µm.

## Check it yourself

1. Open the [[cosmology-calculator]]. Set *Cosmology* to **My own values**, *H0* to **67.4** and *Ωm* to **0.315**. Untick *Include radiation*, as the paper does not include it.
2. Type a *Redshift z* of **10.361**. The universe was **0.45 billion years** old, and the distance modulus is **50.21**.
3. The apparent magnitude is −20.16 + 50.213 − 2.5 × log₁₀(11.361) = **27.415**.
4. Open the [[magnitude-flux-converter]]. Set *Unit* to **magnitude (AB)**, *Band* to **Any wavelength**, *Wavelength* to **1.6473** and *Value* to **27.415**. The µJy row shows **0.03927**, which is 39.3 nJy.
5. Now test Hγ. Its flux divided by its stretched width is 17.8 × 10⁻²⁰ ÷ (21.4 × 11.361) = 7.32 × 10⁻²². Set *Unit* to **erg s⁻¹ cm⁻² Å⁻¹**, *Value* to **7.32e-22** and *Wavelength* to **4.933**. You get about **0.0594 µJy**, or 59.4 nJy.

## What researchers can use it for

- **Check a line table** before using it: flux divided by width should give back the continuum.
- **Tell a line from a slope** when one filter looks too bright, by comparing the colour each would give.
- **Plan follow-up**, by finding which lines fall inside an instrument's range at a given redshift with the [[redshift-calculator]].
- **Teach** how magnitudes, janskys and flux per ångström describe the same light.

## The fine print

- "Most distant" means the most distant little red dot known when the paper came out. Some ordinary-looking galaxies are known farther away.
- We found no black hole mass in the parts of the paper we could read. The link to early "seed" black holes is an interpretation, not a measurement.
- Treating a wide filter as one wavelength is a simplification. A full check would use the filter curves and the spectrum itself.
- Another paper suggests some little red dots are young star clusters instead. We checked it in [[blog:discoveries/little-red-dots-globular-clusters-in-formation-number-density-lifetime-and-mass-loss-checked|an earlier article]].
