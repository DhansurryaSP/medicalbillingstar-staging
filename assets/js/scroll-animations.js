/**
 * MedicalBillingStar — scroll-animations.js  v2.0
 * ─────────────────────────────────────────────────────────────
 * Premium scroll-triggered animation system.
 *
 * Features:
 *   · IntersectionObserver reveal for [data-reveal] elements
 *   · Animated counters for [data-counter] elements
 *   · Section parallax for [data-parallax] elements
 *   · Interactive tilt/magnetic hover for [data-tilt] elements
 *   · Smooth progress bar for visual engagement
 *
 * Respects prefers-reduced-motion.
 */

(function () {
  'use strict';

  /* ── Reduced motion — instant reveal, skip all animation ─── */
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    var all = document.querySelectorAll('[data-reveal]');
    for (var i = 0; i < all.length; i++) all[i].classList.add('is-revealed');
    return;
  }


  /* =================================================================
     1. SCROLL REVEAL — IntersectionObserver
     ================================================================= */

  var revealObserver = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        entries[i].target.classList.add('is-revealed');
        revealObserver.unobserve(entries[i].target);
      }
    }
  }, {
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.08
  });

  var revealTargets = document.querySelectorAll('[data-reveal]');
  for (var i = 0; i < revealTargets.length; i++) {
    revealObserver.observe(revealTargets[i]);
  }


  /* =================================================================
     2. ANIMATED COUNTERS — [data-counter]
     ================================================================= */

  var counterEls = document.querySelectorAll('[data-counter]');

  if (counterEls.length) {
    var counterObs = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          animateCounter(entries[i].target);
          counterObs.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.3 });

    for (var i = 0; i < counterEls.length; i++) counterObs.observe(counterEls[i]);
  }

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-counter'));
    var suffix = el.getAttribute('data-suffix') || '';
    var prefix = el.getAttribute('data-prefix') || '';
    var duration = 2000;
    var startTime = null;

    function ease(t) { return 1 - Math.pow(1 - t, 4); }

    function tick(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var val = target * ease(progress);
      var str = target % 1 === 0 ? Math.round(val).toString() : val.toFixed(1);
      el.textContent = prefix + str + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }


  /* =================================================================
     3. SECTION PARALLAX — [data-parallax]
     Uses rAF for smooth 60fps parallax on scroll.
     ================================================================= */

  var parallaxEls = document.querySelectorAll('[data-parallax]');
  var ticking = false;

  function updateParallax() {
    var scrollY = window.pageYOffset;
    var viewH = window.innerHeight;

    for (var i = 0; i < parallaxEls.length; i++) {
      var el = parallaxEls[i];
      var rect = el.getBoundingClientRect();
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;

      // Only animate when visible
      if (rect.bottom > 0 && rect.top < viewH) {
        var centre = rect.top + rect.height / 2 - viewH / 2;
        var offset = centre * speed * -1;
        el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
      }
    }
    ticking = false;
  }

  if (parallaxEls.length) {
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateParallax);
      }
    }, { passive: true });
  }


  /* =================================================================
     4. INTERACTIVE TILT — [data-tilt]
     Subtle 3D tilt on hover for premium card feel.
     ================================================================= */

  var tiltCards = document.querySelectorAll('[data-tilt]');

  for (var i = 0; i < tiltCards.length; i++) {
    (function (card) {
      var maxTilt = parseFloat(card.getAttribute('data-tilt')) || 4;

      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width;
        var y = (e.clientY - rect.top) / rect.height;
        var rotateX = (0.5 - y) * maxTilt;
        var rotateY = (x - 0.5) * maxTilt;
        card.style.transform =
          'perspective(800px) rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg) translateY(-3px)';
      });

      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    })(tiltCards[i]);
  }


  /* =================================================================
     5. SCROLL PROGRESS INDICATOR
     Thin accent line at top of viewport showing page scroll progress.
     ================================================================= */

  var progressBar = document.createElement('div');
  progressBar.setAttribute('aria-hidden', 'true');
  progressBar.style.cssText =
    'position:fixed;top:0;left:0;height:2px;width:0%;' +
    'background:linear-gradient(90deg,#B8602A,#C97A4A);' +
    'z-index:10000;pointer-events:none;transition:width 120ms linear;';
  document.body.appendChild(progressBar);

  function updateProgress() {
    var scrollTop = window.pageYOffset;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct.toFixed(1) + '%';
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();


}());
