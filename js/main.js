/* =========================================================
   AUGE DIGITAL · animações e links de WhatsApp
   ========================================================= */

// >>>>>> TROQUE AQUI PELO SEU NÚMERO (DDI + DDD + número, só dígitos) <<<<<<
const WHATSAPP_NUMBER = '5574988711490';

const WA_MESSAGES = {
  identidade: 'Olá, Kekeu! Vim pelo site e quero um orçamento de IDENTIDADE VISUAL para minha marca.',
  artistas: 'Olá, Kekeu! Vim pelo site e quero um orçamento de IDENTIDADE VISUAL PARA ARTISTAS.',
  midiakit: 'Olá, Kekeu! Vim pelo site e quero um orçamento de MÍDIA KIT.',
  landing: 'Olá, Kekeu! Vim pelo site e quero um orçamento de LANDING PAGE para o meu negócio.',
  mentoria: 'Olá, Kekeu! Vim pelo site e quero saber valores da MENTORIA IA.',
  studio: 'Olá, Kekeu! Vim pelo site e quero um orçamento de ensaio com IA no AUGE STUDIO.',
  contato: 'Olá, Kekeu! Vim pelo site da Auge Digital e quero um orçamento.',
};

/* ---------- WhatsApp ---------- */
function formatPhone(n) {
  const d = n.replace(/\D/g, '');
  if (d.length === 13) return `(${d.slice(2, 4)}) ${d.slice(4, 9)}-${d.slice(9)}`;
  if (d.length === 12) return `(${d.slice(2, 4)}) ${d.slice(4, 8)}-${d.slice(8)}`;
  return '+' + d;
}
document.querySelectorAll('[data-wa]').forEach((a) => {
  const msg = WA_MESSAGES[a.dataset.wa] || WA_MESSAGES.contato;
  a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  a.target = '_blank';
  a.rel = 'noopener';
});
document.querySelectorAll('[data-wa-number]').forEach((el) => (el.textContent = formatPhone(WHATSAPP_NUMBER)));
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- Portfólio (dados em js/portfolio.js) ---------- */
const BEHANCE = window.BEHANCE_URL || 'https://www.behance.net/';
document.querySelectorAll('[data-behance]').forEach((a) => (a.href = BEHANCE));
const ring = document.getElementById('ring');
const projects = (window.PORTFOLIO || []).slice(0, 12);
projects.forEach((p, i) => {
  const a = document.createElement('a');
  a.className = 'pcard';
  a.href = p.url || BEHANCE;
  a.target = '_blank';
  a.rel = 'noopener';
  a.style.setProperty('--i', i);
  a.innerHTML = (p.img
    ? `<img src="${p.img}" alt="${p.title}" loading="lazy" />`
    : `<span class="pcard__ph" aria-hidden="true"><span class="logo-crop"><img src="assets/logo-auge.png" alt="" /></span><b>${String(i + 1).padStart(2, '0')}</b></span>`) +
    `<span class="pcard__meta"><small>${p.tag || ''}</small><strong>${p.title}</strong></span>`;
  a.setAttribute('aria-label', `${p.title} — ver no Behance`);
  ring.appendChild(a);
});
ring.style.setProperty('--n', projects.length);

/* ---------- Menu mobile ---------- */
const nav = document.getElementById('nav');
const burger = document.getElementById('burger');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
document.querySelectorAll('#navLinks a').forEach((a) =>
  a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  })
);

