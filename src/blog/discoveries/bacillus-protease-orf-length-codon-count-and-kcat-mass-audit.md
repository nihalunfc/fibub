---
title: "A Bacillus protease gene: 1,134 bp cannot hold 378 codons plus a stop codon"
summary: "We audit the arithmetic in a 2025 study of an alkaline protease: the gene length is three bases short of the protein it is said to encode, and the paper's kcat turns out to use a 27 kDa mass, not its own 36 kDa one."
tools: [sequence-tools, primer-checker, ion-exchange-ph, restriction-digest, enzyme-kinetics-fitter]
updated: 2026-11-30
sources:
  - "Li Z, Xing Y, Liu P, Liao W, Miao L (2025), Redox and solvent-stable alkaline serine protease from Bacillus patagoniensis DB-5: heterologous expression, properties, and biotechnological applications, Frontiers in Microbiology 16: 1558419, doi:10.3389/fmicb.2025.1558419. Licence CC BY 4.0, taken from Crossref (the record carries one licence entry, https://creativecommons.org/licenses/by/4.0/, content-version vor) and confirmed by the Creative Commons Attribution sentence printed in the article PDF, both checked 2026-11-30. Values used here, all from the paper's running text: an open reading frame of 1,134 bp encoding 378 amino acids and one stop codon; the first 27 amino acids are the signal peptide; predicted molecular weight 36017.65 Da and isoelectric point 4.53 without the signal peptide; a band at about 38 kDa on SDS-PAGE; the two cloning primers; 62.8 to 84.4 % identity to S8 subtilisin-family proteases; optimum pH 12 and 60 degrees C; Vmax 26,553 U/mg, Km 0.544 mg/mL, kcat 11,948.8 per second and kcat/Km 21,972.7 per second per mg/mL on casein."
  - "Standard genetic code (NCBI translation table 1) and the IUPAC nucleotide codes, as used by fibub's DNA sequence tools."
  - "The 110 Da rule of thumb for the mean mass of an amino-acid residue in a protein is a standard biochemistry textbook figure."
  - "Recognition sequences used here are the standard published ones: BamHI GGATCC, EcoRI GAATTC, HindIII AAGCTT, NotI GCGGCCGC."
paper:
  title: "Redox and solvent-stable alkaline serine protease from Bacillus patagoniensis DB-5: heterologous expression, properties, and biotechnological applications"
  authors: "Li Z, Xing Y, Liu P, Liao W, Miao L"
  journal: "Frontiers in Microbiology"
  year: 2025
  doi: "10.3389/fmicb.2025.1558419"
  url: "https://www.frontiersin.org/journals/microbiology/articles/10.3389/fmicb.2025.1558419/full"
  licence: "CC BY 4.0"
  reviewed: true
---

A gene cloning paper carries a lot of small arithmetic: how many bases the open reading frame has, how many amino acids that makes, what the protein should weigh, where the primers sit and what the turnover number works out to. None of it is hard, and almost none of it is ever checked. This article takes one careful 2025 paper on an alkaline serine protease from *Bacillus patagoniensis* and re-does every one of those sums with free browser tools. Two of them do not come out: the stated gene length is three bases short of the stated protein, and the published kcat was worked out with a mass that is not the mass the same paper predicts. This is an audit of published arithmetic, not a comment on the enzyme or the experiments, which we cannot check. If you want to follow along, the three tools that do the work here are the [[sequence-tools|DNA sequence tools]], the [[primer-checker]] and the protein side of the [[ion-exchange-ph|ion exchange pH tool]].

## The paper in brief

The authors isolated an alkaline protease gene they call *APrBP* from *Bacillus patagoniensis* DB-5, expressed it in *Escherichia coli* from a pET-28a(+) vector, purified the enzyme and measured what it does. The headline properties are an optimum pH of 12 and an optimum temperature of 60 °C, stability in organic solvents and in the presence of oxidising agents, and a place in the S8 subtilisin family, with 62.8 % to 84.4 % amino-acid identity to alkaline proteases from other *Bacillus* species. On casein they report a Km of 0.544 mg/mL, a Vmax of 26,553 U/mg and a kcat of 11,948.8 s⁻¹.

