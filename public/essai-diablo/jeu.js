'use strict';
// Essai « façon Diablo » : explorer, foncer dans les groupes, ramasser, s'équiper. Les réglages sont dans regles.js, la carte dans monde.js.
const $ = id => document.getElementById(id), toile = $('jeu'), g = toile.getContext('2d', { alpha: false });
const doux = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ================= Images =================
const POSES = { h_idle: 136, h_up: 238, h_hit: 172, h_roll: 160, r1: 172, r2: 177, r3: 166, r4: 172, r5: 177, r6: 166, a_arme: 246, a_fin: 186, a_tour: 193, d_idle: 159, d1: 159, d2: 154, d3: 166, d_up: 225, d_hit: 161, a_saut: 243, a_sol: 172, a_cri: 192 }; // point d'appui, en pixels du dessin
const DOS = { h_idle: 'd_idle', r1: 'd1', r2: 'd1', r3: 'd2', r4: 'd3', r5: 'd3', r6: 'd2' };
const teints = {}, petits = {}, icones = {};
const LISTE = [...new Set([...Object.keys(POSES), 't_herbe', 't_canopee', 't_sable', 's_patte', 's_menhirs', 's_ogre', 'forge', 'p_champignon', 'p_menhir', 'p_chene', 'p_automne', 'p_marguerite', 'p_ronces', 'p_colonne', 'p_tronc', 'p_marmite', 'o_portail', 'o_soin', 'o_coffre', 'o_ouvert', 'o_pot', 'o_caisses', 'o_haches', 'i_hache', 'i_poison', 'w_chene', 'n_renard', 'n_lapin', 'n_herisson', 'n_grenouille',
  ...Object.values(MONSTRES).flatMap(m => [m.img, m.img2 || m.img + '2']), ...Object.values(OBJETS).map(o => o.image), ...Object.values(SORTS).map(s => s.image)])];
const charger = n => new Promise((oui, non) => { const i = new Image(); i.onload = () => { img[n] = i; oui(); }; i.onerror = () => non(new Error(n)); i.src = `img/${n}.webp`; });
function teinte(n, c) { const k = n + c; if (teints[k]) return teints[k]; const im = img[n], t = document.createElement('canvas'); t.width = im.width >> 1; t.height = im.height >> 1; const x = t.getContext('2d'); x.drawImage(im, 0, 0, t.width, t.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, t.width, t.height); return teints[k] = t; }
const blancDe = n => teinte(n, '#fff');
function petit(n) { if (petits[n]) return petits[n]; const im = img[n], h = Math.min(im.height, 420), t = document.createElement('canvas'); t.height = h; t.width = Math.round(h * im.width / im.height); t.getContext('2d').drawImage(im, 0, 0, t.width, h); return petits[n] = t; }
function icone(id) { if (icones[id]) return icones[id]; const O = OBJETS[id], im = img[O.image], t = document.createElement('canvas'), k = 150 / Math.max(im.width, im.height); t.width = t.height = 160; const x = t.getContext('2d'); x.drawImage(im, 80 - im.width * k / 2, 80 - im.height * k / 2, im.width * k, im.height * k); if (O.teinte) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(${O.teinte},.5)`; x.fillRect(0, 0, 160, 160); } return icones[id] = t; }

// ================= État =================
let etat = 'titre', temps = 0, arret = 0, ralenti = 0; // arret : image figée sur l'impact ; ralenti : tout ralentit
let heros, monstres = [], tirs = [], zones = [], feux = [], decor = [], haches = [], amis = [], corps = [], orbes = [], objets = [], groupes = [], chutes = [], retards = [], anneaux = [], renard = null;
let bravo = null, equip = {}, ferme = null, menhirs = null, visites = {}, foyer = 'camp', portail = null, banniere = null, annonces = [], chrono = 0, stats, ogreMort = false, serie = { n: 0, t: 0 }, invincible = false, morts8 = 0, tImpact = 0, tTouche = 0, vusObjets = {};
let cam = { x: LIEUX.camp.x, y: LIEUX.camp.y }, vueL = 1500, vueH = 850, ech = 1;
let tactile = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('tactile', tactile);
const a = id => { const o = equip[OBJETS[id].e]; return o && o.id === id ? RARETES[o.rarete].force : 0; }; // force du pouvoir porté, 0 sinon
const somme = s => Object.values(equip).reduce((n, o) => n + (o ? o[s] || 0 : 0), 0);
const D0 = () => (HEROS.degats * (1 + HEROS.parNiveau.degats * (heros.niveau - 1)) + somme('degats')) * (heros.geant > 0 ? 1.7 : 1);
const vieMax = () => HEROS.vie + HEROS.parNiveau.vie * (heros.niveau - 1) + somme('vie');
const taille = () => heros.geant > 0 ? 1.55 : 1;
const garder = (o, m) => Monde.garder(o, m);
const plusTard = (t, f) => retards.push({ t, f });
const sait = s => heros.niveau >= (APPRENDRE[s] || 1);
const vifs = () => monstres.filter(m => !m.mort && m.apparition <= 0);

function nouveauHeros() {
  const c = LIEUX.camp; return { x: c.x - 120, y: c.y + 60, r: HEROS.r, vie: HEROS.vie, vieVue: HEROS.vie, niveau: 1, xp: 0, potions: HEROS.potions, angle: 0, dir: 1, kx: 0, ky: 0, coup: null, etape: 0, tEnchaine: 0, tour: 0, tTour: 0, tEff: 0, special: 0, charges: 1, cdTour: 0, cdCri: 0, saut: null, tSol: 0, roule: 0, cdRoule: 0, roulades: 1, dr: 0, invul: 0, mal: 0, geant: 0, orage: 0, bouclier: 0, lent: 0, cri: 0, marche: 0, pose: 'h_idle', z: 0, mort: false, percutes: new Set(), tMort: 0 };
}

// ================= Commandes =================
const CLAVIER = { KeyJ: 'attaque', KeyK: 'special', KeyL: 'tourbillon', KeyU: 'ultime', KeyI: 'roulade', Space: 'roulade', ShiftLeft: 'roulade', ShiftRight: 'roulade', KeyE: 'equiper', KeyQ: 'potion', KeyO: 'potion' };
const MANETTE = { 0: 'roulade', 1: 'ultime', 2: 'attaque', 3: 'special', 4: 'equiper', 5: 'tourbillon', 6: 'potion', 7: 'tourbillon' };
const touches = {}, voulu = {}, tenus = {}; let souris = null, viseSouris = 0, stick = [0, 0], doigt = null, avant = [], aManette = false;
const demander = k => { voulu[k] = 0.22; }; // l'appui est gardé un court instant : rien ne se perd pendant un coup
const veut = k => voulu[k] > 0, pris = k => { voulu[k] = 0; };
const tenu = k => !!(tenus['c' + k] || tenus['s' + k] || tenus['m' + k] || tenus['d' + k]);
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) return; touches[e.code] = true; aManette = false; modeTactile(false);
  if (e.code === 'KeyN') return Son.couper(); if (e.key === 'm' || e.key === 'M') return musique();
  if (etat !== 'jeu') { if (['Enter', 'Space'].includes(e.code)) { e.preventDefault(); if (document.activeElement === $('musique')) musique(); else jouer(); } if (e.code === 'Escape' && etat === 'pause') jouer(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') return pause();
  const k = CLAVIER[e.code]; if (k) { viseSouris = 0; tenus['c' + k] = true; demander(k); }
});
addEventListener('keyup', e => { touches[e.code] = false; const k = CLAVIER[e.code]; if (k) tenus['c' + k] = false; });
const oublier = () => { for (const k in touches) touches[k] = false; for (const k in tenus) tenus[k] = false; for (const k in voulu) voulu[k] = 0; doigt = null; };
addEventListener('blur', oublier); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('contextmenu', e => e.preventDefault());
const devRatio = () => toile.width / innerWidth;
const versMonde = e => ({ x: (e[0] * devRatio() - toile.width / 2) / ech + cam.x, y: (e[1] * devRatio() - toile.height / 2) / ech + cam.y });
function modeTactile(v) { if (v === tactile) return; tactile = v; document.body.classList.toggle('tactile', v); tailler(); }
toile.addEventListener('pointerdown', e => {
  modeTactile(e.pointerType === 'touch'); aManette = false; if (etat !== 'jeu') return;
  if (e.pointerType === 'touch') { if (!doigt && e.clientX < innerWidth * 0.6) doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; return; }
  souris = [e.clientX, e.clientY]; const k = e.button === 2 ? 'special' : e.button === 0 ? 'attaque' : null; if (k) { viseSouris = 0.5; tenus['s' + k] = true; demander(k); }
});
addEventListener('pointermove', e => { if (doigt && e.pointerId === doigt.id) { doigt.dx = e.clientX - doigt.x; doigt.dy = e.clientY - doigt.y; } else if (e.pointerType !== 'touch') souris = [e.clientX, e.clientY]; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (doigt && e.pointerId === doigt.id) doigt = null; if (e.pointerType !== 'touch') tenus.sattaque = tenus.sspecial = false; });
for (const b of $('doigts').children) {
  const k = b.dataset.a, fin = () => { tenus['d' + k] = false; b.classList.remove('appui'); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* pointeur déjà levé */ } viseSouris = 0; tenus['d' + k] = true; b.classList.add('appui'); demander(k); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, fin);
}
$('carte').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); demander('equiper'); });
addEventListener('pointerdown', () => Son.demarrer(), true);
function lireManette() {
  let l = []; try { l = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { /* manette refusée par la page hôte */ }
  const m = l.find(q => q && q.connected); stick = [0, 0]; if (!m) { for (const i in MANETTE) tenus['m' + MANETTE[i]] = false; return; }
  const b = m.buttons.map(q => q.pressed || q.value > 0.4), neuf = i => b[i] && !avant[i], n = H(m.axes[0] || 0, m.axes[1] || 0);
  if (b.some(Boolean) || n > 0.3) { modeTactile(false); aManette = true; } if (n > 0.22) stick = [m.axes[0] / Math.max(1, n), m.axes[1] / Math.max(1, n)];
  for (const k of new Set(Object.values(MANETTE))) tenus['m' + k] = Object.keys(MANETTE).some(i => MANETTE[i] === k && b[i]);
  if (etat === 'jeu') { for (const i in MANETTE) if (neuf(i)) { viseSouris = 0; demander(MANETTE[i]); } if (neuf(9)) pause(); } else if (neuf(0) || neuf(9)) jouer();
  avant = b;
}
function direction() {
  const t = (...k) => k.some(c => touches[c]);
  let x = (t('KeyD', 'ArrowRight') ? 1 : 0) - (t('KeyA', 'ArrowLeft') ? 1 : 0), y = (t('KeyS', 'ArrowDown') ? 1 : 0) - (t('KeyW', 'ArrowUp') ? 1 : 0);
  if (stick[0] || stick[1]) [x, y] = stick; if (doigt && H(doigt.dx, doigt.dy) > 9) { x = doigt.dx / 44; y = doigt.dy / 44; }
  const n = H(x, y); return n > 1 ? [x / n, y / n] : [x, y];
}

// ================= Déroulement =================
function preparer() {
  heros = nouveauHeros(); equip = {}; ferme = null; menhirs = { vague: 0, etat: 'attend', t: 0 }; visites = {}; foyer = 'camp'; portail = null; banniere = null; annonces = []; chrono = 0; ogreMort = false; renard = null; morts8 = 0; vusObjets = {}; stats = { tues: 0, recus: {}, morts: 0, objets: 0, max: 0 };
  monstres = []; tirs = []; zones = []; feux = []; haches = []; amis = []; corps = []; orbes = []; objets = []; chutes = []; retards = []; anneaux = []; Fx.vider(); fermetures();
  groupes = GROUPES.map(G => ({ G, etat: 'loin', membres: [], x: LIEUX[G.lieu].x + G.x, y: LIEUX[G.lieu].y + G.y })); poserDecor(); cam.x = heros.x; cam.y = heros.y;
}
function partie() { document.body.classList.remove('fini'); preparer(); $('ecran').hidden = true; etat = 'jeu'; jeuVisible(true); Son.fond('combat'); annoncer('Le sentier de l\'Ogre', 'Ouvre le coffre du camp, puis suis le chemin', 3); }
function jouer() { Son.demarrer(); if ($('jouer').disabled) return; if (etat === 'pause') { etat = 'jeu'; $('ecran').hidden = true; jeuVisible(true); return; } if (etat === 'titre' || etat === 'fin') partie(); }
const jeuVisible = v => { $('doigts').classList.toggle('la', v); $('bPause').classList.toggle('la', v); if (!v) { $('carte').hidden = true; carteDe = null; } };
function ecran(titre, texte, bouton) { oublier(); $('gros').textContent = titre; $('texte').textContent = texte; $('jouer').textContent = bouton; montrerSac(); $('ecran').hidden = false; $('ecran').scrollTop = 0; jeuVisible(false); $('jouer').focus({ preventScroll: true }); }
function montrerSac() { $('sac').replaceChildren(...Object.keys(EMPLACEMENTS).map(e => { const o = equip[e], d = document.createElement('div'), c = document.createElement('canvas'), n = document.createElement('strong'), t = document.createElement('span'); c.width = c.height = 88; if (o) { d.style.setProperty('--c', RARETES[o.rarete].c); c.getContext('2d').drawImage(icone(o.id), 0, 0, 88, 88); n.textContent = OBJETS[o.id].nom; t.textContent = nomTouche(OBJETS[o.id]) + OBJETS[o.id].texte; } else { n.textContent = EMPLACEMENTS[e]; t.textContent = 'Rien pour le moment.'; } d.append(c, n, t); return d; })); }
function pause() { if (etat !== 'jeu' || heros.mort) return; etat = 'pause'; ecran('Pause', `Niveau ${heros.niveau}. Dégâts ${Math.round(D0())}, vie ${Math.round(vieMax())}.`, 'Reprendre'); }
function musique() { const v = Son.basculerMusique(); $('musique').textContent = 'Musique : ' + (v ? 'oui' : 'non'); }
$('jouer').addEventListener('click', jouer); $('musique').addEventListener('click', musique); $('bPause').addEventListener('click', pause);
function annoncer(t, s = '', d = 2, c = '#fff') { const b = { t, s, d, v: 0, c }; if (banniere && banniere.v < banniere.d - 0.3 && annonces.length < 2) annonces.push(b); else banniere = b; }
function fin() {
  document.body.classList.add('fini');
  etat = 'fin'; Son.danger(false); Son.fond('titre'); Son.jouer('victoire'); const m = Math.floor(chrono / 60), s = String(Math.floor(chrono % 60)).padStart(2, '0');
  ecran('À suivre', `L'Ogre est tombé, et la route continue vers la Forge de Baba Yaga. L'essai s'arrête ici.\n${m} min ${s}, ${stats.tues} monstres vaincus, ${stats.objets} objets trouvés, ${stats.max} monstres à la suite au mieux.`, 'Recommencer');
}

// Qui est ouvert, qui est fermé : la route de la Forge attend la mort de l'Ogre, et une arène se ferme pendant son combat
function fermetures() { Monde.restreindre(ferme ? f => f.lieu === ferme : ogreMort ? null : f => f.chemin !== 'ogre-forge' && f.lieu !== 'forge'); }
const bouches = k => Monde.formes.filter(f => f.chemin && f.chemin.split('-').includes(k)).map(f => { const l = LIEUX[k], pA = H(f.ax - l.x, f.ay - l.y * PERSPECTIVE) < 2, pB = H(f.bx - l.x, f.by - l.y * PERSPECTIVE) < 2; if (!pA && !pB) return null; const q = pA ? Math.atan2(f.by - f.ay, f.bx - f.ax) : Math.atan2(f.ay - f.by, f.ax - f.bx); return { chemin: f.chemin, x: l.x + Math.cos(q) * l.r, y: l.y + Math.sin(q) * l.r / PERSPECTIVE, q, r: f.r }; }).filter(Boolean);
function barrieres() { const L = []; if (ferme) L.push(...bouches(ferme)); else if (!ogreMort) L.push(...bouches('ogre').filter(b => b.chemin === 'ogre-forge')); return L.flatMap(b => [-0.75, -0.25, 0.25, 0.75].map(u => ({ x: b.x - Math.sin(b.q) * u * b.r, y: b.y + Math.cos(b.q) * u * b.r / PERSPECTIVE }))); }
function fermer(k) { ferme = k; fermetures(); for (const m of monstres) if (Monde.lieuDe(m.x, m.y) !== k) rendormir(m); garder(heros); }
function ouvrir() { ferme = null; fermetures(); }

