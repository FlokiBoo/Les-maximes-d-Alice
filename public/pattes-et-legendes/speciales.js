// Attaques spéciales : il n'y en a pas au départ, c'est une fusion qui en donne une (demandé par Maxime le 23/12/2026).
// 5 modèles, choisis par la première arme de la fusion ; la couleur et l'effet viennent de ses éléments. Chaque fusion a son bouton et sa recharge (HEROS.fusion).
// Réglages : SPECIALES et ELEMENTS_SPE. coup = force d'un coup, en parts de la force de la fusion ; elle suit donc le niveau de la fusion.
const SPECIALES = {
  tourbillon: { nom: 'Tourbillon', de: ['epee', 'haches', 'sabre', 'poignard', 'hache', 'boucliers'], duree: 2.6, pas: 0.2, coup: 1.5, rayon: 470, n: 10 },
  averse: { nom: 'Averse', de: ['arc', 'plumes', 'shuriken', 'boomerang', 'feuilles'], duree: 2.8, pas: 0.2, coup: 1.6, rayon: 400 },
  chute: { nom: 'Chute géante', de: ['marteau', 'souche', 'racines', 'chene'], n: 5, ecart: 0.24, chute: 0.55, coup: 7, rayon: 330 },
  tempete: { nom: 'Tempête', de: ['foudre', 'eclairs', 'baguette'], duree: 2.4, pas: 0.08, coup: 4.2, portee: 1100 },
  eclosion: { nom: 'Éclosion', de: ['feu', 'glace', 'cristaux', 'eau'], vagues: [[0.4, 400], [0.95, 550], [1.5, 720]], duree: 2.1, coup: 6.5 },
};
const ELEMENTS_SPE = {
  feu: { nom: 'de feu', c: '255,120,40', clair: '255,214,120', de: ['feu'] }, givre: { nom: 'de givre', c: '100,205,255', clair: '225,247,255', de: ['glace', 'cristaux', 'eau'] },
  foudre: { nom: 'de foudre', c: '176,140,255', clair: '232,222,255', de: ['foudre', 'eclairs', 'baguette', 'marteau'] }, nature: { nom: 'de la forêt', c: '130,240,80', clair: '226,255,170', de: ['feuilles', 'souche', 'racines', 'chene'] },
  or: { nom: 'd\'or', c: '255,206,70', clair: '255,244,190', de: [] },
};
const Speciale = (() => {
  let L = [], tour = 0; const fusionnees = () => Object.keys(armes).filter(k => ARMES[k].de), elementDe = k => Object.keys(ELEMENTS_SPE).find(e => ELEMENTS_SPE[e].de.includes(k)) || 'or', teintes = {};
  function modele(k) { // attaque d'une fusion : sa forme, ses éléments, son nom
    const [a, b] = ARMES[k].de, m = Object.keys(SPECIALES).find(q => SPECIALES[q].de.includes(a)) || 'tourbillon', e = [elementDe(b), elementDe(a)].filter((x, i, T) => T.indexOf(x) === i), F = e.filter(x => x !== 'or'), E = F.length ? F : ['or'];
    return { k, m, E, c: ELEMENTS_SPE[E[0]].c, c2: ELEMENTS_SPE[E[1] || E[0]].c, clair: ELEMENTS_SPE[E[0]].clair, nom: `${SPECIALES[m].nom} ${ELEMENTS_SPE[E[0]].nom}` };
  }
  let charges = {}, enCours = null; // recharge de chaque fusion, de 0 à 100
  const cache = {}, liste = () => fusionnees().slice(0, 9).map(k => { const q = cache[k] ||= modele(k); q.charge = charges[k] ?? 100; return q; }), famille = () => (enCours ? ARMES[ARMES[enCours].de[0]].famille : DEPARTS[monArme].famille);
  const charger = n => { for (const k of fusionnees()) { const v = charges[k] ?? 100; if (v < 100 && (charges[k] = Math.min(100, v + n * talent('seveVite'))) >= 100) Son.jouer('pret'); } };
  // Un coup : dégâts, puis l'effet de chaque élément
  function toucher(m, q, part) {
    if (m.mort || m.apparition > 0) return; enCours = q.k; source = 'speciale'; blesser(m, forceArme(q.k) * SPECIALES[q.m].coup * part, q.x, q.y, { recul: q.m === 'averse' ? 60 : 240 }); if (m.mort) return; const gros = m.c.boss;
    for (const e of q.E) { source = 'speciale'; if (e === 'feu') enflammer(m, heros.attaque * forceArme(q.k) * 0.5); else if (e === 'givre') m.gel = Math.max(m.gel || 0, gros ? 0.8 : 2.2); else if (e === 'foudre') m.etourdi = Math.max(m.etourdi, gros ? 0.15 : 0.7); else if (e === 'nature') m.pris = Math.max(m.pris || 0, gros ? 0.2 : 1.2); }
  }
  const zoneTouchee = (q, x, y, r, part = 1) => { let n = 0; for (const m of [...monstres]) if (H(m.x - x, (m.y - y) * PERSPECTIVE) < r + m.r * 0.6) { toucher(m, q, part); n++; } casserAutour(x, y, r); return n; };
  function lancer(i) {
    const h = heros, p = liste()[i]; if (!p || p.charge < 100) return; charges[p.k] = 0; const q = { ...p }; Object.assign(q, { x: h.x, y: h.y, t: 0, tic: 0, n: 0, r: (SPECIALES[q.m].rayon || 500) * ampleur() }); h.sort = 'chene'; h.tSort = 0; h.invul = 1.2;
    const c = viser(1000); if (q.m === 'averse' && c) { q.x = c.x; q.y = c.y; }
    if (q.m === 'chute') { const C = [...monstres].filter(m => !m.mort && dist(m, h) < 900).sort((a, b) => b.vieMax - a.vieMax || dist(a, h) - dist(b, h)), S = SPECIALES.chute; q.P = Array.from({ length: S.n }, (_, i) => { const m = i ? C[Math.floor(Math.random() * C.length)] : C[0], p = m ? { x: m.x + (i ? al(-60, 60) : 0), y: m.y + 10, r: 20, vole: true } : { x: h.x + al(-420, 420), y: h.y + al(-260, 260), r: 20, vole: true }; garder(p); p.t = -i * S.ecart; return p; }); }
    L.push(q); Fx.texte(q.nom, h.x, h.y - 250, { r: 50, c: `rgb(${q.clair})`, d: 1.2 }); Son.jouer('vague'); Fx.colonne(h.x, h.y, 110, 950, q.c, 0.9); Fx.braises(h.x, h.y, 90, 36, q.clair); Fx.flash(0.35, q.clair); Fx.onde(h.x, h.y, 300, q.c2, 0.5, 34); ralenti = 0.3;
  }
  const decorer = (q, x, y, r) => { for (const e of q.E) { if (e === 'feu') Fx.flamme(x, y, r * 0.5, 9, 40); if (e === 'givre') Fx.glace(x, y, r * 0.6, 6, 0.6); if (e === 'foudre') Fx.foudre(x + al(-90, 90), y - 620, x, y, ELEMENTS_SPE.foudre.c, 0.22); if (e === 'nature') Fx.feuilles(x, y, 30, 10, 620); if (e === 'or') Fx.etincelles(x, y, 30, 10, '255,225,120', 560); } };
  const MAJ = {
    tourbillon(q, S) { q.x = heros.x; q.y = heros.y; if (q.t > S.duree) return true; if (q.tic <= 0) { q.tic += S.pas; q.R = q.r * (0.45 + 0.55 * Math.min(1, q.t / 0.7)); if (zoneTouchee(q, q.x, q.y, q.R)) Fx.secouer(7); Son.jouer('coup'); const a = al(0, TAU); decorer(q, q.x + Math.cos(a) * q.R * 0.8, q.y + Math.sin(a) * q.R * 0.8 / PERSPECTIVE, 110); Fx.onde(q.x, q.y, q.R, q.n++ % 2 ? q.c : q.c2, 0.35, 20); } },
    averse(q, S) { if (q.t > S.duree) return true; const c = plusProche(1100); if (c) { const d = dist(c, q); if (d > 30) { q.x += (c.x - q.x) / d * 260 * pasSpe; q.y += (c.y - q.y) / d * 260 * pasSpe; } } if (q.t > 0.4 && q.tic <= 0) { q.tic += S.pas; zoneTouchee(q, q.x, q.y, q.r); Fx.secouer(6); Son.jouer('coup'); for (let i = 0; i < 3; i++) { const a = al(0, TAU), k = Math.sqrt(Math.random()) * q.r; decorer(q, q.x + Math.cos(a) * k, q.y + Math.sin(a) * k / PERSPECTIVE, 70); } } },
    chute(q, S) { for (const p of q.P) { p.t += pasSpe; if (p.t >= S.chute && !p.fait) { p.fait = true; zoneTouchee(q, p.x, p.y, q.r); decorer(q, p.x, p.y, 200); Fx.fissure(p.x, p.y, q.r * 0.9, q.c); Fx.onde(p.x, p.y, q.r, q.c, 0.5, 44); Fx.boule(p.x, p.y, 30, q.r * 0.6, q.clair, 0.3); Fx.cailloux(p.x, p.y, 14, 560); Fx.secouer(22); arret = 0.05; Son.jouer('gros'); } } return q.P.every(p => p.t > S.chute + 0.55); },
    tempete(q, S) { q.x = heros.x; q.y = heros.y; if (q.t > S.duree) return true; if (q.tic <= 0) { q.tic += S.pas; const C = monstres.filter(m => !m.mort && m.apparition <= 0 && dist(m, heros) < S.portee); if (!C.length) return; const gros = C.filter(m => !m.c.petit), m = gros.length && q.n % 3 === 0 ? gros[Math.floor(Math.random() * gros.length)] : C[Math.floor(Math.random() * C.length)]; q.n++; Fx.foudre(m.x + al(-160, 160), m.y - 900, m.x, m.y - m.h * 0.3, q.n % 2 ? q.c : q.c2, 0.3); Fx.foudre(m.x + al(-60, 60), m.y - 700, m.x, m.y - m.h * 0.3, q.clair, 0.2); Fx.onde(m.x, m.y, 150, q.c, 0.35, 22); if (q.n % 3 === 0) decorer(q, m.x, m.y, 100); if (q.n % 4 === 0) { Son.jouer('eclair'); Fx.secouer(8); Fx.flash(0.1, q.clair); } zoneTouchee(q, m.x, m.y, 95 * ampleur()); } },
    eclosion(q, S) { q.x = heros.x; q.y = heros.y; if (q.t > S.duree) return true; const V = S.vagues[q.n]; if (V && q.t >= V[0]) { q.n++; const r = V[1] * ampleur(); zoneTouchee(q, q.x, q.y, r); soigner(heros.vieMax * 0.05, 'fleurs'); Son.jouer('gros'); Son.jouer('cristal'); Fx.secouer(20); Fx.coupDeZoom(0.05); arret = 0.05; Fx.boule(q.x, q.y, 40, r * 0.55, q.c, 0.35); Fx.onde(q.x, q.y, r, q.c, 0.55, 46); Fx.onde(q.x, q.y, r * 0.7, q.c2, 0.45, 26); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + q.n, X = q.x + Math.cos(a) * r * 0.75, Y = q.y + Math.sin(a) * r * 0.75 / PERSPECTIVE; Fx.colonne(X, Y, 34, 360, i % 2 ? q.c : q.clair, 0.55); if (i % 3 === 0) decorer(q, X, Y, 100); } } },
  };
  let pasSpe = 0;
  function maj(dt) { pasSpe = dt; for (const q of L) { q.t += dt; q.tic -= dt; if (armes[q.k] === undefined || MAJ[q.m](q, SPECIALES[q.m])) q.fini = true; } L = L.filter(q => !q.fini); }
  // Le lotus prend la couleur de l'élément : calculé une fois par couleur
  function teinter(nom, c) { const cle = nom + c; if (teintes[cle]) return teintes[cle]; const im = img[nom], k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d'); x.filter = 'grayscale(1) brightness(1.25)'; x.drawImage(im, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${c})`; x.fillRect(0, 0, k.width, k.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); return teintes[cle] = k; }
  const dessin = k => { const A = ARMES[k]; return img[A.dessin || A.img]; };
  function objet(im, x, y, h, rot, c, a = 1) { const w = h * im.width / im.height; g.globalCompositeOperation = 'lighter'; Fx.lueur(g, x, y, h * 0.8, c, 0.6 * a); g.globalCompositeOperation = 'source-over'; g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); g.globalAlpha = 1; }
  function disque(x, y, r, c, a) { g.globalAlpha = 0.2 * a; g.fillStyle = `rgb(${c})`; g.beginPath(); g.ellipse(x, y, r, r / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalAlpha = 0.8 * a; g.strokeStyle = `rgb(${c})`; g.lineWidth = 6; g.stroke(); g.globalAlpha = 1; }
  function sol() {
    for (const q of L) { const S = SPECIALES[q.m], a = S.duree ? Math.min(1, q.t / 0.15, Math.max(0, S.duree - q.t) / 0.35) : 1;
      if (q.m === 'tourbillon') disque(q.x, q.y, q.R || q.r * 0.45, q.c, a); if (q.m === 'averse') disque(q.x, q.y, q.r, q.c, a); if (q.m === 'tempete') { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, q.x, q.y, 620, q.c, 0.4 * a); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      if (q.m === 'chute') for (const p of q.P) if (p.t > 0 && !p.fait) { const k = p.t / S.chute; disque(p.x, p.y, q.r, q.c, 0.7); disque(p.x, p.y, q.r * k, q.clair, 0.8); }
      if (q.m === 'eclosion') { const im = teinter('p_lotus', q.c), u = Math.min(1, q.t / 0.4), w = 660 * (0.35 + 0.65 * u) * (1 + 0.2 * q.n) * (1 + 0.05 * Math.sin(q.t * 18)) * ampleur(), h = w * im.height / im.width; g.globalCompositeOperation = 'lighter'; Fx.lueur(g, q.x, q.y, w * 0.75, q.c, 0.6 * a); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.drawImage(im, q.x - w / 2, q.y - h * 0.56, w, h); g.globalAlpha = 1; } }
  }
  function dessus() {
    for (const q of L) { const S = SPECIALES[q.m], D = ARMES[q.k] ? ARMES[q.k].de.map(dessin) : []; if (!D.length) continue; const a = S.duree ? Math.min(1, q.t / 0.15, Math.max(0, S.duree - q.t) / 0.3) : 1;
      if (q.m === 'tourbillon') for (let e = 0; e < 2; e++) { const n = e ? 6 : S.n, R = (q.R || q.r * 0.45) * (e ? 0.5 : 0.88), s = e ? -1 : 1; for (let i = 0; i < n; i++) { const b = i / n * TAU + s * q.t * 7.5; for (let j = 3; j > 0; j--) { const d = b - s * j * 0.13; g.globalCompositeOperation = 'lighter'; Fx.lueur(g, q.x + Math.cos(d) * R, q.y - 50 + Math.sin(d) * R / PERSPECTIVE, 60 - j * 8, i % 2 ? q.c : q.c2, 0.45 * a); g.globalCompositeOperation = 'source-over'; } objet(D[(i + e) % 2 && ARMES[ARMES[q.k].de[1]].objet ? 1 : 0], q.x + Math.cos(b) * R, q.y - 50 + Math.sin(b) * R / PERSPECTIVE, e ? 105 : 150, b + Math.PI / 2 + s * 0.6, q.c, a); } }
      if (q.m === 'averse') for (let i = 0; i < 34; i++) { const v = i * 0.618 % 1 + q.t * 2.3, u = v % 1, n = Math.floor(v), b = i * 2.4 + n * 1.7, d = Math.sqrt((i * 0.377 + n * 0.21) % 1) * q.r, X = q.x + Math.cos(b) * d, Y = q.y + Math.sin(b) * d / PERSPECTIVE, z = (1 - Math.min(1, u / 0.6)) * 900, f = u > 0.6 ? (1 - u) / 0.4 : 1; g.globalCompositeOperation = 'lighter'; if (u < 0.6) { g.globalAlpha = 0.5 * a; g.strokeStyle = `rgb(${i % 2 ? q.c : q.c2})`; g.lineWidth = 9; g.beginPath(); g.moveTo(X + z * 0.22, Y - z); g.lineTo(X + (z + 230) * 0.22, Y - z - 230); g.stroke(); } g.globalCompositeOperation = 'source-over'; objet(D[0], X + z * 0.22, Y - z - 20, 82, D[0] === img.i_arc ? 0 : temps * 9 + i, q.c, f * a); }
      if (q.m === 'chute') { const marteau = ARMES[q.k].de.includes('marteau'), im = marteau ? img.o_marteau : img.p_chene; for (const p of q.P) if (p.t > 0) { const k = Math.min(1, p.t / S.chute), z = (1 - k ** 3) * 1300, f = p.fait ? Math.max(0, 1 - (p.t - S.chute) / 0.5) : 1, h = marteau ? 360 : 430, w = h * im.width / im.height; g.globalCompositeOperation = 'lighter'; Fx.lueur(g, p.x, p.y - z - h * 0.4, 300, q.c, 0.75 * f); g.globalCompositeOperation = 'source-over'; g.save(); g.translate(p.x, p.y - z); if (marteau) g.rotate(Math.PI + (1 - k) * 0.7); g.globalAlpha = f; g.drawImage(im, -w / 2, marteau ? -h * 0.12 : -h * 0.95, w, h); g.restore(); g.globalAlpha = 1; } } }
  }
  return { lancer, maj, sol, dessus, liste, charger, famille, modele, vider() { L = []; charges = {}; enCours = null; }, effacer() { L = []; }, montrer(k) { charges[k] = 100; } };
})();