The sentences this article is about are the plain descriptive ones. The gene is given as "an open reading frame of 1,134 bp, encoding 378 amino acids and one stop codon". The first 27 amino acids are the signal peptide. Without the signal peptide the protein is predicted at 36017.65 Da with an isoelectric point of 4.53. On a gel the purified protein ran as a single band at about 38 kDa. The two primers used to amplify the gene are printed in full in the methods.

Every number in that paragraph is a number anyone can test, because the relationships between them are fixed by the genetic code and by the masses of the twenty amino acids.

## Checked with the tools

### 1. The gene is three bases short of its own protein

A coding sequence that encodes *n* amino acids needs 3*n* bases. If the stop codon is counted as part of the open reading frame, it needs 3*n* + 3. There is no third option, because the standard genetic code reads in triplets with no overlaps and no gaps.

For 378 amino acids that is 1,134 bases without the stop codon and **1,137 bases with it**. The paper's "1,134 bp, encoding 378 amino acids and one stop codon" is therefore internally inconsistent by exactly one codon. Two readings of the same sentence are each self-consistent, and the paper does not say which it means:

| Reading | Amino acids | Stop codon inside the stated length? | Length needed |
| --- | --- | --- | --- |
| 1,134 bp is the coding part only | 378 | No | 1,134 bp ✓ |
| 1,134 bp includes the stop codon | 377 | Yes | 1,134 bp ✓ |
| As written in the paper | 378 | Yes | 1,137 bp ✗ |

Figure 1 shows the whole ladder. The two lines are the only lengths a reading frame can take, and 1,134 bp sits on one of them, not on the other.

<!-- fig:codons -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Bases needed against amino acids encoded. The lower line is three times the amino-acid count, the upper line adds a stop codon. The paper places 378 amino acids plus a stop codon at 1,134 bp, which falls on the lower line, three bases below the upper one." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many bases a reading frame needs</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many bases a reading frame needs</text><line x1="58" x2="546" y1="210.8" y2="210.8" style="stroke:var(--line)"/><text x="52" y="214.8" text-anchor="end" style="fill:var(--muted)">1120</text><line x1="58" x2="546" y1="137.7" y2="137.7" style="stroke:var(--line)"/><text x="52" y="141.7" text-anchor="end" style="fill:var(--muted)">1140</text><line x1="58" x2="546" y1="64.6" y2="64.6" style="stroke:var(--line)"/><text x="52" y="68.6" text-anchor="end" style="fill:var(--muted)">1160</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">370</text><line x1="210.5" x2="210.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="210.5" y="279" text-anchor="middle" style="fill:var(--muted)">375</text><line x1="363" x2="363" y1="262" y2="266" style="stroke:var(--muted)"/><text x="363" y="279" text-anchor="middle" style="fill:var(--muted)">380</text><line x1="515.5" x2="515.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="515.5" y="279" text-anchor="middle" style="fill:var(--muted)">385</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Amino acids encoded</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Open reading frame (bp)</text><line x1="58" x2="546" y1="159.7" y2="159.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="154.7" text-anchor="end" style="fill:var(--muted)">1,134 bp</text><line x1="58" x2="546" y1="148.7" y2="148.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="143.7" text-anchor="end" style="fill:var(--muted)">1,137 bp</text><path d="M58 247.4L88.5 236.4L119 225.4L149.5 214.5L180 203.5L210.5 192.6L241 181.6L271.5 170.6L302 159.7L332.5 148.7L363 137.7L393.5 126.8L424 115.8L454.5 104.8L485 93.9L515.5 82.9L546 71.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 236.4L88.5 225.4L119 214.5L149.5 203.5L180 192.6L210.5 181.6L241 170.6L271.5 159.7L302 148.7L332.5 137.7L363 126.8L393.5 115.8L424 104.8L454.5 93.9L485 82.9L515.5 71.9L546 61" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="302" cy="159.7" r="4.5" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Coding part only (3n)</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="251.2" y="40" style="fill:var(--muted)">With the stop codon (3n + 3)</text><circle cx="467.8" cy="36" r="4" style="fill:var(--ink)"/><text x="478.8" y="40" style="fill:var(--muted)">The paper: 378 aa + stop in 1,134 bp</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The only two lengths an open reading frame can have, for protein lengths around the one in the paper. 1,134 bp holds 378 codons with no stop codon, or 377 codons and a stop; 378 codons plus a stop needs 1,137 bp.</figcaption></figure>
<!-- /fig:codons -->

