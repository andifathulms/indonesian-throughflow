export type Locale = 'id' | 'en';

export const LOCALES: readonly Locale[] = ['id', 'en'];
export const DEFAULT_LOCALE: Locale = 'id';

export type Dictionary = {
  readonly siteName: string;
  readonly tagline: string;
  readonly nav: {
    readonly arus: string;
    readonly metode: string;
  };
  readonly legend: {
    readonly title: string;
    readonly derivation: string;
    readonly activeState: (month: string, enso: string) => string;
    readonly resolutionCaveat: string;
    readonly datasetVersion: (version: string, doi: string) => string;
  };
  readonly dial: {
    readonly label: string;
  };
  readonly enso: {
    readonly label: string;
    readonly elNino: string;
    readonly neutral: string;
    readonly laNina: string;
  };
  readonly gate: {
    readonly underResolved: string;
    readonly width: string;
    readonly sillDepth: string;
    readonly transport: string;
    readonly citation: string;
    readonly openSection: string;
  };
  readonly table: {
    readonly caption: string;
  };
  readonly reducedMotion: {
    readonly notice: string;
  };
};

export const dictionaries: Record<Locale, Dictionary> = {
  id: {
    siteName: 'Arus Lintas',
    tagline: 'Arus Lintas Indonesia — air yang mencari jalan melintasi kepulauan.',
    nav: { arus: 'Arus', metode: 'Metode' },
    legend: {
      title: 'Tentang peta ini',
      derivation:
        'Medan kecepatan diturunkan dari altimetri satelit, angin, dan suhu permukaan laut — bukan pengukuran langsung. Hanya lapisan permukaan (30 m teratas), resolusi 0,25°.',
      activeState: (month, enso) => `Menampilkan ${month}, kondisi ENSO: ${enso}.`,
      resolutionCaveat:
        'Selat sempit (Labani, Lombok) berada di bawah resolusi grid. Angka transpornya berasal dari data mooring, bukan dari grid ini.',
      datasetVersion: (version, doi) => `NASA OSCAR ${version} · DOI ${doi}`,
    },
    dial: { label: 'Bulan' },
    enso: { label: 'Fase ENSO', elNino: 'El Niño', neutral: 'Netral', laNina: 'La Niña' },
    gate: {
      underResolved: 'Di bawah resolusi grid',
      width: 'Lebar',
      sillDepth: 'Kedalaman ambang',
      transport: 'Transpor',
      citation: 'Sumber',
      openSection: 'Buka penampang',
    },
    table: { caption: 'Gerbang-gerbang arus: lebar, kedalaman ambang, transpor, dan sumbernya.' },
    reducedMotion: {
      notice: 'Gerak dikurangi: menampilkan medan alur statis, bukan animasi partikel.',
    },
  },
  en: {
    siteName: 'Arus Lintas',
    tagline: 'The Indonesian Throughflow — water finding its way through the archipelago.',
    nav: { arus: 'The flow', metode: 'Method' },
    legend: {
      title: 'About this map',
      derivation:
        'The velocity field is derived from satellite altimetry, winds and sea surface temperature — not a direct measurement. Surface layer only (top 30 m), 0.25° resolution.',
      activeState: (month, enso) => `Showing ${month}, ENSO state: ${enso}.`,
      resolutionCaveat:
        'Narrow straits (Labani, Lombok) sit below the grid resolution. Their transport figures come from mooring data, not this grid.',
      datasetVersion: (version, doi) => `NASA OSCAR ${version} · DOI ${doi}`,
    },
    dial: { label: 'Month' },
    enso: { label: 'ENSO phase', elNino: 'El Niño', neutral: 'Neutral', laNina: 'La Niña' },
    gate: {
      underResolved: 'Below grid resolution',
      width: 'Width',
      sillDepth: 'Sill depth',
      transport: 'Transport',
      citation: 'Citation',
      openSection: 'Open section',
    },
    table: { caption: 'The throughflow gates: width, sill depth, transport and citation.' },
    reducedMotion: {
      notice: 'Reduced motion: showing the static streamline field, not the particle animation.',
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
