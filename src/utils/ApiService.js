/**
 * ApiService.js
 * API abstraction layer — all network calls go through here.
 */
export class ApiService {
  static #BASE_URL = '/api';

  // Client-side rate limiting (max 3 submissions per 5 min)
  static #submissionTimestamps = [];
  static #RATE_LIMIT_MAX       = 3;
  static #RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;

  static #isRateLimited() {
    const now = Date.now();
    ApiService.#submissionTimestamps = ApiService.#submissionTimestamps.filter(
      ts => now - ts < ApiService.#RATE_LIMIT_WINDOW_MS
    );
    return ApiService.#submissionTimestamps.length >= ApiService.#RATE_LIMIT_MAX;
  }

  static #recordSubmission() {
    ApiService.#submissionTimestamps.push(Date.now());
  }

  static async #request(endpoint, options = {}, timeoutMs = 10000) {
    const controller = new AbortController();
    const timeoutId  = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${ApiService.#BASE_URL}${endpoint}`, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          ...(options.headers || {}),
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          errorData.message || `Request failed with status ${response.status}`,
          response.status,
          errorData
        );
      }

      return response.json();

    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new ApiError('Request timed out. Please try again.', 408);
      }
      throw err;
    }
  }

  /**
   * Submits a contact/inquiry form.
   * @param {Object} payload - Sanitized FormModel.toPayload()
   * @returns {Promise<{ success: boolean, message: string }>}
   */
  static async submitContact(payload) {
    if (ApiService.#isRateLimited()) {
      throw new ApiError(
        'Too many submissions. Please wait a few minutes before trying again.',
        429
      );
    }

    ApiService.#recordSubmission();
    return ApiService.#request('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  /**
   * Subscribes an email to the mailing list.
   * @param {string} email - Validated email address
   * @returns {Promise<{ success: boolean, message: string }>}
   */
  static async subscribe(email) {
    return ApiService.#request('/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  /**
   * Fetches pricing packages from the API.
   * @returns {Promise<Object[]>}
   */
  static async getPackages() {
    return ApiService.#request('/packages');
  }
}

/**
 * Custom error class for API failures.
 */
export class ApiError extends Error {
  constructor(message, statusCode = 500, data = {}) {
    super(message);
    this.name       = 'ApiError';
    this.statusCode = statusCode;
    this.data       = data;
  }
}
