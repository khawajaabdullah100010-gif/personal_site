/**
 * CTAView.js
 * View layer — manages the CTA section and success modal display.
 * Handles modal open/close, focus trapping (a11y), and body scroll lock.
 */
export class CTAView {
  constructor() {
    this._modal        = document.getElementById('success-modal');
    this._overlay      = document.getElementById('modal-overlay');
    this._closeBtn     = document.getElementById('modal-close-btn');
    this._lastFocused  = null;
  }

  /**
   * Initialises modal close bindings.
   */
  init() {
    if (!this._modal) return;

    // Close on overlay click
    this._overlay?.addEventListener('click', () => this.hideModal());

    // Close on close button click
    this._closeBtn?.addEventListener('click', () => this.hideModal());

    // Close on Escape key — also part of focus trap
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this._modal.hidden) {
        this.hideModal();
      }
      // Focus trap within modal
      if (e.key === 'Tab' && !this._modal.hidden) {
        this._trapFocus(e);
      }
    });
  }

  /**
   * Shows the success modal with accessibility support.
   */
  showModal() {
    if (!this._modal) return;

    this._lastFocused = document.activeElement;
    this._modal.hidden = false;
    document.body.style.overflow = 'hidden';

    // Move focus into modal after transition
    requestAnimationFrame(() => {
      this._closeBtn?.focus();
    });

    // Announce to screen readers
    this._modal.setAttribute('aria-hidden', 'false');
  }

  /**
   * Hides the success modal and restores focus/scroll.
   */
  hideModal() {
    if (!this._modal) return;

    this._modal.hidden = true;
    this._modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    // Restore focus to the element that opened the modal
    this._lastFocused?.focus();
  }

  /**
   * Traps keyboard focus within the modal while it's open.
   * @param {KeyboardEvent} e
   */
  _trapFocus(e) {
    const focusable = this._modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }
}
