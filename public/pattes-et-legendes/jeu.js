// Le combat : héros, monstres, commandes, interface. Les arènes sont dans donjon.js ; les vagues, les armes automatiques et l'arbre de compétences dans salves.js.
const TAU = Math.PI * 2, H = Math.hypot, borne = (v, a, b) => Math.max(a, Math.min(b, v)), al = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => H(a.x - b.x, (a.y - b.y) * PERSPECTIVE);
const toile = document.getElementById('jeu'); let g = toile.getContext('2d', { alpha: false });
const $ = id => document.getElementById(id);
const doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
const img = {}, blanc = {};

// ================= État =================
let etat = 'titre', temps = 0, ralenti = 0, arret = 0, banniere = null;
let heros, monstres = [], tirs = [], zones = [], butins = [], libres = [], decor = [], chenes = [], cam = { x: 1214, y: 800, k: 1 };
let compteur = 0, record = 0, chrono = 0; // compteur : coups de la chaîne
let vueL = 1600, vueH = 900, ech = 1, tactile = matchMedia('(pointer: coarse)').matches;
const modeTactile = v => { if (v === tactile) return; tactile = v; document.body.classList.toggle('tactile', v); tailler(); };
document.body.classList.toggle('tactile', tactile);

function nouveauHeros() {
  return { x: 0, y: 0, dos: false, vieMax: HEROS.vie, attaque: HEROS.attaque, critique: HEROS.critique, z: 0, vz: 0, vx: 0, vy: 0, dir: 1, angle: 0, allure: 1, vie: HEROS.vie, vieVue: HEROS.vie, seve: 100, r: 34,
    roule: 0, cdRoule: 0, dr: [1, 0], invul: 0, mal: 0, marche: 0, sort: null, bouclier: false, percutes: new Set(), geste: null, tGeste: 0, pose: 'h_idle', poseT: 0, trace: 0, mort: false, cri: 0 };
}

