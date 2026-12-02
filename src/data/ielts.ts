/**
 * IELTS page: preparation-course and exam registration forms, payment details.
 *
 * The exam form follows the British Council "Bulk registration" template: the same
 * fields, the same required / optional status, and the stored values use the
 * template's wording so the admin export can be pasted into it as is.
 */

export type IeltsKind = 'exam' | 'prep';

type L = { en: string; fr: string };

export interface Option {
  value: string;
  label: L;
}

export interface Field {
  key: string;
  label: L;
  type: 'text' | 'email' | 'tel' | 'date' | 'select' | 'textarea' | 'checkbox';
  required: boolean;
  options?: Option[];
  /** Value pre-filled in the form. */
  initial?: string;
  hint?: L;
  max?: number;
  /** Shown (and required when `required`) only when another field has one of these values. */
  when?: { field: string; in: string[] };
  /** Shown only for candidates under 18 (from the date of birth). */
  minor?: boolean;
  /** Half-width on large screens. */
  half?: boolean;
  /** Suggestions for free text (country names). */
  list?: 'countries';
}

export interface Group {
  id: string;
  title: L;
  intro?: L;
  fields: Field[];
}

const opt = (value: string, fr?: string): Option => ({ value, label: { en: value, fr: fr ?? value } });

/* ---------- Payment ---------- */
export const payment = {
  bank: 'BIAT',
  holder: 'British Council',
  rib: '08 003 0007120064503 74',
  iban: 'TN59 0800 3000 7120 0645 0374',
  bic: 'BIATTNTT',
  branch: 'H.B Comptoir International — Angle rue de Grèce et rue Yougoslavie, Tunis RP, CP 1000 · Tél. 71 131 071',
  /** Where candidates send their payment receipt. */
  receiptTo: 'dorra.bechaouch@ucar.tn',
};

/* ---------- Shared option lists ---------- */
const modules = [opt('Academic'), opt('General Training')];

export const countries = [
  'Tunisia', 'Algeria', 'Morocco', 'Libya', 'Egypt', 'France', 'Germany', 'Italy', 'Spain', 'Belgium',
  'Switzerland', 'Netherlands', 'United Kingdom', 'Ireland', 'Canada', 'United States', 'Australia',
  'New Zealand', 'China', 'Japan', 'South Korea', 'Turkey', 'United Arab Emirates', 'Saudi Arabia', 'Qatar',
  'Malaysia', 'Sweden', 'Finland', 'Norway', 'Denmark', 'Portugal', 'Austria', 'Poland', 'Hungary',
];

