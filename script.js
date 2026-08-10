/* =============================================
   Dental Aesthetics Lounge — script.js
   Navigation, Scroll Reveal, Form Validation
   ============================================= */

'use strict';

/* ============ DOM READY ============ */
document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileMenu();
  initScrollReveal();
  initSmoothScroll();
  initContactForm();
  initAnimatedCounters();
  initActiveNavLinks();
});

/* ============ STICKY HEADER ============ */
function initStickyHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const threshold = 60;

  function onScroll() {
    if (window.scrollY > threshold) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load
}

/* ============ MOBILE MENU ============ */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  });

  // Close on nav link click
  mobileMenu.querySelectorAll('.mobile-nav-link, .mobile-cta').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
      hamburger.focus();
    }
  });
}

/* ============ SCROLL REVEAL ============ */
function initScrollReveal() {
  // Skip if user prefers reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const elements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  elements.forEach(el => observer.observe(el));
}

/* ============ SMOOTH SCROLLING ============ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const header = document.getElementById('site-header');
      const headerH = header ? header.offsetHeight : 80;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerH - 16;

      window.scrollTo({
        top: targetTop,
        behavior: 'smooth',
      });
    });
  });
}

/* ============ ACTIVE NAV LINK ============ */
function initActiveNavLinks() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const header = document.getElementById('site-header');

  function updateActiveLink() {
    const scrollY = window.scrollY;
    const headerH = header ? header.offsetHeight : 80;

    let currentId = '';
    sections.forEach(section => {
      const top = section.offsetTop - headerH - 60;
      if (scrollY >= top) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
}

/* ============ ANIMATED COUNTERS ============ */
function initAnimatedCounters() {
  // Trust strip values animate when visible
  const counters = document.querySelectorAll('.trust-value');
  if (!counters.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const text = el.textContent;

          // Only animate elements with numeric content
          const match = text.match(/^([\d.]+)/);
          if (!match) return;

          const target = parseFloat(match[1]);
          const suffix = text.slice(match[0].length);
          const duration = 1200;
          const start = performance.now();

          function update(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            const current = (target * eased).toFixed(target % 1 !== 0 ? 1 : 0);
            el.textContent = current + suffix;
            if (progress < 1) requestAnimationFrame(update);
          }

          requestAnimationFrame(update);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.8 }
  );

  counters.forEach(el => {
    // Only observe elements with numeric text
    if (/^\d/.test(el.textContent)) observer.observe(el);
  });
}

/* ============ CONTACT FORM ============ */
function initContactForm() {
  const form     = document.getElementById('contact-form');
  const success  = document.getElementById('form-success');
  const resetBtn = document.getElementById('reset-form-btn');
  if (!form) return;

  /* ------ Validation rules ------ */
  const validators = {
    name: (val) => {
      if (!val.trim()) return 'Please enter your full name.';
      if (val.trim().length < 2) return 'Name must be at least 2 characters.';
      return '';
    },
    phone: (val) => {
      if (!val.trim()) return 'Please enter your phone number.';
      const cleaned = val.replace(/[\s\-()]/g, '');
      if (!/^\+?[\d]{7,15}$/.test(cleaned)) return 'Please enter a valid phone number.';
      return '';
    },
    email: (val) => {
      if (!val.trim()) return ''; // Email is optional
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(val)) return 'Please enter a valid email address.';
      return '';
    },
  };

  function showError(field, message) {
    const input = form.querySelector(`#${field}`);
    const errorEl = document.getElementById(`${field}-error`);
    if (!input || !errorEl) return;
    input.classList.toggle('invalid', !!message);
    errorEl.textContent = message;
  }

  function validateField(fieldId) {
    const input = form.querySelector(`#${fieldId}`);
    if (!input || !validators[fieldId]) return true;
    const error = validators[fieldId](input.value);
    showError(fieldId, error);
    return !error;
  }

  // Real-time validation on blur
  ['name', 'phone', 'email'].forEach(id => {
    const input = form.querySelector(`#${id}`);
    if (input) {
      input.addEventListener('blur', () => validateField(id));
      input.addEventListener('input', () => {
        if (input.classList.contains('invalid')) validateField(id);
      });
    }
  });

  /* ------ Form Submission ------ */
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Validate all required fields
    const nameOk  = validateField('name');
    const phoneOk = validateField('phone');
    const emailOk = validateField('email');

    if (!nameOk || !phoneOk || !emailOk) {
      // Focus the first invalid field
      const firstInvalid = form.querySelector('.invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Simulate submission (UI feedback only — no backend)
    const submitBtn = document.getElementById('form-submit-btn');
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').textContent = 'Sending…';

    // Fake async delay for UX
    setTimeout(() => {
      form.hidden = true;
      if (success) {
        success.removeAttribute('hidden');
        success.focus();
      }
    }, 1200);
  });

  /* ------ Reset Form ------ */
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const submitBtn = document.getElementById('form-submit-btn');
      form.reset();
      form.hidden = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = 'Request an Appointment';
      }
      // Clear errors
      ['name', 'phone', 'email'].forEach(id => showError(id, ''));
      form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
      if (success) success.setAttribute('hidden', '');
      // Focus first input
      const firstInput = form.querySelector('input');
      if (firstInput) firstInput.focus();
    });
  }
}

/* ============ SERVICE CARD INTERACTIONS ============ */
document.querySelectorAll('.service-card-link').forEach(btn => {
  btn.addEventListener('click', () => {
    // Scroll to contact section on learn more click
    const contact = document.getElementById('contact');
    if (contact) {
      const header = document.getElementById('site-header');
      const headerH = header ? header.offsetHeight : 80;
      const top = contact.getBoundingClientRect().top + window.scrollY - headerH - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});
