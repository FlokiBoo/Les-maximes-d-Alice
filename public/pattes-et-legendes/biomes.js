// Les biomes : chaque carte a son décor, ses monstres et une particularité qui change la façon de jouer.
// Se charge juste avant salves.js. Tout ce qui se règle est dans BIOMES et dans les fiches de monstres ci-dessous ; le reste complète les fonctions de jeu.js et donjon.js sans les modifier.

// ================= Réglages =================
// arene = place dans ARENES ; carte = grand dessin, chargé seulement une carte à l'avance ; sol = couleur montrée si le dessin tarde
// decor = objets plantés : v = se balance au vent
const BIOMES = {
  ciel: {
    arene: 2, carte: 'b3', sol: '#ddd8cc', particularite: 'rafales',
    salle: { taille: { l: 5000, h: 2812 }, cadre: true, centre: [2535, 1300], sol: ovale(2535, 1305, 1585, 955), feux: [], eaux: [[545, 2060, 150], [1550, 2330, 150], [3440, 2380, 150], [4540, 1780, 150]], murs: [] },
    fiche: { nom: 'Les Îles du vent', fond: 'fond1', ambiance: [252, 252, 255], halo: '255,250,235', brume: '150,205,255', porte: '120,215,255', poussiere: ['255,255,255', '255,205,230'], sombre: '#1c4a86',
      petits: ['cerfvolant', 'sachet', 'parapluie', 'ballon'], grands: ['drone', 'ventilo', 'grappe'],
      decor: [['p_moulin', 1650, 900], ['p_moulin', 3420, 1760], ['p_arbre_ciel', 3330, 860], ['p_arbre_ciel', 1700, 1800], ['p_cristal_ciel', 1250, 1330], ['p_cristal_ciel', 3830, 1300]] },
  },
  desert: {
    arene: 3, carte: 'b4', sol: '#ffc95e', particularite: 'sables',
    salle: { taille: { l: 4400, h: 2475 }, cadre: true, centre: [2200, 1250], feux: [], eaux: [], murs: [],
      sol: [[620, 850], [950, 700], [1180, 620], [1650, 590], [1660, 530], [2740, 530], [2750, 590], [3220, 620], [3450, 700], [3780, 850], [3880, 1610], [3740, 1720], [3720, 1930], [3420, 1980], [3180, 2040], [3040, 1990], [1360, 1990], [1220, 2040], [980, 1980], [680, 1930], [660, 1720], [510, 1610]] },
    fiche: { nom: 'L\'Oasis des pyramides', fond: 'fond2', ambiance: [255, 252, 244], halo: '255,244,214', brume: '255,200,90', porte: '70,225,225', poussiere: ['255,236,170', '255,255,240'], sombre: '#7a4310',
      petits: ['canopot', 'tong', 'gourde', 'cactus'], grands: ['momie', 'tourbillon', 'araignee'],
      decor: [['p_obelisque', 1250, 930], ['p_obelisque', 3150, 930], ['p_chat_sable', 1330, 1690], ['p_chat_sable', 3070, 1690], ['p_palmier', 820, 1290], ['p_palmier', 3590, 1290]] },
  },
};
// h = hauteur, r = rayon de l'obstacle, v = force du balancement
const DECORS_BIOMES = { p_moulin: { h: 270, r: 20, moulin: true }, p_arbre_ciel: { h: 330, r: 34, v: 0.05 }, p_cristal_ciel: { h: 190, r: 52, flotte: true }, p_palmier: { h: 370, r: 30, v: 0.06 }, p_obelisque: { h: 330, r: 48 }, p_chat_sable: { h: 230, r: 52 } };
// Rafales : le vent prévient, puis pousse tout le monde. pousse = pixels par seconde ; le chat garde l'avantage en courant dans le bon sens. Jamais pendant un gardien.
const RAFALES = { premiere: 6, pause: [9, 13], annonce: 1.6, duree: 3.6, heros: 165, petit: 190, grand: 60, butin: 130 };
// Sables mouvants : ils se déplacent ; heros, petit, grand = part de la vitesse gardée dedans (la roulade et ce qui vole passent sans ralentir). Jamais pendant un gardien.
const SABLES = { nombre: 5, r: [150, 195], vie: [13, 19], annonce: 1.3, heros: 0.55, petit: 0.3, grand: 0.45, aspire: 45 };

