import { STATUS_LABEL } from '../../data/transport/sourceMetadata';
import type { DataStatus, LineDef } from '../../types/transport';
import type { Language } from '../../state/useAppStore';

export function LineBadge({ line }: { line: LineDef }) {
  return (
    <span
      className={`line-badge ${line.dashed ? 'line-badge-dashed' : ''}`}
      style={{ backgroundColor: line.colour, color: line.id === 'L1A' ? '#1f2535' : undefined }}
      aria-hidden
    >
      {line.short}
    </span>
  );
}

export function StatusChips({ statuses, lang }: { statuses: DataStatus[]; lang: Language }) {
  return (
    <>
      {statuses.map((s) => (
        <span key={s} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tone-${STATUS_LABEL[s].tone}`}>
          {STATUS_LABEL[s][lang]}
        </span>
      ))}
    </>
  );
}
