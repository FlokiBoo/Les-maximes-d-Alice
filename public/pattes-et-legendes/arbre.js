// L'arbre de compétences : les données, la mémoire et l'écran.
// Chaque niveau gagné pendant une partie (donc à partir du niveau 2) donne 1 point, gardé même quand le chat tombe.

// ================= Compétences =================
// VERSION_ARBRE : à augmenter quand l'arbre change beaucoup ; tous les points sont alors rendus, à dépenser de nouveau.
const VERSION_ARBRE = 3;
// Un tronc et quatre chemins, sur 8 paliers. x = milieu du chemin sur le dessin.
const CHEMINS = {
  contact: { nom: 'Contact', x: 480, texte: 'Armes de contact et corps à corps' },
  archer: { nom: 'Archer', x: 1240, texte: 'Armes à distance, critiques et vitesse' },
  tronc: { nom: 'Tronc', x: 1950, texte: 'Utile à toutes les classes' },
  magie: { nom: 'Magie', x: 2660, texte: 'Armes de magie, givre et totems' },
  tank: { nom: 'Tank', x: 3420, texte: 'Vie, résistance et soins' },
};
const PRIX = [1, 1, 2, 3, 5, 8, 12, 18, 30]; // prix d'un rang à chaque palier
const MONDE = { l: 3900, h: 2380, bas: 2230, pas: 232, ecart: 215 };
// Une ligne par compétence : clé, nom, image, palier, colonne (-1 à 1), rangs, effet, valeur par rang, texte, prix (facultatif).
// Effet : voir talent(). Les prix « maîtres » (paliers 4 et 8) ouvrent un nouveau pouvoir, visible en jeu.
const LISTE = {
  tronc: [
    ['coeur', 'Cœur du chêne', 'p_chene', 0, 0, 5, 'degats', 1.06, 'Tous les dégâts +6 %.'],
    ['aimant', 'Queue d\'écureuil', 'i_amulette0', 1, -0.5, 2, 'aimant', 1.5, 'Les Glands viennent de 50 % plus loin.'],
    ['savoir', 'Glands dorés', 'i_amulette1', 1, 0.5, 5, 'xp', 1.05, 'Expérience gagnée +5 %.'],
    ['arme', 'Arme d\'avance', 'w_souche', 2, 0, 1, 'depart', 1, 'Une arme de plus à choisir dès le début de la partie.', 5],
    ['seve', 'Sève vive', 'p_lotus', 3, -0.5, 3, 'seveVite', 1.1, 'L\'ultime se charge 10 % plus vite.'],
    ['frappe', 'Grande frappe', 'i_maillet3', 3, 0.5, 5, 'ultime', 1.15, 'Dégâts de l\'ultime +15 %.'],
    ['carte', 'Quatrième carte', 'w_feuilles', 4, 0, 1, 'carte', 1, 'Quatre cartes au lieu de trois à chaque niveau.', 20, true],
    ['vent', 'Vent vif', 'i_casque1', 5, -0.5, 3, 'cadence', 1.05, 'Toutes tes armes partent 5 % plus souvent.'],
    ['ramures', 'Grandes ramures', 'i_maillet2', 5, 0.5, 3, 'zone', 1.05, 'Zones et rondes 5 % plus larges.'],
    ['arsenal', 'Arsenal de la forêt', 'w_foret', 6, 0, 1, 'depart', 1, 'Encore une arme de plus dès le début.', 25],
    ['ancien', 'Force ancienne', 'i_gants', 7, 0, 5, 'degats', 1.08, 'Tous les dégâts +8 %.'],
    ['precoce', 'Fusion précoce', 'w_orage', 8, 0, 1, 'fusion', 1, 'Deux armes fusionnent dès le niveau 4 au lieu de 5.', 80, true],
  ],
  contact: [
    ['poigne', 'Poigne de bûcheron', 'i_gants', 1, 0, 5, 'contact', 1.1, 'Dégâts de contact +10 %.'],
    ['ronde1', 'Ronde renforcée', 'w_ronde', 2, -1, 1, 'maillet', 1, 'Chaque arme qui tourne compte un objet de plus.', 5],
    ['dense', 'Bois dense', 'i_maillet0', 2, 0, 5, 'contact', 1.08, 'Dégâts de contact +8 %.'],
    ['moisson', 'Soif de sève', 'w_racines', 2, 1, 3, 'moisson', 0.0007, 'Un monstre vaincu près de toi te rend 0,07 % de ta vie.'],
    ['moulinet', 'Grand moulinet', 'i_maillet1', 3, -1, 3, 'orbite', 1.08, 'La hache et les armes qui tournent vont 8 % plus loin.'],
    ['massue', 'Coup de massue', 'i_maillet', 3, 0, 5, 'etourdir', 0.03, 'Tes armes qui tournent ont 3 % de chances d\'étourdir à chaque coup.'],
    ['racines', 'Racines vives', 'w_racines', 3, 1, 3, 'vif_contact', 1.08, 'Hache, racines et chênes frappent 8 % plus souvent.'],
    ['belier', 'Roulade de bélier', 'h_roll', 4, -1, 2, 'belier', 1, 'Ta roulade renverse et blesse tout ce qu\'elle traverse.'],
    ['seisme', 'Séisme', 'i_maillet3', 4, 0, 1, 'seisme', 1, 'Nouveau pouvoir : le sol explose autour de toi toutes les 7 secondes.', 20, true],
    ['explosion', 'Déchets instables', 't_can1', 4, 1, 3, 'explosion', 0.05, 'Un monstre vaincu a 5 % de chances d\'exploser.'],
    ['muscle', 'Bras de chêne', 'i_gants', 5, -0.5, 5, 'contact', 1.12, 'Dégâts de contact +12 %.'],
    ['ronde2', 'Ronde de fer', 'w_ronde', 5, 0.5, 2, 'maillet', 1, 'Chaque arme qui tourne compte encore un objet de plus.'],
    ['grace', 'Coup de grâce', 'i_maillet2', 6, -1, 3, 'achever', 0.12, 'Dégâts +12 % sur les monstres sous 30 % de vie.'],
    ['faille', 'Terre qui gronde', 'i_maillet3', 6, 0, 3, 'seismeVite', 1.2, 'Le Séisme revient 20 % plus vite.'],
    ['jumeaux', 'Chênes jumeaux', 'w_chene', 6, 1, 1, 'chenes', 1, 'Pluie de chênes : un chêne de plus à chaque fois.', 24],
    ['fureur', 'Fureur du chêne', 'i_gants', 7, -0.5, 5, 'contact', 1.15, 'Dégâts de contact +15 %.'],
    ['tourbillon', 'Tourbillon', 'w_ronde', 7, 0.5, 3, 'frappe', 1.12, 'Tes armes qui tournent frappent 12 % plus souvent.'],
    ['double', 'Double ronde', 'w_soleil', 8, 0, 1, 'double', 1, 'Nouveau pouvoir : ta première arme qui tourne a un second cercle, plus loin, en sens inverse.', 90, true],
  ],
  archer: [
    ['oeil', 'Œil de lynx', 'i_amulette1', 1, 0, 5, 'distance', 1.1, 'Dégâts à distance +10 %.'],
    ['precise', 'Flèche précise', 'p_fleche', 2, -1, 5, 'critique', 0.02, 'Chance de coup critique +2 %.'],
    ['affutee', 'Feuille affûtée', 'w_feuilles', 2, 0, 5, 'distance', 1.08, 'Dégâts à distance +8 %.'],
    ['velours', 'Pas de velours', 'i_bottes', 2, 1, 3, 'allure', 1.03, 'Tu cours 3 % plus vite.'],
    ['carquois', 'Carquois léger', 'i_arc', 3, -1, 3, 'vif_distance', 1.08, 'Les armes à distance partent 8 % plus souvent.'],
    ['volees', 'Double volée', 'w_souche', 3, 0, 1, 'projectile', 1, 'Une flèche, une souche et une feuille de plus à chaque tir.', 9],
    ['souffle', 'Souffle du loup', 'c_roll', 3, 1, 3, 'roulade', 1.15, 'La roulade revient 15 % plus vite.'],
    ['plein', 'En plein cœur', 'i_amulette1', 4, -1, 3, 'critfort', 0.2, 'Les coups critiques font 20 points de % de plus.'],
    ['volee', 'Volée du vent', 'i_fleche_or', 4, 0, 1, 'volee', 1, 'Nouveau pouvoir : en plus de l\'arc, une volée de 5 flèches part vers la horde toutes les 3 secondes.', 20, true],
    ['trainee', 'Traînée de ronces', 'p_ronces', 4, 1, 1, 'trainee', 1, 'Ta roulade laisse des ronces qui retiennent et blessent.', 10],
    ['longue', 'Longue vue', 'i_amulette0', 5, -0.5, 5, 'loin', 0.08, 'Tes armes à distance font +8 % sur les monstres éloignés.'],
    ['sure', 'Main sûre', 'i_gants', 5, 0.5, 5, 'distance', 1.12, 'Dégâts à distance +12 %.'],
    ['nuee', 'Nuée de flèches', 'p_fleche', 6, -1, 2, 'voleePlus', 2, 'Deux flèches de plus dans la Volée du vent.'],
    ['volees2', 'Triple volée', 'w_foret', 6, 0, 1, 'projectile', 1, 'Encore un projectile de plus à chaque tir.', 24],
    ['plaies', 'Plaies ouvertes', 'i_sang', 6, 1, 5, 'plaies', 0.2, 'Saignement et poison font 20 % de dégâts en plus.'],
    ['parfait', 'Tir parfait', 'c_tir', 7, -0.5, 5, 'distance', 1.15, 'Dégâts à distance +15 %.'],
    ['sansfond', 'Carquois sans fond', 'i_arc', 7, 0.5, 3, 'vif_distance', 1.1, 'Les armes à distance partent 10 % plus souvent.'],
    ['pluie', 'Pluie sans fin', 'p_pluie', 8, 0, 1, 'pluie', 1, 'Nouveau pouvoir : une pluie de flèches s\'abat sur la horde toutes les 10 secondes.', 90, true],
  ],
  magie: [
    ['etincelle', 'Étincelle bleue', 'i_baton', 1, 0, 5, 'magie', 1.1, 'Dégâts de magie +10 %.'],
    ['ondes', 'Ondes larges', 'p_rosee', 2, -1, 3, 'zoneMagie', 1.07, 'Orbes, foudre et givre touchent 7 % plus large.'],
    ['pollen', 'Pollen', 'p_fleur', 2, 0, 5, 'magie', 1.08, 'Dégâts de magie +8 %.'],
    ['follet', 'Feu follet', 'w_feu', 2, 1, 3, 'brulure', 1.25, 'Les brûlures font 25 % de dégâts en plus.'],
    ['incantation', 'Incantation', 'i_baton', 3, -1, 3, 'vif_magie', 1.08, 'La baguette, la foudre et le givre partent 8 % plus souvent.'],
    ['ciel', 'Ciel en colère', 'w_foudre', 3, 0, 2, 'eclair', 1, 'Un éclair de plus à chaque foudre.', 6],
    ['gel', 'Gel profond', 'w_glace', 3, 1, 3, 'gel', 0.1, 'Les monstres gelés subissent 10 % de dégâts en plus.'],
    ['lotus', 'Sève bleue', 'p_lotus', 4, -1, 3, 'seveVite', 1.1, 'L\'ultime se charge 10 % plus vite.'],
    ['totem', 'Totem fleuri', 'p_totem', 4, 0, 1, 'totem', 1, 'Nouveau pouvoir : un totem se plante tout seul, tire des orbes et te soigne dans son cercle.', 20, true],
    ['braise', 'Braise de plus', 'w_feu', 4, 1, 2, 'braise', 1, 'Boules de feu : une boule de feu de plus.'],
    ['grimoire', 'Vieux savoir', 'f_vise', 5, -0.5, 5, 'magie', 1.12, 'Dégâts de magie +12 %.'],
    ['orbes', 'Orbes de rosée', 'p_rosee', 5, 0.5, 1, 'orbes', 1, 'Deux orbes de plus partent toutes les 2 secondes, en plus de la baguette.', 16],
    ['orbes2', 'Rosée du matin', 'p_rosee', 6, -1, 2, 'orbesPlus', 1, 'Une orbe de rosée de plus à chaque tir.'],
    ['totem2', 'Totems jumeaux', 'p_totem', 6, 0, 1, 'totemPlus', 1, 'Deux totems peuvent rester plantés en même temps.', 24],
    ['hiver', 'Long hiver', 'w_glace', 6, 1, 3, 'gel', 0.12, 'Les monstres gelés subissent encore 12 % de dégâts en plus.'],
    ['archimage', 'Archimage', 'f_cri', 7, -0.5, 5, 'magie', 1.15, 'Dégâts de magie +15 %.'],
    ['flux', 'Flux continu', 'p_fleur', 7, 0.5, 3, 'vif_magie', 1.1, 'La baguette, la foudre et le givre partent 10 % plus souvent.'],
    ['sort2', 'Double sort', 'w_orage', 8, 0, 1, 'double_sort', 0.4, 'Nouveau pouvoir : foudre, givre et orage ont 40 % de chances de partir deux fois.', 90, true],
  ],
  tank: [
    ['ecorce', 'Écorce dure', 'i_armure1', 1, 0, 5, 'vie', 1.08, 'Vie maximale +8 %.'],
    ['cuir', 'Vieux cuir', 'i_casque1', 2, -1, 5, 'armure', 0.97, 'Résistance : tu subis 3 % de dégâts en moins.'],
    ['regen', 'Sève qui soigne', 'w_racines', 2, 0, 5, 'regen', 0.0015, 'Tu récupères 0,15 % de ta vie par seconde.'],
    ['fruits', 'Fruits mûrs', 'o_soin', 2, 1, 3, 'fruits', 1.15, 'Les fruits rendent 15 % de vie en plus.'],
    ['epines', 'Peau de ronces', 'p_ronces', 3, -1, 3, 'epines', 1.2, 'Quand un monstre te blesse, des ronces frappent autour de toi.'],
    ['chene', 'Grand chêne', 'w_chene', 3, 0, 5, 'vie', 1.08, 'Vie maximale +8 %.'],
    ['verger', 'Verger', 'o_soin', 3, 1, 3, 'verger', 1.15, 'Les fruits tombent 15 % plus souvent.'],
    ['esquive', 'Roulé-boulé', 'h_roll', 4, -1, 3, 'esquive', 0.08, 'Tu restes intouchable un peu plus longtemps après la roulade.'],
    ['bouclier', 'Bouclier de sève', 'i_bouclier', 4, 0, 1, 'bouclier', 1, 'Nouveau pouvoir : une bulle bloque un coup, puis revient en 16 secondes.', 20, true],
    ['fer', 'Bois de fer', 'i_armure0', 4, 1, 5, 'armure', 0.96, 'Résistance : tu subis 4 % de dégâts en moins.'],
    ['profondes', 'Racines profondes', 'w_racines', 5, -0.5, 5, 'vie', 1.1, 'Vie maximale +10 %.'],
    ['serein', 'Force tranquille', 'i_gants', 5, 0.5, 5, 'serein', 0.06, 'Dégâts +6 % tant que tu as plus de 70 % de vie.'],
    ['bulle', 'Sève épaisse', 'i_bouclier', 6, -1, 3, 'bouclierVite', 1.2, 'Tous tes boucliers reviennent 20 % plus vite.'],
    ['dernier', 'Dernier carré', 'i_casque1', 6, 0, 3, 'dernier', 0.1, 'Sous 40 % de vie, tu subis 10 % de dégâts en moins.'],
    ['source', 'Source claire', 'o_soin', 6, 1, 5, 'regen', 0.0015, 'Tu récupères encore 0,15 % de ta vie par seconde.'],
    ['ancetre', 'Cœur d\'ancêtre', 'i_armure1', 7, -0.5, 5, 'vie', 1.12, 'Vie maximale +12 %.'],
    ['rempart', 'Rempart', 'i_armure0', 7, 0.5, 5, 'armure', 0.95, 'Résistance : tu subis 5 % de dégâts en moins.'],
    ['seconde', 'Seconde vie', 'n_renard', 8, 0, 1, 'vies', 1, 'Nouveau pouvoir : une fois par partie, tu te relèves avec toute ta vie.', 90, true],
  ],
};
// Chaque compétence tient à celles du palier d'en dessous, dans la même colonne ; un pouvoir maître réunit tout son palier.
const COMPETENCES = {};
for (const b in LISTE) for (const [k, nom, img, p, col, rangs, cle, v, texte, prix, maitre] of LISTE[b]) {
  const L = LISTE[b].filter(c => c[3] === p - 1), pres = Math.min(...L.map(c => Math.abs(c[4] - col)));
  const de = p === 0 ? [] : p === 1 ? ['coeur'] : L.filter(c => maitre || Math.abs(c[4] - col) < pres + 0.3).map(c => c[0]);
  COMPETENCES[k] = { nom, img, texte, prix: prix || PRIX[p], de, cle, v, rangs, b, palier: p, maitre, x: CHEMINS[b].x + col * MONDE.ecart, y: MONDE.bas - p * MONDE.pas + (p && col === 0 && !maitre ? -26 : 0) };
}
COMPETENCES.cime = { nom: 'La Cime', img: 'w_soleil', texte: 'Tous les dégâts +12 %, vie maximale +5 %. Se reprend sans limite.', prix: 30, de: ['precoce', 'double', 'pluie', 'sort2', 'seconde'], cle: 'degats', v: 1.12, vie: 1.05, rangs: Infinity, b: 'tronc', palier: 9, maitre: true, x: CHEMINS.tronc.x, y: MONDE.bas - 8.9 * MONDE.pas };

