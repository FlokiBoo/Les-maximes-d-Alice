// Les armes qui tournent autour du chat, et les fusions : n'importe quelle paire d'armes peut fusionner. Les réglages sont dans donnees.js (ORBITES, DITS, FUSION).
// Une arme fusionnée garde les deux armes de « de » : si les deux tournent, leurs dessins se croisent sur un même cercle ; sinon chacune continue à sa façon.
// Dans tous les cas, chaque coup pose les effets des deux.

// ================= Fusions =================
const niveauMax = k => (ARMES[k].de ? FUSION.max : ARME_MAX), forme = k => Math.min(armes[k] || 0, ARME_MAX); // forme = niveau qui compte pour le nombre et la taille des objets
// Une arme peut servir dans plusieurs fusions : porteuses les donne toutes, l'arme seule comprise
const porteuses = k => Object.keys(armes).filter(f => f === k || (ARMES[f].de && ARMES[f].de.includes(k))), niveauArme = k => Math.max(0, ...porteuses(k).map(forme));
const forceDans = (f, k) => (f === k ? forceArme(k) : partFusion(f, ARMES[f].de.indexOf(k))), forceDe = k => Math.max(0, ...porteuses(k).map(f => forceDans(f, k))); // la part d'une arme dans une fusion ; la plus forte de ses parts
const tourne = k => !!ARMES[k].tours, SEULE = new Set(['boucliers']); // les boucliers gardent toujours leur propre cercle
const croisee = f => ARMES[f].de && ARMES[f].de.every(k => tourne(k) && !SEULE.has(k));
function fusionDe2(a, b) { // renvoie la clé de la fusion des deux armes, en la créant si elle n'est pas dessinée à la main
  const faite = Object.keys(ARMES).find(f => ARMES[f].de && ARMES[f].de.includes(a) && ARMES[f].de.includes(b)); if (faite) return faite;
  const rang = k => (ARMES[k].objet ? 0 : tourne(k) ? 1 : ARMES[k].classe ? 2 : 3), [c, s] = rang(a) <= rang(b) ? [a, b] : [b, a], C = ARMES[c], S = ARMES[s], f = `${c}_${s}`;
  ARMES[f] = { auto: true, de: [c, s], famille: C.famille, img: C.img, img2: S.img, nom: `${C.seul} ${S.objet && C.objet ? 'et ' + S.seul.toLowerCase() : S.avec}`, texte: `Chaque coup ${DITS[c]} et ${DITS[s]}.`, plus: 'Dégâts +50 % pour les deux armes réunies.' }; return f;
}
function oublierFusions() { for (const k in ARMES) if (ARMES[k].auto) delete ARMES[k]; }
// Ce qu'on peut réunir : les armes au niveau de fusion, et celles qui sont déjà dans une fusion, qui gardent le niveau qu'elles y avaient
const neuves = sauf => Object.keys(armes).filter(k => k !== sauf && !ARMES[k].de && armes[k] >= niveauFusion()), fusionsFaites = () => Object.keys(armes).filter(f => ARMES[f].de);
const servies = () => [...new Set(fusionsFaites().flatMap(f => ARMES[f].de))].filter(k => !armes[k]), dejaReunies = (a, b) => fusionsFaites().find(f => ARMES[f].de.includes(a) && ARMES[f].de.includes(b));
const pretes = sauf => [...neuves(sauf), ...servies().filter(k => k !== sauf)], niveauPiece = k => armes[k] || Math.max(...porteuses(k).map(f => fusions[f][ARMES[f].de.indexOf(k)]));
const possible = (a, b) => a !== b && !dejaReunies(a, b), fusionPossible = () => { if (fusionsFaites().length >= FUSION.nombre) return false; const P = pretes(); return P.some((a, i) => P.slice(i + 1).some(b => possible(a, b))); };

