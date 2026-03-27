/**
 * MedicalBillingStar — sections.js
 * ─────────────────────────────────────────────────────────────
 * Handles:
 *   · Scroll-reveal animations for section content
 *   · IntersectionObserver-based visibility detection
 *   · Respects prefers-reduced-motion
 */

(function () {
  'use strict';

  /* ══════════════════════════════════════════════════════════════
     SCROLL REVEAL — IntersectionObserver
     Adds .is-visible class when elements scroll into viewport.
     ══════════════════════════════════════════════════════════════ */

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // If reduced motion, make everything visible immediately
  if (prefersReducedMotion) {
    document.querySelectorAll('.mbs-services__intro, .mbs-services__item').forEach(function (el) {
      el.classList.add('is-visible');
    });
    return;
  }

  // Observer config: trigger when 15% of the element is visible
  var observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.15
  };

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // Once revealed, stop observing
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all revealable elements
  document.querySelectorAll('.mbs-services__intro, .mbs-services__item').forEach(function (el) {
    observer.observe(el);
  });

  console.log('[MBS Sections] Scroll-reveal initialised.');

}());
