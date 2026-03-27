/**
 * MedicalBillingStar — hero-cinematic.js
 * ─────────────────────────────────────────────────────────────
 * Handles:
 *   · Entrance animation reveal (.is-revealed)
 *   · Subtle parallax on background media
 *   · Sound/play toggle button state
 */

(function () {
  'use strict';

  const hero     = document.querySelector('.ch-hero');
  const media    = document.querySelector('.ch-hero__media-img, .ch-hero__media-video');
  const soundBtn = document.getElementById('ch-sound-toggle');

  if (!hero) return;


  /* ══════════════════════════════════════════════════════════════
     1. ENTRANCE REVEAL
     Adds .is-revealed class after a short delay to trigger
     CSS entrance animations on headline, subtitle, controls, etc.
     ══════════════════════════════════════════════════════════════ */

  function revealHero() {
    requestAnimationFrame(function () {
      hero.classList.add('is-revealed');
    });
  }

  // Reveal after DOM is painted (slight delay for smoothness)
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(revealHero, 80);
  } else {
    window.addEventListener('DOMContentLoaded', function () {
      setTimeout(revealHero, 80);
    });
  }


  /* ══════════════════════════════════════════════════════════════
     2. PARALLAX SCROLL EFFECT
     Subtly moves the background media on scroll for cinematic depth.
     Uses requestAnimationFrame for smooth 60fps.
     ══════════════════════════════════════════════════════════════ */

  let ticking = false;

  function updateParallax() {
    if (!media) return;

    const scrollY    = window.scrollY;
    const heroHeight = hero.offsetHeight;

    // Only apply while hero is in viewport
    if (scrollY > heroHeight) {
      ticking = false;
      return;
    }

    // Parallax factor: move at 30% of scroll speed
    const translateY = scrollY * 0.3;
    // Scale stays at 1.08 base (set in CSS) — parallax is pure translation
    media.style.transform = 'scale(1.08) translateY(' + translateY + 'px)';

    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }

  // Respect reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && media) {
    window.addEventListener('scroll', onScroll, { passive: true });
  }


  /* ══════════════════════════════════════════════════════════════
     3. SOUND / PLAY TOGGLE
     Toggles aria-pressed and icon on the square control button.
     (Actual video/audio control can be wired to a real <video>.)
     ══════════════════════════════════════════════════════════════ */

  if (soundBtn) {
    let isMuted = true;

    soundBtn.addEventListener('click', function () {
      isMuted = !isMuted;

      // Update aria
      soundBtn.setAttribute('aria-pressed', String(!isMuted));
      soundBtn.setAttribute('aria-label', isMuted ? 'Unmute background' : 'Mute background');

      // Swap icon content
      const iconEl = soundBtn.querySelector('.ch-hero__ctrl-sq-icon');
      if (iconEl) {
        iconEl.textContent = isMuted ? '\u{1F507}' : '\u{1F50A}';
      }

      // If there's a real video, toggle mute
      const video = hero.querySelector('video');
      if (video) {
        video.muted = isMuted;
      }
    });
  }


  /* ══════════════════════════════════════════════════════════════
     4. INIT LOG
     ══════════════════════════════════════════════════════════════ */

  console.log('[MBS Hero] Cinematic hero initialised.');

}());
