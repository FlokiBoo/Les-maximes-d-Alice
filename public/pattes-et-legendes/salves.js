// Les salves : vagues sans fin, Glands d'expérience, choix entre 4 cartes, armes automatiques et arbre de compétences.

// ================= Nombres =================
function nombre(v) {
  v = Math.round(v); if (v < 10000) return v.toLocaleString('fr-FR');
  const u = [' k', ' M', ' Md', ' B', ' T']; let i = -1; while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
  return v.toLocaleString('fr-FR', { maximumFractionDigits: v < 100 ? 1 : 0 }) + u[i];
}

// ================= Partie en cours =================
let faille = 0; // 0 = le jeu normal, 1 = Faille niveau 1…
let vague = 1, attente = 0, totalVague = 0, resteVague = 0, tSurgit = 0, tRappel = 0, tues = 0, finArene = 0, gardien = false;
let bourse = 0, payes = 0; // Glands en poche, changements de cartes déjà payés
let vus = new Set(), trombe = null; // rôles déjà présentés au joueur ; petite tornade du Sylphe
let niveauChat = 1, xp = 0, armes = {}, acquis = {}, minuteurs = {}, aChoisir = 0, choix = null, vies = 0, angleArmes = 0, puissanceVue = 0, eclats = {};
const bonus = k => BONUS[k].v ? BONUS[k].v ** (acquis[k] || 0) : 1;
const ampleur = () => bonus('zone') * talent('zone'), cadence = () => bonus('cadence') * talent('cadence'), niveauFusion = () => FUSION.niveau - talent('fusion');
// Voies : combien de cartes prises dans chacune, niveaux d'armes compris (les deux armes d'une fusion comptent)
const stylesArme = k => STYLES_ARMES[k] || [], aForte = s => !!acquis[CARTE_FORTE[s]];
const stylesCarte = c => (c.t === 'bonus' ? BONUS[c.k].styles : [...new Set((ARMES[c.k].de || [c.k]).flatMap(stylesArme))]);
function voies() {
  const V = {}; for (const s in STYLES) V[s] = 0; const ajoute = (S, n) => { for (const s of S) V[s] += n; };
  const vues = new Set(); for (const k in armes) if (ARMES[k].de) { const F = fusions[k], n = armes[k] - F[2]; ARMES[k].de.forEach((a, i) => { if (!vues.has(a)) ajoute(stylesArme(a), F[i]); vues.add(a); }); ajoute(stylesCarte({ t: 'arme', k }), n); } else ajoute(stylesArme(k), armes[k]);
  for (const k in acquis) ajoute(BONUS[k].styles, acquis[k]); return V;
}
const esquive = () => Math.min(ESQUIVE.max, DEPARTS[monArme].esquive + (acquis.esquive || 0) * BONUS.esquive.plus + (aForte('vitesse') ? FORTES.esquive : 0));
function esquiver() { // un coup reçu sur plusieurs passe à côté, sans rien faire
  const h = heros; if (Math.random() >= esquive()) return false; h.invul = Math.max(h.invul, ESQUIVE.repit); releve.esquives++; Son.jouer('roulade'); Fx.texte('Esquivé !', h.x, h.y - 160, { r: 34, c: '#bff4ff', d: 0.8 }); Fx.onde(h.x, h.y, 120, '190,245,255', 0.3, 18); Fx.fumee(h.x, h.y, 5, '225,245,245', 40, 260);
  if (aForte('vitesse')) { const s = source; source = 'ombre'; Fx.onde(h.x, h.y, 260, '150,235,255', 0.4, 34); for (let i = 0; i < 4; i++) Fx.entaille(h.x, h.y, 200, 150, i / 4 * TAU, '190,245,255', 0.25); frapper(h.x, h.y, 250 * ampleur(), 0, 360, FORTES.riposte, { recul: 380 }); source = s; }
  return true;
}
const cadenceChene = l => Math.max(2.2, ARMES.chene.delai - 0.65 * l);
// Une fusion garde les niveaux qu'avaient ses deux armes ; chaque niveau gagné ensuite fait monter les deux.
let fusions = {}; // fusion → [niveau de la 1re arme, niveau de la 2e, niveau de la fusion à sa création]
const affine = k => ARMES[k].famille === DEPARTS[monArme].famille, affinite = k => (affine(k) ? BONUS_FAMILLE : 1) * talent(ARMES[k].famille) * FORTES.degats ** stylesArme(k).filter(aForte).length; // bonus de la classe sur sa famille d'armes
const partFusion = (k, i) => affinite(ARMES[k].de[i]) * ARMES[ARMES[k].de[i]].p * ARME_NIVEAU ** (fusions[k][i] + forme(k) - fusions[k][2] - 1) * FUSION.apres ** Math.max(0, armes[k] - ARME_MAX) * FUSION.bonus;
const forceArme = k => (ARMES[k].de ? partFusion(k, 0) + partFusion(k, 1) : affinite(k) * ARMES[k].p * ARME_NIVEAU ** ((armes[k] || 1) - 1));

function partie() {
  oublierFusions(); bourse = payes = 0; niveauChat = 1; xp = 0; armes = { [DEPARTS[monArme].arme]: 1 }; pieges = []; pluies = []; totems = []; fusions = {}; Speciale.vider(); Ultime.vider(); vus = new Set(); trombe = null; acquis = {}; minuteurs = {}; eclats = {}; aChoisir = talent('depart'); attentes = {}; reparation = []; choix = null; vies = talent('vies'); vague = 1; faille = departChoisi(); tues = record = chrono = compteur = finArene = puissanceVue = attente = 0; eclatements = []; mesures = { degats: [], soins: [], t: 0, d: 0, s: 0 }; releve = nouveauReleve(); tSoin = SOINS.delai * 0.6; ralenti = arret = 0;
  for (const k in voulu) voulu[k] = 0; for (const k in touches) touches[k] = false;
  heros = nouveauHeros(); calculer(); heros.vie = heros.vieVue = heros.vieMax; reprendre(); batir(0); passage = { t: 0.45, n: 0, fait: true }; Decouverte.debut();
}
function calculer() {
  const h = heros, n = niveauChat - 1, v = h.vieMax; h.attaque = HEROS.attaque * NIVEAUX.attaque ** n * bonus('force') * talent('degats'); h.vieMax = Math.round(HEROS.vie * NIVEAUX.vie ** n * bonus('vie') * (aForte('defense') ? FORTES.vie : 1) * talent('vie') * DEPARTS[monArme].vie * COMPETENCES.cime.vie ** Object.values(CIMES).reduce((n, k) => n + rang(k), 0));
  h.critique = Math.min(0.75, HEROS.critique + talent('critique') + (acquis.critique || 0) * BONUS.critique.plus); h.allure = DEPARTS[monArme].allure * bonus('vitesse') * talent('allure'); h.vie = Math.min(h.vieMax, h.vie + Math.max(0, h.vieMax - v));
}
const puissance = () => { let p = 0.8; for (const k in armes) p += forceArme(k) * (ARMES[k].de ? 1.6 : 1.2); return heros.attaque * p * (1 + heros.critique) + heros.vieMax * 0.3; };

// Mesures affichées en jeu : dégâts et soins réellement faits, en moyenne sur les 3 dernières secondes de combat
const PAS_MESURE = 0.25, FENETRE = 12;
let mesures = { degats: [], soins: [], t: 0, d: 0, s: 0 };
const moyenne = L => L.reduce((a, b) => a + b, 0) / (FENETRE * PAS_MESURE);
function mesurer(dt) {
  const M = mesures; M.t += dt; if (M.t < PAS_MESURE) return; M.t %= PAS_MESURE;
  M.degats.push(M.d); M.soins.push(M.s); M.d = M.s = 0; if (M.degats.length > FENETRE) { M.degats.shift(); M.soins.shift(); }
  if (M.degats.length === FENETRE) releve.pic = Math.max(releve.pic, moyenne(M.degats));
}
function soigner(v, d = 'autres') { const h = heros, n = Math.max(0, Math.min(h.vieMax - h.vie, v)); h.vie += n; mesures.s += n; plus(releve.soins, d, n); return n; }

// ================= Relevé de la partie =================
// Tout ce qui sert au bilan de fin et aux réglages : dégâts par arme (sans compter l'excédent sur un monstre déjà vaincu), coups reçus par ennemi, soins, et une ligne par manche
let source = 'hache'; // l'attaque en train de blesser
const FAMILLE_POUVOIR = { seisme: 'contact', belier: 'contact', explosion: 'contact', volee: 'distance', ronces: 'distance', pluie: 'distance', totem: 'magie', orbes: 'magie', epines: null };
const familleDe = s => (s === 'ultime' ? DEPARTS[monArme].famille : s === 'speciale' ? Speciale.famille() : ARMES[s] ? ARMES[ARMES[s].de ? ARMES[s].de[0] : s].famille : FAMILLE_POUVOIR[s]);
const maitrise = s => (s === 'ultime' || s === 'speciale' ? talent('ultime') : s in FAMILLE_POUVOIR ? NIVEAUX.maitrise ** (niveauChat - 1) * (familleDe(s) ? talent(familleDe(s)) : 1) : 1); // l'attaque d'une fusion suit la force de sa fusion, l'ultime celle de la meilleure arme
const nouveauReleve = () => ({ date: Date.now(), degats: {}, recus: {}, coups: {}, soins: {}, esquives: 0, pic: 0, dernier: null, manches: [], m: null });
let releve = nouveauReleve();
const plus = (o, k, v) => { o[k] = (o[k] || 0) + v; }, somme = o => Object.values(o).reduce((a, b) => a + b, 0), entiers = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v)]));
function compterDegats(m, v) { const n = Math.max(0, Math.min(v, m.vie)); plus(releve.degats, source, n); if (releve.m) releve.m.infliges += n; }
function compterCoup(qui, v) { const n = Math.min(v, heros.vie); plus(releve.recus, qui, n); plus(releve.coups, qui, 1); releve.dernier = qui; if (releve.m) { releve.m.recus += n / heros.vieMax; releve.m.bas = Math.min(releve.m.bas, Math.max(0, heros.vie - v) / heros.vieMax); } }
function ouvrirManche() { fermerManche(); releve.m = { manche: vague, debut: chrono, infliges: 0, recus: 0, bas: heros.vie / heros.vieMax }; if (vague > 1) garderPartie('en cours'); }
// recus = part de la vie totale perdue dans la manche, bas = le plus bas où la vie est descendue, en %
function fermerManche() { const m = releve.m; if (!m) return; const s = chrono - m.debut; releve.manches.push({ manche: m.manche, s: Math.round(s), niveau: niveauChat, dps: Math.round(m.infliges / Math.max(1, s)), recus: Math.round(m.recus * 100), bas: Math.round(m.bas * 100), glands: Math.round(releve.glands || 0), poche: Math.round(bourse) }); releve.m = null; }
const resume = fin => ({ date: releve.date, version: VERSION, fin, faille, manche: Math.min(vague, FAILLE.manches), niveau: niveauChat, duree: Math.round(chrono), vaincus: tues, serie: record, pic: Math.round(releve.pic), vieMax: heros.vieMax, degats: entiers(releve.degats), recus: entiers(releve.recus), coups: { ...releve.coups }, esquives: releve.esquives, changes: releve.changes || 0, soins: entiers(releve.soins), tuePar: fin === 'mort' ? releve.dernier : null, depart: monArme, armes: { ...armes }, bonus: { ...acquis }, arbre: { ...memoire.arbre }, manches: [...releve.manches], appareil: tactile ? 'tactile' : manette ? 'manette' : 'clavier' });
// Chaque partie a sa fiche, mise à jour à chaque manche (une partie quittée en route compte aussi). Sans réseau, elle attend dans le navigateur.
let enAttente = {}, classeur = null; try { enAttente = JSON.parse(localStorage.getItem('pattes-parties')) || {}; } catch (e) { /* rien en attente */ }
function garderEnAttente() { const L = Object.keys(enAttente).sort(); while (L.length > 20) delete enAttente[L.shift()]; try { localStorage.setItem('pattes-parties', JSON.stringify(enAttente)); } catch (e) { /* stockage refusé */ } }
function garderPartie(fin) { const p = resume(fin); enAttente['partie_' + p.date] = p; garderEnAttente(); envoyerParties(); }
function envoyerParties() { if (!classeur) return; for (const [id, p] of Object.entries(enAttente)) classeur(id).set(p).then(() => { if (enAttente[id] === p) { delete enAttente[id]; garderEnAttente(); } }).catch(() => { /* on réessaiera à la prochaine manche */ }); }


