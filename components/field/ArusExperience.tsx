'use client';

import { useEffect, useState } from 'react';
import { FieldCanvas } from './FieldCanvas';
import { fetchManifest } from './loadAssets';
import { MonthDial } from '../dial/MonthDial';
import { EnsoSwitch } from '../enso/EnsoSwitch';
import { Legend } from '../legend/Legend';
import { GateMarker } from '../gate/GateMarker';
import { GateTable } from '../table/GateTable';
import { GATES } from '../../lib/gates/gates';
import { getDictionary, type Locale } from '../../lib/i18n/dictionary';
import type { EnsoState, Manifest } from '../../lib/manifest';

const MONTH_LABELS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTH_LABELS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function ArusExperience({ locale }: { locale: Locale }) {
  const dictionary = getDictionary(locale);
  const [month, setMonth] = useState(1);
  const [enso, setEnso] = useState<EnsoState>('neutral');
  const [manifest, setManifest] = useState<Manifest | null>(null);

  useEffect(() => {
    fetchManifest(process.env.NEXT_PUBLIC_BASE_PATH ?? '')
      .then(setManifest)
      .catch(() => setManifest(null));
  }, []);

  const monthLabels = locale === 'id' ? MONTH_LABELS_ID : MONTH_LABELS_EN;
  const monthLabel = monthLabels[month - 1] ?? '';
  const ensoLabel =
    enso === 'el-nino' ? dictionary.enso.elNino : enso === 'la-nina' ? dictionary.enso.laNina : dictionary.enso.neutral;

  return (
    <div className="relative w-full min-h-screen bg-abyssal">
      <div className="fixed inset-0">
        <FieldCanvas month={month} enso={enso} />
        {manifest && (
          <div className="absolute inset-0">
            {GATES.map((gate) => (
              <GateMarker
                key={gate.id}
                gate={gate}
                bounds={manifest.grid}
                locale={locale}
                openLabel={dictionary.gate.openSection}
              />
            ))}
          </div>
        )}
      </div>

      <header className="relative z-10 max-w-md px-6 py-8">
        <h1 className="text-28 font-display text-shelf">{dictionary.siteName}</h1>
        <p className="text-16 font-body text-shelf/90 mt-2">{dictionary.tagline}</p>
      </header>

      <section className="relative z-10 max-w-md px-6 pb-8">
        <Legend
          dictionary={dictionary}
          monthLabel={monthLabel}
          ensoLabel={ensoLabel}
          datasetVersion={manifest?.dataset.version ?? '…'}
          doi={manifest?.dataset.doi ?? '…'}
        />
      </section>

      <div className="fixed right-8 bottom-8 z-10 flex items-end gap-6">
        <MonthDial month={month} onChange={setMonth} label={dictionary.dial.label} locale={locale} />
        <EnsoSwitch value={enso} onChange={setEnso} label={dictionary.enso.label} labels={dictionary.enso} />
      </div>

      <section className="relative z-10 max-w-3xl px-6 py-12 bg-abyssal/95">
        <GateTable dictionary={dictionary} locale={locale} />
      </section>
    </div>
  );
}
