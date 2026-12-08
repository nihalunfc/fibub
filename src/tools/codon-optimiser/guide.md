---
name: Codon optimiser
num: 4063
shelf: science
code: T1763
section: synthetic-biology
title: "Codon optimiser: re-code a protein or gene for E. coli, yeast, human, CHO and more (free)"
summary: "Paste a protein or DNA, pick a host, and get a codon-optimised sequence with CAI, GC and GC3, restriction-site and homopolymer removal, a 5-prime hairpin check and a before and after comparison."
seoTitle: "Codon optimiser: free gene optimisation for any host"
seoDescription: "Codon-optimise a gene or back-translate a protein for E. coli, yeast, human, CHO, Pichia, insect or plant: CAI, GC3, site removal, FASTA. Private."
status: live
ads: false
order: 4063
icon: sliders
works: offline
updated: 2026-12-08
related: [sequence-tools, restriction-digest, primer-design, cloning-designer, plasmid-map]
sources:
  - "Codon adaptation index after Sharp and Li (1987, Nucleic Acids Res 15:1281), checked against Biopython Bio.SeqUtils.CodonAdaptationIndex. Codon tables for E. coli K-12, human and S. cerevisiae follow the usual genome-wide tables; the others (CHO, Pichia, insect, Arabidopsis, maize) are rounded approximations written from memory of published tables and are good to about 20 % per codon. Harmonisation by relative usage is a simplified form of the idea of Angov et al. (2008, PLoS ONE 3:e2189). Example gene is made up."
flow:
  - { icon: file, label: "Paste gene" }
  - { icon: target, label: "Pick host" }
  - { icon: sliders, label: "Set rules" }
  - { icon: download, label: "Get DNA" }
---

## What it does

The Codon optimiser re-writes a coding sequence so a host cell reads it well. Paste a protein (it is back-translated) or a gene (it is re-coded), choose the host, and it returns DNA that codes for exactly the same protein using that host's preferred codons. It is the everyday job people send to GeneArt or IDT's optimiser for, with the report you would want next to it: the codon adaptation index (CAI), GC and GC3, a profile of codon adaptation along the gene, and a before and after table. Eight built-in hosts are included (E. coli K-12, S. cerevisiae, human, CHO, Pichia pastoris, insect cells, Arabidopsis and maize), or you can paste your own usage table. Everything runs in your browser and nothing is uploaded. To order the gene in pieces use [[cloning-designer]], to check what enzymes cut it use [[restriction-digest]], and for the raw sequence statistics use [[sequence-tools]].

## How to use it

1. Paste a protein in one-letter codes or a coding DNA sequence, FASTA or plain.
2. Choose the host and the method. For harmonising, say which organism the gene comes from.
3. Tick restriction sites to remove (for example BsaI before Golden Gate), add your own, set the longest run of one base, and choose the stop codon.
4. Read the before and after table and the CAI profile, then copy the DNA or download the FASTA, the codon table (CSV) or a report.

## What each setting does

- **Most frequent codon**: every amino acid gets the host's favourite codon. Highest CAI.
- **Harmonise**: each codon of your original gene is replaced by the host codon with the same relative usage, so rare stretches stay rare (this can help some proteins fold). Needs DNA as input.
- **Sample by usage**: each codon is drawn at random in proportion to the host's usage, so the gene looks natural and avoids the repeats that come from always picking the same codon. The seed makes it repeatable.
- **Sites and runs to remove**: found on both strands and removed by silent changes. Long runs of one base are hard to synthesise.
- **Soften 5′ hairpins**: strong folding around the start codon can lower translation, so the first 20 codons may be changed to loosen it.
- **Your own codon table**: paste codon-frequency pairs (the Kazusa layout works) for a strain or tissue not listed.

## The method

Relative adaptiveness w of a codon is its frequency divided by that of the most frequent codon for the same amino acid. CAI is the geometric mean of w over all codons except Met, Trp and stops (Sharp and Li 1987); 1 means every codon is the host's favourite. GC3 is the GC content of the third base of each codon. The profile is the CAI of a sliding window of 10 codons. To remove a site or run the tool tries every synonymous swap in the codons it touches (pairs if no single swap works), keeping the swap that reduces the problem most and then has the highest w. The 5′ hairpin check takes the longest stem in the first 60 bases and estimates its free energy by summing nearest-neighbour stacks; it is a quick estimate, not a full fold.

## Worked example

The built-in gene is a made-up 180 amino acid protein coded with human-like codon usage, to be expressed in E. coli with the most frequent codon. Before: CAI 0.61, GC 51.1 %, GC3 61.1 %, lowest 10-codon window 0.40, 8 rare codons (w below 0.2), and one run of more than 5 identical bases. After: CAI 0.98, GC 51.9 %, GC3 57.2 %, lowest window 0.75, no rare codons and no long run (the 5′ hairpin fix and the run limit keep it just below 1.00). The CAI of 6 test genes, the weights, GC and GC3 and the translation all equal Biopython's values.

![Codon adaptation index along the 180 codon example gene, before (blue) and after (orange) optimising for E. coli](/guides/codon-optimiser/cai-profile.png)

## Limits

GeneArt and IDT also account for mRNA structure beyond the start codon, repeat and motif libraries, codon-pair bias, splice and polyadenylation signals, synthesis constraints and gene-level GC windows. This tool does CAI-based re-coding, site and run removal and a simple 5′ hairpin check. The E. coli, human and yeast tables are the usual genome-wide ones; the CHO, Pichia, insect, Arabidopsis and maize tables are approximations (about 20 % per codon). For anything that matters, paste a table from your strain's own genes. A high CAI does not guarantee high expression; many proteins express better with slower, more varied codons.

## Privacy

Your sequence stays in your browser. Nothing is uploaded or stored.

## FAQs

**Is the protein the same after optimising?** Yes. Only synonymous codons are used, and the tool re-translates the result to check.

**Why not always use the most frequent codon?** It can use up tRNAs, create repeats and remove the natural pauses some proteins need. Sampling or harmonising can express better.

**Should I add a start codon?** If your protein starts with Met the DNA starts with ATG. If not, add an M if the construct has no start of its own.

**What if a site cannot be removed?** Some short amino acid stretches have no synonym that avoids the site. The tool says so; change those bases by hand or accept the site.