// ================= Ultimes de classe =================
// Prêts dès le début de la partie, touche U (J au clavier, rond à la manette). Leur force suit la meilleure arme du chat. Réglages : ULTIMES.
const ULTIMES = {
  maillet: { duree: 1.35, saut: 0.42, vagues: [[0.42, 400], [0.72, 580], [1.02, 760]], coup: 6, c: '255,130,40', clair: '255,225,150' },
  arc: { n: 14, pas: 0.09, rayon: 120, portee: 1000, coup: 9, c: '110,220,255', clair: '235,250,255' },
  baton: { duree: 2.8, pas: 0.12, coup: 1.5, portee: 880, large: 70, tour: 1.9, c: ['255,120,200', '90,235,220', '255,214,90'], clair: '255,255,255' },
  hibou: { duree: 2.6, pas: 0.2, coup: 1.7, rayon: 440, fin: 4, c: '90,140,255', clair: '225,238,255' },
};
const Ultime = (() => {
  let q = null; const force = () => Math.max(...Object.keys(armes).map(forceArme)), achete = () => (typeof Boutique === 'undefined' ? null : Boutique.ultime());
  const toucher = (m, coup, recul, etourdit) => { source = 'ultime'; blesser(m, force() * coup, heros.x, heros.y, { recul, etourdit }); };
  const autour = (x, y, r) => [...monstres].filter(m => !m.mort && m.apparition <= 0 && H(m.x - x, (m.y - y) * PERSPECTIVE) < r + m.r * 0.6);
  function lancer() {
    const h = heros; if (h.seve < 100) return; h.seve = 0; if (typeof Boutique !== 'undefined' && Boutique.lancer()) return;
    const S = ULTIMES[monArme], c = [S.c].flat()[0]; q = { a: monArme, t: 0, tic: 0, n: 0, x: h.x, y: h.y, P: [] }; h.sort = 'chene'; h.tSort = 0; h.invul = 1.5; ralenti = 0.25;
    Fx.texte(DEPARTS[monArme].ultime.nom, h.x, h.y - 250, { r: 46, c: `rgb(${S.clair})`, d: 1.2, vx: 0 }); Son.jouer('vague'); Fx.flash(0.3, S.clair); Fx.colonne(h.x, h.y, 110, 900, c, 0.8); Fx.onde(h.x, h.y, 260, c, 0.45, 30);
    if (monArme === 'arc') { const C = autour(h.x, h.y, S.portee).sort((a, b) => b.vieMax - a.vieMax || dist(a, h) - dist(b, h)); q.C = Array.from({ length: S.n }, (_, i) => C[i % Math.max(1, C.length)]).filter(Boolean); }
  }
  const MAJ = {
    maillet(S) { // saut, puis trois ondes de choc
      const h = heros; if (q.t < S.saut) { h.vz = 0; h.z = Math.sin(q.t / S.saut * Math.PI) * 330; h.invul = 1; } const V = S.vagues[q.n];
      if (V && q.t >= V[0]) { if (!q.n) { h.z = 0; Fx.fissure(h.x, h.y, 420, S.c); Fx.cailloux(h.x, h.y, 26, 720); arret = 0.07; } q.n++; const r = V[1] * ampleur(); for (const m of autour(h.x, h.y, r)) toucher(m, S.coup, 900, 1.4); casserAutour(h.x, h.y, r); Fx.onde(h.x, h.y, r, S.c, 0.5, 60); Fx.onde(h.x, h.y, r * 0.8, S.clair, 0.4, 24); Fx.boule(h.x, h.y, 20, r * 0.4, S.clair, 0.22); Fx.fumee(h.x, h.y, 14, '205,180,130', 60, r); Fx.secouer(24); Son.jouer('gros'); }
      return q.t > S.duree;
    },
    arc(S) { // une ombre saute d'ennemi en ennemi et les tranche
      heros.invul = Math.max(heros.invul, 0.25);
      while (q.tic <= 0 && q.n < q.C.length) { q.tic += S.pas; const m = q.C[q.n++], d = q.P[q.P.length - 1] || heros; if (m.mort && autour(m.x, m.y, 200).length === 0) continue; q.P.push({ x: m.x, y: m.y, t: 0, s: m.x < d.x ? -1 : 1 }); for (const o of autour(m.x, m.y, S.rayon * ampleur())) toucher(o, S.coup, 120, 0.6); casserAutour(m.x, m.y, S.rayon); for (const s of [-1, 1]) Fx.entaille(m.x, m.y, m.h * 0.4, 230, s * 0.7 + al(-0.2, 0.2), S.c, 0.26); Fx.foudre(d.x, d.y - 60, m.x, m.y - 60, S.clair, 0.16); Fx.etincelles(m.x, m.y, 50, 12, S.clair, 520); Fx.secouer(7); Son.jouer('coup'); }
      for (const p of q.P) p.t += q.dt; return q.n >= q.C.length && q.t > q.C.length * S.pas + 0.4;
    },
    baton(S) { // trois rayons qui balaient tout autour
      const h = heros, ouvre = Math.min(1, q.t / 0.3); q.angle = -Math.PI / 2 + q.t * S.tour; q.l = S.portee * ampleur() * ouvre;
      if (q.tic <= 0) { q.tic += S.pas; for (const m of autour(h.x, h.y, q.l)) { const x = m.x - h.x, y = (m.y - h.y) * PERSPECTIVE; for (let i = 0; i < 3; i++) { const a = q.angle + i * TAU / 3, u = Math.cos(a), v = Math.sin(a); if (x * u + y * v > 0 && Math.abs(x * v - y * u) < S.large * ampleur() + m.r) { toucher(m, S.coup, 60); break; } } } for (let i = 0; i < 3; i++) { const a = q.angle + i * TAU / 3, d = al(120, q.l); Fx.braises(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d / PERSPECTIVE, 50, 3, S.c[i]); casserAutour(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d / PERSPECTIVE, 70); } if (q.n++ % 3 === 0) { Son.jouer('cristal'); Fx.secouer(5); } }
      return q.t > S.duree;
    },
  };
  MAJ.hibou = S => Hibou.tempete(S, q, toucher, autour);
  function maj(dt) { if (!q) return; q.dt = dt; q.t += dt; q.tic -= dt; if (MAJ[q.a](ULTIMES[q.a])) q = null; }
  function sol() {
    if (!q || q.a !== 'baton' || !q.l) return; const S = ULTIMES.baton, h = heros, a = Math.min(1, q.t / 0.2, Math.max(0, S.duree - q.t) / 0.35), l = S.large * ampleur(); g.save(); g.translate(h.x, h.y); g.scale(1, 1 / PERSPECTIVE); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { g.save(); g.rotate(q.angle + i * TAU / 3); for (const [k, o, c] of [[1.5, 0.28, S.c[i]], [0.9, 0.5, S.c[i]], [0.35, 0.8, S.clair]]) { const d = g.createLinearGradient(0, 0, q.l, 0); d.addColorStop(0, `rgba(${c},${o * a})`); d.addColorStop(0.75, `rgba(${c},${o * a * 0.7})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.beginPath(); g.moveTo(0, -l * k * 0.3); g.lineTo(q.l, -l * k); g.lineTo(q.l, l * k); g.lineTo(0, l * k * 0.3); g.fill(); } g.restore(); }
    g.restore(); g.globalCompositeOperation = 'lighter'; Fx.lueur(g, h.x, h.y - 50, 260, '255,240,220', 0.6 * a); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  function dessus() {
    if (!q) return; const h = heros;
    if (q.a === 'hibou') Hibou.dessinerTempete(ULTIMES.hibou, q);
    if (q.a === 'maillet') { const S = ULTIMES.maillet, k = q.t / S.saut, im = img.i_hache, H1 = 330, w = H1 * im.width / im.height, a = k < 1 ? Math.min(1, q.t / 0.1) : Math.max(0, 1 - (q.t - S.saut) / 0.35); if (a > 0) { const y = h.y - h.z - 150 * (k < 1 ? 1 : 0.4); g.globalCompositeOperation = 'lighter'; Fx.lueur(g, h.x, y, 300, S.c, 0.7 * a); g.globalCompositeOperation = 'source-over'; g.save(); g.translate(h.x, y); g.rotate(Math.min(1, k) * TAU * 1.5); g.globalAlpha = a; g.drawImage(im, -w / 2, -H1 / 2, w, H1); g.restore(); g.globalAlpha = 1; } }
    if (q.a === 'arc') { const im = blanc.c_saut || img.c_saut, H1 = 190, w = H1 * im.width / im.height; for (const p of q.P) { const a = 1 - p.t / 0.45; if (a <= 0) continue; g.globalCompositeOperation = 'lighter'; Fx.lueur(g, p.x, p.y - 70, 150, ULTIMES.arc.c, 0.7 * a); g.globalCompositeOperation = 'source-over'; g.save(); g.translate(p.x - p.s * 40, p.y); g.scale(p.s, 1); g.globalAlpha = 0.75 * a; g.drawImage(img.c_saut, -w / 2, -H1, w, H1); g.restore(); g.globalAlpha = 1; } }
  }
  return { lancer, maj, sol, dessus, vider() { q = null; }, effacer() { q = null; }, nom: () => (achete() || DEPARTS[monArme].ultime).nom, dessinBouton() { const a = achete(); return a ? [a.img, a.taille || 1.6] : DEPARTS[monArme].dessins.chene; } };
})();
