// Referral checker (#T1081): what a specialist referral usually needs, and a plain keyword scan of a pasted letter.
// Our own list, built from the kinds of items found on standard referral forms. It is not any province's,
// trust's or hospital's official form: the receiving clinic's own form always wins. No diagnosis, no triage.

export type Item = { id: string; label: string; why: string; keys: RegExp[] };
export type Specialty = { id: string; name: string; items: Item[] };

const k = (...w: string[]) => w.map((x) => new RegExp(`\\b${x}`, 'i'));

export const COMMON: Item[] = [
  { id: 'pt-id', label: 'Patient name, date of birth and health number', why: 'Without these the clinic cannot book or match records.', keys: k('dob', 'date of birth', 'born', 'health card', 'hcn', 'nhs (no|number)', 'abha', 'uhid', 'member id', 'insurance', 'chi number', 'mrn') },
  { id: 'pt-contact', label: 'Patient phone number and address', why: 'Clinics book by phone; a missing number is a common reason for delay.', keys: k('phone', 'tel', 'mobile', 'cell', 'address') },
  { id: 'referrer', label: 'Your name, registration or billing number and how to reach you', why: 'The specialist needs to know who to reply to and bill against.', keys: k('referring', 'billing (no|number)', 'cpso', 'gmc', 'npi', 'registration', 'fax', 'regards', 'sincerely') },
  { id: 'question', label: 'The question you want answered', why: 'A clear question ("please assess for...", "advice on...") is the first thing triaging specialists look for.', keys: k('please (see|assess|evaluate|review|advise)', 'reason for referral', 'query', 'question', 'for (assessment|opinion|management|consideration)', 'kindly') },
  { id: 'urgency', label: 'Urgency and why', why: 'Specialists sort referrals by urgency; say what makes it urgent or routine.', keys: k('urgent', 'routine', 'semi-urgent', 'soon', 'priority', 'expedite', 'two week wait', '2ww') },
  { id: 'history', label: 'History of the problem: when it started, how it has changed', why: 'Duration and course drive how soon the patient is seen.', keys: k('history', 'presents', 'presented', 'since', 'for the (past|last)', 'months?', 'weeks?', 'years?', 'onset', 'started') },
  { id: 'pmh', label: 'Relevant past medical history', why: 'Other conditions change risk and what the specialist will do.', keys: k('pmh', 'past (medical )?history', 'background', 'comorbid', 'hx of') },
  { id: 'meds', label: 'Current medications with doses', why: 'Needed for safe prescribing and to see what is already tried.', keys: k('medication', 'meds', 'takes', 'mg', 'mcg', 'tablet', 'daily', 'bid', 'od\\b', 'prn') },
  { id: 'allergies', label: 'Allergies (or "no known allergies")', why: 'A safety item that is often left out.', keys: k('allerg', 'nkda', 'nka') },
  { id: 'tests', label: 'Tests done, with dates and results', why: 'Avoids repeat tests and lets the specialist triage on results.', keys: k('result', 'blood', 'lab', 'scan', 'x-?ray', 'ultrasound', 'ct\\b', 'mri', 'ecg', 'ekg', 'cbc', 'fbc', 'hb\\b', 'normal', 'abnormal') },
  { id: 'tried', label: 'What has been tried and how it went', why: 'Many clinics decline referrals that have not tried first-line treatment.', keys: k('tried', 'trial of', 'no improvement', 'failed', 'responded', 'despite', 'physio', 'treated with', 'started on') },
  { id: 'aware', label: 'Patient knows about and agrees to the referral', why: 'Cuts no-shows and is part of consent in most places.', keys: k('aware', 'agrees', 'consent', 'informed', 'discussed', 'wishes') },
  { id: 'access', label: 'Language, interpreter, mobility or other access needs', why: 'Lets the clinic book an interpreter or the right room the first time.', keys: k('interpreter', 'language', 'translator', 'wheelchair', 'mobility', 'hearing', 'accessib', 'english') },
];

const S = (id: string, name: string, items: [string, string, string, string[]][]): Specialty => ({
  id, name, items: items.map(([iid, label, why, keys]) => ({ id: `${id}-${iid}`, label, why, keys: k(...keys) })),
});

