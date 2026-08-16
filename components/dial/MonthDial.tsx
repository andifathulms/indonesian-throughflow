'use client';

const MONTH_LABELS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTH_LABELS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Twelve ticks, cyclical — a slider would place December and January at
// opposite extremes, which misrepresents the monsoon cycle. DESIGN.md §7.
export function MonthDial({
  month,
  onChange,
  label,
  locale,
}: {
  month: number;
  onChange: (month: number) => void;
  label: string;
  locale: 'id' | 'en';
}) {
  const labels = locale === 'id' ? MONTH_LABELS_ID : MONTH_LABELS_EN;
  const radius = 40;
  const center = 48;

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      onChange(((month - 1 + 1) % 12) + 1);
      event.preventDefault();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      onChange(((month - 1 + 11) % 12) + 1);
      event.preventDefault();
    }
  }

  return (
    <div className="flex flex-col items-center gap-2" role="group" aria-label={label}>
      <svg
        width={96}
        height={96}
        viewBox="0 0 96 96"
        tabIndex={0}
        role="slider"
        aria-valuemin={1}
        aria-valuemax={12}
        aria-valuenow={month}
        aria-valuetext={labels[month - 1]}
        aria-label={label}
        onKeyDown={onKeyDown}
        className="cursor-pointer"
      >
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#2E4A56" strokeWidth={1} />
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i / 12) * 2 * Math.PI - Math.PI / 2;
          const tickMonth = i + 1;
          const x = center + Math.cos(angle) * radius;
          const y = center + Math.sin(angle) * radius;
          const active = tickMonth === month;
          return (
            <g key={tickMonth} onClick={() => onChange(tickMonth)}>
              <circle cx={x} cy={y} r={active ? 4 : 2.5} fill={active ? '#E8B44A' : '#2A6270'} />
            </g>
          );
        })}
        <text x={center} y={center} textAnchor="middle" dominantBaseline="middle" fill="#2A6270" fontSize={14} className="font-mono tabular-nums">
          {labels[month - 1]}
        </text>
      </svg>
    </div>
  );
}
