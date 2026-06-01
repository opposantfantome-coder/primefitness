/* ============================================================
   PRIME FITNESS — app.js
   ============================================================ */

(function () {
  'use strict';

  /* --- Navbar -------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    stickyCta.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  navToggle.addEventListener('click', () => {
    const open = navToggle.classList.toggle('open');
    navMenu.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });

  // Close nav on link click (mobile)
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* --- Sticky CTA ---------------------------------------- */
  const stickyCta = document.getElementById('stickyCta');

  /* --- Scroll Reveal ------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  /* --- Counter Animation --------------------------------- */
  const counters = document.querySelectorAll('.stat-num');
  let countersStarted = false;

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 2000;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const statsObserver = new IntersectionObserver((entries) => {
    if (entries.some(e => e.isIntersecting) && !countersStarted) {
      countersStarted = true;
      counters.forEach(animateCounter);
      statsObserver.disconnect();
    }
  }, { threshold: 0.5 });

  counters.forEach(c => statsObserver.observe(c));

  /* --- Progress Bars ------------------------------------- */
  const progressFills = document.querySelectorAll('.progress-fill');

  const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const width = entry.target.getAttribute('data-width');
        entry.target.style.width = width + '%';
        progressObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  progressFills.forEach(el => progressObserver.observe(el));

  /* --- Class Filter -------------------------------------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const classCards = document.querySelectorAll('.class-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      classCards.forEach(card => {
        const cat = card.getAttribute('data-cat');
        const show = filter === 'all' || cat === filter;
        card.classList.toggle('hidden-card', !show);
      });
    });
  });

  /* --- Before/After Slider ------------------------------- */
  const baSlider = document.getElementById('baSlider');
  const baBefore = document.getElementById('baBefore');
  const baHandle = document.getElementById('baHandle');

  if (baSlider && baBefore && baHandle) {
    let dragging = false;

    function setSliderPos(clientX) {
      const rect = baSlider.getBoundingClientRect();
      const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
      const pct = (x / rect.width) * 100;
      baBefore.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      baHandle.style.left = pct + '%';
      baHandle.setAttribute('aria-valuenow', Math.round(pct));
    }

    baHandle.addEventListener('mousedown', e => { dragging = true; e.preventDefault(); });
    baHandle.addEventListener('touchstart', e => { dragging = true; }, { passive: true });

    window.addEventListener('mousemove', e => { if (dragging) setSliderPos(e.clientX); });
    window.addEventListener('touchmove', e => {
      if (dragging) setSliderPos(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('mouseup', () => { dragging = false; });
    window.addEventListener('touchend', () => { dragging = false; });

    baSlider.addEventListener('click', e => setSliderPos(e.clientX));

    // Keyboard support
    baHandle.addEventListener('keydown', e => {
      const rect = baSlider.getBoundingClientRect();
      const currentPct = parseFloat(baHandle.style.left) || 50;
      const step = 2;
      if (e.key === 'ArrowLeft') {
        setSliderPos(rect.left + ((currentPct - step) / 100) * rect.width);
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        setSliderPos(rect.left + ((currentPct + step) / 100) * rect.width);
        e.preventDefault();
      }
    });
  }

  /* --- Testimonials Carousel ----------------------------- */
  const track = document.getElementById('testimonialsTrack');
  const dotsContainer = document.getElementById('carouselDots');
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');

  if (track) {
    const cards = Array.from(track.querySelectorAll('.testimonial-card'));
    let current = 0;
    let autoTimer;

    function getVisible() {
      const w = window.innerWidth;
      if (w <= 600) return 1;
      if (w <= 900) return 2;
      return 3;
    }

    function totalSlides() {
      return Math.max(1, cards.length - getVisible() + 1);
    }

    function buildDots() {
      dotsContainer.innerHTML = '';
      const total = totalSlides();
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === current ? ' active' : '');
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Testimonial ${i + 1}`);
        dot.setAttribute('aria-selected', String(i === current));
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
      }
    }

    function goTo(idx) {
      const total = totalSlides();
      current = Math.min(Math.max(idx, 0), total - 1);
      const cardWidth = cards[0].offsetWidth + 24; // gap = 24px
      track.style.transform = `translateX(-${current * cardWidth}px)`;
      document.querySelectorAll('.carousel-dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
        d.setAttribute('aria-selected', String(i === current));
      });
    }

    function next() { goTo(current + 1 < totalSlides() ? current + 1 : 0); }
    function prev() { goTo(current - 1 >= 0 ? current - 1 : totalSlides() - 1); }

    function startAuto() { autoTimer = setInterval(next, 5000); }
    function stopAuto() { clearInterval(autoTimer); }

    prevBtn.addEventListener('click', () => { stopAuto(); prev(); startAuto(); });
    nextBtn.addEventListener('click', () => { stopAuto(); next(); startAuto(); });

    // Touch/swipe
    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) { stopAuto(); diff > 0 ? next() : prev(); startAuto(); }
    });

    buildDots();
    startAuto();
    window.addEventListener('resize', () => { buildDots(); goTo(0); });
  }

  /* --- Form Submit --------------------------------------- */
  const ctaForm = document.getElementById('ctaForm');
  const ctaSuccess = document.getElementById('ctaSuccess');
  const formSubmit = document.getElementById('formSubmit');

  if (ctaForm) {
    ctaForm.addEventListener('submit', e => {
      e.preventDefault();

      formSubmit.disabled = true;
      formSubmit.textContent = 'Processing...';

      setTimeout(() => {
        ctaForm.classList.add('hidden');
        ctaSuccess.classList.remove('hidden');
        ctaSuccess.focus();
      }, 1200);
    });
  }

  /* --- Active nav link on scroll ------------------------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.style.color = link.getAttribute('href') === `#${id}` ? 'var(--white)' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));

})();
