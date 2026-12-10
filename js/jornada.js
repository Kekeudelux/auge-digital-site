/* =========================================================
   JORNADA 3D — a rolagem entra no escritório, entra no gabinete,
   mergulha no processador e sai direto nos botões.
   Tudo é desenhado em código (Three.js), sem imagens pesadas.
   main.js chama window.JORNADA.set(0..1) conforme a rolagem.
   ========================================================= */
(function jornada() {
  const canvas = document.getElementById('trip');
  if (!canvas || !window.THREE) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mobile = window.matchMedia('(max-width: 760px)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const C = (hex) => new THREE.Color(hex).convertSRGBToLinear();
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // sorteio fixo: o escritório é sempre igual
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  const scene = new THREE.Scene();
  scene.background = C(0x030504);
  scene.fog = new THREE.Fog(C(0x030504), 7, 19);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 40);

  /* ---------- texturas desenhadas em canvas ---------- */
  function tex(w, h, draw, repeat) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }
  const floorTex = tex(1024, 1024, (g, w, h) => {
    const rows = 8, ph = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rnd() * 300;
      while (x < w) {
        const len = 300 + rnd() * 260, l = 15 + rnd() * 8;
        g.fillStyle = `hsl(28 22% ${l}%)`;
        g.fillRect(x, r * ph, len, ph);
        for (let k = 0; k < 14; k++) {
          g.fillStyle = `rgba(0,0,0,${rnd() * 0.12})`;
          g.fillRect(x, r * ph + rnd() * ph, len, 1 + rnd() * 2);
        }
        g.fillStyle = 'rgba(0,0,0,.6)';
        g.fillRect(x, r * ph, 2, ph);
        x += len;
      }
      g.fillRect(0, r * ph, w, 2);
    }
  }, [3, 4]);
  const cityTex = tex(1024, 512, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, '#04090c'); s.addColorStop(0.65, '#0b201c'); s.addColorStop(1, '#16382b');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const bw = 24 + rnd() * 60, bh = 90 + rnd() * 270, x = rnd() * w;
      g.fillStyle = `rgb(${5 + rnd() * 6},${10 + rnd() * 10},${11 + rnd() * 8})`;
      g.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 8; yy < h - 6; yy += 11)
        for (let xx = x + 5; xx < x + bw - 6; xx += 9)
          if (rnd() > 0.68) { g.fillStyle = rnd() > 0.2 ? `rgba(255,214,150,${0.35 + rnd() * 0.5})` : 'rgba(60,240,140,.8)'; g.fillRect(xx, yy, 4, 5); }
    }
  });
  // telas dos monitores
  const drawEditor = (g, w, h) => {
    g.fillStyle = '#0a110d'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#121c16'; g.fillRect(0, 0, w, 34); g.fillRect(0, 34, 56, h); g.fillRect(w - 180, 34, 180, h);
    for (let i = 0; i < 9; i++) { g.fillStyle = i === 2 ? '#22e06e' : '#33463a'; g.fillRect(17, 56 + i * 40, 22, 22); }
    const a = g.createLinearGradient(90, 70, w - 200, h - 60);
    a.addColorStop(0, '#0c9a42'); a.addColorStop(1, '#042612');
    g.fillStyle = a; g.fillRect(90, 66, w - 304, h - 190);
    g.strokeStyle = '#3cf58a'; g.lineWidth = 5; g.beginPath();
    g.moveTo(130, h - 170); g.bezierCurveTo(230, 80, 380, 330, w - 250, 110); g.stroke();
    [[130, h - 170], [w - 250, 110], [300, 225]].forEach(([x, y]) => { g.fillStyle = '#fff'; g.fillRect(x - 6, y - 6, 12, 12); });
    for (let i = 0; i < 11; i++) { g.fillStyle = '#26362c'; g.fillRect(w - 164, 56 + i * 40, 148, 8); g.fillStyle = '#22e06e'; g.fillRect(w - 164, 56 + i * 40, 30 + rnd() * 100, 8); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { g.fillStyle = ['#157a3d', '#1fae58', '#2b4a39'][(i + r) % 3]; g.fillRect(90 + i * ((w - 304) / 6), h - 104 + r * 30, (w - 304) / 6 - 6, 22); }
  };
  const drawCode = (g, w, h) => {
    g.fillStyle = '#08100b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) {
      let x = 34 + (i % 5) * 20;
      for (let k = 0; k < 2 + rnd() * 4; k++) { const l = 26 + rnd() * 120; g.fillStyle = ['#22e06e', '#8fb6a0', '#4d6a59', '#d8efe2'][Math.floor(rnd() * 4)]; g.fillRect(x, 24 + i * 22, l, 8); x += l + 12; }
    }
  };
  const editorTex = tex(1024, 576, drawEditor), codeTex = tex(800, 520, drawCode);

  // placa-mãe: trilhas, furos e componentes
  const drawPcb = (g, w, h) => {
    g.fillStyle = '#06130c'; g.fillRect(0, 0, w, h);
    g.lineCap = 'round';
    for (let i = 0; i < 230; i++) {
      let x = rnd() * w, y = rnd() * h;
      g.strokeStyle = rnd() > 0.82 ? 'rgba(34,224,110,.75)' : 'rgba(22,105,58,.65)';
      g.lineWidth = 1 + rnd() * 2.4;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        const d = Math.floor(rnd() * 8) * Math.PI / 4, l = 18 + rnd() * 100;
        x += Math.cos(d) * l; y += Math.sin(d) * l; g.lineTo(x, y);
      }
      g.stroke();
      g.fillStyle = '#b99c52'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
    }
  };
  const pcbTex = tex(1024, 1024, drawPcb);
  const chipTex = tex(512, 512, (g, w, h) => {
    const m = g.createLinearGradient(0, 0, w, h);
    m.addColorStop(0, '#26332b'); m.addColorStop(0.5, '#141d18'); m.addColorStop(1, '#2b3a31');
    g.fillStyle = m; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#22e06e'; g.lineWidth = 5; g.strokeRect(34, 34, w - 68, h - 68);
    for (let i = 0; i < 24; i++) { const p = 52 + i * 17.6; g.fillStyle = '#1c9c50'; g.fillRect(p, 12, 6, 16); g.fillRect(p, h - 28, 6, 16); g.fillRect(12, p, 16, 6); g.fillRect(w - 28, p, 16, 6); }
    g.fillStyle = '#eafff2'; g.textAlign = 'center'; g.font = '800 92px Unbounded, Arial, sans-serif'; g.fillText('AUGE', w / 2, h / 2 + 18);
    g.fillStyle = '#22e06e'; g.font = '600 30px Manrope, Arial, sans-serif'; g.fillText('D I G I T A L', w / 2, h / 2 + 72);
  });

  /* ---------- materiais ---------- */
  const std = (hex, rough = 0.6, metal = 0, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: C(hex), roughness: rough, metalness: metal }, extra));
  const glow = (hex, k = 1) => new THREE.MeshBasicMaterial({ color: C(hex).multiplyScalar(k), toneMapped: k <= 1 });
  const M = {
    wall: std(0x141b17, 0.9), dark: std(0x0b0f0d, 0.5, 0.3), black: std(0x060807, 0.35, 0.5), metal: std(0x8b9690, 0.3, 0.9),
    desk: std(0x3a2a1e, 0.45), fabric: std(0x18221c, 0.95), leaf: std(0x1d6b39, 0.7), pot: std(0xb9b3a6, 0.8), paper: std(0xcfd4cd, 0.8),
    green: glow(0x22e06e, 1.6), soft: glow(0x22e06e, 0.8), warm: glow(0xffd9a6, 1.5),
    pcb: new THREE.MeshStandardMaterial({ map: pcbTex, emissiveMap: pcbTex, emissive: C(0xffffff).multiplyScalar(0.35), roughness: 0.55, metalness: 0.25 }),
    gold: std(0xc59a3f, 0.3, 1),
  };

  // reflexos simples para metal e vidro
  {
    const env = new THREE.Scene();
    const panel = (hex, k, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(hex).multiplyScalar(k), side: THREE.DoubleSide })); m.position.copy(p); m.lookAt(0, 0, 0); env.add(m); };
    env.background = C(0x0a100c);
    panel(0xffffff, 3, 5, 1, V(0, 5, 0)); panel(0x22e06e, 3, 1, 6, V(-5, 0, 1)); panel(0xffd9a6, 2, 2, 3, V(5, 1, 2)); panel(0xbfe8d0, 1.2, 6, 2, V(0, 1, 6));
    const p = new THREE.PMREMGenerator(renderer);
    scene.environment = p.fromScene(env, 0.05).texture;
    p.dispose();
  }

  /* ---------- peças ---------- */
  const unit = new THREE.BoxGeometry(1, 1, 1);
  function box(parent, mat, w, h, d, x, y, z, shadow = true) {
    const m = new THREE.Mesh(unit, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = shadow;
    parent.add(m);
    return m;
  }
  function cyl(parent, mat, r1, r2, h, x, y, z, seg = 24) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const office = new THREE.Group();
  scene.add(office);

  /* ---------- sala: 10 x 14 m, pé-direito 3,2 m ---------- */
  {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 18), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.38, metalness: 0.1 }));
    floor.rotation.x = -Math.PI / 2; floor.position.z = 2; floor.receiveShadow = true; office.add(floor);
    box(office, M.wall, 10, 0.1, 18, 0, 3.25, 2, false);
    box(office, M.wall, 10, 3.3, 0.1, 0, 1.6, -6, false);
    box(office, M.wall, 0.1, 3.3, 18, 5, 1.6, 2, false);
    // parede de janelas (esquerda)
    const city = new THREE.Mesh(new THREE.PlaneGeometry(18, 4.4), new THREE.MeshBasicMaterial({ map: cityTex, fog: false }));
    city.rotation.y = Math.PI / 2; city.position.set(-5.8, 1.7, 1); office.add(city);
    for (let i = 0; i < 8; i++) box(office, M.black, 0.08, 3.3, 0.07, -5, 1.6, -6 + i * 2.2);
    box(office, M.black, 0.1, 0.35, 18, -5, 0.17, 2); box(office, M.black, 0.1, 0.2, 18, -5, 3.1, 2);
    // ripas na parede do fundo + logo iluminada
    for (let i = 0; i < 44; i++) box(office, M.desk, 0.07, 3.2, 0.05, -4.85 + i * 0.226, 1.6, -5.92);
    // perfis de LED no teto
    [-2.6, 0, 2.6].forEach((x) => box(office, x ? M.warm : M.green, 0.05, 0.03, 13, x, 3.18, 1, false));
    box(office, M.green, 9.6, 0.03, 0.03, 0, 0.06, -5.85, false);
    // entrada de vidro
    const glassMat = new THREE.MeshStandardMaterial({ color: C(0x9fe8bd), transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.2, depthWrite: false });
    [[-3.05, 3.7], [3.05, 3.7]].forEach(([x, w]) => { box(office, glassMat, w, 3, 0.03, x, 1.55, 6.4, false); box(office, M.black, w, 0.08, 0.08, x, 0.06, 6.4); box(office, M.black, 0.08, 3.1, 0.08, x < 0 ? -1.2 : 1.2, 1.55, 6.4); });
    box(office, M.black, 10, 0.16, 0.1, 0, 3.1, 6.4);
    box(office, M.green, 2.3, 0.025, 0.03, 0, 3, 6.46, false);
  }
  // logo na parede do fundo (recorte da arte original)
  new THREE.TextureLoader().load('assets/logo-auge.png', (t) => {
    const img = t.image, k = img.width / 1.9115, H = 176 / 565;
    t = tex(1024, 320, (g, w, h) => { // recorta a logo e apaga o fundo escuro da arte
      g.drawImage(img, 0.4159 * k, 2.568 * H * k, k, H * k, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h);
      for (let i = 0; i < d.data.length; i += 4) { const v = clamp((Math.min(d.data[i], d.data[i + 2]) - 90) * 2, 0, 255); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; }
      g.putImageData(d, 0, 0);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4 * H), new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    m.position.set(-0.9, 2.25, -5.8);
    office.add(m);
  });

  /* ---------- mesas, cadeiras, monitores ---------- */
  function monitor(parent, map, w, h, x, y, z, ry = 0) {
    const g = new THREE.Group();
    box(g, M.black, w + 0.03, h + 0.03, 0.03, 0, 0, 0);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.1, 1.1, 1.1), toneMapped: false }));
    s.position.z = 0.0165; g.add(s);
    box(g, M.metal, 0.05, 0.26, 0.04, 0, -h / 2 - 0.1, -0.03); box(g, M.metal, 0.26, 0.015, 0.18, 0, -h / 2 - 0.222, -0.02);
    g.position.set(x, y, z); g.rotation.y = ry;
    parent.add(g);
  }
  function chair(parent, x, z, ry) {
    const g = new THREE.Group();
    box(g, M.fabric, 0.5, 0.08, 0.48, 0, 0.48, 0); const b = box(g, M.fabric, 0.46, 0.62, 0.07, 0, 0.88, 0.25); b.rotation.x = 0.12;
    cyl(g, M.metal, 0.025, 0.025, 0.36, 0, 0.27, 0, 10);
    for (let i = 0; i < 5; i++) { const l = box(g, M.black, 0.28, 0.03, 0.04, Math.cos(i * 1.2566) * 0.14, 0.07, Math.sin(i * 1.2566) * 0.14); l.rotation.y = -i * 1.2566; }
    g.position.set(x, 0, z); g.rotation.y = ry;
    parent.add(g);
  }
  function desk(x, z, w, flip) {
    const g = new THREE.Group();
    box(g, M.desk, w, 0.04, 0.8, 0, 0.74, 0);
    [-1, 1].forEach((s) => { box(g, M.black, 0.05, 0.72, 0.05, s * (w / 2 - 0.08), 0.36, 0.3); box(g, M.black, 0.05, 0.72, 0.05, s * (w / 2 - 0.08), 0.36, -0.3); });
    g.position.set(x, 0, z); g.rotation.y = flip || 0;
    office.add(g);
    return g;
  }
  // postos laterais
  [[-3.2, 3.2], [-3.2, 0.4], [3.3, 3.4], [3.3, 0.9]].forEach(([x, z], i) => {
    const d = desk(x, z, 1.7, x < 0 ? Math.PI / 2 : -Math.PI / 2);
    monitor(d, i % 2 ? codeTex : editorTex, 0.62, 0.36, 0, 1.18, -0.15);
    box(d, M.dark, 0.42, 0.02, 0.14, 0, 0.77, 0.2); box(d, M.paper, 0.22, 0.03, 0.3, -0.6, 0.775, 0.1);
    chair(d, 0.05, 0.75, 0.2 - i * 0.12);
  });
  // estante à direita
  for (let s = 0; s < 4; s++) {
    box(office, M.desk, 0.36, 0.03, 2.6, 4.75, 0.5 + s * 0.6, -3.6);
    let z = -4.8;
    while (z < -2.5) { const w = 0.03 + rnd() * 0.05, h = 0.2 + rnd() * 0.16; if (rnd() > 0.2) box(office, [M.paper, M.dark, M.leaf, M.fabric, M.pot][Math.floor(rnd() * 5)], 0.22, h, w, 4.75, 0.52 + s * 0.6 + h / 2, z); z += w + 0.008 + (rnd() > 0.85 ? 0.25 : 0); }
  }
  box(office, M.soft, 0.02, 0.02, 2.6, 4.6, 2.34, -3.6, false);
  // plantas
  const leafGeo = new THREE.SphereGeometry(1, 10, 8);
  [[-4.2, 5.5, 1.25], [4.2, 5.4, 1], [-4.1, -4.9, 1.4], [2.9, -5.2, 1]].forEach(([x, z, k]) => {
    cyl(office, M.pot, 0.2 * k, 0.15 * k, 0.4 * k, x, 0.2 * k, z);
    for (let i = 0; i < 16; i++) {
      const l = new THREE.Mesh(leafGeo, M.leaf), a = i * 2.4, t = 0.35 + rnd() * 0.75;
      l.scale.set(0.055 * k, 0.36 * k, 0.015 * k);
      l.position.set(x + Math.cos(a) * 0.2 * t * k, (0.62 + rnd() * 0.42) * k, z + Math.sin(a) * 0.2 * t * k);
      l.rotation.set(Math.sin(a) * t, a, -Math.cos(a) * t); l.castShadow = true; office.add(l);
    }
  });

  /* ---------- mesa principal com o computador ---------- */
  const DZ = -2;
  desk(0.2, DZ, 2.7);
  monitor(office, editorTex, 0.92, 0.52, -0.35, 1.24, DZ - 0.16, 0.08);
  box(office, M.dark, 0.46, 0.02, 0.15, -0.35, 0.77, DZ + 0.2); box(office, M.soft, 0.46, 0.004, 0.152, -0.35, 0.762, DZ + 0.2, false);
  const mouse3 = new THREE.Mesh(leafGeo, M.black); mouse3.scale.set(0.032, 0.02, 0.055); mouse3.position.set(0.04, 0.775, DZ + 0.21); office.add(mouse3);
  cyl(office, M.pot, 0.04, 0.035, 0.095, -0.96, 0.81, DZ + 0.16);
  chair(office, -0.75, DZ + 0.98, 0.5);
  // luminária
  cyl(office, M.metal, 0.07, 0.07, 0.015, -1.02, 0.77, DZ - 0.2); cyl(office, M.metal, 0.008, 0.008, 0.46, -1.02, 1, DZ - 0.2, 8); cyl(office, M.metal, 0.035, 0.09, 0.1, -1.0, 1.24, DZ - 0.16); cyl(office, M.warm, 0.07, 0.07, 0.01, -1.0, 1.188, DZ - 0.16);

  /* ---------- gabinete (a "CPU") ---------- */
  const T = V(1.0, 1.02, DZ + 0.02), W = 0.5, H = 0.5, D = 0.24;
  const pc = new THREE.Group(); pc.position.copy(T); office.add(pc);
  const e = 0.012;
  box(pc, M.black, W, e, D, 0, H / 2, 0); box(pc, M.black, W, e, D, 0, -H / 2, 0);
  box(pc, M.black, e, H, D, -W / 2, 0, 0); box(pc, M.black, e, H, D, W / 2, 0, 0);
  box(pc, M.black, W, H, e, 0, 0, -D / 2);
  [[-0.2, -0.085], [0.2, -0.085], [-0.2, 0.085], [0.2, 0.085]].forEach(([x, z]) => box(pc, M.black, 0.05, 0.02, 0.03, x, -H / 2 - 0.012, z));
  box(pc, M.green, W - 0.03, 0.004, 0.004, 0, H / 2 - 0.012, D / 2 - 0.006, false); box(pc, M.green, W - 0.03, 0.004, 0.004, 0, -H / 2 + 0.012, D / 2 - 0.006, false);
  const glass = box(pc, new THREE.MeshStandardMaterial({ color: C(0x7fb596), transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0.5, depthWrite: false }), W, H, 0.006, 0, 0, D / 2, false);
  // placa-mãe
  const ZB = -D / 2 + 0.012;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), M.pcb); board.position.set(-0.05, 0.055, ZB + 0.003); board.receiveShadow = true; pc.add(board);
  const CH = V(-0.06, 0.1, ZB + 0.012); // processador (posição local)
  box(pc, M.gold, 0.066, 0.066, 0.004, CH.x, CH.y, ZB + 0.005);
  box(pc, M.metal, 0.058, 0.058, 0.006, CH.x, CH.y, ZB + 0.008);
  const chip = new THREE.Mesh(new THREE.PlaneGeometry(0.054, 0.054), new THREE.MeshStandardMaterial({ map: chipTex, emissiveMap: chipTex, emissive: new THREE.Color(0.75, 0.75, 0.75), roughness: 0.35, metalness: 0.4 }));
  chip.position.copy(CH); pc.add(chip);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.0016, 8, 64), M.green); halo.position.set(CH.x, CH.y, CH.z + 0.002); pc.add(halo);
  // dissipadores, memórias, capacitores
  for (let i = 0; i < 9; i++) box(pc, M.metal, 0.02, 0.006, 0.026, CH.x - 0.075, CH.y - 0.045 + i * 0.011, ZB + 0.014);
  for (let i = 0; i < 9; i++) box(pc, M.metal, 0.006, 0.02, 0.026, CH.x - 0.045 + i * 0.011, CH.y + 0.077, ZB + 0.014);
  for (let i = 0; i < 4; i++) { box(pc, M.dark, 0.007, 0.13, 0.034, CH.x + 0.078 + i * 0.015, CH.y - 0.005, ZB + 0.018); box(pc, i % 2 ? M.soft : M.green, 0.0065, 0.128, 0.004, CH.x + 0.078 + i * 0.015, CH.y - 0.005, ZB + 0.037, false); }
  for (let i = 0; i < 12; i++) { const k = cyl(pc, i % 3 ? M.metal : M.gold, 0.0035, 0.0035, 0.009, CH.x - 0.05 + (i % 6) * 0.012, CH.y - 0.062 - Math.floor(i / 6) * 0.012, ZB + 0.008, 12); k.rotation.x = Math.PI / 2; }
  // placa de vídeo, fonte e cabos
  const fans = [];
  function fan(parent, r, x, y, z, rx, ry) {
    const g = new THREE.Group(), spin = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.055, 8, 48), M.green));
    for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(unit, M.dark); b.scale.set(r * 0.8, r * 0.36, r * 0.03); b.position.set(Math.cos(i * 0.698) * r * 0.55, Math.sin(i * 0.698) * r * 0.55, 0); b.rotation.set(0.5, 0, i * 0.698, 'ZXY'); spin.add(b); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.28, r * 0.28, r * 0.16, 20), M.black); hub.rotation.x = Math.PI / 2; spin.add(hub);
    g.add(spin); g.position.set(x, y, z); g.rotation.set(rx, ry, 0); parent.add(g); fans.push(spin);
  }
  box(pc, M.dark, 0.29, 0.035, 0.12, -0.07, -0.055, 0.0); box(pc, M.green, 0.28, 0.003, 0.003, -0.07, -0.05, 0.061, false); box(pc, M.metal, 0.29, 0.004, 0.121, -0.07, -0.036, 0);
  [-0.15, -0.07, 0.01].forEach((x) => fan(pc, 0.034, x, -0.075, 0, Math.PI / 2, 0));
  box(pc, M.dark, W - 0.03, 0.085, D - 0.03, 0, -0.2, -0.004); box(pc, M.soft, 0.1, 0.003, 0.002, -0.16, -0.18, D / 2 - 0.017, false);
  [0.15, 0.02].forEach((y) => fan(pc, 0.055, 0.225, y, 0, 0, Math.PI / 2));
  fan(pc, 0.05, -0.235, 0.14, 0, 0, Math.PI / 2);
  [[0.12, -0.1, 0.17], [0.135, -0.06, 0.15], [0.15, -0.02, 0.17]].forEach(([x, y], i) => {
    const c = new THREE.CatmullRomCurve3([V(x, -0.16, -0.03), V(x + 0.035, y, 0.02 + i * 0.012), V(x, y + 0.09, -0.02), V(0.105, 0.0 + i * 0.03, ZB + 0.01)]);
    pc.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.0038, 8), i === 1 ? M.leaf : M.black));
  });

  /* ---------- luzes ---------- */
  scene.add(new THREE.HemisphereLight(C(0x9fd8b8), C(0x0d0a07), 0.28));
  const key = new THREE.SpotLight(C(0xffdcb0), 5, 12, 0.75, 0.7, 1.4);
  key.position.set(-1.6, 3.1, 1.4); key.target.position.set(0.4, 0.7, -2); key.castShadow = !mobile;
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.camera.near = 0.5;
  scene.add(key, key.target);
  const lamp = (hex, i, dist, x, y, z) => { const l = new THREE.PointLight(C(hex), i, dist, 1.6); l.position.set(x, y, z); scene.add(l); return l; };
  lamp(0xffd2a0, 1.3, 7, -2.6, 2.8, 3); lamp(0xffd2a0, 1.3, 7, 2.6, 2.8, 3); lamp(0x22e06e, 1.5, 6, -0.9, 2.2, -5); lamp(0x4fd98a, 0.9, 5, -4.4, 1.6, -1);
  const inPc = lamp(0xbfffd8, 0.22, 0.9, T.x + 0.02, T.y + 0.13, T.z + 0.06);

  /* ---------- túnel de dados (dentro do processador) ---------- */
  const tunnel = new THREE.Scene();
  tunnel.background = C(0x020403);
  tunnel.fog = new THREE.Fog(C(0x020403), 6, 34);
  const tCam = new THREE.PerspectiveCamera(70, 1, 0.1, 60);
  const wallTex = tex(512, 1024, drawPcb, [2, 5]);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 60, 8, 1, true), new THREE.MeshBasicMaterial({ map: wallTex, side: THREE.BackSide, color: new THREE.Color(1.5, 1.7, 1.5) }));
  tube.rotation.x = Math.PI / 2; tube.position.z = -26; tunnel.add(tube);
  const N = mobile ? 160 : 360, bits = new THREE.InstancedMesh(unit, new THREE.MeshBasicMaterial({ color: C(0x3cf58a).multiplyScalar(1.6), toneMapped: false }), N);
  const bit = Array.from({ length: N }, () => ({ a: rnd() * 6.283, r: 1 + rnd() * 1.75, z: -rnd() * 50, l: 0.3 + rnd() * 2.2, w: 0.008 + rnd() * 0.022 }));
  bits.frustumCulled = false; tunnel.add(bits);
  const gate = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: tex(256, 256, (g, w) => {
    const s = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    s.addColorStop(0, '#f2fff7'); s.addColorStop(0.12, '#a9ffcd'); s.addColorStop(0.4, '#0f8a42'); s.addColorStop(1, '#000');
    g.fillStyle = s; g.fillRect(0, 0, w, w);
  }), fog: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false }));
  gate.position.z = -46; tunnel.add(gate);
  const dummy = new THREE.Object3D();

  /* ---------- caminho da câmera ---------- */
  const chipW = CH.clone().add(T), at = (x, y, z) => V(chipW.x + x, chipW.y + y, chipW.z + z);
  const keys = [
    [0.00, V(0, 1.62, 9.6), V(0, 1.5, 0)],
    [0.14, V(0, 1.6, 7.7), V(0, 1.45, 0)],
    [0.32, V(-0.45, 1.6, 3.7), V(0.2, 1.25, -2)],
    [0.47, V(0.15, 1.45, 0.75), V(0.6, 1.08, -1.95)],
    [0.60, V(0.98, 1.16, -0.72), V(1.0, 1.04, -2)],
    [0.70, at(0.05, 0.01, 0.44), at(0.02, -0.01, 0)],
    [0.79, at(0.04, 0.0, 0.17), at(0.01, 0, 0)],
    [0.86, at(0.0, 0.0, 0.062), at(0, 0, 0)],
    [0.91, at(0.0, 0.0, 0.012), at(0, 0, -0.01)],
  ];
  // interpolação suave passando por todos os pontos (Hermite)
  function path(p, n, out) {
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], h = b[0] - a[0], t = clamp((p - a[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const slope = (k, ax) => { // tangente monotônica: a câmera nunca passa do ponto
      if (k === 0 || k === keys.length - 1) return 0;
      const d0 = (keys[k][n][ax] - keys[k - 1][n][ax]) / (keys[k][0] - keys[k - 1][0]), d1 = (keys[k + 1][n][ax] - keys[k][n][ax]) / (keys[k + 1][0] - keys[k][0]);
      return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1);
    };
    ['x', 'y', 'z'].forEach((ax) => {
      out[ax] = (2 * t3 - 3 * t2 + 1) * a[n][ax] + (t3 - 2 * t2 + t) * h * slope(i, ax) + (-2 * t3 + 3 * t2) * b[n][ax] + (t3 - t2) * h * slope(i + 1, ax);
    });
    return out;
  }

  /* ---------- rolagem, mouse e loop ---------- */
  const DIVE = 0.89;
  let prog = 0, active = false, blurNow = -1;
  const m = { x: 0, y: 0, tx: 0, ty: 0 }, pos = V(0, 0, 0), look = V(0, 0, 0);
  window.addEventListener('pointermove', (ev) => { m.tx = ev.clientX / window.innerWidth - 0.5; m.ty = ev.clientY / window.innerHeight - 0.5; }, { passive: true });

  function resize() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = tCam.aspect = w / h;
    camera.fov = w < h ? 64 : 50; tCam.fov = w < h ? 84 : 70;
    camera.updateProjectionMatrix(); tCam.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  const clock = new THREE.Clock();
  function frame() {
    const t = clock.getElapsedTime(), p = prog;
    m.x += (m.tx - m.x) * 0.06; m.y += (m.ty - m.y) * 0.06;
    fans.forEach((f, i) => (f.rotation.z = t * (6 + (i % 3))));
    if (p < DIVE) {
      path(p, 1, pos); path(p, 2, look);
      const dist = pos.distanceTo(chipW), sway = Math.min(dist * 0.05, 0.28);
      camera.position.set(pos.x + m.x * sway, pos.y - m.y * sway * 0.6 + Math.sin(t * 0.9) * sway * 0.03, pos.z);
      camera.lookAt(look);
      camera.near = clamp(dist * 0.06, 0.002, 0.1); camera.far = clamp(dist * 60, 2.5, 40);
      camera.updateProjectionMatrix();
      glass.position.y = smooth(0.58, 0.7, p) * 0.62; // o vidro sobe para deixar entrar
      glass.material.opacity = 0.2 * (1 - smooth(0.62, 0.7, p));
      inPc.intensity = 0.22 + smooth(0.5, 0.72, p) * 0.3;
      halo.scale.setScalar(1 + Math.sin(t * 3) * 0.025);
      renderer.render(scene, camera);
    } else {
      const q = clamp((p - DIVE) / (1 - DIVE), 0, 1), travel = q * 34 + t * 2.2;
      bit.forEach((b, i) => {
        const z = ((b.z + travel) % 50 + 50) % 50 - 48;
        dummy.position.set(Math.cos(b.a) * b.r, Math.sin(b.a) * b.r, z); dummy.scale.set(b.w, b.w, b.l * (1 + q * 2));
        dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix);
      });
      bits.instanceMatrix.needsUpdate = true;
      wallTex.offset.y = -travel * 0.08;
      tunnel.rotation.z = q * 0.9;
      gate.scale.setScalar(1 + Math.pow(q, 3) * 28);
      gate.material.opacity = 0.7 + q * 0.3;
      tCam.position.set(m.x * 0.5, -m.y * 0.4, 0); tCam.lookAt(0, 0, -20);
      renderer.render(tunnel, tCam);
    }
    // desfoque: foco chegando no começo, no mergulho e na saída
    const bl = Math.max(16 * (1 - smooth(0.03, 0.17, p)), 12 * smooth(0.865, DIVE, p) * (1 - smooth(DIVE, 0.915, p)), 22 * smooth(0.955, 1, p));
    const r = Math.round(bl * 2) / 2 * (mobile ? 0.6 : 1);
    if (r !== blurNow) { blurNow = r; canvas.style.filter = r ? `blur(${r}px)` : 'none'; }
  }
  (function loop() { if (active && !document.hidden) frame(); requestAnimationFrame(loop); })();

  window.JORNADA = { set(p) { prog = clamp(p, 0, 1); active = p < 0.999; }, frame };
})();
