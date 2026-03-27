/**
 * MedicalBillingStar — animations.js
 * Intersection Observer-based scroll reveal.
 * Degrades gracefully if IntersectionObserver not supported.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  if (!('IntersectionObserver' in window)) return;

  // Mark elements with data-animate for scroll-triggered entrance
  const animatables = document.querySelectorAll(
    '.card, .feature-item, .process-step, [data-animate]'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.1,
  });

  animatables.forEach((el, i) => {
    el.style.setProperty('--anim-delay', `${i * 60}ms`);
    el.classList.add('will-animate');
    observer.observe(el);
  });

  // — Animated counter for stat numbers —
  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => counterObserver.observe(el));

  function animateCounter(el) {
    const target  = parseFloat(el.dataset.count);
    const suffix  = el.dataset.suffix || '';
    const prefix  = el.dataset.prefix || '';
    const duration = 1800;
    const start   = performance.now();

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      const value    = target * eased;
      el.textContent = prefix + (Number.isInteger(target)
        ? Math.floor(value).toLocaleString()
        : value.toFixed(1)) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

});
