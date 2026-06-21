/**
 * FormView.js
 * View layer — manages all form UI state:
 * error display, field state classes, loading state, character counter.
 *
 * Never processes business logic — only reflects state passed to it.
 */
export class FormView {
  /**
   * @param {string} formId - The id attribute of the <form> element
   */
  constructor(formId = 'contact-form') {
    this._form       = document.getElementById(formId);
    this._submitBtn  = document.getElementById('form-submit-btn');
    this._btnText    = document.getElementById('btn-text');
    this._spinner    = document.getElementById('btn-spinner');
    this._messageInput = document.getElementById('input-message');
    this._charCurrent  = document.getElementById('char-current');
  }

  /**
   * Initialises interactive form enhancements.
   */
  init() {
    if (!this._form) return;
    this._bindCharCounter();
    this._bindRealTimeValidation();
  }

  // ── Error Display ─────────────────────────────────────

  /**
   * Shows an error message for a specific field.
   * @param {string} fieldName - e.g. 'name', 'email'
   * @param {string} message
   */
  showFieldError(fieldName, message) {
    const input    = document.getElementById(`input-${fieldName}`);
    const errorEl  = document.getElementById(`error-${fieldName}`);

    if (input) {
      input.classList.add('is-error');
      input.classList.remove('is-valid');
      input.setAttribute('aria-invalid', 'true');
    }

    if (errorEl) {
      errorEl.textContent = message; // textContent — safe
    }
  }

  /**
   * Clears the error state for a specific field.
   * @param {string} fieldName
   */
  clearFieldError(fieldName) {
    const input   = document.getElementById(`input-${fieldName}`);
    const errorEl = document.getElementById(`error-${fieldName}`);

    if (input) {
      input.classList.remove('is-error');
      input.setAttribute('aria-invalid', 'false');
    }

    if (errorEl) {
      errorEl.textContent = '';
    }
  }

  /**
   * Marks a field as valid (green border).
   * @param {string} fieldName
   */
  markFieldValid(fieldName) {
    const input = document.getElementById(`input-${fieldName}`);
    if (input) {
      input.classList.remove('is-error');
      input.classList.add('is-valid');
      input.setAttribute('aria-invalid', 'false');
    }
    this.clearFieldError(fieldName);
  }

  /**
   * Displays all validation errors from a map.
   * @param {Object.<string, string>} errors - { fieldName: message }
   */
  showAllErrors(errors) {
    const allFields = ['name', 'email', 'phone', 'budget', 'message'];

    allFields.forEach(field => {
      if (errors[field]) {
        this.showFieldError(field, errors[field]);
      } else {
        this.clearFieldError(field);
      }
    });

    // Scroll to and focus the first error field
    const firstErrorField = Object.keys(errors)[0];
    if (firstErrorField) {
      const el = document.getElementById(`input-${firstErrorField}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Slight delay to allow smooth scroll before focus
      setTimeout(() => el?.focus(), 400);
    }
  }

  /**
   * Clears all form errors and valid states.
   */
  clearAllErrors() {
    ['name', 'email', 'phone', 'budget', 'message'].forEach(field => {
      this.clearFieldError(field);
      const input = document.getElementById(`input-${field}`);
      input?.classList.remove('is-valid');
    });
  }

  // ── Loading State ─────────────────────────────────────

  /**
   * Sets the submit button into a loading state.
   */
  setLoading(isLoading) {
    if (!this._submitBtn) return;

    if (isLoading) {
      this._submitBtn.classList.add('is-loading');
      this._submitBtn.disabled = true;
      this._submitBtn.setAttribute('aria-busy', 'true');
      if (this._btnText) this._btnText.textContent = 'Sending...';
    } else {
      this._submitBtn.classList.remove('is-loading');
      this._submitBtn.disabled = false;
      this._submitBtn.setAttribute('aria-busy', 'false');
      if (this._btnText) this._btnText.textContent = 'Claim My Free Audit';
    }
  }

  // ── Form Reset ────────────────────────────────────────

  /**
   * Resets the form to its initial empty state.
   */
  resetForm() {
    this._form?.reset();
    this.clearAllErrors();
    if (this._charCurrent) this._charCurrent.textContent = '0';
  }

  // ── Getters ───────────────────────────────────────────

  /**
   * Returns the raw form element (for controller to read values from).
   * @returns {HTMLFormElement|null}
   */
  getFormElement() {
    return this._form;
  }

  // ── Private Helpers ───────────────────────────────────

  /**
   * Binds a character counter to the message textarea.
   */
  _bindCharCounter() {
    if (!this._messageInput || !this._charCurrent) return;

    this._messageInput.addEventListener('input', () => {
      const count = this._messageInput.value.length;
      this._charCurrent.textContent = count;

      // Visual warning when approaching limit
      const charCountEl = document.getElementById('char-count-message');
      if (charCountEl) {
        charCountEl.classList.toggle('is-warning', count > 1800);
        charCountEl.classList.toggle('is-danger',  count >= 2000);
      }
    });
  }

  /**
   * Clears field error on user input (real-time feedback after first submit).
   * Activation is controlled by FormController after first submit attempt.
   */
  _bindRealTimeValidation() {
    const fields = ['name', 'email', 'phone', 'budget', 'message'];
    fields.forEach(field => {
      const input = document.getElementById(`input-${field}`);
      input?.addEventListener('input', () => {
        // Only auto-clear if there's already an error shown
        const errorEl = document.getElementById(`error-${field}`);
        if (errorEl?.textContent) {
          this.clearFieldError(field);
        }
      });
    });
  }
}