// ================= Commandes =================
const touches = {}, voulu = {};
let souris = null, manette = null, avantBoutons = [], stick = [0, 0], doigt = null;
const LIENS = { KeyI: 'roulade', Space: 'roulade', ShiftLeft: 'roulade', ShiftRight: 'roulade', KeyJ: 'chene' };
const BOUTONS = { 0: 'roulade', 1: 'chene', 6: 'roulade', 2: 'fusion0', 3: 'fusion1', 5: 'fusion2', 7: 'fusion3', 4: 'fusion4', 12: 'fusion5', 15: 'fusion6', 13: 'fusion7', 14: 'fusion8' };
const TOUCHES_FUSION = ['□', '△', 'R1', 'R2', 'L1', '↑', '→', '↓', '←']; // à la manette
const LETTRES_FUSION = ['K', 'L', 'O', 'U', 'P', 'H', 'Y', 'G', 'T']; // au clavier, autour de I et J (demandé par Maxime) : mêmes places en AZERTY et en QWERTY ; 1 à 9 marchent aussi
LETTRES_FUSION.forEach((l, i) => { LIENS['Key' + l] = 'fusion' + i; });
for (let i = 0; i < 9; i++) LIENS['Digit' + (i + 1)] = LIENS['Numpad' + (i + 1)] = 'fusion' + i;
const demander = a => { voulu[a] = a === 'roulade' ? 0.18 : 0.45; }; // une touche pressée un peu tôt est gardée en mémoire
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey) return;
  modeTactile(false);
  Son.demarrer();
  if (e.key.toLowerCase() === 'm' && !e.repeat) { basculerMusique(); return; }
  if (etat !== 'jeu') { if (!e.repeat && toucheMenu(e.code)) e.preventDefault(); return; }
  touches[e.code] = true;
  if (LIENS[e.code] || e.code.startsWith('Arrow')) e.preventDefault();
  if (e.repeat) return;
  if (LIENS[e.code]) demander(LIENS[e.code]);
  if (e.code === 'Escape') pause();
  if (e.code === 'KeyF') fusionLibre();
  if (e.code === 'KeyN') annoncer(Son.couper() ? 'Son coupé' : 'Son activé', 1);
});
addEventListener('keyup', e => { touches[e.code] = false; });
addEventListener('blur', () => { for (const k in touches) touches[k] = false; souris = null; for (const k in appuis) delete appuis[k]; doigt = null; }); // pas de pause ici : une dictée, une notification ou une autre fenêtre prennent le clavier un instant
document.addEventListener('visibilitychange', () => { if (document.hidden && etat === 'jeu') pause('(L\'onglet était caché.)'); });
const versMonde = e => ({ x: cam.x + (e.clientX - innerWidth / 2) * vueL / innerWidth, y: cam.y + (e.clientY - innerHeight / 2) * vueH / innerHeight });
toile.addEventListener('contextmenu', e => e.preventDefault());
toile.addEventListener('pointerdown', e => {
  if (etat !== 'jeu') return;
  e.preventDefault(); Son.demarrer();
  if (e.pointerType === 'touch') { modeTactile(true); return toucher(e); }
  const c = caseSous(e.clientX, e.clientY);
  if (c === 'forge') return fusionLibre();
  if (c) return demander(c);
  souris = versMonde(e); demander('chene');
});
// Au doigt : l'analogue naît sous le pouce gauche, les boutons sont à droite.
const appuis = {}; // boutons tenus : doigt → action
function poserAnalogue(e) { doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; }
function toucher(e) {
  const c = caseSous(e.clientX, e.clientY);
  if (c === 'pause') return pause();
  if (c === 'forge') return fusionLibre();
  if (c) { appuis[e.pointerId] = c; demander(c); } else if (!doigt && e.clientX < innerWidth * 0.5) poserAnalogue(e);
}
addEventListener('pointermove', e => {
  // Le pouce resté posé pendant le choix d'une carte retrouve l'analogue sans se lever
  if (e.pointerType === 'touch' && !doigt && etat === 'jeu' && !appuis[e.pointerId] && e.target === toile && e.clientX < innerWidth * 0.5) poserAnalogue(e);
  if (doigt && e.pointerId === doigt.id) { doigt.dx = e.clientX - doigt.x; doigt.dy = e.clientY - doigt.y; } else if (souris) souris = versMonde(e); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { delete appuis[e.pointerId]; if (doigt && e.pointerId === doigt.id) doigt = null; else if (e.pointerType !== 'touch') souris = null; });

// Les pages web n'ont droit au son qu'après un geste : le premier clic, où qu'il soit, lance la musique du titre
addEventListener('pointerdown', () => Son.demarrer(), true);

function lireManette() {
  let l = []; try { l = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { /* manette refusée par la page hôte */ }
  const m = l.find(q => q && q.connected); stick = [0, 0];
  if (!m) { manette = null; return; }
  const b = m.buttons.map(q => q.pressed || q.value > 0.4), neuf = i => b[i] && !avantBoutons[i];
  if (b.some(Boolean) || H(m.axes[0], m.axes[1]) > 0.3) { manette = m; modeTactile(false); }
  const n = H(m.axes[0] || 0, m.axes[1] || 0);
  if (n > 0.2) stick = [m.axes[0] / Math.max(1, n), m.axes[1] / Math.max(1, n)];
  if (etat === 'jeu') { for (const i in BOUTONS) if (neuf(i)) demander(BOUTONS[i]); if (neuf(9)) pause('(Bouton Options de la manette.)'); else if (neuf(8)) fusionLibre(); }
  else manetteMenu(neuf, stick);
  avantBoutons = b;
}
function direction() {
  const t = (...k) => k.some(c => touches[c]);
  let x = (t('KeyD', 'ArrowRight') ? 1 : 0) - (t('KeyA', 'ArrowLeft') ? 1 : 0), y = (t('KeyS', 'ArrowDown') ? 1 : 0) - (t('KeyW', 'ArrowUp') ? 1 : 0);
  if (stick[0] || stick[1]) [x, y] = stick;
  if (doigt && H(doigt.dx, doigt.dy) > 10) { x = doigt.dx / 46; y = doigt.dy / 46; }
  const n = H(x, y); return n > 1 ? [x / n, y / n] : [x, y];
}

// ================= Combat du héros =================
function viser(portee) {
  const [dx, dy] = direction(); let a = dx || dy ? Math.atan2(dy, dx) : heros.angle;
  if (souris) a = Math.atan2(souris.y - heros.y, souris.x - heros.x);
  let meilleur = null, note = 1e9;
  for (const m of monstres) { if (m.apparition > 0) continue; const d = dist(heros, m), b = Math.atan2(m.y - heros.y, m.x - heros.x), e = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))); if (d - m.r < portee && e < (dx || dy || souris ? 1.1 : 3.2)) { const n = d + e * 130; if (n < note) { note = n; meilleur = m; } } }
  if (meilleur) a = Math.atan2(meilleur.y - heros.y, meilleur.x - heros.x);
  heros.angle = a; if (Math.abs(Math.cos(a)) > 0.12) heros.dir = Math.cos(a) < 0 ? -1 : 1;
  return meilleur;
}
function frapper(x, y, portee, angle, ouverture, puissance, o = {}) {
  let n = 0;
  for (const m of [...monstres]) {
    if (m.mort || m.apparition > 0) continue;
    const d = H(m.x - x, (m.y - y) * PERSPECTIVE);
    if (d > portee + m.r) continue;
    if (ouverture < 360 && d > m.r + 20) { const b = Math.atan2(m.y - y, m.x - x), e = Math.abs(Math.atan2(Math.sin(b - angle), Math.cos(b - angle))); if (e > ouverture * Math.PI / 360) continue; }
    blesser(m, puissance, x, y, o); n++;
  }
  for (const d of decor) if (d.vie > 0 && H(d.x - x, (d.y - y) * PERSPECTIVE) < portee + (d.r || 10)) casser(d);
  return n;
}
function casser(d) {
  if (d.herbe) { d.vie = 0; d.casse = true; Fx.feuilles(d.x, d.y, 30, 14, 240); if (Math.random() < 0.35) lacher(d.x, d.y, 1); return; }
  if (d.bois) { ouvrir(d); return; }
  d.vie--; d.choc = 0.25; Son.jouer('cristal'); Fx.etincelles(d.x, d.y, 60, 14, '90,240,255', 460);
  if (d.vie <= 0) { d.casse = true; Fx.briser(img[d.img], d.x, d.y, 0, d.h * img[d.img].width / img[d.img].height, d.h, false, 0, 0); Fx.onde(d.x, d.y, 180, '90,240,255'); Fx.braises(d.x, d.y, 90, 30, '90,240,255'); lacher(d.x, d.y, 5); if (heros.vie < heros.vieMax) lacher(d.x, d.y, 1, 'soin'); }
}
function ouvrir(d) { // vase, caisse ou coffre : il éclate et son contenu tombe au sol
  const C = CASSABLES[d.img], im = img[d.img], xpGland = C.xp * NIVEAUX.besoin(niveauChat) / C.glands / (1 + 0.1 * (vague - 1)); d.vie = 0; d.casse = true; Son.jouer(C.tresor ? 'cristal' : 'touche');
  Fx.briser(im, d.x, d.y, 0, d.h * im.width / im.height, d.h, false, 0, 0); Fx.fumee(d.x, d.y, 6); Fx.cailloux(d.x, d.y, C.tresor ? 16 : 8, C.tresor ? 420 : 300, C.eclats);
  if (C.tresor) { Fx.colonne(d.x, d.y, 70, 420, '255,214,90', 0.7); Fx.onde(d.x, d.y, 210, '255,214,90', 0.45, 26); Fx.etincelles(d.x, d.y, 60, 26, '255,230,120', 520); }
  const fruit = Math.random() < C.chance; if (!fruit || Math.random() < C.avec) lacher(d.x, d.y, C.glands, 'gland', xpGland); if (fruit) lacher(d.x, d.y, 1, 'soin', 0, C.vie);
}
// Tout ce qui se casse à moins de r du point
const casserAutour = (x, y, r) => { for (const d of decor) if (d.bois && !d.casse && Math.abs(d.x - x) < r + d.r && H(d.x - x, (d.y - y) * PERSPECTIVE) < r + d.r) casser(d); };
let grosCoup = 0;
const fragile = m => (m.garde ? MONSTRES.cartox.garde.reduit : 1) * (m.age > EPUISE.debut ? EPUISE.hausse ** (m.age - EPUISE.debut) : 1);
function blesser(m, puissance, x, y, o) {
  const crit = Math.random() < heros.critique, v = Math.round(heros.attaque * coupTalent(m) * (1 + bonusChaine()) * puissance * maitrise(source) * (crit ? 1.7 + talent('critfort') : 1) * (m.gel > 0 ? 1 + talent('gel') + EFFETS.glace * (acquis.orbeglace || 0) : 1) * al(0.92, 1.08) * fragile(m)); m.dort = false;
  compterDegats(m, v); m.vie -= v; mesures.d += v; m.flash = 0.11; m.vu = 3; m.secoue = 0.18;
  const n = Math.max(1, H(m.x - x, m.y - y)), ux = (m.x - x) / n, uy = (m.y - y) / n, k = (o.recul || 0) * m.c.poids;
  m.kx += ux * k; m.ky += uy * k;
  if (o.etourdit) m.etourdi = Math.max(m.etourdi, m.c.boss ? o.etourdit * 0.35 : o.etourdit);
  if (m.arme > 0 && !m.c.boss && (o.recul > 400 || o.etourdit)) { m.arme = 0; m.zone && (m.zone.fini = true); m.repos = 0.7; }
  const z = m.z + m.h * 0.45; if (tactile) grosCoup = Math.max(v, grosCoup * 0.997); // sur téléphone, seuls les plus gros chiffres s'affichent
  Fx.etoile(m.x - ux * m.r * 0.4, m.y, z, crit ? 120 : m.c.petit ? 66 : 82, crit ? '255,170,60' : '255,240,170'); Fx.etincelles(m.x, m.y, z, m.c.petit ? 4 : crit ? 18 : 9);
  if (!tactile || crit && !m.c.petit || m.c.boss && Math.random() < 0.35 || m.c.elite && Math.random() < 0.35 || v > grosCoup * 0.8) Fx.texte(nombre(v), m.x, m.y - m.z - m.h * 0.85, m.garde ? { r: 25, c: '#bfe6ff', d: 0.7 } : crit ? { r: 46, c: '#ff9a1f', d: 0.95 } : { r: 30, c: '#ffe45c', d: 0.7 });
  if (compteur < CHAINE.paliers.at(-1) && CHAINE.paliers.includes(++compteur)) palierChaine(); record = Math.max(record, compteur);
  if (o.element) toucheElement(m, o.element); if (m.vie > 0 && !o.sec && (o.effets || ARMES[source])) poserEffets(m, v, puissance, o.effets ? 1 : EFFETS.autres); effetsArme(m, v);
  if (m.vie <= 0 && !m.mort) tuer(m, ux, uy);
}
function tuer(m, ux, uy) { if (talent('moisson') && heros.vie > 0 && dist(m, heros) < 340) soigner(heros.vieMax * talent('moisson'), 'moisson');
  m.mort = true; if (m.zone) m.zone.fini = true;
  Son.jouer('eclate');
  const s = img[m.image], w = m.h * s.width / s.height;
  tues++;
  Fx.briser(s, m.x, m.y, m.z, w, m.h, m.dir > 0, ux, uy, m.c.petit ? 3 : 5); if (!m.c.petit) Fx.onde(m.x, m.y, m.r * 3.4); Fx.braises(m.x, m.y, m.r * 1.3, m.c.boss ? 70 : m.c.petit ? 4 : 14); Fx.fumee(m.x, m.y, m.c.petit ? 2 : 6, '230,220,190', m.r);
  lacher(m.x, m.y, m.c.or + (m.c.elite ? 20 : 0));
  if (Math.random() < (m.c.petit ? SOINS.petit : SOINS.grand) && !m.c.boss && butins.filter(b => b.k === 'soin').length < 2 * SOINS.max) lacher(m.x, m.y, 1, 'soin');
  if (m.c.division) for (const d of [-1, 1]) { const p = creer(m.c.division, m.x + d * 46, m.y); p.apparition = 0; p.kx = d * 420; p.repos = 0.7; }
  if (m.c.animal) liberer(m.x, m.y);
  if (m.c.eclatement && zones.length < 30) zone({ qui: m.type + ':éclatement', x: m.x, y: m.y, r: 95, d: 0.45, degats: m.c.eclatement });
  if (m.c.explose) zone({ qui: m.type + ':explosion', x: m.x, y: m.y, r: 175, d: 0.75, degats: 16, toxique: true, c: '140,255,60' });
  if (!m.c.boss && !enExplosion && Math.random() < talent('explosion')) eclatements.push({ x: m.x, y: m.y, t: 0.12 });
  if (m.revenant) revenantVaincu(m); else if (m.c.boss) {
    for (const n of ['n_renard', 'n_lapin', 'n_herisson', 'n_grenouille', 'n_renard', 'n_lapin']) liberer(m.x + al(-70, 70), m.y + al(-40, 40), n);
    for (const a of monstres) if (a !== m && !a.mort) { a.vie = 0; tuer(a, 0, 0); }
    zones = []; tirs = []; Fx.flash(0.9); Fx.secouer(32); Fx.fissure(m.x, m.y, 420); Fx.colonne(m.x, m.y, 190, 900, '255,230,130', 1.2); Son.jouer('enorme'); ralenti = 1.1; gardienVaincu(m);
  }
}
function lacher(x, y, n, k = 'gland', xpUn = 1, part = SOINS.part) { if (k === 'gland' && butins.length > 170) { gagnerXp(n * xpUn); empocher(n); return; } for (let i = 0; i < n; i++) { const a = al(0, TAU), s = al(90, 340); butins.push({ k, xp: xpUn, part, x, y, z: 20, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, vz: al(260, 460), t: 0 }); } }
function liberer(x, y, n) {
  n = n || ['n_renard', 'n_herisson', 'n_lapin', 'n_grenouille'][Math.floor(Math.random() * 4)];
  const d = x > heros.x ? 1 : -1; if (libres.length > 12) return;
  libres.push({ n, x, y, d, t: 0, v: al(250, 340), vy: al(-70, 70) }); Fx.texte('Merci !', x, y - 110, { r: 27, c: '#c9ff8a', d: 1.4 });
}
function toucherHeros(v, x, y, force = 420, qui = 'inconnu') {
  const h = heros; if (h.invul > 0 || h.mort || etat !== 'jeu') return false;
  if (choix || esquiver()) return false; v = Math.round(v * 10 * VAGUES.departDegats * croissance('degats', vague) * FAILLE.degats ** faille * resistance() * (qui && affaibli(qui) ? 0.75 : 1) * (h.vie < h.vieMax * 0.4 ? 1 - talent('dernier') : 1)); if (h.bouclier) { briserBouclier(); return false; } if (pareBouclier()) return false; compterCoup(qui, v); h.vie -= v; if (v >= h.vieMax * CHAINE.perte) casserChaine(); riposter(); h.mal = 0.3; h.invul = 0.55;
  const n = Math.max(1, H(h.x - x, h.y - y)); h.vx = (h.x - x) / n * force; h.vy = (h.y - y) / n * force * 0.7;
  Fx.secouer(13); Fx.flash(0.28, '255,50,40'); Fx.texte('-' + nombre(v), h.x, h.y - 160, { r: 36, c: '#ff6a55' }); Son.jouer('mal'); arret = 0.05;
  if (h.vie <= 0) { if (secondeVie()) return true; h.vie = 0; h.mort = true; h.tMort = 1.3; ralenti = 1.2; } // le bilan s'ouvre dans avancer()
  return true;
}

