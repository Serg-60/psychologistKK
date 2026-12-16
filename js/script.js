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

  // document.body.classList.add('js-ready');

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


/* ── 5. СЕРТИФІКАТИ — список + перегляд ──────
   Відкриття: фото «вилітає» з натиснутого рядка.
   Закриття: хрестик, клік поза фото, Esc, кнопка
   «Повернутися до списку». Фото повертається в рядок.
─────────────────────────────────────────── */
(function initCertLightbox() {
  const dlg     = document.getElementById('cert-lightbox');
  const panel   = document.getElementById('cert-lb-panel');
  const img     = document.getElementById('cert-lb-img');
  const titleEl = document.getElementById('cert-lb-title');
  const dateEl  = document.getElementById('cert-lb-date');
  const closeBtn = document.getElementById('cert-lb-close');
  const backBtn  = document.getElementById('cert-lb-back');
  const items   = document.querySelectorAll('.cert-item');
  if (!dlg || !panel || !items.length) return;

  // Запасний варіант для дуже старих браузерів: просто відкрити фото
  if (typeof dlg.showModal !== 'function') {
    items.forEach(btn => btn.addEventListener('click', () => window.open(btn.dataset.src, '_blank', 'noopener')));
    return;
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastTrigger = null;
  let closing = false;

  // Прогрів фото при наведенні, щоб відкриття було миттєвим
  const preload = btn => { const i = new Image(); i.src = btn.dataset.src; };
  items.forEach(btn => {
    btn.addEventListener('pointerenter', () => preload(btn), { once: true });
    btn.addEventListener('focus',        () => preload(btn), { once: true });
  });

  // Зсув і зменшення панелі до центру натиснутого рядка
  const originTransform = () => {
    if (!lastTrigger) return 'none';
    const from = lastTrigger.getBoundingClientRect();
    const to   = panel.getBoundingClientRect();
    const dx = (from.left + from.width  / 2) - (to.left + to.width  / 2);
    const dy = (from.top  + from.height / 2) - (to.top  + to.height / 2);
    return `translate(${dx}px, ${dy}px) scale(.3)`;
  };

  const open = btn => {
    lastTrigger = btn;
    img.src = btn.dataset.src;
    img.alt = btn.dataset.alt || btn.dataset.title || '';
    titleEl.textContent = btn.dataset.title || '';
    dateEl.textContent  = btn.dataset.date  || '';

    panel.style.opacity = '0';                  // ховаємо, доки фото не готове
    document.documentElement.classList.add('cert-open');
    dlg.showModal();

    const ready = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    ready.then(() => requestAnimationFrame(() => {
      const frames = reduce
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ opacity: 0, transform: originTransform() }, { opacity: 1, transform: 'none' }];
      panel.style.opacity = '';
      panel.animate(frames, {
        duration: reduce ? 200 : 650,
        easing: 'cubic-bezier(.2,.8,.2,1)'
      });
    }));
  };

  const finish = () => {
    panel.getAnimations().forEach(a => a.cancel());
    dlg.close();
    dlg.classList.remove('is-closing');
    document.documentElement.classList.remove('cert-open');
    closing = false;

    if (lastTrigger) {
      lastTrigger.focus({ preventScroll: true });
      // Делікатне повернення до списку: плавно підкручуємо рядок у видиму зону
      lastTrigger.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      lastTrigger.classList.add('is-returned');
      const t = lastTrigger;
      setTimeout(() => t.classList.remove('is-returned'), 1900);
    }
  };

  const close = () => {
    if (closing || !dlg.open) return;
    closing = true;
    dlg.classList.add('is-closing');

    const frames = reduce
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: originTransform() }];

    const anim = panel.animate(frames, {
      duration: reduce ? 150 : 480,
      easing: 'cubic-bezier(.5,0,.75,0)',
      fill: 'forwards'
    });
    anim.onfinish = finish;
  };

  items.forEach(btn => btn.addEventListener('click', () => open(btn)));
  closeBtn.addEventListener('click', close);
  backBtn.addEventListener('click', close);

  // Клік поза фото (по затемненню або полях)
  dlg.addEventListener('click', e => {
    if (!e.target.closest('.cert-lightbox__panel, .cert-lightbox__close')) close();
  });

  // Esc: гасимо різке закриття браузера й закриваємо плавно
  dlg.addEventListener('cancel', e => {
    e.preventDefault();
    close();
  });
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
  /* Початковий стан */
  .section-reveal {
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }

  /* Поява елемента */
  .section-reveal.in-view {
    opacity: 1;
    transform: translateY(0);
  }

  /* Плавні переходи карток */
  .service-card.section-reveal {
    transition:
      opacity 0.6s ease,
      transform 0.4s ease,
      box-shadow 0.5s ease;
  }

  /* Підняття картки та тінь */
  .service-card.section-reveal.in-view:hover {
    transform: translateY(-3px);
    box-shadow: 10px 10px 28px #828383,
               -2px -2px 28px #e3e3e3;
  }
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

