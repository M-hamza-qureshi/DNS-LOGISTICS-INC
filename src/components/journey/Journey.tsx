import { m } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { quoteLink } from '@/data/company';
import { reasons } from '@/data/content';
import type { ImageName } from '@/data/images';
import { heavyEase } from '@/utils/motion';
import { Counter } from '../Counter';
import { Cta, TextLink } from '../Cta';
import { HotshotDiagram } from '../diagrams/HotshotDiagram';
import { Cutout, type CutoutName } from '../Cutout';
import { Picture } from '../Picture';
import { DrawIcon, Headline, Reveal } from '../Reveal';
import { SectionLabel } from '../SectionLabel';
import { Truck } from './Truck';
import { useCrossing, useJourney, useMode, type Mode } from './useJourney';

/** Type scales with whichever is tighter, the width or the height, so panels never overflow a short laptop. */
const big = 'text-[clamp(2.3rem,10.5vw,4.6rem)] lg:text-[min(5.6vw,10.4svh)]';
const copy = 'max-w-md text-base leading-relaxed lg:text-[min(1.18vw,2.1svh)] lg:leading-[1.65]';

function Panel({ mode, width, className = '', children }: { mode: Mode; width: string; className?: string; children: ReactNode }) {
  const shape = {
    pin: `h-full shrink-0 ${width} pt-[calc(var(--nav)+4.5svh)] pb-[calc(var(--road)+var(--rig)+1.5svh)]`,
    swipe: 'flex w-[90vw] shrink-0 snap-start flex-col px-5 pt-9 pb-[calc(var(--road)+var(--rig)+1rem)] md:w-[74vw] md:px-10',
    stack: 'px-[clamp(1.25rem,4.5vw,5rem)] py-20',
  }[mode];
  return <article data-panel className={`relative ${shape} ${className}`}>{children}</article>;
}

/** Photograph that opens like a shutter. On desktop it also zooms out slowly, tied to the scroll. */
function Frame({ name, sizes, from, className = '', img = '' }: { name: ImageName; sizes: string; from: 'left' | 'bottom'; className?: string; img?: string }) {
  const shut = from === 'left' ? 'inset(0% 100% 0% 0%)' : 'inset(100% 0% 0% 0%)';
  return (
    <m.div className={`relative ${className}`} initial="shut" whileInView="open" viewport={{ once: true, amount: 0.12 }}>
      <m.div className="h-full w-full overflow-hidden" variants={{ shut: { clipPath: shut }, open: { clipPath: 'inset(0% 0% 0% 0%)' } }} transition={{ duration: 1.4, ease: heavyEase }}>
        <div data-zoom className="h-full w-full"><Picture name={name} sizes={sizes} className={`h-full w-full ${img}`} /></div>
      </m.div>
      <m.span aria-hidden className="absolute -bottom-1 left-0 h-1 w-1/3 origin-left bg-orange" variants={{ shut: { scaleX: 0 }, open: { scaleX: 1 } }} transition={{ duration: 1, delay: 0.7, ease: heavyEase }} />
    </m.div>
  );
}

/** Words darken one after another as the track moves. Without the scroll scene they are simply solid. */
const Words = ({ text }: { text: string }) => <>{text.split(' ').map((w, i) => <span key={i} data-word>{w} </span>)}</>;

const lineup: { id: string; name: string; weight?: number; note: string }[] = [
  { id: 'step-deck-53', name: '53 FT step deck', weight: 47000, note: 'maximum weight' },
  { id: 'hotshot', name: '50 FT hotshot', weight: 20000, note: 'weight capacity' },
  { id: 'power-only', name: 'Power only', note: 'loaded or empty' },
];

/** Transparent truck that rolls into place, then drifts against the track. */
function Rig({ name, sizes, className = '', img = '', parallax = 3 }: { name: CutoutName; sizes: string; className?: string; img?: string; parallax?: number }) {
  return (
    <m.div className={className} initial="shut" whileInView="open" viewport={{ once: true, amount: 0.1 }}>
      <m.div variants={{ shut: { opacity: 0, x: 110 }, open: { opacity: 1, x: 0 } }} transition={{ duration: 1.3, ease: heavyEase }}><div data-parallax={parallax}><Cutout name={name} sizes={sizes} className={img} /></div></m.div>
    </m.div>
  );
}