/* ---------- Exam registration (British Council template) ---------- */
export const examGroups: Group[] = [
  {
    id: 'test',
    title: { en: 'Test', fr: 'Examen' },
    fields: [
      {
        key: 'module',
        label: { en: 'Module', fr: 'Module' },
        type: 'select',
        required: true,
        options: modules,
        hint: {
          en: 'Academic: university studies (Master’s, PhD). General Training: work, immigration.',
          fr: 'Academic : études supérieures (master, doctorat). General Training : travail, immigration.',
        },
      },
    ],
  },
  {
    id: 'identity',
    title: { en: 'Identity', fr: 'Identité' },
    intro: {
      en: 'Exactly as written on the ID document you will bring on test day.',
      fr: 'Exactement comme sur la pièce d’identité que vous présenterez le jour de l’examen.',
    },
    fields: [
      { key: 'title', label: { en: 'Title', fr: 'Civilité' }, type: 'select', required: true, half: true, options: [opt('Mr', 'M.'), opt('Mrs', 'Mme'), opt('Miss', 'Mlle'), opt('Ms', 'Mme (Ms)')] },
      { key: 'gender', label: { en: 'Gender', fr: 'Genre' }, type: 'select', required: true, half: true, options: [opt('Female', 'Femme'), opt('Male', 'Homme')] },
      { key: 'firstName', label: { en: 'First name', fr: 'Prénom' }, type: 'text', required: true, half: true, max: 60 },
      { key: 'lastName', label: { en: 'Surname', fr: 'Nom' }, type: 'text', required: true, half: true, max: 60 },
      { key: 'dob', label: { en: 'Date of birth', fr: 'Date de naissance' }, type: 'date', required: true, half: true },
    ],
  },
  {
    id: 'contact',
    title: { en: 'Contact', fr: 'Coordonnées' },
    fields: [
      { key: 'email', label: { en: 'E-mail', fr: 'E-mail' }, type: 'email', required: true, max: 254 },
      { key: 'mobile', label: { en: 'Mobile', fr: 'Mobile' }, type: 'tel', required: true, half: true, max: 30 },
      { key: 'telephone', label: { en: 'Other telephone', fr: 'Autre téléphone' }, type: 'tel', required: false, half: true, max: 30 },
    ],
  },
  {
    id: 'address',
    title: { en: 'Address', fr: 'Adresse' },
    fields: [
      { key: 'address1', label: { en: 'Address line 1', fr: 'Adresse (ligne 1)' }, type: 'text', required: true, max: 120 },
      { key: 'address2', label: { en: 'Address line 2', fr: 'Adresse (ligne 2)' }, type: 'text', required: false, max: 120 },
      { key: 'city', label: { en: 'Town or city', fr: 'Ville' }, type: 'text', required: true, half: true, max: 60 },
      { key: 'zip', label: { en: 'Zip code', fr: 'Code postal' }, type: 'text', required: false, half: true, max: 12 },
      { key: 'state', label: { en: 'State / governorate', fr: 'Gouvernorat' }, type: 'text', required: false, half: true, max: 60 },
      { key: 'country', label: { en: 'Country/territory', fr: 'Pays' }, type: 'text', required: true, half: true, max: 60, initial: 'Tunisia', list: 'countries' },
    ],
  },
  {
    id: 'id',
    title: { en: 'ID document', fr: 'Pièce d’identité' },
    fields: [
      {
        key: 'idType',
        label: { en: 'ID type', fr: 'Type de pièce' },
        type: 'select',
        required: true,
        half: true,
        initial: 'Tunisian National ID Card',
        options: [opt('Tunisian National ID Card', 'Carte d’identité nationale (CIN)'), opt('Passport', 'Passeport')],
      },
      { key: 'idNumber', label: { en: 'ID number', fr: 'Numéro de la pièce' }, type: 'text', required: true, half: true, max: 30 },
      { key: 'idExpiry', label: { en: 'ID expiry date', fr: 'Date d’expiration' }, type: 'date', required: true, half: true, when: { field: 'idType', in: ['Passport'] } },
      { key: 'idAuthority', label: { en: 'ID issuing authority', fr: 'Pays émetteur de la pièce' }, type: 'text', required: true, half: true, max: 60, initial: 'Tunisia', list: 'countries' },
      {
        key: 'facialConsent',
        label: { en: 'Facial verification consent', fr: 'Consentement à la vérification faciale' },
        type: 'select',
        required: false,
        options: [opt('Yes', 'Oui'), opt('No', 'Non')],
      },
    ],
  },
  {
    id: 'profile',
    title: { en: 'Profile', fr: 'Profil' },
    fields: [
      { key: 'nationality', label: { en: 'Country/territory of nationality', fr: 'Nationalité (pays)' }, type: 'text', required: true, half: true, max: 60, initial: 'Tunisia', list: 'countries' },
      {
        key: 'firstLanguage',
        label: { en: 'First language', fr: 'Langue maternelle' },
        type: 'select',
        required: true,
        half: true,
        initial: 'Arabic',
        options: [opt('Arabic', 'Arabe'), opt('French', 'Français'), opt('English', 'Anglais'), opt('Other', 'Autre')],
      },
      { key: 'firstLanguageOther', label: { en: 'First language (other)', fr: 'Langue maternelle (autre)' }, type: 'text', required: true, max: 40, when: { field: 'firstLanguage', in: ['Other'] } },
      {
        key: 'yearsEnglish',
        label: { en: 'Years of studying English', fr: 'Années d’étude de l’anglais' },
        type: 'select',
        required: true,
        half: true,
        options: [...['1', '2', '3', '4', '5', '6', '7', '8'].map((n) => opt(n)), opt('9 (or more)', '9 (ou plus)')],
      },
      {
        key: 'education',
        label: { en: 'Level of education', fr: 'Niveau d’études' },
        type: 'select',
        required: false,
        half: true,
        options: [
          opt('Secondary (up to 16 years)', 'Secondaire (jusqu’à 16 ans)'),
          opt('Secondary (16-19 years)', 'Secondaire (16-19 ans)'),
          opt('Degree (or equivalent)', 'Licence (ou équivalent)'),
          opt('Post-graduate', 'Master / doctorat'),
        ],
      },
      { key: 'occupationSector', label: { en: 'Occupation sector', fr: 'Secteur d’activité' }, type: 'text', required: false, half: true, max: 60 },
      { key: 'occupationLevel', label: { en: 'Occupation level', fr: 'Niveau de poste' }, type: 'text', required: false, half: true, max: 60 },
    ],
  },
  {
    id: 'project',
    title: { en: 'Your project', fr: 'Votre projet' },
    fields: [
      {
        key: 'reason',
        label: { en: 'Reason for taking the test', fr: 'Raison du passage de l’examen' },
        type: 'select',
        required: true,
        options: [
          opt('Higher education extended course (3 months or more)', 'Études supérieures longues (3 mois ou plus)'),
          opt('Higher education short course (less than 3 months)', 'Études supérieures courtes (moins de 3 mois)'),
          opt('Immigration'),
          opt('Employment', 'Emploi'),
          opt('Professional registration', 'Inscription à un ordre professionnel'),
          opt('Personal interest', 'Intérêt personnel'),
          opt('Other', 'Autre'),
        ],
      },
      { key: 'reasonOther', label: { en: 'Reason (other)', fr: 'Raison (autre)' }, type: 'text', required: true, max: 80, when: { field: 'reason', in: ['Other'] } },
      { key: 'destination', label: { en: 'Destination country/territory', fr: 'Pays de destination' }, type: 'text', required: true, half: true, max: 60, list: 'countries' },
      {
        key: 'whoPays',
        label: { en: 'Who will pay', fr: 'Qui paie l’examen' },
        type: 'select',
        required: false,
        half: true,
        options: [opt('Self', 'Moi-même'), opt('Family', 'Ma famille'), opt('Employer', 'Mon employeur'), opt('Other', 'Autre')],
      },
    ],
  },
  {
    id: 'guardian',
    title: { en: 'Parent or guardian', fr: 'Parent ou tuteur' },
    intro: { en: 'Required for candidates under 18.', fr: 'Obligatoire pour les candidat·es de moins de 18 ans.' },
    fields: [
      { key: 'guardianFirstName', label: { en: 'Guardian’s first name', fr: 'Prénom du tuteur' }, type: 'text', required: true, half: true, max: 60, minor: true },
      { key: 'guardianLastName', label: { en: 'Guardian’s surname', fr: 'Nom du tuteur' }, type: 'text', required: true, half: true, max: 60, minor: true },
      { key: 'guardianDob', label: { en: 'Guardian’s date of birth', fr: 'Date de naissance du tuteur' }, type: 'date', required: true, half: true, minor: true },
      { key: 'guardianEmail', label: { en: 'Guardian’s e-mail', fr: 'E-mail du tuteur' }, type: 'email', required: true, half: true, max: 254, minor: true },
      { key: 'relationship', label: { en: 'Relationship', fr: 'Lien de parenté' }, type: 'text', required: true, half: true, max: 40, minor: true },
      { key: 'unaccompaniedLeave', label: { en: 'Unaccompanied leave', fr: 'Autorisation de sortie seul·e' }, type: 'select', required: false, half: true, minor: true, options: [opt('Yes', 'Oui'), opt('No', 'Non')] },
    ],
  },
  {
    id: 'confirm',
    title: { en: 'Confirmation', fr: 'Confirmation' },
    fields: [
      {
        key: 'consentAccuracy',
        label: {
          en: 'I confirm that the information above is exact and matches the ID document I will present on test day.',
          fr: 'Je confirme que les informations ci-dessus sont exactes et correspondent à la pièce d’identité que je présenterai le jour de l’examen.',
        },
        type: 'checkbox',
        required: true,
      },
      {
        key: 'consentPayment',
        label: {
          en: `I understand that I pay the exam fee myself by bank transfer to the British Council, and that my registration is only final once I have sent my payment receipt to ${payment.receiptTo}.`,
          fr: `Je comprends que je règle moi-même les frais d’examen par virement au British Council, et que mon inscription n’est définitive qu’après l’envoi de mon reçu de paiement à ${payment.receiptTo}.`,
        },
        type: 'checkbox',
        required: true,
      },
    ],
  },
];

