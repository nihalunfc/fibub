---
title: "Why contact lens power differs from glasses power: vertex distance explained"
seoTitle: "Why contact lens power differs from glasses power"
summary: "Why strong glasses power becomes a different contact lens number: vertex distance, the formula, 0.25 rounding and when astigmatism needs a toric lens."
tools: [contact-lens-converter, glasses-prescription, eye-defects]
updated: 2026-12-08
sources:
  - "Vertex distance formula: contact lens power = F / (1 - d x F), F in dioptres and d in metres (about 12 mm for glasses). Standard optics taught in optometry texts; fibub did not re-open a textbook or the American Optometric Association page on 2026-12-08, so check the official source."
  - "The 4.00 D limit for converting and the 0.75 D cylinder for suggesting a toric lens are common rules of thumb, not re-confirmed. Estimate only, not medical advice; an optometrist must fit contact lenses."
---

If your glasses prescription says -8.00 and the contact lens box says -7.25, nothing is wrong: the two numbers describe the same correction from two different distances. This guide explains why, shows the formula, and tells you what an estimate can and cannot do. To run your own numbers, use the [[contact-lens-converter]] tool; [[glasses-prescription]] explains every box on the prescription and [[eye-defects]] shows how minus and plus lenses focus light. This is an estimate, not medical advice.

## What it is

A lens bends light by an amount measured in dioptres (D). Where the lens sits matters, because light spreads out or converges as it travels. Glasses sit about 12 mm in front of the eye (the vertex distance); a contact lens sits right on it. To get the same focus on the eye, the power has to change a little:

contact lens power = F / (1 - d x F)

where F is the glasses power in dioptres and d is the vertex distance in metres (0.012 for 12 mm). For a minus lens the bottom is bigger than 1, so the contact lens is a bit weaker. For a plus lens it is smaller than 1, so the contact lens is stronger.

The effect grows with the square of the power, so at -2.00 it is about 0.05 D and nobody cares. A common rule is to correct only when the strongest part of the prescription reaches 4.00 D, and to round to the 0.25 D steps lenses are sold in.

Astigmatism adds a cylinder at an axis. A small one (about 0.75 D or less, a rule of thumb) can be folded into the sphere by using the spherical equivalent, the sphere plus half the cylinder. A bigger one often blurs vision without a toric lens, which has the correction at a set axis and is fitted by a professional.

## How to use it

1. Copy the sphere from the prescription for each eye. Keep the minus sign.
2. Add the cylinder and axis if there are any.
3. Leave the vertex distance at 12 mm unless your optometrist gave you another.
4. Read the sphere or toric estimate and its working.
5. Take the result to your contact lens fitting as a question, never as an order.

## A worked example

A glasses prescription of -8.00 with no cylinder at 12 mm: -8.00 / (1 - 0.012 x -8.00) = -8.00 / 1.096 = -7.299 D, which rounds to **-7.25**. A farsighted +10.00: 10 / (1 - 0.12) = 11.364, which rounds to **+11.25**. Now -6.00 -1.50 x 180: the meridians are -6.00 and -7.50, which convert to -5.60 and -6.88, so the lens is **-5.50 -1.25 x 180**. As a plain sphere the spherical equivalent -6.75 would become -6.25, which is why the tool shows both.

## Checked with the tools

Each number above was run through the tool's own code (`src/lib/everyday/contact-lens-converter.ts`): `vertexConvert(-8)` gave -7.299, `vertexConvert(10)` gave 11.364 and `convertEye()` gave the toric result. The chart is the same `vertexConvert()` over the range -12 to +12.

