---
title: "Heisenberg spin rings: three published cluster Hartree–Fock energies reproduced exactly"
summary: "A 2023 paper quotes cluster Hartree–Fock energies of −0.75, −1.1284 and −2.4936 per cluster for antiferromagnetic spin-1/2 rings. Exact diagonalisation returns all three, and shows why the odd cluster is the odd one out."
tools: [spin-chains, dmrg-solver, hubbard-model, ising-model]
updated: 2026-12-08
sources:
  - "Ghassemi Tabrizi, S. and Jimenez-Hoyos, C. A. (2023), Ground States of Heisenberg Spin Clusters from a Cluster-Based Projected Hartree-Fock Approach, Condensed Matter 8(1): 18, doi:10.3390/condmat8010018. Licence CC BY 4.0 from Crossref; the MDPI page's rights metadata says CC BY 3.0, the known MDPI slip, so Crossref is taken as authoritative (both checked 2026-12-08, no retraction or correction in Crossref). Values used here: the Hamiltonian H = sum over i < j of J_ij s_i . s_j with J = 1 between nearest neighbours; antiferromagnetic spin-1/2 rings of N = 6, 12, 18, 24 and 30 spins cut into Q = N/q clusters of q = 2, 3 and 6; the cluster Hartree-Fock energies E_HF(2) = -(3/4)Q, E_HF(3) = -1.1284Q and E_HF(6) = -2.4936Q; and the Neel reference E = -N s squared."
  - "Exact infinite-chain energy per site 1/4 - ln 2: Bethe, H. (1931), Zeitschrift fur Physik 71: 205; Hulthen, L. (1938), Arkiv for Matematik, Astronomi och Fysik 26A: 1."
paper:
  title: "Ground States of Heisenberg Spin Clusters from a Cluster-Based Projected Hartree–Fock Approach"
  authors: "Ghassemi Tabrizi S, Jiménez-Hoyos CA"
  journal: "Condensed Matter"
  year: 2023
  doi: "10.3390/condmat8010018"
  url: "https://www.mdpi.com/2410-3896/8/1/18"
  licence: "CC BY 4.0"
  reviewed: true
---

Quantum chemistry methods are being carried across into magnetism: take a ring of interacting spins, chop it into clusters, treat each cluster exactly and the links between clusters with a mean field, then restore the symmetry you broke by projection. The reference point for all of it is the plain **cluster Hartree–Fock** energy, before any projection, and a 2023 paper in *Condensed Matter* prints three of them for antiferromagnetic spin-1/2 rings. Three numbers are enough to rebuild the whole construction, which is what we did with the [[spin-chains]] tool. For the same chains at larger sizes, the [[dmrg-solver]] takes over; for electrons rather than spins, the [[hubbard-model]] tool.

## The paper in brief

The authors study the Heisenberg Hamiltonian written with a **plus** sign, H = Σ J s·s over neighbouring pairs, with J = 1, so positive J is antiferromagnetic and the spins are operators (not unit vectors). Their test systems are antiferromagnetic rings of **N = 6, 12, 18, 24 and 30 spin-1/2 sites**, cut into **Q = N/q clusters of q = 2, 3 or 6 spins**, and the method is projected Hartree–Fock built on those clusters: a product of cluster wavefunctions, then spin and momentum projection on top.

Their broken-symmetry starting points are quoted in the text as **E_HF(2) = −(3/4)Q**, **E_HF(3) = −1.1284Q** and **E_HF(6) = −2.4936Q**, in units of J, and they compare everything to a Néel reference of **−N s²** = −N/4. Their conclusion is that two-spin clusters plus projection already recover most of the correlation energy, and that for N = 12 the fully projected two-spin cluster method is exact in every momentum sector. The numbers behind the figures are not printed.

## Checked with the tools

**The units, stated plainly.** Everything is in units of **J** with **spin operators**, not Pauli matrices. That matters: a paper writing H = Σ σ·σ means couplings four times larger, so the same ring would print energies four times bigger. The tool has a switch for exactly this (*Couplings in*: spin operators S, or Pauli matrices σ), and reading it wrong is a factor of 4. Energies below are per cluster where we say so, and per spin where we say that instead.