const esquiveClasse = () => DEPARTS[monArme].vol || HEROS.roulade; // la roulade, ou le vol du Hibou
function majHeros(dt) {
  const h = heros, [dx, dy] = direction();
  for (const k in voulu) voulu[k] -= dt;
  const veut = k => voulu[k] > 0, pris = k => { voulu[k] = 0; };
  for (const k of ['invul', 'mal', 'cdRoule', 'cri', 'froid']) h[k] = Math.max(0, (h[k] || 0) - dt); if (h.froid > 0 && Math.random() < 0.3) Fx.braises(h.x, h.y - 40, 40, 1, '180,235,255');
  h.vieVue += (h.vie - h.vieVue) * Math.min(1, dt * 7); h.poseT += dt;
  const avantZ = h.z; if (h.z > 0 || h.vz > 0) { h.vz -= 2600 * dt; h.z += h.vz * dt; if (h.z <= 0) { h.z = 0; h.vz = 0; } }
  if (h.mort) { h.x += h.vx * dt; h.y += h.vy * dt; h.vx *= 0.92; h.vy *= 0.92; garder(h); return; }

  if (veut('roulade') && h.cdRoule <= 0 && !h.sort && h.roule <= 0) {
    pris('roulade'); const E = esquiveClasse(); h.roule = E.duree; h.cdRoule = E.recharge / talent('roulade'); h.percutes.clear(); h.z = 0; h.vz = 0; h.invul = Math.max(h.invul, E.duree + 0.06 + talent('esquive')); if (talent('trainee')) poserRonces(h.x, h.y);
    h.dr = dx || dy ? [dx / H(dx, dy), dy / H(dx, dy)] : [h.dir, 0]; if (h.dr[0]) h.dir = h.dr[0] < 0 ? -1 : 1; h.angle = Math.atan2(h.dr[1], h.dr[0]); Son.jouer('roulade'); Fx.fumee(h.x, h.y, 7); Fx.feuilles(h.x, h.y, 20, 6);
  }
  let vx = 0, vy = 0;
  if (h.roule > 0) {
    const E = esquiveClasse(); h.roule -= dt; casserAutour(h.x, h.y, 46); const v = E.vitesse * (0.45 + 0.55 * h.roule / E.duree); vx = h.dr[0] * v; vy = h.dr[1] * v * 0.8; h.pose = 'h_roll'; h.trace -= dt; if (E.haut) Hibou.voler(E);
    percuter();
  } else if (h.sort) {
    h.tSort += dt; const t = h.tSort;
    if (h.sort === 'chene') { h.pose = 'a_cri'; if (t > 0.75) h.sort = null; }
    else { h.pose = 'a_sol'; if (t > 0.17) { h.sort = null; h.invul = Math.max(h.invul, 0.3); } } // arrivée au sol
  } else {
    h.tGeste -= dt; if (h.mal > 0.12) { vx = h.vx; vy = h.vy; h.vx *= 0.9; h.vy *= 0.9; }
    const v = HEROS.vitesse * (h.froid > 0 ? 0.6 : 1) * h.allure; vx += dx * v; vy += dy * v * 0.8;
    if (dx || dy) { h.angle = Math.atan2(dy, dx); if (Math.abs(dx) > 0.15) h.dir = dx < 0 ? -1 : 1; const a = Math.floor(h.marche) % 6; h.marche += dt * 15 * H(dx, dy); const b = Math.floor(h.marche) % 6; h.pose = 'r' + (b + 1); if (a !== b && (b === 0 || b === 3)) Fx.fumee(h.x, h.y, 2, '205,190,140', 16, 50); }
    else { h.pose = h.cri > 0 ? 'a_cri' : 'h_idle'; h.marche = 0; }
  }
  if (!h.sort && h.roule <= 0) { if (veut('chene')) { pris('chene'); Ultime.lancer(); } else for (let i = 0; i < 9; i++) if (veut('fusion' + i)) { pris('fusion' + i); Speciale.lancer(i); break; } }
  if (h.tGeste > 0 && !h.sort && h.roule <= 0) h.pose = h.geste;
  h.dos = Math.sin(h.angle) < -0.3;
  h.x += vx * dt; h.y += vy * dt; garder(h);
  for (const d of decor) if (d.herbe && !d.casse && dist(h, d) < 46) d.choc = Math.max(d.choc || 0, 0.3);
}