/* ---------- Preparation course (short form) ---------- */
export const prepGroups: Group[] = [
  {
    id: 'you',
    title: { en: 'About you', fr: 'Vous' },
    fields: [
      { key: 'firstName', label: { en: 'First name', fr: 'Prénom' }, type: 'text', required: true, half: true, max: 60 },
      { key: 'lastName', label: { en: 'Last name', fr: 'Nom' }, type: 'text', required: true, half: true, max: 60 },
      { key: 'email', label: { en: 'IHEC e-mail address', fr: 'Adresse e-mail IHEC' }, type: 'email', required: true, half: true, max: 254 },
      { key: 'phone', label: { en: 'Phone', fr: 'Téléphone' }, type: 'tel', required: true, half: true, max: 30 },
      {
        key: 'level',
        label: { en: 'Academic level', fr: 'Niveau académique' },
        type: 'select',
        required: true,
        half: true,
        options: [
          opt('1st year', '1re année'),
          opt('2nd year', '2e année'),
          opt('3rd year', '3e année'),
          opt('Master’s student', 'Étudiant·e en master'),
          opt('Other', 'Autre'),
        ],
      },
      { key: 'specialisation', label: { en: 'Specialisation / Department', fr: 'Spécialité / Département' }, type: 'text', required: true, half: true, max: 120 },
    ],
  },
  {
    id: 'goal',
    title: { en: 'Your goal', fr: 'Votre objectif' },
    fields: [
      {
        key: 'module',
        label: { en: 'Which test are you preparing for?', fr: 'Quel test préparez-vous ?' },
        type: 'select',
        required: true,
        half: true,
        options: [...modules, opt('Not sure yet', 'Je ne sais pas encore')],
      },
      {
        key: 'when',
        label: { en: 'When do you plan to take the exam?', fr: 'Quand pensez-vous passer l’examen ?' },
        type: 'text',
        required: false,
        half: true,
        max: 60,
        hint: { en: 'e.g. March 2027', fr: 'ex. : mars 2027' },
      },
      { key: 'message', label: { en: 'Anything we should know?', fr: 'Un message pour l’équipe ?' }, type: 'textarea', required: false, max: 1000 },
    ],
  },
];

