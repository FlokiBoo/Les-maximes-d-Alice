'use strict';
// Essai « façon Hades » : peu de monstres, des attaques annoncées, et c'est le joueur qui frappe. Les réglages sont dans regles.js.
const TAU = Math.PI * 2, H = Math.hypot, borne = (v, a, b) => Math.max(a, Math.min(b, v)), al = (a, b) => a + Math.random() * (b - a), auHasard = L => L[Math.floor(Math.random() * L.length)];
const dist = (a, b) => H(a.x - b.x, (a.y - b.y) * PERSPECTIVE);
const versSol = (a, b) => Math.atan2((b.y - a.y) * PERSPECTIVE, b.x - a.x); // angle au sol de a vers b
const ecart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const $ = id => document.getElementById(id), toile = $('jeu'), g = toile.getContext('2d', { alpha: false });
const doux = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ================= Images =================
let POSES = {}; // points d'appui du héros et de l'arme choisis, voir equiper()
const DOS = { h_up: 'd_up', a_arme: 'd_up', h_hit: 'd_hit', a_fin: 'd_hit', h_idle: 'd_idle', r1: 'd1', r2: 'd1', r3: 'd2', r4: 'd3', r5: 'd3', r6: 'd2' };
const img = {}, blanc = {};
const LISTE = [...new Set(['b1', ...Object.values(ARMES).map(w => w.image), 'p_champignon', 'p_menhir', 'o_portail', 'o_soin', 'i_hache', 'n_renard', 'n_lapin', 'n_herisson', 'n_grenouille', ...IMAGES_CAMP, ...Object.values(RECETTES).map(q => q.image),
  ...Object.values(MONSTRES).flatMap(m => [m.img, m.img + '2']), ...Object.values(TOUCHES).map(t => t.image), ...Object.keys(PERSOS).map(h => portraitDe(h, 'hache')), ...Object.values(BONUS).map(b => b.image)])];
const charger = n => new Promise((oui, non) => { const i = new Image(); i.onload = () => { img[n] = i; oui(); }; i.onerror = () => non(new Error(n)); i.src = `img/${n}.webp`; });
function blancDe(n) { if (blanc[n]) return blanc[n]; const im = img[n], c = document.createElement('canvas'); c.width = im.width >> 1; c.height = im.height >> 1; const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return blanc[n] = c; }

// ================= La salle =================
const MONDE = { l: 2700, h: 1519, cx: 1350, cy: 725 }, K = MONDE.l / 4400;
const SOL = [[1384, 405], [3016, 405], [3655, 653], [3903, 994], [3868, 1505], [3406, 1859], [2839, 2008], [1632, 2008], [1065, 1902], [554, 1561], [497, 1065], [795, 639]].map(p => [p[0] * K, p[1] * K]); // convexe
const PORTES = [[MONDE.cx - 620, MONDE.cy - 20], [MONDE.cx, 330], [MONDE.cx + 620, MONDE.cy - 20]];

// ================= État =================
let etat = 'titre', temps = 0, arret = 0, ralenti = 0, lent = 0; // arret : image figée sur l'impact ; ralenti : tout ralentit ; lent : seuls les monstres ralentissent
let heros, monstres = [], tirs = [], zones = [], feux = [], decor = [], haches = [], portes = [], amis = [], salle = 0, glands = [], gagnes = 0, vague = 0, attente = 0, phase = '', recompense = 'attaque', bonus = {}, passage = null, banniere = null, chrono = 0, stats;
let cam = { x: MONDE.cx, y: MONDE.cy }, vueL = 1500, vueH = 850, ech = 1, compteur = 0, tCompteur = 0, invincible = false;
let tactile = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('tactile', tactile);

function nouveauHeros() {
  return { x: MONDE.cx, y: MONDE.cy + 330, r: HEROS.r, vie: HEROS.vie, vieVue: HEROS.vie, charge: null, danse: null, vif: 0, angle: -Math.PI / 2, dir: 1, kx: 0, ky: 0, coup: null, etape: 0, tEnchaine: 0, tour: 0, tTour: 0, special: 0, charges: 1, saut: null, roule: 0, cdRoule: 0, tSortie: 0, dr: 0, invul: 0, mal: 0, jauge: 0, ultime: 0, cri: 0, contre: 0, marche: 0, pose: 'h_idle', z: 0, mort: false, chance: 1 + niveau('chance'), roules: 0, percutes: new Set(), tMort: 0 };
}
const a = k => !!bonus[k]; // a('feu') : le joueur possède-t-il ce bonus ?
const enUltime = () => heros.ultime > 0, geant = () => enUltime() && a('geant'), taille = () => geant() ? 1.45 : 1;