// ================= Cercles =================
// Un cercle = une arme qui tourne : c l'arme dessinée, s celle qui la croise dans une fusion
function cercles() {
  const L = [], double = talent('double');
  for (const k in armes) {
    const A = ARMES[k], ajoute = (c, s, n, r, v) => L.push({ k, c, s, n, r, v, marche: ARMES[c].marche || (s && ARMES[s].marche), l: forme(k) });
    if (croisee(k)) { const [c, s] = A.de, C = ARMES[c], S = ARMES[s]; ajoute(c, s, Math.max(C.n(forme(k)), S.n(forme(k))) + 1, Math.max(C.rayon, S.rayon) * 1.06, Math.sign(C.tours) * Math.max(Math.abs(C.tours), Math.abs(S.tours) * 0.85)); }
    else for (const c of A.de || [k]) if (tourne(c)) ajoute(c, null, ARMES[c].n(forme(k)), ARMES[c].rayon, ARMES[c].tours);
  }
  const vus = {}; for (const o of L) { const n = vus[o.c] = (vus[o.c] || 0) + 1; if (n > 1) { o.r *= 1 + 0.17 * (n - 1); if (n % 2 === 0) o.v *= -1; } } // la même arme dans deux fusions : un cercle plus large, en sens inverse
  if (double) { const q = L.find(o => !SEULE.has(o.c)); if (q) L.push({ ...q, r: q.r * 1.6, v: -q.v, inv: true }); }
  return L;
}
// Place de l'objet i au moment T ; « marche » : pointe = va et vient par à-coups, retour = part loin et revient, comme un boomerang
function place(o, i, T) {
  const a = T * o.v + i * TAU / o.n, ph = T * 2.3 + i * TAU / o.n, r = o.r * ampleur() * talent('orbite') * (o.marche === 'retour' ? 0.62 + 0.95 * Math.abs(Math.sin(ph * 0.62)) : o.marche === 'pointe' ? 0.72 + 0.62 * Math.max(0, Math.sin(ph)) ** 2 : 1);
  return { a, r, x: heros.x + Math.cos(a) * r, y: heros.y + Math.sin(a) * r / PERSPECTIVE };
}
const contient = (o, k) => o.c === k || o.s === k;
let cacheCercles = null;
function positionsArmes() {
  if (heros.mort || passage) return []; if (cacheCercles && cacheCercles.T === angleArmes && cacheCercles.x === heros.x && cacheCercles.y === heros.y) return cacheCercles.P;
  const P = []; for (const o of cercles()) for (let i = 0; i < o.n; i++) P.push({ o, k: o.c, i, ...place(o, i, angleArmes) }); cacheCercles = { T: angleArmes, x: heros.x, y: heros.y, P }; return P;
}
// Points qui blessent en plus des objets : le corps du serpent d'eau et les arcs électriques
function pointsBlessants() {
  const P = positionsArmes(), L = P.slice();
  for (const p of P) { const o = p.o; if (contient(o, 'eau')) for (let j = 1; j < 5; j++) L.push({ o, k: p.k, corps: true, ...place(o, p.i, angleArmes - j * 0.3 / Math.abs(o.v)) }); if (contient(o, 'eclairs') && o.n > 1) { const q = place(o, p.i + 1, angleArmes); for (const u of [0.25, 0.5, 0.75]) L.push({ o, k: p.k, corps: true, a: p.a, r: p.r, x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u }); } }
  return L;
}
function majOrbites() {
  const h = heros;
  for (const p of positionsArmes()) { if (contient(p.o, 'feu') && Math.random() < 0.6) Fx.flamme(p.x, p.y - 45, 12, 1, 26); if (contient(p.o, 'eau') && Math.random() < 0.3) Fx.etincelles(p.x, p.y, 50, 1, '170,240,255', 200); if (contient(p.o, 'cristaux') && Math.random() < 0.25) Fx.braises(p.x, p.y - 45, 24, 1, '170,235,255'); }
  for (const p of pointsBlessants()) {
    const A = ARMES[p.k], cle = p.o.k + p.k + (p.o.inv ? 'i' : ''), R = 44 + (A.large || 0); casserAutour(p.x, p.y, R);
    for (const d of decor) if (d.vie > 0 && !d.bois && temps - (d.touche || 0) > 0.35 && H(d.x - p.x, (d.y - p.y) * PERSPECTIVE) < R + d.r) { d.touche = temps; casser(d); }
    for (const m of monstres) {
      if (m.mort || m.apparition > 0 || Math.abs(m.x - p.x) > m.r + R || H(m.x - p.x, (m.y - p.y) * PERSPECTIVE) > m.r + R) continue; m.coups = m.coups || {}; if (m.coups[cle] > 0) continue; m.coups[cle] = 0.3 / talent('frappe');
      source = p.o.k; blesser(m, p.o.s ? forceArme(p.o.k) : forceDans(p.o.k, p.k), h.x, h.y, { recul: contient(p.o, 'marteau') ? 900 : contient(p.o, 'eau') ? 520 : contient(p.o, 'feu') ? 120 : 300 }); Son.jouer('touche');
    }
  }
}

