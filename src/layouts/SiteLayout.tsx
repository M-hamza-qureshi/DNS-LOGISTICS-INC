import { m } from 'framer-motion';
import { Suspense, useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Loader } from '@/components/Loader';
import { MobileActions } from '@/components/MobileActions';
import { useSeo } from '@/hooks/useSeo';

/** Mounted with each page, so anchors exist by the time it runs. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const lastPath = useRef<string | null>(null);
  useLayoutEffect(() => {
    const samePage = lastPath.current === pathname;
    lastPath.current = pathname;
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (target) target.scrollIntoView({ behavior: samePage ? 'smooth' : 'instant' });
    else if (type !== 'POP') window.scrollTo({ top: 0, behavior: samePage ? 'smooth' : 'instant' });
  }, [pathname, hash, key, type]);
  return null;
}

export function SiteLayout() {
  const { pathname, key } = useLocation();
  useSeo();
  // Pages fade in when you move between them. The first one shows at once, so nobody waits on an animation.
  const first = key === 'default';
  return (
    <>
      <a href="#main" className="label fixed top-3 left-3 z-[110] -translate-y-20 bg-orange px-5 py-3 text-ink focus:translate-y-0">Skip to content</a>
      <Loader />
      <Header />
      <Suspense fallback={<div className="min-h-screen" />}>
        <m.main id="main" tabIndex={-1} key={pathname} className="overflow-x-clip outline-none" initial={first ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          <Outlet />
        </m.main>
        <ScrollManager />
        <m.span aria-hidden key={`sweep-${pathname}`} className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-orange" initial={{ scaleX: 0, opacity: 1 }} animate={{ scaleX: 1, opacity: 0 }} transition={{ scaleX: { duration: 0.6, ease: 'easeInOut' }, opacity: { duration: 0.3, delay: 0.55 } }} />
        <Footer />
      </Suspense>
      <MobileActions />
    </>
  );
}
