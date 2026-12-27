import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import seo from '@/data/seo.json';

const routes: Record<string, { title: string; description: string }> = seo;

/** Keeps head tags correct during client-side navigation. The build writes the same values into each page's HTML. */
export function useSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/(.)\/+$/, '$1');
    const meta = routes[path] ?? { title: 'Page not found | DNS Logistics Inc', description: 'This page does not exist.' };
    document.title = meta.title;
    const set = (selector: string, attr: string, value: string) => document.querySelector(selector)?.setAttribute(attr, value);
    set('meta[name="description"]', 'content', meta.description);
    set('meta[property="og:title"]', 'content', meta.title);
    set('meta[property="og:description"]', 'content', meta.description);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      canonical.href = new URL(path, canonical.href).href;
      set('meta[property="og:url"]', 'content', canonical.href);
    }
  }, [pathname]);
}
