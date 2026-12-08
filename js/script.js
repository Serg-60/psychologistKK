/* ═══════════════════════════════════════════
   TVIY PROSTIR — script.js
   Vanilla JS, no frameworks
════════════════════════════════════════════ */

'use strict';

/* ── 1. HERO REVEAL ANIMATION ───────────────
   Animates elements in sequence on first load.
   Skips animation on bfcache restore or repeat visits.
   Respects prefers-reduced-motion.
─────────────────────────────────────────── */
(function initHeroReveal() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const alreadySeen    = sessionStorage.getItem('hero-seen');

  if (prefersReduced || alreadySeen) return;

  document.body.classList.add('js-ready');

  const revealEls = Array.from(document.querySelectorAll('.js-reveal'));
  revealEls.sort((a, b) => Number(a.dataset.delay) - Number(b.dataset.delay));

  revealEls.forEach((el, i) => {
    const delay = Number(el.dataset.delay) * 150;
    setTimeout(() => el.classList.add('revealed'), delay + 100);
  });

  sessionStorage.setItem('hero-seen', '1');

  // bfcache: ensure visible on restore
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      revealEls.forEach(el => el.classList.add('revealed'));
    }
  });
})();


/* ── 2. HEADER — scroll shadow + active link ─
─────────────────────────────────────────── */
(function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const sections   = document.querySelectorAll('section[id]');
  const navLinks   = document.querySelectorAll('.nav-link');

  // Scroll shadow
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);

    // Active nav link (highlight current section)
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 100) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();


/* ── 3. MOBILE MENU ──────────────────────────
─────────────────────────────────────────── */
(function initMobileMenu() {
  const burger = document.querySelector('.burger');
  const menu   = document.querySelector('.mobile-menu');
  if (!burger || !menu) return;

  // const mobileLinks = menu.querySelectorAll('.mobile-nav-link, .mobile-contact-link');

  const openMenu = () => {
    burger.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
    menu.classList.add('open');
    document.body.style.overflow = 'hidden';
    document.documentElement.classList.add('menu-open');
  };

const closeMenu = () => {
  burger.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-hidden', 'true');
  menu.classList.remove('open');
  document.body.style.overflow = '';
  burger.focus();
  document.documentElement.classList.remove('menu-open');
};

  burger.addEventListener('click', () => {
    const isOpen = burger.getAttribute('aria-expanded') === 'true';
    isOpen ? closeMenu() : openMenu();
  });

  // Close on link click
  // mobileLinks.forEach(link => link.addEventListener('click', closeMenu));

  // Закривати меню при кліку на будь-яке посилання всередині меню
menu.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    closeMenu();
  }
});

  // Close on ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      closeMenu();
      burger.focus();
    }
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (menu.classList.contains('open')
        && !menu.contains(e.target)
        && !burger.contains(e.target)) {
      closeMenu();
    }
  });
})();


/* ── 4. SOCRATES CHOICE BUTTONS ──────────────
─────────────────────────────────────────── */
(function initSocratesChoice() {
  const buttons  = document.querySelectorAll('.choice-btn');
  const hintBox  = document.getElementById('choice-hint');
  const hintText = document.getElementById('hint-text');
  const hintLink = document.getElementById('hint-link');
  if (!buttons.length || !hintBox) return;

  const hints = {
    understand: {
      text: 'Повна МАК-консультація підходить для глибшого дослідження внутрішнього стану та власних потреб.',
      link: '#services',
      label: 'Дізнатися про повну консультацію'
    },
    situation: {
      text: 'МАК-консультація допомагає побачити конкретну ситуацію під іншим кутом через метафору та образ.',
      link: '#services',
      label: 'Переглянути формати зустрічей'
    },
    mak: {
      text: 'Ознайомча консультація (40 хв, 500 грн) — ідеальний перший крок для знайомства з МАК.',
      link: '#services',
      label: 'Переглянути ознайомчу консультацію'
    },
    lila: {
      text: 'Гра «Ліла. Пробудження» — формат для глибшого дослідження важливої для тебе теми через символи та гру.',
      link: '#services',
      label: 'Дізнатися про гру «Ліла»'
    },
    unsure: {
      text: 'Це нормально — не знати, з чого почати. Напиши мені, і разом знайдемо формат, який підходить саме тобі.',
      link: '#contacts',
      label: 'Написати Катерині'
    }
  };

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;

      // Toggle pressed state
      const isAlreadyPressed = btn.getAttribute('aria-pressed') === 'true';

      buttons.forEach(b => b.setAttribute('aria-pressed', 'false'));

      if (isAlreadyPressed) {
        hintBox.hidden = true;
        return;
      }

      btn.setAttribute('aria-pressed', 'true');

      const hint = hints[target];
      if (hint && hintText && hintLink) {
        hintText.textContent   = hint.text;
        hintLink.href          = hint.link;
        hintLink.textContent   = hint.label;
        hintBox.hidden         = false;

        // Smooth scroll into view on mobile
        if (window.innerWidth < 768) {
          setTimeout(() => hintBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
        }
      }
    });
  });
})();


