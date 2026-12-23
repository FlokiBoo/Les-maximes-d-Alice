// Les sept gardiens des manches 20 à 50, et les gardiens qui reviennent. Le Totem de papier est dans jeu.js, le Dragon et le Sylphe dans donjon.js.
// Chaque gardien a une attaque à lui, à apprendre : énigme, bonds, faisceaux qui tournent, tentacules, graines, murs d'eau, et la Grande Fumée mélange tout.

const fache = m => m.vie < m.vieMax / 2, versHeros = m => Math.atan2((heros.y - m.y) * PERSPECTIVE, heros.x - m.x);
let tentacules = [];

// ================= Zones à part =================
// faisceau : un rayon qui tourne autour du gardien. mur : une vague qui traverse la carte, avec un trou. enigme : un seul cercle est sûr.
const ZONES = {
  faisceau: {
    maj(z, dt) {
      if (z.proprio.mort || z.t > z.arme + z.d) { z.fini = true; return; } z.x = z.proprio.x; z.y = z.proprio.y; if (z.t < z.arme) return; if (!z.lance) { z.lance = true; Son.jouer('eclair'); Fx.secouer(12); }
      z.angle += z.vit * Math.min(1, (z.t - z.arme) * 2) * dt; const a = al(0.1, 1) * z.long; Fx.etincelles(z.x + Math.cos(z.angle) * a, z.y + Math.sin(z.angle) / PERSPECTIVE * a, 40, 1, z.c, 380);
      if (dansZone({ k: 'rect', x: z.x, y: z.y, angle: z.angle, long: z.long, large: z.large })) toucherHeros(z.degats, z.x, z.y, 260, z.qui);
    },
    dessin(z) {
      const pret = z.t >= z.arme, X = z.x + Math.cos(z.angle) * z.long, Y = z.y + Math.sin(z.angle) / PERSPECTIVE * z.long, h = pret ? 46 : 0, k = pret ? Math.min(1, (z.arme + z.d - z.t) * 4) * (0.9 + 0.1 * Math.sin(temps * 40)) : 1; g.lineCap = 'round';
      if (!pret) { g.globalAlpha = 0.3 + 0.25 * Math.sin(temps * 18); g.strokeStyle = '#ff2222'; g.lineWidth = z.large; g.beginPath(); g.moveTo(z.x, z.y); g.lineTo(X, Y); g.stroke(); // sens de rotation
        for (let i = 1; i < 6; i++) { const a = z.angle + Math.sign(z.vit) * i * 0.07; g.globalAlpha = 0.35 - i * 0.05; g.lineWidth = 7; g.beginPath(); g.moveTo(z.x, z.y); g.lineTo(z.x + Math.cos(a) * z.long, z.y + Math.sin(a) / PERSPECTIVE * z.long); g.stroke(); } g.globalAlpha = 1; return; }
      g.globalAlpha = 0.4; g.strokeStyle = '#ff2222'; g.lineWidth = z.large * k; g.beginPath(); g.moveTo(z.x, z.y); g.lineTo(X, Y); g.stroke(); g.globalCompositeOperation = 'lighter';
      for (const [l, a, c] of [[1.25, 0.28, z.c], [0.7, 0.7, z.c], [0.24, 1, '255,255,240']]) { g.globalAlpha = a; g.strokeStyle = `rgb(${c})`; g.lineWidth = z.large * l * k; g.beginPath(); g.moveTo(z.x, z.y - h); g.lineTo(X, Y - h * 0.4); g.stroke(); } Fx.lueur(g, z.x, z.y - h, 130, z.c, k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    },
  },
  mur: {
    maj(z, dt) {
      z.pos = -z.course + Math.max(0, z.t - z.arme) * z.v; if (z.pos > z.course) { z.fini = true; return; } if (z.t < z.arme) return; if (!z.lance) { z.lance = true; Son.jouer('gros'); Fx.secouer(14); }
      const c = Math.cos(z.angle), s = Math.sin(z.angle), dx = heros.x - z.x, dy = (heros.y - z.y) * PERSPECTIVE, a = dx * c + dy * s, b = -dx * s + dy * c;
      for (let i = 0; i < 2; i++) { const q = al(-z.demi, z.demi); if (Math.abs(q - z.trou) > z.ouvert) { const X = z.x + z.pos * c - q * s, Y = z.y + (z.pos * s + q * c) / PERSPECTIVE; if (z.fumee) Fx.fumee(X, Y, 1, '205,120,235', 50, 120); else Fx.etincelles(X, Y, 50, 2, '200,245,255', 420); } }
      if (Math.abs(a - z.pos) < z.epais && Math.abs(b - z.trou) > z.ouvert && Math.abs(b) < z.demi) toucherHeros(z.degats, z.x + z.pos * c - b * s - c * 200, z.y + (z.pos * s + b * c - s * 200) / PERSPECTIVE, 700, z.qui);
    },
    dessin(z) {
      const pret = z.t >= z.arme; g.save(); g.translate(z.x, z.y); g.scale(1, 1 / PERSPECTIVE); g.rotate(z.angle); const C = z.fumee ? ['#7a2ba8', '#c35be0', '#ffc9f4'] : ['#1467b8', '#37b6ea', '#f2fdff'];
      // Le couloir sûr, toujours visible
      g.globalAlpha = 0.24 + 0.1 * Math.sin(temps * 10); g.fillStyle = '#8dff5a'; const x0 = pret ? z.pos : -z.course; g.fillRect(x0, z.trou - z.ouvert, z.course - x0, z.ouvert * 2); g.globalAlpha = 0.9; g.strokeStyle = '#d9ffbf'; g.lineWidth = 5; g.setLineDash([34, 24]); g.lineDashOffset = -temps * 160; g.strokeRect(x0, z.trou - z.ouvert, z.course - x0, z.ouvert * 2); g.setLineDash([]);
      if (!pret) { g.globalAlpha = 0.45 + 0.25 * Math.sin(temps * 16); g.fillStyle = '#ff2222'; for (const [a, b] of [[-z.demi, z.trou - z.ouvert], [z.trou + z.ouvert, z.demi]]) g.fillRect(-z.course, a, 90, b - a); }
      else for (let q = -z.demi; q < z.demi; q += 62) { if (Math.abs(q + 31 - z.trou) < z.ouvert + 20) continue; const w = Math.sin(temps * 9 + q * 0.05) * 12; for (const [d, r, c] of [[-46, 62, C[0]], [-14, 50, C[1]], [18, 26, C[2]]]) { g.globalAlpha = 0.92; g.fillStyle = c; g.beginPath(); g.ellipse(z.pos + d + w, q + 31, r, 44, 0, 0, TAU); g.fill(); } }
      g.restore(); g.globalAlpha = 1;
    },
  },
  enigme: {
    maj(z) {
      if (z.proprio.mort) { z.fini = true; return; } if (z.t < z.d) { if (Math.random() < 0.3) { const c = z.cercles[z.bon]; Fx.braises(c.x, c.y, z.r * 0.7, 1, '90,240,255'); } return; } z.fini = true; Son.jouer('enorme'); Fx.secouer(26); Fx.flash(0.5, '90,240,255');
      for (const [i, c] of z.cercles.entries()) { if (i === z.bon) { Fx.onde(c.x, c.y, z.r * 1.3, '120,255,140', 0.6, 30); continue; } Fx.colonne(c.x, c.y, 90, 700, '255,170,60', 0.8); Fx.fissure(c.x, c.y, 200, '255,120,50'); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = al(260, 620); Fx.colonne(heros.x + Math.cos(a) * r, heros.y + Math.sin(a) * r * 0.6, 60, 480, '255,190,80', 0.7); }
      if (dist(heros, z.cercles[z.bon]) > z.r + 14) toucherHeros(z.degats, z.proprio.x, z.proprio.y, 500, z.qui); else Fx.texte('Bonne réponse !', heros.x, heros.y - 180, { r: 42, c: '#9dff5a', d: 1.2, vx: 0 });
    },
    dessin(z) {
      const k = borne(z.t / z.d, 0, 1); z.cercles.forEach((c, i) => {
        g.globalAlpha = 0.5; g.fillStyle = '#20407a'; g.beginPath(); g.ellipse(c.x, c.y, z.r, z.r / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalAlpha = 0.95; g.strokeStyle = k > 0.75 && Math.floor(temps * 12) % 2 ? '#ff5a4a' : '#ffe27a'; g.lineWidth = 7; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#7df6ff'; g.beginPath(); g.ellipse(c.x, c.y, z.r + 14, (z.r + 14) / PERSPECTIVE, 0, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); g.stroke();
        g.globalAlpha = 1; symbole(c.s, c.x, c.y - 4, 50);
      });
    },
  },
};
const SYMBOLES = 4;
function symbole(n, x, y, r) { // soleil, lune, goutte, triangle : reconnaissables sans la couleur
  g.save(); g.translate(x, y); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#2b1a0c'; g.fillStyle = ['#ffd23f', '#e6ecff', '#5fd4ff', '#ff8a5a'][n]; g.beginPath();
  if (n === 0) for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, q = i % 2 ? r * 0.62 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  if (n === 1) { g.arc(0, 0, r * 0.9, 0.6, TAU - 0.6); g.quadraticCurveTo(-r * 0.35, 0, Math.cos(0.6) * r * 0.9, Math.sin(0.6) * r * 0.9); }
  if (n === 2) { g.moveTo(0, -r); g.bezierCurveTo(r * 0.3, -r * 0.4, r * 0.75, 0, r * 0.75, r * 0.3); g.arc(0, r * 0.3, r * 0.75, 0, Math.PI); g.bezierCurveTo(-r * 0.75, 0, -r * 0.3, -r * 0.4, 0, -r); }
  if (n === 3) { g.moveTo(0, -r * 0.95); g.lineTo(r * 0.95, r * 0.7); g.lineTo(-r * 0.95, r * 0.7); }
  g.closePath(); g.stroke(); g.fill(); g.restore();
}
// Ce qui sort du sol quand une zone éclate
const POUSSES = {
  tentacule(z) { tentacules.push({ x: z.x, y: z.y, t: 0, m: Math.random() < 0.5, h: z.r * 2.5 }); Fx.etincelles(z.x, z.y, 30, 8, '170,90,255', 420); },
  ronce(z) { for (let a = 90; a < z.long; a += 95) Fx.racine(z.x + Math.cos(z.angle) * a, z.y + Math.sin(z.angle) / PERSPECTIVE * a, 78, 1); Son.jouer('gros'); Fx.secouer(7); },
  foudre(z) { const X = z.x + Math.cos(z.angle) * z.long, Y = z.y + Math.sin(z.angle) / PERSPECTIVE * z.long; for (let i = 0; i < 2; i++) Fx.foudre(z.x, z.y - 40, X, Y - 40); Son.jouer('eclair'); Fx.secouer(6); },
  lumiere(z) { rayons.push({ x: z.x, y: z.y, h: 60, angle: z.angle, t: 0, d: 0.3, long: z.long }); Son.jouer('eclair'); },
  graine(z) { if (monstres.length < 60) for (let i = 0; i < 2; i++) { const m = surgir(donjon.petits[i % donjon.petits.length], 0, { x: z.x + al(-30, 30), y: z.y + al(-20, 20) }); m.apparition = 0.3; } Fx.feuilles(z.x, z.y, 40, 14, 300); },
};
function majTentacules(dt) { for (const t of tentacules) t.t += dt; if (tentacules.length) tentacules = tentacules.filter(t => t.t < 0.95); }
function dessinerTentacule(t) { const im = img.x_tentacule, k = t.t < 0.14 ? t.t / 0.14 : t.t > 0.65 ? Math.max(0, 1 - (t.t - 0.65) / 0.3) : 1, h = t.h * (1 + 0.1 * Math.sin(t.t * 14)); ombre(t.x, t.y, 50 * k); sprite(im, t.x, t.y + 14, h * im.width / im.height, h, 0.5, t.m, Math.sin(t.t * 9) * 0.09, 1, Math.max(0.02, k)); }

// ================= Briques d'attaque =================
// attend = secondes avant que la zone n'apparaisse ; vise = elle se pose alors sur le chat
const COUPS = {
  rayons(m, n, o = {}) { const a = o.angle ?? versHeros(m); for (let i = 0; i < n; i++) zone({ k: 'rect', x: m.x, y: m.y, angle: a + (o.ouv ? (i - (n - 1) / 2) * o.ouv : i / n * TAU), long: 1100, large: 92, d: m.arme, degats: 14, proprio: m, pousse: 'lumiere', ...o.z }); },
  anneaux(m, n, pas, c, v = 470) { for (let i = 0; i < n; i++) zone({ k: 'anneau', attend: 0.01 + i * pas, x: m.x, y: m.y, r: 130, v, max: 1050, d: 9, degats: 15, c }); Son.jouer('enorme'); },
  poings(m, n, pas, r, z = {}) { for (let i = 0; i < n; i++) zone({ attend: i * pas, vise: true, x: heros.x, y: heros.y, r, d: 0.72, degats: 15, ...z }); },
  pluie(m, n, z, l = 520) { for (let i = 0; i < n; i++) { const p = { x: i ? heros.x + al(-l, l) : heros.x, y: i ? heros.y + al(-l, l) * 0.6 : heros.y, r: 20, vole: true, poly: m.poly }; garder(p); zone({ x: p.x, y: p.y, r: 98, d: 0.95 + i * 0.1, degats: 13, ...z }); } },
  faisceaux(m, n, c, d = 4) { const a = versHeros(m) + Math.PI / n, s = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < n; i++) zone({ k: 'faisceau', proprio: m, x: m.x, y: m.y, angle: a + i / n * TAU, vit: s * (n > 2 ? 0.62 : 0.8), long: 1150, large: 78, arme: 0.95, d, degats: 15, c }); m.occupe = d + 0.5; },
  murs(m, n, fumee) { let a = versHeros(m); for (let i = 0; i < n; i++) { zone({ k: 'mur', fumee, attend: i * 1.7, vise: true, angle: a, pos: -900, course: 900, v: 620, demi: 1000, epais: 52, trou: al(-1, 1) * 300, ouvert: 125, arme: 1.05, degats: 17, x: heros.x, y: heros.y }); a += Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1); } },
  appel(m) { meute(donjon.petits[0], 12); Son.jouer('boss'); },
};
const suite = (m, L) => { let a = L[m.n++ % L.length]; if (a === 'appel' && monstres.length > 30) a = L[0]; return a; };

