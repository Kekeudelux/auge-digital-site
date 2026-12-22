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

document.querySelectorAll('.metal:not(.work, .artist)').forEach((el) => {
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

/* ---------- Logo da abertura: cada letra recortada do mesmo metal líquido ---------- */
(function metalLogo() {
  const svg = document.querySelector('.intro__letters');
  const VIEW = 565;
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;inset:0;visibility:hidden;pointer-events:none;z-index:-3';
  svg.parentElement.append(host);
  let mount;
  try {
    mount = new PaperShaders.ShaderMount(host, PaperShaders.liquidMetalFragmentShader, METAL, { preserveDrawingBuffer: true }, reduceMotion ? 0 : 0.6, 0, 1);
  } catch {
    host.remove();
    return; // sem WebGL, as letras ficam em prata
  }
  const source = host.querySelector('canvas');
  const wrap = document.createElement('div');
  wrap.className = 'intro__letters';
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', 'Auge Digital');
  const letters = [...svg.querySelectorAll('.letter')].map((p) => {
    const b = p.getBBox();
    const box = { x: b.x - 1, y: b.y - 1, w: b.width + 2, h: b.height + 2 };
    const canvas = document.createElement('canvas');
    canvas.className = 'letter';
    canvas.style.cssText = `--d:${p.style.getPropertyValue('--d')};left:${box.x / 5.65}%;top:${box.y / 1.76}%;width:${box.w / 5.65}%;height:${box.h / 1.76}%`;
    wrap.append(canvas);
    return { canvas, ctx: canvas.getContext('2d'), box, path: new Path2D(p.getAttribute('d')) };
  });
  // o mesmo brilho atravessa a palavra inteira, não recomeça a cada letra
  const silver = (ctx, box, w, h) => {
    const at = (x, y) => [((x - box.x) * w) / box.w, ((y - box.y) * h) / box.h];
    const g = ctx.createLinearGradient(...at(0, 0), ...at(VIEW, 176));
    [[0, '#8a8a8a'], [0.18, '#dcdcdc'], [0.34, '#6f6f6f'], [0.5, '#c9c9c9'], [0.64, '#7a7a7a'], [0.8, '#ededed'], [1, '#858585']].forEach((s) => g.addColorStop(...s));
    return g;
  };
  let raf = 0;
  let seen = false;
  const paint = () => {
    raf = 0;
    if (source.width > 1) {
      const k = (host.clientWidth / VIEW) * Math.min(window.devicePixelRatio || 1, 2);
      const s = source.width / VIEW;
      letters.forEach(({ canvas, ctx, box, path }) => {
        const w = Math.ceil(box.w * k);
        const h = Math.ceil(box.h * k);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'copy';
        ctx.fillStyle = silver(ctx, box, w, h); // piso prateado: nenhuma parte da letra some no preto
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighten';
        ctx.drawImage(source, box.x * s, box.y * s, box.w * s, box.h * s, 0, 0, w, h);
        ctx.globalCompositeOperation = 'destination-in';
        ctx.setTransform(w / box.w, 0, 0, h / box.h, (-box.x * w) / box.w, (-box.y * h) / box.h);
        ctx.fill(path, 'evenodd');
      });
      if (svg.isConnected) svg.replaceWith(wrap);
    }
    if (seen && (!reduceMotion || svg.isConnected)) raf = requestAnimationFrame(paint);
  };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    mount.setSpeed(seen && !reduceMotion ? 0.6 : 0);
    if (seen && !raf) raf = requestAnimationFrame(paint);
  }).observe(host.parentElement);
  if (reduceMotion) window.addEventListener('resize', () => requestAnimationFrame(paint));
})();

/* ---------- Motions e artes ---------- */
const works = [...document.querySelectorAll('.work')];

