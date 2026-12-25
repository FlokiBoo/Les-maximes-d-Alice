'use strict';
// Le camp : on y revient après chaque partie. Sauvegarde, personnages, recettes, animaux libérés.
const IMAGES_CAMP = ['hb_idle', 'f_idle', 'heros/ours_hache_h_idle', 'heros/chat_arc_h_idle', 'p_chene', 'p_cerisier', 'p_fourneau', 'p_totem', 'o_brasero', 'o_caisses', 'p_tronc', 'p_mortier', 'p_moulin', 'p_marguerite'];
const LUMIERE_CAMP = '255,232,190', CLE_SAUVEGARDE = 'pattes-hades-1';
const NEUVE = () => ({ glands: 0, parties: 0, victoires: 0, meilleure: 0, liberes: 0, record: 0, ameliorations: {}, vus: {}, dernier: null, heros: 'ours', arme: 'hache' });
let save = NEUVE(), dernierCoup = null, parle = {}, proche = null, gens = [], bestioles = [], enCours = null, confirme = 0;
try { save = Object.assign(save, JSON.parse(localStorage.getItem(CLE_SAUVEGARDE)) || {}); } catch (e) { /* sauvegarde refusée ou abîmée : on repart d'un camp neuf */ }
function garderSauvegarde() { try { localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(save)); } catch (e) { /* navigation privée : la progression dure le temps de la page */ } }
const niveau = k => save.ameliorations[k] || 0;