// ================= Effets posés à chaque coup =================
let enEffet = false;
const voisins = (m, r, n = 9) => monstres.filter(o => o !== m && !o.mort && o.apparition <= 0 && dist(o, m) < r).sort((a, b) => dist(a, m) - dist(b, m)).slice(0, n);
function encore(m, part, c) { blesser(m, part * forceArme(source), heros.x, heros.y, {}); if (c) Fx.etincelles(m.x, m.y, m.h * 0.5, 5, c, 300); }
const TOUCHES = {
  epee(m) { if (Math.random() < 0.3) { Fx.entaille(m.x, m.y, m.h * 0.45, 190, al(-0.9, 0.9), '255,225,120', 0.2); encore(m, 0.8); } },
  haches(m) { for (const o of voisins(m, 150, 4)) encore(o, 0.25); if (Math.random() < 0.3) Fx.onde(m.x, m.y, 150, '255,170,70', 0.3, 18); },
  marteau(m) { if (Math.random() < 0.6) { m.etourdi = Math.max(m.etourdi, m.c.boss ? 0.2 : 0.9); Fx.onde(m.x, m.y, 170, '255,214,90', 0.35, 26); Fx.cailloux(m.x, m.y, 4, 300); } },
  sabre(m, v) { saigner(m, v * 0.16); },
  poignard(m) { if (Math.random() < 0.22) lancerPoignard(m); },
  shuriken(m) { if (Math.random() < 0.45) { const o = voisins(m, 420, 1)[0]; if (o) { Fx.vent(m.x, m.y, m.h * 0.5, (o.x - m.x) * 3, (o.y - m.y) * 3); Fx.etoile(o.x, o.y, o.h * 0.5, 90, '190,240,255'); encore(o, 0.6); } } },
  boomerang(m) { if (Math.random() < 0.3) encore(m, 0.5, '255,120,60'); },
  feu(m, v) { enflammer(m, v * 0.2 * talent('brulure')); },
  cristaux(m) { m.gel = Math.max(m.gel || 0, m.c.boss ? 0.6 : 1.5); if (Math.random() < 0.35) Fx.glace(m.x, m.y, m.r * 1.1, 3, 0.5); },
  eclairs(m) { if (Math.random() < 0.35) { let a = m; for (const o of voisins(m, 330, 2)) { Fx.foudre(a.x, a.y - a.h * 0.45, o.x, o.y - o.h * 0.45, '200,150,255', 0.24); a = o; encore(o, 0.45); } } },
  eau(m) { if (Math.random() < 0.4) Fx.onde(m.x, m.y, 130, '90,215,240', 0.4, 24); m.arme = m.c.boss ? m.arme : 0; },
  boucliers() { /* ils arrêtent les coups : voir pareBouclier */ },
  // Armes qui tirent toutes seules : ce qu'elles apportent à leur moitié de fusion
  racines(m) { if (Math.random() < 0.35) { m.pris = Math.max(m.pris || 0, m.c.boss ? 0.3 : 1); Fx.racine(m.x, m.y, m.r, 0.7); } },
  foudre(m) { if (Math.random() < 0.15) { Fx.foudre(m.x + al(-50, 50), m.y - 600, m.x, m.y - m.h * 0.4, '130,255,90', 0.22); encore(m, 0.9); } },
  glace(m) { TOUCHES.cristaux(m); },
  souche(m) { const n = Math.max(1, H(m.x - heros.x, m.y - heros.y)); m.kx += (m.x - heros.x) / n * 380 * m.c.poids; m.ky += (m.y - heros.y) / n * 380 * m.c.poids; },
  feuilles(m) { if (Math.random() < 0.18) lancerLame(m); },
  chene(m) { if (Math.random() < 0.07) { chenes.push({ x: m.x, y: m.y, t: 0, tombe: false, petit: true, p: forceArme(source) * 0.8, src: source }); } },
  hache(m) { TOUCHES.haches(m); }, arc(m) { TOUCHES.shuriken(m); }, plumes(m) { if (Math.random() < 0.2) Hibou.plume(m); }, baguette(m) { if (Math.random() < 0.25) { Fx.boule(m.x, m.y - m.h * 0.4, 30, 110, BLEU, 0.25); for (const o of voisins(m, 130, 4)) encore(o, 0.3); } },
};
function saigner(m, v) { m.sang = { t: 4, v: Math.min((m.sang ? m.sang.v : 0) + v, v * 4), s: source }; }
function lancerPoignard(m) { const a = Math.atan2(m.y - heros.y, m.x - heros.x) + al(-0.5, 0.5); tirs.push({ k: 'feuille', dessin: 'o_poignard', src: source, seul: true, p: forceArme(source) * 0.6, x: heros.x, y: heros.y, z: 55, vx: Math.cos(a) * 1100, vy: Math.sin(a) * 1100 / PERSPECTIVE, reste: 0.7, r: 32 * ampleur(), t: 0, vus: new Set() }); }
function lancerLame(m) { const a = al(0, TAU); tirs.push({ k: 'feuille', src: source, seul: true, p: forceArme(source) * 0.5, x: m.x, y: m.y, z: 55, vx: Math.cos(a) * 780, vy: Math.sin(a) * 780 / PERSPECTIVE, reste: 0.6, r: 30 * ampleur(), t: 0, vus: new Set([m]) }); }
// Appelé à chaque coup : une arme qui tourne pose son effet, une fusion pose les deux
function effetsArme(m, v) {
  const A = ARMES[source]; if (enEffet || !A || m.vie <= 0 || !(A.tours || A.auto)) return; const s = source; enEffet = true;
  for (const k of A.de || [source]) { if (m.mort) break; source = s; TOUCHES[k](m, v); } enEffet = false; source = s;
}

