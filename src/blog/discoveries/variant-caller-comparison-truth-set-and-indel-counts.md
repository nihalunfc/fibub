---
title: "Variant caller comparison: the truth set and indel counts recovered"
summary: "A 2026 PLOS ONE study ranks six variant callers on chromosome 20 and a whole genome. We recompute every F1, recover the truth-set size it never prints, and find two indel counts that its own scores contradict."
tools: [vcf-viewer, fastq-inspector, sequence-tools, genome-browser-lite]
updated: 2026-12-08
sources:
  - "Pinto, V., Sousa, L. and Silva, C. (2026), Variant calling in genomics: A comparative performance analysis and decision guide, PLOS One 21(2): e0339891, doi:10.1371/journal.pone.0339891. Licence CC BY 4.0, from the Crossref record checked 2026-12-08 (the journal page prints 'Creative Commons Attribution License' with no version in the sentence; the 4.0 is in the link). Crossref carries no update-to, retraction or correction for this DOI, checked 2026-12-08. Values used here, all from the Results text (the per-caller tables are supplementary files we did not see): chromosome 20 SNP counts GATK 103,825, SAMtools 101,639, FreeBayes 100,911, VarScan2 93,615, Octopus 89,832, DeepVariant 85,840; indels Octopus 19,605 (10,323 insertions and 9,282 deletions), FreeBayes 16,311, SAMtools 15,146, VarScan2 13,247, DeepVariant 346, GATK 275; Ti/Tv 2.00, 2.07, 2.03, 1.92, 1.93, 1.88; het/hom 1.77 to 2.50; In/Del 0.89 to 1.11; records passing filters FreeBayes 328,360, GATK 123,220, SAMtools 116,952; records failing filters DeepVariant 59,970, Octopus 9,080, VarScan2 2,896, FreeBayes and SAMtools zero; precision, recall and F1 for six callers on chromosome 20 and five on the whole genome; whole-genome coverage about 50x."
paper:
  title: "Variant calling in genomics: A comparative performance analysis and decision guide"
  authors: "Pinto V, Sousa L, Silva C"
  journal: "PLOS One"
  year: 2026
  doi: "10.1371/journal.pone.0339891"
  url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0339891"
  licence: "CC BY 4.0"
  reviewed: true
---

Every genomics project has to pick a variant caller, and the usual way to pick one is a benchmark table: run six callers on the same reads, score each against a truth set, print precision, recall and F1. A 2026 paper in *PLOS One* does exactly that, on human chromosome 20 and then on a whole genome at about 50-fold coverage, and recommends DeepVariant for a single chromosome and Strelka2 for a genome. This article is an **arithmetic audit of that table**: no clinical, diagnostic or health claim is made anywhere in it, and nothing here is medical advice — a variant call is not a diagnosis, and for anything of that kind the official sources are the place to look. What we do is take the paper's own printed numbers, recompute them with the [[vcf-viewer]], and see what they imply about each other. The step before this one is read quality, which is the [[fastq-inspector]]'s job; the step after is looking at what you called, with the [[genome-browser-lite]].

## The paper in brief

Six callers — GATK HaplotypeCaller, FreeBayes, SAMtools/bcftools, VarScan2, Octopus and DeepVariant — were run on the same alignments for chromosome 20, with Strelka2 joining and DeepVariant and VarScan2 dropping out for the whole genome. Default recommended settings throughout; no filtering thresholds are given.

For chromosome 20 the Results text prints, for each caller, the number of SNPs, the number of indels, the transition-to-transversion ratio, the heterozygous-to-homozygous ratio, the insertion-to-deletion ratio, and in three cases the number of records that passed or failed filters. Then precision, recall and F1 against a truth set. DeepVariant wins on chromosome 20 (F1 0.8754) and Strelka2 on the whole genome (0.9009); FreeBayes is last in both.

Two numbers stand out before any arithmetic. FreeBayes passes **328,360** records on chromosome 20, two and a half times anyone else, while its SNP and indel counts, 100,911 and 16,311, are unremarkable. And GATK reports **275** indels where SAMtools reports 15,146 and Octopus 19,605 — a factor of fifty.

