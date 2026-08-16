import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GATES } from '../../../../lib/gates/gates';
import { getDictionary, isLocale, LOCALES } from '../../../../lib/i18n/dictionary';
import { GateFlag } from '../../../../components/gate/GateFlag';
import { SectionView } from '../../../../components/section/SectionView';

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => GATES.map((gate) => ({ locale, slug: gate.id })));
}

export default function GatePage({ params }: { params: { locale: string; slug: string } }) {
  if (!isLocale(params.locale)) notFound();
  const gate = GATES.find((g) => g.id === params.slug);
  if (!gate) notFound();

  const dictionary = getDictionary(params.locale);
  const name = params.locale === 'id' ? gate.nameId : gate.nameEn;

  return (
    <main className="min-h-screen bg-abyssal text-shelf px-6 py-12 max-w-2xl mx-auto">
      <Link href={`/${params.locale}/arus`} className="text-mooring font-mono text-14 hover:underline">
        ← {dictionary.nav.arus}
      </Link>

      <h1 className="text-36 font-display mt-4">{name}</h1>

      {gate.underResolved && (
        <div className="mt-3">
          <GateFlag label={dictionary.gate.underResolved} />
        </div>
      )}

      <div className="mt-8">
        <SectionView gate={gate} />
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-4 font-mono text-16 tabular-nums">
        <div>
          <dt className="text-14 text-shelf/70">{dictionary.gate.width}</dt>
          <dd>{gate.widthKm} km</dd>
        </div>
        <div>
          <dt className="text-14 text-shelf/70">{dictionary.gate.sillDepth}</dt>
          <dd>{gate.sillDepthM} m</dd>
        </div>
        <div>
          <dt className="text-14 text-shelf/70">{dictionary.gate.transport}</dt>
          <dd className="text-mooring">{gate.transportSv} Sv</dd>
        </div>
        <div>
          <dt className="text-14 text-shelf/70">{dictionary.gate.citation}</dt>
          <dd className="text-14">
            {gate.citation.authors} ({gate.citation.year}). {gate.citation.title}. {gate.citation.programme}.
          </dd>
        </div>
      </dl>
    </main>
  );
}