function poserDecor() {
  let s = 41; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; decor = [];
  const pose = (k, n, x, y, o) => decor.push({ k, n, x, y, r: 34, h: 100, vie: 1, t: -1, choc: 0, ...o });
  const dans = (k, u, q) => { const l = LIEUX[k]; return [l.x + Math.cos(q) * l.r * u, l.y + Math.sin(q) * l.r * u / PERSPECTIVE]; };
  pose('dur', 'p_marmite', ...dans('camp', 0.0, 0), { x: LIEUX.camp.x + 20, y: LIEUX.camp.y - 170, h: 120, r: 46, dur: true });
  for (const k in LIEUX) if (LIEUX[k].feu) pose('feu', null, LIEUX[k].x + (k === 'camp' ? 150 : 0), LIEUX[k].y - (k === 'camp' ? 90 : 0), { r: 40, dur: true, lieu: k });
  for (let i = 0; i < 9; i++) if (i !== 2) { const [x, y] = dans('menhirs', 0.78, i / 9 * TAU + 0.3); pose('dur', 'p_menhir', x, y, { h: 190 + rnd() * 50, r: 40, dur: true }); }
  for (const [u, q] of [[0.55, 2.4], [0.7, -0.9], [0.62, 0.9], [0.75, -2.3], [0.3, -1.6]]) { const [x, y] = dans('ruines', u, q); pose('dur', 'p_colonne', x, y, { h: 210, r: 40, dur: true }); }
  for (const [x, y] of [[-520, -120], [520, -170], [-420, 230], [450, 210]]) pose('dur', 'p_menhir', LIEUX.ogre.x + x, LIEUX.ogre.y + y, { h: 190, r: 42, vie: 3 });
  for (const [k, n] of [['bois', 7], ['pre2', 2], ['ruines', 3], ['carnac', 3]]) for (let i = 0; i < n; i++) { const [x, y] = dans(k, 0.35 + rnd() * 0.5, rnd() * TAU); if (decor.every(d => dist(d, { x, y }) > 120)) pose('champi', 'p_champignon', x, y, { h: 105, r: 32 }); }
  for (const [k, n] of [['camp', 4], ['pre', 4], ['pre2', 4], ['cache', 3], ['bois', 3], ['ruines', 6], ['coffre', 3], ['carnac', 3]]) for (let i = 0; i < n; i++) { const [x, y] = dans(k, 0.7 + rnd() * 0.2, rnd() * TAU); if (decor.every(d => dist(d, { x, y }) > 90)) { const p = rnd() < 0.55; pose('casse', p ? 'o_pot' : 'o_caisses', x, y, { h: p ? 72 : 96, r: p ? 24 : 38 }); } }
  const C1 = LIEUX.camp, C2 = LIEUX.coffre; pose('coffre', 'o_coffre', C1.x + 270, C1.y + 60, { h: 104, r: 44, dur: true, contenu: [{ e: 'gants', rarete: 'vert' }] }); pose('coffre', 'o_coffre', C2.x + 60, C2.y, { h: 122, r: 48, dur: true, piege: true });
}

// Lieux, groupes et évènements
function majMonde(dt) {
  const h = heros, k = Monde.lieuDe(h.x, h.y); chrono += dt;
  if (k && !visites[k]) { visites[k] = true; if (k !== 'camp') annoncer(LIEUX[k].nom, k === 'forge' ? 'Le monde suivant commence ici' : `Monstres de niveau ${LIEUX[k].niveau}`, 2.4); }
  for (const d of decor) if (d.k === 'feu' && dist(d, h) < 190 && (foyer !== d.lieu || !d.allume)) { d.allume = true; if (d.lieu !== 'camp') { annoncer('Feu de camp', 'Tu repartiras d\'ici si tu tombes', 1.8, '#ffd27a'); soigner(vieMax()); h.potions = Math.max(h.potions, HEROS.potions); Son.jouer('potion'); Fx.flamme(d.x, d.y, 40, 30, 46); } foyer = d.lieu; }
  for (const q of groupes) {
    if (q.etat === 'fini') continue; const D = dist(q, h);
    if (q.etat === 'loin') { if (D < 1900) { q.etat = 'dort'; const L = LIEUX[q.G.lieu]; let ch = q.G.ch; q.G.m.forEach((t, i) => { const u = i ? i * 2.4 : 0, r = i ? 60 + 34 * Math.sqrt(i) * 1.5 : 0, p = { x: q.x + Math.cos(u) * r, y: q.y + Math.sin(u) * r / PERSPECTIVE, r: MONSTRES[t].r }; Monde.garder(p); const e = ch === t; if (e) ch = null; q.membres.push(creer(t, p.x, p.y, L.niveau, { grp: q, champion: e })); }); } continue; }
    if (q.etat === 'dort' && !h.mort && !(ferme && ferme !== q.G.lieu) && (q.membres.some(m => !m.mort && dist(m, h) < (m.c.boss ? 620 : 600)) || q.alerte)) { q.etat = 'eveil'; for (const m of q.membres) if (!m.mort) reveiller(m); if (q.membres.some(m => m.c.boss)) { fermer(q.G.lieu); Son.danger(true); Son.jouer('boss'); annoncer(MONSTRES.ogre.nom, 'Le gardien du sentier', 2.4, '#ffd9a0'); Fx.secouer(20); } else Son.jouer('alerte'); }
  }
  // Le cercle des menhirs : on entre au centre, il se ferme, trois vagues, puis un coffre
  const M = menhirs, L = LIEUX.menhirs;
  if (M.etat === 'attend' && !h.mort && dist(h, L) < 190) { M.etat = 'vagues'; M.vague = 0; M.t = 0.6; fermer('menhirs'); annoncer('Le cercle s\'éveille', 'Tiens trois vagues pour ouvrir son coffre', 2.4, '#bfe8ff'); Son.jouer('vague'); Fx.onde(L.x, L.y, 700, '120,220,255', 0.9, 44); }
  if (M.etat === 'vagues' && !monstres.some(m => m.vague && !m.mort) && (M.t -= dt) <= 0) {
    if (M.vague < VAGUES_MENHIRS.length) { VAGUES_MENHIRS[M.vague].forEach((t, i, T) => { const u = i / T.length * TAU + M.vague, p = { x: L.x + Math.cos(u) * 430, y: L.y + Math.sin(u) * 430 / PERSPECTIVE, r: 30 }; const m = creer(t, p.x, p.y, L.niveau, { delai: 0.5 + i * 0.05, eveil: true }); m.vague = true; }); M.vague++; M.t = 0.7; Son.jouer('vague'); annoncer(`Vague ${M.vague} sur ${VAGUES_MENHIRS.length}`, '', 1.2); }
    else { M.etat = 'fini'; ouvrir(); Son.jouer('victoire'); Fx.colonne(L.x, L.y, 160, 800, '120,220,255', 1); decor.push({ k: 'coffre', n: 'o_coffre', x: L.x, y: L.y - 20, r: 50, h: 136, vie: 1, t: -1, choc: 0.4, dur: true, contenu: [{ tirage: 'coffre', plancher: 'or', e: 'casque' }, { tirage: 'coffre' }], niveau: 4 }); }
  }
  if (portail && dist(portail, h) < 85 && portail.t > 1) fin(); if (portail) portail.t += dt;
}
function rendormir(m) { if (m.mort || !m.grp) return; m.dort = true; couper(m); m.x = m.x0; m.y = m.y0; m.z = m.c.vole || 0; m.kx = m.ky = 0; m.sonne = 0; if (m.c.boss) { m.vieMax = m.c.vie * Math.max(0.5, 1 - 0.12 * stats.morts); m.vie = m.vieMax; m.fache = false; m.seuil = undefined; } /* à chaque échec, le gardien revient un peu moins solide */ if (m.grp.etat === 'eveil') m.grp.etat = 'dort'; m.grp.alerte = false; }
function reveiller(m) { m.dort = false; m.repos = al(0.15, 1); m.sursaut = al(0.1, 0.3); }
function renaitre() { const L = LIEUX[foyer], h = heros; ouvrir(); monstres = monstres.filter(m => !m.vague && (m.grp || !m.mort) && m.grp); monstres.forEach(rendormir); if (menhirs.etat === 'vagues') menhirs = { vague: 0, etat: 'attend', t: 0 }; zones = []; tirs = []; feux = []; Son.danger(false); Object.assign(h, { x: L.x - 60, y: L.y + 90, mort: false, invul: 2, kx: 0, ky: 0, z: 0, coup: null, saut: null, roule: 0, tour: 0, geant: 0, orage: 0 }); h.vie = vieMax(); h.potions = Math.max(h.potions, HEROS.potions); cam.x = h.x; cam.y = h.y; annoncer('Tu te relèves', 'Tu gardes tout ton équipement', 2.2); Fx.colonne(h.x, h.y, 130, 700, '255,240,170', 1); Son.jouer('potion'); }

// ================= Butin =================
function fabriquer(o, niveau) {
  const R = Object.keys(RARETES); let rar = o.rarete; if (!rar) { const T = TIRAGE[o.tirage || 'groupe']; let n = al(0, 100); for (const k in T) if ((n -= T[k]) <= 0) { rar = k; break; } rar ||= 'bleu'; } if (o.plancher && R.indexOf(rar) < R.indexOf(o.plancher)) rar = o.plancher;
  let id = o.id; if (!id) { let L = Object.keys(OBJETS).filter(i => !OBJETS[i].rouge && (!o.e || OBJETS[i].e === o.e)); const neufs = L.filter(i => !vusObjets[i]); if (neufs.length) L = neufs; const vides = L.filter(i => !equip[OBJETS[i].e] && !objets.some(x => OBJETS[x.id].e === OBJETS[i].e)); if (vides.length && Math.random() < 0.75) L = vides; id = auHasard(L); }
  if (OBJETS[id].rouge) rar = 'rouge'; vusObjets[id] = true; const it = { id, rarete: rar, niveau }, S = STATS[OBJETS[id].e]; for (const s in S) it[s] = Math.round((S[s][0] + S[s][1] * (niveau - 1)) * RARETES[rar].stat * al(0.94, 1.06)); return it;
}
function lacher(it, x, y, i = 0, n = 1, laisse = false) { const q = n > 1 ? i / n * TAU + 0.6 : al(0.4, 2.6), r = laisse ? 70 : n > 1 ? 130 : 90, p = { x: x + Math.cos(q) * r, y: y + Math.sin(q) * r / PERSPECTIVE, r: 30 }; garder(p); objets.push({ ...it, x0: x, y0: y, x1: p.x, y1: p.y, x: p.x, y: p.y, t: -i * 0.14, laisse }); if (!laisse) stats.objets++; }
function pluie(L, x, y, niveau) { L.map(o => fabriquer(o, niveau)).forEach((it, i, T) => lacher(it, x, y, i, T.length)); }
function equiper(o) {
  const e = OBJETS[o.id].e, vieux = equip[e], h = heros, avantVie = vieMax(); objets = objets.filter(x => x !== o); equip[e] = { id: o.id, rarete: o.rarete, niveau: o.niveau, degats: o.degats, vie: o.vie }; if (vieux) lacher(vieux, h.x, h.y, 0, 1, true); h.vie = Math.min(vieMax(), h.vie + Math.max(0, vieMax() - avantVie));
  const R = RARETES[o.rarete]; Son.jouer('equiper'); Fx.onde(h.x, h.y, 200, R.c, 0.45, 26); Fx.colonne(h.x, h.y, 80, 460, R.c, 0.6); Fx.braises(h.x, h.y, 60, 18, R.c); if (e === 'amulette') renard = o.id === 'renard' ? { x: h.x - 50, y: h.y, r: 20, dir: 1, cd: 0, n: 0 } : null; if (o.id === 'double') h.charges = Math.max(h.charges, 2);
  const O = OBJETS[o.id]; annoncer(O.nom, nomTouche(O) + O.texte, 3.2, `rgb(${R.c})`); if (APPRENDRE[SORT_DE[O.touche]] > h.niveau) annoncer('Garde-le', `Ce sort arrive au niveau ${APPRENDRE[SORT_DE[O.touche]]}`, 2);
}
const SORT_DE = { K: 'special', L: 'tourbillon', U: 'ultime' };
let carteDe = null;
const nomTouche = O => O.touche === 'Toujours' ? '' : (tactile ? { J: 'Attaque', K: 'Saut', L: 'Tourbillon', U: 'Cri', I: 'Roulade' } : aManette ? { J: '□', K: '△', L: 'R1', U: '◯', I: '✕' } : { J: 'Touche J', K: 'Touche K', L: 'Touche L', U: 'Touche U', I: 'Touche I' })[O.touche] + ' : ';
function majButin(dt) {
  const h = heros; let pres = null, dp = 120;
  for (const o of objets) { const t0 = o.t; o.t += dt; const k = borne(o.t / 0.55, 0, 1); o.x = o.x0 + (o.x1 - o.x0) * k; o.y = o.y0 + (o.y1 - o.y0) * k; o.z = Math.sin(k * Math.PI) * 150; const R = RARETES[o.rarete]; if (t0 < 0.55 && o.t >= 0.55) { o.z = 0; if (!o.laisse) { Son.jouer(R.son); Fx.onde(o.x, o.y, o.rarete === 'vert' ? 90 : 190, R.c, 0.5, 22); if (o.rarete === 'or' || o.rarete === 'rouge') { Fx.colonne(o.x, o.y, 90, 700, R.c, 0.9); Fx.flash(0.25, R.c); ralenti = Math.max(ralenti, 0.25); } } } if (o.t > 0.6) { const D = dist(o, h); if (D < dp) { dp = D; pres = o; } } }
  if (pres && !equip[OBJETS[pres.id].e] && dp < 85 && !pres.laisse) { equiper(pres); pres = null; }
  let coffre = null; for (const d of decor) if (d.k === 'coffre' && !d.ouvert && dist(d, h) < 150) coffre = d;
  if (pres && veut('equiper')) { pris('equiper'); equiper(pres); pres = null; } else if (coffre && veut('equiper')) { pris('equiper'); ouvrirCoffre(coffre); }
  montrerCarte(pres || (coffre ? { coffre } : null));
}
function montrerCarte(o) {
  const cle = o ? (o.coffre ? 'coffre' : o.id + o.rarete + o.niveau) + aManette + tactile : null; if (cle === carteDe) return; carteDe = cle; const E = $('carte'); E.hidden = !o; if (!o) return; const B = tactile ? 'Touche ici' : aManette ? 'L1' : 'E', mot = (n, t, c) => { const e = document.createElement(n); if (c) e.className = c; e.textContent = t; return e; }, cv = document.createElement('canvas'); cv.width = cv.height = 140; const x = cv.getContext('2d');
  if (o.coffre) { E.style.setProperty('--c', '255,226,122'); const im = img.o_coffre, k = 130 / Math.max(im.width, im.height); x.drawImage(im, 70 - im.width * k / 2, 70 - im.height * k / 2, im.width * k, im.height * k); E.replaceChildren(cv, mot('strong', 'Coffre'), mot('span', 'Qu\'est-ce qu\'il y a dedans ?'), mot('div', B + '\nOuvrir', 'appel')); return; }
  const O = OBJETS[o.id], R = RARETES[o.rarete], v = equip[O.e]; E.style.setProperty('--c', R.c); x.drawImage(icone(o.id), 0, 0, 140, 140); const st = document.createElement('div'); for (const [s, nom] of [['degats', 'dégâts'], ['vie', 'vie']]) if (o[s]) { const d = o[s] - (v ? v[s] || 0 : 0); st.append(mot('span', `${R.nom}. ${o[s]} ${nom} `), mot('span', d ? (d > 0 ? '▲ +' : '▼ ') + d : '= pareil', d >= 0 ? 'mieux' : 'moins')); }
  E.replaceChildren(cv, mot('strong', O.nom), st, mot('span', nomTouche(O) + O.texte), mot('div', B + '\nÉquiper', 'appel')); if (v) E.append(mot('div', `Tu portes : ${OBJETS[v.id].nom} (${RARETES[v.rarete].nom.toLowerCase()}). ${OBJETS[v.id].texte}`, 'porte'));
}
function ouvrirCoffre(d) {
  if (d.piege) { d.vie = 0; decor = decor.filter(x => x !== d); const m = creer('mimic', d.x, d.y, LIEUX.coffre.niveau, { delai: 0.05, eveil: true }); m.butin = [{ tirage: 'champion' }, { tirage: 'champion', plancher: 'or' }]; Fx.fumee(d.x, d.y, 16); Fx.secouer(16); Son.jouer('boss'); annoncer('C\'était un piège !', 'Bats-le pour reprendre ce qu\'il a avalé', 2.2, '#ffb08a'); return; }
  d.ouvert = true; d.n = 'o_ouvert'; d.choc = 0.3; Son.jouer('eclate'); Fx.braises(d.x, d.y, 60, 30, '255,220,110'); Fx.colonne(d.x, d.y, 90, 500, '255,220,110', 0.8); pluie(d.contenu, d.x, d.y + 40, d.niveau || 1);
}

