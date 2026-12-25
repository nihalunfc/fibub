// Health rules by region for the referral checker and the health prototypes (nihal, 2026-12-04: "comply with Canadian
// rules in Canada, Indian rules in India, EU rules in the EU, UK rules in the UK and US rules in the USA; detect location").
// The region is guessed on the device from the browser's time zone, then its language setting. No IP lookup and no
// network call, so nothing about the visitor leaves the device. The visitor can always switch it.
// Checked 2026-12-04. These are summaries for orientation, never legal advice: every card links the official source.

export type RegionId = 'canada' | 'india' | 'eu' | 'uk' | 'usa' | 'other';

export type Region = {
  id: RegionId;
  name: string;
  emergency: string;
  /** Non-urgent health advice line, where there is one national number. */
  advice?: string;
  /** What the person's health number is usually called on a referral. */
  healthId: string;
  /** Triage scale most emergency departments use. */
  triage: string;
  /** Who regulates software that diagnoses, triages or treats. */
  device: string;
  /** Health data and privacy law that applies to these records. */
  privacy: string;
  /** How referrals are usually sent. */
  referrals: string;
  /** Extra AI rules, if any. */
  ai?: string;
  links: { label: string; href: string }[];
};

export const CHECKED = '2026-12-04';

export const REGIONS: Region[] = [
  {
    id: 'canada', name: 'Canada', emergency: '911', advice: '811 in most provinces and territories',
    healthId: 'provincial health card number (and version code in Ontario)',
    triage: 'CTAS, the Canadian Triage and Acuity Scale (levels 1 to 5)',
    device: 'Health Canada regulates software that diagnoses, triages or recommends treatment as a medical device (Medical Devices Regulations, SOR/98-282, and its Software as a Medical Device guidance). It needs a medical device licence for Class II and up before it is sold or used for care.',
    privacy: 'Health records fall under provincial health privacy laws (for example PHIPA in Ontario, HIA in Alberta, Law 25 in Quebec) and PIPEDA for private organisations elsewhere.',
    referrals: 'Most provinces use eReferral systems (such as Ocean eReferral in Ontario and Nova Scotia) or fax. The receiving clinic’s own form wins.',
    links: [
      { label: 'Health Canada: medical devices', href: 'https://www.canada.ca/en/health-canada/services/drugs-health-products/medical-devices.html' },
      { label: 'Privacy Commissioner: PIPEDA', href: 'https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/' },
    ],
  },
  {
    id: 'india', name: 'India', emergency: '112 (ambulance 108 in most states)',
    healthId: 'ABHA number (Ayushman Bharat Health Account), or hospital UHID',
    triage: 'no single national scale; many hospitals use ESI or a local colour-coded (red, yellow, green) triage',
    device: 'CDSCO regulates software intended for diagnosis or treatment as a medical device under the Medical Devices Rules, 2017. It needs registration or a licence for its risk class before clinical use.',
    privacy: 'Personal data, including health data, falls under the Digital Personal Data Protection Act, 2023 and its rules. Teleconsultations follow the Telemedicine Practice Guidelines, 2020.',
    referrals: 'Referrals are usually a letter or a hospital system note; ABDM-linked hospitals can share records with the patient’s consent.',
    links: [
      { label: 'CDSCO (medical devices)', href: 'https://cdsco.gov.in/opencms/opencms/en/Home/' },
    ],
  },
  {
    id: 'eu', name: 'European Union', emergency: '112', advice: '116 117 in several member states',
    healthId: 'national health insurance or patient number',
    triage: 'commonly the Manchester Triage System or ESI, by country',
    device: 'Software that diagnoses, monitors or guides treatment is a medical device under the Medical Device Regulation (EU) 2017/745; Rule 11 puts most decision software in Class IIa or higher, which needs a notified body and CE marking.',
    privacy: 'Health data is special-category data under the GDPR (Article 9): it needs an explicit legal basis and strong safeguards.',
    referrals: 'Referral routes are set by each country’s health system.',
    ai: 'Under the AI Act (EU) 2024/1689, AI that is part of a medical device needing a notified body is high-risk AI, with extra duties on data, oversight and logging.',
    links: [
      { label: 'European Commission: medical devices', href: 'https://health.ec.europa.eu/medical-devices-sector_en' },
      { label: 'EU AI Act explorer', href: 'https://artificialintelligenceact.eu/' },
    ],
  },
  {
    id: 'uk', name: 'United Kingdom', emergency: '999', advice: '111 (NHS 111)',
    healthId: 'NHS number (CHI number in Scotland, H&C number in Northern Ireland)',
    triage: 'mostly the Manchester Triage System',
    device: 'The MHRA regulates software and AI as a medical device under the UK Medical Devices Regulations 2002. It needs UKCA (or CE) marking for its class, and NHS use also expects the DCB0129 and DCB0160 clinical safety standards.',
    privacy: 'Health data is special-category data under the UK GDPR and the Data Protection Act 2018.',
    referrals: 'GP referrals in England mostly go through the NHS e-Referral Service.',
    links: [
      { label: 'MHRA', href: 'https://www.gov.uk/government/organisations/medicines-and-healthcare-products-regulatory-agency' },
      { label: 'ICO: UK GDPR guidance', href: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/' },
    ],
  },
  {
    id: 'usa', name: 'United States', emergency: '911',
    healthId: 'insurance member ID (and the clinic’s medical record number)',
    triage: 'mostly ESI, the Emergency Severity Index (levels 1 to 5)',
    device: 'The FDA regulates device software functions. Software that analyses patient data to diagnose or triage, or that a clinician cannot independently review, is usually a device needing 510(k), De Novo or PMA clearance (see the FDA’s Clinical Decision Support Software guidance).',
    privacy: 'Clinics, hospitals and health plans are covered by HIPAA; consumer health apps outside HIPAA fall under the FTC Health Breach Notification Rule and state laws.',
    referrals: 'Referrals go by EHR, fax or portal; many insurance plans also need a referral or prior authorisation on file.',
    links: [
      { label: 'FDA Digital Health Center of Excellence', href: 'https://www.fda.gov/medical-devices/digital-health-center-excellence' },
      { label: 'HHS: HIPAA', href: 'https://www.hhs.gov/hipaa/index.html' },
    ],
  },
  {
    id: 'other', name: 'Somewhere else', emergency: 'your local emergency number',
    healthId: 'the patient’s national or insurance health number',
    triage: 'the scale your local hospitals use',
    device: 'Most countries treat software that diagnoses, triages or recommends treatment as a regulated medical device. Check your national medicines or device regulator.',
    privacy: 'Health data is protected under most national privacy laws. Check yours before storing or sending it.',
    referrals: 'Follow your local referral route and the receiving clinic’s form.',
    links: [],
  },
];

export const regionById = (id: string | null | undefined) => REGIONS.find((r) => r.id === id);

const EU_ZONES = ['Amsterdam', 'Athens', 'Berlin', 'Bratislava', 'Brussels', 'Bucharest', 'Budapest', 'Busingen', 'Copenhagen', 'Dublin', 'Helsinki', 'Lisbon', 'Ljubljana', 'Luxembourg', 'Madrid', 'Malta', 'Mariehamn', 'Nicosia', 'Paris', 'Prague', 'Riga', 'Rome', 'Sofia', 'Stockholm', 'Tallinn', 'Vienna', 'Vilnius', 'Warsaw', 'Zagreb'];
const CA_ZONES = ['Toronto', 'Montreal', 'Vancouver', 'Edmonton', 'Calgary', 'Winnipeg', 'Regina', 'Swift_Current', 'Halifax', 'Glace_Bay', 'Moncton', 'Goose_Bay', 'St_Johns', 'Whitehorse', 'Dawson', 'Dawson_Creek', 'Fort_Nelson', 'Creston', 'Yellowknife', 'Inuvik', 'Cambridge_Bay', 'Rankin_Inlet', 'Resolute', 'Iqaluit', 'Atikokan', 'Blanc-Sablon', 'Nipigon', 'Thunder_Bay', 'Rainy_River', 'Pangnirtung'];
const EU_LANG = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'];

/** Region from an IANA time zone name, or null when the zone does not settle it. */
export function regionFromZone(tz: string): RegionId | null {
  if (!tz) return null;
  if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'india';
  if (tz === 'Europe/London' || tz === 'Europe/Belfast' || tz === 'GB' || tz === 'Europe/Guernsey' || tz === 'Europe/Jersey' || tz === 'Europe/Isle_of_Man') return 'uk';
  const [area, city] = tz.split('/');
  if (area === 'Europe' && EU_ZONES.includes(city)) return 'eu';
  if (tz.startsWith('Canada/') || (area === 'America' && CA_ZONES.includes(city))) return 'canada';
  if (tz.startsWith('US/') || tz === 'Pacific/Honolulu' || tz.startsWith('America/Indiana/') || tz.startsWith('America/Kentucky/') || tz.startsWith('America/North_Dakota/')) return 'usa';
  if (area === 'America' && ['New_York', 'Chicago', 'Denver', 'Los_Angeles', 'Phoenix', 'Anchorage', 'Detroit', 'Boise', 'Juneau', 'Sitka', 'Nome', 'Yakutat', 'Metlakatla', 'Adak', 'Menominee', 'Indianapolis', 'Louisville'].includes(city)) return 'usa';
  return null;
}

/** Region from a language tag such as en-CA or de-DE, or null. */
export function regionFromLang(lang: string): RegionId | null {
  const m = /[-_]([A-Za-z]{2})\b/.exec(lang || '');
  if (!m) return null;
  const c = m[1].toUpperCase();
  if (c === 'CA') return 'canada';
  if (c === 'IN') return 'india';
  if (c === 'GB' || c === 'UK') return 'uk';
  if (c === 'US') return 'usa';
  if (EU_LANG.includes(c)) return 'eu';
  return null;
}

/** Best guess on this device: ?region= in the address, then time zone, then language, else 'other'. */
export function detectRegion(): { id: RegionId; how: 'link' | 'time zone' | 'language' | 'none' } {
  try {
    const q = new URLSearchParams(location.search).get('region');
    if (regionById(q)) return { id: q as RegionId, how: 'link' };
  } catch {}
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
  const z = regionFromZone(tz);
  if (z) return { id: z, how: 'time zone' };
  const langs = typeof navigator !== 'undefined' ? [...(navigator.languages || []), navigator.language] : [];
  for (const l of langs) { const r = regionFromLang(l); if (r) return { id: r, how: 'language' }; }
  return { id: 'other', how: 'none' };
}
