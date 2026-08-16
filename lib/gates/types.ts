export type MooringProgramme = 'INSTANT' | 'MITF' | 'Lifamatola mooring array';

export type Citation = {
  readonly authors: string;
  readonly year: number;
  readonly title: string;
  readonly programme: MooringProgramme;
};

export type GateId = 'makassar' | 'labani' | 'lifamatola' | 'lombok' | 'ombai' | 'timor';

// Transport sign convention: negative = net flow from the Pacific side
// toward the Indian Ocean (the throughflow direction). Never computed from
// the OSCAR grid — every figure here is a mooring-programme citation.
export type Gate = {
  readonly id: GateId;
  readonly nameId: string;
  readonly nameEn: string;
  readonly lonDeg: number;
  readonly latDeg: number;
  readonly widthKm: number;
  readonly sillDepthM: number;
  readonly transportSv: number;
  readonly citation: Citation;
  readonly underResolved: boolean;
};