export const groupsFor = (kind: IeltsKind) => (kind === 'exam' ? examGroups : prepGroups);
export const fieldsFor = (kind: IeltsKind) => groupsFor(kind).flatMap((g) => g.fields);

/** Under 18 on the given day (date of birth as YYYY-MM-DD). */
export const isMinor = (dob: string, now = new Date()) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
  if (!m) return false;
  const adult = new Date(Date.UTC(+m[1] + 18, +m[2] - 1, +m[3]));
  return adult.getTime() > now.getTime();
};

export const fieldActive = (f: Field, data: Record<string, string>) =>
  (!f.when || f.when.in.includes(data[f.when.field] ?? '')) && (!f.minor || isMinor(data.dob ?? ''));

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]{8,20}$/;
const validDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Server-side validation; returns cleaned values and the keys in error. */
export const validate = (kind: IeltsKind, body: Record<string, unknown>) => {
  const data: Record<string, string> = {};
  for (const f of fieldsFor(kind)) {
    const raw = body[f.key];
    if (f.type === 'checkbox') data[f.key] = raw === true || raw === 'on' || raw === 'true' ? 'yes' : '';
    else if (typeof raw === 'string')
      data[f.key] = (f.type === 'textarea' ? raw.replace(/\r\n?/g, '\n').trim() : raw.trim().replace(/\s+/g, ' ')).slice(0, f.max ?? 120);
    else data[f.key] = '';
  }
  const errors: string[] = [];
  for (const f of fieldsFor(kind)) {
    if (!fieldActive(f, data)) {
      data[f.key] = '';
      continue;
    }
    const v = data[f.key];
    if (!v) {
      if (f.required) errors.push(f.key);
      continue;
    }
    if (f.type === 'email' && !EMAIL.test(v)) errors.push(f.key);
    else if (f.type === 'tel' && !PHONE.test(v)) errors.push(f.key);
    else if (f.type === 'date' && !validDate(v)) errors.push(f.key);
    else if (f.type === 'select' && !f.options!.some((o) => o.value === v)) errors.push(f.key);
  }
  if (kind === 'exam' && data.dob && validDate(data.dob)) {
    const year = +data.dob.slice(0, 4);
    if (year < 1940 || Date.parse(data.dob) > Date.now()) errors.push('dob');
  }
  return { data, errors: [...new Set(errors)] };
};