/* ── 10. МАК КАРТА ДНЯ — колода ─────────────
   Випадкова карта, перевертання, 3 запитання.
   Щоб підставити справжню МАК-картку: додай у
   об'єкт карти поле img: 'assets/mak/1.jpg'
─────────────────────────────────────────── */
(function initMakDeck() {
  const lift    = document.getElementById('mak-lift');
  const card    = document.getElementById('mak-card');
  const front   = document.getElementById('mak-front');
  const back    = document.getElementById('mak-back');
  const flipBtn = document.getElementById('mak-flip');
  const another = document.getElementById('mak-another');
  const artEl   = document.getElementById('mak-art');
  const titleEl = document.getElementById('mak-title');
  const backTitle = document.getElementById('mak-back-title');
  const qList   = document.getElementById('mak-questions');
  if (!card || !flipBtn || !another) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TURN = reduce ? 0 : 1000;
  const HALF = reduce ? 0 : 650;

  /* ── Малюнки карт (SVG, палітра сайту) ── */
  const MOTIFS = {
    door: c => `
      <path d="M72 205V118a28 28 0 0 1 56 0v87z" fill="${c}" opacity=".92"/>
      <circle cx="118" cy="164" r="3" fill="#F7F3EC"/>
      <path d="M40 205h120" stroke="${c}" stroke-width="2" opacity=".6"/>
      <g stroke="${c}" stroke-width="1.6" opacity=".4" stroke-linecap="round">
        <path d="M100 56v20M68 70l12 15M132 70l-12 15"/>
      </g>`,
    wave: c => `
      <circle cx="142" cy="78" r="22" fill="${c}" opacity=".75"/>
      <g fill="none" stroke="${c}" stroke-linecap="round">
        <path d="M0 140q25-22 50 0t50 0t50 0t50 0" stroke-width="3"/>
        <path d="M0 168q25-22 50 0t50 0t50 0t50 0" stroke-width="3" opacity=".7"/>
        <path d="M0 196q25-22 50 0t50 0t50 0t50 0" stroke-width="3" opacity=".45"/>
      </g>`,
    tree: c => `
      <rect x="96" y="150" width="8" height="62" rx="3" fill="${c}"/>
      <circle cx="100" cy="112" r="34" fill="${c}" opacity=".95"/>
      <circle cx="76"  cy="134" r="24" fill="${c}" opacity=".85"/>
      <circle cx="124" cy="134" r="24" fill="${c}" opacity=".85"/>
      <path d="M50 212h100" stroke="${c}" stroke-width="2" opacity=".5"/>`,
    path: c => `
      <circle cx="100" cy="72" r="20" fill="${c}" opacity=".75"/>
      <path d="M100 218C58 192 142 168 100 142C70 124 122 108 100 94"
            fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" opacity=".88"/>`,
    moon: c => `
      <mask id="mak-moon-mask">
        <rect width="200" height="260" fill="#fff"/>
        <circle cx="122" cy="102" r="42" fill="#000"/>
      </mask>
      <circle cx="92" cy="112" r="50" fill="${c}" mask="url(#mak-moon-mask)"/>
      <g fill="${c}" opacity=".8">
        <circle cx="150" cy="60" r="2.2"/><circle cx="46" cy="64" r="1.8"/>
        <circle cx="160" cy="170" r="2"/><circle cx="60" cy="190" r="1.6"/>
      </g>`,
    key: c => `
      <circle cx="100" cy="98" r="24" fill="none" stroke="${c}" stroke-width="7"/>
      <rect x="97" y="122" width="6" height="84" rx="3" fill="${c}"/>
      <rect x="103" y="176" width="20" height="6" rx="3" fill="${c}"/>
      <rect x="103" y="192" width="13" height="6" rx="3" fill="${c}"/>`
  };

  const svgFor = ({ palette: [a, b, c], motif }) => `
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="mak-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
        </linearGradient>
      </defs>
      <rect width="200" height="260" fill="url(#mak-bg)"/>
      <circle cx="100" cy="130" r="120" fill="#fff" opacity=".08"/>
      ${MOTIFS[motif](c)}
    </svg>`;

  /* ── Колода ── */
  const CARDS = [
    { img: 'assets/mak/2.jpg', title: 'Двері', motif: 'door', palette: ['#E9D9C9', '#C98791', '#793F4C'],
      q: ['Що ти відчуваєш, дивлячись на ці двері?',
          'Що, як тобі здається, може бути по той бік?',
          'До чого ти готова наблизитися — у своєму темпі?'] },
    { img: 'assets/mak/1.jpg', title: 'Сяйво', motif: 'wave', palette: ['#D8E4D3', '#A8B8A1', '#29483F'],
      q: ['Який настрій передає це зображення?',
          'Що в твоєму житті зараз схоже на цей рух?',
          'Що допомагає тобі відчувати опору, коли все рухається?'] },
    { img: 'assets/mak/5.jpg', title: 'Рівновага', motif: 'tree', palette: ['#F0EBE1', '#A8B8A1', '#29483F'],
      q: ['Що для тебе означає опора?',
          'Яка частина тебе зараз потребує більше живлення?',
          'Що ти хотіла б дозволити собі виростити?'] },
    { img: 'assets/mak/6.jpg', title: 'Місток', motif: 'path', palette: ['#F3E3D0', '#C4A66A', '#793F4C'],
      q: ['Куди, як тобі здається, веде ця дорога?',
          'Який твій крок зараз — швидкий, повільний чи зупинка?',
          'Що б ти хотіла взяти із собою, а що залишити?'] },
    { img: 'assets/mak/3.jpg', title: 'Мета', motif: 'moon', palette: ['#29483F', '#1b312b', '#F0E2BE'],
      q: ['Що ти помічаєш у цій тиші?',
          'Про що ти давно не давала собі часу подумати?',
          'Що тобі потрібно сьогодні, щоб відпочити?'] },
    { img: 'assets/mak/4.jpg',title: 'Лабіринт', motif: 'key', palette: ['#E7D3D6', '#C98791', '#29483F'],
      q: ['Що, на твою думку, може відкрити цей ключ?',
          'Чого тобі зараз бракує, щоб зробити маленький крок?',
          'Яке слово спадає на думку першим?'] }
  ];

  let queue = [];
  let current = null;
  let busy = false;

  const shuffle = arr => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  // Випадкова карта без повторів, доки не пройдена вся колода
  const draw = () => {
    if (!queue.length) {
      queue = shuffle(CARDS.slice());
      if (queue.length > 1 && queue[queue.length - 1] === current) {
        queue.unshift(queue.pop());
      }
    }
    return queue.pop();
  };

  const render = c => {
    current = c;
    artEl.innerHTML = c.img
      ? `<img src="${c.img}" alt="" />`
      : svgFor(c);
    titleEl.textContent = c.title;
    backTitle.textContent = c.title;
    qList.innerHTML = c.q.map(t => `<li>${t}</li>`).join('');
    flipBtn.setAttribute('aria-label', `Карта дня: ${c.title}. Перегорнути карту`);
  };

  const setFlipped = flipped => {
    card.classList.toggle('flipped', flipped);
    flipBtn.setAttribute('aria-expanded', String(flipped));
    front.inert = flipped;
    back.inert  = !flipped;
    lift.classList.remove('is-turning');
    void lift.offsetWidth;               // перезапуск анімації
    lift.classList.add('is-turning');
    setTimeout(() => lift.classList.remove('is-turning'), TURN);
    if (flipped) setTimeout(() => back.focus({ preventScroll: true }), HALF);
  };

  flipBtn.addEventListener('click', () => {
    if (busy || card.classList.contains('flipped')) return;
    setFlipped(true);
  });

  another.addEventListener('click', () => {
    if (busy) return;
    busy = true;
    another.disabled = true;

    const wasFlipped = card.classList.contains('flipped');
    if (wasFlipped) setFlipped(false);

    // Змінюємо карту, коли вона повернута «спиною» до нас
    setTimeout(() => {
      render(draw());
      lift.classList.remove('is-shuffling');
      void lift.offsetWidth;
      if (!reduce) lift.classList.add('is-shuffling');
      setTimeout(() => {
        lift.classList.remove('is-shuffling');
        busy = false;
        another.disabled = false;
        flipBtn.focus({ preventScroll: true });
      }, reduce ? 0 : 550);
    }, wasFlipped ? HALF : 0);
  });

  // Старт
  render(draw());
  front.inert = false;
  back.inert  = true;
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

/* ── HERO STRIP — запитання, що змінюються ───
   Лише на великих екранах. Пауза при наведенні,
   фокусі, у фоновій вкладці та за кнопкою.
─────────────────────────────────────────── */
(function initHeroStrip() {
  const strip    = document.getElementById('hero-strip');
  const list     = document.getElementById('strip-list');
  const dotsWrap = document.getElementById('strip-dots');
  const pauseBtn = document.getElementById('strip-pause');
  if (!strip || !list || !dotsWrap || !pauseBtn) return;

  const items = Array.from(list.children);
  if (items.length < 2) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide   = window.matchMedia('(min-width: 901px)');
  const INTERVAL = 4500;

  let index = 0;
  let timer = null;
  let userPaused = false;
  let hoverPaused = false;

  const dots = items.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hero__strip-dot';
    b.setAttribute('aria-label', `Запитання ${i + 1} з ${items.length}`);
    b.addEventListener('click', () => { show(i); restart(); });
    dotsWrap.appendChild(b);
    return b;
  });

  function show(i) {
    index = (i + items.length) % items.length;
    items.forEach((li, k) => li.classList.toggle('is-active', k === index));
    dots.forEach((d, k) => {
      d.classList.toggle('is-active', k === index);
      d.setAttribute('aria-current', k === index ? 'true' : 'false');
    });
  }

  const canRun = () => !reduce && wide.matches && !userPaused && !hoverPaused && !document.hidden;
  function stop()  { clearInterval(timer); timer = null; }
  function start() { if (!timer && canRun()) timer = setInterval(() => show(index + 1), INTERVAL); }
  function restart() { stop(); start(); }

  // Кнопка паузи (при reduced-motion автозміни немає, тож кнопка не потрібна)
  if (!reduce) {
    pauseBtn.hidden = false;
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      pauseBtn.classList.toggle('is-paused', userPaused);
      pauseBtn.setAttribute('aria-label',
        userPaused ? 'Відновити зміну запитань' : 'Зупинити зміну запитань');
      userPaused ? stop() : start();
    });
  }

  // Пауза при наведенні та фокусі
  strip.addEventListener('mouseenter', () => { hoverPaused = true;  stop(); });
  strip.addEventListener('mouseleave', () => { hoverPaused = false; start(); });
  strip.addEventListener('focusin',    () => { hoverPaused = true;  stop(); });
  strip.addEventListener('focusout',   () => { hoverPaused = false; start(); });

  // Вкладка у фоні та зміна ширини вікна
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  wide.addEventListener('change', () => (wide.matches ? start() : stop()));

  show(0);
  start();
})();