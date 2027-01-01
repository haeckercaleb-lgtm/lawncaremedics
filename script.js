// ===== Mobile Navigation =====
const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');

if (mobileToggle && navLinks) {
  mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close mobile menu on link click (but not on dropdown toggle)
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileToggle.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });
}

// ===== Dropdown Menu =====
document.querySelectorAll('.nav-dropdown').forEach(dropdown => {
  const toggle = dropdown.querySelector('.nav-dropdown-toggle');
  if (!toggle) return;
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = dropdown.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
  });
});

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  document.querySelectorAll('.nav-dropdown.open').forEach(dropdown => {
    if (!dropdown.contains(e.target)) {
      dropdown.classList.remove('open');
      const toggle = dropdown.querySelector('.nav-dropdown-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  });
});

// ===== Navbar scroll effect =====
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
});

// ===== Active nav link on scroll =====
const sections = document.querySelectorAll('section[id]');

function updateActiveNav() {
  const scrollY = window.scrollY + 100;
  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');
    const link = document.querySelector(`.nav-links a[href="#${id}"]`);
    if (link) {
      link.classList.toggle('active', scrollY >= top && scrollY < top + height);
    }
  });
}

window.addEventListener('scroll', updateActiveNav);

// ===== FAQ Accordion =====
// Works on pages that have FAQ (homepage); no-ops on blog pages
document.querySelectorAll('.faq-question').forEach(button => {
  button.addEventListener('click', () => {
    const item = button.parentElement;
    const isActive = item.classList.contains('active');

    // Close all
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

    // Toggle current
    if (!isActive) {
      item.classList.add('active');
    }
  });
});

// ===== Scroll Animations =====
function initScrollAnimations() {
  const elements = document.querySelectorAll(
    '.service-card, .testimonial-card, .about-content, .about-images, .contact-info, .contact-form-wrap, .faq-item'
  );

  elements.forEach(el => el.classList.add('fade-up'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
}

initScrollAnimations();

// ===== Promo banner tag =====
// Remembers a banner click for this visit, so the quote request can say so
// even if the visitor looks around the site before filling out the form.
const promoBar = document.querySelector('.promo-bar');
if (promoBar) promoBar.addEventListener('click', () => {
  try {
    sessionStorage.setItem('special', '7% off prepaid 6-step fertilizer plan (from website banner)');
  } catch (err) { /* storage blocked: the quote still sends, just untagged */ }
});

function getPromoTag() {
  try {
    return sessionStorage.getItem('special') || '';
  } catch (err) {
    return '';
  }
}

// ===== Contact Form (Netlify Forms via AJAX) =====
const contactForm = document.getElementById('contactForm');
if (contactForm) contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  const originalText = btn.textContent;
  btn.textContent = 'Sending...';
  btn.disabled = true;

  const data = new FormData(form);
  // Send all chosen services as one line, e.g. "Mowing, Fertilization"
  const services = data.getAll('services');
  data.delete('services');
  data.set('services', services.join(', '));
  data.set('special', getPromoTag());
  fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(data).toString()
  })
    .then((response) => {
      if (!response.ok) throw new Error('Network response was not ok');
      btn.textContent = 'Request Sent!';
      btn.style.background = '#16a34a';
      form.reset();
      updateServicesSummary();
      // Track conversion in GA + Meta Pixel
      if (typeof gtag === 'function') {
        gtag('event', 'generate_lead', { event_category: 'Contact', event_label: 'Homepage Form' });
      }
      if (typeof fbq === 'function') {
        fbq('track', 'Lead');
      }
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.disabled = false;
      }, 4000);
    })
    .catch((error) => {
      console.error('Form submission error:', error);
      btn.textContent = 'Error — try again';
      btn.style.background = '#dc2626';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.disabled = false;
      }, 4000);
    });
});

// ===== Services multi-select dropdown =====
const servicesSelect = document.getElementById('servicesSelect');
const servicesSummary = document.getElementById('servicesSummary');
function updateServicesSummary() {
  if (!servicesSelect || !servicesSummary) return;
  const chosen = [...servicesSelect.querySelectorAll('input[type="checkbox"]:checked')].map((c) => c.value);
  servicesSummary.textContent = chosen.length ? chosen.join(', ') : 'Select services...';
  servicesSummary.classList.toggle('has-value', chosen.length > 0);
}
if (servicesSelect) {
  servicesSelect.addEventListener('change', updateServicesSummary);
  document.addEventListener('click', (e) => {
    if (servicesSelect.open && !servicesSelect.contains(e.target)) servicesSelect.open = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && servicesSelect.open) {
      servicesSelect.open = false;
      servicesSelect.querySelector('summary').focus();
    }
  });
}

// ===== Keep the sticky quote bar clear of host-added badges =====
// The free Netlify plan adds a fixed "Powered by Netlify" badge at the bottom
// right. It must stay visible, so instead of hiding it we add room under the
// Call / Get a Free Quote buttons so the badge never covers them.
(function () {
  const bar = document.querySelector('.mobile-cta-bar');
  if (!bar) return;
  const basePad = 10;
  function adjust() {
    bar.style.paddingBottom = '';
    document.body.style.paddingBottom = '';
    if (getComputedStyle(bar).display === 'none') return;
    const vh = window.innerHeight;
    let lift = 0;
    document.querySelectorAll('body > *').forEach((el) => {
      if (el === bar || el.contains(bar) || el.tagName === 'SCRIPT') return;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return;
      const r = el.getBoundingClientRect();
      if (!r.height || r.height > 160 || r.top < vh / 2 || r.bottom < vh - 140) return;
      lift = Math.max(lift, vh - r.top + 6);
    });
    if (lift) {
      bar.style.paddingBottom = `calc(${basePad + lift}px + env(safe-area-inset-bottom))`;
      document.body.style.paddingBottom = `${78 + lift}px`;
    }
  }
  window.addEventListener('load', adjust);
  window.addEventListener('resize', adjust);
  const obs = new MutationObserver(adjust);
  obs.observe(document.body, { childList: true });
  setTimeout(() => obs.disconnect(), 15000);
  [500, 1500, 3000].forEach((t) => setTimeout(adjust, t));
})();

// ===== Footer year =====
document.querySelectorAll('.js-year').forEach((el) => { el.textContent = new Date().getFullYear(); });

// ===== Years serving Gretna =====
// Founded June 2020, so the count goes up by one every June 1.
document.querySelectorAll('.js-years-serving').forEach((el) => {
  const now = new Date();
  const years = now.getFullYear() - 2020 - (now.getMonth() < 5 ? 1 : 0);
  el.textContent = `${years}+`;
});
