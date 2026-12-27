import { TextLink } from '@/components/Cta';
import { Cutout } from '@/components/Cutout';
import { Picture } from '@/components/Picture';
import { Headline, ImageReveal, Reveal } from '@/components/Reveal';
import { RollingTruck } from '@/components/RollingTruck';
import { SectionLabel } from '@/components/SectionLabel';
import { CompanyDetails, QuoteStrip } from '@/components/sections/ContactBand';
import { reasons } from '@/data/content';

export default function About() {
  return (
    <>
      <section className="relative flex flex-col overflow-hidden pt-18 lg:min-h-svh lg:pt-22">
        <div className="shell grid flex-1 gap-x-10 gap-y-7 pt-10 pb-10 lg:grid-cols-[1fr_auto] lg:pt-[7svh]">
          <Headline as="h1" giant onLoad delay={0.1} lines={['A transportation', 'company built', 'around experience.']} accent={2} className="text-[clamp(2.3rem,11.6vw,7rem)] lg:text-[min(7.4vw,15svh,8.6rem)]" />
          <p className="max-w-md text-[1.05rem] leading-relaxed lg:w-[min(24vw,29rem)] lg:pt-2 lg:text-lg">DNS Logistics Inc is a transportation company based in Wellsville, Utah, focused on step deck, hotshot step deck and power only freight.</p>
        </div>
        <RollingTruck sizes="(min-width: 1024px) 76vw, 124vw" className="relative z-10 -mb-[3px] ml-[-30vw] w-[124vw] lg:ml-[6vw] lg:w-[min(76vw,150svh)]" />
        <div aria-hidden className="road h-14 pt-6 lg:h-[8svh] lg:pt-[3svh]"><div className="lane" /></div>
      </section>

      <section className="section-pad">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-0">
          <ImageReveal className="aspect-[4/5] lg:col-span-5 lg:-ml-[4.5vw]"><Picture name="grille" sizes="(min-width: 1024px) 44vw, 92vw" className="h-full w-full" /></ImageReveal>
          <div className="lg:col-span-6 lg:col-start-7 lg:self-center">
            <SectionLabel n="01">Who we are</SectionLabel>
            <Headline lines={['Built to haul.', 'Driven to deliver.']} className="mt-7 text-[clamp(2.2rem,4.4vw,4.8rem)]" />
            <Reveal className="mt-8 max-w-xl space-y-5 text-[1.05rem] leading-relaxed lg:text-lg">
              <p className="font-medium text-ink">At DNS Logistics Inc, we understand that every shipment matters. We focus on dependable transportation solutions backed by specialized equipment, professional service, and a commitment to reliability.</p>
              <p>Our equipment is chosen for freight that doesn’t belong in a standard box: machinery, construction equipment, industrial materials. When you already have the trailer, our power only service brings the tractor.</p>
              <p>We match the load to the equipment first. If your freight isn’t a fit for what we run, we’ll tell you.</p>
            </Reveal>
            <Reveal className="mt-6"><TextLink to="/fleet">See the equipment</TextLink></Reveal>
          </div>
        </div>
      </section>

      <section className="section-pad bg-warm">
        <div className="shell">
          <SectionLabel n="02">How we work</SectionLabel>
          <Headline lines={['The right equipment.', 'The right approach.']} className="mt-7 text-[clamp(2rem,5vw,5.4rem)]" />
        </div>
        <ul className="mt-12 border-t-2 border-ink lg:mt-16">
          {reasons.map(({ title, text }) => (
            <li key={title} className="group relative border-b border-ink/15">
              <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-orange transition-transform duration-500 ease-out-heavy group-hover:scale-y-100" />
              <Reveal className="shell relative grid gap-x-10 gap-y-3 py-7 lg:grid-cols-[1.7fr_1fr] lg:items-center lg:py-8">
                <h3 className="industrial text-[clamp(2rem,9vw,2.6rem)] !leading-[1.05] transition-transform duration-500 ease-out-heavy lg:text-[4.1vw] lg:group-hover:translate-x-5">{title}</h3>
                <p className="max-w-md leading-relaxed transition-colors duration-300 group-hover:text-ink lg:text-lg">{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="section-pad overflow-hidden">
        <div className="shell grid items-end gap-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-[6vw]">
          <div className="relative max-lg:order-last">
            <span aria-hidden className="absolute inset-y-0 right-[14%] -left-[8vw] top-[26%] bg-concrete" />
            <Reveal className="relative pt-2 pb-[7%] lg:-ml-[2vw]"><Cutout name="on-the-road" sizes="(min-width: 1024px) 56vw, 92vw" /></Reveal>
          </div>
          <div>
            <SectionLabel n="03">Company details</SectionLabel>
            <Headline lines={['DNS Logistics', 'Inc']} className="mt-7 mb-8 text-[clamp(2rem,3.2vw,3.4rem)]" />
            <CompanyDetails />
          </div>
        </div>
      </section>
      <QuoteStrip lines={['Let’s talk', 'about your load.']} text="Send the details or call us directly." />
    </>
  );
}
