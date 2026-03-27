/**
 * MedicalBillingStar — menu.js
 * Mobile nav toggle + mega menu keyboard accessibility.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  const toggle = document.getElementById('nav-toggle');
  const menu   = document.getElementById('navbar-menu');

  if (!toggle || !menu) return;

  // — Mobile hamburger toggle —
  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    toggle.classList.toggle('active', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // — Close on outside click —
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) {
      menu.classList.remove('is-open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // — Close on Escape key —
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      toggle.focus();
    }
  });

  // — Mega menu accordion on mobile —
  const navItems = document.querySelectorAll('.navbar__item');
  navItems.forEach(item => {
    const link = item.querySelector('.navbar__link[aria-haspopup]');
    if (!link) return;

    link.addEventListener('click', (e) => {
      // Only intercept on mobile
      if (window.innerWidth < 1024) {
        e.preventDefault();
        const isOpen = item.classList.toggle('is-open');
        link.setAttribute('aria-expanded', String(isOpen));
      }
    });
  });

});
