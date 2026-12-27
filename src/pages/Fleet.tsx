import { Counter } from '@/components/Counter';
import { Cta } from '@/components/Cta';
import { FreightFit } from '@/components/diagrams/FreightFit';
import { ProfileDiagram } from '@/components/diagrams/ProfileDiagram';
import { Picture } from '@/components/Picture';
import { Headline, Reveal } from '@/components/Reveal';
import { SectionLabel } from '@/components/SectionLabel';
import { QuoteStrip } from '@/components/sections/ContactBand';
import { FleetShowcase } from '@/components/sections/FleetShowcase';
import { quoteLink } from '@/data/company';
import { fleet, type FleetUnit } from '@/data/content';

const names: Record<string, string[]> = { 'step-deck-53': ['53 FT', 'step deck'], hotshot: ['50 FT', 'hotshot'], 'power-only': ['Power', 'only'] };
const rows: Record<string, [string, string | number, string?][]> = {
  'step-deck-53': [['Lower deck', 43, 'FT'], ['Upper deck', 10, 'FT'], ['Trailer length', 53, 'FT'], ['Maximum weight', 47000, 'LBS']],
  hotshot: [['Truck', 'Dodge Ram 5500'], ['Upper deck', 10, 'FT'], ['Lower deck', 40, 'FT'], ['Total deck length', 50, 'FT'], ['Weight capacity', 20000, 'LBS']],
  'power-only': [['Tractor', 'Kenworth T680'], ['Cab', 'Sleeper'], ['You provide', 'Compatible trailer'], ['Trailer can be', 'Loaded or empty']],
};

/** Spec sheet: the story stays put on the left while the drawing and the numbers pass on the right. */
function Unit({ unit, index }: { unit: FleetUnit; index: number }) {
  return (
    <section id={unit.id} className={`section-pad ${index % 2 ? 'bg-warm' : 'bg-white'}`}>
      <div className="shell grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-[5vw]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionLabel n={`0${index + 1}`}>{unit.name}</SectionLabel>
          <Headline giant lines={names[unit.id]} className="mt-6 text-[clamp(4rem,19vw,8rem)] lg:text-[min(7.1vw,8.6rem)]" />
          <Reveal className="mt-7 max-w-md text-[1.05rem] leading-relaxed">
            <p className="font-medium text-ink">{unit.description}</p><p className="mt-4">{unit.suits}</p>
            <Cta to={quoteLink(unit.equipment)} className="mt-8 w-full sm:w-auto">Quote this equipment</Cta>
          </Reveal>
        </div>
        <div>
          <Reveal><Picture name={unit.image} sizes="(min-width: 1024px) 58vw, 92vw" className="aspect-[16/9] w-full" /></Reveal>
          <Reveal className="mt-10 lg:mt-14">{unit.id === 'hotshot' ? <FreightFit /> : <ProfileDiagram kind={unit.id as 'step-deck-53' | 'power-only'} />}</Reveal>
          <dl className="mt-10 border-t-2 border-ink lg:mt-14">
            {rows[unit.id].map(([k, v, u]) => (
              <Reveal key={k} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line py-4 lg:py-5"><dt className="text-lg">{k}</dt><dd className="industrial text-[1.9rem] lg:text-[3.4rem]">{typeof v === 'number' ? <Counter to={v} /> : v}{u && <span className="text-orange"> {u}</span>}</dd></Reveal>
            ))}
          </dl>
          <div className="mt-10 grid gap-x-12 gap-y-10 lg:mt-14 xl:grid-cols-2">
            {([['About the equipment', unit.features], ['Before you book', unit.plan]] as const).map(([title, items]) => (
              <Reveal key={title}>
                <h3 className="heading text-2xl">{title}</h3>
                <ul className="mt-5 space-y-3.5">{items.map((t) => <li key={t} className="relative pl-7 leading-relaxed before:absolute before:top-[0.72em] before:left-0 before:h-0.5 before:w-4 before:bg-orange">{t}</li>)}</ul>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Fleet() {
  return (
    <>
      <FleetShowcase />
      {fleet.map((unit, i) => <Unit key={unit.id} unit={unit} index={i} />)}
      <QuoteStrip lines={['Not sure', 'what you need?']} text="Give us the dimensions and weight. We’ll help work out which setup fits." equipment="Not Sure / Need Assistance" truck="fleet-hotshot" />
    </>
  );
}