export const SPECIALTIES: Specialty[] = [
  S('general', 'Any specialty (common items only)', []),
  S('cardiology', 'Cardiology', [
    ['ecg', 'Recent ECG (copy or summary)', 'Usually the first thing a cardiology triage asks for.', ['ecg', 'ekg', 'electrocardiogram']],
    ['bp', 'Blood pressure and heart rate', 'Basic vital signs set the urgency.', ['bp', 'blood pressure', 'heart rate', 'hr\\b', 'pulse', 'mmhg']],
    ['risk', 'Risk factors: lipids, HbA1c or glucose, smoking', 'Cardiovascular risk shapes the work-up.', ['lipid', 'cholesterol', 'ldl', 'a1c', 'glucose', 'smok']],
    ['echo', 'Echo or stress test, if already done', 'Saves repeating a long-wait test.', ['echo', 'stress test', 'holter', 'troponin']],
  ]),
  S('gastro', 'Gastroenterology', [
    ['bloods', 'CBC/FBC, ferritin, liver tests', 'Anaemia and liver results change urgency.', ['cbc', 'fbc', 'ferritin', 'iron', 'lft', 'liver', 'alt', 'hb\\b', 'haemoglobin', 'hemoglobin']],
    ['fit', 'FIT or stool test result, if done', 'Many bowel pathways triage on FIT.', ['fit\\b', 'faecal', 'fecal', 'stool']],
    ['weight', 'Weight change and red-flag symptoms asked about', 'Weight loss, bleeding or trouble swallowing raise priority.', ['weight', 'bleed', 'melaena', 'melena', 'dysphagia', 'swallow']],
    ['scope', 'Previous scopes and dates', 'Avoids repeating a recent colonoscopy or gastroscopy.', ['colonoscopy', 'gastroscopy', 'endoscopy', 'scope']],
  ]),
  S('ortho', 'Orthopaedics', [
    ['xray', 'X-ray report of the area', 'Most orthopaedic triage needs imaging first.', ['x-?ray', 'radiograph', 'mri', 'imaging']],
    ['injury', 'Date and way of injury, if any', 'Acute injuries follow a different, faster path.', ['injur', 'fall', 'trauma', 'accident', 'twist']],
    ['function', 'Effect on walking, work and sleep', 'Function decides priority for joint surgery.', ['walk', 'work', 'sleep', 'function', 'mobility', 'stairs']],
    ['conservative', 'Physiotherapy, injections or pain relief tried', 'Clinics often require a trial of these first.', ['physio', 'injection', 'analges', 'nsaid', 'exercise']],
  ]),
  S('neuro', 'Neurology', [
    ['exam', 'Neurological exam findings', 'Focal signs change urgency.', ['exam', 'reflex', 'power', 'sensation', 'cranial', 'gait', 'neurolog']],
    ['imaging', 'CT or MRI head/spine, if done', 'Saves a repeat scan and helps triage.', ['ct\\b', 'mri', 'scan', 'imaging']],
    ['events', 'Description of episodes (witness account for seizures or blackouts)', 'The account is often the main evidence.', ['seizure', 'episode', 'witness', 'blackout', 'faint', 'headache', 'diary']],
    ['driving', 'Driving status discussed (for seizures, blackouts)', 'A legal duty in Canada, the UK, the US and many other places.', ['driv']],
  ]),
  S('derm', 'Dermatology', [
    ['photo', 'Clear photos of the lesion or rash', 'Many dermatology services triage from photos.', ['photo', 'image', 'picture', 'attached']],
    ['lesion', 'Size, place, how long, any change', 'Change in a mole is a key triage point.', ['mm\\b', 'cm\\b', 'size', 'grow', 'chang', 'bleed', 'itch']],
    ['treatments', 'Creams or treatments tried, with how long', 'Clinics expect first-line treatment tried.', ['cream', 'ointment', 'steroid', 'emollient', 'topical', 'tried']],
  ]),
  S('endo', 'Endocrinology', [
    ['labs', 'Relevant hormone and glucose results with dates', 'Endocrine triage is mostly done on lab values.', ['tsh', 't4', 'a1c', 'glucose', 'calcium', 'cortisol', 'pth', 'testosterone', 'prolactin']],
    ['weight', 'Weight, BMI and blood pressure', 'Often needed for diabetes and weight clinics.', ['weight', 'bmi', 'bp\\b', 'blood pressure']],
  ]),
  S('psych', 'Psychiatry and mental health', [
    ['risk', 'Risk assessment (self-harm, harm to others) and safety plan', 'The single most important triage item; urgent risk needs crisis services, not a referral.', ['risk', 'suicid', 'self-?harm', 'safety plan', 'harm to others']],
    ['meds', 'Medication trials: drug, dose, length, effect', 'Shows what has been tried properly.', ['ssri', 'snri', 'trial', 'sertraline', 'fluoxetine', 'citalopram', 'mg']],
    ['scores', 'Symptom scores (for example PHQ-9, GAD-7)', 'Gives a baseline the team can follow.', ['phq', 'gad', 'score', 'scale']],
    ['substances', 'Alcohol and drug use', 'Changes which service is right.', ['alcohol', 'drink', 'substance', 'cannabis', 'drug use']],
  ]),
  S('ophtho', 'Ophthalmology', [
    ['va', 'Visual acuity for each eye', 'The basic measure every eye triage asks for.', ['acuity', 'va\\b', '6/', '20/', 'snellen']],
    ['optom', 'Optometrist findings, if seen', 'Often already has pressures and fundus findings.', ['optom', 'optician', 'pressure', 'iop', 'fundus', 'retina']],
  ]),
  S('ent', 'ENT (ear, nose and throat)', [
    ['hearing', 'Hearing test (audiogram), for ear problems', 'Usually needed before an ear referral.', ['audiogram', 'hearing test', 'audiolog', 'hearing']],
    ['side', 'Which side, and any red flags (one-sided symptoms, neck lump, voice change)', 'One-sided symptoms raise priority.', ['left', 'right', 'unilateral', 'lump', 'hoars', 'voice']],
  ]),
  S('uro', 'Urology', [
    ['psa', 'PSA, urine test and kidney function', 'Urology triage is often done on these.', ['psa', 'urin', 'creatinine', 'egfr', 'kidney']],
    ['haematuria', 'Blood in the urine: visible or not', 'Visible blood often goes on a fast path.', ['haematuria', 'hematuria', 'blood in (the )?urine']],
  ]),
  S('gyn', 'Gynaecology', [
    ['lmp', 'Last period and pregnancy test result', 'Basic items most gynaecology forms ask for.', ['lmp', 'last (menstrual )?period', 'pregnan', 'hcg']],
    ['us', 'Pelvic ultrasound, if done', 'Saves a repeat scan.', ['ultrasound', 'scan', 'us\\b']],
    ['screen', 'Date of last cervical screening', 'Often asked even when it is not the reason for referral.', ['pap', 'smear', 'cervical screen', 'hpv']],
  ]),
  S('resp', 'Respiratory', [
    ['spiro', 'Spirometry, if done', 'Needed for asthma and COPD referrals.', ['spirometr', 'fev1', 'pft', 'peak flow']],
    ['cxr', 'Chest X-ray report', 'Most respiratory triage needs one.', ['chest x-?ray', 'cxr', 'ct chest']],
    ['smoking', 'Smoking history (pack-years)', 'Changes risk and work-up.', ['smok', 'pack', 'vape', 'tobacco']],
  ]),
  S('rheum', 'Rheumatology', [
    ['markers', 'Inflammatory markers and antibodies (ESR, CRP, RF, anti-CCP, ANA)', 'Rheumatology triage leans on these.', ['esr', 'crp', 'rf\\b', 'rheumatoid factor', 'ccp', 'ana\\b']],
    ['joints', 'Which joints, swelling, morning stiffness length', 'Swollen joints and long stiffness raise priority.', ['joint', 'swell', 'stiff', 'synovitis']],
  ]),
];

export const specialtyById = (id: string) => SPECIALTIES.find((s) => s.id === id) ?? SPECIALTIES[0];

/** Items for a specialty, in the order to show. */
export const itemsFor = (id: string): Item[] => [...COMMON, ...specialtyById(id).items];

/** Ids of the items the letter seems to cover (any keyword found). A hint only: the user confirms each tick. */
export function scan(text: string, items: Item[]): Set<string> {
  const found = new Set<string>();
  if (!text.trim()) return found;
  for (const it of items) if (it.keys.some((re) => re.test(text))) found.add(it.id);
  return found;
}

export function score(items: Item[], have: Set<string>) {
  const missing = items.filter((i) => !have.has(i.id));
  return { total: items.length, done: items.length - missing.length, missing, pct: items.length ? Math.round((100 * (items.length - missing.length)) / items.length) : 0 };
}
