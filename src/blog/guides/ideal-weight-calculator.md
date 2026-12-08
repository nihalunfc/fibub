---
title: "Where 'ideal weight' formulas come from, and why a BMI range is better"
seoTitle: "Ideal body weight formulas vs a BMI range, explained"
summary: "What the Devine, Robinson, Miller and Hamwi formulas were made for, how a BMI weight range is worked out, and when the Asian cut-offs apply. Not medical advice."
tools: [ideal-weight-calculator, body-measures, body-fat-calculator, calorie-calculator]
updated: 2026-12-07
sources:
  - "Healthy BMI 18.5 to 24.9 (overweight from 25, obese from 30): World Health Organization, Body mass index (BMI) fact pages, https://www.who.int/data/gho/data/themes/topics/topic-details/GHO/body-mass-index (checked 2026-12-05 by title only; fibub did not re-open the page, so check the official source)."
  - "Asian cut-offs (23 and 27.5 as action points): WHO Expert Consultation, Appropriate body-mass index for Asian populations, The Lancet 363, 157 to 163, 2004. fibub did not re-open the paper on 2026-12-05; check the official source."
  - "Formulas, in kg for height over 5 feet in inches: Devine 1974 (men 50 + 2.3, women 45.5 + 2.3), Robinson 1983 (men 52 + 1.9, women 49 + 1.7), Miller 1983 (men 56.2 + 1.41, women 53.1 + 1.36), Hamwi 1964 (men 48 + 2.7, women 45.5 + 2.2), as tabulated in Pai and Paloucek, The origin of the 'ideal' body weight equations, Annals of Pharmacotherapy 34, 1066 to 1069, 2000. fibub could not open that paper on 2026-12-05; the Devine and Hamwi figures differ slightly from the metric versions on Wikipedia (Ideal body weight), so treat all four as rough rules."
---

"Ideal weight" sounds like one exact number, but the idea comes from two very different places: a set of short formulas written for doctors working out medicine doses, and the Body Mass Index (BMI) range used in public health. This article explains both, so you can read the ideal weight calculator's results sensibly. It is for adults, and it is general information, not medical advice: muscle, frame, age and health all matter, so talk to your doctor about your own weight. To work out your own BMI and waist size, use [[body-measures]]; to estimate how much of your weight is fat, try the [[body-fat-calculator]]; and to turn a goal into daily food energy, see the [[calorie-calculator]].

## What it is

**The BMI range.** BMI is weight divided by height squared:

**BMI = weight (kg) ÷ height (m)²**

Turn it around and any BMI gives a weight for your height: **weight = BMI × height²**. The World Health Organization calls a BMI of 18.5 to 24.9 the healthy range for adults, so the healthy weights for a height are 18.5 × h² up to 24.9 × h². That gives a **range**, often 15 kg or more wide, which reflects that healthy bodies differ.

**The Asian cut-offs.** A WHO expert group found that many people of Asian background have more health risk at a lower BMI. It named 23 and 27.5 as points for action, so the tool's Asian option uses 18.5 to 22.9 as the healthy range, 23 for overweight and 27.5 for obese.

**The classic formulas.** In the 1960s to 1980s, doctors needed a quick "ideal body weight" to dose some drugs. Each formula has the same shape:

**Weight (kg) = base + amount per inch × inches over 5 feet**

The base and the amount differ by sex and by author: Devine (1974), Robinson (1983), Miller (1983) and Hamwi (1964). They come from small groups of people, were built for heights over 5 feet (152 cm), and give a single number with no range. For someone shorter than 5 feet the inches are negative, so the formula subtracts, and the results can be very low.

The calculator shows both side by side, with the working for each formula, so you can see how far they agree.

## How to use it

1. Choose male or female; this changes only the formula results, not the BMI range.
2. Pick centimetres or feet and inches, and type your height.
3. Tick **Use the Asian cut-offs** if they apply to you.
4. Choose whether weights show in kilograms or pounds.
5. If you like, type your weight now to see your BMI and which group it falls in.
6. Read the healthy range, the spread of the four formulas and the table with each formula's working, then copy the result if you want to keep it.

## A worked example

Lin is a woman, 160 cm tall, of East Asian background, and weighs 62 kg.

