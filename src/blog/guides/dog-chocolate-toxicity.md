---
title: "Why chocolate is poisonous to dogs: theobromine, caffeine and dose"
seoTitle: "Why chocolate poisons dogs: theobromine and dose"
summary: "How theobromine and caffeine in chocolate affect dogs, why dark chocolate and cocoa are far stronger than milk, and why dose depends on weight."
tools: [dog-chocolate-toxicity, dog-age-calculator, pet-food-calculator, pet-health-record]
updated: 2026-12-08
sources:
  - "Methylxanthine (theobromine plus caffeine) per ounce and dose levels in dogs: Merck Veterinary Manual, Chocolate Toxicosis in Animals (merckvetmanual.com and msdvetmanual.com, opened 2026-12-08, one a stored copy). Cocoa powder 807 mg/oz, unsweetened baking chocolate 440, semisweet and dark 150 to 160, cocoa bean hulls 255, milk 64, white 1.1; about 20 mg/kg mild signs, 40 to 50 mg/kg heart effects, 60 mg/kg and over seizures, oral LD50 100 to 200 mg/kg. Check the official source."
  - "Not veterinary advice, and no amount is safe to assume. If a dog has eaten chocolate, call your vet or a pet poison line (for example the ASPCA Animal Poison Control Center or the Pet Poison Helpline) now."
---

If your dog has eaten chocolate, stop reading and call your vet, an emergency clinic or a pet poison line now; this guide can wait. For everyone else, it explains why chocolate harms dogs and why the same bar is a bigger problem for a small dog than a large one. You can then work out the dose with the [[dog-chocolate-toxicity]] tool, and look at related pages: [[dog-age-calculator]], [[pet-food-calculator]] and [[pet-health-record]]. This is an estimate, not veterinary advice, and it never says an amount is safe.

## What it is

Chocolate contains **theobromine** and **caffeine**, two related chemicals called methylxanthines. People break them down quickly. Dogs break down theobromine slowly, so it builds up and stays in the blood for many hours. It speeds the heart, stimulates the nervous system and makes the dog pass more urine.

How much a dog is affected depends on the **dose per kilogram of body weight**:

dose (mg/kg) = chocolate (oz) x methylxanthines per oz (mg) / dog weight (kg)

The Merck Veterinary Manual lists about 20 mg/kg as the level where mild signs such as vomiting, diarrhoea and thirst are reported, 40 to 50 mg/kg for heart effects, and 60 mg/kg and above for seizures. The reported lethal dose for half of dogs is 100 to 200 mg/kg, and severe signs can occur lower. Per ounce, milk chocolate has about 64 mg, dark about 160, baking chocolate 440 and cocoa powder 807. White chocolate has only 1.1 mg but is still fatty and sugary.

The typical values are averages. A 70 percent dark bar can hold more than a 50 percent one, and cocoa powder or baking chocolate packs several times the amount of a sweet milk bar. That is why the tool lets you edit the figure per ounce if the pack tells you. The bands are guides drawn from reported cases, not cut-offs: a dog with heart disease, an older dog, or one that has also eaten raisins or xylitol may be in danger at lower doses, and a vet will take all of that into account.

## How to use it

1. Call your vet or a pet poison line first, then use the tool while you wait.
2. Choose the type, amount eaten and the dog's weight.
3. Read the mg per kg and the band, and tell the vet those numbers.
4. Keep the wrapper, and note when the chocolate was eaten.
5. Follow the vet's instructions; do not induce vomiting unless told to.

## A worked example

A 5 kg dog eats a 40 g bar of dark chocolate (160 mg per oz). 40 g is 1.41 oz, so the dose is 1.41 x 160 / 5 = **45 mg/kg**, in the heart-effects band. The same bar is about 11 mg/kg for a 20 kg dog, below the first reported level, which still deserves a call. The identical 40 g of milk chocolate for the 5 kg dog gives 18 mg/kg.

## Checked with the tools

The numbers come from `dose()` and `band()` in `src/lib/everyday/dog-chocolate-toxicity.ts`, run in Node: 40 g of dark for 5 kg gives 45.2 mg/kg. The chart plots the dose from 50 g of each of three chocolate types against dog weight, with the reported 20 and 60 mg/kg levels as lines.