## Checked with the tools

The VCF viewer reads a VCF of any size and reports the same quantities the paper tabulates: how many records are of each variant class, the Ti/Tv ratio, the het and hom counts per sample, how many records passed FILTER. Crucially it has **six** variant classes, not two: SNV, insertion, deletion, **MNV**, **complex** and other. That third pair is where the audit starts.

**Step 1: the control. Every printed F1 reproduces.** F1 = 2PR/(P + R) is fixed by the row it sits in. Precision and recall are printed to four decimals, so the F1 that follows has a window about ±8 × 10⁻⁵ wide. All **eleven** rows of the two performance tables land inside their own window (Figure 1) — including the two callers that print the same F1, 0.7915, where GATK's computes to 0.791516 and SAMtools' to 0.791534. The tie is real, not a typo. A passing control is what makes the rest evidence.

<!-- fig:f1 -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="All eleven printed F1 scores sit inside the window that rounding precision and recall to four decimals allows, so the F1 column is a control that passes." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Every printed F1 reproduces from its own precision and recall</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Every printed F1 reproduces from its own precision and recall</text><line x1="58" x2="546" y1="228.7" y2="228.7" style="stroke:var(--line)"/><text x="52" y="232.7" text-anchor="end" style="fill:var(--muted)">-1</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="73.3" y2="73.3" style="stroke:var(--line)"/><text x="52" y="77.3" text-anchor="end" style="fill:var(--muted)">1</text><line x1="106.8" x2="106.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="106.8" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="204.4" x2="204.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="204.4" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="399.6" x2="399.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="399.6" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="497.2" x2="497.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="497.2" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">row of the two performance tables</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">printed − computed, in rounding windows</text><line x1="58" x2="546" y1="73.3" y2="73.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="68.3" text-anchor="end" style="fill:var(--muted)">edge of the window</text><line x1="58" x2="546" y1="228.7" y2="228.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><circle cx="58" cy="193.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="190" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="219.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="175" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="201.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="198.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="81.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="399.6" cy="204.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="100.9" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="130.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="207.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">chr20</text><circle cx="125" cy="36" r="4" style="fill:var(--c-tools)"/><text x="136" y="40" style="fill:var(--muted)">whole genome</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The control check. For each of the eleven rows of the two performance tables, the printed F1 minus the F1 computed from the same row, divided by half the width of the window that four-decimal rounding allows. Every row is inside its window.</figcaption></figure>
<!-- /fig:f1 -->

**Step 2: a printed ratio recovers counts the paper does not print.** The insertion-to-deletion ratio is given to two decimals alongside the indel total, and insertions and deletions are whole numbers. For most callers that leaves a range — SAMtools' 15,146 indels at 1.06 allow 7,776 to 7,811 insertions — but for the two small indel sets it is unique:

| caller | indels printed | In/Del printed | insertions | deletions |
|---|---|---|---|---|
| GATK | 275 | 0.96 | **135** | **140** |
| DeepVariant | 346 | 0.97 | **170** | **176** |
| Octopus | 19,605 | 1.11 | 10,292 to 10,335 | 9,270 to 9,313 |

Octopus is the control here: the paper prints its insertions and deletions outright, 10,323 and 9,282, and those add to 19,605 and divide to 1.1122, which rounds to the printed 1.11 and sits inside the recovered range. The same trick on Ti/Tv recovers the transversion count of every caller to within about ±60 out of 30,000.

**Step 3: SNPs plus indels do not add up to the records.** For the three callers whose record totals are printed:

| caller | records passing | SNPs + indels | left over |
|---|---|---|---|
| SAMtools | 116,952 | 116,785 | 167 (**0.14 %**) |
| GATK | 123,220 | 104,100 | 19,120 (**15.5 %**) |
| FreeBayes | 328,360 | 117,222 | 211,138 (**64.3 %**) |

