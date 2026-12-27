import { m } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { ctaClass } from '@/components/Cta';
import { QuoteForm } from '@/components/QuoteForm';
import { Headline } from '@/components/Reveal';
import { company, mapEmbed, mapLink } from '@/data/company';
import { heavyEase } from '@/utils/motion';

/** The form is the page. It starts in the first screen, with the direct line beside it. */
export default function Contact() {
  return (
    <>
      <section className="bg-white pt-18 lg:bg-[linear-gradient(90deg,#fff_0_50%,var(--color-warm)_50%)] lg:pt-22">
        <div className="shell grid lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
          <div className="pt-10 pb-10 lg:sticky lg:top-19 lg:self-start lg:pt-[7svh] lg:pr-[3.5vw] lg:pb-[5svh]">
            <Headline as="h1" giant onLoad delay={0.1} lines={['Have freight', 'that needs', 'moving?']} accent={2} className="text-[clamp(3rem,15.2vw,8.5rem)] lg:text-[min(6.7vw,14svh,7.4rem)]" />
            <m.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease: heavyEase }}>
              <p className="mt-6 max-w-sm text-[1.05rem] leading-relaxed">Tell us about your shipment, and our team will review your transportation requirements.</p>
              <p className="mt-7 text-mute lg:mt-[5svh]">Or call {company.owner}</p>
              <a href={company.phoneHref} className="group relative mt-1 inline-block font-head text-[clamp(2rem,3vw,3rem)] font-bold tracking-tight whitespace-nowrap text-ink tabular-nums">{company.phone}<span aria-hidden className="absolute -bottom-1 left-0 h-1 w-full origin-left scale-x-[.18] bg-orange transition-transform duration-500 ease-out-heavy group-hover:scale-x-100" /></a>
              <p className="mt-7 flex gap-5 font-head font-medium text-ink tabular-nums"><span>MC #{company.mc}</span><span aria-hidden className="w-0.5 bg-orange" /><span>USDOT #{company.dot}</span></p>
            </m.div>
          </div>
          <div id="quote" className="bg-warm max-lg:-mx-[clamp(1.25rem,4.5vw,5rem)] lg:py-[4svh] lg:pl-[2.5vw]"><QuoteForm /></div>
        </div>
      </section>
      <section aria-label="Location" className="grid border-t border-line lg:h-[36rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="flex flex-col justify-between gap-10 bg-orange px-[clamp(1.25rem,4.5vw,5rem)] py-12 lg:py-16">
          <h2 className="industrial text-[clamp(3.4rem,16vw,6rem)] lg:text-[6.2vw]">Wellsville,<br />Utah</h2>
          <div><p className="font-head text-xl leading-snug font-semibold text-ink">{company.street}<br />{company.cityLine}</p>
            <a href={mapLink} target="_blank" rel="noreferrer" className={`${ctaClass('ink')} mt-6 sm:!w-auto`}>Get directions<ArrowUpRight aria-hidden className="size-5" /><span className="sr-only">(opens Google Maps)</span></a></div>
        </div>
        <iframe title="Map of 2794 W Highway 101, Wellsville, Utah" src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[24rem] w-full border-0 bg-concrete [filter:grayscale(1)_contrast(.95)] lg:h-full" />
      </section>
    </>
  );
}
