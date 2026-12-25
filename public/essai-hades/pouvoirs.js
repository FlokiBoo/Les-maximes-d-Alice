'use strict';
// Ce que font les armes, les éléments et les ultimes. Les réglages sont dans armes.js.
let ARME = ARMES.hache, PERSO = PERSOS.ours, cleArme = 'hache', clePerso = 'ours', elem = {}, pluies = [], tourbillons = [], tard = [], occupe = false;
const plusTard = (t, f) => tard.push({ t, f }), couleurDe = src => elem[src] ? ELEMENTS[elem[src].e].c : null, combo = () => ARME.combo;
const recharge = () => ARME.recharge * PERSO.special * (a('boomerang') ? 0.5 : 1), vieMax = () => PERSO.vie + 15 * niveau('coeur'), touchables = () => monstres.filter(m => !m.mort && m.apparition <= 0);
const texteBonus = b => BONUS[b][cleArme] || BONUS[b].texte;
function viderPouvoirs() { pluies = []; tourbillons = []; tard = []; }

// ================= Changer de héros et d'arme : on ne garde que les dessins du choix en cours =================
const portraitDe = (h, w) => `heros/${h}_${w}_h_idle`;
async function equiper(h, w) {
  if (!PERSOS[h]) h = 'ours'; if (!ARMES[w]) w = 'hache'; const N = Object.keys(ANCRES[`${h}_${w}`]), src = n => n === 'h_roll' ? `heros/${h}_h_roll` : `heros/${h}_${w}_${n}`, T = {};
  await Promise.all([...N, 'h_roll'].map(n => new Promise((oui, non) => { const i = new Image(); i.onload = () => { T[n] = i; oui(); }; i.onerror = () => non(new Error(src(n))); i.src = `img/${src(n)}.webp`; })));
  for (const n in T) { img[n] = T[n]; delete blanc[n]; } POSES = { h_roll: [0, 0], ...ANCRES[`${h}_${w}`] }; clePerso = h; cleArme = w; PERSO = PERSOS[h]; ARME = ARMES[w]; Object.assign(ROULADE, { pose: 'h_roll', haut: 0 }, PERSO.esquive); HEROS.vitesse = PERSO.vitesse; save.heros = h; save.arme = w; HEROS.vie = vieMax(); TOUCHES.attaque.image = ARME.image;
}

// ================= Attaque rapide à distance =================
function fleche(q, p, o = {}) { tirs.push({ ami: true, fleche: true, x: heros.x + Math.cos(q) * 50, y: heros.y + Math.sin(q) / PERSPECTIVE * 50, z: 58, a: q, v: 1500, r: 20, p, reste: 0.62, t: 0, vus: new Set(), combo: true, src: 'attaque', recul: 170, perce: a('vent') && !o.plume, ...o }); }
const plume = (q, p, o = {}) => fleche(q, p, { plume: true, v: 1050, r: 26, reste: 0.6, src: null, combo: false, recul: 80, perce: true, ...o });
function tirer(c) {
  const h = heros, n = c.tir, ouv = n > 3 ? 0.17 : 0.13; for (let i = 0; i < n; i++) fleche(h.angle + (i - (n - 1) / 2) * ouv, c.p, c.gros ? { gros: i === (n - 1) / 2, recul: 330 } : {});
  Son.jouer(c.gros ? 'lancer' : 'tir'); Fx.etoile(h.x + Math.cos(h.angle) * 80, h.y + Math.sin(h.angle) * 50, 60, c.gros ? 110 : 70, couleurDe('attaque') || '200,255,190'); if (c.gros) Fx.secouer(4);
}

