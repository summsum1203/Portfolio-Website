/**
 * SASSY.CODE STORE - DIGITAL PRODUCTS & APPS CATALOG
 * Author: Summer Bethany Davis
 *
 * HOW TO ADD NEW PRODUCTS OR APPS:
 * 1. Copy one of the objects in STORE_CATALOG below.
 * 2. Update id, title, category ('app' | 'digital-product' | 'bundle'),
 *    price, description, features, techTags, and previewUrl.
 * 3. Paste your Stripe Payment Link (e.g. 'https://buy.stripe.com/...')
 *    into stripeUrl.
 */

const STORE_CATALOG = [
  {
    id: 'client-dock-pro',
    title: 'ClientDock Pro Studio',
    category: 'app',
    categoryLabel: 'SaaS / Web App',
    badge: 'Subscription',
    icon: '⚓',
    price: '$39',
    billingLabel: '/ month · Cancel anytime',
    description:
      'Branded client onboarding portal SaaS built for agencies, freelancers, and consultants. Collect brand assets, intake answers, and timestamped e-signatures in one magic link—with automatic 48h nudges.',
    features: [
      '25 active client onboarding portals & 2 GB asset vault',
      'Reusable onboarding templates with 7 step types & e-signatures',
      'Custom studio accent branding & Slack/Discord/Zapier webhooks',
      'Automated stalled-client reminder nudges & CSV/JSON audit export'
    ],
    techTags: ['SaaS App', 'Client Portal', 'Monthly / Yearly', 'Stripe'],
    defaultPlan: 'yearly',
    plans: {
      monthly: {
        label: 'Monthly',
        price: '$39',
        billingLabel: '/ month · Cancel anytime',
        stripeUrl: '', // Paste Monthly Stripe Payment Link here (e.g. 'https://buy.stripe.com/...')
        buttonLabel: 'Subscribe Monthly'
      },
      yearly: {
        label: 'Yearly (Save 20%)',
        price: '$372',
        billingLabel: '/ year · $31/mo',
        stripeUrl: 'https://buy.stripe.com/3cIaEWdv80ITbg800bMQ01',
        buttonLabel: 'Subscribe Yearly'
      }
    },
    previewUrl: 'products.html',
    featured: true
  },
  {
    id: 'sassy-pomodoro-pro',
    title: 'SASSy Pomodoro Studio (Pro Edition)',
    category: 'app',
    categoryLabel: 'Web App',
    badge: 'Popular App',
    icon: '⏱️',
    price: '$9',
    billingLabel: 'One-time · Lifetime Access',
    description:
      'A distraction-free productivity & focus timer built with Web Audio API sound alerts, customizable work/break intervals, and local session tracking.',
    features: [
      'Custom focus & break presets',
      'Web Audio API gentle chime alerts',
      'Neon Noir & Luxe Daylight themes',
      'Full source code + hosted app access'
    ],
    techTags: ['HTML5', 'CSS3', 'Vanilla JS', 'Web Audio API'],
    stripeUrl: '', // Paste your Stripe Payment Link here (e.g. 'https://buy.stripe.com/...')
    previewUrl: 'index.html#projects',
    featured: true
  },
  {
    id: 'sassy-ui-component-lab',
    title: 'SASSy UI Component Lab',
    category: 'app',
    categoryLabel: 'Web App & Code Kit',
    badge: 'Developer Favorite',
    icon: '🧩',
    price: '$19',
    billingLabel: 'One-time · Source + Docs',
    description:
      'Production-ready, WCAG 2.1 AA accessible micro-components including a dynamic changelog, custom datepicker, interactive flip cards, and CLI modal.',
    features: [
      'Zero external framework dependencies',
      'Keyboard-navigable & screen-reader tested',
      'Drop-in CSS custom properties',
      'Interactive demo + clean documentation'
    ],
    techTags: ['WCAG 2.1 AA', 'CSS Grid', 'ES6+ JS', 'ARIA'],
    stripeUrl: '', // Paste your Stripe Payment Link here
    previewUrl: 'index.html#projects',
    featured: false
  },
  {
    id: 'neon-noir-portfolio-kit',
    title: 'Neon Noir Portfolio & Link-in-Bio Kit',
    category: 'digital-product',
    categoryLabel: 'Digital Product',
    badge: 'Template',
    icon: '✨',
    price: '$15',
    billingLabel: 'One-time · Instant ZIP',
    description:
      'A fast, accessible personal portfolio and link-in-bio starter template featuring dual dark/light themes, ambient glow orbs, and responsive grids.',
    features: [
      'Dark Neon Noir + Light Luxe modes',
      'Mobile-first responsive layout',
      'SEO & Open Graph metadata ready',
      'Easy customization guide included'
    ],
    techTags: ['HTML5', 'SCSS/CSS', 'Responsive', 'SEO'],
    stripeUrl: '', // Paste your Stripe Payment Link here
    previewUrl: '',
    featured: false
  },
  {
    id: 'wcag-accessibility-checklist',
    title: 'WCAG 2.1 AA Accessibility Audit Checklist',
    category: 'digital-product',
    categoryLabel: 'Digital Product',
    badge: 'Guide & QA Kit',
    icon: '♿',
    price: '$7',
    billingLabel: 'One-time · PDF + Markdown',
    description:
      'A practical, developer-friendly frontend QA checklist covering semantic landmarks, color contrast, focus rings, ARIA patterns, and screen reader checks.',
    features: [
      '45+ actionable pre-launch checkpoints',
      'Printable PDF + Notion/Markdown format',
      'Real-world HTML/ARIA code snippets',
      'Built from WCAG 2.1 AA standards'
    ],
    techTags: ['WCAG 2.1 AA', 'QA Checklist', 'PDF', 'Markdown'],
    stripeUrl: '', // Paste your Stripe Payment Link here
    previewUrl: '',
    featured: false
  },
  {
    id: 'sassy-all-access-bundle',
    title: 'SASSy.code All-Access Creator Bundle',
    category: 'bundle',
    categoryLabel: 'Complete Bundle',
    badge: 'Best Value',
    icon: '🚀',
    price: '$35',
    billingLabel: 'One-time · Save 30%',
    description:
      'Get every current SASSy.code web app, UI component kit, and digital template in one bundle—plus free updates as new releases roll out.',
    features: [
      'All apps & digital products included',
      'Commercial single-client license',
      'Priority email support from Summer',
      'Future v1.x updates included'
    ],
    techTags: ['All Apps', 'All Templates', 'Bundle', 'Updates'],
    stripeUrl: '', // Paste your Stripe Payment Link here
    previewUrl: '',
    featured: true
  }
];

