import { ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { company, mapLink, nav } from '@/data/company';
import { Logo } from './Logo';

const link = 'group relative inline-flex min-h-10 items-center font-head text-lg font-medium text-ink';
const rule = 'absolute bottom-1 left-0 h-0.5 w-full origin-left scale-x-0 bg-orange transition-transform duration-500 ease-out-heavy group-hover:scale-x-100';
const title = 'text-sm text-mute';
const banded = ['/about', '/fleet', '/services', '/safety', '/team'];

export function Footer() {
  const { pathname } = useLocation();
  return (
    <footer className="relative bg-white">
      {/* Step deck profile as the edge: solid under the orange band, a line everywhere else. */}
      <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className="-mt-px block h-6 w-full sm:h-10" aria-hidden>
        {banded.includes(pathname) ? <path d="M0 0H1440V40H288V2H0z" fill="#E87524" /> : <path d="M0 2H288V38H1440" fill="none" stroke="#E87524" strokeWidth="3" vectorEffect="non-scaling-stroke" />}
      </svg>
      <div className="shell grid gap-12 pt-14 md:grid-cols-[1.5fr_1.3fr_1fr] lg:pt-20">
        <div>
          <Logo />
          <p className="mt-6 max-w-xs leading-relaxed">{company.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <h2 className={title}>Pages</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-6">
            {nav.map(({ to, label }) => <li key={to}><Link to={to} className={link}>{label === 'About' ? 'About Us' : label}<span className={rule} /></Link></li>)}
          </ul>
        </nav>
        <div>
          <h2 className={title}>Company</h2>
          <p className="mt-3 font-head text-lg leading-10 font-medium text-ink tabular-nums">MC #{company.mc}<br />USDOT #{company.dot}</p>
          <a href={mapLink} target="_blank" rel="noreferrer" className="group mt-2 inline-flex gap-3 font-head text-lg leading-snug font-medium text-ink hover:text-burnt-text"><span>{company.street}<br />{company.cityLine}</span><ArrowUpRight aria-hidden className="size-5 shrink-0 text-orange transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /><span className="sr-only"> (opens Google Maps)</span></a>
        </div>
      </div>
      <div className="shell pt-10 lg:pt-14">
        <a href={company.phoneHref} className="industrial block text-[min(13.9vw,16.6rem)] !leading-[1.05] whitespace-nowrap tabular-nums transition-colors duration-500 hover:text-orange">{company.phone}</a>
      </div>
      <div className="shell"><div className="mt-6 flex flex-col gap-x-8 gap-y-3 border-t border-line py-7 pb-24 text-sm text-mute sm:pb-7 md:flex-row md:items-center">
        <p className="md:mr-auto">© {new Date().getFullYear()} {company.name}. Some truck images are representative.</p>
        <div className="flex gap-6"><Link to="/privacy" className="py-2 hover:text-ink">Privacy Policy</Link><Link to="/terms" className="py-2 hover:text-ink">Terms &amp; Conditions</Link></div>
      </div></div>
    </footer>
  );
}