<!-- fig:choc -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The same 50 g gives a far bigger dose for a small dog, and baking chocolate is several times stronger than milk." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Dose from 50 g of chocolate by dog weight</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Dose from 50 g of chocolate by dog weight</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">150</text><line x1="169.5" x2="169.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="169.5" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="309" x2="309" y1="272" y2="276" style="stroke:var(--muted)"/><text x="309" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Dog weight (kg)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Methylxanthines (mg/kg)</text><line x1="58" x2="546" y1="242.4" y2="242.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="237.4" text-anchor="end" style="fill:var(--muted)">20: mild signs reported</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="178.2" text-anchor="end" style="fill:var(--muted)">60: seizures reported</text><path d="M58 188.5L71.9 216.4L85.9 230.3L99.8 238.6L113.8 244.2L127.7 248.2L141.7 251.1L155.6 253.5L169.5 255.3L183.5 256.8L197.4 258.1L211.4 259.1L225.3 260L239.3 260.9L253.2 261.5L267.1 262.2L281.1 262.7L295 263.3L309 263.7L322.9 264L336.9 264.5L350.8 264.7L364.7 265L378.7 265.3L392.6 265.6L406.6 265.8L420.5 266.1L434.5 266.2L448.4 266.4L462.3 266.7L476.3 266.8L490.2 267L504.2 267.1L518.1 267.3L532.1 267.4L546 267.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 63.2L71.9 132.7L85.9 167.7L99.8 188.5L113.8 202.4L127.7 212.4L141.7 219.8L155.6 225.5L169.5 230.3L183.5 234L197.4 237.2L211.4 239.9L225.3 242.1L239.3 244.2L253.2 246L267.1 247.4L281.1 248.8L295 249.9L309 251.1L322.9 252.2L336.9 253.1L350.8 253.8L364.7 254.5L378.7 255.3L392.6 255.9L406.6 256.5L420.5 257.1L434.5 257.6L448.4 258.1L462.3 258.5L476.3 259L490.2 259.3L504.2 259.7L518.1 260L532.1 260.5L546 260.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L71.9 50L85.9 50L99.8 50L113.8 80.6L127.7 107.9L141.7 128.4L155.6 144.4L169.5 157.2L183.5 167.7L197.4 176.2L211.4 183.6L225.3 190L239.3 195.5L253.2 200.2L267.1 204.5L281.1 208.2L295 211.6L309 214.6L322.9 217.2L336.9 219.8L350.8 222.1L364.7 224.2L378.7 226.1L392.6 227.9L406.6 229.5L420.5 231L434.5 232.3L448.4 233.7L462.3 235L476.3 236L490.2 237.2L504.2 238.3L518.1 239.1L532.1 240L546 240.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Milk</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">Dark</text><line x1="167.6" x2="179.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="183.6" y="40" style="fill:var(--muted)">Baking</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Dose in mg per kg from dose() in src/lib/everyday/dog-chocolate-toxicity.ts for 50 g of milk (64 mg/oz), dark (160) and baking chocolate (440), cut off at 150. Levels from the Merck Veterinary Manual. Not a safe-amount chart: no amount is safe to assume, so call your vet or a pet poison line.</figcaption></figure>
<!-- /fig:choc -->

Small dogs sit well above the lines: halve the dog's weight and the dose doubles.

## Where it is used

- **Emergency calls.** Vets and poison lines ask for type, amount and weight first.
- **Festivals and holidays.** Easter, Halloween, Christmas and Diwali boxes are common causes.
- **Baking and gardens.** Cocoa powder, baking chocolate and cocoa hull mulch are far stronger than a sweet.
- **Teaching children.** A simple rule: chocolate is for people, not dogs.

## Common mistakes

- **Waiting for signs.** They can take hours. Call early.
- **Treating white chocolate as harmless.** Fat and sugar can still cause pancreatitis.
- **Forgetting other poisons.** Raisins, macadamia nuts and the sweetener xylitol are dangerous too.
- **Guessing the weight.** Weigh the dog or use the last vet record.

## Questions people ask

**Is a tiny lick of chocolate dangerous?** A very small amount is less likely to cause trouble, but call your vet for advice rather than judging yourself.

**Do cats react the same way?** Cats are also sensitive; this tool is for dogs.

**What treatment is used?** Vets may induce vomiting, give activated charcoal and fluids and monitor the heart. Only a vet should decide.
