import { useEffect, type DependencyList, type RefObject } from "react";

type Gsap = typeof import("gsap").gsap;
type ScrollTriggerType = typeof import("gsap/ScrollTrigger").ScrollTrigger;
type Loaded = { gsap: Gsap; ScrollTrigger: ScrollTriggerType };

let loading: Promise<Loaded> | null = null;

/** Loads the animation library in the browser only, once. */
export function loadGsap(): Promise<Loaded> {
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, s]) => {
    g.gsap.registerPlugin(s.ScrollTrigger);
    return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
  });
  return loading;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Runs scroll animations scoped to an element and cleans them up on unmount.
 * Visitors who prefer reduced motion get the static page: setup never runs.
 */
export function useScrollMotion(
  ref: RefObject<HTMLElement | null>,
  setup: (tools: Loaded, el: HTMLElement) => void,
  deps: DependencyList = [],
) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;
    void loadGsap().then((tools) => {
      const el = ref.current;
      if (cancelled || !el) return;
      ctx = tools.gsap.context(() => setup(tools, el), el);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
