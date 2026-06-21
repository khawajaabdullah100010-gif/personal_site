/**
 * Sanitizer.js
 * Security utility — strips XSS vectors and dangerous characters
 * from any user-supplied string before it touches the DOM or API.
 *
 * Rule: NEVER use innerHTML with user data. Always sanitize first.
 */
export class Sanitizer {
  /**
   * Escapes HTML special characters to prevent XSS injection.
   * @param {string} raw - Untrusted input string
   * @returns {string}   - HTML-escaped string safe for textContent
   */
  static escapeHtml(raw) {
    if (typeof raw !== 'string') return '';
    return raw
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;')
      .replace(/'/g,  '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  /**
   * Strips all HTML tags entirely from a string.
   * @param {string} raw
   * @returns {string}
   */
  static stripTags(raw) {
    if (typeof raw !== 'string') return '';
    return raw.replace(/<[^>]*>/gi, '');
  }

  /**
   * Trims whitespace and enforces a maximum character length.
   * @param {string} raw
   * @param {number} maxLength
   * @returns {string}
   */
  static truncate(raw, maxLength = 2000) {
    if (typeof raw !== 'string') return '';
    return raw.trim().slice(0, maxLength);
  }

  /**
   * Full sanitize pipeline: strip tags → truncate → escape HTML.
   * Use this on ALL user-inputted strings before processing.
   * @param {string} raw
   * @param {number} [maxLength=2000]
   * @returns {string}
   */
  static sanitize(raw, maxLength = 2000) {
    return Sanitizer.escapeHtml(
      Sanitizer.truncate(
        Sanitizer.stripTags(raw),
        maxLength
      )
    );
  }

  /**
   * Sanitizes a phone number: keeps only digits, +, -, (, ), spaces.
   * @param {string} raw
   * @returns {string}
   */
  static sanitizePhone(raw) {
    if (typeof raw !== 'string') return '';
    return raw.replace(/[^0-9+\-().\s]/g, '').trim().slice(0, 20);
  }

  /**
   * Sanitizes an email: lowercases and strips dangerous characters.
   * @param {string} raw
   * @returns {string}
   */
  static sanitizeEmail(raw) {
    if (typeof raw !== 'string') return '';
    return raw.toLowerCase().replace(/[^a-z0-9@._+\-]/g, '').trim().slice(0, 254);
  }
}
