import Link from 'next/link';
import { notFound } from 'next/navigation';
import manifest from '../../../data/manifest.json';
import { GATES } from '../../../lib/gates/gates';
import { getDictionary, isLocale } from '../../../lib/i18n/dictionary';

const COPY = {
  id: {
    title: 'Metode',
    whatIsOscar: 'Apa itu NASA OSCAR',
    oscarBody:
      'OSCAR v2.0 adalah arus permukaan laut harian resolusi 0,25° dari NASA/JPL/PODAAC dan ESR, 1993–sekarang. Diturunkan dari altimetri, angin, dan suhu permukaan laut melalui model dinamika yang disederhanakan — bukan pengukuran langsung, dan hanya mewakili 30 m teratas.',
    limitation: 'Keterbatasan resolusi',
    limitationBody:
      'Selat-selat sempit seperti Labani (45 km) dan Lombok (35 km) berada di bawah resolusi grid 0,25° (~27 km). Kajian produk reanalisis melaporkan produk beresolusi rendah tidak merepresentasikan struktur spasial secara akurat dan meremehkan aliran bersih khususnya di selat sempit ini.',
    gateSources: 'Sumber transpor tiap gerbang',
    citation: 'Kutipan dataset',
  },
  en: {
    title: 'Method',
    whatIsOscar: 'What NASA OSCAR is',
    oscarBody:
      'OSCAR v2.0 is 0.25° daily surface currents from NASA/JPL/PODAAC and ESR, 1993–present. Derived from altimetry, winds and sea surface temperature through a simplified dynamical model — not a direct measurement, and surface-only (top 30 m).',
    limitation: 'The resolution limitation',
    limitationBody:
      'Narrow straits such as Labani (45 km) and Lombok (35 km) sit below the 0.25° (~27 km) grid resolution. Assessments of reanalysis products report that lower-resolution products do not represent the spatial structure accurately and underestimate net flow specifically in these narrow straits.',
    gateSources: 'Per-gate transport sources',
    citation: 'Dataset citation',
  },
} as const;

export default function MetodePage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const dictionary = getDictionary(params.locale);
  const copy = COPY[params.locale];

  return (
    <main className="min-h-screen bg-abyssal text-shelf px-6 py-12 max-w-2xl mx-auto space-y-8">
      <Link href={`/${params.locale}/arus`} className="text-mooring font-mono text-14 hover:underline">
        ← {dictionary.nav.arus}
      </Link>

      <h1 className="text-36 font-display">{copy.title}</h1>

      <section>
        <h2 className="text-22 font-display">{copy.whatIsOscar}</h2>
        <p className="text-16 mt-2">{copy.oscarBody}</p>
      </section>

      <section>
        <h2 className="text-22 font-display">{copy.limitation}</h2>
        <p className="text-16 mt-2">{copy.limitationBody}</p>
      </section>

      <section>
        <h2 className="text-22 font-display">{copy.gateSources}</h2>
        <ul className="mt-2 space-y-2 font-mono text-14">
          {GATES.map((gate) => (
            <li key={gate.id}>
              <span className="text-shelf">{params.locale === 'id' ? gate.nameId : gate.nameEn}:</span>{' '}
              {gate.citation.authors} ({gate.citation.year}). {gate.citation.title}. {gate.citation.programme}.
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-22 font-display">{copy.citation}</h2>
        <p className="font-mono text-14 mt-2 text-mooring">
          {manifest.dataset.citation} DOI: {manifest.dataset.doi}. Version {manifest.dataset.version}.
        </p>
        {manifest.dataset.notes && (
          <p className="font-mono text-14 mt-2 text-shelf/70" role="note">
            {manifest.dataset.notes}
          </p>
        )}
      </section>
    </main>
  );
}
