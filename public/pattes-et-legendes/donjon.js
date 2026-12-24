// Les arènes : construction, lumière, zones de danger, dragon et tourbillon. Les vagues, les armes et l'arbre de compétences sont dans salves.js.

// Le chat vu de dos quand il part vers le haut de l'écran
const DOS = { h_idle: 'd_idle', r1: 'd1', r2: 'd1', r3: 'd2', r4: 'd3', r5: 'd3', r6: 'd2', h_up: 'd_up', a_arme: 'd_up', h_hit: 'd_hit', a_fin: 'd_hit' };

// Les mêmes gestes avec l'arc : [de face, de dos]
const ARCHER = { h_idle: ['c_idle', 'e_idle'], r1: ['c1', 'e1'], r2: ['c2', 'e2'], r3: ['c3', 'e3'], r4: ['c4', 'e1'], r5: ['c5', 'e2'], r6: ['c6', 'e3'], c_vise: ['c_vise', 'e_vise'], c_tir: ['c_tir', 'e_tir'], h_roll: ['c_roll', 'c_roll'], a_saut: ['c_saut', 'c_saut'], a_sol: ['c_idle', 'e_idle'], a_cri: ['c_cri', 'c_cri'] };
// Fleur-Bleue a les mêmes poses que l'archer, sous les lettres f (face) et q (dos) ; de dos, elle n'a pas de geste pour viser
const poseMage = n => (n === 'e_vise' ? 'q_idle' : (n[0] === 'c' ? 'f' : 'q') + n.slice(1));
const poseTir = h => (ARCHER[h.pose] || ARCHER.h_idle)[h.dos ? 1 : 0];
const dessinChat = h => (monArme === 'hibou' ? Hibou.pose(h) : monArme === 'arc' ? poseTir(h) : monArme === 'baton' ? poseMage(poseTir(h)) : h.dos ? DOS[h.pose] || h.pose : h.pose);

// ================= État du donjon =================
let niveau = 0, donjon = ARENES[0], plan = [], combat = false, chemins = [], murs = [];
let flaques = [], souffles = [], rayons = [], passage = null;

// Une arène = un seul grand sol. On passe à la suivante par le tourbillon, une fois le gardien vaincu.
function batir(n) {
  niveau = n; donjon = { ...ARENES[n % ARENES.length], ...(faille ? FAILLE.teinte : {}) }; const m = SALLES[donjon.id]; Object.assign(CARTE, m.taille || { l: 4800, h: 2700 }); murs = m.murs.map(([x, y, r]) => ({ x, y, r })); decor = [];
  monstres = []; tirs = []; zones = []; butins = []; libres = []; chenes = []; pieges = []; pluies = []; totems = []; Speciale.effacer(); Ultime.effacer(); flaques = []; souffles = []; rayons = []; tentacules = []; retours = []; Fx.vider(); if (etat !== 'titre') Son.fond(donjon.fond === 'fond2' ? 'forge' : 'combat'); Son.danger(false);
  plan = [{ i: 0, d: donjon, m, x: 0, y: 0, poly: m.sol, centre: m.centre }]; chemins = [m.sol]; combat = false;
  for (const [im, x, y] of donjon.decor) decor.push({ img: im, x, y, choc: 0, ph: al(0, 9), ...{ p_cristal: { h: 140, r: 46, vie: 4 }, p_colonne: { h: 200, r: 44 } }[im], ...cassable(im) });
  heros.x = m.centre[0]; heros.y = m.centre[1]; heros.vx = heros.vy = 0; heros.angle = 0.3; heros.dir = 1; heros.dos = false; cam.x = heros.x; cam.y = heros.y - 60; cadrer(); semerCassables();
}
const cassable = im => CASSABLES[im] && { h: CASSABLES[im].h, r: CASSABLES[im].r, vie: 1, bois: true, coffre: im === 'o_coffre' };
function semerCassables() { // une seule fois, en arrivant sur la carte : ce qui est cassé ne revient pas avant la carte suivante
  const p0 = plan[0], pose = im => { let p = null; for (let k = 0; k < 40 && !p; k++) { const q = placeLibre(p0, 330); if (dist(q, heros) > 300 && !decor.some(d => d.bois && H(d.x - q.x, d.y - q.y) < SEMIS.ecart)) p = q; } if (p) decor.push({ img: im, x: p.x, y: p.y, choc: 0, ph: al(0, 9), ...cassable(im) }); };
  for (let i = 0; i < SEMIS.coffres; i++) pose('o_coffre'); while (Math.random() < SEMIS.coffre) pose('o_coffre');
  for (let i = 0; i < SEMIS.nombre; i++) pose(Math.random() < SEMIS.caisse ? 'o_caisses' : 'o_pot');
}
// Sur une carte pleine, la caméra s'arrête au bord de l'image
function cadrer() { if (!SALLES[donjon.id].cadre) return; const l = Math.min(vueL / 2 + 24, CARTE.l / 2), h = Math.min(vueH / 2 + 24, CARTE.h / 2); cam.x = borne(cam.x, l, CARTE.l - l); cam.y = borne(cam.y, h, CARTE.h - h); }
function placeLibre(s, loin) { // un point du sol assez loin du héros
  for (let k = 0; k < 60; k++) { const x = s.x + al(200, CARTE.l - 200), y = s.y + al(200, CARTE.h - 200); if (dedansPoly(x, y, s.poly) && H(x - heros.x, (y - heros.y) * PERSPECTIVE) > Math.min(loin, 330) && !decor.some(d => d.r && H(d.x - x, d.y - y) < d.r + 50) && !murs.some(d => H(d.x - x, d.y - y) < d.r + 50)) return { x, y }; }
  return { x: s.centre[0] + al(-60, 60), y: s.centre[1] + al(-40, 40) };
}
// Le point libre dont la distance au chat est la plus proche de celle voulue
function pres(d) { const s = plan[0]; let c = placeLibre(s, 0); for (let i = 0; i < 24; i++) { const q = placeLibre(s, 0); if (Math.abs(dist(q, heros) - d) < Math.abs(dist(c, heros) - d)) c = q; } return c; }
function surgir(type, i = 0, lieu) {
  const s = plan[i], c = MONSTRES[type], p = lieu || pres(c.boss ? 430 : 700), m = creer(type, p.x, p.y), k = donjon.porte;
  m.poly = s.poly; m.salle = i; garder(m);
  if (c.boss) { Fx.colonne(m.x, m.y, 200, 1000, '255,120,60', 1.4); Fx.flamme(m.x, m.y, 200, 50, 50); Fx.fumee(m.x, m.y, 26, '150,120,90', 80, 420); Fx.secouer(28); Fx.fissure(m.x, m.y, 360, '255,120,50'); Son.jouer('boss'); }
  else if (c.petit) Fx.fumee(m.x, m.y, 1, '120,110,140', m.r);
  else { Fx.colonne(m.x, m.y, m.r * 1.2, 280, k, 0.7); Fx.onde(m.x, m.y, m.r * 2.4, k); Fx.fumee(m.x, m.y, 6, '120,110,140', m.r); if (c.elite) { Fx.secouer(20); Fx.fissure(m.x, m.y, 260, k); Son.jouer('boss'); annoncer(c.nom, 1.8); } }
  return m;
}
// ================= Où l'on peut marcher =================
function dedansPoly(x, y, P) { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, e] = P[j]; if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) d = !d; } return d; }
function dedans(x, y) { return chemins.some(P => dedansPoly(x, y, P)); }
function garder(o) {
  const L = o.poly ? [o.poly] : chemins;
  if (!L.some(P => dedansPoly(o.x, o.y, P))) {
    let m = 1e9, bx = o.x, by = o.y;
    for (const P of L) for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], [cx, cy] = P[i], t = borne(((o.x - ax) * (cx - ax) + (o.y - ay) * (cy - ay)) / ((cx - ax) ** 2 + (cy - ay) ** 2), 0, 1), px = ax + (cx - ax) * t, py = ay + (cy - ay) * t, d = H(o.x - px, o.y - py); if (d < m) { m = d; bx = px; by = py; } }
    o.x = bx; o.y = by;
  }
  if (o.vole || o.saut > 0) return;
  const pousse = d => { const n = dist(o, d), m = d.r + o.r * 0.55; if (n < m && n > 0.01) { o.x += (o.x - d.x) / n * (m - n); o.y += (o.y - d.y) / n * (m - n); } };
  for (const d of decor) if (d.r && !d.casse) pousse(d); for (const d of murs) pousse(d);
}