// ================= Outils =================
function contreMenhir(o) { if (o.z > 60) return null; for (const d of decor) if ((d.k === 'dur' || d.k === 'feu' || d.k === 'coffre') && d.vie > 0) { const X = o.x - d.x; if (X > 200 || X < -200) continue; const D = dist(o, d), m = d.r + o.r * 0.8; if (D < m) { const q = versSol(d, o); o.x = d.x + Math.cos(q) * m; o.y = d.y + Math.sin(q) * m / PERSPECTIVE; return d; } } return null; }
function creer(t, x, y, niveau, o = {}) {
  let c = MONSTRES[t], nom = c.nom, ch = null; const k = 1 + PROGRES.vie * (niveau - 1), kd = (c.boss ? 1 : 1.3) * (1 + PROGRES.degats * (niveau - 1)); let vie = c.vie * (c.boss ? 1 : k);
  if (o.champion) { ch = auHasard(CHAMPIONS); vie *= 1.9 * (ch.vie || 1); nom = `${c.nom} ${ch.nom}`; c = { ...c, h: c.h * 1.25, r: c.r * 1.2, v: c.v * (ch.vitesse || 1.1), arme: c.arme / (ch.vitesse ? 1.25 : 1), rayon: c.rayon * 1.12, leger: false, nom }; }
  const m = { t, c, nom, ch, niveau, k, kd, x, y, x0: x, y0: y, r: c.r, z: c.vole || 0, vie, vieMax: vie, dir: x > heros.x ? -1 : 1, kx: 0, ky: 0, arme: 0, armeMax: 1, repos: al(0.4, 1.2), sonne: 0, gel: 0, flash: 0, apparition: o.delai || 0, apMax: o.delai || 1, phase: al(0, TAU), n: 0, elan: 0, tour: Math.random() < 0.5 ? 1 : -1, choc: 0, vu: 0, brule: 0, dort: !o.eveil, grp: o.grp || null, sursaut: 0, tAff: 1 }; monstres.push(m); return m;
}
const zone = o => { const z = Object.assign({ k: 'rond', t: 0, d: 0.8, degats: 12, angle: 0 }, o); zones.push(z); return z; };
function dansZone(z, o) {
  const D = dist(z, o); if (z.k === 'rond') return D < z.r + o.r * 0.35; const q = versSol(z, o);
  if (z.k === 'cone') return D < z.r + o.r * 0.3 && (D < 40 || ecart(q, z.angle) < z.ouv / 2 + 0.12);
  if (z.k === 'rect') { const u = Math.cos(q - z.angle) * D, v = Math.sin(q - z.angle) * D; return u > -20 && u < z.long && Math.abs(v) < z.large / 2 + o.r * 0.3; } return false;
}
function soigner(v, muet) { v = Math.min(v, vieMax() - heros.vie); if (v < 0.5) return; heros.vie += v; if (!muet) { Fx.texte('+' + Math.round(v), heros.x, heros.y - 190, { r: 38, c: '#8dff7a', d: 1, vx: 0 }); Fx.braises(heros.x, heros.y, 60, 12, '120,255,120'); } }
function gagnerXp(n) {
  const h = heros; h.xp += n; const b = NIVEAUX[h.niveau - 1]; if (!b || h.xp < b) return; h.xp -= b; h.niveau++; const neuf = Object.keys(APPRENDRE).find(k => APPRENDRE[k] === h.niveau && h.niveau > 1);
  soigner(vieMax() * 0.35, true); Son.jouer('niveau'); Fx.colonne(h.x, h.y, 150, 900, '255,220,90', 1); Fx.onde(h.x, h.y, 420, '255,220,90', 0.7, 44); Fx.flash(0.35, '255,235,150'); Fx.secouer(10); annoncer(`Niveau ${h.niveau}`, neuf ? `Nouveau sort : ${SORTS[neuf].nom} (${tactile ? 'bouton à droite' : aManette ? { tourbillon: 'R1', ultime: '◯' }[neuf] : SORTS[neuf].touche})` : 'Plus de dégâts, plus de vie', neuf ? 3.4 : 1.6, '#ffe27a');
  for (const m of vifs()) if (dist(m, h) < 330 && !m.c.lourd) { const q = versSol(h, m); m.kx = Math.cos(q) * 900; m.ky = Math.sin(q) * 620; m.sonne = Math.max(m.sonne, 0.6); }
}

// ================= Le héros =================
function viser(portee = 340) { // la souris si le coup vient d'un clic, sinon la direction ; puis on s'aligne sur le monstre le plus proche de cet axe
  const h = heros, [dx, dy] = direction(), net = !!(dx || dy); let q = net ? Math.atan2(dy * PERSPECTIVE, dx) : h.angle;
  if (viseSouris > 0 && souris) q = versSol(h, versMonde(souris));
  let mieux = null, note = 1e9; for (const m of monstres) { if (m.mort || m.apparition > 0 || m.z > 90) continue; const D = dist(h, m) - m.r, e = ecart(versSol(h, m), q); if (D < portee && e < (net || viseSouris > 0 ? 1.0 : 3.2)) { const n = D + e * 150; if (n < note) { note = n; mieux = m; } } }
  if (mieux) q = versSol(h, mieux); h.angle = q; if (Math.abs(Math.cos(q)) > 0.1) h.dir = Math.cos(q) < 0 ? -1 : 1; return mieux;
}
const cadence = () => (a('jumelles') ? 1.65 : a('massue') ? 0.9 : 1) * (heros.geant > 0 ? 1.1 : 1);
function lancerCoup(i) { const h = heros, c = COMBO[i], m = viser(a('etoile') ? 480 : 340); h.coup = { ...c, t: 0, i, fait: false }; const D = m ? dist(h, m) - m.r - h.r : 80, e = borne(D / 130, 0.1, 1) * c.elan; h.kx = Math.cos(h.angle) * e; h.ky = Math.sin(h.angle) / PERSPECTIVE * e; Son.jouer('coup'); }
const chMax = () => a('double') ? 2 : 1, rMax = () => a('lievre') ? 2 : 1;
function majHeros(dt) {
  const h = heros, [dx, dy] = direction();
  for (const k in voulu) voulu[k] -= dt; viseSouris -= dt; for (const k of ['invul', 'mal', 'tEnchaine', 'cri', 'geant', 'orage', 'lent', 'cdTour', 'cdCri', 'pas']) h[k] = Math.max(0, (h[k] || 0) - dt);
  h.vieVue += (h.vie - h.vieVue) * Math.min(1, dt * 5);
  if (h.charges < chMax()) { h.special += dt; if (h.special >= SORTS.special.recharge) { h.special = 0; h.charges++; } } if (h.roulades < rMax()) { h.cdRoule += dt; if (h.cdRoule >= SORTS.roulade.recharge) { h.cdRoule = 0; h.roulades++; } }
  if (h.orage > 0 && (h.tOrage = (h.tOrage || 0) - dt) <= 0) { h.tOrage = 0.2; const C = vifs().filter(m => dist(m, h) < 640); if (C.length) eclairSur(auHasard(C), D0() * 1.7 * a('orage')); } if (h.geant > 0 && Math.random() < 0.4) Fx.braises(h.x, h.y, 60, 1, '255,190,60');
  if (h.mort) { h.tMort -= dt; h.pose = 'h_hit'; if (h.tMort <= 0) renaitre(); return; }
  const f = Math.exp(-8 * dt); h.x += h.kx * dt; h.y += h.ky * dt; h.kx *= f; h.ky *= f;
  if (veut('potion') && h.potions > 0 && h.vie < vieMax() - 1) { pris('potion'); h.potions--; soigner(vieMax() * HEROS.potion); Son.jouer('potion'); Fx.colonne(h.x, h.y, 90, 420, '255,110,130', 0.7); }

  // La roulade coupe tout, sauf le saut
  if (veut('roulade') && h.roulades > 0 && !h.saut && h.roule <= 0) {
    pris('roulade'); h.coup = null; h.tour = 0; h.etape = 0; h.roulades--; h.roule = SORTS.roulade.duree; h.invul = Math.max(h.invul, SORTS.roulade.invul); h.percutes.clear(); h.kx = h.ky = 0; h.tTrace = 0;
    h.dr = dx || dy ? Math.atan2(dy * PERSPECTIVE, dx) : h.angle; h.angle = h.dr; if (Math.abs(Math.cos(h.dr)) > 0.1) h.dir = Math.cos(h.dr) < 0 ? -1 : 1; Son.jouer('roulade'); Fx.fumee(h.x, h.y, 7); Fx.feuilles(h.x, h.y, 20, 8);
  }
  if (h.roule > 0) {
    h.roule -= dt; const v = SORTS.roulade.vitesse * (0.55 + 0.45 * Math.max(0, h.roule) / SORTS.roulade.duree); h.x += Math.cos(h.dr) * v * dt; h.y += Math.sin(h.dr) / PERSPECTIVE * 1.15 * v * dt; h.pose = 'h_roll';
    if (a('feu') && (h.tTrace -= dt) <= 0) { h.tTrace = 0.03; feux.push({ x: h.x, y: h.y, r: 66, t: 0, d: 2.8, p: D0() * 0.45 * a('feu') }); }
    if (a('boule')) for (const m of vifs()) if (!h.percutes.has(m) && m.z < 90 && dist(h, m) < h.r + m.r + 34) { h.percutes.add(m); h.invul = Math.max(h.invul, 0.25); blesser(m, D0() * 1.6 * a('boule'), versSol(h, m), { recul: 1400, gros: true }); frein(0.03); }
    if (h.roule <= 0 && a('lievre')) h.pas = 0.5; return placer();
  }
  if (h.saut) {
    const s = h.saut; s.t += dt; const k = Math.min(1, s.t / SORTS.special.saut); h.x = s.x0 + (s.x1 - s.x0) * k; h.y = s.y0 + (s.y1 - s.y0) * k; h.z = Math.sin(k * Math.PI) * 190; h.pose = 'a_saut'; h.invul = Math.max(h.invul, 0.1);
    if (k >= 1) { h.saut = null; h.z = 0; h.pose = 'a_sol'; h.tSol = 0.13; ecraser(h.x, h.y); } return placer();
  }
  if (h.tSol > 0) { h.tSol -= dt; h.pose = 'a_sol'; return placer(); }
  if (veut('ultime') && sait('ultime') && h.cdCri <= 0) { pris('ultime'); lancerCri(); } if (h.cri > 0) { h.pose = 'a_cri'; return placer(); }
  if (veut('special') && h.charges > 0 && (!h.coup || h.coup.fait)) { pris('special'); return lancerSaut(); }
  if (veut('tourbillon') && sait('tourbillon') && h.cdTour <= 0) { pris('tourbillon'); h.coup = null; h.tour = SORTS.tourbillon.duree; h.tTour = 0; h.tEff = 0; h.cdTour = SORTS.tourbillon.recharge; Son.jouer('lancer'); }
  const v = HEROS.vitesse * (a('lievre') ? 1.13 : 1) * (h.lent > 0 ? 0.6 : 1) * (h.pas > 0 ? 1.2 : 1);

  // Le tourbillon : on se déplace en frappant tout autour
  if (h.tour > 0) {
    h.tour -= dt; h.tTour -= dt; h.tEff -= dt; h.pose = 'a_tour'; h.x += dx * v * 1.05 * dt; h.y += dy * v * 0.86 * dt; const T = SORTS.tourbillon, R = T.rayon * taille(), c = a('eclairs') ? '120,210,255' : a('ouragan') ? '150,255,220' : a('lanceur') ? '255,130,60' : '255,200,60';
    if (a('ouragan')) for (const m of vifs()) if (!m.c.lourd && m.z < 90) { const D = dist(m, h); if (D < 560 && D > 105) { const q = versSol(m, h), s = 620 * a('ouragan') * dt; m.x += Math.cos(q) * s; m.y += Math.sin(q) / PERSPECTIVE * s; } }
    if (h.tEff <= 0) { h.tEff = 0.24; if (a('eclairs')) { const C = vifs().filter(m => dist(m, h) < 480); for (let i = 0; i < 2 && C.length; i++) eclairSur(auHasard(C), D0() * 0.9 * a('eclairs')); } if (a('lanceur')) for (let i = 0; i < 3; i++) { const q = h.tour * 5 + i * TAU / 3; haches.push({ x: h.x, y: h.y, q, t: 0, reste: 0.7, vus: new Set(), p: D0() * 0.85 * a('lanceur') }); } }
    if (h.tTour <= 0) { h.tTour = T.pas; if (frapper(h, R, 0, TAU, T.p, { recul: a('ouragan') ? 60 : 260 })) frein(0.012); h.sensTour = -(h.sensTour || 1); const q = al(0, TAU); Fx.arc({ suit: h, haut: 60, r: R, plat: 0.66, a0: q, a1: q + 5.4, trace: 0.13, d: 0.28, c }); Son.jouer('coup'); if (a('ouragan')) Fx.onde(h.x, h.y, 420, '170,255,230', 0.35, 10); }
    if (h.tour <= 0) h.etape = 0; return placer();
  }
  // Le combo
  if (h.coup) {
    const c = h.coup; c.t += dt * cadence(); h.pose = a('jumelles') && !c.gros ? 'a_tour' : c.pose[c.t < c.frappe ? 0 : 1];
    if (!c.fait && c.t >= c.frappe) { c.fait = true; porterCoup(c); }
    if (c.t >= c.fin && (veut('attaque') || tenu('attaque'))) { pris('attaque'); lancerCoup(h.etape); h.etape = (h.etape + 1) % 3; } else if (c.t >= c.d) { h.coup = null; h.tEnchaine = 0.4; }
    h.x += dx * v * 0.42 * dt; h.y += dy * v * 0.34 * dt; return placer();
  }
  if (h.tEnchaine <= 0) h.etape = 0;
  if (veut('attaque') || tenu('attaque')) { pris('attaque'); lancerCoup(h.etape); h.etape = (h.etape + 1) % 3; return placer(); }
  const w = v * (h.mal > 0.2 ? 0.4 : 1); h.x += dx * w * dt; h.y += dy * w * 0.82 * dt;
  if (dx || dy) { h.angle = Math.atan2(dy * PERSPECTIVE, dx); if (Math.abs(dx) > 0.15) h.dir = dx < 0 ? -1 : 1; const p = Math.floor(h.marche) % 6; h.marche += dt * 15.5 * H(dx, dy); const n = Math.floor(h.marche) % 6; h.pose = 'r' + (n + 1); if (p !== n && n % 3 === 0) Fx.fumee(h.x, h.y, 2, '205,190,140', 16, 50); } else { h.pose = 'h_idle'; h.marche = 0; }
  placer();
}
function placer() { garder(heros); if (!heros.saut) contreMenhir(heros); if (heros.roule <= 0 && !heros.saut) for (const m of monstres) if (m.apparition <= 0 && m.z < 90 && !m.charge && (m.c.lourd || !m.c.leger)) { const D = dist(heros, m), n = (heros.r + m.r) * 0.72; if (D < n && D > 1) { const q = versSol(m, heros), p = (n - D) * 0.35; heros.x += Math.cos(q) * p; heros.y += Math.sin(q) / PERSPECTIVE * p; } } }
const frein = t => { if (!doux) arret = Math.max(arret, t); };
const couleurArme = () => a('braise') ? '255,120,40' : a('givre') ? '130,220,255' : a('etoile') ? '255,235,110' : a('foudre') ? '200,140,255' : a('massue') ? '255,80,70' : a('jumelles') ? '255,150,60' : '255,200,60';
function porterCoup(c) {
  const h = heros, jum = a('jumelles'), R = c.portee * taille() * (a('massue') ? 1.12 : 1), s = c.sens, ouv = jum ? TAU : c.ouv, cc = couleurArme(), F = RARETES[equip.arme?.rarete]?.force || 1;
  Fx.arc({ suit: h, haut: 58 * taille(), r: R * 1.02, plat: 0.66, a0: h.angle - ouv / 2 * s * 0.97, a1: h.angle + ouv / 2 * s * 0.97, trace: c.gros ? 0.09 : 0.1, d: c.gros ? 0.42 : 0.3, c: cc });
  const n = frapper(h, R, h.angle, ouv, c.p * (jum ? 0.75 * (1 + (F - 1) * 0.5) : 1), { recul: c.recul, gros: c.gros, gel: c.gros && a('givre') ? 1.7 * F : 0, arme: true });
  if (a('etoile')) lame(h.angle, 0.7 * F * (c.gros ? 1.6 : 1), c.gros ? 78 : 54);
  if (c.gros) {
    const X = h.x + Math.cos(h.angle) * 105 * taille(), Y = h.y + Math.sin(h.angle) / PERSPECTIVE * 105; Fx.onde(X, Y, 210 * taille(), cc, 0.35, 32); Fx.fissure(X, Y, 140 * taille(), cc); Fx.cailloux(X, Y, 11, 430); Fx.secouer(n ? 13 : 6); Son.jouer('gros');
    if (a('braise')) { exploserAmi(X, Y, 240, 1.7 * F, '255,120,40'); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; feux.push({ x: X + Math.cos(q) * 110, y: Y + Math.sin(q) * 74, r: 74, t: 0, d: 2.2, p: D0() * 0.35 * F }); } }
    if (a('givre')) { Fx.glace(X, Y, 180, 14, 0.8); Fx.boule(X, Y, 40, 150, '150,225,255'); Son.jouer('cristal'); }
    if (a('massue')) { anneaux.push({ x: X, y: Y, r: 60, max: 680, v: 1300, p: 2.1 * F, vus: new Set(), c: '255,90,60' }); Fx.secouer(24); Son.jouer('enorme'); }
  }
  if (n) { Son.jouer('impact'); frein(c.gros ? 0.075 : Math.min(0.045, 0.025 + n * 0.004)); Fx.secouer(c.gros ? 17 : 5 + Math.min(5, n)); if (c.gros && !doux) Fx.coupDeZoom(0.03); }
}
function lame(q, p, r) { tirs.push({ ami: true, lame: true, x: heros.x + Math.cos(q) * 60, y: heros.y + Math.sin(q) / PERSPECTIVE * 60, z: 50, a: q, v: 1150, r, p, reste: 0.55, t: 0, vus: new Set() }); }
function frapper(o, R, q, ouv, p, opt = {}) { // tout ce qui est dans l'arc ; casse aussi le décor et renvoie les tirs
  let n = 0; const d = D0() * p;
  for (const m of [...monstres]) { if (m.mort || m.apparition > 0 || m.z > 90) continue; const D = dist(o, m); if (D > R + m.r * 0.8) continue; if (ouv < 6 && D > m.r + 30 && ecart(versSol(o, m), q) > ouv / 2 + 0.15) continue; blesser(m, d, ouv < 6 ? versSol(o, m) + Math.atan2(Math.sin(q - versSol(o, m)), Math.cos(q - versSol(o, m))) * 0.4 : versSol(o, m), { ...opt, combo: true }); n++; }
  for (const t of tirs) if (!t.ami && dist(o, t) < R + 20 && (ouv >= 6 || ecart(versSol(o, t), q) < ouv / 2 + 0.3)) { t.ami = true; t.renvoye = true; t.a = t.pere && !t.pere.mort ? versSol(t, t.pere) : t.a + Math.PI; t.v = 1150; t.p = 2; t.reste = 1.2; t.vus = new Set(); Fx.etoile(t.x, t.y, t.z, 120, '150,255,200'); Fx.texte('Renvoyé !', t.x, t.y - 90, { r: 28, c: '#9dffb0' }); Son.jouer('cristal'); }
  for (const e of [...decor]) if (e.vie > 0 && dist(o, e) < R + e.r && (ouv >= 6 || ecart(versSol(o, e), q) < ouv / 2 + 0.3)) casser(e);
  return n;
}
function casser(d) {
  if (d.k === 'champi') { if (d.t < 0) { d.t = 0; d.choc = 0.3; Son.jouer('alerte'); } return; } if (d.k === 'coffre' && !d.ouvert && heros.coup) return ouvrirCoffre(d); if (d.k !== 'casse' || d.vie <= 0) return;
  d.vie = 0; const im = img[d.n]; Fx.briser(im, d.x, d.y, 0, d.h * im.width / im.height, d.h, false, 0, 0, 3); Fx.fumee(d.x, d.y, 4); Son.jouer('eclate'); const u = Math.random(); if (u < 0.3) amis.push({ soin: true, x: d.x, y: d.y, t: 0 }); else orbes.push(...Array.from({ length: 2 }, () => orbe(d.x, d.y)));
}
const orbe = (x, y, v = 1) => ({ x, y, z: 30, vx: al(-260, 260), vy: al(-180, 180), vz: al(200, 420), t: 0, v });
function exploserAmi(x, y, R, p, c, o = {}) { Fx.boule(x, y, 50, R * 0.9, c); Fx.onde(x, y, R * 1.1, c, 0.4, 32); Fx.fumee(x, y, 8, '255,200,150', 50, 320); Fx.secouer(11); if (temps > tImpact) { Son.jouer('gros'); tImpact = temps + 0.07; } for (const m of vifs()) if (m.z < 90 && dist(m, { x, y }) < R + m.r * 0.5) blesser(m, D0() * p, versSol({ x, y }, m), { recul: 850, gros: true, sec: true, ...o }); for (const d of [...decor]) if (d.vie > 0 && dist(d, { x, y }) < R) casser(d); }
function exploserChampi(d) { d.vie = 0; const im = img.p_champignon; Fx.briser(im, d.x, d.y, 0, d.h * im.width / im.height, d.h, false, 0, 0, 4); exploserAmi(d.x, d.y, 250, 3.6, '255,110,70', { recul: 1300, etourdit: 1 }); Son.jouer('enorme'); }
function lancerSaut() {
  const h = heros; h.charges--; h.coup = null; h.tour = 0; const m = viser(620), S = SORTS.special, D = m ? Math.min(S.distance * 1.25, Math.max(0, dist(h, m) - m.r * 0.5)) : S.distance * 0.75, b = { x: h.x + Math.cos(h.angle) * D, y: h.y + Math.sin(h.angle) / PERSPECTIVE * D, r: h.r }; garder(b); h.saut = { t: 0, x0: h.x, y0: h.y, x1: b.x, y1: b.y }; if (a('double')) h.bouclier = 6; Son.jouer('lancer'); Fx.fumee(h.x, h.y, 8);
}
function ecraser(x, y) {
  const S = SORTS.special, R = S.rayon * taille(), G = a('gel'), c = G ? '140,225,255' : a('ronces') ? '150,240,80' : a('double') ? '80,255,170' : '110,200,255', n = frapper({ x, y }, R, 0, TAU, S.p, { recul: 950, gros: true, gel: G ? 2 * G : 0 });
  Fx.onde(x, y, R * 1.25, c, 0.45, 42); Fx.onde(x, y, R * 0.8, '255,255,240', 0.3, 18); Fx.fissure(x, y, R * 1.05, c); Fx.cailloux(x, y, 22, 560); Fx.fumee(x, y, 12, '200,190,150', 60, 380); Fx.secouer(24); Son.jouer('enorme'); frein(n ? 0.085 : 0.03); if (!doux) Fx.coupDeZoom(0.05);
  if (G) { Fx.glace(x, y, R, 20, 1); Fx.glace(x, y, R * 0.55, 10, 1); Son.jouer('cristal'); }
  if (a('ronces')) { const F = a('ronces'); feux.push({ ronces: true, x, y, r: R * 1.05, t: 0, d: 4, p: D0() * 0.4 * F }); for (let i = 0; i < 7; i++) Fx.racine(x + Math.cos(i * 0.9) * R * 0.65, y + Math.sin(i * 0.9) * R * 0.42, 46, 4); Son.jouer('racines'); }
}
function lancerCri() {
  const h = heros, S = SORTS.ultime; h.cri = 0.42; h.invul = Math.max(h.invul, 0.8); h.coup = null; h.tour = 0; h.cdCri = S.recharge; Son.jouer('enorme'); Son.jouer('boss'); Fx.flash(0.5, '255,220,120'); Fx.secouer(28); Fx.onde(h.x, h.y, S.rayon * 1.2, '255,190,60', 0.7, 54); Fx.onde(h.x, h.y, S.rayon * 0.8, '255,255,230', 0.5, 26); Fx.colonne(h.x, h.y, 170, 800, '255,200,80', 0.9); ralenti = Math.max(ralenti, 0.3); if (!doux) Fx.coupDeZoom(0.08); tirs = tirs.filter(t => t.ami);
  const plus = a('chene') || a('geant') || a('orage'); for (const m of vifs()) if (dist(m, h) < S.rayon + m.r) blesser(m, D0() * S.p * (plus ? 0.6 : 1), versSol(h, m), { recul: a('chene') ? 100 : 850, gros: true, etourdit: 1.4 });
  if (a('chene')) { const C = vifs().filter(m => dist(m, h) < 700), b = C.length ? C.sort((x, y) => C.filter(o => dist(o, y) < 300).length - C.filter(o => dist(o, x) < 300).length)[0] : { x: h.x + h.dir * 220, y: h.y }; chutes.push({ x: b.x, y: b.y + 20, t: 0, d: 0.62, F: a('chene') }); }
  if (a('geant')) { h.geant = 6 + 3 * a('geant'); Fx.colonne(h.x, h.y, 240, 1000, '255,180,60', 1.1); } if (a('orage')) h.orage = 5.5 + 2.5 * a('orage');
}
function eclairSur(m, p) { Fx.foudre(m.x + al(-90, 90), m.y - 640, m.x, m.y - m.c.h * 0.4, '150,220,255', 0.24); Fx.onde(m.x, m.y, 120, '150,220,255', 0.3, 18); Fx.etincelles(m.x, m.y, 40, 9, '170,230,255', 460); Fx.boule(m.x, m.y, 30, 70, '170,225,255', 0.2); if (temps > tTouche) { Son.jouer('eclair'); tTouche = temps + 0.12; } blesser(m, p, 0, { recul: 0, sec: true, etourdit: 0.35 }); }
function toucherHeros(v, o, qui, force = 520) {
  const h = heros; if (h.mort || etat !== 'jeu') return false; if (h.invul > 0) { if (h.roule > 0 && !(h.tEsq > temps)) { h.tEsq = temps + 0.6; Fx.texte('Esquivé !', h.x, h.y - 180, { r: 28, c: '#bff4ff', d: 0.7, vx: 0 }); } return false; }
  if (h.bouclier > 0) { h.bouclier = 0; h.invul = 0.6; Fx.onde(h.x, h.y, 220, '80,255,170', 0.4, 26); Fx.texte('Protégé !', h.x, h.y - 180, { r: 30, c: '#8dffc8', d: 0.8, vx: 0 }); Son.jouer('cristal'); return true; }
  if (invincible) return true; if (h.geant > 0) v *= 0.5; h.vie -= v; stats.recus[qui] = (stats.recus[qui] || 0) + v; const fort = v > vieMax() * 0.1; h.mal = 0.25; h.invul = fort ? 0.55 : 0.3; if (o.givre || o.ch?.givre) h.lent = 1.4;
  if (fort && h.geant <= 0 && h.tour <= 0) { h.coup = null; const q = versSol(o, h); h.kx = Math.cos(q) * force; h.ky = Math.sin(q) / PERSPECTIVE * force; frein(0.06); }
  Fx.secouer(fort ? 15 : 7); Fx.flash(fort ? 0.3 : 0.14, '255,60,40'); Fx.texte('-' + Math.round(v), h.x, h.y - 170, { r: fort ? 42 : 32, c: '#ff6a55' }); Son.jouer('mal');
  if (h.vie <= 0) { h.vie = 0; h.mort = true; h.tMort = 1.6; h.tour = 0; h.coup = null; h.saut = null; h.z = 0; h.roule = 0; stats.morts++; ralenti = 1.2; Son.jouer('enorme'); } return true;
}

