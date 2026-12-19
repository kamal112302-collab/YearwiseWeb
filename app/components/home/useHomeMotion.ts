import { useEffect, useRef } from "react";

const EASE_OUT_STRONG = "cubic-bezier(0.215, 0.61, 0.355, 1)";
const EASE_OUT = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";

export function useHomeMotion() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animations: Animation[] = [];

    // ── Hero text entrance ──
    root.querySelectorAll<HTMLElement>("[data-hero]").forEach((el, i) => {
      animations.push(
        el.animate(
          [{ opacity: 0, transform: "translateY(30px)" }, { opacity: 1, transform: "none" }],
          { duration: 900, delay: i * 100, easing: EASE_OUT_STRONG, fill: "backwards" },
        ),
      );
    });

    // ── Hero photo scale entrance ──
    const heroPhoto = root.querySelector<HTMLElement>("[data-hero-photo]");
    if (heroPhoto) {
      animations.push(
        heroPhoto.animate([{ transform: "scale(1.12)" }, { transform: "none" }], { duration: 1600, easing: EASE_OUT }),
      );
    }

    // ── Scroll reveal for all [data-reveal] ──
    const reveal = (el: HTMLElement) => {
      el.style.removeProperty("opacity");
      animations.push(
        el.animate(
          [{ opacity: 0, transform: "translateY(36px)" }, { opacity: 1, transform: "none" }],
          { duration: 850, easing: EASE_OUT },
        ),
      );
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          reveal(entry.target as HTMLElement);
        }
      },
      // Huge top margin so sections skipped by a fast scroll or jump still count as revealed.
      { rootMargin: "100000px 0px -12% 0px" },
    );
    const revealEls = root.querySelectorAll<HTMLElement>("[data-reveal]");
    revealEls.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.88) return;
      el.style.opacity = "0";
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
      animations.forEach((a) => a.cancel());
      revealEls.forEach((el) => el.style.removeProperty("opacity"));
    };
  }, []);

  return rootRef;
}