// ================= Monstres =================
function creer(type, x, y) { // plus solides à chaque vague
  const c = MONSTRES[type], e = 10 * VAGUES.departVie * croissance('vie', vague) * FAILLE.vie ** faille, b = e * (c.boss ? Math.min(VAGUES.vieGardien[1], VAGUES.vieGardien[0] + 0.015 * vague) : 1);
  const m = { type, c, image: c.img[Math.floor(Math.random() * c.img.length)], x, y, z: c.vole || 0, vole: !!c.vole, h: c.h, r: c.r, vie: c.vie * (c.boss || c.elite ? b : e), vieMax: c.vie * (c.boss || c.elite ? b : e), poly: plan[0] && plan[0].poly, dir: -1, kx: 0, ky: 0, arme: 0, repos: al(0.3, 1.2), etourdi: 0, pris: 0, flash: 0, secoue: 0, vu: 0,
    phase: al(0, TAU), apparition: c.boss ? 1.5 : 0.55, tour: Math.random() < 0.5 ? 1 : -1, n: 0, elan: 0 };
  monstres.push(m); return m;
}
const auteur = m => m.type + (m.att ? ':' + m.att : ''); // qui attaque, et avec quel coup : sert au bilan de fin de partie
let acteur = null;
function zone(o) { const z = Object.assign({ t: 0, k: 'rond', plein: true, qui: acteur ? auteur(acteur) : 'inconnu' }, o); if (acteur && acteur.revenant && z.degats) z.degats *= RETOURS.degats; zones.push(z); return z; }
function eclaterZone(z) {
  if (z.k === 'anneau') return; if (z.pousse) POUSSES[z.pousse](z);
  if (z.k === 'cone' || z.k === 'rect') { if (z.feu) return; if (z.vent) Son.jouer('gros'); if (dansZone(z)) toucherHeros(z.degats, z.x, z.y, z.force || 420, z.qui); return; }
  const touche = dist(heros, z) < z.r + heros.r * 0.4; if (touche && z.froid) { heros.froid = z.froid; Fx.texte('Gelé !', heros.x, heros.y - 190, { r: 32, c: '#bfeaff', d: 0.9 }); } if (touche) toucherHeros(z.degats, z.x, z.y, z.force || 420, z.qui);
  Fx.onde(z.x, z.y, z.r * 1.15, z.c || '255,120,60', 0.4, 22); Fx.fumee(z.x, z.y, Math.round(z.r / 14), '200,178,130', z.r * 0.3, z.r * 1.8);
  if (z.toxique) { flaques.push({ qui: z.qui, x: z.x, y: z.y, r: z.r * 0.72, t: 0, d: 4.5 }); Fx.braises(z.x, z.y, z.r * 0.8, 24, '150,255,70'); Son.jouer('gros'); }
  else if (z.eclair) { Son.jouer('eclair'); for (let i = 0; i < 6; i++) { const a = al(0, TAU); Fx.foudre(z.x, z.y - 70, z.x + Math.cos(a) * z.r, z.y + Math.sin(a) * z.r * 0.65); } Fx.etincelles(z.x, z.y, 50, 14, '150,255,110'); }
  else if (z.r > 100) { Son.jouer('gros'); Fx.secouer(z.r / 17); Fx.fissure(z.x, z.y, z.r * 0.8, '255,120,50'); Fx.cailloux(z.x, z.y, Math.round(z.r / 14), 380); }
  else Son.jouer('touche');
}
function majMonstres(dt) {
  const h = heros; let assauts = 0; const gardes = monstres.filter(m => m.type === 'cartox' && !m.mort && m.apparition <= 0 && m.etourdi <= 0); for (const m of monstres) if (m.c.petit && m.arme > 0) assauts++;
  for (const m of monstres) {
    if (!m.c.petit && m.vie < m.vieMax) { m.age = (m.age || 0) + dt; if (m.age > EPUISE.debut && !m.las && (m.c.boss || m.c.elite)) { m.las = true; annoncer(`${m.c.nom} s'épuise`, 2.2, 'Tes coups lui font de plus en plus mal'); } }
    m.garde = !m.c.boss && !m.c.elite && gardes.some(q => q !== m && dist(q, m) < q.c.garde.rayon);
    const c = m.c; m.phase += dt; m.flash = Math.max(0, m.flash - dt); m.secoue = Math.max(0, m.secoue - dt); m.vu = Math.max(0, m.vu - dt); m.elan = Math.max(0, m.elan - dt);
    m.x += m.kx * dt; m.y += m.ky * dt * 0.8; if (!etatElement(m, dt)) continue; if (m.saut > 0) { m.saut -= dt; m.x += m.sautV[0] * dt; m.y += m.sautV[1] * dt; } const f = Math.exp(-6.5 * dt); m.kx *= f; m.ky *= f; garder(m);
    const G = GARDIENS[m.type]; if (G && !(m.apparition > 0.1)) { acteur = m; if (G.maj && G.maj(m, dt)) continue; }
    if (m.apparition > 0) { m.apparition -= dt; continue; } if (m.occupe > 0) { m.occupe -= dt; m.dir = heros.x > m.x ? 1 : -1; continue; }
    if (m.etourdi > 0) { m.etourdi -= dt; if (!m.arme) continue; }
    const d = dist(m, h), ux = (h.x - m.x) / Math.max(1, H(h.x - m.x, h.y - m.y)), uy = (h.y - m.y) / Math.max(1, H(h.x - m.x, h.y - m.y));
    if (c.soin || c.piege) { majSoutien(m, dt, d); continue; } if (m.aspire > 0) { aspirer(m, dt, d); continue; }
    if (m.arme > 0) {
      m.arme -= dt; if (m.suivre && m.zone && m.arme > 0.35) { m.zone.x += (h.x - m.zone.x) * dt * 3; m.zone.y += (h.y - m.zone.y) * dt * 3; }
      if (m.arme <= 0) attaquer(m, ux, uy); continue;
    }
    if (c.boss) m.dir = h.x > m.x ? 1 : -1; else if (Math.abs(h.x - m.x) > 20) m.dir = h.x > m.x ? 1 : -1;
    m.repos -= dt; if (m.pris > 0) { m.pris -= dt; if (d > c.portee) continue; }
    if (h.mort) continue;
    if (m.repos <= 0 && (!c.tireur || Math.abs(m.x - cam.x) < vueL / 2 - 20 && Math.abs(m.y - cam.y) < vueH / 2 - 20) && d < c.portee + (c.boss ? 900 : m.type === 'ferraille' ? 420 : 0) && dedansPoly(h.x, h.y, m.poly) && Danger.peut(m) && !(c.petit && assauts >= VAGUES.assauts + Math.floor(vague / 2))) { armer(m, d); Danger.annonce(m); if (c.petit) assauts++; continue; }
    if (m.pris > 0) continue;
    let vx = ux, vy = uy;
    if (c.tireur && d < 360) { vx = -ux * 0.7 - uy * m.tour * 0.6; vy = -uy * 0.7 + ux * m.tour * 0.6; }
    else if (Danger.cache(m)) { /* il s'approche jusqu'à être à l'écran, sans quoi il n'attaque pas */ }
    else if (d < c.portee * 0.8 || (c.type !== 'capsule' && m.repos > 0 && d < c.portee * 1.15)) { vx = -uy * m.tour * 0.45; vy = ux * m.tour * 0.45; }
    for (const a of monstres) if (a !== m) { const n = dist(a, m), e = (a.r + m.r) * 0.95; if (n < e && n > 0.1) { vx += (m.x - a.x) / n * (1 - n / e) * 2.4; vy += (m.y - a.y) / n * (1 - n / e) * 2.4; } }
    const v = (m.gel > 0 ? 0.4 : 1) * c.vitesse * (c.boss && m.vie < m.vieMax / 2 ? 1.5 : 1); m.x += vx * v * dt; m.y += vy * v * dt * 0.8; garder(m);
  }
  monstres = monstres.filter(m => !m.mort);
}
function armer(m, d) {
  acteur = m; const c = m.c, h = heros; m.arme = c.arme; m.armeMax = c.arme; m.zone = null; m.suivre = false;
  if (m.type === 'dragon') return armerDragon(m, d); if (m.type === 'sylphe') return armerSylphe(m); if (GARDIENS[m.type]) return GARDIENS[m.type].armer(m);
  if (m.type === 'ferraille' && ++m.n % 2 === 0) { m.att = 'rayon'; m.angle = Math.atan2((h.y - m.y) * PERSPECTIVE, h.x - m.x); m.zone = zone({ k: 'rect', x: m.x, y: m.y, angle: m.angle, long: 1100, large: 100, d: m.arme, degats: c.degats, proprio: m }); return; } if (m.type === 'ferraille') m.att = 'poing';
  if (c.fonce) { m.angle = Math.atan2((h.y - m.y) * PERSPECTIVE, h.x - m.x); m.zone = zone({ k: 'rect', x: m.x, y: m.y, angle: m.angle, long: c.fonce, large: c.large || 96, d: m.arme, degats: c.degats, proprio: m }); return; }
  if (c.ligne || c.jet) { m.angle = Math.atan2((h.y - m.y) * PERSPECTIVE, h.x - m.x); m.zone = zone(c.ligne ? { k: 'rect', x: m.x, y: m.y, angle: m.angle, long: c.ligne, large: 74, d: m.arme, degats: c.degats, proprio: m, pousse: 'foudre' } : { k: 'cone', vent: true, x: m.x, y: m.y, angle: m.angle, ouv: 0.9, r: c.jet, d: m.arme, degats: c.degats, proprio: m, force: 800 }); return; }
  if (c.saute) { const k = Math.min(1, 330 / Math.max(1, d)); m.zone = zone({ x: m.x + (h.x - m.x) * k, y: m.y + (h.y - m.y) * k, r: c.zone * 0.75, d: m.arme + 0.3, degats: c.degats, proprio: m }); m.elanVers = [m.zone.x, m.zone.y]; return; }
  if (c.boss) {
    const fache = m.vie < m.vieMax / 2; m.arme = m.armeMax = fache ? 0.72 : 0.98; m.n++;
    m.att = d > 520 ? 'pluie' : ['poing', 'onde', 'poing', 'pluie'][m.n % 4]; if (m.n % 7 === 0) m.att = 'appel';
    if (m.att === 'poing') { m.zone = zone({ x: h.x, y: h.y, r: c.zone * 0.8, d: m.arme, degats: c.degats, proprio: m }); m.suivre = true; }
    if (m.att === 'onde') m.zone = zone({ x: m.x, y: m.y, r: 210, d: m.arme, degats: c.degats, proprio: m });
    if (m.att === 'pluie') { for (let i = 0; i < (fache ? 11 : 7); i++) { const p = { x: i ? h.x + al(-430, 430) : h.x, y: i ? h.y + al(-270, 270) : h.y, r: 20 }; garder(p); zone({ x: p.x, y: p.y, r: 92, d: 0.95 + i * 0.13, degats: 12, tombe: ['#7ac943', '#ff4f8b', '#ffd23f', '#29c4d6'][i % 4] }); } }
    return;
  }
  if (c.tireur) return;
  if (m.type === 'capsule') { m.zone = zone({ x: m.x + (h.x - m.x) * 0.8, y: m.y + (h.y - m.y) * 0.8, r: c.zone * 0.62, d: m.arme, degats: c.degats, proprio: m, force: 200 }); m.elanVers = [m.zone.x, m.zone.y]; return; }
  const k = m.type === 'pile' ? 0 : 0.55; m.zone = zone({ x: m.x + (h.x - m.x) * k, y: m.y + (h.y - m.y) * k, r: c.zone * 0.8, d: m.arme, degats: c.degats, proprio: m, froid: c.froid, toxique: c.toxique, eclair: c.eclair, c: c.eclair ? '150,255,110' : c.froid ? '170,235,255' : null });
}
function attaquer(m, ux, uy) {
  acteur = m; const c = m.c; m.arme = 0; m.repos = c.repos * al(0.8, 1.25); m.elan = 0.35;
  if (m.type === 'capsule' && m.elanVers) { m.kx = (m.elanVers[0] - m.x) * 5; m.ky = (m.elanVers[1] - m.y) * 5; }
  if (m.type === 'dragon') return attaquerDragon(m); if (m.type === 'sylphe') return attaquerSylphe(m); if (GARDIENS[m.type]) { if (fache(m)) m.repos *= 0.65; m.elan = 0.55; return GARDIENS[m.type].attaquer(m); }
  if (c.fonce) { Son.jouer('lancer'); m.kx = Math.cos(m.angle) * c.fonce * 5.2; m.ky = Math.sin(m.angle) / PERSPECTIVE * c.fonce * 6.5; Fx.fumee(m.x, m.y, 8); }
  if (m.att === 'rayon') { rayons.push({ x: m.x, y: m.y, h: m.h * 0.42, angle: m.angle, t: 0, d: 0.32, large: 100, long: 1100 }); Son.jouer('eclair'); Son.jouer('gros'); Fx.secouer(13); }
  if (c.jet) for (let i = 0; i < 16; i++) { const a = m.angle + al(-0.4, 0.4), r = al(50, c.jet * 0.8); Fx.fumee(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r / PERSPECTIVE, 1, '245,250,255', 46, 200); }
  if (c.saute && m.elanVers) { m.saut = m.sautD = 0.3; m.sautV = [(m.elanVers[0] - m.x) / 0.3, (m.elanVers[1] - m.y) / 0.3]; }
  if (c.tireur) { Son.jouer('tir'); const a = Math.atan2(uy, ux); for (const e of c.salve ? [0] : c.feu ? [-0.12, 0.12] : [-0.24, 0, 0.24]) tirs.push({ k: 'orbe', qui: auteur(m), x: m.x + ux * 50, y: m.y + uy * 30, z: 70, vx: Math.cos(a + e) * 370, vy: Math.sin(a + e) * 330, reste: 2.6, r: 20, t: 0, degats: c.degats, feu: c.feu }); }
  if (c.boss) {
    const fache = m.vie < m.vieMax / 2; if (fache) m.repos *= 0.6;
    if (m.att === 'onde') { zone({ k: 'anneau', x: m.x, y: m.y, r: 200, v: 520, max: 1000, d: 9, degats: 16 }); if (fache) setTimeout(() => { if (!m.mort && etat === 'jeu') zone({ k: 'anneau', qui: 'boss:onde', x: m.x, y: m.y, r: 120, v: 520, max: 1000, d: 9, degats: 16 }); }, 480); }
    if (m.att === 'appel') { meute(donjon.petits[0], 12); Son.jouer('boss'); }
  }
}
function majZones(dt) {
  for (const z of zones) {
    if (z.fini) continue; if (z.proprio && z.proprio.mort) { z.fini = true; continue; }
    if (z.attend > 0) { z.attend -= dt; if (z.attend > 0) continue; if (z.vise) { z.x = heros.x; z.y = heros.y; } if (z.vise && z.k === 'rect') { z.x -= Math.cos(z.angle) * z.long / 2; z.y -= Math.sin(z.angle) / PERSPECTIVE * z.long / 2; } }
    else if (z.vise && !z.t && z.k === 'rect') { z.x -= Math.cos(z.angle) * z.long / 2; z.y -= Math.sin(z.angle) / PERSPECTIVE * z.long / 2; }
    z.t += dt; if (ZONES[z.k]) { ZONES[z.k].maj(z, dt); continue; }
    if (z.k === 'anneau') { z.r += z.v * dt; const d = dist(heros, z); if (Math.abs(d - z.r) < 30 && !z.touche && heros.z < 50) z.touche = toucherHeros(z.degats, z.x, z.y, 420, z.qui); if (z.r > z.max) z.fini = true; if (z.feu) { for (let i = 0; i < 5; i++) { const a = al(0, TAU); Fx.flamme(z.x + Math.cos(a) * z.r, z.y + Math.sin(a) * z.r / PERSPECTIVE, 10, 1, 24); } } else if (Math.random() < 0.7) { const a = al(0, TAU); Fx.fumee(z.x + Math.cos(a) * z.r, z.y + Math.sin(a) * z.r * 0.68, 1, '255,150,90', 26, 40); } }
    else if (z.t >= z.d) { z.fini = true; eclaterZone(z); }
  }
  zones = zones.filter(z => !z.fini);
}
function majTirs(dt) {
  for (const t of tirs) {
    source = t.src; enEffet = !!t.seul; t.t += dt; t.reste -= dt; t.x += t.vx * dt; t.y += t.vy * dt;
    if (t.k === 'fleche') volerFleche(t);
    else if (t.k === 'rosee') volerRosee(t);
    else if (t.k === 'feuille') {
      for (const m of monstres) if (!m.mort && m.apparition <= 0 && !t.vus.has(m) && dist(t, m) < t.r + m.r) { t.vus.add(m); blesser(m, t.p, t.x, t.y, { recul: 90 }); }
      casserAutour(t.x, t.y, t.r);
    } else if (t.k === 'souche') {
      if (t.racines && (t.racines.reste -= H(t.vx, t.vy) * dt) <= 0) { const R = t.racines, r = 125 * ampleur(); R.reste = 120; Fx.racine(t.x, t.y, 62, 1); Fx.onde(t.x, t.y, r, '140,240,70', 0.45, 22); for (const m of [...monstres]) if (!m.mort && m.apparition <= 0 && !R.vus.has(m) && dist(t, m) < r + m.r) { R.vus.add(m); m.pris = m.c.boss ? 0.6 : 1.6; blesser(m, R.p, t.x, t.y, {}); } }
      if (Math.random() < 0.8) Fx.feuilles(t.x, t.y, t.z, 1, 90); Fx.braises(t.x, t.y - 40, 14, 1);
      for (const m of [...monstres]) if (!m.mort && m.apparition <= 0 && !t.vus.has(m) && dist(t, m) < t.r + m.r) {
        t.vus.add(m); blesser(m, t.p, t.x - t.vx * 0.05, t.y - t.vy * 0.05, { recul: 520, etourdit: 0.8 });
        Son.jouer('gros'); Fx.secouer(5); Fx.onde(m.x, m.y, 150); Fx.cailloux(t.x, t.y, 10, 380, ['#7a4c23', '#9c6a35', '#5a3515']); if (m.r > 80) t.reste = 0;
      }
      for (const d of decor) if (d.vie > 0 && dist(t, d) < t.r + (d.r || 14)) { casser(d); if (!d.herbe) t.reste = 0; } else if (d.r && !d.casse && !d.vie && dist(t, d) < d.r + 14) t.reste = 0;
      if (!dedans(t.x, t.y, true)) t.reste = Math.min(t.reste, 0.12);
      if (t.reste <= 0) { Fx.cailloux(t.x, t.y, 14, 360, ['#7a4c23', '#9c6a35', '#5a3515']); Fx.fumee(t.x, t.y, 6); }
    } else {
      if (Math.random() < 0.5) Fx.braises(t.x, t.y - t.z, 6, 1, t.feu ? '255,150,40' : '255,70,90'); if (t.feu) Fx.flamme(t.x, t.y - t.z + 20, 8, 1, 16);
      if (dist(t, heros) < t.r + 26 && heros.z < 60 && toucherHeros(t.degats, t.x - t.vx, t.y - t.vy, 260, t.qui)) t.reste = 0;
      if (!dedans(t.x, t.y, true)) t.reste = Math.min(t.reste, 0.25);
    }
  }
  tirs = tirs.filter(t => t.reste > 0);
  for (const c of chenes) {
    c.t += dt;
    if (!c.tombe && c.t > 0.62) {
      c.tombe = true; enEffet = !!c.petit; const S = SORTS.chene; source = c.src || 'ultime'; if (c.lames) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; tirs.push({ k: 'feuille', src: c.src, p: c.lames, x: c.x, y: c.y, z: 55, vx: Math.cos(a) * 780, vy: Math.sin(a) * 780 / PERSPECTIVE, reste: 0.95, r: 34 * ampleur(), t: 0, vus: new Set() }); } frapper(c.x, c.y, S.rayon * (c.petit ? 0.62 : 1) * ampleur(), 0, 360, c.p || S.puissance, { recul: 900, etourdit: S.etourdit }); Son.jouer('enorme'); if (!c.petit) arret = 0.11; Fx.secouer(c.petit ? 14 : 34); Fx.coupDeZoom(0.12); Fx.flash(c.petit ? 0.2 : 0.75, '255,244,190'); if (c.petit) { Fx.boule(c.x, c.y, 50, 330); Fx.onde(c.x, c.y, S.rayon * 0.7, '255,170,40', 0.6, 40); Fx.fissure(c.x, c.y, 260); Fx.feuilles(c.x, c.y, 200, 24, 520); Fx.fumee(c.x, c.y, 12, '205,184,130', 60, 560); continue; }
      Fx.boule(c.x, c.y, 60, 560, '255,190,40', 0.5); for (const a of [-1.3, -0.35, 0.3, 1.1]) Fx.entaille(c.x, c.y, 80, 900, a, '255,205,50', 0.36); Fx.fissure(c.x, c.y, 470); Fx.fissure(c.x, c.y, 300); for (const [r, k] of [[S.rayon * 1.3, 60], [S.rayon * 0.9, 34], [S.rayon * 0.5, 20]]) Fx.onde(c.x, c.y, r, '255,170,40', 0.75, k);
      Fx.cailloux(c.x, c.y, 46, 760); Fx.fumee(c.x, c.y, 34, '205,184,130', 80, 820); Fx.feuilles(c.x, c.y, 260, 80, 620); Fx.braises(c.x, c.y, S.rayon, 60);
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; Fx.colonne(c.x + Math.cos(a) * 320, c.y + Math.sin(a) * 210, 40, 480, '255,186,60', 0.8); }
    }
    if (c.t > 2 && !c.parti) { c.parti = true; Fx.feuilles(c.x, c.y, 300, 60, 420); Fx.braises(c.x, c.y - 160, 190, 50); }
  }
  chenes = chenes.filter(c => c.t < 2.3);
}
let tSoin = 0;
function semerSoins(dt) { // un fruit tombe régulièrement sur la carte, assez loin pour qu'il faille aller le chercher
  if (!combat || heros.mort) return; tSoin -= dt * (heros.vie < heros.vieMax * 0.4 ? 2 : 1); if (tSoin > 0) return; tSoin = SOINS.delai / talent('verger');
  if (butins.filter(b => b.k === 'soin' && b.part === SOINS.part).length >= SOINS.max) return; const p = pres(480); butins.push({ k: 'soin', part: SOINS.part, x: p.x, y: p.y, z: 420, vx: 0, vy: 0, vz: 0, t: 0 }); Fx.colonne(p.x, p.y, 60, 420, '255,120,140', 0.8); Fx.onde(p.x, p.y, 130, '255,140,150');
}
function majButins(dt) {
  const portee = bonus('aimant') * talent('aimant'), blesse = heros.vie < heros.vieMax - 1;
  for (const b of butins) {
    const fruit = b.k === 'soin', aimant = fruit ? (blesse ? SOINS.attire * portee : 0) : (combat ? 300 : 3000) * portee;
    b.t += dt; b.z += b.vz * dt; b.vz -= 1300 * dt; if (b.z < 0) { b.z = 0; b.vz *= -0.45; b.vx *= 0.6; b.vy *= 0.6; }
    const d = dist(b, heros);
    if (b.t > 0.55 && d < aimant && !heros.mort) { const v = combat || fruit ? 1000 * (1.25 - d / aimant) : 1250; b.vx = (heros.x - b.x) / Math.max(1, d) * v; b.vy = (heros.y - b.y) / Math.max(1, d) * v * 1.3; }
    b.x += b.vx * dt; b.y += b.vy * dt; if (b.t < 0.55 || d >= aimant) garder(Object.assign(b, { r: 4, vole: true }));
    if (b.t > 0.5 && d < (fruit ? 60 : 42) && (!fruit || blesse)) { b.pris = true; if (fruit) { const v = Math.round(soigner(Math.round(heros.vieMax * b.part * talent('fruits') * (aForte('chance') ? FORTES.fruits : 1)), 'fruits')); Son.jouer('potion'); Fx.texte('+' + nombre(v), heros.x, heros.y - 160, { r: 46, c: '#8dff5a', d: 1.1 }); Fx.onde(heros.x, heros.y, 170, '120,255,110'); Fx.braises(heros.x, heros.y, 50, 26, '120,255,110'); } else { gagnerXp(b.xp); empocher(1); Son.jouer('gland'); Fx.etincelles(heros.x, heros.y, 60, 1, '255,230,120', 200); } }
  }
  butins = butins.filter(b => !b.pris); semerSoins(dt);
  for (const a of libres) { a.t += dt; if (a.t > 0.35) { a.x += a.d * a.v * dt; a.y += a.vy * dt; } }
  libres = libres.filter(a => a.t < 2.6);
}

