/* Инфографика «Россов усердный защитник» — интерактив */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Появление блоков при прокрутке ---------- */
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  reveals.forEach((el) => io.observe(el));

  /* ---------- Анимированные счётчики ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = Number(el.dataset.count);
      cio.unobserve(el);
      if (reduceMotion || target === 0) { el.textContent = target; return; }
      const dur = 1400;
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => cio.observe(el));

  /* ---------- Прогресс прокрутки + активный пункт меню ---------- */
  const bar = document.getElementById('progress-bar');
  const links = [...document.querySelectorAll('.nav__links a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';

    const y = h.scrollTop + window.innerHeight * 0.35;
    let current = null;
    sections.forEach((s) => { if (s.offsetTop <= y) current = s; });
    links.forEach((a) => a.classList.toggle('is-active', current && a.getAttribute('href') === '#' + current.id));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Мобильное меню ---------- */
  const toggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  toggle.addEventListener('click', () => navLinks.classList.toggle('is-open'));
  navLinks.addEventListener('click', (e) => { if (e.target.tagName === 'A') navLinks.classList.remove('is-open'); });

  /* ---------- Фильтр хроники ---------- */
  const chips = document.querySelectorAll('.chip');
  const items = document.querySelectorAll('.tl__item');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    chips.forEach((c) => c.classList.remove('is-active'));
    chip.classList.add('is-active');
    const f = chip.dataset.filter;
    items.forEach((it) => {
      const show = f === 'all' || it.dataset.kind === f;
      it.classList.toggle('is-hidden', !show);
      if (show) it.classList.add('is-in');
    });
  }));

  /* ---------- Схемы битв: пошаговое переключение ---------- */
  document.querySelectorAll('.battle').forEach((battle) => {
    const svg = battle.querySelector('.battle__svg');
    const steps = [...battle.querySelectorAll('.step')];
    const layers = [...svg.querySelectorAll('.ph')];

    const setPhase = (phase) => {
      svg.dataset.phase = phase;
      layers.forEach((l) => {
        const min = Number(l.dataset.min);
        const on = phase >= min;
        const wasOn = !l.classList.contains('is-off');
        l.classList.toggle('is-off', !on);
        l.classList.toggle('is-on', on && !wasOn && min === phase);
      });
      steps.forEach((s) => s.classList.toggle('is-active', Number(s.dataset.phase) === phase));
    };
    layers.forEach((l) => l.classList.toggle('is-off', Number(l.dataset.min) > 1));

    steps.forEach((s) => s.addEventListener('click', () => setPhase(Number(s.dataset.phase))));

    // автопрокрутка шагов, когда схема попадает в кадр
    let timer = null;
    const bio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && !timer && !reduceMotion) {
          let p = 1;
          timer = setInterval(() => {
            p += 1;
            if (p > steps.length) { clearInterval(timer); timer = null; return; }
            setPhase(p);
          }, 1800);
        }
      });
    }, { threshold: 0.5 });
    bio.observe(svg);
    // клик пользователя останавливает автопоказ
    steps.forEach((s) => s.addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } }));
  });

  /* ---------- Лента наследия: перетаскивание мышью ---------- */
  const track = document.getElementById('legacy-track');
  let dragging = false, startX = 0, startLeft = 0;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    dragging = true; startX = e.clientX; startLeft = track.scrollLeft;
    track.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    track.scrollLeft = startLeft - (e.clientX - startX);
  });
  window.addEventListener('pointerup', () => { dragging = false; track.classList.remove('is-dragging'); });
})();
