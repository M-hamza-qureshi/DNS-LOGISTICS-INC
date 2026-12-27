import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { heavyEase, inView } from '@/utils/motion';

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <m.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={inView} transition={{ duration: 0.8, delay, ease: heavyEase }}>
      {children}
    </m.div>
  );
}

interface HeadlineProps { lines: string[]; as?: 'h1' | 'h2'; className?: string; delay?: number; onLoad?: boolean; accent?: number; giant?: boolean }

/** Headline whose words rise out of a mask one after another. `accent` is the orange line; `giant` switches to condensed poster type. */
export function Headline({ lines, as: Tag = 'h2', className = '', delay = 0, onLoad = false, accent, giant = false }: HeadlineProps) {
  let n = 0;
  return (
    <Tag className={`${giant ? 'industrial' : 'display'} ${className}`} aria-label={lines.join(' ')}>
      <m.span className="block" aria-hidden initial="hidden" viewport={{ once: true, amount: 0.3 }} {...(onLoad ? { animate: 'shown' } : { whileInView: 'shown' })}>
        {lines.map((line, i) => (
          <span key={line} className={`block ${i === accent ? 'text-orange' : ''}`}>
            {line.split(' ').map((word, j) => (
              <span key={j}>
                <span className="-my-[0.08em] inline-block overflow-hidden py-[0.08em] align-bottom">
                  <m.span className="inline-block" variants={{ hidden: { y: '115%', rotate: 4 }, shown: { y: '0%', rotate: 0 } }} transition={{ duration: 0.95, delay: delay + n++ * 0.07, ease: heavyEase }}>{word}</m.span>
                </span>{' '}
              </span>
            ))}
          </span>
        ))}
      </m.span>
    </Tag>
  );
}

/**
 * Image that wipes open sideways, then keeps drifting and zooming slowly with the scroll.
 * The outer element stays unclipped: a fully clipped element never registers as "in view".
 */
export function ImageReveal({ children, className = '', drift = true }: { children: ReactNode; className?: string; drift?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion() || !drift;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : [1.1, 1]);
  const y = useTransform(scrollYProgress, [0, 1], still ? ['0%', '0%'] : ['-3%', '3%']);
  return (
    <m.div ref={ref} className={`relative ${className}`} initial="shut" whileInView="open" viewport={{ once: true, amount: 0.15 }}>
      <m.div className="h-full w-full overflow-hidden" variants={{ shut: { clipPath: 'inset(0% 100% 0% 0%)' }, open: { clipPath: 'inset(0% 0% 0% 0%)' } }} transition={{ duration: 1.2, ease: heavyEase }}>
        <m.div className="h-full w-full" style={{ scale, y }}>{children}</m.div>
      </m.div>
    </m.div>
  );
}

/** Icon whose strokes draw in when it scrolls into view. */
export function DrawIcon({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <m.span aria-hidden className={`draw-icon ${className.includes('grid') ? '' : 'inline-block'} ${className}`} initial={{ '--d': 1 } as never} whileInView={{ '--d': 0 } as never} viewport={{ once: true, amount: 0.8 }} transition={{ duration: 1.4, ease: 'easeInOut' }}>
      {children}
    </m.span>
  );
}