- Height in metres: 1.60, so h² = 2.56.
- Healthy range with the Asian cut-offs: 18.5 × 2.56 = **47.4 kg** to 22.9 × 2.56 = **58.6 kg**. With the standard range the top would be 24.9 × 2.56 = 63.7 kg.
- Inches over 5 feet: 160 ÷ 2.54 = 62.99 inches, so 2.99 inches over.
- Devine: 45.5 + 2.3 × 2.99 = **52.4 kg**. Robinson: 49 + 1.7 × 2.99 = **54.1 kg**. Miller: 53.1 + 1.36 × 2.99 = **57.2 kg**. Hamwi: 45.5 + 2.2 × 2.99 = **52.1 kg**.
- The four formulas span 52.1 to 57.2 kg, all inside the BMI range.
- Lin's BMI now: 62 ÷ 2.56 = **24.2**. On the standard scale that is healthy; with the Asian cut-offs it is just in the overweight group, which is why the box matters.

## Checked with the tools

Every number was run through the calculator's own code (`src/lib/health/ideal-weight.ts`) in Node: `ideal()` for the BMI range and the four formulas, and `bmi()` and `bmiBand()` for Lin's BMI on both scales. While checking, we saw that the working column showed "0.0 inches over 5 ft" for people under 5 feet, although the formulas had (correctly) used a negative number; the column now shows the real figure with its minus sign.

The chart runs the same code for women at every height from 150 to 185 cm. All four formulas stay inside the standard BMI range, and they agree more closely for taller women: about 8.5 kg apart at 150 cm and 4.5 kg apart at 185 cm, because Miller's line climbs more slowly than the others.