const Tags = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-x-8 gap-y-3 lg:gap-x-10">
    {items.map((t, i) => <li key={t}><Reveal delay={0.15 + i * 0.1} className="border-l-3 border-orange pl-3.5 font-head text-base font-semibold text-ink">{t}</Reveal></li>)}
  </ul>
);

const Chars = ({ text }: { text: string }) => (
  <span className="block overflow-hidden whitespace-nowrap">{[...text].map((c, i) => <span key={i} data-char className="inline-block">{c === ' ' ? '\u00a0' : c}</span>)}</span>
);

const hotshotSpecs = [['Truck', 'Dodge Ram 5500'], ['Total deck', '50 FT'], ['Lower deck', '40 FT'], ['Upper deck', '10 FT'], ['Weight capacity', '20,000 LBS']];
const four = ['Step Deck Experience', 'Specialized Equipment', 'Flexible Transportation Solutions', 'Customer-Focused Service'].map((t) => reasons.find((r) => r.title === t)!);

/** Phones and tablets get the full-screen truck pass as its own scene in the normal page flow. */
function Crossing() {
  const ref = useRef<HTMLElement>(null);
  useCrossing(ref, true);
  return (
    <section ref={ref} className="relative overflow-hidden border-t border-line bg-soft pt-16 pb-14" aria-label="Step deck transportation">
      <p className="industrial px-5 text-[clamp(2.4rem,12.6vw,7rem)] md:px-10">Step deck transportation. <span className="text-orange">Without compromise.</span></p>
      <div className="relative mt-10 h-[calc(118vw/3.89)] md:h-[calc(96vw/3.89)]"><div data-truck className="absolute bottom-0 left-0 w-[118vw] md:w-[96vw]"><Truck sizes="118vw" className="relative w-full" /></div></div>
      <div className="road h-14 pt-6"><div className="lane" /></div>
    </section>
  );
}

export function Journey() {
  const mode = useMode();
  // A different mode is a different layout: remount so GSAP and the DOM always agree.
  return <>{mode === 'swipe' && <Crossing />}<Track key={mode} mode={mode} /></>;
}

