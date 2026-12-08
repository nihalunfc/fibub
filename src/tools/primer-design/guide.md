---
name: Primer design
num: 4060
shelf: science
code: T1760
section: molecular-biology
title: "Primer design: PCR and qPCR primer pairs with nearest-neighbour Tm online (free)"
summary: "Paste a template, mark the region you want, and get ranked primer pairs for PCR or qPCR with nearest-neighbour melting temperatures, hairpin and dimer checks, a map and a CSV."
seoTitle: "Primer design tool: free PCR and qPCR primer pairs"
seoDescription: "Design PCR and qPCR primers in your browser: nearest-neighbour Tm with Mg correction, hairpins, dimers, repeats, ranked pairs, map and CSV. Private."
status: live
ads: false
order: 4060
icon: sliders
works: offline
updated: 2026-12-08
related: [primer-checker, qpcr-analyser, pcr-master-mix, restriction-digest, plasmid-map, sequence-tools]
sources:
  - "Melting temperature: nearest-neighbour model with the unified parameters of SantaLucia (1998, Proc Natl Acad Sci USA 95:1460), salt correction of Owczarzy et al. (2008, Biochemistry 47:5336) or SantaLucia (1998). Checked against Biopython Bio.SeqUtils.MeltingTemp.Tm_NN (same table, same corrections) to 1e-6 degrees. The penalty scheme is modelled on the ideas of Primer3 (Untergasser et al. 2012, Nucleic Acids Res 40:e115) with fibub's own weights. Example template is random made-up sequence."
flow:
  - { icon: file, label: "Paste DNA" }
  - { icon: target, label: "Mark target" }
  - { icon: sliders, label: "Set limits" }
  - { icon: table, label: "Pick a pair" }
---

## What it does

Primer design finds the two short DNA strands that start a PCR on a stretch of template you care about. You paste the template (FASTA or plain letters), tell the tool which part must be inside the product, set the size range and the limits for primer length, melting temperature (Tm) and GC, and it lists the best forward and reverse pairs in rank order. It is the everyday job people open Primer3 or a plasmid editor's primer tool for. Each pair comes with a map on the template, a table of every check, and a CSV you can send to your oligo supplier.

The Tm is worked out with the nearest-neighbour method: the energy of every neighbouring pair of bases is added up (SantaLucia 1998), then corrected for the salt in your buffer, including magnesium and dNTPs (Owczarzy 2008). That is far closer to the real annealing behaviour than the quick "2 degrees per A/T, 4 per G/C" rule. Each primer is also screened for hairpins, for sticking to itself or to its partner (especially at the 3′ end, where the polymerase starts), for a G/C clamp, for runs of one base, and for other places in your template where it could bind. Everything runs in your browser and nothing is uploaded. To check primers you already have, use [[primer-checker]]; to turn the result into a cloning plan, go on to [[cloning-designer]] or look at the sites with [[restriction-digest]].

## How to use it

1. Paste the template, or open a FASTA file. The first record is read; letters other than A, C, G and T are dropped and counted.
2. Give the target: the first and last base that the product must contain (counted from 1), or mark it in the sequence with square brackets such as ACGT[TTTT]ACGT.
3. Choose Standard PCR or qPCR, then adjust any limit. Enter the salt and primer concentrations of your own reaction.
4. Read the sentence at the top and the ranked table. Click a row to see that pair on the map, its full set of checks and the amplicon with the primers shaded.
5. Copy the pair, download the CSV of all pairs, the map as SVG, or a PNG, PDF or Word report.

## What each setting does

- **Product size**: smallest and largest product in base pairs. The target must fit inside it.
- **Primer length, Tm, GC, run length**: primers outside these limits are dropped. The "best" Tm is the middle of your Tm range; pairs are ranked by how close their primers are to it.
- **Largest Tm gap in a pair**: both primers should anneal at about the same temperature, so pairs that differ more are dropped.
- **qPCR mode**: fills in short products of 70 to 150 bp, Tm 58 to 62 within 2 degrees, and runs of at most 3 identical bases. Short products amplify with near-perfect efficiency, which quantification depends on.
- **Monovalent ions, Mg, dNTPs, primer**: the Tm depends on them. Magnesium raises Tm; dNTPs bind magnesium and so lower the free amount. The salt-correction choice switches between the Owczarzy 2008 model (with magnesium) and the older SantaLucia 1998 sodium-equivalent one.

## The method

Tm = dH / (dS + R ln k) - 273.15, where dH and dS are the sums of the nearest-neighbour terms plus initiation for the two end pairs, R = 1.987 cal/(K mol) and k is the primer concentration (the template is taken to be much lower). The Owczarzy correction then adjusts 1/Tm for the monovalent concentration, free Mg and GC fraction. Penalty for one primer = |Tm - best| + 0.2 x |length - middle length| + 0.1 x |GC - 50|, plus 2 if there is no G or C in the last 5 bases, plus terms for self-dimers, 3′ self-dimers and hairpin stems, and 3 for every other binding site in the template (up to one mismatch, exact 3′ end). Pairs add 0.8 x the Tm gap and a small term for the distance from the middle of the size range, and penalties for primer-dimer stretches. Primers with 4 or 5 G/C in the last 5 bases, or 5 or more bases pairing at a 3′ end, are removed outright. Hairpin and dimer free energies are quick stacking sums, not a full folding calculation.

## Worked example

The built-in template is 1,200 bases of random, made-up sequence, with the target at bases 560 to 640 and the default Standard PCR limits (product 100 to 500 bp, primers 18 to 27 nt, Tm 57 to 63 degrees, 50 mM monovalent, 1.5 mM Mg, 0.2 mM dNTPs, 250 nM primer). 951 forward and 892 reverse candidates pass the limits. The best pair is forward GTAGCCACCAATGAGATAGAC (21 nt, bases 501 to 521, Tm 59.8, 48 % GC) and reverse GGCAAAGCTCGATAGGATAG (20 nt, bases 825 to 844, Tm 59.9, 50 % GC), a 344 bp product with a penalty of 1.8 and no warnings. For a check of the Tm model, the primer ACTCACATCGGTGTCACCTG gives 64.38 degrees here and in Biopython's Tm_NN under the same conditions; without magnesium it gives 58.26.

![Map of the best primer pair on the 1,200 base example template: forward primer, the target region and the reverse primer](/guides/primer-design/pair-map.png)

## Limits

Primer3 also designs internal probes, handles included and excluded regions, SNP and repeat masking, mispriming libraries and many more parameters; this tool covers the common PCR and qPCR job. Specificity is checked only inside the template you paste: it cannot know whether a primer binds elsewhere in a genome, so run promising pairs through a genome-wide tool such as primer BLAST before ordering. Real annealing temperature also depends on the polymerase and buffer, so check your supplier's calculator for the final setting. Tm is checked against Biopython, not against a Primer3 run, and Primer3 uses a slightly different primer-concentration convention.

## Privacy

Your sequence stays in your browser. Nothing is uploaded or stored.

## FAQs

**What annealing temperature should I use?** Start 3 to 5 degrees below the lower Tm, then adjust with a gradient. Some polymerases publish their own rule.

**Why does the Tm differ from my supplier's calculator?** Different tables, salt models and concentrations. Set the same ions and primer concentration and compare; differences of 1 to 3 degrees are normal.

**Why did I get no pairs?** The limits are too tight for the sequence (GC-rich or AT-rich regions often are). Widen the Tm or GC range, allow a longer product, or move the target.

**Do the primers need a 3′ G/C clamp?** One or two G/C in the last 5 bases helps the primer hold at its 3′ end; four or five invite mispriming.
