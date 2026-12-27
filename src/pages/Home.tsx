import { Suspense, lazy } from 'react';
import { Hero } from '@/components/sections/Hero';
import { MeetOwner } from '@/components/sections/MeetOwner';

/** GSAP only ships with this chunk, so the vertical pages never download it. */
const Journey = lazy(() => import('@/components/journey/Journey').then((x) => ({ default: x.Journey })));

/** The only page with horizontal scrolling. Everything it needs lives in components/journey. */
export function Home() {
  return <><Hero /><Suspense fallback={<div className="min-h-screen" />}><Journey /></Suspense><MeetOwner /></>;
}
