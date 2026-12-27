import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'solid' | 'outline' | 'ink';
interface Props { to: string; children: ReactNode; variant?: Variant; className?: string; arrow?: boolean }

/* A second colour wipes up from the bottom edge on hover. */
const wipe = 'before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:transition-transform before:duration-500 before:ease-out-heavy hover:before:scale-y-100';
export const ctaClass = (variant: Variant) =>
  `group/cta relative isolate inline-flex min-h-14 w-full items-center justify-center gap-4 overflow-hidden px-7 font-head text-base font-semibold whitespace-nowrap transition-colors duration-300 ${wipe} ${
    { solid: 'bg-orange text-ink before:bg-ink hover:text-white', ink: 'bg-ink text-white before:bg-white hover:text-ink', outline: 'border border-ink text-ink before:bg-ink hover:text-white' }[variant]
  }`;

/** Two stacked arrows: one leaves to the right as the next arrives from the left. */
export const SlideArrow = () => (
  <span aria-hidden className="relative block h-4.5 w-5 shrink-0 overflow-hidden">
    <ArrowRight className="absolute inset-0 size-4.5 transition-transform duration-500 ease-out-heavy group-hover/cta:translate-x-[130%]" />
    <ArrowRight className="absolute inset-0 size-4.5 -translate-x-[130%] transition-transform duration-500 ease-out-heavy group-hover/cta:translate-x-0" />
  </span>
);

export function Cta({ to, children, variant = 'solid', className = '', arrow = true }: Props) {
  const inner = <>{children}{arrow && <SlideArrow />}</>;
  return (
    <span className={`inline-flex ${className}`}>
      {to.startsWith('tel:') ? <a href={to} className={ctaClass(variant)}>{inner}</a> : <Link to={to} className={ctaClass(variant)}>{inner}</Link>}
    </span>
  );
}

export function TextLink({ to, children, ink = false }: { to: string; children: ReactNode; ink?: boolean }) {
  return (
    <Link to={to} className="group/cta relative inline-flex min-h-11 items-center gap-3 font-head text-base font-semibold whitespace-nowrap text-ink">
      <span className="relative py-1.5">
        {children}
        <span className={`absolute inset-x-0 bottom-0 h-0.5 ${ink ? 'bg-ink/25' : 'bg-line'}`} />
        <span className={`absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-[.3] ${ink ? 'bg-ink' : 'bg-orange'} transition-transform duration-500 ease-out-heavy group-hover/cta:scale-x-100`} />
      </span>
      <SlideArrow />
    </Link>
  );
}
