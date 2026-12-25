---
name: Contact lens converter
num: 4490
shelf: everyday
code: T2190
section: body-health
title: "Contact lens converter: glasses prescription to contact lens power"
summary: "Turn a glasses prescription into an estimated soft contact lens power. Corrects for the distance from the eye above 4.00 D, rounds to 0.25 steps and flags when a toric lens may be needed."
seoDescription: "Turn a glasses prescription into an estimated soft contact lens power: vertex correction above 4.00 D, 0.25 steps and a toric flag. Not medical advice."
status: live
ads: false
order: 4490
icon: sliders
works: offline
updated: 2026-12-08
related: [glasses-prescription, eye-defects, eye-break-timer]
sources:
  - "Vertex distance formula: contact lens power = F / (1 - d x F), with F the glasses power in dioptres and d the distance from the lens to the eye in metres (about 12 mm). It is standard optics taught in optometry texts; fibub did not re-open a textbook or the American Optometric Association page on 2026-12-08, so check the official source."
  - "The 4.00 D limit for correcting the power and the 0.75 D cylinder at which a toric lens is suggested are common rules of thumb, not re-confirmed: both are editable on the page. Estimate only, not medical advice; an optometrist must fit contact lenses."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: sliders, label: "Convert" }
  - { icon: check, label: "Ask" }
---

## What it does

A glasses lens sits about 12 mm in front of your eye. A contact lens sits on it. For weak prescriptions that makes no difference, but once the power passes about 4.00 D the extra distance changes how strong the lens feels, so the contact lens power is not the same number as the glasses. This tool applies the standard vertex distance correction, rounds the result to the 0.25 D steps that soft lenses come in, and tells you whether the cylinder is big enough that a toric lens may suit you better than a plain sphere one.

It is an estimate to help you understand your prescription and talk to your eye care professional. It is not medical advice, and it cannot replace a contact lens fitting, which also measures the curve and diameter of the lens on your eye. Start with [[glasses-prescription]] if you want each box on your prescription explained, and read [[eye-defects]] to see why minus and plus lenses differ.

## How to use it

1. Type the sphere (SPH) for each eye. Minus means short sight, plus means long sight.
2. If your prescription has a cylinder (CYL) and axis, type them too. Leave them empty if not.
3. Read the result under each eye. It shows the working so you can check it.
4. Open the settings only if your optometrist gave you a different vertex distance.
5. Press Copy result to paste it into a note for your appointment.

## What each setting does

- **Glasses distance from the eye (mm):** the gap between the glasses lens and your eye. 12 mm is typical; frames sitting closer or further change the answer a little.
- **Correct the power from (D):** below this strength the contact and glasses power are treated as equal. The usual limit is 4.00 D.
- **Suggest a toric lens from cylinder (D):** from this much cylinder the tool shows a toric lens, because astigmatism that large often blurs vision with a plain sphere lens. 0.75 D is a common rule of thumb.
- **Round to:** 0.25 D steps for most soft lenses; 0.50 D if your lens brand sells in larger steps.

## Worked example

Right eye -6.00 sphere, -1.50 cylinder, axis 180. The strongest meridian is -6.00 + -1.50 = -7.50 D, past 4.00 D, so each meridian is corrected at 12 mm. -6.00 becomes -6.00 / (1 - 0.012 x -6.00) = -5.60, which rounds to -5.50. -7.50 becomes -6.88. The cylinder is the difference, -1.28, which rounds to -1.25. Result: toric -5.50 -1.25 x 180.

Left eye -8.00 with no cylinder: -8.00 / (1 + 0.096) = -7.30, which rounds to -7.25.

## FAQs

**Why is my contact lens weaker than my glasses for short sight?** Moving a minus lens closer to the eye makes it act slightly stronger, so the lens can be a little weaker. For plus (long sight) the contact lens power is stronger.

**Can I order lenses from this number?** No. Contact lenses need a fitting and a prescription written for lenses. Treat this as a guide to what to expect.

**Why does it ask for the axis?** A toric lens corrects astigmatism in one direction, so the axis stays with the lens.

**What if my cylinder is small?** A small cylinder is folded into the sphere using the spherical equivalent: sphere plus half the cylinder.

**Is the 0.75 D limit exact?** No, it is a common rule of thumb. Your optometrist may fit a toric lens at a lower cylinder or a sphere lens at a higher one.
