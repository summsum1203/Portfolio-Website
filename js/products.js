/**
 * SASSY.CODE PRODUCTS PAGE - CLIENTDOCK INTERACTIVE SHOWCASE & STRIPE CHECKOUT
 * Author: Summer Bethany Davis
 */

const CLIENTDOCK_PORTFOLIO_CONFIG = {
  // Paste your deployed Render/Railway URL here once hosted (e.g. 'https://clientdock.onrender.com')
  appUrl: '',
  // Live Stripe Payment Links & Customer Portal
  proYearlyPaymentLink: 'https://buy.stripe.com/6oUfZggHkajtbgpeoobMQ02',
  proMonthlyPaymentLink: 'https://buy.stripe.com/8x24gy8aO4Z9esB2FGbMQ03',
  agencyYearlyPaymentLink: '',
  agencyMonthlyPaymentLink: '',
  customerPortalUrl: 'https://billing.stripe.com/p/login/eVq4gy3Uy1MXesBdkkbMQ00',
  // Optional: set verified pk_live_... from Stripe Dashboard to mount inline <stripe-buy-button>
  stripePublishableKey: '',
  proMonthlyBuyButtonId: 'buy_btn_1UjBhNBo4nDufgljr2AmiDWC',
  proYearlyBuyButtonId: ''
};