SAMtools closes. FreeBayes leaves nearly two thirds of its output outside the SNP-and-indel accounting, and GATK leaves a sixth. Those left-over records are what the VCF viewer calls MNVs and complex variants: a record whose reference and alternate alleles are both several bases long and of equal length (`AT` to `GC`) is an MNV, and one of unequal length with changes at both ends is complex. FreeBayes is famous for emitting them; the paper's two-class accounting has nowhere to put them. That single fact explains both of the paper's puzzles about FreeBayes — why it appears to call 2.5 times as much as anyone else, and why its precision is lowest.

We checked that reading with the tool rather than asserting it. Writing a scaffold VCF with GATK's printed summary — 103,825 SNVs split at its own Ti/Tv of 1.92, 135 insertions, 140 deletions, 19,120 MNVs and genotypes in its own het/hom ratio of 2.50 — and reading it back through the viewer's own parser returns **123,220 records**, Ti/Tv 1.9200, In/Del 0.9643 and het/hom 2.5000. The printed row is reproducible, and the viewer names the class the paper leaves unnamed.

**Step 4: the truth set, recovered.** Precision is TP/(TP + FP) and recall is TP/T where T is the number of true variants, so for any caller

```
T = (calls evaluated) × precision ÷ recall
```

All six callers were scored against the **same** truth set, so this must give the same T six times. Using each caller's SNV-plus-indel count as the number of calls:

<!-- fig:truth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="The number of true variants implied by each caller precision, recall and SNV plus indel count. Octopus, VarScan2 and SAMtools land within 0.6 per cent of 82,579; DeepVariant, GATK and FreeBayes fall well below." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The truth set each caller’s own numbers imply</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The truth set each caller’s own numbers imply</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">6e+4</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">7e+4</text><line x1="58" x2="546" y1="106" y2="106" style="stroke:var(--line)"/><text x="52" y="110" text-anchor="end" style="fill:var(--muted)">8e+4</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">9e+4</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">DeepVaria</text><line x1="155.6" x2="155.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="155.6" y="271" text-anchor="middle" style="fill:var(--muted)">Octopus</text><line x1="253.2" x2="253.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="253.2" y="271" text-anchor="middle" style="fill:var(--muted)">VarScan2</text><line x1="350.8" x2="350.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="350.8" y="271" text-anchor="middle" style="fill:var(--muted)">GATK</text><line x1="448.4" x2="448.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="448.4" y="271" text-anchor="middle" style="fill:var(--muted)">SAMtools</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">FreeBayes</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">caller</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">variants in the truth set</text><line x1="58" x2="546" y1="86.9" y2="86.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="81.9" text-anchor="end" style="fill:var(--muted)">82,579 (three callers agree)</text><circle cx="58" cy="189.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="89.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="85.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="180.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="85.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="139.2" r="4" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Each caller's own precision, recall and SNV-plus-indel count imply a size for the truth set they were all scored against. Three of the six agree to better than a per cent; the three that do not are the three whose indel counts are in question.</figcaption></figure>
<!-- /fig:truth -->

| caller | implied truth set |
|---|---|
| Octopus | 82,250 |
| SAMtools | 82,722 |
| VarScan2 | 82,766 |
| FreeBayes | 75,513 |
| GATK | 69,953 |
| DeepVariant | 68,755 |

Figure 2 plots them. Three callers agree on **82,579 variants, within 0.63 % of each other** — a number the paper never prints, recovered from its own percentages. The other three are 9 to 17 % low.

**Step 5: and the three that disagree name their own error.** Turn the equation round. If the truth set holds 82,579 variants, then each caller must have been scored on T × recall ÷ precision calls:

| caller | calls the truth set requires | SNVs printed | indels this implies | indels printed |
|---|---|---|---|---|
| GATK | 122,889 | 103,825 | **19,064** | 275 |
| DeepVariant | 103,515 | 85,840 | **17,675** | 346 |
| FreeBayes | 128,191 | 100,911 | **27,280** | 16,311 |

The three callers that agreed in Step 4 are the control, and they pass: the same calculation gives Octopus 20,043 implied indels against 19,605 printed, SAMtools 14,944 against 15,146 and VarScan2 13,006 against 13,247 — within 2.2 % in all three cases. Figure 3 draws the two columns side by side.