// ================= Les monstres =================
function couper(m) { if (m.zones) for (const z of m.zones) z.fini = true; m.zones = null; m.arme = 0; m.charge = null; m.pique = null; if (m.t === 'gargouille') m.z = 0; }
function blesser(m, p, q, o = {}) {
  if (m.mort) return; if (m.dort) { m.dort = false; if (m.grp) m.grp.alerte = true; }
  const crit = !o.brulure && Math.random() < 0.12; if (crit) p *= 1.9; if (m.gel > 0) p *= 1.25; p = Math.max(1, Math.round(p * al(0.9, 1.1))); m.vie -= p; m.flash = 0.1; m.choc = 0.15; m.vu = 4; const c = m.c, lourd = c.lourd, k = lourd ? 0.06 : c.leger ? 1 : 0.42;
  if (o.recul) { m.kx = Math.cos(q) * o.recul * k + m.kx * 0.2; m.ky = Math.sin(q) / PERSPECTIVE * o.recul * k + m.ky * 0.2; m.lance = o.recul * k > 600 ? 0.35 : 0; }
  if (!lourd && !m.charge && !m.pique && !o.brulure && (c.leger || o.gros) && !(m.tenace > temps)) { couper(m); m.sonne = Math.max(m.sonne, o.gros ? 0.45 : 0.22); m.tenace = temps + (c.leger ? 1.1 : 2.4); } // après avoir été coupé, il finit son attaque suivante
  if (o.etourdit && !c.boss) { m.sonne = Math.max(m.sonne, o.etourdit * (lourd ? 0.5 : 1)); couper(m); }
  if (o.gel) { m.gel = Math.max(m.gel, o.gel * (c.boss ? 0.25 : lourd ? 0.5 : 1)); if (!c.boss) couper(m); }
  const z = m.z + c.h * 0.45; if (!o.brulure) { Fx.etoile(m.x - Math.cos(q) * m.r * 0.5, m.y, z, o.gros || crit ? 150 : 92, o.gros ? '255,190,80' : '255,240,170'); Fx.etincelles(m.x, m.y, z, o.gros ? 10 : 6, o.combo ? couleurArme() : '255,214,90', 620); if (crit) Fx.entaille(m.x, m.y, z, 190, al(-0.9, 0.9), '255,170,50'); }
  if (!o.brulure || Math.random() < 0.6) Fx.texte(String(p) + (crit ? ' !' : ''), m.x, m.y - m.z - c.h * 0.9, crit ? { r: 50, c: '#ff8a1f', d: 0.9 } : o.gros ? { r: 38, c: '#ffc23a', d: 0.75 } : { r: o.brulure ? 22 : 28, c: o.brulure ? '#ff9a5a' : '#fff2b0', d: 0.6 });
  if (o.arme && a('foudre')) { let de = m, reste = 3; const vus = new Set([m]); while (reste--) { const s = vifs().filter(n => !vus.has(n) && n.z < 90 && dist(n, de) < 330).sort((x, y) => dist(x, de) - dist(y, de))[0]; if (!s) break; vus.add(s); Fx.foudre(de.x, de.y - 60, s.x, s.y - 60, '205,150,255', 0.22); blesser(s, D0() * 0.5 * a('foudre'), versSol(de, s), { recul: 120, sec: true }); de = s; } if (vus.size > 1 && temps > tTouche) { Son.jouer('eclair'); tTouche = temps + 0.12; } }
  if (m.t === 'voleur' && Math.random() < 0.5) orbes.push(orbe(m.x, m.y));
  if (c.boss) { const s = Math.floor(m.vie / m.vieMax * 5); if (m.seuil !== undefined && s < m.seuil && s >= 0) for (const u of [-1, 1]) amis.push({ soin: true, x: m.x + u * 130, y: m.y + 60, t: 0 }); m.seuil = s; } // des cœurs tous les 20 % de vie
  if (m.vie <= 0 && !m.mort) tuer(m, q, o);
}
function tuer(m, q, o = {}) {
  if (m.mort) return; m.mort = true; const c = m.c, s = img[c.img], w = c.h * s.width / s.height, h = heros; couper(m); stats.tues++; if (temps > tImpact) { Son.jouer('eclate'); tImpact = temps + 0.05; }
  serie.n = temps - serie.t < 0.45 ? serie.n + 1 : 1; serie.t = temps; stats.max = Math.max(stats.max, serie.n);
  const gele = m.gel > 0 && a('givre'); if (gele) { Fx.glace(m.x, m.y, 90, 10, 0.5); Fx.boule(m.x, m.y, 50, 110, '150,225,255'); const F = a('givre'); plusTard(0.06, () => { for (const n of vifs()) if (dist(n, m) < 190 + n.r) blesser(n, D0() * 0.9 * F, versSol(m, n), { recul: 200, sec: true }); Son.jouer('cristal'); }); }
  // Les petits partent en vol et renversent leurs copains ; les gros éclatent sur place
  if (c.leger && (o.gros || Math.random() < 0.35) && !gele && corps.length < 12) corps.push({ n: c.img, h: c.h, m: m.dir > 0, x: m.x, y: m.y, z: 30, q, v: (o.gros ? 1150 : 700) * al(0.8, 1.15), vz: al(320, 560), rot: 0, t: 0, vus: new Set([m]) });
  else { Fx.briser(s, m.x, m.y, m.z, w, c.h, m.dir > 0, Math.cos(q) * 1.6, Math.sin(q) * 1.6, c.leger ? 4 : 6); Fx.onde(m.x, m.y, m.r * 3.2, gele ? '150,225,255' : '255,214,120', 0.35, 20); } Fx.braises(m.x, m.y, m.r * 1.3, c.leger ? 8 : 26); Fx.fumee(m.x, m.y, 4, '230,220,190', m.r); if (!c.leger) { Fx.secouer(14); frein(0.07); }
  for (let i = 0; i < Math.min(12, c.n); i++) orbes.push(orbe(m.x, m.y, c.n / Math.min(12, c.n)));
  if (Math.random() < 0.13 || !c.leger) amis.push({ n: auHasard(['n_renard', 'n_lapin', 'n_herisson', 'n_grenouille']), x: m.x, y: m.y, d: m.x > h.x ? 1 : -1, t: 0 }); // l'animal prisonnier du sort repart libre
  if (Math.random() < (c.leger ? 0.05 : 0.45)) amis.push({ soin: true, x: m.x, y: m.y, t: 0 });
  if (a('sang')) soigner(vieMax() * 0.018 * a('sang'), true); if (a('hiver') && ++morts8 >= 8) { morts8 = 0; const F = a('hiver'); Fx.onde(h.x, h.y, 480, '150,230,255', 0.6, 46); Fx.glace(h.x, h.y, 330, 24, 0.9); Fx.flash(0.2, '170,230,255'); Son.jouer('cristal'); for (const n of vifs()) if (dist(n, h) < 460) blesser(n, D0() * 1.2 * F, versSol(h, n), { gel: 1.8, sec: true }); }
  if (a('gland') && !(o.gland > 2)) { const F = a('gland'), g0 = (o.gland || 0) + 1; plusTard(0.09, () => exploserAmi(m.x, m.y, 180, 0.95 * F, '255,190,60', { recul: 500, gland: g0 })); }
  if (m.butin) pluie(m.butin, m.x, m.y, m.niveau); const G = m.grp;
  if (m.ch) pluie([{ tirage: 'champion' }], m.x, m.y, m.niveau);
  if (m.t === 'voleur') { pluie([{ tirage: 'champion' }, { tirage: 'champion' }], m.x, m.y, m.niveau); }
  if (G && G.membres.every(x => x.mort)) { G.etat = 'fini'; const g1 = G.G; if (!m.ch && m.t !== 'voleur' || g1.objets) { const L = Array.from({ length: g1.sur === 'massue' ? 4 : m.t === 'voleur' ? 1 : g1.ch ? 1 : g1.objets || 1 }, () => ({ tirage: g1.tirage || 'groupe' })); if (g1.sur) L[0] = OBJETS[g1.sur] ? { id: g1.sur } : { ...L[0], e: g1.sur }; pluie(L, m.x, m.y, m.niveau); } ralenti = Math.max(ralenti, 0.35); if (g1.fin) { const l = LIEUX.forge; portail = { x: l.x + 520, y: l.y - 40, t: 0 }; annoncer('La route est libre', 'Entre dans le portail quand tu veux finir l\'essai', 4); Son.jouer('pret'); } }
  if (c.boss) { ogreMort = true; for (const n of vifs()) if (!n.grp) { n.vie = 0; tuer(n, 0); } zones = []; tirs = []; Fx.flash(0.9); Fx.secouer(34); Fx.colonne(m.x, m.y, 220, 900, '255,230,130', 1.3); Fx.fissure(m.x, m.y, 420); Son.jouer('enorme'); Son.jouer('victoire'); ralenti = 1.4; h.invul = 3; ouvrir(); Son.danger(false); soigner(vieMax()); annoncer('L\'Ogre est vaincu', 'Un passage s\'ouvre à l\'est, vers un autre monde', 4, '#ffe27a'); }
}
function majMonstres(dt) {
  const h = heros; let assauts = monstres.filter(m => m.arme > 0 || m.charge || m.pique).length;
  for (const m of monstres) {
    if (m.mort) continue; const c = m.c; m.phase += dt; for (const k of ['flash', 'choc', 'elan', 'lance', 'vu', 'sursaut']) m[k] = Math.max(0, (m[k] || 0) - dt); if (m.dort) continue;
    if (m.apparition > 0) { m.apparition -= dt; if (m.apparition <= 0) { Fx.fumee(m.x, m.y, 4); Fx.onde(m.x, m.y, 100, '255,170,90', 0.35, 16); } continue; }
    const v0 = H(m.kx, m.ky); m.x += m.kx * dt; m.y += m.ky * dt; const f = Math.exp(-5.5 * dt); m.kx *= f; m.ky *= f;
    if (!m.pique) { const mur = garder(m), men = contreMenhir(m); if ((mur || men) && m.lance > 0 && v0 > 420 && !m.charge) { m.lance = 0; m.kx *= -0.25; m.ky *= -0.25; Fx.cailloux(m.x, m.y, 6, 300); m.sonne = Math.max(m.sonne, 0.7); if (men) fendre(men); blesser(m, D0() * 0.5, 0, { sec: true }); if (m.mort) continue; } }
    if (m.gel > 0) { m.gel -= dt; continue; } if (m.charge) { majCharge(m, dt); continue; } if (m.pique) { majPique(m, dt); continue; } if (m.sonne > 0) { m.sonne -= dt; continue; }
    const D = dist(m, h), q = versSol(m, h); if (!m.arme) m.dir = h.x > m.x ? 1 : -1;
    if (m.arme > 0) { m.arme -= dt; if (m.suit) for (const z of m.zones) if (z.suit && m.arme > 0.3) { z.x += (h.x - z.x) * dt * 4; z.y += (h.y - z.y) * dt * 4; garder(z, 0); } if (m.arme <= 0) { m.arme = 0; frappeMonstre(m); } continue; }
    if (c.att === 'fuite') { m.fuite = (m.fuite || 0) + dt; const L = LIEUX[m.grp?.G.lieu || 'cache']; if (m.fuite > 24) { m.mort = true; Fx.fumee(m.x, m.y, 14); Fx.colonne(m.x, m.y, 90, 500, '200,120,255', 0.7); annoncer('Le voleur s\'est échappé', '', 1.8); if (m.grp) m.grp.G = { ...m.grp.G, objets: 1 }; continue; } let u = versSol(h, m); const b = versSol(m, L), bord = dist(m, L) / L.r; if (bord > 0.6) u += Math.atan2(Math.sin(b - u), Math.cos(b - u)) * Math.min(1, (bord - 0.6) * 2.4); u += Math.sin(m.phase * 2.3) * 0.7; const v = c.v * (D < 330 ? 1.12 : 0.55); m.x += Math.cos(u) * v * dt; m.y += Math.sin(u) / PERSPECTIVE * v * dt; m.dir = Math.cos(u) > 0 ? 1 : -1; if (Math.random() < 0.1) Fx.braises(m.x, m.y, 14, 1); continue; }
    if (m.ch && (m.tAff -= dt) <= 0 && D < 700 && !h.mort) { m.tAff = 2.6; if (m.ch.feu) zone({ x: h.x, y: h.y, r: 95, d: 1, degats: 9 * m.kd, qui: m.nom, feu: true }); if (m.ch.givre) zone({ x: h.x, y: h.y, r: 120, d: 1, degats: 6 * m.kd, qui: m.nom, givre: true }); }
    if (m.elan > 0) continue; m.repos -= dt; if (h.mort) continue;
    if (m.repos <= 0 && D < c.portee && (assauts < ATTAQUANTS || c.boss || c.att === 'boum')) { armer(m, D, q); assauts++; continue; }
    let vx, vy; const loin = c.loin || c.portee * 0.62; if (D > loin * 1.25) { vx = Math.cos(q); vy = Math.sin(q); } else if (D < loin * 0.7 && c.att !== 'boum') { vx = -Math.cos(q) * 0.6; vy = -Math.sin(q) * 0.6; } else if (c.att === 'boum') { vx = Math.cos(q); vy = Math.sin(q); } else { vx = -Math.sin(q) * m.tour * 0.5; vy = Math.cos(q) * m.tour * 0.5; if (Math.random() < dt * 0.35) m.tour *= -1; }
    for (const o of monstres) if (o !== m && o.apparition <= 0 && !o.mort) { const ax = o.x - m.x; if (ax > 150 || ax < -150) continue; const n = dist(o, m), e = (o.r + m.r) * 1.1; if (n < e && n > 0.1) { const u = versSol(o, m); vx += Math.cos(u) * (1 - n / e) * 2.2; vy += Math.sin(u) * (1 - n / e) * 2.2; } }
    m.x += vx * c.v * dt; m.y += vy / PERSPECTIVE * c.v * 1.1 * dt;
  }
  monstres = monstres.filter(m => !m.mort);
}
function fendre(d) { if (d.dur) return; d.vie--; d.choc = 0.35; Fx.cailloux(d.x, d.y, 14, 420); if (d.vie <= 0) { Fx.briser(img[d.n], d.x, d.y, 0, d.h * img[d.n].width / img[d.n].height, d.h, false, 0, 0, 4); Fx.fumee(d.x, d.y, 10); } }
function armer(m, D, q) {
  const c = m.c, h = heros; m.arme = m.armeMax = c.arme; m.zones = []; m.suit = false; m.angle = q; const z = o => { const n = zone({ proprio: m, qui: m.nom, d: m.arme, degats: c.degats * m.kd, ...o }); m.zones.push(n); return n; }; if (!c.leger) Son.jouer('alerte');
  if (c.att === 'bond') { const L = Math.min(D, c.portee * 1.1); z({ x: m.x + Math.cos(q) * L, y: m.y + Math.sin(q) / PERSPECTIVE * L, r: c.rayon }); }
  if (c.att === 'tir') z({ k: 'rect', x: m.x, y: m.y, angle: q, long: 900, large: 34, degats: 0, muet: true, suitTir: true });
  if (c.att === 'boum') z({ x: m.x, y: m.y, r: c.rayon, colle: true });
  if (c.att === 'charge') z({ k: 'rect', x: m.x, y: m.y, angle: q, long: c.long, large: c.large, degats: 0, muet: true });
  if (c.att === 'epee' || c.att === 'souffle') z({ k: 'cone', x: m.x, y: m.y, angle: q, r: c.rayon, ouv: c.ouv });
  if (c.att === 'pique') { m.pique = { t: 0, x0: m.x, y0: m.y }; m.arme = 0; const n = z({ x: h.x, y: h.y, r: c.rayon, d: c.arme, suit: true }); m.pique.z = n; }
  if (c.att === 'poing') { m.n++; const p = { x: m.x + Math.cos(q) * Math.min(D, 260), y: m.y + Math.sin(q) / PERSPECTIVE * Math.min(D, 260) }; z({ ...p, r: c.rayon, suit: true }); m.suit = true; if (m.n % 2 === 0) for (let i = 1; i < 4; i++) zone({ qui: m.nom, x: p.x + Math.cos(q) * 170 * i, y: p.y + Math.sin(q) / PERSPECTIVE * 170 * i, r: 110, d: c.arme + i * 0.22, degats: 13 * m.kd }); }
  if (c.att === 'ogre') armerOgre(m, D, q, z);
}
// L'Ogre : cinq attaques à apprendre, dans un ordre qui dépend de la distance ; à mi-vie il accélère et appelle du renfort
function armerOgre(m, D, q, z) {
  const h = heros, fache = m.vie < m.vieMax / 2; if (fache && !m.fache) { m.fache = true; m.n = 0; m.att = 'appel'; m.arme = m.armeMax = 1.1; annoncer('L\'Ogre se fâche', 'Il va plus vite', 1.6); return; }
  m.n++; const L = D > 430 ? ['bond', 'rochers', 'bond', 'charge'] : ['balai', 'poing', 'onde', 'balai', 'bond', 'charge', 'poing', 'rochers']; let k = L[m.n % L.length]; if (k === m.att) k = L[(m.n + 1) % L.length]; m.att = k; const v = fache ? 0.8 : 1;
  const T = { balai: 0.72, poing: 0.8, onde: 0.85, bond: 0.95, charge: 0.9, rochers: 0.6 }; m.arme = m.armeMax = T[k] * v; const d = m.arme;
  if (k === 'balai') z({ k: 'cone', x: m.x, y: m.y, angle: q, r: 330, ouv: 3.0, d });
  if (k === 'poing') { m.suit = true; z({ x: h.x, y: h.y, r: 165, suit: true, d }); }
  if (k === 'onde') z({ x: m.x, y: m.y, r: 200, d });
  if (k === 'bond') { m.suit = true; z({ x: h.x, y: h.y, r: 215, suit: true, d: d + 0.42 }); }
  if (k === 'charge') z({ k: 'rect', x: m.x, y: m.y, angle: q, long: 900, large: 190, d, degats: 0, muet: true });
}
function frappeMonstre(m) {
  const c = m.c, h = heros, q = m.angle; m.elan = 0.3; m.repos = al(...c.repos); m.zones = null; m.casse = 0;
  if (c.att === 'bond') { m.kx = Math.cos(q) * 900; m.ky = Math.sin(q) / PERSPECTIVE * 900; Son.jouer('coup'); }
  if (c.att === 'tir') { Son.jouer('tir'); const u = versSol(m, h); tirs.push({ x: m.x + Math.cos(u) * 40, y: m.y + Math.sin(u) * 26, z: 55, a: u, v: 520, r: 22, degats: c.degats * m.kd, qui: c.nom, reste: 2.4, t: 0, pere: m }); }
  if (c.att === 'boum') { m.vie = 0; exploser(m.x, m.y, c.rayon); tuer(m, 0); }
  if (c.att === 'charge') { m.charge = { q, reste: c.long, v: 1500, touche: false }; Son.jouer('lancer'); Fx.fumee(m.x, m.y, 10); }
  if (c.att === 'epee') { m.kx = Math.cos(q) * 520; m.ky = Math.sin(q) / PERSPECTIVE * 520; m.casse = 1.1; Son.jouer('coup'); Fx.arc({ suit: m, haut: 60, r: c.rayon, plat: 0.66, a0: q - 1, a1: q + 1, trace: 0.12, d: 0.3, c: '170,210,255' }); }
  if (c.att === 'souffle') { Son.jouer('enorme'); Fx.secouer(9); for (let i = 0; i < 26; i++) { const u = q + al(-0.45, 0.45), r = al(60, c.rayon); Fx.flamme(m.x + Math.cos(u) * r, m.y + Math.sin(u) / PERSPECTIVE * r, 20, 1, 46, Math.cos(u) * 160, Math.sin(u) * 110); } }
  if (c.att === 'poing') { Son.jouer('gros'); Fx.secouer(10); }
  if (c.att === 'ogre') {
    const fache = m.fache; if (fache) m.repos *= 0.7;
    if (m.att === 'balai') { Son.jouer('gros'); Fx.arc({ suit: m, haut: 80, r: 330, plat: 0.66, a0: q - 1.5, a1: q + 1.5, trace: 0.16, d: 0.4, c: '255,140,60' }); if (fache && !m.double) { m.double = true; m.repos = 0.05; m.att = ''; m.n += 7; } else m.double = false; }
    if (m.att === 'onde') { for (let i = 0; i < (fache ? 3 : 2); i++) zone({ k: 'anneau', qui: c.nom, x: m.x, y: m.y, r: 130, v: 520, max: 1000, attend: i * 0.62, d: 9, degats: 14 * m.kd }); Son.jouer('enorme'); Fx.secouer(20); m.repos += 0.5; }
    if (m.att === 'bond') { m.saut = { t: 0, x0: m.x, y0: m.y, z: zones.findLast(z => z.proprio === m && !z.fini) }; m.pique = { bond: true, t: 0, x0: m.x, y0: m.y, z: m.saut.z }; Son.jouer('lancer'); m.repos += 0.35; }
    if (m.att === 'charge') { m.charge = { q, reste: 900, v: 1250, touche: false }; Son.jouer('boss'); }
    if (m.att === 'rochers') { const n = fache ? 9 : 6; for (let i = 0; i < n; i++) { const p = i ? { x: h.x + al(-420, 420), y: h.y + al(-260, 260), r: 40 } : { x: h.x, y: h.y, r: 40 }; garder(p); zone({ qui: c.nom, x: p.x, y: p.y, r: 105, d: 0.95 + i * 0.12, degats: 15 * m.kd, tombe: true }); } Son.jouer('tir'); m.repos += 0.7; }
    if (m.att === 'appel') { const T = ['korrigan', 'korrigan', 'korrigan', 'cocadrille', 'cocadrille', 'follet']; for (const t of T) { const p = { x: m.x + al(-260, 260), y: m.y + al(-160, 160), r: 34 }; garder(p); creer(t, p.x, p.y, 6, { delai: 0.6, eveil: true }); } Son.jouer('boss'); Fx.secouer(22); Fx.onde(m.x, m.y, 460, '255,120,60', 0.6, 44); }
  }
}
function exploser(x, y, R) { Fx.boule(x, y, 60, R, '90,190,255'); Fx.onde(x, y, R * 1.15, '120,210,255', 0.45, 32); Fx.secouer(12); Son.jouer('gros'); for (const o of vifs()) if (o.c.att !== 'boum' && dist(o, { x, y }) < R + o.r * 0.4) blesser(o, 40 * o.k, versSol({ x, y }, o), { recul: 800, gros: true }); for (const d of [...decor]) if (d.vie > 0 && dist(d, { x, y }) < R) casser(d); }
function majCharge(m, dt) {
  const C = m.charge, p = C.v * dt; m.x += Math.cos(C.q) * p; m.y += Math.sin(C.q) / PERSPECTIVE * p; C.reste -= p; m.dir = Math.cos(C.q) > 0 ? 1 : -1; Fx.fumee(m.x, m.y, 1); if (Math.random() < 0.5) Fx.etincelles(m.x, m.y, 20, 2, m.c.boss ? '255,160,70' : '110,190,255');
  if (!C.touche && dist(m, heros) < m.r + heros.r + 14 && toucherHeros(m.c.degats * m.kd, m, m.c.nom, 900)) C.touche = true;
  for (const o of monstres) if (o !== m && !o.mort && o.apparition <= 0 && !o.c.lourd && o.z < 90 && dist(o, m) < m.r + o.r && !(o.bouscule > temps)) { o.bouscule = temps + 0.5; blesser(o, 25 * m.k, C.q + 0.8 * o.tour, { recul: 900, gros: true }); }
  for (const d of decor) if (dist(d, m) < m.r + d.r) casser(d);
  const mur = garder(m), men = contreMenhir(m); if (mur || men) { m.charge = null; m.sonne = m.c.boss ? 1.5 : 1.9; m.repos = 0.6; Fx.secouer(20); Fx.cailloux(m.x, m.y, 18, 460); Son.jouer('enorme'); Fx.texte('Sonné !', m.x, m.y - m.c.h - 20, { r: 40, c: '#ffe27a', d: 1.2 }); if (men) { men.vie = m.c.boss ? 1 : men.vie; fendre(men); } } else if (C.reste <= 0) { m.charge = null; m.elan = 0.35; }
}
function majPique(m, dt) { // gargouille (décolle, vise, plonge) et bond de l'Ogre : pendant le vol, il ne peut pas être touché
  const P = m.pique, h = heros; P.t += dt; if (!P.z || P.z.fini && !P.bas) { m.pique = null; m.z = 0; return; }
  if (P.bond) { const k = Math.min(1, P.t / 0.42); m.x = P.x0 + (P.z.x - P.x0) * k; m.y = P.y0 + (P.z.y - P.y0) * k; m.z = Math.sin(k * Math.PI) * 420; if (k >= 1) { m.z = 0; m.pique = null; garder(m); Fx.secouer(26); Fx.fissure(m.x, m.y, 260); Fx.cailloux(m.x, m.y, 22, 520); Son.jouer('enorme'); if (m.fache) zone({ k: 'anneau', qui: m.c.nom, x: m.x, y: m.y, r: 160, v: 520, max: 900, d: 9, degats: 14 * m.kd }); } return; }
  const T = m.c.arme; if (P.t < T - 0.46) { m.z = Math.min(300, P.t * 1100); P.z.x += (h.x - P.z.x) * dt * 5; P.z.y += (h.y - P.z.y) * dt * 5; garder(P.z); m.x += (P.z.x - m.x) * dt * 4; m.y += (P.z.y - m.y) * dt * 4; }
  else if (P.t < T) { const k = (P.t - T + 0.46) / 0.46; m.z = 300 * (1 - k * k); m.x += (P.z.x - m.x) * Math.min(1, dt * 14); m.y += (P.z.y - m.y) * Math.min(1, dt * 14); }
  else { m.z = 0; m.pique = null; m.zones = null; m.sonne = 1.0; m.y = P.z.y; m.repos = al(...m.c.repos); garder(m); Fx.secouer(14); Fx.cailloux(m.x, m.y, 14, 420); Son.jouer('gros'); }
}
function majZones(dt) {
  for (const z of zones) {
    if (z.fini) continue; if (z.proprio && z.proprio.mort) { z.fini = true; continue; } if (z.attend > 0) { z.attend -= dt; continue; } if (z.proprio?.gel > 0) continue; z.t += dt; if (z.colle) { z.x = z.proprio.x; z.y = z.proprio.y; }
    if (z.suitTir) { z.x = z.proprio.x; z.y = z.proprio.y; z.angle = versSol(z.proprio, heros); }
    if (z.k === 'anneau') { z.r += z.v * dt; if (!z.touche && Math.abs(dist(heros, z) - z.r) < 28 && heros.z < 50) { toucherHeros(z.degats, z, z.qui); z.touche = true; } if (z.r > z.max) z.fini = true; continue; }
    if (z.t < z.d) continue; z.fini = true; if (z.muet) continue; if (heros.z < 60 && dansZone(z, heros)) toucherHeros(z.degats, z.k === 'rond' && z.proprio ? z.proprio : z, z.qui);
    if (z.givre) Fx.glace(z.x, z.y, z.r, 12, 0.7); if (z.feu) Fx.flamme(z.x, z.y, z.r * 0.7, 16, 40); if (z.k === 'rond') { const c = z.givre ? '140,220,255' : '255,130,60'; Fx.onde(z.x, z.y, z.r * 1.12, c, 0.35, 20); Fx.fumee(z.x, z.y, Math.round(z.r / 22), '200,178,130', z.r * 0.3, z.r * 1.8); if (z.r > 100) { Fx.secouer(z.r / 18); Fx.fissure(z.x, z.y, z.r * 0.8, c); Fx.cailloux(z.x, z.y, 8, 360); Son.jouer('gros'); } }
  }
  zones = zones.filter(z => !z.fini);
}
function majProjectiles(dt) {
  const h = heros; for (const r of retards) r.t -= dt; const prets = retards.filter(r => r.t <= 0); retards = retards.filter(r => r.t > 0); prets.forEach(r => r.f());
  for (const t of tirs) { t.t += dt; t.reste -= dt; t.x += Math.cos(t.a) * t.v * dt; t.y += Math.sin(t.a) / PERSPECTIVE * t.v * dt;
    if (t.ami) { for (const m of vifs()) if (m.z < 90 && !t.vus.has(m) && dist(t, m) < t.r + m.r) { t.vus.add(m); blesser(m, D0() * t.p, t.a, { recul: t.renvoye ? 700 : 200, gros: t.renvoye }); if (t.renvoye) t.reste = 0; } if (t.lame) for (const d of [...decor]) if (d.vie > 0 && d.k !== 'coffre' && dist(t, d) < t.r + d.r) casser(d); }
    else { if (Math.random() < 0.4) Fx.braises(t.x, t.y - t.z, 6, 1, '255,90,150'); if (dist(t, h) < t.r + 24 && h.z < 60 && toucherHeros(t.degats, t, t.qui, 300)) t.reste = 0; }
    if (!t.lame) for (const d of decor) if (d.k === 'dur' && dist(d, t) < d.r + 10) { t.reste = 0; Fx.etincelles(t.x, t.y, t.z, 8, '255,150,190'); } if (!t.ami && Monde.dehors(t.x, t.y) > 60) t.reste = 0;
  }
  tirs = tirs.filter(t => t.reste > 0);
  for (const c of haches) { c.t += dt; c.x += Math.cos(c.q) * 900 * dt; c.y += Math.sin(c.q) / PERSPECTIVE * 900 * dt; for (const m of vifs()) if (m.z < 90 && !c.vus.has(m) && dist(c, m) < 52 + m.r) { c.vus.add(m); blesser(m, c.p, c.q, { recul: 360 }); } } haches = haches.filter(c => c.t < c.reste);
  for (const n of anneaux) { n.r += n.v * dt; for (const m of vifs()) if (m.z < 90 && !n.vus.has(m) && dist(n, m) < n.r + m.r) { n.vus.add(m); blesser(m, D0() * n.p, versSol(n, m), { recul: 1300, gros: true, etourdit: 0.8 }); } } anneaux = anneaux.filter(n => n.r < n.max);
  for (const c of corps) { c.t += dt; c.v *= Math.exp(-1.6 * dt); c.x += Math.cos(c.q) * c.v * dt; c.y += Math.sin(c.q) / PERSPECTIVE * c.v * dt; c.z += c.vz * dt; c.vz -= 1500 * dt; c.rot += (c.m ? 1 : -1) * 15 * dt; for (const m of vifs()) if (!c.vus.has(m) && m.z < 90 && c.z < 130 && dist(c, m) < 34 + m.r) { c.vus.add(m); blesser(m, D0() * 0.9, c.q, { recul: 760, gros: true, sec: true }); } if (c.z <= 0 && c.t > 0.1) { c.fini = true; const s = img[c.n]; Fx.briser(s, c.x, c.y, 20, c.h * s.width / s.height, c.h, c.m, Math.cos(c.q) * 0.8, Math.sin(c.q) * 0.8, 4); Fx.onde(c.x, c.y, 100, '255,214,120', 0.3, 16); Fx.fumee(c.x, c.y, 3); } } corps = corps.filter(c => !c.fini);
  for (const c of chutes) { c.t += dt; if (!c.fait && c.t >= c.d) { c.fait = true; for (const m of vifs()) if (dist(m, c) < 400 + m.r) blesser(m, D0() * 9 * c.F, versSol(c, m), { recul: 1000, gros: true, etourdit: 1.6 }); Fx.onde(c.x, c.y, 470, '160,240,90', 0.7, 60); Fx.fissure(c.x, c.y, 380, '190,255,90'); Fx.feuilles(c.x, c.y, 120, 70, 620); Fx.cailloux(c.x, c.y, 26, 620); Fx.secouer(34); Fx.flash(0.4, '220,255,150'); Son.jouer('enorme'); Son.jouer('racines'); frein(0.12); } } chutes = chutes.filter(c => c.t < c.d + 1.6);
  for (const f of feux) { f.t += dt; if (!f.ronces && Math.random() < 0.3) Fx.flamme(f.x, f.y, f.r * 0.6, 1, 28); for (const m of vifs()) if (m.z < 90 && dist(f, m) < f.r + m.r * 0.5) { if (f.ronces && !m.c.lourd) { m.kx *= 0.8; m.ky *= 0.8; m.sonne = Math.max(m.sonne, 0.05); } if (!(m.brule > temps)) { m.brule = temps + 0.33; blesser(m, f.p, 0, { brulure: true }); } } } feux = feux.filter(f => f.t < f.d); if (feux.length > 60) feux.splice(0, feux.length - 60);
  for (const d of decor) { d.choc = Math.max(0, d.choc - dt); if (d.k === 'champi' && d.t >= 0 && d.vie > 0) { d.t += dt; if (d.t > 0.45) exploserChampi(d); } if (d.k === 'feu' && Math.random() < 0.12) Fx.flamme(d.x, d.y, 16, 1, 34); } decor = decor.filter(d => d.vie > 0);
  for (const n of amis) { n.t += dt; if (n.soin) { if (n.t > 0.4 && dist(n, h) < 95 && h.vie < vieMax() - 1) { n.t = 99; soigner(vieMax() * 0.14); Son.jouer('gland'); } } else if (n.t > 0.35) n.x += n.d * 300 * dt; } amis = amis.filter(n => n.t < (n.soin ? 30 : 2.4));
  for (const o of orbes) { o.t += dt; if (o.t < 0.35) { o.x += o.vx * dt; o.y += o.vy * dt; o.z = Math.max(12, o.z + o.vz * dt); o.vz -= 1400 * dt; } else { const D = H(h.x - o.x, h.y - o.y) || 1, v = 420 + (o.t - 0.35) * 1700; o.x += (h.x - o.x) / D * Math.min(D, v * dt); o.y += (h.y - o.y) / D * Math.min(D, v * dt); if (D < 30) { o.fini = true; gagnerXp(o.v); } } } orbes = orbes.filter(o => !o.fini);
  if (renard) { const r = renard, F = a('renard'); r.cd -= dt; let b = null, db = 620; for (const m of vifs()) if (!m.dort && m.z < 90) { const D = dist(m, h); if (D < db) { db = D; b = m; } } const c = b || { x: h.x - h.dir * 85, y: h.y + 26, r: 0 }, D = dist(r, c), q = versSol(r, c); if (D > (b ? b.r + 34 : 24)) { const v = Math.min(D * 5, b ? 820 : 560); r.x += Math.cos(q) * v * dt; r.y += Math.sin(q) / PERSPECTIVE * v * dt; r.dir = Math.cos(q) < 0 ? -1 : 1; r.court = true; } else { r.court = false; if (b && r.cd <= 0) { r.cd = 0.42; Fx.arc({ x: r.x, y: r.y, haut: 34, r: 100, plat: 0.66, a0: q - 1.3, a1: q + 1.3, trace: 0.08, d: 0.24, c: '255,140,50' }); blesser(b, D0() * 0.8 * F, q, { recul: 320, gros: Math.random() < 0.3 }); } } if (dist(r, h) > 1100) { r.x = h.x; r.y = h.y; } }
}

