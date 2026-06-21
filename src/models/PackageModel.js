/**
 * PackageModel.js
 * Model layer — defines the shape of a pricing package.
 * Static factory provides seed data for the MeatView renderer.
 *
 * TODO: BACKEND — Replace PackageModel.getSeedData() with a
 * fetch call to GET /api/packages when the endpoint is ready.
 */
export class PackageModel {
  /**
   * @param {Object} data
   * @param {string}   data.id         - Unique package ID
   * @param {string}   data.name       - Display name
   * @param {number}   data.price      - Price in USD
   * @param {string}   data.period     - e.g. "one-time" | "per month"
   * @param {string}   data.description - Short summary
   * @param {string[]} data.features   - List of included features
   * @param {boolean}  data.featured   - Highlights as recommended
   * @param {string}   [data.badge]    - Optional badge label
   */
  constructor({ id, name, price, period, description, features, featured = false, badge = null }) {
    this.id          = id;
    this.name        = name;
    this.price       = price;
    this.period      = period;
    this.description = description;
    this.features    = Array.isArray(features) ? features : [];
    this.featured    = Boolean(featured);
    this.badge       = badge;
  }

  /**
   * Returns formatted price string.
   * @returns {string}
   */
  getFormattedPrice() {
    return new Intl.NumberFormat('en-US', {
      style:           'currency',
      currency:        'USD',
      maximumFractionDigits: 0,
    }).format(this.price);
  }

  /**
   * Returns seed pricing data.
   * @returns {PackageModel[]}
   */
  static getSeedData() {
    return [
      new PackageModel({
        id:          'pkg-starter',
        name:        'Launchpad',
        price:       1299,
        period:      'one-time',
        description: 'Everything you need to launch a credible, professional presence that gets noticed.',
        featured:    false,
        features: [
          'Brand identity (logo + palette)',
          'Landing page design + build',
          'Mobile responsive layout',
          'Basic SEO setup',
          '2 rounds of revisions',
          '30 days post-launch support',
        ],
      }),
      new PackageModel({
        id:          'pkg-growth',
        name:        'Growth Engine',
        price:       2999,
        period:      'one-time',
        description: 'A full-stack brand and web system engineered to attract premium clients at scale.',
        featured:    true,
        badge:       'Most Chosen',
        features: [
          'Full brand system (all variants)',
          'Custom MERN web application',
          'CRO-optimized funnel architecture',
          'Analytics + A/B testing setup',
          'Email automation flows (3 sequences)',
          'Unlimited revisions during build',
          '90 days priority support',
        ],
      }),
      new PackageModel({
        id:          'pkg-elite',
        name:        'Elite Partnership',
        price:       5999,
        period:      'one-time',
        description: 'White-glove execution for founders who demand category leadership.',
        featured:    false,
        features: [
          'Everything in Growth Engine',
          'Dedicated strategy team (3 months)',
          'Full marketing funnel build-out',
          'Custom dashboard & reporting',
          'Paid media creative suite',
          'Monthly performance consulting',
          '12-month priority retainer access',
        ],
      }),
    ];
  }
}