// Um só shader pinta o aro de todos os quadrados: o navegador limita quantos WebGL ficam abertos.
function sharedRim(cards) {
  const host = document.createElement('div');
  const { width, height } = cards[0].parentElement.matches('li') ? cards[0].parentElement.getBoundingClientRect() : cards[0].getBoundingClientRect();
  host.style.cssText = `position:fixed;top:0;left:0;width:${width}px;height:${height}px;visibility:hidden;pointer-events:none;z-index:-3`;
  document.body.append(host);
  let mount;
  try {
    mount = new PaperShaders.ShaderMount(host, PaperShaders.liquidMetalFragmentShader, METAL, { preserveDrawingBuffer: true }, 0, 0, 1);
  } catch {
    host.remove();
    return; // fica o aro metálico em CSS
  }
  const source = host.querySelector('canvas');
  const visible = new Set();
  let raf = 0;
  const paint = () => {
    raf = 0;
    if (source.width > 1) {
      visible.forEach((rim) => {
        if (rim.width !== source.width || rim.height !== source.height) { rim.width = source.width; rim.height = source.height; }
        const ctx = rim.getContext('2d');
        ctx.clearRect(0, 0, rim.width, rim.height);
        ctx.drawImage(source, 0, 0);
      });
    }
    if (visible.size && !reduceMotion) raf = requestAnimationFrame(paint);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    mount.setSpeed(visible.size && !reduceMotion ? 0.6 : 0);
    if (visible.size && !raf) raf = requestAnimationFrame(paint);
  });
  cards.forEach((c) => io.observe(c.querySelector('.work__rim')));
}
const artists = [...document.querySelectorAll('.artist')];
sharedRim(works);
sharedRim(artists);

// a prévia só baixa e toca quando aparece na tela
const previews = new IntersectionObserver((entries) => {
  entries.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) return v.pause();
    if (!v.src) v.src = v.dataset.src;
    if (!viewer.open) v.play().catch(() => {});
  });
}, { threshold: 0.15 });
const viewer = document.getElementById('viewer');
const stage = viewer.querySelector('.viewer__stage');
if (!reduceMotion) document.querySelectorAll('.work video').forEach((v) => previews.observe(v));

// clicar abre grande; o motion toca com som
works.forEach((w) => w.addEventListener('click', () => {
  const src = w.dataset.full;
  let media;
  if (src.endsWith('.mp4')) {
    media = document.createElement('video');
    Object.assign(media, { src, controls: true, autoplay: true, loop: true, playsInline: true });
  } else {
    media = document.createElement('img');
    Object.assign(media, { src, alt: w.querySelector('.work__media').alt });
  }
  stage.replaceChildren(media);
  viewer.showModal();
  document.documentElement.style.overflow = 'hidden';
  document.querySelectorAll('.work video').forEach((v) => v.pause());
}));
viewer.addEventListener('click', (e) => { if (!stage.contains(e.target)) viewer.close(); });
viewer.addEventListener('close', () => {
  stage.replaceChildren();
  document.documentElement.style.overflow = '';
  if (reduceMotion) return;
  document.querySelectorAll('.work video').forEach((v) => {
    const r = v.getBoundingClientRect();
    if (v.src && r.bottom > 0 && r.top < innerHeight) v.play().catch(() => {});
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
  document.querySelectorAll('.links, .tray, .bio__cols, .works').forEach((group) =>
    group.querySelectorAll(':scope > [data-in]').forEach((el, i) => el.style.setProperty('--d', i * 0.12 + 's')));

  const enter = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add('is-in');
      // voltou para baixo da tela: pode entrar de novo na próxima descida
      else if (e.boundingClientRect.top >= window.innerHeight) e.target.classList.remove('is-in');
    });
  }, { threshold: [0, 0.15] });
  document.querySelectorAll('[data-in], [data-words]').forEach((el) => enter.observe(el));

  // as fotos dos artistas surgem uma a uma, no ritmo da rolagem
  const reveal = () => {
    const vh = window.innerHeight;
    const slots = artists.map((a) => a.parentElement.getBoundingClientRect());
    artists.forEach((a, i) => {
      const column = slots.filter((s, k) => k < i && Math.abs(s.top - slots[i].top) < 2).length;
      const t = Math.min(Math.max((vh * (0.96 - column * 0.12) - slots[i].top) / (vh * 0.34), 0), 1);
      a.style.setProperty('--p', (1 - (1 - t) ** 2).toFixed(3));
      a.classList.toggle('is-sharp', t === 1);
    });
  };
  window.addEventListener('scroll', reveal, { passive: true });
  window.addEventListener('resize', reveal);
  reveal();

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
