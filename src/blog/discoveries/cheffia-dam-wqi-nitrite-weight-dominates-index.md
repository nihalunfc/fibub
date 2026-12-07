---
title: "Three of ten parameters carry 95 % of this water quality index's weight"
summary: "A 2026 study predicted an Algerian dam’s water quality index with machine learning. The three parameters it found most important are 95 % of the index by definition."
tools: [water-quality-index, uncertainty-calculator, non-detects]
updated: 2026-11-30
sources:
  - "Bordjihene F, Tachi SE, Bouguerra H, Arrar J (2026), Using machine learning models to predict the surface water quality index: a case study of the Cheffia dam (eastern Algeria), Frontiers in Earth Science 14: 1761770, doi:10.3389/feart.2026.1761770. CC BY 4.0, from the copyright statement printed on the article's own PDF and confirmed on Crossref, checked 2026-11-30 (no retraction or correction on the Crossref record). Values used here: its Table 2 (the ten parameters, their WHO 1993 standards Sn, the assigned weights 1/Sn and the relative weights Wn = K/Sn, with the sum of 1/Sn = 14.7312 and K = 0.0679), its Table 3 (the measured means over 277 samples), its Table 1 (the five WQI classes), the stated quality-rating formula Qn = 100 (Vn − Vi0)/(Sn − Vi0) with Vi0 = 0 except pH = 7.0, the sample counts and WQI ranges per class for 1992-2012 and 2018-2022, and the reported best model (XGBoost with nitrite, phosphate and ammonium, R² = 0.987)."
  - "Weighted Arithmetic Water Quality Index: standard method, written here from the equations the paper itself prints. No fibub tool implements this index; the recomputation in this article is our own arithmetic."
  - "CCME Water Quality Index 1.0 (Canadian Council of Ministers of the Environment, 2001): scope F1, frequency F2, amplitude F3 and the 1.732 scaling, as implemented in src/lib/sci/wqi.ts. Method only; no guideline values are built in."
  - "Kish, L. (1965), Survey Sampling: the effective sample size (Σw)² / Σw², used here on the index weights."
paper:
  title: "Using machine learning models to predict the surface water quality index: a case study of the Cheffia dam (eastern Algeria)"
  authors: "Bordjihene F, Tachi SE, Bouguerra H, Arrar J"
  journal: "Frontiers in Earth Science"
  year: 2026
  doi: "10.3389/feart.2026.1761770"
  url: "https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2026.1761770/full"
  licence: "CC BY 4.0"
  reviewed: true
---

A water quality index turns a page of laboratory results into one number, so that a reservoir can be followed from year to year. A 2026 paper in *Frontiers in Earth Science* took 277 monthly samples from the **Cheffia dam** in eastern Algeria, spanning 1992 to 2012 and 2018 to 2022, scored them with the **Weighted Arithmetic Water Quality Index**, and then trained eight machine learning models to predict that score. The best, XGBoost given only **nitrite, phosphate and ammonium**, reached R² = 0.987, which the authors present as a way to cut laboratory work. This article recomputes the index from the paper's own printed weights, and shows that those three parameters carry **95 % of the index's weight by definition** — so the model is recovering an arithmetic formula, not discovering chemistry. Along the way the [[water-quality-index]] tool scores the same water on the **CCME** index for comparison, with the [[uncertainty-calculator]] for the sensitivity of a weighted sum and the [[non-detects|non-detect statistics]] tool for the awkward fact that the index's most powerful parameter sits near its detection limit.

## The paper in brief

The Cheffia dam supplies drinking water in north-eastern Algeria. The authors assembled 277 monthly samples — 226 from 1992 to 2012 and 51 from 2018 to 2022 — of ten parameters: pH, dissolved residue, dissolved oxygen, nitrate, nitrite, ammonium, phosphate, five-day biochemical oxygen demand, chemical oxygen demand and organic matter.

Each sample was scored with the **Weighted Arithmetic WQI**, which works in three steps:

