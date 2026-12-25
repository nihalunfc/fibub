---
name: Cloning designer
num: 4061
shelf: science
code: T1761
section: molecular-biology
title: "Cloning designer: restriction cloning, Gibson and Golden Gate assembly design online (free)"
summary: "Design a construct from pasted sequences: restriction cloning with two enzymes, Gibson or overlap assembly, or Golden Gate with BsaI, BsmBI, BbsI or SapI, with junctions, a map and the oligos to order."
seoTitle: "Cloning designer: Gibson, Golden Gate, restriction cloning"
seoDescription: "Plan a cloning step in your browser: restriction cloning, Gibson and Golden Gate design with junctions, a circular map and the oligo order table. Private."
status: live
ads: false
order: 4061
icon: sliders
works: offline
updated: 2026-12-08
related: [restriction-digest, plasmid-map, ligation-calculator, primer-design, sequence-tools]
sources:
  - "Restriction sites and cut positions are textbook facts, checked against Biopython Bio.Restriction for all 25 enzymes used. Overlap assembly after Gibson et al. (2009, Nat Methods 6:343); Golden Gate after Engler, Kandzia and Marillonnet (2008, PLoS ONE 3:e3647). Overlap and primer Tm by the nearest-neighbour model of SantaLucia (1998) with the Owczarzy (2008) salt correction. Example sequences are random and made up."
flow:
  - { icon: file, label: "Paste parts" }
  - { icon: sliders, label: "Pick method" }
  - { icon: check, label: "Check" }
  - { icon: download, label: "Order oligos" }
---

## What it does

The Cloning designer plans the step between "I have these pieces of DNA" and "I have this plasmid". Paste your sequences, choose how you want to join them, and it builds the finished construct on screen, shows every junction, flags problems, draws a map, and writes the oligos you need to order with their lengths, Tm and masses. It covers the three jobs people open SnapGene or Benchling for most often: **restriction cloning** (cut a vector and an insert with the same two enzymes), **Gibson or overlap assembly** (fragments joined through shared end sequences), and **Golden Gate** (several parts joined in one tube with a type IIS enzyme such as BsaI).

For restriction cloning it finds both enzymes in the vector, checks that each cuts once, checks that neither cuts inside the insert, and builds the primers that add the sites. For Gibson it splits the overlap between neighbours, adds it as primer tails and checks each overlap for Tm, GC, hairpins and repeats. For Golden Gate it reads the first and last overhang from your destination vector, assigns the overhangs between parts, and writes primers with the enzyme site, spacer and overhang. Everything runs in your browser and nothing is uploaded. To design the annealing part of a primer more carefully use [[primer-design]]; to see which enzymes cut a plasmid use [[restriction-digest]]; to look at the result on a clean map use [[plasmid-map]].

## How to use it

1. Pick the method.
2. Paste the sequences: for restriction cloning a vector and an insert, for Gibson the fragments in joining order as FASTA records, for Golden Gate the parts in order and (optionally) the destination vector.
3. Choose the enzymes or the overlap length. The design updates as you type.
4. Read the warnings, look at the junctions, and check the map.
5. Copy or download the oligos (CSV), the sequence (FASTA or GenBank), the map (SVG) or a report.

## What each setting does

- **Enzymes (restriction cloning)**: each must cut the vector exactly once and the insert never. The enzyme that comes first in the vector gets the insert's 5′ end. Different overhangs make the cloning directional.
- **Spare bases and extra bases**: spare bases in front of a site help the enzyme cut near the end of a PCR product; extra bases after it keep a reading frame.
- **Overlap length (Gibson)**: 20 to 40 bases is typical. Half comes from each neighbouring fragment, so each primer carries a tail of half the overlap.
- **Closes into a circle**: joins the last fragment to the first.
- **Enzyme (Golden Gate)**: BsaI, BsmBI and BbsI leave a 4-base overhang, SapI a 3-base one. The enzyme cuts outside its site, so the finished joins contain no site.
- **Join overhangs**: type your own, or leave empty for a rule-based pick (not palindromic, no run of three, at least 2 bases different from every other overhang and its reverse complement).

## Worked example

Restriction cloning: a made-up 1,438 bp vector has an EcoRI site at base 701 and an XhoI site at base 733, and the 600 bp made-up insert has neither. Cutting removes 26 bp from the vector and the construct is 2,012 bp. EcoRI and XhoI each leave a 4-base 5′ overhang (AATT and TCGA). The forward primer is ATATAT + GAATTC + the first 18 bases of the insert (30 nt, annealing Tm 65), the reverse primer is ATATAT + CTCGAG + the reverse complement of the last 18 (Tm 62). Gibson: three fragments of 420, 380 and 450 bp closed into a circle with a 24 bp overlap give 1,250 bp, six primers and a lowest overlap Tm of 67; the PCR products are 444, 404 and 474 bp. Golden Gate: three parts (260, 360 and 280 bp) into a 1,500 bp backbone with BsaI give 2,416 bp, with fusion sites TGCC - AACG - ACAC - GCTT, the first and last taken from the vector's two cut ends.

![Circular map of the Golden Gate example: promoter, CDS and terminator parts in a 1,500 base vector backbone, 2,416 bp](/guides/cloning-designer/golden-gate-map.png)

## Limits

SnapGene and Benchling also hold feature libraries, GenBank import of annotated vectors, in-silico gels, multi-site Gateway and TOPO cloning, dephosphorylation and ligation-ratio tools, and fidelity-tested overhang sets. Here restriction cloning handles palindromic enzymes with a cut inside the site; blunt-end and non-directional cloning are only warned about. Automatic Golden Gate overhangs are a simple rule-based pick, not a tested set: for large assemblies check them in your supplier's ligase fidelity tool. The checks (cut positions for all 25 enzymes on random sequences, the constructs, the overlaps) are tested against Biopython and independently written constructs, but you should still read your finished sequence before ordering.

## Privacy

Your sequences stay in your browser. Nothing is uploaded or stored.

## FAQs

**Why does it say my enzyme cuts the vector twice?** Then digesting would cut the backbone in two places. Pick an enzyme that cuts once, or use a vector where the cloning site is unique.

**How long should the Gibson overlap be?** 20 to 40 bases for 2 to 3 fragments; some kits suggest 15 to 25. The tool warns if an overlap has Tm below about 48 degrees or is very GC-poor.

**Can the vector be part of a Gibson assembly?** Yes: linearise it (by PCR or digestion) and paste it as the first fragment.

**Do I need spare bases?** Many enzymes cut poorly at the very end of a DNA fragment. 4 to 6 spare bases is a safe default.