// Mêmes forces que les monstres qu'ils remplacent. bande = lanière qui ralentit au lieu de foudroyer.
Object.assign(MONSTRES, {
  cerfvolant: { img: ['t_cerfvolant'], h: 118, r: 28, vie: 12, vitesse: 225, degats: 5, portee: 300, arme: 0.55, repos: 1.2, vole: 58, poids: 1.8, or: 1, petit: true, fonce: 340 },
  sachet: { img: ['t_sachet'], h: 100, r: 28, vie: 9, vitesse: 280, degats: 5, zone: 82, portee: 95, arme: 0.45, repos: 0.9, vole: 40, poids: 2, or: 1, petit: true },
  parapluie: { img: ['t_parapluie'], h: 116, r: 29, vie: 16, vitesse: 190, degats: 6, zone: 118, portee: 260, arme: 0.6, repos: 1.4, poids: 1.4, or: 1, petit: true, saute: true },
  drone: { img: ['m_drone'], h: 128, r: 46, vie: 80, vitesse: 180, degats: 9, portee: 520, arme: 0.75, repos: 1.6, vole: 74, poids: 0.9, or: 3, animal: true, ligne: 700 },
  ventilo: { img: ['m_ventilo'], h: 186, r: 46, vie: 95, vitesse: 150, degats: 9, portee: 320, arme: 0.75, repos: 1.5, poids: 0.7, or: 3, animal: true, jet: 430 },
  grappe: { img: ['m_grappe'], h: 196, r: 46, vie: 72, vitesse: 165, degats: 8, zone: 150, portee: 140, arme: 0.65, repos: 1.2, vole: 34, poids: 1.1, or: 3, animal: true, division: 'ballon' },
  canopot: { img: ['t_canopot'], h: 112, r: 29, vie: 22, vitesse: 185, degats: 7, portee: 300, arme: 0.6, repos: 1.4, poids: 1, or: 2, petit: true, fonce: 330 },
  tong: { img: ['t_tong'], h: 110, r: 27, vie: 15, vitesse: 235, degats: 6, zone: 112, portee: 260, arme: 0.55, repos: 1.3, poids: 1.5, or: 1, petit: true, saute: true },
  gourde: { img: ['t_gourde'], h: 112, r: 28, vie: 14, vitesse: 205, degats: 5, portee: 430, arme: 0.6, repos: 1.8, poids: 1.4, or: 1, petit: true, tireur: true, salve: 1 },
  cactus: { img: ['t_cactus'], h: 116, r: 30, vie: 20, vitesse: 175, degats: 6, zone: 95, portee: 100, arme: 0.6, repos: 1.2, poids: 1.1, or: 1, petit: true, eclatement: 7 },
  momie: { img: ['m_momie'], h: 196, r: 52, vie: 150, vitesse: 150, degats: 11, portee: 480, arme: 0.8, repos: 1.6, poids: 0.5, or: 4, animal: true, bande: 620, ralentit: 1.2 },
  tourbillon: { img: ['m_tourbillon'], h: 190, r: 52, vie: 125, vitesse: 200, degats: 12, portee: 460, arme: 0.8, repos: 1.5, vole: 6, poids: 0.6, or: 4, animal: true, fonce: 560, large: 120 },
});
Object.assign(NOMS, { cerfvolant: 'Cerf-volant', sachet: 'Sachet volant', parapluie: 'Parapluie', drone: 'Drone', ventilo: 'Ventilateur', grappe: 'Grappe de ballons', canopot: 'Canopot', tong: 'Tongalong', gourde: 'Gourde', cactus: 'Cactus à fourchettes', momie: 'Momiplast', tourbillon: 'Tourbilloplast' });

// ================= Mise en place =================
for (const [nom, B] of Object.entries(BIOMES)) {
  SALLES[B.carte] = B.salle; Object.assign(ARENES[B.arene], B.fiche, { id: B.carte, biome: nom });
  for (const k of [...B.fiche.petits, ...B.fiche.grands]) for (const i of MONSTRES[k].img) if (!AUTRES_IMAGES.includes(i)) AUTRES_IMAGES.push(i);
}
AUTRES_IMAGES.push(...Object.keys(DECORS_BIOMES));