function Track({ mode }: { mode: Mode }) {
  const root = useRef<HTMLElement>(null);
  useJourney(root, mode);
  const pinned = mode === 'pin';
  const moving = mode !== 'stack';
  return (
    <section ref={root} id="journey" data-mode={mode} aria-label="About DNS Logistics" className="relative bg-white [--rig:calc(var(--rig-w)/3.89)] [--rig-w:62vw] [--road:4rem] md:[--rig-w:44vw] lg:[--rig-w:min(29vw,56svh)] lg:[--road:8.5svh]">
      <div data-pin className={`${pinned ? 'sticky top-0 h-svh overflow-clip' : 'relative'}`}>
        <div data-track tabIndex={mode === 'swipe' ? 0 : undefined} role={mode === 'swipe' ? 'group' : undefined} aria-label={mode === 'swipe' ? 'Company story, swipe sideways' : undefined}
          className={pinned ? 'relative flex h-full w-max will-change-transform' : mode === 'swipe' ? 'swipe relative flex overflow-x-auto' : ''}>

          <Panel mode={mode} width="w-max" className="lg:flex lg:pr-[7vw] lg:pl-[6vw]">
            <div className="flex shrink-0 flex-col justify-center lg:w-[45vw]">
              <SectionLabel n="01">DNS Logistics</SectionLabel>
              <Headline lines={['More than', 'moving freight.']} accent={1} className={`mt-6 lg:mt-[3.5svh] ${big}`} />
              <Reveal delay={0.2} className={`mt-6 space-y-3 lg:mt-[3.5svh] lg:space-y-[1.6svh] ${copy}`}>
                <p>At DNS Logistics Inc, we bring specialized equipment and transportation experience together to support customers with demanding freight requirements.</p>
                <p>We are based in Wellsville, Utah, and you can speak with the owner directly.</p>
              </Reveal>
              <Reveal delay={0.3} className="mt-4 lg:mt-[2.4svh]"><TextLink to="/about">About the company</TextLink></Reveal>
            </div>
            <Frame name="fleet-hotshot" from="left" sizes="(min-width: 1024px) 64vw, 88vw" className="mt-6 aspect-[16/9] lg:mt-0 lg:ml-[2vw] lg:aspect-auto lg:h-full lg:w-[min(64vw,100svh)] lg:shrink-0" img="object-[70%_50%]" />
            <div className="mt-8 flex shrink-0 flex-col lg:mt-0 lg:ml-[5vw] lg:w-[max(35vw,27rem)] lg:justify-between">
              <p className="font-head text-lg leading-snug font-semibold text-ink lg:text-[min(2.1vw,3.4svh)] lg:leading-[1.25]"><Words text="Machinery, construction equipment and industrial materials do not fit in a standard box trailer. We match your load to the right deck, and if it is not a fit, we tell you." /></p>
              <ul className="border-t-2 border-ink max-lg:hidden">
                {lineup.map(({ id, name, weight, note }, i) => (
                  <li key={id}><Reveal delay={i * 0.12}>
                    <Link to={`/fleet#${id}`} className="group relative flex items-center justify-between gap-4 overflow-hidden border-b border-line py-[1.05svh]">
                      <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-orange transition-transform duration-500 ease-out-heavy group-hover:scale-x-100" />
                      <span className="relative font-head font-semibold text-ink transition-transform duration-500 ease-out-heavy group-hover:translate-x-3 lg:text-[min(1.25vw,2.3svh)]">{name}</span>
                      <span className="relative text-right transition-transform duration-500 ease-out-heavy group-hover:-translate-x-3">
                        <span className="industrial block text-2xl whitespace-nowrap lg:text-[min(2.4vw,4.2svh)] !leading-[1.1]">{weight ? <><Counter to={weight} /> LBS</> : 'Your trailer'}</span>
                        <span className="text-sm text-mute transition-colors group-hover:text-ink">{note}</span>
                      </span>
                    </Link>
                  </Reveal></li>
                ))}
              </ul>
            </div>
            <Frame name="fleet-step-deck" from="bottom" sizes="(min-width: 1024px) 60vw, 88vw" className="hidden lg:ml-[5vw] lg:block lg:h-full lg:w-[min(27vw,42svh)] lg:shrink-0" img="object-[80%_50%]" />
          </Panel>

          <Panel mode={mode} width="w-[128vw]" className="bg-soft lg:pl-[8vw]">
            <div className="lg:absolute lg:z-10">
              <SectionLabel n="02">The step deck</SectionLabel>
              <Headline lines={['Built for', 'the bigger loads.']} className={`mt-6 lg:mt-[3svh] ${big}`} />
              <Reveal delay={0.2} className={`mt-5 lg:mt-[3svh] ${copy}`}><p>Our 53-foot step deck has two levels, for machinery, construction materials and industrial freight.</p></Reveal>
              <div className="mt-6 lg:mt-[3svh]"><Tags items={['43 FT lower deck', '10 FT upper deck', '47,000 LBS maximum']} /></div>
              <Reveal delay={0.3} className="mt-5 lg:mt-[3svh]"><TextLink to="/fleet#step-deck-53">Full specifications</TextLink></Reveal>
            </div>
            <div className="relative my-auto max-lg:-mr-4 lg:absolute lg:right-[3vw] lg:bottom-[calc(var(--road)+var(--rig)*1.12)] lg:my-0 lg:w-[min(62vw,108svh)]">
              <Rig name="fleet-step-deck" sizes="(min-width: 1024px) 62vw, 88vw" parallax={2} />
            </div>
          </Panel>

          {pinned && (
            <div data-haul className="relative h-full w-[214vw] shrink-0 overflow-clip bg-white">
              <h2 className="industrial absolute top-[calc(var(--nav)+4svh)] left-[12vw] text-[min(17vw,36svh)] leading-[1.02]" aria-label="Step deck transportation. Without compromise.">
                <span aria-hidden><Chars text="Step deck transportation." /></span>
                <span aria-hidden className="mt-[1svh] ml-[52vw] block font-head text-[min(5vw,9svh)] font-bold tracking-[-0.03em] text-orange">Without compromise.</span>
              </h2>
            </div>
          )}

          <Panel mode={mode} width="w-[158vw]" className="lg:flex lg:gap-[4vw] lg:pl-[8vw]">
            <div className="shrink-0 lg:flex lg:w-[43vw] lg:flex-col lg:justify-between">
              <div>
                <SectionLabel n="03">The hotshot</SectionLabel>
                <Headline lines={['Compact power.', 'Serious capability.']} className="mt-5 text-[clamp(1.4rem,7vw,4.2rem)] lg:mt-[3svh] lg:text-[min(4.2vw,8.4svh)]" />
              </div>
              <Rig name="fleet-hotshot" sizes="(min-width: 1024px) 46vw, 88vw" parallax={2} className="mt-5 lg:mt-0 lg:mb-[2svh] lg:w-[min(46vw,96svh)]" />
            </div>
            <div className="mt-4 lg:mt-0 lg:flex lg:flex-1 lg:items-center lg:gap-[3vw]">
              <Reveal className="lg:w-[min(56vw,96svh)] lg:shrink-0"><HotshotDiagram compact /></Reveal>
              <dl className="mt-3 lg:mt-0 lg:w-[25vw]">
                {hotshotSpecs.map(([k, v], i) => (
                  <Reveal key={k} delay={i * 0.08} className={`${/deck|truck/i.test(k) ? 'max-lg:hidden' : ''} flex items-baseline justify-between gap-4 border-b border-line py-2.5 lg:py-[1.35svh]`}>
                    <dt className="text-sm text-mute">{k}</dt><dd className="industrial text-xl whitespace-nowrap lg:text-[min(1.9vw,3.6svh)]">{v}</dd>
                  </Reveal>
                ))}
                <div className="mt-3"><TextLink to="/fleet#hotshot">Full hotshot specs</TextLink></div>
              </dl>
            </div>
          </Panel>

          <Panel mode={mode} width="w-[122vw]" className="bg-soft lg:flex lg:items-center lg:gap-[4vw] lg:pl-[4vw]">
            <Rig name="fleet-power-only" sizes="(min-width: 1024px) 54vw, 88vw" parallax={2} className="order-last my-auto pt-4 lg:order-first lg:my-0 lg:pt-0 lg:w-[min(54vw,84svh)] lg:shrink-0" />
            <div>
              <SectionLabel n="04">Power only</SectionLabel>
              <Headline lines={['Powering the', 'next move.']} accent={1} className={`mt-6 lg:mt-[4svh] ${big} lg:!text-[min(5vw,10svh)]`} />
              <Reveal delay={0.2} className={`mt-6 lg:mt-[4svh] ${copy}`}><p>Our Kenworth T680 sleeper tractor moves your compatible trailer, loaded or empty.</p></Reveal>
              <div className="mt-6 lg:mt-[3svh]"><Tags items={['Kenworth T680', 'Sleeper cab', 'Tandem drive axles']} /></div>
              <Reveal delay={0.3} className="mt-5 lg:mt-[3svh]"><TextLink to="/fleet#power-only">How power only works</TextLink></Reveal>
            </div>
          </Panel>

          <Panel mode={mode} width="w-[118vw]" className="lg:flex lg:flex-col lg:justify-between lg:pr-[6vw] lg:pl-[8vw]">
            <div>
              <SectionLabel n="05">Why DNS Logistics</SectionLabel>
              <Headline lines={['The right equipment.', 'The right approach.']} className="mt-5 text-[clamp(1.35rem,6.7vw,4.2rem)] lg:mt-[3svh] lg:text-[min(5.6vw,10.4svh)]" />
            </div>
            <ul className="mt-6 border-t-2 border-ink lg:mt-0 lg:grid lg:h-[35svh] lg:grid-cols-4">
              {four.map(({ title, text, icon: Icon }, i) => (
                <li key={title} className="group relative border-b border-line lg:border-r lg:border-b-0 lg:last:border-r-0">
                  <span aria-hidden className="absolute inset-0 hidden origin-bottom scale-y-0 bg-orange transition-transform duration-500 ease-out-heavy group-hover:scale-y-100 lg:block" />
                  <Reveal delay={i * 0.1} className="relative grid h-full grid-cols-[auto_1fr] gap-x-4 py-3.5 lg:flex lg:flex-col lg:justify-between lg:p-[min(1.8vw,2.6svh)]">
                    <DrawIcon className="text-orange transition-colors duration-300 lg:group-hover:text-ink"><Icon strokeWidth={1.25} className="size-8 lg:size-[min(4.2vw,7.4svh)]" /></DrawIcon>
                    <div>
                      <h3 className="industrial text-[1.35rem] !leading-[1.05] lg:text-[min(2.35vw,4.5svh)]">{title}</h3>
                      <p className="mt-1 text-[0.92rem] leading-snug transition-colors duration-300 lg:mt-[1.4svh] lg:text-[min(1.08vw,2svh)] lg:leading-relaxed lg:group-hover:text-ink">{text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel mode={mode} width="w-screen" className="overflow-hidden bg-orange lg:pl-[6vw]">
            <div className="relative z-10 flex flex-col justify-center lg:h-full lg:w-[52vw]">
              <SectionLabel n="06" ink>Start here</SectionLabel>
              <Headline giant lines={['Have freight', 'that needs', 'moving?']} className="mt-5 text-[clamp(2.6rem,13.2vw,8rem)] lg:mt-[3svh] lg:text-[min(8.4vw,13.2svh)]" />
              <Reveal delay={0.2} className={`mt-5 lg:mt-[3svh] ${copy} text-ink`}><p>Let’s discuss your transportation requirements.</p></Reveal>
              <Reveal delay={0.3} className="mt-7 flex flex-col gap-3 sm:flex-row lg:mt-[4svh]">
                <Cta to={quoteLink()} variant="ink">Request a Quote</Cta><Cta to="/contact" variant="outline" arrow={false}>Contact Our Team</Cta>
              </Reveal>
            </div>
            <Rig name="grille" sizes="(min-width: 1024px) 50vw, 80vw" parallax={0} className="mt-auto -mr-5 w-[62vw] self-end md:-mr-10 md:w-[44vw] lg:absolute lg:right-0 lg:bottom-[calc(var(--road)+var(--rig)*.62)] lg:mt-0 lg:mr-0 lg:w-[min(46vw,80svh)]" img="-scale-x-100" />
          </Panel>

          {/* The road belongs to the track, so lane markings rush past as the truck moves on. */}
          {pinned && <div aria-hidden className="road absolute inset-x-0 bottom-0 h-[var(--road)] pt-[2.2svh]"><div className="lane" /></div>}
        </div>

        {moving && (
          <>
            {!pinned && <div aria-hidden className="road pointer-events-none absolute inset-x-0 bottom-0 h-[var(--road)] pt-4"><div className="lane" /></div>}
            <span aria-hidden data-route className="absolute bottom-[calc(var(--road)-3px)] left-0 z-20 h-1 w-full origin-left scale-x-0 bg-orange" />
            <div data-truck="small" className="absolute bottom-[calc(var(--road)-3px)] left-0 z-20 w-[var(--rig-w)] will-change-transform"><Truck sizes="(min-width: 1024px) 30vw, 62vw" className="relative w-full" label="Step deck truck and trailer driving left to right" /></div>
            {pinned && <div data-truck="big" className="invisible absolute bottom-[calc(var(--road)-3px)] left-0 z-20 w-[min(88vw,200svh)] will-change-transform"><Truck sizes="88vw" className="relative w-full" /></div>}
            <div className={`pointer-events-none absolute z-30 flex items-center gap-4 ${pinned ? 'right-[4.5vw] bottom-[1.7svh]' : 'right-5 bottom-3'}`} aria-hidden>
              <span className="label text-[0.78rem] text-ink tabular-nums"><span data-count className="inline-block min-w-[2ch] text-burnt-text">01</span> — 06</span>
              {!pinned && <span className="label text-[0.7rem] text-mute">Swipe</span>}
              <span className="relative block h-0.5 w-24 bg-line lg:w-36"><span data-bar className="absolute inset-0 origin-left scale-x-0 bg-orange" /></span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
