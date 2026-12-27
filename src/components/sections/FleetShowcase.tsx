import { m, useReducedMotion } from 'framer-motion';
import { useRef, useState, type KeyboardEvent } from 'react';
import { quoteLink } from '@/data/company';
import { fleet } from '@/data/content';
import { heavyEase } from '@/utils/motion';
import { Cta, TextLink } from '../Cta';
import { Cutout, type CutoutName } from '../Cutout';

/** What stands behind each truck, and how wide the truck is drawn. */
const stage: Record<string, { word: string; size: string; tab: string }> = {
  'step-deck-53': { word: '53 FT', size: 'w-[112%] -mx-[6%] lg:mx-auto lg:w-[min(74vw,106svh)]', tab: '53 FT step deck' },
  hotshot: { word: '50 FT', size: 'w-[112%] -mx-[6%] lg:mx-auto lg:w-[min(74vw,128svh)]', tab: '50 FT hotshot' },
  'power-only': { word: 'Power', size: 'w-[88%] mx-auto lg:w-[min(48vw,72svh)]', tab: 'Power only' },
};

/** One stage, three trucks. Tabs follow the ARIA pattern: arrow keys move, all panels stay in the page. */
export function FleetShowcase() {
  const [at, setAt] = useState(0);
  const reduced = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const start = useRef<number | null>(null);
  const go = (i: number, focus = false) => { const n = (i + fleet.length) % fleet.length; setAt(n); if (focus) tabs.current[n]?.focus(); };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); go(at + step, true); }
  };
  const unit = fleet[at];
  return (
    <section aria-label="Fleet showcase" className="studio-floor relative overflow-hidden pt-18 lg:flex lg:min-h-svh lg:flex-col lg:pt-22">
      <div className="shell relative z-10 pt-9 lg:pt-[5svh]">
        <h1 className="display text-[clamp(2.1rem,9.4vw,3.6rem)] lg:text-[min(3.5vw,6.6svh)]">The equipment <span className="max-lg:block">behind the move.</span></h1>
      </div>
      <div className="relative mt-6 h-[74vw] touch-pan-y sm:h-[56vw] lg:mt-0 lg:h-auto lg:min-h-[50svh] lg:flex-1"
        onPointerDown={(e) => { start.current = e.clientX; }}
        onPointerUp={(e) => { const d = e.clientX - (start.current ?? e.clientX); start.current = null; if (Math.abs(d) > 45) go(at + (d < 0 ? 1 : -1)); }}>
        {fleet.map((u, i) => {
          const on = i === at;
          return (
            <div key={u.id} id={`show-${u.id}`} role="tabpanel" aria-labelledby={`tab-${u.id}`} aria-hidden={!on} className="pointer-events-none absolute inset-0">
              <m.span aria-hidden className="industrial absolute inset-x-0 top-0 text-center text-[min(37vw,16rem)] whitespace-nowrap !text-orange lg:top-[1svh] lg:text-[min(29vw,50svh)]" initial={false}
                animate={{ opacity: on ? 1 : 0, y: on || reduced ? '0%' : '14%' }} transition={{ duration: on ? 0.8 : 0.25, delay: on ? 0.08 : 0, ease: heavyEase }}>{stage[u.id].word}</m.span>
              <m.div className="absolute inset-x-0 bottom-[2%]" initial={false}
                animate={{ opacity: on ? 1 : 0, x: on || reduced ? '0%' : i > at ? '32%' : '-32%' }} transition={{ x: { duration: 1, ease: heavyEase }, opacity: { duration: on ? 0.45 : 0.25 } }}>
                <Cutout name={u.image as CutoutName} priority={i === 0} sizes="(min-width: 1024px) 80vw, 112vw" className={`block !max-w-none ${stage[u.id].size}`} />
              </m.div>
            </div>
          );
        })}
      </div>
      <div className="relative z-10 flex flex-col border-t-2 border-ink bg-white">
        <div className="shell grid gap-x-12 gap-y-5 py-6 lg:grid-cols-[1fr_auto] lg:items-center lg:py-[2.6svh]">
          <dl className="grid grid-cols-[1fr_1.25fr_1fr] lg:flex" aria-live="polite">
            {unit.specs.map(([k, v], i) => (
              <m.div key={unit.id + k} className="border-l border-line pl-3 first:border-l-0 first:pl-0 lg:px-10" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.06, ease: heavyEase }}>
                <dt className="text-sm text-mute">{k}</dt><dd className="industrial mt-1.5 text-[clamp(1.1rem,5vw,1.5rem)] !leading-tight lg:text-[min(2.1vw,3.8svh)] lg:whitespace-nowrap">{v}</dd>
              </m.div>
            ))}
          </dl>
          <div className="flex flex-col gap-x-8 gap-y-2 sm:flex-row sm:items-center"><TextLink to={`#${unit.id}`}>Full specifications</TextLink><Cta to={quoteLink(unit.equipment)} className="max-sm:w-full">Quote this equipment</Cta></div>
        </div>
        <div role="tablist" aria-label="Choose equipment" onKeyDown={onKey} className="grid grid-cols-3 border-line max-lg:order-first max-lg:border-b lg:border-t">
          {fleet.map((u, i) => (
            <button key={u.id} ref={(el) => { tabs.current[i] = el; }} id={`tab-${u.id}`} type="button" role="tab" aria-selected={i === at} aria-controls={`show-${u.id}`} tabIndex={i === at ? 0 : -1} onClick={() => go(i)}
              className="group relative min-h-16 border-r border-line px-2 font-head text-[0.92rem] leading-tight font-semibold text-graphite transition-colors duration-300 last:border-r-0 hover:bg-soft hover:text-ink aria-selected:text-ink sm:text-lg lg:min-h-20">
              <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-orange transition-transform duration-500 ease-out-heavy group-aria-selected:scale-y-100" /><span className="relative">{stage[u.id].tab}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
