import { m, useMotionValueEvent, useScroll } from 'framer-motion';
import { Phone } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { company, quoteLink } from '@/data/company';

/** Phones only: call and quote stay within thumb reach once the hero is behind you. Steps aside while the homepage truck is driving. */
export function MobileActions() {
  const { pathname } = useLocation();
  const { scrollY, scrollYProgress } = useScroll();
  const [show, setShow] = useState(false);
  const update = () => {
    const story = document.getElementById('journey')?.getBoundingClientRect();
    const driving = !!story && story.top < innerHeight * 0.45 && story.bottom > innerHeight * 0.8;
    setShow(!driving && scrollY.get() > 600 && scrollYProgress.get() < 0.96);
  };
  useMotionValueEvent(scrollY, 'change', update);
  if (pathname === '/contact') return null;
  return (
    <m.div inert={!show} initial={false} animate={{ y: show ? 0 : '110%' }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] sm:hidden">
      <a href={company.phoneHref} className="flex h-14 items-center justify-center gap-2 font-head font-semibold text-ink"><Phone aria-hidden className="size-4 text-orange" />Call</a>
      <Link to={quoteLink()} className="flex h-14 items-center justify-center bg-orange font-head font-semibold text-ink">Request a Quote</Link>
    </m.div>
  );
}
