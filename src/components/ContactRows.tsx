import { Mail, Phone } from 'lucide-react';

const row = 'flex min-h-18 items-center gap-4 border-b border-line py-4 font-head font-semibold text-ink transition-colors duration-300 hover:text-burnt-text sm:gap-6';
const icon = 'size-6 shrink-0 text-orange';

/** One person's phone and email as large tap targets. Expects a US number. */
export function ContactRows({ phone, email }: { phone: string; email: string }) {
  return (
    <div className="border-t-2 border-ink">
      <a href={`tel:+1${phone.replace(/\D/g, '')}`} className={`${row} text-2xl tabular-nums lg:text-3xl`}><Phone aria-hidden className={icon} />{phone}</a>
      <a href={`mailto:${email}`} className={`${row} text-[clamp(1rem,4.4vw,1.4rem)] lg:text-[clamp(1.05rem,1.55vw,1.5rem)]`}><Mail aria-hidden className={icon} /><span className="min-w-0 [overflow-wrap:anywhere]">{email}</span></a>
    </div>
  );
}
