import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { company, mapLink, quoteLink } from '@/data/company';
import { Cta } from '../Cta';
import { Cutout, type CutoutName } from '../Cutout';
import { Headline, Reveal } from '../Reveal';

export function CompanyDetails() {
  const rows = [['Owner', company.owner], ['MC Number', company.mc], ['USDOT Number', company.dot]];
  const term = 'text-sm text-mute';
  return (
    <dl className="grid grid-cols-2 gap-x-8">
      {rows.map(([k, v], i) => <div key={k} className={`border-t border-line py-4 ${i === 0 ? 'col-span-2' : ''}`}><dt className={term}>{k}</dt><dd className="mt-1 font-head text-xl font-semibold text-ink tabular-nums">{v}</dd></div>)}
      <div className="col-span-2 border-y border-line py-4">
        <dt className={term}>Address</dt>
        <dd className="mt-1">
          <a href={mapLink} target="_blank" rel="noreferrer" className="group flex items-start justify-between gap-4 font-head text-xl leading-snug font-semibold text-ink hover:text-burnt-text">
            <span>{company.street}<br />{company.cityLine}</span>
            <ArrowUpRight aria-hidden className="mt-0.5 size-6 text-orange transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" /><span className="sr-only">(opens Google Maps)</span>
          </a>
        </dd>
      </div>
    </dl>
  );
}

/** Closing call to action on every vertical page: solid orange, with a truck rolling in as you arrive. */
export function QuoteStrip({ lines, text, equipment, truck = 'fleet-power-only' }: { lines: string[]; text: string; equipment?: string; truck?: CutoutName }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [reduced ? '0%' : '34%', '0%']);
  const scale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 0.88, 1]);
  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-orange">
      <div className="shell flex flex-col pt-16 lg:min-h-[84svh] lg:justify-between lg:pt-24 lg:pb-20">
        <Headline giant lines={lines} className="text-[clamp(3.2rem,16vw,8rem)] lg:text-[min(10.2vw,18.5svh,13rem)]" />
        <Reveal className="mt-6 lg:mt-10 lg:max-w-[34vw]">
          <p className="max-w-md text-lg leading-relaxed font-medium text-ink">{text}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Cta to={quoteLink(equipment)} variant="ink">Request a Quote</Cta><Cta to={company.phoneHref} variant="outline" arrow={false}>{company.phone}</Cta></div>
        </Reveal>
      </div>
      <m.div aria-hidden style={{ x, scale }} className={`pointer-events-none -z-10 mt-6 mr-[-14vw] ml-auto w-[104vw] origin-bottom lg:absolute lg:right-[-1vw] lg:bottom-[1.5rem] lg:m-0 ${truck === 'fleet-power-only' ? 'lg:w-[min(46vw,66svh)]' : 'lg:w-[min(60vw,108svh)]'}`}>
        <Cutout name={truck} decorative sizes="(min-width: 1024px) 60vw, 104vw" />
      </m.div>
    </section>
  );
}
