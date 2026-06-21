/**
 * HeroView.js
 * View layer — manages the Hero section DOM rendering and stat counter animation.
 * Follows the View contract: receives data, renders to DOM, emits no business logic.
 */
export class HeroView {
  /**
   * @param {Object} options
   * @param {string} options.containerId - Root element ID for the hero section
   */
  constructor({ containerId = 'hero' } = {}) {
    this._root = document.getElementById(containerId);
    this._statEls = document.querySelectorAll('.hero__stat-number');
    this._badgeEl = document.getElementById('hero-badge');
    this._hasAnimated = false;
  }

  /**
   * Initialises the hero view — sets up counter observer.
   */
  init() {
    if (!this._root) return;
    this._observeStats();
    this._initFooterYear();
  }

  // ── Private Methods ──────────────────────────────────

  /**
   * Uses IntersectionObserver to trigger stat counters when they
   * scroll into view. Animates from 0 to the data-target value.
   */
  _observeStats() {
    if (!this._statEls.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this._hasAnimated) {
            this._hasAnimated = true;
            this._animateCounters();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.5 }
    );

    const statsContainer = document.getElementById('hero-social-proof');
    if (statsContainer) observer.observe(statsContainer);
  }

  /**
   * Animates each stat number from 0 to its data-target value.
   */
  _animateCounters() {
    this._statEls.forEach(el => {
      const target   = parseInt(el.dataset.target, 10);
      const duration = 1800; // ms
      const start    = performance.now();

      const tick = (now) => {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic
        const eased    = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target);

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target;
        }
      };

      requestAnimationFrame(tick);
    });
  }

  /**
   * Sets the current year in the footer copyright element.
   */
  _initFooterYear() {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }
}
