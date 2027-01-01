---
title: "Zombie-ant fungus: dead ants stay on plants for a median of 413 days, and what that hides"
summary: "In Borneo, ants killed by fungus stayed on plants for a median of 413 days. The study ran 298 days. We check how that works, and why a single count can overstate an outbreak."
tools: [censoring-simulator, hotspot-density, survival-analysis]
updated: 2027-01-01
published: 2027-01-02
sources:
  - "Koid, Q. Q., De Wint, F. C., Sathiya Seelan, J. S., Yusah, K. M., Klimes, P. and Fayle, T. M. (2026), Spatiotemporal dynamics of entomopathogenic fungal infections in Bornean lowland tropical rainforest, PeerJ 14, e22065. Licence CC BY 4.0, checked in the Crossref record, 2027-01-01. Only the abstract could be read; the full page could not be opened."
  - "From the abstract: three 25 m² plots, plants up to 2.2 m, seven counts over 298 days, 1,760 records of 417 bodies, 61.3 % ants, medians of 413 and 240 days, a Weibull survival model."
  - "From news reports of the paper (StudyFinds and Tech Explorist, December 2026): 238 ants and 150 others analysed; 62 % and 43 % still attached at the last count; nearest neighbours about 25 cm apart against about 30 cm at random."
  - "Nearest neighbour index: Clark, P. J. and Evans, F. C. (1954), Ecology 35: 445-453."
  - "Our assumptions: bodies are lost at a constant rate, counts are evenly spaced, and new deaths arrive steadily."
paper:
  title: "Spatiotemporal dynamics of entomopathogenic fungal infections in Bornean lowland tropical rainforest"
  authors: "Koid QQ, De Wint FC, Sathiya Seelan JS, Yusah KM, Klimes P, Fayle TM"
  journal: "PeerJ"
  year: 2026
  doi: "10.7717/peerj.22065"
  url: "https://peerj.com/articles/22065/"
  licence: "CC BY 4.0"
  reviewed: true
---

Some fungi infect an ant, change how it behaves, and make it climb a plant and hold on before it dies. They inspired the game and series *The Last of Us*. A new study in Borneo followed the bodies and found that half of the ants would still be in place after **413 days**. But the study lasted only **298 days**. How can it know? And what does such a long stay do to a count of dead ants? We check with the [[censoring-simulator]] and the [[hotspot-density]] tool. If you have your own data of this kind, use [[survival-analysis]].

## The paper in brief

- **The forest.** Three plots of 25 m² in Malaysian Borneo. Researchers searched living plants up to 2.2 m high, seven times in 298 days.
- **The victims.** They tagged 417 bodies. About 61 % were ants; the rest were mostly true bugs, plus spiders, flies and others.
- **How long they stay.** The median was 413 days for ants and 240 days for the others. Bodies higher up lasted longer.
- **Where they are.** Bodies sat in clusters, closer together than chance.

We could read only the abstract. A few numbers below come from news reports of the paper, and we say which.

## Checked with the tools

These are **our calculations and simulations**, not the paper's data.

**Step 1: can a 298-day study find a 413-day median?** Yes, but only as an estimate. The median is the day when half are gone. In this study, most ants were still there at the end. Statisticians call such cases *censored*: we know a body lasted at least that long, not how long in the end.

We simulated 1,000 studies with the paper's medians, a constant rate of loss, and every body watched for 298 days:

| | Still attached at 298 days | News reports say | Studies that never reached the halfway point |
|---|---|---|---|
| Ants (238) | 60.6 % | 62 % | **999 of 1,000** |
| Others (150) | 42.3 % | 43 % | 20 of 1,000 |

The shares agree well. But for ants the halfway point lies **115 days after the study ended**. A plain survival curve would say “median not reached”. The authors used a Weibull model, which draws a smooth curve through the data and carries it on. That is a normal method, but the answer depends on the curve's shape.