// ================= Vagues =================
// Entre deux manches : les Glands reviennent au chat, le bandeau annonce la suite, puis la horde surgit
function preparerVague() {
  combat = false; gardien = vague % VAGUES.gardien === 0; if (gardien) for (const m of monstres) if (SOUTIENS.roles.includes(m.type)) { m.vie = 0; m.mort = true; Fx.fumee(m.x, m.y, 6, '190,230,200', m.r); } attente = VAGUES.pause; totalVague = nombreVague(); Son.jouer('manche');
  banniere = { s: faille && vague === 1 ? nomFaille(faille) : `Manche ${vague}`, sous: gardien ? `Le gardien arrive : ${MONSTRES[donjon.boss].nom}` : `${totalVague} ennemis approchent`, t: 0, d: VAGUES.pause + 0.3, ruban: true };
}
const nombreVague = () => Math.round(Math.min(VAGUES.plafond, VAGUES.quantite + VAGUES.plus * vague + VAGUES.plusVite * vague ** 2) * (gardien ? 0.7 : 1));
function lancerVague() {
  ouvrirManche();   resteVague = totalVague; tSurgit = 0.1; combat = true; Fx.onde(heros.x, heros.y, 620, donjon.porte, 0.7, 44); Fx.secouer(10); Son.jouer('vague');
  if (gardien) { Son.danger(true); surgir(donjon.boss); annoncer(MONSTRES[donjon.boss].nom, 2.4, 'Esquive les zones rouges'); }
  else { if (vague >= VAGUES.elite && vague % 5 === 3) surgir('ferraille'); } prevoirRetours();
}
// Un groupe serré qui surgit à distance du chat
function meute(type, n) {
  const c = pres(660);
  for (let i = 0; i < n; i++) surgir(type, 0, { x: c.x + al(-150, 150), y: c.y + al(-95, 95) });
  Fx.fumee(c.x, c.y, 8, '120,110,140', 60, 300); Fx.colonne(c.x, c.y, 130, 420, donjon.porte, 0.6); return c;
}
function majVagues(dt) {
  if (heros.mort) return; tSurgit -= dt;
  if (finArene > 0) { finArene -= dt; if (finArene <= 0) { if (vague > FAILLE.manches) terminerJeu(); else partir(niveau + 1); } return; }
  if (attente > 0) { attente -= dt; if (attente <= 0) lancerVague(); return; }
  // Sur une grande carte, les ennemis semés trop loin reviennent près du chat
  tRappel -= dt; if (tRappel <= 0) { tRappel = 0.5; const p = pres(760); for (const m of monstres) if ((!m.c.boss || m.revenant) && !m.sous && dist(m, heros) > 1350) { m.x = p.x + al(-130, 130); m.y = p.y + al(-80, 80); m.apparition = Math.max(m.apparition, 0.3); garder(m); Fx.fumee(m.x, m.y, 1, '120,110,140', m.r); } }
  majRetours(); const vivants = monstres.length, cible = Math.min(VAGUES.maxVivants, VAGUES.vivants + vague * VAGUES.vivantsPlus);
  if (resteVague > 0 && tSurgit <= 0 && vivants < cible) {
    const q = Math.min(resteVague, 7 + Math.floor(Math.random() * 6)), A = donjon.petits, t = A[Math.floor(Math.random() * Math.min(A.length, 2 + Math.floor(((vague - 1) % 5) / 1.5)))];
    soutien(meute(t, q)); resteVague -= q; tSurgit = Math.max(0.3, 1.25 - 0.1 * vague); if ((vague - 1) % 5 > 0 && Math.random() < 0.5) surgir(donjon.grands[Math.floor(Math.random() * donjon.grands.length)]);
  }
  if (!gardien && resteVague <= 0 && vivants < 7 && !retours.length && !monstres.some(m => m.c.boss)) { fermerManche(); vague++; preparerVague(); }
}
// Un monstre à rôle se glisse parmi la meute (le faux coffre, lui, attend un peu à l'écart)
function soutien(c) {
  if (gardien || vague < SOUTIENS.manche || Math.random() > SOUTIENS.chance) return; const L = SOUTIENS.roles.filter(r => !monstres.some(m => m.type === r)); if (!L.length) return;
  const r = L.find(q => !vus.has(q)) || L[Math.floor(Math.random() * L.length)], C = MONSTRES[r], m = surgir(r, 0, C.piege ? pres(560) : { x: c.x + al(-60, 60), y: c.y + al(-40, 40) }); if (C.piege) { m.dort = true; m.image = 'o_coffre'; } else presenter(m);
}
function presenter(m) { if (vus.has(m.type)) return; vus.add(m.type); annoncer(m.c.nom, 2.6, m.c.conseil); }
function gardienVaincu(m) {
  trombe = null; Son.danger(false); Son.jouer('victoire'); heros.cri = 2; combat = false; resteVague = 0; souffles = []; flaques = []; finArene = 3.6; fermerManche(); vague++;
  lacher(m.x, m.y, 60); lacher(m.x, m.y, 2, 'soin'); banniere = { s: 'Victoire', sous: vague > FAILLE.manches ? `${nomFaille(faille + 1)} ouverte` : `${m.c.nom} vaincu`, t: 0, d: 3.2, ruban: true };
  for (const a of [-1.3, -0.4, 0.35, 1.2]) Fx.entaille(m.x, m.y, 120, 1000, a, '255,205,50', 0.45); Fx.boule(m.x, m.y, 130, 620, '255,190,40', 0.6);
}

// ================= Expérience et niveaux =================
const empocher = n => { bourse += n; plus(releve, 'glands', n); }, prixChanger = () => { const p = CHANGER.prix * CHANGER.hausse ** payes, q = p < 200 ? 5 : p < 2000 ? 10 : 100; return Math.round(p / q) * q; };
function gagnerXp(n) { xp += n * talent('xp') * bonus('sagesse') * (aForte('chance') ? FORTES.xp : 1) * (1 + 0.1 * (vague - 1)); }
function majProgression(dt) {
  for (const k in eclats) eclats[k] = Math.max(0, eclats[k] - dt * 1.8); puissanceVue += (puissance() - puissanceVue) * Math.min(1, dt * 5);
  if (heros.mort) return;
  if (xp >= NIVEAUX.besoin(niveauChat)) {
    xp -= NIVEAUX.besoin(niveauChat); niveauChat++; aChoisir++; calculer(); const h = heros; soigner(h.vieMax * 0.12);
    Fx.boule(h.x, h.y, 60, 300, '255,205,60', 0.5); Fx.colonne(h.x, h.y, 100, 800, '255,214,90', 0.9); Fx.onde(h.x, h.y, 380, '255,214,90', 0.6, 40); Son.jouer('potion'); source = 'niveau'; frapper(h.x, h.y, 300, 0, 360, 1.5, { recul: 700 });
  }
  if (aChoisir > 0 && !passage && !choix) proposer();
}

// ================= Choix entre 4 cartes =================
function tirage(sauf = []) {
  const V = voies(), pretesFortes = Object.keys(V).filter(s => V[s] >= VOIES.seuil), n = 4 + talent('carte'), L = [], cle = c => c.t + c.k; for (const s of DEPARTS[monArme].voies) V[s]++; // la classe donne une petite avance à ses voies
  const T = [...Object.keys(ARMES).filter(k => (armes[k] ? armes[k] < niveauMax(k) : !ARMES[k].de && !porteuses(k).length)).map(k => ({ t: 'arme', k })), ...Object.keys(BONUS).filter(k => (acquis[k] || 0) < (BONUS[k].max || 99) && (!BONUS[k].fort || pretesFortes.includes(BONUS[k].fort))).map(k => ({ t: 'bonus', k }))];
  const force = c => Math.max(0, ...stylesCarte(c).map(s => V[s])), tenue = c => (c.t === 'arme' ? armes : acquis)[c.k];
  const poids = c => (1 + VOIES.pas * Math.min(VOIES.max, force(c))) * (c.t === 'bonus' ? (BONUS[c.k].fort ? VOIES.forte : stylesCarte(c).length ? 1 : VOIES.force) : ARMES[c.k].de || affine(c.k) ? VOIES.famille : 1) * (tenue(c) ? VOIES.suite : 1);
  const piocher = F => { let P = T.filter(c => F(c) && !sauf.includes(cle(c))); if (!P.length) P = T.filter(F); if (!P.length) return null; let r = Math.random() * P.reduce((s, c) => s + poids(c), 0), c = P[P.length - 1]; for (const q of P) if ((r -= poids(q)) <= 0) { c = q; break; } T.splice(T.indexOf(c), 1); L.push(c); return c; };
  // 1. Une arme déjà prise, encore sous le niveau de fusion : la plus avancée si une autre attend déjà sa partenaire
  const M = T.filter(c => c.t === 'arme' && armes[c.k] && !ARMES[c.k].de && armes[c.k] < niveauFusion()), haut = Math.max(...M.map(c => armes[c.k])); piocher(neuves().length === 1 && haut > 1 ? c => M.includes(c) && armes[c.k] === haut : c => M.includes(c));
  // et toujours une montée de fusion, quand il y en a une
  piocher(c => c.t === 'arme' && armes[c.k] && ARMES[c.k].de);
  // 2. Une carte hors de toutes tes voies, pour pouvoir en changer ; 3. le reste suit tes voies
  for (let i = 0; i < VOIES.autres; i++) { const h = piocher(c => stylesCarte(c).length && force(c) === 0 && !tenue(c)); if (h) h.autre = true; } while (L.length < n && piocher(() => true));
  return L.sort(() => Math.random() - 0.5);
}
function proposer(cartes, change = false) { // cartes : celles déjà tirées, quand on revient de l'écran de fusion ; change = déjà changées à ce niveau
  choix = { t: 0, L: cartes || tirage(), change }; Decouverte.choixOuvert(change || !!cartes); montrerVoies(); montrerPrix(); etat = 'choix'; for (const k in touches) touches[k] = false; souris = doigt = null; $('niveau').textContent = `Niveau ${niveauChat}`; const Z = $('cartes'); Z.textContent = '';
  choix.L.forEach((c, i) => {
    const D = c.t === 'bonus' ? BONUS[c.k] : ARMES[c.k], l = c.t === 'bonus' ? acquis[c.k] || 0 : armes[c.k] || 0, b = document.createElement('button'); b.type = 'button'; b.className = `carte ${c.t !== 'arme' ? c.t : l ? 'mieux' : 'neuve'}`; b.style.setProperty('--i', i);
    const e = (t, k, s) => { const x = document.createElement(t); x.className = k; if (s) x.textContent = s; b.append(x); return x; };
    e('span', 'etat', D.fort ? 'Carte forte' : c.autre && montre('voies') ? 'Autre voie' : c.t === 'bonus' ? (l ? `Bonus ${l} \u2192 ${l + 1}` : 'Bonus') : l ? `Niv. ${l} \u2192 ${l + 1}` : 'Nouvelle'); const im = e('img', 'dessin'); im.src = `img/${D.img}.webp`; im.alt = ''; if (D.img2) { im.classList.add('a-deux'); const i2 = e('img', 'dessin2'); i2.src = `img/${D.img2}.webp`; i2.alt = ''; } e('strong', 'nom', D.nom);
    const z = e('span', 'familles'); if (c.t === 'arme' && (D.de || [c.k]).some(affine)) puce(z, `${DEPARTS[monArme].nom} +${Math.round((BONUS_FAMILLE - 1) * 100)}\u00a0%`, 'classe'); for (const s of stylesCarte(c)) puce(z, STYLES[s], s);
    if (D.fort) b.classList.add('forte'); e('span', 'texte', c.t === 'arme' && l ? (l >= ARME_MAX ? `Dégâts +${Math.round((FUSION.apres - 1) * 100)}\u00a0%.` : D.plus) : D.texte);
    if (c.t === 'arme') e('span', 'duo', noteFusion(c.k, l + 1)); e('kbd', 'touche', String(i + 1));
    b.onclick = () => prendre(i); Z.append(b);
  });
  $('choix').hidden = false; $('versForge').hidden = !fusionPossible(); Z.children[1].focus();
}
// Famille de l'arme, en couleur ; le bonus de la classe s'affiche avec
function puce(b, texte, style) { const x = document.createElement('span'); x.className = `famille voie-${style}`; x.textContent = texte; b.append(x); return x; }
function montrerVoies() { // les trois voies les plus avancées, et ce qu'il manque pour leur carte forte
  const V = voies(), Z = $('voies'); Z.textContent = ''; for (const s of Object.keys(V).filter(s => V[s]).sort((a, b) => V[b] - V[a]).slice(0, 3)) { const p = puce(Z, `${STYLES[s]} ${aForte(s) ? '\u2605' : `${Math.min(V[s], VOIES.seuil)}/${VOIES.seuil}`}`, s); p.style.setProperty('--plein', `${Math.min(1, V[s] / VOIES.seuil) * 100}%`); }
}
function montrerPrix() { // le bouton dit ce que coûte le prochain changement, la ligne dessous ce qu'on a en poche
  const b = $('changer'), p = prixChanger(), cher = choix.change && bourse < p; b.disabled = cher; b.textContent = 'Changer les cartes'; const s = document.createElement('span'); s.className = 'prix'; s.textContent = choix.change ? `${nombre(p)} Glands` : 'gratuit'; b.append(s);
  $('poche').textContent = `Tu as ${nombre(bourse)} Gland${bourse > 1 ? 's' : ''}.${choix.change ? cher ? ` Il t'en manque ${nombre(p - bourse)}.` : '' : ` Ensuite, ${nombre(p)} Glands.`}`;
}
function changerCartes() { if (!choix || choix.forge || choix.t < 0.35) return; if (choix.change) { const p = prixChanger(); if (bourse < p) { Son.jouer('mal'); return; } bourse -= p; payes++; plus(releve, 'changes', 1); } const L = tirage(choix.L.map(c => c.t + c.k)); Son.jouer('gland'); proposer(L, true); }
function prendre(i) {
  if (!choix || choix.t < 0.35 || !choix.L[i]) return; const c = choix.L[i]; if (c.t === 'arme') { armes[c.k] = (armes[c.k] || 0) + 1; minuteurs[c.k] = 0.25; } else acquis[c.k] = (acquis[c.k] || 0) + 1;
  eclats[c.k] = 1; calculer(); if (c.k === 'vie') heros.vie = heros.vieMax; choix = null; aChoisir--; $('choix').hidden = true; etat = 'jeu'; heros.invul = Math.max(heros.invul, 0.8); if (document.activeElement) document.activeElement.blur(); Son.jouer('pret');
  if (c.t === 'arme' && armes[c.k] === niveauFusion() && fusionPossible()) ouvrirForge(c.k); else if (aChoisir > 0) proposer();
}