/* ── 5. CERTIFICATES CAROUSEL ────────────────
   - Prev / Next buttons
   - Dot navigation
   - Keyboard: arrow keys
   - Touch: swipe support
   - Card flip on click / Enter / Space
─────────────────────────────────────────── */
(function initCertCarousel() {
  const track    = document.getElementById('cert-track');
  const dotsWrap = document.getElementById('cert-dots');
  const prevBtn  = document.getElementById('cert-prev');
  const nextBtn  = document.getElementById('cert-next');
  if (!track) return;

  const slides = Array.from(track.querySelectorAll('.cert-slide'));
  const cards  = Array.from(track.querySelectorAll('.cert-card'));
  let current  = 0;
  let touching = false;
  let touchStartX = 0;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'cert-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    dot.setAttribute('aria-label', `Сертифікат ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const getDots = () => Array.from(dotsWrap.querySelectorAll('.cert-dot'));

  function goTo(idx) {
    // Flip back any open card
    cards.forEach(c => c.classList.remove('flipped'));

    current = (idx + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;

    // Update dots
    getDots().forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });

    // Update buttons
    prevBtn.disabled = false;
    nextBtn.disabled = false;
  }

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));

  // Keyboard navigation on carousel
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  // Touch / swipe
  track.addEventListener('touchstart', e => {
    touching = true;
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    if (!touching) return;
    touching = false;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(current + (diff > 0 ? 1 : -1));
  }, { passive: true });

  // Card flip
  cards.forEach(card => {
    // Click
    card.addEventListener('click', () => {
      card.classList.toggle('flipped');
    });
    // Keyboard
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('flipped');
      }
    });
  });

  // Auto-advance (pauses on hover / focus)
  let autoTimer;
  const startAuto = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    autoTimer = setInterval(() => goTo(current + 1), 5000);
  };
  const stopAuto = () => clearInterval(autoTimer);

  track.closest('.cert-carousel')?.addEventListener('mouseenter', stopAuto);
  track.closest('.cert-carousel')?.addEventListener('mouseleave', startAuto);
  track.closest('.cert-carousel')?.addEventListener('focusin',    stopAuto);
  track.closest('.cert-carousel')?.addEventListener('focusout',   startAuto);

  startAuto();
})();


/* ── 6. FAQ — smooth open/close ──────────────
─────────────────────────────────────────── */
(function initFaq() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  // Native <details> handles toggle, we just ensure one open at a time (optional)
  items.forEach(item => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        items.forEach(other => {
          if (other !== item && other.open) other.open = false;
        });
      }
    });
  });
})();


/* ── 7. VIDEO FALLBACK ───────────────────────
   Shows poster if autoplay fails or video errors.
─────────────────────────────────────────── */
(function initVideoFallback() {
  const video = document.querySelector('.hero-video');
  if (!video) return;

  const ensurePoster = () => {
    if (!video.paused) return;
    // Video is not playing — poster is already shown by default via HTML poster attr
    video.setAttribute('poster', video.getAttribute('poster') || 'assets/hero-poster.jpg');
  };

  video.addEventListener('error',  ensurePoster);
  video.addEventListener('stalled', ensurePoster);

  // If autoplay is blocked (returns rejected promise)
  const playPromise = video.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => ensurePoster());
  }
})();


/* ── 8. SMOOTH SCROLL for anchor links ───────
   Offset for fixed header height.
─────────────────────────────────────────── */
(function initSmoothScroll() {
  const headerH = () => document.querySelector('.site-header')?.offsetHeight || 68;

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - headerH() - 8;
      window.scrollTo({ top, behavior: 'smooth' });

      // Update URL without jumping
      history.pushState(null, '', href);
    });
  });
})();


