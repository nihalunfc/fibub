---
title: "Sodium superoxide acts as a one-dimensional magnet: its 34 K spin gap checked"
summary: "NMR shows that NaO2 behaves like separate chains of spins with an energy gap below 34 K. We solved the chain exactly: bonds alternating by 10 % give the measured gap."
tools: [spin-chains, superconductor-calculator, dmrg-solver]
updated: 2026-12-30
published: 2026-12-31
sources:
  - "Goto, T., Miyajima, M. and Kambe, T. (2026), 23Na-NMR study on the one-dimensional superoxide spin-chain compound NaO2, Physical Review B 114, 274405. Licence CC BY 4.0, checked on Crossref, 2026-12-30. We read the numbers in the arXiv version, 2510.14505; the journal version may differ. Values used: transition temperatures, the two gaps and their fields, g = 2 and the 20 to 34 K range."
  - "Miyajima, M. et al. (2021), Spin-gap formation due to spin-Peierls instability in π-orbital-ordered NaO2, Physical Review B 104, L140402, arXiv:2107.01783: J = 140 K, the 51.2 K zero-field gap, the alternation of about 0.11 and the ratio 3.01."
  - "Sodium superoxide's magnetism, reported by ScienceDaily, 27 December 2026."
  - "Our assumption: a single chain of spin-1/2 sites with equal coupling in all directions and nothing linking the chains. The long-chain gap is our extrapolation from rings of 12, 14 and 16 spins."
paper:
  title: "²³Na-NMR study on the one-dimensional superoxide spin-chain compound NaO₂"
  authors: "Goto T, Miyajima M, Kambe T"
  journal: "Physical Review B"
  year: 2026
  doi: "10.1103/8bvh-ld52"
  url: "https://journals.aps.org/prb/abstract/10.1103/8bvh-ld52"
  licence: "CC BY 4.0"
  reviewed: true
---

Most magnets owe their magnetism to a metal such as iron. In sodium superoxide, NaO₂, it comes from oxygen: each O₂ unit carries one unpaired electron, which acts as a tiny magnet, or spin. The crystal is an ordinary solid block, yet a new study finds that its spins behave as if they lived on separate lines. Below 34 K they pair up and it takes a fixed amount of energy to disturb them. We solved such a line exactly with the [[spin-chains]] tool. For longer lines there is [[dmrg-solver]], and the [[superconductor-calculator]] supplies the textbook gap we compare with.

## The paper in brief

- **The method.** The team used nuclear magnetic resonance (NMR) on sodium nuclei, which feel the oxygen spins next to them. They measured from 250 K down to 0.3 K in fields up to 16 tesla.
- **A gap opens at 34 K.** Below that temperature the nuclei's response dies away as it would if spins needed a minimum energy to flip. That minimum is the **spin gap**.
- **The field shrinks it.** The gap is 46.4 ± 0.2 K at 3.55 tesla and 38.0 ± 0.2 K at 10.1 tesla. (Physicists often quote such energies as temperatures.)
- **The likely cause.** The authors suggest something like a spin-Peierls change, in which neighbours along the chain move closer in pairs. Nobody has yet seen the atoms do this directly.

## Checked with the tools

**An even chain has no gap.** Take a ring of spins in which every neighbour pair is coupled equally, with the strength found in 2021, J = 140 K. In a ring of 16 spins, flipping one costs 0.270 J, or 38 K. That looks like a gap, but it is only there because the ring is short. It was 96 K for 6 spins, and it keeps falling. For an endless even chain it is known to be zero.

**Alternating bonds keep it open.** Now make the bonds alternately stronger and weaker, by a fraction δ. This is what pairing up would do. The 2021 study estimated δ at about 0.11. With that value the gap levels off instead of vanishing, at about 0.386 J, or **54 K**. The measured zero-field gap is **51.2 K**. Working backwards, our chain needs **δ = 0.10**.

