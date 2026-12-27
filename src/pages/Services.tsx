import { ArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Cta, TextLink } from '@/components/Cta';
import { Cutout, type CutoutName } from '@/components/Cutout';
import { Headline, Reveal } from '@/components/Reveal';
import { QuoteStrip } from '@/components/sections/ContactBand';
import { quoteLink } from '@/data/company';
import { services } from '@/data/content';

/** Each service is a full-height sheet. On tall desktop windows they pin and stack over one another as you scroll. */
const sheets: Record<string, { lines: string[]; tone: string; truck: string; orange?: boolean }> = {
  'step-deck': { lines: ['Step deck'], tone: 'bg-orange', truck: 'lg:w-[min(48vw,80svh)] lg:ml-0', orange: true },
  hotshot: { lines: ['Hotshot'], tone: 'bg-white', truck: 'lg:w-[min(59vw,63rem)] lg:-ml-[3vw]' },
  'power-only': { lines: ['Power only'], tone: 'bg-concrete', truck: 'lg:w-[min(44vw,74svh)] lg:ml-[2vw]' },
};

export default function Services() {
  return (
    <>
      <section className="shell pt-18 pb-14 lg:pt-22 lg:pb-20">
        <div className="grid gap-10 pt-10 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16 lg:pt-[9svh]">
          <Headline as="h1" giant onLoad delay={0.1} lines={['Freight that', 'needs the', 'right deck.']} accent={2} className="text-[clamp(3.2rem,16vw,9rem)] lg:text-[min(10.8vw,21.5svh,12.8rem)]" />
          <div className="lg:w-[min(25vw,30rem)] lg:pb-3">
            <p className="text-[1.05rem] leading-relaxed lg:text-lg">Step deck, hotshot step deck and power only transportation for machinery, equipment and industrial freight.</p>
            <ul className="mt-7 border-t-2 border-ink">
              {services.map((s) => (
                <li key={s.id}><Link to={`#${s.id}`} className="group relative flex min-h-15 items-center justify-between gap-4 overflow-hidden border-b border-line font-head text-xl font-semibold text-ink">
                  <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-orange transition-transform duration-500 ease-out-heavy group-hover:scale-x-100" />
                  <span className="relative transition-transform duration-500 ease-out-heavy group-hover:translate-x-4">{sheets[s.id].lines[0]}</span><ArrowDown aria-hidden className="relative size-5 transition-transform duration-500 ease-out-heavy group-hover:-translate-x-4 group-hover:translate-y-0.5" />
                </Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="relative">
        {services.map((s, i) => {
          const { lines, tone, truck, orange } = sheets[s.id];
          return (
            <div key={s.id} className="contents">
              {/* The anchor stays in the normal flow; a pinned sheet has no fixed scroll position to jump to. */}
              <div id={s.id} aria-hidden className="h-0" />
              <section aria-label={s.name} className={`sheet relative overflow-hidden ${tone}`} style={{ zIndex: i + 1 }}>
                <div className="shell grid h-full gap-x-[5vw] pt-10 pb-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)] lg:pt-[6svh] lg:pb-[6svh]">
                  <div className="flex flex-col justify-between">
                    <Headline giant lines={lines} className="whitespace-nowrap text-[clamp(3.4rem,17vw,9rem)] lg:text-[min(12.2vw,24svh,15rem)]" />
                    <Reveal className={`-mx-[3vw] mt-2 lg:mr-0 lg:mt-[-3svh] ${truck}`}><Cutout name={s.truck as CutoutName} sizes="(min-width: 1024px) 60vw, 96vw" /></Reveal>
                  </div>
                  <div className={`relative z-10 mt-8 flex flex-col lg:mt-0 lg:justify-end ${orange ? 'text-ink' : ''}`}>
                    <h3 className="heading text-2xl lg:text-[min(1.9vw,3.6svh)]">{s.name}</h3>
                    <p className="mt-4 text-[1.05rem] leading-relaxed">{s.text}</p>
                    <h4 className="mt-7 font-head font-semibold text-ink">What to send us for a quote</h4>
                    <ul className="mt-3 border-t-2 border-ink">{s.send.map((x) => <li key={x} className={`border-b py-3 text-ink ${orange ? 'border-ink/25' : 'border-ink/15'}`}>{x}</li>)}</ul>
                    <div className="mt-7 flex flex-col items-start gap-x-7 gap-y-3 sm:flex-row sm:items-center lg:max-xl:flex-col lg:max-xl:items-start"><Cta to={quoteLink(s.equipment)} variant={orange ? 'ink' : 'solid'} className="w-full sm:w-auto">Request a Quote</Cta><TextLink to={`/fleet#${s.fleetId}`} ink={orange}>View the equipment</TextLink></div>
                  </div>
                </div>
              </section>
            </div>
          );
        })}
      </div>
      <QuoteStrip lines={['Ready to', 'move it?']} text="Tell us what it is, where it is, and where it needs to be." />
    </>
  );
}
