/**
 * MeatView.js
 * View layer — renders the Meat sections: Packages, FAQ.
 * Pure rendering responsibility: receives model data → produces DOM nodes.
 *
 * Security: all dynamic content is set via textContent, never innerHTML
 * except for trusted, internal SVG icon strings (not user data).
 */
export class MeatView {
  constructor() {
    this._packagesGrid     = document.getElementById('packages-grid');
    this._faqList          = document.getElementById('faq-list');
  }

  // ════════════════════════════════════════════════════
  //  PACKAGES
  // ════════════════════════════════════════════════════

  /**
   * Renders an array of PackageModel instances into the pricing grid.
   * @param {import('../models/PackageModel.js').PackageModel[]} packages
   */
  renderPackages(packages) {
    if (!this._packagesGrid || !packages?.length) return;
    this._packagesGrid.innerHTML = '';

    packages.forEach((pkg, index) => {
      const card = this._createPackageCard(pkg, index);
      this._packagesGrid.appendChild(card);
    });
  }

  /**
   * Builds a single package card DOM element.
   * @param {import('../models/PackageModel.js').PackageModel} pkg
   * @param {number} index
   * @returns {HTMLElement}
   */
  _createPackageCard(pkg, index) {
    const article = document.createElement('article');
    article.className = 'package-card reveal';
    article.id        = `package-${pkg.id}`;
    if (pkg.featured) article.classList.add('package-card--featured');
    article.setAttribute('aria-label', `${pkg.name} package`);

    // Optional badge
    if (pkg.badge) {
      const badge = document.createElement('div');
      badge.className = 'package-card__badge';
      badge.textContent = pkg.badge;
      article.appendChild(badge);
    }

    // Name
    const name = document.createElement('p');
    name.className = 'package-card__name';
    name.textContent = pkg.name;

    // Price block
    const priceBlock = document.createElement('div');
    priceBlock.className = 'package-card__price';

    const currency = document.createElement('span');
    currency.className = 'package-card__price-currency';
    currency.setAttribute('aria-hidden', 'true');
    currency.textContent = '$';

    const amount = document.createElement('span');
    amount.className = 'package-card__price-amount';
    // Format number with commas, no currency symbol (it's separate)
    amount.textContent = pkg.price.toLocaleString('en-US');

    const period = document.createElement('p');
    period.className = 'package-card__price-period';
    period.textContent = pkg.period;

    priceBlock.appendChild(currency);
    priceBlock.appendChild(amount);

    // Description
    const desc = document.createElement('p');
    desc.className = 'package-card__desc';
    desc.textContent = pkg.description;

    // Features list
    const featuresList = document.createElement('ul');
    featuresList.className = 'package-card__features';
    featuresList.setAttribute('role', 'list');

    pkg.features.forEach(feature => {
      const li   = document.createElement('li');
      li.className = 'package-card__feature';

      // Icon (trusted internal SVG, not user data)
      const iconWrap = document.createElement('span');
      iconWrap.className = 'package-card__feature-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none">
        <path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;

      const text = document.createElement('span');
      text.textContent = feature; // textContent — XSS safe

      li.appendChild(iconWrap);
      li.appendChild(text);
      featuresList.appendChild(li);
    });

    // CTA button
    const cta = document.createElement('a');
    cta.href      = '#contact';
    cta.className = pkg.featured ? 'btn btn--primary btn--full' : 'btn btn--ghost btn--full';
    cta.id        = `pkg-cta-${pkg.id}`;
    cta.textContent = pkg.featured ? 'Get Started' : 'Choose Plan';

    article.appendChild(name);
    article.appendChild(priceBlock);
    article.appendChild(period);
    article.appendChild(desc);
    article.appendChild(featuresList);
    article.appendChild(cta);

    return article;
  }

  // ════════════════════════════════════════════════════
  //  FAQ
  // ════════════════════════════════════════════════════

  /**
   * Renders FAQ accordion items.
   * @param {Array<{ q: string, a: string }>} items
   */
  renderFaq(items) {
    if (!this._faqList || !items?.length) return;
    this._faqList.innerHTML = '';

    items.forEach((item, index) => {
      const el = this._createFaqItem(item, index);
      this._faqList.appendChild(el);
    });

    this._bindFaqAccordion();
  }