// ================= Dangers au sol =================
function majDangers(dt) {
  const h = heros; if (h.mort) return; majTrombe(dt); majTentacules(dt);
  // Flaques toxiques et souffles de feu
  for (const f of flaques) { f.t += dt; if (Math.random() < 0.25) Fx.braises(f.x, f.y, f.r * 0.8, 1, '210,130,255'); if (dist(h, f) < f.r && h.roule <= 0 && h.z < 20 && f.t < f.d - 0.3) toucherHeros(5, h.x, h.y, 0, f.qui); } flaques = flaques.filter(f => f.t < f.d);
  for (const s of souffles) { s.t += dt; const u = Math.min(1, s.t / 0.25), v = s.r * 1.75; for (let i = 0; i < 7; i++) { const a = s.angle + al(-0.5, 0.5) * s.ouv; Fx.flamme(s.mx + Math.cos(a) * al(0, 90), s.my + Math.sin(a) * al(0, 60), 8, 1, 50, Math.cos(a) * v, Math.sin(a) * v / PERSPECTIVE); } if (dansZone({ k: 'cone', x: s.x, y: s.y, angle: s.angle, ouv: s.ouv, r: s.r * u })) toucherHeros(s.degats, s.x, s.y, 300, 'dragon:souffle'); } souffles = souffles.filter(s => s.t < s.d); for (const r of rayons) { r.t += dt; const a = al(0, 1) * r.long; Fx.etincelles(r.x + Math.cos(r.angle) * a, r.y + Math.sin(r.angle) / PERSPECTIVE * a, 40, 2, '255,170,90', 420); } rayons = rayons.filter(r => r.t < r.d);
}
function partir(n) { if (passage) return; passage = { t: 0, n, fait: false }; Son.jouer('enorme'); Fx.flash(0.6, donjon.porte); }
// Le chat est aspiré par le tourbillon, puis tombe dans le donjon suivant et fend le sol
function avancerPassage(dt) {
  const p = passage, h = heros; p.t += dt; Fx.avancer(dt); if (Math.floor(p.t * 5) !== Math.floor((p.t - dt) * 5) && p.t < 1.8) Son.jouer('roulade');
  if (!p.fait && p.t > 0.5) { p.fait = true; soigner(h.vieMax * 0.5); batir(p.n); }
  if (p.t > 2.15 && !p.chute) { p.chute = true; h.z = 1000; h.vz = -900; h.dos = false; h.pose = 'a_saut'; }
  if (p.chute) { h.vz -= 5200 * dt; h.z = Math.max(0, h.z + h.vz * dt); if (h.z === 0) { passage = null; preparerVague(); h.vz = 0; h.invul = 0.7; h.sort = 'chute'; h.tSort = -0.12; h.pose = 'a_sol'; const k = donjon.porte; source = 'chute'; frapper(h.x, h.y, 420, 0, 360, 3, { recul: 900 }); Son.jouer('enorme'); arret = 0.09; Fx.secouer(32); Fx.coupDeZoom(0.12); Fx.flash(0.8, k); Fx.fissure(h.x, h.y, 430, k); Fx.fissure(h.x, h.y, 280, '255,255,255'); for (const [r, e] of [[520, 56], [340, 30], [190, 20]]) Fx.onde(h.x, h.y, r, k, 0.65, e); Fx.cailloux(h.x, h.y, 40, 720); Fx.fumee(h.x, h.y, 26, '190,200,190', 70, 700); Fx.braises(h.x, h.y, 330, 50, k); } }
}