// ================= Attaque spéciale de l'arc et de l'éventail =================
function lancerPluie(m) {
  const h = heros, C = [m || { x: h.x + Math.cos(h.angle) * 330, y: h.y + Math.sin(h.angle) * 230 }]; if (a('averse')) C.push(...touchables().filter(o => o !== m && dist(o, h) < 900).sort((x, y) => dist(x, h) - dist(y, h)).slice(0, 2)); while (a('averse') && C.length < 3) C.push({ x: C[0].x + (C.length === 1 ? 260 : -260), y: C[0].y });
  for (const c of C) { const P = { x: c.x, y: c.y, r: 0, suit: c.c ? c : null, t: -0.2, coup: 0 }; garder(P); pluies.push(P); }
  h.coup = { t: 0.05, frappe: 0.02, fin: 0.26, d: 0.4, fait: true, pose: ['a_cri', 'a_cri'] }; for (let i = 0; i < 5; i++) Fx.vent(h.x + al(-20, 20), h.y, 130, al(-60, 60), -1500, false, 0.35); Son.jouer('lancer');
}
function lancerTourbillon() {
  const h = heros, L = a('cyclone') ? [-0.32, 0.32] : [0]; for (const d of L) tourbillons.push({ x: h.x + Math.cos(h.angle) * 90, y: h.y + Math.sin(h.angle) * 60, q: h.angle + d, r: a('cyclone') ? 150 : TOURBILLON.rayon, t: 0, coup: 0 });
  h.coup = { t: 0.05, frappe: 0.02, fin: 0.24, d: 0.38, fait: true, pose: ['a_tour', 'a_tour'] }; Son.jouer('lancer'); Fx.fumee(h.x, h.y, 6);
}

// ================= Attaque forte : on charge, on lâche =================
function majCharge0(dt, dx, dy) {
  const h = heros, C = h.charge, F = ARME.forte; C.t += dt * (a('charge') ? 2 : 1); h.pose = F.pose[0]; const v = HEROS.vitesse * (a('charge') ? 0.95 : 0.4); h.x += dx * v * dt; h.y += dy * v * 0.8 * dt;
  if (dx || dy) { h.angle = Math.atan2(dy * PERSPECTIVE, dx); if (Math.abs(dx) > 0.15) h.dir = dx < 0 ? -1 : 1; } else if (!C.vise) { C.vise = true; viser(); }
  const c = couleurDe('forte') || ARME.c; if (Math.random() < 0.6) Fx.braises(h.x, h.y, 60, 1, c); if (C.t >= F.max && !C.plein) { C.plein = true; Son.jouer('pret'); Fx.onde(h.x, h.y, 130, c, 0.3, 20); Fx.etoile(h.x, h.y, 90, 170, c); }
  if (C.t >= F.min && !tenu('forte') || C.t > F.max + 0.9) { h.charge = null; const k = borne((C.t - F.min) / (F.max - F.min), 0, 1); viser(); h.coup = { t: 0, frappe: 0.01, fin: 0.3, d: 0.44, fait: true, pose: F.pose, forte: true }; lacher(k, h.angle, 1); if (a('echo')) plusTard(0.32, () => { if (!heros.mort) lacher(k * 0.6, heros.angle, 0.55); }); }
}
function lacher(k, q, u) {
  const h = heros, p = (ARME.forte.p[0] + (ARME.forte.p[1] - ARME.forte.p[0]) * k) * u, c = couleurDe('forte') || ARME.c, gx = Math.cos(q), gy = Math.sin(q) / PERSPECTIVE, T = taille(); let n = 0;
  if (cleArme === 'hache') {
    const R = 250 * T; n = frapper(h, R, q, 2.2, p, { recul: 1150 + 400 * k, gros: true, src: 'forte' }); Fx.arc({ suit: h, haut: 60, r: R, plat: 0.66, a0: q - 1.5, a1: q + 1.5, trace: 0.08, d: 0.42, c }); h.kx = gx * 420; h.ky = gy * 420;
    const N = k > 0.95 ? 4 : k > 0.4 ? 2 : 1; for (let i = 0; i < N; i++) plusTard(i * 0.07, () => { const x = h.x + gx * (170 + i * 135), y = h.y + gy * (170 + i * 135); Fx.fissure(x, y, 130, c); Fx.colonne(x, y, 70, 260, c, 0.35); Fx.cailloux(x, y, 10, 460); Fx.onde(x, y, 140, c, 0.3, 26); Fx.secouer(10); if (i) frapper({ x, y }, 115, 0, TAU, p * 0.5, { recul: 700, gros: true, src: 'forte' }); });
    Son.jouer(k > 0.6 ? 'enorme' : 'gros');
  } else if (cleArme === 'arc') {
    fleche(q, p, { gros: true, recul: 500 + 500 * k, v: 2300, r: 34 + 26 * k, reste: 0.7, perce: true, traverse: true, src: 'forte', c, forte: true }); h.kx = -gx * (300 + 400 * k); h.ky = -gy * (300 + 400 * k); Fx.onde(h.x + gx * 80, h.y + gy * 80, 120 + 80 * k, c, 0.3, 24); Son.jouer(k > 0.6 ? 'gros' : 'lancer'); n = 1;
  } else {
    const R = (330 + 130 * k) * T; n = frapper(h, R, q, 1.9, p, { recul: 1500 + 900 * k, gros: true, src: 'forte' }); for (let i = 0; i < 26; i++) { const e = q + al(-0.8, 0.8), v = al(900, 1700); Fx.vent(h.x + Math.cos(e) * 60, h.y + Math.sin(e) * 40, al(20, 110), Math.cos(e) * v, Math.sin(e) / PERSPECTIVE * v, false, al(0.2, 0.42)); } for (const r of [0.55, 0.8, 1]) Fx.arc({ x: h.x, y: h.y, haut: 50, r: R * r, plat: 0.66, a0: q - 0.95, a1: q + 0.95, trace: 0.1 + r * 0.1, d: 0.42, c }); Fx.feuilles(h.x + gx * 120, h.y + gy * 120, 40, 12, 520); h.kx = -gx * 260; h.ky = -gy * 260; Son.jouer('gros');
  }
  if (n) { arret = Math.max(arret, 0.05 + 0.07 * k); Fx.secouer(10 + 12 * k); if (!doux && k > 0.6) Fx.coupDeZoom(0.05); }
}

