/**
 * app.js — Application Entry Point
 * ════════════════════════════════════════════════════════
 * Bootstraps the entire MVC application in the correct order:
 *   1. Import all Controllers, Views, and Models
 *   2. Wait for DOM to be ready
 *   3. Instantiate and initialise all controllers
 *   4. Render dynamic sections (Packages, FAQ)
 *   5. Start animation observers
 *
 * Architecture: MVC + OOP
 * Stack: MERN (frontend only — backend stubs in ApiService.js)
 * ════════════════════════════════════════════════════════
 */

import { AnimationController }  from './src/controllers/AnimationController.js';
import { NavigationController } from './src/controllers/NavigationController.js';
import { FormController }       from './src/controllers/FormController.js';
import { HeroView }             from './src/views/HeroView.js';
import { MeatView }             from './src/views/MeatView.js';
import { PackageModel }         from './src/models/PackageModel.js';
import { ApiService }           from './src/utils/ApiService.js';

/**
 * App — root application class.
 * Single entry point, initialises the full page in sequence.
 */
class App {
  constructor() {
    // Controllers
    this._animationCtrl  = new AnimationController();
    this._navCtrl        = new NavigationController();
    this._formCtrl       = new FormController();

    // Views
    this._heroView       = new HeroView({ containerId: 'hero' });
    this._meatView       = new MeatView();
  }

  /**
   * Boot sequence — called once DOM is ready.
   */
  async init() {
    try {
      // 1. Navigation — first so it's ready before scroll
      this._navCtrl.init();

      // 2. Hero (stat counters, footer year)
      this._heroView.init();

      // 3. Form controller (validation, submission, modal)
      this._formCtrl.init();

      // 4. Render dynamic content sections
      await this._renderDynamicSections();

      // 5. Animation controller — LAST, after all DOM is populated
      //    so IntersectionObserver picks up dynamically added elements
      this._animationCtrl.init();

      console.info('[App] Elévate Studio — initialised successfully.');

    } catch (err) {
      console.error('[App] Initialisation error:', err);
    }
  }

  /**
   * Renders packages and FAQ sections.
   * Attempts to fetch from API; falls back to seed data gracefully.
   */
  async _renderDynamicSections() {
    await Promise.allSettled([
      this._renderPackages(),
      this._renderFaq(),
    ]);
  }

  /**
   * Loads and renders pricing packages from the API.
   */
  async _renderPackages() {
    try {
      let packages = null;

      const apiData = await ApiService.getPackages();
      if (apiData?.length) {
        packages = apiData.map(d => new PackageModel(d));
      }

      if (!packages?.length) {
        packages = PackageModel.getSeedData();
      }

      this._meatView.renderPackages(packages);
    } catch (err) {
      console.warn('[App] Packages load failed, using seed data.', err);
      this._meatView.renderPackages(PackageModel.getSeedData());
    }
  }

  /**
   * Renders the FAQ accordion.
   * TODO: BACKEND — Replace MeatView.getFaqData() with API call if needed.
   */
  async _renderFaq() {
    try {
      const faqData = MeatView.getFaqData();
      this._meatView.renderFaq(faqData);
    } catch (err) {
      console.warn('[App] FAQ render failed.', err);
    }
  }
}

// ════════════════════════════════════════════════════════
//  Bootstrap — wait for DOM then run
// ════════════════════════════════════════════════════════
const bootstrap = () => {
  const app = new App();
  app.init();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  // DOM already parsed (script is deferred or type="module")
  bootstrap();
}