// ================= Lieux du camp =================
const PORTAIL = { x: 1350, y: 372 };
const LIEUX = {
  portail: { x: PORTAIL.x, y: PORTAIL.y, r: 70, rayon: 175, nom: 'Le grand portail', mot: 'Partir', faire: () => choisirHeros(true) },
  fourneau: { x: 1935, y: 610, r: 72, rayon: 215, nom: 'Le fourneau', mot: 'Recettes', faire: () => recettes(), img: 'p_fourneau', h: 250 },
  carnet: { x: 800, y: 590, r: 74, rayon: 215, nom: 'Le grand chêne', mot: 'Carnet', faire: () => carnet(), img: 'p_chene', h: 430 },
  ratelier: { x: 1895, y: 990, r: 62, rayon: 200, nom: 'Le râtelier d\'armes', mot: 'Héros et arme', faire: () => choisirHeros(false), img: 'o_caisses', h: 130, armes: true },
};
const DECOR_CAMP = [
  { img: 'o_brasero', x: 1350, y: 770, r: 46, h: 150, feu: true }, { tente: '225,86,60', x: 1090, y: 470, r: 78, h: 190 }, { tente: '70,130,215', x: 1625, y: 455, r: 78, h: 190 }, { tente: '235,170,50', x: 640, y: 830, r: 78, h: 190 },
  { img: 'p_cerisier', x: 2090, y: 860, r: 40, h: 330 }, { img: 'p_tronc', x: 1160, y: 835, r: 48, h: 92 }, { img: 'p_tronc', x: 1545, y: 830, r: 48, h: 92, miroir: true },
  { img: 'p_totem', x: 1205, y: 385, r: 26, h: 175 }, { img: 'p_totem', x: 1495, y: 385, r: 26, h: 175 }, { img: 'p_mortier', x: 1660, y: 600, r: 32, h: 100 }, { img: 'p_moulin', x: 930, y: 1105, r: 14, h: 120 }, { img: 'p_moulin', x: 1980, y: 1090, r: 14, h: 120 },
  { img: 'p_marguerite', x: 700, y: 1010, r: 12, h: 90 }, { img: 'p_marguerite', x: 1230, y: 1160, r: 12, h: 80 }, { img: 'p_marguerite', x: 1560, y: 1150, r: 12, h: 90 },
];
function entrerCamp() {
  etat = 'jeu'; phase = 'camp'; salle = 0; HEROS.vie = vieMax(); bonus = {}; monstres = []; tirs = []; zones = []; feux = []; haches = []; portes = []; amis = []; glands = []; elem = {}; viderPouvoirs(); banniere = null; lent = ralenti = arret = 0; proche = null; parle = {}; Fx.vider();
  heros = nouveauHeros(); heros.y = 940; stats = { tues: 0, degats: 0, recus: {}, parfaites: 0 };
  placerGens();
  const n = Math.min(16, 2 + Math.floor(save.liberes / 10)); bestioles = Array.from({ length: n }, (_, i) => ({ n: ['n_lapin', 'n_herisson', 'n_renard', 'n_grenouille'][i % 4], x: al(700, 2000), y: al(560, 1120), bx: 0, by: 0, attend: al(0, 3), t: 0, d: 1 }));
  cam.x = heros.x; cam.y = heros.y - 130; $('ecran').hidden = true; $('dialogue').hidden = true; jeuVisible(true); Son.danger(false); Son.fond('titre');
  annoncer('Le camp', save.dernier ? save.dernier.gagne ? 'Tout le monde t\'acclame' : 'Tu es de retour, et tu gardes tout' : 'Approche-toi des personnages pour leur parler', 2.4);
}
function placerGens() { // le héros joué n'est pas au camp : c'est toi
  gens = Object.entries(GENS).filter(([k]) => k !== save.heros).map(([k, q]) => ({ k, ...q, r: 34 }));
  decor = [...DECOR_CAMP, ...Object.values(LIEUX), ...gens].map(d => ({ ...d, k: 'camp', qui: d.k, vie: 1, t: -1, choc: 0 }));
}
// Avant de partir : le héros, puis l'arme. Le dernier choix est déjà en surbrillance, deux appuis suffisent.
function choisirHeros(depart) {
  const K = Object.keys(PERSOS); montrerCartes('Choisis ton héros', K.map(k => ({ k, grand: true, image: portraitDe(k, 'hache'), petit: `${PERSOS[k].petit}, ${PERSOS[k].vie} de vie`, nom: PERSOS[k].nom, texte: PERSOS[k].texte, c: PERSOS[k].c })), q => choisirArme(q.k, depart), () => {}, Math.max(0, K.indexOf(clePerso)));
}
async function choisirArme(h, depart) {
  if (occupe) return; occupe = true; const K = Object.keys(ARMES); try { await Promise.all(K.map(w => img[portraitDe(h, w)] || charger(portraitDe(h, w)))); } catch (e) { occupe = false; return erreurReseau(); } occupe = false; if (etat !== 'choix') return;
  montrerCartes(`Quelle arme pour ${PERSOS[h].nom.replace(/^L/, 'l')} ?`, K.map(w => ({ w, grand: true, image: portraitDe(h, w), petit: ARMES[w].petit, nom: ARMES[w].nom, texte: ARMES[w].texte, c: ARMES[w].c })), async q => {
    if (occupe) return; occupe = true; try { if (h !== clePerso || q.w !== cleArme) await equiper(h, q.w); } catch (e) { return erreurReseau(); } finally { occupe = false; }
    garderSauvegarde(); const { x, y } = heros; heros = nouveauHeros(); heros.x = x; heros.y = y; placerGens(); cacherCartes(); Fx.colonne(x, y, 110, 520, PERSO.c, 0.7); Fx.onde(x, y, 220, ARME.c, 0.5, 28); if (depart) partirDuCamp(); else { Son.jouer('victoire'); annoncer(`${PERSO.nom} et ${ARME.nom.replace(/^L/, 'l')}`, 'Essaie tes attaques ici, puis pars par le grand portail', 2.6); }
  }, () => choisirHeros(depart), Math.max(0, K.indexOf(cleArme)));
}
function erreurReseau() { cacherCartes(); annoncer('Les dessins ne sont pas arrivés', 'Vérifie ta connexion, puis réessaie', 3); }
function partirDuCamp() { if (passage) return; Son.jouer('lancer'); passage = { t: 0, fait: false, vers: partie }; }
function noterFin(gagne) {
  save.dernier = { gagne, salle: salle + 1, tueur: gagne ? null : dernierCoup }; if (gagne) { save.victoires++; if (!save.record || chrono < save.record) save.record = Math.round(chrono); }
  if (gagne) save.meilleure = 6; for (const q of glands) prendreGland(q); glands = []; garderSauvegarde();
}

// ================= Glands d'étoile =================
function semerGlands(x, y, n) { while (n > 0) { const v = n >= 10 ? 5 : 1, q = al(0, TAU); n -= v; glands.push({ x, y, z: 60, v, vx: Math.cos(q) * al(60, 260), vy: Math.sin(q) * al(40, 180), vz: al(200, 420), t: 0 }); } }
function prendreGland(q) { save.glands += q.v; gagnes += q.v; }
function majGlands(dt) {
  if (!glands.length) return; for (const q of glands) { q.t += dt; if (q.t < 0.55) { q.x += q.vx * dt; q.y += q.vy * dt; q.z = Math.max(0, q.z + q.vz * dt); q.vz -= 1300 * dt; garder(q); } else { const D = H(heros.x - q.x, heros.y - q.y) || 1, v = 500 + (q.t - 0.55) * 1800; q.x += (heros.x - q.x) / D * v * dt; q.y += (heros.y - q.y) / D * v * dt; q.z += (50 - q.z) * dt * 8; if (D < 40) { q.pris = true; prendreGland(q); Son.jouer('gland'); } } }
  glands = glands.filter(q => !q.pris);
}

