// Effets visuels : traînées, éclats, ondes, fissures, chiffres, lumière. Aucune règle de jeu ici.
const Fx = (() => {
  const TAU = Math.PI * 2, al = (a, b) => a + Math.random() * (b - a);
  let parts = [], taches = [], arcs = [], textes = [], foudres = [], morceaux = [], racines = [], pics = [];
  let secousse = 0, zoom = 0, eclair = 0, eclairCouleur = '255,255,255';
  const halos = {};
  // Halo doux préparé une fois par couleur puis réutilisé (bien plus rapide que shadowBlur)
  function halo(c) {
    if (halos[c]) return halos[c];
    const k = document.createElement('canvas'); k.width = k.height = 128;
    const g = k.getContext('2d'), d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    d.addColorStop(0, `rgba(${c},1)`); d.addColorStop(0.25, `rgba(${c},.55)`); d.addColorStop(0.6, `rgba(${c},.14)`); d.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = d; g.fillRect(0, 0, 128, 128);
    return halos[c] = k;
  }
  function lueur(g, x, y, r, c, a = 1) { if (r <= 0 || a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(halo(c), x - r, y - r, r * 2, r * 2); }
  function p(o) { if (parts.length < 900) parts.push(Object.assign({ z: 0, vx: 0, vy: 0, vz: 0, g: 0, t: 0, d: 0.5, r: 8, rot: al(0, TAU), vr: al(-8, 8), frein: 1 }, o)); }

  const etincelles = (x, y, z, n, c = '255,214,90', v = 520) => { for (let i = 0; i < n; i++) { const a = al(0, TAU), s = al(0.25, 1) * v; p({ k: 'trait', x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, vz: al(-0.2, 0.8) * v, g: 1100, d: al(0.22, 0.55), r: al(2, 4.5), c, frein: 2.5 }); } };
  const feuilles = (x, y, z, n, v = 260, L = ['#8fd437', '#5fae22', '#ffd23f', '#c4e84f']) => { for (let i = 0; i < n; i++) { const a = al(0, TAU), s = al(0.2, 1) * v; p({ k: 'feuille', x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, vz: al(60, v * 1.2), g: 420, d: al(0.7, 1.6), r: al(6, 12), c: L[i % 4], frein: 1.6 }); } };
  const fumee = (x, y, n, c = '196,170,120', r = 40, v = 200) => { for (let i = 0; i < n; i++) { const a = al(0, TAU), s = al(0.3, 1) * v; p({ k: 'fumee', x, y, z: al(0, 14), vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.55, vz: al(10, 60), d: al(0.5, 1.1), r: al(0.6, 1.3) * r, c, frein: 3 }); } };
  const cailloux = (x, y, n, v = 420, c = ['#8a7a5c', '#6b5b3e', '#a99a74']) => { for (let i = 0; i < n; i++) { const a = al(0, TAU), s = al(0.2, 1) * v; p({ k: 'caillou', x, y, z: 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, vz: al(0.5, 1.3) * v, g: 1500, d: al(0.6, 1.1), r: al(4, 11), c: c[i % c.length] }); } };
  const braises = (x, y, r, n, c = '255,214,90') => { for (let i = 0; i < n; i++) { const a = al(0, TAU), s = Math.sqrt(Math.random()) * r; p({ k: 'lueur', x: x + Math.cos(a) * s, y: y + Math.sin(a) * s * 0.65, z: al(0, 20), vz: al(60, 260), d: al(0.5, 1.3), r: al(5, 15), c }); } };
  const etoile = (x, y, z, r, c = '255,240,170') => p({ k: 'etoile', x, y, z, d: 0.2, r, c, vr: 0 });
  const onde = (x, y, r, c = '255,176,40', d = 0.5, ep = 26) => p({ k: 'onde', x, y, d, r, c, ep });
  const colonne = (x, y, r, h, c = '255,186,60', d = 0.5) => p({ k: 'colonne', x, y, d, r, h, c });

  // Vent : filets d'air blancs, et sacs plastique emportés
  const vent = (x, y, z, vx, vy, plastique, d = 0.42) => p(plastique ? { k: 'sac', x, y, z, vx, vy, d, r: al(16, 26), n: Math.floor(al(0, 4)) } : { k: 'trait', x, y, z, vx, vy, d, r: al(4, 9), c: Math.random() < 0.6 ? '235,250,255' : '150,225,255' });
  const TEINTES_SAC = ['#f4fbff', '#8fd8f7', '#a5efc0', '#ffe27a'];
  function sac(g, x, y, r, n, rot) { // sac de caisse : ventre gonflé, bas froissé, deux anses en boucle
    const e = Math.max(2, r * 0.11); g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = g.lineCap = 'round';
    for (const [l, c] of [[r * 0.2 + e * 2, 'rgba(30,50,70,.9)'], [r * 0.2, TEINTES_SAC[n % 4]]]) { g.lineWidth = l; g.strokeStyle = c; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * r * 0.34, -r * 0.62, r * 0.2, r * 0.46, q * 0.12, Math.PI * 0.95, Math.PI * 2.05); g.stroke(); } }
    g.fillStyle = TEINTES_SAC[n % 4]; g.strokeStyle = 'rgba(30,50,70,.9)'; g.lineWidth = e;
    g.beginPath(); g.moveTo(-r * 0.62, -r * 0.6); g.quadraticCurveTo(0, -r * 0.38, r * 0.62, -r * 0.6); g.quadraticCurveTo(r * 1.08, r * 0.1, r * 0.82, r * 0.92); for (const [a, b] of [[0.5, 0.78], [0.2, 0.98], [-0.12, 0.8], [-0.45, 1], [-0.82, 0.86]]) g.lineTo(r * a, r * b); g.quadraticCurveTo(-r * 1.08, r * 0.1, -r * 0.62, -r * 0.6); g.closePath(); g.fill(); g.stroke();
    g.globalAlpha *= 0.75; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-r * 0.5, -r * 0.2); g.quadraticCurveTo(-r * 0.7, r * 0.2, -r * 0.48, r * 0.6); g.stroke(); g.strokeStyle = 'rgba(40,80,110,.55)'; g.beginPath(); g.moveTo(r * 0.1, -r * 0.3); g.lineTo(r * 0.22, r * 0.35); g.moveTo(r * 0.5, -r * 0.3); g.lineTo(r * 0.42, r * 0.5); g.stroke(); g.restore();
  }

  // Flammes : de grosses lueurs qui montent et passent du jaune au rouge
  const flamme = (x, y, r, n, t = 30, vx = 0, vy = 0) => { for (let i = 0; i < n; i++) { const a = al(0, TAU), s = Math.sqrt(Math.random()) * r; p({ k: 'flamme', x: x + Math.cos(a) * s, y: y + Math.sin(a) * s * 0.65, z: al(4, 24), vx: vx * al(0.75, 1.1) + al(-30, 30), vy: vy * al(0.75, 1.1) + al(-20, 20), vz: al(50, 190), d: al(0.3, 0.75), r: t * al(0.7, 1.3) }); } };
  // Pics de glace qui sortent du sol
  const glace = (x, y, r, n = 9, d = 0.9) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + al(-0.2, 0.2), s = r * al(0.55, 1); pics.push({ x: x + Math.cos(a) * s, y: y + Math.sin(a) * s * 0.65, h: al(0.6, 1.25) * Math.min(150, 50 + r * 0.42), l: al(9, 18), inc: Math.cos(a) * 0.42, t: -i * 0.008, d }); } pics.sort((a, b) => a.y - b.y); };

  // Grande entaille blanche et jaune qui barre l'écran, et boule de lumière hérissée
  const entaille = (x, y, z, l, rot, c = '255,205,50', d = 0.24) => p({ k: 'entaille', x, y, z, r: l, rot, vr: 0, c, d });
  const boule = (x, y, z, r, c = '255,190,40', d = 0.34) => p({ k: 'boule', x, y, z, r, c, vr: 0, d });
  function fissure(x, y, r, c = '255,190,60') {
    const br = [];
    for (let i = 0; i < 7; i++) {
      let a = i / 7 * TAU + al(-0.25, 0.25), px = 0, py = 0; const l = [[0, 0]], n = 5;
      for (let j = 1; j <= n; j++) { a += al(-0.4, 0.4); const s = r / n * al(0.45, 0.85); px += Math.cos(a) * s; py += Math.sin(a) * s * 0.65; l.push([px, py]); }
      br.push(l);
    }
    taches.push({ k: 'fissure', x, y, br, c, t: 0, d: 4 });
  }
  const tache = (x, y, r, c, d = 6) => taches.push({ k: 'tache', x, y, r, c, t: 0, d, rot: al(0, 3) });
  const arc = o => arcs.push(Object.assign({ t: 0 }, o));
  const texte = (s, x, y, o = {}) => { if (textes.length < 70) textes.push(Object.assign({ s, x: x + al(-14, 14), y, t: 0, d: 0.85, r: 30, c: '#fff', vx: al(-50, 50) }, o)); };
  function foudre(x1, y1, x2, y2, c = '150,255,120', d = 0.2) {
    const l = [[x1, y1]], n = 8;
    for (let i = 1; i < n; i++) { const k = i / n; l.push([x1 + (x2 - x1) * k + al(-22, 22), y1 + (y2 - y1) * k + al(-22, 22)]); }
    l.push([x2, y2]); foudres.push({ l, c, t: 0, d });
  }
  // Le monstre vole en morceaux : on découpe son propre dessin en tuiles
  function briser(img, x, y, z, w, h, miroir, dx, dy, n = 5) {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const ox = (i + 0.5) / n - 0.5, oy = (j + 0.5) / n;
      morceaux.push({ img, sx: i / n, sy: j / n, n, w: w / n, h: h / n, miroir, x: x + (miroir ? -ox : ox) * w, y, z: z + (1 - oy) * h,
        vx: (miroir ? -ox : ox) * 700 + dx * al(100, 420), vy: al(-120, 120) + dy * al(60, 260), vz: al(120, 560), rot: 0, vr: al(-11, 11), t: 0, d: al(0.6, 1.1) });
    }
    if (morceaux.length > 260) morceaux.splice(0, morceaux.length - 260);
  }
  function racine(x, y, r, duree) {
    const br = [];
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + al(-0.2, 0.2); br.push({ a, h: al(0.8, 1.35) * r * 1.5, e: al(7, 13), c: al(-0.6, 0.6), dl: al(0, 0.16) }); }
    racines.push({ x, y, r, br, t: 0, d: duree });
  }

  const secouer = v => { secousse = Math.min(34, Math.max(secousse, v)); };
  const coupDeZoom = v => { zoom = Math.max(zoom, v); };
  const flash = (a, c = '255,255,255') => { eclair = Math.max(eclair, a); eclairCouleur = c; };

  function avancer(dt) {
    const vieillir = l => l.filter(o => (o.t += dt) < o.d);
    for (const q of parts) {
      const f = Math.exp(-q.frein * dt); q.vx *= f; q.vy *= f;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= q.g * dt; q.rot += q.vr * dt;
      if (q.z < 0 && q.g) { q.z = 0; q.vz *= -0.35; q.vx *= 0.6; q.vy *= 0.6; if (q.k === 'feuille') q.vr = 0; }
    }
    for (const m of morceaux) { m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.vz -= 1500 * dt; m.rot += m.vr * dt; if (m.z < 0) { m.z = 0; m.vz *= -0.4; m.vx *= 0.5; m.vy *= 0.5; m.vr *= 0.4; } }
    for (const t of textes) t.x += t.vx * dt;
    parts = vieillir(parts); taches = vieillir(taches); arcs = vieillir(arcs); textes = vieillir(textes);
    foudres = vieillir(foudres); morceaux = vieillir(morceaux); racines = vieillir(racines); pics = vieillir(pics);
    secousse *= Math.exp(-7 * dt); if (secousse < 0.2) secousse = 0;
    zoom *= Math.exp(-6 * dt); eclair *= Math.exp(-9 * dt); if (eclair < 0.01) eclair = 0;
  }

  // Ajoute au tracé une branche large au départ et pointue au bout
  function effile(g, l, ep) {
    const n = l.length - 1, c = [[], []];
    l.forEach((q, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = ep * (1 - i / n); c[0].push([q[0] - (b[1] - a[1]) / d * e, q[1] + (b[0] - a[0]) / d * e]); c[1].unshift([q[0] + (b[1] - a[1]) / d * e, q[1] - (b[0] - a[0]) / d * e]); });
    [...c[0], ...c[1]].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath();
  }

  // ---- Dessin au sol (sous les personnages)
  function sol(g) {
    for (const t of taches) {
      const a = Math.min(1, (t.d - t.t) / 1.2);
      if (t.k === 'tache') { lueur(g, t.x, t.y, t.r, t.c, a * 0.5); continue; }
      const chaud = Math.max(0, 1 - t.t / 1.3), pousse = Math.min(1, t.t / 0.09);
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (const passe of [0, 1]) {
        if (passe && !chaud) break;
        g.globalCompositeOperation = passe ? 'lighter' : 'source-over';
        g.globalAlpha = passe ? chaud : a * 0.26; g.fillStyle = passe ? `rgb(${t.c})` : '#2e2410';
        g.beginPath();
        for (const l of t.br) effile(g, l.map(q => [t.x + q[0] * pousse, t.y + q[1] * pousse]), passe ? 4 : 5);
        g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    }
    g.globalCompositeOperation = 'lighter';
    for (const q of parts) if (q.k === 'onde') {
      const k = q.t / q.d, e = 1 - (1 - k) ** 3, r = q.r * e;
      g.strokeStyle = `rgb(${q.c})`;
      for (const [l, a, m] of [[2.2, 0.3, 1], [1, 0.75, 1], [0.32, 1, 0]]) { g.globalCompositeOperation = m ? 'source-over' : 'lighter'; g.globalAlpha = (1 - k) * a; g.lineWidth = q.ep * (1 - k) * l + 1; g.beginPath(); g.ellipse(q.x, q.y, r, r * 0.65, 0, 0, TAU); g.stroke(); }
      g.globalCompositeOperation = 'lighter';
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  function dessinerRacines(g) {
    for (const o of racines) {
      g.lineCap = 'round';
      for (const b of o.br) {
        const k = Math.max(0, Math.min(1, (o.t - b.dl) / 0.2)) * Math.min(1, (o.d - o.t) / 0.3); if (k <= 0) continue;
        const x = o.x + Math.cos(b.a) * o.r * 1.15, y = o.y + Math.sin(b.a) * o.r * 0.75, h = b.h * k, tx = o.x + Math.cos(b.a) * o.r * 0.15, n = 12;
        const l = [[x, y]];
        for (let i = 1; i <= n; i++) { const u = i / n, cx = x + Math.cos(b.a) * o.r * 0.55; l.push([(1 - u) ** 2 * x + 2 * u * (1 - u) * cx + u * u * tx + Math.sin(u * 7 + b.a * 3) * 5, y - h * Math.sin(u * 1.75)]); }
        g.beginPath(); effile(g, l, b.e + 3); g.fillStyle = '#2f1d0d'; g.fill();
        g.beginPath(); effile(g, l, b.e); g.fillStyle = '#8a5a2b'; g.fill();
        g.beginPath(); effile(g, l.map(q => [q[0] - b.e * 0.3, q[1]]), b.e * 0.32); g.fillStyle = '#c08a45'; g.fill();
        g.fillStyle = '#7fc62e'; for (const i of [5, 9]) { g.beginPath(); g.ellipse(l[i][0] + 7, l[i][1] - 4, 8, 4, -0.6 + b.c, 0, TAU); g.fill(); }
      }
    }
  }

  // ---- Dessin par-dessus les personnages
  function dessus(g) {
    dessinerRacines(g);
    for (const q of pics) {
      if (q.t < 0) continue; const k = Math.min(1, q.t / 0.09), f = Math.min(1, (q.d - q.t) / 0.25), h = q.h * k, tx = q.x + q.inc * h, ty = q.y - h; g.globalAlpha = f;
      for (const [a, b, c] of [[-1, 0.15, '#eafcff'], [0.15, 1, '#5cc4f2']]) { g.fillStyle = c; g.beginPath(); g.moveTo(q.x + a * q.l, q.y); g.lineTo(tx, ty); g.lineTo(q.x + b * q.l, q.y + 5); g.fill(); }
      g.strokeStyle = '#1b6fb0'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x - q.l, q.y); g.lineTo(tx, ty); g.lineTo(q.x + q.l, q.y + 3); g.stroke();
    }
    for (const m of morceaux) {
      g.save(); g.globalAlpha = Math.min(1, (m.d - m.t) * 4); g.translate(m.x, m.y - m.z); g.rotate(m.rot); if (m.miroir) g.scale(-1, 1);
      const W = m.img.width, H = m.img.height; g.drawImage(m.img, m.sx * W, m.sy * H, W / m.n, H / m.n, -m.w / 2, -m.h / 2, m.w, m.h); g.restore();
    }
    for (const q of parts) {
      const k = q.t / q.d, y = q.y - q.z;
      if (q.k === 'fumee') lueurDouce(g, q.x, y, q.r * (0.6 + k), q.c, (1 - k) * 0.5);
      else if (q.k === 'sac') { g.globalAlpha = Math.min(1, (1 - k) * 3); sac(g, q.x, y, q.r, q.n, q.rot); }
      else if (q.k === 'feuille') { g.save(); g.globalAlpha = Math.min(1, (1 - k) * 3); g.translate(q.x, y); g.rotate(q.rot); g.scale(1, 0.35 + 0.5 * Math.abs(Math.sin(q.t * 7 + q.r))); g.fillStyle = q.c; g.beginPath(); g.moveTo(-q.r, 0); g.quadraticCurveTo(0, -q.r * 0.9, q.r, 0); g.quadraticCurveTo(0, q.r * 0.9, -q.r, 0); g.fill(); g.restore(); }
      else if (q.k === 'caillou') { g.save(); g.globalAlpha = Math.min(1, (1 - k) * 3); g.translate(q.x, y); g.rotate(q.rot); g.fillStyle = q.c; g.fillRect(-q.r / 2, -q.r / 2, q.r, q.r * 0.8); g.fillStyle = 'rgba(255,255,220,.35)'; g.fillRect(-q.r / 2, -q.r / 2, q.r, q.r * 0.25); g.restore(); }
    }
    g.globalCompositeOperation = 'lighter';
    for (const a of arcs) trainee(g, a);
    for (const q of parts) {
      const k = q.t / q.d, y = q.y - q.z;
      if (q.k === 'trait') { g.globalAlpha = 1 - k; g.strokeStyle = `rgb(${q.c})`; g.lineWidth = q.r * (1 - k); g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x, y); g.lineTo(q.x - q.vx * 0.045, y - (q.vy - q.vz) * 0.045); g.stroke(); }
      else if (q.k === 'lueur') lueur(g, q.x + Math.sin(q.t * 5 + q.r) * 6, y, q.r * (1.3 - k), q.c, (1 - k) * 1.2);
      else if (q.k === 'flamme') { const r = q.r * (1.15 - k * 0.8); lueur(g, q.x, y, r * 1.5, '255,70,15', (1 - k) * 0.6); lueur(g, q.x, y, r, k < 0.45 ? '255,190,70' : '255,110,30', (1 - k) * 0.5); }
      else if (q.k === 'etoile') { const r = q.r * (1 - k * 0.6); lueur(g, q.x, y, r * 0.8, q.c, 1 - k); g.globalAlpha = 1 - k; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const b = q.rot + i * TAU / 8, s = i % 2 ? r * 0.11 : r * (i % 4 ? 0.55 : 1); g.lineTo(q.x + Math.cos(b) * s, y + Math.sin(b) * s); } g.fill(); }
      else if (q.k === 'entaille') { const e = Math.min(1, q.t / 0.05), l = q.r * (0.5 + 0.5 * e) * (1 + k * 0.25), w = q.r * 0.055 * (1 - k); g.save(); g.translate(q.x, y); g.rotate(q.rot); for (const [m, a, c] of [[3.4, 0.35, q.c], [1.7, 0.8, q.c], [0.7, 1, '255,255,245']]) { g.globalAlpha = a * (1 - k * k); g.fillStyle = `rgb(${c})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -w * m, l, 0); g.quadraticCurveTo(0, w * m, -l, 0); g.fill(); } g.restore(); lueur(g, q.x, y, q.r * 0.42, q.c, (1 - k) * 0.8); }
      else if (q.k === 'boule') { const e = 1 - (1 - k) ** 3, r = q.r * (0.45 + 0.65 * e); lueur(g, q.x, y, r * 1.35, q.c, (1 - k) * 1.1); lueur(g, q.x, y, r * 0.75, '255,250,215', (1 - k) ** 2 * 1.3); g.fillStyle = `rgb(${q.c})`; g.globalAlpha = (1 - k) * 0.75; g.beginPath(); for (let i = 0; i < 14; i++) { const b = q.rot + i * TAU / 14, L = r * (0.8 + 0.55 * ((i * 37) % 10) / 10), s = 0.045; g.moveTo(q.x + Math.cos(b - s) * r * 0.2, y + Math.sin(b - s) * r * 0.2); g.lineTo(q.x + Math.cos(b) * L, y + Math.sin(b) * L); g.lineTo(q.x + Math.cos(b + s) * r * 0.2, y + Math.sin(b + s) * r * 0.2); } g.fill(); }
      else if (q.k === 'colonne') { const w = q.r * (1.3 - k * 0.8), im = halo(q.c), h = q.h * (0.7 + 0.3 * Math.min(1, k * 5)); g.globalAlpha = (1 - k) * 0.95; g.drawImage(im, 0, 0, 128, 64, q.x - w, q.y - h, w * 2, h); g.drawImage(im, 0, 64, 128, 64, q.x - w, q.y, w * 2, w * 0.4); }
    }
    for (const f of foudres) for (const [l, a, c] of [[13, 0.25, f.c], [5, 0.8, f.c], [2, 1, '255,255,255']]) {
      g.globalAlpha = (1 - f.t / f.d) * a; g.strokeStyle = `rgb(${c})`; g.lineWidth = l; g.lineJoin = 'round'; g.beginPath(); f.l.forEach(q => g.lineTo(q[0], q[1])); g.stroke();
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  function lueurDouce(g, x, y, r, c, a) { g.globalAlpha = Math.max(0, a); g.drawImage(halo(c), x - r, y - r * 0.8, r * 2, r * 1.6); }

  // Traînée du maillet : un croissant qui s'efface derrière le coup
  function trainee(g, a) {
    const av = Math.min(1, a.t / a.trace), eff = Math.max(0, (a.t - a.trace * 0.55) / (a.d - a.trace * 0.55)), n = 36;
    const x = a.suit ? a.suit.x : a.x, y = (a.suit ? a.suit.y : a.y) - a.haut;
    const fin = a.a0 + (a.a1 - a.a0) * (1 - (1 - av) ** 2), deb = a.a0 + (fin - a.a0) * eff;
    const tour = Math.min(Math.abs(fin - deb), TAU * 0.985), sens = fin > deb ? 1 : -1, d0 = fin - sens * tour;
    if (tour < 0.05) return;
    for (const [rExt, rInt, c, al1, m] of [[1.08, 0.3, '255,120,20', 0.55, 1], [1.02, 0.6, a.c, 0.95, 1], [0.99, 0.86, '255,255,240', 1, 0]]) {
      const R = a.r * rExt, d = g.createConicGradient(sens > 0 ? d0 : fin, 0, 0), q = tour / TAU, f = u => `rgba(${c},${al1 * u ** 1.5 * (1 - eff)})`;
      for (const u of [0, 0.25, 0.5, 0.75, 1]) d.addColorStop(u * q, f(sens > 0 ? u : 1 - u));
      if (q < 1) d.addColorStop(Math.min(1, q + 0.001), `rgba(${c},0)`);
      g.globalCompositeOperation = m ? 'source-over' : 'lighter'; g.globalAlpha = 1; g.save(); g.translate(x, y); g.scale(1, a.plat); g.fillStyle = d; g.beginPath();
      for (let i = 0; i <= n; i++) { const b = d0 + sens * tour * i / n; g.lineTo(Math.cos(b) * R, Math.sin(b) * R); }
      for (let i = n; i >= 0; i--) { const u = i / n, b = d0 + sens * tour * u, e = R * (1 - (1 - rInt / rExt) * Math.sin(Math.min(1, u * 1.25) * Math.PI / 2)); g.lineTo(Math.cos(b) * e, Math.sin(b) * e); }
      g.fill(); g.restore();
    }
    g.globalCompositeOperation = 'lighter';
    if (eff < 0.6) lueur(g, x + Math.cos(fin) * a.r * 0.92, y + Math.sin(fin) * a.r * 0.92 * a.plat, a.r * 0.36, a.c, 1 - eff);
  }

  function chiffres(g) {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const t of textes) {
      const k = t.t / t.d, saut = t.t < 0.12 ? 0.5 + t.t / 0.12 * 0.9 : Math.max(1, 1.4 - (t.t - 0.12) * 5), y = t.y - 70 * (1 - (1 - k) ** 2);
      g.globalAlpha = Math.min(1, (1 - k) * 3); g.font = `${t.r * saut}px "Lilita One", sans-serif`;
      g.lineWidth = t.r * 0.24; g.strokeStyle = 'rgba(52,26,6,.92)'; g.strokeText(t.s, t.x, y); g.fillStyle = t.c; g.fillText(t.s, t.x, y);
    }
    g.globalAlpha = 1;
  }

  return { vent, sac, lueur, etincelles, feuilles, fumee, cailloux, braises, etoile, onde, colonne, fissure, tache, arc, texte, foudre, briser, racine, flamme, glace, entaille, boule,
    secouer, coupDeZoom, flash, avancer, sol, dessus, chiffres,
    vider() { parts = []; taches = []; arcs = []; textes = []; foudres = []; morceaux = []; racines = []; pics = []; secousse = zoom = eclair = 0; },
    // Chaque effet lumineux éclaire aussi le décor
    eclairer(f) { let n = 0; for (const q of parts) { if (q.k === 'onde' || q.k === 'colonne') f(q.x, q.y, q.r * 1.5 + 90, q.c, (1 - q.t / q.d) * 0.9); else if (q.k === 'flamme' && n++ % 6 === 0) f(q.x, q.y - q.z, 190, '255,140,50', (1 - q.t / q.d) * 0.5); else if (q.k === 'boule') f(q.x, q.y - q.z, q.r * 2, q.c, 1 - q.t / q.d); else if (q.k === 'etoile' && n++ % 5 === 0) f(q.x, q.y - q.z, 200, q.c, 0.6); } for (const q of foudres) f(q.l[8][0], q.l[8][1], 180, q.c, 0.5); },
    camera() { return { x: al(-1, 1) * secousse, y: al(-1, 1) * secousse, zoom }; },
    eclat() { return { a: eclair, c: eclairCouleur }; }, nombre: () => parts.length + morceaux.length };
})();