<!-- fig:chain -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 328" role="img" aria-label="For rings of 6 to 16 spins the gap of the even chain keeps falling, from 96 to 38 kelvin, on its way to zero. With bonds alternating by 0.11 it levels off, from 101 to 58 kelvin, towards about 54." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The gap survives only if the bonds alternate</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The gap survives only if the bonds alternate</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--line)"/><text x="52" y="286" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="229.3" y2="229.3" style="stroke:var(--line)"/><text x="52" y="233.3" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="176.5" y2="176.5" style="stroke:var(--line)"/><text x="52" y="180.5" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="123.8" y2="123.8" style="stroke:var(--line)"/><text x="52" y="127.8" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="71.1" y2="71.1" style="stroke:var(--line)"/><text x="52" y="75.1" text-anchor="end" style="fill:var(--muted)">100</text><line x1="98.7" x2="98.7" y1="282" y2="286" style="stroke:var(--muted)"/><text x="98.7" y="299" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="180" x2="180" y1="282" y2="286" style="stroke:var(--muted)"/><text x="180" y="299" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="261.3" x2="261.3" y1="282" y2="286" style="stroke:var(--muted)"/><text x="261.3" y="299" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="342.7" x2="342.7" y1="282" y2="286" style="stroke:var(--muted)"/><text x="342.7" y="299" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="424" x2="424" y1="282" y2="286" style="stroke:var(--muted)"/><text x="424" y="299" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="505.3" x2="505.3" y1="282" y2="286" style="stroke:var(--muted)"/><text x="505.3" y="299" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--muted)"/><text x="302" y="320" text-anchor="middle" style="fill:var(--ink)">Number of spins in the ring</text><text transform="translate(14 166) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Spin gap (kelvin, J = 140 K)</text><path d="M98.7 79.7L180 127.6L261.3 156.9L342.7 177L424 191.3L505.3 202.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M98.7 68.8L180 110.3L261.3 132.9L342.7 146.2L424 154.4L505.3 159.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 174L546 174" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">even bonds</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">alternating by 0.11</text><line x1="318.8" x2="330.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:4 4"/><text x="334.8" y="40" style="fill:var(--muted)">measured, 51.2 K</text><text class="fibub-mark" x="546" y="320" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Spin gap of a Heisenberg ring, solved exactly for 6 to 16 spins and scaled with the paper’s J = 140 K. The line for even bonds is heading to zero; the other is not.</figcaption></figure>
<!-- /fig:chain -->

| Quantity | Papers | Our calculation |
|---|---|---|
| Alternation of the bonds | about 0.11 (approximate formula) | 0.10 (exact rings, extrapolated) |
| Gap at 3.55 tesla | 46.4 ± 0.2 K | 46.4 K |
| Gap at 10.1 tesla | 38.0 ± 0.2 K | 37.6 K |
| Twice the gap over 34 K | 3.01 | 3.01 (textbook value 3.53) |

So a single chain with a modest alternation accounts for the size of the gap. This supports the one-dimensional picture. It does not prove that the bonds alternate, because we assumed they do.

**The field test has no free setting.** A magnetic field lowers the energy of a flipped spin by 1.343 K per tesla when g, the strength of the electron's magnetism, is 2. Start from the 51.2 K found earlier by a different method, and the line passes within 0.4 K of both NMR gaps. If we use the two NMR gaps alone, they give g = 1.91 ± 0.06 and a zero-field gap of 51.0 K.