<!-- fig:indels -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Printed indel counts against the counts the shared truth set requires. For four callers the two agree; GATK prints 275 where about 19,100 are needed and DeepVariant prints 346 where about 17,700 are needed." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Indels printed, and indels the same table requires</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Indels printed, and indels the same table requires</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">1,000</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">10,000</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100,000</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">DeepVaria</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">Octopus</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">VarScan2</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">GATK</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">SAMtools</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">FreeBayes</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">caller</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">indels (log scale)</text><circle cx="58" cy="232.1" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="102.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="115" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="239.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="110.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="108.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="58" cy="105.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="101.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="115.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="103.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="111.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="91.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">printed</text><circle cx="139.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="150.4" y="40" style="fill:var(--muted)">implied by the shared truth set</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. Printed indel counts (dark) against the counts each caller would need for its own precision and recall to be consistent with the shared truth set (blue). Log scale.</figcaption></figure>
<!-- /fig:indels -->

GATK's own precision, recall and the shared truth set require about **19,100 indels**, which is in the same range as SAMtools' 15,146 and Octopus' 19,605 — and the number of calls that implies, 122,889, lands within **0.27 %** of GATK's own printed record total of 123,220. Two independent routes, the performance row and the record count, agree on a figure the indel row contradicts by a factor of seventy. DeepVariant tells the same story: about 17,700 indels implied against 346 printed.

FreeBayes is the interesting third case. Its implied 128,191 evaluated calls sit **9 % above** its SNV-plus-indel count and **61 % below** its record total, which is what you would expect if its complex records were broken apart into their component SNVs and indels before scoring — the normalisation step that every benchmarking harness performs and that this paper does not mention. The decomposition would add roughly 11,000 records, which is 5 % of the 211,138 complex ones.

**Step 6: what still cannot be checked.** The het/hom ratios run from 1.77 to 2.50. For a single human sample on one chromosome they should be close to each other, because they are a property of the genome rather than of the caller, and a ratio of 1.77 against 2.50 is a 41 % spread. That is a hint and no more: without per-caller record totals for DeepVariant, Octopus and VarScan2 we cannot turn it into a count. Nor can we check the whole-genome table the same way, because its indel counts are given as "about 13,000".

## How we made the graphs

The script is `scripts/blog-figures/variant-caller-comparison-truth-set-and-indel-counts.mjs`. It imports `VcfStats`, `varType` and `isTransition` from `src/lib/sci/vcf.ts`, the module behind the VCF viewer, and does the rest with plain arithmetic on the paper's printed values, which are all listed in `sources:`.

The scaffold VCF in Step 3 is **ours**, not the paper's: a plain text file built to carry exactly GATK's printed summary row, so that the real parser can be made to produce it. It contains no real variant positions — every record sits at a made-up position seven bases after the one before — and it exists only to show that the printed row is internally realisable and to name the left-over class.

**Our assumptions**, all in the script: that the six chromosome-20 callers were scored against one truth set (the paper describes one benchmarking set-up, and the agreement of three callers to 0.63 % is the evidence); that "calls evaluated" means the SNV-plus-indel count unless a record total is printed; and that four-decimal rounding of precision and recall is the only uncertainty in the F1 column. The truth-set figure 82,579 is the mean of the three agreeing callers; using any one of them alone moves every number in Step 5 by under a per cent.

## How we test the maths

The checks are in `tests/sci-tools/vcf-viewer.mjs` and run with `node tests/sci.mjs` on every change.

- **The six variant classes.** `varType` is checked on the four shapes the audit turns on: `A`→`G` is an SNV, `A`→`ATG` an insertion, `ATG`→`A` a deletion and `AT`→`GC` an **MNV** — which is neither a SNP nor an indel, the point of Step 3. Transitions are the four purine-purine and pyrimidine-pyrimidine swaps and nothing else.
- **A scaffold reproduces a printed summary row.** The GATK scaffold described above reads back as 123,220 records, 103,825 SNVs, 135 insertions, 140 deletions and 19,120 MNVs, with Ti/Tv 1.9200 exactly and In/Del 135/140, and the het and hom counts in the ratio 2.50 to four figures. Those are exact integers, not decimals we printed.
- **F1 is its own row (Figure 1).** For all eleven published rows, 2PR/(P + R) is inside the window that four-decimal rounding allows. The check uses the closed form, so it cannot drift.
- **Ti and Tv must add to the SNV count.** The recovered transition and transversion ranges are checked to satisfy Ti + Tv = SNVs exactly and Ti/Tv to round to the printed two decimals at both ends of the range.
- **The truth-set identity.** T = n × P ÷ R is checked to reproduce n when P and R are computed from a constructed confusion matrix, which pins the direction of the division — the mistake that would otherwise be invisible.

