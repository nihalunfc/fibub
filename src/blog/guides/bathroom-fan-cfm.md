---
title: "Bathroom ventilation explained: how much airflow, which duct and why fans underperform"
seoTitle: "Bathroom ventilation explained: airflow, duct and noise"
seoDescription: "How bathroom ventilation rules work, the 1 CFM per sq ft rule, fixture totals and air changes, why duct size matters, and range hood basics."
summary: "How bathroom and kitchen ventilation is sized: the 1 CFM per square foot rule, fixtures and air changes, range hood rules of thumb and why ducts make fans underperform."
tools: [bathroom-fan-cfm, duct-size-calculator, dehumidifier-size, hvac-room-load]
updated: 2026-12-08
sources:
  - "Bathroom rules as published by the Home Ventilating Institute (HVI) and repeated by building-science and manufacturer guides: 1 CFM per sq ft up to 100 sq ft (8 ft ceiling, at least 50 CFM); above 100 sq ft add fixtures (toilet 50, shower 50, bathtub 50, jetted tub 100); 8 air changes an hour for taller rooms. Range hood rules of thumb: 100 CFM per foot of range width for electric; gas burner BTU/h / 100. Not re-opened on 2026-12-08: check the official source and local code, and ask a pro."
---

A steamy mirror after a shower means damp air is hanging around, and damp air feeds mould and peeling paint. A fan fixes that only if it moves enough air and the air has somewhere to go. This guide explains how the sizing rules work and why a fan's label figure is rarely what you get. Use the [[bathroom-fan-cfm]] page to do the sums, [[duct-size-calculator]] for longer runs, and [[dehumidifier-size]] for rooms with no outside wall.

## What it is

Fans are rated in CFM, cubic feet of air per minute. Three common rules decide how much a bathroom needs.

1. **Area rule.** For a bathroom up to 100 sq ft with a ceiling about 8 ft high, 1 CFM per sq ft, and never less than 50 CFM.
2. **Fixture rule.** For larger rooms, add up the fixtures: 50 CFM for each toilet, shower and bathtub, and 100 CFM for a jetted tub.
3. **Air changes.** Another way: replace the room's air 8 times an hour. CFM = floor area x ceiling height x 8 / 60. It matters most for tall ceilings.

Kitchen hoods follow different rules of thumb: about 100 CFM for each foot of range width on an electric range, and for gas the burners' total BTU/h divided by 100. A big gas range can need several times the CFM an electric one does.

Then there is the duct. A fan's rating is measured with almost no duct. Every foot of duct, every bend and the roof or wall cap slows the air, so a 4 in duct on a 110 CFM fan may deliver far less than the label. Lower air speeds in a bigger duct are quieter and move more air.

## How to use it

1. Measure the floor area and ceiling height.
2. Count the fixtures. They matter above 100 sq ft.
3. Read the CFM and choose the next fan size up.
4. Read the duct size for that fan, and use a bigger duct for a long run.
5. For the kitchen, type the range width and gas output.

## A worked example

A 60 sq ft bathroom with an 8 ft ceiling needs 60 CFM, so a 70 CFM fan fits. A 120 sq ft main bathroom with a toilet, a shower and a bathtub needs 50 + 50 + 50 = 150 CFM. The same 60 sq ft room with a 10 ft ceiling needs 60 x 10 x 8 / 60 = 80 CFM. A 30 in gas range with 60,000 BTU/h needs 600 CFM, while its width gives only 250.

## Checked with the tools

The numbers come from `bathroom()` and `hood()` in `src/lib/everyday/bathroom-fan-cfm.ts`, which the tool uses. The chart shows the CFM needed for a bathroom with a toilet and a shower as the floor area grows, for 8 ft and 10 ft ceilings. Up to 100 sq ft the area rule leads; above it the fixtures give a flat 100 CFM for the 8 ft ceiling, while the 10 ft line keeps rising because its air-change figure is larger.

<!-- fig:cfm -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 60 sq ft room needs 60 CFM with an 8 ft ceiling and 80 with a 10 ft one; at 160 sq ft the figures are 100 and 213." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Fan CFM for a bathroom with a toilet and a shower</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Fan CFM for a bathroom with a toilet and a shower</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="206.1" y2="206.1" style="stroke:var(--line)"/><text x="52" y="210.1" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="160.2" y2="160.2" style="stroke:var(--line)"/><text x="52" y="164.2" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="114.3" y2="114.3" style="stroke:var(--line)"/><text x="52" y="118.3" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="68.4" y2="68.4" style="stroke:var(--line)"/><text x="52" y="72.4" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="210.5" x2="210.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="210.5" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="363" x2="363" y1="252" y2="256" style="stroke:var(--muted)"/><text x="363" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="515.5" x2="515.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="515.5" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Floor area (sq ft)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">CFM needed</text><path d="M149.5 206.1L195.3 206.1L241 196.9L302 178.5L363 160.2L424 160.2L485 160.2L546 160.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M149.5 206.1L195.3 196.9L241 178.5L302 153.8L363 129.9L424 105.1L485 80.3L546 56.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">8 ft ceiling</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">10 ft ceiling</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From bathroom() in the bathroom fan CFM tool, one toilet and one shower. Up to 100 sq ft the area rule applies (at least 50 CFM); above it the fixture total (100 CFM) is used, and ceilings over 8 ft also check 8 air changes an hour.</figcaption></figure>
<!-- /fig:cfm -->

## Where it is used

- **Bathrooms and powder rooms** in new builds and renovations.
- **Laundry rooms and walk-in closets** that need to clear damp air.
- **Kitchens**: hood sizing from the stove.
- **Rental repairs**, where mould is a common complaint.

## Common mistakes

- **Venting into the attic.** Moist air then rots the roof. Vent to the outside.
- **Choosing by CFM alone.** A loud fan gets switched off. Look at the noise rating.
- **Long, thin, bendy duct.** It can halve the real airflow.
- **Switching the fan off too soon.** Run it 20 minutes after a shower.
- **Oversizing a hood.** Over about 400 CFM, local code may require make-up air.

## Questions people ask

**Is 50 CFM enough for a small bathroom?** For a small powder room, usually. The 1 CFM per sq ft rule covers most.

**Does a heated or windowed bathroom need less?** Windows help only when opened. Many codes still ask for a fan.

**Who decides what is required?** Your local building code. Check it, and ask a pro or the building department.
