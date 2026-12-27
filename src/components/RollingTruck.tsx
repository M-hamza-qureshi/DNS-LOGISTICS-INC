import { animate, m, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { ROLL, Truck } from './journey/Truck';

/** The step deck pulls in from the left, stops, then creeps forward as the page scrolls. Wheels turn true to the distance. */
export function RollingTruck({ className = '', sizes }: { className?: string; sizes: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['end end', 'end start'] });
  const arrive = useMotionValue(reduced ? 0 : -100);
  const pct = useTransform(() => (reduced ? 0 : arrive.get() + scrollYProgress.get() * 14));
  const x = useTransform(pct, (v) => `${v}%`);
  useEffect(() => {
    if (reduced) return;
    const run = animate(arrive, 0, { duration: 2.4, delay: 0.2, ease: [0.12, 0.7, 0.2, 1] });
    return () => run.stop();
  }, [arrive, reduced]);
  useMotionValueEvent(pct, 'change', (v) => {
    ref.current?.querySelectorAll<HTMLElement>('[data-rim]').forEach((r) => { r.style.transform = `rotate(${(v / 100 / ROLL) * 360}deg)`; });
  });
  return <div ref={ref} className={className}><m.div style={{ x }}><Truck sizes={sizes} className="relative w-full" /></m.div></div>;
}