<!-- fig:field -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A straight line falls from 51.2 kelvin at zero field to zero at 38 tesla. The two gaps measured by NMR, 46.4 kelvin at 3.55 tesla and 38.0 kelvin at 10.1 tesla, lie on it." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A magnetic field closes the gap</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A magnetic field closes the gap</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Magnetic field (tesla)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Spin gap (kelvin)</text><path d="M58 82.6L302 182L523 272" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="101.4" cy="100.3" r="5" style="fill:var(--ink);opacity:1"/><circle cx="181.2" cy="131.4" r="5" style="fill:var(--ink);opacity:1"/><line x1="101.4" x2="101.4" y1="99.6" y2="101.1" style="stroke:var(--ink)"/><line x1="181.2" x2="181.2" y1="130.7" y2="132.1" style="stroke:var(--ink)"/><circle cx="58" cy="82.6" r="5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">51.2 K minus g μB B, g = 2</text><circle cx="276.2" cy="36" r="4" style="fill:var(--ink)"/><text x="287.2" y="40" style="fill:var(--muted)">NMR</text><circle cx="323.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="334.8" y="40" style="fill:var(--muted)">2021 study</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The gap against magnetic field. The line has no free setting: it uses the earlier zero-field gap and g = 2. The error bars, 0.2 K, are smaller than the dots.</figcaption></figure>
<!-- /fig:field -->

Carried on, the line reaches zero at **38 tesla**. That is well beyond the 16 tesla used here. The 2021 study saw a jump in the magnetisation near 30 tesla, so the straight line probably does not hold all the way.

**A question about the temperature range.** The NMR gaps come from data between about 20 K and 34 K. In that range a 38.0 K gap slows the response by only 2.2 times, and a 46.4 K gap by 2.6 times. That is a short stretch to measure a slope on. The standard formula also assumes the gap stays the same as the sample warms. In the textbook picture it does not: it would be 91 % open at 20 K, 57 % at 30 K and closed at 34 K. A gap closing that way would make the fit read about **61 K** instead of 38 K, if nothing else changed.

The two gaps agree so well with the other measurements that something here must differ from the textbook picture. Perhaps the gap opens abruptly, or is present before the transition. That is our observation, not a claim from the paper.

## How we made the graphs

`scripts/blog-figures/sodium-superoxide-nao2-one-dimensional-spin-chain-34-k-spin-gap-checked.mjs` uses `analyse` and `modelFrom` from `src/lib/sci/spin-chains.ts` (the Spin chains tool) and `gapRatio` from `src/lib/sci/phsc.ts` (the Superconductor calculator). The coupling, gaps, fields and temperatures come from the two papers. The long-chain values use Shanks' method, a standard way to estimate where a settling series is heading.

## How we test the maths

`tests/sci.mjs` runs on every change to fibub. For spin chains it checks a published spin-1 ring (gap 0.5247 J for 10 sites) and simple exact cases, such as an energy of −3/4 J for two spins.

The alternation setting is new with this article. Its tests include an exact case: when δ is 1 the chain falls apart into separate pairs, and the gap must be exactly 2 J. Another test pins the 16-spin ring at δ = 0.11 to 0.4150 J.

## Check it yourself

1. Open [[spin-chains]] and choose the example **Dimerised chain, alternation 0.11**. It loads a ring of 14 spins.
2. Press **Run**. The *Spin gap* reads **0.43225**. Multiply by 140 to get 60.5 K.
3. Set *Sites L* to **16** and run again: **0.41501**, or 58.1 K. It is settling down.
4. Set *Alternation δ* to **0** and run once more: **0.27019**, or 37.8 K, and still falling with every pair of spins you add.
5. On [[superconductor-calculator]], type **34** for the critical temperature and **3.01** for the *Gap ratio*. The gap comes out at about 4.41 meV, which is 51.2 K.

## What researchers can use it for

- **Turn a measured gap into an alternation**, using a sweep over δ in [[spin-chains]].
- **See how far a short ring is from a long chain** by comparing 12, 14 and 16 spins.
- **Check whether a fit range is wide enough** to tell one gap from another, before measuring.

## The fine print

- We solve one isolated chain at zero temperature. Links between chains and lattice vibrations are left out.
- The long-chain gap is an extrapolation. Using rings of 10, 12 and 14 spins instead changes it from 0.386 to 0.389 J.
- The arXiv version's main text swaps the two fields in one place. We follow the abstract, which gives the order that fits a gap shrinking with field.
- We did not check the paper's reading of the data above 34 K or its impurity analysis.
