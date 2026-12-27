import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Picture } from '@/components/Picture';
import { DrawIcon, Headline, Reveal } from '@/components/Reveal';
import { SectionLabel } from '@/components/SectionLabel';
import { QuoteStrip } from '@/components/sections/ContactBand';
import { safety } from '@/data/content';
import { heavyEase } from '@/utils/motion';

const help = ['Exact length, width, height and weight', 'Where the tie-down points are, if you know them', 'Site access, loading method and contact at each end', 'Anything fragile, top-heavy or off-center'];

/** The photograph fills the right half edge to edge; the headline runs over its left side on a white plate. */
function Opener() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 1.12]);
  return (
    <section ref={ref} className="relative overflow-hidden pt-18 lg:min-h-svh lg:pt-22">
      <m.div className="relative aspect-[5/4] overflow-hidden sm:aspect-[2/1] lg:absolute lg:top-22 lg:right-0 lg:bottom-0 lg:aspect-auto lg:w-[58vw]" initial={{ clipPath: 'inset(0% 0% 0% 100%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} transition={{ duration: 1.3, delay: 0.1, ease: heavyEase }}>
        <m.div className="h-full" style={{ scale }}><Picture name="securement" priority sizes="(min-width: 1024px) 90vw, 125vw" className="h-full w-full object-[72%_50%]" /></m.div>
      </m.div>
      <div className="shell relative flex flex-col justify-between lg:min-h-[calc(100svh-5.5rem)]">
        <Headline as="h1" giant onLoad delay={0.2} lines={['Every load', 'deserves', 'the right', 'approach.']} className="relative w-fit bg-white pt-6 pr-2 text-[clamp(3.4rem,17.6vw,9rem)] max-lg:-mt-[9vw] max-lg:-ml-[1.25rem] max-lg:pl-[1.25rem] lg:pt-[7svh] lg:pr-[3vw] lg:pb-[3svh] lg:text-[min(10vw,18svh)]" />
        <m.p className="relative max-w-md bg-white pt-5 pb-14 text-[1.05rem] leading-relaxed lg:w-[34vw] lg:pb-[5svh]" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6, ease: heavyEase }}>Responsible transportation starts with proper planning, suitable equipment, and attention to operational requirements. That means safe freight handling, proper securement, and clear communication from start to finish.</m.p>
      </div>
    </section>
  );
}

export default function Safety() {
  return (
    <>
      <Opener />
      <section className="section-pad bg-warm">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-[5vw]">
          <div className="lg:sticky lg:top-32 lg:self-start"><SectionLabel n="01">Our approach</SectionLabel><Headline lines={['Safety and', 'reliability.']} className="mt-7 text-[clamp(2.2rem,3.7vw,4.2rem)]" /></div>
          <ul className="border-t-2 border-ink">
            {safety.map(({ title, text, detail, icon: Icon }) => (
              <li key={title} className="border-b border-ink/15">
                <Reveal className="grid gap-x-8 gap-y-5 py-9 sm:grid-cols-[auto_1fr] lg:gap-x-12 lg:py-12">
                  <DrawIcon className="grid size-16 place-items-center self-start bg-orange text-ink lg:size-24"><Icon strokeWidth={1.4} className="size-8 lg:size-11" /></DrawIcon>
                  <div>
                    <h3 className="industrial text-[clamp(2.1rem,9.4vw,2.8rem)] !leading-[1.05] lg:text-[3.6vw]">{title}</h3>
                    <p className="mt-4 max-w-xl text-lg leading-relaxed font-medium text-ink lg:text-xl">{text}</p><p className="mt-3 max-w-xl leading-relaxed">{detail}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section-pad">
        <div className="shell grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div><SectionLabel n="02">Before pickup</SectionLabel><Headline lines={['Help us plan', 'your load.']} className="mt-7 text-[clamp(2.2rem,5vw,5.4rem)]" /><Reveal className="mt-7 max-w-md text-lg leading-relaxed"><p>Good information before pickup makes securement and routing easier to get right. When you request a quote, include what you can of the following.</p></Reveal></div>
          <ul className="border-t-2 border-ink">{help.map((h, i) => <li key={h} className="border-b border-line"><Reveal delay={i * 0.06} className="py-6 font-head text-xl leading-snug font-medium text-ink lg:py-8 lg:text-[1.7rem]">{h}</Reveal></li>)}</ul>
        </div>
      </section>
      <QuoteStrip lines={['Plan it', 'before it moves.']} text="Share the load details and we’ll review the requirements." />
    </>
  );
}