function annoncer(s, d = 2.2, sous) { banniere = { s, sous, t: 0, d }; }
// ================= Dessin =================
function tailler() {
  const r = Math.min(devicePixelRatio || 1, 2, 2400 / innerWidth) * qualite; toile.width = Math.round(innerWidth * r); toile.height = Math.round(innerHeight * r);
  const a = innerWidth / innerHeight; vueH = borne(1720 / a, tactile ? 680 : 930, 1200); // plus près sur téléphone, sinon le chat est minuscule
  vueL = vueH * a; if (vueL < 620) { vueL = 620; vueH = vueL / a; }
  ech = toile.width / vueL;
}
addEventListener('resize', tailler);
function ombre(x, y, r, a = 0.36) { if (r <= 0) return; g.globalAlpha = a; g.fillStyle = '#16240a'; g.beginPath(); g.ellipse(x, y, r, r * 0.36, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
function sprite(im, x, y, w, h, ax, miroir, rot = 0, sx = 1, sy = 1, blancA = 0, cle) {
  g.save(); g.translate(x, y); if (miroir) g.scale(-1, 1); g.rotate(rot); g.scale(sx, sy); g.drawImage(im, -ax * w, -h, w, h);
  if (blancA > 0 && blancDe(cle)) { g.globalAlpha *= blancA; g.drawImage(blanc[cle], -ax * w, -h, w, h); } g.restore();
}
function dessinerHeros() {
  const h = heros, pose = dessinChat(h), p = POSES[pose], im = img[pose], e = HEROS.echelle * (p.e || 1), w = im.width * e, H2 = im.height * e;
  ombre(h.x, h.y, 50 * (1 - Math.min(0.6, h.z / 700)));
  // Halo jaune de la classe Tête de Bûche
  g.globalCompositeOperation = 'lighter'; const pl = h.seve >= 100 ? 0.75 + 0.25 * Math.sin(temps * 9) : 0.34; g.strokeStyle = '#ffd23f'; g.globalAlpha = pl; g.lineWidth = 4; g.beginPath();
  for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU + temps * 0.7, r = i % 2 ? 60 : 50; g.lineTo(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.42); } g.stroke(); if (h.seve >= 100) Fx.lueur(g, h.x, h.y - 50, 150, '255,200,60', 0.35); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  let rot = 0, sx = 1, sy = 1, dir = h.dir, y = h.y - h.z, ax = p.ax / im.width;
  if (monArme === 'hibou' && Hibou.enVol(h)) { rot = h.dr && h.roule > 0 ? h.dr[0] * dir * 0.12 : 0; sprite(im, h.x, y, w, H2, ax, dir < 0, rot, 1, 1, 0, pose); return; }
  if (h.pose === 'h_roll') { rot = (1 - h.roule / HEROS.roulade.duree) * TAU; const c = 52; g.save(); for (let i = 3; i >= 0; i--) { g.globalAlpha = i ? 0.13 : 1; const X = h.x - h.dr[0] * i * 34, Y = y - h.dr[1] * i * 28; g.save(); g.translate(X, Y - c); g.scale(dir, 1); g.rotate(rot - i * 0.5); g.drawImage(im, -w / 2, -H2 / 2, w, H2); g.restore(); } g.restore(); return; }
  if (h.pose === 'h_idle') { sy = 1 + Math.sin(temps * 3.2) * 0.013; sx = 1 - Math.sin(temps * 3.2) * 0.008; }
  if (h.pose[0] === 'r') { const k = h.marche % 3; y -= Math.sin(k / 3 * Math.PI) * 9; rot = 0.05; }
  if (h.pose === 'a_tour') { const k = Math.floor(h.tCoup / 0.055) % 2; if (k) dir = -dir; }
  if (h.mal > 0.12) rot = -0.2; if (h.mort) { rot = -1.45; y -= 14; }
  if (h.invul > 0 && !h.mort && h.mal <= 0 && h.roule <= 0 && !h.sort) g.globalAlpha = 0.6 + 0.4 * Math.sin(temps * 40);
  sprite(im, h.x, y, w, H2, ax, dir < 0, rot, sx, sy, h.mal > 0.2 ? 0.8 : 0, pose); g.globalAlpha = 1;
}
function dessinerMonstre(m) {
  const c = m.c; let cle = m.image; const app = m.apparition > 0 ? 1 - m.apparition / (c.boss ? 1.5 : 0.55) : 1;
  let k = m.arme > 0 ? 1 - m.arme / m.armeMax : 0, H2 = m.h, x = m.x, y = m.y - m.z, sx = 1, sy = 1, rot = 0;
  if (m.type === 'dragon') { if (m.arme > 0) { cle = 'g_up'; H2 = m.h * 1.138; } else if (m.elan > 0) { cle = 'g_souffle'; H2 = m.h * 0.912; } y -= m.arme > 0 ? 10 : 0; }
  else if (m.type === 'sylphe') { if (m.arme > 0 || m.aspire > 0 || m.elan > 0) cle = 's_souffle'; const q = Math.sin(temps * (m.aspire > 0 ? 15 : 5)); sx = 1 + q * 0.035; sy = 1 - q * 0.03; if (m.etourdi > 0) sy *= 0.9; }
  else if (c.pose) { if (m.sous) { ombre(m.x, m.y, m.r * 1.3, 0.45); return; } cle = poseGardien(m); if (cle !== m.image) H2 = m.h * img[cle].height / img[m.image].height; }
  else if (c.boss) { if (m.arme > 0) { cle = 'b_up'; H2 = m.h * 1.103; } else if (m.elan > 0) { cle = 'b_slam'; H2 = m.h * 0.765; } }
  const im = img[cle], w = H2 * im.width / im.height, bouge = m.etourdi <= 0 && m.pris <= 0;
  ombre(m.x, m.y, m.r * 1.15 * app);
  if (m.garde) { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, m.x, m.y - m.z - m.h * 0.45, m.h * 0.75, '90,190,255', 0.5); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (c.vole) { y -= Math.sin(m.phase * (m.type === 'capsule' ? 9 : 3)) * 8; rot = Math.sin(m.phase * 4) * 0.08; }
  else if (bouge && !m.arme && c.vitesse) { const v = c.vitesse / 17; rot = Math.sin(m.phase * v) * (c.boss ? 0.025 : 0.075); y -= Math.abs(Math.sin(m.phase * v)) * (c.boss ? 4 : 9); }
  if (m.type.startsWith('mousse')) { sx = 1 + Math.sin(m.phase * 6) * 0.05; sy = 2 - sx; }
  if (k && !c.boss) { const q = k < 0.75 ? k / 0.75 : 1 - (k - 0.75) / 0.25; sx *= 1 + q * 0.13; sy *= 1 - q * 0.15; rot += (m.dir > 0 ? -1 : 1) * 0; x += Math.sin(temps * 70) * 2.4 * k; }
  if (m.elan > 0 && !c.boss) { const q = m.elan / 0.35; sy *= 1 + q * 0.16; sx *= 1 - q * 0.08; }
  if (m.saut > 0) y -= Math.sin(m.saut / m.sautD * Math.PI) * (c.boss ? 420 : 120);
  if (m.secoue > 0) x += Math.sin(temps * 95) * 9 * m.secoue / 0.18; if (m.apparition > 0) { sy *= app; sx *= 1.3 - 0.3 * app; }
  sprite(im, x, y, w, H2, 0.5, m.dir > 0, rot, sx, sy, m.flash > 0 ? (c.boss || c.elite ? 0.3 : 0.7) : k > 0.8 ? 0.35 : m.gel > 0 ? 0.3 : 0, cle); voileElement(m); if (c.pose) dessinerBulle(m);
  if (m.etourdi > 0) for (let i = 0; i < 3; i++) { const a = temps * 5 + i * TAU / 3; g.fillStyle = '#ffe14d'; g.strokeStyle = '#7a4a08'; g.lineWidth = 3; etoile5(m.x + Math.cos(a) * m.r * 0.8, m.y - m.z - m.h - 8 + Math.sin(a) * 9, 10); }
  if (m.vu > 0 && !c.boss) { const L = Math.max(54, m.r * 1.7), yy = m.y - m.z - m.h - 24; g.globalAlpha = Math.min(1, m.vu * 2); g.fillStyle = '#2b1a0c'; bande(m.x - L / 2 - 3, yy - 3, L + 6, 13, 6); g.fillStyle = '#ff7a3c'; bande(m.x - L / 2, yy, Math.max(4, L * Math.max(0, m.vie / m.vieMax)), 7, 3.5); g.globalAlpha = 1; }
}
function etoile5(x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, s = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.closePath(); g.stroke(); g.fill(); }
function bande(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function dessinerDecor(d) {
  if (d.casse) return; const im = img[d.img], w = d.h * im.width / im.height; d.choc = Math.max(0, (d.choc || 0) - 1 / 60);
  if (d.r) ombre(d.x, d.y - 4, w * 0.42, 0.3);
  const derriere = !d.herbe && heros && heros.y < d.y && d.y - heros.y < d.h * 0.8 && Math.abs(heros.x - d.x) < w * 0.45; g.globalAlpha = derriere ? 0.55 : 1;
  if (d.herbe) { const s = Math.sin(temps * 1.7 + d.ph) * 0.05 + Math.sin(temps * 26) * d.choc * 0.5; g.save(); g.translate(d.x, d.y); g.transform(1, 0, s, 1, 0, 0); g.drawImage(im, -w / 2, -d.h, w, d.h); g.restore(); }
  else sprite(im, d.x + Math.sin(temps * 80) * d.choc * 18, d.y + 8, w, d.h, 0.5, false, 0, 1, 1, d.choc > 0.16 && !d.coffre ? 0.7 : 0, d.img);
  g.globalAlpha = 1; if (d.img === 'p_cristal') { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, d.x, d.y - d.h * 0.45, d.h * 0.95, '70,230,255', 0.32 + 0.12 * Math.sin(temps * 2.4 + d.ph)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
}
function gland(x, y, r) { g.fillStyle = '#5a3412'; g.beginPath(); g.ellipse(x, y - r * 0.32, r * 0.82, r * 0.5, 0, Math.PI, 0); g.fill(); g.fillRect(x - r * 0.1, y - r * 1.15, r * 0.2, r * 0.42); g.fillStyle = '#ffc531'; g.beginPath(); g.moveTo(x - r * 0.68, y - r * 0.3); g.quadraticCurveTo(x - r * 0.62, y + r * 0.62, x, y + r); g.quadraticCurveTo(x + r * 0.62, y + r * 0.62, x + r * 0.68, y - r * 0.3); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x - r * 0.26, y + r * 0.08, r * 0.12, r * 0.3, 0.2, 0, TAU); g.fill(); }

// Écran titre : le chat en grand, les monstres derrière lui
function affiche() {
  const L = toile.width, B = toile.height; if (L < B * 1.1) return;
  const pose = (n, x, bas, h, miroir, rot = 0) => { const im = img[n], w = h * B * im.width / im.height; sprite(im, x * L, bas * B, w, h * B, 0.5, miroir, rot); }, o = Math.sin(temps * 1.6) * 0.006;
  Fx.lueur(g, L * 0.76, B * 0.5, B * 0.75, '255,214,110', 0.55); g.globalAlpha = 1;
  pose('g_up', 0.76, 0.86 + o, 0.86, false); pose('f_geant', 0.94, 0.97 - o, 0.5, false); pose('f_babayaga', 0.93, 0.45 + o * 3, 0.26, false); pose('f_isba', 0.565, 0.95 + o, 0.32, true);
  pose('titre_chat', 0.745, 1.06, 0.82 * (1 + o), false);
}

// ================= Interface =================
let cases = [];
// Une case est ronde (x, y, r) ; avec w, c'est une barre arrondie qui s'étend de w de chaque côté
const caseSous = (x, y) => { const d = q => H(Math.max(0, Math.abs(q.x - x) - (q.w || 0)), q.y - y) - q.r, c = (tactile ? [...cases].sort((a, b) => d(a) - d(b)) : cases).find(q => d(q) < (tactile ? 14 : 5)); return c && c.a; };
function lignesDe(s, t, l) { // coupe un texte pour qu'il tienne dans la largeur l
  g.font = `${t}px "Lilita One", sans-serif`; const R = ['']; for (const m of s.split(' ')) { const e = R[R.length - 1], q = e ? e + ' ' + m : m; if (e && g.measureText(q).width > l) R.push(m); else R[R.length - 1] = q; } return R;
}
function ecrire(s, x, y, t, c = '#fff', al2 = 'center', bord = 0.22) { g.font = `${t}px "Lilita One", sans-serif`; g.textAlign = al2; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = t * bord; g.strokeStyle = 'rgba(43,26,12,.92)'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
function orbe(x, y, r, k, c1, c2, texte, vif) {
  g.save(); g.fillStyle = '#5a3715'; g.beginPath(); g.arc(x, y, r + 9, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = '#e0a93f'; g.beginPath(); g.arc(x, y, r + 7, 0, TAU); g.stroke();
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#23170b'; g.fill(); g.clip(); const n = y + r - 2 * r * borne(k, 0, 1), d = g.createLinearGradient(0, y - r, 0, y + r); d.addColorStop(0, c1); d.addColorStop(1, c2);
  for (const [dec, a] of [[0, 0.5], [1.7, 1]]) { g.globalAlpha = a; g.fillStyle = d; g.beginPath(); g.moveTo(x - r, y + r); for (let i = 0; i <= 20; i++) g.lineTo(x - r + i / 10 * r, k <= 0 ? y + r + 9 : n - (k >= 1 ? 9 : 0) + Math.sin(temps * 2.6 + i * 0.55 + dec) * 3 - (dec ? 0 : 4)); g.lineTo(x + r, y + r); g.fill(); }
  g.globalAlpha = vif ? 0.4 + 0.3 * Math.sin(temps * 9) : 0.28; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.5, r * 0.36, r * 0.2, -0.5, 0, TAU); g.fill(); g.restore(); ecrire(texte, x, y + 2, r * 0.44);
}
// Clavier et manette : orbes de vie et de Sève, puis la roulade et l'ultime avec leur touche
function commandesClavier(L, B, u, r, yb, ph) {
  const h = heros;
  orbe(r + 22 * u, yb, r, h.vieVue / heros.vieMax, '#ff8a6b', '#c22a2a', nombre(Math.ceil(h.vie)), h.vie / heros.vieMax < 0.3); if (montre('ultime')) orbe(L - r - 22 * u, yb, r, h.seve / 100, '#ffe27a', '#d98a12', h.seve >= 100 ? 'Prête' : Math.ceil((100 - h.seve) / 100 * HEROS.seve / talent('seveVite') - 0.01) + ' s', h.seve >= 100);
  const S = [...Speciale.liste().map((q, i) => ['fusion' + i, LETTRES_FUSION[i], TOUCHES_FUSION[i], 1 - q.charge / 100]).reverse(), ['roulade', 'I', '✕', h.cdRoule / esquiveClasse().recharge], ['chene', 'J', '◯', 1 - h.seve / 100]], etroit = L < 620;
  let x = etroit ? L - 52 : L - 2 * r - 44 * u, y = etroit ? yb - r - 70 : 0;
  for (const [a, t, m, k] of [...S].reverse()) { // de droite à gauche : l'ultime près de l'orbe, la roulade, puis une attaque par fusion
    const c = (a[0] === 'f' ? 28 : 36) * u * (etroit ? 1.1 : 1); if (!etroit) y = B - 68 * u; else if (x - c < 180) { x = L - 52; y -= 90 * u; } x -= c;
    boutonRond(a, null, x, y, c, k); if (cases.some(q => q.a === a)) ecrire(ph ? m : t, x, y + c + 7 * u, 17 * u); x -= c + 11 * u;
  }
}
// Un bouton rond : fond, dessin, recharge qui se vide en tournant, puis les secondes qui restent
const TEINTES = { chene: ['#fff3a8', '#5f9c22'], roulade: ['#dff4ff', '#4c8fb0'] };
function boutonRond(a, lettre, x, y, c, k) {
  if ((a === 'roulade' || a === 'chene') && !montre(a === 'chene' ? 'ultime' : a)) return; // un nouveau joueur les découvre un par un
  cases.push({ a, x, y, r: c }); const f = a[0] === 'f' ? Speciale.liste()[+a.slice(6)] : null, pret = k <= 0, tenu = Object.values(appuis).includes(a), I = f ? [ARMES[f.k].img, 1.5] : a === 'chene' ? Ultime.dessinBouton() : DEPARTS[monArme].dessins[a], im = I && img[I[0]], h = I ? c * I[1] : 0, w = I ? h * im.width / im.height : 0, T = f ? [`rgb(${f.clair})`, `rgb(${f.c})`] : TEINTES[a]; if (tenu) c *= 0.93;
  g.save(); g.globalAlpha = 0.92; g.fillStyle = '#5a3715'; g.beginPath(); g.arc(x, y, c + 5, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = pret ? '#ffd23f' : '#8f6a35'; g.beginPath(); g.arc(x, y, c + 3.5, 0, TAU); g.stroke();
  g.beginPath(); g.arc(x, y, c, 0, TAU); g.clip(); const d = g.createRadialGradient(x, y - c * 0.3, 0, x, y, c * 1.1); d.addColorStop(0, T[0]); d.addColorStop(1, T[1]); g.fillStyle = d; g.fillRect(x - c, y - c, c * 2, c * 2); g.globalAlpha = lettre ? 0.6 : 1; if (im) g.drawImage(im, x - w / 2, y - h / 2, w, h); const im2 = f && img[ARMES[f.k].img2]; if (im2) { const z = c * 0.95 / Math.max(im2.width, im2.height); g.drawImage(im2, x - c * 0.85, y - c * 0.85, im2.width * z, im2.height * z); } g.globalAlpha = 1;
  if (!pret) { g.fillStyle = 'rgba(25,15,5,.66)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, c * 1.1, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, k)); g.fill(); } g.restore();
  if (a !== 'roulade' && pret) { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, x, y, c * 1.9, f ? f.c : '255,214,70', 0.45 + 0.3 * Math.sin(temps * 9)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  const reste = a !== 'roulade' && !pret; if (reste || lettre) ecrire(reste ? String(Math.ceil(k * (f ? HEROS.fusion : HEROS.seve) / talent('seveVite') - 0.01)) : lettre, x, y + 1, c * 0.95, pret ? '#fff' : '#ffe9a6');
}
function commandesTactiles(L, B) {
  const t = borne(Math.min(L, B) / 390, 0.88, 1.35), h = heros, r = 46 * t, x = L - 22 - r, y = B - 24 - r, d = 106 * t, p = 40 * t;
  // Les fusions, plus petites, en arc autour de la roulade : 3 sur le premier arc, 4 sur le deuxième, 2 au-dessus
  Speciale.liste().forEach((q, i) => { const n = i < 3 ? 0 : i < 7 ? 1 : 2, m = i - [0, 3, 7][n], b = [[2.5, 2.02, 1.54], [2.6, 2.23, 1.86, 1.49], [1.77, 1.5]][n][m], D = (110 + 60 * n) * t; boutonRond('fusion' + i, null, x + Math.cos(b) * D, y - Math.sin(b) * D, 24 * t, 1 - q.charge / 100); });
  boutonRond('roulade', 'R', x, y, r, h.cdRoule / esquiveClasse().recharge); boutonRond('chene', 'U', x - d, y + r - p, p, 1 - h.seve / 100);
  // Analogue : visible au repos, il se place sous le pouce dès qu'on touche la moitié gauche
  const R = 60 * t, X = doigt ? doigt.x : 26 + R, Y = doigt ? doigt.y : B - 28 - R, n = doigt ? Math.min(1, R * 0.75 / Math.max(1, H(doigt.dx, doigt.dy))) : 0;
  g.globalAlpha = doigt ? 0.5 : 0.36; g.fillStyle = '#2b1a0c'; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.fill(); g.globalAlpha = doigt ? 0.95 : 0.7; g.lineWidth = 3; g.strokeStyle = '#fff6dc'; g.stroke();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(X + (doigt ? doigt.dx * n : 0), Y + (doigt ? doigt.dy * n : 0), 26 * t, 0, TAU); g.fill(); g.strokeStyle = '#5a3715'; g.stroke(); g.globalAlpha = 1;
  // Pause, en haut à droite
  const q = 19, px = L - q - 12, py = q + 12; g.globalAlpha = 0.85; g.fillStyle = '#5a3715'; g.beginPath(); g.arc(px, py, q, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff6dc'; bande(px - 7, py - 8, 5, 16, 2); bande(px + 2, py - 8, 5, 16, 2); cases.push({ a: 'pause', x: px, y: py, r: q });
}
function interfaceJeu() {
  if (etat === 'pause') { cases = []; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(18,30,14,.62)'; g.fillRect(0, 0, toile.width, toile.height); return; } // le menu Pause redonne ces chiffres : dessinés derrière, ils se chevauchaient
  const dpr = toile.width / innerWidth, L = innerWidth, B = innerHeight, u = tactile ? borne(Math.min(L, B) / 520, 0.7, 1) : borne(Math.min(L / 1150, B / 640), 0.5, 1.15); g.setTransform(dpr, 0, 0, dpr, 0, 0); const h = heros, ph = !!manette;
  const r = 52 * u, yb = B - r - 20 * u; if (h.vie / heros.vieMax < 0.3 && !h.mort) { const d = g.createRadialGradient(L / 2, B / 2, Math.min(L, B) * 0.42, L / 2, B / 2, Math.max(L, B) * 0.62); d.addColorStop(0, 'rgba(255,40,30,0)'); d.addColorStop(1, `rgba(255,40,30,${0.3 + 0.14 * Math.sin(temps * 6)})`); g.fillStyle = d; g.fillRect(0, 0, L, B); }
  cases = []; if (tactile) commandesTactiles(L, B); else commandesClavier(L, B, u, r, yb, ph);
  const boss = monstres.find(m => m.c.boss) || monstres.find(m => m.c.elite); const bas = 34 * u;
  if (boss) { const w = Math.min(560, L * 0.5), X = L / 2 - w / 2, yo = tactile && L < B ? 215 * u : 0; // en portrait, sous les chiffres du haut
    ecrire(boss.c.nom + (boss.revenant ? ', de retour' : '') + (boss.las ? ", épuisé" : ''), L / 2, yo + 27 * u, 26 * u); g.fillStyle = '#2b1a0c'; bande(X - 5, yo + 45 * u, w + 10, 24, 12); g.fillStyle = '#ff7a3c'; bande(X, yo + 45 * u + 5, Math.max(14, w * Math.max(0, boss.vie / boss.vieMax)), 14, 7); g.fillStyle = 'rgba(255,255,255,.35)'; bande(X + 4, yo + 45 * u + 7, Math.max(6, w * Math.max(0, boss.vie / boss.vieMax) - 8), 4, 2); }
  dessinerVague(L, B, u);
  dessinerArmes(L, B, u);
  dessinerFusionner(L, B, u, ph);
  dessinerMesures(L, B, u);
  rappelEnigme(L, B, u); Decouverte.dessiner(L, B, u);
  if (banniere && banniere.ruban) ruban(L, B, u); else if (banniere) { const b = banniere, k = Math.min(1, b.t / 0.18), a = borne((b.d - b.t) / 0.35, 0, 1); g.globalAlpha = a; g.font = `${66 * u}px "Lilita One", sans-serif`; const q = Math.min(1, L * 0.92 / g.measureText(b.s).width); ecrire(b.s, L / 2, B * 0.27, 66 * u * q * (1.6 - 0.6 * k), '#fff'); if (b.sous) lignesDe(b.sous, 25 * u, L * 0.9).forEach((s, i) => ecrire(s, L / 2, B * 0.27 + (52 + 31 * i) * u, 25 * u, '#ffc9bd')); g.globalAlpha = 1; }
}

// ================= Boucle =================
// La caméra colle au chat ; seul le décalage vers le gardien et vers l'avant glisse doucement. Il est limité par la largeur de l'écran, étroit sur téléphone.
const decale = { x: 0, y: -60 };
function suivre(dt) {
  const B = monstres.find(m => m.c.boss && !m.mort), lx = Math.min(330, vueL * 0.12), ly = Math.min(170, vueH * 0.12), bx = B ? borne((B.x - heros.x) * 0.35, -lx, lx) : 0, by = B ? borne((B.y - 130 - heros.y) * 0.45, -ly * 1.4, ly) : 0;
  const d = 1 - Math.exp(-3.5 * dt), k = 1 - Math.exp(-(tactile ? 30 : 18) * dt); decale.x += (bx + Math.cos(heros.angle) * 40 - decale.x) * d; decale.y += (by - 60 + Math.sin(heros.angle) * 26 - decale.y) * d;
  cam.x += (heros.x + decale.x - cam.x) * k; cam.y += (heros.y + decale.y - cam.y) * k;
}
function avancer(dtReel) {
  temps += dtReel; if (banniere && !choix && (banniere.t += dtReel) > banniere.d) banniere = null;
  if (choix) { choix.t += dtReel; Fx.avancer(dtReel * 0.15); return; } // le temps s'arrête pendant le choix d'une arme
  if (etat === 'pause') return;
  if (passage) { avancerPassage(dtReel); return; }
  if (etat !== 'jeu') { Fx.avancer(dtReel); majButins(dtReel); return; }
  if (heros.mort && (heros.tMort -= dtReel) <= 0) { finir(); return; } // compté ici et non par une minuterie : une pause ou un choix pendant la chute ne bloque plus la fin
  const plein = heros.seve >= 100; chargerSeve(100 / HEROS.seve * dtReel); Speciale.charger(100 / HEROS.fusion * dtReel); if (!plein && heros.seve >= 100) { Son.jouer('pret'); Fx.onde(heros.x, heros.y, 160); } // en vraies secondes, même entre deux manches
  if (arret > 0) { arret -= dtReel; Fx.avancer(dtReel * 0.25); return; } // arrêt sur image très court quand un coup porte
  let dt = dtReel; if (ralenti > 0) { ralenti -= dtReel; dt *= 0.35; }
  if (!heros.mort) chrono += dt; majArmes(dt); majProgression(dt);
  majHeros(dt); majMonstres(dt); majZones(dt); majTirs(dt); enEffet = false; majButins(dt); majDangers(dt); majVagues(dt); Fx.avancer(dt); Decouverte.maj(dt);
  suivre(dtReel); cadrer();
}
let dernier = 0, manuel = false, qualite = 1, lent = 0;
function boucle(t) { requestAnimationFrame(boucle); if (manuel) return; const dt = Math.min(0.08, (t - dernier) / 1000 || 0); dernier = t;
  // Si l'ordinateur peine, on baisse la finesse de l'image plutôt que la fluidité
  lent = borne(lent + (dt > 0.024 ? 1 : -0.5), 0, 60); if (lent >= (tactile ? 20 : 60) && qualite > 0.5 && etat === 'jeu') { qualite -= 0.17; lent = 0; tailler(); }
  lireManette(); if (!$('arbre').hidden) return; // l'arbre couvre tout l'écran : inutile de dessiner le jeu dessous
  const pas = Math.ceil(dt / 0.034) || 1; for (let i = 0; i < pas; i++) avancer(dt / pas); dessiner(); } // image lente : le jeu garde sa vitesse, en deux ou trois petits pas

// Version toute blanche d'un dessin, montrée un instant quand il est touché : faite au premier coup reçu, à demi-taille, pour ménager la mémoire du téléphone
function blanchirImage(im, e) { const c = document.createElement('canvas'); c.width = Math.max(1, im.width * e); c.height = Math.max(1, im.height * e); const q = c.getContext('2d'); q.drawImage(im, 0, 0, c.width, c.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, c.height); return c; }
const blancDe = k => blanc[k] || (img[k] && img[k].width > 1 ? blanc[k] = blanchirImage(img[k], 0.5) : null);

// Les dessins qui ne servent qu'à partir de la 3e carte arrivent pendant la partie, dans l'ordre des cartes
function imagesTardives() {
  const de = n => { const A = ARENES[n], B = BIOMES[A.biome], T = Object.values(TENUES[A.biome] || {}), M = [...A.petits, ...A.grands, A.boss].map(k => MONSTRES[k]).filter(Boolean); return [...[...M, ...T].flatMap(c => [...c.img, c.pose]), ...(B ? [...B.fiche.decor, ...(B.objets || [])].map(d => d[0]) : [])]; };
  const avant = new Set([...de(0), ...de(1)]), L = new Set(); for (let n = 2; n < ARENES.length; n++) for (const k of de(n)) if (AUTRES_IMAGES.includes(k) && !avant.has(k)) L.add(k); return [...L];
}
window.imagesPretes = false;
async function chargerSuite(L) { // quatre à la fois ; sans réseau, on réessaie plus tard
  const suivant = async () => { while (L.length) { const k = L.shift(), i = new Image(); i.src = `img/${k}.webp`; try { await i.decode(); img[k] = i; } catch (e) { L.push(k); await new Promise(r => setTimeout(r, 4000)); } } };
  await Promise.all([suivant(), suivant(), suivant(), suivant()]); window.imagesPretes = true;
}

async function charger() {
  const noms = [...Object.keys(POSES), ...AUTRES_IMAGES, ...DECORS_PEINTS]; let n = 0;
  for (const O of [ARMES, BONUS]) for (const k in O) for (const c of ['img', 'img2', 'dessin']) if (O[k][c] && !noms.includes(O[k][c])) noms.push(O[k][c]); // les dessins des cartes, tous
  const plusTard = imagesTardives(), vite = noms.filter(k => !plusTard.includes(k));
  await Promise.all(vite.map(async k => { const i = new Image(); i.src = `img/${k}.webp`; await i.decode(); img[k] = i; $('jouer').textContent = `Chargement ${Math.round(++n / vite.length * 100)} %`; }));
  for (const k in POSES) blanc[k] = blanchirImage(img[k], 1);
  const vide = document.createElement('canvas'); vide.width = vide.height = 1; for (const k of plusTard) img[k] = vide; chargerSuite([...plusTard]);
  try { await document.fonts.load('40px "Lilita One"'); } catch (e) { /* police de secours */ }
  heros = nouveauHeros(); batir(0); tailler(); cam = { x: 1500, y: 700 }; $('jouer').disabled = false; $('jouer').textContent = 'Jouer'; remplirSouvenirs(); Decouverte.titre(); $('jouer').focus(); requestAnimationFrame(boucle);
}
