/* =========================================================
   CENA 3D — um objeto 3D diferente para cada aba do site,
   trocando com a rolagem (Three.js + GSAP ScrollTrigger)
   ========================================================= */
(function scene3d() {
  const canvas = document.getElementById('webgl');
  if (!window.THREE || !canvas) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 760px)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !mobile, powerPreference: 'high-performance' });
  } catch (e) { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const GREEN = 0x22e06e, DEEP = 0x0c9a42;
  const add = THREE.AdditiveBlending;
  const lineMat = (o = 0.5, c = GREEN) => new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: o * 0.55, blending: add, depthWrite: false });
  const pointMat = (s, o = 0.9, c = GREEN) => new THREE.PointsMaterial({ color: c, size: s, transparent: true, opacity: o * 0.6, blending: add, depthWrite: false, sizeAttenuation: true });

  /* ---------- atores (um por aba) ---------- */
  const actors = {};
  function actor(name, group, base) {
    group.userData = { vis: 0, base: base || 1, mats: [] };
    group.traverse((o) => { if (o.material) { o.material.userData.max = o.material.opacity; group.userData.mats.push(o.material); } });
    group.visible = false;
    scene.add(group);
    actors[name] = group;
    return group;
  }

  // INTRO — nó toroidal em wireframe atrás da logo
  {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TorusKnotGeometry(2.4, 0.5, mobile ? 90 : 140, 10, 2, 3), lineMat(0.07)));
    const pts = new THREE.Points(new THREE.TorusKnotGeometry(2.4, 0.5, 100, 8, 2, 3), pointMat(0.045, 0.5));
    g.add(pts);
    actor('topo', g);
  }
  // INÍCIO — icosaedro facetado com núcleo pulsando
  {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(2, 1), lineMat(0.35)));
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 0), new THREE.MeshBasicMaterial({ color: DEEP, transparent: true, opacity: 0.35, blending: add, depthWrite: false }));
    core.name = 'core';
    g.add(core);
    g.add(new THREE.Points(new THREE.IcosahedronGeometry(2, 1), pointMat(0.09, 1)));
    actor('inicio', g);
  }
  // SERVIÇOS — giroscópio de 3 anéis
  {
    const g = new THREE.Group();
    [2.4, 1.9, 1.4].forEach((r, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 120), new THREE.MeshBasicMaterial({ color: GREEN, transparent: true, opacity: 0.22 - i * 0.04, blending: add, depthWrite: false }));
      ring.name = 'ring' + i;
      g.add(ring);
    });
    g.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), lineMat(0.15)));
    actor('servicos', g);
  }
  // PORTFÓLIO — grade ondulada (piso digital)
  {
    const g = new THREE.Group();
    const geo = new THREE.PlaneGeometry(16, 10, mobile ? 30 : 48, mobile ? 20 : 30);
    const plane = new THREE.Mesh(geo, lineMat(0.16));
    plane.rotation.x = -Math.PI / 2.4;
    plane.position.y = -2.6;
    plane.name = 'wave';
    plane.userData.base = geo.attributes.position.array.slice();
    g.add(plane);
    actor('portfolio', g);
  }
  // SOBRE — globo de pontos
  {
    const g = new THREE.Group();
    g.add(new THREE.Points(new THREE.SphereGeometry(2.2, 48, 32), pointMat(0.035, 0.8)));
    const eq = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.015, 6, 160), new THREE.MeshBasicMaterial({ color: GREEN, transparent: true, opacity: 0.3, blending: add, depthWrite: false }));
    eq.rotation.x = Math.PI / 2.3;
    g.add(eq);
    actor('sobre', g);
  }
  // CONTATO — túnel de anéis
  {
    const g = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.02, 6, 6), new THREE.MeshBasicMaterial({ color: GREEN, transparent: true, opacity: 0.16, blending: add, depthWrite: false }));
      ring.position.z = -i * 1.4;
      ring.rotation.z = i * 0.12;
      ring.name = 'tunnel';
      g.add(ring);
    }
    actor('contato', g);
  }

  // partículas sempre presentes (poeira digital)
  const dustCount = mobile ? 500 : 1400;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 30;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 16 - 3;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, pointMat(0.03, 0.3, 0xffffff));
  scene.add(dust);

  /* ---------- posição de cada ator na tela (desktop x mobile) ---------- */
  const layout = {
    topo:      { x: 0,    y: 0,    s: 1.25 },
    inicio:    { x: -3.2, y: 0.4,  s: 0.9 },
    servicos:  { x: 0,    y: 0.6,  s: 1.1 },
    portfolio: { x: 0,    y: 0,    s: 1 },
    sobre:     { x: -3.4, y: 0,    s: 1 },
    contato:   { x: 2.4,  y: 0,    s: 1 },
  };
  const layoutMobile = {
    topo: { x: 0, y: 0, s: 0.62 }, inicio: { x: 0, y: 1.6, s: 0.6 }, servicos: { x: 0, y: 2, s: 0.7 },
    portfolio: { x: 0, y: 0, s: 0.8 }, sobre: { x: 0, y: 1.8, s: 0.6 }, contato: { x: 0, y: 0, s: 0.75 },
  };
  const L = mobile ? layoutMobile : layout;
  Object.keys(actors).forEach((k) => actors[k].position.set(L[k].x, L[k].y, 0));

  /* ---------- troca de ator conforme a aba ativa ---------- */
  function show(name) {
    Object.keys(actors).forEach((k) => {
      const a = actors[k];
      if (window.gsap) gsap.to(a.userData, { vis: k === name ? 1 : 0, duration: k === name ? 1.4 : 0.8, ease: k === name ? 'expo.out' : 'power2.in', overwrite: true });
      else a.userData.vis = k === name ? 1 : 0;
    });
  }
  show('topo');
  if (window.ScrollTrigger) {
    ['topo', 'inicio', 'servicos', 'portfolio', 'sobre', 'contato'].forEach((id) => {
      ScrollTrigger.create({ trigger: '#' + id, start: 'top 55%', end: 'bottom 45%', onToggle: (s) => s.isActive && show(id) });
    });
  }

  /* ---------- interação: rolagem e mouse ---------- */
  let scrollVel = 0, lastY = window.scrollY;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.tx = e.clientX / window.innerWidth - 0.5;
    mouse.ty = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  function tick() {
    const t = clock.getElapsedTime();
    const y = window.scrollY;
    scrollVel += ((y - lastY) * 0.002 - scrollVel) * 0.1;
    lastY = y;
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    camera.position.x = mouse.x * 1.2;
    camera.position.y = -mouse.y * 0.8;
    camera.lookAt(0, 0, 0);

    Object.keys(actors).forEach((k) => {
      const a = actors[k], v = a.userData.vis;
      a.visible = v > 0.005;
      if (!a.visible) return;
      const s = L[k].s * (0.6 + 0.4 * v);
      a.scale.setScalar(s);
      a.userData.mats.forEach((m) => (m.opacity = m.userData.max * v));
      a.rotation.y += 0.003 + scrollVel * 0.6;
      a.rotation.x += 0.0015 + scrollVel * 0.3;
    });

    // detalhes próprios de cada ator
    const core = actors.inicio.getObjectByName('core');
    core.scale.setScalar(1 + Math.sin(t * 2) * 0.12);
    ['ring0', 'ring1', 'ring2'].forEach((n, i) => {
      const r = actors.servicos.getObjectByName(n);
      r.rotation.x = t * (0.4 + i * 0.25);
      r.rotation.y = t * (0.3 + i * 0.2);
    });
    if (actors.portfolio.visible) {
      actors.portfolio.rotation.set(0, 0, 0);
      const wave = actors.portfolio.getObjectByName('wave');
      const p = wave.geometry.attributes.position, b = wave.userData.base;
      for (let i = 0; i < p.count; i++) {
        const x = b[i * 3], yy = b[i * 3 + 1];
        p.array[i * 3 + 2] = Math.sin(x * 0.6 + t * 1.2) * 0.35 + Math.cos(yy * 0.7 + t) * 0.35;
      }
      p.needsUpdate = true;
    }
    if (actors.contato.visible) {
      actors.contato.rotation.set(0, mouse.x * 0.3, 0);
      actors.contato.children.forEach((ring, i) => {
        ring.position.z = ((i * 1.4 + t * 1.6) % 19.6) - 14;
        ring.rotation.z += 0.004;
      });
    }

    dust.rotation.y = t * 0.02 + mouse.x * 0.1;
    dust.position.y = (y * 0.0015) % 4;

    renderer.render(scene, camera);
    if (!reduce) requestAnimationFrame(tick);
  }
  tick();
})();