// ================= Dessin =================
const ELEMENTS = new Set(['feu', 'cristaux', 'eclairs', 'eau']);
function dessinerArme(p) {
  const o = p.o, X = p.x, Y = p.y - 54; ombre(p.x, p.y, 28, 0.3); if (o.c !== 'boucliers' || !(reparation[p.i] > 0)) { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, X, Y, 78, couleurCercle(o), 0.5); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (o.s && !ELEMENTS.has(o.s)) dessinObjet(o, p, o.s, X, Y, Math.PI * 0.5, 0.92); dessinObjet(o, p, o.c, X, Y, 0, 1);
  if (o.s === 'cristaux') { const f = img.o_cristal; for (const d of [-1, 1]) { g.save(); g.translate(X + d * 30, Y + 16); g.rotate(d * 0.5); g.drawImage(f, -13, -34, 26, 26 * f.height / f.width); g.restore(); } }
}
function dessinObjet(o, p, k, X, Y, dec, e) {
  const A = ARMES[k], f = img[A.dessin || A.img], h = (A.taille || 92) * e * (1 + 0.03 * Math.min(8, o.l)), w = h * f.width / f.height, sens = Math.sign(o.v), dir = Math.atan2(Math.sin(p.a) / PERSPECTIVE, Math.cos(p.a)), va = Math.atan2(sens * Math.cos(p.a) / PERSPECTIVE, -sens * Math.sin(p.a));
  g.save(); g.translate(X, Y); if (k === 'boucliers' && reparation[p.i] > 0) g.globalAlpha = 0.35;
  if (A.pose === 'vrille') { g.scale(1, 0.8); g.rotate(temps * sens * A.vrille + dec); }
  else if (A.pose === 'debout') g.rotate(Math.sin(temps * 3 + p.i) * 0.12 + dec);
  else if (A.pose === 'avance') { const gauche = Math.cos(va) < 0; g.rotate(gauche ? va + Math.PI : va); if (gauche) g.scale(-1, 1); }
  else g.rotate(dir + Math.PI / 2 + (A.pose === 'coupe' ? sens * 0.7 : 0) + dec);
  g.drawImage(f, -w / 2, -h / 2, w, h); g.restore();
}
const couleurCercle = o => (o.s && ELEMENTS.has(o.s) ? ARMES[o.s] : ARMES[o.c]).couleur;
// Traînées lumineuses, ruban d'eau et arcs électriques, sous les objets
function trainesArmes() {
  if (heros.mort || passage) return; g.lineCap = g.lineJoin = 'round'; const L = cercles();
  for (const o of L) if (contient(o, 'eau')) for (let i = 0; i < o.n; i++) rubanEau(o, i);
  g.globalCompositeOperation = 'lighter';
  for (const o of L) {
    if (o.c === 'boucliers') continue;
    if (!(o.c === 'eau' && !o.s) && !(o.c === 'eclairs' && !o.s)) for (let i = 0; i < o.n; i++) {
      const n = 7, dT = (o.c === 'cristaux' ? 0.45 : 1) / n / Math.abs(o.v), c = couleurCercle(o); let a = place(o, i, angleArmes); g.strokeStyle = `rgb(${c})`;
      for (let j = 0; j < n; j++) { const u = 1 - j / n, b = place(o, i, angleArmes - (j + 1) * dT); g.beginPath(); g.moveTo(a.x, a.y - 54); g.lineTo(b.x, b.y - 54); g.globalAlpha = u * 0.28; g.lineWidth = 36 * u; g.stroke(); g.globalAlpha = u * 0.85; g.lineWidth = 9 * u; g.stroke(); a = b; }
    }
    if (contient(o, 'eclairs')) for (let i = 0; i < o.n; i++) if (o.n > 1) arcElec(place(o, i, angleArmes), place(o, i + 1, angleArmes), i);
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function rubanEau(o, i) {
  const n = 16, L = 1.75, P = []; for (let j = 0; j <= n; j++) { const q = place(o, i, angleArmes - j / n * L / Math.abs(o.v)), z = 54 + Math.sin(temps * 7 - j * 0.75) * 13 * Math.min(1, j / 4); P.push([q.x, q.y - z, 1 - j / n]); }
  for (const [w, c, dy] of [[50, '#0a5f92', 0], [40, '#1fb3dd', 0], [20, '#7fe9fa', -5], [6, '#f2feff', -11]]) { g.strokeStyle = c; for (let j = 0; j < n; j++) { g.beginPath(); g.lineWidth = w * (0.15 + 0.85 * P[j][2]); g.moveTo(P[j][0], P[j][1] + dy * P[j][2]); g.lineTo(P[j + 1][0], P[j + 1][1] + dy * P[j][2]); g.stroke(); } }
  g.fillStyle = '#eafdff'; for (let j = 2; j < n; j += 3) { const [x, y, u] = P[j]; g.beginPath(); g.arc(x + Math.sin(temps * 5 + j) * 9, y - 22 * u, 5 * u + 1.5, 0, TAU); g.fill(); }
}
function arcElec(a, b, i) {
  const t = Math.floor(temps * 18), h = (n) => { const v = Math.sin(n * 127.1 + t * 311.7 + i * 74.7) * 43758.5453; return v - Math.floor(v) - 0.5; }, dx = b.x - a.x, dy = b.y - a.y, d = Math.max(1, Math.hypot(dx, dy)), n = Math.max(4, Math.round(d / 38));
  for (const [w, c, s, al2] of [[20, '#8a3dff', 1, 0.35], [8, '#ffd84a', 1, 0.75], [3.5, '#ffffff', 1, 1], [3, '#c79bff', 2, 0.9]]) { g.globalAlpha = al2; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(a.x, a.y - 54); for (let j = 1; j < n; j++) { const u = j / n, k = h(j * s + s) * 62 * Math.sin(u * Math.PI) ** 0.5; g.lineTo(a.x + dx * u - dy / d * k, a.y - 54 + dy * u + dx / d * k); } g.lineTo(b.x, b.y - 54); g.stroke(); }
}