<!-- fig:stay -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Share of bodies still attached over 600 days. Ants reach half at 413 days, after the 298 day study ended; other victims reach half at 240 days, inside it." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Bodies still on their plants</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Bodies still on their plants</text><rect x="58" y="50" width="242.4" height="222" style="fill:var(--accent-soft)"/><text x="179.2" y="64" text-anchor="middle" style="fill:var(--muted)">watched for 298 days</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Days since first seen</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Still attached (%)</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="156" text-anchor="end" style="fill:var(--muted)">half left</text><path d="M58 50L66.1 53.7L74.2 57.3L82.2 60.8L90.3 64.3L98.4 67.8L106.5 71.1L114.6 74.4L122.6 77.7L130.7 80.9L138.8 84.1L146.9 87.2L154.9 90.2L163 93.3L171.1 96.2L179.2 99.1L187.3 102L195.3 104.8L203.4 107.5L211.5 110.3L219.6 112.9L227.7 115.6L235.7 118.2L243.8 120.7L251.9 123.2L260 125.7L268.1 128.1L276.1 130.5L284.2 132.8L292.3 135.1L300.4 137.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L66.1 56.3L74.2 62.4L82.2 68.3L90.3 74.1L98.4 79.7L106.5 85.1L114.6 90.4L122.6 95.5L130.7 100.5L138.8 105.4L146.9 110.1L154.9 114.7L163 119.1L171.1 123.4L179.2 127.6L187.3 131.7L195.3 135.7L203.4 139.5L211.5 143.3L219.6 146.9L227.7 150.5L235.7 153.9L243.8 157.2L251.9 160.5L260 163.6L268.1 166.7L276.1 169.7L284.2 172.6L292.3 175.4L300.4 178.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M300.4 137.4L308.6 139.6L316.7 141.8L324.9 144L333.1 146.2L341.3 148.3L349.5 150.3L357.7 152.4L365.9 154.4L374.1 156.4L382.2 158.3L390.4 160.2L398.6 162.1L406.8 163.9L415 165.7L423.2 167.5L431.4 169.3L439.6 171L447.7 172.7L455.9 174.3L464.1 176L472.3 177.6L480.5 179.2L488.7 180.7L496.9 182.2L505.1 183.8L513.2 185.2L521.4 186.7L529.6 188.1L537.8 189.5L546 190.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M300.4 178.1L308.6 180.8L316.7 183.4L324.9 186L333.1 188.4L341.3 190.8L349.5 193.1L357.7 195.4L365.9 197.6L374.1 199.7L382.2 201.8L390.4 203.8L398.6 205.8L406.8 207.7L415 209.5L423.2 211.3L431.4 213L439.6 214.7L447.7 216.4L455.9 218L464.1 219.5L472.3 221L480.5 222.5L488.7 223.9L496.9 225.3L505.1 226.6L513.2 227.9L521.4 229.2L529.6 230.4L537.8 231.6L546 232.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">ants</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">others</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="198" y="40" style="fill:var(--muted)">beyond the study</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Curves with the paper’s medians and a constant rate of loss (our assumption). Solid: inside the study. Dashed: an estimate beyond it. The ants only reach the halfway line in the dashed part.</figcaption></figure>
<!-- /fig:stay -->

How much? Suppose exactly 62 % last 298 days. If bodies fall off at a constant rate, the median is 432 days. If losses slow down with time (Weibull shape 0.7), it is 507. If they speed up (shape 1.5), it is 382. So “well over a year” is a safe reading. The exact 413 is less certain. For the other victims, the median falls inside the study, so it is firmer.

**Step 2: what does a long stay hide?** With a constant rate, a median of 413 days means an *average* stay of **596 days**, because a few bodies last for years. For the others it is 346 days. So a single walk through the forest counts about **1.6 years of dead ants at once**. It can look like an outbreak when it is a slow build-up.

It also changes who seems to suffer most. Imagine that ants and other animals die of fungus equally often. Ants stay longer, so you still find more of them. Over a 298-day study, ants would make up **58 %** of all bodies. The real share was 61.3 %. By this sum, ants need only about **14 % more deaths** than all the others together to explain it, not the 58 % more that the raw count suggests.

Does our simple forest match anything we did not put in? The paper made 1,760 records of 417 bodies, or **4.2 records each**. Our steady forest predicts **4.4**. If every body had been there from the first day, it would be 5.2. So many bodies must have arrived during the study.

**Step 3: are they really clustered?** News reports give an average distance of about 25 cm between an ant and its nearest neighbour. We threw 238 points at random onto three plots, 2,000 times. The usual result was **29.4 cm**, close to the 30 cm reported for the authors' own random layouts. The smallest of all 2,000 was 25.9 cm.

