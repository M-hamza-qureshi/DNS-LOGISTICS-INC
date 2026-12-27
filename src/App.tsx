import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SiteLayout } from '@/layouts/SiteLayout';
import { Home } from '@/pages/Home';

const About = lazy(() => import('@/pages/About'));
const Fleet = lazy(() => import('@/pages/Fleet'));
const Services = lazy(() => import('@/pages/Services'));
const Safety = lazy(() => import('@/pages/Safety'));
const Team = lazy(() => import('@/pages/Team'));
const Contact = lazy(() => import('@/pages/Contact'));
const Privacy = lazy(() => import('@/pages/Legal').then((x) => ({ default: x.Privacy })));
const Terms = lazy(() => import('@/pages/Legal').then((x) => ({ default: x.Terms })));
const NotFound = lazy(() => import('@/pages/NotFound'));

export function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="fleet" element={<Fleet />} />
              <Route path="services" element={<Services />} />
              <Route path="safety" element={<Safety />} />
              <Route path="team" element={<Team />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MotionConfig>
    </LazyMotion>
  );
}
