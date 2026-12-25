---
title: "Why some stains set for good, and how to stop it happening"
seoTitle: "Why stains set and how to stop it"
summary: "Protein, tannin, oil and dye stains each need a different start. Why heat sets stains, why bleach and ammonia must never mix, and when to call a dry cleaner."
tools: [stain-removal-guide, laundry-symbols, laundry-cost-calculator, cleaning-schedule-maker]
updated: 2026-12-08
sources:
  - "Mississippi State University Extension, Stain Removal (P1400), checked 2026-12-08."
  - "Texas A&M AgriLife Extension, Quick Stain Removal Guide (2025), checked 2026-12-08."
  - "New Mexico State University, Removing Clothing Stains (Guide C-502), checked 2026-12-08."
  - "Iowa State University Extension AnswerLine, Tips for Laundry Stain Removal, checked 2026-12-08."
  - "Washington State Department of Health, Dangers of Mixing Bleach with Cleaners, checked 2026-12-08."
  - "The note that many enzyme products are not meant for wool or silk is general product-label advice, not from the guides above."
---

Most stains that will not come out were not stubborn to begin with. They were set: by hot water, by a hot dryer, or by the wrong product. This guide explains what kind of stain you are facing and why the first minutes matter most. For steps for a particular stain and fabric, use the [[stain-removal-guide]]; read the care label with [[laundry-symbols]] before you start, and see what your washing costs with the [[laundry-cost-calculator]].

## What it is

Home-laundry guides from university extension services sort stains into a few families, because each family lets go in a different way.

- **Protein stains**: blood, egg, milk, baby formula, urine and vomit. Proteins cook and bond to fibres when heated, the way an egg white turns solid in a pan. Iowa State's extension service warns that hot water can set milk, egg and blood. So they start with cold water and often an enzyme presoak, which breaks proteins into smaller pieces.
- **Tannin and plant stains**: coffee, tea, red wine, fruit juice, tomato. They rinse out best when fresh, with cool water and detergent, and often need a bleach that is safe for the fabric.
- **Oily stains**: cooking oil, butter, makeup, chocolate, wax. Water alone slides over them. They need liquid detergent or a solvent worked in, then the warmest wash the fabric allows.
- **Dye stains**: ink, grass, turmeric and mustard. These are colours in their own right, and may need alcohol, a pretreatment and bleach, and sometimes never fully leave.
- **Special cases**: rust needs a rust remover, never chlorine bleach, which makes it worse; gum and wax are hardened with ice and scraped first.

Two rules cover all of them. Heat sets stains, so nothing goes in the dryer or under an iron until the stain is gone. And stain removers are never mixed. The Washington State Department of Health explains that bleach mixed with ammonia gives off toxic chloramine gases, and bleach mixed with acids such as vinegar or some toilet cleaners gives off chlorine gas.

## How to use it

1. Work out the family: protein, tannin, oil, dye or special. If you are not sure, treat it as protein and start cold.
2. Read the care label. Silk, wool and spandex never get chlorine bleach; acetate never gets nail polish remover; dry clean only means no water at all.
3. Blot from the back onto a towel; rubbing spreads the stain and roughs up the fibres.
4. Test any product on a hidden seam first.
5. Check before drying. Repeat if a mark is left.

## A worked example

Red wine on a cotton shirt at dinner: blot, soak in cool water, pretreat with liquid detergent, and wash with a bleach that is safe for the fabric. On a washable silk blouse the steps are the same but the bleach must not be chlorine, and the water stays cool. On a jacket labelled dry clean only, the steps become: blot with a clean white cloth, add no water, and take it to a cleaner, telling them it is red wine.

Blood on a cotton sheet: soak in cold water for about 30 minutes, rub in liquid detergent, rinse, wash, and look before drying. Washing it in hot water first could fix it in place.

## Checked with the tools

There are no sums in stain removal, so the check is of the tool's logic. `plan()` in `src/lib/everyday/stain-removal-guide.ts` was asked for every stain on every fabric, and we counted how many of the 20 stains get changed steps for each fabric. Cotton and polyester change none. Spandex changes 9 (every step that mentions bleach loses chlorine). Wool and silk change 11 (no chlorine, and no hot water or warm iron). Acetate changes 1 (nail polish, which goes to a cleaner instead of acetone). Dry clean only replaces all 20 with blot-and-take-it-in. The tool's browser test checks the same cases: blood says cold water and never hot, wine on silk drops chlorine bleach, and dry clean only shows its flag.

<!-- fig:fabrics -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Stains whose removal steps change for each fabric: Cotton, linen, denim (washable) 0; Polyester, nylon, acrylic (washable) 0; Stretchy (spandex, elastane, Lycra) 9; Wool (washable) 11; Silk (washable) 11; Acetate or triacetate 1; Label says dry clean only 20." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Stains (of 20) whose steps change, by fabric</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Stains (of 20) whose steps change, by fabric</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198.5" y2="198.5" style="stroke:var(--line)"/><text x="52" y="202.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="143" y2="143" style="stroke:var(--line)"/><text x="52" y="147" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="87.5" y2="87.5" style="stroke:var(--line)"/><text x="52" y="91.5" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="254" y2="258" style="stroke:var(--muted)"/><text x="180" y="271" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="424" x2="424" y1="254" y2="258" style="stroke:var(--muted)"/><text x="424" y="271" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Fabric number (see caption)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Stains with changed steps</text><circle cx="119" cy="254" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="254" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="241" cy="154.1" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="131.9" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="363" cy="131.9" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="242.9" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="485" cy="32" r="2.2" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From plan() in src/lib/everyday/stain-removal-guide.ts: fabrics 1 cotton, 2 polyester, 3 spandex, 4 wool, 5 silk, 6 acetate, 7 dry clean only. For each of the 20 stains, do the steps differ from the plain washable-cotton steps? Bleach rules, water temperature and dry-clean-only all count.</figcaption></figure>
<!-- /fig:fabrics -->

The chart shows why the fabric question matters as much as the stain: on delicate fibres half the usual advice changes.

## Where it is used

- At home, straight after a spill, when it matters most.
- In laundries, care homes and kitchens, as a printed sheet by the sink.
- With children's school uniforms and sports kit: mud, grass and blood come up every week.

## Common mistakes

- **Hot water on a mystery stain.** If it is protein, heat sets it. Start cold.
- **A quick spin in the dryer "to check".** Heat makes what is left permanent.
- **Mixing products for a stronger effect.** It can make toxic gas. Rinse well between products.
- **Rubbing hard.** It pushes the stain in and can felt wool or fray silk.
- **Milk on ink.** An old remedy that can add a second stain, as New Mexico State's guide notes.

## Questions people ask

**Does salt or soda water work?** Plain cold water and liquid detergent, used quickly, are what the extension guides recommend.

**Why does turmeric stay yellow?** It is a strong dye. Pretreat, then use the bleach the fabric allows; some colour may remain.

**Can old stains come out?** Sometimes, with a long enzyme soak. Stains that have been dried or ironed may never fully go.

**Is it safe to use bleach at all?** Yes, used alone, diluted as the label says, on fabrics that allow it, and with good air flow.
