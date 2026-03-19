// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Teilnehmerregistrierung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    gruppe?: string;
    email?: string;
    telefon?: string;
    studiengang?: string;
    vorname?: string;
    nachname?: string;
    semester?: number;
    gruppenzusammensetzung?: string;
    vorerfahrung?: string;
    praesenation?: string;
    link_zum_mvp?: string;
    zusatzdatei_1?: string;
    zusatzdatei_2?: string;
    anmerkungen2?: string;
    thema?: string;
    anmerkungen?: string;
    ich_bin_noch_aktiv?: LookupValue;
    abgegeben?: LookupValue;
    studienarbeit?: string;
    matrikelnummer?: string;
  };
}

export interface PitchPraesentation {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    pitch_datum?: string; // Format: YYYY-MM-DD oder ISO String
    pitch_dauer?: number;
    pitch_folien?: string;
    demo_material?: string;
    umsetzbarkeit_bewertung?: LookupValue;
    praesentation_bewertung?: LookupValue;
    feedback?: string;
    projekt_pitch?: string; // applookup -> URL zu 'Projektdefinition' Record
    innovation_bewertung?: LookupValue;
  };
}

export interface Teambildung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    teammitglieder?: string;
    kontakt_email?: string;
    teamname?: string;
    teamleiter?: string; // applookup -> URL zu 'Teilnehmerregistrierung' Record
  };
}

export interface Projektabgabe {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    projekt?: string; // applookup -> URL zu 'Projektdefinition' Record
    praesentation?: string;
    business_model_canvas_final?: string;
    abgabe_datum?: string; // Format: YYYY-MM-DD oder ISO String
    projektzusammenfassung?: string;
    lessons_learned?: string;
    projektdokumentation?: string;
    zusaetzliche_materialien?: string;
  };
}

export interface Projektregistrierung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    projekt_problembereich?: LookupValue;
    projekt_problem?: string;
    projekt_zielgruppe?: string;
    team_auswahl?: string; // applookup -> URL zu 'Teambildung' Record
    projekt_loesung?: string;
  };
}

export interface Projektdefinition {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    problembereich?: LookupValue;
    loesung_beschreibung?: string;
    zielgruppe?: string;
    preismodell?: string;
    business_model_canvas?: string;
    team?: string; // applookup -> URL zu 'Teambildung' Record
    problem_beschreibung?: string;
    marketingkonzept?: string;
  };
}

export interface Kurzregistrierung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
  };
}