<!-- fig:heights -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For women from 150 to 185 centimetres the Devine, Robinson, Miller and Hamwi formulas all sit inside the BMI 18.5 to 24.9 weight range, and they disagree by about 8.5 kilograms at 150 centimetres but only about 4.5 at 185." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Four formulas inside the BMI range (women)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Four formulas inside the BMI range (women)</text><line x1="58" x2="546" y1="233.6" y2="233.6" style="stroke:var(--line)"/><text x="52" y="237.6" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="160.2" y2="160.2" style="stroke:var(--line)"/><text x="52" y="164.2" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="86.7" y2="86.7" style="stroke:var(--line)"/><text x="52" y="90.7" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="197.4" x2="197.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="197.4" y="269" text-anchor="middle" style="fill:var(--muted)">160</text><line x1="336.9" x2="336.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="336.9" y="269" text-anchor="middle" style="fill:var(--muted)">170</text><line x1="476.3" x2="476.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="476.3" y="269" text-anchor="middle" style="fill:var(--muted)">180</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Height (cm)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Weight (kg)</text><path d="M58 221.4L71.9 218.1L85.9 214.8L99.8 211.5L113.8 208.1L127.7 204.8L141.7 201.5L155.6 198.1L169.5 194.8L183.5 191.5L197.4 188.2L211.4 184.8L225.3 181.5L239.3 178.2L253.2 174.9L267.1 171.5L281.1 168.2L295 164.9L309 161.5L322.9 158.2L336.9 154.9L350.8 151.6L364.7 148.2L378.7 144.9L392.6 141.6L406.6 138.3L420.5 135L434.5 131.6L448.4 128.3L462.3 125L476.3 121.7L490.2 118.3L504.2 115L518.1 111.7L532.1 108.4L546 105" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 206.5L71.9 204L85.9 201.6L99.8 199.1L113.8 196.7L127.7 194.2L141.7 191.7L155.6 189.3L169.5 186.8L183.5 184.3L197.4 181.9L211.4 179.4L225.3 177L239.3 174.5L253.2 172.1L267.1 169.6L281.1 167.2L295 164.7L309 162.2L322.9 159.8L336.9 157.3L350.8 154.9L364.7 152.4L378.7 149.9L392.6 147.5L406.6 145L420.5 142.6L434.5 140.1L448.4 137.7L462.3 135.2L476.3 132.7L490.2 130.3L504.2 127.8L518.1 125.4L532.1 122.9L546 120.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 190.3L71.9 188.3L85.9 186.3L99.8 184.3L113.8 182.4L127.7 180.4L141.7 178.4L155.6 176.5L169.5 174.5L183.5 172.6L197.4 170.6L211.4 168.6L225.3 166.6L239.3 164.7L253.2 162.7L267.1 160.7L281.1 158.8L295 156.8L309 154.9L322.9 152.9L336.9 150.9L350.8 148.9L364.7 147L378.7 145L392.6 143L406.6 141.1L420.5 139.1L434.5 137.2L448.4 135.2L462.3 133.2L476.3 131.2L490.2 129.3L504.2 127.3L518.1 125.4L532.1 123.4L546 121.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 221.1L71.9 217.9L85.9 214.7L99.8 211.5L113.8 208.3L127.7 205.2L141.7 202L155.6 198.8L169.5 195.6L183.5 192.4L197.4 189.3L211.4 186.1L225.3 182.9L239.3 179.7L253.2 176.5L267.1 173.4L281.1 170.2L295 167L309 163.8L322.9 160.6L336.9 157.5L350.8 154.3L364.7 151.1L378.7 147.9L392.6 144.7L406.6 141.6L420.5 138.4L434.5 135.2L448.4 132L462.3 128.8L476.3 125.6L490.2 122.5L504.2 119.3L518.1 116.1L532.1 112.9L546 109.7" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><path d="M58 227.6L71.9 225.6L85.9 223.6L99.8 221.5L113.8 219.4L127.7 217.3L141.7 215.2L155.6 213.1L169.5 210.9L183.5 208.8L197.4 206.6L211.4 204.4L225.3 202.2L239.3 200L253.2 197.8L267.1 195.6L281.1 193.3L295 191.1L309 188.8L322.9 186.5L336.9 184.2L350.8 181.9L364.7 179.5L378.7 177.2L392.6 174.8L406.6 172.4L420.5 170.1L434.5 167.7L448.4 165.3L462.3 162.8L476.3 160.4L490.2 157.9L504.2 155.5L518.1 153L532.1 150.5L546 148" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><text x="542" y="164" text-anchor="end" style="fill:var(--ink)">BMI 18.5</text><path d="M58 174.8L71.9 172L85.9 169.3L99.8 166.5L113.8 163.7L127.7 160.8L141.7 158L155.6 155.1L169.5 152.2L183.5 149.3L197.4 146.4L211.4 143.5L225.3 140.5L239.3 137.6L253.2 134.6L267.1 131.6L281.1 128.6L295 125.5L309 122.4L322.9 119.3L336.9 116.3L350.8 113.1L364.7 110L378.7 106.9L392.6 103.7L406.6 100.5L420.5 97.3L434.5 94L448.4 90.8L462.3 87.5L476.3 84.2L490.2 81L504.2 77.6L518.1 74.3L532.1 70.9L546 67.6" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><text x="542" y="61.599999999999994" text-anchor="end" style="fill:var(--ink)">BMI 24.9</text><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Devine</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">Robinson</text><line x1="210.8" x2="222.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="226.8" y="40" style="fill:var(--muted)">Miller</text><line x1="280" x2="292" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="296" y="40" style="fill:var(--muted)">Hamwi</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>ideal() run for women at every centimetre from 150 to 185. Dashed lines: the standard BMI 18.5 and 24.9 weights. An estimate, not medical advice.</figcaption></figure>
<!-- /fig:heights -->

## Where it is used

- **Medicine dosing.** Pharmacists and doctors still use ideal body weight, usually Devine, to dose some drugs and set ventilator volumes.
- **Health checks.** Nurses and coaches use the BMI range as a quick screening number, not a diagnosis.
- **Goal setting.** People planning weight change can pick a goal inside the range, then plan food with a calorie tool.

## Common mistakes

- **Treating a formula as a target.** They are single numbers from small, old studies. Use the range.
- **Using BMI for very muscular people.** Muscle is heavy, so athletes can show as overweight. Waist size and body fat tell you more.
- **Applying it to children or in pregnancy.** Children use growth charts by age, and pregnancy needs a clinician.
- **Ignoring the Asian cut-offs when they apply.** The health risk starts lower for many people of Asian background.

## Questions people ask

**Why do the four formulas disagree?** Each author fitted different data with different starting points. A spread of a few kilograms between them is normal.

**Is the bottom of the range a good goal?** Not necessarily. Anywhere in the range is counted as healthy; talk to your doctor before aiming low.

**Does age change the range?** The adult BMI range is the same at every adult age, but doctors may read it differently in older people. Ask yours.