1. **A weight per parameter**, taken as the reciprocal of its permissible limit: wₙ = 1/Sₙ, with the limits from the WHO's 1993 guidelines. A tight limit means a heavy weight.
2. **A relative weight**, Wₙ = wₙ / Σw, so the weights add to one. The paper prints Σ(1/Sₙ) = **14.7312** and K = 1/Σ = **0.0679**.
3. **A quality rating** per parameter, Qₙ = 100 (Vₙ − Vᵢ₀) / (Sₙ − Vᵢ₀), where Vₙ is the measurement and Vᵢ₀ the ideal value — zero for everything except pH, where it is 7.0. The index is the weighted sum, Σ Wₙ Qₙ, on a scale where **0 to 25 is excellent, 26 to 50 good, 51 to 75 poor, 76 to 100 very poor and above 100 unsuitable for drinking**.

They report a clear deterioration: in 1992 to 2012, 53.5 % of samples were excellent and 7.5 % unsuitable; in 2018 to 2022, only 5.9 % were excellent, 39.2 % were poor and 7.8 % unsuitable. They then trained eight regression models to predict the WQI, ran a feature-importance analysis that singled out **nitrite, phosphate and ammonium**, and found XGBoost with just those three inputs the best performer at R² = 0.987.

The deterioration finding is about the water, and nothing here touches it. The modelling finding is about the index, and that is checkable with a calculator.

## Checked with the tools

Everything below is a **recomputation from the paper's Table 2 (limits and weights) and Table 3 (measured means)**, plus one run of the CCME index on the same ten limits. The paper's per-sample data are not published, so no individual sample from the paper is reproduced; all of the sample-level statements below are about the index's structure, which the two printed tables fix completely.

**Step 1: the weight table is right.** First, the good news. Adding the printed reciprocals gives Σ(1/Sₙ) = **14.7312**, matching the paper exactly, and K = **0.0679**. Each relative weight comes out as printed to the digit shown — nitrite 0.678833, ammonium and phosphate 0.135767, dissolved oxygen and BOD 0.013577, organic matter 0.009698, pH 0.007986, COD 0.003394, nitrate 0.001358 and dissolved residue 0.0000452 — and they sum to **1.0000000000**. Table 2 can be trusted.

**Step 2: what the weighting actually does.** The weights are reciprocals of limits, and the limits span four orders of magnitude: 0.1 mg/L for nitrite, 1500 mg/L for dissolved residue. So the weights span four orders of magnitude too:

| Parameter | Limit Sₙ | Relative weight Wₙ | Share of the weight |
|---|---|---|---|
| Nitrite | 0.1 mg/L | 0.678833 | **67.9 %** |
| Ammonium | 0.5 mg/L | 0.135767 | 13.6 % |
| Phosphate | 0.5 mg/L | 0.135767 | 13.6 % |
| Dissolved oxygen | 5 mg/L | 0.013577 | 1.4 % |
| BOD₅ | 5 mg/L | 0.013577 | 1.4 % |
| Organic matter | 7 mg/L | 0.009698 | 1.0 % |
| pH | 8.5 | 0.007986 | 0.8 % |
| COD | 20 mg/L | 0.003394 | 0.3 % |
| Nitrate | 50 mg/L | 0.001358 | 0.1 % |
| Dissolved residue | 1500 mg/L | 0.0000452 | 0.005 % |

**Nitrite, ammonium and phosphate together are 95.0 % of the index.** The other seven parameters, including every oxygen measure and the whole of the salinity signal, share the remaining 5 %.

There is a standard one-number summary for how concentrated a set of weights is: Kish's effective sample size, (Σw)² / Σw², which the [[uncertainty-calculator]] uses in the same spirit when it reports which input dominates a propagated result. For these ten weights it is **2.007**. The ten-parameter index has the statistical weight of **two equally weighted parameters**. Figure 1 shows the same thing as a cumulative curve.

