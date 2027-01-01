---
name: Molecule sketcher
num: 4075
shelf: science
code: T1775
section: organic-chemistry
title: "Molecule sketcher: draw chemical structures and get SMILES, MOL and formula online"
summary: "Draw a 2D structure with bonds, rings, wedges and charges, then read its formula and masses and export SMILES, MOL, SDF, PNG and SVG. Import SMILES or MOL too."
seoTitle: "Molecule sketcher online: draw structures, get SMILES"
seoDescription: "Free chemical structure drawing in your browser: atoms, bonds, rings, wedges, formula, mass, SMILES and MOL export. Private, no sign-up."
status: live
ads: false
order: 4075
icon: sliders
works: offline
updated: 2026-12-08
related: [smiles-checker, molecule-viewer, molar-mass-calculator, nmr-shift-predictor]
sources:
  - "SMILES: Weininger (1988), J. Chem. Inf. Comput. Sci. 28, 31, and the OpenSMILES specification for chirality and ring closures. MOL V2000: Dalby et al. (1992), J. Chem. Inf. Comput. Sci. 32, 244 (CTfile format). Atomic weights and isotope masses from IUPAC tables as used in the Molar mass calculator. Checked against hand-derived formulas and masses, not against ChemDraw."
flow:
  - { icon: sliders, label: "Draw" }
  - { icon: check, label: "Clean up" }
  - { icon: chart, label: "Read" }
  - { icon: table, label: "Export" }
---

## What it does

This is a structure drawing board for the everyday jobs people open ChemDraw or MarvinSketch for: sketching a molecule for a lab report, checking what you drew against a name, or turning a picture into a SMILES or MOL file. You pick a bond, a ring or an atom and tap or drag on the canvas. Bonds snap to standard angles and lengths, rings go on in one tap (a ring tapped onto a bond is fused to it), wedge and hash bonds mark stereochemistry, and charges, isotopes and R groups are supported. The formula, molecular weight and exact (monoisotopic) mass update as you draw, with hydrogens filled in from the usual valences, and atoms with too many bonds are ringed in red.

You can export SMILES (with @ and @@ worked out from your wedges), a MOL V2000 file or SDF, a PNG and an SVG of the drawing, and a CSV of the numbers. Import goes the other way: paste a SMILES string or MOL text, or open a .mol, .sdf or .smi file, and the structure is laid out for you. It works on a phone as well as a computer, everything stays in the browser, and it works offline once loaded. To check a SMILES string first use [[smiles-checker]], to turn the result into a rotating 3D model use [[molecule-viewer]], and for the mass of a formula you type use [[molar-mass-calculator]].

## How to use it

1. Pick a tool on the left (or above the canvas on a phone). **Bond tools:** tap an atom to add a bond in the next free direction, or drag from it to choose the direction. Drag onto another atom to join the two. Tap a bond to change it: the single-bond tool cycles single, double, triple.
2. **Rings:** pick benzene, cyclohexane, cyclopentane (or More rings), then tap empty paper, an atom (the ring grows from it) or a bond (a fused ring).
3. **Atoms:** pick C, N, O and so on; tap empty paper to place one, tap an atom to change it, or drag from an atom to add a new one. More has B, Si, Se, metals and R groups.
4. Use the **Select** tool to move atoms (drag) or choose several with a box. Delete removes them. Undo and Redo cover every change.
5. Press **Clean up** to lay the whole drawing out again at standard angles. Your stereochemistry is kept.
6. Copy the SMILES, or download the MOL, SDF, PNG, SVG or CSV.

Keys (click the canvas first): point at an atom and press C, N, O, S, P, F, I or H to change it, B for bromine, L for chlorine, + or - for charge. Point at a bond and press 1, 2 or 3 for its order, W for a wedge, D for a hash. Ctrl+Z, Ctrl+Y and Ctrl+A work as usual.

## What each setting does