**All three published values come back, and two of them are a single exact diagonalisation.** Using the tool's own Hamiltonian builder and Lanczos solver, the exact ground-state energies of an **isolated open chain** of q spin-1/2 sites are −0.750000 (q = 2), −1.000000 (q = 3), −1.616025 (q = 4), −1.927886 (q = 5), −2.493577 (q = 6) and −2.836240 (q = 7).

Two of the paper's three numbers are in that list exactly: **−0.75 for q = 2** and **−2.4936 for q = 6**. The third, **−1.1284 for q = 3**, is not — and it is *lower* than the isolated three-spin chain's −1.000.

That difference is the whole story, and it is forced by the arithmetic of spin. An **even** cluster of spin-1/2 sites has a **singlet** ground state, every site moment ⟨s_z⟩ is zero, so the mean field from a neighbouring cluster contributes nothing and the cluster Hartree–Fock energy is simply Q times the isolated cluster energy. An **odd** cluster cannot be a singlet; its lowest state is a doublet with non-zero moments, so the links between clusters do contribute, and the cluster distorts itself to make them as favourable as possible. We added that mean field to the tool's cluster Hamiltonian — ground state of h − m_last s₁z − m₁ s_qz, solved self-consistently, with the energy per cluster E = ⟨h⟩ − m₁ m_last and the neighbouring cluster's moments reversed — and the loop settles on **−1.128431** with end moments of **±0.3823**. The paper prints −1.1284.

| Cluster size q | Paper's E_HF per cluster | Tool: isolated open chain | Tool: cluster Hartree–Fock | End moment ⟨s_z⟩ |
|---|---|---|---|---|
| 2 | −(3/4) | −0.750000 | **−0.750000** | 0 |
| 3 | −1.1284 | −1.000000 | **−1.128431** | ±0.3823 |
| 4 | — | −1.616025 | **−1.616025** | 0 |
| 5 | — | −1.927886 | **−2.015520** | ∓0.3361 |
| 6 | −2.4936 | −2.493577 | **−2.493577** | 0 |
| 7 | — | −2.836240 | **−2.902928** | ±0.3084 |

The three values the paper gives are reproduced to every digit it prints, and the construction that reproduces them also predicts the four it does not: **−1.616025**, **−2.015520** and **−2.902928** per cluster for q = 4, 5 and 7.

<!-- fig:clusters -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Cluster Hartree-Fock energy per spin against cluster size, with the exact open-chain energy per spin, the exact ring value and the Neel reference. Odd clusters sit below the isolated-chain line." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Energy per spin: cluster Hartree–Fock against exact</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Energy per spin: cluster Hartree–Fock against exact</text><line x1="58" x2="546" y1="203.7" y2="203.7" style="stroke:var(--line)"/><text x="52" y="207.7" text-anchor="end" style="fill:var(--muted)">-0.4</text><line x1="58" x2="546" y1="118.3" y2="118.3" style="stroke:var(--line)"/><text x="52" y="122.3" text-anchor="end" style="fill:var(--muted)">-0.3</text><line x1="84.1" x2="84.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="84.1" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="171.3" x2="171.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="171.3" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="258.4" x2="258.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="258.4" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="345.6" x2="345.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="345.6" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="432.7" x2="432.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="432.7" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="519.9" x2="519.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="519.9" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Spins per cluster, q</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Energy per spin (units of J)</text><line x1="58" x2="546" y1="243.3" y2="243.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="238.3" text-anchor="end" style="fill:var(--muted)">exact ring, N = 16</text><line x1="58" x2="546" y1="75.6" y2="75.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="70.6" text-anchor="end" style="fill:var(--muted)">Néel reference, −s²</text><circle cx="84.1" cy="182.3" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="171.3" cy="183.3" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="258.4" cy="207.1" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="345.6" cy="206.3" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="432.7" cy="217" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="519.9" cy="216.2" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="84.1" cy="182.3" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="171.3" cy="146.8" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="258.4" cy="207.1" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="345.6" cy="191.4" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="432.7" cy="217" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="519.9" cy="208.1" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Cluster Hartree–Fock</text><circle cx="233" cy="36" r="4" style="fill:var(--c-tools)"/><text x="244" y="40" style="fill:var(--muted)">Isolated open chain</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Cluster Hartree–Fock energy per spin (large dots) against the exact ground-state energy per spin of the same cluster in isolation (small dots), from the Spin chains tool. For even clusters the two coincide; for odd clusters the mean field pulls the energy down.</figcaption></figure>
<!-- /fig:clusters -->

