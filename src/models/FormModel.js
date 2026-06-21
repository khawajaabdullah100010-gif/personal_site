/**
 * FormModel.js
 * Model layer — defines the shape and default state of a form submission.
 * OOP class following Single Responsibility Principle.
 *
 * TODO: BACKEND — This model maps 1:1 with the Express POST /api/contact body schema.
 */
export class FormModel {
  /**
   * @param {Object} data - Raw form field values
   */
  constructor(data = {}) {
    this.name    = (data.name    || '').trim();
    this.email   = (data.email   || '').trim().toLowerCase();
    this.phone   = (data.phone   || '').trim();
    this.budget  = data.budget   || '';
    this.message = (data.message || '').trim();
    this.website = data.website  || ''; // honeypot — must be empty
    this.submittedAt = new Date().toISOString();
  }

  /**
   * Returns a plain object safe to send to the API.
   * @returns {Object}
   */
  toPayload() {
    return {
      name:        this.name,
      email:       this.email,
      phone:       this.phone,
      budget:      this.budget,
      message:     this.message,
      submittedAt: this.submittedAt,
    };
  }

  /**
   * Quick check: is honeypot field filled? If so, likely a bot.
   * @returns {boolean}
   */
  isBot() {
    return this.website.length > 0;
  }
}
