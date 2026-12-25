// Breast cancer: from cells to survival curves (nihal, 2026-12-19). A short science course for students (NEET and
// Class 11-12 biology level and beyond), patients' families and data people: the biology, how breast cancer is found,
// typed and staged, how it is treated, and how to read the survival statistics in trials. Each lesson links to the
// breast cancer tools on fibub. No lesson gives medical advice.
import type { CourseSyllabus } from '../types';

export const BREAST_COURSE: CourseSyllabus = {
  id: 'breast-cancer',
  name: 'Breast cancer science',
  title: 'Breast cancer: from cells to survival curves',
  text: 'How breast cancer starts in a cell, how it is found, typed and staged, how each treatment works, and how to read the survival statistics in trials, with links to free tools that do the sums.',
  audience: 'For Class 11 and 12 biology and NEET students, nursing and medical students, data people starting in health, and anyone who wants to understand a diagnosis. No background needed beyond school biology.',
  updated: '2026-12-19',
  footnote: 'For learning only, not medical advice. Numbers in examples are made up unless a source is given. Treatments change; check current guidelines.',
  parts: [
    { name: 'Part A: Biology and diagnosis', modules: [
      { n: 1, name: 'How breast cancer starts and is found', lessons: [
        ['1.1', 'how-cancer-starts', 'How a breast cell becomes a cancer'],
        ['1.2', 'screening-and-diagnosis', 'Screening and diagnosis: mammograms, biopsies and false alarms'],
        ['1.3', 'receptors-and-subtypes', 'Receptors and subtypes: ER, PR, HER2 and Ki-67'],
      ] },
    ] },
    { name: 'Part B: Stage, treatment and evidence', modules: [
      { n: 2, name: 'From stage to treatment to evidence', lessons: [
        ['2.1', 'grade-and-stage', 'Grade and stage: how far has it grown?'],
        ['2.2', 'how-treatments-work', 'How the treatments work'],
        ['2.3', 'reading-survival-statistics', 'Reading survival statistics: curves, hazard ratios and absolute benefit'],
      ] },
    ] },
  ],
};
