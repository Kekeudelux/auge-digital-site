/* =========================================================
   AUGE DIGITAL · links do WhatsApp, fundo, botões e doca
   ========================================================= */

// >>>>>> TROQUE AQUI PELO SEU NÚMERO (DDI + DDD + número, só dígitos) <<<<<<
const WHATSAPP_NUMBER = '5574988711490';

const WA_MESSAGES = {
  motion: 'Olá, Kekeu! Vim pelo site e quero um orçamento de MOTION DESIGN.',
  logo: 'Olá, Kekeu! Vim pelo site e quero um orçamento de LOGO.',
  identidade: 'Olá, Kekeu! Vim pelo site e quero um orçamento de IDENTIDADE VISUAL para minha marca.',
  mentoria: 'Olá, Kekeu! Vim pelo site e quero saber valores da MENTORIA IA.',
  contato: 'Olá, Kekeu! Vim pelo site da Auge Digital e quero um orçamento.',
};

document.querySelectorAll('[data-wa]').forEach((a) => {
  const msg = WA_MESSAGES[a.dataset.wa] || WA_MESSAGES.contato;
  a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
});
document.getElementById('year').textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Fundo de caracteres, em tons de prata ---------- */
window.mountAsciiField?.(document.getElementById('ascii'), { colors: ['#4a4a4a', '#9a9a9a', '#ffffff'] });

/* ---------- Botões de metal líquido ---------- */
const METAL = {
  u_repetition: 4, u_softness: 0.5, u_shiftRed: 0.3, u_shiftBlue: 0.3, u_distortion: 0, u_contour: 0,
  u_angle: 45, u_scale: 8, u_shape: 1, u_offsetX: 0.1, u_offsetY: -0.1,
};
function mountMetal(el) {
  let mount = null;
  try {
    mount = new PaperShaders.ShaderMount(
      el.querySelector('.metal__shader'), PaperShaders.liquidMetalFragmentShader, METAL, undefined, reduceMotion ? 0 : 0.6,
    );
  } catch {
    return; // sem WebGL, fica o aro metálico em CSS
  }
  if (reduceMotion) return;
  const rest = () => mount.setSpeed(el.matches(':hover') ? 1 : 0.6);
  el.addEventListener('pointerenter', rest);
  el.addEventListener('pointerleave', rest);
  el.addEventListener('click', () => {
    mount.setSpeed(2.4);
    setTimeout(rest, 300);
  });
}
// cada botão só liga o shader quando chega perto da tela
const metalObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    metalObserver.unobserve(e.target);
    mountMetal(e.target);
  });
}, { rootMargin: '300px' });

document.querySelectorAll('.metal').forEach((el) => {
  metalObserver.observe(el);
  if (reduceMotion || el.tagName !== 'A') return;
  const layer = document.createElement('span');
  layer.className = 'metal__ripples';
  layer.setAttribute('aria-hidden', 'true');
  el.append(layer);
  el.addEventListener('pointerdown', (e) => {
    const r = el.getBoundingClientRect();
    const drop = document.createElement('i');
    drop.style.left = e.clientX - r.left + 'px';
    drop.style.top = e.clientY - r.top + 'px';
    drop.addEventListener('animationend', () => drop.remove());
    layer.append(drop);
  });
});

/* ---------- Docas: o item perto do mouse cresce ---------- */
document.querySelectorAll('[data-dock]').forEach((dock) => {
  if (reduceMotion) return;
  const items = [...dock.querySelectorAll('[data-dock-item]')];
  dock.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    items.forEach((it) => {
      const r = it.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2)) / (r.width * 1.8);
      it.style.setProperty('--m', d < 1 ? (Math.cos(d * Math.PI) + 1) / 2 : 0);
    });
  });
  dock.addEventListener('pointerleave', () => items.forEach((it) => it.style.setProperty('--m', 0)));
});

/* ---------- Entradas: textos e elementos saem do desfoque ao descer ---------- */
if (document.documentElement.classList.contains('anim')) {
  document.querySelectorAll('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.style.setProperty('--step', words.length > 12 ? '28ms' : '80ms');
    el.replaceChildren(...words.flatMap((word, i) => {
      const w = document.createElement('span');
      w.className = 'w';
      w.style.setProperty('--i', i);
      w.textContent = word;
      return i ? [' ', w] : [w];
    }));
  });
  // vizinhos entram um depois do outro
  document.querySelectorAll('.links, .tray, .bio__cols').forEach((group) =>
    group.querySelectorAll(':scope > [data-in]').forEach((el, i) => el.style.setProperty('--d', i * 0.12 + 's')));

  const enter = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add('is-in');
      // voltou para baixo da tela: pode entrar de novo na próxima descida
      else if (e.boundingClientRect.top >= window.innerHeight) e.target.classList.remove('is-in');
    });
  }, { threshold: [0, 0.15] });
  document.querySelectorAll('[data-in], [data-words]').forEach((el) => enter.observe(el));

  // a logo da abertura se desfoca conforme a página desce
  const logo = document.querySelector('.intro__logo');
  const fade = () => logo.style.setProperty('--out', Math.min(window.scrollY / (window.innerHeight * 0.6), 1).toFixed(3));
  window.addEventListener('scroll', fade, { passive: true });
  fade();
}

/* ---------- Seção ativa ---------- */
const sections = document.querySelectorAll('main > section');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    document.body.classList.toggle('is-intro', e.target.id === 'topo');
    document.querySelectorAll('.dock__item[href^="#"]').forEach((a) => {
      const on = a.getAttribute('href') === '#' + e.target.id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-50% 0px -50% 0px' });
sections.forEach((s) => sectionObserver.observe(s));