This is not pedantry. The same three bases decide whether a construct carries its own stop codon or reads on into whatever the vector supplies, and for a C-terminally tagged protein that is the difference between a tag and no tag.

### 2. The published kcat uses a 27 kDa protein, not a 36 kDa one

A turnover number is a specific activity divided by the amount of enzyme, in molecules rather than in grams, so it needs a molecular mass. With the usual enzyme unit (one U is one µmol of product per minute) the conversion is

kcat (s⁻¹) = Vmax (U mg⁻¹) × M (g mol⁻¹) ÷ 60,000

The paper's own predicted mass is 36017.65 Da. Put that in with the paper's Vmax of 26,553 U/mg and you get **15,940 s⁻¹**. The paper prints 11,948.8 s⁻¹, which is 25 % lower. Running the sum backwards from the printed kcat gives the mass that was actually used:

M = 11,948.8 × 60,000 ÷ 26,553 = **26,999.9 g mol⁻¹**

That is 27,000 Da to five figures — a round number, and the mass of a *mature* subtilisin-family protease after the pro-peptide has been cut off, not the mass of the 351-residue product the paper predicts. Figure 2 shows the single straight line that links the three quantities, with both candidate masses marked.

<!-- fig:kcat -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 290" role="img" aria-label="kcat rises in a straight line with the molecular mass assumed. The printed kcat of 11,948.8 per second meets the line at 27,000 Da; the paper's own predicted mass of 36,018 Da would give 15,940 per second." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>kcat from Vmax: everything turns on the mass used</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">kcat from Vmax: everything turns on the mass used</text><line x1="58" x2="546" y1="217.5" y2="217.5" style="stroke:var(--line)"/><text x="52" y="221.5" text-anchor="end" style="fill:var(--muted)">1e+4</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">1.25e+4</text><line x1="58" x2="546" y1="129.2" y2="129.2" style="stroke:var(--line)"/><text x="52" y="133.2" text-anchor="end" style="fill:var(--muted)">1.5e+4</text><line x1="58" x2="546" y1="85" y2="85" style="stroke:var(--line)"/><text x="52" y="89" text-anchor="end" style="fill:var(--muted)">1.75e+4</text><line x1="58" x2="546" y1="40.8" y2="40.8" style="stroke:var(--line)"/><text x="52" y="44.8" text-anchor="end" style="fill:var(--muted)">2e+4</text><line x1="58" x2="58" y1="244" y2="248" style="stroke:var(--muted)"/><text x="58" y="261" text-anchor="middle" style="fill:var(--muted)">20k</text><line x1="155.6" x2="155.6" y1="244" y2="248" style="stroke:var(--muted)"/><text x="155.6" y="261" text-anchor="middle" style="fill:var(--muted)">25k</text><line x1="253.2" x2="253.2" y1="244" y2="248" style="stroke:var(--muted)"/><text x="253.2" y="261" text-anchor="middle" style="fill:var(--muted)">30k</text><line x1="350.8" x2="350.8" y1="244" y2="248" style="stroke:var(--muted)"/><text x="350.8" y="261" text-anchor="middle" style="fill:var(--muted)">35k</text><line x1="448.4" x2="448.4" y1="244" y2="248" style="stroke:var(--muted)"/><text x="448.4" y="261" text-anchor="middle" style="fill:var(--muted)">40k</text><line x1="546" x2="546" y1="244" y2="248" style="stroke:var(--muted)"/><text x="546" y="261" text-anchor="middle" style="fill:var(--muted)">45k</text><line x1="58" x2="546" y1="244" y2="244" style="stroke:var(--muted)"/><text x="302" y="282" text-anchor="middle" style="fill:var(--ink)">Molecular mass assumed (Da)</text><text transform="translate(14 138) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">kcat (s⁻¹)</text><line x1="58" x2="546" y1="183.1" y2="183.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="178.1" text-anchor="end" style="fill:var(--muted)">printed kcat 11,948.8 s⁻¹</text><line x1="194.6" x2="194.6" y1="32" y2="244" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="198.6" y="44" text-anchor="start" style="fill:var(--muted)">27,000 Da</text><line x1="370.7" x2="370.7" y1="32" y2="244" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="374.7" y="60" text-anchor="start" style="fill:var(--muted)">36,018 Da (paper's own)</text><path d="M58 237.8L62.9 235.8L67.8 233.9L72.6 231.9L77.5 230L82.4 228L87.3 226.1L92.2 224.1L97 222.2L101.9 220.2L106.8 218.3L111.7 216.3L116.6 214.3L121.4 212.4L126.3 210.4L131.2 208.5L136.1 206.5L141 204.6L145.8 202.6L150.7 200.7L155.6 198.7L160.5 196.8L165.4 194.8L170.2 192.8L175.1 190.9L180 188.9L184.9 187L189.8 185L194.6 183.1L199.5 181.1L204.4 179.2L209.3 177.2L214.2 175.3L219 173.3L223.9 171.3L228.8 169.4L233.7 167.4L238.6 165.5L243.4 163.5L248.3 161.6L253.2 159.6L258.1 157.7L263 155.7L267.8 153.8L272.7 151.8L277.6 149.8L282.5 147.9L287.4 145.9L292.2 144L297.1 142L302 140.1L306.9 138.1L311.8 136.2L316.6 134.2L321.5 132.3L326.4 130.3L331.3 128.3L336.2 126.4L341 124.4L345.9 122.5L350.8 120.5L355.7 118.6L360.6 116.6L365.4 114.7L370.3 112.7L375.2 110.8L380.1 108.8L385 106.8L389.8 104.9L394.7 102.9L399.6 101L404.5 99L409.4 97.1L414.2 95.1L419.1 93.2L424 91.2L428.9 89.2L433.8 87.3L438.6 85.3L443.5 83.4L448.4 81.4L453.3 79.5L458.2 77.5L463 75.6L467.9 73.6L472.8 71.7L477.7 69.7L482.6 67.7L487.4 65.8L492.3 63.8L497.2 61.9L502.1 59.9L507 58L511.8 56L516.7 54.1L521.6 52.1L526.5 50.2L531.4 48.2L536.2 46.2L541.1 44.3L546 42.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="194.6" cy="183.1" r="4.5" style="fill:var(--ink);opacity:1"/><circle cx="370.7" cy="112.6" r="4.5" style="fill:var(--ink);opacity:1"/><text class="fibub-mark" x="546" y="282" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. kcat worked out from the paper's Vmax of 26,553 U/mg against the molecular mass assumed. The printed kcat pins the mass at 27,000 Da, five figures of a round number, not the 36,018 Da the same paper predicts for the protein.</figcaption></figure>
<!-- /fig:kcat -->

