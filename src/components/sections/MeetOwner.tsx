import { company } from '@/data/company';
import { ContactRows } from '../ContactRows';
import { Picture } from '../Picture';
import { Headline, Reveal } from '../Reveal';
import { SectionLabel } from '../SectionLabel';

/** Last section on the homepage: who you are dealing with and how to reach them. */
export function MeetOwner() {
  return (
    <section id="owner" className="section-pad bg-warm">
      <div className="shell grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[7vw]">
        <Reveal className="mx-auto w-full max-w-[21rem] lg:max-w-[min(32rem,60svh)]">
          <Picture name="owner" sizes="(min-width: 1024px) 32rem, 21rem" className="aspect-square h-auto w-full rounded-full" />
        </Reveal>
        <div>
          <SectionLabel n="07">Meet the owner</SectionLabel>
          <Headline giant lines={company.owner.split(' ')} className="mt-6 text-[clamp(3.6rem,18vw,7rem)] lg:text-[min(8.4vw,9.6rem)]" />
          <Reveal className="mt-6 text-[1.1rem] leading-relaxed"><p>Owner of {company.name}. Call or email directly about your freight.</p></Reveal>
          <Reveal delay={0.1} className="mt-8"><ContactRows phone={company.phone} email={company.ownerEmail} /></Reveal>
        </div>
      </div>
    </section>
  );
}