// ================= Pouvoirs des armes =================
const couleurArme = c => c;
function toucheElement(m, e) { if (e === 'givre') { m.gel = m.c.boss ? 1 : 2.4; } if (e === 'fige') { m.gel = Math.max(m.gel || 0, 1.2); m.etourdi = Math.max(m.etourdi, m.c.boss ? 0.15 : 1); } if (e === 'feu') { if (!(m.feu > 0)) m.tFeu = 0.5; m.feu = 2.5; m.brule = source; Fx.flamme(m.x, m.y - m.z - m.h * 0.3, m.r * 0.5, 2, 26); } }
function etatElement(m, dt) { // faux si le monstre vient de mourir brûlé
  m.gel = Math.max(0, (m.gel || 0) - dt); if (m.mort || !majEffets(m, dt)) return false;
  if (m.feu > 0) { m.feu -= dt; m.tFeu -= dt; if (Math.random() < 0.35) Fx.flamme(m.x, m.y - m.z - m.h * 0.35, m.r * 0.6, 1, 24); if (m.tFeu <= 0) { m.tFeu = 0.5; const v = Math.round(heros.attaque * 0.35 * talent('brulure') * forceDe('feu') * fragile(m)); source = m.brule; compterDegats(m, v); mesures.d += v; m.vie -= v; m.vu = 1; Fx.texte(nombre(v), m.x, m.y - m.z - m.h * 0.7, { r: 22, c: '#ffa04a', d: 0.6 }); if (m.vie <= 0) { tuer(m, 0, 0); return false; } } }
  return true;
}
function voileElement(m) { if (m.gel > 0) { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, m.x, m.y - m.z - m.h * 0.45, m.h * 0.62, '60,150,255', 0.42); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } }
// ================= Dragon et zones =================
function dansZone(z) { const dx = heros.x - z.x, dy = (heros.y - z.y) * PERSPECTIVE; if (z.k === 'cone') { const a = Math.atan2(dy, dx) - z.angle; return H(dx, dy) < z.r && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < z.ouv / 2; } const c = Math.cos(z.angle), s = Math.sin(z.angle), l = dx * c + dy * s, w = -dx * s + dy * c; return l > -30 && l < z.long && Math.abs(w) < z.large / 2 + 12; }
function armerDragon(m, d) {
  const h = heros, c = m.c, fache = m.vie < m.vieMax / 2; m.arme = m.armeMax = fache ? 0.8 : 1.05; m.n++; m.angle = Math.atan2((h.y - m.y) * PERSPECTIVE, h.x - m.x); m.dir = h.x > m.x ? 1 : -1;
  m.att = ['souffle', 'anneau', 'charge', 'souffle', 'pluie', 'charge', 'appel'][(m.n - 1) % 7]; if (m.att === 'appel' && monstres.length > 26) m.att = 'pluie'; if (dist(h, m) < 175 && m.avant !== 'anneau') m.att = 'anneau'; m.avant = m.att; // collé au dragon : il écrase
  if (m.att === 'souffle') m.zone = zone({ k: 'cone', x: m.x, y: m.y, angle: m.angle, ouv: fache ? 1.5 : 1.2, r: 700, d: m.arme, degats: 0, proprio: m, feu: true });
  if (m.att === 'charge') m.zone = zone({ k: 'rect', x: m.x, y: m.y, angle: m.angle, long: 900, large: 230, d: m.arme, degats: c.degats, proprio: m });
  if (m.att === 'anneau') m.zone = zone({ x: m.x, y: m.y, r: 250, d: m.arme, degats: c.degats, proprio: m });
  if (m.att === 'pluie') for (let i = 0; i < (fache ? 13 : 9); i++) { const p = { x: i ? h.x + al(-520, 520) : h.x, y: i ? h.y + al(-300, 300) : h.y, r: 20, vole: true, poly: m.poly }; garder(p); zone({ x: p.x, y: p.y, r: 100, d: 0.95 + i * 0.12, degats: 14, tombe: 'feu', c: '255,120,40' }); }
}
// ================= Sylphe corrompu =================
// Aspiration : annonce, puis le vent tire le chat vers le cœur rouge. En courant à l'opposé on s'en éloigne, la roulade en sort net. Ensuite il est essoufflé.
function armerSylphe(m) {
  const h = heros, c = m.c, A = c.aspire, fache = m.vie < m.vieMax / 2; m.arme = m.armeMax = fache ? 0.8 : c.arme; m.angle = Math.atan2((h.y - m.y) * PERSPECTIVE, h.x - m.x);
  m.att = ['aspire', 'bourrasque', 'pluie', 'bourrasque', 'appel', 'pluie'][m.n++ % 6]; if (m.att === 'appel' && monstres.length > 30) m.att = 'pluie';
  if (m.att === 'aspire') { m.zone = zone({ x: m.x, y: m.y, r: A.coeur, d: m.arme + A.duree, degats: A.degats, proprio: m, force: 900 }); Son.jouer('vague'); }
  if (m.att === 'bourrasque') m.zone = zone({ k: 'cone', vent: true, x: m.x, y: m.y, angle: m.angle, ouv: fache ? 1.25 : 1, r: 780, d: m.arme, degats: c.degats, proprio: m, force: 1500 });
  if (m.att === 'pluie') for (let i = 0; i < (fache ? 13 : 9); i++) { const p = { x: i ? h.x + al(-500, 500) : h.x, y: i ? h.y + al(-300, 300) : h.y, r: 20, vole: true, poly: m.poly }; garder(p); zone({ x: p.x, y: p.y, r: 96, d: 0.95 + i * 0.12, degats: 12, tombe: 'sac', teinte: i, c: '200,235,255' }); }
}
function attaquerSylphe(m) {
  const fache = m.vie < m.vieMax / 2; if (fache) m.repos *= 0.6; m.elan = 0.45;
  if (m.att === 'aspire') { m.aspire = m.c.aspire.duree; Son.jouer('roulade'); }
  if (m.att === 'bourrasque') { Son.jouer('lancer'); Fx.secouer(12); m.elan = 0.7; for (let i = 0; i < 46; i++) { const a = m.angle + al(-0.5, 0.5) * m.zone.ouv, v = al(900, 1900); Fx.vent(m.x + Math.cos(a) * 60, m.y + Math.sin(a) * 40, al(20, 150), Math.cos(a) * v, Math.sin(a) * v / PERSPECTIVE, i % 4 === 0); } }
  if (m.att === 'appel') { const p = pres(560); for (let i = 0; i < 6; i++) surgir(donjon.petits[0], 0, { x: p.x + al(-190, 190), y: p.y + al(-120, 120) }); Son.jouer('boss'); }
  if (fache && !trombe) { trombe = { a: Math.atan2(m.y - CARTE.h / 2, m.x - CARTE.l / 2), x: m.x, y: m.y, t: 0 }; Son.jouer('boss'); annoncer('Une deuxième tornade !', 1.8); }
}
function aspirer(m, dt, d) {
  const h = heros, A = m.c.aspire; m.aspire -= dt; m.dir = h.x > m.x ? 1 : -1;
  if (!h.mort && h.roule <= 0 && d < A.rayon && d > 30) { const v = Math.min(A.force, d / dt); h.x += (m.x - h.x) / Math.max(1, H(h.x - m.x, h.y - m.y)) * v * dt; h.y += (m.y - h.y) / Math.max(1, H(h.x - m.x, h.y - m.y)) * v * dt * 0.8; garder(h); }
  for (let i = 0; i < 3; i++) { const a = al(0, TAU), r = al(420, 900), v = r / 0.55; Fx.vent(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r / PERSPECTIVE, al(10, 90), -Math.cos(a - 0.6) * v, -Math.sin(a - 0.6) * v / PERSPECTIVE, i === 0, 0.5); }
  if (Math.random() < 0.12) Fx.onde(m.x, m.y, al(300, 620), '200,240,255', 0.4, 12); Fx.secouer(3.5);
  if (m.aspire <= 0) { m.etourdi = A.essouffle; m.repos = 0.5; Fx.texte('Essoufflé !', m.x, m.y - m.h * 0.3, { r: 50, c: '#9dff5a', d: 1.5, vx: 0 }); }
}
function majTrombe(dt) { // petite tornade qui fait le tour de l'arène
  const t = trombe, c = MONSTRES.sylphe.trombe; if (!t) return; if (!monstres.some(m => m.type === 'sylphe')) { trombe = null; return; } t.t += dt; t.a += c.tours * dt;
  const s = SALLES[donjon.id], r = 0.62 + 0.2 * Math.sin(t.t * 0.5), X = s.centre[0] + Math.cos(t.a) * 1700 * r, Y = s.centre[1] + Math.sin(t.a) * 600 * r, k = Math.min(1, dt * 1.6); t.x += (X - t.x) * k; t.y += (Y - t.y) * k;
  if (Math.random() < 0.6) { const a = al(0, TAU); Fx.vent(t.x + Math.cos(a) * 70, t.y + Math.sin(a) * 45, al(0, 120), -Math.sin(a) * 420, Math.cos(a) * 290, Math.random() < 0.15, 0.35); }
  if (t.t > 1 && H(heros.x - t.x, (heros.y - t.y) * PERSPECTIVE) < c.r + 24) toucherHeros(c.degats, t.x, t.y, 700, 'sylphe:tornade');
}
function dessinerTrombe(t) { const im = img.s_idle, h = 235 * Math.min(1, t.t / 0.6), w = h * im.width / im.height, q = Math.sin(temps * 9); ombre(t.x, t.y, 60); g.strokeStyle = '#ff5a4a'; g.globalAlpha = 0.8; g.lineWidth = 4; g.beginPath(); g.ellipse(t.x, t.y, 82, 82 / PERSPECTIVE, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; sprite(im, t.x, t.y - 6, w, h, 0.5, q > 0, q * 0.06, 0.75 + 0.25 * Math.abs(q), 1); }
// ================= Monstres à rôle =================
function majSoutien(m, dt, d) {
  const c = m.c; m.n += dt;
  if (c.soin) { m.soignes = []; if (m.etourdi > 0) return; for (const o of monstres) if (o !== m && !o.mort && o.c.petit && o.vie < o.vieMax && o.apparition <= 0 && dist(o, m) < c.soin.rayon) { o.vie = Math.min(o.vieMax, o.vie + o.vieMax * c.soin.part * dt); if (m.soignes.length < 10) m.soignes.push(o); if (Math.random() < 0.04) Fx.texte('+', o.x, o.y - o.h, { r: 34, c: '#6dff7a', d: 0.7 }); } return; }
  const P = c.piege; m.dir = heros.x > m.x ? 1 : -1;
  if (m.image === 'o_coffre') { if (m.dort && d > P.reveil) return; m.dort = false; m.image = 'm_mimic'; m.elan = 0.35; m.repos = 0.9; Son.jouer('boss'); Fx.onde(m.x, m.y, 200, '255,170,60'); Fx.fumee(m.x, m.y, 10); presenter(m); return; }
  m.repos -= dt; if (m.repos > 0) return; const n = Math.min(P.n, P.max - monstres.filter(o => o.pere === m).length); m.repos = P.delai; if (n < 1) return; m.elan = 0.35; Son.jouer('tir');
  for (let i = 0; i < n; i++) { const a = Math.atan2(heros.y - m.y, heros.x - m.x) + (i - (n - 1) / 2) * 0.7, p = creer(P.crache, m.x + Math.cos(a) * 50, m.y + Math.sin(a) * 34); p.poly = m.poly; p.pere = m; p.apparition = 0; p.kx = Math.cos(a) * 1100; p.ky = Math.sin(a) * 800; p.repos = 0.9; } Fx.boule(m.x, m.y, 60, 130, '255,120,60', 0.25);
}
function dessinerRoles() { // cercles au sol : vert = soin, bleu = protection
  for (const m of monstres) {
    const s = m.c.soin, q = m.c.garde; if ((!s && !q) || m.apparition > 0 || m.mort) continue; const r = (s || q).rayon, c = s ? '90,255,120' : '90,190,255', a = m.etourdi > 0 ? 0.15 : 1;
    g.globalAlpha = 0.13 * a; g.fillStyle = `rgb(${c})`; g.beginPath(); g.ellipse(m.x, m.y, r, r / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalAlpha = 0.85 * a; g.strokeStyle = `rgb(${c})`; g.lineWidth = 5; g.setLineDash(s ? [26, 20] : []); g.lineDashOffset = -temps * 60; g.stroke(); g.setLineDash([]);
    if (s && !(m.etourdi > 0)) { const u = temps * 0.7 % 1; g.globalAlpha = 0.6 * (1 - u); g.lineWidth = 8; g.beginPath(); g.ellipse(m.x, m.y, r * u, r * u / PERSPECTIVE, 0, 0, TAU); g.stroke(); }
    g.globalAlpha = 1;
  }
}
function dessinerRayonsSoin() {
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const m of monstres) if (m.soignes && !m.mort && !(m.etourdi > 0)) for (const o of m.soignes) { if (o.mort) continue; const x = o.x, y = o.y - o.h * 0.5, X = m.x, Y = m.y - m.h * 0.6, mx = (x + X) / 2, my = Math.min(y, Y) - 60; for (const [l, a, c] of [[16, 0.25, '80,255,110'], [5, 0.9, '190,255,190']]) { g.globalAlpha = a; g.strokeStyle = `rgb(${c})`; g.lineWidth = l; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(mx, my, x, y); g.stroke(); } const u = (temps * 1.4 + o.phase) % 1; Fx.lueur(g, (1 - u) ** 2 * X + 2 * u * (1 - u) * mx + u * u * x, (1 - u) ** 2 * Y + 2 * u * (1 - u) * my + u * u * y, 26, '190,255,170', 1); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function attaquerDragon(m) {
  const fache = m.vie < m.vieMax / 2; if (fache) m.repos *= 0.6; m.elan = 0.4;
  if (m.att === 'souffle') { const z = m.zone; m.elan = 0.95; m.repos += 0.7; souffles.push({ x: m.x, y: m.y, mx: m.x + m.dir * m.h * 0.5, my: m.y - m.h * 0.28, angle: z.angle, ouv: z.ouv, r: z.r, t: 0, d: 0.85, degats: 18 }); Son.jouer('enorme'); Fx.secouer(12); }
  if (m.att === 'charge') { m.kx = Math.cos(m.angle) * 5200; m.ky = Math.sin(m.angle) / PERSPECTIVE * 6500; Son.jouer('gros'); Fx.secouer(20); Fx.fumee(m.x, m.y, 18, '200,170,140', 70, 400); }
  if (m.att === 'anneau') { const f = () => { if (!m.mort && etat === 'jeu') zone({ k: 'anneau', qui: 'dragon:anneau', feu: true, x: m.x, y: m.y, r: 210, v: 430, max: 950, d: 9, degats: 16 }); }; f(); if (fache) setTimeout(f, 750); Son.jouer('enorme'); }
  if (m.att === 'appel') { meute(donjon.petits[0], 12); Son.jouer('boss'); }
}
function dessinerZones() {
  for (const f of flaques) { const a = Math.min(1, (f.d - f.t) * 2, f.t * 6); g.globalAlpha = 0.55 * a; g.fillStyle = '#7a2bb8'; g.beginPath(); g.ellipse(f.x, f.y, f.r, f.r / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; Fx.lueur(g, f.x, f.y, f.r * 1.2, '200,110,255', 0.4 * a); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  for (const z of zones) {
    if (z.attend > 0) continue; if (ZONES[z.k]) { ZONES[z.k].dessin(z); continue; }
    if (z.k === 'anneau') { g.globalCompositeOperation = 'lighter'; for (const [l, a] of [[54, 0.2], [24, 0.55], [7, 1]]) { g.globalAlpha = a * borne((z.max - z.r) / 200, 0, 1); g.strokeStyle = z.c ? `rgb(${z.c})` : z.feu ? '#ff7a1a' : '#ff4a2d'; g.lineWidth = l; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r / PERSPECTIVE, 0, 0, TAU); g.stroke(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; continue; }
    const k = borne(z.t / z.d, 0, 1), forme = u => { g.beginPath(); if (z.k === 'rect') g.rect(0, -z.large / 2, z.long * u, z.large); else if (z.k === 'cone') { g.moveTo(0, 0); g.arc(0, 0, z.r * u, -z.ouv / 2, z.ouv / 2); g.closePath(); } else g.arc(0, 0, z.r * u, 0, TAU); };
    g.save(); g.translate(z.x, z.y); g.scale(1, 1 / PERSPECTIVE); g.rotate(z.angle || 0); const c = z.toxique ? '#b04dff' : '#ff2222';
    g.globalAlpha = 0.27; g.fillStyle = c; forme(1); g.fill(); g.globalAlpha = 0.5; forme(k); g.fill(); g.globalAlpha = 0.95; g.strokeStyle = k > 0.8 ? '#fff' : z.toxique ? '#ecc8ff' : '#ff5a4a'; g.lineWidth = 4; forme(1); g.stroke(); g.restore(); g.globalAlpha = 1;
  }
}

// ================= Dessin du donjon =================
const nuit = document.createElement('canvas'), gn = nuit.getContext('2d'), grains = Array.from({ length: 60 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: al(4, 11), v: al(0.004, 0.016), p: al(0, TAU), i }));
function visible(x, y, l, h, v) { return x < v.x + v.l && x + l > v.x && y < v.y + v.h && y + h > v.y; }
function dessiner() {
  const s = doux ? { x: 0, y: 0, zoom: 0 } : Fx.camera(), Z = ech * (1 + s.zoom), D = donjon; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high';
  const L = toile.width, B = toile.height, vl = L / Z, vh = B / Z, cx = cam.x + s.x, cy = cam.y + s.y, v = { x: cx - vl / 2, y: cy - vh / 2, l: vl, h: vh };
  // Le vide : une image lointaine qui glisse plus lentement que le sol
  const f0 = img[D.fond], e = Math.max(L / f0.width, B / f0.height) * 1.5, mx = f0.width * e - L, my = f0.height * e - B; g.drawImage(f0, -borne(0.15 + cx / 9000, 0, 1) * mx, -borne(0.75 + cy / 6500, 0, 1) * my, f0.width * e, f0.height * e);
  for (let i = 0; i < 6; i++) { const X = ((i * 0.37 + temps * 0.012 * (1 + i % 3) - cx * 0.00022) % 1.4 + 1.4) % 1.4 - 0.2, Y = ((i * 0.29 - cy * 0.0003) % 1.3 + 1.3) % 1.3 - 0.15; Fx.lueur(g, X * L, Y * B, B * 0.5, D.brume, 0.2); } g.globalAlpha = 1;
  g.setTransform(Z, 0, 0, Z, L / 2 - cx * Z, B / 2 - cy * Z);
  for (const p of plan) { if (visible(p.x, p.y, CARTE.l, CARTE.h, v)) g.drawImage(img[p.d.id], p.x, p.y, CARTE.l, CARTE.h); }
  Fx.sol(g); dessinerRoles(); dessinerPieges(); dessinerFloraisons(); Speciale.sol(); Ultime.sol(); dessinerZones();
  for (const c of chenes) { const k = Math.min(1, c.t / 0.62); ombre(c.x, c.y, 60 + 330 * k * (c.t > 2 ? Math.max(0, 1 - (c.t - 2) / 0.3) : 1), 0.4); if (!c.tombe) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.beginPath(); g.ellipse(c.x, c.y, SORTS.chene.rayon * (1.15 - 0.15 * k), SORTS.chene.rayon * (1.15 - 0.15 * k) / PERSPECTIVE, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
  const vu = (o, m = 300) => o.x > v.x - m && o.x < v.x + v.l + m && o.y > v.y - 100 && o.y < v.y + v.h + 500, file = [...decor.filter(o => vu(o)).map(o => [o.y, dessinerDecor, o]), ...monstres.filter(o => vu(o, 500)).map(o => [o.y, dessinerMonstre, o])];
  for (const q of totems) file.push([q.y, dessinerTotem, q]);
  if (trombe) file.push([trombe.y, dessinerTrombe, trombe]); for (const t of tentacules) file.push([t.y, dessinerTentacule, t]);
  if (etat !== 'titre') { file.push([heros.y, dessinerHeros]); for (const p of positionsArmes()) file.push([p.y, dessinerArme, p]); }
  for (const b of butins) file.push([b.y, () => {
    if (b.k === 'soin') { // fruit de vie : cercle qui bat au sol, halo rose et fruit qui flotte
      const im = img.o_soin, u = (temps * 0.9 + b.x) % 1, h = (b.part < 0.1 ? 52 : 78) * (1 + 0.06 * Math.sin(temps * 5 + b.x)), w = h * im.width / im.height, y = b.y - b.z - 16 - 7 * Math.sin(temps * 3 + b.x);
      ombre(b.x, b.y, 28, 0.42); g.strokeStyle = '#fff'; g.lineWidth = 5; g.globalAlpha = 0.9 * (1 - u); g.beginPath(); g.ellipse(b.x, b.y, 28 + 46 * u, (28 + 46 * u) / PERSPECTIVE, 0, 0, TAU); g.stroke();
      g.globalCompositeOperation = 'lighter'; Fx.lueur(g, b.x, y - h / 2, 84, '255,90,120', 0.6); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(im, b.x - w / 2, y - h, w, h); return;
    }
    ombre(b.x, b.y, 11, 0.3); g.globalCompositeOperation = 'lighter'; Fx.lueur(g, b.x, b.y - b.z - 12, 34, '255,200,60', 0.55); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; gland(b.x, b.y - b.z - 13 + Math.sin(temps * 4 + b.x) * 2, 12);
  }]);
  for (const a of libres) file.push([a.y, () => { const im = img[a.n], h = a.n === 'n_herisson' ? 58 : 74, w = h * im.width / im.height, s2 = a.t > 0.35 ? Math.abs(Math.sin(a.t * 9)) * 22 : 60 * Math.sin(a.t / 0.35 * Math.PI), f = borne(a.t / 0.2, 0, 1); ombre(a.x, a.y, 26, 0.3); g.globalAlpha = borne((2.6 - a.t) * 1.6, 0, 1); sprite(im, a.x, a.y - s2, w, h, 0.5, a.d < 0, 0, f, f); g.globalAlpha = 1; }]);
  for (const c of chenes) file.push([c.y + 1, () => { const k = Math.min(1, c.t / 0.62), z = (1 - k ** 3) * 1500, a = c.t > 2 ? Math.max(0, 1 - (c.t - 2) / 0.3) : 1, e2 = c.tombe ? 1 - 0.16 * Math.exp(-(c.t - 0.62) * 9) * Math.cos((c.t - 0.62) * 26) : 1.06, im = img[c.lames ? 'p_automne' : 'p_chene'], h = 640; g.globalAlpha = a * (heros.y < c.y && c.t > 0.9 ? 0.78 : 1); sprite(im, c.x, c.y + 40 - z, h * im.width / im.height * (2 - e2), h * e2, 0.5, false); g.globalAlpha = 1; }]);
  file.sort((a, b) => a[0] - b[0]); for (const f of file) f[1](f[2]);
  for (const t of tirs) {
    if (t.k === 'souche') { ombre(t.x, t.y, 44); const im = img.p_tronc, h = 74, w = h * im.width / im.height; g.save(); g.translate(t.x, t.y - t.z); g.rotate(t.t * 19 * Math.sign(t.vx || 1)); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); g.globalCompositeOperation = 'lighter'; Fx.lueur(g, t.x, t.y - t.z, 100, couleurArme('255,200,60'), 0.55); }
    else if (t.k === 'fleche') dessinerFleche(t); else if (t.k === 'feuille') dessinerLame(t); else if (t.k === 'rosee') dessinerRosee(t);
    else { ombre(t.x, t.y, 16); g.globalCompositeOperation = 'lighter'; Fx.lueur(g, t.x, t.y - t.z, 58, t.feu ? '255,120,30' : '255,50,80', 0.95); Fx.lueur(g, t.x, t.y - t.z, 24, '255,235,200', 1); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  dessinerPluies(); Speciale.dessus(); Ultime.dessus(); dessinerRayonsSoin(); if (etat !== 'titre') { trainesArmes(); dessinerHache(); dessinerBouclier(); }
  lumiere(v, Z, L, B);
  for (const r of rayons) { const k = Math.sin(Math.min(1, r.t / r.d) * Math.PI) ** 0.5, X = r.x + Math.cos(r.angle) * r.long, Y = r.y - r.h * 0.4 + Math.sin(r.angle) / PERSPECTIVE * r.long; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [l, a, c] of [[120, 0.3, '255,40,30'], [64, 0.7, '255,110,40'], [24, 1, '255,245,220']]) { g.globalAlpha = a * k; g.strokeStyle = `rgb(${c})`; g.lineWidth = l * k; g.beginPath(); g.moveTo(r.x, r.y - r.h); g.lineTo(X, Y); g.stroke(); } Fx.lueur(g, r.x, r.y - r.h, 170, '255,120,40', k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  for (const z of zones) if (z.tombe && !(z.attend > 0)) { const k = z.t / z.d; if (k > 0.45) { const y = z.y - (1 - ((k - 0.45) / 0.55) ** 2) * 900 - 26; if (z.tombe === 'sac') { Fx.sac(g, z.x, y, 40, z.teinte, temps * 3 + z.teinte); continue; } if (z.tombe === 'feu') { Fx.flamme(z.x, y + 20, 14, 2, 30); g.fillStyle = '#4a1c10'; } else g.fillStyle = z.tombe; g.strokeStyle = 'rgba(40,20,10,.8)'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + temps * 5, r = 34 + (i * 7) % 12; g.lineTo(z.x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.stroke(); g.fill(); g.fillStyle = z.tombe === 'feu' ? 'rgba(255,190,60,.9)' : 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(z.x - 9, y - 10, 11, 0, TAU); g.fill(); } }
  // Torches et eaux : la lueur vive par-dessus la pénombre
  g.globalCompositeOperation = 'lighter';
  for (const p of plan) { if (!visible(p.x, p.y, CARTE.l, CARTE.h, v)) continue; p.m.feux.forEach((f, i) => { const k = 0.8 + 0.2 * Math.sin(temps * 11 + i * 2.3) * Math.sin(temps * 7.3 + i); Fx.lueur(g, p.x + f[0], p.y + f[1], (f[2] ? 210 : 105) * k, '255,150,50', 0.62); if (Math.random() < 0.05) Fx.braises(p.x + f[0], p.y + f[1], 8, 1, '255,170,70'); }); p.m.eaux.forEach((f, i) => Fx.lueur(g, p.x + f[0], p.y + f[1], f[2] * (0.95 + 0.08 * Math.sin(temps * 2 + i)), '40,215,215', 0.26 + 0.1 * Math.sin(temps * 1.7 + i * 2))); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; Fx.dessus(g);
  g.globalCompositeOperation = 'lighter'; for (const p of grains) { const X = ((p.x + temps * p.v - cx * 0.0005) % 1 + 1) % 1, Y = ((p.y - temps * p.v * (niveau % 2 ? 3 : 0.8) - cy * 0.0009) % 1 + 1) % 1; Fx.lueur(g, v.x + X * v.l + Math.sin(temps + p.p) * 20, v.y + Y * v.h, p.r, D.poussiere[p.i % 2], 0.5 + 0.45 * Math.sin(temps * 1.8 + p.p)); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  Fx.chiffres(g); Danger.dessus(); g.setTransform(1, 0, 0, 1, 0, 0); const f = Fx.eclat(); if (f.a) { g.fillStyle = `rgba(${f.c},${f.a * (doux ? 0.3 : 0.6)})`; g.fillRect(0, 0, L, B); }
  if (etat === 'titre') affiche(); else { fleches(v, Z, L, B); interfaceJeu(); } if (passage) { g.setTransform(1, 0, 0, 1, 0, 0); dessinerPassage(L, B); }
}
// Quand le chat est blessé, une flèche au bord de l'écran montre le fruit de vie le plus proche
function fleches(v, Z, L, B) {
  if (heros.vie > heros.vieMax * 0.6 || heros.mort || passage) return; const F = butins.filter(b => b.k === 'soin'); if (!F.length) return; const b = F.sort((p, q) => dist(p, heros) - dist(q, heros))[0], u = Math.min(L, B) / 800;
  if (b.x > v.x + 30 && b.x < v.x + v.l - 30 && b.y > v.y + 60 && b.y < v.y + v.h - 10) return;
  const X = (b.x - v.x) * Z - L / 2, Y = (b.y - v.y) * Z - B / 2, k = Math.min((L / 2 - 80 * u) / Math.max(1, Math.abs(X)), (B / 2 - 150 * u) / Math.max(1, Math.abs(Y))), a = Math.atan2(Y, X), im = img.o_soin, h = 54 * u * (1 + 0.08 * Math.sin(temps * 6)), w = h * im.width / im.height;
  g.save(); g.setTransform(1, 0, 0, 1, L / 2 + X * k, B / 2 + Y * k); g.fillStyle = '#fff'; g.strokeStyle = '#2b1a0c'; g.lineWidth = 5 * u; g.save(); g.rotate(a); g.beginPath(); g.moveTo(66 * u, 0); g.lineTo(38 * u, -20 * u); g.lineTo(38 * u, 20 * u); g.closePath(); g.stroke(); g.fill(); g.restore();
  g.beginPath(); g.arc(0, 0, 37 * u, 0, TAU); g.stroke(); g.fill(); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
}
// Pénombre : on dessine les lumières sur une petite image, puis on la multiplie avec la scène
function lumiere(v, Z, L, B) {
  const q = 6, w = Math.ceil(L / q), h = Math.ceil(B / q); if (nuit.width !== w || nuit.height !== h) { nuit.width = w; nuit.height = h; } const k = Z / q, a = donjon.ambiance;
  gn.setTransform(1, 0, 0, 1, 0, 0); gn.globalCompositeOperation = 'source-over'; gn.globalAlpha = 1; gn.fillStyle = `rgb(${a})`; gn.fillRect(0, 0, w, h); gn.setTransform(k, 0, 0, k, -v.x * k, -v.y * k); gn.globalCompositeOperation = 'lighter'; const p = (x, y, r, c, al2) => { if (x > v.x - r && x < v.x + v.l + r && y > v.y - r && y < v.y + v.h + r) Fx.lueur(gn, x, y, r, c, al2); };
  if (etat !== 'titre') p(heros.x, heros.y - 40, 620, donjon.halo, 0.75);
  for (const s of plan) { s.m.feux.forEach((f, i) => p(s.x + f[0], s.y + f[1] + 60, f[2] ? 520 : 330, '255,170,90', 0.6 + 0.1 * Math.sin(temps * 9 + i * 2))); s.m.eaux.forEach(f => p(s.x + f[0], s.y + f[1] + 20, f[2] * 1.4, '70,225,225', 0.45)); }
  for (const t of tirs) p(t.x, t.y - t.z, 220, '255,190,110', 0.6); Fx.eclairer(p); gn.globalAlpha = 1;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(nuit, 0, 0, w * q, h * q); g.restore();
}
function dessinerPassage(L, B) { // tourbillon plein écran : bras d'écume qui tournent, colonne de lumière, le chat en spirale
  const t = passage.t, f = borne(t / 0.3, 0, 1) * borne((2.35 - t) / 0.3, 0, 1); if (f <= 0) return; const X = L / 2, Y = B * 0.56, R = H(L, B) * 0.62, c = donjon.porte, u = Math.min(B / 800, L / 900), z = 1 + t * 0.35;
  g.save(); g.globalAlpha = f; g.fillStyle = donjon.sombre; g.fillRect(0, 0, L, B); g.translate(X, Y); g.scale(z, z * 0.78); Fx.lueur(g, 0, 0, R * 0.95, c, 0.75 * f); g.globalAlpha = f;
  for (let i = 0; i < 46; i++) { const v = i % 3, a0 = i * 2.399 - t * (2.4 + v * 1.1), r0 = R * (0.18 + (i * 0.37 % 1) * 0.8), l = 0.7 + (i * 0.53 % 1) * 1.7, n = 40, e = R * (i % 5 ? 0.004 + (i * 0.71 % 1) * 0.012 : 0.03); g.fillStyle = v === 0 ? 'rgba(255,255,255,.85)' : `rgba(${c},${v === 1 ? 0.6 : 0.32})`; g.beginPath(); const p = []; for (let q = 0; q <= n; q++) { const w = q / n, a = a0 + w * l, r = r0 * (1 - w * 0.42), k = e * Math.sin(w * Math.PI) * r / r0; p.push([Math.cos(a) * (r - k), Math.sin(a) * (r - k)]); g.lineTo(Math.cos(a) * (r + k), Math.sin(a) * (r + k)); } for (const q of p.reverse()) g.lineTo(q[0], q[1]); g.fill(); }
  g.globalCompositeOperation = 'lighter'; Fx.lueur(g, 0, 0, R * 0.26, '255,255,255', 0.95 * f); Fx.lueur(g, 0, 0, R * 0.42, c, f); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; const d = g.createLinearGradient(0, 0, 0, Y); d.addColorStop(0, `rgba(${c},0)`); d.addColorStop(1, `rgba(${c},${0.65 * f})`); g.fillStyle = d; g.beginPath(); g.moveTo(X - 90 * u, 0); g.lineTo(X + 90 * u, 0); g.lineTo(X + 26 * u, Y); g.lineTo(X - 26 * u, Y); g.fill(); g.restore();
  const k = borne(t / 2.1, 0, 1), a = 0.4 - t * 6.2, r = R * 0.5 * (1 - k) ** 0.8, h = 190 * u * (1 - k * 0.75), im = img.a_saut, e = h / im.height;
  for (let i = 8; i > 0; i--) { const b = a + i * 0.13; Fx.lueur(g, X + Math.cos(b) * r * (1 + i * 0.012), Y + Math.sin(b) * r * 0.78 * (1 + i * 0.012), 26 * u * (1 - i / 11), '255,255,255', 0.7 * f * (1 - i / 9)); }
  g.globalAlpha = f; g.save(); g.translate(X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.78); g.rotate(a * 1.0 + 1.2); g.drawImage(im, -im.width * e / 2, -h / 2, im.width * e, h); g.restore();
  const q = borne((t - 0.55) / 0.2, 0, 1) * f; g.globalAlpha = q; ecrire(nomCarte(), L / 2, B * 0.13, 32 * u, `rgb(${c})`); ecrire(donjon.nom, L / 2, B * 0.215, 70 * u); g.globalAlpha = 1;
}
// ================= Chaîne =================
const rangChaine = () => CHAINE.paliers.filter(p => compteur >= p).length, bonusChaine = () => rangChaine() * CHAINE.degats;
function palierChaine() { const n = rangChaine(), h = heros, c = ['255,214,90', '255,160,40', '255,90,40'][n - 1]; Fx.onde(h.x, h.y, 210 + n * 50, c, 0.5, 34); Fx.colonne(h.x, h.y, 80, 520, c, 0.6); Fx.braises(h.x, h.y, 110, 26, c); Fx.texte(`Chaîne ${n} : +${Math.round(bonusChaine() * 100)} % dégâts`, h.x, h.y - 210, { r: 38, c: `rgb(${c})`, d: 1.3, vx: 0 }); Son.jouer('pret'); }
function casserChaine() { const n = rangChaine(); if (!n) { compteur = 0; return; } compteur = n > 1 ? CHAINE.paliers[n - 2] : 0; Fx.texte('Chaîne cassée !', heros.x, heros.y - 215, { r: 34, c: '#ff9c8a', d: 1.2, vx: 0 }); }
function dessinerChaine(x, y, w, u) { // une ligne sous la barre d'expérience : le bonus, et l'avancée vers le palier suivant
  const n = rangChaine(), P = CHAINE.paliers, bas = n ? P[n - 1] : 0, q = n === P.length ? 1 : (compteur - bas) / (P[n] - bas), c = ['#fff6dc', '#ffd23f', '#ff9f2e', '#ff6a3a'][n], X = x + 128 * u, W = x + w - X;
  ecrire(`Chaîne +${Math.round(bonusChaine() * 100)} %`, x, y, 18 * u, c, 'left'); g.fillStyle = '#2b1a0c'; bande(X - 3 * u, y - 7 * u, W + 6 * u, 13 * u, 6 * u); g.fillStyle = c; if (q > 0.04) bande(X, y - 4 * u, W * q, 7 * u, 3 * u);
}