**A number the paper plots but never prints.** Its relative correlation energies live in a figure. The denominator of that fraction is easy to rebuild for the N = 12 ring, where the exact ground-state energy is **−5.387391** and the Néel reference is −3. Measuring each cluster choice against those two:

| Clusters for N = 12 | E_HF total | Share of the correlation energy already held |
|---|---|---|
| six 2-spin clusters | −4.500000 | 62.8 % |
| four 3-spin clusters | −4.513725 | 63.4 % |
| three 4-spin clusters | −4.848076 | 77.4 % |
| two 6-spin clusters | −4.987154 | 83.2 % |

Three-spin clusters are 50 % larger than pairs and buy **0.6 percentage points**. That is the price of breaking spin symmetry to make an odd cluster work, and it is why the paper's interest is in the even cases.

**The ring side, for free.** With the same tool the exact ring energies per site are −0.467129 (N = 6), −0.448949 (N = 12) and −0.446394 (N = 16), rising towards the exact infinite-chain value **1/4 − ln 2 = −0.443147**, which every finite even ring sits below. Plotted against 1/N the approach is visibly not linear, because the leading correction for this model goes as 1/N² — which is also why 16 sites already sits within 0.7 % of the thermodynamic limit while every cluster Hartree–Fock value above is 6 % or more away from it.

<!-- fig:rings -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Exact ground-state energy per site of Heisenberg rings from 6 to 16 spins against the inverse ring size, approaching one quarter minus the natural log of two." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Heisenberg ring: energy per site towards the Bethe limit</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Heisenberg ring: energy per site towards the Bethe limit</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">-0.47</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">-0.46</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">-0.45</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">-0.44</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">-0.43</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="193.6" x2="193.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="193.6" y="289" text-anchor="middle" style="fill:var(--muted)">0.05</text><line x1="329.1" x2="329.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="329.1" y="289" text-anchor="middle" style="fill:var(--muted)">0.1</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">0.15</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">1 / N</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Energy per site (units of J)</text><circle cx="509.9" cy="256.1" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="396.9" cy="196.4" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="329.1" cy="169.6" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="283.9" cy="155.2" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="251.7" cy="146.5" r="3.6" style="fill:var(--c-blog);opacity:1"/><circle cx="227.4" cy="141" r="3.6" style="fill:var(--c-blog);opacity:1"/><path d="M58 123L546 123" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Exact rings, N = 6 to 16</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="272.8" y="40" style="fill:var(--muted)">1/4 − ln 2 (infinite chain)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Exact ground-state energy per site of Heisenberg rings of 6 to 16 spins, worked out with the Spin chains tool, against the inverse ring size. The dashed line is the exact infinite-chain value, one quarter minus the natural logarithm of two.</figcaption></figure>
<!-- /fig:rings -->

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/heisenberg-ring-cluster-hartree-fock-energies-reproduced.mjs` in fibub's public code. It uses `modelFrom`, `analyse`, `makeBasis`, `buildH`, `lowest` and `matvec` from `src/lib/sci/spin-chains.ts`, the maths behind the [[spin-chains]] tool.

The exact chain and ring energies are the tool's, unchanged. The **cluster Hartree–Fock loop is ours**: the tool has no mean-field mode, so we add two site-local z fields to its cluster Hamiltonian (they are diagonal in its basis) and iterate to self-consistency, taking the lower of a polarised and an unpolarised start. The Néel arrangement between neighbouring clusters, with alternating moments, is **our assumption** about what the paper did; the fact that it returns all three published values to four decimal places is the evidence for it. The paper's Hamiltonian, its J = 1 and its three energies are the only inputs taken from it.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/spin-chains.mjs` on every change to fibub, pinning the solver to published values and to closed forms:

- An open transverse-field Ising chain of 8 sites at its critical field must give a mid-chain entanglement entropy of 0.357161 nats.
- A spin-1 Heisenberg ring of 10 sites must give a gap-to-coupling ratio of 0.5247, and a 5-site spin-1/2 ring in a field must give E₀ = −8.47214 in the Pauli-matrix convention.
- The spin-1/2 Heisenberg ring at 16 sites must give a fitted central charge within 8 % above 1.
- New with this article: the open spin-1/2 Heisenberg chain of 2 spins must give exactly −3/4, and of 6 spins −2.493577 — the paper's own two even-cluster Hartree–Fock energies — while 3 spins must give exactly −1 (a closed form: half of the total-spin algebra, not a fitted decimal). The 12-site ring must give −5.387391, and the per-site energy of the 16-site ring must sit below 1/4 − ln 2 and within 0.8 % of it.

## Check it yourself

On the [[spin-chains]] page, in the *Chain* card:

1. Set *Spin* to **1/2**, *Couplings in* to **spin operators S**, *Sites L* to **6**, *Ends* to **Open**, and *Jx*, *Jy*, *Jz* all to **1** with *J2*, *hx*, *hz*, *D* and *Defect field* all **0**.
2. Press **Run**. The ground-state energy reads **−2.493577** — the paper's six-spin cluster Hartree–Fock value, to every digit it prints.
3. Change *Sites L* to **2** and run again: **−0.75**, the paper's two-spin value.
4. Change *Sites L* to **3** and run again: **−1**, which is *not* the paper's −1.1284. That gap is the odd-cluster mean field.
5. Set *Sites L* to **12** and *Ends* to **Periodic (ring)** and run: **−5.387391** in total, −0.448949 per site, against 1/4 − ln 2 = −0.443147 for the infinite chain.
6. Tick the entropy output and look at *central charge*: near **1.09** at 12 sites, falling towards 1 as the ring grows, which is the signature of the gapless Heisenberg chain.

## What researchers can use it for

- **Check a published broken-symmetry reference energy** before quoting a correlation-energy fraction: for even clusters it should be exactly Q times an exact cluster energy, and if it is not, the mean field is doing something.
- **Decide how big a cluster to use** by computing the share of correlation energy each size already holds, instead of inheriting a cluster size from an earlier paper.
- **Get the convention right**: run the same chain in spin-operator and Pauli-matrix couplings and see the factor of 4, before comparing two papers.
- **Build the denominator of someone else's figure**: exact ring energies up to 16 spins take seconds, so a relative correlation energy plotted without numbers can be read off.
- **Teach why odd clusters are awkward** in any cluster method, with three exact diagonalisations and no code.
- **Sanity-check a larger calculation** by running the small sizes exactly first, then handing the big ones to the [[dmrg-solver]].

## The fine print

- This is a recomputation of three stated reference energies, not a reimplementation of the paper's projected method. We did **not** compute any spin-projected, momentum-projected or second-order-corrected energy, and nothing here tests the paper's conclusions about projection.
- The mean-field form we use (Néel-alternating clusters, moments along one axis) is our reconstruction. It reproduces all three published values, which is strong evidence but not a statement from the paper.
- Cluster Hartree–Fock energies are variational upper bounds on the exact energy; they are not approximations to it in any controlled sense, and the odd-cluster values being lower than the isolated-cluster values does not make them better.
- Exact diagonalisation here is limited to 16 spin-1/2 sites. The paper's larger rings (N = 18 to 30) are beyond it, which is exactly the regime density-matrix renormalisation is for.
