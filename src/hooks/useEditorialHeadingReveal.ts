import { useEffect } from 'react';

const EDITORIAL_HEADING_SELECTOR =
  'main h1.font-serif-editorial, main h2.font-serif-editorial, main h3.font-serif-editorial, main h4.font-serif-editorial';

/**
 * Observes below-the-fold .font-serif-editorial headings and reveals them once
 * with a GPU-composited opacity + 16px upward slide as they enter the viewport.
 * Above-the-fold headings animate cleanly on mount, modals/dialogs are excluded,
 * and prefers-reduced-motion bypasses all hiding cleanly.
 */
export function useEditorialHeadingReveal(routeKey: string) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      document.querySelectorAll<HTMLElement>(EDITORIAL_HEADING_SELECTOR).forEach((el) => {
        el.classList.remove('aegis-heading-reveal-pending');
        el.classList.add('aegis-heading-reveal-visible');
      });
      return;
    }

    const revealed = new WeakSet<Element>();

    const revealHeading = (el: HTMLElement) => {
      if (revealed.has(el)) return;
      revealed.add(el);
      el.classList.remove('aegis-heading-reveal-pending');
      el.classList.add('aegis-heading-reveal-visible');
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            revealHeading(target);
            observer.unobserve(target);
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -16px 0px'
      }
    );

    const registerHeading = (el: HTMLElement) => {
      if (
        el.classList.contains('aegis-hero-heading-reveal') ||
        el.hasAttribute('data-hero-immediate') ||
        el.closest('[role="dialog"]') ||
        revealed.has(el)
      ) {
        return;
      }

      const rect = el.getBoundingClientRect();
      const inInitialViewport =
        rect.height > 0 && rect.top < window.innerHeight * 0.96 && rect.bottom > 0;

      if (inInitialViewport) {
        el.classList.add('aegis-heading-reveal-pending');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => revealHeading(el));
        });
      } else {
        el.classList.add('aegis-heading-reveal-pending');
        observer.observe(el);
      }
    };

    const scanMainHeadings = () => {
      document.querySelectorAll<HTMLElement>(EDITORIAL_HEADING_SELECTOR).forEach(registerHeading);
    };

    scanMainHeadings();

    const mainEl = document.querySelector('main');
    const mutationObserver = mainEl
      ? new MutationObserver(() => {
          scanMainHeadings();
        })
      : null;

    if (mainEl && mutationObserver) {
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }

    // Defensive sweep ensuring no visible or layout-hidden heading stays stuck invisible
    const safetyTimer = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>('.aegis-heading-reveal-pending').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) {
          revealHeading(el);
          observer.unobserve(el);
        }
      });
    }, 950);

    return () => {
      window.clearTimeout(safetyTimer);
      observer.disconnect();
      mutationObserver?.disconnect();
    };
  }, [routeKey]);
}
