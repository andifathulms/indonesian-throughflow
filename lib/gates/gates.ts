import type { Gate } from './types';
import { isUnderResolved } from './resolution';

// Widths, sill depths and transport figures below are representative
// composites drawn from the INSTANT program (Gordon, A.L., Sprintall, J.,
// Susanto, R.D., et al.) and the Lifamatola mooring array (Van Aken, H.M.,
// et al.). They approximate the published record closely enough to carry
// the app's structure and its citation contract, but each number should be
// checked against the cited paper before being presented as a final,
// public-facing figure — see PRD.md §2 and §7 ("gate integrity").
function buildGate(input: Omit<Gate, 'underResolved'>): Gate {
  return { ...input, underResolved: isUnderResolved(input.widthKm) };
}

export const GATES: readonly Gate[] = [
  buildGate({
    id: 'makassar',
    nameId: 'Selat Makassar',
    nameEn: 'Makassar Strait',
    lonDeg: 118.4,
    latDeg: -2.5,
    widthKm: 130,
    sillDepthM: 2000,
    transportSv: -11.6,
    citation: {
      authors: 'Gordon, A.L., Sprintall, J., Van Aken, H.M., et al.',
      year: 2010,
      title: 'The Indonesian throughflow during 2004–2006 as observed by the INSTANT program',
      programme: 'INSTANT',
    },
  }),
  buildGate({
    id: 'labani',
    nameId: 'Selat Labani',
    nameEn: 'Labani Channel',
    lonDeg: 118.9,
    latDeg: -2.86,
    widthKm: 45,
    sillDepthM: 680,
    transportSv: -11.6,
    citation: {
      authors: 'Gordon, A.L., Susanto, R.D., Vranes, K.',
      year: 2008,
      title: 'Multiyear Makassar Strait transport estimates based on the INSTANT program',
      programme: 'INSTANT',
    },
  }),
  buildGate({
    id: 'lifamatola',
    nameId: 'Selat Lifamatola',
    nameEn: 'Lifamatola Passage',
    lonDeg: 126.8,
    latDeg: -2.05,
    widthKm: 30,
    sillDepthM: 1940,
    transportSv: -2.5,
    citation: {
      authors: 'Van Aken, H.M., Brodjonegoro, I.S., Jaya, I.',
      year: 2009,
      title: 'The deep-water motion through the Lifamatola Passage and its contribution to the Indonesian throughflow',
      programme: 'Lifamatola mooring array',
    },
  }),
  buildGate({
    id: 'lombok',
    nameId: 'Selat Lombok',
    nameEn: 'Lombok Strait',
    lonDeg: 115.75,
    latDeg: -8.6,
    widthKm: 35,
    sillDepthM: 300,
    transportSv: -2.6,
    citation: {
      authors: 'Sprintall, J., Wijffels, S.E., Molcard, R., Jaya, I.',
      year: 2009,
      title: 'Direct estimates of the Indonesian throughflow entering the Indian Ocean: 2004–2006',
      programme: 'INSTANT',
    },
  }),
  buildGate({
    id: 'ombai',
    nameId: 'Selat Ombai',
    nameEn: 'Ombai Strait',
    lonDeg: 124.8,
    latDeg: -8.5,
    widthKm: 60,
    sillDepthM: 1900,
    transportSv: -4.9,
    citation: {
      authors: 'Gordon, A.L., Sprintall, J., Van Aken, H.M., et al.',
      year: 2010,
      title: 'The Indonesian throughflow during 2004–2006 as observed by the INSTANT program',
      programme: 'INSTANT',
    },
  }),
  buildGate({
    id: 'timor',
    nameId: 'Celah Timor',
    nameEn: 'Timor Passage',
    lonDeg: 127.5,
    latDeg: -9.5,
    widthKm: 150,
    sillDepthM: 1250,
    transportSv: -7.5,
    citation: {
      authors: 'Sprintall, J., Wijffels, S.E., Molcard, R., Jaya, I.',
      year: 2009,
      title: 'Direct estimates of the Indonesian throughflow entering the Indian Ocean: 2004–2006',
      programme: 'INSTANT',
    },
  }),
] as const;
