import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { heavyEase } from '@/utils/motion';

const KEY = 'dns-intro-seen';
const seen = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return true; } };

/** Short branded intro, once per browser session. Skipped for reduced motion. */
export function Loader() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(() => !seen());
  useEffect(() => {
    if (!open) return;
    try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ }
    const t = setTimeout(() => setOpen(false), 950);
    return () => clearTimeout(t);
  }, [open]);
  return (
    <AnimatePresence>
      {open && !reduced && (
        <m.div aria-hidden data-loader className="pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-white"
          exit={{ clipPath: 'inset(0% 0% 0% 100%)' }} initial={{ clipPath: 'inset(0% 0% 0% 0%)' }} transition={{ duration: 0.7, ease: heavyEase }}>
          <p className="display overflow-hidden text-[clamp(1.6rem,5vw,4rem)]">
            <m.span className="block" initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 0.6, ease: heavyEase }}>DNS Logistics Inc</m.span>
          </p>
          <span className="absolute inset-x-0 top-[58%] h-0.5 bg-warm"><m.span className="block h-full origin-left bg-orange" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.95, ease: 'easeInOut' }} /></span>
        </m.div>
      )}
    </AnimatePresence>
  );
}
