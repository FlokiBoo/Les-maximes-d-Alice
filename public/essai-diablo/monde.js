'use strict';
// La zone : clairières et chemins, le sol peint par morceaux, les arbres, et tout ce qui empêche de sortir.
const { hypot: H } = Math, TAU = Math.PI * 2, borne = (v, a, b) => Math.max(a, Math.min(b, v)), al = (a, b) => a + Math.random() * (b - a), auHasard = l => l[Math.floor(Math.random() * l.length)];
const dist = (a, b) => H(a.x - b.x, (a.y - b.y) * PERSPECTIVE);
const versSol = (a, b) => Math.atan2((b.y - a.y) * PERSPECTIVE, b.x - a.x); // angle au sol de a vers b
const ecart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const img = {}, tactileMonde = matchMedia('(pointer: coarse)').matches;

const Monde = (() => {
  // Chaque forme est un segment épais, en coordonnées du sol (y multiplié par PERSPECTIVE)
  const formes = [], parLieu = {};
  for (const k in LIEUX) { const l = LIEUX[k], w = l.large || 0; formes.push(parLieu[k] = { lieu: k, ax: l.x - w, ay: l.y * PERSPECTIVE, bx: l.x + w, by: l.y * PERSPECTIVE, r: l.r }); }
  for (const [a, b, r] of CHEMINS) { const p = LIEUX[a], q = LIEUX[b], s = (a.length * 7 + b.length * 13) % 2 ? 1 : -1, mx = (p.x + q.x) / 2 - (q.y - p.y) * 0.13 * s, my = (p.y + q.y) / 2 + (q.x - p.x) * 0.07 * s; for (const [u, v] of [[p, { x: mx, y: my }], [{ x: mx, y: my }, q]]) formes.push({ chemin: a + '-' + b, ax: u.x, ay: u.y * PERSPECTIVE, bx: v.x, by: v.y * PERSPECTIVE, r }); }
  let actives = formes;
  const restreindre = f => { actives = f ? formes.filter(f) : formes; };
  function loin(f, x, Y) { const dx = f.bx - f.ax, dy = f.by - f.ay, t = dx || dy ? borne(((x - f.ax) * dx + (Y - f.ay) * dy) / (dx * dx + dy * dy), 0, 1) : 0, px = f.ax + dx * t, py = f.ay + dy * t; return [H(x - px, Y - py) - f.r, px, py]; }
  const dehors = (x, y, L = formes) => { let m = 1e9; for (const f of L) { const d = loin(f, x, y * PERSPECTIVE)[0]; if (d < m) m = d; } return m; }; // négatif = sur le chemin
  function garder(o, marge = (o.r || 0) * 0.8) { // garde sur le chemin ; dit si un bord a été touché
    const Y = o.y * PERSPECTIVE; let m = 1e9, P = null, F = null; for (const f of actives) { const q = loin(f, o.x, Y), d = q[0] + marge; if (d <= 0) return null; if (d < m) { m = d; P = q; F = f; } }
    const n = H(o.x - P[1], Y - P[2]) || 1, k = (F.r - marge) / n; const nx = (P[1] - o.x) / n, ny = (P[2] - Y) / n; o.x = P[1] + (o.x - P[1]) * k; o.y = (P[2] + (Y - P[2]) * k) / PERSPECTIVE; return [nx, ny];
  }
  const lieuDe = (x, y) => { for (const k in parLieu) if (loin(parLieu[k], x, y * PERSPECTIVE)[0] < 0) return k; return null; };

  // ---- Hasard fixe : la zone est la même à chaque partie
  let graine = 7; const rnd = () => (graine = (graine * 16807) % 2147483647) / 2147483647, ra = (a, b) => a + rnd() * (b - a);
  const teinte = x => borne((x - 4200) / 3800, 0, 1); // 0 = vert vif au départ, 1 = automne près de l'Ogre
  const arbres = [], details = [];
  for (let y = 700; y < MONDE.h - 100; y += 92) for (let x = 150; x < 9700; x += 118) {
    const X = x + ra(-46, 46), Y = y + ra(-34, 34), d = dehors(X, Y); if (d < 26 || d > 420) continue;
    const cacherait = dehors(X, Y - 150) < 0 || dehors(X, Y - 60) < 0, t = teinte(X), bois = X > 3900 && X < 5300;
    if (cacherait) { if (d < 120) arbres.push(rnd() < 0.5 ? { n: 'p_marguerite', x: X, y: Y, h: ra(60, 100), vent: 1 } : { n: 'p_champignon', x: X, y: Y, h: ra(55, 90) }); continue; }
    if (bois && d < 190 && rnd() < 0.5) arbres.push({ n: 'p_champignon', x: X, y: Y, h: ra(190, 330) });
    else arbres.push({ n: rnd() < t * 0.9 ? 'p_automne' : 'p_chene', x: X, y: Y, h: ra(270, 390), m: rnd() < 0.5 });
  }
  for (let i = 0; i < 1500; i++) { const x = ra(200, 9200), y = ra(700, MONDE.h - 200); if (dehors(x, y) < -30) details.push({ x, y, k: rnd() < 0.24 ? 'fleur' : rnd() < 0.6 ? 'herbe' : 'caillou', s: ra(0.7, 1.4), c: rnd() }); }
  arbres.sort((a, b) => a.y - b.y);

  // ---- Le sol, peint par carrés de 900 et gardé en mémoire
  const T = 900, garde = new Map(), E = tactileMonde ? 0.75 : 1; let motifs = null;
  function trace(g, f, plus) { g.moveTo(f.ax - Math.sin(Math.atan2(f.by - f.ay, f.bx - f.ax)) * (f.r + plus), (f.ay + Math.cos(Math.atan2(f.by - f.ay, f.bx - f.ax)) * (f.r + plus)) / PERSPECTIVE); // une forme agrandie de « plus »
    const a = Math.atan2(f.by - f.ay, f.bx - f.ax), R = f.r + plus; g.save(); g.scale(1, 1 / PERSPECTIVE); g.arc(f.ax, f.ay, R, a + Math.PI / 2, a + Math.PI * 1.5); g.arc(f.bx, f.by, R, a - Math.PI / 2, a + Math.PI / 2); g.closePath(); g.restore();
  }
  function peindre(i, j) {
    const c = document.createElement('canvas'); c.width = c.height = Math.ceil(T * E); const g = c.getContext('2d', { alpha: false }); g.setTransform(E, 0, 0, E, -i * T * E, -j * T * E);
    if (!motifs) { motifs = {}; for (const n of ['herbe', 'canopee', 'sable']) motifs[n] = g.createPattern(img['t_' + n], 'repeat'); }
    const X = i * T, Y = j * T; g.fillStyle = motifs.canopee; g.fillRect(X, Y, T, T); g.fillStyle = `rgba(${Math.round(24 + 90 * teinte(X + T / 2))},58,20,.32)`; g.fillRect(X, Y, T, T);
    const F = LIEUX.forge, touche = formes.filter(f => Math.min(f.ax, f.bx) - f.r - 200 < X + T && Math.max(f.ax, f.bx) + f.r + 200 > X && (Math.min(f.ay, f.by) - f.r - 200) / PERSPECTIVE < Y + T && (Math.max(f.ay, f.by) + f.r + 200) / PERSPECTIVE > Y);
    for (const [p, s] of [[74, 'rgba(18,40,14,.55)'], [34, '#4f7a22']]) { g.fillStyle = s; g.beginPath(); for (const f of touche) if (f.lieu !== 'forge') trace(g, f, p); g.fill(); }
    g.fillStyle = motifs.herbe; g.beginPath(); for (const f of touche) if (f.lieu !== 'forge') trace(g, f, 12); g.fill();
    // Le sentier de terre
    for (const [p, s] of [[14, 'rgba(120,120,40,.4)'], [0, motifs.sable]]) { g.fillStyle = s; g.beginPath(); for (const f of touche) if (f.chemin) trace(g, { ...f, r: 62 }, p); g.fill(); }
    const M = { camp: ['s_patte', 640], menhirs: ['s_menhirs', 900], ogre: ['s_ogre', 1240] }; for (const k in M) { const l = LIEUX[k], [n, w] = M[k], h = w * img[n].height / img[n].width; if (l.x + w > X && l.x - w < X + T) g.drawImage(img[n], l.x - w / 2, l.y - h / 2, w, h); }
    if (X + T > F.x - 1300) { if (!motifs.forge) { const m = motifs.forge = document.createElement('canvas'); m.width = 2200; m.height = 1237; const q = m.getContext('2d'); q.drawImage(img.forge, 0, 0, 2200, 1237); q.globalCompositeOperation = 'destination-in'; for (const [a, b, n] of [[0, 0, 2200], [0, 1, 1237]]) { const d = b ? q.createLinearGradient(0, 0, 0, n) : q.createLinearGradient(0, 0, n, 0), e = b ? 0.06 : 0.12; d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(e, '#000'); d.addColorStop(1 - e, '#000'); d.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = d; q.fillRect(0, 0, 2200, 1237); } } g.drawImage(motifs.forge, F.x - 1100, F.y - 618); }
    // Lumière du lieu : vert, puis rose sous les champignons, puis orangé
    for (const [x, y, r, s] of [[4550, 2850, 1100, '255,150,210'], [6950, 2650, 1300, '255,190,90'], [8300, 1850, 1500, '255,140,60'], [2150, 2750, 1200, '250,255,140']]) { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(${s},.26)`); d.addColorStop(1, `rgba(${s},0)`); g.fillStyle = d; g.fillRect(X, Y, T, T); }
    for (const d of details) { if (d.x < X - 40 || d.x > X + T + 40 || d.y < Y - 40 || d.y > Y + T + 40) continue; if (d.k === 'fleur') { const h = 34 * d.s; g.fillStyle = 'rgba(20,50,10,.25)'; g.beginPath(); g.ellipse(d.x, d.y, 11 * d.s, 4 * d.s, 0, 0, TAU); g.fill(); g.drawImage(img.p_marguerite, d.x - h * 0.35, d.y - h, h * 0.7, h); } else if (d.k === 'herbe') { g.strokeStyle = d.c < 0.5 ? '#4f9a1e' : '#b9dc3c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (const u of [-7, 0, 7]) { g.moveTo(d.x + u * 0.5, d.y); g.quadraticCurveTo(d.x + u * 0.7, d.y - 9 * d.s, d.x + u * 1.5, d.y - 16 * d.s); } g.stroke(); } else { g.fillStyle = '#8d8c70'; g.beginPath(); g.ellipse(d.x, d.y, 8 * d.s, 5 * d.s, 0, 0, TAU); g.fill(); g.fillStyle = '#c9c6a4'; g.beginPath(); g.ellipse(d.x - 1, d.y - 2, 6 * d.s, 3 * d.s, 0, 0, TAU); g.fill(); } }
    return c;
  }
  function sol(g, x, y, l, h) { // dessine les carrés visibles, et prépare un voisin à chaque image
    const i0 = Math.floor(x / T), i1 = Math.floor((x + l) / T), j0 = Math.floor(y / T), j1 = Math.floor((y + h) / T); let prepare = null;
    for (let j = j0 - 1; j <= j1 + 1; j++) for (let i = i0 - 1; i <= i1 + 1; i++) { const k = i + ',' + j, vu = i >= i0 && i <= i1 && j >= j0 && j <= j1; let c = garde.get(k); if (!c && vu) garde.set(k, c = peindre(i, j)); else if (!c) { prepare ??= [i, j, k]; continue; } if (vu) { garde.delete(k); garde.set(k, c); g.drawImage(c, i * T, j * T, T + 0.6, T + 0.6); } }
    if (prepare) garde.set(prepare[2], peindre(prepare[0], prepare[1])); const max = tactileMonde ? 16 : 26; while (garde.size > max) garde.delete(garde.keys().next().value);
  }
  return { formes, parLieu, restreindre, garder, dehors, lieuDe, arbres, sol, prets: () => garde.size };
})();
