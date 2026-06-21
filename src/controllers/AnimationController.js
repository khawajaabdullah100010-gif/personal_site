/**
 * AnimationController.js
 * Controller layer — manages all scroll-driven reveal animations
 * and the sticky navigation scroll state using IntersectionObserver.
 *
 * Centralises animation logic so views stay clean.
 */
export class AnimationController {
  constructor() {
    this._revealEls  = [];
    this._nav        = document.getElementById('main-nav');
    this._observer   = null;
    this._navTrigger = null;
  }

  /**
   * Initialises all animation systems.
   */
  init() {
    this._initRevealObserver();
    this._initNavScrollState();
    this._initParallaxGlow();
  }

  // ── Scroll Reveal ─────────────────────────────────────

  /**
   * Sets up IntersectionObserver for all .reveal elements.
   * Adds staggered delays for elements grouped in grids.
   */
  _initRevealObserver() {
    this._revealEls = Array.from(document.querySelectorAll('.reveal'));

    if (!this._revealEls.length) return;

    // Stagger siblings within the same grid parent
    this._applyStaggerDelays();

    this._observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // Unobserve after reveal — no need to watch anymore
            this._observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold:   0.12,
        rootMargin:  '0px 0px -60px 0px',
      }
    );

    this._revealEls.forEach(el => this._observer.observe(el));
  }

  /**
   * Finds sibling reveal elements inside grid containers and applies
   * incremental transition-delay for a cascade stagger effect.
   */
  _applyStaggerDelays() {
    const gridSelectors = [
      '.problem__grid',
      '.services__grid',
      '.packages__grid',
      '.faq__list',
    ];

    gridSelectors.forEach(selector => {
      const grid = document.querySelector(selector);
      if (!grid) return;

      const children = grid.querySelectorAll('.reveal');
      children.forEach((child, index) => {
        child.style.transitionDelay = `${index * 90}ms`;
      });
    });
  }

  // ── Nav Scroll State ──────────────────────────────────

  /**
   * Watches the hero section — when it leaves viewport, adds
   * .is-scrolled to the nav for the frosted-glass effect.
   */
  _initNavScrollState() {
    if (!this._nav) return;

    const hero = document.getElementById('hero');
    if (!hero) {
      // Fallback: use scroll position directly
      this._initNavScrollFallback();
      return;
    }

    const navObserver = new IntersectionObserver(
      ([entry]) => {
        this._nav.classList.toggle('is-scrolled', !entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '-80px 0px 0px 0px' }
    );

    navObserver.observe(hero);
  }

  /**
   * Fallback scroll listener for nav state (if IntersectionObserver fails).
   */
  _initNavScrollFallback() {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrolled = window.scrollY > 60;
          this._nav.classList.toggle('is-scrolled', scrolled);
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // ── Subtle Parallax Glow ──────────────────────────────

  /**
   * Moves the hero glow elements slightly with mouse position
   * for a subtle depth effect. Throttled via requestAnimationFrame.
   */
  _initParallaxGlow() {
    const glow1 = document.querySelector('.hero__glow--1');
    const glow2 = document.querySelector('.hero__glow--2');
    if (!glow1 || !glow2) return;

    // Only on non-touch devices
    if (window.matchMedia('(hover: none)').matches) return;

    let rafId = null;
    let mouseX = 0;
    let mouseY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX / window.innerWidth;
      mouseY = e.clientY / window.innerHeight;

      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const moveX1 = (mouseX - 0.5) * 30;
        const moveY1 = (mouseY - 0.5) * 20;
        const moveX2 = (mouseX - 0.5) * -20;
        const moveY2 = (mouseY - 0.5) * -15;

        glow1.style.transform = `translate(${moveX1}px, ${moveY1}px)`;
        glow2.style.transform = `translate(${moveX2}px, ${moveY2}px)`;
        rafId = null;
      });
    }, { passive: true });
  }
}