document.addEventListener('DOMContentLoaded', () => {
  const storeGrid = document.getElementById('store-grid');
  const emptyState = document.getElementById('store-empty-state');
  const filterBtns = document.querySelectorAll('.store-filter-btn');
  const searchInput = document.getElementById('store-search');
  const storeModal = document.getElementById('store-modal');
  const storeModalBody = document.getElementById('store-modal-body');
  const storeModalClose = document.getElementById('store-modal-close');

  if (!storeGrid) return;

  let activeCategory = 'all';
  let searchQuery = '';

  function isLiveStripeUrl(url) {
    return typeof url === 'string' && /^https:\/\/(buy|checkout)\.stripe\.com\//i.test(url.trim());
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function openCheckoutFallbackModal(product, selectedPlan) {
    if (!storeModal || !storeModalBody) return;

    const activePrice = selectedPlan ? selectedPlan.price : product.price;
    const activeBilling = selectedPlan ? selectedPlan.billingLabel : product.billingLabel;
    const planTitle = selectedPlan ? `${product.title} (${selectedPlan.label})` : product.title;

    const subject = encodeURIComponent(`Purchase Request: ${planTitle} (${activePrice} ${activeBilling})`);
    const body = encodeURIComponent(
      `Hi Summer,\n\nI'd like to ${selectedPlan ? 'subscribe to' : 'purchase'} "${planTitle}" (${activePrice} ${activeBilling}) from the SASSy.code Store.\n\nPlease send me the Stripe Payment Link so I can complete my checkout!\n\nThank you!`
    );

    storeModalBody.innerHTML = `
      <span class="section-tag" style="margin-bottom: 0.75rem;">Stripe Payment Link Setup</span>
      <h2 id="store-modal-title" style="font-size: 1.7rem; margin-bottom: 0.75rem;">${escapeHtml(planTitle)}</h2>
      <p style="color: var(--text-muted); margin-bottom: 1.25rem; line-height: 1.65;">
        The direct Stripe Payment Link for this option (<strong>${escapeHtml(activePrice)} ${escapeHtml(activeBilling)}</strong>) is currently being finalized.
        You can request an instant Stripe checkout link directly from Summer below!
      </p>
      <div style="display: flex; gap: 0.85rem; flex-wrap: wrap;">
        <a href="mailto:summerD1203@gmail.com?subject=${subject}&body=${body}" class="btn btn-primary">
          <span>Request Stripe Link via Email</span>
          <span aria-hidden="true">→</span>
        </a>
        <button type="button" id="store-modal-dismiss" class="btn btn-outline">
          <span>Continue Browsing</span>
        </button>
      </div>
    `;

    storeModal.classList.add('active');
    document.body.style.overflow = 'hidden';

    const dismissBtn = document.getElementById('store-modal-dismiss');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', closeStoreModal);
    }
  }

  function closeStoreModal() {
    if (!storeModal) return;
    storeModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (storeModalClose) {
    storeModalClose.addEventListener('click', closeStoreModal);
  }
  if (storeModal) {
    storeModal.addEventListener('click', (e) => {
      if (e.target === storeModal) closeStoreModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && storeModal && storeModal.classList.contains('active')) {
      closeStoreModal();
    }
  });

  function renderProducts() {
    const query = searchQuery.trim().toLowerCase();
    const filtered = STORE_CATALOG.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;

      const haystack = [
        item.title,
        item.categoryLabel,
        item.description,
        ...(item.techTags || []),
        ...(item.features || [])
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    if (filtered.length === 0) {
      storeGrid.innerHTML = '';
      if (emptyState) emptyState.hidden = false;
      return;
    }

    if (emptyState) emptyState.hidden = true;

    storeGrid.innerHTML = filtered
      .map((item) => {
        const hasPlans = Boolean(item.plans && item.plans.monthly && item.plans.yearly);
        const initialPlanKey = hasPlans ? (item.defaultPlan || 'monthly') : null;
        const activePlan = hasPlans ? item.plans[initialPlanKey] : null;
        const displayPrice = activePlan ? activePlan.price : item.price;
        const displayBilling = activePlan ? activePlan.billingLabel : (item.billingLabel || 'One-time');
        const activeStripeUrl = activePlan ? activePlan.stripeUrl : item.stripeUrl;
        const hasStripe = isLiveStripeUrl(activeStripeUrl);
        const actionLabel = activePlan
          ? `${activePlan.buttonLabel || 'Subscribe'} (${displayPrice})`
          : `Buy with Stripe (${displayPrice})`;

        const featuresHtml = (item.features || [])
          .map((feat) => `<li>${escapeHtml(feat)}</li>`)
          .join('');
        const tagsHtml = (item.techTags || [])
          .map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`)
          .join('');

        const planToggleHtml = hasPlans
          ? `<div class="store-plan-toggle" role="group" aria-label="Billing interval for ${escapeHtml(item.title)}">
               <button type="button" class="store-plan-btn ${initialPlanKey === 'monthly' ? 'active' : ''}" data-plan-switch="${escapeHtml(item.id)}" data-plan="monthly" aria-pressed="${initialPlanKey === 'monthly'}">${escapeHtml(item.plans.monthly.label || 'Monthly')}</button>
               <button type="button" class="store-plan-btn ${initialPlanKey === 'yearly' ? 'active' : ''}" data-plan-switch="${escapeHtml(item.id)}" data-plan="yearly" aria-pressed="${initialPlanKey === 'yearly'}">${escapeHtml(item.plans.yearly.label || 'Yearly')}</button>
             </div>`
          : '';

        const previewHtml = item.previewUrl
          ? `<a href="${escapeHtml(item.previewUrl)}" class="btn btn-outline store-preview-btn">Preview</a>`
          : '';

        const buyButtonHtml = hasStripe
          ? `<a href="${escapeHtml(activeStripeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary store-buy-btn" data-buy-link="${escapeHtml(item.id)}">
               <span>${escapeHtml(actionLabel)}</span>
               <span aria-hidden="true">→</span>
             </a>`
          : `<button type="button" class="btn btn-primary store-buy-btn" data-product-id="${escapeHtml(item.id)}" data-plan-key="${escapeHtml(initialPlanKey || '')}">
               <span>${escapeHtml(actionLabel)}</span>
               <span aria-hidden="true">→</span>
             </button>`;

        return `
          <article class="store-card ${item.featured ? 'featured-store-card' : ''}" data-category="${escapeHtml(item.category)}" data-card-id="${escapeHtml(item.id)}">
            <div class="store-card-top">
              <div class="store-card-icon" aria-hidden="true">${item.icon || '✨'}</div>
              <span class="store-category-pill">${escapeHtml(item.categoryLabel)}</span>
            </div>

            <div class="store-card-header">
              <span class="store-badge-inline">${escapeHtml(item.badge || 'Release')}</span>
              <h3 class="store-card-title">${escapeHtml(item.title)}</h3>
              ${planToggleHtml}
              <div class="store-price-row">
                <span class="store-price" data-price-el="${escapeHtml(item.id)}">${escapeHtml(displayPrice)}</span>
                <span class="store-billing" data-billing-el="${escapeHtml(item.id)}">${escapeHtml(displayBilling)}</span>
              </div>
            </div>

            <p class="store-card-desc">${escapeHtml(item.description)}</p>

            <ul class="store-feature-list">
              ${featuresHtml}
            </ul>

            <div class="store-card-tags">
              ${tagsHtml}
            </div>

            <div class="store-card-actions" data-actions-el="${escapeHtml(item.id)}">
              ${buyButtonHtml}
              ${previewHtml}
            </div>
          </article>
        `;
      })
      .join('');

    storeGrid.querySelectorAll('button[data-plan-switch]').forEach((switchBtn) => {
      switchBtn.addEventListener('click', () => {
        const productId = switchBtn.getAttribute('data-plan-switch');
        const planKey = switchBtn.getAttribute('data-plan');
        const product = STORE_CATALOG.find((p) => p.id === productId);
        if (!product || !product.plans || !product.plans[planKey]) return;

        const card = switchBtn.closest('.store-card');
        if (!card) return;

        card.querySelectorAll('button[data-plan-switch]').forEach((b) => {
          const isMatch = b.getAttribute('data-plan') === planKey;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-pressed', String(isMatch));
        });

        const plan = product.plans[planKey];
        const priceEl = card.querySelector(`[data-price-el="${productId}"]`);
        const billingEl = card.querySelector(`[data-billing-el="${productId}"]`);
        const actionsEl = card.querySelector(`[data-actions-el="${productId}"]`);

        if (priceEl) priceEl.textContent = plan.price;
        if (billingEl) billingEl.textContent = plan.billingLabel;

        if (actionsEl) {
          const hasStripe = isLiveStripeUrl(plan.stripeUrl);
          const label = `${plan.buttonLabel || 'Subscribe'} (${plan.price})`;
          const previewHtml = product.previewUrl
            ? `<a href="${escapeHtml(product.previewUrl)}" class="btn btn-outline store-preview-btn">Preview</a>`
            : '';

          actionsEl.innerHTML = hasStripe
            ? `<a href="${escapeHtml(plan.stripeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary store-buy-btn" data-buy-link="${escapeHtml(product.id)}">
                 <span>${escapeHtml(label)}</span>
                 <span aria-hidden="true">→</span>
               </a>${previewHtml}`
            : `<button type="button" class="btn btn-primary store-buy-btn" data-product-id="${escapeHtml(product.id)}" data-plan-key="${escapeHtml(planKey)}">
                 <span>${escapeHtml(label)}</span>
                 <span aria-hidden="true">→</span>
               </button>${previewHtml}`;

          const newBtn = actionsEl.querySelector('button[data-product-id]');
          if (newBtn) {
            newBtn.addEventListener('click', () => openCheckoutFallbackModal(product, plan));
          }
        }
      });
    });

    storeGrid.querySelectorAll('button[data-product-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const productId = btn.getAttribute('data-product-id');
        const planKey = btn.getAttribute('data-plan-key');
        const product = STORE_CATALOG.find((p) => p.id === productId);
        if (!product) return;
        const selectedPlan = planKey && product.plans ? product.plans[planKey] : null;
        openCheckoutFallbackModal(product, selectedPlan);
      });
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.getAttribute('data-store-filter') || 'all';
      renderProducts();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      renderProducts();
    });
  }

  renderProducts();
});