// ================= Boucle =================
function avancer(dt) { // un pas de jeu
  temps += dt; if (banniere && (banniere.v += dt) > banniere.d) banniere = annonces.shift() || null;
  if (serie.n >= 3) bravo = { n: serie.n, t: temps }; if (serie.n && temps - serie.t > 0.45) { if (serie.n > 5) Son.jouer('pret'); serie.n = 0; }
  if (arret > 0) { arret -= dt; Fx.avancer(dt * 0.25); return; }
  if (ralenti > 0) { ralenti -= dt; dt *= 0.35; }
  majHeros(dt); majMonstres(dt); majZones(dt); majProjectiles(dt); majButin(dt); majMonde(dt); Fx.avancer(dt); if (etat !== 'jeu') return;
  let cx = heros.x, cy = heros.y - 60; const L = monstres.filter(m => !m.dort && dist(m, heros) < 750); if (L.length) { const p = L.some(m => m.c.boss) ? 0.42 : 0.18; cx += (L.reduce((s, m) => s + m.x, 0) / L.length - heros.x) * p; cy += (L.reduce((s, m) => s + m.y, 0) / L.length - heros.y) * p; } else { const [dx, dy] = direction(); cx += dx * vueL * 0.09; cy += dy * vueH * 0.09; }
  const mx = vueL * 0.28, my = vueH * 0.27; cx = borne(cx, heros.x - mx, heros.x + mx); cy = borne(cy, heros.y - my, heros.y + my); const k = 1 - Math.exp(-5.5 * dt); cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k;
}
let dernier = 0, reste = 0, manuel = false, qualite = 1, lents = 0;
function boucle(t) {
  requestAnimationFrame(boucle); if (manuel) return; const dt = Math.min(0.06, (t - dernier) / 1000 || 0); dernier = t; lireManette();
  if (etat === 'jeu') { reste += dt; let n = 0; while (reste >= 1 / 90 && n++ < 6 && etat === 'jeu') { avancer(1 / 90); reste -= 1 / 90; } if (n >= 6) reste = 0; lents = dt > 0.026 ? lents + 1 : Math.max(0, lents - 0.3); if (lents > 50 && qualite > 0.55) { qualite *= 0.82; lents = 0; tailler(); } } // l'image devient moins fine si l'appareil peine
  else if (etat !== 'pause') { temps += dt; Fx.avancer(dt); } if (etat !== 'pause' || t % 200 < 20) dessiner(); boutons();
}
const recharges = () => { const h = heros, S = SORTS; return { attaque: 0, special: h.charges > 0 ? 0 : 1 - h.special / S.special.recharge, tourbillon: h.cdTour / S.tourbillon.recharge, ultime: h.cdCri / S.ultime.recharge, roulade: h.roulades > 0 ? 0 : 1 - h.cdRoule / S.roulade.recharge, potion: h.potions > 0 ? 0 : 1 }; };
function boutons() { if (!tactile || !heros) return; const v = recharges(); for (const b of $('doigts').children) { const k = b.dataset.a, n = Math.round((v[k] || 0) * 100) + '%'; if (b.n !== n) b.style.setProperty('--v', b.n = n); b.classList.toggle('ferme', !sait(k)); if (k === 'potion' && b.p !== heros.potions) b.textContent = 'Soin ' + (b.p = heros.potions); } }