// ================= Écran de fusion =================
// Il s'ouvre dès que deux armes sont prêtes, puis par un bouton à chaque niveau. On touche deux armes, on voit le résultat, on valide ou non. C'est gratuit.
let choisies = [], cartesGardees = null;
// Ce que dit une carte d'arme à propos de la fusion ; l = le niveau qu'elle aura
function noteFusion(k, l) {
  const A = ARMES[k], n = niveauFusion(), autres = pretes(k).map(q => ARMES[q].nom); if (A.de) return `Fusion de ${ARMES[A.de[0]].nom} et ${ARMES[A.de[1]].nom}.`;
  if (l < n) return `Au niv. ${n}, elle pourra fusionner avec une autre arme de niv. ${n}.`;
  return autres.length ? `Prête à fusionner avec ${autres.length > 2 ? autres.length + ' autres armes' : autres.join(' ou ')}.` : `Prête à fusionner dès qu'une autre arme sera niv. ${n}.`;
}
function ouvrirForge(arme) {
  const P = pretes(), N = neuves(); choisies = P.length === 2 ? P : arme ? [arme] : N.length < 3 ? N : []; choix = { t: 0, L: [], forge: true }; etat = 'choix'; for (const k in touches) touches[k] = false; souris = doigt = null; $('choix').hidden = true; $('forge').hidden = false; $('forge').scrollTop = 0;
  const Z = $('farmes'); Z.textContent = ''; const n5 = niveauFusion(), attente = Object.keys(armes).filter(k => !ARMES[k].de && armes[k] < n5).sort((a, b) => armes[b] - armes[a]);
  for (const k of [...P, ...attente]) { const prete = P.includes(k), b = document.createElement('button'), im = document.createElement('img'), s = document.createElement('strong'), n = document.createElement('span'); b.type = 'button'; b.dataset.arme = k; im.src = `img/${ARMES[k].img}.webp`; im.alt = ''; s.textContent = ARMES[k].nom; n.textContent = prete ? `Niv. ${niveauPiece(k)}` : `Niv. ${armes[k]} sur ${n5}`; b.disabled = !prete; b.append(im, s, n); if (prete && !armes[k]) { const d = document.createElement('small'); d.textContent = `Déjà dans ${porteuses(k).map(f => ARMES[f].nom).join(', ')}`; b.append(d); } b.onclick = () => choisirPourFusion(k); Z.append(b); }
  montrerFusion(); (!$('fusionner').disabled ? $('fusionner') : [...Z.children].find(b => !b.disabled && !choisies.includes(b.dataset.arme)) || $('fnon')).focus();
}
function choisirPourFusion(k) { // retoucher une arme l'enlève ; une troisième remplace la dernière choisie
  if (choix.t < 0.25) return; if (choisies.includes(k)) choisies = choisies.filter(q => q !== k); else choisies = [...choisies.slice(0, 1), k]; Son.jouer('gland'); montrerFusion();
}
function montrerFusion() {
  for (const b of $('farmes').children) b.setAttribute('aria-pressed', choisies.includes(b.dataset.arme)); const R = $('fresultat'), deux = choisies.length === 2; R.textContent = ''; const faite = deux && dejaReunies(...choisies); $('fusionner').disabled = !deux || !!faite; $('faide').textContent = pretes().length > 2 ? 'Choisis deux armes. Celles déjà fusionnées peuvent resservir.' : 'Tes deux armes peuvent se réunir';
  const e = (p, t, c, s) => { const x = document.createElement(t); if (c) x.className = c; if (s) x.textContent = s; p.append(x); return x; }, image = (p, k, c) => { const x = e(p, 'img', c); x.src = `img/${k}.webp`; x.alt = ''; }, L = e(R, 'div', 'somme');
  const A = deux ? ARMES[faite || fusionDe2(...choisies)] : null, [a, b] = A ? A.de : choisies; for (const [k, s] of [[a, '+'], [b, '=']]) { const z = e(L, 'span', 'case'); if (k) image(z, ARMES[k].img); else e(z, 'i', '', '?'); e(L, 'b', '', s); } const z = e(L, 'span', 'case bilan'); if (A) { image(z, A.img); if (A.img2) image(z, A.img2, 'petit'); } else e(z, 'i', '', '?');
  if (!A) { e(R, 'p', '', choisies.length ? `Choisis l'arme à réunir avec ${ARMES[choisies[0]].nom}.` : 'Le résultat s\'affichera ici.'); return; }
  e(R, 'strong', '', A.nom); if (faite) { e(R, 'p', '', 'Tu as déjà cette fusion. Choisis une autre arme.'); return; } e(R, 'p', '', `${ARMES[a].nom} + ${ARMES[b].nom}, niv. ${Math.round((niveauPiece(a) + niveauPiece(b)) / 2)}`); e(R, 'p', '', `${A.texte} Dégâts +50\u00a0%.`); e(R, 'p', 'speciale', `Attaque spéciale : ${Speciale.modele(fusionDe2(...choisies)).nom}`);
}
function fermerForge(fusion) { // ouvrir soi-même puis refuser ne rend pas intouchable
  const depuis = forgeDepuis; $('forge').hidden = true; choix = null; etat = 'jeu'; if (fusion || !depuis) heros.invul = Math.max(heros.invul, 0.8); if (document.activeElement) document.activeElement.blur(); const L = cartesGardees; if (fusion && neuves().length > 1 && fusionPossible()) { ouvrirForge(); return; }
  forgeDepuis = null; if (depuis === 'pause' && !fusion) { pause(); return; }
  cartesGardees = null; if (aChoisir > 0) proposer(fusion || !L ? null : L.L, !!L && L.change);
}
function validerFusion() { if (!choix || !choix.forge || choix.t < 0.35 || choisies.length < 2 || !possible(...choisies)) return; const f = fusionDe2(...choisies); fusionnerArmes(f); eclats[f] = 1; calculer(); fermerForge(true); }
$('fusionner').addEventListener('click', validerFusion); $('fnon').addEventListener('click', () => { if (choix && choix.t > 0.35) fermerForge(false); });
$('changer').addEventListener('click', changerCartes);
// La fusion à la demande : le bouton « Fusionner » du jeu et de la pause, F au clavier, Select à la manette. La refuser ne perd rien.
let forgeDepuis = null; // 'jeu' ou 'pause' quand le joueur l'a ouverte lui-même
function fusionLibre() {
  if ((etat !== 'jeu' && etat !== 'pause') || heros.mort || !fusionPossible()) return; forgeDepuis = etat; cartesGardees = null;
  if (etat === 'pause') { $('ecran').hidden = true; Son.pause(false); } Son.jouer('gland'); ouvrirForge();
}
$('pauseFusion').addEventListener('click', fusionLibre);
$('versForge').addEventListener('click', () => { if (!choix || choix.t < 0.35) return; cartesGardees = choix; ouvrirForge(); });
function fusionnerArmes(f) {
  const [a, b] = ARMES[f].de, na = niveauPiece(a), nb = niveauPiece(b), l = Math.round((na + nb) / 2), h = heros; fusions[f] = [na, nb, l]; delete armes[a]; delete armes[b]; armes[f] = l; minuteurs[f] = 0.4;
  Fx.flash(0.6, '255,244,190'); Fx.boule(h.x, h.y, 60, 620, '255,205,60', 0.6); for (const r of [520, 340, 190]) Fx.onde(h.x, h.y, r, '255,214,90', 0.7, 40); Fx.colonne(h.x, h.y, 150, 1000, '255,240,150', 1.1); Fx.secouer(18); Fx.coupDeZoom(0.1); Son.jouer('victoire'); Speciale.montrer(f); annoncer(ARMES[f].nom, 2.6, `Nouveau bouton : ${Speciale.modele(f).nom}`);
}

// ================= Armes automatiques =================
const rythme = k => talent('vif_' + ARMES[ARMES[k].de ? ARMES[k].de[0] : k].famille); // compétences qui font partir une famille plus souvent
const proche = r => monstres.filter(m => !m.mort && m.apparition <= 0 && dist(m, heros) < r);
function majArmes(dt) {
  const h = heros; mesurer(dt); if (h.mort) return; majDepart(dt); majPouvoirs(dt); majArc(dt); majFleurs(dt); Speciale.maj(dt); Ultime.maj(dt); angleArmes += dt * cadence(); tFoudre -= dt; if (h.vie > 0) soigner(h.vieMax * (talent('regen') + (acquis.seve || 0) * BONUS.seve.plus) * dt, 'arbre');
  for (const e of eclatements) { e.t -= dt; if (e.t <= 0) { enExplosion = true; source = 'explosion'; Fx.boule(e.x, e.y, 40, 210, '255,140,40', 0.35); Fx.flamme(e.x, e.y, 80, 14, 40); Fx.onde(e.x, e.y, 230, '255,170,60'); frapper(e.x, e.y, 170, 0, 360, 1.6, { recul: 420, element: 'feu' }); Son.jouer('gros'); enExplosion = false; } } eclatements = eclatements.filter(e => e.t > 0);
  for (const m of monstres) if (m.coups) for (const k in m.coups) m.coups[k] -= dt;
  majOrbites();
  for (const k in armes) for (const c of ARMES[k].auto ? ARMES[k].de : [k]) { // une fusion composée fait tirer chacune de ses deux moitiés
    const A = ARMES[c], q = c === k ? k : k + c; if (!A.delai) continue; minuteurs[q] = (minuteurs[q] || 0) - dt * cadence() * rythme(c); if (minuteurs[q] > 0) continue; const l = forme(k), p = forceDans(k, c); minuteurs[q] = c === 'chene' || c === 'automne' ? cadenceChene(l) : A.delai; source = k; const nt = tirs.length, nc = chenes.length;
    TIRS[c](l, p); if (c !== k && minuteurs[c] > 0) { minuteurs[q] = minuteurs[c]; minuteurs[c] = 0; } if (familleDe(c) === 'magie' && c !== 'baguette' && Math.random() < talent('double_sort')) TIRS[c](l, p); for (const t of tirs.slice(nt)) t.src = k; for (const x of chenes.slice(nc)) x.src = k;
  }
}
const TIRS = {
  souche(l, p) { const L = proche(1000).sort((a, b) => dist(a, heros) - dist(b, heros)); if (!L.length) return; const n = ARMES.souche.n(l), a0 = Math.atan2(L[0].y - heros.y, L[0].x - heros.x); for (let i = 0; i < n; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.42; tirs.push({ k: 'souche', p, x: heros.x + Math.cos(a) * 40, y: heros.y + Math.sin(a) * 26, z: 40, vx: Math.cos(a) * 1150, vy: Math.sin(a) * 1150 / 1.2, reste: 0.95, r: 52 * ampleur(), t: 0, vus: new Set() }); } Son.jouer('lancer'); },
  racines(l, p) { const r = ARMES.racines.rayon(l) * ampleur(), L = proche(r); Fx.onde(heros.x, heros.y, r, '140,240,70', 0.7, 34); Fx.onde(heros.x, heros.y, r * 0.6, '220,255,140', 0.5); L.forEach((m, i) => { m.pris = m.c.boss ? 0.6 : 1.6; if (i < 14) Fx.racine(m.x, m.y, m.r * 1.05, 0.9); blesser(m, p, heros.x, heros.y, {}); }); if (!L.length) for (let i = 0; i < 7; i++) Fx.racine(heros.x + Math.cos(i * 0.9) * r * 0.7, heros.y + Math.sin(i * 0.9) * r * 0.45, 34, 0.9); Son.jouer('racines'); Fx.secouer(5); },
  foudre(l, p) { const L = proche(820); for (let i = 0; i < ARMES.foudre.n(l) && L.length; i++) { const m = L.splice(Math.floor(Math.random() * L.length), 1)[0]; Fx.foudre(m.x + al(-60, 60), m.y - 620, m.x, m.y - m.h * 0.4, '130,255,90', 0.24); Fx.boule(m.x, m.y, m.h * 0.4, 100, '130,255,90', 0.25); const r = 95 * ampleur() * talent('zoneMagie'); frapper(m.x, m.y, r, 0, 360, p, { recul: 160 }); } Son.jouer('eclair'); },
  glace(l, p) { const r = ARMES.glace.rayon(l) * ampleur() * talent('zoneMagie'); Fx.glace(heros.x, heros.y, r * 0.9, 22, 0.8); Fx.glace(heros.x, heros.y, r * 0.55, 10, 0.7); Fx.onde(heros.x, heros.y, r * 1.1, '140,225,255', 0.55, 34); frapper(heros.x, heros.y, r, 0, 360, p, { recul: 260, element: 'givre' }); Son.jouer('cristal'); Fx.secouer(5); },
  feuilles(l, p) { const n = ARMES.feuilles.n(l), a0 = angleArmes * 2.1; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; tirs.push({ k: 'feuille', p, x: heros.x, y: heros.y, z: 55, vx: Math.cos(a) * 780, vy: Math.sin(a) * 780 / PERSPECTIVE, reste: 0.95, r: 30 * ampleur(), t: 0, vus: new Set() }); } Son.jouer('coup'); },
  // Les fusions gardent en moyenne les dégâts par seconde de leurs deux armes, plus FUSION.bonus : la 2e arme est ramenée au rythme de la 1re
  foret(l) { const n = tirs.length; TIRS.souche(l, partFusion('foret', 0)); const p = partFusion('foret', 1) * ARMES.foret.delai / ARMES.racines.delai, V = new Set(); for (const t of tirs.slice(n)) t.racines = { p, vus: V, reste: 0 }; },
  orage(l) {
    const L = proche(820), p = partFusion('orage', 0), q = partFusion('orage', 1) * ARMES.orage.delai / ARMES.glace.delai * 0.7, c = '150,235,255';
    for (let i = 0; i < ARMES.foudre.n(l) && L.length; i++) {
      const m = L.splice(Math.floor(Math.random() * L.length), 1)[0]; Fx.foudre(m.x + al(-60, 60), m.y - 640, m.x, m.y - m.h * 0.4, c, 0.28); Fx.boule(m.x, m.y, m.h * 0.4, 130, c, 0.28); Fx.glace(m.x, m.y, m.r * 1.5, 6, 0.9); frapper(m.x, m.y, 95 * ampleur() * talent('zoneMagie'), 0, 360, p, { recul: 100, element: 'fige' });
      let a = m; const V = new Set([m]); for (let j = 0; j < 3; j++) { let b = null, d = 330; for (const o of monstres) if (!o.mort && o.apparition <= 0 && !V.has(o) && dist(o, a) < d) { d = dist(o, a); b = o; } if (!b) break; V.add(b); Fx.foudre(a.x, a.y - a.h * 0.45, b.x, b.y - b.h * 0.45, c, 0.3); a = b; blesser(b, q, b.x, b.y, { element: 'givre' }); }
    }
    Son.jouer('eclair'); Son.jouer('cristal');
  },
  automne(l) { const n = chenes.length; TIRS.chene(l, partFusion('automne', 1)); const k = cadenceChene(l) / ARMES.feuilles.delai * ARMES.feuilles.n(l) / 12; for (const c of chenes.slice(n)) c.lames = partFusion('automne', 0) * k; },
  hache: balayer, arc: tirerArc, baguette: lancerOrbe, plumes: (l, p) => Hibou.lancer(l, p),
  chene(l, p, encore = talent('chenes')) { const L = proche(900); if (!L.length) return; if (encore > 0) TIRS.chene(l, p, encore - 1); let c = L[0], n = -1; for (let i = 0; i < 14; i++) { const m = L[Math.floor(Math.random() * L.length)], q = L.filter(a => dist(a, m) < 260).length; if (q > n) { n = q; c = m; } } chenes.push({ x: c.x, y: c.y, t: 0, tombe: false, petit: true, p }); },
};