export const APP_IDS = {
  TEILNEHMERREGISTRIERUNG: '68e6065143a3e95ca587980a',
  PITCH_PRAESENTATION: '68e60654ba9d1a3be579384d',
  TEAMBILDUNG: '68e60651f7bc341715e5884b',
  PROJEKTABGABE: '68e6065347f64882e75c3059',
  PROJEKTREGISTRIERUNG: '68e6065346bea2fa3f69ceba',
  PROJEKTDEFINITION: '68e60652c740ddf2dd5af822',
  KURZREGISTRIERUNG: '68e6064a502f4dfa2bd8e1b2',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  teilnehmerregistrierung: {
    ich_bin_noch_aktiv: [{ key: "ja", label: "ja" }, { key: "nein", label: "nein" }],
    abgegeben: [{ key: "unvollstaendig", label: "unvollständig" }, { key: "nein", label: "nein" }, { key: "ja", label: "ja" }],
  },
  pitch_praesentation: {
    umsetzbarkeit_bewertung: [{ key: "sehr_gut", label: "Sehr gut (1)" }, { key: "gut", label: "Gut (2)" }, { key: "befriedigend", label: "Befriedigend (3)" }, { key: "ausreichend", label: "Ausreichend (4)" }, { key: "mangelhaft", label: "Mangelhaft (5)" }],
    praesentation_bewertung: [{ key: "sehr_gut", label: "Sehr gut (1)" }, { key: "gut", label: "Gut (2)" }, { key: "befriedigend", label: "Befriedigend (3)" }, { key: "ausreichend", label: "Ausreichend (4)" }, { key: "mangelhaft", label: "Mangelhaft (5)" }],
    innovation_bewertung: [{ key: "befriedigend", label: "Befriedigend (3)" }, { key: "ausreichend", label: "Ausreichend (4)" }, { key: "sehr_gut", label: "Sehr gut (1)" }, { key: "gut", label: "Gut (2)" }, { key: "mangelhaft", label: "Mangelhaft (5)" }],
  },
  projektregistrierung: {
    projekt_problembereich: [{ key: "gesundheitswesen", label: "Gesundheitswesen" }, { key: "bildung", label: "Bildung" }, { key: "umwelt", label: "Umwelt und Nachhaltigkeit" }, { key: "mobilitaet", label: "Mobilität und Transport" }, { key: "digitalisierung", label: "Digitalisierung" }, { key: "soziale_probleme", label: "Soziale Probleme" }, { key: "wirtschaft", label: "Wirtschaft und Finanzen" }, { key: "energie", label: "Energie" }],
  },
  projektdefinition: {
    problembereich: [{ key: "gesundheitswesen", label: "Gesundheitswesen" }, { key: "bildung", label: "Bildung" }, { key: "umwelt", label: "Umwelt und Nachhaltigkeit" }, { key: "mobilitaet", label: "Mobilität und Transport" }, { key: "digitalisierung", label: "Digitalisierung" }, { key: "soziale_probleme", label: "Soziale Probleme" }, { key: "wirtschaft", label: "Wirtschaft und Finanzen" }, { key: "energie", label: "Energie" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'teilnehmerregistrierung': {
    'gruppe': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'studiengang': 'string/text',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'semester': 'number',
    'gruppenzusammensetzung': 'string/textarea',
    'vorerfahrung': 'string/textarea',
    'praesenation': 'file',
    'link_zum_mvp': 'string/url',
    'zusatzdatei_1': 'file',
    'zusatzdatei_2': 'file',
    'anmerkungen2': 'string/textarea',
    'thema': 'string/textarea',
    'anmerkungen': 'string/textarea',
    'ich_bin_noch_aktiv': 'lookup/radio',
    'abgegeben': 'lookup/radio',
    'studienarbeit': 'file',
    'matrikelnummer': 'string/text',
  },
  'pitch_praesentation': {
    'pitch_datum': 'date/datetimeminute',
    'pitch_dauer': 'number',
    'pitch_folien': 'file',
    'demo_material': 'file',
    'umsetzbarkeit_bewertung': 'lookup/select',
    'praesentation_bewertung': 'lookup/select',
    'feedback': 'string/textarea',
    'projekt_pitch': 'applookup/select',
    'innovation_bewertung': 'lookup/select',
  },
  'teambildung': {
    'teammitglieder': 'multipleapplookup/select',
    'kontakt_email': 'string/email',
    'teamname': 'string/text',
    'teamleiter': 'applookup/select',
  },
  'projektabgabe': {
    'projekt': 'applookup/select',
    'praesentation': 'file',
    'business_model_canvas_final': 'file',
    'abgabe_datum': 'date/date',
    'projektzusammenfassung': 'string/textarea',
    'lessons_learned': 'string/textarea',
    'projektdokumentation': 'file',
    'zusaetzliche_materialien': 'file',
  },
  'projektregistrierung': {
    'projekt_problembereich': 'lookup/select',
    'projekt_problem': 'string/textarea',
    'projekt_zielgruppe': 'string/textarea',
    'team_auswahl': 'applookup/select',
    'projekt_loesung': 'string/textarea',
  },
  'projektdefinition': {
    'problembereich': 'lookup/select',
    'loesung_beschreibung': 'string/textarea',
    'zielgruppe': 'string/textarea',
    'preismodell': 'string/textarea',
    'business_model_canvas': 'file',
    'team': 'applookup/select',
    'problem_beschreibung': 'string/textarea',
    'marketingkonzept': 'string/textarea',
  },
  'kurzregistrierung': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateTeilnehmerregistrierung = StripLookup<Teilnehmerregistrierung['fields']>;
export type CreatePitchPraesentation = StripLookup<PitchPraesentation['fields']>;
export type CreateTeambildung = StripLookup<Teambildung['fields']>;
export type CreateProjektabgabe = StripLookup<Projektabgabe['fields']>;
export type CreateProjektregistrierung = StripLookup<Projektregistrierung['fields']>;
export type CreateProjektdefinition = StripLookup<Projektdefinition['fields']>;
export type CreateKurzregistrierung = StripLookup<Kurzregistrierung['fields']>;