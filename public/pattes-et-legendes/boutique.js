// Boutique à Glands : cagnotte gardée entre les parties, 2 ultimes et 3 skins.
// Module séparé : il se charge APRÈS salves.js et se branche tout seul (voir INTEGRATION.md), sans modifier les autres fichiers.
const Boutique = (() => {
  const CLE = 'pattes-boutique';
  // Prix selon le nombre déjà acheté dans le rayon : le joueur choisit l'ordre
  const PRIX = { ultime: [3000, 9000], skin: [5000, 15000, 40000] };
  const ULTIMES = {
    recyclage: { nom: 'Grand Tourbillon', img: 'o_portail', taille: 1.5, texte: 'Un tourbillon vert aspire la horde au même endroit, puis la fait exploser.' },
    sieste: { nom: 'Sieste générale', img: 'o_rune', taille: 1.5, texte: 'Tous les ennemis s\'endorment (4 s, 1 s pour les gardiens), puis prennent un grand coup au réveil.' },
  };
  // pelage = couleurs de l'ombre et de la lumière ; bleu = décalage de teinte des habits bleus, en degrés
  // Ne jamais retirer une clé d'ici : propre() oublierait l'achat.
  // dessine: true = un jeu complet d'images (paquet img/t_<skin>_<personnage>.js, mis par tenues.js ; vignette img/skin_<skin>.webp). Sinon, le dessin d'origine est recoloré ici.
  const SKINS = {
    jarl: { classe: 'maillet', nom: 'Jarl des neiges', texte: 'Ours viking : fourrure blanche et couronne de glace.', dessine: true },
    ombre: { classe: 'arc', nom: 'Ombre de la nuit', texte: 'Chat ninja : chat noir au bandeau rouge.', poses: /^[ce](_|\d)/, pelage: [[14, 12, 26], [104, 96, 138]], acc: bandeau },
    archimage: { classe: 'baton', nom: 'Archimage', texte: 'Grenouille mage : peau lilas, habits pourpres et grand chapeau étoilé.', dessine: true },
  };
  // Tête de chaque pose : [x, y du front, largeur, inclinaison en degrés], relevés sur les planches (échelle k de la planche de relevé)
  const TETES = {};
  const releve3 = (k, o) => { for (const n in o) { const [x, y, w, a = 0] = o[n]; TETES[n] = [x * k - 10, y * k - 20, w * k, a]; } };
  releve3(1.29, { h_idle: [152, 38, 60], h_up: [179, 100, 58], h_hit: [163, 86, 56, 5], r1: [178, 39, 60], r2: [163, 39, 60], r3: [184, 40, 60], r4: [178, 40, 60], r5: [164, 39, 60], r6: [182, 40, 60],
    a_arme: [191, 38, 50, 8], a_cri: [144, 40, 48, -32], a_fin: [173, 36, 46, 5], a_saut: [159, 99, 45, 5], a_sol: [159, 61, 50, 12], a_tour: [53, 38, 46, -12],
    d_idle: [183, 44, 62], d1: [216, 44, 62], d2: [182, 44, 62], d3: [209, 51, 62], d_hit: [232, 42, 60, 10] });
  releve3(1.25, { c_idle: [175, 42, 52], c_cri: [120, 168, 46, -32], c_saut: [186, 55, 50, 8], c_tir: [140, 110, 50], c_vise: [186, 105, 50], c1: [192, 62, 58], c2: [180, 60, 58], c3: [190, 62, 58], c4: [192, 60, 58], c5: [178, 60, 58], c6: [192, 65, 58],
    e1: [165, 62, 48], e2: [141, 62, 48], e3: [147, 62, 48], e_idle: [146, 42, 50], e_vise: [122, 92, 50], e_tir: [143, 92, 50],
    f_idle: [163, 85, 52], f_cri: [135, 175, 48, -30], f_saut: [196, 42, 50, 10], f_tir: [173, 40, 50], f_vise: [192, 85, 50, 8], f1: [188, 65, 58], f2: [185, 63, 58], f3: [188, 63, 58], f4: [190, 63, 58], f5: [188, 63, 58], f6: [190, 65, 58],
    q1: [164, 70, 50], q2: [148, 70, 50], q3: [152, 70, 50], q_idle: [149, 57, 52], q_tir: [144, 100, 50] });
  const MARGE = 110; // place ajoutée au-dessus du dessin pour les chapeaux

  // ================= Données (à sauvegarder avec le reste) =================
  const vide = () => ({ v: 1, cagnotte: 0, gagne: 0, achats: [], portes: [], choisi: {}, maj: 0 });
  const propre = d => { const x = Object.assign(vide(), d && typeof d === 'object' ? d : {}); x.cagnotte = Math.max(0, +x.cagnotte || 0); x.gagne = Math.max(0, +x.gagne || 0); x.achats = (Array.isArray(x.achats) ? x.achats : []).filter(k => ULTIMES[k] || SKINS[k]); x.portes = (Array.isArray(x.portes) ? x.portes : []).filter(k => SKINS[k] && x.achats.includes(k)); x.choisi = Object.assign({}, x.choisi); return x; };
  let D = vide(); const lire = () => { try { D = propre(JSON.parse(localStorage.getItem(CLE))); } catch (e) { /* cagnotte vide */ } };
  const garder_ = () => { D.maj = Date.now(); try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (e) { /* stockage refusé */ } };
  lire();

  // ================= Cagnotte : tous les Glands gagnés, même ceux dépensés pour changer les cartes =================
  let suivi = releve, compte = releve.glands || 0, partieGagne = 0;
  function encaisser() {
    const n = Math.round((suivi.glands || 0) - compte);
    if (n > 0) { lire(); D.cagnotte += n; D.gagne += n; partieGagne += n; compte += n; garder_(); }
    if (releve !== suivi) { suivi = releve; compte = 0; partieGagne = 0; encaisser(); }
  }
  setInterval(encaisser, 1000); addEventListener('pagehide', encaisser); document.addEventListener('visibilitychange', encaisser);

  const nbAchats = rayon => D.achats.filter(k => (rayon === 'ultime' ? ULTIMES : SKINS)[k]).length;
  const prix = k => { const r = ULTIMES[k] ? 'ultime' : 'skin'; return PRIX[r][Math.min(nbAchats(r), PRIX[r].length - 1)]; };
  function acheter(k) { encaisser(); lire(); if (D.achats.includes(k) || !(ULTIMES[k] || SKINS[k])) return false; const p = prix(k); if (D.cagnotte < p) return false; D.cagnotte -= p; D.achats.push(k); if (SKINS[k]) D.portes.push(k); garder_(); Recuperation.garder(); if (SKINS[k]) habiller(); return true; }
  function porter(k) { lire(); if (!D.achats.includes(k) || !SKINS[k]) return; D.portes = D.portes.includes(k) ? D.portes.filter(q => q !== k) : [...D.portes, k]; garder_(); Recuperation.garder(); habiller(); }

  // ================= Skins =================
  const originaux = {}, blancs = {}, faits = {};
  const lisse = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  function recolorer(x, w, h, S) {
    const I = x.getImageData(0, 0, w, h), P = I.data, [s0, s1] = S.pelage;
    for (let i = 0; i < P.length; i += 4) {
      if (!P[i + 3]) continue; const r = P[i], v = P[i + 1], b = P[i + 2], M = Math.max(r, v, b), m = Math.min(r, v, b); if (M === m) continue; const d = M - m, sat = d / M;
      let t = M === r ? ((v - b) / d + 6) % 6 : M === v ? (b - r) / d + 2 : (r - v) / d + 4; t *= 60;
      const k = t < 46 || t > 350 ? lisse(0.6, 0.76, sat) * lisse(78, 125, M) : 0; // le pelage roux (et les runes dorées)
      if (k) { const u = lisse(80, 255, M) * 0.8 + 0.2 * lisse(0, 150, v); for (let j = 0; j < 3; j++) P[i + j] = P[i + j] * (1 - k) + (s0[j] + (s1[j] - s0[j]) * u) * k; }
      else if (t > 12 && t < 46 && sat > 0.18 && M > 160) { const gris = (r + v + b) / 3, c = 0.6 * (1 - lisse(0.55, 0.72, sat)); for (let j = 0; j < 3; j++) P[i + j] += (gris - P[i + j]) * c; } // le crème du poitrail suit le nouveau pelage
      else if (S.bleu && t > 185 && t < 255 && sat > 0.35) { const n = (t + S.bleu) / 60, c = d * (1 - Math.abs(n % 2 - 1)), C = n < 4 ? [0, c, d] : n < 5 ? [c, 0, d] : [d, 0, c]; for (let j = 0; j < 3; j++) P[i + j] = C[j] + m; }
    }
    x.putImageData(I, 0, 0);
  }
  function peindre(nom, cle) { // le dessin d'une pose, habillé
    const S = SKINS[cle], src = originaux[nom] || img[nom], t = TETES[nom], marge = nom.endsWith('roll') ? 0 : MARGE, c = document.createElement('canvas'); c.width = src.width; c.height = src.height + marge;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, marge);
    try { recolorer(x, c.width, c.height, S); } catch (e) { /* page ouverte en fichier local : couleurs d'origine */ }
    if (t) { x.save(); x.translate(t[0], t[1] + marge); x.rotate(t[3] * Math.PI / 180); S.acc(x, t[2], /^(d|e|q)(_|\d)/.test(nom)); x.restore(); }
    return c;
  }
  function blanchir(im) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return c; }
  function habiller() {
    for (const nom in POSES) {
      if (!img[nom]) continue; if (!originaux[nom]) { originaux[nom] = img[nom]; blancs[nom] = blanc[nom]; }
      const cle = D.portes.find(k => !SKINS[k].dessine && SKINS[k].poses.test(nom));
      if (!cle) { img[nom] = originaux[nom]; blanc[nom] = blancs[nom]; continue; }
      const f = faits[nom + cle] || (faits[nom + cle] = peindre(nom, cle)); img[nom] = f; blanc[nom] = faits[nom + cle + 'b'] || (faits[nom + cle + 'b'] = blanchir(f));
    }
  }

  // ---- Accessoires, dessinés à l'origine du front ; w = largeur de la tête, le chat regarde à droite ----
  function contour(x, w, couleur = '#2b1608') { x.lineWidth = Math.max(3, w * 0.055); x.lineJoin = 'round'; x.strokeStyle = couleur; x.stroke(); }
  function degrade(x, y0, y1, a, b) { const g_ = x.createLinearGradient(0, y0, 0, y1); g_.addColorStop(0, a); g_.addColorStop(1, b); return g_; }
  function casque(x, w, dos) {
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * w * 0.34, -w * 0.2); x.quadraticCurveTo(s * w * 0.95, -w * 0.18, s * w * 0.82, -w * 0.82); x.quadraticCurveTo(s * w * 0.68, -w * 0.4, s * w * 0.3, -w * 0.44); x.closePath(); x.fillStyle = degrade(x, -w * 0.82, -w * 0.2, '#fffdf2', '#c9a96a'); x.fill(); contour(x, w); }
    x.beginPath(); x.moveTo(-w * 0.47, 0); x.bezierCurveTo(-w * 0.5, -w * 0.72, w * 0.5, -w * 0.72, w * 0.47, 0); x.closePath(); x.fillStyle = degrade(x, -w * 0.55, 0, '#e8f3ff', '#5d7391'); x.fill(); contour(x, w);
    x.beginPath(); x.roundRect(-w * 0.51, -w * 0.08, w * 1.02, w * 0.17, w * 0.07); x.fillStyle = degrade(x, -w * 0.08, w * 0.09, '#ffe27a', '#b87a12'); x.fill(); contour(x, w);
    if (!dos) { x.beginPath(); x.moveTo(0, -w * 0.4); x.lineTo(w * 0.09, -w * 0.25); x.lineTo(0, -w * 0.1); x.lineTo(-w * 0.09, -w * 0.25); x.closePath(); x.fillStyle = '#8fe6ff'; x.fill(); contour(x, w); }
  }
  function bandeau(x, w, dos) {
    for (const [a, l, y] of [[0.05, 0.95, 0], [0.42, 0.8, 0.06]]) { x.save(); x.translate(dos ? 0 : -w * 0.4, w * y); x.rotate(a); x.beginPath(); x.moveTo(0, -w * 0.06); x.quadraticCurveTo(-w * l * 0.5, -w * 0.24, -w * l, -w * 0.04); x.lineTo(-w * l * 0.86, w * 0.05); x.lineTo(-w * l, w * 0.14); x.quadraticCurveTo(-w * l * 0.5, w * 0.02, 0, w * 0.08); x.closePath(); x.fillStyle = '#d61f2c'; x.fill(); contour(x, w, '#3a0509'); x.restore(); }
    x.beginPath(); x.moveTo(-w * 0.45, -w * 0.09); x.quadraticCurveTo(0, -w * 0.2, w * 0.45, -w * 0.09); x.lineTo(w * 0.45, w * 0.1); x.quadraticCurveTo(0, w * 0.02, -w * 0.45, w * 0.1); x.closePath(); x.fillStyle = degrade(x, -w * 0.15, w * 0.1, '#ff4a52', '#a80f1c'); x.fill(); contour(x, w, '#3a0509');
    if (dos) { x.beginPath(); x.arc(0, 0, w * 0.1, 0, TAU); x.fillStyle = '#c4141f'; x.fill(); contour(x, w, '#3a0509'); } else { x.beginPath(); x.roundRect(-w * 0.14, -w * 0.13, w * 0.34, w * 0.15, w * 0.04); x.fillStyle = degrade(x, -w * 0.13, w * 0.02, '#f4f8ff', '#7d8ea8'); x.fill(); contour(x, w); }
  }
  function etoile(x, a, b, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const u = i / 10 * TAU - Math.PI / 2, q = i % 2 ? r * 0.45 : r; x.lineTo(a + Math.cos(u) * q, b + Math.sin(u) * q); } x.closePath(); x.fillStyle = '#ffe14d'; x.fill(); }
  function chapeau(x, w) {
    x.beginPath(); x.ellipse(0, -w * 0.04, w * 0.72, w * 0.17, -0.06, 0, TAU); x.fillStyle = degrade(x, -w * 0.2, w * 0.12, '#7a3fc4', '#3b1670'); x.fill(); contour(x, w, '#1c0838');
    x.beginPath(); x.moveTo(-w * 0.43, -w * 0.08); x.quadraticCurveTo(-w * 0.18, -w * 0.72, -w * 0.26, -w * 0.98); x.quadraticCurveTo(-w * 0.34, -w * 1.22, -w * 0.74, -w * 1.02); x.quadraticCurveTo(-w * 0.34, -w * 1.55, w * 0.06, -w * 1.08); x.quadraticCurveTo(w * 0.2, -w * 0.62, w * 0.43, -w * 0.1); x.quadraticCurveTo(0, w * 0.06, -w * 0.43, -w * 0.08); x.closePath(); x.fillStyle = degrade(x, -w * 1.3, 0, '#9a5ae0', '#46208a'); x.fill(); contour(x, w, '#1c0838');
    x.beginPath(); x.moveTo(-w * 0.41, -w * 0.13); x.quadraticCurveTo(0, w * 0.01, w * 0.41, -w * 0.15); x.lineTo(w * 0.35, -w * 0.29); x.quadraticCurveTo(0, -w * 0.15, -w * 0.35, -w * 0.27); x.closePath(); x.fillStyle = '#ffc531'; x.fill(); contour(x, w, '#1c0838');
    etoile(x, -w * 0.05, -w * 0.62, w * 0.13); etoile(x, -w * 0.2, -w * 1.0, w * 0.08); etoile(x, w * 0.16, -w * 0.42, w * 0.07);
  }

  // ================= Ultimes =================
  // Ils remplacent l'ultime de classe sur le bouton U. Le jeu garde la recharge et appelle Boutique.lancer().
  let L = [];
  const orig = Object.assign({}, Speciale);
  Speciale.vider = () => { orig.vider(); L = []; };
  Speciale.effacer = () => { orig.effacer(); L = []; };
  const ultime = () => { const k = D.choisi[monArme]; return k && D.achats.includes(k) ? Object.assign({ id: k }, ULTIMES[k]) : null; };
  const forceDefaut = () => Math.max(1, ...Object.keys(armes).map(forceArme)); // suit l'arme la plus forte du moment
  function lancer(force = forceDefaut()) { // renvoie false si le joueur a gardé l'ultime de sa classe
    const u = ultime(); if (!u) return false;
    const h = heros, q = { m: u.id, p: force, x: h.x, y: h.y, t: 0, tic: 0 }; h.sort = 'chene'; h.tSort = 0; h.invul = 1.2;
    if (q.m === 'recyclage') { const c = viser(900); if (c) { q.x = c.x; q.y = c.y; } q.r = 520 * ampleur(); }
    else { q.r = 1100; for (const m of monstres) if (!m.mort && m.apparition <= 0 && dist(m, h) < q.r) { const d = m.c.boss ? 1 : 4; m.etourdi = Math.max(m.etourdi, d); m.arme = 0; if (m.zone) m.zone.fini = true; } }
    L.push(q); Fx.texte(u.nom, h.x, h.y - 250, { r: 50, c: '#e9ffd0', d: 1.2 }); Son.jouer('vague'); Fx.colonne(h.x, h.y, 110, 950, q.m === 'recyclage' ? '130,240,80' : '150,190,255', 0.9); Fx.flash(0.35, '235,245,255'); ralenti = 0.3; return true;
  }
  const cibles = (q, r) => monstres.filter(m => !m.mort && m.apparition <= 0 && H(m.x - q.x, (m.y - q.y) * PERSPECTIVE) < r + m.r * 0.6);
  const frappe = (q, m, coup, recul) => { if (m.mort) return; source = 'ultime'; blesser(m, q.p * coup, q.x, q.y, { recul }); };
  const MAJ = {
    recyclage(q, dt) { // 2,2 s d'aspiration (10 petits coups), puis l'explosion
      if (q.t < 2.2) {
        for (const m of cibles(q, q.r)) if (!m.c.boss) { const dx = q.x - m.x, dy = q.y - m.y, d = Math.max(1, H(dx, dy)), p = Math.min(d, 620 * dt); m.x += dx / d * p; m.y += dy / d * p; garder(m); m.arme = 0; if (m.zone) m.zone.fini = true; }
        if (q.tic <= 0) { q.tic += 0.22; for (const m of cibles(q, q.r * 0.6)) frappe(q, m, 0.6, 0); Son.jouer('coup'); Fx.feuilles(q.x, q.y, 40, 6, 420); }
        return false;
      }
      if (!q.fait) { q.fait = true; const r = q.r * 0.85; for (const m of cibles(q, r)) frappe(q, m, 14, 500); casserAutour(q.x, q.y, r); Fx.boule(q.x, q.y, 60, r, '150,255,90', 0.45); Fx.onde(q.x, q.y, r, '150,255,90', 0.6, 50); Fx.onde(q.x, q.y, r * 0.65, '255,255,210', 0.45, 28); Fx.fissure(q.x, q.y, r * 0.8, '130,240,80'); Fx.cailloux(q.x, q.y, 24, 620); Fx.secouer(24); arret = 0.06; Son.jouer('enorme'); }
      return q.t > 2.8;
    },
    sieste(q) { // les ennemis dorment, puis un grand coup au réveil
      q.x = heros.x; q.y = heros.y;
      if (q.tic <= 0 && !q.fait) { q.tic += 0.5; for (const m of cibles(q, q.r)) Fx.texte('z', m.x + al(-20, 20), m.y - m.z - m.h, { r: al(26, 46), c: '#cfe0ff', d: 0.8 }); }
      if (q.t >= 3 && !q.fait) { q.fait = true; for (const m of cibles(q, q.r)) { frappe(q, m, 14, 200); Fx.colonne(m.x, m.y, 30, 300, '150,190,255', 0.4); } casserAutour(q.x, q.y, 600); Fx.onde(q.x, q.y, 700, '170,200,255', 0.6, 50); Fx.flash(0.3, '215,228,255'); Fx.secouer(20); arret = 0.06; Son.jouer('gros'); Son.jouer('cristal'); }
      return q.t > 3.6;
    },
  };
  Speciale.maj = dt => { orig.maj(dt); for (const q of L) { q.t += dt; q.tic -= dt; if (MAJ[q.m](q, dt)) q.fini = true; } L = L.filter(q => !q.fini); };
  Speciale.sol = () => {
    orig.sol();
    for (const q of L) {
      const a = Math.max(0, Math.min(1, q.t / 0.2, ((q.m === 'sieste' ? 3.6 : 2.8) - q.t) / 0.4)), r = q.m === 'sieste' ? 620 : q.r * 0.8, c = q.m === 'sieste' ? '140,170,255' : '130,240,80';
      g.save(); g.translate(q.x, q.y); g.scale(1, 1 / PERSPECTIVE); g.globalAlpha = 0.18 * a; g.fillStyle = `rgb(${c})`; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.globalAlpha = 0.8 * a; g.strokeStyle = `rgb(${c})`; g.lineWidth = 9; g.lineCap = 'round';
      if (q.m === 'recyclage' && !q.fait) for (let i = 0; i < 6; i++) { g.beginPath(); for (let j = 0; j <= 14; j++) { const u = j / 14, b = i / 6 * TAU + u * 3.6 - q.t * 7; g.lineTo(Math.cos(b) * r * (1 - u), Math.sin(b) * r * (1 - u)); } g.stroke(); }
      else { g.setLineDash([50, 34]); g.lineDashOffset = -q.t * 90; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.setLineDash([]); }
      g.restore(); g.globalAlpha = 1;
    }
  };
  Speciale.dessus = () => { // feuilles, fleurs et cristaux emportés par le tourbillon
    for (const q of L) if (q.m === 'recyclage' && !q.fait) ['w_feuilles', 'p_fleur', 'w_automne', 'o_cristal', 'w_feuilles', 'p_lotus', 'w_automne', 'o_cristal'].forEach((n, i) => {
      const im = img[n]; if (!im) return; const u = (q.t * 0.9 + i / 8) % 1, b = i * 2.4 + q.t * 7, d = q.r * 0.75 * (1 - u), h = 90 * (1 - u * 0.5), w = h * im.width / im.height; g.save(); g.translate(q.x + Math.cos(b) * d, q.y - 60 * (1 - u) + Math.sin(b) * d / PERSPECTIVE); g.rotate(q.t * 9 + i); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
    });
    orig.dessus();
  };

  const elt = (p, t, c, s) => { const x = document.createElement(t); if (c) x.className = c; if (s !== undefined) x.textContent = s; if (p) p.append(x); return x; };

  // ================= Écran de la boutique =================
  const ecran = elt(document.body, 'section'); ecran.id = 'boutique'; ecran.hidden = true; ecran.setAttribute('aria-label', 'Boutique à Glands');
  ecran.innerHTML = '<div class="bq-boite"><h2>Boutique à Glands</h2><p class="bq-solde" aria-live="polite"></p><h3>Ultimes</h3><p class="bq-aide">À choisir après ton personnage, à la place de son ultime.</p><div class="bq-rayon" data-r="ultime"></div><h3>Skins</h3><p class="bq-aide">Ils changent le look, pas la force.</p><div class="bq-rayon bq-skins" data-r="skin"></div></div><div class="bq-pied"><button type="button" class="second bq-retour">Retour</button></div>';
  let origine = null, arme = null; // origine : l'écran d'où l'on vient ; arme : achat en attente de confirmation
  const apercus = {};
  function apercu(k) { const S = SKINS[k]; if (S.dessine) return `img/skin_${k}.webp`; const nom = { maillet: 'h_idle', arc: 'c_idle', baton: 'f_idle' }[S.classe]; return apercus[k] || (img[nom] ? (apercus[k] = rogner(peindre(nom, k))) : ''); }
  function rogner(c) { // enlève le vide au-dessus du chapeau, pour que le chat remplisse la vignette
    const P = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let haut = 0; while (haut < c.height - 1) { let plein = false; for (let x = 0; x < c.width && !plein; x++) plein = P[(haut * c.width + x) * 4 + 3] > 20; if (plein) break; haut++; }
    const r = document.createElement('canvas'); r.width = c.width; r.height = c.height - haut; r.getContext('2d').drawImage(c, 0, -haut); try { return r.toDataURL(); } catch (e) { return ''; }
  }
  function carte(Z, k, O) {
    const c = elt(Z, 'div', 'bq-carte'), a = D.achats.includes(k), im = elt(c, 'img'); im.alt = ''; im.src = SKINS[k] ? apercu(k) : `img/${O.img}.webp`;
    const t = elt(c, 'div', 'bq-texte'); elt(t, 'strong', '', O.nom); elt(t, 'span', '', O.texte); const b = elt(c, 'button', 'bq-bouton'); b.type = 'button'; b.dataset.bq = k; const p = prix(k);
    if (a && SKINS[k]) { const on = D.portes.includes(k); b.textContent = on ? 'Porté ✓' : 'Porter'; b.classList.toggle('second', on); b.onclick = () => { porter(k); Son.jouer('gland'); montrer(k); }; }
    else if (a) { b.textContent = 'Acheté ✓'; b.disabled = true; }
    else if (D.cagnotte < p) { b.textContent = `${nombre(p)} Glands`; b.disabled = true; elt(t, 'em', '', `Il te manque ${nombre(p - D.cagnotte)}.`); }
    else { b.textContent = arme === k ? `Confirmer : ${nombre(p)}` : `${nombre(p)} Glands`; b.classList.toggle('bq-confirme', arme === k); b.onclick = () => { if (arme !== k) { arme = k; Son.jouer('gland'); } else { arme = null; if (acheter(k)) Son.jouer('victoire'); } montrer(k); }; }
  }
  function montrer(focus) {
    lire(); ecran.querySelector('.bq-solde').textContent = `Ta cagnotte : ${nombre(D.cagnotte)} Glands`;
    for (const Z of ecran.querySelectorAll('.bq-rayon')) { Z.textContent = ''; const O = Z.dataset.r === 'ultime' ? ULTIMES : SKINS; for (const k in O) carte(Z, k, O[k]); }
    const b = focus && ecran.querySelector(`[data-bq="${focus}"]:not(:disabled)`); (b || ecran.querySelector('.bq-retour')).focus({ preventScroll: true });
  }
  let avant = [];
  function ouvrir() {
    if (!ecran.hidden) return; encaisser(); origine = ['ecran', 'bilan'].find(i => !$(i).hidden) || null; if (origine) $(origine).hidden = true; arme = null; ecran.hidden = false; ecran.scrollTop = 0; montrer(); avant = null; requestAnimationFrame(manetteRetour);
  }
  function fermer() { if (ecran.hidden) return; ecran.hidden = true; arme = null; if (origine) { $(origine).hidden = false; const b = $(origine).querySelector('.bq-ouvrir'); if (b) b.focus({ preventScroll: true }); } }
  function manetteRetour() { // ◯ ferme la boutique
    if (ecran.hidden && choixEcran.hidden) return; let m = null; try { m = [...navigator.getGamepads()].find(q => q && q.connected); } catch (e) { /* manette refusée */ }
    const b = !!(m && m.buttons[1] && m.buttons[1].pressed); if (b && avant === false) return ecran.hidden ? quitterChoix() : fermer(); avant = b; requestAnimationFrame(manetteRetour);
  }
  ecran.querySelector('.bq-retour').onclick = fermer;
  addEventListener('keydown', e => { if ((!ecran.hidden || !choixEcran.hidden) && e.code === 'Escape') { e.stopImmediatePropagation(); if (ecran.hidden) quitterChoix(); else fermer(); } }, true);

  // ================= Choix de l'ultime, juste après la classe (sauté si rien n'est acheté) =================
  const ultimesDeClasse = {}; // le jeu peut y mettre { maillet: { nom, texte, img }, arc: …, baton: … }
  const choixEcran = elt(document.body, 'section'); choixEcran.id = 'bqChoix'; choixEcran.hidden = true; choixEcran.setAttribute('aria-label', 'Choix de l\'ultime');
  choixEcran.innerHTML = '<div class="bq-boite"><h2>Choisis ton ultime</h2><p class="bq-aide">Il se lance avec le bouton U.</p><div class="bq-rayon"></div></div><div class="bq-pied"><button type="button" class="second bq-retour">Retour</button></div>';
  let suite = null;
  function choisirUltime(partir) {
    suite = partir; choixEcran.hidden = false; choixEcran.scrollTop = 0; const Z = choixEcran.querySelector('.bq-rayon'); Z.textContent = '';
    const classe = DEPARTS[monArme], base = Object.assign({ nom: `Ultime du ${classe.nom}`, texte: 'Celui de ton personnage.', img: classe.img }, ultimesDeClasse[monArme]);
    let focus = null;
    for (const [k, U] of [[null, base], ...Object.keys(ULTIMES).filter(k => D.achats.includes(k)).map(k => [k, ULTIMES[k]])]) {
      const b = elt(Z, 'button', 'bq-carte'); b.type = 'button'; b.dataset.bq = k || 'classe'; const im = elt(b, 'img'); im.alt = ''; im.src = `img/${U.img}.webp`; const t = elt(b, 'span', 'bq-texte'); elt(t, 'strong', '', U.nom); elt(t, 'span', '', U.texte);
      b.onclick = () => { if (performance.now() < verrouArbre) return; lire(); if (k) D.choisi[monArme] = k; else delete D.choisi[monArme]; garder_(); choixEcran.hidden = true; suite(); };
      if (!focus || (D.choisi[monArme] || 'classe') === b.dataset.bq) focus = b;
    }
    verrouArbre = performance.now() + 300; focus.focus({ preventScroll: true }); avant = null; requestAnimationFrame(manetteRetour);
  }
  function quitterChoix() { if (choixEcran.hidden) return; choixEcran.hidden = true; choisirArme(); }
  choixEcran.querySelector('.bq-retour').onclick = quitterChoix;

  // Bouton sur l'écran titre, et rappel sur le bilan de fin
  const bouton = elt(null, 'button', 'second bq-ouvrir', 'Boutique'); bouton.type = 'button'; bouton.onclick = () => { Son.demarrer(); ouvrir(); }; $('musique').after(bouton);
  const ligne = elt(null, 'p', 'bq-ligne'), gain = elt(ligne, 'span'), aller = elt(ligne, 'button', 'second bq-ouvrir', 'Boutique'); aller.type = 'button'; aller.onclick = () => { if (performance.now() >= verrouArbre) ouvrir(); }; $('bchiffres').after(ligne);
  const panneau0 = panneau, bilan0 = ouvrirBilan, partie0 = partie, armurerie0 = choisirArme;
  panneau = (...a) => { panneau0(...a); bouton.hidden = etat === 'pause'; };
  ouvrirBilan = (...a) => { encaisser(); bilan0(...a); lire(); gain.textContent = `+ ${nombre(partieGagne)} Glands · cagnotte : ${nombre(D.cagnotte)}`; };
  const demarrer = a => { encaisser(); partie0(...a); encaisser(); habiller(); };
  partie = (...a) => { lire(); if (Object.keys(ULTIMES).some(k => D.achats.includes(k))) choisirUltime(() => demarrer(a)); else demarrer(a); };
  choisirArme = () => { fermer(); choixEcran.hidden = true; armurerie0(); };
  // Les dessins arrivent après le chargement : on habille dès que le jeu est prêt
  const attendre = setInterval(() => { if ($('jouer').disabled) return; clearInterval(attendre); habiller(); }, 200);

  return { lancer, ultime, ultimesDeClasse, ouvrir, fermer, acheter, porter, habiller, prix, ULTIMES, SKINS, donnees: () => (encaisser(), lire(), JSON.parse(JSON.stringify(D))), // pour la sauvegarde par code
    restaurer(d) { encaisser(); lire(); const n = propre(d); if (n.gagne < D.gagne) return false; D = n; garder_(); habiller(); return true; }, get actifs() { return L; } };
})();
