// #T1561 Reporting checklist: the item lists for six reporting guidelines, written in fibub's own short words
// (not the official wording), plus progress counting and exports. Plain TypeScript, no DOM.
import { toCsv } from '../convert/table.ts';

export type Item = { n: string; sec: string; t: string };
export type Guide = { id: string; name: string; full: string; use: string; url: string; cite: string; licence: string; items: Item[] };
const I = (sec: string, rows: [string, string][]): Item[] => rows.map(([n, t]) => ({ n, sec, t }));

export const GUIDES: Guide[] = [
  {
    id: 'consort', name: 'CONSORT 2010', full: 'Randomised controlled trials (parallel group)', use: 'a randomised trial',
    url: 'https://www.consort-statement.org/', cite: 'Schulz KF, Altman DG, Moher D. CONSORT 2010 Statement. BMJ 2010;340:c332.',
    licence: 'CC BY (as listed in fibub\'s notes; check the licence on the official page).',
    items: [
      ...I('Title and abstract', [['1a', 'The title says it is a randomised trial.'], ['1b', 'The abstract is structured and says what was done and found.']]),
      ...I('Introduction', [['2a', 'Scientific background and the reason for the trial.'], ['2b', 'Specific aims or hypotheses.']]),
      ...I('Methods: design and people', [['3a', 'Trial design (parallel, factorial...) and allocation ratio.'], ['3b', 'Any changes to methods after the trial started, with reasons.'], ['4a', 'Who could take part (eligibility).'], ['4b', 'Where and in what settings the data were collected.']]),
      ...I('Methods: interventions and outcomes', [['5', 'The interventions for each group in enough detail to repeat them, including how and when given.'], ['6a', 'Primary and secondary outcomes, how and when measured.'], ['6b', 'Any changes to outcomes after the trial started, with reasons.']]),
      ...I('Methods: sample size and randomisation', [['7a', 'How the sample size was decided.'], ['7b', 'Interim analyses and stopping rules, if any.'], ['8a', 'How the random sequence was made.'], ['8b', 'The type of randomisation (blocks, block size).'], ['9', 'How the sequence was hidden until people were assigned.'], ['10', 'Who made the sequence, who enrolled people, who assigned them.'], ['11a', 'Who was blinded after assignment, and how.'], ['11b', 'If relevant, how alike the interventions looked or felt.']]),
      ...I('Methods: statistics', [['12a', 'Statistical methods for the main and secondary outcomes.'], ['12b', 'Methods for subgroup and adjusted analyses.']]),
      ...I('Results', [['13a', 'Numbers randomised, treated and analysed in each group.'], ['13b', 'Losses and exclusions after randomisation, with reasons.'], ['14a', 'Dates of recruitment and follow-up.'], ['14b', 'Why the trial ended or stopped.'], ['15', 'A table of baseline characteristics for each group.'], ['16', 'Number analysed in each group and whether it was the original groups.'], ['17a', 'For each outcome, results per group, effect size and its precision.'], ['17b', 'For yes/no outcomes, both absolute and relative effects.'], ['18', 'Other analyses done (subgroup, adjusted) and which were planned.'], ['19', 'Harms or unintended effects in each group.']]),
      ...I('Discussion', [['20', 'Limitations: bias, imprecision, multiple analyses.'], ['21', 'How far the results apply to other people and settings.'], ['22', 'An interpretation that matches the results, balancing benefits and harms.']]),
      ...I('Other information', [['23', 'Registration number and the registry name.'], ['24', 'Where the full protocol can be read.'], ['25', 'Funders and their role.']]),
    ],
  },
  {
    id: 'strobe', name: 'STROBE', full: 'Observational studies: cohort, case-control and cross-sectional', use: 'an observational study',
    url: 'https://www.strobe-statement.org/', cite: 'von Elm E, Altman DG, Egger M, et al. The STROBE statement. PLoS Med 2007;4:e296 (Lancet 2007;370:1453).',
    licence: 'The STROBE site names no licence: it says its documents are open access, that the authors of the original articles hold the copyright, and asks you to contact the group before re-publishing STROBE material. fibub therefore writes its own wording and links to the official checklist rather than copying it (checked 2026-12-08).',
    items: [
      ...I('Title and abstract', [['1a', 'The title or abstract names the study design in a common term.'], ['1b', 'The abstract is a balanced summary of what was done and found.']]),
      ...I('Introduction', [['2', 'Scientific background and the reason for the study.'], ['3', 'Specific objectives, including prior hypotheses.']]),
      ...I('Methods: design and setting', [['4', 'The key features of the design, stated early.'], ['5', 'Setting, locations and dates of recruitment, exposure, follow-up and data collection.'], ['6', 'Who was eligible, how they were chosen and followed (and, for case-control, how cases and controls were chosen; matching if used).']]),
      ...I('Methods: measures', [['7', 'All outcomes, exposures, predictors, confounders and effect modifiers, with definitions.'], ['8', 'For each variable, the source of data and how it was measured; whether methods were alike across groups.'], ['9', 'Steps taken against bias.'], ['10', 'How the study size was decided.'], ['11', 'How quantitative variables were handled and why groups were chosen.']]),
      ...I('Methods: statistics', [['12a', 'All statistical methods, including for confounding.'], ['12b', 'Methods for subgroups and interactions.'], ['12c', 'How missing data were handled.'], ['12d', 'How loss to follow-up, matching or sampling was handled, as it applies.'], ['12e', 'Any sensitivity analyses.']]),
      ...I('Results', [['13a', 'Numbers at each stage: eligible, included, completed follow-up, analysed.'], ['13b', 'Reasons for non-participation at each stage.'], ['13c', 'A flow diagram, if useful.'], ['14a', 'Characteristics of participants and exposures and confounders.'], ['14b', 'Number with missing data for each variable.'], ['14c', 'For cohorts, the follow-up time.'], ['15', 'Outcome events or summary measures over time (or numbers in each exposure group).'], ['16a', 'Unadjusted and adjusted estimates with their precision, and which confounders were adjusted for and why.'], ['16b', 'Category limits when continuous variables were grouped.'], ['16c', 'If relevant, relative risk turned into absolute risk for a useful period.'], ['17', 'Other analyses (subgroup, interaction, sensitivity).']]),
      ...I('Discussion', [['18', 'Key results with reference to the objectives.'], ['19', 'Limitations, with the direction and size of any bias.'], ['20', 'A cautious overall interpretation, considering other evidence.'], ['21', 'How far the results apply elsewhere.']]),
      ...I('Other information', [['22', 'Funding and the funders\' role, for this study and, if relevant, the earlier one it builds on.']]),
    ],
  },
  {
    id: 'prisma', name: 'PRISMA 2020', full: 'Systematic reviews (with or without meta-analysis)', use: 'a systematic review',
    url: 'https://www.prisma-statement.org/', cite: 'Page MJ, McKenzie JE, Bossuyt PM, et al. The PRISMA 2020 statement. BMJ 2021;372:n71.',
    licence: 'CC BY 4.0 (as stated on the official PRISMA site; check it there).',
    items: [
      ...I('Title and abstract', [['1', 'The title says it is a systematic review.'], ['2', 'A structured abstract (see the separate abstract checklist).']]),
      ...I('Introduction', [['3', 'The reason for the review in light of what is known.'], ['4', 'A clear question or objective (for example in PICO form).']]),
      ...I('Methods: finding studies', [['5', 'Inclusion and exclusion criteria, and how studies were grouped for synthesis.'], ['6', 'Every database, register and other source, with the date last searched.'], ['7', 'The full search strategy for each database, with any limits.'], ['8', 'How records were screened: how many reviewers, independently or not, and any tools used.'], ['9', 'How data were collected from reports: reviewers, checking, contacting authors.']]),
      ...I('Methods: data and bias', [['10a', 'Outcomes sought, and which results were taken when there were several.'], ['10b', 'Other data collected (participants, interventions, funding) and assumptions made.'], ['11', 'How risk of bias in studies was judged, with the tool and reviewers.'], ['12', 'The effect measure used for each outcome.']]),
      ...I('Methods: synthesis', [['13a', 'How studies were decided to be eligible for each synthesis.'], ['13b', 'How data were prepared (missing summaries, conversions).'], ['13c', 'How results were tabulated or shown visually.'], ['13d', 'The synthesis methods, models and software.'], ['13e', 'How differences between studies were explored.'], ['13f', 'Sensitivity analyses.'], ['14', 'How bias from missing results (reporting bias) was assessed.'], ['15', 'How certainty in the evidence was judged.']]),
      ...I('Results: studies', [['16a', 'Numbers of records found, screened and included, ideally in a flow diagram.'], ['16b', 'Studies that looked eligible but were excluded, with reasons.'], ['17', 'Characteristics of each included study.'], ['18', 'Risk of bias for each included study.'], ['19', 'For each study and outcome, the summary data and effect with precision.']]),
      ...I('Results: syntheses', [['20a', 'Characteristics and risk of bias among the studies in each synthesis.'], ['20b', 'Results of each synthesis, with precision and any differences between groups.'], ['20c', 'Results of the exploration of differences between studies.'], ['20d', 'Results of sensitivity analyses.'], ['21', 'Risk of bias from missing results for each synthesis.'], ['22', 'Certainty of evidence for each outcome.']]),
      ...I('Discussion', [['23a', 'A general interpretation in context of other evidence.'], ['23b', 'Limits of the evidence included.'], ['23c', 'Limits of the review process.'], ['23d', 'What the results mean for practice, policy and future research.']]),
      ...I('Other information', [['24a', 'Registration number and registry, or that it was not registered.'], ['24b', 'Where the protocol can be read, or that there was none.'], ['24c', 'Changes from the registered plan.'], ['25', 'Sources of support and the funders\' role.'], ['26', 'Competing interests of the authors.'], ['27', 'Where the data, code and templates can be found.']]),
    ],
  },
  {
    id: 'arrive', name: 'ARRIVE 2.0 Essential 10', full: 'Animal research: the ten essential items', use: 'a study using animals',
    url: 'https://arriveguidelines.org/', cite: 'Percie du Sert N, Hurst V, Ahluwalia A, et al. The ARRIVE guidelines 2.0. PLoS Biol 2020;18:e3000410.',
    licence: 'CC BY 4.0 (as listed in fibub\'s notes; check the licence on the official page). This is the Essential 10 set; the Recommended Set has more items.',
    items: [
      ...I('1. Study design', [['1a', 'The groups being compared, including controls.'], ['1b', 'The experimental unit (one animal, a cage, a litter) for each analysis.']]),
      ...I('2. Sample size', [['2a', 'The number of experimental units in each group and in total.'], ['2b', 'How the sample size was decided (a calculation, or another reason).']]),
      ...I('3. Inclusion and exclusion criteria', [['3a', 'Criteria for including and excluding animals, and for data, set before the study.'], ['3b', 'Any animals or data left out during the study, with reasons.'], ['3c', 'The number of units in each analysis, and whether it matches the start.']]),
      ...I('4. Randomisation', [['4a', 'Whether and how animals were randomly assigned to groups.'], ['4b', 'Steps taken to limit other sources of difference (order of treatment, cage position).']]),
      ...I('5. Blinding', [['5', 'Who knew the group assignment at each stage (allocation, care, outcome measurement, analysis).']]),
      ...I('6. Outcome measures', [['6a', 'The outcomes measured, primary and secondary.'], ['6b', 'Which outcome the sample size was based on.']]),
      ...I('7. Statistical methods', [['7a', 'The statistical tests used for each analysis.'], ['7b', 'Any other analyses, such as subgroup or exploratory.'], ['7c', 'How the assumptions of the tests were checked.']]),
      ...I('8. Experimental animals', [['8a', 'Species, strain, sex, age or weight, and source.'], ['8b', 'Other relevant details such as genetic background, health status, previous procedures.']]),
      ...I('9. Experimental procedures', [['9a', 'What was done, how, when and where, in enough detail to repeat it.'], ['9b', 'The timing and order of procedures and the dose or duration.'], ['9c', 'Housing, husbandry and welfare steps (a short line is enough for essentials).'], ['9d', 'The approval or licence for the work, as it applies in your country.']]),
      ...I('10. Results', [['10', 'Results for each analysis, with a measure of precision (a confidence interval or standard error).']]),
    ],
  },
  {
    id: 'stard', name: 'STARD 2015', full: 'Diagnostic accuracy studies', use: 'a diagnostic accuracy study',
    url: 'https://www.equator-network.org/reporting-guidelines/stard/', cite: 'Bossuyt PM, Reitsma JB, Bruns DE, et al. STARD 2015. BMJ 2015;351:h5527.',
    licence: 'CC BY (as listed in fibub\'s notes; the BMJ article may carry a different open licence, so check the official page).',
    items: [
      ...I('Title, abstract and introduction', [['1', 'The title or abstract says it is a study of diagnostic accuracy (sensitivity, specificity or similar).'], ['2', 'A structured abstract.'], ['3', 'Background: the test, its intended role and why it is studied.'], ['4', 'Aims and hypotheses.']]),
      ...I('Methods: participants', [['5', 'Whether data were collected before (prospective) or after (retrospective) the tests.'], ['6', 'Who was eligible, and where and how they were found.'], ['7', 'How participants were selected: by symptoms, earlier tests or registry.'], ['8', 'Whether participants were consecutive, random or convenient.']]),
      ...I('Methods: tests', [['9', 'When data were collected (dates), and when relative to the tests.'], ['10a', 'The test being studied, in enough detail to repeat it.'], ['10b', 'The reference standard, in enough detail to repeat it.'], ['11', 'Why that reference standard was chosen.'], ['12a', 'Definition and rationale for cut-offs or categories of the test, and whether set beforehand.'], ['12b', 'The same for the reference standard.'], ['13a', 'Whether those reading the test knew clinical information.'], ['13b', 'Whether those reading the reference standard knew the test result or other information.']]),
      ...I('Methods: analysis', [['14', 'How accuracy and its uncertainty were estimated and compared.'], ['15', 'How uninterpretable or in-between results were handled.'], ['16', 'How missing data were handled.'], ['17', 'Any analysis of differences between groups, with which were set beforehand.'], ['18', 'The intended sample size and how it was decided.']]),
      ...I('Results', [['19', 'A flow diagram of who took part, and why others did not.'], ['20', 'Baseline demographic and clinical characteristics.'], ['21a', 'How severe the condition was in those who had it.'], ['21b', 'What other conditions the people without it had.'], ['22', 'The time between the test and the reference standard, and any treatment in between.'], ['23', 'A cross-tabulation of the test result against the reference standard.'], ['24', 'Accuracy estimates with confidence intervals.'], ['25', 'Any harms from doing the tests.']]),
      ...I('Discussion', [['26', 'Limitations, including bias and how far results apply.'], ['27', 'What the results mean for practice and what to study next.']]),
      ...I('Other information', [['28', 'Registration number and registry.'], ['29', 'Where the full protocol can be read.'], ['30', 'Funding and other support, and the funders\' role.']]),
    ],
  },
  {
    id: 'care', name: 'CARE', full: 'Case reports', use: 'a case report',
    url: 'https://www.care-statement.org/', cite: 'Riley DS, Barber MS, Kienle GS, et al. CARE guidelines for case reports. J Clin Epidemiol 2017;89:218-235.',
    licence: 'The CARE site\'s main page states no licence and its copyright page could not be read when checked, so fibub writes its own wording and links to the official checklist rather than copying it (checked 2026-12-08).',
    items: [
      ...I('Title, key words and abstract', [['1', 'The title includes the words "case report" and the main focus.'], ['2', 'Two to five key words, including "case report".'], ['3a', 'Abstract: what is new or useful about the case.'], ['3b', 'Abstract: the main symptoms and findings.'], ['3c', 'Abstract: the main diagnosis, treatment and outcome.'], ['3d', 'Abstract: the main lesson.']]),
      ...I('Introduction', [['4', 'A short summary of the case and why it adds to what is known, with references.']]),
      ...I('The patient', [['5a', 'De-identified patient details (age, sex, ethnicity if relevant, occupation).'], ['5b', 'The main concerns and symptoms.'], ['5c', 'Relevant medical, family and psychosocial history, including diet, lifestyle and genetics.'], ['5d', 'Relevant earlier treatments and their outcomes.'], ['6', 'Relevant physical examination findings.'], ['7', 'A timeline of the key events (a table or figure helps).']]),
      ...I('Diagnosis', [['8a', 'Tests used: examination, laboratory, imaging, questionnaires.'], ['8b', 'Difficulties in making the diagnosis (cost, access, culture).'], ['8c', 'The diagnostic reasoning, including other possible diagnoses.'], ['8d', 'Prognostic factors, such as staging, where relevant.']]),
      ...I('Treatment', [['9a', 'The type of treatment (drug, surgery, prevention, self-care).'], ['9b', 'How it was given: dose, strength, duration.'], ['9c', 'Changes to the treatment, with reasons.']]),
      ...I('Follow-up and outcomes', [['10a', 'Outcomes as judged by the clinician and by the patient.'], ['10b', 'Important follow-up test results.'], ['10c', 'How well the patient stuck to the treatment and tolerated it.'], ['10d', 'Harms and unexpected events.']]),
      ...I('Discussion', [['11', 'Strengths and limits of the management, how it fits the literature, why you reached your conclusions, and the main lesson.'], ['12', 'The patient\'s own view of the treatment, when appropriate.'], ['13', 'That informed consent was given (or why not), as your journal asks.']]),
    ],
  },
];

