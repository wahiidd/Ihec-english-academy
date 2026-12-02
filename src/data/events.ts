/**
 * Events shown on both language versions. Past events are hidden automatically.
 *
 * - `registration` turns on sign-ups: a capacity, and optionally `closesAt`
 *   (default: the end of the day before the event, Tunis time).
 *   Registrations also close as soon as the capacity is reached.
 * - `showTime: false` displays the date only (for announcements without a public time).
 * - `hidden: true` removes an event from the site (cards, banner, book, sign-ups) but keeps it
 *   in the admin area with its registrations.
 */
import { formatDate, type Lang } from '../i18n/utils';

export type EventFormat = 'onsite' | 'online' | 'hybrid';

export interface AcademyEvent {
  slug: string;
  date: string;
  /** Optional end time (same day), shown as a time range. */
  endDate?: string;
  showTime?: boolean;
  /** Taken off the public site; still listed in the admin area. */
  hidden?: boolean;
  format: EventFormat;
  title: { en: string; fr: string };
  description?: { en: string; fr: string };
  place?: { en: string; fr: string };
  /** Short note displayed instead of a registration button. */
  note?: { en: string; fr: string };
  registration?: { capacity: number; closesAt?: string };
  /** Guest speaker shown on the event card; `photo` = file name in src/assets/events/. */
  speaker?: { name: string; role: { en: string; fr: string }; photo?: string };
  /** Highlighted conditions (members only, certificate…), shown on the card and in the e-mail. */
  conditions?: { en: string; fr: string }[];
  /** Year-of-study choices offered in the form (default: STUDY_LEVELS). */
  levels?: readonly LevelKey[];
  /** Extra questions of the registration form. */
  form?: {
    specialisation?: boolean;
    motivation?: boolean;
    /** Required checkboxes. */
    consents?: ConsentKey[];
  };
}

export type ConsentKey = 'membership' | 'certificate';

export const events: AcademyEvent[] = [
  {
    slug: 'british-council-partnership',
    date: '2026-11-04T00:00:00+01:00',
    showTime: false,
    format: 'onsite',
    title: {
      en: 'Partnership signing with the British Council',
      fr: 'Signature du partenariat avec le British Council',
    },
    description: {
      en: 'IHEC English Academy and the British Council formalise their partnership.',
      fr: 'L’IHEC English Academy et le British Council officialisent leur partenariat.',
    },
    place: { en: 'IHEC Carthage', fr: 'IHEC Carthage' },
    note: { en: 'Announcement — not open to the public', fr: 'Annonce — événement non ouvert au public' },
  },
  {
    slug: 'info-session-2026',
    date: '2026-11-12T11:30:00+01:00',
    endDate: '2026-11-12T13:30:00+01:00',
    format: 'onsite',
    title: { en: 'Info session', fr: 'Session d’information' },
    description: {
      en: 'Discover the academy: activities, IELTS preparation, membership and the programme of the year.',
      fr: 'Découvrez l’académie : activités, préparation à l’IELTS, adhésion et programme de l’année.',
    },
    place: { en: 'IHEC Carthage, Amphi 1', fr: 'IHEC Carthage, Amphi 1' },
    registration: { capacity: 150 },
  },
  {
    slug: 'public-speaking-workshop-2026',
    hidden: true,
    date: '2026-12-04T13:30:00+01:00',
    endDate: '2026-12-04T15:00:00+01:00',
    format: 'onsite',
    title: { en: 'Workshop: Master Public Speaking', fr: 'Workshop : Master Public Speaking' },
    description: {
      en: 'Speak with confidence. Make an impact. An interactive workshop to build your confidence, sharpen your communication skills and become a more effective speaker.',
      fr: 'Speak with confidence. Make an impact. Un atelier interactif pour gagner en assurance, améliorer votre communication et devenir un·e orateur·rice plus efficace.',
    },
    place: { en: 'Incubateur Room (Bloc A), IHEC Carthage', fr: 'Salle Incubateur (Bloc A), IHEC Carthage' },
    speaker: {
      name: 'Professor Jamey Pitts',
      role: { en: 'Senior Lecturer, Central Washington University', fr: 'Senior Lecturer, Central Washington University' },
      photo: 'jamey-pitts',
    },
    conditions: [
      {
        en: 'Reserved for IHEC English Academy members — annual membership: 30 TND (access to all the academy’s activities for the year).',
        fr: 'Réservé aux membres de l’IHEC English Academy — adhésion annuelle : 30 DT (accès à toutes les activités de l’année).',
      },
      { en: 'Certificate of participation for attendees.', fr: 'Certificat de participation remis aux participant·es.' },
      { en: 'Only 15 places, first come, first served.', fr: 'Seulement 15 places, attribuées par ordre d’inscription.' },
    ],
    levels: ['Y1', 'Y2', 'Y3', 'MS'],
    form: { specialisation: true, motivation: true, consents: ['membership', 'certificate'] },
    registration: { capacity: 15 },
  },
];

const clock = (iso: string, lang: Lang) =>
  formatDate(iso, lang, { day: undefined, month: undefined, year: undefined, hour: '2-digit', minute: '2-digit' });

/** "11:30–13:30" (or "11:30" without an end time); empty when the time is not public. */
export const eventTime = (e: AcademyEvent, lang: Lang) =>
  e.showTime === false ? '' : e.endDate ? `${clock(e.date, lang)}–${clock(e.endDate, lang)}` : clock(e.date, lang);

/** Events still to come (kept visible until the end of the event day). */
export const upcomingEvents = (now = Date.now()) =>
  events
    .filter((e) => !e.hidden && Date.parse(e.endDate ?? e.date) + 4 * 3_600_000 >= now)
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date));

export const findEvent = (slug: string) => events.find((e) => e.slug === slug);

/** End of the day before the event (Tunis time, UTC+1), unless set explicitly. */
export const closesAt = (event: AcademyEvent): string => {
  if (event.registration?.closesAt) return event.registration.closesAt;
  const day = event.date.slice(0, 10);
  return `${day}T00:00:00+01:00`;
};

export const registrationOpen = (event: AcademyEvent, now = Date.now()) =>
  Boolean(event.registration) && !event.hidden && now < Date.parse(closesAt(event));

export const LEVEL_KEYS = ['L1', 'L2', 'L3', 'M1', 'M2', 'Y1', 'Y2', 'Y3', 'MS'] as const;
export type LevelKey = (typeof LEVEL_KEYS)[number];
export const STUDY_LEVELS: readonly LevelKey[] = ['L1', 'L2', 'L3', 'M1', 'M2'];

/** Choices offered for an event (in this order), "Other" is always added by the form. */
export const eventLevels = (e: AcademyEvent): readonly LevelKey[] => e.levels ?? STUDY_LEVELS;

const LEVEL_LABELS: Record<string, string> = {
  L1: '1re année licence',
  L2: '2e année licence',
  L3: '3e année licence',
  M1: '1re année master',
  M2: '2e année master',
  Y1: '1re année',
  Y2: '2e année',
  Y3: '3e année',
  MS: 'Étudiant·e en master',
};

/** Readable level for the admin area and exports ("Autre : …" values are kept as entered). */
export const levelLabel = (level: string) => LEVEL_LABELS[level] ?? level;