  /**
   * Builds a single FAQ accordion item.
   * @param {{ q: string, a: string }} item
   * @param {number} index
   * @returns {HTMLElement}
   */
  _createFaqItem(item, index) {
    const wrapper = document.createElement('div');
    wrapper.className = 'faq-item reveal';
    wrapper.id        = `faq-item-${index}`;
    wrapper.setAttribute('role', 'listitem');

    const triggerId = `faq-trigger-${index}`;
    const bodyId    = `faq-body-${index}`;

    // Trigger button
    const trigger = document.createElement('button');
    trigger.className = 'faq-item__trigger';
    trigger.id        = triggerId;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', bodyId);
    trigger.setAttribute('type', 'button');

    const questionText = document.createElement('span');
    questionText.textContent = item.q;

    // Plus/close icon
    const icon = document.createElement('span');
    icon.className = 'faq-item__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>`;

    trigger.appendChild(questionText);
    trigger.appendChild(icon);

    // Body
    const body = document.createElement('div');
    body.className = 'faq-item__body';
    body.id        = bodyId;
    body.setAttribute('role', 'region');
    body.setAttribute('aria-labelledby', triggerId);

    const content = document.createElement('div');
    content.className = 'faq-item__content';
    content.textContent = item.a; // textContent — XSS safe

    body.appendChild(content);
    wrapper.appendChild(trigger);
    wrapper.appendChild(body);

    return wrapper;
  }

  /**
   * Binds click handlers to all FAQ accordion triggers.
   * Implements accessible open/close with ARIA attributes.
   */
  _bindFaqAccordion() {
    const triggers = this._faqList?.querySelectorAll('.faq-item__trigger');
    if (!triggers) return;

    triggers.forEach(trigger => {
      trigger.addEventListener('click', () => {
        const item     = trigger.closest('.faq-item');
        const isOpen   = item.classList.contains('is-open');

        // Close all others (single-open accordion)
        this._faqList.querySelectorAll('.faq-item.is-open').forEach(openItem => {
          openItem.classList.remove('is-open');
          openItem.querySelector('.faq-item__trigger')?.setAttribute('aria-expanded', 'false');
        });

        // Toggle current
        if (!isOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /**
   * Returns the static FAQ data.
   * TODO: BACKEND — Replace with GET /api/faq if dynamic content needed.
   * @returns {Array<{ q: string, a: string }>}
   */
  static getFaqData() {
    return [
      {
        q: 'How long does a project typically take?',
        a: 'Brand identity projects take 2–3 weeks. Web applications range from 4–10 weeks depending on complexity. The Growth Engine package averages 6 weeks from kickoff to launch.',
      },
      {
        q: 'Do you work with early-stage startups?',
        a: 'Absolutely. Many of our best relationships started at the pre-revenue stage. What matters is your vision and commitment — not your current revenue. We can structure a phased engagement that fits your runway.',
      },
      {
        q: 'What does the free audit actually include?',
        a: 'A 60-minute strategy call where we audit your current brand and digital presence, identify the 3 biggest gaps hurting your growth, and give you a clear roadmap — regardless of whether you work with us.',
      },
      {
        q: 'Is there a money-back guarantee?',
        a: 'Yes. If we don\'t deliver on the agreed scope and you\'re not satisfied after two rounds of revisions, we\'ll refund 100% of your investment. We\'ve never had to invoke it.',
      },
      {
        q: 'What does the MERN stack build include?',
        a: 'A full MongoDB + Express + React + Node.js application: REST API, authentication scaffolding, admin dashboard, deployment-ready with CI/CD setup, and complete documentation for your team.',
      },
      {
        q: 'Do you offer ongoing maintenance?',
        a: 'All packages include post-launch support. The Growth Engine and Elite Partnership include extended support periods. After that, we offer a monthly retainer — typically $500–$2,000/month depending on scope.',
      },
    ];
  }
}
