import { m } from 'framer-motion';
import { ContactRows } from '@/components/ContactRows';
import { Cutout, type CutoutName } from '@/components/Cutout';
import { Picture } from '@/components/Picture';
import { Headline, Reveal } from '@/components/Reveal';
import { SectionLabel } from '@/components/SectionLabel';
import { QuoteStrip } from '@/components/sections/ContactBand';
import { dispatcher, drivers, type Person } from '@/data/team';
import { heavyEase } from '@/utils/motion';

/** Round portrait that grows into place while an orange ring draws around it. */
function Portrait({ person, sizes, priority = false, className = '' }: { person: Person; sizes: string; priority?: boolean; className?: string }) {
  return (
    <m.div className={`relative aspect-square p-[4%] ${className}`} initial="off" whileInView="on" viewport={{ once: true, amount: 0.25 }}>
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 h-full w-full -rotate-90" fill="none">
        <m.circle cx="50" cy="50" r="49.2" stroke="#E87524" strokeWidth="1" variants={{ off: { pathLength: 0 }, on: { pathLength: 0.75 } }} transition={{ duration: 1.6, delay: 0.25, ease: heavyEase }} />
      </svg>
      <m.div className="h-full w-full overflow-hidden rounded-full" variants={{ off: { opacity: 0, scale: 0.88 }, on: { opacity: 1, scale: 1 } }} transition={{ duration: 1, ease: heavyEase }}>
        <Picture name={person.photo} sizes={sizes} priority={priority} className="h-full w-full" />
      </m.div>
    </m.div>
  );
}

/** The driver stands in front of their own first name, the way the trucks do on the Fleet page. */
function DriverCard({ person, index }: { person: Person; index: number }) {
  const first = person.name.split(' ')[0];
  const t = (delay: number) => ({ duration: 1, delay: delay + index * 0.12, ease: heavyEase });
  return (
    <m.li className="flex min-w-0 flex-col border border-line bg-white" initial="off" whileInView="on" viewport={{ once: true, amount: 0.2 }}>
      <div className="relative isolate aspect-[1/1] overflow-hidden bg-concrete [container-type:inline-size] sm:aspect-[4/3] lg:aspect-auto lg:h-[min(32vw,56svh)]">
        <m.span aria-hidden className="industrial absolute inset-x-0 top-[5%] -z-10 text-center text-[27cqw] lg:text-[min(27cqw,27svh)] whitespace-nowrap !text-orange" variants={{ off: { opacity: 0, y: '30%' }, on: { opacity: 1, y: '0%' } }} transition={t(0.1)}>{first}</m.span>
        <m.div className="absolute inset-x-0 bottom-0 mx-auto w-[72%] sm:w-[56%] lg:w-[min(56%,41svh)]" variants={{ off: { opacity: 0, y: '12%' }, on: { opacity: 1, y: '0%' } }} transition={t(0.25)}>
          <Cutout name={person.photo as CutoutName} sizes="(min-width: 768px) 28vw, 70vw" className="block" />
        </m.div>
      </div>
      <div className="flex flex-1 flex-col border-t-4 border-orange p-6 lg:p-8">
        <p className="label text-[0.8rem] text-burnt-text">{person.role}</p>
        <h3 className="industrial mt-3 mb-6 text-[clamp(2rem,8.6vw,3.2rem)] md:text-[min(3.7vw,4.4rem)] md:whitespace-nowrap">{person.name}</h3>
        <div className="mt-auto"><ContactRows phone={person.phone} email={person.email} /></div>
      </div>
    </m.li>
  );
}

export default function Team() {
  return (
    <>
      <section className="shell pt-18 pb-12 lg:pt-22 lg:pb-16">
        <div className="grid gap-x-16 gap-y-7 pt-10 lg:grid-cols-[1fr_auto] lg:items-end lg:pt-[8svh]">
          <Headline as="h1" giant onLoad delay={0.1} lines={['The people', 'behind the move.']} accent={1} className="text-[clamp(2.2rem,12vw,7rem)] lg:text-[min(7.6vw,19svh,9rem)]" />
          <p className="max-w-md text-[1.05rem] leading-relaxed lg:w-[min(24vw,28rem)] lg:pb-3 lg:text-lg">Our dispatcher and our drivers. Call or email them directly.</p>
        </div>
      </section>

      <section aria-label="Dispatch" className="section-pad bg-warm">
        <div className="shell grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[7vw]">
          <Portrait person={dispatcher} priority sizes="(min-width: 1024px) 32rem, 21rem" className="mx-auto w-full max-w-[21rem] lg:max-w-[min(32rem,64svh)]" />
          <div>
            <SectionLabel n="01">Dispatch contact</SectionLabel>
            <Headline giant lines={dispatcher.name.split(' ')} className="mt-6 text-[clamp(3.6rem,18vw,7rem)] lg:text-[min(8.4vw,9.6rem)]" />
            <Reveal className="mt-5 mb-8 text-[1.1rem] leading-relaxed"><p><strong className="font-semibold text-ink">{dispatcher.role}.</strong> Contact {dispatcher.name.split(' ')[0]} about loads, pickups and deliveries.</p></Reveal>
            <Reveal delay={0.1}><ContactRows {...dispatcher} /></Reveal>
          </div>
        </div>
      </section>

      <section aria-label="Drivers" className="section-pad">
        <div className="shell">
          <SectionLabel n="02">Drivers contact</SectionLabel>
          <Headline lines={['Behind the wheel.']} className="mt-6 text-[clamp(2.2rem,5vw,5rem)]" />
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:mt-14 lg:gap-8">{drivers.map((d, i) => <DriverCard key={d.name} person={d} index={i} />)}</ul>
        </div>
      </section>
      <QuoteStrip lines={['Ready to', 'move it?']} text="Tell us what it is, where it is, and where it needs to be." />
    </>
  );
}