## Check it yourself

On the [[vcf-viewer|VCF viewer]] page:

1. Save these ten lines as a plain text file called `demo.vcf` (tabs between the columns):

```
##fileformat=VCFv4.2
#CHROM	POS	ID	REF	ALT	QUAL	FILTER	INFO	FORMAT	S1
chr20	1007	.	A	G	60	PASS	.	GT	0/1
chr20	1014	.	A	G	60	PASS	.	GT	0/1
chr20	1021	.	G	A	60	PASS	.	GT	1/1
chr20	1028	.	A	C	60	PASS	.	GT	0/1
chr20	1035	.	A	ATG	60	PASS	.	GT	0/1
chr20	1042	.	ATG	A	60	PASS	.	GT	1/1
chr20	1049	.	AT	GC	60	PASS	.	GT	0/1
chr20	1056	.	ACGT	A	40	LowQual	.	GT	0/1
```

2. Press **Open a VCF file** and choose it. The **Summary** shows 8 records.
3. In **Records** you should see **SNV 4**, **insertion 1**, **deletion 2**, **MNV 1**. Add up the SNVs and indels and you get 7, not 8: the MNV is the record a two-class table loses. That is Step 3 in miniature.
4. **Ti/Tv** reads **3.00**: three transitions (A↔G twice, G↔A once) against one transversion (A→C).
5. **Genotypes per sample** gives het 6 and hom-alt 2, a het/hom ratio of 3.00.
6. Set **PASS only** in **Filters** and the last record drops out: 7 records, and the deletion count falls to 1.
7. Press **Download filtered VCF** to keep what survived the filter.

## What researchers can use it for

- **Audit a benchmark table before choosing a caller.** Recompute F1 from precision and recall; recover the truth-set size from n × P ÷ R and check that every caller gives the same answer. A caller that disagrees is telling you something about its own row.
- **Find the class a two-column summary is dropping.** Load the VCF into the [[vcf-viewer]] and read **Records**: if MNV plus complex is more than a per cent or two of the file, SNPs-plus-indels is not the record count, and precision computed without normalising will be wrong.
- **Recover insertion and deletion counts from a printed ratio.** Two decimals plus the total is often a unique answer for small indel sets, which is a useful check on a supplementary table you cannot download.
- **Make a minimal VCF that reproduces a published row**, as in Step 3, before you trust the row. A scaffold is a few lines of text and the parser is the referee.
- **Teach variant classes.** The eight-line file above separates SNV, insertion, deletion and MNV, and shows a FILTER column doing its job, in one screen.

## The fine print

This is an arithmetic audit of a published benchmark table. It makes no clinical, diagnostic, health or ancestry claim of any kind, says nothing about any variant's meaning, and is **not medical advice**. Variant interpretation is governed by professional guidance; consult it and a qualified professional.

We did not see the paper's supplementary tables S1 to S4, which hold the per-caller statistics; every number we used is printed in the Results text and quoted in `sources:`. That is why several of our ranges are ranges: a record total for DeepVariant, Octopus or VarScan2 would close them. The scaffold VCF is ours and contains no real data. The truth-set recovery assumes one shared truth set and that precision and recall were computed the ordinary way; the three-caller agreement to 0.63 % is strong support for both, but it is support and not proof, and a benchmarking harness that scores SNVs and indels separately and then combines them would change the arithmetic. What we are confident about is the direction: GATK's and DeepVariant's printed indel counts cannot both be right and be consistent with their own precision, recall and record totals, and for GATK two independent routes agree on about 19,100 against the 275 printed.