// ================= Les gardiens =================
// armer : l'annonce (le gardien prend sa pose) ; attaquer : le coup part ; maj : ce qui dure (vrai tant qu'il est occupé)
const GARDIENS = {
  sphinx: {
    armer(m) {
      m.att = suite(m, ['enigme', 'rayons', 'pattes', 'enigme', 'sable', 'appel']); m.arme = m.armeMax = fache(m) ? 0.8 : 1;
      if (m.att === 'rayons') { const n = fache(m) ? 7 : 5, a = versHeros(m); COUPS.rayons(m, n, { angle: a }); COUPS.rayons(m, n, { angle: a + Math.PI / n, z: { attend: m.arme * 0.8 } }); }
      if (m.att === 'enigme') {
        const n = fache(m) ? 4 : 3, a = al(0, TAU), S = [0, 1, 2, 3].sort(() => Math.random() - 0.5), C = []; for (let i = 0; i < n; i++) { const b = a + i / n * TAU, p = { x: heros.x + Math.cos(b) * 330, y: heros.y + Math.sin(b) * 330 / PERSPECTIVE, r: 20, vole: true, poly: m.poly, s: S[i] }; garder(p); C.push(p); }
        const bon = Math.floor(Math.random() * n); m.enigme = S[bon]; m.zoneEnigme = zone({ k: 'enigme', proprio: m, x: m.x, y: m.y, cercles: C, bon, r: 105, d: 3.1, degats: 22 }); annoncer('Énigme !', 2.6, 'Cours dans le cercle qui porte ce symbole'); Son.jouer('boss');
      }
    },
    attaquer(m) { if (m.att === 'enigme') m.occupe = 2.1; if (m.att === 'pattes') COUPS.poings(m, fache(m) ? 5 : 3, 0.42, 150); if (m.att === 'sable') COUPS.anneaux(m, fache(m) ? 3 : 2, 0.7, '255,196,80'); if (m.att === 'appel') COUPS.appel(m); },
  },
  bigfoot: {
    armer(m) {
      m.att = suite(m, ['bonds', 'rochers', 'fracas', 'bonds', 'ruee', 'appel']); m.arme = m.armeMax = fache(m) ? 0.75 : 0.95; m.angle = versHeros(m);
      if (m.att === 'fracas') m.zone = zone({ k: 'cone', vent: true, x: m.x, y: m.y, angle: m.angle, ouv: fache(m) ? 2 : 1.6, r: 560, d: m.arme, degats: 18, proprio: m, force: 900 });
      if (m.att === 'ruee') m.zone = zone({ k: 'rect', x: m.x, y: m.y, angle: m.angle, long: 900, large: 220, d: m.arme, degats: 17, proprio: m });
    },
    attaquer(m) {
      if (m.att === 'bonds') m.bonds = fache(m) ? 4 : 3; if (m.att === 'appel') COUPS.appel(m);
      if (m.att === 'fracas') { Son.jouer('enorme'); Fx.secouer(24); Fx.fissure(m.x, m.y, 460, '255,190,80'); for (let i = 0; i < 5; i++) { const a = m.angle + (i - 2) * 0.32; Fx.cailloux(m.x + Math.cos(a) * 300, m.y + Math.sin(a) * 200, 10, 420); } }
      if (m.att === 'ruee') { m.kx = Math.cos(m.angle) * 5200; m.ky = Math.sin(m.angle) / PERSPECTIVE * 6500; Son.jouer('gros'); Fx.secouer(20); Fx.fumee(m.x, m.y, 18, '190,170,120', 70, 400); }
      if (m.att === 'rochers') for (const e of fache(m) ? [-0.45, 0, 0.45] : [0]) for (let i = 0; i < 7; i++) { const a = versHeros(m) + e, r = 190 + i * 135; zone({ attend: 0.01 + i * 0.11, x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) / PERSPECTIVE * r, r: 96, d: 0.75, degats: 14, tombe: '#8f8468' }); }
    },
    maj(m, dt) { // trois ou quatre grands bonds à la suite, chacun sur l'endroit où se tient le chat
      if (!m.bonds) return false; m.elan = 0.3;
      if (!m.cible) { m.cible = zone({ x: heros.x, y: heros.y, r: 185, d: fache(m) ? 0.78 : 0.95, degats: 17, qui: 'bigfoot:bonds' }); m.dir = heros.x > m.x ? 1 : -1; }
      const z = m.cible, reste = z.d - z.t; if (reste < 0.5 && !(m.saut > 0) && !z.fini && !z.parti) { z.parti = true; m.saut = m.sautD = Math.max(0.1, reste); m.sautV = [(z.x - m.x) / m.saut, (z.y - m.y) / m.saut]; Son.jouer('roulade'); Fx.fumee(m.x, m.y, 10, '205,190,140', 60, 300); }
      if (z.fini) { m.cible = null; m.bonds--; m.saut = 0; zone({ k: 'anneau', qui: 'bigfoot:onde', x: m.x, y: m.y, r: 150, v: 560, max: 520, d: 9, degats: 12, c: '255,210,120' }); Son.jouer('enorme'); Fx.secouer(24); }
      return true;
    },
  },
  ecrangoule: {
    armer(m) {
      m.att = suite(m, ['faisceaux', 'grille', 'orbes', 'grille', 'faisceaux', 'appel']); m.arme = m.armeMax = 0.7;
      if (m.att === 'grille') { const n = fache(m) ? 5 : 3, b = al(-0.3, 0.3); for (let i = 0; i < n; i++) for (const a of [0, Math.PI / 2]) zone({ k: 'rect', attend: i * 0.55, vise: true, x: heros.x, y: heros.y, angle: a + b * i, long: 1900, large: 88, d: 0.85, degats: 14, proprio: m, pousse: 'foudre' }); }
    },
    attaquer(m) {
      if (m.att === 'faisceaux') COUPS.faisceaux(m, fache(m) ? 3 : 2, '255,214,70'); if (m.att === 'grille') m.occupe = 1; if (m.att === 'appel') COUPS.appel(m);
      if (m.att === 'orbes') { Son.jouer('tir'); const t = versHeros(m) + al(-0.6, 0.6); for (let v = 0; v < (fache(m) ? 3 : 2); v++) for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + v * 0.16; if (Math.abs(Math.atan2(Math.sin(a - t), Math.cos(a - t))) < 0.36) continue; tirs.push({ k: 'orbe', qui: 'ecrangoule:orbes', x: m.x, y: m.y, z: 60, vx: Math.cos(a) * (300 + v * 75), vy: Math.sin(a) * (300 + v * 75) / PERSPECTIVE, reste: 3.4, r: 20, t: 0, degats: 12, feu: v === 1 }); } }
    },
  },
  kraken: {
    armer(m) {
      m.att = suite(m, ['rangs', 'cercle', 'encre', 'rangs', 'houle', 'appel']); m.arme = m.armeMax = 0.8;
      if (m.att === 'encre') COUPS.pluie(m, fache(m) ? 9 : 6, { toxique: true, r: 125 }, 460);
    },
    attaquer(m) {
      if (m.att === 'rangs') { const n = fache(m) ? 5 : 3, a = versHeros(m); for (let e = 0; e < n; e++) for (let i = 0; i < 8; i++) { const b = a + (e - (n - 1) / 2) * 0.42, r = 170 + i * 135; zone({ attend: 0.01 + i * 0.1, x: m.x + Math.cos(b) * r, y: m.y + Math.sin(b) / PERSPECTIVE * r, r: 82, d: 0.8, degats: 14, pousse: 'tentacule' }); } }
      if (m.att === 'cercle') { const n = 11, s = Math.floor(Math.random() * n), T = fache(m) ? 2 : 1; for (let t = 0; t < T; t++) for (let i = 0; i < n; i++) { const q = (i - s + t * 4 + n * 2) % n; if (q < 2) continue; const a = i / n * TAU; zone({ attend: t * 1.1, x: heros.x + Math.cos(a) * 255, y: heros.y + Math.sin(a) * 255 / PERSPECTIVE, r: 80, d: 0.8, degats: 13, pousse: 'tentacule' }); } zone({ attend: 0.45, x: heros.x, y: heros.y, r: 200, d: 0.95, degats: 17, pousse: 'tentacule' }); }
      if (m.att === 'houle') COUPS.anneaux(m, fache(m) ? 3 : 2, 0.6, '170,90,255'); if (m.att === 'appel') COUPS.appel(m);
    },
  },
  devoreuse: {
    armer(m) {
      m.att = suite(m, ['lianes', 'graines', 'spores', 'morsure', 'lianes', 'graines']); m.arme = m.armeMax = fache(m) ? 0.8 : 1; m.angle = versHeros(m);
      if (m.att === 'lianes') { const n = fache(m) ? 6 : 4; COUPS.rayons(m, n, { ouv: 0.42, z: { pousse: 'ronce', large: 84 } }); COUPS.rayons(m, n + 1, { ouv: 0.42, z: { pousse: 'ronce', large: 84, attend: m.arme * 0.85 } }); }
      if (m.att === 'morsure') m.zone = zone({ k: 'cone', vent: true, x: m.x, y: m.y, angle: m.angle, ouv: 1.3, r: 600, d: m.arme, degats: 21, proprio: m, force: 1100 });
      if (m.att === 'graines') COUPS.pluie(m, fache(m) ? 8 : 5, { tombe: '#9be04a', pousse: 'graine', r: 85, degats: 9 }, 430);
    },
    attaquer(m) {
      if (m.att === 'morsure') { m.kx = Math.cos(m.angle) * 1700; m.ky = Math.sin(m.angle) * 1300; Son.jouer('gros'); Fx.secouer(16); for (const a of [-0.35, 0, 0.35]) Fx.entaille(m.x + Math.cos(m.angle + a) * 300, m.y + Math.sin(m.angle + a) * 200, 60, 420, m.angle + a + Math.PI / 2, '190,255,90', 0.35); }
      if (m.att === 'spores') { const s = Math.random() < 0.5 ? 1 : -1, a0 = versHeros(m); for (const b of fache(m) ? [0, Math.PI] : [0]) for (let i = 0; i < 22; i++) { const a = a0 + b + s * i * 0.52, r = 150 + i * 32; zone({ attend: 0.01 + i * 0.09, x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) / PERSPECTIVE * r, r: 98, d: 0.8, degats: 13, c: '170,255,90' }); } }
    },
  },
  leviathan: {
    armer(m) { m.att = suite(m, ['murs', 'plongeon', 'jet', 'murs', 'houle', 'appel']); m.arme = m.armeMax = 0.75; m.angle = versHeros(m); if (m.att === 'jet') { m.arme = m.armeMax = 1; m.zone = zone({ k: 'cone', vent: true, x: m.x, y: m.y, angle: m.angle, ouv: fache(m) ? 1.25 : 0.95, r: 840, d: m.arme, degats: 17, proprio: m, force: 1500 }); } },
    attaquer(m) {
      if (m.att === 'murs') { COUPS.murs(m, fache(m) ? 3 : 2); m.occupe = 1.6; } if (m.att === 'plongeon') { m.sous = fache(m) ? 3 : 2; m.cible = null; Son.jouer('vague'); Fx.onde(m.x, m.y, 260, '150,225,255', 0.5, 40); Fx.etincelles(m.x, m.y, 60, 40, '200,245,255', 620); } if (m.att === 'houle') COUPS.anneaux(m, fache(m) ? 4 : 3, 0.6, '80,200,255'); if (m.att === 'appel') COUPS.appel(m);
      if (m.att === 'jet') { Son.jouer('lancer'); Fx.secouer(12); for (let i = 0; i < 60; i++) { const a = m.angle + al(-0.5, 0.5) * m.zone.ouv, v = al(700, 1700); Fx.vent(m.x + Math.cos(a) * 80, m.y - 60 + Math.sin(a) * 50, al(10, 90), Math.cos(a) * v, Math.sin(a) * v / PERSPECTIVE, false); } Fx.etincelles(m.x + Math.cos(m.angle) * 260, m.y + Math.sin(m.angle) * 170, 50, 50, '170,235,255', 900); }
    },
    maj(m, dt) { // sous l'eau : on ne voit qu'un remous, puis il jaillit sous le chat
      if (!m.sous) return false; m.apparition = Math.max(m.apparition, 0.05); m.kx = m.ky = 0;
      if (!m.cible) m.cible = zone({ x: heros.x, y: heros.y, r: 200, d: 1.35, degats: 19, qui: 'leviathan:plongeon' }); const z = m.cible; if (!z.fini && z.d - z.t > 0.55) { z.x += (heros.x - z.x) * dt * 4; z.y += (heros.y - z.y) * dt * 4; } m.x += (z.x - m.x) * Math.min(1, dt * 5); m.y += (z.y - m.y) * Math.min(1, dt * 5); if (Math.random() < 0.5) Fx.onde(m.x, m.y, al(80, 170), '170,235,255', 0.4, 12);
      if (z.fini) { m.cible = null; m.sous--; Fx.etincelles(m.x, m.y, 60, 50, '200,245,255', 820); Fx.colonne(m.x, m.y, 150, 700, '120,215,255', 0.6); Son.jouer('enorme'); if (!m.sous) { m.apparition = 0; m.elan = 0.8; m.repos = 1.6; } }
      return true;
    },
  },
  fumee: { // le dernier : il reprend les attaques des autres
    armer(m) {
      m.att = suite(m, ['faisceaux', 'mains', 'murs', 'pluie', 'croix', 'anneaux', 'appel']); m.arme = m.armeMax = fache(m) ? 0.65 : 0.85;
      if (m.att === 'croix') { const a = versHeros(m); for (let i = 0; i < (fache(m) ? 4 : 2); i++) COUPS.rayons(m, 6, { angle: a + i * Math.PI / 6, z: { attend: i * 0.75, d: 0.85 } }); }
      if (m.att === 'pluie') COUPS.pluie(m, fache(m) ? 18 : 12, { tombe: 'feu', c: '255,120,40' }, 560);
    },
    attaquer(m) { if (m.att === 'faisceaux') COUPS.faisceaux(m, fache(m) ? 4 : 3, '255,120,50', 3.6); if (m.att === 'mains') COUPS.poings(m, fache(m) ? 7 : 5, 0.36, 165, { c: '215,110,255' }); if (m.att === 'murs') { COUPS.murs(m, fache(m) ? 3 : 2, true); m.occupe = 2.4; } if (m.att === 'anneaux') COUPS.anneaux(m, fache(m) ? 4 : 3, 0.55, '225,110,255'); if (m.att === 'appel') COUPS.appel(m); },
  },
};
// Dessin : la pose d'attaque quand il s'élance, et le symbole de l'énigme au-dessus de la tête du Sphinx
const poseGardien = m => m.c.pose && (m.arme > 0 || m.elan > 0 || m.occupe > 0 || m.bonds) ? m.c.pose : m.image;
function dessinerBulle(m) {
  if (!m.zoneEnigme || m.zoneEnigme.fini) return; const y = m.y - m.h - 78 + 6 * Math.sin(temps * 4); g.fillStyle = '#fff6dc'; g.strokeStyle = '#2b1a0c'; g.lineWidth = 6; g.beginPath(); g.moveTo(m.x - 16, y + 54); g.lineTo(m.x, y + 86); g.lineTo(m.x + 16, y + 54); g.stroke(); g.fill(); g.beginPath(); g.arc(m.x, y, 62, 0, TAU); g.stroke(); g.fill(); symbole(m.enigme, m.x, y, 42);
}

