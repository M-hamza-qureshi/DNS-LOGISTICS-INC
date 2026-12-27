import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useState, type RefObject } from 'react';
import { ROLL } from './Truck';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * pin:   desktop. Vertical scroll drives a pinned horizontal track.
 * swipe: phones and tablets. The same panels in a native, touch-scrolled row; nothing traps the page.
 * stack: reduced motion, or a window too short for the panels. A normal vertical page.
 */
export type Mode = 'pin' | 'swipe' | 'stack';
const queries = {
  calm: '(prefers-reduced-motion: reduce)',
  wide: '(min-width: 1024px)',
  tall: '(min-height: 600px)',
};
const readMode = (): Mode => {
  const is = (q: string) => matchMedia(q).matches;
  if (is(queries.calm)) return 'stack';
  if (!is(queries.wide)) return 'swipe';
  return is(queries.tall) ? 'pin' : 'stack';
};

export function useMode() {
  const [mode, setMode] = useState(readMode);
  useLayoutEffect(() => {
    const lists = Object.values(queries).map((q) => matchMedia(q));
    const update = () => setMode(readMode());
    lists.forEach((l) => l.addEventListener('change', update));
    return () => lists.forEach((l) => l.removeEventListener('change', update));
  }, []);
  return mode;
}

/** Returns a function that puts a truck at `x` and rolls its wheels for `travelled` pixels of road. */
function rig(el: HTMLElement) {
  const setX = gsap.quickSetter(el, 'x', 'px');
  const rims = gsap.quickSetter(el.querySelectorAll('[data-rim]'), 'rotation', 'deg');
  const body = gsap.quickSetter(el.querySelector('[data-body]'), 'y', 'px');
  return (x: number, travelled: number) => {
    const w = el.offsetWidth;
    setX(x);
    rims((travelled / (w * ROLL)) * 360);
    body(Math.sin(travelled / (w * 0.16)) * Math.min(1.6, w / 700));
  };
}

const clamp01 = gsap.utils.clamp(0, 1);