<!-- fig:weights -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Nitrite alone carries 67.9 per cent of the index weight; the three heaviest parameters carry 95.0 per cent between them." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Ten parameters, but the weights of about two</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Ten parameters, but the weights of about two</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.6" y2="219.6" style="stroke:var(--line)"/><text x="52" y="223.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="134.8" y2="134.8" style="stroke:var(--line)"/><text x="52" y="138.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="92.4" y2="92.4" style="stroke:var(--line)"/><text x="52" y="96.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="106.8" x2="106.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="106.8" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="204.4" x2="204.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="204.4" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="399.6" x2="399.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="399.6" y="279" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="497.2" x2="497.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="497.2" y="279" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Parameters, heaviest weight first</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of the index (%)</text><path d="M58 262L106.8 118.1L155.6 89.3L204.4 60.5L253.2 57.7L302 54.8L350.8 52.7L399.6 51L448.4 50.3L497.2 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L106.8 123.6L155.6 115.3L204.4 75.2L253.2 63.4L302 59.2L350.8 54.6L399.6 52.1L448.4 50.1L497.2 50L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L546 50" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Share of the weight</text><line x1="220.8" x2="232.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="236.8" y="40" style="fill:var(--muted)">Share of the index value</text><line x1="419.6" x2="431.6" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:4 4"/><text x="435.6" y="40" style="fill:var(--muted)">If all ten weighed the same</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The ten parameters of the paper's index, heaviest weight first, as a cumulative share of the index weight and of the index value at the measured means. Three of ten parameters carry 95.0 per cent of the weight. The dashed line is what an equally weighted index would look like. Computed from the paper's Tables 2 and 3.</figcaption></figure>
<!-- /fig:weights -->

**Step 3: so the machine learning result is arithmetic.** The index is **exactly linear** in the measured concentrations: WQI = Σ Wₙ (100/(Sₙ − Vᵢ₀)) Vₙ plus a constant from pH's ideal value. There is nothing to learn. A regression given all ten parameters should reach R² = 1.000 exactly, up to numerical noise; a regression given the three heaviest should reach whatever share of the variance those three carry. The paper's feature-importance analysis ranked **nitrite, phosphate and ammonium** most influential, which is precisely the ranking of the weight column, and its three-input XGBoost reached **R² = 0.987** — the expected result of fitting a linear formula from which you have removed 5 % of the coefficient weight.

Put the measured means through the formula and the shares show up in the value as well as in the weights. Our recomputation gives **WQI = 41.6** from the ten means, which lands in the paper's own "good" band and is consistent with its class counts:

| Parameter | Mean | Quality rating Qₙ | Sub-index Wₙ Qₙ | Share of the index |
|---|---|---|---|---|
| Nitrite | 0.04 mg/L | 40.0 | 27.153 | **65.3 %** |
| Phosphate | 0.29 mg/L | 58.0 | 7.875 | 18.9 % |
| Dissolved oxygen | 8.52 mg/L | 170.4 | 2.314 | 5.6 % |
| Ammonium | 0.06 mg/L | 12.0 | 1.629 | 3.9 % |
| Organic matter | 6.43 mg/L | 91.9 | 0.891 | 2.1 % |
| BOD₅ | 3.07 mg/L | 61.4 | 0.834 | 2.0 % |
| pH | 7.92 | 61.3 | 0.490 | 1.2 % |
| COD | 24.04 mg/L | 120.2 | 0.408 | 1.0 % |
| Nitrate | 4.41 mg/L | 8.8 | 0.012 | 0.03 % |
| Dissolved residue | 299.02 mg/L | 19.9 | 0.001 | 0.002 % |
| **Total** | | | **41.606** | 100 % |

Nitrite, ammonium and phosphate supply **88.1 %** of the index value. Chemical oxygen demand is the **only parameter that actually exceeds its limit** (24.04 against 20 mg/L, a quality rating of 120) and it contributes **1 %**.

