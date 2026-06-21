/**
 * Validator.js
 * Security utility — validates all form field values with strict rules.
 * Returns structured result objects so the FormController can act on them.
 *
 * Design: Pure static methods. No side effects. No DOM access.
 */
export class Validator {
  // ── Regex Patterns ─────────────────────────────────
  static #EMAIL_REGEX  = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
  static #PHONE_REGEX  = /^[\+]?[(]?[0-9]{1,4}[)]?[\s\-\.]?[(]?[0-9]{1,3}[)]?[\s\-\.]?[0-9]{3,4}[\s\-\.]?[0-9]{3,4}$/;
  static #NAME_REGEX   = /^[a-zA-ZÀ-ÿ\s'\-\.]{2,100}$/;
  static #SCRIPT_REGEX = /<script[\s\S]*?>[\s\S]*?<\/script>/gi;
  static #SQL_REGEX    = /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|--)\b)/gi;

  /**
   * Creates a standard result object.
   * @param {boolean} valid
   * @param {string}  message
   * @returns {{ valid: boolean, message: string }}
   */
  static #result(valid, message = '') {
    return { valid, message };
  }

  /**
   * Checks for obvious injection attempts.
   * @param {string} value
   * @returns {boolean}
   */
  static #containsInjection(value) {
    return Validator.#SCRIPT_REGEX.test(value) || Validator.#SQL_REGEX.test(value);
  }

  // ── Public Validators ───────────────────────────────

  /**
   * Validates full name.
   * @param {string} value
   * @returns {{ valid: boolean, message: string }}
   */
  static validateName(value) {
    if (!value || value.trim().length === 0)
      return Validator.#result(false, 'Full name is required.');
    if (value.trim().length < 2)
      return Validator.#result(false, 'Name must be at least 2 characters.');
    if (value.trim().length > 100)
      return Validator.#result(false, 'Name must be under 100 characters.');
    if (!Validator.#NAME_REGEX.test(value.trim()))
      return Validator.#result(false, 'Name contains invalid characters.');
    if (Validator.#containsInjection(value))
      return Validator.#result(false, 'Invalid input detected.');
    return Validator.#result(true);
  }

  /**
   * Validates email address.
   * @param {string} value
   * @returns {{ valid: boolean, message: string }}
   */
  static validateEmail(value) {
    if (!value || value.trim().length === 0)
      return Validator.#result(false, 'Email address is required.');
    if (value.length > 254)
      return Validator.#result(false, 'Email address is too long.');
    if (!Validator.#EMAIL_REGEX.test(value.trim()))
      return Validator.#result(false, 'Please enter a valid email address.');
    if (Validator.#containsInjection(value))
      return Validator.#result(false, 'Invalid input detected.');
    return Validator.#result(true);
  }

  /**
   * Validates phone number (optional field).
   * @param {string} value
   * @returns {{ valid: boolean, message: string }}
   */
  static validatePhone(value) {
    if (!value || value.trim().length === 0)
      return Validator.#result(true); // Optional — pass if empty
    const cleaned = value.replace(/[\s\-().+]/g, '');
    if (cleaned.length < 7 || cleaned.length > 15)
      return Validator.#result(false, 'Phone number must be 7–15 digits.');
    if (!Validator.#PHONE_REGEX.test(value.trim()))
      return Validator.#result(false, 'Please enter a valid phone number.');
    return Validator.#result(true);
  }

  /**
   * Validates budget selection.
   * @param {string} value
   * @returns {{ valid: boolean, message: string }}
   */
  static validateBudget(value) {
    const allowed = ['5k-10k', '10k-25k', '25k-50k', '50k+'];
    if (!value || value.trim().length === 0)
      return Validator.#result(false, 'Please select a budget range.');
    if (!allowed.includes(value))
      return Validator.#result(false, 'Please select a valid budget option.');
    return Validator.#result(true);
  }

  /**
   * Validates project message/description.
   * @param {string} value
   * @returns {{ valid: boolean, message: string }}
   */
  static validateMessage(value) {
    if (!value || value.trim().length === 0)
      return Validator.#result(false, 'Please tell us about your project.');
    if (value.trim().length < 20)
      return Validator.#result(false, 'Please provide at least 20 characters.');
    if (value.length > 2000)
      return Validator.#result(false, 'Message must be under 2000 characters.');
    if (Validator.#containsInjection(value))
      return Validator.#result(false, 'Invalid input detected. Please remove any code.');
    return Validator.#result(true);
  }

  /**
   * Runs all field validations and returns a summary.
   * @param {{ name: string, email: string, phone: string, budget: string, message: string }} fields
   * @returns {{ isValid: boolean, errors: Object.<string, string> }}
   */
  static validateAll(fields) {
    const checks = {
      name:    Validator.validateName(fields.name),
      email:   Validator.validateEmail(fields.email),
      phone:   Validator.validatePhone(fields.phone),
      budget:  Validator.validateBudget(fields.budget),
      message: Validator.validateMessage(fields.message),
    };

    const errors = {};
    let isValid = true;

    for (const [field, result] of Object.entries(checks)) {
      if (!result.valid) {
        errors[field] = result.message;
        isValid = false;
      }
    }

    return { isValid, errors };
  }
}