The catalytic efficiency checks out against the printed parts: 11,948.8 ÷ 0.544 = 21,964.7, and the paper prints 21,972.7, which is what you get if the unrounded Km was 0.5438 mg/mL. So the efficiency was computed from the same kcat, and the one quantity to treat with care is the mass.

Which mass is right is not something an audit can settle; it depends on what was in the cuvette. The useful point is that the paper's kcat and the paper's predicted mass cannot both be describing the same molecule, and a reader who recomputes kcat from the printed Vmax will get a different answer. Anyone comparing proteases across papers should recompute kcat from Vmax and a stated mass rather than taking kcat as given — which is one line of arithmetic in the [[enzyme-kinetics-fitter]] workflow.

### 3. Why the band runs at 38 kDa and not 36

The paper predicts 36017.65 Da and sees about 38 kDa. The gap is about 2 kDa, and 2 kDa is roughly what an N-terminal histidine tag weighs. The usual pET-28a(+) leader begins MGSSHHHHHHSSGLVPRGSH; the protein maths behind the ion exchange pH tool gives that twenty-residue peptide an average mass of 2,181.3 Da as a free peptide, which is **2,163.3 Da** once it is joined to the next residue and loses a molecule of water.

36,017.65 + 2,163.3 = **38,181 Da**, or 38.2 kDa.

