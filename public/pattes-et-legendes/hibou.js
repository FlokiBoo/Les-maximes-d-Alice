// Le Hibou, personnage à part : plumes en éventail, vol à la place de la roulade, tempête de plumes.
// Ses réglages sont dans donnees.js (DEPARTS.hibou, ARMES.plumes) et speciales.js (ULTIMES.hibou). À charger après danger.js.
const Hibou = (() => {
  const FACE = { h_idle: 'hb_idle', r1: 'hb1', r2: 'hb2', r3: 'hb3', r4: 'hb4', r5: 'hb5', r6: 'hb6', a_cri: 'hb_cri', a_sol: 'hb_sol' };
  const DOS_HIBOU = { h_idle: 'hd_idle', r1: 'hd1', r2: 'hd2', r3: 'hd3', r4: 'hd1', r5: 'hd2', r6: 'hd3', a_cri: 'hb_cri', a_sol: 'hb_sol' };
  const enVol = h => h.pose === 'h_roll' || h.pose === 'a_saut';
  const pose = h => (enVol(h) ? (Math.floor(temps * 9) % 2 ? 'hb_vol1' : 'hb_vol2') : h.dos ? DOS_HIBOU[h.pose] || 'hd_tir' : FACE[h.pose] || 'hb_tir'); // toute autre pose est un geste d'attaque
  // Appelée à chaque image du vol : monte, plane, redescend
  function voler(E) {
    const h = heros, k = borne(1 - h.roule / E.duree, 0, 1); h.vz = 0; h.z = k < 1 ? Math.sin(k * Math.PI) ** 0.7 * E.haut : 0; if (Math.random() < 0.35) semer(h.x, h.y, h.z + 40);
    if (k >= 1) { h.geste = 'a_sol'; h.tGeste = 0.13; Fx.fumee(h.x, h.y, 8, '220,225,240', 40, 180); Fx.onde(h.x, h.y, 90, '170,205,255', 0.28, 12); }
  }
  // Petites plumes qui tombent derrière lui
  let duvet = [];
  function semer(x, y, z) { if (duvet.length < 24) duvet.push({ x: x + al(-40, 40), y, z, t: 0, a: al(0, TAU), v: al(-40, 40) }); }
  function majDuvet(dt) { for (const p of duvet) { p.t += dt; p.z = Math.max(0, p.z - 90 * dt); p.x += (p.v + Math.sin(p.t * 6 + p.a) * 60) * dt; } duvet = duvet.filter(p => p.t < 0.9); }
  function dessinerPlume(x, y, w, a, alpha = 1) { const im = img.hb_plume, h = w * im.height / im.width; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = alpha; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); g.globalAlpha = 1; }
  function dessinerDuvet() { for (const p of duvet) dessinerPlume(p.x, p.y - p.z, 44, Math.sin(p.t * 6 + p.a) * 0.9, Math.min(1, (0.9 - p.t) * 3)); }

  // Arme : un éventail à courte portée
  const PORTEE = 0.44; // secondes de vol d'une plume, à 1650 pixels par seconde
  function lancer(l, p) {
    const h = heros, A = ARMES.plumes, c = plusProche(740) || aCasser(420); if (!c) { minuteurs.plumes = 0.1; return; }
    const a = Math.atan2(c.y - h.y, c.x - h.x), n = A.n(l), k = grossir(); gesticuler(a, 'c_tir', 0.2);
    for (let i = 0; i < n; i++) tirerFleche(a + (i - (n - 1) / 2) * A.ouv, p * forceGros(), { src: 'plumes', dessin: 'hb_plume', perce: A.perce + Math.floor(l / 4), r: 28 * k, taille: 0.85 * k, reste: PORTEE, recul: 110, effets: true });
    Son.jouer('coup'); Fx.boule(h.x + Math.cos(a) * 60, h.y + Math.sin(a) * 40, 58, 60, '150,200,255', 0.14);
  }
  // Dans une fusion : une plume part du héros vers la cible. seul = elle ne pose pas d'autre effet
  function plume(m) { const a = Math.atan2(m.y - heros.y, m.x - heros.x) + al(-0.35, 0.35); tirerFleche(a, forceArme(source) * 0.5, { src: source, seul: true, dessin: 'hb_plume', reste: PORTEE, taille: 0.8, recul: 60 }); }

  // Ultime : les plumes tournent en s'élargissant, puis partent d'un coup
  const rayon = (S, q) => S.rayon * ampleur() * (0.35 + 0.65 * Math.min(1, q.t / 0.8));
  function tempete(S, q, toucher, autour) {
    const h = heros, r = rayon(S, q); h.invul = Math.max(h.invul, 0.2);
    if (q.t < S.duree) { if (q.tic <= 0) { q.tic += S.pas; for (const m of autour(h.x, h.y, r)) toucher(m, S.coup, 40); casserAutour(h.x, h.y, r); if (q.n++ % 3 === 0) { Son.jouer('coup'); Fx.secouer(5); } } return false; }
    const R = r * 1.25; for (const m of autour(h.x, h.y, R)) toucher(m, S.fin, 800, 0.8); casserAutour(h.x, h.y, R); Fx.onde(h.x, h.y, R, S.c, 0.5, 46); Fx.onde(h.x, h.y, R * 0.7, S.clair, 0.4, 22); Fx.secouer(18); Son.jouer('gros');
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; eclats_.push({ a, x: h.x, y: h.y - 40, t: 0 }); } return true;
  }
  let eclats_ = []; // plumes de la rafale finale : seulement pour l'œil
  function dessinerTempete(S, q) {
    const h = heros, r = rayon(S, q), a = Math.min(1, q.t / 0.2), N = tactile ? 30 : 48; g.globalCompositeOperation = 'lighter'; Fx.lueur(g, h.x, h.y - 40, r * 0.9, S.c, 0.4 * a); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    for (let i = 0; i < N; i++) { const e = i % 3, R = r * (0.42 + e * 0.27), s = e === 1 ? -1 : 1, b = i * 2.4 + s * q.t * (6.5 - e), X = h.x + Math.cos(b) * R, Y = h.y - 45 - 18 * Math.sin(i * 1.7 + q.t * 5) + Math.sin(b) * R / PERSPECTIVE; dessinerPlume(X, Y, 92, Math.atan2(Math.cos(b) * s / PERSPECTIVE, -Math.sin(b) * s), a * 0.95); }
  }
  function dessinerEclats() { for (const e of eclats_) { const d = 120 + e.t * 1500; dessinerPlume(e.x + Math.cos(e.a) * d, e.y + Math.sin(e.a) * d / PERSPECTIVE, 104, Math.atan2(Math.sin(e.a) / PERSPECTIVE, Math.cos(e.a)), Math.max(0, 1 - e.t / 0.4)); } }

  { const dangers0 = majDangers; majDangers = function (dt) { dangers0(dt); majDuvet(dt); for (const e of eclats_) e.t += dt; eclats_ = eclats_.filter(e => e.t < 0.4); }; }
  { const batir0 = batir; batir = function (n) { duvet = []; eclats_ = []; batir0(n); }; }
  { const dessus0 = Fx.dessus; Fx.dessus = q => { dessus0(q); dessinerDuvet(); dessinerEclats(); }; }
  return { pose, enVol, voler, lancer, plume, tempete, dessinerTempete };
})();