**Step 4: the dissolved-oxygen row is wrong in principle.** Look at the oxygen line again. The paper applies Vᵢ₀ = 0 to dissolved oxygen, so its quality rating is 100 × 8.52 / 5 = **170.4**: the formula reads a healthy 8.52 mg/L as 70 % *over* a limit. But 5 mg/L is a **minimum**, not a maximum, and more oxygen is better. The published Weighted Arithmetic method handles this by giving oxygen an ideal value of 14.6 mg/L and reversing the rating. As printed, **5.6 % of the Cheffia index is the penalty for the reservoir being well oxygenated** — more than ammonium contributes, and five times more than the one parameter that is genuinely out of compliance. The direction of the error is not small either: a reservoir that went anoxic would see its oxygen rating fall towards zero and its index *improve*.

**Step 5: what a differently built index says about the same water.** The [[water-quality-index]] tool implements the **CCME** index, which is built the other way round. It uses no weights at all. Instead it asks three questions: how many variables failed their objective at least once (scope, F1), how many individual tests failed (frequency, F2), and by how much the failures overshot (amplitude, F3); the index is 100 − √(F1² + F2² + F3²) / 1.732, where **100 is perfect**.

Give the tool the same ten limits — as upper limits for the pollutants, a **lower** limit of 5 mg/L for oxygen and both bounds for pH — and the ten measured means, and it returns:

| CCME output | Value |
|---|---|
| Variables failing | 1 of 10 (COD) |
| F1 (scope) | 10.00 |
| F2 (frequency) | 10.00 |
| Normalised sum of excursions | 0.0202 |
| F3 (amplitude) | 1.98 |
| **CCME WQI** | **91.76 — Good** |

Both indices call this water "Good", which looks like agreement and is not. 91.76 on the CCME scale is near the top of its range, four points off "Excellent"; 41.6 on the Weighted Arithmetic scale is in the middle of its range, with "excellent" being under 25. One index says the water is almost perfect; the other says it is halfway to unsuitable. The difference is entirely in how the two are built: CCME cares whether a limit was broken, so a nitrite reading at 40 % of its limit contributes **nothing**, while the Weighted Arithmetic index charges 679 index units per mg/L of nitrite whether the limit is broken or not.

Figure 2 makes that concrete by varying nitrite alone across the WHO limit and leaving the other nine parameters at their means.