// ================= Pluies, tourbillons, coups différés =================
function majPouvoirs(dt) {
  for (const f of tard) f.t -= dt; const P = tard.filter(f => f.t <= 0); tard = tard.filter(f => f.t > 0); for (const f of P) f.f(); const etourdit = a('seisme') ? 0.5 : 0;
  for (const p of pluies) { p.t += dt; if (p.suit && !p.suit.mort) { p.x += (p.suit.x - p.x) * dt * 2.2; p.y += (p.suit.y - p.y) * dt * 2.2; } if (p.t > 0 && (p.coup -= dt) <= 0) { p.coup = PLUIE.chaque; if (frapper(p, PLUIE.rayon, 0, TAU, PLUIE.p, { recul: 30, src: 'special', etourdit, tic: true })) Son.jouer('touche'); Fx.etincelles(p.x + al(-120, 120), p.y + al(-70, 70), 6, 3, couleurDe('special') || '200,255,190', 260); } } pluies = pluies.filter(p => p.t < PLUIE.duree);
  for (const v of tourbillons) { v.t += dt; v.x += Math.cos(v.q) * TOURBILLON.v * dt; v.y += Math.sin(v.q) / PERSPECTIVE * TOURBILLON.v * dt; garder(v); for (const m of touchables()) if (!m.c.lourd && m.z < 90 && !m.charge) { const D = dist(m, v); if (D < TOURBILLON.aspire && D > 20) { const q = versSol(m, v), f = 330 * (1 - D / TOURBILLON.aspire * 0.5); m.x += Math.cos(q) * f * dt; m.y += Math.sin(q) / PERSPECTIVE * f * dt; } }
    if ((v.coup -= dt) <= 0) { v.coup = TOURBILLON.chaque; if (frapper(v, v.r, 0, TAU, TOURBILLON.p, { recul: 0, src: 'special', etourdit, tic: true })) Son.jouer('touche'); } if (Math.random() < 0.4) Fx.feuilles(v.x, v.y, al(10, 120), 1, 200); } tourbillons = tourbillons.filter(v => v.t < TOURBILLON.duree);
}
function dessinerPouvoirs() {
  for (const p of pluies) { const c = couleurDe('special') || '190,255,170', R = PLUIE.rayon, f = borne((PLUIE.duree - p.t) * 4, 0, 1); g.globalAlpha = 0.22 * f; g.fillStyle = `rgb(${c})`; g.beginPath(); g.ellipse(p.x, p.y, R, R / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalAlpha = 0.9 * f; g.strokeStyle = '#fffbe0'; g.lineWidth = 3; g.stroke(); g.lineCap = 'round';
    for (let i = 0; i < 18; i++) { const u = (temps * 3.1 + i * 0.618) % 1, q = i * 2.4 + Math.floor(temps * 3.1 + i * 0.618) * 1.7, r = R * Math.sqrt((i * 0.37) % 1) * 0.95, x = p.x + Math.cos(q) * r, y = p.y + Math.sin(q) * r / PERSPECTIVE, z = (1 - Math.min(1, u * 1.35)) * 620; if (p.t < 0.05 && z < 300) continue; g.globalAlpha = u > 0.74 ? (1 - u) * 3.8 : 1; g.strokeStyle = `rgba(${c},.6)`; g.lineWidth = 10; if (z > 0) { g.beginPath(); g.moveTo(x + z * 0.1, y - z - 120); g.lineTo(x + z * 0.1, y - z - 20); g.stroke(); } g.strokeStyle = '#4a2a10'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + z * 0.1 + 6, y - z - 58); g.lineTo(x + z * 0.1, y - z); g.stroke(); g.strokeStyle = '#ffe9b0'; g.lineWidth = 3; g.stroke(); } g.globalAlpha = 1; }
  for (const v of tourbillons) { const c = couleurDe('special') || '255,205,225', k = Math.min(1, v.t * 5, (TOURBILLON.duree - v.t) * 4); ombre(v.x, v.y, v.r * 0.7 * k, 0.25); g.lineCap = 'round'; for (let i = 0; i < 11; i++) { const u = i / 10, r = v.r * (0.2 + 0.85 * u) * k, y = v.y - u * 230 * k, q = temps * (13 - u * 5) + i * 1.3, x = v.x + Math.sin(temps * 5 + u * 4) * 14 * u; for (const [w, s, o] of [[20, `rgb(${c})`, 0.5], [7, '#fffafc', 0.9]]) { g.globalAlpha = o * k; g.strokeStyle = s; g.lineWidth = w * (0.6 + u * 0.6); g.beginPath(); g.ellipse(x, y, r, r * 0.36, 0, q, q + 3.9); g.stroke(); } } g.globalAlpha = 1; }
}
function dessinerFleche(t) {
  const c = t.c || couleurDe(t.src) || (t.plume ? '140,130,255' : '190,255,170'), L = t.forte ? 150 : t.plume ? 46 : 74, e = t.forte ? 2 : 1; ombre(t.x, t.y, 14 * e, 0.22); g.save(); g.translate(t.x, t.y - t.z); g.rotate(Math.atan2(Math.sin(t.a) / PERSPECTIVE, Math.cos(t.a))); g.globalAlpha = Math.min(1, t.reste * 8); g.lineCap = 'round';
  g.fillStyle = `rgba(${c},.5)`; g.beginPath(); g.moveTo(16, -8 * e); g.quadraticCurveTo(-L * 0.8, -9 * e, -L * 2.1, 0); g.quadraticCurveTo(-L * 0.8, 9 * e, 16, 8 * e); g.fill();
  if (t.plume) { g.fillStyle = '#4a3cdc'; g.strokeStyle = '#140c4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(26, 0); g.quadraticCurveTo(0, -13, -30, -5); g.lineTo(-24, 0); g.lineTo(-30, 5); g.quadraticCurveTo(0, 13, 26, 0); g.stroke(); g.fill(); g.strokeStyle = '#e8e0ff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-34, 0); g.lineTo(18, 0); g.stroke(); }
  else { g.strokeStyle = '#3a1a06'; g.lineWidth = 9 * e; g.beginPath(); g.moveTo(-L * 0.6, 0); g.lineTo(14, 0); g.stroke(); g.strokeStyle = '#f0c078'; g.lineWidth = 4.5 * e; g.stroke(); g.fillStyle = '#fff'; g.strokeStyle = '#3a1a06'; g.lineWidth = 4; g.beginPath(); g.moveTo(34 * e, 0); g.lineTo(8, -11 * e); g.lineTo(14, 0); g.lineTo(8, 11 * e); g.closePath(); g.stroke(); g.fill(); g.fillStyle = `rgb(${c})`; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(-L * 0.6 + 4, 0); g.lineTo(-L * 0.6 - 12, 9 * k * e); g.lineTo(-L * 0.6 + 14, 9 * k * e); g.lineTo(-L * 0.6 + 24, 0); g.fill(); } }
  g.restore(); g.globalAlpha = 1;
}