/* ---------- British Council bulk-registration export ---------- */
const ddmmyyyy = (iso: string) => (iso ? `${iso.slice(8, 10)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}` : '');

/** Columns of the British Council template, in order, with the value taken from a registration. */
export const bulkColumns: [string, (d: Record<string, string>) => string][] = [
  ['Module\n(required)', (d) => d.module],
  ['Title\n(required)', (d) => d.title],
  ['Gender\n(required)', (d) => d.gender],
  ['Date of birth\n(DD-MM-YYYY)\n(required)', (d) => ddmmyyyy(d.dob)],
  ['First Name\n(required)', (d) => d.firstName],
  ['Surname\n(required)', (d) => d.lastName],
  ['Email\n(conditionally required)', (d) => d.email],
  ['Telephone\n(optional)', (d) => d.telephone],
  ['Mobile\n(conditionally required)', (d) => d.mobile],
  ['Address line 1\n(required)', (d) => d.address1],
  ['Address line 2\n(optional)', (d) => d.address2],
  ['Address line 3\n(optional)', () => ''],
  ['Address line 4\n(optional)', () => ''],
  ['State\n(optional)', (d) => d.state],
  ['Zip code\n(optional)', (d) => d.zip],
  ['Town or city\n(required)', (d) => d.city],
  ['Country/territory\n(required)', (d) => d.country],
  ['ID type\n(required)', (d) => d.idType],
  ['ID number\n(required)', (d) => d.idNumber],
  ['ID expiry\n(DD-MM-YYYY)\n(conditionally required)', (d) => ddmmyyyy(d.idExpiry)],
  ['ID issuing authority\n(required)', (d) => d.idAuthority],
  ['Facial verification consent\n(conditionally required)', (d) => d.facialConsent],
  ['Country/territory of nationality\n(required)', (d) => d.nationality],
  ['Country/territory of nationality (other)\n(conditionally required)', () => ''],
  ['First language\n(required)', (d) => d.firstLanguage],
  ['First language (other)\n(conditionally required)', (d) => d.firstLanguageOther],
  ['Years of studying English\n(required)', (d) => d.yearsEnglish],
  ['Level of education\n(conditionally required)', (d) => d.education],
  ['Occupation sector\n(conditionally required)', (d) => d.occupationSector],
  ['Occupation sector (other)\n(conditionally required)', () => ''],
  ['Occupation level\n(conditionally required)', (d) => d.occupationLevel],
  ['Occupation level (other)\n(conditionally required)', () => ''],
  ['Reason for taking test\n(required)', (d) => d.reason],
  ['Reason for taking test (other)\n(conditionally required)', (d) => d.reasonOther],
  ['Destination country/territory\n(required)', (d) => d.destination],
  ['Who will pay\n(optional)', (d) => d.whoPays],
  ['Guardian\'s first name\n(conditionally required)', (d) => d.guardianFirstName],
  ['Guardian\'s surname\n(conditionally required)', (d) => d.guardianLastName],
  ['Guardian\'s date of birth\n(DD-MM-YYYY)\n(conditionally required)', (d) => ddmmyyyy(d.guardianDob)],
  ['Guardian\'s email\n(conditionally required)', (d) => d.guardianEmail],
  ['Relationship\n(conditionally required)', (d) => d.relationship],
  ['Unaccompanied  leave\n(optional)', (d) => d.unaccompaniedLeave],
];

const csvCell = (v: string) => (/[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** CSV in the British Council template layout (semicolon-separated, same header block). */
export const bulkCsv = (rows: Record<string, string>[]) => {
  const pad = (cells: string[]) => [...cells, ...Array(bulkColumns.length - cells.length).fill('')];
  const lines = [
    pad(['', '', '', 'IELTS Test Date:\n(DD-MM-YYYY)', '']),
    pad(['', '', '', 'Exam format:', 'CD']),
    pad(['', '', '', 'Available capacity:', String(rows.length)]),
    bulkColumns.map(([h]) => h),
    ...rows.map((d) => bulkColumns.map(([, get]) => get(d) ?? '')),
  ];
  // BOM so Excel opens the accents correctly.
  return '﻿' + lines.map((cells) => cells.map(csvCell).join(';')).join('\r\n') + '\r\n';
};