<!-- fig:near -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Distances in 2,000 random layouts centre on 29.4 cm and none is as small as the observed 25 cm." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Ants sit closer than chance</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Ants sit closer than chance</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="203.5" y2="203.5" style="stroke:var(--line)"/><text x="52" y="207.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="153.1" y2="153.1" style="stroke:var(--line)"/><text x="52" y="157.1" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="102.6" y2="102.6" style="stroke:var(--line)"/><text x="52" y="106.6" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="52.2" y2="52.2" style="stroke:var(--line)"/><text x="52" y="56.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="151" x2="151" y1="254" y2="258" style="stroke:var(--muted)"/><text x="151" y="271" text-anchor="middle" style="fill:var(--muted)">26</text><line x1="243.9" x2="243.9" y1="254" y2="258" style="stroke:var(--muted)"/><text x="243.9" y="271" text-anchor="middle" style="fill:var(--muted)">28</text><line x1="336.9" x2="336.9" y1="254" y2="258" style="stroke:var(--muted)"/><text x="336.9" y="271" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="429.8" x2="429.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="429.8" y="271" text-anchor="middle" style="fill:var(--muted)">32</text><line x1="522.8" x2="522.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="522.8" y="271" text-anchor="middle" style="fill:var(--muted)">34</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Average distance to the nearest body (cm)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Random layouts (%)</text><line x1="104.5" x2="104.5" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="108.5" y="44" text-anchor="start" style="fill:var(--muted)">seen: about 25 cm</text><path d="M69.6 254L81.2 254L81.2 254L92.9 254L104.5 254L104.5 254L116.1 254L127.7 254L127.7 253.5L139.3 253.5L151 253.5L151 251.5L162.6 251.5L174.2 251.5L174.2 244.4L185.8 244.4L197.4 244.4L197.4 224.2L209 224.2L220.7 224.2L220.7 195.5L232.3 195.5L243.9 195.5L243.9 162.7L255.5 162.7L267.1 162.7L267.1 103.1L278.8 103.1L290.4 103.1L290.4 66.8L302 66.8L313.6 66.8L313.6 78.9L325.2 78.9L336.9 78.9L336.9 109.2L348.5 109.2L360.1 109.2L360.1 168.7L371.7 168.7L383.3 168.7L383.3 212.1L395 212.1L406.6 212.1L406.6 232.8L418.2 232.8L429.8 232.8L429.8 244.9L441.4 244.9L453 244.9L453 253L464.7 253L476.3 253L476.3 253.5L487.9 253.5L499.5 253.5L499.5 254L511.1 254L522.8 254L522.8 254L534.4 254" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. 2,000 random layouts of 238 ants on three plots, with distances from the Hot spot map’s maths. None had an average as small as the 25 cm seen in the forest.</figcaption></figure>
<!-- /fig:near -->

So chance alone is a poor explanation. The cause is open. The fungus may spread locally, or ants may use the same trails, or some plants may simply be better to hold.

## How we made the graphs

The script `scripts/blog-figures/zombie-ant-fungus-dead-ants-stay-on-plants-413-days-borneo-checked.mjs` uses `simulate` from `src/lib/sci/survtools.ts` (the Censoring simulator), `kaplanMeier` from `src/lib/sci/survival.ts` (Survival analysis) and `clarkEvans` from `src/lib/sci/kde2d.ts` (the Hot spot map). The sums about a steady forest are written in the script. We split the 238 ants evenly between the three plots, which is our assumption.

## How we test the maths

`tests/sci-tools/survival-analysis.mjs` checks the survival curve against lifelines, a Python library: in a 40-person example, 75 % of one group must be left at 5 months. `tests/sci-tools/hotspot-density.mjs` checks the nearest neighbour index against SciPy on 120 points: **0.713** for an area of 4 km². This article adds two checks. The simulated study below must lose **79 of 238** ants with no median reached. And 240 random points on three plots must sit about 29 cm apart on average.

## Check it yourself

1. Open [[censoring-simulator]]. Its labels say people and months; read them as ants and days.
2. Set *People* to **238**, *True median survival* to **413**, *Recruitment period* to **0** and *Follow-up after the last person joins* to **298**.
3. Set *Lost to follow-up* to **0** and *Read survival at* to **298**.
4. The truth is **60.6 %**. In the first random study, 79 ants are lost, the curve reads 66.8 %, and the *Kaplan-Meier median* is **not reached**. Press *New random study* a few times: it hardly ever changes.
5. Now try the others: **150** people and a median of **240**. This time the median appears, at 277 in the first study.
6. To test your own map, paste x and y in metres into [[hotspot-density]] and type the area. One plot of 25 m² is **0.000025 km²**. A *Clark–Evans R* below 1 means clustered.

## What researchers can use it for

- **Plan a field study**: find out how long to watch before a median can be seen and not only estimated.
- **Turn a count into a rate**: divide the number of bodies by their average stay to get new deaths per day.
- **Compare hosts fairly**, when one kind of body lasts longer than another.
- **Test a map for clusters** before building a story about how a disease spreads.

## The fine print

- We assumed a constant rate of loss. The paper's model is more flexible and also includes height.
- Our forest is steady. The real one was not: reports say that plant-sucking bugs rose from 2 bodies to 65 in 90 days. So the 14 % is an illustration, not a measurement.
- In a steady forest with late arrivals, about 67 % of ants and 53 % of the others would still be there at the end, more than reported. Only the full table of visits can settle why.
- The fungus and insect species were not confirmed by DNA. A body on a leaf may no longer carry a living fungus.
- These were three small plots in one forest.