// ================= Éléments =================
function imposer(m, src) {
  const E = elem[src]; if (!E || m.mort) return; const e = E.e, n = E.n, S = m.el = m.el || {}, autre = Object.keys(S).find(k => k !== e && S[k] > 0); S[e] = 3; m.nEl = Math.max(n, m.nEl || 1);
  if (e === 'feu') { m.flammes = Math.min(3 + n, (m.flammes || 0) + 1); Fx.braises(m.x, m.y - 30, m.r, 4, '90,170,255'); }
  if (e === 'glace' && !(m.gele > 0)) { m.givre = (m.givre || 0) + 1; Fx.etincelles(m.x, m.y, 60, 5, '210,245,255', 300); if (m.givre >= (m.c.boss ? 9 : m.c.lourd ? 6 : 4)) geler(m, m.c.boss ? 0.7 : 1.2 + 0.4 * n); }
  if (e === 'nature') { if (!(m.finRacine > temps)) { m.finRacine = temps + 2.4; m.racine = (m.c.lourd ? 0.5 : 0.9) + 0.35 * n; Fx.racine(m.x, m.y, m.r * 0.9, m.racine); Fx.feuilles(m.x, m.y, 40, 6); } if (!(heros.seve > temps)) { heros.seve = temps + 0.5; soigner(1 + 0.5 * n); } }
  if (e === 'tenebres' && !(m.ombre > 0)) { m.ombre = 1.25; m.dette = 0; }
  if (autre && !(m.melange > temps)) { m.melange = temps + 2.6; melanger(m, [autre, e].sort().join('+')); }
}
function geler(m, d) { m.gele = d; m.givre = 0; if (!m.charge && !m.pique) couper(m); m.kx = m.ky = 0; Fx.glace(m.x, m.y, m.r * 1.3, 9, d); Fx.onde(m.x, m.y, m.r * 2.6, '200,240,255', 0.3, 18); Son.jouer('cristal'); }
const autour = (m, R) => touchables().filter(o => o !== m && dist(o, m) < R + o.r);
function melanger(m, k) {
  const X = MELANGES[k], n = m.nEl || 1; stats.melanges = (stats.melanges || 0) + 1; Fx.texte(X.nom, m.x, m.y - m.c.h - 40, { r: 38, c: `rgb(${X.c})`, d: 1.1, vx: 0 }); const souffle = (R, p) => { Fx.onde(m.x, m.y, R * 1.1, X.c, 0.45, 34); for (const o of [m, ...autour(m, R)]) blesser(o, p + 8 * n, versSol(m, o), { recul: o === m ? 0 : 500, gros: true, sec: true }); Fx.secouer(13); Son.jouer('gros'); };
  if (k === 'feu+glace') { Fx.boule(m.x, m.y, 60, 170, X.c); Fx.fumee(m.x, m.y, 12, '235,250,255', 60, 320); souffle(170, 38); }
  if (k === 'feu+nature') { Fx.onde(m.x, m.y, 280, X.c, 0.5, 30); for (const o of [m, ...autour(m, 270)]) { o.el = o.el || {}; o.el.feu = 3; o.flammes = 4; Fx.braises(o.x, o.y, o.r, 14, '90,170,255'); } Son.jouer('gros'); }
  if (k === 'feu+tenebres') { Fx.boule(m.x, m.y, 70, 230, '90,20,170'); Fx.boule(m.x, m.y, 70, 120, '80,160,255'); souffle(230, 46); }
  if (k === 'glace+nature') { for (const o of [m, ...autour(m, 220)]) geler(o, o.c.boss ? 0.6 : 1.3); soigner(4); Fx.feuilles(m.x, m.y, 50, 16, 420); }
  if (k === 'glace+tenebres') { lent = Math.max(lent, 1.3); Fx.flash(0.3, '110,110,255'); Fx.onde(m.x, m.y, 420, X.c, 0.6, 40); blesser(m, 30 + 8 * n, 0, { sec: true }); Son.jouer('pret'); }
  if (k === 'nature+tenebres') { for (const o of autour(m, 380)) if (!o.c.lourd && o.z < 90) { const q = versSol(o, m), D = dist(o, m); o.kx = Math.cos(q) * D * 5.5; o.ky = Math.sin(q) / PERSPECTIVE * D * 5.5; o.sonne = Math.max(o.sonne, 0.7); couper(o); } Fx.racine(m.x, m.y, 110, 1); Fx.onde(m.x, m.y, 380, X.c, 0.5, 34); plusTard(0.28, () => souffle(150, 22)); }
}
function majElements(m, dt) { // rend vrai si le monstre est gelé
  if (!m.el) return false; for (const k in m.el) m.el[k] -= dt; m.racine = Math.max(0, (m.racine || 0) - dt); if (m.el.feu <= 0) m.flammes = 0; if (m.el.glace <= 0) m.givre = 0;
  if (m.flammes > 0) { if (Math.random() < 0.5) Fx.braises(m.x, m.y - m.z - 20, m.r, 1, Math.random() < 0.5 ? '70,150,255' : '170,230,255'); if ((m.tFeu = (m.tFeu || 0.4) - dt) <= 0) { m.tFeu = 0.4; blesser(m, (2 + (m.nEl || 1)) * m.flammes, 0, { brulure: true }); if (m.mort) return true; } }
  if (m.ombre > 0 && (m.ombre -= dt) <= 0) { const p = 14 + Math.min(110, m.dette * 0.4) * (0.8 + 0.2 * (m.nEl || 1)); Fx.boule(m.x, m.y, m.c.h * 0.4, 130, '140,60,230'); Fx.onde(m.x, m.y, 170, '150,70,240', 0.4, 28); Son.jouer('gros'); for (const o of autour(m, 140)) blesser(o, p * 0.6, versSol(m, o), { recul: 260, sec: true }); blesser(m, p, 0, { sec: true, gros: true }); if (m.mort) return true; }
  if (m.gele > 0) { m.gele -= dt; return !m.charge && !m.pique; } return false;
}
function dessinerElements(m, x, y, H2) { // sous et sur le monstre : on doit lire son état d'un coup d'œil
  if (m.ombre > 0) { const k = 1 - m.ombre / 1.25; g.globalAlpha = 0.5; Fx.lueur(g, x, y - H2 * 0.45, H2 * 0.6, '70,10,140', 0.75); g.globalAlpha = 0.95; g.strokeStyle = '#c07aff'; g.lineWidth = 6; g.beginPath(); g.ellipse(m.x, m.y, m.r * (2.3 - 1.2 * k), m.r * (2.3 - 1.2 * k) / PERSPECTIVE, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  const L = Object.keys(ELEMENTS).filter(k => m.el && m.el[k] > 0); L.forEach((k, i) => { const im = img[ELEMENTS[k].image], s = 34; g.drawImage(im, x + (i - (L.length - 1) / 2) * (s + 3) - s / 2, y - H2 - 62, s, s); });
}
// Cartes d'un élément : sur quelle touche le mettre
function carteElement(e, s) { const E = ELEMENTS[e], C = CIBLES[s], deja = elem[s], n = deja && deja.e === e ? deja.n + 1 : 1; return { e, s, n, image: E.image, petit: C[2], c: E.c, nom: n > 1 ? `${E.nom} ${n}` : E.nom, texte: `${C[0]} ${E.effet[C[1]]} ${E.texte}${n > 1 ? ' Encore plus fort.' : deja ? ` Remplace : ${ELEMENTS[deja.e].nom}.` : ''}` }; }
function placesPour(e) { return Object.keys(CIBLES).filter(s => !(elem[s] && elem[s].e === e && elem[s].n >= 3)).sort((x, y) => (elem[x] ? elem[x].e === e ? 0.5 : 2 : 0) - (elem[y] ? elem[y].e === e ? 0.5 : 2 : 0) + (Math.random() - 0.5) * 0.4).slice(0, 3); }
function recevoirElement(c) { elem[c.s] = { e: c.e, n: c.n }; const E = ELEMENTS[c.e]; Son.jouer('victoire'); Fx.colonne(heros.x, heros.y, 120, 600, E.c, 0.9); Fx.onde(heros.x, heros.y, 300, E.c, 0.6, 34); if (c.e === 'glace') Fx.glace(heros.x, heros.y, 120, 10, 0.8); if (c.e === 'nature') Fx.feuilles(heros.x, heros.y, 40, 18, 420); }

// ================= Esquives =================
function debutEsquive() { const h = heros, E = elem.roulade; if (E) { const c = ELEMENTS[E.e].c; Fx.onde(h.x, h.y, 175, c, 0.4, 28); Fx.boule(h.x, h.y, 40, 90, c, 0.25); if (E.e === 'glace') Fx.glace(h.x, h.y, 120, 9, 0.6); for (const m of touchables()) if (dist(m, h) < 165 + m.r && m.z < 90) blesser(m, 9, versSol(h, m), { recul: 200, src: 'roulade' }); } }
function finEsquive() {
  const h = heros; h.z = 0; h.vif = clePerso === 'chat' ? 1.2 : 0;
  if (clePerso === 'grenouille') { frapper(h, 150, 0, TAU, 20, { recul: 520, src: 'roulade' }); Fx.onde(h.x, h.y, 165, '110,200,255', 0.35, 28); Fx.fumee(h.x, h.y, 8, '190,225,255', 40, 260); Son.jouer('gros'); Fx.secouer(6); }
  if (clePerso === 'hibou') { viser(); for (let i = -2; i <= 2; i++) plume(h.angle + i * 0.28, 17, { src: 'roulade' }); Son.jouer('coup'); }
}

// ================= Ultimes =================
function ouvrirUltime() {
  const h = heros, U = PERSO.ultime, L = touchables().filter(m => m.z < 90);
  if (clePerso === 'chat') { h.danse = { n: 8, t: 0, vus: new Set() }; h.cri = 0.2; }
  if (clePerso === 'grenouille') for (const m of L) if (dist(m, h) < 620) { m.sonne = Math.max(m.sonne, m.c.boss ? 0.6 : 1.7); }
  if (clePerso === 'hibou') for (let i = 0; i < 20; i++) plume(i / 20 * TAU, 16, { recul: 260 });
  annoncer(U.nom, '', 1.2);
}
function majUltime(dt) {
  const h = heros; h.tUlt = (h.tUlt || 0) - dt; if (h.tUlt > 0) return;
  if (clePerso === 'grenouille') { h.tUlt = 0.2; const m = auHasard(touchables().filter(o => dist(o, h) < 700)); const p = m || { x: h.x + al(-400, 400), y: h.y + al(-240, 240) }; Fx.colonne(p.x, p.y, 34, 620, '110,200,255', 0.3); Fx.onde(p.x, p.y, 90, '150,220,255', 0.35, 16); Fx.etincelles(p.x, p.y, 10, 8, '190,235,255', 320); if (m) { blesser(m, 17, 0, { recul: 0, sec: true, tic: true }); m.el = m.el || {}; m.ralenti = temps + 0.8; } }
  else if (clePerso === 'hibou') { h.tUlt = 0.085; h.qPlume = (h.qPlume || 0) + 0.71; plume(h.qPlume, 15); plume(h.qPlume + Math.PI, 15); }
  else h.tUlt = 1;
}
function majDanse(dt) { // le Chat passe d'un monstre à l'autre, trop vite pour être touché
  const h = heros, D = h.danse; h.invul = Math.max(h.invul, 0.4); h.pose = D.n % 2 ? 'a_fin' : 'h_hit'; if ((D.t -= dt) > 0) return true; D.t = 0.095; let L = touchables().filter(m => m.z < 90 && dist(m, h) < 1000); const N = L.filter(m => !D.vus.has(m)); if (N.length) L = N; else D.vus.clear(); const m = L.sort((x, y) => dist(x, h) - dist(y, h))[0];
  if (!m || D.n-- <= 0) { h.danse = null; return false; } D.vus.add(m); const s = h.x < m.x ? 1 : -1; Fx.fumee(h.x, h.y, 4, '90,40,120', 34, 120); h.x = m.x + s * (m.r + 30); h.y = m.y + 6; garder(h); h.dir = -s; h.angle = versSol(h, m); Fx.entaille(m.x, m.y, 70, 250, al(-0.7, 0.7), '255,110,150'); blesser(m, 30, h.angle, { recul: 120, gros: true, combo: true, src: 'attaque' }); Son.jouer('touche'); arret = Math.max(arret, 0.03); return true;
}