let eclatements = [], enExplosion = false;
// ================= Failles =================
// Failles : le record compte toutes les manches à la suite, donc 26 = première manche de la Faille niveau 1
const nomFaille = f => (f ? `Faille niveau ${f}` : 'Normal'), failleOuverte = () => Math.max(0, Math.floor((memoire.vague - 1) / FAILLE.manches)), enPoints = n => Math.round(n * (1 + FAILLE.points * faille));
let depart = null; try { const v = localStorage.getItem('pattes-depart'); if (v !== null) depart = +v || 0; } catch (e) { /* on propose la plus haute Faille ouverte */ }
const departChoisi = () => (depart === null ? failleOuverte() : Math.min(depart, failleOuverte()));
function garderDepart(v) { depart = v; try { if (v === null) localStorage.removeItem('pattes-depart'); else localStorage.setItem('pattes-depart', v); } catch (e) { /* choix oublié au rechargement */ } nommerDepart(); }
function nommerDepart() { for (const i of ['depart', 'depart2']) { $(i).hidden = !failleOuverte() || etat === 'pause'; $(i).textContent = `Difficulté : ${nomFaille(departChoisi())}`; } }
const pluriel = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
function remplirSouvenirs() {
  nommerDepart(); $('souvenirs').hidden = etat === 'pause' || !memoire.total; const p = points();
  $('memoire').textContent = `Record : ${failleOuverte() ? nomFaille(failleOuverte()) + ', ' : ''}manche ${Math.max(0, memoire.vague - failleOuverte() * FAILLE.manches)}. ${p ? `Il te reste ${pluriel(p, 'point')} à dépenser.` : 'Tous tes points sont dépensés.'}`;
}

// ================= Écran de l'arbre (le reste est dans arbre.js) =================
function fermerArbre() { $('arbre').hidden = true; if (etat === 'titre') { $('ecran').hidden = false; remplirSouvenirs(); $('voirArbre').focus(); } }
// Déplacement dans l'arbre : le bouton le plus proche dans la direction demandée
function viserBouton(dx, dy) {
  const B = boutonsMenu(), a = document.activeElement; if (!B.includes(a)) { B[0].focus(); return; } const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let m = 1e9, c = null;
  for (const b of B) { if (b === a) continue; const q = b.getBoundingClientRect(), X = q.left + q.width / 2 - x, Y = q.top + q.height / 2 - y, av = X * dx + Y * dy, co = Math.abs(X * dy) + Math.abs(Y * dx); if (av < 8 || co > av * 2.6) continue; const s = av + co * 1.7; if (s < m) { m = s; c = b; } }
  if (!c) return; c.focus({ preventScroll: !!c.dataset.k }); if (c.dataset.k) centrer(c.dataset.k);
}

// ================= Bilan de fin de partie =================
const SOURCES = { niveau: ['Montées de niveau', 'i_amulette1'], explosion: ['Esprits instables', 'f_follet'], epines: ['Peau de ronces', 'p_ronces'], ombre: ['Ombre insaisissable', 'c_saut'], seconde: ['Seconde vie', 'n_renard'], chute: ['Atterrissage', 'a_sol'], seisme: ['Séisme', 'i_maillet3'], belier: ['Roulade de bélier', 'h_roll'], volee: ['Volée du vent', 'i_fleche_or'], ronces: ['Traînée de ronces', 'p_ronces'], pluie: ['Pluie sans fin', 'p_pluie'], totem: ['Totem fleuri', 'p_totem'], orbes: ['Orbes de rosée', 'p_rosee'] };
const nomSource = k => (k === 'ultime' ? [`Ultime : ${Ultime.nom()}`, Ultime.dessinBouton()[0]] : k === 'speciale' ? ['Attaques des fusions', 'i_anneau'] : ARMES[k] ? [ARMES[k].nom, ARMES[k].img] : SOURCES[k] || [k, 'i_gants']);
const minutes = s => `${Math.floor(s / 60)} min ${String(Math.round(s) % 60).padStart(2, '0')}`;
const nomEnnemi = k => { const [t] = k.split(':'); return NOMS[t] || (MONSTRES[t] && MONSTRES[t].nom) || 'Un monstre'; };
function parNom(o) { const L = {}; for (const k in o) plus(L, nomEnnemi(k), o[k]); return Object.entries(L).sort((a, b) => b[1] - a[1]); }
function ouvrirBilan(titre, texte, n, fin) {
  const R = releve, total = somme(R.degats), subis = somme(R.recus), D = Object.entries(R.degats).sort((a, b) => b[1] - a[1]).filter(d => d[1] / total >= 0.005).slice(0, 7), Z = $('bdegats'), Y = $('bchiffres'), X = $('brecus');
  const e = (p, t, k, s) => { const x = document.createElement(t); if (k) x.className = k; if (s !== undefined) x.textContent = s; p.append(x); return x; }; for (const q of [X, Y, Z]) q.textContent = '';
  $('btitre').textContent = titre; $('btexte').textContent = Decouverte.fin() || texte; $('bpoints').textContent = `+ ${pluriel(n, 'point')}`;
  for (const [nom, v] of [['Durée', minutes(chrono)], ['Monstres balayés', nombre(tues)], ['Meilleur DPS', nombre(R.pic)], ['Dégâts infligés', nombre(total)], ['Dégâts reçus', nombre(subis)], ['Soins reçus', nombre(somme(R.soins))]]) { const c = e(Y, 'div'); e(c, 'b', '', v); e(c, 'span', '', nom); }
  for (const [k, v] of D) { const [nom, im] = nomSource(k), l = e(Z, 'li'), i = e(l, 'img'); i.src = `img/${im}.webp`; i.alt = ''; e(l, 'span', 'n', armes[k] ? `${nom} (niv. ${armes[k]})` : nom); e(l, 'b', '', `${Math.round(v / total * 100)} %`); e(e(l, 'i', 'jauge'), 'i').style.width = v / D[0][1] * 100 + '%'; }
  if (fin === 'mort' && R.dernier) e(X, 'p', 'fatal', `Coup fatal : ${nomEnnemi(R.dernier)}`); const L = parNom(R.recus).slice(0, 3);
  e(X, 'p', '', L.length ? `Ce qui t'a fait le plus mal : ${L.map(([k, v]) => `${k} (${Math.round(v / subis * 100)}\u00a0%)`).join(', ')}.` : 'Aucun coup reçu.');
  $('ecran').hidden = $('choix').hidden = $('forge').hidden = $('arbre').hidden = true; $('bilan').hidden = false; $('bilan').scrollTop = 0; verrouArbre = performance.now() + 600; $('versArbre').focus({ preventScroll: true });
}
$('versArbre').addEventListener('click', () => { if (performance.now() < verrouArbre) return; $('bilan').hidden = true; ouvrirArbre($('btitre').textContent, bilan()); });
$('rejouer2').addEventListener('click', () => { if (performance.now() < verrouArbre) return; Son.demarrer(); choisirArme(); });

// ================= Arme de départ =================
let monArme = 'maillet', pieges = [], pluies = [], avantArmurerie = null; try { const v = localStorage.getItem('pattes-arme'); if (DEPARTS[v]) monArme = v; } catch (e) { /* maillet par défaut */ }
function creerArmurerie() {
  for (const k of ORDRE_PERSOS) {
    const D = DEPARTS[k], b = document.createElement('button'); b.type = 'button'; b.className = 'carte'; b.id = 'arme_' + k; b.style.setProperty('--i', ORDRE_PERSOS.indexOf(k));
    const e = (t, c, s) => { const x = document.createElement(t); x.className = c; if (s) x.textContent = s; b.append(x); return x; }; e('span', 'etat', D.style); const im = e('img', 'dessin'); im.src = `img/${D.perso}.webp`; im.alt = ''; e('strong', 'nom', D.nom); e('span', 'famille oui ' + D.famille, `Armes ${{ contact: 'de contact', distance: 'à distance', magie: 'de magie' }[D.famille]} +${Math.round((BONUS_FAMILLE - 1) * 100)}\u00a0%`); e('span', 'texte', D.texte); e('span', 'duo', `Ultime, ${D.ultime.nom}`).append(Object.assign(document.createElement('i'), { textContent: ` : ${D.ultime.texte}` }));
    b.onclick = () => { if (performance.now() < verrouArbre) return; monArme = k; try { localStorage.setItem('pattes-arme', k); } catch (x) { /* choix oublié au rechargement */ } $('armurerie').hidden = true; partie(); }; $('rayonArmes').append(b);
  }
}
function choisirArme() { avantArmurerie = ['ecran', 'arbre', 'bilan'].find(i => !$(i).hidden); if (avantArmurerie) $(avantArmurerie).hidden = true; $('armurerie').hidden = false; verrouArbre = performance.now() + 250; $('arme_' + monArme).focus(); }
function quitterArmurerie() { $('armurerie').hidden = true; $(avantArmurerie || 'ecran').hidden = false; const b = boutonsMenu()[0]; if (b) b.focus(); }