// ================= Dessin =================
function tailler() { const r = Math.min(devicePixelRatio || 1, 2, 2200 / innerWidth) * qualite; toile.width = Math.round(innerWidth * r); toile.height = Math.round(innerHeight * r); const q = innerWidth / innerHeight; vueH = q >= 1 ? borne(1550 / q, tactile ? 660 : 820, 1000) : 1220; vueL = vueH * q; if (vueL < 680) { vueL = 680; vueH = vueL / q; } ech = toile.width / vueL; }
addEventListener('resize', tailler);
function ombre(x, y, r, o = 0.34) { if (r <= 0) return; g.globalAlpha = o; g.fillStyle = '#16240a'; g.beginPath(); g.ellipse(x, y, r, r * 0.38, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
function sprite(n, x, y, h, ax, miroir, rot = 0, sx = 1, sy = 1, b = 0) { const im = img[n], w = h * im.width / im.height; g.save(); g.translate(x, y); if (miroir) g.scale(-1, 1); g.rotate(rot); g.scale(sx, sy); g.drawImage(im, -ax * w, -h, w, h); if (b > 0) { g.globalAlpha *= b; g.drawImage(blancDe(n), -ax * w, -h, w, h); } g.restore(); }
function texte(t, x, y, r, c = '#fff', al2 = 'center') { g.font = `${r}px "Lilita One", sans-serif`; g.textAlign = al2; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = r * 0.24; g.strokeStyle = 'rgba(48,26,8,.92)'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
function barre(x, y, w, h, k, k2, c) { g.fillStyle = 'rgba(34,20,8,.82)'; g.beginPath(); g.roundRect(x - h * 0.16, y - h * 0.16, w + h * 0.32, h * 1.32, h * 0.6); g.fill(); g.save(); g.beginPath(); g.roundRect(x, y, w, h, h * 0.5); g.clip(); g.fillStyle = '#fff0c8'; g.fillRect(x, y, w * borne(k2, 0, 1), h); g.fillStyle = c; g.fillRect(x, y, w * borne(k, 0, 1), h); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, y, w, h * 0.34); g.restore(); }
function dessinerZones() {
  for (const f of feux) { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, f.x, f.y, f.r * 1.3, f.ronces ? '110,220,70' : '255,110,30', 0.55 * Math.min(1, (f.d - f.t) * 2)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  for (const d of decor) if (d.k === 'champi' && d.t >= 0) { g.globalAlpha = 0.3; g.fillStyle = '#ffb347'; g.beginPath(); g.ellipse(d.x, d.y, 235, 235 / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  for (const z of zones) {
    if (z.attend > 0) continue;
    if (z.k === 'anneau') { g.globalCompositeOperation = 'lighter'; for (const [l, o] of [[54, 0.22], [24, 0.6], [7, 1]]) { g.globalAlpha = o * borne((z.max - z.r) / 200, 0, 1); g.strokeStyle = '#ff4a2d'; g.lineWidth = l; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r / PERSPECTIVE, 0, 0, TAU); g.stroke(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; continue; }
    const k = borne(z.t / z.d, 0, 1), forme = u => { g.beginPath(); if (z.k === 'rect') g.rect(0, -z.large / 2, z.long * u, z.large); else if (z.k === 'cone') { g.moveTo(0, 0); g.arc(0, 0, z.r * u, -z.ouv / 2, z.ouv / 2); g.closePath(); } else g.arc(0, 0, z.r * u, 0, TAU); };
    g.save(); g.translate(z.x, z.y); g.scale(1, 1 / PERSPECTIVE); g.rotate(z.angle || 0); const fin = z.suitTir; g.globalAlpha = fin ? 0.16 : 0.26; g.fillStyle = '#ff2222'; forme(1); g.fill(); g.globalAlpha = fin ? 0.3 : 0.5; forme(k); g.fill(); if (!fin) { g.globalAlpha = 0.95; g.strokeStyle = k > 0.8 ? '#fff' : '#ff5a4a'; g.lineWidth = 5; forme(1); g.stroke(); } g.restore(); g.globalAlpha = 1;
  }
}
const clair = f => { g.globalCompositeOperation = 'lighter'; f(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
function dessinerHeros() {
  const h = heros; let p = h.pose; if (Math.sin(h.angle) < -0.45 && DOS[p]) p = DOS[p]; const im = img[p], e = HEROS.echelle * taille(), H2 = im.height * e, w = im.width * e; ombre(h.x, h.y, 50 * taille() * (1 - Math.min(0.5, h.z / 500)));
  clair(() => { g.strokeStyle = h.bouclier > 0 ? '#6dffc0' : '#fff6c0'; g.globalAlpha = h.bouclier > 0 ? 0.95 : 0.45; g.lineWidth = 4; g.beginPath(); g.ellipse(h.x, h.y, 52 * taille(), 22 * taille(), 0, 0, TAU); g.stroke(); if (h.geant > 0) Fx.lueur(g, h.x, h.y - 90, 230, '255,150,50', 0.5); if (h.orage > 0) Fx.lueur(g, h.x, h.y - 90, 230, '110,190,255', 0.5); if (h.bouclier > 0) Fx.lueur(g, h.x, h.y - 70, 130, '80,255,170', 0.45); });
  let rot = 0, sx = 1, sy = 1, dir = h.dir, y = h.y - h.z;
  if (p === 'h_roll') { const c = 52 * taille(), k = (1 - h.roule / SORTS.roulade.duree) * TAU; for (let i = 3; i >= 0; i--) { g.save(); g.globalAlpha = i ? 0.15 : 1; g.translate(h.x - Math.cos(h.dr) * i * 36, y - c - Math.sin(h.dr) * i * 25); g.scale(dir, 1); g.rotate(k - i * 0.5); g.drawImage(im, -w / 2, -H2 / 2, w, H2); g.restore(); } return; }
  if (p === 'h_idle' || p === 'd_idle') sy = 1 + Math.sin(temps * 3.2) * 0.013; if (/^[rd]\d/.test(p)) { y -= Math.sin((h.marche % 3) / 3 * Math.PI) * 9; rot = 0.05; } if (p === 'a_tour' && (h.sensTour || 1) < 0) dir = -dir;
  if (h.coup) { const c = h.coup; if (c.t < c.frappe) { sx = 0.93; sy = 1.07; rot = -0.08; } else { const k = Math.max(0, 1 - (c.t - c.frappe) / 0.14); sx = 1 + 0.18 * k; sy = 1 - 0.12 * k; rot = 0.1 * k; } } if (h.pose === 'a_sol') { sy = 0.9; sx = 1.08; } if (h.mal > 0.12) rot = -0.15; if (h.mort) { rot = -1.4; y -= 14; }
  if (h.invul > 0 && !h.mort && h.mal <= 0 && !h.saut && !h.cri) g.globalAlpha = 0.7 + 0.3 * Math.sin(temps * 40); sprite(p, h.x, y, H2, POSES[p] / im.width, dir < 0, rot, sx, sy, h.mal > 0.18 ? 0.8 : 0); g.globalAlpha = 1;
}
function dessinerMonstre(m) {
  const c = m.c, mir = m.dir > 0; if (m.apparition > 0) { const k = 1 - m.apparition / m.apMax; clair(() => Fx.lueur(g, m.x, m.y, 120, '255,170,90', k)); g.globalAlpha = k * 0.6; sprite(c.img, m.x, m.y, c.h * (0.3 + 0.7 * k), 0.5, mir, 0, 1, 1, 1); g.globalAlpha = 1; return; }
  const actif = m.arme > 0 || m.charge || m.elan > 0 || m.pique, n = actif ? c.img2 || c.img + '2' : c.img, H2 = c.h * img[n].height / img[c.img].height, k = m.arme > 0 ? 1 - m.arme / m.armeMax : 0; let x = m.x, y = m.y - m.z, sx = 1, sy = 1, rot = 0; ombre(m.x, m.y, m.r * 1.15 * (1 - Math.min(0.5, m.z / 600)));
  if (m.ch) { const cc = m.ch.c; clair(() => { Fx.lueur(g, x, y - H2 * 0.4, H2 * 0.85, cc, 0.45 + 0.12 * Math.sin(temps * 6)); g.globalAlpha = 0.9; g.strokeStyle = `rgb(${cc})`; g.lineWidth = 5; g.beginPath(); g.ellipse(m.x, m.y, m.r * 1.5, m.r * 1.5 / PERSPECTIVE, 0, 0, TAU); g.stroke(); }); }
  if (m.gel > 0) x += 0; else if (m.dort) { sy = 1 + Math.sin(m.phase * 2.4) * 0.03; } else if (c.vole) y -= Math.sin(m.phase * 5) * 8; else if (!actif && m.sonne <= 0) { const v = c.v / 17; rot = Math.sin(m.phase * v) * (c.lourd ? 0.03 : 0.09); y -= Math.abs(Math.sin(m.phase * v)) * (c.lourd ? 5 : 11); } if (m.t === 'gargouille' && m.pique) sx = 1 + Math.sin(temps * 26) * 0.07;
  if (k) { const q = k < 0.7 ? k / 0.7 : 1; sx *= 1 + q * 0.1; sy *= 1 - q * 0.12; x += Math.sin(temps * 75) * 2.6 * k; } if (m.elan > 0) { const q = m.elan / 0.3; sy *= 1 + q * 0.14; sx *= 1 - q * 0.07; } if (m.choc > 0) { x += Math.sin(temps * 95) * 45 * m.choc; if (!c.lourd) { sx *= 1 + m.choc * 1.1; sy *= 1 - m.choc * 0.8; } } if (m.sonne > 0) rot = Math.sin(temps * 9) * 0.1 + (m.lance > 0 ? 0.35 * Math.sign(m.kx || 1) : 0); if (m.charge) rot = 0.12 * m.dir;
  if (k > 0.45) clair(() => Fx.lueur(g, x, y - H2 * 0.5, H2 * 0.8, '255,70,40', (k - 0.45) * 0.9));
  sprite(n, x, y, H2, 0.5, mir, rot, sx, sy, m.flash > 0 ? (c.lourd ? 0.3 : 0.75) : k > 0.82 ? 0.45 : 0);
  if (m.gel > 0) { const im = img[n], w = H2 * im.width / im.height; g.save(); g.translate(x, y); if (mir) g.scale(-1, 1); g.globalAlpha = 0.62; g.drawImage(teinte(n, '#8fe0ff'), -w / 2, -H2, w, H2); g.restore(); g.globalAlpha = 1; }
  if (m.sursaut > 0) texte('!', m.x, m.y - H2 - 30, 46, '#ffde3a');
  if (m.sonne > 0.4 && !c.leger) for (let i = 0; i < 3; i++) { const q = temps * 5 + i * TAU / 3; Fx.lueur(g, m.x + Math.cos(q) * 34, m.y - m.z - c.h - 14 + Math.sin(q) * 11, 15, '255,225,90', 1); g.globalAlpha = 1; }
  if (!c.boss && (m.vu > 0 && m.vie < m.vieMax || m.ch || c.lourd && !m.dort)) { const w = m.ch || c.lourd ? Math.max(130, m.r * 2.4) : 62, e = m.ch || c.lourd ? 10 : 6, X = m.x - w / 2, Y = m.y - m.z - H2 - 20; g.fillStyle = 'rgba(30,18,8,.8)'; g.fillRect(X - 3, Y - 3, w + 6, e + 6); g.fillStyle = m.ch ? `rgb(${m.ch.c})` : '#ff5a3c'; g.fillRect(X, Y, w * Math.max(0, m.vie / m.vieMax), e); if (m.ch || c.lourd) texte(m.nom, m.x, Y - 18, 23, m.ch ? `rgb(${m.ch.c})` : '#ffd9a0'); }
}
function dessinerDecor(d) {
  const cache = heros.y < d.y && d.y - heros.y < d.h && Math.abs(d.x - heros.x) < 70; ombre(d.x, d.y, d.r * 1.25);
  if (d.k === 'feu') { g.fillStyle = '#6b4322'; for (const u of [-0.5, 0.5]) { g.save(); g.translate(d.x, d.y - 6); g.rotate(u); g.fillRect(-32, -6, 64, 12); g.restore(); } for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; g.fillStyle = i % 2 ? '#9a9788' : '#7f7c70'; g.beginPath(); g.ellipse(d.x + Math.cos(q) * 40, d.y + Math.sin(q) * 25, 13, 10, 0, 0, TAU); g.fill(); } clair(() => { const f = 1 + 0.12 * Math.sin(temps * 13) + 0.08 * Math.sin(temps * 31); Fx.lueur(g, d.x, d.y - 30, 210 * f, '255,150,50', d.allume ? 0.5 : 0.25); Fx.lueur(g, d.x, d.y - 34, 58 * f, '255,120,30', 1); Fx.lueur(g, d.x, d.y - 24, 30 * f, '255,240,170', 1); }); return; }
  const t = d.t >= 0 ? d.t / 0.45 : 0; g.globalAlpha = cache ? 0.55 : 1; if (d.k === 'coffre' && !d.ouvert) { clair(() => Fx.lueur(g, d.x, d.y - 40, 130 + 14 * Math.sin(temps * 4), '255,220,110', 0.7)); g.globalAlpha = 1; }
  sprite(d.n, d.x + Math.sin(temps * 80) * (d.choc * 22 + t * 4), d.y + 8, d.h, 0.5, false, 0, 1 + t * 0.35, 1 + t * 0.25, t ? 0.5 + 0.5 * Math.sin(temps * 40) : 0); g.globalAlpha = 1;
}
function dessinerObjet(o) {
  if (o.t < 0) return; const R = RARETES[o.rarete], ic = icone(o.id), y = o.y - (o.z || 0), k = o.t < 0.55 ? 0.6 : 1, h = { vert: 190, bleu: 330, or: 620, rouge: 760 }[o.rarete]; ombre(o.x, o.y, 30);
  clair(() => { if (o.t > 0.5) { const d = g.createLinearGradient(0, o.y - h, 0, o.y), f = 0.75 + 0.25 * Math.sin(temps * 5 + o.x); d.addColorStop(0, `rgba(${R.c},0)`); d.addColorStop(1, `rgba(${R.c},${0.85 * f})`); g.fillStyle = d; g.fillRect(o.x - 13, o.y - h, 26, h); g.fillStyle = d; g.fillRect(o.x - 4, o.y - h, 8, h); } Fx.lueur(g, o.x, y - 20, 95, R.c, 0.9); });
  const s = 82 * k, f = o.t > 0.55 ? Math.sin(temps * 3 + o.x) * 5 : 0; g.save(); g.translate(o.x, y - 38 + f); g.rotate(o.t < 0.55 ? o.t * 16 : 0); g.drawImage(ic, -s / 2, -s / 2, s, s); g.restore(); if (o.t > 0.55) texte(OBJETS[o.id].nom, o.x, o.y + 26, 24, `rgb(${R.c})`);
}
function dessiner() {
  if (!img.forge || !heros) return; const L = toile.width, B = toile.height, s = doux ? { x: 0, y: 0, zoom: 0 } : Fx.camera(), Z = ech * (1 + s.zoom), cx = cam.x + s.x, cy = cam.y + s.y, X0 = cx - vueL / 2 - 20, Y0 = cy - vueH / 2 - 20, X1 = X0 + vueL + 40, Y1 = Y0 + vueH + 40; g.setTransform(Z, 0, 0, Z, L / 2 - cx * Z, B / 2 - cy * Z);
  Monde.sol(g, X0, Y0, X1 - X0, Y1 - Y0); Fx.sol(g); dessinerZones();
  for (const n of anneaux) clair(() => { for (const [l, o] of [[70, 0.25], [30, 0.6], [9, 1]]) { g.globalAlpha = o * borne((n.max - n.r) / 220, 0, 1); g.strokeStyle = l < 10 ? '#fff3d0' : `rgb(${n.c})`; g.lineWidth = l; g.beginPath(); g.ellipse(n.x, n.y, n.r, n.r / PERSPECTIVE, 0, 0, TAU); g.stroke(); } });
  for (const c of chutes) if (!c.fait) { g.globalAlpha = 0.35 * c.t / c.d; g.fillStyle = '#123008'; g.beginPath(); g.ellipse(c.x, c.y, 330, 330 / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  const F = [], vu = (o, m) => o.x > X0 - m && o.x < X1 + m && o.y > Y0 - 60 && o.y < Y1 + m, h = heros;
  { const A = Monde.arbres; let lo = 0, hi = A.length; while (lo < hi) { const m = (lo + hi) >> 1; if (A[m].y < Y0) lo = m + 1; else hi = m; } for (let i = lo; i < A.length && A[i].y < Y1 + 400; i++) { const t = A[i]; if (t.x > X0 - 200 && t.x < X1 + 200) F.push([t.y, () => { const c = petit(t.n), w = t.h * c.width / c.height, derriere = h.y < t.y && t.y - h.y < t.h && Math.abs(t.x - h.x) < w * 0.55; g.globalAlpha = derriere ? 0.45 : 1; const v = t.vent ? Math.sin(temps * 2 + t.x) * 0.04 : 0; if (t.m || v) { g.save(); g.translate(t.x, t.y); if (t.m) g.scale(-1, 1); g.rotate(v); g.drawImage(c, -w / 2, -t.h, w, t.h); g.restore(); } else g.drawImage(c, t.x - w / 2, t.y - t.h, w, t.h); g.globalAlpha = 1; }]); } }
  for (const d of decor) if (vu(d, 260)) F.push([d.y, () => dessinerDecor(d)]); for (const m of monstres) if (!m.mort && vu(m, 400)) F.push([m.y, () => dessinerMonstre(m)]); for (const o of objets) if (vu(o, 760)) F.push([o.y - 6, () => dessinerObjet(o)]); F.push([h.y, dessinerHeros]);
  for (const b of barrieres()) if (vu(b, 200)) F.push([b.y, () => { ombre(b.x, b.y, 60); sprite('p_ronces', b.x, b.y + 12, 150, 0.5, false); }]);
  if (portail) F.push([portail.y, () => { const p = portail, k = borne(p.t, 0, 1); ombre(p.x, p.y, 90); clair(() => Fx.lueur(g, p.x, p.y - 110, 240 + 16 * Math.sin(temps * 4), '190,120,255', 0.8 * k)); sprite('o_portail', p.x, p.y + 14, 260 * k, 0.5, false); }]);
  if (renard) F.push([renard.y, () => { ombre(renard.x, renard.y, 28); sprite('n_renard', renard.x, renard.y - (renard.court ? Math.abs(Math.sin(temps * 13)) * 16 : 0), 82, 0.5, renard.dir < 0, renard.court ? Math.sin(temps * 13) * 0.12 : 0); }]);
  for (const n of amis) F.push([n.y, () => { if (n.soin) { const y = n.y - 18 - Math.abs(Math.sin(temps * 3)) * 10; clair(() => Fx.lueur(g, n.x, y - 18, 62, '255,90,110', 0.8)); sprite('o_soin', n.x, y, 46, 0.5, false); return; } const f = borne(n.t / 0.2, 0, 1), y = n.t > 0.35 ? Math.abs(Math.sin(n.t * 9)) * 22 : 60 * Math.sin(n.t / 0.35 * Math.PI); ombre(n.x, n.y, 24, 0.3); g.globalAlpha = borne((2.4 - n.t) * 1.6, 0, 1); sprite(n.n, n.x, n.y - y, 66, 0.5, n.d < 0, 0, f, f); g.globalAlpha = 1; }]);
  F.sort((x, y) => x[0] - y[0]); for (const f of F) f[1]();
  for (const c of corps) { ombre(c.x, c.y, 28); const im = img[c.n], w = c.h * im.width / im.height; g.save(); g.translate(c.x, c.y - c.z - c.h / 2); g.rotate(c.rot); if (c.m) g.scale(-1, 1); g.drawImage(im, -w / 2, -c.h / 2, w, c.h); g.restore(); }
  for (const t of tirs) { if (t.lame) { g.save(); g.translate(t.x, t.y - t.z); g.scale(1, 0.75); g.rotate(t.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, t.reste * 4); for (const [w, c] of [[30, 'rgba(255,190,50,.5)'], [11, '#fffbe0']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(-t.r * 0.6, 0, t.r * 1.2, -0.85, 0.85); g.stroke(); } g.restore(); g.globalAlpha = 1; } else { ombre(t.x, t.y, 16); clair(() => { Fx.lueur(g, t.x, t.y - t.z, 62, t.ami ? '90,255,170' : '255,50,110', 0.95); Fx.lueur(g, t.x, t.y - t.z, 26, '255,240,220', 1); }); } }
  for (const c of haches) { const im = img.i_hache; g.save(); g.translate(c.x, c.y - 60); g.rotate(c.t * 26); g.drawImage(im, -44, -44 * im.height / im.width, 88, 88 * im.height / im.width); g.restore(); clair(() => Fx.lueur(g, c.x, c.y - 60, 85, '255,140,60', 0.6)); }
  for (const c of chutes) { const im = img.w_chene.height > 500 ? img.w_chene : img.p_chene, k = Math.min(1, c.t / c.d), y = c.y - (1 - k * k) * 1300, a0 = c.fait ? borne((c.d + 1.6 - c.t) * 1.4, 0, 1) : 1, H1 = 640, im2 = img.p_chene, sq = c.fait ? 1 - 0.18 * Math.max(0, 1 - (c.t - c.d) / 0.18) : 1.06; g.globalAlpha = a0; g.drawImage(im2, c.x - H1 * im2.width / im2.height / 2, y + 30 - H1 * sq, H1 * im2.width / im2.height, H1 * sq); g.globalAlpha = 1; }
  for (const z of zones) if (z.tombe) { const k = z.t / z.d; if (k > 0.4) { const y = z.y - (1 - ((k - 0.4) / 0.6) ** 2) * 900; g.save(); g.translate(z.x, y - 40); g.rotate(temps * 4); g.fillStyle = '#8d8a80'; g.strokeStyle = '#3a332a'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, r = 46 + (i * 13) % 14; g.lineTo(Math.cos(q) * r, Math.sin(q) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); } }
  clair(() => { for (const o of orbes) { Fx.lueur(g, o.x, o.y - o.z - 20, 26, '120,220,255', 0.9); Fx.lueur(g, o.x, o.y - o.z - 20, 9, '255,255,255', 1); } });
  Fx.dessus(g); Fx.chiffres(g); g.setTransform(1, 0, 0, 1, 0, 0); const e = Fx.eclat(); if (e.a) { g.fillStyle = `rgba(${e.c},${e.a * (doux ? 0.3 : 0.55)})`; g.fillRect(0, 0, L, B); } if (etat === 'jeu') interfaceJeu(L, B, Z, cx, cy);
}
// La mini-carte : elle se découvre en marchant ; un « ? » marque un détour pas encore vu
let carteFond = null, carteCle = '';
function miniCarte(x, y, w, u) {
  const e = w / 11400, hh = w * 0.42, cle = Object.keys(visites).join() + Math.round(w) + ogreMort; if (cle !== carteCle) { carteCle = cle; const c = carteFond = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(hh); const q = c.getContext('2d'); q.lineCap = 'round'; const pt = (X, Y) => [X * e, (Y - 700) * e];
    for (const passe of [0, 1]) for (const f of Monde.formes) { const vu = f.lieu ? visites[f.lieu] : f.chemin.split('-').some(k => visites[k]) && (ogreMort || f.chemin !== 'ogre-forge'); q.globalAlpha = vu ? 1 : f.chemin === 'ogre-forge' || f.lieu === 'forge' ? 0 : 0.28; const [ax, ay] = pt(f.ax, f.ay / PERSPECTIVE), [bx, by] = pt(f.bx, f.by / PERSPECTIVE); q.strokeStyle = q.fillStyle = passe ? '#e9dfa8' : '#3a2c14'; if (f.chemin) { q.lineWidth = f.r * e * 1.3 + (passe ? 0 : 4); q.beginPath(); q.moveTo(ax, ay); q.lineTo(bx, by); q.stroke(); } else { q.beginPath(); q.ellipse((ax + bx) / 2, (ay + by) / 2, f.r * e + (bx - ax) / 2 + (passe ? 0 : 2), f.r * e / PERSPECTIVE + (passe ? 0 : 2), 0, 0, TAU); q.fill(); } } }
  g.fillStyle = 'rgba(24,44,18,.62)'; g.beginPath(); g.roundRect(x - 6 * u, y - 6 * u, w + 12 * u, hh + 12 * u, 12 * u); g.fill(); g.drawImage(carteFond, x, y); const P = (X, Y) => [x + X * e, y + (Y - 700) * e];
  for (const [p, q] of CHEMINS) for (const [s, t] of [[p, q], [q, p]]) if (visites[s] && !visites[t] && (t !== 'forge' || ogreMort)) { const [X, Y] = P(LIEUX[t].x, LIEUX[t].y); texte(t === 'ogre' ? '☠' : '?', X, Y, 17 * u, t === 'ogre' ? '#ff8a6a' : '#ffe27a'); }
  for (const o of objets) if (o.t > 0.6) { const [X, Y] = P(o.x, o.y); g.fillStyle = `rgb(${RARETES[o.rarete].c})`; g.beginPath(); g.arc(X, Y, 3 * u, 0, TAU); g.fill(); } const [X, Y] = P(heros.x, heros.y); g.fillStyle = '#2a7bff'; g.strokeStyle = '#fff'; g.lineWidth = 2 * u; g.beginPath(); g.arc(X, Y, 5 * u, 0, TAU); g.fill(); g.stroke(); return hh;
}
const ROUTE = ['pre', 'pre2', 'bois', 'ruines', 'carnac', 'ogre'];
function objectif() { if (portail) return ['Entre dans le portail', portail]; if (ogreMort) return ['Prends la route de l\'est', LIEUX.forge]; const k = ROUTE.find(r => !visites[r]) || 'ogre'; return ['Va battre l\'Ogre, au bout du sentier', LIEUX[k]]; }
function interfaceJeu(L, B, Z, cx, cy) {
  const h = heros, por = L < B, u = Math.min(L / 900, B / 760, 2.2) * (por ? 1.45 : 1), M = 18 * u, vm = vieMax(), haut = tactile ? 6 * u : 0;
  // Orbe de vie
  const R = (tactile ? 40 : 58) * u, ox = M + R, oy = tactile ? M + haut + R + (por ? 30 * u : 0) : B - M - R - 14 * u, k = borne(h.vie / vm, 0, 1), kv = borne(h.vieVue / vm, 0, 1); g.fillStyle = 'rgba(38,24,14,.92)'; g.beginPath(); g.arc(ox, oy, R + 6 * u, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(ox, oy, R, 0, TAU); g.clip(); g.fillStyle = '#4a1d1a'; g.fillRect(ox - R, oy - R, R * 2, R * 2); g.fillStyle = '#ffd9b0'; g.fillRect(ox - R, oy + R - R * 2 * kv, R * 2, R * 2 * kv); g.fillStyle = k < 0.3 && Math.sin(temps * 10) > 0 ? '#ff8a7a' : '#ee3b3f'; const Y = oy + R - R * 2 * k; g.beginPath(); g.moveTo(ox - R, oy + R); for (let i = 0; i <= 12; i++) g.lineTo(ox - R + i / 6 * R, Y + Math.sin(temps * 3 + i) * 2.4 * u); g.lineTo(ox + R, oy + R); g.fill(); const d = g.createRadialGradient(ox - R * 0.35, oy - R * 0.4, 0, ox, oy, R); d.addColorStop(0, 'rgba(255,255,255,.5)'); d.addColorStop(0.35, 'rgba(255,255,255,.05)'); d.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = d; g.fillRect(ox - R, oy - R, R * 2, R * 2); g.restore(); texte(String(Math.ceil(h.vie)), ox, oy, 25 * u);
  // Expérience et équipement
  const bx = tactile ? ox + R + 14 * u : ox + R + 18 * u, by = tactile ? oy - 26 * u : B - M - 22 * u, bw = tactile ? 150 * u : Math.min(300 * u, L * 0.3), bes = NIVEAUX[h.niveau - 1] || 1; texte('Niveau ' + h.niveau, bx, by - 14 * u, 19 * u, '#ffe27a', 'left'); barre(bx, by, bw, 11 * u, h.xp / bes, 0, '#6fd0ff');
  Object.keys(EMPLACEMENTS).forEach((e, i) => { const o = equip[e], s = (tactile ? 23 : 38) * u, x = bx + i * (s + 5 * u), y = tactile ? by + 20 * u : by - 76 * u; g.fillStyle = o ? `rgba(${RARETES[o.rarete].c},.42)` : 'rgba(38,24,14,.8)'; g.strokeStyle = o ? `rgb(${RARETES[o.rarete].c})` : 'rgba(255,255,255,.25)'; g.lineWidth = 3 * u; g.beginPath(); g.roundRect(x, y, s, s, 8 * u); g.fill(); g.stroke(); if (o) g.drawImage(icone(o.id), x + s * 0.06, y + s * 0.06, s * 0.88, s * 0.88); });
  // Sorts, avec le dessin de l'objet qui les change
  if (!tactile) { const v = recharges(), T = [['potion', 'A', 'i_poison'], ['roulade', 'I', 'bottes'], ['ultime', 'U', 'casque'], ['tourbillon', 'L', 'gants'], ['special', 'K', 'armure'], ['attaque', 'J', 'arme']], N = { potion: 'L2', roulade: '✕', ultime: '◯', tourbillon: 'R1', special: '△', attaque: '□' }; T.reverse().forEach(([n, t, e], i) => { const s = 60 * u, x = L - M - (i + 1) * (s + 9 * u), y = B - M - s, o = equip[e], su = sait(n); g.fillStyle = 'rgba(92,68,44,.92)'; g.strokeStyle = o ? `rgb(${RARETES[o.rarete].c})` : '#d9b777'; g.lineWidth = 4 * u; g.beginPath(); g.roundRect(x, y, s, s, 13 * u); g.fill(); g.stroke(); g.globalAlpha = su ? 1 : 0.25; const im = n === 'potion' ? img.i_poison : o ? icone(o.id) : img[n === 'attaque' ? 'i_maillet' : SORTS[n].image], z = s * 0.86 / Math.max(im.width, im.height); g.drawImage(im, x + s / 2 - im.width * z / 2, y + s / 2 - im.height * z / 2, im.width * z, im.height * z); g.globalAlpha = 1;
    if (!su) texte('niv. ' + APPRENDRE[n], x + s / 2, y + s / 2, 16 * u, '#ffe9a8'); else if (v[n] > 0) { g.save(); g.beginPath(); g.roundRect(x, y, s, s, 13 * u); g.clip(); g.fillStyle = 'rgba(20,12,6,.72)'; g.beginPath(); g.moveTo(x + s / 2, y + s / 2); g.arc(x + s / 2, y + s / 2, s, -Math.PI / 2 - TAU * v[n], -Math.PI / 2); g.fill(); g.restore(); } texte(aManette ? N[n] : t, x + s / 2, y - 9 * u, 19 * u, '#fff'); const nb = n === 'potion' ? h.potions : n === 'special' && chMax() > 1 ? h.charges : n === 'roulade' && rMax() > 1 ? h.roulades : null; if (nb !== null) texte(String(nb), x + s - 9 * u, y + s - 9 * u, 21 * u, '#ffe27a'); }); }
  // Mini-carte et objectif
  const w = (por ? 128 : 210) * u, mx = L - M - w, my = M + (tactile ? (por ? 62 * u : 0) : 0), mh = miniCarte(por ? mx : mx - 58 * u, my, w, u), [ot, op] = objectif(), boss = monstres.find(m => m.c.boss && !m.dort && !m.mort);
  if (!boss) { const r = (por ? 14 : 17) * u; g.font = `${r}px "Lilita One"`; if (por) texte(ot, L - M, my + mh + 22 * u, r, '#fff6d8', 'right'); else texte(ot, mx - 58 * u + w, my + mh + 22 * u, r, '#fff6d8', 'right'); }
  if (boss) { const W = Math.min(560 * u, L * 0.8), X = L / 2, y = por ? oy + R + 48 * u : M + 34 * u; texte(boss.c.nom, X, y - 14 * u, 24 * u, '#ffd9a0'); barre(X - W / 2, y + 4 * u, W, 18 * u, boss.vie / boss.vieMax, 0, '#e8432c'); }
  if (bravo && temps - bravo.t < 1.1 && !(por && banniere)) { const d1 = temps - bravo.t, n = bravo.n; g.globalAlpha = borne((1.1 - d1) * 4, 0, 1); texte(`${n} à la suite !`, por ? L / 2 : L - M, B * (por ? 0.36 : 0.45), Math.min(46, 28 + n * 2) * u * (1 + 0.3 * Math.max(0, 1 - d1 / 0.12)), n > 7 ? '#ff7a3a' : '#ffe27a', por ? 'center' : 'right'); g.globalAlpha = 1; }
  // Flèche vers la suite, quand rien ne se bat
  const calme = !monstres.some(m => !m.dort && dist(m, h) < 900); if (calme && !ferme && !h.mort && dist(op, h) > 420) { const q = Math.atan2(op.y - h.y, op.x - h.x), r0 = 150 + 10 * Math.sin(temps * 5), X = (h.x + Math.cos(q) * r0 - cx) * Z + L / 2, y = (h.y - 40 + Math.sin(q) * r0 * 0.75 - cy) * Z + B / 2; g.save(); g.translate(X, y); g.rotate(q); g.fillStyle = '#ffe27a'; g.strokeStyle = '#5a3208'; g.lineWidth = 5 * u; g.lineJoin = 'round'; g.beginPath(); g.moveTo(20 * u, 0); g.lineTo(-11 * u, -15 * u); g.lineTo(-4 * u, 0); g.lineTo(-11 * u, 15 * u); g.closePath(); g.stroke(); g.fill(); g.restore(); }
  if (banniere) { const b = banniere, k2 = Math.min(1, b.v * 6, (b.d - b.v) * 4), r = Math.min(50 * u, L / (b.t.length * 0.56)), Yb = B * (por ? 0.27 : 0.2), y0 = Yb - 26 * u * (1 - Math.min(1, b.v * 6)); g.globalAlpha = Math.max(0, k2); texte(b.t, L / 2, y0, r, b.c); if (b.s) { const r2 = 22 * u, mots = b.s.split(' '), max = L * 0.9; g.font = `${r2}px "Lilita One"`; const li = ['']; for (const m of mots) { const e = li[li.length - 1]; if (g.measureText(e + ' ' + m).width > max) li.push(m); else li[li.length - 1] = e ? e + ' ' + m : m; } li.forEach((l, i) => texte(l, L / 2, y0 + r * 0.95 + i * r2 * 1.15, r2, '#ffe9a8')); } g.globalAlpha = 1; }
  for (const m of monstres) { if (m.apparition > 0 || m.dort || m.mort || dist(m, h) > 1300) continue; const X = (m.x - cx) * Z + L / 2, y1 = (m.y - 60 - cy) * Z + B / 2; if (X > -10 && X < L + 10 && y1 > -10 && y1 < B + 10) continue; const x = borne(X, 30 * u, L - 30 * u), y = borne(y1, 90 * u, B - 60 * u), q = Math.atan2(y1 - y, X - x); g.save(); g.translate(x, y); g.rotate(q); g.fillStyle = m.arme > 0 || m.pique || m.charge ? '#ff3a22' : '#ffb347'; g.strokeStyle = '#3a1a06'; g.lineWidth = 4 * u; g.beginPath(); g.moveTo(15 * u, 0); g.lineTo(-10 * u, -12 * u); g.lineTo(-10 * u, 12 * u); g.closePath(); g.stroke(); g.fill(); g.restore(); } // monstre hors de l'écran
}

// ================= Départ =================
tailler(); if (!Son.musiqueActive()) $('musique').textContent = 'Musique : non';
Promise.all(LISTE.map(charger)).then(() => { if (document.fonts) document.fonts.load('30px "Lilita One"').catch(() => {}); preparer(); $('jouer').disabled = false; $('jouer').textContent = 'Jouer'; $('jouer').focus({ preventScroll: true }); requestAnimationFrame(boucle); }).catch(e => { $('jouer').textContent = 'Un dessin manque, recharge la page'; console.error(e); });