// ================= Vie du camp =================
const nouvelle = k => !parle[k] && (UNE_FOIS[k] || []).find(r => !save.vus[r.id] && r.si(save));
function avantCamp() { // vrai si le jeu s'arrête pour un dialogue ou un menu
  let m = 1e9; proche = null; if (passage) return false; for (const c of [...gens.map(q => ({ ...q, rayon: 165, mot: 'Parler', faire: () => parler(q.k) })), ...Object.values(LIEUX)]) { const D = dist(c, heros); if (D < c.rayon && D - c.rayon < m) { m = D - c.rayon; proche = c; } }
  if (!proche || !veut('attaque')) { if (proche) tenus.cattaque = tenus.sattaque = tenus.mattaque = tenus.dattaque = false; return false; }
  oublier(); banniere = null; proche.faire(); return etat !== 'jeu';
}
function majCamp(dt) {
  heros.jauge = 0; for (const b of bestioles) { b.t += dt; if (b.attend > 0) { b.attend -= dt; if (b.attend <= 0) { b.bx = borne(b.x + al(-190, 190), 620, 2080); b.by = borne(b.y + al(-120, 120), 540, 1130); } continue; } const D = H(b.bx - b.x, b.by - b.y), peur = H(heros.x - b.x, heros.y - b.y) < 70; b.d = b.bx < b.x ? -1 : 1; b.x += (b.bx - b.x) / (D || 1) * (peur ? 260 : 95) * dt; b.y += (b.by - b.y) / (D || 1) * (peur ? 260 : 95) * dt; if (D < 12) b.attend = al(0.6, 4); }
  if (Math.random() < 0.35) Fx.braises(1350, 640, 22, 1, '255,170,70');
}
function parler(k) {
  const G = GENS[k], r = nouvelle(k); let t; if (r) { save.vus[r.id] = 1; t = r.t; garderSauvegarde(); }
  else if (!parle[k]) { const T = save.dernier && !save.dernier.gagne && (TUEURS[save.dernier.tueur] || []).find(q => q[0] === k), L = (SOUVENT[k] || []).filter(q => q[0](save)); t = [T && Math.random() < 0.75 ? T[1] : auHasard(L)[1]]; }
  parle[k] = (parle[k] || 0) + 1; const suite = { hibou: carnet, grenouille: recettes }[k]; if (!t) { if (suite) return suite(); t = [auHasard((SOUVENT[k] || []).filter(q => q[0](save)))[1]]; }
  dialogue(G, t, k === 'grenouille' ? recettes : null);
}
function dialogue(G, t, apres) { oublier(); jeuVisible(false); etat = 'dialogue'; enCours = { t, i: 0, apres, depuis: performance.now() }; $('dPortrait').src = img[G.img].src; $('dNom').textContent = G.nom; $('dialogue').hidden = false; direBulle(); Son.jouer('gland'); }
function direBulle() { $('dTexte').textContent = enCours.t[enCours.i]; $('dSuite').textContent = tactile ? 'Touche pour continuer' : auPad ? '✕ pour continuer' : 'J ou Entrée pour continuer'; }
function suiteDialogue() {
  if (etat !== 'dialogue' || performance.now() - enCours.depuis < 200) return; enCours.depuis = performance.now(); if (++enCours.i < enCours.t.length) { Son.jouer('gland'); return direBulle(); }
  const f = enCours.apres; $('dialogue').hidden = true; etat = 'jeu'; oublier(); jeuVisible(true); if (f) f();
}
function carnet() { const s = save, m = s.record ? `${Math.floor(s.record / 60)} min ${String(s.record % 60).padStart(2, '0')}` : null; dialogue(GENS.hibou.nom && save.heros !== 'hibou' ? { ...GENS.hibou, nom: 'Le carnet du Hibou' } : { nom: 'Le carnet', img: 'p_chene' }, [`Parties : ${s.parties}. Victoires sur l'Ogre : ${s.victoires}. Animaux libérés : ${s.liberes}. ${m ? `Combat le plus rapide : ${m}.` : s.meilleure ? `Salle la plus lointaine gagnée : ${s.meilleure} sur 6.` : 'Le reste de la page est encore vide.'}`]); }
function recettes(garde = 0) {
  const L = Object.entries(RECETTES).map(([k, R]) => { const n = niveau(k), fini = n >= R.prix.length, p = R.prix[n]; return { k, p, fini, image: R.image, nom: R.nom + (R.prix.length > 1 ? ` ${Math.min(n + 1, R.prix.length)}` : ''), c: R.c, petit: fini ? 'Appris' : `${p} glands`, texte: R.texte(fini ? n - 1 : n), ferme: fini || p > save.glands }; });
  montrerCartes(`Recettes. Tu as ${save.glands} gland${save.glands > 1 ? 's' : ''}`, L, (c, i) => { if (c.ferme) { Son.jouer('mal'); return; } save.glands -= c.p; save.ameliorations[c.k] = niveau(c.k) + 1; HEROS.vie = vieMax(); heros.vie = HEROS.vie; heros.chance = 1 + niveau('chance'); garderSauvegarde(); Son.jouer('victoire'); recettes(i); }, () => Fx.onde(heros.x, heros.y, 160, '255,220,120', 0.4, 18), garde);
}
// Bouton de la pause : quitter la partie, ou tout effacer au camp (deux appuis)
function preparerAutre() { confirme = 0; $('autre').hidden = false; $('autre').textContent = phase === 'camp' ? 'Recommencer à zéro' : 'Abandonner et rentrer au camp'; }
function autre() {
  if (etat !== 'pause' || $('autre').hidden) return; if (phase === 'camp') { if (!confirme++) { $('autre').textContent = 'Sûr ? Tout sera effacé'; return; } save = NEUVE(); garderSauvegarde(); return entrerCamp(); }
  dernierCoup = null; noterFin(false); entrerCamp();
}