/* ── 9. INTERSECTION OBSERVER — section reveal
   Lightweight entrance for non-hero sections.
─────────────────────────────────────────── */
(function initSectionReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const style = document.createElement('style');
  style.textContent = `
    .section-reveal { opacity: 0; transform: translateY(20px); transition: opacity 0.6s ease, transform 0.6s ease; }
    .section-reveal.in-view { opacity: 1; transform: none; }
  `;
  document.head.appendChild(style);

  const targets = document.querySelectorAll(
    '.value-item, .service-card, .process-step, .approach-item, .question-card, .cert-card'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el, i) => {
    el.classList.add('section-reveal');
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    observer.observe(el);
  });
})();

/* ── 10. МАК КАРТА — touch flip ─────────────
─────────────────────────────────────────── */
(function initMakCard() {
  const card = document.getElementById('mak-card');
  if (!card) return;

  // Touch-пристрої: клік перевертає
  card.addEventListener('click', () => {
    card.classList.toggle('flipped');
    const isFlipped = card.classList.contains('flipped');
    card.setAttribute('aria-label',
      isFlipped
        ? 'Карта дня — натисни, щоб повернути'
        : 'Карта дня — натисни, щоб перегорнути'
    );
  });

  // Клавіатура
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      card.click();
    }
  });

  // Посилання на зворотньому боці — зупинити bubble
  // щоб клік по соцмережах не перевертав карту назад
  card.querySelectorAll('.mak-social-link, .mak-cta-btn').forEach(link => {
    link.addEventListener('click', e => e.stopPropagation());
  });
})();

/* ── 11. CONTACT FORM → Telegram Bot ────────
─────────────────────────────────────────── */
(function initContactForm() {
  const form      = document.getElementById('contact-form');
  const statusEl  = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit');
  if (!form) return;

  // ⚠️ ЗАМІНИТИ на реальні значення:
  const BOT_TOKEN = 'YOUR_BOT_TOKEN';
  const CHAT_ID   = 'YOUR_CHAT_ID';

  const nameInput    = document.getElementById('cf-name');
  const contactInput = document.getElementById('cf-contact');
  const messageInput = document.getElementById('cf-message');
  const errName      = document.getElementById('err-name');
  const errContact   = document.getElementById('err-contact');

  const setError = (input, errEl, show) => {
    input.classList.toggle('invalid', show);
    errEl.hidden = !show;
    input.setAttribute('aria-invalid', show ? 'true' : 'false');
  };

  const setStatus = (msg, type) => {
    statusEl.textContent = msg;
    statusEl.className   = 'form-status ' + type;
    statusEl.hidden      = false;
  };

  // Live validation — clear error on input
  nameInput.addEventListener('input', () => {
    if (nameInput.value.trim()) setError(nameInput, errName, false);
  });
  contactInput.addEventListener('input', () => {
    if (contactInput.value.trim()) setError(contactInput, errContact, false);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name    = nameInput.value.trim();
    const contact = contactInput.value.trim();
    const message = messageInput.value.trim();

    // Validate
    let valid = true;
    if (!name)    { setError(nameInput, errName, true);       valid = false; }
    if (!contact) { setError(contactInput, errContact, true); valid = false; }
    if (!valid) return;

    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-label').hidden   = true;
    submitBtn.querySelector('.btn-sending').hidden = false;
    statusEl.hidden = true;

    const text = `📩 Нове повідомлення з сайту «Твій простір»\n\n`
      + `👤 Імʼя: ${name}\n`
      + `💬 Instagram / Telegram: ${contact}\n`
      + (message ? `\n📝 Повідомлення:\n${message}` : '');

    try {
      const res = await fetch(
        `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: CHAT_ID, text })
        }
      );
      const data = await res.json();

      if (data.ok) {
        setStatus('Дякую! Повідомлення надіслано. Відповім протягом доби 🌿', 'success');
        form.reset();
        setError(nameInput, errName, false);
        setError(contactInput, errContact, false);
      } else {
        throw new Error(data.description);
      }
    } catch (err) {
      console.error(err);
      setStatus('Щось пішло не так. Напиши мені напряму в Instagram або Telegram.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector('.btn-label').hidden   = false;
      submitBtn.querySelector('.btn-sending').hidden = true;
    }
  });
})();