document.addEventListener('DOMContentLoaded', () => {
  // 1. Live Portal Preview Sign-Off Demo
  const signBtn = document.getElementById('cd-sign-btn');
  if (signBtn) {
    let signed = false;
    signBtn.addEventListener('click', () => {
      signed = !signed;
      const pct = document.getElementById('cd-preview-pct');
      const bar = document.getElementById('cd-preview-bar');
      const sub = document.getElementById('cd-sign-sub');
      const card = document.getElementById('cd-sign-card');
      if (signed) {
        if (pct) pct.textContent = '100% Complete';
        if (bar) bar.style.width = '100%';
        if (sub) sub.textContent = 'Signed by Marcus Vance • Audit timestamp saved';
        if (card) card.classList.add('done');
        signBtn.textContent = 'Signed ✓';
        signBtn.classList.remove('btn-primary');
        signBtn.classList.add('btn-outline');
      } else {
        if (pct) pct.textContent = '67% Complete';
        if (bar) bar.style.width = '67%';
        if (sub) sub.textContent = 'Awaiting client digital signature';
        if (card) card.classList.remove('done');
        signBtn.textContent = 'Preview Sign';
        signBtn.classList.add('btn-primary');
        signBtn.classList.remove('btn-outline');
      }
    });
  }

  // 2. ROI Calculator
  const clientsSlider = document.getElementById('cd-roi-clients');
  const hoursSlider = document.getElementById('cd-roi-hours');
  const rateSlider = document.getElementById('cd-roi-rate');

  function updateRoi() {
    if (!clientsSlider || !hoursSlider || !rateSlider) return;
    const clients = Number(clientsSlider.value);
    const hours = Number(hoursSlider.value);
    const rate = Number(rateSlider.value);

    document.getElementById('cd-roi-clients-val').textContent = String(clients);
    document.getElementById('cd-roi-hours-val').textContent = String(hours);
    document.getElementById('cd-roi-rate-val').textContent = `$${rate}`;

    const reclaimed = clients * hours * 0.75;
    const savedDollars = Math.round(reclaimed * rate);
    const multiple = Math.max(1, Math.round(savedDollars / 39));

    document.getElementById('cd-roi-hours-saved').textContent = `${reclaimed.toFixed(1)} hours/mo`;
    document.getElementById('cd-roi-dollars').textContent = `$${savedDollars.toLocaleString()} / mo`;
    document.getElementById('cd-roi-multiple').textContent = `${multiple}x ROI`;
  }

  [clientsSlider, hoursSlider, rateSlider].forEach((el) => {
    if (el) el.addEventListener('input', updateRoi);
  });
  updateRoi();

  // 3. Optional Deployed App Links
  const appBase = (CLIENTDOCK_PORTFOLIO_CONFIG.appUrl || '').replace(/\/+$/, '');
  if (appBase.startsWith('https://') || appBase.startsWith('http://')) {
    const appCta = document.getElementById('products-app-cta');
    if (appCta) {
      appCta.href = `${appBase}/login`;
      appCta.target = '_blank';
      appCta.rel = 'noopener noreferrer';
      appCta.innerHTML = '<span>Launch Live App</span>';
    }
  }

  // 4. Checkout Fallback Modal
  const storeModal = document.getElementById('store-modal');
  const storeModalBody = document.getElementById('store-modal-body');
  const storeModalClose = document.getElementById('store-modal-close');

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = String(text ?? '');
    return div.innerHTML;
  }

  function closeModal() {
    if (!storeModal) return;
    storeModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function openRequestModal(planLabel) {
    if (!storeModal || !storeModalBody) return;
    const subject = encodeURIComponent(`ClientDock Access Request: ${planLabel}`);
    const body = encodeURIComponent(
      `Hi Summer,\n\nI'd like to get started with ${planLabel} on ClientDock.\n\nPlease send me the onboarding / Stripe checkout link!\n\nThank you!`
    );
    const yearlyUrl = CLIENTDOCK_PORTFOLIO_CONFIG.proYearlyPaymentLink;
    const yearlyBtn =
      yearlyUrl && yearlyUrl.startsWith('https://')
        ? `<a href="${escapeHtml(yearlyUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary"><span>Subscribe Yearly Now ($372/yr) →</span></a>`
        : '';

    storeModalBody.innerHTML = `
      <span class="section-tag" style="margin-bottom: 0.75rem;">ClientDock Access</span>
      <h2 id="store-modal-title" style="font-size: 1.6rem; margin-bottom: 0.75rem;">${escapeHtml(planLabel)}</h2>
      <p style="color: var(--text-muted); margin-bottom: 1.25rem; line-height: 1.65;">
        Monthly checkout for this tier is currently provisioned directly via email, or you can activate Pro Yearly immediately via Stripe below.
      </p>
      <div style="display: flex; gap: 0.85rem; flex-wrap: wrap;">
        ${yearlyBtn}
        <a href="mailto:summerD1203@gmail.com?subject=${subject}&body=${body}" class="btn btn-outline">
          <span>Email Summer for Link →</span>
        </a>
      </div>
    `;
    storeModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  if (storeModalClose) storeModalClose.addEventListener('click', closeModal);
  if (storeModal) {
    storeModal.addEventListener('click', (e) => {
      if (e.target === storeModal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && storeModal && storeModal.classList.contains('active')) closeModal();
  });

  // 5. Pricing Toggle & Stripe Links
  let interval = 'monthly';
  const intervalBtns = document.querySelectorAll('[data-cd-interval]');
  const proPriceEl = document.getElementById('cd-pro-price');
  const proBillingEl = document.getElementById('cd-pro-billing');
  const proCtaEl = document.getElementById('cd-pro-cta');
  const agencyPriceEl = document.getElementById('cd-agency-price');
  const agencyBillingEl = document.getElementById('cd-agency-billing');
  const buyButtonSlot = document.getElementById('cd-pro-buy-button-slot');

  function mountStripeBuyButton(buyBtnId) {
    if (!buyButtonSlot) return;
    buyButtonSlot.innerHTML = '';
    const pubKey = CLIENTDOCK_PORTFOLIO_CONFIG.stripePublishableKey;
    if (!buyBtnId || !pubKey || !pubKey.startsWith('pk_')) return;
    const src = 'https://js.stripe.com/v3/buy-button.js';
    if (!document.querySelector(`script[src="${src}"]`)) {
      const s = document.createElement('script');
      s.async = true;
      s.src = src;
      document.head.appendChild(s);
    }
    const el = document.createElement('stripe-buy-button');
    el.setAttribute('buy-button-id', buyBtnId);
    el.setAttribute('publishable-key', pubKey);
    buyButtonSlot.appendChild(el);
  }

  function renderPricing() {
    if (interval === 'yearly') {
      if (proPriceEl) proPriceEl.textContent = '$31';
      if (proBillingEl) proBillingEl.textContent = '/ month · billed $372/year';
      if (agencyPriceEl) agencyPriceEl.textContent = '$79';
      if (agencyBillingEl) agencyBillingEl.textContent = '/ month · billed $948/year';

      if (proCtaEl) {
        const url = CLIENTDOCK_PORTFOLIO_CONFIG.proYearlyPaymentLink;
        proCtaEl.href = url || '#pricing';
        proCtaEl.target = '_blank';
        proCtaEl.rel = 'noopener noreferrer';
        proCtaEl.onclick = null;
        proCtaEl.innerHTML = '<span>Buy Pro Yearly ($372/yr)</span><span aria-hidden="true">→</span>';
      }
      mountStripeBuyButton(CLIENTDOCK_PORTFOLIO_CONFIG.proYearlyBuyButtonId);
    } else {
      if (proPriceEl) proPriceEl.textContent = '$39';
      if (proBillingEl) proBillingEl.textContent = '/ month · Cancel anytime';
      if (agencyPriceEl) agencyPriceEl.textContent = '$99';
      if (agencyBillingEl) agencyBillingEl.textContent = '/ month · Cancel anytime';

      if (proCtaEl) {
        const monthlyUrl = CLIENTDOCK_PORTFOLIO_CONFIG.proMonthlyPaymentLink;
        if (monthlyUrl && monthlyUrl.startsWith('https://')) {
          proCtaEl.href = monthlyUrl;
          proCtaEl.target = '_blank';
          proCtaEl.rel = 'noopener noreferrer';
          proCtaEl.onclick = null;
          proCtaEl.innerHTML = '<span>Subscribe Pro ($39/mo)</span><span aria-hidden="true">→</span>';
        } else {
          proCtaEl.href = '#pricing';
          proCtaEl.removeAttribute('target');
          proCtaEl.innerHTML = '<span>Subscribe Pro ($39/mo)</span><span aria-hidden="true">→</span>';
          proCtaEl.onclick = (e) => {
            e.preventDefault();
            openRequestModal('ClientDock Pro Studio ($39/mo)');
          };
        }
      }
      mountStripeBuyButton(CLIENTDOCK_PORTFOLIO_CONFIG.proMonthlyBuyButtonId);
    }
  }

  intervalBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      interval = btn.getAttribute('data-cd-interval') || 'monthly';
      intervalBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderPricing();
    });
  });

  document.querySelectorAll('[data-cd-request]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openRequestModal(btn.getAttribute('data-cd-request') || 'ClientDock');
    });
  });

  renderPricing();
});