- **Wedge and hash:** the narrow end sits on the stereo centre. A wedge points towards you, a hash away from you. They decide the @ or @@ in the SMILES.
- **Clean up:** places rings as regular polygons (fused rings share an edge), chains in a 120 degree zigzag, and flips crowded branches to the free side.
- **Colour the atoms:** shows O, N, S and halogens in colour. Pictures you download are always black on white.
- **Charge tools:** + or - on an atom changes the formal charge and the hydrogens that go with it (N+ takes four bonds).
- **R, R1, Ar, X:** labels for a part you do not draw. They are left out of the formula and masses, and written as * in SMILES and R# in MOL.

## The method

Hydrogens are implicit: each atom takes the lowest normal valence that fits its bonds (C 4, N 3 or 5, O 2, S 2, 4 or 6, halogens 1, shifted by the charge), so a carbon with two bonds is CH2. The formula is written in Hill order. The molecular weight uses the standard atomic weights and the exact mass uses the most abundant isotope of each element (or the label you set), less the electron mass for a charge.

SMILES are written from Morgan-style ranks: atoms are ranked by element, charge, hydrogens and neighbours, ties are broken by a fixed rule, the walk starts at the lowest-ranked end atom and short branches come first. Rings of 5 to 7 atoms with 4n+2 pi electrons (no sp3 atoms, no exocyclic double bonds) are written in lower case. For each tetrahedral centre with a wedge or hash, the neighbours are placed in 3D (a wedge is up, a hash is down), the handedness is taken from the sign of a triple product and compared with the order in which the neighbours appear in the string. This is canonical enough to be repeatable (reading a SMILES and writing it again gives the same string) but it is not the InChI or RDKit canonical form. Importing does the reverse: aromatic atoms are kekulised by matching, and each @ or @@ is turned back into a wedge or hash.

## Worked example

Press S-ibuprofen. The sketcher draws the benzene ring with its two substituents, the isobutyl chain and the propionic acid with a wedge at the stereo centre. The result card shows C13H18O2, molecular weight 206.285 g/mol (13 x 12.011 + 18 x 1.008 + 2 x 15.999) and exact mass 206.1307 (13 x 12 + 18 x 1.00782503 + 2 x 15.99491462), with 15 heavy atoms and one ring. The SMILES is `CC(C)Cc1ccc(cc1)[C@H](C)C(=O)O`. Press Clean up and the string does not change; flip the wedge to a hash and it becomes [C@@H], the other enantiomer. These numbers are checked in the test suite against sums computed separately.

![Ibuprofen drawn in the sketcher: benzene ring, isobutyl chain and a wedge bond at the stereo centre](/guides/molecule-sketcher/example.png)

## Limits

ChemDraw and MarvinSketch also draw reaction arrows, curved electron-pushing arrows, text boxes, brackets and polymers, name structures, predict NMR and properties, and store templates. This sketcher draws one set of structures with single, double and triple bonds, wedges and hashes, charges, isotopes and R labels. It does not write or read cis/trans (/ and \) marks on double bonds, radicals, aromatic systems the rule above does not see (for example pyridones, which are kept as alternating bonds), V3000 files, or very large molecules (400 atoms at most). Hydrogens are always implied from valence; there is no way to force a different hydrogen count.

## Privacy

Everything you draw or open stays in your browser. Nothing is uploaded, and nothing is stored after you close the page.

## FAQs

**Can I get the name of the molecule?** No. Naming needs a large rule set. Copy the SMILES into a name-lookup site you trust, or use the formula for a quick check.

**Why did a hydrogen count change?** Hydrogens fill the free valence. Add a bond or a charge and the count changes with it. A red ring means the atom has more bonds than its valence allows.

**Will ChemDraw open the MOL file?** Yes, MOL V2000 is the usual exchange format and most programs read it, including the wedges, charges and isotopes. Aromatic rings are saved as alternating single and double bonds.

**How do I draw a stereo centre?** Put a wedge or hash on one bond that starts at the centre (draw it from the centre outwards). The Stereo centres count in the result card shows how many were understood.