<!-- fig:nitrite -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The Weighted Arithmetic index rises by 679 units per mg/L of nitrite and crosses 100 just above the WHO limit, while the CCME index barely moves until nitrite exceeds the limit and then steps down." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The same water, two indices, one parameter moving</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The same water, two indices, one parameter moving</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="200.4" y2="200.4" style="stroke:var(--line)"/><text x="52" y="204.4" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="128.8" y2="128.8" style="stroke:var(--line)"/><text x="52" y="132.8" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="57.2" y2="57.2" style="stroke:var(--line)"/><text x="52" y="61.2" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">0.05</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">0.1</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">0.15</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Nitrite (mg/L), the other nine parameters at their means</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Index value</text><line x1="58" x2="546" y1="128.8" y2="128.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="123.80000000000001" text-anchor="end" style="fill:var(--muted)">unsuitable for drinking (Weighted Arithmetic)</text><line x1="302" x2="302" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="298" y="62" text-anchor="end" style="fill:var(--muted)">WHO limit</text><line x1="155.6" x2="155.6" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="159.6" y="62" text-anchor="start" style="fill:var(--muted)">mean</text><path d="M58 251.3L60.4 250.3L62.9 249.4L65.3 248.4L67.8 247.4L70.2 246.4L72.6 245.5L75.1 244.5L77.5 243.5L80 242.6L82.4 241.6L84.8 240.6L87.3 239.6L89.7 238.7L92.2 237.7L94.6 236.7L97 235.7L99.5 234.8L101.9 233.8L104.4 232.8L106.8 231.9L109.2 230.9L111.7 229.9L114.1 228.9L116.6 228L119 227L121.4 226L123.9 225.1L126.3 224.1L128.8 223.1L131.2 222.1L133.6 221.2L136.1 220.2L138.5 219.2L141 218.2L143.4 217.3L145.8 216.3L148.3 215.3L150.7 214.4L153.2 213.4L155.6 212.4L158 211.4L160.5 210.5L162.9 209.5L165.4 208.5L167.8 207.5L170.2 206.6L172.7 205.6L175.1 204.6L177.6 203.7L180 202.7L182.4 201.7L184.9 200.7L187.3 199.8L189.8 198.8L192.2 197.8L194.6 196.8L197.1 195.9L199.5 194.9L202 193.9L204.4 193L206.8 192L209.3 191L211.7 190L214.2 189.1L216.6 188.1L219 187.1L221.5 186.2L223.9 185.2L226.4 184.2L228.8 183.2L231.2 182.3L233.7 181.3L236.1 180.3L238.6 179.3L241 178.4L243.4 177.4L245.9 176.4L248.3 175.5L250.8 174.5L253.2 173.5L255.6 172.5L258.1 171.6L260.5 170.6L263 169.6L265.4 168.7L267.8 167.7L270.3 166.7L272.7 165.7L275.2 164.8L277.6 163.8L280 162.8L282.5 161.9L284.9 160.9L287.4 159.9L289.8 158.9L292.2 158L294.7 157L297.1 156L299.6 155L302 154.1L304.4 153.1L306.9 152.1L309.3 151.2L311.8 150.2L314.2 149.2L316.6 148.2L319.1 147.3L321.5 146.3L324 145.3L326.4 144.4L328.8 143.4L331.3 142.4L333.7 141.4L336.2 140.5L338.6 139.5L341 138.5L343.5 137.5L345.9 136.6L348.4 135.6L350.8 134.6L353.2 133.7L355.7 132.7L358.1 131.7L360.6 130.7L363 129.8L365.4 128.8L367.9 127.8L370.3 126.9L372.8 125.9L375.2 124.9L377.6 123.9L380.1 123L382.5 122L385 121L387.4 120.1L389.8 119.1L392.3 118.1L394.7 117.1L397.2 116.2L399.6 115.2L402 114.2L404.5 113.2L406.9 112.3L409.4 111.3L411.8 110.3L414.2 109.4L416.7 108.4L419.1 107.4L421.6 106.4L424 105.5L426.4 104.5L428.9 103.5L431.3 102.5L433.8 101.6L436.2 100.6L438.6 99.6L441.1 98.7L443.5 97.7L446 96.7L448.4 95.7L450.8 94.8L453.3 93.8L455.7 92.8L458.2 91.9L460.6 90.9L463 89.9L465.5 88.9L467.9 88L470.4 87L472.8 86L475.2 85L477.7 84.1L480.1 83.1L482.6 82.1L485 81.2L487.4 80.2L489.9 79.2L492.3 78.2L494.8 77.3L497.2 76.3L499.6 75.3L502.1 74.3L504.5 73.4L507 72.4L509.4 71.4L511.8 70.5L514.3 69.5L516.7 68.5L519.2 67.5L521.6 66.6L524 65.6L526.5 64.6L528.9 63.6L531.4 62.7L533.8 61.7L536.2 60.7L538.7 59.8L541.1 58.8L543.6 57.8L546 56.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 140.6L60.4 140.6L62.9 140.6L65.3 140.6L67.8 140.6L70.2 140.6L72.6 140.6L75.1 140.6L77.5 140.6L80 140.6L82.4 140.6L84.8 140.6L87.3 140.6L89.7 140.6L92.2 140.6L94.6 140.6L97 140.6L99.5 140.6L101.9 140.6L104.4 140.6L106.8 140.6L109.2 140.6L111.7 140.6L114.1 140.6L116.6 140.6L119 140.6L121.4 140.6L123.9 140.6L126.3 140.6L128.8 140.6L131.2 140.6L133.6 140.6L136.1 140.6L138.5 140.6L141 140.6L143.4 140.6L145.8 140.6L148.3 140.6L150.7 140.6L153.2 140.6L155.6 140.6L158 140.6L160.5 140.6L162.9 140.6L165.4 140.6L167.8 140.6L170.2 140.6L172.7 140.6L175.1 140.6L177.6 140.6L180 140.6L182.4 140.6L184.9 140.6L187.3 140.6L189.8 140.6L192.2 140.6L194.6 140.6L197.1 140.6L199.5 140.6L202 140.6L204.4 140.6L206.8 140.6L209.3 140.6L211.7 140.6L214.2 140.6L216.6 140.6L219 140.6L221.5 140.6L223.9 140.6L226.4 140.6L228.8 140.6L231.2 140.6L233.7 140.6L236.1 140.6L238.6 140.6L241 140.6L243.4 140.6L245.9 140.6L248.3 140.6L250.8 140.6L253.2 140.6L255.6 140.6L258.1 140.6L260.5 140.6L263 140.6L265.4 140.6L267.8 140.6L270.3 140.6L272.7 140.6L275.2 140.6L277.6 140.6L280 140.6L282.5 140.6L284.9 140.6L287.4 140.6L289.8 140.6L292.2 140.6L294.7 140.6L297.1 140.6L299.6 140.6L302 140.6L304.4 152.2L306.9 152.2L309.3 152.2L311.8 152.2L314.2 152.2L316.6 152.3L319.1 152.3L321.5 152.3L324 152.3L326.4 152.3L328.8 152.3L331.3 152.3L333.7 152.3L336.2 152.3L338.6 152.3L341 152.3L343.5 152.3L345.9 152.4L348.4 152.4L350.8 152.4L353.2 152.4L355.7 152.4L358.1 152.4L360.6 152.4L363 152.4L365.4 152.4L367.9 152.5L370.3 152.5L372.8 152.5L375.2 152.5L377.6 152.5L380.1 152.5L382.5 152.5L385 152.5L387.4 152.6L389.8 152.6L392.3 152.6L394.7 152.6L397.2 152.6L399.6 152.6L402 152.6L404.5 152.7L406.9 152.7L409.4 152.7L411.8 152.7L414.2 152.7L416.7 152.7L419.1 152.8L421.6 152.8L424 152.8L426.4 152.8L428.9 152.8L431.3 152.8L433.8 152.9L436.2 152.9L438.6 152.9L441.1 152.9L443.5 152.9L446 152.9L448.4 153L450.8 153L453.3 153L455.7 153L458.2 153L460.6 153.1L463 153.1L465.5 153.1L467.9 153.1L470.4 153.1L472.8 153.1L475.2 153.2L477.7 153.2L480.1 153.2L482.6 153.2L485 153.2L487.4 153.3L489.9 153.3L492.3 153.3L494.8 153.3L497.2 153.4L499.6 153.4L502.1 153.4L504.5 153.4L507 153.4L509.4 153.5L511.8 153.5L514.3 153.5L516.7 153.5L519.2 153.5L521.6 153.6L524 153.6L526.5 153.6L528.9 153.6L531.4 153.7L533.8 153.7L536.2 153.7L538.7 153.7L541.1 153.7L543.6 153.8L546 153.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Weighted Arithmetic WQI (0 = best)</text><line x1="328.8" x2="340.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="344.8" y="40" style="fill:var(--muted)">CCME WQI (100 = best)</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The Weighted Arithmetic WQI the paper uses (recomputed from its own weights and limits) and the CCME WQI the fibub tool computes, for the same water with only nitrite varied. The two indices run in opposite directions, and they disagree completely about how much nitrite matters.</figcaption></figure>
<!-- /fig:nitrite -->