// ================= Commandes =================
const TOUCHES_CLAVIER = { KeyJ: 'attaque', KeyK: 'special', KeyI: 'roulade', Space: 'roulade', ShiftLeft: 'roulade', ShiftRight: 'roulade', KeyU: 'ultime', KeyL: 'forte' };
const MANETTE = { 0: 'roulade', 1: 'forte', 2: 'attaque', 3: 'special', 5: 'ultime', 7: 'ultime', 4: 'roulade', 6: 'forte' };
const touches = {}, voulu = {}, tenus = {}; let auPad = false, souris = null, viseSouris = 0, stick = [0, 0], doigt = null, avant = [], avantAxe = 0;
const demander = k => { voulu[k] = 0.2; }; // l'appui est gardé un court instant : rien ne se perd pendant un coup
const veut = k => voulu[k] > 0, pris = k => { voulu[k] = 0; };
const tenu = k => !!(tenus['c' + k] || tenus['s' + k] || tenus['m' + k] || tenus['d' + k]);
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) return; auPad = false; touches[e.code] = true; modeTactile(false);
  if (e.code === 'KeyN') return Son.couper(); if (e.code === 'KeyM' || e.key === 'm') return musique();
  if (etat === 'dialogue') { if (['Enter', 'Space', 'KeyJ', 'KeyE', 'Escape', 'KeyI', 'KeyK'].includes(e.code)) suiteDialogue(); return; }
  if (etat === 'choix') { const pas = parLigne(); if (['ArrowLeft', 'KeyA'].includes(e.code)) viserCarte(-1); if (['ArrowRight', 'KeyD'].includes(e.code)) viserCarte(1); if (['ArrowUp', 'KeyW'].includes(e.code)) viserCarte(-pas); if (['ArrowDown', 'KeyS'].includes(e.code)) viserCarte(pas); if (['Escape', 'KeyE'].includes(e.code)) fermerCartes(); if (['Enter', 'Space', 'KeyJ'].includes(e.code)) prendreCarte(); const n = +e.code.slice(-1); if (/^(Digit|Numpad)[1-3]$/.test(e.code)) prendreCarte(n - 1); return; }
  if (etat !== 'jeu') { if (['Enter', 'Space'].includes(e.code)) { e.preventDefault(); const f = document.activeElement; if (f === $('musique')) musique(); else if (f === $('autre')) autre(); else jouer(); } if (e.code === 'Escape' && etat === 'pause') jouer(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') return pause();
  if (e.code === 'KeyE' && phase === 'camp') return demander('attaque');
  const k = TOUCHES_CLAVIER[e.code]; if (k) { viseSouris = 0; tenus['c' + k] = true; demander(k); }
});
addEventListener('keyup', e => { touches[e.code] = false; const k = TOUCHES_CLAVIER[e.code]; if (k) tenus['c' + k] = false; });
const oublier = () => { for (const k in touches) touches[k] = false; for (const k in tenus) tenus[k] = false; for (const k in voulu) voulu[k] = 0; doigt = null; };
addEventListener('blur', oublier); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('contextmenu', e => e.preventDefault());
const versMonde = e => ({ x: (e.clientX * devRatio() - toile.width / 2) / ech + cam.x, y: (e.clientY * devRatio() - toile.height / 2) / ech + cam.y });
const devRatio = () => toile.width / innerWidth;
function modeTactile(v) { if (v === tactile) return; tactile = v; document.body.classList.toggle('tactile', v); tailler(); }
toile.addEventListener('pointerdown', e => {
  modeTactile(e.pointerType === 'touch'); if (etat !== 'jeu') return;
  if (e.pointerType === 'touch') { if (!doigt && e.clientX < innerWidth * 0.6) doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; return; }
  souris = [e.clientX, e.clientY]; const k = e.button === 2 ? 'special' : e.button === 0 ? 'attaque' : null; if (k) { viseSouris = 0.5; tenus['s' + k] = true; demander(k); }
});
addEventListener('pointermove', e => { if (doigt && e.pointerId === doigt.id) { doigt.dx = e.clientX - doigt.x; doigt.dy = e.clientY - doigt.y; } else if (e.pointerType !== 'touch') souris = [e.clientX, e.clientY]; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (doigt && e.pointerId === doigt.id) doigt = null; if (e.pointerType !== 'touch') tenus.sattaque = tenus.sspecial = false; });
for (const b of $('doigts').children) {
  const k = b.dataset.a, fin = () => { tenus['d' + k] = false; b.classList.remove('appui'); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); if (b.setPointerCapture) try { b.setPointerCapture(e.pointerId); } catch (x) { /* pointeur déjà levé */ } viseSouris = 0; tenus['d' + k] = true; b.classList.add('appui'); demander(k); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, fin);
}
addEventListener('pointerdown', () => Son.demarrer(), true);
function lireManette() {
  let l = []; try { l = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { /* manette refusée par la page hôte */ }
  const m = l.find(q => q && q.connected); stick = [0, 0]; if (!m) { for (const i in MANETTE) tenus['m' + MANETTE[i]] = false; return; }
  const b = m.buttons.map(q => q.pressed || q.value > 0.4), neuf = i => b[i] && !avant[i], n = H(m.axes[0] || 0, m.axes[1] || 0);
  if (b.some(Boolean) || n > 0.3) { modeTactile(false); auPad = true; } if (n > 0.22) stick = [m.axes[0] / Math.max(1, n), m.axes[1] / Math.max(1, n)];
  for (const k of ['attaque', 'special', 'forte', 'roulade', 'ultime']) tenus['m' + k] = Object.keys(MANETTE).some(i => MANETTE[i] === k && b[i]);
  if (etat === 'jeu') { for (const i in MANETTE) if (neuf(i)) { viseSouris = 0; demander(MANETTE[i]); } if (neuf(9)) pause(); }
  else {
    const s = b[14] || stick[0] < -0.5 || b[12] || stick[1] < -0.5 ? -1 : b[15] || stick[0] > 0.5 || b[13] || stick[1] > 0.5 ? 1 : 0;
    if (etat === 'choix') { if (s && s !== avantAxe) viserCarte(b[12] || b[13] || Math.abs(stick[1]) > Math.abs(stick[0]) ? s * parLigne() : s); if (neuf(0) || neuf(2)) prendreCarte(); if (neuf(1)) fermerCartes(); } else if (etat === 'dialogue') { if (neuf(0) || neuf(1) || neuf(2) || neuf(3)) suiteDialogue(); } else if (etat === 'pause' && neuf(3)) autre(); else if (neuf(0) || neuf(9)) jouer(); avantAxe = s;
  }
  avant = b;
}
function direction() {
  const t = (...k) => k.some(c => touches[c]);
  let x = (t('KeyD', 'ArrowRight') ? 1 : 0) - (t('KeyA', 'ArrowLeft') ? 1 : 0), y = (t('KeyS', 'ArrowDown') ? 1 : 0) - (t('KeyW', 'ArrowUp') ? 1 : 0);
  if (stick[0] || stick[1]) [x, y] = stick; if (doigt && H(doigt.dx, doigt.dy) > 9) { x = doigt.dx / 44; y = doigt.dy / 44; }
  const n = H(x, y); return n > 1 ? [x / n, y / n] : [x, y];
}

// ================= Déroulement =================
function partie() {
  tirerSalles(); HEROS.vie = vieMax(); elem = {}; viderPouvoirs(); gagnes = 0; glands = []; dernierCoup = null; phase = 'combat'; $('dialogue').hidden = true; heros = nouveauHeros(); bonus = {}; salle = 0; recompense = 'element'; chrono = 0; compteur = 0; stats = { tues: 0, degats: 0, recus: {}, parfaites: 0 }; entrer(0); $('ecran').hidden = true; etat = 'jeu'; jeuVisible(true); Son.fond('combat');
  save.parties++; garderSauvegarde(); if (niveau('depart')) proposerDepart();
}
function jouer() { Son.demarrer(); if ($('jouer').disabled) return; if (etat === 'pause') { etat = 'jeu'; $('ecran').hidden = true; jeuVisible(true); return; } if (etat === 'titre' || etat === 'fin') entrerCamp(); }
const jeuVisible = v => { $('doigts').classList.toggle('la', v); $('bPause').classList.toggle('la', v); };
function ecran(titre, texte, bouton) { oublier(); $('gros').textContent = titre; $('texte').textContent = texte; $('jouer').textContent = bouton; $('ecran').hidden = false; $('autre').hidden = true; jeuVisible(false); $('jouer').focus({ preventScroll: true }); }
function pause() { if (etat !== 'jeu' || heros.mort) return; etat = 'pause'; ecran('Pause', phase === 'camp' ? 'Tu es au camp. Ta progression est gardée sur cet appareil.' : listeBonus() || 'Tu n\'as pas encore de bonus.', 'Reprendre'); preparerAutre(); }
const listeBonus = () => [...Object.entries(elem).map(([s, E]) => `${CIBLES[s][2]} : ${ELEMENTS[E.e].nom}${E.n > 1 ? ' ' + E.n : ''}`), ...Object.keys(bonus).map(b => `${TOUCHES[BONUS[b].touche].nom} : ${BONUS[b].nom}`)].join('\n');
function musique() { const v = Son.basculerMusique(); $('musique').textContent = 'Musique : ' + (v ? 'oui' : 'non'); }
$('jouer').addEventListener('click', jouer); $('musique').addEventListener('click', musique); $('autre').addEventListener('click', () => autre()); $('bPause').addEventListener('click', pause); $('dialogue').addEventListener('pointerdown', () => suiteDialogue()); $('fermer').addEventListener('click', () => fermerCartes());
function entrer(n) {
  salle = n; const S = SALLES[n]; monstres = []; tirs = []; zones = []; feux = []; haches = []; portes = []; amis = []; glands = []; viderPouvoirs(); Fx.vider(); vague = 0; heros.jauge = Math.max(heros.jauge, 25 * niveau('rage')); attente = 1.1; phase = 'combat';
  decor = S.decor.map(([k, x, y]) => ({ k, x: MONDE.cx + x, y: MONDE.cy + y, r: k === 'menhir' ? 40 : 30, h: k === 'menhir' ? 175 : 105, vie: k === 'menhir' ? 3 : 1, t: -1, choc: 0 }));
  Object.assign(heros, { x: MONDE.cx, y: MONDE.cy + (S.boss ? 250 : 380), kx: 0, ky: 0, coup: null, charge: null, danse: null, saut: null, roule: 0, z: 0, tour: 0, angle: -Math.PI / 2 }); cam.x = heros.x; cam.y = heros.y - 100;
  annoncer(S.nom, S.boss ? 'Le gardien de la clairière' : `Salle ${n + 1} sur ${SALLES.length}`); Son.danger(!!S.boss); if (S.boss) Son.jouer('boss');
}
function annoncer(t, s = '', d = 2) { banniere = { t, s, d, v: 0 }; }
function lancerVague() {
  const L = SALLES[salle].vagues[vague++]; L.forEach((t, i) => { let p; for (let k = 0; k < 40; k++) { const q = al(0, TAU), r = al(280, 520); p = { x: MONDE.cx + Math.cos(q) * r, y: MONDE.cy + Math.sin(q) * r / PERSPECTIVE, r: MONSTRES[t].r }; garder(p); if (dist(p, heros) > 330 && !decor.some(d => dist(d, p) < 110)) break; } if (MONSTRES[t].boss) p = { x: MONDE.cx, y: MONDE.cy - 190 }; creer(t, p.x, p.y, 0.55 + i * 0.12); });
  if (vague > 1) Son.jouer('vague');
}
function majSalle(dt) {
  if (phase === 'camp') return majCamp(dt);
  if (phase === 'combat') {
    if (monstres.length) return; if ((attente -= dt) > 0) return;
    if (vague < SALLES[salle].vagues.length) { lancerVague(); attente = 0.5; return; }
    phase = 'gagne'; attente = 1; ralenti = 0.7; zones = []; tirs = []; Fx.flash(0.35, '255,255,220'); Son.jouer('pret'); save.meilleure = Math.max(save.meilleure, salle + 1);
    if (SALLES[salle].boss) { attente = 2.6; return; }
    soigner(HEROS.vie * (SOIN_SALLE + 0.04 * niveau('festin'))); semerGlands(heros.x, heros.y - 40, GLANDS.salle);
  } else if (phase === 'gagne') {
    if ((attente -= dt) > 0) return; if (SALLES[salle].boss) return fin(true);
    if (recompense === 'soin') { soigner(HEROS.vie * SOIN_PORTE); Fx.colonne(heros.x, heros.y, 110, 500, '255,120,160', 0.9); Son.jouer('potion'); ouvrirPortes(); } else if (recompense === 'element') proposerPremier(); else if (ELEMENTS[recompense]) proposerElement(recompense); else proposer(recompense);
  } else if (phase === 'portes') {
    for (const p of portes) { p.t += dt; if (p.t > 0.5 && !passage && dist(p, heros) < 74) { recompense = p.type; passage = { t: 0, fait: false }; Son.jouer('lancer'); } }
  }
}
function soigner(v) { v = Math.min(v, HEROS.vie - heros.vie); if (v < 0.5) return; heros.vie += v; Fx.texte('+' + Math.round(v), heros.x, heros.y - 190, { r: 40, c: '#8dff7a', d: 1.1, vx: 0 }); Fx.braises(heros.x, heros.y, 60, 14, '255,120,160'); }
const restants = t => Object.keys(BONUS).filter(b => BONUS[b].touche === t && !bonus[b] && (!BONUS[b].armes || BONUS[b].armes.includes(cleArme)) && !(b === 'averse' && a('boomerang')));
function ouvrirPortes() {
  phase = 'portes'; Son.jouer('cristal'); if (salle === SALLES.length - 2) { portes = [{ x: PORTES[1][0], y: PORTES[1][1], type: 'gardien', t: 0 }]; annoncer('Le gardien t\'attend', 'Entre quand tu es prêt', 2.4); return; }
  // Une porte d'élément, une porte de bonus, et une troisième : un soin si la vie est basse, sinon un autre élément
  const nb = x => Object.keys(bonus).filter(b => BONUS[b].touche === x).length, B = ['attaque', 'special', 'forte', 'roulade', 'ultime'].filter(t => restants(t).length).sort((x, y) => nb(x) - nb(y) || Math.random() - 0.5), E = Object.keys(ELEMENTS).filter(e => placesPour(e).length).sort(() => Math.random() - 0.5);
  const T = [E[0], B[0], heros.vie < HEROS.vie * 0.6 ? 'soin' : E[1] || B[1]].filter(Boolean).sort(() => Math.random() - 0.5);
  portes = T.map((type, i) => ({ x: PORTES[i][0], y: PORTES[i][1], type, t: -i * 0.12 })); annoncer('Choisis ta porte', 'Elle montre ce que tu gagneras dans la salle suivante', 2.8);
}
// Écran de cartes : sert aux bonus, aux recettes et aux armes. Chaque carte : { image, petit, nom, texte, c, prix, ferme }
let cartes = [], vise = 0, tChoix = 0, surCarte = null, surFermer = null;
function montrerCartes(titre, L, prendre, fermer = null, garde = 0) {
  cartes = L; surCarte = prendre; surFermer = fermer; etat = 'choix'; vise = garde; oublier(); jeuVisible(false); $('titreChoix').textContent = titre; $('fermer').hidden = !fermer; $('choix').classList.toggle('grille', L.length > 4);
  $('cartes').replaceChildren(...L.map((B, i) => { const e = document.createElement('button'), im = document.createElement('img'), s = document.createElement('small'), n = document.createElement('strong'), p = document.createElement('span'); e.type = 'button'; e.className = 'carte' + (B.ferme ? ' ferme' : '') + (B.grand ? ' grand' : ''); e.style.setProperty('--c', B.c); im.src = img[B.image].src; im.alt = ''; s.textContent = B.petit; n.textContent = B.nom; p.textContent = B.texte; e.append(im, s, n, p); e.addEventListener('click', () => prendreCarte(i)); e.addEventListener('pointerenter', () => { vise = i; viserCarte(0); }); return e; }));
  $('choix').hidden = false; $('choix').scrollTop = 0; tChoix = performance.now(); viserCarte(0); if (vise) $('cartes').children[vise].scrollIntoView({ block: 'nearest' });
}
const parLigne = () => { const E = [...$('cartes').children]; return Math.max(1, E.filter(e => e.offsetTop === E[0].offsetTop).length); };
const carteBonus = b => ({ id: b, image: BONUS[b].image, petit: TOUCHES[BONUS[b].touche].nom, nom: BONUS[b].nom, texte: texteBonus(b), c: TOUCHES[BONUS[b].touche].c });
function recevoirBonus(b) { bonus[b] = true; if (b === 'seisme') heros.charges = 2; Son.jouer('victoire'); const c = TOUCHES[BONUS[b].touche].c; Fx.colonne(heros.x, heros.y, 120, 600, c, 0.9); Fx.onde(heros.x, heros.y, 300, c, 0.6, 34); }
function proposer(t) { const L = restants(t).sort(() => Math.random() - 0.5); if (!L.length) return ouvrirPortes(); Son.jouer('cristal'); montrerCartes(TOUCHES[t].nom, L.map(carteBonus), c => { cacherCartes(); recevoirBonus(c.id); ouvrirPortes(); }); }
function proposerPremier() { const L = Object.keys(ELEMENTS).sort(() => Math.random() - 0.5).slice(0, 3).map(e => carteElement(e, 'attaque')); Son.jouer('cristal'); montrerCartes('Quel élément pour ton arme ?', L, prendreElement); }
function proposerElement(e) { const L = placesPour(e).map(s => carteElement(e, s)); if (!L.length) return ouvrirPortes(); Son.jouer('cristal'); montrerCartes(`${ELEMENTS[e].nom} : sur quelle attaque ?`, L, prendreElement); }
const prendreElement = c => { cacherCartes(); recevoirElement(c); ouvrirPortes(); };
function proposerDepart() { const L = ['attaque', 'special', 'forte', 'roulade', 'ultime'].sort(() => Math.random() - 0.5).slice(0, 3).map(t => auHasard(restants(t))); montrerCartes('Ton pouvoir du matin', L.map(carteBonus), c => { cacherCartes(); recevoirBonus(c.id); }); }
function cacherCartes() { $('choix').hidden = true; etat = 'jeu'; oublier(); jeuVisible(true); }
function fermerCartes() { if (etat !== 'choix' || !surFermer || occupe) return; cacherCartes(); surFermer(); }
function viserCarte(s) { const n = vise + s; vise = Math.abs(s) > 1 && (n < 0 || n >= cartes.length) ? vise : (n + cartes.length) % cartes.length; [...$('cartes').children].forEach((e, i) => { e.classList.toggle('vise', i === vise); if (s && i === vise) e.scrollIntoView({ block: 'nearest' }); }); }
function prendreCarte(i = vise) { if (etat !== 'choix' || occupe || !cartes[i] || performance.now() - tChoix < 350) return; vise = i; surCarte(cartes[i], i); }
function fin(gagne) {
  etat = 'fin'; noterFin(gagne); Son.danger(false); Son.fond('titre'); Son.jouer(gagne ? 'victoire' : 'mal'); const m = Math.floor(chrono / 60), s = String(Math.floor(chrono % 60)).padStart(2, '0'), pire = Object.entries(stats.recus).sort((x, y) => y[1] - x[1])[0];
  ecran(gagne ? 'L\'Ogre est vaincu' : `Salle ${salle + 1} sur ${SALLES.length}`, `${gagne ? 'Il rend la clairière aux animaux.' : 'Le portail te ramène au camp. Tu gardes tes glands.'}\nGlands gagnés : ${gagnes}.\nTemps : ${m} min ${s}. Monstres battus : ${stats.tues}.${pire ? `\nCe qui t'a fait le plus mal : ${pire[0]}.` : ''}${listeBonus() ? '\n' + listeBonus() : ''}`, 'Retour au camp');
}

// ================= Outils =================
function garder(o) { // garde dans la salle ; rend la normale du mur touché
  let n = null; for (let i = 0; i < SOL.length; i++) { const [x1, y1] = SOL[i], [x2, y2] = SOL[(i + 1) % SOL.length], L = H(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, d = (o.x - x1) * nx + (o.y - y1) * ny - (o.r || 0) * 0.8; if (d < 0) { o.x -= nx * d; o.y -= ny * d; n = [nx, ny]; } }
  return n;
}
function contreMenhir(o) { if (o.z > 60) return null; for (const d of decor) if ((d.k === 'menhir' || d.k === 'camp') && d.vie > 0) { const D = dist(o, d), m = d.r + o.r * 0.8; if (D < m) { const q = versSol(d, o); o.x = d.x + Math.cos(q) * m; o.y = d.y + Math.sin(q) * m / PERSPECTIVE; return d; } } return null; }
function creer(t, x, y, delai) { const c = MONSTRES[t], m = { t, c, x, y, r: c.r, z: c.vole || 0, vie: c.vie, vieMax: c.vie, dir: x > heros.x ? -1 : 1, kx: 0, ky: 0, arme: 0, armeMax: 1, repos: al(0.5, 1.3), sonne: 0, flash: 0, apparition: delai, apMax: delai, phase: al(0, TAU), n: 0, elan: 0, tour: Math.random() < 0.5 ? 1 : -1, choc: 0, vu: 0, brule: 0 }; monstres.push(m); return m; }
const zone = o => { const z = Object.assign({ k: 'rond', t: 0, d: 0.8, degats: 12, angle: 0 }, o); zones.push(z); return z; };
function dansZone(z, o) {
  const D = dist(z, o); if (z.k === 'rond') return D < z.r + o.r * 0.35; const q = versSol(z, o);
  if (z.k === 'cone') return D < z.r + o.r * 0.3 && (D < 40 || ecart(q, z.angle) < z.ouv / 2 + 0.12);
  if (z.k === 'rect') { const u = Math.cos(q - z.angle) * D, v = Math.sin(q - z.angle) * D; return u > -20 && u < z.long && Math.abs(v) < z.large / 2 + o.r * 0.3; } return false;
}

// ================= Le héros =================
function viser() { // la souris si le coup vient d'un clic, sinon la direction ; puis on s'aligne sur le monstre le plus proche de cet axe
  const h = heros, [dx, dy] = direction(); let q = dx || dy ? Math.atan2(dy * PERSPECTIVE, dx) : h.angle; const net = !!(dx || dy);
  if (viseSouris > 0 && souris) { const p = versMonde({ clientX: souris[0], clientY: souris[1] }); q = versSol(h, p); }
  let mieux = null, note = 1e9; const portee = Math.max(ARME.portee, a('vent') ? 520 : 0); for (const m of monstres) { if (m.apparition > 0 || m.z > 90) continue; const D = dist(h, m) - m.r, e = ecart(versSol(h, m), q); if (D < portee && e < (net || viseSouris > 0 ? 1.0 : 3.2)) { const n = D + e * (ARME.portee > 500 ? 420 : 150); if (n < note) { note = n; mieux = m; } } }
  if (mieux) q = versSol(h, mieux); h.angle = q; if (Math.abs(Math.cos(q)) > 0.1) h.dir = Math.cos(q) < 0 ? -1 : 1; return mieux;
}
function lancerCoup(c, i) { const h = heros, m = viser(); h.coup = { ...c, t: 0, i, fait: false }; const D = m ? dist(h, m) - m.r - h.r : 80, e = c.tir ? c.elan : borne(D / 150, 0.12, 1) * c.elan; h.kx = Math.cos(h.angle) * e; h.ky = Math.sin(h.angle) / PERSPECTIVE * e; Son.jouer('coup'); }
function majHeros(dt) {
  const h = heros, [dx, dy] = direction(), rapide = enUltime() ? PERSO.ultime.vitesse : 1; majPouvoirs(dt);
  for (const k in voulu) voulu[k] -= dt; viseSouris -= dt; for (const k of ['invul', 'mal', 'cdRoule', 'tSortie', 'tEnchaine', 'cri', 'contre', 'vif']) h[k] = Math.max(0, h[k] - dt);
  h.vieVue += (h.vie - h.vieVue) * Math.min(1, dt * 5); const chMax = a('seisme') ? 2 : 1; if (h.charges < chMax && !h.saut) { h.special += dt; if (h.special >= recharge()) { h.special = 0; h.charges++; Son.jouer('gland'); } }
  if (h.ultime > 0) { h.ultime -= dt; h.jauge = Math.max(0, h.ultime / PERSO.ultime.duree * 100); if (h.ultime > 0 && !h.mort) majUltime(dt); if (Math.random() < 0.5) Fx.braises(h.x, h.y, 50, 1, PERSO.ultime.c); if (a('orage') && (h.tOrage = (h.tOrage || 0) - dt) <= 0) { h.tOrage = 0.3; const C = monstres.filter(m => m.apparition <= 0 && dist(m, h) < 560); if (C.length) eclairSur(auHasard(C), 26); } if (h.ultime <= 0) h.jauge = 0; }
  if (h.mort) { h.tMort -= dt; h.pose = 'h_hit'; if (h.tMort <= 0 && etat === 'jeu') fin(false); return; }
  if (h.danse && majDanse(dt)) return placer();
  const f = Math.exp(-7 * dt); h.x += h.kx * dt; h.y += h.ky * dt; h.kx *= f; h.ky *= f;

  // La roulade coupe tout, sauf le saut
  if (veut('roulade') && h.cdRoule <= 0 && !h.saut && h.roule <= 0) {
    pris('roulade'); debutEsquive(); h.coup = null; h.charge = null; h.tour = 0; h.etape = 0; h.roule = ROULADE.duree; if (temps - (h.tRoule || -9) > 0.95) h.roules = 0; h.tRoule = temps; h.cdRoule = ROULADE.duree + (niveau('roulades') && h.roules++ % 2 === 0 ? 0.03 : ROULADE.recharge); h.invul = Math.max(h.invul, ROULADE.invul); h.percutes.clear(); h.kx = h.ky = 0; h.parfaite = false; h.tTrace = 0;
    h.dr = dx || dy ? Math.atan2(dy * PERSPECTIVE, dx) : h.angle; h.angle = h.dr; if (Math.abs(Math.cos(h.dr)) > 0.1) h.dir = Math.cos(h.dr) < 0 ? -1 : 1; Son.jouer('roulade'); Fx.fumee(h.x, h.y, 7); Fx.feuilles(h.x, h.y, 20, 8); if (h.mort || etat !== 'jeu') return;
  }
  if (h.roule > 0) {
    h.roule -= dt; const v = ROULADE.vitesse * (0.5 + 0.5 * Math.max(0, h.roule) / ROULADE.duree); h.x += Math.cos(h.dr) * v * dt; h.y += Math.sin(h.dr) / PERSPECTIVE * 1.15 * v * dt; h.pose = ROULADE.pose; h.z = ROULADE.haut * Math.sin(Math.PI * borne(1 - h.roule / ROULADE.duree, 0, 1));
    if (a('feu') && (h.tTrace -= dt) <= 0) { h.tTrace = 0.035; feux.push({ x: h.x, y: h.y, r: 62, t: 0, d: 2.6 }); }
    if (a('boule')) for (const m of monstres) if (!h.percutes.has(m) && m.apparition <= 0 && m.z < 90 && dist(h, m) < h.r + m.r + 26) { h.percutes.add(m); h.invul = Math.max(h.invul, 0.25); blesser(m, 24, versSol(h, m), { recul: 1500, gros: true, src: 'roulade' }); }
    if (h.roule <= 0) { h.tSortie = 0.22; finEsquive(); } return placer();
  }
  // Saut écrasant en cours
  if (h.saut) {
    const s = h.saut; s.t += dt; const k = Math.min(1, s.t / SPECIAL.saut); h.x = s.x0 + (s.x1 - s.x0) * k; h.y = s.y0 + (s.y1 - s.y0) * k; h.z = Math.sin(k * Math.PI) * 170; h.pose = 'a_saut'; h.invul = Math.max(h.invul, 0.1);
    if (k >= 1) { h.saut = null; h.z = 0; h.pose = 'a_sol'; h.tSol = 0.16; ecraser(h.x, h.y); } return placer();
  }
  if (h.tSol > 0) { h.tSol -= dt; h.pose = 'a_sol'; return placer(); }
  if (veut('ultime') && h.jauge >= 100 && h.ultime <= 0) { pris('ultime'); lancerUltime(); }
  if (h.cri > 0) { h.pose = 'a_cri'; return placer(); }
  if (h.charge) { majCharge0(dt, dx, dy); return placer(); }
  if (veut('special') && h.charges > 0 && (!h.coup || h.coup.fait)) { pris('special'); return lancerSpecial(); }
  if (veut('forte') && (!h.coup || h.coup.fait)) { pris('forte'); h.coup = null; h.tour = 0; h.etape = 0; h.charge = { t: 0, plein: false }; Son.jouer('coup'); return placer(); }

  // Le combo
  if (h.coup) {
    const c = h.coup; c.t += dt * rapide; h.pose = c.pose[c.t < c.frappe ? 0 : 1];
    if (!c.fait && c.t >= c.frappe) { c.fait = true; porterCoup(c); }
    if (c.t >= c.fin && (veut('attaque') || tenu('attaque'))) { pris('attaque'); if (c.gros && a('tornade') && tenu('attaque')) { h.coup = null; h.tour = 2.4; h.tTour = 0; } else if (c.forte) { h.etape = 0; lancerCoup(combo()[0], 0); h.etape = 1; } else { h.etape = c.gros ? 0 : h.etape; lancerCoup(combo()[h.etape], h.etape); h.etape = (h.etape + 1) % 3; } }
    else if (c.t >= c.d) { h.coup = null; h.tEnchaine = 0.35; }
    h.x += dx * HEROS.vitesse * 0.2 * dt; h.y += dy * HEROS.vitesse * 0.16 * dt; return placer();
  }
  // Danse de la hache : on tourne tant que la touche est tenue
  if (h.tour > 0) {
    h.tour -= dt; h.tTour -= dt; h.pose = 'a_tour'; const v = HEROS.vitesse * 0.85 * rapide; h.x += dx * v * dt; h.y += dy * v * 0.8 * dt;
    if (cleArme === 'arc') { h.pose = Math.floor(h.tour * 9) % 2 ? 'h_up' : 'h_hit'; if (h.tTour <= 0) { h.tTour = 0.11; viser(); fleche(h.angle + al(-0.1, 0.1), 12); Son.jouer('tir'); } } else if (h.tTour <= 0) { h.tTour = 0.17; const R = 205 * taille(); if (frapper(h, R, 0, TAU, 15, { recul: 160, src: 'attaque' })) { Son.jouer('touche'); arret = Math.max(arret, 0.02); } else Son.jouer('coup'); h.sensTour = -(h.sensTour || 1); const q = al(0, TAU); Fx.arc({ suit: h, haut: 60, r: R, plat: 0.66, a0: q, a1: q + 5.4, trace: 0.15, d: 0.3, c: couleurCoup() }); if (a('vent')) lame(al(0, TAU), 12); }
    if (!tenu('attaque') || h.tour <= 0) { h.tour = 0; h.etape = 0; } return placer();
  }
  if (h.tEnchaine <= 0) h.etape = 0;
  if (veut('attaque') || tenu('attaque')) { pris('attaque'); if (h.tSortie > 0) { h.tSortie = 0; lancerCoup(ARME.sortie, 0); h.etape = 1; } else { lancerCoup(combo()[h.etape], h.etape); h.etape = (h.etape + 1) % 3; } return placer(); }

  // La marche
  const v = HEROS.vitesse * rapide * (h.mal > 0.12 ? 0.3 : 1); h.x += dx * v * dt; h.y += dy * v * 0.8 * dt;
  if (dx || dy) { h.angle = Math.atan2(dy * PERSPECTIVE, dx); if (Math.abs(dx) > 0.15) h.dir = dx < 0 ? -1 : 1; const p = Math.floor(h.marche) % 6; h.marche += dt * 14 * H(dx, dy); const n = Math.floor(h.marche) % 6; h.pose = 'r' + (n + 1); if (p !== n && n % 3 === 0) Fx.fumee(h.x, h.y, 2, '205,190,140', 16, 50); } else { h.pose = 'h_idle'; h.marche = 0; }
  placer();
}
function placer() { garder(heros); if (!heros.saut) contreMenhir(heros); if (heros.roule <= 0 && !heros.saut) for (const m of monstres) if (m.apparition <= 0 && m.z < 90 && !m.charge) { const D = dist(heros, m), n = (heros.r + m.r) * 0.72; if (D < n && D > 1) { const q = versSol(m, heros), p = (n - D) * 0.35; heros.x += Math.cos(q) * p; heros.y += Math.sin(q) / PERSPECTIVE * p; } } }
const couleurCoup = () => couleurDe('attaque') || (a('foudre') ? '130,220,255' : enUltime() ? PERSO.ultime.c : cleArme === 'eventail' ? '255,150,190' : '255,200,60');
function porterCoup(c) {
  if (clePerso === 'chat' && enUltime() && !c.ombre) plusTard(0.13, () => { if (!heros.mort) porterCoup({ ...c, p: c.p * 0.6, ombre: true, elan: 0 }); }); if (clePerso === 'hibou' && c.gros) for (let i = -1; i <= 1; i++) plume(heros.angle + i * 0.3, 14, { src: 'attaque' }); if (c.tir) return tirer(c);
  const h = heros, R = c.portee * taille(), s = c.sens;
  Fx.arc({ suit: h, haut: 58 * taille(), r: R * 0.96, plat: 0.66, a0: h.angle - Math.min(6.1, c.ouv) / 2 * s, a1: h.angle + Math.min(6.1, c.ouv) / 2 * s, trace: c.gros ? 0.1 : 0.12, d: c.gros ? 0.4 : 0.3, c: couleurCoup() });
  const n = frapper(h, R, h.angle, c.ouv, c.p, { recul: c.recul, gros: c.gros, src: 'attaque' }); if (a('vent')) lame(h.angle, c.gros ? 30 : 16);
  if (c.gros && cleArme === 'eventail') { Fx.feuilles(h.x, h.y, 40, 10, 420); Fx.onde(h.x, h.y, R, couleurCoup(), 0.3, 20); Son.jouer('coup'); } else if (c.gros) { const X = h.x + Math.cos(h.angle) * 95, Y = h.y + Math.sin(h.angle) / PERSPECTIVE * 95; Fx.onde(X, Y, 170 * taille(), '255,200,90', 0.35, 26); Fx.fissure(X, Y, 120 * taille(), '255,170,60'); Fx.cailloux(X, Y, 9, 380); Fx.secouer(n ? 12 : 6); Son.jouer('gros'); }
  if (n) { Son.jouer('touche'); arret = Math.max(arret, c.gros ? 0.1 : 0.05); Fx.secouer(c.gros ? 15 : 5); if (!doux && c.gros) Fx.coupDeZoom(0.035); }
}
function lame(q, p) { tirs.push({ ami: true, lame: true, src: 'attaque', x: heros.x + Math.cos(q) * 60, y: heros.y + Math.sin(q) / PERSPECTIVE * 60, z: 50, a: q, v: 1000, r: 50, p, reste: 0.55, t: 0, vus: new Set() }); }
function frapper(o, R, q, ouv, p, opt = {}) { // tout ce qui est dans l'arc ; renvoie aussi les tirs et fait éclater les champignons
  let n = 0; const u = opt.contre ?? 1;
  for (const m of [...monstres]) { if (m.mort || m.apparition > 0 || m.z > 90) continue; const D = dist(o, m); if (D > R + m.r * 0.8) continue; if (ouv < 6 && D > m.r + 24 && ecart(versSol(o, m), q) > ouv / 2 + 0.15) continue; blesser(m, p * u, ouv < 6 ? q * 0.4 + versSol(o, m) * 0.6 : versSol(o, m), { ...opt, combo: true }); n++; }
  for (const t of tirs) if (!t.ami && dist(o, t) < R + 20 && (ouv >= 6 || ecart(versSol(o, t), q) < ouv / 2 + 0.3)) { t.ami = true; t.renvoye = true; t.a = t.pere && !t.pere.mort ? versSol(t, t.pere) : t.a + Math.PI; t.v = 1050; t.p = 45; t.reste = 1.2; t.vus = new Set(); Fx.etoile(t.x, t.y, t.z, 120, '150,255,200'); Fx.texte('Renvoyé !', t.x, t.y - 90, { r: 30, c: '#9dffb0' }); Son.jouer('cristal'); arret = Math.max(arret, 0.05); }
  for (const d of decor) if (d.k === 'champi' && d.t < 0 && dist(o, d) < R + d.r && (ouv >= 6 || ecart(versSol(o, d), q) < ouv / 2 + 0.3)) amorcer(d);
  return n;
}
function amorcer(d) { d.t = 0; d.choc = 0.3; Son.jouer('alerte'); }
function exploserChampi(d) {
  d.vie = 0; const R = 235; Fx.boule(d.x, d.y, 60, 210, '255,110,70'); Fx.onde(d.x, d.y, R * 1.1, '255,140,80', 0.45, 34); Fx.briser(img.p_champignon, d.x, d.y, 0, d.h * img.p_champignon.width / img.p_champignon.height, d.h, false, 0, 0, 4); Fx.fumee(d.x, d.y, 12, '255,190,160', 60, 340); Fx.secouer(16); Son.jouer('enorme');
  for (const m of [...monstres]) if (m.apparition <= 0 && dist(m, d) < R + m.r * 0.5) blesser(m, 60, versSol(d, m), { recul: 1300, gros: true, etourdit: 1.1 });
  for (const e of decor) if (e !== d && e.k === 'champi' && e.t < 0 && e.vie > 0 && dist(d, e) < R) amorcer(e);
}
function lancerSpecial() {
  const h = heros; h.charges--; h.coup = null; const m = viser();
  if (a('aimant')) { Fx.onde(h.x, h.y, 420, '120,200,255', 0.45, 30); for (const o of monstres) if (o.apparition <= 0 && !o.c.lourd && dist(o, h) < 520 && o.z < 90) { const but = m ? { x: m.x, y: m.y } : { x: h.x + Math.cos(h.angle) * 200, y: h.y + Math.sin(h.angle) * 140 }, q = versSol(o, but), D = dist(o, but); o.kx = Math.cos(q) * D * 6.5; o.ky = Math.sin(q) / PERSPECTIVE * D * 6.5; o.sonne = Math.max(o.sonne, 0.75); o.attire = 0.4; couper(o); } }
  if (a('boomerang')) { haches.push({ x: h.x, y: h.y, q: h.angle, t: 0, fait: 0, retour: false, vus: new Set() }); h.coup = { t: 0.1, frappe: 0, fin: 0.16, d: 0.24, fait: true, pose: ['h_up', 'a_fin'] }; Son.jouer('lancer'); return; }
  if (cleArme === 'arc') return lancerPluie(m); if (cleArme === 'eventail') return lancerTourbillon();
  const D = m ? Math.min(SPECIAL.distance, Math.max(0, dist(h, m) - m.r * 0.6)) : SPECIAL.distance * 0.7; h.saut = { t: 0, x0: h.x, y0: h.y, x1: h.x + Math.cos(h.angle) * D, y1: h.y + Math.sin(h.angle) / PERSPECTIVE * D }; const b = { x: h.saut.x1, y: h.saut.y1, r: h.r }; garder(b); h.saut.x1 = b.x; h.saut.y1 = b.y; Son.jouer('lancer'); Fx.fumee(h.x, h.y, 8);
}
function ecraser(x, y) {
  const R = SPECIAL.rayon * taille(); frapper(heros, R, 0, TAU, SPECIAL.p, { recul: SPECIAL.recul, gros: true, src: 'special', etourdit: a('seisme') ? 1.6 : 0 }); Fx.onde(x, y, R * 1.15, couleurDe('special') || '110,200,255', 0.45, 36); Fx.fissure(x, y, R, couleurDe('special') || '120,210,255'); Fx.cailloux(x, y, 18, 480); Fx.fumee(x, y, 10, '200,190,150', 60, 340); Fx.secouer(20); Son.jouer('enorme'); arret = Math.max(arret, 0.07); if (a('vent')) for (let i = 0; i < 8; i++) lame(i / 8 * TAU, 14); if (a('seisme')) for (let i = 0; i < 6; i++) Fx.racine(x + Math.cos(i) * R * 0.6, y + Math.sin(i) * R * 0.4, 50, 0.8);
}
function lancerUltime() {
  const h = heros; h.ultime = PERSO.ultime.duree; h.charge = null; h.tUlt = 0.5; h.cri = 0.55; h.invul = Math.max(h.invul, 0.9); h.coup = null; h.tour = 0; Son.jouer('enorme'); Son.jouer('boss'); Fx.flash(0.55, PERSO.ultime.c); Fx.secouer(28); Fx.onde(h.x, h.y, ULTIME.rayon * 1.1, PERSO.ultime.c, 0.7, 50); Fx.colonne(h.x, h.y, 170, 800, PERSO.ultime.c, 0.9); ouvrirUltime(); ralenti = 0.35; if (!doux) Fx.coupDeZoom(0.08);
  for (const m of [...monstres]) if (m.apparition <= 0 && dist(m, h) < ULTIME.rayon + m.r) blesser(m, ULTIME.p, versSol(h, m), { recul: 900, gros: true, etourdit: 1.3 }); tirs = tirs.filter(t => t.ami);
}
function eclairSur(m, p) { Fx.foudre(m.x + al(-90, 90), m.y - 620, m.x, m.y - m.c.h * 0.4, '150,220,255', 0.24); Fx.onde(m.x, m.y, 110, '150,220,255', 0.3, 18); Fx.etincelles(m.x, m.y, 40, 12, '170,230,255', 460); Son.jouer('eclair'); blesser(m, p, 0, { recul: 0, sec: true }); }
function toucherHeros(v, o, qui, force = 620) {
  const h = heros; if (h.mort || etat !== 'jeu' || phase !== 'combat') return false;
  if (h.invul > 0) { if (h.roule > 0 && !h.parfaite) { h.parfaite = true; stats.parfaites++; Fx.texte('Esquivé !', h.x, h.y - 180, { r: 32, c: '#bff4ff', d: 0.8, vx: 0 }); if (a('contre')) { lent = 1.5; h.contre = 2.2; Fx.flash(0.3, '150,220,255'); Fx.onde(h.x, h.y, 300, '150,220,255', 0.5, 26); Son.jouer('pret'); } } return false; }
  if (invincible) return true; if (geant()) v *= 0.5; if (h.charge && a('roc')) v *= 0.5; h.vie -= v; stats.recus[qui] = (stats.recus[qui] || 0) + v; dernierCoup = qui; h.mal = 0.3; h.invul = 0.75; h.jauge = h.ultime > 0 ? h.jauge : Math.min(100, h.jauge + ULTIME.blesse); compteur = 0;
  if (!geant() && !(h.charge && a('roc'))) { h.charge = null; h.coup = null; h.tour = 0; h.etape = 0; const q = versSol(o, h); h.kx = Math.cos(q) * force; h.ky = Math.sin(q) / PERSPECTIVE * force; }
  Fx.secouer(17); Fx.flash(0.34, '255,60,40'); Fx.texte('-' + Math.round(v), h.x, h.y - 170, { r: 44, c: '#ff6a55' }); Son.jouer('mal'); arret = 0.09;
  if (h.vie <= 0) { if (h.chance > 0) { h.chance--; h.vie = HEROS.vie * HEROS.secondeChance; h.invul = 2; ralenti = 0.9; zones = []; tirs = []; annoncer('Seconde chance', h.chance ? 'Il t\'en reste une' : 'C\'était la dernière', 1.8); Fx.flash(0.8); Fx.onde(h.x, h.y, 480, '255,240,170', 0.8, 50); Fx.colonne(h.x, h.y, 150, 800, '255,240,170', 1); Son.jouer('potion'); for (const m of [...monstres]) if (dist(m, h) < 480 && !m.c.boss) { m.sonne = 1.4; couper(m); const q = versSol(h, m); m.kx = Math.cos(q) * 1000; m.ky = Math.sin(q) * 690; } } else { h.vie = 0; h.mort = true; h.tMort = 1.5; ralenti = 1.2; Son.jouer('enorme'); } }
  return true;
}

// ================= Les monstres =================
function couper(m) { if (m.zones) for (const z of m.zones) z.fini = true; m.zones = null; m.arme = 0; m.charge = null; m.pique = null; if (m.t === 'gargouille') m.z = 0; }
const garde = m => m.c.bouclier && !m.arme && m.sonne <= 0 && m.elan <= 0 && !m.casse; // bouclier levé : il faut passer derrière, attendre son attaque ou casser la garde
function blesser(m, p, q, o = {}) {
  if (m.mort) return; const h = heros;
  if (h.contre > 0 && o.combo) { p *= 3; h.contre = 0; Fx.entaille(m.x, m.y, 70, 260, al(-0.5, 0.5), '150,220,255'); arret = Math.max(arret, 0.12); }
  if (h.vif > 0 && o.combo) { p *= PERSO.traitre; h.vif = 0; Fx.entaille(m.x, m.y, 70, 200, al(-0.6, 0.6), '255,110,150'); }
  if (m.gele > 0 && o.gros) { p *= 1.5; m.gele = 0; Fx.etincelles(m.x, m.y, 70, 20, '225,250,255', 520); Fx.texte('Brisé !', m.x, m.y - m.c.h - 14, { r: 32, c: '#dff6ff', d: 0.8 }); Son.jouer('cristal'); }
  if (enUltime()) p *= PERSO.ultime.degats;
  if (garde(m) && !o.gros && !o.sec && ecart(versSol(m, h), m.regard ?? 0) < 1.25) { m.choc = 0.2; m.vu = 2; Fx.etincelles(m.x, m.y, 80, 10, '200,230,255', 420); Fx.texte('Paré', m.x, m.y - m.c.h, { r: 28, c: '#cfe8ff', d: 0.6 }); Son.jouer('cristal'); m.kx += Math.cos(q) * 240; m.ky += Math.sin(q) / PERSPECTIVE * 240; m.pare = (m.pare || 0) + 1; return; }
  if (garde(m) && o.gros) { m.casse = 2.4; m.sonne = Math.max(m.sonne, 0.9); Fx.texte('Garde brisée !', m.x, m.y - m.c.h - 20, { r: 34, c: '#ffe27a', d: 1 }); Fx.boule(m.x, m.y, 80, 130, '180,220,255'); Son.jouer('cristal'); }
  p = Math.round(p * al(0.93, 1.07)); m.vie -= p; if (m.ombre > 0) m.dette += p; m.flash = 0.12; m.choc = 0.16; m.vu = 3; stats.degats += p; if (h.ultime <= 0 && !o.sec) h.jauge = Math.min(100, h.jauge + ULTIME.parCoup * (o.brulure ? 0.3 : 1)); if (h.ultime > 0 && a('soif') && o.combo) soigner(3); if (o.combo) { compteur++; tCompteur = 2.2; }
  const lourd = m.c.lourd; if (o.recul) { const k = lourd ? 0.12 : m.colere > 0 ? 0.15 : 1; m.kx = Math.cos(q) * o.recul * k + m.kx * 0.2; m.ky = Math.sin(q) / PERSPECTIVE * o.recul * k + m.ky * 0.2; m.lance = o.recul * k > 600 ? 0.35 : 0; }
  if (!lourd && !o.brulure && !o.tic && !m.colere && (m.subi = (m.subi || 0) + (o.gros ? 1.5 : 1)) >= (m.c.leger ? COLERE.coups.leger : COLERE.coups.lourd) && m.vie > 0) { m.colere = COLERE.duree; m.subi = 0; m.sonne = 0; m.repos = 0; m.lance = 0; m.kx *= 0.2; m.ky *= 0.2; Fx.onde(m.x, m.y, 130, '255,60,40', 0.3, 20); Fx.texte('Fâché !', m.x, m.y - m.c.h - 16, { r: 32, c: '#ff6a55', d: 0.8 }); }
  if (!lourd && !m.colere && !m.charge && !m.pique && (m.c.leger || o.gros)) { if (m.arme > 0) Fx.texte('Coupé !', m.x, m.y - m.c.h - 10, { r: 28, c: '#ffd76a', d: 0.7 }); couper(m); m.sonne = Math.max(m.sonne, o.gros ? 0.55 : 0.3); m.repos = Math.max(m.repos, 0.35); }
  if (o.etourdit && !m.colere) { m.sonne = Math.max(m.sonne, o.etourdit * (m.c.boss ? 0.35 : lourd ? 0.6 : 1)); if (!m.c.boss) couper(m); }
  const z = m.z + m.c.h * 0.45; Fx.etoile(m.x - Math.cos(q) * m.r * 0.5, m.y, z, o.gros ? 150 : 95, o.gros ? '255,190,80' : '255,240,170'); if (!o.brulure) Fx.etincelles(m.x, m.y, z, o.gros ? 16 : 8); Fx.texte(String(p), m.x, m.y - m.z - m.c.h * 0.9, o.brulure ? { r: 25, c: '#7cc4ff', d: 0.5 } : p >= 45 ? { r: 46, c: '#ff9a1f', d: 0.9 } : { r: 31, c: '#ffe45c', d: 0.65 });
  if (a('foudre') && o.combo) { let de = m, reste = 2; const vus = new Set([m]); while (reste--) { const c = monstres.filter(n => !vus.has(n) && !n.mort && n.apparition <= 0 && dist(n, de) < 340).sort((x, y) => dist(x, de) - dist(y, de))[0]; if (!c) break; vus.add(c); Fx.foudre(de.x, de.y - 60, c.x, c.y - 60, '140,220,255', 0.22); blesser(c, p * 0.55, versSol(de, c), { recul: 90, sec: true }); de = c; Son.jouer('eclair'); } }
  if (o.src && m.vie > 0) imposer(m, o.src);
  if (m.vie <= 0 && !m.mort) tuer(m, q);
}
function tuer(m, q) {
  m.mort = true; couper(m); stats.tues++; save.liberes++; semerGlands(m.x, m.y, m.c.boss ? GLANDS.ogre : m.t === 'geant' ? GLANDS.geant : m.c.vie >= 250 ? GLANDS.gros : GLANDS.petit); if (heros.ultime <= 0) heros.jauge = Math.min(100, heros.jauge + ULTIME.parMort); const s = img[m.c.img], w = m.c.h * s.width / s.height; Son.jouer('eclate'); Fx.briser(s, m.x, m.y, m.z, w, m.c.h, m.dir > 0, Math.cos(q), Math.sin(q), 5); if (m.ombre > 0) { Fx.boule(m.x, m.y, 60, 130, '140,60,230'); for (const o of autour(m, 140)) blesser(o, 18, versSol(m, o), { recul: 200, sec: true }); } Fx.onde(m.x, m.y, m.r * 3.6); Fx.braises(m.x, m.y, m.r * 1.4, 20); Fx.fumee(m.x, m.y, 7, '230,220,190', m.r); arret = Math.max(arret, 0.07); Fx.secouer(8);
  amis.push({ n: auHasard(['n_renard', 'n_lapin', 'n_herisson', 'n_grenouille']), x: m.x, y: m.y, d: m.x > heros.x ? 1 : -1, t: 0 }); // l'animal prisonnier du sort repart libre
  if (m.c.boss) { for (const o of monstres) if (o !== m && !o.mort) { o.vie = 0; tuer(o, 0); } zones = []; tirs = []; Fx.flash(0.9); Fx.secouer(34); Fx.colonne(m.x, m.y, 220, 900, '255,230,130', 1.3); Fx.fissure(m.x, m.y, 420); Son.jouer('enorme'); ralenti = 1.6; heros.invul = 9; }
}
function majMonstres(dt) {
  const h = heros; let assauts = monstres.filter(m => m.arme > 0 || m.charge || m.pique).length; const max = ATTAQUANTS[salle];
  for (const m of monstres) {
    if (m.mort) continue; const c = m.c; m.phase += dt; for (const k of ['flash', 'choc', 'elan', 'casse', 'attire', 'lance', 'colere']) m[k] = Math.max(0, (m[k] || 0) - dt);
    if (m.apparition > 0) { m.apparition -= dt; if (m.apparition <= 0) { Fx.fumee(m.x, m.y, 6); Fx.onde(m.x, m.y, 100, '255,170,90', 0.35, 16); if (c.boss) { Son.jouer('boss'); Fx.secouer(18); annoncer(c.nom, '', 1.8); } } continue; }
    if (majElements(m, dt)) { if (!m.mort) garder(m); continue; }
    const v0 = H(m.kx, m.ky); m.x += m.kx * dt; m.y += m.ky * dt; const f = Math.exp(-6 * dt); m.kx *= f; m.ky *= f;
    if (c.boss) m.y = Math.max(m.y, 500); // toujours en entier à l'écran, sous sa barre de vie
    if (!m.pique) { const mur = garder(m), men = contreMenhir(m); if ((mur || men) && m.lance > 0 && v0 > 420 && !m.charge) { m.lance = 0; m.kx *= -0.25; m.ky *= -0.25; Fx.texte('Au mur !', m.x, m.y - c.h - 20, { r: 34, c: '#ffb35a', d: 0.9 }); Fx.cailloux(m.x, m.y, 12, 360); Fx.secouer(12); Son.jouer('gros'); m.sonne = Math.max(m.sonne, 0.9); if (men) fendre(men); blesser(m, 24, 0, { sec: true }); if (m.mort) continue; } }
    if (m.charge) { majCharge(m, dt); continue; }
    if (m.pique) { majPique(m, dt); continue; }
    if (m.sonne > 0) { m.sonne -= dt; continue; }
    const D = dist(m, h), q = versSol(m, h); if (!m.arme) { m.dir = h.x > m.x ? 1 : -1; const r = m.regard ?? q; m.regard = r + Math.atan2(Math.sin(q - r), Math.cos(q - r)) * Math.min(1, dt * 2.6); }
    if (m.arme > 0) { m.arme -= dt; if (m.suit) for (const z of m.zones) if (z.suit && m.arme > 0.3) { z.x += (h.x - z.x) * dt * 4; z.y += (h.y - z.y) * dt * 4; garder(z); } if (m.arme <= 0) { m.arme = 0; frappeMonstre(m); } continue; }
    if (m.elan > 0) continue; m.repos -= dt; if (h.mort || phase !== 'combat') continue;
    if (m.repos <= 0 && D < c.portee && (assauts < max || m.colere > 0 || c.boss || c.att === 'boum')) { armer(m, D, q); assauts++; continue; }
    // Déplacement : il approche, garde ses distances s'il tire, sinon il tourne autour en attendant son tour
    let vx, vy; const loin = c.loin || c.portee * 0.62; if (D > loin * 1.25) { vx = Math.cos(q); vy = Math.sin(q); } else if (D < loin * 0.7 && c.att !== 'boum') { vx = -Math.cos(q) * 0.8; vy = -Math.sin(q) * 0.8; } else if (c.att === 'boum') { vx = Math.cos(q); vy = Math.sin(q); } else { vx = -Math.sin(q) * m.tour * 0.55; vy = Math.cos(q) * m.tour * 0.55; if (Math.random() < dt * 0.35) m.tour *= -1; }
    for (const o of monstres) if (o !== m && o.apparition <= 0) { const n = dist(o, m), e = (o.r + m.r) * 1.25; if (n < e && n > 0.1) { const u = versSol(o, m); vx += Math.cos(u) * (1 - n / e) * 2.2; vy += Math.sin(u) * (1 - n / e) * 2.2; } }
    const lenteur = m.racine > 0 ? 0 : (m.givre > 0 ? 0.55 : 1) * (m.ralenti > temps ? 0.6 : 1); m.x += vx * c.v * lenteur * dt; m.y += vy / PERSPECTIVE * c.v * 1.1 * lenteur * dt;
  }
  monstres = monstres.filter(m => !m.mort);
}
function fendre(d) { d.vie--; d.choc = 0.35; Fx.cailloux(d.x, d.y, 14, 420); if (d.vie <= 0) { Fx.briser(img.p_menhir, d.x, d.y, 0, d.h * img.p_menhir.width / img.p_menhir.height, d.h, false, 0, 0, 4); Fx.fumee(d.x, d.y, 10); } }
function armer(m, D, q) {
  const c = m.c, h = heros; m.arme = m.armeMax = c.arme; m.zones = []; m.suit = false; m.angle = q; const z = o => { const n = zone({ proprio: m, qui: c.nom, d: m.arme, degats: c.degats, ...o }); m.zones.push(n); return n; }; Son.jouer('alerte');
  if (c.att === 'bond') { const L = Math.min(D, 190); z({ x: m.x + Math.cos(q) * L, y: m.y + Math.sin(q) / PERSPECTIVE * L, r: c.rayon }); }
  if (c.att === 'tir') z({ k: 'rect', x: m.x, y: m.y, angle: q, long: 900, large: 34, degats: 0, muet: true, suitTir: true });
  if (c.att === 'boum') z({ x: m.x, y: m.y, r: c.rayon, colle: true });
  if (c.att === 'charge') z({ k: 'rect', x: m.x, y: m.y, angle: q, long: c.long, large: c.large, degats: 0, muet: true });
  if (c.att === 'epee') z({ k: 'cone', x: m.x, y: m.y, angle: q, r: c.rayon, ouv: c.ouv });
  if (c.att === 'pique') { m.pique = { t: 0, x0: m.x, y0: m.y }; m.arme = 0; const n = z({ x: h.x, y: h.y, r: c.rayon, d: c.arme, suit: true }); m.pique.z = n; }
  if (c.att === 'poing') { m.n++; const p = { x: m.x + Math.cos(q) * Math.min(D, 260), y: m.y + Math.sin(q) / PERSPECTIVE * Math.min(D, 260) }; z({ ...p, r: c.rayon, suit: true }); m.suit = true; if (m.n % 2 === 0) for (let i = 1; i < 4; i++) zone({ qui: c.nom, x: p.x + Math.cos(q) * 170 * i, y: p.y + Math.sin(q) / PERSPECTIVE * 170 * i, r: 110, d: c.arme + i * 0.22, degats: 15 }); }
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
  if (c.att === 'tir') { Son.jouer('tir'); const u = versSol(m, h); tirs.push({ x: m.x + Math.cos(u) * 40, y: m.y + Math.sin(u) * 26, z: 55, a: u, v: 520, r: 22, degats: c.degats, qui: c.nom, reste: 2.4, t: 0, pere: m }); }
  if (c.att === 'boum') { m.vie = 0; exploser(m.x, m.y, c.rayon); tuer(m, 0); }
  if (c.att === 'charge') { m.charge = { q, reste: c.long, v: 1500, touche: false }; Son.jouer('lancer'); Fx.fumee(m.x, m.y, 10); }
  if (c.att === 'epee') { m.kx = Math.cos(q) * 520; m.ky = Math.sin(q) / PERSPECTIVE * 520; m.casse = 1.1; Son.jouer('coup'); Fx.arc({ suit: m, haut: 60, r: c.rayon, plat: 0.66, a0: q - 1, a1: q + 1, trace: 0.12, d: 0.3, c: '170,210,255' }); }
  if (c.att === 'poing') { Son.jouer('gros'); Fx.secouer(10); }
  if (c.att === 'ogre') {
    const fache = m.fache; if (fache) m.repos *= 0.7;
    if (m.att === 'balai') { Son.jouer('gros'); Fx.arc({ suit: m, haut: 80, r: 330, plat: 0.66, a0: q - 1.5, a1: q + 1.5, trace: 0.16, d: 0.4, c: '255,140,60' }); if (fache && !m.double) { m.double = true; m.repos = 0.05; m.att = ''; m.n += 7; } else m.double = false; }
    if (m.att === 'onde') { for (let i = 0; i < (fache ? 3 : 2); i++) zone({ k: 'anneau', qui: c.nom, x: m.x, y: m.y, r: 130, v: 520, max: 1000, attend: i * 0.62, d: 9, degats: 14 }); Son.jouer('enorme'); Fx.secouer(20); m.repos += 0.5; }
    if (m.att === 'bond') { m.saut = { t: 0, x0: m.x, y0: m.y, z: zones.findLast(z => z.proprio === m && !z.fini) }; m.pique = { bond: true, t: 0, x0: m.x, y0: m.y, z: m.saut.z }; Son.jouer('lancer'); m.repos += 0.35; }
    if (m.att === 'charge') { m.charge = { q, reste: 900, v: 1250, touche: false }; Son.jouer('boss'); }
    if (m.att === 'rochers') { const n = fache ? 9 : 6; for (let i = 0; i < n; i++) { const p = i ? { x: h.x + al(-420, 420), y: h.y + al(-260, 260), r: 40 } : { x: h.x, y: h.y, r: 40 }; garder(p); zone({ qui: c.nom, x: p.x, y: p.y, r: 105, d: 0.95 + i * 0.12, degats: 15, tombe: true }); } Son.jouer('tir'); m.repos += 0.7; }
    if (m.att === 'appel') { const T = ['korrigan', 'korrigan', 'follet']; for (const t of T) { const p = { x: m.x + al(-260, 260), y: m.y + al(-160, 160), r: 34 }; garder(p); creer(t, p.x, p.y, 0.6); } Son.jouer('boss'); Fx.secouer(22); Fx.onde(m.x, m.y, 460, '255,120,60', 0.6, 44); }
  }
}
function exploser(x, y, R) { Fx.boule(x, y, 60, R, '90,190,255'); Fx.onde(x, y, R * 1.15, '120,210,255', 0.45, 32); Fx.secouer(14); Son.jouer('gros'); for (const o of [...monstres]) if (o.c.att !== 'boum' && o.apparition <= 0 && dist(o, { x, y }) < R + o.r * 0.4) blesser(o, 45, versSol({ x, y }, o), { recul: 800, gros: true }); for (const d of decor) if (d.k === 'champi' && d.t < 0 && d.vie > 0 && dist(d, { x, y }) < R) amorcer(d); }
function majCharge(m, dt) {
  const C = m.charge, p = C.v * dt; m.x += Math.cos(C.q) * p; m.y += Math.sin(C.q) / PERSPECTIVE * p; C.reste -= p; m.dir = Math.cos(C.q) > 0 ? 1 : -1; Fx.fumee(m.x, m.y, 1); if (Math.random() < 0.5) Fx.etincelles(m.x, m.y, 20, 2, m.c.boss ? '255,160,70' : '110,190,255');
  if (!C.touche && dist(m, heros) < m.r + heros.r + 14 && toucherHeros(m.c.degats, m, m.c.nom, 900)) C.touche = true;
  for (const o of monstres) if (o !== m && !o.mort && o.apparition <= 0 && !o.c.lourd && o.z < 90 && dist(o, m) < m.r + o.r && !(o.bouscule > temps)) { o.bouscule = temps + 0.5; blesser(o, 25, C.q + 0.8 * o.tour, { recul: 900, gros: true }); }
  for (const d of decor) if (d.k === 'champi' && d.t < 0 && d.vie > 0 && dist(d, m) < m.r + d.r) amorcer(d);
  const mur = garder(m), men = contreMenhir(m); if (mur || men) { m.charge = null; m.sonne = m.c.boss ? 1.5 : 1.9; m.repos = 0.6; Fx.secouer(20); Fx.cailloux(m.x, m.y, 18, 460); Son.jouer('enorme'); Fx.texte('Sonné !', m.x, m.y - m.c.h - 20, { r: 40, c: '#ffe27a', d: 1.2 }); if (men) { men.vie = m.c.boss ? 1 : men.vie; fendre(men); } } else if (C.reste <= 0) { m.charge = null; m.elan = 0.35; }
}
function majPique(m, dt) { // gargouille (décolle, vise, plonge) et bond de l'Ogre : pendant le vol, il ne peut pas être touché
  const P = m.pique, h = heros; P.t += dt; if (!P.z || P.z.fini && !P.bas) { m.pique = null; m.z = 0; return; }
  if (P.bond) { const k = Math.min(1, P.t / 0.42); m.x = P.x0 + (P.z.x - P.x0) * k; m.y = P.y0 + (P.z.y - P.y0) * k; m.z = Math.sin(k * Math.PI) * 420; if (k >= 1) { m.z = 0; m.pique = null; garder(m); Fx.secouer(26); Fx.fissure(m.x, m.y, 260); Fx.cailloux(m.x, m.y, 22, 520); Son.jouer('enorme'); if (m.fache) zone({ k: 'anneau', qui: m.c.nom, x: m.x, y: m.y, r: 160, v: 520, max: 900, d: 9, degats: 14 }); } return; }
  const T = m.c.arme; if (P.t < T - 0.46) { m.z = Math.min(300, P.t * 1100); P.z.x += (h.x - P.z.x) * dt * 5; P.z.y += (h.y - P.z.y) * dt * 5; garder(P.z); m.x += (P.z.x - m.x) * dt * 4; m.y += (P.z.y - m.y) * dt * 4; }
  else if (P.t < T) { const k = (P.t - T + 0.46) / 0.46; m.z = 300 * (1 - k * k); m.x += (P.z.x - m.x) * Math.min(1, dt * 14); m.y += (P.z.y - m.y) * Math.min(1, dt * 14); }
  else { m.z = 0; m.pique = null; m.zones = null; m.sonne = 1.0; m.repos = al(...m.c.repos); garder(m); Fx.secouer(14); Fx.cailloux(m.x, m.y, 14, 420); Son.jouer('gros'); }
}
function majZones(dt) {
  for (const z of zones) {
    if (z.fini) continue; if (z.proprio && z.proprio.mort) { z.fini = true; continue; } if (z.attend > 0) { z.attend -= dt; continue; } z.t += dt; if (z.colle) { z.x = z.proprio.x; z.y = z.proprio.y; }
    if (z.suitTir) { z.x = z.proprio.x; z.y = z.proprio.y; z.angle = versSol(z.proprio, heros); }
    if (z.k === 'anneau') { z.r += z.v * dt; if (!z.touche && Math.abs(dist(heros, z) - z.r) < 28 && heros.z < 50) { if (toucherHeros(z.degats, z, z.qui)) z.touche = true; else if (heros.invul > 0) z.touche = true; } if (z.r > z.max) z.fini = true; continue; }
    if (z.t < z.d) continue; z.fini = true; if (z.muet) continue; if (heros.z < 60 && dansZone(z, heros)) toucherHeros(z.degats, z.k === 'rond' && z.proprio ? z.proprio : z, z.qui);
    if (z.k === 'rond') { Fx.onde(z.x, z.y, z.r * 1.12, '255,130,60', 0.35, 22); Fx.fumee(z.x, z.y, Math.round(z.r / 16), '200,178,130', z.r * 0.3, z.r * 1.8); if (z.r > 100) { Fx.secouer(z.r / 16); Fx.fissure(z.x, z.y, z.r * 0.8, '255,130,50'); Fx.cailloux(z.x, z.y, 9, 360); Son.jouer('gros'); } }
  }
  zones = zones.filter(z => !z.fini);
}
function majTirs(dt, dtM) {
  for (const t of tirs) { const e = t.ami ? dt : dtM; t.t += e; t.reste -= e; t.x += Math.cos(t.a) * t.v * e; t.y += Math.sin(t.a) / PERSPECTIVE * t.v * e;
    if (t.ami) { for (const m of [...monstres]) if (!m.mort && m.apparition <= 0 && m.z < 90 && !t.vus.has(m) && dist(t, m) < t.r + m.r) { if (t.reste <= 0) break; t.vus.add(m); blesser(m, t.p, t.a, { recul: t.renvoye ? 700 : t.recul ?? 120, gros: t.renvoye || t.gros, combo: t.combo, src: t.src, tic: t.plume }); Son.jouer('touche'); if (t.forte) { arret = Math.max(arret, 0.06); Fx.secouer(12); } if (t.renvoye || t.fleche && !t.perce) t.reste = 0; } if (t.lame || t.fleche) for (const d of decor) if (d.k === 'champi' && d.t < 0 && d.vie > 0 && dist(t, d) < t.r + d.r) amorcer(d); }
    else { if (Math.random() < 0.5) Fx.braises(t.x, t.y - t.z, 6, 1, '255,90,150'); if (dist(t, heros) < t.r + 24 && heros.z < 60 && toucherHeros(t.degats, t, t.qui, 400)) t.reste = 0; }
    if (!t.lame && !t.perce) for (const d of decor) if (d.k === 'menhir' && d.vie > 0 && dist(d, t) < d.r + 10) { t.reste = 0; Fx.etincelles(t.x, t.y, t.z, 8, '255,150,190'); }
    const p = { x: t.x, y: t.y, r: 0 }; if (garder(p)) t.reste = Math.min(t.reste, 0.1);
  }
  tirs = tirs.filter(t => t.reste > 0);
  for (const c of haches) { c.t += dt; const h = heros; if (!c.retour) { c.x += Math.cos(c.q) * HACHE.v * dt; c.y += Math.sin(c.q) / PERSPECTIVE * HACHE.v * dt; c.fait += HACHE.v * dt; if (c.fait > HACHE.portee || garder({ x: c.x, y: c.y, r: 0 })) { c.retour = true; c.vus.clear(); if (a('seisme')) { const R = 150; Fx.onde(c.x, c.y, R, '110,200,255', 0.4, 28); Son.jouer('gros'); for (const m of [...monstres]) if (m.apparition <= 0 && dist(m, c) < R + m.r) blesser(m, 25, versSol(c, m), { etourdit: 1.4 }); } } } else { const q = versSol(c, h), v = HACHE.v * 1.15; c.x += Math.cos(q) * v * dt; c.y += Math.sin(q) / PERSPECTIVE * v * dt; if (dist(c, h) < 60) c.fini = true; }
    for (const m of [...monstres]) if (!m.mort && m.apparition <= 0 && m.z < 90 && !c.vus.has(m) && dist(c, m) < HACHE.r + m.r) { c.vus.add(m); blesser(m, HACHE.p, c.retour ? versSol(m, h) : c.q, { recul: c.retour ? 420 : 260, src: 'special', combo: true, gros: !c.retour }); Son.jouer('touche'); arret = Math.max(arret, 0.03); }
    for (const d of decor) if (d.k === 'champi' && d.t < 0 && d.vie > 0 && dist(c, d) < HACHE.r + d.r) amorcer(d); if (Math.random() < 0.6) Fx.etincelles(c.x, c.y, 60, 1, '140,220,255', 200); }
  haches = haches.filter(c => !c.fini);
  for (const f of feux) { f.t += dt; if (Math.random() < 0.35) Fx.braises(f.x, f.y, f.r * 0.6, 1, Math.random() < 0.5 ? '70,150,255' : '180,235,255'); for (const m of monstres) if (m.apparition <= 0 && m.z < 90 && !(m.brule > temps) && dist(f, m) < f.r + m.r * 0.5) { m.brule = temps + 0.3; blesser(m, 9, 0, { brulure: true }); } } feux = feux.filter(f => f.t < f.d);
  for (const d of decor) { d.choc = Math.max(0, d.choc - dt); if (d.k === 'champi' && d.t >= 0 && d.vie > 0) { d.t += dt; if (d.t > 0.55) exploserChampi(d); } } decor = decor.filter(d => d.vie > 0);
  for (const n of amis) { n.t += dt; if (n.t > 0.35) { n.x += n.d * 300 * dt; } } amis = amis.filter(n => n.t < 2.4);
}

// ================= Boucle =================
function avancer(dt) { // un pas de jeu
  temps += dt; if (banniere && (banniere.v += dt) > banniere.d) banniere = null;
  if (passage) { passage.t += dt; if (!passage.fait && passage.t > 0.38) { passage.fait = true; if (passage.vers) passage.vers(); else entrer(salle + 1); } if (passage.t > 0.8) passage = null; if (passage && !passage.fait) { Fx.avancer(dt); return; } }
  if (arret > 0) { arret -= dt; Fx.avancer(dt * 0.25); return; }
  if (ralenti > 0) { ralenti -= dt; dt *= 0.32; } if (lent > 0) lent -= dt; const dtM = lent > 0 ? dt * 0.28 : dt;
  if (phase === 'combat') chrono += dt; if ((tCompteur -= dt) <= 0) compteur = 0;
  if (phase === 'camp' && avantCamp()) return;
  majHeros(dt); majGlands(dt); if (etat !== 'jeu') return; majMonstres(dtM); majZones(dtM); majTirs(dt, dtM); majSalle(dt); Fx.avancer(dt);
  // Caméra : elle suit le héros et se décale un peu vers les monstres
  let cx = heros.x, cy = heros.y - (phase === 'camp' ? 130 : monstres.some(m => m.c.boss) ? 110 : 60); const L = monstres.filter(m => dist(m, heros) < 800); if (L.length) { const p = L.some(m => m.c.boss) ? 0.5 : 0.25; cx += (L.reduce((s, m) => s + m.x, 0) / L.length - heros.x) * p; cy += (L.reduce((s, m) => s + m.y, 0) / L.length - heros.y) * p; } const mx = vueL * 0.3, my = vueH * (monstres.some(m => m.c.boss) ? 0.37 : 0.28); cx = borne(cx, heros.x - mx, heros.x + mx); cy = borne(cy, heros.y - my, heros.y + my);
  cx = vueL >= MONDE.l ? MONDE.cx : borne(cx, vueL / 2, MONDE.l - vueL / 2); cy = vueH >= MONDE.h ? MONDE.h / 2 : borne(cy, vueH / 2, MONDE.h - vueH / 2); const k = 1 - Math.exp(-6 * dt); cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k;
}
let dernier = 0, reste = 0, manuel = false, qualite = 1, lents = 0;
function boucle(t) {
  requestAnimationFrame(boucle); if (manuel) return; const dt = Math.min(0.06, (t - dernier) / 1000 || 0); dernier = t; lireManette();
  if (etat === 'jeu') { reste += dt; let n = 0; while (reste >= 1 / 120 && n++ < 8 && etat === 'jeu') { avancer(1 / 120); reste -= 1 / 120; } if (n >= 8) reste = 0; lents = dt > 0.026 ? lents + 1 : Math.max(0, lents - 0.3); if (lents > 50 && qualite > 0.55) { qualite *= 0.82; lents = 0; tailler(); } } // l'image devient moins fine si l'appareil peine
  else if (etat === 'titre' || etat === 'fin' || etat === 'dialogue') temps += dt; if (etat === 'dialogue') Fx.avancer(dt); if (etat !== 'pause' && etat !== 'choix' || t % 200 < 20) dessiner(); boutons();
}
function boutons() { if (!tactile || !heros) return; const mot = phase === 'camp' && proche ? proche.mot : 'Rapide', bA = $('doigts').firstElementChild; if (bA.textContent !== mot) bA.textContent = mot; const v = { special: heros.charges > 0 ? 0 : 1 - heros.special / (recharge()), roulade: heros.cdRoule / (ROULADE.duree + ROULADE.recharge), forte: heros.charge ? 1 - Math.min(1, heros.charge.t / ARME.forte.max) : 0, ultime: 1 - heros.jauge / 100 }; for (const b of $('doigts').children) if (b.dataset.a in v) { const n = Math.round(v[b.dataset.a] * 100) + '%'; if (b.n !== n) b.style.setProperty('--v', b.n = n); } }

// ================= Dessin =================
function tailler() { const r = Math.min(devicePixelRatio || 1, 2, 2200 / innerWidth) * qualite; toile.width = Math.round(innerWidth * r); toile.height = Math.round(innerHeight * r); const q = innerWidth / innerHeight; vueH = q >= 1 ? borne(1500 / q, tactile ? 640 : 800, 1000) : 1180; vueL = vueH * q; if (vueL < 660) { vueL = 660; vueH = vueL / q; } if (vueH > MONDE.h) { vueH = MONDE.h; vueL = vueH * q; } ech = toile.width / vueL; }
addEventListener('resize', tailler);
function ombre(x, y, r, o = 0.34) { if (r <= 0) return; g.globalAlpha = o; g.fillStyle = '#16240a'; g.beginPath(); g.ellipse(x, y, r, r * 0.38, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
function sprite(n, x, y, h, ax, miroir, rot = 0, sx = 1, sy = 1, b = 0) { const im = img[n], w = h * im.width / im.height; g.save(); g.translate(x, y); if (miroir) g.scale(-1, 1); g.rotate(rot); g.scale(sx, sy); g.drawImage(im, -ax * w, -h, w, h); if (b > 0) { g.globalAlpha *= b; g.drawImage(blancDe(n), -ax * w, -h, w, h); } g.restore(); }
function dessinerHeros() {
  const h = heros; let p = h.pose; if (Math.sin(h.angle) < -0.45 && DOS[p]) p = DOS[p]; const im = img[p], e = HEROS.echelle * taille(), H2 = im.height * e, w = im.width * e; ombre(h.x, h.y, 50 * taille() * (1 - Math.min(0.5, h.z / 500)));
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = h.jauge >= 100 || h.ultime > 0 ? '#ffd23f' : '#fff6c0'; g.globalAlpha = h.jauge >= 100 || h.ultime > 0 ? 0.95 : 0.45; g.lineWidth = 4; g.beginPath(); g.ellipse(h.x, h.y, 52 * taille(), 22 * taille(), 0, 0, TAU); g.stroke();
  if (h.ultime > 0) Fx.lueur(g, h.x, h.y - 70, 190 * taille(), PERSO.ultime.c, 0.55); if (h.charge) { const k = Math.min(1, h.charge.t / ARME.forte.max), c = couleurDe('forte') || ARME.c; Fx.lueur(g, h.x, h.y - 70, 90 + 90 * k, c, 0.3 + 0.5 * k); g.globalAlpha = 1; g.strokeStyle = k >= 1 ? '#fff' : `rgb(${c})`; g.lineWidth = 9; g.beginPath(); g.ellipse(h.x, h.y, 76, 76 / PERSPECTIVE, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); } if (h.contre > 0) Fx.lueur(g, h.x, h.y - 70, 170, '120,210,255', 0.7); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  let rot = 0, sx = 1, sy = 1, dir = h.dir, y = h.y - h.z;
  const A = POSES[p]; if (h.roule > 0 && p !== 'h_roll') { rot = p === 'r2' ? 0.22 : 0.1; for (let i = 3; i > 0; i--) { g.globalAlpha = 0.17; sprite(p, h.x - Math.cos(h.dr) * i * 40, y + A[1] * e - Math.sin(h.dr) * i * 27, H2, A[0] / im.width, dir < 0, rot, 1, 1, 0.5); } g.globalAlpha = 1; }
  if (p === 'h_roll') { const c = 52, k = (1 - h.roule / ROULADE.duree) * TAU; for (let i = 3; i >= 0; i--) { g.save(); g.globalAlpha = i ? 0.15 : 1; g.translate(h.x - Math.cos(h.dr) * i * 36, y - c - Math.sin(h.dr) * i * 25); g.scale(dir, 1); g.rotate(k - i * 0.5); g.drawImage(im, -w / 2, -H2 / 2, w, H2); g.restore(); } return; }
  if (p === 'h_idle' || p === 'd_idle') { sy = 1 + Math.sin(temps * 3.2) * 0.013; } if (/^[rd]\d/.test(p)) { y -= Math.sin((h.marche % 3) / 3 * Math.PI) * 9; rot = 0.05; } if (p === 'a_tour' && (h.sensTour || 1) < 0) dir = -dir; if (h.coup) { const c = h.coup; if (c.t < c.frappe) { sx = 0.95; sy = 1.05; } else { const k = Math.max(0, 1 - (c.t - c.frappe) / 0.14); sx = 1 + 0.12 * k; sy = 1 - 0.08 * k; } } if (h.pose === 'a_sol') { sy = 0.94; } if (h.mal > 0.12) rot = -0.2; if (h.mort) { rot = -1.4; y -= 14; }
  if (h.invul > 0 && !h.mort && h.mal <= 0 && !h.saut && !h.cri) g.globalAlpha = 0.65 + 0.35 * Math.sin(temps * 40); if (h.charge) { rot -= 0.05; sx = 0.97; if (h.charge.plein) g.translate(Math.sin(temps * 70) * 2, 0); } sprite(p, h.x, y + A[1] * e, H2, A[0] / im.width, dir < 0, rot, sx, sy, h.mal > 0.2 ? 0.8 : 0); g.globalAlpha = 1;
}
function dessinerMonstre(m) {
  const c = m.c; if (m.apparition > 0) { const k = 1 - m.apparition / m.apMax; g.globalCompositeOperation = 'lighter'; Fx.lueur(g, m.x, m.y, 120, '255,170,90', k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = k * 0.6; sprite(c.img, m.x, m.y, c.h * (0.3 + 0.7 * k), 0.5, m.dir > 0 !== !!c.versDroite, 0, 1, 1, 1); g.globalAlpha = 1; return; }
  const actif = m.arme > 0 || m.charge || m.elan > 0 || m.pique, n = actif ? c.img + '2' : c.img, H2 = c.h * img[n].height / img[c.img].height, k = m.arme > 0 ? 1 - m.arme / m.armeMax : 0; let x = m.x, y = m.y - m.z, sx = 1, sy = 1, rot = 0; ombre(m.x, m.y, m.r * 1.15 * (1 - Math.min(0.5, m.z / 600)));
  if (c.vole) y -= Math.sin(m.phase * 5) * 8; else if (!actif && m.sonne <= 0) { const v = c.v / 17; rot = Math.sin(m.phase * v) * (c.lourd ? 0.03 : 0.07); y -= Math.abs(Math.sin(m.phase * v)) * (c.lourd ? 5 : 9); } if (m.t === 'gargouille' && m.pique) sx = 1 + Math.sin(temps * 26) * 0.07;
  if (k) { const q = k < 0.7 ? k / 0.7 : 1; sx *= 1 + q * 0.1; sy *= 1 - q * 0.12; x += Math.sin(temps * 75) * 2.6 * k; } if (m.elan > 0) { const q = m.elan / 0.3; sy *= 1 + q * 0.14; sx *= 1 - q * 0.07; } if (m.choc > 0) x += Math.sin(temps * 95) * 40 * m.choc; if (m.sonne > 0) rot = Math.sin(temps * 9) * 0.1; if (m.charge) rot = 0.12 * m.dir;
  if (m.gele > 0) { rot = 0; x = m.x; } if (m.el || m.ombre > 0) dessinerElements(m, x, y, H2);
  if (m.colere > 0) { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, x, y - H2 * 0.5, H2 * 0.75, '255,50,30', 0.6); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (k > 0.45) { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, x, y - H2 * 0.5, H2 * 0.8, '255,70,40', (k - 0.45) * 0.9); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  sprite(n, x, y, H2, 0.5, m.dir > 0 !== !!c.versDroite, rot, sx, sy, m.flash > 0 ? (c.lourd ? 0.28 : 0.6) : k > 0.82 ? 0.45 : 0);
  if (m.gele > 0) { g.globalAlpha = 0.45; g.fillStyle = '#9fe4ff'; g.strokeStyle = '#f2fdff'; g.lineWidth = 5; const w = m.r * 1.35, t = H2 * 1.02; g.beginPath(); g.moveTo(x - w, y + 8); g.lineTo(x - w * 1.08, y - t * 0.55); g.lineTo(x - w * 0.45, y - t); g.lineTo(x + w * 0.5, y - t * 0.96); g.lineTo(x + w * 1.1, y - t * 0.5); g.lineTo(x + w * 0.96, y + 8); g.closePath(); g.fill(); g.globalAlpha = 0.95; g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(x - w * 0.7, y - t * 0.3); g.lineTo(x - w * 0.35, y - t * 0.75); g.moveTo(x - w * 0.35, y - t * 0.25); g.lineTo(x - w * 0.15, y - t * 0.5); g.stroke(); g.globalAlpha = 1; }
  if (garde(m)) { const q = m.regard ?? 0, X = m.x + Math.cos(q) * 58, Y = m.y + Math.sin(q) * 40 - 70; g.globalCompositeOperation = 'lighter'; Fx.lueur(g, X, Y, 95, '120,190,255', 0.5); g.globalAlpha = 0.9; g.strokeStyle = '#bfe4ff'; g.lineWidth = 6; g.beginPath(); g.ellipse(m.x, m.y - 40, 82, 56, 0, Math.atan2(Math.sin(q) * 0.7, Math.cos(q)) - 0.95, Math.atan2(Math.sin(q) * 0.7, Math.cos(q)) + 0.95); g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (m.sonne > 0.25) for (let i = 0; i < 3; i++) { const q = temps * 5 + i * TAU / 3; Fx.lueur(g, m.x + Math.cos(q) * 34, m.y - m.z - c.h - 14 + Math.sin(q) * 11, 15, '255,225,90', 1); g.globalAlpha = 1; }
  if (!c.boss && (m.vie < m.vieMax || c.lourd)) { const w = Math.max(70, m.r * 2), X = m.x - w / 2, Y = m.y - m.z - H2 - 20; g.fillStyle = 'rgba(30,18,8,.8)'; g.fillRect(X - 3, Y - 3, w + 6, 15); g.fillStyle = '#ff5a3c'; g.fillRect(X, Y, w * Math.max(0, m.vie / m.vieMax), 9); }
  if (m.arme > 0 && !c.boss) { g.font = '42px "Lilita One", sans-serif'; g.textAlign = 'center'; g.lineWidth = 9; g.strokeStyle = '#5a1206'; g.strokeText('!', m.x, m.y - H2 - 34); g.fillStyle = '#ffde3a'; g.fillText('!', m.x, m.y - H2 - 34); }
}
function dessinerZones() {
  for (const f of feux) { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, f.x, f.y, f.r * 1.3, '40,120,255', 0.75 * Math.min(1, (f.d - f.t) * 2)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  for (const d of decor) if (d.k === 'champi' && d.t >= 0) { g.globalAlpha = 0.3; g.fillStyle = '#ffb347'; g.beginPath(); g.ellipse(d.x, d.y, 235, 235 / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  for (const z of zones) {
    if (z.attend > 0) continue;
    if (z.k === 'anneau') { g.globalCompositeOperation = 'lighter'; for (const [l, o] of [[54, 0.22], [24, 0.6], [7, 1]]) { g.globalAlpha = o * borne((z.max - z.r) / 200, 0, 1); g.strokeStyle = '#ff4a2d'; g.lineWidth = l; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r / PERSPECTIVE, 0, 0, TAU); g.stroke(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; continue; }
    const k = borne(z.t / z.d, 0, 1), forme = u => { g.beginPath(); if (z.k === 'rect') g.rect(0, -z.large / 2, z.long * u, z.large); else if (z.k === 'cone') { g.moveTo(0, 0); g.arc(0, 0, z.r * u, -z.ouv / 2, z.ouv / 2); g.closePath(); } else g.arc(0, 0, z.r * u, 0, TAU); };
    g.save(); g.translate(z.x, z.y); g.scale(1, 1 / PERSPECTIVE); g.rotate(z.angle || 0); const fin = z.suitTir; g.globalAlpha = fin ? 0.16 : 0.26; g.fillStyle = '#ff2222'; forme(1); g.fill(); g.globalAlpha = fin ? 0.3 : 0.5; forme(k); g.fill(); if (!fin) { g.globalAlpha = 0.95; g.strokeStyle = k > 0.8 ? '#fff' : '#ff5a4a'; g.lineWidth = 5; forme(1); g.stroke(); } g.restore(); g.globalAlpha = 1;
  }
}
function dessinerPorte(p) {
  if (p.t < 0) return; const k = Math.min(1, p.t / 0.4), T = p.type === 'gardien' ? { nom: 'Gardien', c: '255,90,60', image: 'f_ogre' } : TOUCHES[p.type], h = 190 * (0.4 + 0.6 * k); ombre(p.x, p.y, 80); g.globalCompositeOperation = 'lighter'; Fx.lueur(g, p.x, p.y - 95, 190 + 14 * Math.sin(temps * 4), T.c, 0.75 * k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; sprite('o_portail', p.x, p.y + 14, h, 0.5, false);
  const im = img[T.image], s = (T.element ? 104 : 78) / Math.max(im.width, im.height) * k * (1 + 0.05 * Math.sin(temps * 5)); g.drawImage(im, p.x - im.width * s / 2, p.y - 94 - im.height * s / 2, im.width * s, im.height * s); texte(T.nom, p.x, p.y - 212, 36, `rgb(${T.c})`);
}
function texte(t, x, y, r, c = '#fff', al2 = 'center') { g.font = `${r}px "Lilita One", sans-serif`; g.textAlign = al2; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = r * 0.24; g.strokeStyle = 'rgba(48,26,8,.92)'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
function dessiner() {
  if (!img.b1) return; const L = toile.width, B = toile.height, s = doux ? { x: 0, y: 0, zoom: 0 } : Fx.camera(), Z = ech * (1 + s.zoom), cx = cam.x + s.x, cy = cam.y + s.y; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#4c9a34'; g.fillRect(0, 0, L, B); g.setTransform(Z, 0, 0, Z, L / 2 - cx * Z, B / 2 - cy * Z);
  g.save(); if (phase !== 'camp' && salle % 2) { g.translate(MONDE.l, 0); g.scale(-1, 1); } g.drawImage(img.b1, 0, 0, MONDE.l, MONDE.h); g.restore();
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.75; g.fillStyle = `rgb(${etat === 'titre' || phase === 'camp' ? LUMIERE_CAMP : SALLES[salle].lumiere})`; g.fillRect(cx - vueL, cy - vueH, vueL * 2, vueH * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (etat === 'titre' && L > B * 1.35 && img.a_cri && img.f_ogre2) { sprite('a_cri', cx - vueL * 0.355, cy + vueH * 0.4, vueH * 0.62, 0.45, false, 0, 1, 1 + Math.sin(temps * 2) * 0.01); sprite('f_ogre2', cx + vueL * 0.36, cy + vueH * 0.42, vueH * 0.78, 0.5, false, 0, 1, 1 + Math.sin(temps * 1.6) * 0.01); }
  if (!heros) return; if (phase === 'camp') solCamp(); Fx.sol(g); dessinerZones();
  const F = [...decor.map(d => [d.y, () => { if (d.k === 'camp') return d.nom === LIEUX.portail.nom ? dessinerPortailCamp() : dessinerCamp(d); ombre(d.x, d.y, d.r * 1.3); const t = d.t >= 0 ? d.t / 0.55 : 0, cache = heros.y < d.y && d.y - heros.y < d.h && Math.abs(d.x - heros.x) < 60; g.globalAlpha = cache ? 0.6 : 1; sprite(d.k === 'menhir' ? 'p_menhir' : 'p_champignon', d.x + Math.sin(temps * 80) * (d.choc * 22 + t * 4), d.y + 8, d.h, 0.5, false, 0, 1 + t * 0.35, 1 + t * 0.25, t ? 0.5 + 0.5 * Math.sin(temps * 40) : d.choc > 0.2 ? 0.5 : 0); g.globalAlpha = 1; }]), ...monstres.map(m => [m.y, () => dessinerMonstre(m)]), ...portes.map(p => [p.y, () => dessinerPorte(p)]), [heros.y, dessinerHeros],
    ...amis.map(n => [n.y, () => { const f = borne(n.t / 0.2, 0, 1), y = n.t > 0.35 ? Math.abs(Math.sin(n.t * 9)) * 22 : 60 * Math.sin(n.t / 0.35 * Math.PI); ombre(n.x, n.y, 24, 0.3); g.globalAlpha = borne((2.4 - n.t) * 1.6, 0, 1); sprite(n.n, n.x, n.y - y, 68, 0.5, n.d < 0, 0, f, f); g.globalAlpha = 1; }])].sort((x, y) => x[0] - y[0]); for (const f of F) f[1]();
  dessinerPouvoirs(); for (const t of tirs) { if (t.fleche && !t.renvoye) dessinerFleche(t); else if (t.lame) { g.save(); g.translate(t.x, t.y - t.z); g.scale(1, 0.75); g.rotate(t.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, t.reste * 4); for (const [w, c] of [[24, 'rgba(90,220,160,.5)'], [9, '#eafff2']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(-34, 0, 62, -0.85, 0.85); g.stroke(); } g.restore(); } else { ombre(t.x, t.y, 16); g.globalCompositeOperation = 'lighter'; Fx.lueur(g, t.x, t.y - t.z, 62, t.ami ? '90,255,170' : '255,50,110', 0.95); Fx.lueur(g, t.x, t.y - t.z, 26, '255,240,220', 1); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  for (const c of haches) { ombre(c.x, c.y, 40); const im = img.arme_hache; g.save(); g.translate(c.x, c.y - 60); g.rotate(c.t * 24); g.drawImage(im, -58, -58 * im.height / im.width, 116, 116 * im.height / im.width); g.restore(); g.globalCompositeOperation = 'lighter'; Fx.lueur(g, c.x, c.y - 60, 110, '110,200,255', 0.6); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  for (const z of zones) if (z.tombe) { const k = z.t / z.d; if (k > 0.4) { const y = z.y - (1 - ((k - 0.4) / 0.6) ** 2) * 900; g.save(); g.translate(z.x, y - 40); g.rotate(temps * 4); g.fillStyle = '#8d8a80'; g.strokeStyle = '#3a332a'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, r = 46 + (i * 13) % 14; g.lineTo(Math.cos(q) * r, Math.sin(q) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); } }
  for (const q of glands) { ombre(q.x, q.y, 9); dessinerGland(q.x, q.y - q.z, 15); }
  Fx.dessus(g); if (phase === 'camp') dessusCamp(); Fx.chiffres(g);
  if (lent > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.2 * Math.min(1, lent * 3); g.fillStyle = '#3f8dff'; g.fillRect(0, 0, L, B); g.globalAlpha = 1; }
  g.setTransform(1, 0, 0, 1, 0, 0); const e = Fx.eclat(); if (e.a) { g.fillStyle = `rgba(${e.c},${e.a * (doux ? 0.3 : 0.6)})`; g.fillRect(0, 0, L, B); } if (etat !== 'titre' && etat !== 'fin') interfaceJeu(L, B, Z, cx, cy);
  if (passage) { const k = passage.t < 0.38 ? passage.t / 0.38 : 1 - (passage.t - 0.38) / 0.42; g.fillStyle = '#fff3c4'; g.globalAlpha = borne(k, 0, 1); g.fillRect(0, 0, L, B); g.globalAlpha = 1; }
}
function barre(x, y, w, h, k, k2, c) { g.fillStyle = 'rgba(34,20,8,.82)'; g.beginPath(); g.roundRect(x - h * 0.16, y - h * 0.16, w + h * 0.32, h * 1.32, h * 0.6); g.fill(); g.save(); g.beginPath(); g.roundRect(x, y, w, h, h * 0.5); g.clip(); g.fillStyle = '#fff0c8'; g.fillRect(x, y, w * borne(k2, 0, 1), h); g.fillStyle = c; g.fillRect(x, y, w * borne(k, 0, 1), h); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, y, w, h * 0.34); g.restore(); }
function interfaceJeu(L, B, Z, cx, cy) {
  const h = heros, u = Math.min(L / 900, B / 760, 2.2) * (L < B ? 1.35 : 1), M = 20 * u, haut = L < B ? 46 * u : 0; compteurGlands(L, B, u, M); if (phase === 'camp') return interfaceCamp(L, B, u, M); // en portrait, la vie passe en haut : les pouces cachent le bas
  const by = tactile ? M + haut : B - M - 58 * u, bw = Math.min(330 * u, L * 0.52);
  barre(M, by, bw, 28 * u, h.vie / HEROS.vie, h.vieVue / HEROS.vie, h.vie < HEROS.vie * 0.3 ? '#ff3b30' : '#58c93a'); texte(`${Math.ceil(Math.max(0, h.vie))}`, M + bw / 2, by + 15 * u, 21 * u); if (h.chance > 0) { Fx.lueur(g, M + bw + 26 * u, by + 14 * u, 20 * u, '255,230,120', 1); g.globalAlpha = 1; texte(String(h.chance), M + bw + 26 * u, by + 15 * u, 19 * u, '#fff3b0'); }
  const plein = h.jauge >= 100 && h.ultime <= 0; barre(M, by + 38 * u, bw * 0.8, 13 * u, h.jauge / 100, 0, plein && Math.sin(temps * 10) > 0 ? '#fff3a0' : '#ffb21f'); if (plein && !tactile) texte(auPad ? 'Ultime : R1' : 'Ultime : U', M + bw * 0.4, by + 45 * u, 17 * u, '#fff3a0');
  const cm = a('seisme') ? 2 : 1; for (let i = 0; i < cm; i++) { const x = M + bw * 0.8 + (22 + i * 24) * u, k = i < h.charges ? 1 : i === h.charges ? h.special / (recharge()) : 0; g.fillStyle = 'rgba(34,20,8,.82)'; g.beginPath(); g.arc(x, by + 45 * u, 11 * u, 0, TAU); g.fill(); g.fillStyle = k >= 1 ? '#6fd0ff' : '#3c7ea6'; g.beginPath(); g.moveTo(x, by + 45 * u); g.arc(x, by + 45 * u, 8.5 * u, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.fill(); }
  [...Object.entries(elem).map(([s, E]) => ({ im: img[ELEMENTS[E.e].image], c: TOUCHES[s].c, n: E.n })), ...Object.keys(bonus).map(b => ({ im: img[BONUS[b].image], c: TOUCHES[BONUS[b].touche].c }))].forEach((q, i) => { const im = q.im, s = 34 * u, x = M + i * (s + 8 * u), y = tactile ? by + 62 * u : by - s - 14 * u; g.fillStyle = `rgba(${q.c},.9)`; g.beginPath(); g.roundRect(x, y, s, s, 9 * u); g.fill(); const e = s * 0.84 / Math.max(im.width, im.height); g.drawImage(im, x + s / 2 - im.width * e / 2, y + s / 2 - im.height * e / 2, im.width * e, im.height * e); if (q.n > 1) texte(String(q.n), x + s * 0.84, y + s * 0.84, 17 * u); });
  for (let i = 0; i < SALLES.length; i++) { const x = L / 2 + (i - (SALLES.length - 1) / 2) * 26 * u, y = M + 8 * u; g.fillStyle = 'rgba(34,20,8,.75)'; g.beginPath(); g.arc(x, y, (SALLES[i].boss ? 11 : 9) * u, 0, TAU); g.fill(); g.fillStyle = i < salle ? '#8fe05a' : i === salle ? '#ffd23f' : 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x, y, (SALLES[i].boss ? 8 : 6) * u, 0, TAU); g.fill(); }
  const boss = monstres.find(m => m.c.boss && m.apparition <= 0); if (boss) { const bas = !tactile, w = Math.min(500 * u, L * 0.8), X = bas ? L * 0.66 : L / 2, y = bas ? B - M - 26 * u : L < B ? by + 118 * u : M + 54 * u; texte(boss.c.nom, X, y - 14 * u, 24 * u, '#ffd9a0'); barre(X - w / 2, y + 4 * u, w, 18 * u, boss.vie / boss.vieMax, 0, '#e8432c'); }
  if (compteur > 4) texte(`${compteur} coups`, L - M - 80 * u, B * 0.3, (26 + Math.min(14, compteur * 0.3)) * u, '#ffe27a');
  if (banniere) { const b = banniere, k = Math.min(1, b.v * 5, (b.d - b.v) * 4); g.globalAlpha = Math.max(0, k); const r = Math.min(54 * u, L / (b.t.length * 0.56)); const Y = B * (phase === 'portes' ? 0.72 : 0.25); texte(b.t, L / 2, Y, r); if (b.s) texte(b.s, L / 2, Y + r * 0.95, Math.min(24 * u, L / (b.s.length * 0.52)), '#ffe9a8'); g.globalAlpha = 1; }
  for (const m of monstres) { if (m.apparition > 0) continue; const X = (m.x - cx) * Z + L / 2, Y = (m.y - 60 - cy) * Z + B / 2; if (X > -10 && X < L + 10 && Y > -10 && Y < B + 10) continue; const x = borne(X, 34 * u, L - 34 * u), y = borne(Y, 90 * u, B - 60 * u), q = Math.atan2(Y - y, X - x); g.save(); g.translate(x, y); g.rotate(q); g.fillStyle = m.arme > 0 || m.pique || m.charge ? '#ff3a22' : '#ffb347'; g.strokeStyle = '#3a1a06'; g.lineWidth = 4 * u; g.beginPath(); g.moveTo(18 * u, 0); g.lineTo(-12 * u, -14 * u); g.lineTo(-12 * u, 14 * u); g.closePath(); g.stroke(); g.fill(); g.restore(); } // monstre hors de l'écran
  for (const p of portes) { if (p.t < 0) continue; const X = (p.x - cx) * Z + L / 2, Y = (p.y - 90 - cy) * Z + B / 2, T = TOUCHES[p.type] || { c: '255,90,60', nom: 'Gardien', image: 'f_ogre' }, m = 46 * u; if (X > m && X < L - m && Y > 0 && Y < B - m) continue; const x = borne(X, m, L - m), y = borne(Y, 100 * u, B - 130 * u), im = img[T.image], e = 44 * u / Math.max(im.width, im.height); g.fillStyle = 'rgba(34,20,8,.8)'; g.strokeStyle = `rgb(${T.c})`; g.lineWidth = 5 * u; g.beginPath(); g.arc(x, y, 32 * u + 3 * u * Math.sin(temps * 6), 0, TAU); g.fill(); g.stroke(); g.drawImage(im, x - im.width * e / 2, y - im.height * e / 2, im.width * e, im.height * e); texte(T.nom, borne(x, 60 * u, L - 60 * u), y + 50 * u, 20 * u); } // porte hors de l'écran
}

// ================= Départ =================
tailler(); if (!Son.musiqueActive()) $('musique').textContent = 'Musique : non'; requestAnimationFrame(boucle);
charger('b1').then(() => Promise.all([...LISTE.filter(n => n !== 'b1').map(charger), equiper(save.heros, save.arme)])).then(() => { if (document.fonts) document.fonts.load('30px "Lilita One"').catch(() => {}); $('jouer').disabled = false; $('jouer').textContent = 'Jouer'; $('jouer').focus({ preventScroll: true }); }).catch(e => { $('jouer').textContent = 'Un dessin manque, recharge la page'; console.error(e); });
