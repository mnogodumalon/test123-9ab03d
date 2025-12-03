// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface SpielplatzVerwaltung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    strasse?: string;
    stadt?: string;
    standort?: string;
    spielplatz_name?: string;
    hausnummer?: string;
    postleitzahl?: string;
  };
}

export interface DefektMeldungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    spielplatz?: string; // applookup -> URL zu 'SpielplatzVerwaltung' Record
    defekt_typ?: 'schaukel_beschaedigt' | 'rutsche_defekt' | 'klettergeruest_kaputt' | 'sandkasten_beschaedigt' | 'wippe_defekt' | 'sitzbank_beschaedigt' | 'zaun_defekt' | 'sonstiger_defekt';
    schweregrad?: string;
    beschreibung?: string;
    melder_vorname?: string;
    melder_nachname?: string;
    melder_email?: string;
    melder_telefon?: string;
    meldedatum?: string; // Format: YYYY-MM-DD oder ISO String
    status?: 'neu' | 'bearbeitung' | 'reparatur_beauftragt' | 'repariert' | 'geschlossen';
    foto?: string;
    foto_zusatz_1?: string;
    foto_zusatz_2?: string;
  };
}

export interface DefektMelden {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    spielplatz_auswahl?: string; // applookup -> URL zu 'SpielplatzVerwaltung' Record
    defekt_art?: 'schaukel' | 'rutsche' | 'klettergeruest' | 'sandkasten' | 'wippe' | 'sitzbank' | 'zaun' | 'sonstiges';
    gefahr_einschaetzung?: string;
    defekt_beschreibung?: string;
    defekt_foto?: string;
    defekt_foto_zusatz_1?: string;
    defekt_foto_zusatz_2?: string;
    vorname?: string;
    nachname?: string;
    email?: string;
    telefon?: string;
  };
}

export const APP_IDS = {
  SPIELPLATZ_VERWALTUNG: '68b9b254ad798e3e00e67878',
  DEFEKT_MELDUNGEN: '68b9b25e67d8eb0bb6da4900',
  DEFEKT_MELDEN: '68b9b25e0c1267a99eabf877',
} as const;

// Helper Types for creating new records
export type CreateSpielplatzVerwaltung = SpielplatzVerwaltung['fields'];
export type CreateDefektMeldungen = DefektMeldungen['fields'];
export type CreateDefektMelden = DefektMelden['fields'];