At zero nitrite, the paper's index reads **14.45** ("excellent"); at the WHO limit of 0.1 mg/L it reads **82.34** ("very poor"); at 0.2 mg/L it reads **150.2** ("unsuitable for drinking"). The CCME index sits flat at **91.76** until nitrite passes its limit, then steps down to **82.53** at 0.2 mg/L. For comparison, the paper's index moves by just **0.0027 units per mg/L of nitrate** and **0.000003 per mg/L of dissolved residue**: you could add 1,000 mg/L of dissolved solids to this reservoir and the index would not move in its third decimal place.

**Step 6: the parameter that decides everything sits near its detection limit.** The mean nitrite is **0.04 mg/L**. Many laboratories quote nitrite detection limits between 0.005 and 0.05 mg/L, so a good share of 277 monthly samples over thirty years will have been reported as "less than" something. Whatever value is substituted for those — zero, the limit, or half the limit — is then multiplied by 679. If half the limit were substituted at 0.01 mg/L rather than zero, the index would shift by nearly **7 units**, which is a quarter of a class boundary. That is the right job for the [[non-detects|non-detect statistics]] tool, which estimates means and percentiles from censored data properly instead of substituting a constant. The paper does not say how it handled non-detects, and with this weighting it is the single most consequential methodological choice in the study.

