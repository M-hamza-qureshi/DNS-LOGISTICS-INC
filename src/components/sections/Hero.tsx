import { m, useReducedMotion } from 'framer-motion';
import { company, quoteLink } from '@/data/company';
import { heavyEase } from '@/utils/motion';
import { Cta } from '../Cta';
import { Picture } from '../Picture';

const words = [['Built', 'for', 'the'], ['heavy', 'haul.']];

/** The fleet photo runs edge to edge. Its sky fades into the white page, so the headline sits on clean white above the cabs. */
export function Hero() {
  const reduced = useReducedMotion();
  const rise = (delay: number) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: heavyEase } });
  let n = 0;
  return (
    <section className="relative isolate flex flex-col overflow-hidden bg-white pt-18 lg:min-h-svh lg:pt-22">
      {/* On desktop the stage is never shorter than the photo needs to keep the cabs below the headline. */}
      <div className="relative flex flex-1 flex-col lg:min-h-[40.5vw]">
        <div className="shell relative z-10 w-full pt-7 lg:pt-[min(2.6vw,4.4svh)]">
          <h1 aria-label="Built for the heavy haul." className="industrial -ml-[0.04em] text-[21.5vw] lg:text-[min(8.2vw,9.6rem)] lg:whitespace-nowrap">
            {words.map((line, i) => (
              <span key={i} aria-hidden className={i ? 'text-orange' : ''}>
                {line.map((word) => (
                  <span key={word}><span className="-my-[0.06em] inline-block overflow-hidden py-[0.06em] align-bottom">
                    <m.span className="inline-block" initial={{ y: '112%' }} animate={{ y: '0%' }} transition={{ duration: 1.05, delay: 0.15 + n++ * 0.07, ease: heavyEase }}>{word}</m.span>
                  </span>{' '}</span>
                ))}
              </span>
            ))}
          </h1>
          <m.div {...rise(0.7)} className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-[min(1.7vw,3svh)]">
            <Cta to={quoteLink()}>Request a Quote</Cta>
            <Cta to="/fleet" variant="outline" arrow={false} className="bg-white">Explore Our Fleet</Cta>
          </m.div>
        </div>
        <div className="relative mt-2 h-[62vw] overflow-hidden [mask-image:linear-gradient(transparent,#000_34%)] lg:absolute lg:inset-x-0 lg:-bottom-[3.5vw] lg:mt-0 lg:h-[43.05vw]">
          <m.div className="h-full origin-bottom" initial={{ opacity: 0, scale: reduced ? 1 : 1.06 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, delay: 0.1, ease: heavyEase, opacity: { duration: 0.6, delay: 0.1 } }}>
            <Picture name="banner" sizes="(min-width: 1024px) 100vw, 144vw" priority className="h-full w-full object-[64%_50%]" />
          </m.div>
        </div>
      </div>
      <div className="relative z-10 border-t-2 border-ink bg-white">
        <div className="shell flex flex-col gap-4 py-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-5">
          <p className="max-w-[46rem] leading-relaxed text-charcoal lg:text-[1.05rem]">Experienced Step Deck and Power Only transportation solutions. Professional equipment, dependable service, and a commitment to moving freight.</p>
          <p className="flex shrink-0 items-center gap-5 font-head text-[0.95rem] font-semibold whitespace-nowrap text-ink tabular-nums"><span>MC #{company.mc}</span><span aria-hidden className="h-4 w-0.5 bg-orange" /><span>USDOT #{company.dot}</span></p>
        </div>
      </div>
    </section>
  );
}