// ================= Arc de ronces =================
function tirerFleche(a, p, o = {}) { const h = heros; tirs.push(Object.assign({ k: 'fleche', src: 'base', p, x: h.x + Math.cos(a) * 60, y: h.y + Math.sin(a) * 40, z: 62, a, vx: Math.cos(a) * 1650, vy: Math.sin(a) * 1650, reste: 0.62, r: 30, t: 0, perce: 3, recul: 160, vus: new Set() }, o)); }
function volerFleche(t) {
  if (Math.random() < (t.grosse ? 0.9 : 0.35)) Fx.braises(t.x, t.y - t.z, 8, 1, t.grosse ? '255,220,90' : '190,255,110');
  for (const m of [...monstres]) if (t.reste > 0 && !m.mort && m.apparition <= 0 && !t.vus.has(m) && dist(t, m) < t.r + m.r) {
    if (!t.vus.size) { Son.jouer('touche'); if (t.grosse) { arret = 0.04; Fx.secouer(10); } }
    t.vus.add(m); blesser(m, t.p, t.x - t.vx * 0.05, t.y - t.vy * 0.05, { recul: t.recul, etourdit: t.etourdit, effets: t.effets }); if (t.grosse) Fx.entaille(m.x, m.y, 60, 300, t.a, '255,225,110', 0.2); if (t.vus.size >= t.perce) t.reste = 0;
  }
  for (const d of decor) if (d.vie > 0 && dist(t, d) < t.r + (d.r || 14)) { casser(d); if (!d.herbe && !d.bois && !t.grosse) t.reste = 0; }
  if (!dedans(t.x, t.y, true)) t.reste = Math.min(t.reste, 0.06);
}
function majArc(dt) {
  for (const q of pieges) { q.t += dt; q.tic -= dt; if (q.tic > 0) continue; q.tic = 0.5; source = 'ronces'; for (const m of [...monstres]) if (!m.mort && m.apparition <= 0 && H(m.x - q.x, (m.y - q.y) * PERSPECTIVE) < q.r + m.r * 0.5) { if (!m.c.boss) m.pris = Math.max(m.pris, 0.6); blesser(m, POUVOIRS.ronces.puissance, m.x, m.y, {}); } }
  pieges = pieges.filter(q => q.t < POUVOIRS.ronces.duree);
  for (const q of pluies) {
    q.t += dt; let c = null, d = 900; for (const m of monstres) if (!m.mort && m.apparition <= 0 && dist(m, q) < d) { d = dist(m, q); c = m; } if (c && d > 30) { q.x += (c.x - q.x) / d * PLUIE.suivi * dt; q.y += (c.y - q.y) / d * PLUIE.suivi * dt; }
    q.tic -= dt; if (q.tic > 0) continue; q.tic += PLUIE.pas; source = q.src; frapper(q.x, q.y, q.r, 0, 360, q.p, { recul: 40 }); Fx.secouer(6); Son.jouer('coup');
    for (let i = 0; i < 4; i++) { const a = al(0, TAU), k = Math.sqrt(Math.random()) * q.r, X = q.x + Math.cos(a) * k, Y = q.y + Math.sin(a) * k / PERSPECTIVE; Fx.onde(X, Y, 80, '255,220,90', 0.3, 12); Fx.cailloux(X, Y, 2, 260); Fx.etincelles(X, Y, 10, 4, '255,230,120', 380); }
  }
  pluies = pluies.filter(q => q.t < PLUIE.duree);
}
function dessinerPieges() { // au sol, sous les personnages
  const im = img.p_ronces; for (const q of pieges) {
    const k = Math.min(1, q.t / 0.16), a = Math.min(1, (POUVOIRS.ronces.duree - q.t) / 0.4), R = q.r * (1.25 - 0.25 * k); g.globalAlpha = 0.28 * a; g.fillStyle = '#3f7a10'; g.beginPath(); g.ellipse(q.x, q.y, R, R / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalAlpha = 0.9 * a; g.strokeStyle = '#c9ff5a'; g.lineWidth = 5; g.stroke();
    g.globalAlpha = a; for (let i = 0; i < 7; i++) { const u = i / 7 * TAU + 0.4, d = i ? 0.66 * R : 0, X = q.x + Math.cos(u) * d, Y = q.y + Math.sin(u) * d / PERSPECTIVE, w = R * (i ? 0.62 : 0.85) * k, h = w * im.height / im.width; g.drawImage(im, X - w / 2, Y - h * 0.6, w, h); }
    g.globalAlpha = 1;
  }
  for (const q of pluies) { const p = 0.5 + 0.5 * Math.sin(temps * 14); g.globalAlpha = 0.2; g.fillStyle = '#ffe27a'; g.beginPath(); g.ellipse(q.x, q.y, q.r, q.r / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalAlpha = 0.6 + 0.3 * p; g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.stroke(); g.globalAlpha = 1; }
}
function dessinerPluies() {
  const im = img.p_fleche; for (const q of pluies) for (const f of q.L) {
    const u = (f.t + q.t * 2.6) % 1, n = Math.floor(f.t + q.t * 2.6), a = f.a + n * 2.4, X = q.x + Math.cos(a) * f.q * q.r, Y = q.y + Math.sin(a) * f.q * q.r / PERSPECTIVE, z = (1 - Math.min(1, u / 0.6)) * 900; if (q.t < 0.2 && u > 0.6) continue;
    g.save(); g.translate(X + z * 0.22, Y - z); g.rotate(Math.PI / 2 + 0.22); g.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1; if (u < 0.6) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,220,90,.35)'; g.fillRect(-230, -5, 200, 10); g.globalCompositeOperation = 'source-over'; } g.drawImage(im, -112, -22, 120, 120 * im.height / im.width); g.restore();
  }
}
function dessinerFleche(t) {
  const feu = t.effets && acquis.orbefeu, im = img[t.dessin ? t.dessin : feu ? 'i_fleche_feu' : t.effets && acquis.gros > 1 ? 'i_fleche_or' : 'p_fleche'], w = (t.grosse ? 205 : 118) * (t.taille || 1), h = w * im.height / im.width, c = feu ? '255,150,50' : t.effets && acquis.sang ? '255,110,110' : t.grosse ? '255,215,80' : t.dessin ? '120,190,255' : '190,255,100', L = Math.min(1, t.t / 0.1) * (t.grosse ? 360 : 190); if (!t.grosse) ombre(t.x, t.y, 18, 0.25);
  g.save(); g.translate(t.x, t.y - t.z); g.rotate(t.a); g.globalCompositeOperation = 'lighter'; const d = g.createLinearGradient(-L, 0, 0, 0); d.addColorStop(0, `rgba(${c},0)`); d.addColorStop(1, `rgba(${c},.85)`); g.fillStyle = d; g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, -h * 0.42); g.lineTo(0, h * 0.42); g.fill(); g.globalCompositeOperation = 'source-over'; g.drawImage(im, -w * 0.7, -h / 2, w, h); g.restore();
  g.globalCompositeOperation = 'lighter'; Fx.lueur(g, t.x + Math.cos(t.a) * w * 0.25, t.y - t.z + Math.sin(t.a) * w * 0.25, t.grosse ? 95 : 48, c, 0.7);
}
function dessinerLame(t) { // lame de feuille : verte, en rotation
  if (t.dessin) { const f = img[t.dessin], h = 92, w = h * f.width / f.height; ombre(t.x, t.y, 14, 0.25); g.save(); g.translate(t.x, t.y - t.z); g.rotate(Math.atan2(t.vy, t.vx) + Math.PI / 2); g.drawImage(f, -w / 2, -h / 2, w, h); g.restore(); return; }
  const r = t.r * 1.15; ombre(t.x, t.y, 14, 0.25); g.save(); g.translate(t.x, t.y - t.z); g.rotate(t.t * 16 + t.vx * 0.01); g.fillStyle = t.src === 'automne' ? '#ff8a1f' : '#8fe03a'; g.strokeStyle = t.src === 'automne' ? '#7a2c08' : '#2f6a12'; g.lineWidth = 4; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.75, r, 0); g.quadraticCurveTo(0, r * 0.75, -r, 0); g.stroke(); g.fill(); g.strokeStyle = 'rgba(255,255,220,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-r * 0.8, 0); g.lineTo(r * 0.8, 0); g.stroke(); g.restore();
  g.globalCompositeOperation = 'lighter'; Fx.lueur(g, t.x, t.y - t.z, 62, t.src === 'automne' ? '255,150,40' : '150,255,70', 0.6);
}