## How we made the graphs

Both figures and every number come from `scripts/blog-figures/cheffia-dam-wqi-nitrite-weight-dominates-index.mjs` in fibub's public code.

The CCME curve and the table in Step 5 come from `wqi`, `excursion` and `category` in `src/lib/sci/wqi.ts`, the maths behind the [[water-quality-index]] tool: `excursion` gives how far a value is outside an objective as a ratio, and `wqi` assembles F1, F2, F3 and the index with the CCME 1.732 scaling and the five categories.

The Weighted Arithmetic index is **recomputed in the script itself**, from the formula the paper prints, because **no fibub tool implements it** — the tool does CCME only. We say so plainly rather than quietly reusing the tool's name for both.

Where the inputs came from:

- the ten parameters, their WHO 1993 limits and the printed weights: the paper's Table 2;
- the measured means: the paper's Table 3;
- the quality-rating formula and the ideal values (0, except pH 7.0): the paper's own text;
- the class boundaries: the paper's Table 1;
- the CCME objectives (upper limits for pollutants, a lower limit for oxygen, both for pH): **our translation** of the paper's limits into the form CCME needs. The choice to give oxygen a lower bound is ours and is the correct treatment; the paper's own index does not do it;
- the pH lower bound of 6.5 in the CCME run: **our assumption**, the usual drinking-water floor. The measured mean of 7.92 passes either way, so it changes nothing here.

## How we test the maths

`tests/sci-tools/water-quality-index.mjs`, run by `tests/sci.mjs` on every change to fibub, pins the index:

- **Excursions both ways.** A value of 24.04 against an upper objective of 20 must give an excursion of 0.2020, and a value of 4 against a lower objective of 5 must give 0.25. A passing value must give exactly 0.
- **A perfect data set.** If no test fails, F1, F2 and F3 are all zero and the index is exactly 100, "Excellent".
- **The worst case.** As the normalised sum of excursions grows without bound, F3 approaches 100 and the index approaches 100 − √(3 × 100²)/1.732 = 0, "Poor", and is clamped at 0.
- **The category boundaries** must be exactly 95, 80, 65 and 45, inclusive at the lower edge.
- **New with this article:** the ten Cheffia objectives with the ten measured means must give F1 = 10, F2 = 10, a normalised excursion sum of 0.02020, F3 = 1.98000 and an index of **91.75516**, "Good", with COD the only failing variable; raising nitrite to 0.2 mg/L must give F1 = 20 and an index of **82.53392**. The Weighted Arithmetic side is pinned too: Σ(1/Sₙ) = 14.731171, the relative weights must sum to 1 to 1 part in 10¹², nitrite's relative weight must be 0.6788327, the index at the measured means must be **41.60551**, and the effective number of parameters (Σw)²/Σw² must be **2.00715**.

## Check it yourself

On the [[water-quality-index]] page:

1. Replace the **Objectives** box with a header row and the ten parameters, comma or tab separated, lowest allowed value then highest:

   `variable, lowest allowed, highest allowed`
   `pH, 6.5, 8.5` / `DR, , 1500` / `DO, 5, ` / `NO3, , 50` / `NO2, , 0.1` / `NH4, , 0.5` / `PO4, , 0.5` / `BOD5, , 5` / `COD, , 20` / `OM, , 7`

   Note that **DO is given a lowest value, not a highest** — that single choice is what Step 4 above is about.
