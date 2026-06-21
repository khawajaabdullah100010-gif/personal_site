/**
 * NavigationController.js
 * Controller layer — manages all navigation behaviour:
 * mobile menu toggle, smooth scroll links, active link highlighting,
 * and keyboard accessibility for the nav.
 */
export class NavigationController {
  constructor() {
    this._nav        = document.getElementById('main-nav');
    this._toggle     = document.getElementById('nav-toggle');
    this._menu       = document.getElementById('nav-menu');
    this._navLinks   = document.querySelectorAll('.nav__link');
    this._isMenuOpen = false;
    this._overlay    = null;
  }

  /**
   * Initialises all navigation functionality.
   */
  init() {
    if (!this._nav) return;

    this._bindMobileToggle();
    this._bindSmoothScroll();
    this._bindActiveSection();
    this._bindKeyboardNav();
    this._createMenuOverlay();
  }

  // ── Mobile Menu ───────────────────────────────────────

  /**
   * Creates a semi-transparent overlay behind the mobile menu.
   */
  _createMenuOverlay() {
    this._overlay = document.createElement('div');
    this._overlay.className = 'nav__mobile-overlay';
    this._overlay.setAttribute('aria-hidden', 'true');
    this._overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 190;
      background: rgba(0,0,0,0.6);
      backdrop-filter: blur(4px);
      opacity: 0; pointer-events: none;
      transition: opacity 280ms ease;
    `;
    document.body.appendChild(this._overlay);

    this._overlay.addEventListener('click', () => this._closeMenu());
  }

  /**
   * Binds the hamburger toggle button.
   */
  _bindMobileToggle() {
    if (!this._toggle) return;

    this._toggle.addEventListener('click', () => {
      this._isMenuOpen ? this._closeMenu() : this._openMenu();
    });
  }

  _openMenu() {
    this._isMenuOpen = true;
    this._menu?.classList.add('is-open');
    this._toggle?.classList.add('is-open');
    this._toggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';

    if (this._overlay) {
      this._overlay.style.opacity        = '1';
      this._overlay.style.pointerEvents = 'auto';
    }

    // Move focus to first menu item
    const firstLink = this._menu?.querySelector('a, button');
    setTimeout(() => firstLink?.focus(), 100);
  }

  _closeMenu() {
    this._isMenuOpen = false;
    this._menu?.classList.remove('is-open');
    this._toggle?.classList.remove('is-open');
    this._toggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';

    if (this._overlay) {
      this._overlay.style.opacity        = '0';
      this._overlay.style.pointerEvents = 'none';
    }

    this._toggle?.focus();
  }

  // ── Smooth Scroll ─────────────────────────────────────

  /**
   * Intercepts all anchor clicks with hash hrefs and smoothly
   * scrolls to the target, accounting for nav height offset.
   */
  _bindSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href   = anchor.getAttribute('href');
        if (!href || href === '#') return;

        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();

        // Close mobile menu if open
        if (this._isMenuOpen) this._closeMenu();

        const navHeight = this._nav?.offsetHeight || 80;
        const targetTop = target.getBoundingClientRect().top
                        + window.scrollY
                        - navHeight
                        - 20; // extra breathing room

        window.scrollTo({ top: targetTop, behavior: 'smooth' });

        // Update URL without jump
        history.pushState(null, '', href);

        // Move focus to section for accessibility
        setTimeout(() => {
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }, 600);
      });
    });
  }

  // ── Active Link Highlighting ──────────────────────────

  /**
   * Uses IntersectionObserver to track which section is in view
   * and highlights the corresponding nav link.
   */
  _bindActiveSection() {
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            this._setActiveLink(id);
          }
        });
      },
      {
        threshold:  0.3,
        rootMargin: '-80px 0px -40% 0px',
      }
    );

    sections.forEach(section => sectionObserver.observe(section));
  }

  /**
   * Applies .is-active class to the nav link matching the section ID.
   * @param {string} sectionId
   */
  _setActiveLink(sectionId) {
    this._navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const isActive = href === `#${sectionId}`;
      link.classList.toggle('is-active', isActive);
      link.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  }

  // ── Keyboard Navigation ───────────────────────────────

  /**
   * Closes mobile menu on Escape key press.
   */
  _bindKeyboardNav() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this._isMenuOpen) {
        this._closeMenu();
      }
    });
  }
}
