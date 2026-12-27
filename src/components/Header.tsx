import { AnimatePresence, m, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowRight, ChevronDown, Phone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { company, nav, quoteLink } from '@/data/company';
import { fleet } from '@/data/content';
import { heavyEase } from '@/utils/motion';
import { ctaClass } from './Cta';
import { Cutout, type CutoutName } from './Cutout';
import { Logo } from './Logo';

/** Desktop: the three trucks, one click from anywhere. */
function FleetPanel({ onLeave }: { onLeave: () => void }) {
  return (
    <m.div id="fleet-panel" className="absolute inset-x-0 top-full border-b border-line bg-white shadow-[0_40px_60px_-40px_rgb(23_23_23/.4)]"
      initial={{ clipPath: 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: 'inset(0% 0% -40% 0%)' }} exit={{ clipPath: 'inset(0% 0% 100% 0%)' }} transition={{ duration: 0.45, ease: heavyEase }}>
      <ul className="grid grid-cols-3">
        {fleet.map((u, i) => (
          <li key={u.id} className="border-r border-line last:border-r-0">
            <Link to={`/fleet#${u.id}`} onClick={onLeave} className="group flex h-full flex-col px-[2.6vw] pt-8 pb-7 transition-colors duration-300 hover:bg-orange">
              <m.span className="flex h-[min(11vw,11rem)] items-end" initial={{ opacity: 0, x: -36 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.08 + i * 0.07, ease: heavyEase }}>
                <Cutout name={u.image as CutoutName} decorative sizes="26vw" className="!h-full object-contain object-bottom transition-transform duration-700 ease-out-heavy group-hover:scale-105" />
              </m.span>
              <span className="mt-6 flex items-center justify-between gap-4 font-head text-lg font-semibold text-ink">{u.name}<ArrowRight aria-hidden className="size-5 transition-transform duration-500 ease-out-heavy group-hover:translate-x-1.5" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </m.div>
  );
}

export function Header() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(false);
  const { pathname, hash, search } = useLocation();
  const toggle = useRef<HTMLButtonElement>(null);
  const chevron = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useMotionValueEvent(scrollY, 'change', (y) => setSolid(y > 24));
  useEffect(() => { setOpen(false); setPanel(false); }, [pathname, hash, search]);
  useEffect(() => () => clearTimeout(timer.current), []);
  /** Small delays so the panel neither flashes open in passing nor snaps shut on a diagonal mouse move. */
  const hover = (next: boolean) => { clearTimeout(timer.current); timer.current = setTimeout(() => setPanel(next), next ? 90 : 180); };

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setPanel(false); chevron.current?.focus(); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [panel]);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = 'hidden';
    const wide = matchMedia('(min-width: 1024px)');
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { close(); toggle.current?.focus(); }
      if (e.key !== 'Tab') return;
      const items = [toggle.current!, ...menu.current!.querySelectorAll<HTMLElement>('a')];
      const at = items.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    };
    addEventListener('keydown', onKey);
    wide.addEventListener('change', close);
    return () => {
      document.documentElement.style.overflow = '';
      removeEventListener('keydown', onKey);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  const bar = 'absolute left-0 h-[3px] w-7 bg-ink transition-transform duration-500 ease-out-heavy';
  return (
    <>
      <m.header initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }}
        onPointerLeave={(e) => e.pointerType === 'mouse' && hover(false)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPanel(false); }}
        className={`fixed inset-x-0 top-0 z-50 bg-white transition-shadow duration-500 ${solid && !open ? 'shadow-[0_1px_0_var(--color-line),0_14px_34px_-22px_rgb(23_23_23/.4)]' : 'shadow-[0_1px_0_var(--color-line)]'}`}>
        <div className={`flex items-stretch transition-[height] duration-500 ease-out-heavy ${solid ? 'h-18 lg:h-19' : 'h-18 lg:h-22'}`}>
          <Link to="/" aria-label="DNS Logistics Inc, home" className="flex items-center pl-[max(clamp(1.25rem,4.5vw,5rem),calc((100vw-116rem)/2+5rem))] lg:pr-7 xl:pr-12"><Logo /></Link>
          <nav aria-label="Main" className="hidden items-stretch gap-4 lg:flex xl:gap-7 2xl:gap-9">
            {nav.map(({ to, label }) => (
              <span key={to} className="flex items-stretch" onPointerEnter={(e) => e.pointerType === 'mouse' && hover(to === '/fleet')}>
                <NavLink to={to} end={to === '/'} className="group relative flex items-center font-head text-[1rem] font-medium whitespace-nowrap text-graphite transition-colors hover:text-ink aria-[current=page]:text-ink">
                  {label}
                  <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-orange transition-transform duration-500 ease-out-heavy group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
                </NavLink>
                {to === '/fleet' && (
                  <button ref={chevron} type="button" onClick={() => { clearTimeout(timer.current); setPanel(!panel); }} aria-expanded={panel} aria-controls="fleet-panel" aria-label="Show the fleet" className="-mr-1 grid w-7 place-items-center text-graphite hover:text-ink">
                    <ChevronDown aria-hidden className={`size-4 transition-transform duration-300 ${panel ? 'rotate-180 text-burnt' : ''}`} />
                  </button>
                )}
              </span>
            ))}
          </nav>
          <a href={company.phoneHref} className="ml-auto hidden items-center gap-2.5 px-6 font-head text-[1.05rem] font-semibold whitespace-nowrap text-ink tabular-nums transition-colors hover:text-burnt-text xl:flex">
            <Phone aria-hidden className="size-4.5 text-orange" />{company.phone}
          </a>
          <Link to={quoteLink()} className={`${ctaClass('solid')} !hidden !w-auto !px-6 max-xl:ml-auto lg:!inline-flex xl:!px-10`}>Request a Quote<ArrowRight aria-hidden className="size-4.5 transition-transform duration-500 ease-out-heavy group-hover/cta:translate-x-1" /></Link>
          <a href={company.phoneHref} aria-label={`Call ${company.phone}`} className="ml-auto grid w-14 place-items-center text-ink lg:hidden"><Phone aria-hidden className="size-5.5" /></a>
          <button ref={toggle} type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}
            className={`grid w-18 place-items-center transition-colors duration-300 lg:hidden ${open ? 'bg-orange' : 'bg-warm'}`}>
            <span aria-hidden className="relative block h-4 w-7">
              <span className={`${bar} top-0 ${open ? 'translate-y-[6.5px] rotate-45' : ''}`} />
              <span className={`${bar} bottom-0 origin-center ${open ? '-translate-y-[6.5px] -rotate-45' : 'scale-x-[.65] -translate-x-[17.5%]'}`} />
            </span>
          </button>
        </div>
        <AnimatePresence>{panel && <FleetPanel onLeave={() => setPanel(false)} />}</AnimatePresence>
      </m.header>
      <AnimatePresence>
        {open && (
          <m.div ref={menu} id="mobile-menu" className="fixed inset-0 z-40 flex flex-col overflow-x-hidden overflow-y-auto bg-white pt-18 lg:hidden"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ clipPath: 'inset(0% 0% 100% 0%)' }} transition={{ duration: 0.55, ease: heavyEase }}>
            <nav aria-label="Mobile" className="shell py-6">
              {nav.map(({ to, label }, i) => (
                <span key={to} className="block overflow-hidden">
                  <m.span className="block" initial={{ y: '100%' }} animate={{ y: '0%' }} transition={{ delay: 0.12 + i * 0.05, duration: 0.6, ease: heavyEase }}>
                    <NavLink to={to} end={to === '/'} onClick={() => setOpen(false)} className="industrial flex items-center gap-4 py-[0.13em] text-[clamp(2.6rem,min(13.5vw,7.2svh),5.5rem)] !leading-[1.02] aria-[current=page]:text-burnt">{label}</NavLink>
                  </m.span>
                </span>
              ))}
            </nav>
            <div className="relative mt-auto overflow-hidden bg-orange pb-[env(safe-area-inset-bottom)]">
              <m.div initial={{ x: '-70%' }} animate={{ x: '0%' }} transition={{ duration: 1.1, delay: 0.25, ease: heavyEase }} className="shell pt-6"><Cutout name="fleet-hotshot" decorative priority sizes="92vw" /></m.div>
              <div className="shell grid grid-cols-2 gap-3 pt-5 pb-6">
                <Link to={quoteLink()} onClick={() => setOpen(false)} className={`${ctaClass('ink')} !px-3`}>Request a Quote</Link>
                <a href={company.phoneHref} className={`${ctaClass('outline')} !gap-2 !px-3`}><Phone aria-hidden className="size-4.5" />Call us</a>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
