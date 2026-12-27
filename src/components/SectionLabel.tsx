import { m } from 'framer-motion';
import { heavyEase } from '@/utils/motion';

/** Editorial section marker: "01 / Who we are" with a line that draws in. `ink` is for orange backgrounds. */
export function SectionLabel({ n, children, className = '', ink = false }: { n: string; children: string; className?: string; ink?: boolean }) {
  return (
    <p className={`label flex items-center gap-4 text-[0.8rem] text-ink ${className}`}>
      <m.span aria-hidden className={`h-0.5 w-10 origin-left ${ink ? 'bg-ink' : 'bg-orange'}`} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: heavyEase }} />
      <span><span className={ink ? '' : 'text-burnt-text'}>{n}</span> / {children}</span>
    </p>
  );
}
