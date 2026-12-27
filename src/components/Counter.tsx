import { animate, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

/** Counts up to a real specification value the first time it scrolls into view. */
export function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!visible || reduced) return;
    const controls = animate(0, to, {
      duration: 1, ease: 'easeOut',
      onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('en-US'); },
    });
    return () => { controls.stop(); if (ref.current) ref.current.textContent = to.toLocaleString('en-US'); };
  }, [visible, reduced, to]);
  const text = to.toLocaleString('en-US');
  return (
    <span className="relative inline-block tabular-nums">
      <span className="sr-only">{text}</span>
      <span aria-hidden className="invisible">{text}</span>
      <span aria-hidden ref={ref} className="absolute inset-0">{text}</span>
    </span>
  );
}