<!-- fig:vertex -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The change in power when a glasses lens moves onto the eye. At minus 8 dioptres and 12 millimetres it is plus 0.70. At plus 10 it is plus 1.36. Both grow faster as the power gets larger." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Contact lens power minus glasses power</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Contact lens power minus glasses power</text><line x1="58" x2="546" y1="247.3" y2="247.3" style="stroke:var(--line)"/><text x="52" y="251.3" text-anchor="end" style="fill:var(--muted)">-1</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="148.7" y2="148.7" style="stroke:var(--line)"/><text x="52" y="152.7" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="99.3" y2="99.3" style="stroke:var(--line)"/><text x="52" y="103.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">3</text><line x1="98.7" x2="98.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="98.7" y="289" text-anchor="middle" style="fill:var(--muted)">-10</text><line x1="200.3" x2="200.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="200.3" y="289" text-anchor="middle" style="fill:var(--muted)">-5</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="403.7" x2="403.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="403.7" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="505.3" x2="505.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="505.3" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Glasses power (dioptres)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Change (dioptres)</text><path d="M58 134.6L78.3 144.2L98.7 153.2L119 161.3L139.3 168.7L159.7 175.4L180 181.2L200.3 186.3L220.7 190.4L241 193.7L261.3 196.1L281.7 197.5L302 198L322.3 197.5L342.7 196L363 193.4L383.3 189.8L403.7 185L424 179.1L444.3 172L464.7 163.7L485 154.1L505.3 143.2L525.7 130.9L546 117.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 123.5L78.3 134.7L98.7 145.2L119 154.7L139.3 163.4L159.7 171.3L180 178.1L200.3 184L220.7 189L241 192.9L261.3 195.7L281.7 197.4L302 198L322.3 197.4L342.7 195.6L363 192.5L383.3 188L403.7 182.3L424 175L444.3 166.3L464.7 156.1L485 144.2L505.3 130.7L525.7 115.5L546 98.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 112.9L78.3 125.6L98.7 137.4L119 148.3L139.3 158.2L159.7 167.2L180 175.1L200.3 181.9L220.7 187.5L241 192L261.3 195.3L281.7 197.3L302 198L322.3 197.3L342.7 195.1L363 191.5L383.3 186.3L403.7 179.5L424 170.9L444.3 160.5L464.7 148.2L485 134L505.3 117.7L525.7 99.2L546 78.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">10 mm</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">12 mm</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="198" y="40" style="fill:var(--muted)">14 mm</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Change in dioptres from vertexConvert() in src/lib/everyday/contact-lens-converter.ts for glasses at 10, 12 and 14 mm from the eye, before rounding. Minus lenses get weaker (a positive change), plus lenses get stronger. The tool leaves powers under 4.00 D unchanged, where the change is below about 0.2.</figcaption></figure>
<!-- /fig:vertex -->

Notice how flat the lines are in the middle. Between -4 and +4 the change is under 0.2 D at 12 mm, which is why the usual rule ignores it.

## Where it is used

- **Contact lens fittings.** Optometrists do this conversion, often with a table or software, before trying trial lenses.
- **Changing from glasses to lenses.** People with high prescriptions notice the difference most.
- **Reading old prescriptions.** Some records show glasses power while the lens order shows another.
- **Teaching optics.** It is a clear example of how distance changes the effect of a lens.

## Common mistakes

- **Ordering lenses from a glasses prescription.** Contact lenses need their own prescription with curve and diameter.
- **Forgetting the sign.** A minus becomes weaker and a plus stronger; check the direction.
- **Using plus-cylinder numbers.** Most prescriptions use minus cylinder; convert first if yours is different.
- **Converting small powers.** Below 4 D the rounding to 0.25 hides the change.
- **Ignoring the axis.** A toric lens must sit at the right angle.

## Questions people ask

**Does the formula apply to the cylinder?** Yes, each main meridian is converted separately, then the difference is the new cylinder.

**What if my glasses sit closer than 12 mm?** The change is smaller. Frames with a high nose pad can add several millimetres.

**Why a lens a quarter step weaker?** Lenses come only in steps of 0.25 D, and a professional will check the fit and vision on your eye.
