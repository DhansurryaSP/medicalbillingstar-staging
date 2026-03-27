/**
 * MedicalBillingStar — header.js
 * Planhat-exact header interaction replication
 * ─────────────────────────────────────────────────────────────
 * Handles:
 *   · Hover-intent mega menu open/close (60ms open / 150ms close delay)
 *   · +/– indicator toggle on trigger buttons
 *   · Full-page overlay management
 *   · Keyboard navigation (Escape to close, Tab trap on mobile)
 *   · Click outside to close
 *   · Scroll: close mega on scroll · add .is-scrolled on header bar
 *   · Mobile drawer open/close with accordion sub-menus
 *   · Focus trap inside mobile drawer
 */

(function () {
  'use strict';

  /* ══════════════════════════════════════════════════════════════
     DOM REFERENCES
     ══════════════════════════════════════════════════════════════ */

  const header       = document.getElementById('mbs-header');
  const overlay      = document.getElementById('mbs-overlay');
  const hamburger    = document.getElementById('mbs-hamburger');
  const drawer       = document.getElementById('mbs-mobile-drawer');
  const drawerClose  = document.getElementById('mbs-drawer-close');

  if (!header) return; // Guard: abort if header not in DOM

  const navItems     = header.querySelectorAll('.mbs-nav__item--has-mega');
  const megaPanels   = header.querySelectorAll('.mbs-mega');
  const navTriggers  = header.querySelectorAll('.mbs-nav__trigger');


  /* ══════════════════════════════════════════════════════════════
     STATE
     ══════════════════════════════════════════════════════════════ */

  let openMegaId      = null;   // ID of currently open mega panel
  let openTimer       = null;   // setTimeout for delayed open
  let closeTimer      = null;   // setTimeout for delayed close
  const OPEN_DELAY    = 60;     // ms — Planhat-style intentional hover
  const CLOSE_DELAY   = 150;    // ms — grace period to move into mega


  /* ══════════════════════════════════════════════════════════════
     SCROLL DETECTION
     Adds .is-scrolled to header once page scrolls past threshold.
     ══════════════════════════════════════════════════════════════ */

  /**
   * Scroll threshold: use the hero height if a cinematic hero exists,
   * otherwise fall back to a small pixel threshold. This makes the
   * header stay transparent over the hero and switch to white only
   * when content below the hero becomes visible.
   */
  function getScrollThreshold() {
    var hero = document.querySelector('.ch-hero');
    if (hero) {
      // Trigger slightly before the hero fully scrolls out (90% of height)
      return hero.offsetHeight * 0.85;
    }
    return 10;
  }

  var scrollThreshold = getScrollThreshold();

  function handleScroll() {
    var scrolled = window.scrollY > scrollThreshold;
    header.classList.toggle('is-scrolled', scrolled);

    // Close mega on scroll past a small threshold
    if (window.scrollY > 10 && openMegaId) {
      closeMega();
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  // Run once on init to set correct state if page loads mid-scroll
  handleScroll();

  // Recalc threshold on resize (hero height may change)
  window.addEventListener('resize', function () {
    scrollThreshold = getScrollThreshold();
  }, { passive: true });


  /* ══════════════════════════════════════════════════════════════
     MEGA MENU — OPEN / CLOSE
     ══════════════════════════════════════════════════════════════ */

  /**
   * openMega(megaId)
   * Reveals the mega panel with the given id, closes any other open one.
   */
  function openMega(megaId) {
    if (openMegaId === megaId) return; // Already open

    // Close previous first (instant swap, no delay)
    if (openMegaId) {
      _deactivateMega(openMegaId);
    }

    openMegaId = megaId;
    _activateMega(megaId);
    showOverlay();
  }

  /**
   * closeMega()
   * Hides the currently open mega panel.
   */
  function closeMega() {
    if (!openMegaId) return;
    _deactivateMega(openMegaId);
    openMegaId = null;
    hideOverlay();
  }

  function _activateMega(megaId) {
    const panel = document.getElementById(megaId);
    const navItem = header.querySelector(`[data-mega="${_navIdFromMegaId(megaId)}"]`);
    const trigger = navItem ? navItem.querySelector('.mbs-nav__trigger') : null;
    const indicator = trigger ? trigger.querySelector('.mbs-nav__indicator') : null;

    if (panel) {
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
    }
    if (navItem) {
      navItem.classList.add('is-active');
    }
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'true');
    }
    if (indicator) {
      indicator.textContent = '−';
    }
  }

  function _deactivateMega(megaId) {
    const panel = document.getElementById(megaId);
    const navItem = header.querySelector(`[data-mega="${_navIdFromMegaId(megaId)}"]`);
    const trigger = navItem ? navItem.querySelector('.mbs-nav__trigger') : null;
    const indicator = trigger ? trigger.querySelector('.mbs-nav__indicator') : null;

    if (panel) {
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
    }
    if (navItem) {
      navItem.classList.remove('is-active');
    }
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'false');
    }
    if (indicator) {
      indicator.textContent = '+';
    }
  }

  /**
   * Maps mega panel IDs back to data-mega attribute values.
   * e.g. "mega-services" → "services"
   */
  function _navIdFromMegaId(megaId) {
    return megaId.replace(/^mega-/, '');
  }


  /* ══════════════════════════════════════════════════════════════
     HOVER INTENT — NAV TRIGGERS
     60ms open delay · 150ms close grace window
     ══════════════════════════════════════════════════════════════ */

  navItems.forEach(function (navItem) {
    const megaId  = 'mega-' + navItem.getAttribute('data-mega');
    const trigger = navItem.querySelector('.mbs-nav__trigger');
    const panel   = document.getElementById(megaId);

    if (!trigger || !panel) return;

    // — Mouse enters nav item trigger — schedule open —
    navItem.addEventListener('mouseenter', function () {
      clearTimeout(closeTimer);
      clearTimeout(openTimer);
      openTimer = setTimeout(function () {
        openMega(megaId);
      }, OPEN_DELAY);
    });

    // — Mouse leaves nav item — schedule close (grace window) —
    navItem.addEventListener('mouseleave', function () {
      clearTimeout(openTimer);
      closeTimer = setTimeout(function () {
        // Only close if the cursor isn't over the mega panel
        if (!_isCursorInMega(megaId)) {
          closeMega();
        }
      }, CLOSE_DELAY);
    });

    // — Click trigger — instant toggle —
    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      clearTimeout(openTimer);
      clearTimeout(closeTimer);

      if (openMegaId === megaId) {
        closeMega();
      } else {
        openMega(megaId);
      }
    });
  });

  // — Mouse enters mega panel — cancel close timer —
  megaPanels.forEach(function (panel) {
    panel.addEventListener('mouseenter', function () {
      clearTimeout(closeTimer);
    });

    panel.addEventListener('mouseleave', function () {
      clearTimeout(openTimer);
      closeTimer = setTimeout(function () {
        closeMega();
      }, CLOSE_DELAY);
    });
  });

  /**
   * _isCursorInMega(megaId)
   * Returns true if the cursor is currently over the mega panel.
   * Used to avoid closing when the mouse moves from trigger directly into panel.
   * (We rely on mouseenter/mouseleave on the panel itself instead.)
   */
  function _isCursorInMega(megaId) {
    const panel = document.getElementById(megaId);
    if (!panel) return false;
    return panel.matches(':hover');
  }


  /* ══════════════════════════════════════════════════════════════
     OVERLAY
     ══════════════════════════════════════════════════════════════ */

  function showOverlay() {
    if (overlay) {
      overlay.classList.add('is-active');
      overlay.setAttribute('aria-hidden', 'false');
    }
  }

  function hideOverlay() {
    if (overlay) {
      overlay.classList.remove('is-active');
      overlay.setAttribute('aria-hidden', 'true');
    }
  }

  // Click overlay → close mega
  if (overlay) {
    overlay.addEventListener('click', function () {
      closeMega();
    });
  }


  /* ══════════════════════════════════════════════════════════════
     KEYBOARD NAVIGATION
     ══════════════════════════════════════════════════════════════ */

  document.addEventListener('keydown', function (e) {
    // Escape closes mega (or mobile drawer)
    if (e.key === 'Escape') {
      if (openMegaId) {
        closeMega();
        // Return focus to the trigger that opened it
        const navItem = header.querySelector('.mbs-nav__item--has-mega.is-active');
        if (navItem) {
          const trigger = navItem.querySelector('.mbs-nav__trigger');
          if (trigger) trigger.focus();
        }
      }
      if (drawer && drawer.classList.contains('is-open')) {
        closeDrawer();
        if (hamburger) hamburger.focus();
      }
    }
  });

  // Close mega when focus moves outside header and mega panels
  document.addEventListener('focusin', function (e) {
    if (!openMegaId) return;

    const insideHeader = header.contains(e.target);
    const insideMega   = Array.from(megaPanels).some(function (p) {
      return p.contains(e.target);
    });

    if (!insideHeader && !insideMega) {
      closeMega();
    }
  });


  /* ══════════════════════════════════════════════════════════════
     CLICK OUTSIDE
     Close mega when clicking anywhere outside header + mega panels
     ══════════════════════════════════════════════════════════════ */

  document.addEventListener('click', function (e) {
    if (!openMegaId) return;

    const insideHeader = header.contains(e.target);
    const insideMega   = Array.from(megaPanels).some(function (p) {
      return p.contains(e.target);
    });

    if (!insideHeader && !insideMega) {
      closeMega();
    }
  });


  /* ══════════════════════════════════════════════════════════════
     DIM-OTHERS HOVER EFFECT — JS FALLBACK
     For browsers that don't support :has() (older Safari, Firefox<121)
     Adds/removes .has-hover class on the link list.
     CSS :has() handles modern browsers; this handles the rest.
     ══════════════════════════════════════════════════════════════ */

  // Feature-detect :has() support
  const hasHasSupport = (function () {
    try {
      document.querySelector(':has(*)');
      return true;
    } catch (e) {
      return false;
    }
  }());

  if (!hasHasSupport) {
    document.querySelectorAll('.mbs-mega__primary-links').forEach(function (list) {
      const links = list.querySelectorAll('.mbs-mega__link-primary');

      links.forEach(function (link) {
        link.addEventListener('mouseenter', function () {
          list.classList.add('has-hover');
        });
        link.addEventListener('mouseleave', function () {
          list.classList.remove('has-hover');
        });
        link.addEventListener('focus', function () {
          list.classList.add('has-hover');
        });
        link.addEventListener('blur', function () {
          list.classList.remove('has-hover');
        });
      });
    });
  }


  /* ══════════════════════════════════════════════════════════════
     MOBILE DRAWER
     ══════════════════════════════════════════════════════════════ */

  function openDrawer() {
    if (!drawer || !hamburger) return;

    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    hamburger.classList.add('is-active');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Close navigation menu');

    document.body.style.overflow = 'hidden'; // Prevent page scroll

    // Move focus to first focusable in drawer
    const firstFocusable = drawer.querySelector('a, button');
    if (firstFocusable) {
      setTimeout(function () { firstFocusable.focus(); }, 50);
    }
  }

  function closeDrawer() {
    if (!drawer || !hamburger) return;

    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open navigation menu');

    document.body.style.overflow = '';

    // Close all accordion panels
    drawer.querySelectorAll('.mbs-mobile-nav__panel.is-open').forEach(function (panel) {
      _closeAccordionPanel(panel);
    });
  }

  // Hamburger click
  if (hamburger) {
    hamburger.addEventListener('click', function () {
      if (drawer.classList.contains('is-open')) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });
  }

  // Drawer close button
  if (drawerClose) {
    drawerClose.addEventListener('click', closeDrawer);
  }

  // Close drawer when clicking outside it
  document.addEventListener('click', function (e) {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    if (!drawer.contains(e.target) && e.target !== hamburger) {
      closeDrawer();
    }
  });


  /* ══════════════════════════════════════════════════════════════
     MOBILE ACCORDION
     Each nav section in the drawer opens/closes independently.
     ══════════════════════════════════════════════════════════════ */

  if (drawer) {
    drawer.querySelectorAll('.mbs-mobile-nav__trigger').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        const item      = trigger.closest('.mbs-mobile-nav__item--accordion');
        const panel     = item ? item.querySelector('.mbs-mobile-nav__panel') : null;
        const indicator = trigger.querySelector('.mbs-mobile-nav__indicator');
        if (!panel) return;

        const isOpen = panel.classList.contains('is-open');

        if (isOpen) {
          _closeAccordionPanel(panel);
          trigger.setAttribute('aria-expanded', 'false');
          if (indicator) indicator.textContent = '+';
        } else {
          _openAccordionPanel(panel);
          trigger.setAttribute('aria-expanded', 'true');
          if (indicator) indicator.textContent = '−';
        }
      });
    });
  }

  function _openAccordionPanel(panel) {
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    panel.style.maxHeight = panel.scrollHeight + 'px';
  }

  function _closeAccordionPanel(panel) {
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    panel.style.maxHeight = '0';

    // Reset indicator on the sibling trigger
    const item      = panel.closest('.mbs-mobile-nav__item--accordion');
    const trigger   = item ? item.querySelector('.mbs-mobile-nav__trigger') : null;
    const indicator = trigger ? trigger.querySelector('.mbs-mobile-nav__indicator') : null;
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    if (indicator) indicator.textContent = '+';
  }


  /* ══════════════════════════════════════════════════════════════
     FOCUS TRAP — MOBILE DRAWER
     Keeps Tab/Shift+Tab inside the drawer while it is open.
     ══════════════════════════════════════════════════════════════ */

  if (drawer) {
    drawer.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      if (!drawer.classList.contains('is-open')) return;

      const focusableSelectors = [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled])',
        '[tabindex]:not([tabindex="-1"])'
      ].join(', ');

      const focusableEls = Array.from(drawer.querySelectorAll(focusableSelectors));
      if (focusableEls.length === 0) return;

      const firstEl = focusableEls[0];
      const lastEl  = focusableEls[focusableEls.length - 1];

      if (e.shiftKey) {
        // Shift+Tab: if on first element, wrap to last
        if (document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        }
      } else {
        // Tab: if on last element, wrap to first
        if (document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    });
  }


  /* ══════════════════════════════════════════════════════════════
     CLOSE MEGA ON WINDOW RESIZE (if switching to mobile)
     ══════════════════════════════════════════════════════════════ */

  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (window.innerWidth <= 1023 && openMegaId) {
        closeMega();
      }
      if (window.innerWidth > 1023 && drawer && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    }, 100);
  });


  /* ══════════════════════════════════════════════════════════════
     INIT — LOG
     ══════════════════════════════════════════════════════════════ */

  console.log('[MBS Header] Initialised — Planhat-architecture navigation ready.');

}());
