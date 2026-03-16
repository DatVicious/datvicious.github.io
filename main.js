/* ============================================
   MAIN.JS — Pramodh Priyawardana
   Handles: A/B tagline, nav scroll, animations,
            cookie consent, scroll fade-ins
   ============================================ */

// --- A/B Tagline Test ---
// Randomly assigns variant B or C to each visitor
// and stores it in sessionStorage so it doesn't
// flicker if they scroll back up.
(function runABTest() {
  const stored = sessionStorage.getItem('tagline_variant');
  const variant = stored || (Math.random() < 0.5 ? 'b' : 'c');

  if (!stored) sessionStorage.setItem('tagline_variant', variant);

  const tagline = document.getElementById('tagline-' + variant);
  if (tagline) tagline.style.display = 'block';

  // Track which variant was shown (GA event fires once GA is added)
  window._abVariant = variant;
  // When GA is live, uncomment:
  // gtag('event', 'tagline_variant_shown', { variant: variant });
})();


// --- Nav: add .scrolled class on scroll ---
(function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  function onScroll() {
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();


// --- Scroll Fade-In Animations ---
// Adds .fade-up class to elements, then uses
// IntersectionObserver to add .visible when they
// enter the viewport.
(function initFadeUps() {
  const targets = document.querySelectorAll(
    '.service-card, .achievement-item, .project-card, .section-header'
  );

  targets.forEach(el => el.classList.add('fade-up'));

  if (!('IntersectionObserver' in window)) {
    // Fallback: just show everything
    targets.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
})();


// --- Cookie Consent ---
function acceptCookies() {
  localStorage.setItem('cookies_accepted', 'true');
  const banner = document.getElementById('cookie-banner');
  if (banner) banner.classList.add('hidden');

  // Grant analytics consent
  gtag('consent', 'update', {
    analytics_storage: 'granted'
  });

  gtag('event', 'tagline_variant_shown', {
    variant: window._abVariant
  });
}

(function checkCookieConsent() {
  if (localStorage.getItem('cookies_accepted') === 'true') {
    const banner = document.getElementById('cookie-banner');
    if (banner) banner.classList.add('hidden');
  }
})();


// --- Smooth scroll for anchor links ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