So the observed band and the predicted mass are reconciled by the tag, with no need for a modification or a processing step. The real pET-28a leader runs on past that twenty-residue stretch before it reaches the BamHI site, so the agreement should be read as "the tag is the right size to explain the gap", not as a mass measurement. A gel band read to the nearest kDa cannot tell 38.2 from 39.6.

One more mass check is worth doing because it catches errors in the other direction. Divide the predicted mass by the residue count: 36,017.65 ÷ 351 = **102.6 Da per residue**. The textbook rule of thumb, 110 Da per residue, would have predicted 38.6 kDa for the same protein. A 7 % shortfall is normal for this family, which is rich in alanine, glycine and serine — the three lightest residues — so this is a check that passes, and knowing it passes is what makes the kcat discrepancy evidence rather than a guess.

### 4. The two primers, read back

The paper prints both cloning primers. Pasting each into the DNA sequence tools gives their length and GC content straight away, and the tool's reverse complement button gives the far more useful thing: what the construct's own strand says.

| | Forward (named BamHI F′) | Reverse (named NotI R′) |
| --- | --- | --- |
| Length | 37 nt | 38 nt |
| GC content, whole primer | 59.5 % | 63.2 % |
| 5′ tail (19 nt) | 63.2 % GC | 68.4 % GC |
| Gene-specific 3′ part | 18 nt, 55.6 % GC | 19 nt, 57.9 % GC |
| Restriction sites in it | BamHI at 8, EcoRI at 14 | NotI at 6, HindIII at 14 |

Two things come out of that table. First, each primer carries **two** sites, not one. On the finished insert the order along the top strand is BamHI, EcoRI … HindIII, NotI, which is the order those four sites appear in the pET-28a(+) polylinker, so all four pairings (BamHI/HindIII, BamHI/NotI, EcoRI/HindIII, EcoRI/NotI) would cut and ligate in the right orientation. The primer design is more flexible than the method text, which names only BamHI and NotI. A [[restriction-digest]] run of the finished sequence, or a quick look at a [[plasmid-map]], makes that visible in a few seconds.

Second, reverse-complementing the reverse primer gives

CGCAGAAGCAGCAACACGTAAGCTTGCGGCCGCACTCG

and the six-frame translation shows why that matters. Read in the frame where the gene-specific 19 bases start a codon, it comes out as R R S S N T **stop**: the TAA is formed by the last base of the gene-specific part and the first two bases of the HindIII site. In the other two frames there is no stop codon at all before the end of the primer, and the protein would run on into the vector. Which of the three applies depends on the exact length of the insert, which the paper does not print. That is precisely the check the six-frame translation exists for, and it takes one paste and one click.

## How we made the graphs

The script is `scripts/blog-figures/bacillus-protease-orf-length-codon-count-and-kcat-mass-audit.mjs`.

- Figure 1 is pure code arithmetic: for each amino-acid count from 370 to 386 it plots 3*n* and 3*n* + 3. The paper's claimed pair (378 amino acids, 1,134 bp including a stop codon) is marked as a single point, and the two horizontal guides are 1,134 and 1,137 bp.
- Figure 2 plots kcat against assumed molecular mass from 20 to 45 kDa for the paper's Vmax of 26,553 U/mg, with vertical guides at the recovered 27,000 Da and at the paper's own predicted 36017.65 Da, and a horizontal guide at the printed kcat of 11,948.8 s⁻¹.
- The primer numbers in the tables come from `gc()`, `counts()`, `reverseComplement()` and `translate()` in `src/lib/sci/seqtools.ts`, the module behind the DNA sequence tools. The restriction-site positions are plain `indexOf` searches for the four published recognition sequences.
- The tag mass comes from `analyse()` in `src/lib/sci/protparam.ts`, the module behind the ion exchange pH tool, which builds a protein's formula from each residue's own chemical formula and standard atomic weights.
- Every input number is a value printed in the paper's running text, listed in `sources:` above. Nothing here is simulated, and no table or figure from the paper is reproduced.

