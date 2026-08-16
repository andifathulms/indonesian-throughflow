import Link from 'next/link';
import { GATES } from '../../lib/gates/gates';
import type { Dictionary, Locale } from '../../lib/i18n/dictionary';

// Text equivalent of the map — always present, not a fallback.
// DESIGN.md §10: "what someone would paste into a message."
export function GateTable({ dictionary, locale }: { dictionary: Dictionary; locale: Locale }) {
  return (
    <table className="w-full text-14 font-mono tabular-nums text-shelf border-collapse">
      <caption className="text-left mb-2 font-body">{dictionary.table.caption}</caption>
      <thead>
        <tr className="border-b border-hairline border-contour text-left">
          <th className="py-2 pr-4">{locale === 'id' ? 'Gerbang' : 'Gate'}</th>
          <th className="py-2 pr-4">{dictionary.gate.width}</th>
          <th className="py-2 pr-4">{dictionary.gate.sillDepth}</th>
          <th className="py-2 pr-4">{dictionary.gate.transport}</th>
          <th className="py-2 pr-4">{dictionary.gate.citation}</th>
        </tr>
      </thead>
      <tbody>
        {GATES.map((gate) => (
          <tr key={gate.id} className="border-b border-hairline border-contour/50">
            <td className="py-2 pr-4">
              <Link href={`/${locale}/gerbang/${gate.id}`} className="text-mooring hover:underline">
                {locale === 'id' ? gate.nameId : gate.nameEn}
              </Link>
              {gate.underResolved && (
                <span className="ml-2 text-shelf/70" title={dictionary.gate.underResolved}>
                  ⚠ {dictionary.gate.underResolved}
                </span>
              )}
            </td>
            <td className="py-2 pr-4">{gate.widthKm} km</td>
            <td className="py-2 pr-4">{gate.sillDepthM} m</td>
            <td className="py-2 pr-4">{gate.transportSv} Sv</td>
            <td className="py-2 pr-4">
              {gate.citation.authors} ({gate.citation.year})
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