2. Replace the **Results** box with a header row of the same names and one row of the ten means:

   `sample, pH, DR, DO, NO3, NO2, NH4, PO4, BOD5, COD, OM`
   `Means 1992-2022, 7.92, 299.02, 8.52, 4.41, 0.04, 0.06, 0.29, 3.07, 24.04, 6.43`
3. Under **Water quality index** the headline reads about **91.76, Good**, with *Scope (F1)* **10.0 %** ("1 of 10 variables failed at least once"), *Frequency (F2)* **10.0 %**, *Amplitude (F3)* **1.98** (normalised sum of excursions 0.0202) and *Index* **91.76**. The *By variable* table names COD as the failure. A *Caution* line also appears, because one sample is far fewer than the four the index wants — quite right, and it is why Step 5 above is a structural comparison, not a monitoring result.
4. Change the NO2 value from `0.04` to `0.2` and recalculate: F1 and F2 both jump to **20.0 %**, F3 to **10.7**, and the index falls to **82.53** — still **Good**.
5. Now do the paper's index with a calculator instead, on the same numbers: 0.678833 × (100 × 0.2 / 0.1) = **135.8** from nitrite alone, already past 100, "unsuitable for drinking", before the other nine parameters are added.
6. Put NO2 back to `0.04` and change **COD** from `24.04` to `19`, inside its limit. Every variable now passes, and the CCME index is exactly **100.0, Excellent**. The paper's index would barely move, because COD is 1 % of it.

Those two experiments, side by side, are the whole argument: the same water, the same limits, two indices, two completely different pictures of which measurement matters.

## What researchers can use it for

- **Check the weights before you trust an index.** Add the reciprocal limits, divide, and look at the biggest share. If one parameter is over half the index, your index is that parameter with decoration. (Σw)²/Σw² gives the honest count of how many parameters you are really measuring.
- **Interpret a feature-importance result against the formula it is predicting.** If the target is a weighted sum, feature importance recovers the weights. That is a validation of the model, not a finding about the catchment.
- **Decide what to stop measuring, carefully.** Dropping a parameter that carries 0.005 % of an index saves laboratory money and loses almost no index precision — but it also loses the parameter, and salinity matters for irrigation even when the index ignores it.
- **Score the same data on an index that does not use weights.** The [[water-quality-index]] tool's CCME method asks only whether objectives were met and by how much they were missed, which is the right question for compliance monitoring.
- **Handle censored results properly.** Where the heaviest-weighted parameter is near its detection limit, substituting a constant moves the index. The [[non-detects|non-detect statistics]] tool gives defensible estimates instead.
- **Give dissolved oxygen a floor, not a ceiling.** Any index that treats oxygen as a pollutant will reward a reservoir for going anoxic.

## The fine print

- The fibub tool implements the **CCME** index, not the Weighted Arithmetic index the paper uses. The recomputation of the paper's index is our own arithmetic from the formula it prints, and we have said so at each step. (A weighted-arithmetic option would be a reasonable addition to the tool, and we have noted it.)
- Our index value of 41.6 is computed from the **means** of 277 samples, not from the samples. Because the Weighted Arithmetic index is exactly linear in the concentrations, the mean of the per-sample indices equals the index of the means, so 41.6 is the correct average index — but it says nothing about the spread, and the paper's own range runs from 3.82 to 224.64.
- The CCME run uses one sample (the means), so its scope and frequency factors are both 10 and its amplitude comes from a single excursion. On a real 277-sample series CCME would weigh how *often* each limit was broken, which is its main strength and which we cannot reproduce without the data.
- The detection-limit discussion uses typical laboratory nitrite limits, not the paper's; the paper does not state its limits of detection or how non-detects were treated.
- We have not audited the paper's machine learning tables, its train-test split or its error metrics. The argument here is about the target variable, not about the models.
- None of this disputes the paper's main environmental conclusion that the Cheffia dam's water quality deteriorated between the two periods. If anything it sharpens it: the deterioration the index reports is mostly a nitrite, ammonium and phosphate signal, which is a nutrient-enrichment story worth saying out loud.
