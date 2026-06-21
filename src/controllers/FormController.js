/**
 * FormController.js
 * Controller layer — orchestrates the full form submission flow.
 * Bridges FormModel (data) ↔ FormView (UI) ↔ ApiService (network)
 * ↔ Validator (rules) ↔ Sanitizer (security) ↔ CTAView (modal).
 *
 * This is the thickest controller — intentional. It owns the workflow.
 */

import { FormModel }   from '../models/FormModel.js';
import { Validator }   from '../utils/Validator.js';
import { Sanitizer }   from '../utils/Sanitizer.js';
import { ApiService }  from '../utils/ApiService.js';
import { FormView }    from '../views/FormView.js';
import { CTAView }     from '../views/CTAView.js';

export class FormController {
  constructor() {
    this._formView   = new FormView('contact-form');
    this._ctaView    = new CTAView();
    this._isSubmitting = false;
  }

  /**
   * Bootstraps the form controller — inits views and binds events.
   */
  init() {
    this._formView.init();
    this._ctaView.init();
    this._bindSubmit();
  }

  // ── Event Binding ─────────────────────────────────────

  /**
   * Attaches the submit handler to the form element.
   */
  _bindSubmit() {
    const form = this._formView.getFormElement();
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this._handleSubmit(form);
    });
  }

  // ── Submission Flow ───────────────────────────────────

  /**
   * Full form submission pipeline:
   * 1. Guard against double-submit
   * 2. Read raw values from DOM
   * 3. Sanitize all inputs
   * 4. Bot detection (honeypot)
   * 5. Validate all fields
   * 6. Build FormModel
   * 7. Call ApiService
   * 8. Handle success / error
   *
   * @param {HTMLFormElement} form
   */
  async _handleSubmit(form) {
    // 1. Guard double-submit
    if (this._isSubmitting) return;
    this._isSubmitting = true;

    try {
      // 2. Read raw values
      const raw = this._readFormValues(form);

      // 3. Sanitize
      const sanitized = this._sanitizeValues(raw);

      // 4. Build model (bot detection runs here)
      const model = new FormModel(sanitized);

      if (model.isBot()) {
        // Silently fail — don't tell bots they were caught
        console.warn('[FormController] Bot submission detected. Ignoring.');
        this._simulateFakeSuccess();
        return;
      }

      // 5. Validate
      const { isValid, errors } = Validator.validateAll(sanitized);

      if (!isValid) {
        this._formView.showAllErrors(errors);
        this._isSubmitting = false;
        return;
      }

      // 6. Clear errors, enter loading state
      this._formView.clearAllErrors();
      this._formView.setLoading(true);

      // 7. Submit to API
      const payload  = model.toPayload();
      const response = await ApiService.submitContact(payload);

      // 8. Success
      if (response?.success) {
        this._handleSuccess();
      } else {
        this._handleApiError('Something went wrong. Please try again.');
      }

    } catch (err) {
      const message = err?.message || 'An unexpected error occurred. Please try again.';
      this._handleApiError(message);
    } finally {
      this._isSubmitting = false;
      this._formView.setLoading(false);
    }
  }

  // ── Value Reading ─────────────────────────────────────

  /**
   * Reads all raw string values from the form DOM elements.
   * @param {HTMLFormElement} form
   * @returns {Object}
   */
  _readFormValues(form) {
    return {
      name:    form.querySelector('#input-name')?.value    ?? '',
      email:   form.querySelector('#input-email')?.value   ?? '',
      phone:   form.querySelector('#input-phone')?.value   ?? '',
      budget:  form.querySelector('#input-budget')?.value  ?? '',
      message: form.querySelector('#input-message')?.value ?? '',
      website: form.querySelector('#input-website')?.value ?? '', // honeypot
    };
  }

  // ── Sanitization ──────────────────────────────────────

  /**
   * Runs field-specific sanitizers on raw form values.
   * @param {Object} raw
   * @returns {Object}
   */
  _sanitizeValues(raw) {
    return {
      name:    Sanitizer.sanitize(raw.name,    100),
      email:   Sanitizer.sanitizeEmail(raw.email),
      phone:   Sanitizer.sanitizePhone(raw.phone),
      budget:  Sanitizer.sanitize(raw.budget,  20),
      message: Sanitizer.sanitize(raw.message, 2000),
      website: raw.website, // don't sanitize honeypot — read raw
    };
  }

  // ── Outcome Handlers ──────────────────────────────────

  /**
   * Handles a successful form submission.
   */
  _handleSuccess() {
    this._formView.resetForm();
    this._ctaView.showModal();

    // Log for analytics handoff
    // TODO: BACKEND — fire analytics event here, e.g.:
    // window.gtag?.('event', 'generate_lead', { method: 'contact_form' });
    console.info('[FormController] Form submitted successfully.');
  }

  /**
   * Displays a top-level API error to the user.
   * @param {string} message
   */
  _handleApiError(message) {
    // Show a general error on the message field as the most visible location
    this._formView.showFieldError('message', message);
    console.error('[FormController] API error:', message);
  }

  /**
   * Fake success flow for honeypot-triggered bot submissions.
   * Bot thinks it worked — no real submission made.
   */
  _simulateFakeSuccess() {
    this._formView.setLoading(true);
    setTimeout(() => {
      this._formView.setLoading(false);
      this._ctaView.showModal();
    }, 1400);
  }
}
