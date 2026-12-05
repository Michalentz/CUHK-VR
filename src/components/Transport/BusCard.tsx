import { CONFIG } from '../../config';
import { LINES } from '../../data/transport/routes';
import { STOPS } from '../../data/transport/stops';
import { useCampusNow } from '../../hooks/useCampusNow';
import { useT } from '../../i18n/strings';
import { isDemoTime } from '../../services/appClock';
import { busesAt, hasPublishedTimes, TEMPLATES, towardsOf } from '../../services/busSimulation';
import { campusClock, formatHM } from '../../services/campusTime';
import { useAppStore } from '../../state/useAppStore';
import type { LineId, StopId } from '../../types/transport';
import { LineBadge } from './badges';
import { busTracker } from './busTracker';

const UPCOMING = 4;

/** Details of the selected simulated bus: where it is going, its next stops, and what is estimated. */
export function BusCard() {
  const t = useT();
  const lang = useAppStore((s) => s.language);
  const id = useAppStore((s) => s.selectedBusId);
  const following = useAppStore((s) => s.followBus);
  const panelOpen = useAppStore((s) => s.panelOpen);
  const now = useCampusNow(1000);
  if (!id) return null;

  const bus = busesAt(now).find((b) => b.vehicleId === id);
  const s = useAppStore.getState();
  const name = (stop: StopId) => (lang === 'zh' ? STOPS[stop].nameZh : STOPS[stop].nameEn);
  const hm = (epoch: number) => formatHM(Math.floor(campusClock(epoch).minutes));

  const shell = (children: React.ReactNode) => (
    <section
      aria-live="polite"
      data-hud="card"
      className={`glass absolute inset-x-3 z-40 max-h-[44dvh] overflow-y-auto overscroll-contain rounded-3xl p-4 shadow-2xl sm:inset-x-auto sm:right-4 sm:w-[360px] md:max-h-[calc(100dvh-8rem)]
                  ${panelOpen
                    ? 'bottom-[calc(min(52dvh,30rem)+0.75rem)] md:bottom-4'
                    : 'bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.5rem)] sm:bottom-[max(1rem,env(safe-area-inset-bottom))]'}`}
    >
      {children}
    </section>
  );
  const close = (
    <button type="button" onClick={() => s.selectBus(null)} className="-mr-1 -mt-1 rounded-xl p-2 text-ink-soft hover:bg-black/5 hover:text-ink" aria-label={t.close}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18" /></svg>
    </button>
  );

  if (!bus) {
    return shell(
      <div className="flex items-start gap-3">
        <p className="flex-1 text-sm text-ink">{t.busFinished}</p>
        {close}
      </div>,
    );
  }

  const line = LINES[bus.lineId as LineId];
  const tpl = TEMPLATES[bus.lineId];
  const dep = bus.departure;
  const timed = hasPublishedTimes(bus.lineId);
  const etaMin = (callIndex: number) => Math.max(0, Math.round((dep.epochMs + tpl.calls[callIndex].arrive * 1000 - now) / 60000));
  const first = name(tpl.calls[0].stopId);

  let status: string;
  if (bus.mode === 'waiting') status = t.waitingAt(first) + (timed ? ` · ${t.leavesAt(hm(dep.epochMs))}` : '');
  else if (bus.mode === 'at-stop') status = t.atStop(name(tpl.calls[bus.callIndex].stopId));
  else if (bus.mode === 'returning') status = t.turningRound(first);
  else status = t.nextStop(name(tpl.calls[bus.callIndex].stopId)) + (timed ? ` · ${t.inMinutes(etaMin(bus.callIndex))}` : '');

  const from = bus.mode === 'waiting' ? 1 : bus.mode === 'at-stop' ? bus.callIndex + 1 : bus.callIndex;
  // a turn-round calls at two platforms of one stop in a row: list the stop once
  const upcoming = bus.callIndex < 0
    ? []
    : tpl.calls
      .map((c, i) => ({ c, i }))
      .filter(({ c, i }) => i >= from && !(i > 0 && tpl.calls[i - 1].stopId === c.stopId && (i - 1 >= from || i - 1 === bus.callIndex)))
      .slice(0, UPCOMING);
  const every = (CONFIG.simulation.illustrativeHeadwayMin as Partial<Record<LineId, number>>)[bus.lineId];

  const follow = () => {
    if (following) {
      s.setFollowBus(false);
      return;
    }
    const p = busTracker.poses.get(bus.vehicleId);
    if (p) s.requestFlyTo([p.x, p.y, p.z], 180);
    s.setFollowBus(true);
  };

  return shell(
    <>
      <div className="flex items-start gap-3">
        <span className="mt-0.5"><LineBadge line={line} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold leading-snug text-ink">{t.towards(name(towardsOf(tpl, bus.callIndex)))}</h2>
          <p className="text-sm text-ink-soft">{lang === 'zh' ? line.nameZh : line.nameEn}</p>
          <p className="mt-1 text-xs text-ink-soft">
            {t.simulatedBus} · {t.simulationId} <span className="font-mono font-semibold text-ink">{bus.vehicleId}</span> ({t.notFleetNumber})
          </p>
        </div>
        {close}
      </div>

      <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-sm font-medium text-ink ring-1 ring-black/5">{status}</p>
      {timed && bus.mode !== 'waiting' && <p className="mt-1.5 text-xs text-ink-soft">{t.leftAt(first, hm(dep.epochMs))}</p>}
      {dep.illustrative && every && (
        <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[12px] leading-snug text-amber-950 ring-1 ring-amber-100">{t.illustrativeTrip(every)}</p>
      )}

      {upcoming.length > 0 && (
        <>
          <h3 className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-ink-soft">{t.comingUp}</h3>
          <ol className="relative ml-2 mt-1 border-l-2 pl-3" style={{ borderColor: line.colour, borderStyle: line.dashed ? 'dashed' : 'solid' }}>
            {upcoming.map(({ c, i }) => (
              <li key={c.platform.id} className="relative flex items-baseline gap-2 py-0.5 text-[13px]">
                <span className="absolute -left-[1.08rem] top-[0.55rem] size-2 rounded-full bg-white" style={{ boxShadow: `0 0 0 2px ${line.colour}` }} />
                <span className="min-w-0 flex-1 text-ink">
                  {name(c.stopId)}
                  {c.platform.nameEn && <span className="text-ink-soft"> · {lang === 'zh' ? c.platform.nameZh : c.platform.nameEn}</span>}
                  {c.disputed && <span className="ml-1.5 rounded-full px-1.5 py-px text-[10px] font-semibold tone-warn">{t.sourcesDisagree}</span>}
                </span>
                {timed && (
                  <span className="flex-none tabular-nums text-ink-soft">
                    ~{hm(dep.epochMs + tpl.calls[i].arrive * 1000)} <span className="text-[10px]">{t.estimated}</span>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </>
      )}

      <p className="mt-3 text-[11px] leading-snug text-ink-soft">{t.simulationNotice}</p>
      {isDemoTime && <p className="mt-1 text-[11px] font-semibold leading-snug text-amber-900">{t.demoTime}</p>}
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={follow} aria-pressed={following} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-110">
          {following ? t.stopFollowing : t.follow}
        </button>
      </div>
    </>,
  );
}