const Biomes = (() => {
  // ---- Cartes chargées une à l'avance : les garder toutes ouvertes remplirait la mémoire d'un téléphone
  const enRoute = {}, biomeDe = n => BIOMES[ARENES[n % ARENES.length].biome];
  function attendreCarte(B) {
    if (!B || enRoute[B.carte]) return; const i = enRoute[B.carte] = new Image(); i.src = `img/${B.carte}.webp`;
    i.decode().then(() => { if (enRoute[B.carte] === i) img[B.carte] = i; }).catch(() => { if (enRoute[B.carte] === i) delete enRoute[B.carte]; });
  }
  function preparerCartes(n) {
    const ici = biomeDe(n), apres = biomeDe(n + 1);
    for (const k in enRoute) if (![ici, apres].some(B => B && B.carte === k)) { delete enRoute[k]; delete img[k]; }
    attendreCarte(ici); attendreCarte(apres);
    if (ici && !img[ici.carte]) { const c = document.createElement('canvas'); c.width = c.height = 8; const q = c.getContext('2d'); q.fillStyle = ici.sol; q.fillRect(0, 0, 8, 8); img[ici.carte] = c; }
  }

  // ---- Particularités
  let vent = null, sables = [], dits = new Set(), force = 0, tVent = 0; // force : 0 à 1, sert aussi aux pétales et aux moulins
  const calme = () => !combat || gardien || monstres.some(m => m.c.boss), ici = () => BIOMES[donjon.biome];
  const dire = (k, ...a) => { if (!dits.has(k)) { dits.add(k); annoncer(...a); } };
  function vider() { vent = null; sables = []; force = 0; tVent = RAFALES.premiere; }

  function majRafales(dt) {
    if (vent) {
      vent.t += dt; const souffle = vent.t > RAFALES.annonce;
      if (souffle && !vent.lance) { vent.lance = true; Son.jouer('lancer'); Fx.secouer(5); }
      if (vent.t > RAFALES.annonce + RAFALES.duree || calme()) { vent = null; tVent = al(...RAFALES.pause); }
    } else if (!calme() && (tVent -= dt) <= 0) { // surtout de côté, là où l'écran d'un ordinateur laisse voir venir
      const a = (Math.random() < 0.5 ? 0 : Math.PI) + al(-0.35, 0.35); vent = { t: 0, a, ux: Math.cos(a), uy: Math.sin(a) }; Son.jouer('vague'); dire('rafales', 'Rafale !', 2.4, 'Cours dans le sens du vent, il te porte');
    }
    const plein = vent && vent.lance ? borne((RAFALES.annonce + RAFALES.duree - vent.t) * 2, 0, 1) : 0; force += (plein - force) * Math.min(1, dt * 5);
    if (!plein) return; const px = vent.ux * force * dt, py = vent.uy * force * dt;
    if (!heros.mort && heros.roule <= 0) { heros.x += px * RAFALES.heros; heros.y += py * RAFALES.heros; garder(heros); }
    for (const m of monstres) if (m.apparition <= 0 && !(m.saut > 0) && !(m.arme > 0)) { const v = m.c.petit ? RAFALES.petit : m.c.elite ? 0 : RAFALES.grand; m.x += px * v; m.y += py * v; garder(m); }
    for (const b of butins) if (b.k === 'gland') { b.x += px * RAFALES.butin; b.y += py * RAFALES.butin; garder(b); }
    if (Math.random() < dt * 34) Fx.vent(cam.x + al(-0.6, 0.6) * vueL, cam.y + al(-0.5, 0.5) * vueH, al(20, 120), vent.ux * 1500, vent.uy * 1100, Math.random() < 0.06, 0.4);
  }

  function majSables(dt) {
    if (calme()) { for (const s of sables) s.d = Math.min(s.d, s.t + 0.5); } else if (sables.length < SABLES.nombre) {
      let p = null; for (let k = 0; k < 12 && !p; k++) { const q = placeLibre(plan[0], 330); if (dist(q, heros) < 1300 && !sables.some(s => dist(s, q) < 430)) p = q; }
      if (p) { sables.push({ x: p.x, y: p.y, r: al(...SABLES.r), t: 0, d: al(...SABLES.vie) }); dire('sables', 'Sables mouvants !', 2.6, 'Ils ralentissent aussi les monstres : attire-les dedans'); }
    }
    for (const s of sables) s.t += dt; sables = sables.filter(s => s.t < s.d);
  }
  const actif = s => s.t > SABLES.annonce && s.t < s.d - 0.4, dansSable = o => sables.find(s => actif(s) && dist(s, o) < s.r);
  // Le sable retient une part du pas qui vient d'être fait
  function freiner(o, x, y, part) { const s = dansSable(o); if (!s) return null; o.x = x + (o.x - x) * part; o.y = y + (o.y - y) * part; return s; }

  // ---- Dessins au sol
  const ombreNuage = document.createElement('canvas'); ombreNuage.width = 256; ombreNuage.height = 128;
  { const q = ombreNuage.getContext('2d'); for (const [x, y, r] of [[70, 74, 50], [118, 56, 54], [170, 66, 56], [206, 82, 38], [130, 86, 40]]) { const d = q.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(20,70,110,.55)'); d.addColorStop(1, 'rgba(20,70,110,0)'); q.fillStyle = d; q.fillRect(x - r, y - r, r * 2, r * 2); } }
  const voit = (x, y, l, h) => Math.abs(x - cam.x) < vueL / 2 + l && Math.abs(y - cam.y) < vueH / 2 + h;
  function sol(q) {
    const B = ici(); if (!B) return;
    if (B.particularite === 'rafales') {
      for (let i = 0; i < 4; i++) { const l = CARTE.l + 1600, X = (i * 1730 + temps * 46) % l - 800, Y = 420 + (i * 870) % (CARTE.h - 700); if (voit(X, Y, 760, 380)) { q.globalAlpha = 0.34; q.drawImage(ombreNuage, X - 760, Y - 380, 1520, 760); } } q.globalAlpha = 1;
      if (vent) fleches(q);
    } else { reflets(q); for (const s of sables) dessinerSable(q, s); }
  }
  function fleches(q) { // de grands chevrons glissent dans le sens du vent pendant l'annonce, puis s'effacent
    const k = vent.lance ? Math.max(0, 1 - (vent.t - RAFALES.annonce) * 1.2) : Math.min(1, vent.t * 4); if (k <= 0) return; const pas = 210, u = temps * 260 % pas; q.save(); q.translate(heros.x, heros.y); q.scale(1, 1 / PERSPECTIVE); q.rotate(vent.a); q.lineCap = q.lineJoin = 'round';
    for (let r = -1; r <= 1; r++) for (let i = -2; i <= 2; i++) { const x = i * pas + u - pas / 2 + (r ? 60 : 0), y = r * 200, a = k * borne(1.25 - Math.abs(x) / 480, 0, 1); if (a <= 0) continue; q.beginPath(); q.moveTo(x - 30, y - 44); q.lineTo(x + 22, y); q.lineTo(x - 30, y + 44); q.globalAlpha = a * 0.9; q.strokeStyle = '#1560a8'; q.lineWidth = 26; q.stroke(); q.globalAlpha = a; q.strokeStyle = '#fff'; q.lineWidth = 13; q.stroke(); }
    q.restore(); q.globalAlpha = 1;
  }
  function dessinerSable(q, s) { // un entonnoir : anneaux de plus en plus foncés et spirales claires qui tournent
    if (!voit(s.x, s.y, s.r + 20, s.r + 20)) return; const a = Math.min(1, s.t / SABLES.annonce, (s.d - s.t) * 2), pret = s.t > SABLES.annonce, r = s.r * (0.6 + 0.4 * a);
    q.save(); q.translate(s.x, s.y); q.scale(1, 1 / PERSPECTIVE); for (const [k, c] of [[1, '#e39a35'], [0.76, '#cd8027'], [0.5, '#ad651c'], [0.26, '#834811']]) { q.globalAlpha = a * 0.85; q.fillStyle = c; q.beginPath(); q.arc(0, 0, r * k, 0, TAU); q.fill(); }
    q.lineCap = 'round'; q.strokeStyle = '#ffe3a0'; for (let i = 0; i < 6; i++) { const u = (temps * 0.35 + i / 6) % 1, R = r * (1 - u * 0.82), b = temps * 1.6 + i * 2.1 + u * 3; q.globalAlpha = a * 0.75 * Math.sin(u * Math.PI); q.lineWidth = 7 * (1 - u * 0.5); q.beginPath(); q.arc(0, 0, R, b, b + 1.5); q.stroke(); }
    q.globalAlpha = a * (pret ? 0.95 : 0.55 + 0.4 * Math.sin(temps * 16)); q.strokeStyle = pret ? '#8a4d14' : '#fff3c4'; q.lineWidth = 6; q.setLineDash(pret ? [] : [26, 18]); q.beginPath(); q.arc(0, 0, r, 0, TAU); q.stroke(); q.restore(); q.globalAlpha = 1;
  }
  function reflets(q) { // l'eau de l'oasis scintille
    q.strokeStyle = '#eaffff'; q.lineCap = 'round'; q.lineWidth = 5; for (let i = 0; i < 26; i++) { const X = 420 + (i * 1373) % 3560, Y = 2130 + (i * 97) % 300, k = Math.sin(temps * 1.5 + i * 1.9); if (k <= 0 || !voit(X, Y, 80, 30)) continue; const l = 26 + (i * 13) % 34; q.globalAlpha = k * 0.6; q.beginPath(); q.moveTo(X - l + k * 14, Y); q.quadraticCurveTo(X + k * 14, Y - 9, X + l + k * 14, Y); q.stroke(); } q.globalAlpha = 1;
  }

  // ---- Dans l'air : pétales du ciel, grains de sable du désert
  const airs = Array.from({ length: 34 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: al(0.5, 1.2), p: al(0, TAU), r: al(6, 11), i })); let glisse = 0, sens = 1;
  function avancerAir(dt) { if (vent) sens = vent.ux < 0 ? -1 : 1; glisse += dt * sens * (0.035 + force * 0.75); }
  function dessus(q) {
    const B = ici(); if (!B || etat === 'titre') return; const ciel = B.particularite === 'rafales', gx = cam.x - vueL / 2, gy = cam.y - vueH / 2, n = vueL < 900 ? 18 : airs.length;
    for (let i = 0; i < n; i++) {
      const p = airs[i], X = gx + (((p.x + glisse * p.v - cam.x / 2600) % 1 + 1) % 1) * vueL, Y = gy + (((p.y + temps * 0.03 * p.v * (ciel ? 1 : 0.2) - cam.y / 1700) % 1 + 1) % 1) * vueH + Math.sin(temps * 1.6 + p.p) * 16; q.globalAlpha = ciel ? 0.9 : 0.6;
      if (ciel) { const k = Math.cos(temps * 2.6 * p.v + p.p); q.fillStyle = ['#ffb3d4', '#ffd7e8', '#ff96c2'][i % 3]; q.beginPath(); q.ellipse(X, Y, p.r, Math.max(1.5, p.r * 0.6 * Math.abs(k)), temps * p.v + p.p, 0, TAU); q.fill(); } else { q.fillStyle = i % 2 ? '#fff0c2' : '#ffd987'; q.fillRect(X, Y, p.r * 1.6, 2.5); }
    } q.globalAlpha = 1;
  }
  // Petites tornades de sable, pales qui soufflent : ce que certains monstres laissent derrière eux
  function trainees(dt) { for (const m of monstres) if (m.type === 'tourbillon' && m.apparition <= 0 && Math.random() < dt * 9) Fx.fumee(m.x, m.y, 1, '225,178,95', 30, 60); }

  // ---- Objets du décor qui bougent
  const angleMoulin = () => temps * 1.4 + glisse * 26;
  function objet(d) { // vrai si l'objet est dessiné ici
    const D = DECORS_BIOMES[d.img]; if (!D || !(D.moulin || D.v || D.flotte)) return false; const im = img[d.img], e = d.h / im.height, w = im.width * e, cache = heros.y < d.y && d.y - heros.y < d.h * 0.85 && Math.abs(heros.x - d.x) < w * 0.45;
    ombre(d.x, d.y - 4, D.moulin ? 34 : w * 0.36, 0.3); g.globalAlpha = cache ? 0.5 : 1; g.save(); g.translate(d.x, d.y + 8);
    if (D.moulin) { const cx = MOULIN.x * e, cy = MOULIN.y * e, R = MOULIN.r * e, [px, pl] = MOULIN.mat; g.drawImage(im, px, 300, pl, 160, -pl * e / 2, -d.h + cy, pl * e, d.h - cy); g.translate(0, -d.h + cy); g.rotate(angleMoulin()); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.drawImage(im, 0, 0, im.width, MOULIN.bas, -cx, -cy, w, MOULIN.bas * e); }
    else if (D.flotte) g.drawImage(im, -w / 2, -d.h - 14 + Math.sin(temps * 1.6 + d.ph) * 9, w, d.h);
    else { g.transform(1, 0, Math.sin(temps * 1.5 + d.ph) * D.v * 0.6 - sens * force * D.v * 3, 1, 0, 0); g.drawImage(im, -w / 2, -d.h, w, d.h); }
    g.restore(); g.globalAlpha = 1; return true;
  }
  const MOULIN = { x: 129, y: 143, r: 134, bas: 262, mat: [97, 50] }; // relevés sur le dessin : moyeu, rayon des pales, mât

  function maj(dt) { const B = ici(); if (!B) return; if (B.particularite === 'rafales') majRafales(dt); else majSables(dt); avancerAir(dt); trainees(dt); }
  function recommencer() { dits = new Set(); }
  return { preparerCartes, vider, maj, sol, dessus, objet, freiner, recommencer, carteLue: n => { const B = biomeDe(n); return !B || img[B.carte] instanceof Image; }, get vent() { return vent; }, set vent(v) { vent = v; }, get sables() { return sables; } };
})();

// ================= Branchements =================
{
  const batir0 = batir; batir = function (n) { if (n === 0) Biomes.recommencer(); Biomes.preparerCartes(n); Biomes.vider(); batir0(n); for (const d of decor) if (DECORS_BIOMES[d.img]) { d.h = DECORS_BIOMES[d.img].h; d.r = DECORS_BIOMES[d.img].r; } };
  const dangers0 = majDangers; majDangers = function (dt) { dangers0(dt); Biomes.maj(dt); };
  const heros0 = majHeros; majHeros = function (dt) { const x = heros.x, y = heros.y; heros0(dt); if (heros.roule <= 0 && heros.z < 20 && !heros.mort && Biomes.freiner(heros, x, y, SABLES.heros) && Math.random() < dt * 14 && (heros.x !== x || heros.y !== y)) Fx.fumee(heros.x, heros.y, 1, '225,170,85', 20, 60); };
  const monstres0 = majMonstres; majMonstres = function (dt) {
    if (!Biomes.sables.length) return monstres0(dt); const L = monstres.map(m => [m, m.x, m.y]); monstres0(dt);
    for (const [m, x, y] of L) if (!m.mort && !m.c.vole && !m.c.boss && !(m.saut > 0)) { const s = Biomes.freiner(m, x, y, m.c.petit ? SABLES.petit : SABLES.grand); if (s) { const d = Math.max(30, H(s.x - m.x, s.y - m.y)); m.x += (s.x - m.x) / d * SABLES.aspire * dt; m.y += (s.y - m.y) / d * SABLES.aspire * dt; } }
  };
  const decor0 = dessinerDecor; dessinerDecor = function (d) { if (!Biomes.objet(d)) decor0(d); };
  const sol0 = Fx.sol; Fx.sol = q => { Biomes.sol(q); sol0(q); }; const dessus0 = Fx.dessus; Fx.dessus = q => { dessus0(q); Biomes.dessus(q); };
  // Momiplast lance une lanière de scotch : elle blesse et colle un instant
  const armer0 = armer; armer = function (m, d) {
    if (!m.c.bande) return armer0(m, d); acteur = m; m.arme = m.armeMax = m.c.arme; m.suivre = false; m.angle = versHeros(m);
    m.zone = zone({ k: 'rect', x: m.x, y: m.y, angle: m.angle, long: m.c.bande, large: 78, d: m.arme, degats: m.c.degats, proprio: m, pousse: 'bande', ralentit: m.c.ralentit });
  };
  POUSSES.bande = z => { const X = z.x + Math.cos(z.angle) * z.long, Y = z.y + Math.sin(z.angle) / PERSPECTIVE * z.long; if (dansZone(z) && heros.roule <= 0 && heros.invul <= 0) heros.froid = z.ralentit; bandes.push({ x: z.x, y: z.y, X, Y, d: temps }); Son.jouer('lancer'); };
  let bandes = []; const zones0 = dessinerZones; dessinerZones = function () {
    zones0(); for (const b of bandes) { const t = temps - b.d, k = Math.min(1, t / 0.09), a = 1 - Math.max(0, t - 0.2) / 0.2; if (a <= 0) continue; g.globalAlpha = a; g.lineCap = 'round'; for (const [l, c] of [[34, '#6b4a12'], [26, '#ffd76a'], [8, '#fff4c8']]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(b.x, b.y - 60); g.quadraticCurveTo((b.x + b.X) / 2, (b.y + b.Y) / 2 - 90 + 60 * k, b.x + (b.X - b.x) * k, b.y - 30 + (b.Y - b.y) * k); g.stroke(); } } g.globalAlpha = 1; bandes = bandes.filter(b => temps - b.d < 0.4 && temps >= b.d);
  };
}
