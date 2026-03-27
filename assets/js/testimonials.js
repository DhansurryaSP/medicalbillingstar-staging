/* =============================================================================
   MedicalBillingStar — testimonials.js  v3.0
   Matches screen recording reference:
     • Left column: sliding avatar list, active person always centred
     • Right column: large serif italic quote, fades + slides when changing
     • Continuous auto-rotation (5 s interval), pauses on hover/focus
     • IntersectionObserver — only runs when section is in view
   ============================================================================= */

(function () {
  'use strict';

  /* ─── Config ──────────────────────────────────────────────────────────── */
  var INTERVAL      = 4800;   // ms between rotations
  var FADE_MS       = 380;    // quote fade-out duration (matches CSS transition)
  var SLIDE_MS      = 650;    // track slide duration (matches CSS transition)

  /* ─── Quote data — one entry per person card (data-testimonial index) ── */
  var QUOTES = [
    {
      dropcap: 'W',
      text: 'ithin 90\u00a0days, our denial rate dropped from 14% to under 6%. The MBS team didn\u2019t just fix our billing\u00a0\u2014\u00a0they rebuilt our entire revenue cycle from the ground up.'
    },
    {
      dropcap: 'W',
      text: 'e recovered $1.8\u202fM in the first year from aged AR alone. Their team operates like an extension of ours\u00a0\u2014\u00a0proactive, transparent, and deeply committed to our success.'
    },
    {
      dropcap: 'T',
      text: 'he level of specialty knowledge is what sets them apart. They understand cardiology coding nuances that our previous vendor simply couldn\u2019t handle.'
    },
    {
      dropcap: 'B',
      text: 'een working with MedicalBillingStar for a number of years across a variety of specialties. They have my recommendation. They are a great team.'
    }
  ];

  /* ─── DOM ─────────────────────────────────────────────────────────────── */
  var section   = document.querySelector('.mbs-testimonials');
  if (!section) return;

  var track     = section.querySelector('.mbs-testimonials__timeline-track');
  var timeline  = section.querySelector('.mbs-testimonials__timeline');
  var persons   = Array.prototype.slice.call(
                    section.querySelectorAll('.mbs-testimonials__person')
                  );
  var quoteEl   = section.querySelector('.mbs-testimonials__quote-text');

  if (!track || !timeline || !persons.length || !quoteEl) return;

  /* ─── State ───────────────────────────────────────────────────────────── */
  var current   = 0;
  var timer     = null;
  var busy      = false;    // prevent double-activation during transition

  /* ─── Slide the track so activeIndex card is centred in the window ───── */
  function slideToActive(idx) {
    var viewH  = timeline.offsetHeight;
    var person = persons[idx];
    var pTop   = person.offsetTop;
    var pH     = person.offsetHeight;
    var offset = pTop + pH / 2 - viewH / 2;
    // Clamp so track never scrolls past its natural start/end
    var maxOff = track.scrollHeight - viewH;
    offset = Math.max(0, Math.min(offset, maxOff));
    track.style.transform = 'translateY(' + (-offset) + 'px)';
  }

  /* ─── Update person active classes ───────────────────────────────────── */
  function setActiveClass(idx) {
    persons.forEach(function (p, i) {
      if (i === idx) {
        p.classList.add('is-active');
      } else {
        p.classList.remove('is-active');
      }
    });
  }

  /* ─── Swap quote content ──────────────────────────────────────────────── */
  function setQuote(idx) {
    var q = QUOTES[idx] || QUOTES[0];
    quoteEl.innerHTML =
      '<span class="mbs-testimonials__dropcap">' + q.dropcap + '</span>' + q.text;
  }

  /* ─── Activate a person (with fade transition on quote) ──────────────── */
  function activate(idx) {
    if (busy) return;
    if (idx === current && persons[idx].classList.contains('is-active')) return;

    busy = true;

    // 1. Fade quote out
    quoteEl.classList.add('is-fading');

    // 2. After fade completes — swap content, slide, fade back in
    setTimeout(function () {
      current = idx;
      setActiveClass(idx);
      setQuote(idx);
      slideToActive(idx);

      // tiny rAF to let browser paint the new text before fading in
      requestAnimationFrame(function () {
        quoteEl.classList.remove('is-fading');
        // Unlock after slide + fade settle
        setTimeout(function () { busy = false; }, SLIDE_MS);
      });
    }, FADE_MS);
  }

  /* ─── Auto-rotation ───────────────────────────────────────────────────── */
  function next() {
    activate((current + 1) % persons.length);
  }

  function startTimer() {
    stopTimer();
    timer = setInterval(next, INTERVAL);
  }

  function stopTimer() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  /* ─── Pause on hover / focus ──────────────────────────────────────────── */
  section.addEventListener('mouseenter', stopTimer);
  section.addEventListener('mouseleave', startTimer);
  section.addEventListener('focusin',   stopTimer);
  section.addEventListener('focusout',  startTimer);

  /* ─── Click to jump ───────────────────────────────────────────────────── */
  persons.forEach(function (p, i) {
    p.addEventListener('click', function () {
      activate(i);
      // Reset timer so next auto-advance is a full interval away
      startTimer();
    });
  });

  /* ─── Init ────────────────────────────────────────────────────────────── */
  function init() {
    current = 0;
    setActiveClass(0);
    setQuote(0);

    // Wait two animation frames so layout heights are computed
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        slideToActive(0);
      });
    });
  }

  init();

  /* ─── Only auto-rotate when section is in viewport ───────────────────── */
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          startTimer();
        } else {
          stopTimer();
        }
      });
    }, { threshold: 0.25 });
    obs.observe(section);
  } else {
    startTimer();
  }

  /* ─── Recalculate on window resize ───────────────────────────────────── */
  var resizeTO;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTO);
    resizeTO = setTimeout(function () {
      slideToActive(current);
    }, 150);
  });

})();
