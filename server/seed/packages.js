import { Package } from '../models/Package.js';

export const PACKAGE_SEED = [
  {
    id:          'pkg-starter',
    name:        'Launchpad',
    price:       1299,
    period:      'one-time',
    description: 'Everything you need to launch a credible, professional presence that gets noticed.',
    featured:    false,
    sortOrder:   1,
    features: [
      'Brand identity (logo + palette)',
      'Landing page design + build',
      'Mobile responsive layout',
      'Basic SEO setup',
      '2 rounds of revisions',
      '30 days post-launch support',
    ],
  },
  {
    id:          'pkg-growth',
    name:        'Growth Engine',
    price:       2999,
    period:      'one-time',
    description: 'A full-stack brand and web system engineered to attract premium clients at scale.',
    featured:    true,
    badge:       'Most Chosen',
    sortOrder:   2,
    features: [
      'Full brand system (all variants)',
      'Custom MERN web application',
      'CRO-optimized funnel architecture',
      'Analytics + A/B testing setup',
      'Email automation flows (3 sequences)',
      'Unlimited revisions during build',
      '90 days priority support',
    ],
  },
  {
    id:          'pkg-elite',
    name:        'Elite Partnership',
    price:       5999,
    period:      'one-time',
    description: 'White-glove execution for founders who demand category leadership.',
    featured:    false,
    sortOrder:   3,
    features: [
      'Everything in Growth Engine',
      'Dedicated strategy team (3 months)',
      'Full marketing funnel build-out',
      'Custom dashboard & reporting',
      'Paid media creative suite',
      'Monthly performance consulting',
      '12-month priority retainer access',
    ],
  },
];

/**
 * Seeds pricing packages when the collection is empty.
 */
export async function seedPackages() {
  const count = await Package.countDocuments();
  if (count > 0) return;

  await Package.insertMany(PACKAGE_SEED);
  console.info('[Seed] Pricing packages inserted');
}
