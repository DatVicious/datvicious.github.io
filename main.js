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
    '.service-card, .project-card, .section-header, .contrast-inner, .work-carousel'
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


// --- Outbound click tracking ---
// Any link with data-track="name" sends a GA4 event.
// Respects Consent Mode: without consent, GA sends cookieless pings only.
document.querySelectorAll('a[data-track]').forEach(link => {
  link.addEventListener('click', () => {
    if (typeof gtag === 'function') {
      gtag('event', 'outbound_click', {
        link_id: link.dataset.track,
        link_url: link.href
      });
    }
  });
});


// --- Work carousel ---
// Native horizontal scroll with snap points does the heavy lifting
// (swipe on touch, trackpad on desktop). The arrows just scroll by
// one "page" of visible cards, and the counter reflects what's in view.
(function initWorkCarousel() {
  const track = document.getElementById('work-track');
  const prev = document.getElementById('work-prev');
  const next = document.getElementById('work-next');
  const count = document.getElementById('work-count');
  if (!track) return;
  const cards = Array.from(track.children);

  function perView() {
    const card = cards[0];
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return Math.max(1, Math.round((track.clientWidth + gap) / (card.offsetWidth + gap)));
  }
  function step() {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return (cards[0].offsetWidth + gap) * perView();
  }
  function update() {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const first = Math.round(track.scrollLeft / (cards[0].offsetWidth + gap));
    const last = Math.min(cards.length, first + perView());
    count.textContent = (first + 1 === last ? last : (first + 1) + '–' + last) + ' of ' + cards.length;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }
  function go(dir) {
    track.scrollBy({ left: dir * step(), behavior: 'smooth' });
    if (typeof gtag === 'function') gtag('event', 'work_carousel', { direction: dir > 0 ? 'next' : 'prev' });
  }
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); go(-1); }
  });
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', update);
  update();
})();