/* ---------- Animações ---------- */
(function initMotion() {
  if (!window.gsap || !window.ScrollTrigger) return; // sem internet: o site continua 100% visível
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // A jornada em fotos só entra com animação liberada
  const trip = !reduce;
  if (trip) document.documentElement.classList.add('has-trip');

  // Rolagem fluida
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Âncoras internas com rolagem suave (exceto links de WhatsApp)
  document.querySelectorAll('a[href^="#"]:not([data-wa])').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: a.getAttribute('href') === '#topo' ? 0 : -10, duration: 1.6 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Barra de progresso
  gsap.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // Nav: some ao descer, volta ao subir; fica sólida depois da intro
  ScrollTrigger.create({
    start: 'top -80',
    end: 'max',
    onUpdate: (self) => {
      nav.classList.toggle('is-solid', self.scroll() > window.innerHeight * 0.9);
      if (!nav.classList.contains('is-open')) nav.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > window.innerHeight * 1.3);
    },
  });
  // link ativo
  ['topo', 'servicos', 'portfolio', 'ia', 'sobre', 'contato'].forEach((id) => {
    const link = document.querySelector(`.nav__links a[href="#${id}"]`);
    ScrollTrigger.create({
      trigger: '#' + id, start: 'top 50%', end: 'bottom 50%',
      onToggle: (s) => link && link.classList.toggle('is-active', s.isActive),
    });
  });

  if (reduce) return;

  /* ---- INTRO: entrada da logo ---- */
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .from('.intro__logo-inner', { opacity: 0, scale: 0.82, filter: 'blur(40px)', duration: 2 })
    .from('.intro__grid', { opacity: 0, duration: 1.6 }, 0.2)
    .from('.intro__tag', { opacity: 0, y: 24, letterSpacing: '0.9em', duration: 1.4 }, 0.6)
    .from('.intro__hint', { opacity: 0, y: 16, duration: 1 }, 1)
    .from('.nav > *', { y: -30, opacity: 0, duration: 1.2, stagger: 0.1 }, 0.8);

  /* ---- Botões: chegam do fundo da cena, desfocados, e param nítidos ---- */
  const arrive = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
    .from('.services .section-head > *', { z: -500, scale: 0.7, opacity: 0, filter: 'blur(18px)', duration: 1.3, stagger: 0.07 }, 0)
    .from('.card', {
      z: -1500, rotationX: 35, rotationY: (i) => [28, 10, -10, -28, 22, 0, -22][i] || 0, opacity: 0, filter: 'blur(26px)',
      duration: 1.7, stagger: { each: 0.07, from: 'center' },
    }, 0.1);

  if (trip) {
    /* ---- INTRO: logo > escritório > gabinete > processador > botões ---- */
    const introEl = document.querySelector('.intro');
    const arriveIf = (p) => p > 0.94 && arrive.play();
    const sync = (self) => introEl.classList.toggle('is-through', self.progress > 0.998);
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.intro', start: 'top top', end: () => '+=' + window.innerHeight * (window.innerWidth < 760 ? 4.2 : 5.2),
        scrub: 0.8, pin: true, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: sync, onRefresh: sync,
      },
      onUpdate() { arriveIf(this.progress()); },
    });
    // cada foto: chega desfocada, a câmera avança nela e ela se desfaz na próxima
    const shotEls = gsap.utils.toArray('.trip__shot');
    const win = [[0.03, 0.3], [0.26, 0.5], [0.46, 0.68], [0.64, 0.84], [0.8, 0.97]];
    shotEls.forEach((el, i) => {
      const [a, b] = win[i], fade = 0.05;
      tl.fromTo(el, { opacity: 0, filter: 'blur(18px)', scale: i ? 1.0 : 1.04 }, { opacity: 1, filter: 'blur(0px)', duration: fade + 0.02 }, a)
        .to(el, { scale: i === 4 ? 4.2 : 2.3, ease: 'power1.in', duration: b - a }, a)
        .to(el, { opacity: i === 4 ? 1 : 0, filter: 'blur(16px)', duration: fade }, b - fade);
    });
    tl.to('.trip__flash', { opacity: 1, duration: 0.05 }, 0.9)
      .to(shotEls[4], { opacity: 0, duration: 0.04 }, 0.93)
      .to('.intro__logo', { scale: 2.4, filter: 'blur(30px)', opacity: 0, ease: 'power2.in', duration: 0.13 }, 0)
      .to('.intro__ui', { opacity: 0, y: -60, duration: 0.06 }, 0)
      .to('.intro__bgfx', { opacity: 0, duration: 0.14 }, 0)
      .to('#webgl', { opacity: 0, duration: 0.08 }, 0)
      .to('.intro__skip', { autoAlpha: 0, duration: 0.05 }, 0.8)
      .to('.intro', { opacity: 0, duration: 0.06 }, 0.94)
      .to('#webgl', { opacity: 1, duration: 0.04 }, 0.96);
  } else {
    ScrollTrigger.create({ trigger: '.services', start: 'top 70%', onEnter: () => arrive.play() });
    gsap.timeline({
      scrollTrigger: { trigger: '.intro', start: 'top top', end: '+=110%', scrub: 1, pin: true, anticipatePin: 1 },
    })
      .to('.intro__logo', { scale: 1.7, filter: 'blur(36px)', opacity: 0, ease: 'power2.in' }, 0)
      .to('.intro__ui', { opacity: 0, y: -60, filter: 'blur(10px)', ease: 'none', duration: 0.5 }, 0)
      .to('.intro__bgfx', { opacity: 0.25, scale: 1.3, ease: 'none' }, 0);
  }

  /* ---- Títulos: letras entram com desfoque ---- */
  document.querySelectorAll('[data-split]').forEach((el) => {
    if (!window.SplitText) {
      gsap.from(el, { y: 60, opacity: 0, filter: 'blur(12px)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
      return;
    }
    const split = new SplitText(el, { type: 'words,chars', wordsClass: 'w' });
    gsap.set(split.words, { display: 'inline-block', whiteSpace: 'nowrap' });
    gsap.from(split.chars, {
      yPercent: 90, opacity: 0, rotateX: -70, filter: 'blur(10px)', transformOrigin: '50% 100% -20px',
      duration: 1.1, ease: 'expo.out', stagger: 0.018,
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  /* ---- Parágrafos e blocos ---- */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, filter: 'blur(10px)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.utils.toArray('[data-reveal-group]').forEach((group) => {
    gsap.from(group.children, { z: -500, opacity: 0, filter: 'blur(16px)', duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: group, start: 'top 90%' } });
  });
  /* ---- Botões compactos: entram um a um, de baixo, girando e desfocados ---- */
  gsap.utils.toArray('.minis').forEach((group) => {
    const items = group.querySelectorAll('.mini');
    gsap.timeline({ scrollTrigger: { trigger: group, start: 'top 88%' } })
      .from(items, { y: 46, rotationX: -75, transformOrigin: '50% 100%', opacity: 0, filter: 'blur(12px)', duration: 1.1, ease: 'expo.out', stagger: 0.08 })
      .add(() => items.forEach((el, i) => setTimeout(() => { el.classList.add('is-in'); setTimeout(() => el.classList.remove('is-in'), 900); }, i * 80)), 0.35);
  });

  /* ---- HERO: foto e cards ---- */
  const heroTl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top 75%' }, defaults: { ease: 'expo.out' } });
  heroTl
    .from('.hero__photo', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.6 })
    .from('.hero__photo img', { scale: 1.35, filter: 'blur(14px)', duration: 2 }, 0)
    .from('.hero__ring', { scale: 0.6, opacity: 0, duration: 1.6 }, 0.2)
    .from('.float-card', { opacity: 0, scale: 0.7, y: 40, filter: 'blur(10px)', duration: 1.2, stagger: 0.15 }, 0.6);

  gsap.utils.toArray('.float-card').forEach((c, i) => {
    gsap.to(c, { yPercent: i % 2 ? 14 : -14, duration: 2.6 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
  gsap.to('.hero__visual', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__text', { yPercent: -14, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center top+=30%', end: 'bottom top', scrub: true } });
  gsap.to('.hero__bg img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top bottom', end: 'bottom top', scrub: true } });

  // parallax com o mouse
  if (finePointer) {
    const cards = gsap.utils.toArray('.float-card').map((el) => ({
      d: parseFloat(el.dataset.depth || 1),
      x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3' }),
      r: gsap.quickTo(el, 'rotation', { duration: 0.8, ease: 'power3' }),
    }));
    const photoX = gsap.quickTo('.hero__photo', 'x', { duration: 1, ease: 'power3' });
    document.querySelector('.hero').addEventListener('pointermove', (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      cards.forEach((c) => { c.x(nx * 40 * c.d); c.r(nx * 4 * c.d); });
      photoX(nx * -14);
    });
  }

  /* ---- Faixa + marquee que reage à rolagem ---- */
  const marquee = gsap.to('.marquee__track', { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    trigger: '.band', start: 'top bottom', end: 'bottom top',
    onUpdate: (s) => {
      const v = gsap.utils.clamp(-6, 6, s.getVelocity() / 300);
      gsap.to(marquee, { timeScale: (s.direction === 1 ? 1 : -1) * (1 + Math.abs(v)), duration: 0.3, overwrite: true });
      gsap.to(marquee, { timeScale: s.direction === 1 ? 1 : -1, duration: 1.2, delay: 0.3 });
    },
  });
  gsap.from('.band', { clipPath: 'inset(0% 50% 0% 50%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.band', start: 'top 85%' } });

  /* ---- Serviços: cards em 3D ---- */
  if (finePointer) {
    document.querySelectorAll('.card').forEach((card) => {
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        rx((0.5 - py) * 10); ry((px - 0.5) * 12);
        card.style.setProperty('--mx', px * 100 + '%');
        card.style.setProperty('--my', py * 100 + '%');
      });
      card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  /* ---- Portfólio: carrossel 3D que gira com a rolagem ---- */
  const cards = gsap.utils.toArray('.pcard');
  if (cards.length) {
    const step = 360 / cards.length;
    const state = { rot: 0, drift: 0 };
    const paint = () => {
      const r = state.rot + state.drift;
      ring.style.transform = `translateZ(calc(var(--radius) * -1)) rotateY(${-r}deg)`;
      cards.forEach((c, i) => {
        let d = (((i * step - r) % 360) + 540) % 360 - 180; // -180..180, 0 = de frente
        const f = 1 - Math.min(Math.abs(d) / 180, 1);
        c.style.opacity = 0.25 + f * 0.75;
        c.style.filter = `brightness(${0.45 + f * 0.6}) blur(${(1 - f) * 2}px)`;
        c.style.zIndex = Math.round(f * 100);
      });
    };
    gsap.to(state, { rot: 360 - step, ease: 'none', onUpdate: paint, scrollTrigger: { trigger: '.portfolio', start: 'top top', end: '+=160%', pin: true, scrub: 1, anticipatePin: 1 } });
    gsap.to(state, { drift: 8, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: paint });
    gsap.from('.carousel', { rotateX: 40, scale: 0.7, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.portfolio', start: 'top 70%' } });
    paint();
  }

  /* ---- Sobre ---- */
  gsap.from('.about__photo-clip', { clipPath: 'inset(0% 0% 100% 0% round 28px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.about', start: 'top 70%' } });
  gsap.fromTo('.about__photo img', { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.about__bgword', { xPercent: -42 }, { xPercent: -58, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

  document.querySelectorAll('[data-count]').forEach((el) => {
    const obj = { v: parseFloat(el.dataset.from || 0) };
    gsap.to(obj, {
      v: parseFloat(el.dataset.count), duration: 2, ease: 'power3.out',
      onUpdate: () => (el.textContent = Math.round(obj.v)),
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });

  /* ---- Citação: palavras acendem conforme a rolagem ---- */
  if (window.SplitText) {
    const q = new SplitText('.quote__text', { type: 'words' });
    gsap.fromTo(q.words, { opacity: 0.12, filter: 'blur(4px)' }, {
      opacity: 1, filter: 'blur(0px)', stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.quote', start: 'top 70%', end: 'bottom 70%', scrub: true },
    });
  }
  gsap.from('.quote footer', { opacity: 0, y: 20, duration: 1, scrollTrigger: { trigger: '.quote footer', start: 'top 92%' } });

  /* ---- CTA final ---- */
  gsap.fromTo('.final__glow', { scale: 0.6, opacity: 0 }, { scale: 1.1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'center center', scrub: true } });

  /* ---- Botões magnéticos ---- */
  if (finePointer) {
    document.querySelectorAll('.btn, .wa-float').forEach((b) => {
      const x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
      const y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.18);
        y((e.clientY - r.top - r.height / 2) * 0.25);
      });
      b.addEventListener('pointerleave', () => { x(0); y(0); });
    });

    // brilho que segue o mouse
    const cursor = document.querySelector('.cursor');
    const cx = gsap.quickTo(cursor, 'x', { duration: 0.6, ease: 'power3' });
    const cy = gsap.quickTo(cursor, 'y', { duration: 0.6, ease: 'power3' });
    window.addEventListener('pointermove', (e) => { cursor.classList.add('is-on'); cx(e.clientX); cy(e.clientY); });
  }

  gsap.from('.wa-float', { scale: 0, rotate: -90, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: '.hero', start: 'top 60%' } });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