// ================= Bâton fleuri =================
let totems = []; const PETALES = ['#4aa3ff', '#2a62e8', '#bfe4ff', '#ffd23f'], BLEU = '110,190,255';
function lancerRosee(x, y, a, p, eclat, o = {}) { tirs.push(Object.assign({ k: 'rosee', src: 'base', p, eclat, x, y, z: 70, a, v: 880, vx: Math.cos(a) * 880, vy: Math.sin(a) * 880 / PERSPECTIVE, reste: 1.15, r: 26, t: 0, recul: 140 }, o)); }
function volerRosee(t) {
  if (Math.random() < (t.grosse ? 0.9 : 0.5)) Fx.braises(t.x, t.y - t.z, 10, 1, BLEU);
  casserAutour(t.x, t.y, t.r); let c = null, d = 620; for (const m of monstres) if (!m.mort && m.apparition <= 0) { const q = dist(t, m); if (q < t.r + m.r) { eclaterRosee(t); return; } const b = Math.atan2((m.y - t.y) * PERSPECTIVE, m.x - t.x), e = Math.abs(Math.atan2(Math.sin(b - t.a), Math.cos(b - t.a))); if (q < d && e < 1.5) { d = q; c = b; } }
  if (c !== null) { const e = Math.atan2(Math.sin(c - t.a), Math.cos(c - t.a)); t.a += borne(e, -0.13, 0.13); t.vx = Math.cos(t.a) * t.v; t.vy = Math.sin(t.a) * t.v / PERSPECTIVE; }
  if (t.reste <= 0 || !dedans(t.x, t.y)) eclaterRosee(t);
}
function eclaterRosee(t) {
  const r = t.eclat * ampleur() * talent('zoneMagie'); t.reste = 0; source = t.src; frapper(t.x, t.y, r, 0, 360, t.p, { recul: t.recul, effets: t.effets });
  Fx.boule(t.x, t.y, t.z * 0.6, r * 0.8, BLEU, 0.24); Fx.onde(t.x, t.y, r, '150,215,255', 0.35, t.grosse ? 26 : 14); Fx.feuilles(t.x, t.y, 40, t.grosse ? 18 : 5, t.grosse ? 420 : 260, PETALES); Son.jouer(t.grosse ? 'cristal' : 'touche');
  if (t.grosse) { Fx.secouer(11); arret = 0.04; Fx.onde(t.x, t.y, r * 0.6, '255,235,150', 0.4, 16); }
}
function planterTotem() {
  const h = heros, r = TOTEM.rayon * ampleur(); if (totems.length >= 1 + talent('totemPlus')) totems.shift(); totems.push({ x: h.x + h.dir * 62, y: h.y + 4, r, t: 0, tic: 0.35 });
  source = 'totem'; frapper(h.x, h.y, r, 0, 360, TOTEM.choc, { recul: 380, etourdit: TOTEM.etourdit });
  Son.jouer('racines'); Son.jouer('cristal'); Fx.onde(h.x, h.y, r * 1.1, BLEU, 0.55, 40); Fx.onde(h.x, h.y, r * 0.6, '255,235,150', 0.4, 20); Fx.colonne(h.x + h.dir * 62, h.y, 80, 620, BLEU, 0.7); Fx.feuilles(h.x, h.y, 20, 30, 520, PETALES); Fx.cailloux(h.x, h.y, 10, 380); Fx.secouer(15); arret = 0.05;
}
function majFleurs(dt) {
  for (const q of totems) {
    q.t += dt; q.tic -= dt * cadence(); if (q.tic > 0) continue; q.tic = TOTEM.pas; q.bat = 0.25;
    const L = monstres.filter(m => !m.mort && m.apparition <= 0 && dist(m, q) < TOTEM.portee).sort((a, b) => dist(a, q) - dist(b, q));
    for (const m of L.slice(0, TOTEM.tirs)) lancerRosee(q.x, q.y, Math.atan2((m.y - q.y) * PERSPECTIVE, m.x - q.x), TOTEM.puissance, TOTEM.eclat, { src: 'totem', z: 118 });
    if (dist(heros, q) < q.r && heros.vie > 0 && heros.vie < heros.vieMax) { soigner(heros.vieMax * TOTEM.soin, 'fleurs'); Fx.braises(heros.x, heros.y - 30, 40, 5, '140,255,160'); }
  }
  for (const q of totems) q.bat = Math.max(0, (q.bat || 0) - dt); totems = totems.filter(q => q.t < TOTEM.duree);
}
function dessinerFloraisons() { // au sol : cercles de soin des totems et lotus géant
  for (const q of totems) { const a = Math.min(1, q.t / 0.2, (TOTEM.duree - q.t) / 0.4); g.globalAlpha = 0.16 * a; g.fillStyle = '#5fb4ff'; g.beginPath(); g.ellipse(q.x, q.y, q.r, q.r / PERSPECTIVE, 0, 0, TAU); g.fill(); g.globalAlpha = 0.8 * a; g.strokeStyle = '#d8f0ff'; g.lineWidth = 5; g.setLineDash([34, 20]); g.lineDashOffset = -temps * 60; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
}
function dessinerTotem(q) {
  const im = img.p_totem, k = Math.min(1, q.t / 0.18), f = Math.min(1, (TOTEM.duree - q.t) / 0.3), h = 185 * (1 + 0.5 * (q.bat || 0)), w = 185 * im.width / im.height; ombre(q.x, q.y, 48, 0.4); sprite(im, q.x, q.y + 10, w, h * k * f, 0.5, false);
  g.globalCompositeOperation = 'lighter'; Fx.lueur(g, q.x, q.y - h * 0.78 * k * f, 90 + 180 * (q.bat || 0), BLEU, 0.55 * f); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function dessinerRosee(t) {
  const im = img.p_rosee, w = (t.grosse ? 104 : 56) * (t.taille || 1) * Math.min(1, 0.5 + t.t * 6), Y = t.y - t.z; ombre(t.x, t.y, w * 0.3, 0.25); const L = t.grosse ? 230 : 130, a = Math.atan2(t.vy, t.vx);
  g.save(); g.translate(t.x, Y); g.rotate(a); g.globalCompositeOperation = 'lighter'; const d = g.createLinearGradient(-L, 0, 0, 0); d.addColorStop(0, `rgba(${BLEU},0)`); d.addColorStop(1, `rgba(${BLEU},.8)`); g.fillStyle = d; g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, -w * 0.42); g.lineTo(0, w * 0.42); g.fill(); g.globalCompositeOperation = 'source-over'; g.rotate(t.t * 8); g.drawImage(im, -w / 2, -w / 2, w, w * im.height / im.width); g.restore();
  g.globalCompositeOperation = 'lighter'; Fx.lueur(g, t.x, Y, w * 0.95, t.effets && acquis.orbefeu ? '255,130,40' : t.effets && acquis.orbefoudre ? '200,190,255' : BLEU, 0.6);
}

// ================= Armes de départ =================
// Elles attaquent toutes seules, au rythme de leur délai. « Coup de géant » les grossit, et les effets de classe s'y ajoutent.
let reparation = []; // secondes avant qu'un bouclier tournant resserve
const grossir = () => bonus('gros'), forceGros = () => 1 + 0.15 * (acquis.gros || 0), resistance = () => talent('armure') * DEPARTS[monArme].resiste * bonus('cuir') * (aForte('defense') ? FORTES.resiste : 1);
function gesticuler(a, pose, d) { const h = heros; if (h.sort || h.roule > 0) return; h.geste = pose; h.tGeste = d; h.angle = a; if (Math.abs(Math.cos(a)) > 0.12) h.dir = Math.cos(a) < 0 ? -1 : 1; }
const plusProche = r => proche(r).sort((a, b) => dist(a, heros) - dist(b, heros))[0];
// Sans ennemi à portée, l'arme de départ se tourne vers le vase, la caisse ou le coffre le plus proche
const aCasser = r => decor.filter(d => d.bois && !d.casse && dist(d, heros) < r + d.r).sort((a, b) => dist(a, heros) - dist(b, heros))[0];
function balayer(l, p) {
  const h = heros, A = ARMES.hache, r = A.rayon(l) * ampleur() * grossir() * talent('orbite'), c = plusProche(r + 60) || aCasser(r); if (!c) { minuteurs.hache = 0.1; return; }
  const a = Math.atan2(c.y - h.y, c.x - h.x), s = (A.sens = -(A.sens || 1)), o = A.angle * Math.PI / 180; gesticuler(a, s > 0 ? 'a_fin' : 'h_hit', 0.22);
  const n = frapper(h.x, h.y, r, a, A.angle, p * forceGros(), { recul: 330, effets: true }); coupsHache.push({ a0: a - o / 2 * s, a1: a + o / 2 * s, r, t: 0 });
  Fx.arc({ suit: h, haut: 58, r: r * 0.95, plat: 0.66, a0: a - o / 2 * s, a1: a + o / 2 * s, trace: 0.13, d: 0.32, c: '255,196,50' }); Son.jouer('coup'); if (n) { Son.jouer('touche'); Fx.secouer(Math.min(9, 3 + n)); arret = Math.max(arret, 0.018); }
}
function tirerArc(l, p) {
  const h = heros, A = ARMES.arc, c = plusProche(900) || aCasser(420); if (!c) { minuteurs.arc = 0.1; return; }
  const a = Math.atan2(c.y - h.y, c.x - h.x), n = A.n(l), k = grossir(); gesticuler(a, 'c_tir', 0.16);
  for (let i = 0; i < n; i++) tirerFleche(a + (i - (n - 1) / 2) * A.ouv, p * forceGros(), { src: 'arc', perce: A.perce + Math.floor(l / 3), r: 30 * k, taille: k, effets: true }); Son.jouer('coup'); Fx.boule(h.x + Math.cos(a) * 70, h.y + Math.sin(a) * 46, 62, 60, '255,225,110', 0.14);
}
function lancerOrbe(l, p) {
  const h = heros, A = ARMES.baguette, L = proche(850).sort((a, b) => dist(a, h) - dist(b, h)), v = L.length ? null : aCasser(420); if (v) L.push(v); if (!L.length) { minuteurs.baguette = 0.1; return; } const n = A.n(l), k = grossir(), a0 = Math.atan2(L[0].y - h.y, L[0].x - h.x); gesticuler(a0, 'c_tir', 0.18);
  for (let i = 0; i < n; i++) { const c = L[i % L.length], a = Math.atan2((c.y - h.y) * PERSPECTIVE, c.x - h.x) + (i - (n - 1) / 2) * 0.22; lancerRosee(h.x + Math.cos(a) * 80, h.y + Math.sin(a) * 50, a, p * forceGros(), A.eclat * k, { src: 'baguette', r: 26 * k, taille: k, effets: true }); } Son.jouer('coup');
}
// Effets de classe posés par l'arme de départ. v = dégâts du coup
let tFoudre = 0;
function poserEffets(m, v, puissance, part) { // part = 1 pour l'arme de départ, moins pour les autres
  const q = k => acquis[k] || 0, plaies = 1 + talent('plaies'), w = v * part;
  if (q('sang')) { m.sang = { t: 4, tic: m.sang ? m.sang.tic : undefined, v: Math.min((m.sang ? m.sang.v : 0) + w * EFFETS.sang * q('sang') * plaies, Math.max(m.sang ? m.sang.v : 0, w * EFFETS.sang * q('sang') * plaies * 4)), s: source }; if (part === 1 || Math.random() < 0.3) Fx.etincelles(m.x, m.y, m.h * 0.5, 4, '255,60,70', 260); }
  if (q('poison')) m.poison = { t: 5, tic: m.poison ? m.poison.tic : undefined, v: Math.max(m.poison ? m.poison.v : 0, w * EFFETS.poison * q('poison') * plaies), s: source };
  const f = q('orbefeu') * talent('brulure') * (aForte('feu') ? FORTES.degats : 1); if (f) { enflammer(m, w * EFFETS.feu * f); const o = monstres.find(o => o !== m && !o.mort && o.apparition <= 0 && !o.flamme && dist(o, m) < 170); if (o) enflammer(o, w * EFFETS.feu * f * 0.6); }
  if (q('orbeglace')) { m.gel = Math.max(m.gel || 0, m.c.boss ? 0.8 : 1.6); if (part === 1 || Math.random() < 0.3) Fx.glace(m.x, m.y, m.r * 1.1, 3, 0.5); }
  if (q('orbefoudre') && tFoudre <= 0) { tFoudre = part === 1 ? 0.1 : EFFETS.pause; ricocher(m, puissance * EFFETS.foudre * (part === 1 ? 1 : 0.8) * (aForte('foudre') ? FORTES.degats : 1)); }
}
function enflammer(m, v) { m.flamme = { t: 3, tic: m.flamme ? m.flamme.tic : undefined, v: Math.max(m.flamme ? m.flamme.v : 0, v), s: source }; Fx.flamme(m.x, m.y - m.z - m.h * 0.3, m.r * 0.5, 2, 26); }
function ricocher(m, v) { // orbe électrique : l'éclair saute de voisin en voisin
  const n = acquis.orbefoudre || 0; if (!n) return; const s = source; let a = m; const V = new Set([m]);
  for (let i = 0; i < 1 + n; i++) { let b = null, d = 340; for (const o of monstres) if (!o.mort && o.apparition <= 0 && !V.has(o) && dist(o, a) < d) { d = dist(o, a); b = o; } if (!b) break; V.add(b); Fx.foudre(a.x, a.y - a.h * 0.45, b.x, b.y - b.h * 0.45, '190,220,255', 0.26); a = b; source = s; blesser(b, v, b.x, b.y, { sec: true }); }
  Son.jouer('eclair');
}
const COULEURS_EFFETS = { sang: ['#ff5a68', '255,60,70'], poison: ['#a6ff3d', '150,255,60'], flamme: ['#ffa04a', '255,140,40'] };
function majEffets(m, dt) { // faux si le monstre vient de mourir de ses blessures
  for (const k in COULEURS_EFFETS) {
    const q = m[k]; if (!q) continue; q.t -= dt; q.tic = (q.tic ?? 0.5) - dt; if (Math.random() < 0.12) { if (k === 'flamme') Fx.flamme(m.x, m.y - m.z - m.h * 0.35, m.r * 0.6, 1, 24); else Fx.braises(m.x, m.y - m.h * 0.4, m.r * 0.6, 1, COULEURS_EFFETS[k][1]); }
    if (q.tic <= 0) { q.tic += 0.5; const v = Math.round(q.v * fragile(m)); source = q.s; compterDegats(m, v); mesures.d += v; m.vie -= v; m.vu = 1; if (!tactile && Math.random() < 0.5) Fx.texte(nombre(v), m.x, m.y - m.z - m.h * 0.7, { r: 22, c: COULEURS_EFFETS[k][0], d: 0.6 }); if (m.vie <= 0) { tuer(m, 0, 0); return false; } }
    if (q.t <= 0) m[k] = null;
  }
  return true;
}
const affaibli = qui => { const t = qui.split(':')[0]; let d = 1e9, c = null; for (const m of monstres) if (m.type === t && dist(m, heros) < d) { d = dist(m, heros); c = m; } return !!(c && c.poison); };
// Un bouclier tournant arrête le coup, puis se répare
function pareBouclier() {
  const l = niveauArme('boucliers'); if (!l) return false; const n = ARMES.boucliers.n(l), i = Array.from({ length: n }, (_, j) => j).find(j => !(reparation[j] > 0)); if (i === undefined) return false;
  reparation[i] = ARMES.boucliers.repare(l) / talent('bouclierVite'); const h = heros, p = positionsArmes().find(q => q.k === 'boucliers' && q.i === i) || h; h.invul = 0.45; Son.jouer('cristal'); Fx.onde(p.x, p.y, 130, '150,255,160', 0.4, 26); Fx.etincelles(p.x, p.y, 56, 18, '200,255,190', 480); Fx.texte('Bloqué !', h.x, h.y - 160, { r: 34, c: '#a8ffc4', d: 0.8 }); return true;
}
let coupsHache = [];
function dessinerHache() { // la hache suit son balayage
  for (const c of coupsHache) { const u = Math.min(1, c.t / 0.17), a = c.a0 + (c.a1 - c.a0) * u, f = img.i_hache, h = heros, w = c.r * 0.62, q = c.r * 0.62; g.save(); g.globalAlpha = c.t > 0.17 ? Math.max(0, 1 - (c.t - 0.17) / 0.08) : 1; g.translate(h.x + Math.cos(a) * q, h.y - 58 + Math.sin(a) * q * 0.66); g.rotate(Math.atan2(Math.sin(a) * 0.66, Math.cos(a)) + Math.PI / 4); g.drawImage(f, -w / 2, -w * f.height / f.width / 2, w, w * f.height / f.width); g.restore(); }
}
function majDepart(dt) { for (const c of coupsHache) c.t += dt; coupsHache = coupsHache.filter(c => c.t < 0.25); for (let i = 0; i < reparation.length; i++) if (reparation[i] > 0 && (reparation[i] -= dt) <= 0) { Son.jouer('gland'); } }

// ================= Pouvoirs de l'arbre =================
// Ils se lancent tout seuls, dès que la compétence est prise et qu'un monstre est à portée
let attentes = {};
function chargerSeve(n) { if (!heros.mort) heros.seve = Math.min(100, heros.seve + n * talent('seveVite')); }
// Bonus de l'arbre qui dépendent de la cible ou de la vie du chat
function coupTalent(m) {
  let k = 1; if (m.vie < m.vieMax * 0.3) k += talent('achever'); if (heros.vie > heros.vieMax * 0.7) k += talent('serein');
  if (familleDe(source) === 'distance' && dist(m, heros) > LOIN) k += talent('loin');
  if (ARMES[source] && (ARMES[source].tours || ARMES[source].auto) && Math.random() < talent('etourdir')) m.etourdi = Math.max(m.etourdi, m.c.boss ? 0.2 : 0.9);
  return k;
}
function poserRonces(x, y) { pieges.push({ x, y, r: POUVOIRS.ronces.rayon * ampleur(), t: 0, tic: 0.1 }); Son.jouer('racines'); Fx.onde(x, y, 180, '170,240,80', 0.4, 20); }
// Pendant la roulade : Cartox perd sa protection, et avec la compétence le chat renverse tout
function percuter() {
  const h = heros, b = talent('belier');
  for (const m of [...monstres]) if (!m.mort && m.apparition <= 0 && !h.percutes.has(m) && dist(m, h) < m.r + 62) {
    h.percutes.add(m);
    if (m.type === 'cartox') { m.etourdi = 3; m.arme = 0; if (m.zone) m.zone.fini = true; Fx.texte('Protection cassée !', m.x, m.y - m.h, { r: 38, c: '#9dff5a', d: 1.2, vx: 0 }); Fx.onde(m.x, m.y, 240, '90,190,255', 0.5, 34); Son.jouer('gros'); Fx.secouer(10); }
    if (b) { source = 'belier'; blesser(m, POUVOIRS.belier.puissance * b, h.x, h.y, { recul: 620 }); Son.jouer('touche'); }
  }
}
function briserBouclier() { const h = heros; h.bouclier = false; attentes.bouclier = POUVOIRS.bouclier.delai / talent('bouclierVite'); h.invul = 0.7; Son.jouer('cristal'); Fx.onde(h.x, h.y, 220, '150,255,190', 0.45, 34); Fx.etincelles(h.x, h.y, 60, 24, '190,255,210', 560); Fx.texte('Bloqué !', h.x, h.y - 160, { r: 38, c: '#a8ffc4', d: 0.9 }); }
const LANCERS = {
  seisme() {
    const S = POUVOIRS.seisme, h = heros, r = S.rayon * ampleur(); if (!proche(r).length) return 0; source = 'seisme'; frapper(h.x, h.y, r, 0, 360, S.puissance, { recul: 480, etourdit: S.etourdit });
    Son.jouer('enorme'); Fx.boule(h.x, h.y, 30, r * 0.8, '255,190,40', 0.4); Fx.fissure(h.x, h.y, r * 0.9); Fx.onde(h.x, h.y, r * 1.1, '255,170,40', 0.6, 46); Fx.cailloux(h.x, h.y, 26, 620); Fx.fumee(h.x, h.y, 16, '205,184,130', 60, 560); Fx.secouer(17); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; Fx.colonne(h.x + Math.cos(a) * r * 0.6, h.y + Math.sin(a) * r * 0.4, 32, 320, '255,186,60', 0.55); }
    return S.delai / talent('seismeVite');
  },
  volee() {
    const V = POUVOIRS.volee, h = heros, c = proche(900).sort((a, b) => dist(a, h) - dist(b, h))[0]; if (!c) return 0; const a = Math.atan2(c.y - h.y, c.x - h.x), n = V.n + talent('voleePlus') + talent('projectile');
    for (let i = 0; i < n; i++) tirerFleche(a + (i - (n - 1) / 2) * V.ouv, V.puissance, { src: 'volee', perce: V.perce }); Son.jouer('lancer'); Fx.boule(h.x + Math.cos(a) * 70, h.y + Math.sin(a) * 46, 62, 110, '255,225,110', 0.16); return V.delai / talent('vif_distance');
  },
  pluie() {
    const P = POUVOIRS.pluie, L = proche(900); if (!L.length) return 0; const c = L[Math.floor(Math.random() * L.length)];
    pluies.push({ src: 'pluie', p: P.puissance, x: c.x, y: c.y, r: P.rayon * ampleur(), t: 0, tic: 0.45, L: Array.from({ length: 30 }, () => ({ a: al(0, TAU), q: Math.sqrt(Math.random()), t: al(0, 1) })) }); Son.jouer('vague'); return P.delai / talent('vif_distance');
  },
  totem() { if (!proche(700).length) return 0; planterTotem(); return POUVOIRS.totem.delai / talent('vif_magie'); },
  orbes() {
    const O = POUVOIRS.orbes, h = heros, L = proche(800).sort((a, b) => dist(a, h) - dist(b, h)); if (!L.length) return 0; const n = O.n + talent('orbesPlus');
    for (let i = 0; i < n; i++) { const c = L[i % L.length], a = Math.atan2((c.y - h.y) * PERSPECTIVE, c.x - h.x) + (i - (n - 1) / 2) * 0.3; lancerRosee(h.x + Math.cos(a) * 60, h.y + Math.sin(a) * 40, a, O.puissance, O.eclat, { src: 'orbes' }); } Son.jouer('coup'); return O.delai / talent('vif_magie');
  },
};
function majPouvoirs(dt) {
  if (!combat) return; const h = heros;
  for (const k in LANCERS) if (talent(k)) { attentes[k] = (attentes[k] ?? 1) - dt * cadence(); if (attentes[k] <= 0) attentes[k] = LANCERS[k]() || 0.3; }
  if (talent('bouclier') && !h.bouclier) { attentes.bouclier = (attentes.bouclier ?? 0) - dt; if (attentes.bouclier <= 0) { h.bouclier = true; Son.jouer('gland'); Fx.onde(h.x, h.y, 150, '150,255,190', 0.4, 18); } }
}
function dessinerBouclier() { // bulle verte autour du chat
  const h = heros; if (!h.bouclier || h.mort) return; const y = h.y - 62 - h.z, r = 92 + 3 * Math.sin(temps * 5), d = g.createRadialGradient(h.x, y, r * 0.55, h.x, y, r); d.addColorStop(0, 'rgba(150,255,190,0)'); d.addColorStop(1, 'rgba(150,255,190,.5)');
  g.fillStyle = d; g.beginPath(); g.arc(h.x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(225,255,235,.95)'; g.lineWidth = 4; g.stroke(); g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(h.x, y, r * 0.84, -2.5, -1.8); g.stroke();
}

// ================= Fin de partie =================
const gagnes = () => enPoints(niveauChat - 1); // tous les niveaux gagnés, même quand le chat tombe
function terminer(garde, titre, texte, fin) { fermerManche(); garderPartie(fin); memoire.total += garde; memoire.vague = Math.max(memoire.vague, faille * FAILLE.manches + vague); memoire.parties++; garderMemoire(); etat = 'perdu'; try { Son.pause(false); Son.fond('titre'); Son.danger(false); ouvrirBilan(titre, texte, garde, fin); } catch (e) { console.error(e); panneau(titre, texte, 'Rejouer', false); } } // quoi qu'il arrive, un écran de fin s'affiche
const bilan = () => `${faille ? nomFaille(faille) + ', manche' : 'Manche'} ${Math.min(vague, FAILLE.manches)}, niveau ${niveauChat}, ${nombre(tues)} monstres balayés.`;
function finir() { terminer(gagnes(), `${monArme === 'hibou' ? 'Le hibou' : 'Le chat'} fait la sieste`, bilan(), 'mort'); }
// Les 50 manches sont passées : tous les points, une prime, et la Faille suivante s'ouvre
function terminerJeu() {
  const n = enPoints(niveauChat - 1 + FAILLE.prime), f = faille + 1, nouvelle = f > failleOuverte();
  terminer(n, faille ? `${nomFaille(faille)} terminée` : 'Jeu terminé', `${nouvelle ? `La ${nomFaille(f)} est ouverte : tu repars de la manche 1 avec ton arbre, face à des ennemis plus forts, et chaque niveau rapporte ${f + 1} points.` : bilan()}`, 'victoire');
  if (nouvelle) garderDepart(null); Son.jouer('victoire');
}
// Peau de ronces : frappe autour du chat quand il est blessé
function riposter() { const h = heros, p = talent('epines') + (acquis.epines || 0) * BONUS.epines.plus, r = 260 * ampleur(); if (!p) return; const s = source; source = 'epines'; Fx.onde(h.x, h.y, r, '170,240,80', 0.4, 26); for (let i = 0; i < 6; i++) Fx.racine(h.x + Math.cos(i * 1.05) * r * 0.6, h.y + Math.sin(i * 1.05) * r * 0.4, 32, 0.6); frapper(h.x, h.y, r, 0, 360, p, { recul: 420 }); source = s; }
function secondeVie() { if (vies < 1) return false; vies--; const h = heros; soigner(h.vieMax); h.invul = 2.5; Fx.boule(h.x, h.y, 60, 560, '140,255,120', 0.6); Fx.colonne(h.x, h.y, 140, 900, '140,255,120', 1.2); source = 'seconde'; frapper(h.x, h.y, 600, 0, 360, 6, { recul: 1200 }); annoncer('Seconde vie', 2); Son.jouer('victoire'); return true; }

// ================= Écrans et menus =================
function panneau(titre, texte, bouton, aide) { $('gros').textContent = titre; $('texte').textContent = texte; $('jouer').textContent = bouton; $('aide').hidden = !aide; if ($('voirCode')) $('voirCode').hidden = etat === 'pause'; $('chiffres').textContent = ''; $('pauseFusion').hidden = etat !== 'pause' || !fusionPossible(); $('souvenirs').hidden = aide || !memoire.total; $('ecran').className = ''; $('ecran').hidden = false; $('jouer').focus(); }
// cause : ce qui a mis en pause sans qu'on touche au menu, écrit à l'écran pour comprendre une pause surprise
function pause(cause) { if (etat !== 'jeu' || heros.mort) return; etat = 'pause'; Son.pause(true); panneau('Pause', `Manche ${vague}, niveau ${niveauChat}. La horde attend.${cause ? ` ${cause}` : ''}`, 'Reprendre', true); for (const [nom, v, c] of [...chiffres(), ['Chaîne', `+${Math.round(bonusChaine() * 100)} %`, '#ff9f2e']]) { const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = v; b.style.color = c; s.textContent = nom; d.append(b, s); $('chiffres').append(d); } }
function reprendre() { etat = 'jeu'; $('ecran').hidden = $('choix').hidden = $('forge').hidden = $('arbre').hidden = $('bilan').hidden = $('armurerie').hidden = true; if (document.activeElement) document.activeElement.blur(); Son.pause(false); }
$('jouer').addEventListener('click', () => { Son.demarrer(); if (etat === 'pause') reprendre(); else if (etat === 'perdu' || etat === 'titre') choisirArme(); });
// Même navigation partout, au clavier comme à la manette : flèches ou croix, Entrée ou ✕
$('rejouer').addEventListener('click', () => { if (performance.now() < verrouArbre) return; Son.demarrer(); choisirArme(); });
for (const i of ['depart', 'depart2']) $(i).addEventListener('click', () => { garderDepart((departChoisi() + 1) % (failleOuverte() + 1)); Son.jouer('gland'); });
const nommerMusique = () => { $('musique').textContent = `Musique : ${Son.musiqueActive() ? 'oui' : 'non'}`; };
function basculerMusique() { const v = Son.basculerMusique(); nommerMusique(); if (etat === 'jeu') annoncer(v ? 'Musique activée' : 'Musique coupée', 1); }
$('musique').addEventListener('click', () => { Son.demarrer(); basculerMusique(); }); nommerMusique();
$('retour').addEventListener('click', fermerArbre); $('voirArbre').addEventListener('click', () => { Son.demarrer(); ouvrirArbre('Arbre de compétences', 'Tes compétences restent actives à chaque partie.'); });
const boutonsMenu = () => [...document.querySelectorAll('section:not([hidden]) button')].filter(b => !b.disabled && b.offsetParent);
const FLECHES = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
function deplacer(d) { const B = boutonsMenu(), i = B.indexOf(document.activeElement); if (B.length) B[(i + d + B.length) % B.length].focus(); }
function toucheMenu(c) {
  if (!$('armurerie').hidden && c === 'Escape') { quitterArmurerie(); return true; }
  if (!$('arbre').hidden) { if (c === 'Tab') { changerChemin(touches.ShiftLeft ? -1 : 1); return true; } if (FLECHES[c]) { viserBouton(...FLECHES[c]); return true; } if (c === 'Escape' && etat === 'titre') { fermerArbre(); return true; } }
  if (c === 'Escape' && etat === 'pause') reprendre(); else if (c === 'KeyF' && etat === 'pause') fusionLibre(); else if (etat === 'choix' && /^(Digit|Numpad)[1-5]$/.test(c)) { if (choix.forge) { const b = $('farmes').children[+c.slice(-1) - 1]; if (b) b.click(); } else prendre(+c.slice(-1) - 1); }
  else if (etat === 'choix' && c === 'KeyC') changerCartes(); else if (!$('forge').hidden && c === 'Escape') $('fnon').click(); else if (!$('forge').hidden && FLECHES[c]) viserBouton(...FLECHES[c]);
  else if (['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(c)) deplacer(-1); else if (['ArrowRight', 'ArrowDown', 'KeyD', 'KeyS'].includes(c)) deplacer(1); else if (c === 'KeyP' || c === 'Enter' || c === 'Space') { const b = document.activeElement; if (b && b.tagName === 'BUTTON') b.click(); else deplacer(1); } else return false;
  return true;
}
let stickMenu = 0;
function manetteMenu(neuf, s) {
  if (!$('armurerie').hidden) { if (neuf(1)) { quitterArmurerie(); return; } if (neuf(9)) { const b = document.activeElement; if (b && b.tagName === 'BUTTON') b.click(); return; } }
  if (!$('arbre').hidden) {
    for (const [i, d] of [[14, [-1, 0]], [15, [1, 0]], [12, [0, -1]], [13, [0, 1]]]) if (neuf(i)) viserBouton(...d);
    if (H(s[0], s[1]) > 0.55) { if (performance.now() - stickMenu > 230) { stickMenu = performance.now(); if (Math.abs(s[0]) > Math.abs(s[1])) viserBouton(Math.sign(s[0]), 0); else viserBouton(0, Math.sign(s[1])); } } else stickMenu = 0;
    if (neuf(0)) { const b = document.activeElement; if (b && b.tagName === 'BUTTON') b.click(); else viserBouton(0, 1); } if (neuf(1) && etat === 'titre') fermerArbre(); if (neuf(4)) changerChemin(-1); if (neuf(5)) changerChemin(1); if (neuf(9)) $('rejouer').click(); return;
  }
  if (!$('forge').hidden) {
    for (const [i, d] of [[14, [-1, 0]], [15, [1, 0]], [12, [0, -1]], [13, [0, 1]]]) if (neuf(i)) viserBouton(...d); if (neuf(1)) { $('fnon').click(); return; }
    if (H(s[0], s[1]) > 0.55) { if (performance.now() - stickMenu > 230) { stickMenu = performance.now(); if (Math.abs(s[0]) > Math.abs(s[1])) viserBouton(Math.sign(s[0]), 0); else viserBouton(0, Math.sign(s[1])); } } else stickMenu = 0;
    if (neuf(0)) { const b = document.activeElement; if (b && b.tagName === 'BUTTON') b.click(); else viserBouton(0, 1); } return;
  }
  if (etat === 'choix' && neuf(2)) { changerCartes(); return; } if (etat === 'pause' && neuf(8)) { fusionLibre(); return; }
  if (neuf(14) || neuf(12)) deplacer(-1); if (neuf(15) || neuf(13)) deplacer(1); const v = Math.abs(s[0]) > Math.abs(s[1]) ? s[0] : s[1]; if (Math.abs(v) > 0.55) { if (performance.now() - stickMenu > 230) { stickMenu = performance.now(); deplacer(Math.sign(v)); } } else stickMenu = 0;
  if (neuf(0)) { const b = document.activeElement; if (b && b.tagName === 'BUTTON') b.click(); else deplacer(1); } if (neuf(9) && etat !== 'choix') { if (etat === 'pause') reprendre(); else if (!$('bilan').hidden) $('versArbre').click(); else $('jouer').click(); }
}

// ================= Interface de jeu =================
function dessinerArmes(L, B, u) { // niveau, puissance, expérience, puis la grille des armes qui se remplit
  const x = 20 * u, w = 214 * u, k = borne(xp / NIVEAUX.besoin(niveauChat), 0, 1);
  ecrire(`Niv. ${niveauChat}`, x, 34 * u, 38 * u, '#ffe14d', 'left'); const gx = tactile ? L - 20 * u - 50 : x + w, gy = tactile ? 116 * u : 36 * u; if (montre('changer')) { ecrire(nombre(bourse), gx, gy, 24 * u, '#ffe9a6', 'right'); gland(gx - g.measureText(nombre(bourse)).width - 14 * u, gy, 12 * u); } // sur téléphone, les Glands passent sous le compteur de manche
  if (tactile) { const h = heros, q = borne(h.vieVue / h.vieMax, 0, 1); g.fillStyle = '#2b1a0c'; bande(x - 3 * u, 59 * u, w + 6 * u, 31 * u, 12 * u); if (q > 0.05) { g.fillStyle = q < 0.3 ? '#ff4a35' : '#e2513f'; bande(x, 62 * u, w * q, 25 * u, 10 * u); } ecrire(`${nombre(Math.max(0, Math.ceil(h.vie)))} / ${nombre(h.vieMax)}`, x + w / 2, 75 * u, 19 * u); }
  else if (montre('chiffres')) { ecrire(nombre(puissanceVue), x, 74 * u, 29 * u, '#9dff5a', 'left'); g.font = `${29 * u}px "Lilita One", sans-serif`; const l = g.measureText(nombre(puissanceVue)).width; ecrire('puissance', x + l + 9 * u, 77 * u, 16 * u, '#d9ffa8', 'left'); }
  g.fillStyle = '#2b1a0c'; bande(x - 3 * u, 96 * u, w + 6 * u, 17 * u, 8 * u); if (k > 0.02) { g.fillStyle = '#ffd23f'; bande(x, 99 * u, w * k, 11 * u, 5 * u); }
  if (montre('chaine')) dessinerChaine(x, 129 * u, w, u);
  const t = 48 * u, col = tactile && L > B ? 7 : 4, L2 = [...Object.keys(armes).map(a => [ARMES[a].img, armes[a], ARMES[a].nom, a, '#c98a1c', '#7a4208']), ...Object.keys(acquis).map(a => [BONUS[a].img, acquis[a], BONUS[a].nom, a, '#9a5bd0', '#4d2378'])];
  L2.forEach(([im, n, , cle, c1, c2], i) => { const e = eclats[cle] || 0, X = x + t / 2 + (i % col) * (t + 7 * u), Y = 171 * u + Math.floor(i / col) * (t + 7 * u), z = t * (1 + e * 0.4); g.fillStyle = '#2b1a0c'; bande(X - z / 2 - 3 * u, Y - z / 2 - 3 * u, z + 6 * u, z + 6 * u, 10 * u); const d = g.createLinearGradient(0, Y - z / 2, 0, Y + z / 2); d.addColorStop(0, c1); d.addColorStop(1, c2); g.fillStyle = d; bande(X - z / 2, Y - z / 2, z, z, 8 * u); const I = img[im], q = z * 0.86 / Math.max(I.width, I.height); g.drawImage(I, X - I.width * q / 2, Y - I.height * q / 2, I.width * q, I.height * q); if (ARMES[cle] && ARMES[cle].img2) { const J = img[ARMES[cle].img2], r = z * 0.5 / Math.max(J.width, J.height); g.drawImage(J, X - z * 0.46, Y - z * 0.46, J.width * r, J.height * r); } ecrire(String(n), X + z * 0.34, Y + z * 0.32, 18 * u, '#fff'); if (e) { g.globalCompositeOperation = 'lighter'; Fx.lueur(g, X, Y, z * 1.4, '255,220,110', e); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } });
}
// Le bouton « Fusionner », visible tant qu'une fusion est possible, lumineux quand une arme neuve attend : sous la grille des armes, ou sous les Glands au doigt
function dessinerFusionner(L, B, u, ph) {
  if (heros.mort || !fusionPossible()) return; const neuf = neuves().length > 0, h = tactile ? Math.max(38, 46 * u) : 42 * u, T = tactile ? '' : ph ? 'Select' : 'F', f = 24 * u; g.font = `${f}px "Lilita One", sans-serif`;
  const lt = g.measureText('Fusionner').width, lk = T ? g.measureText(T).width + 16 * u : 0, w = lt + (lk ? lk + 10 * u : 0) + 34 * u, n = Object.keys(armes).length + Object.keys(acquis).length;
  const x = tactile ? L - 20 * u - w / 2 : 20 * u + w / 2, y = tactile ? 136 * u + h / 2 : Math.min(B - 190 * u, 171 * u + Math.ceil(n / 4) * 55 * u + 4 * u), p = 0.5 + 0.5 * Math.sin(temps * 4), X = x - w / 2, Y = y - h / 2;
  if (neuf) { g.fillStyle = `rgba(255,225,110,${0.25 + 0.45 * p})`; bande(X - 7 * u, Y - 7 * u, w + 14 * u, h + 14 * u, h / 2 + 7 * u); } g.fillStyle = '#2b1a0c'; bande(X - 3 * u, Y - 3 * u, w + 6 * u, h + 6 * u, h / 2 + 3 * u);
  const d = g.createLinearGradient(0, Y, 0, Y + h); d.addColorStop(0, '#ffe27a'); d.addColorStop(1, '#e8952a'); g.fillStyle = d; bande(X, Y, w, h, h / 2); ecrire('Fusionner', X + 17 * u, y, f, '#fff', 'left');
  if (T) { const kx = X + w - 14 * u - lk; g.fillStyle = '#fff6dc'; bande(kx, y - 14 * u, lk, 28 * u, 8 * u); g.fillStyle = '#2b1a0c'; g.font = `${20 * u}px "Lilita One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T, kx + lk / 2, y + 1 * u); }
  cases.push({ a: 'forge', x, y, r: h / 2, w: w / 2 - h / 2 });
}
const chiffres = () => [['DPS', nombre(moyenne(mesures.degats)), '#ffd23f'], ['Soins / s', nombre(moyenne(mesures.soins)), '#9dff5a'], ['Résistance', `${Math.round((1 - resistance()) * 100)} %`, '#8fd8ff'], ['Esquive', `${Math.round(esquive() * 100)} %`, '#bff4ff']];
function dessinerMesures(L, B, u) { // les chiffres du chat, à droite de l'orbe de vie ; sur téléphone, ils sont dans la pause
  if (tactile || !montre('chiffres')) return; const h = heros, T = chiffres();
  T.push(['Vie', `${nombre(Math.max(0, Math.ceil(h.vie)))} / ${nombre(h.vieMax)}`, '#ff9c8a']); const e = L < 620, x = e ? 20 * u : 148 * u, y = B - (e ? 259 : 137) * u;
  T.forEach(([nom, v, c], i) => { ecrire(nom, x, y + i * 27 * u, 17 * u, '#ffe9a6', 'left'); ecrire(v, x + 96 * u, y + i * 27 * u, 23 * u, c, 'left'); });
}
// Où en est la partie : « Carte 2/5 », ou « Faille niveau 1, carte 2/5 »
const nomCarte = () => `${faille ? `${nomFaille(faille)}, carte` : 'Carte'} ${niveau % ARENES.length + 1}/${ARENES.length}`;
function dessinerVague(L, B, u) {
  const x = L - 20 * u - (tactile ? 50 : 0), b = monstres.some(m => m.c.boss || m.c.elite); g.font = `${24 * u}px "Lilita One", sans-serif`; const total = `/${FAILLE.manches}`, lt = g.measureText(total).width; ecrire(total, x, 38 * u, 24 * u, '#ffe9a6', 'right'); ecrire(`Manche ${Math.min(vague, FAILLE.manches)}`, x - lt - 3 * u, 34 * u, 38 * u, '#fff', 'right');
  const reste = attente > 0 || finArene > 0 ? 0 : resteVague + monstres.length, W = 190 * u; ecrire(attente > 0 ? 'La horde arrive' : reste ? `Encore ${nombre(reste)}` : 'Terminée', x, 70 * u, 20 * u, '#ffe9a6', 'right'); g.fillStyle = '#2b1a0c'; bande(x - W - 3 * u, 84 * u, W + 6 * u, 13 * u, 6 * u); const q = borne(reste / Math.max(1, totalVague), 0, 1); if (q > 0.03) { g.fillStyle = '#ff7a3a'; bande(x - W * q, 87 * u, W * q, 7 * u, 3 * u); } if (!b && L > 620) ecrire(`${nomCarte()} : ${donjon.nom}`, L / 2, 28 * u, 20 * u, '#ffe9a6');
}
function ruban(L, B, u) { // bandeau de victoire
  const b = banniere, k = borne(b.t / 0.22, 0, 1), a = borne((b.d - b.t) / 0.35, 0, 1), x = L / 2, y = B * 0.27, w = 330 * u * (0.4 + 0.6 * k), h = 48 * u; g.save(); g.globalAlpha = a; g.translate(x, y); g.lineJoin = 'round';
  for (const s of [-1, 1]) { g.fillStyle = '#9c2a12'; g.beginPath(); g.moveTo(s * (w - 46 * u), h * 0.1); g.lineTo(s * (w + 70 * u), h * 0.1); g.lineTo(s * (w + 40 * u), h * 0.75); g.lineTo(s * (w + 70 * u), h * 1.4); g.lineTo(s * (w - 46 * u), h * 1.4); g.fill(); }
  const d = g.createLinearGradient(0, -h, 0, h); d.addColorStop(0, '#ff8b3a'); d.addColorStop(1, '#d5421a'); g.fillStyle = d; g.strokeStyle = '#ffd66b'; g.lineWidth = 4 * u; g.beginPath(); g.moveTo(-w, -h * 0.8); g.quadraticCurveTo(0, -h * 1.15, w, -h * 0.8); g.lineTo(w, h); g.quadraticCurveTo(0, h * 0.65, -w, h); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.globalAlpha = a; ecrire(b.s, x, y - 14 * u, 54 * u * (1.5 - 0.5 * k), '#ffe88a'); ecrire(b.sous, x, y + 24 * u, 21 * u, '#fff'); g.globalAlpha = 1;
}

creerArbre(); brancherArbre(); creerArmurerie(); lireMemoire(); new Image().src = 'img/arbre_flou.webp';
$('aide').hidden = memoire.parties > 0;
charger().catch(e => { console.error(e); $('jouer').textContent = 'Images introuvables'; $('texte').textContent = 'Le chargement a échoué. Recharge la page pour réessayer.'; });

// Accès pour les tests automatiques
window.essai = { pas(dt, n = 1) { manuel = true; for (let i = 0; i < n; i++) avancer(dt); }, voir() { dessiner(); }, demander, touches, prendre, acheter, achetable, get etat() { return { etat, faille, vague, attente, finArene, passage, niveauChat, tues, choix, memoire, armes, acquis, puissance: puissance(), heros, monstres, chrono }; } };