// ================= Mémoire =================
// Elle reste d'une visite à l'autre : dans le navigateur, et dans la page elle-même quand elle le permet.
let memoire = { v: VERSION_ARBRE, total: 0, vague: 0, parties: 0, maj: 0, arbre: {} }, stockage = null;
const rang = k => memoire.arbre[k] || 0;
// Effet total : ces effets-là se multiplient d'un rang à l'autre, les autres s'additionnent
const MULTIPLIE = new Set(['degats', 'vie', 'xp', 'aimant', 'allure', 'armure', 'contact', 'distance', 'magie', 'orbite', 'vif_contact', 'vif_distance', 'vif_magie', 'zoneMagie', 'brulure', 'fruits', 'verger', 'seveVite', 'ultime', 'cadence', 'zone', 'seismeVite', 'bouclierVite', 'frappe', 'roulade']);
let talents = {}; // effets déjà calculés, vidés à chaque changement de l'arbre
function talent(cle) {
  if (cle in talents) return talents[cle]; const fois = MULTIPLIE.has(cle); let v = fois ? 1 : 0;
  for (const k in COMPETENCES) { const c = COMPETENCES[k], n = c.cle === cle ? rang(k) : 0; if (n) v = fois ? v * c.v ** n : v + c.v * n; } return (talents[cle] = v);
}
const depense = b => { let d = 0; for (const k in COMPETENCES) if (!b || COMPETENCES[k].b === b) d += COMPETENCES[k].prix * rang(k); return d; };
const points = () => memoire.total - depense();
const ouverte = k => !COMPETENCES[k].de.length || COMPETENCES[k].de.some(rang);
const complete = k => rang(k) >= COMPETENCES[k].rangs;
const achetable = k => !complete(k) && ouverte(k) && points() >= COMPETENCES[k].prix;
function fusionner(m) {
  if (!m) return; for (const k of ['total', 'vague', 'parties']) memoire[k] = Math.max(memoire[k], +m[k] || 0);
  if (m.arbre && m.v === VERSION_ARBRE && (+m.maj || 0) > memoire.maj) { memoire.maj = +m.maj; memoire.arbre = {}; for (const k in COMPETENCES) if (+m.arbre[k] > 0) memoire.arbre[k] = Math.min(+m.arbre[k], COMPETENCES[k].rangs); }
  if (points() < 0) memoire.arbre = {}; talents = {};
}
function garderMemoire() { try { localStorage.setItem('pattes-salves', JSON.stringify(memoire)); } catch (e) { /* stockage refusé */ } if (stockage) stockage.set({ ...memoire, arbre: { ...memoire.arbre } }).catch(() => { /* hors ligne : la copie du navigateur suffit */ }); }
async function lireMemoire() {
  try { fusionner(JSON.parse(localStorage.getItem('pattes-salves'))); } catch (e) { /* rien d'enregistré */ }
  // Lien personnel pour apporter ses points sur un autre site : #reprise=points.record.parties (une seule fois, sans effet si on a déjà mieux)
  const lien = /^#reprise=(\d{1,5})\.(\d{1,4})\.(\d{1,5})$/.exec(location.hash); if (lien) { fusionner({ total: lien[1], vague: lien[2], parties: lien[3] }); garderMemoire(); history.replaceState(null, '', location.pathname); }
  try {
    if (!window.claude || !window.claude.use) return; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    const d = db.doc(`data/users/${id}/progres`), s = await d.get(); if (s.exists) fusionner(s.data()); stockage = d; classeur = p => db.doc(`data/users/${id}/${p}`); envoyerParties(); if (memoire.total && etat !== 'jeu') garderMemoire(); remplirSouvenirs(); if (!$('arbre').hidden) majArbre();
  } catch (e) { /* la page marche sans */ }
}
// ================= Écran de l'arbre =================
// Le dessin est plus grand que l'écran : on le parcourt au doigt, à la souris, au pavé tactile, ou en passant d'une compétence à l'autre
let vuArbre = 'coeur', verrouArbre = 0, ensemble = false;
const pose = (e, x, y) => { e.style.left = x / MONDE.l * 100 + '%'; e.style.top = y / MONDE.h * 100 + '%'; };
function creerArbre() {
  const Z = $('noeuds'), S = $('seves'), ns = 'http://www.w3.org/2000/svg', D = $('dessin'); S.setAttribute('viewBox', `0 0 ${MONDE.l} ${MONDE.h}`);
  const trace = (d, c, o = {}) => { const l = document.createElementNS(ns, 'path'); l.setAttribute('d', d); l.setAttribute('class', c); for (const k in o) l.dataset[k] = o[k]; return l; };
  const bois = [], ecorce = [], seve = [];
  for (const b in CHEMINS) {
    const C = CHEMINS[b], t = document.createElement('div'); t.className = 'halo ' + b; pose(t, C.x, MONDE.h * 0.47); D.prepend(t);
    if (b !== 'tronc') { const n = document.createElement('div'); n.className = 'chemin ' + b; n.innerHTML = '<b></b><span></span>'; n.firstChild.textContent = C.nom; n.lastChild.textContent = C.texte; pose(n, C.x, MONDE.bas - 24); D.append(n); }
    const o = document.createElement('button'); o.type = 'button'; o.className = 'onglet ' + b; o.dataset.b = b; o.innerHTML = '<span></span> <b></b>'; o.firstChild.textContent = C.nom; o.onclick = () => allerChemin(b); $('onglets').append(o);
    for (let p = 1; p <= 8; p++) { const e = document.createElement('i'); e.className = 'palier'; e.textContent = `Palier ${p}`; pose(e, C.x - MONDE.ecart * 1.42, MONDE.bas - p * MONDE.pas); D.append(e); }
  }
  for (const k in COMPETENCES) {
    const c = COMPETENCES[k], b = document.createElement('button'); b.type = 'button'; b.id = 'c_' + k; b.dataset.k = k; pose(b, c.x, c.y);
    const im = document.createElement('img'), r = document.createElement('i'), t = document.createElement('span'); im.src = `img/${c.img}.webp`; im.alt = ''; im.draggable = false; r.className = 'rangs'; t.className = 'prix'; b.append(im, r, t); Z.append(b);
    b.onfocus = () => montrer(k); b.onpointerenter = e => { if (e.pointerType === 'mouse') montrer(k); }; // Au doigt, un premier appui montre la compétence, le second la prend
    let vu = true; b.onpointerdown = e => { vu = e.pointerType !== 'touch' || vuArbre === k; }; b.onclick = () => { if (glisse) return; if (vu) acheter(k); else montrer(k); vu = true; };
    for (const p of c.de) {
      const a = COMPETENCES[p], loin = Math.abs(a.x - c.x) > 600, d = loin ? k === 'cime' ? `M${a.x} ${a.y}C${a.x} ${c.y + 10} ${(a.x + c.x) / 2} ${c.y} ${c.x} ${c.y}` : `M${a.x} ${a.y}C${a.x + (c.x - a.x) * 0.45} ${a.y - 10} ${c.x} ${a.y + 10} ${c.x} ${c.y}` : `M${a.x} ${a.y}C${a.x} ${(a.y + c.y) / 2} ${c.x} ${(a.y + c.y) / 2} ${c.x} ${c.y}`;
      const g = Math.round((loin && k !== 'cime' ? 58 : 40 - c.palier * 2.6)); const e1 = trace(d, 'bois'), e2 = trace(d, 'ecorce'); e1.style.strokeWidth = g + 12; e2.style.strokeWidth = g; bois.push(e1); ecorce.push(e2); seve.push(trace(d, 'seve', { a: p, b: k }));
    }
  }
  const X = CHEMINS.tronc.x, T = `M${X - 210} ${MONDE.h + 20}C${X - 90} ${MONDE.bas + 60} ${X - 62} ${MONDE.bas} ${X - 50} ${MONDE.bas - 90}L${X + 50} ${MONDE.bas - 90}C${X + 62} ${MONDE.bas} ${X + 90} ${MONDE.bas + 60} ${X + 210} ${MONDE.h + 20}Z`;
  S.append(trace(T, 'souche'), ...bois, ...ecorce, ...seve);
}
function majArbre() {
  const p = points(); $('apoints').textContent = p; $('amot').textContent = p > 1 ? 'points à dépenser' : 'point à dépenser';
  for (const b of $('noeuds').children) {
    const k = b.dataset.k, c = COMPETENCES[k], n = rang(k); b.className = `noeud ${c.b}${c.maitre ? ' maitre' : ''}${n ? ' pris' : ''}${complete(k) ? ' plein' : achetable(k) ? ' libre' : ouverte(k) ? ' cher' : ' ferme'}`;
    b.children[1].textContent = c.rangs === Infinity ? (n ? `×${n}` : '') : c.rangs > 1 ? `${n}/${c.rangs}` : ''; b.lastChild.textContent = complete(k) ? '✓' : c.prix; b.setAttribute('aria-label', `${c.nom}. ${c.texte} ${etatCompetence(k)}`);
  }
  for (const l of $('seves').querySelectorAll('.seve')) l.setAttribute('class', 'seve ' + (rang(l.dataset.a) ? rang(l.dataset.b) ? 'pleine' : 'proche' : ''));
  for (const o of $('onglets').children) if (o.dataset.b) o.lastChild.textContent = depense(o.dataset.b) || '';
  $('reprendre').disabled = !Object.keys(memoire.arbre).length; montrer(vuArbre);
}
const manque = c => c.de.map(d => COMPETENCES[d].nom).join(' ou ');
function etatCompetence(k) {
  const c = COMPETENCES[k], m = c.prix - points(); if (complete(k)) return 'Compétence au maximum.'; if (!ouverte(k)) return `Prends d'abord : ${manque(c)}.`;
  return m > 0 ? `Coûte ${pluriel(c.prix, 'point')}, il t'en manque ${m}.` : `Coûte ${pluriel(c.prix, 'point')}. ${tactile ? 'Appuie dessus' : manette ? '✕' : 'Clic ou Entrée'} pour ${rang(k) ? 'l\'améliorer' : 'la prendre'}.`;
}
function montrer(k) {
  const c = COMPETENCES[k], n = rang(k); vuArbre = k; $('dimg').src = `img/${c.img}.webp`; $('dnom').textContent = c.nom; $('dtexte').textContent = (c.rangs > 1 && c.rangs < Infinity ? `À chaque rang (${n} sur ${c.rangs}) : ${c.texte[0].toLowerCase()}${c.texte.slice(1)}` : c.texte); $('detat').textContent = etatCompetence(k); $('fiche').className = achetable(k) ? 'libre' : complete(k) ? 'pris' : '';
  for (const b of $('noeuds').children) b.toggleAttribute('data-vu', b.dataset.k === k);
}
function acheter(k) {
  if (performance.now() < verrouArbre) return false; montrer(k); if (!achetable(k)) { Son.jouer('gland'); return false; }
  memoire.arbre[k] = rang(k) + 1; memoire.maj = Date.now(); talents = {}; garderMemoire(); Son.jouer(COMPETENCES[k].maitre ? 'victoire' : 'pret'); majArbre(); const b = $('c_' + k); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); return true;
}
function reprendrePoints() { memoire.arbre = {}; memoire.maj = Date.now(); talents = {}; garderMemoire(); Son.jouer('potion'); majArbre(); $('c_coeur').focus(); }
// Le dessin glisse jusqu'à une compétence
function centrer(k, doucement = true) { const C = $('cadre'), c = COMPETENCES[k], D = $('dessin'); C.scrollTo({ left: c.x / MONDE.l * D.offsetWidth - C.clientWidth / 2, top: c.y / MONDE.h * D.offsetHeight - C.clientHeight / 2, behavior: doucement && !doux ? 'smooth' : 'auto' }); }
const conseillee = b => { const L = Object.keys(COMPETENCES).filter(k => !b || COMPETENCES[k].b === b); return L.find(achetable) || L.find(k => ouverte(k) && !complete(k)) || L[0]; };
function allerChemin(b) { voirEnsemble(false); const k = conseillee(b); centrer(k); if (tactile) montrer(k); else $('c_' + k).focus({ preventScroll: true }); }
function voirEnsemble(v) { ensemble = v; $('arbre').classList.toggle('ensemble', v); $('vue').textContent = v ? 'Vue de près' : 'Tout voir'; }
function changerChemin(d) { const L = Object.keys(CHEMINS), i = L.indexOf(COMPETENCES[vuArbre].b); allerChemin(L[(i + d + L.length) % L.length]); }
function ouvrirArbre(titre, texte) {
  $('ecran').hidden = $('choix').hidden = true; $('atitre').textContent = titre; $('atexte').textContent = texte; $('arbre').hidden = false; $('retour').hidden = etat !== 'titre'; verrouArbre = performance.now() + 600;
  nommerDepart(); voirEnsemble(false); const cible = conseillee(); vuArbre = cible; majArbre(); $('arbre').scrollTop = 0; centrer(cible, false); $(achetable(cible) ? 'c_' + cible : 'rejouer').focus({ preventScroll: true });
}
// À la souris, on attrape le dessin pour le déplacer (au doigt, la page sait déjà le faire)
let prise = null, glisse = false;
function brancherArbre() {
  const C = $('cadre');
  C.addEventListener('pointerdown', e => { glisse = false; if (e.pointerType === 'mouse' && e.button === 0) prise = { x: e.clientX, y: e.clientY, l: C.scrollLeft, t: C.scrollTop }; });
  addEventListener('pointermove', e => { if (!prise) return; const dx = e.clientX - prise.x, dy = e.clientY - prise.y; if (!glisse && H(dx, dy) < 7) return; glisse = true; C.scrollLeft = prise.l - dx; C.scrollTop = prise.t - dy; });
  addEventListener('pointerup', () => { prise = null; setTimeout(() => { glisse = false; }, 0); });
  $('vue').addEventListener('click', () => { voirEnsemble(!ensemble); if (!ensemble) centrer(vuArbre, false); }); $('reprendre').addEventListener('click', reprendrePoints);
}