## How we test the maths

The checks live in `tests/sci-tools/sequence-tools.mjs`, which runs with every change as part of `node tests/sci.mjs`. Three of them are new with this article:

1. The forward primer is 37 nt with 59.5 % GC and its gene-specific 18 bases translate to AEEAKE; the reverse primer is 38 nt with 63.2 % GC.
2. The reverse complement of the reverse primer is CGCAGAAGCAGCAACACGTAAGCTTGCGGCCGCACTCG, and translating it in frame 0 gives a stop codon at the seventh codon while frames 1 and 2 give none.
3. 378 codons need 1,134 bases without a stop codon and 1,137 with one, and 1,134 bases hold 377 codons plus a stop.

Alongside them the file pins the general behaviour the tool relies on: the standard genetic code translates ATG GCA TAA as M A stop, the reverse complement of an ambiguous base becomes N, GC content ignores ambiguity codes except S and W, and `findOrfs` recovers a planted reading frame on the bottom strand with the right 1-based coordinates.

## Check it yourself

On the [[sequence-tools|DNA sequence tools]] page:

1. Paste `CGAGTGCGGCCGCAAGCTTACGTGTTGCTGCTTCTGCG` into the **Sequence** box. The **Summary** shows 38 bases and 63.2 % GC.
2. Press **Reverse complement**. You should see `CGCAGAAGCAGCAACACGTAAGCTTGCGGCCGCACTCG`.
3. Copy that result back into the **Sequence** box, then set **Reading frame** to the whole sequence, frame +1, under **Translation**. The protein reads `RRSSNT*ACGRT`: the asterisk is the stop codon made by the HindIII site.
4. Change **Reading frame** to +2 and then +3. Neither has a stop codon, which is the point of checking all three.

On the [[ion-exchange-ph]] page, paste `MGSSHHHHHHSSGLVPRGSH` as the protein sequence. The summary gives an average mass of 2181.3 Da and 20 residues; subtract one water (18.0 Da) for the mass it adds to a fusion protein.

For the kcat, no tool is needed, only the formula above: 26,553 × 36,017.65 ÷ 60,000 = 15,940 s⁻¹ with the paper's own mass, and 26,553 × 27,000 ÷ 60,000 = 11,948.85 s⁻¹ with the mass the paper actually used.

## What researchers can use it for

- **Before you submit, check the three-way arithmetic** of base pairs, amino acids and stop codon in your own manuscript. One paste into the DNA sequence tools and the ORF list gives the length with and without the stop, so the sentence in your results can be written from the tool rather than from memory.
- **Recompute kcat from Vmax yourself** whenever you compare enzymes across papers, and write down which mass you used: precursor, pro-enzyme or mature. The 25 % difference seen here is bigger than most of the differences people compare.
- **Reverse-complement every reverse primer** and translate it in all three frames before ordering. Accidental stop codons and accidental in-frame restriction sites are the two commonest avoidable cloning failures, and the [[primer-checker]] and the DNA sequence tools between them show both.
- **Sanity-check a predicted mass against a gel** with the mean residue mass. 102 to 112 Da per residue covers almost every protein; a number outside that range means the residue count and the mass are not describing the same molecule.
- **Teaching.** The codon ladder in Figure 1 is a two-minute exercise that makes the triplet code concrete, and it needs no data beyond a sentence from a real paper.

## The fine print

- The paper is open access under CC BY 4.0. Everything quoted here is a short factual value from its running text; no table or figure has been reproduced, and all the arithmetic is ours.
- We did not have the gene or protein sequence. Every statement about the insert is derived from the two printed primers and the printed lengths, and where the answer depends on the sequence we say so rather than guessing it.
- The mass of the pET-28a(+) leader is computed for the twenty residues MGSSHHHHHHSSGLVPRGSH only. The real leader is longer, so 38.2 kDa is a lower bound on the tagged mass, and the agreement with the ~38 kDa band is an explanation of the gap, not a measurement.
- Nothing here questions the enzyme's measured properties. An arithmetic audit can only test the relationships between printed numbers; it cannot test an experiment.
- Not advice of any kind. The tools are for learning and for checking your own numbers.