function rappelEnigme(L, B, u) { // le symbole aussi au milieu de l'écran : le Sphinx peut être caché en haut
  const m = monstres.find(q => q.zoneEnigme && !q.zoneEnigme.fini && !q.mort); if (!m) return; const y = B * 0.27 + 108 * u; g.fillStyle = '#fff6dc'; g.strokeStyle = '#2b1a0c'; g.lineWidth = 5 * u; g.beginPath(); g.arc(L / 2, y, 44 * u, 0, TAU); g.stroke(); g.fill(); g.save(); g.translate(L / 2, y); g.scale(u, u); symbole(m.enigme, 0, 0, 30); g.restore();
}

// ================= Les anciens gardiens reviennent =================
// À partir de RETOURS.manche, n'importe quand dans une manche sans gardien. Un seul à la fois ; la manche attend qu'il soit vaincu.
let retours = [], dernierRetour = null;
function prevoirRetours() {
  retours = []; if (gardien || vague < RETOURS.manche) return; let n = Math.random() < RETOURS.chance(vague) ? 1 : 0; if (n && vague >= RETOURS.deux && Math.random() < 0.5) n = 2;
  for (let i = 0; i < n; i++) retours.push(Math.random() * 0.9); retours.sort(); // part de la manche déjà sortie
}
function majRetours() {
  if (!retours.length || !combat || 1 - resteVague / totalVague < retours[0] || monstres.some(m => m.c.boss)) return; retours.shift();
  const L = ARENES.slice(0, Math.min(ARENES.length, Math.floor((vague - 1) / VAGUES.gardien))).map(a => a.boss).filter(b => b !== dernierRetour), t = L[Math.floor(Math.random() * L.length)]; dernierRetour = t;
  const m = surgir(t); m.revenant = true; m.vie = m.vieMax *= RETOURS.vie; m.h *= RETOURS.taille; m.r *= RETOURS.taille; Son.danger(true); annoncer(m.c.nom, 2.2, 'Il est de retour !');
}
function revenantVaincu(m) { // il ne finit pas la manche : une grosse récompense, et la horde continue
  for (const z of zones) if (z.proprio === m || (z.qui || '').split(':')[0] === m.type) z.fini = true; tirs = tirs.filter(t => (t.qui || '').split(':')[0] !== m.type); if (m.type === 'sylphe') trombe = null; if (m.type === 'dragon') souffles = [];
  Son.danger(false); Son.jouer('victoire'); Fx.flash(0.5); Fx.secouer(24); Fx.colonne(m.x, m.y, 150, 800, '255,230,130', 1); Fx.boule(m.x, m.y, 100, 460, '255,190,40', 0.5); lacher(m.x, m.y, 1, 'soin'); annoncer(`${m.c.nom} vaincu`, 1.8);
}