export function useJourney(root: RefObject<HTMLElement | null>, mode: Mode) {
  useLayoutEffect(() => {
    const section = root.current;
    if (!section || mode === 'stack') return;
    const $ = <T extends HTMLElement>(s: string) => section.querySelector<T>(s)!;
    const track = $('[data-track]');
    const panels = [...section.querySelectorAll<HTMLElement>('[data-panel]')];
    const small = $('[data-truck=small]');
    const line = $('[data-route]');
    const count = $('[data-count]');
    const bar = $('[data-bar]');
    const driveSmall = rig(small);
    const setLine = gsap.quickSetter(line, 'scaleX');
    const setBar = gsap.quickSetter(bar, 'scaleX');

    const progress = (dist: number, max: number, view: number) => {
      setBar(max ? clamp01(dist / max) : 0);
      let n = 1;
      panels.forEach((p, i) => { if (p.offsetLeft - dist <= view * 0.5) n = i + 1; });
      const text = String(n).padStart(2, '0');
      if (count.textContent !== text) count.textContent = text;
    };

    if (mode === 'swipe') {
      const onScroll = () => {
        const max = track.scrollWidth - track.clientWidth;
        const view = track.clientWidth;
        const p = max ? clamp01(track.scrollLeft / max) : 0;
        const w = small.offsetWidth;
        const x = gsap.utils.interpolate(-w * 0.45, view - w - 16, p);
        driveSmall(x, x + track.scrollLeft);
        setLine((x + w * 0.5) / view);
        progress(track.scrollLeft, max, view);
      };
      onScroll();
      track.addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll);
      return () => { track.removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
    }

    const big = $('[data-truck=big]');
    const haul = $('[data-haul]');
    const driveBig = rig(big);
    const pin = $('[data-pin]');
    const distance = () => track.scrollWidth - innerWidth;
    let layout = { max: 0, view: 0, enter: 0, leave: 0, w: 0, W: 0 };
    /**
     * The panel box is held in place by position: sticky, and the section is made exactly tall enough to scroll the
     * whole track past. GSAP's own pin swaps the box to position: fixed, which browsers score as a full-screen layout shift.
     */
    const reserve = () => { section.style.height = `${pin.offsetHeight + distance()}px`; };
    const measure = () => {
      const view = innerWidth;
      layout = {
        max: distance(), view, w: small.offsetWidth, W: big.offsetWidth,
        enter: haul.offsetLeft - view * 0.32,                       // the haul scene owns most of the screen
        leave: haul.offsetLeft + haul.offsetWidth - view * 0.6,    // and is about to leave it
      };
    };
    const easeIn = gsap.parseEase('sine.in');
    const easeOut = gsap.parseEase('sine.out');

    /** Every truck position is a pure function of how far the track has moved, so resizing or jumping never breaks it. */
    const place = (dist: number) => {
      const { max, view, enter, leave, w, W } = layout;
      let nose = 0;
      let x: number;
      if (dist < enter) {
        x = gsap.utils.interpolate(-w * 0.5, view + 24, easeIn(clamp01(dist / enter)));
        nose = x + w * 0.5;
      } else {
        x = gsap.utils.interpolate(-w - 24, view - w - view * 0.045, easeOut(clamp01((dist - leave) / (max - leave))));
        nose = x + w * 0.5;
      }
      driveSmall(x, x + dist);
      const bx = gsap.utils.interpolate(-W - 40, view + 40, clamp01((dist - enter) / (leave - enter)));
      driveBig(bx, bx + dist);
      gsap.set(big, { visibility: dist > enter && dist < leave ? 'visible' : 'hidden' });
      if (dist >= enter && dist <= leave) nose = bx + W * 0.5;
      setLine(clamp01(nose / view));
      progress(dist, max, view);
    };

    reserve();
    ScrollTrigger.addEventListener('refreshInit', reserve);
    const ctx = gsap.context(() => {
      measure();
      const travel = gsap.to(track, {
        x: () => -distance(), ease: 'none',
        onUpdate: () => place(-(gsap.getProperty(track, 'x') as number)),
        scrollTrigger: {
          id: 'journey', trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.7, invalidateOnRefresh: true,
          onRefresh: () => { measure(); place(-(gsap.getProperty(track, 'x') as number)); },
        },
      });
      place(0);

      section.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const by = Number(el.dataset.parallax);
        gsap.fromTo(el, { xPercent: by }, { xPercent: -by, ease: 'none', scrollTrigger: { trigger: el.parentElement, containerAnimation: travel, start: 'left right', end: 'right left', scrub: true } });
      });
      section.querySelectorAll<HTMLElement>('[data-zoom]').forEach((el) => {
        gsap.fromTo(el, { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el.parentElement, containerAnimation: travel, start: 'left right', end: 'right 45%', scrub: true } });
      });
      const words = section.querySelectorAll<HTMLElement>('[data-word]');
      gsap.fromTo(words, { opacity: 0.2 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: words[0].parentElement, containerAnimation: travel, start: 'left 88%', end: 'left 30%', scrub: true } });
      gsap.fromTo('[data-char]', { yPercent: 110 }, {
        yPercent: 0, ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: haul, containerAnimation: travel, start: 'left 85%', end: 'left 5%', scrub: true },
      });
    }, section);

    // Tabbing to a link in an off-screen panel scrolls the page to that panel instead of the clipped box.
    const onFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (!target.matches(':focus-visible')) return;
      const st = ScrollTrigger.getById('journey');
      if (!st) return;
      const r = target.getBoundingClientRect();
      if (r.left >= 0 && r.right <= innerWidth && scrollY >= st.start - 2) return;
      const left = r.left - (gsap.getProperty(track, 'x') as number);
      scrollTo({ top: st.start + gsap.utils.clamp(0, layout.max, left - innerWidth * 0.35), behavior: 'instant' });
    };
    section.addEventListener('focusin', onFocus);

    let alive = true;
    const refresh = () => { if (alive) ScrollTrigger.refresh(); };
    document.fonts.ready.then(refresh);
    // Panels have fixed proportions, but refresh once the page finishes loading in case anything moved.
    if (document.readyState !== 'complete') addEventListener('load', refresh, { once: true });

    return () => {
      alive = false;
      removeEventListener('load', refresh);
      section.removeEventListener('focusin', onFocus);
      ScrollTrigger.removeEventListener('refreshInit', reserve);
      ctx.revert();
      section.style.height = '';
    };
  }, [root, mode]);
}

/** Phones: one full-width pass of the truck, tied to ordinary vertical scrolling. No pinning. */
export function useCrossing(root: RefObject<HTMLElement | null>, active: boolean) {
  useLayoutEffect(() => {
    const section = root.current;
    if (!section || !active) return;
    const truck = section.querySelector<HTMLElement>('[data-truck]')!;
    const drive = rig(truck);
    const update = (p: number) => {
      const x = gsap.utils.interpolate(-truck.offsetWidth, innerWidth, p);
      drive(x, x * 1.6);
    };
    update(0);
    const state = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.to(state, { p: 1, ease: 'none', onUpdate: () => update(state.p), scrollTrigger: { trigger: section, start: 'top 85%', end: 'bottom 5%', scrub: 0.5 } });
    }, section);
    return () => ctx.revert();
  }, [root, active]);
}