// ================= Dessin du camp =================
function tenteDessin(d) { const c = d.tente, w = 210, h = d.h; g.save(); g.translate(d.x, d.y + 10); g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#2a1408'; g.fillStyle = `rgb(${c})`; g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(-w * 0.2, -h * 0.55, 0, -h); g.quadraticCurveTo(w * 0.2, -h * 0.55, w / 2, 0); g.quadraticCurveTo(0, 26, -w / 2, 0); g.closePath(); g.stroke(); g.fill(); g.save(); g.clip(); g.fillStyle = '#fff1cf'; for (const k of [-0.62, 0.3]) { g.beginPath(); g.moveTo(0, -h); g.lineTo(w * k, 30); g.lineTo(w * (k + 0.3), 30); g.closePath(); g.fill(); } g.fillStyle = 'rgba(40,14,30,.22)'; g.beginPath(); g.moveTo(0, -h); g.lineTo(w * 0.7, 40); g.lineTo(w * 0.24, 40); g.closePath(); g.fill(); g.restore(); g.fillStyle = '#3a1a10'; g.beginPath(); g.moveTo(0, -h * 0.6); g.quadraticCurveTo(-36, -30, -40, 9); g.quadraticCurveTo(0, 18, 40, 9); g.quadraticCurveTo(36, -30, 0, -h * 0.6); g.stroke(); g.fill(); g.fillStyle = '#ffc83d'; g.beginPath(); g.arc(0, -h, 13, 0, TAU); g.lineWidth = 6; g.stroke(); g.fill(); g.restore(); }
function solCamp() { // la lueur du feu sur l'herbe
  g.globalCompositeOperation = 'lighter'; Fx.lueur(g, 1350, 740, 380 + 14 * Math.sin(temps * 7), '255,150,50', 0.3); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function dessinerCamp(d) {
  if (d.tente) { ombre(d.x, d.y, 120); return tenteDessin(d); } const h = heros, cache = h.y < d.y && d.y - h.y < d.h * 0.8 && Math.abs(d.x - h.x) < d.h * 0.45 && d.h > 200; ombre(d.x, d.y, d.r * 1.35); g.globalAlpha = cache ? 0.55 : 1;
  const gens1 = d.qui && GENS[d.qui], sy = gens1 ? 1 + Math.sin(temps * 2.6 + d.x) * 0.014 : 1; const versG = gens1 ? h.x < d.x : d.miroir; sprite(d.img, d.x, d.y + 8, d.h, 0.5, versG, 0, 1, sy); g.globalAlpha = 1;
  if (d.armes) [['arme_hache', -52, 96, -0.2], ['arme_eventail', 44, 74, 0.1], ['arme_arc', 2, 116, 0.35]].forEach(([n, x, h2, q], i) => sprite(n, d.x + x, d.y - (i === 2 ? 92 : 44), h2, 0.5, false, q));
  if (d.feu) { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, d.x, d.y - 110, 120 + 12 * Math.sin(temps * 11), '255,150,40', 0.7); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
}
function dessusCamp() {
  for (const b of bestioles) { const saut = b.attend > 0 ? 0 : Math.abs(Math.sin(b.t * 9)) * 14; ombre(b.x, b.y, 20, 0.28); sprite(b.n, b.x, b.y - saut, 58, 0.5, b.d < 0, 0, 1, b.attend > 0 ? 1 + Math.sin(b.t * 3) * 0.03 : 1); }
  for (const q of gens) if (nouvelle(q.k)) { const y = q.y - q.h - 34 + Math.sin(temps * 4) * 6; g.fillStyle = '#ffc83d'; g.strokeStyle = '#3a1a06'; g.lineWidth = 6; g.beginPath(); g.arc(q.x, y, 23, 0, TAU); g.stroke(); g.fill(); texte('!', q.x, y + 2, 32); }
  if (proche && etat === 'jeu') { const y = Math.min(proche.y - (proche.h || 230) - 24, proche.y - 120), t = tactile ? '' : auPad ? '□ ' : 'J  '; texte(proche.nom, proche.x, Math.max(cam.y - vueH / 2 + 70, y - (nouvelle(proche.k) ? 46 : 0)), 34, '#fff3b0'); texte(t + proche.mot, heros.x, heros.y - 215, 36, '#8dff7a'); }
}
function dessinerPortailCamp() { const p = PORTAIL; ombre(p.x, p.y, 130); g.globalCompositeOperation = 'lighter'; Fx.lueur(g, p.x, p.y - 130, 260 + 16 * Math.sin(temps * 3), '255,190,90', 0.7); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; sprite('o_portail', p.x, p.y + 16, 270, 0.5, false); }
function dessinerGland(x, y, r) { g.save(); g.translate(x, y); g.lineWidth = r * 0.28; g.strokeStyle = '#3a1a06'; g.fillStyle = '#ffb52e'; g.beginPath(); g.moveTo(-r * 0.62, -r * 0.1); g.bezierCurveTo(-r * 0.6, r * 0.7, -r * 0.1, r * 0.85, 0, r * 1.05); g.bezierCurveTo(r * 0.1, r * 0.85, r * 0.6, r * 0.7, r * 0.62, -r * 0.1); g.closePath(); g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(-r * 0.24, r * 0.25, r * 0.12, r * 0.28, 0.2, 0, TAU); g.fill(); g.fillStyle = '#9a5a26'; g.beginPath(); g.ellipse(0, -r * 0.2, r * 0.82, r * 0.42, 0, Math.PI, 0); g.quadraticCurveTo(0, r * 0.14, -r * 0.82, -r * 0.2); g.closePath(); g.stroke(); g.fill(); g.beginPath(); g.moveTo(0, -r * 0.6); g.lineTo(r * 0.12, -r * 0.95); g.stroke(); g.restore(); }
function compteurGlands(L, B, u, M) { const k = L / innerWidth, y = M + 10 * u + (L < B ? 52 * k : 0), x = L - (L < B ? 26 * k : 86 * k); texte(String(save.glands), x, y, 28 * u, '#ffe27a', 'right'); g.textAlign = 'right'; const w = g.measureText(String(save.glands)).width; g.textAlign = 'center'; dessinerGland(x - w - 20 * u, y - 1 * u, 13 * u); g.textAlign = 'center'; }
function interfaceCamp(L, B, u, M) { if (!banniere) return; const b = banniere, k = Math.min(1, b.v * 5, (b.d - b.v) * 4); g.globalAlpha = Math.max(0, k); const r = Math.min(54 * u, L / (b.t.length * 0.56)); texte(b.t, L / 2, B * 0.2, r); texte(b.s, L / 2, B * 0.2 + r * 0.95, Math.min(24 * u, L / (b.s.length * 0.52)), '#ffe9a8'); g.globalAlpha = 1; }