export type State = { project: string; items: Record<string, { done: boolean; na: boolean; loc: string }> };
export type Progress = { done: number; na: number; total: number; pct: number };
const keyOf = (g: Guide, it: Item) => `${g.id}:${it.n}`;
export const itemKey = keyOf;
/** N/A items are taken out of the total: they do not apply to this study. */
export function progress(g: Guide, st: State['items'], sec?: string): Progress {
  const list = g.items.filter((i) => !sec || i.sec === sec);
  let done = 0, na = 0;
  for (const i of list) { const s = st[keyOf(g, i)]; if (s?.na) na++; else if (s?.done) done++; }
  const total = list.length - na;
  return { done, na, total, pct: total > 0 ? Math.round((done / total) * 100) : 100 };
}
export const sections = (g: Guide) => [...new Set(g.items.map((i) => i.sec))];
export function csvOf(g: Guide, st: State['items'], project: string): string {
  const rows = [['Item', 'Section', 'What to report', 'Status', 'Page or line'], ...g.items.map((i) => { const s = st[keyOf(g, i)]; return [i.n, i.sec, i.t, s?.na ? 'Not applicable' : s?.done ? 'Reported' : 'Not yet', s?.loc ?? '']; })];
  return toCsv([[`${g.name} checklist`, project, '', '', ''], ...rows]);
}
export function tableRows(g: Guide, st: State['items'], sec: string): string[][] {
  return g.items.filter((i) => i.sec === sec).map((i) => { const s = st[keyOf(g, i)]; return [i.n, i.t, s?.na ? 'N/A' : s?.done ? 'Yes' : 'No', s?.loc ?? '']; });
}
export const emptyState = (): State => ({ project: '', items: {} });
export function readBackup(text: string): Record<string, State> | string {
  let j: any; try { j = JSON.parse(text); } catch { return 'This is not a JSON file.'; }
  if (j?.fibub !== 'reporting-checklist' || typeof j.states !== 'object') return 'This is not a fibub reporting checklist backup.';
  const out: Record<string, State> = {};
  for (const [id, s] of Object.entries<any>(j.states)) { if (!GUIDES.some((g) => g.id === id) || !s) continue; out[id] = { project: String(s.project ?? ''), items: Object.fromEntries(Object.entries<any>(s.items ?? {}).map(([k, v]) => [k, { done: !!v.done, na: !!v.na, loc: String(v.loc ?? '').slice(0, 80) }])) }; }
  return out;
}
