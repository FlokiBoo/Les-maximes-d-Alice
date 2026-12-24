// Les biomes : chaque carte a son décor, ses monstres et une particularité qui change la façon de jouer.
// Se charge juste avant salves.js. Tout ce qui se règle est dans BIOMES et dans les fiches de monstres ci-dessous ; le reste complète les fonctions de jeu.js et donjon.js sans les modifier.

// ================= Réglages =================
// arene = place dans ARENES ; carte = grand dessin, chargé seulement une carte à l'avance ; sol = couleur montrée si le dessin tarde
// decor = objets plantés : v = se balance au vent
const BIOMES = {
  clairiere: {
    arene: 0, carte: 'b1', sol: '#8fc83a', particularite: 'champignons',
    salle: { taille: { l: 4400, h: 2475 }, cadre: true, centre: [2200, 1200], feux: [], eaux: [], murs: [], sol: [[1384,405],[3016,405],[3655,653],[3903,994],[3868,1505],[3406,1859],[2839,2008],[1632,2008],[1065,1902],[554,1561],[497,1065],[795,639]] },
    fiche: { nom: 'La Grande Clairière', fond: 'fond1', ambiance: [255, 255, 246], halo: '255,246,205', brume: '120,200,120', porte: '90,240,225', poussiere: ['255,240,160', '255,255,255'], sombre: '#1d5a1a',
      petits: ['papier', 'gobelet', 'canette', 'capsule'], grands: ['pile', 'panier', 'fantome'],
      decor: [['p_marguerite', 1000, 900], ['p_marguerite', 3400, 1500]] },
    objets: [['p_champignon', 1400, 1000], ['p_champignon', 3000, 1000], ['p_champignon', 1450, 1560], ['p_champignon', 2950, 1560], ['p_champignon', 2200, 640]],
  },
  forge: {
    arene: 1, carte: 'b2', sol: '#d98a55', particularite: 'laves',
    salle: { taille: { l: 4400, h: 2475 }, cadre: true, centre: [2200, 1250], feux: [], eaux: [], murs: [], sol: [[994,483],[3406,483],[3783,830],[4017,1774],[3747,2044],[653,2044],[383,1774],[617,830]] },
    fiche: { nom: 'La Forge de Baba Yaga', fond: 'fond2', ambiance: [255, 250, 242], halo: '255,232,200', brume: '255,150,70', porte: '70,225,215', poussiere: ['255,190,90', '255,235,170'], sombre: '#6a2410',
      petits: ['boulon', 'allumette', 'ampoule', 'pneu'], grands: ['megot', 'fut', 'serpent'],
      decor: [['p_fourneau', 1200, 950], ['p_fourneau', 3200, 950], ['p_casse', 1150, 1600], ['p_casse', 3250, 1600]] },
  },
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
      petits: ['ouchebti', 'ba', 'medjed', 'canope'], grands: ['momie', 'serpopard', 'ammit'],
      decor: [['p_obelisque', 1250, 930], ['p_obelisque', 3150, 930], ['p_chat_sable', 1330, 1690], ['p_chat_sable', 3070, 1690], ['p_palmier', 820, 1290], ['p_palmier', 3590, 1290]] },
  },
};
// h = hauteur, r = rayon de l'obstacle, v = force du balancement
const DECORS_BIOMES = { p_champignon: { h: 150, r: 0, tremplin: true }, p_marguerite: { h: 300, r: 26, v: 0.07 }, p_fourneau: { h: 260, r: 62 }, p_casse: { h: 270, r: 66 }, p_moulin: { h: 270, r: 20, moulin: true }, p_arbre_ciel: { h: 330, r: 34, v: 0.05 }, p_cristal_ciel: { h: 190, r: 52, flotte: true }, p_palmier: { h: 370, r: 30, v: 0.06 }, p_obelisque: { h: 330, r: 48 }, p_chat_sable: { h: 230, r: 52 } };
// Rafales : le vent prévient, puis pousse tout le monde. pousse = pixels par seconde ; le chat garde l'avantage en courant dans le bon sens. Jamais pendant un gardien.
const RAFALES = { premiere: 6, pause: [9, 13], annonce: 1.6, duree: 3.6, heros: 165, petit: 190, grand: 60, butin: 130 };
// Sables mouvants : ils se déplacent ; heros, petit, grand = part de la vitesse gardée dedans (la roulade et ce qui vole passent sans ralentir). Jamais pendant un gardien.
const SABLES = { nombre: 5, r: [150, 195], vie: [13, 19], annonce: 1.3, heros: 0.55, petit: 0.3, grand: 0.45, aspire: 45 };

// Champignons-tremplins : le chat bondit dans le sens où il court, sans pouvoir être touché, et repousse la foule en retombant
const CHAMPIGNONS = { r: 78, elan: 1050, vitesse: 760, recharge: 2.5, onde: 230, force: 1.4 };
// Coulées de lave : une fissure prévient, puis la lave passe. degats = chat ; petit, grand = part de vie perdue par seconde ; rien contre les élites
const LAVES = { pause: [6, 9], annonce: 1.5, duree: 3.4, long: 1250, large: 130, degats: 6, petit: 0.45, grand: 0.1 };

// Mêmes forces que les monstres qu'ils remplacent. bande = lanière qui ralentit au lieu de foudroyer.
Object.assign(MONSTRES, {
  panier: { img: ['m_panier'], h: 160, r: 48, vie: 90, vitesse: 160, degats: 10, zone: 145, portee: 280, arme: 0.7, repos: 1.4, poids: 0.7, or: 3, animal: true, saute: true },
  boulon: { img: ['t_boulon'], h: 92, r: 30, vie: 21, vitesse: 185, degats: 7, portee: 300, arme: 0.6, repos: 1.4, poids: 1, or: 2, petit: true, fonce: 330 },
  allumette: { img: ['t_allumette'], h: 118, r: 25, vie: 11, vitesse: 245, degats: 5, zone: 88, portee: 92, arme: 0.55, repos: 1.1, poids: 1.7, or: 1, petit: true, eclatement: 6 },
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
Object.assign(NOMS, { panier: 'Panier glouton', boulon: 'Boulon', allumette: 'Allumette', lave: 'Coulée de lave', cerfvolant: 'Cerf-volant', sachet: 'Sachet volant', parapluie: 'Parapluie', drone: 'Drone', ventilo: 'Ventilateur', grappe: 'Grappe de ballons', canopot: 'Canopot', tong: 'Tongalong', gourde: 'Gourde', cactus: 'Cactus à fourchettes', momie: 'Momie', tourbillon: 'Tourbilloplast' });

// Oasis = Égypte antique : mêmes forces que les monstres remplacés. pose = 2e image, montrée pendant l'attaque.
Object.assign(MONSTRES, {
  medjed: { ...MONSTRES.gourde, img: ['f_medjed'], pose: 'f_medjed2', h: 118 },
  ouchebti: { ...MONSTRES.canopot, img: ['f_ouchebti'], pose: 'f_ouchebti2', h: 118 },
  ba: { ...MONSTRES.tong, img: ['f_ba'], pose: 'f_ba2', h: 112 },
  canope: { ...MONSTRES.cactus, img: ['f_canope'], pose: 'f_canope2', h: 122 },
  serpopard: { ...MONSTRES.tourbillon, img: ['f_serpopard'], pose: 'f_serpopard2', h: 215 },
  ammit: { ...MONSTRES.araignee, img: ['f_ammit'], pose: 'f_ammit2', h: 140 },
});
Object.assign(MONSTRES.momie, { img: ['f_momie'], pose: 'f_momie2' });
Object.assign(MONSTRES.sphinx, { img: ['f_sphinx'], pose: 'f_sphinx2' });
Object.assign(NOMS, { medjed: 'Medjed', ouchebti: 'Ouchebti', ba: 'Oiseau bâ', canope: 'Vase canope', serpopard: 'Serpopard', ammit: 'Ammit' });
Object.assign(MONSTRES.boss, { img: ['f_ogre'], pose: 'f_ogre2', h: 440, nom: 'Ogre de sept lieues' }); AUTRES_IMAGES.push('f_ogre', 'f_ogre2');
// Monstres habillés selon la carte : même type et mêmes forces, seuls l'image et le nom changent selon le biome
const TENUES = { clairiere: { // contes de France : tous les monstres de la carte gardent leur type
  papier: { img: ['f_lutin'], pose: 'f_lutin2', h: 116, nom: 'Lutin' }, gobelet: { img: ['f_korrigan'], pose: 'f_korrigan2', h: 114, nom: 'Korrigan' }, canette: { img: ['f_follet'], pose: 'f_follet2', h: 112, nom: 'Feu follet' },
  capsule: { img: ['f_cocadrille'], pose: 'f_cocadrille2', h: 96, nom: 'Cocadrille' },
  pile: { img: ['f_mallet'], pose: 'f_mallet2', h: 158, nom: 'Cheval Mallet' }, panier: { img: ['f_tarasque'], pose: 'f_tarasque2', h: 152, nom: 'Tarasque' }, fantome: { img: ['f_gargouille'], pose: 'f_gargouille2', h: 172, nom: 'Gargouille' },
  neonterne: { img: ['f_menhir'], nom: 'Menhir guérisseur' }, cartox: { img: ['f_armure'], pose: 'f_armure2', nom: 'Armure enchantée' }, ferraille: { img: ['f_geant'], pose: 'f_geant2', nom: 'Géant de Carnac' },
}, forge: { // contes slaves
  allumette: { img: ['f_kikimora'], pose: 'f_kikimora2', h: 122, nom: 'Kikimora' }, boulon: { img: ['f_kolobok'], pose: 'f_kolobok2', h: 98, nom: 'Kolobok' }, ampoule: { img: ['f_domovoi'], pose: 'f_domovoi2', h: 118, nom: 'Domovoï' }, pneu: { img: ['f_bannik'], pose: 'f_bannik2', h: 116, nom: 'Bannik' },
  capsule: { img: ['f_balai'], pose: 'f_balai2', nom: 'Balai ensorcelé' },
  megot: { img: ['f_babayaga'], pose: 'f_babayaga2', h: 176, nom: 'Baba Yaga' }, fut: { img: ['f_isba'], pose: 'f_isba2', h: 176, nom: 'Isba à pattes de poule' }, serpent: { img: ['f_lechi'], pose: 'f_lechi2', h: 180, nom: 'Léchi' },
  neonterne: { img: ['f_poele'], nom: 'Poêle guérisseur' }, cartox: { img: ['f_bogatyr'], pose: 'f_bogatyr2', nom: 'Bogatyr' }, ferraille: { img: ['f_sviatogor'], pose: 'f_sviatogor2', nom: 'Sviatogor' },
}, ciel: { // Mille et Une Nuits et bestiaire persan
  cerfvolant: { img: ['f_tapis'], pose: 'f_tapis2', h: 104, nom: 'Tapis volant' }, sachet: { img: ['f_peri'], pose: 'f_peri2', h: 122, nom: 'Péri farceuse' }, parapluie: { img: ['f_nasnas'], pose: 'f_nasnas2', h: 122, nom: 'Nasnas' }, ballon: { img: ['f_genie'], pose: 'f_genie2', h: 118, nom: 'Petit génie' },
  capsule: { img: ['f_babouche'], pose: 'f_babouche2', nom: 'Babouche ailée' },
  drone: { img: ['f_manticore'], pose: 'f_manticore2', h: 156, nom: 'Manticore' }, ventilo: { img: ['f_div'], pose: 'f_div2', h: 186, nom: 'Div souffleur' }, grappe: { img: ['f_lampe'], pose: 'f_lampe2', h: 190, nom: 'Lampe aux génies' },
  neonterne: { img: ['f_fontaine'], nom: 'Fontaine guérisseuse' }, cartox: { img: ['f_karkadann'], pose: 'f_karkadann2', h: 168, nom: 'Karkadann' }, ferraille: { img: ['f_roc'], pose: 'f_roc2', nom: 'Oiseau Roc' },
}, desert: {
  capsule: { img: ['f_amulette'], pose: 'f_amulette2', nom: 'Scarabée ailé' }, neonterne: { img: ['f_stele'], nom: 'Stèle guérisseuse' },
  cartox: { img: ['f_statue'], pose: 'f_statue2', nom: 'Statue du ka' }, ferraille: { img: ['f_colosse'], pose: 'f_colosse2', nom: 'Colosse de Memnon' },
} };
MONSTRES.dragon.nom = 'Zmeï Gorynytch'; MONSTRES.sylphe.nom = 'Génie des tempêtes'; // leurs dessins gardent leurs noms : g_idle, g_up, g_souffle, s_idle, s_souffle
const COMMUNS = Object.fromEntries([...new Set(Object.values(TENUES).flatMap(Object.keys))].map(k => [k, { ...MONSTRES[k], nom: MONSTRES[k].nom || NOMS[k] }])), NOMS_COMMUNS = Object.fromEntries(Object.keys(COMMUNS).map(k => [k, NOMS[k]]));
function habillerBiome(n) {
  const T = TENUES[ARENES[n % ARENES.length].biome] || {};
  for (const k in COMMUNS) { MONSTRES[k] = { ...COMMUNS[k], ...T[k] }; if (T[k]) NOMS[k] = T[k].nom; else if (NOMS_COMMUNS[k]) NOMS[k] = NOMS_COMMUNS[k]; else delete NOMS[k]; }
}

// ================= Mise en place =================
for (const [nom, B] of Object.entries(BIOMES)) {
  SALLES[B.carte] = B.salle; Object.assign(ARENES[B.arene], B.fiche, { id: B.carte, biome: nom });
  for (const c of [...B.fiche.petits, ...B.fiche.grands].map(k => MONSTRES[k]).concat(Object.values(TENUES[nom] || {}))) for (const i of [...c.img, ...(c.pose ? [c.pose] : [])]) if (!AUTRES_IMAGES.includes(i)) AUTRES_IMAGES.push(i);
}
AUTRES_IMAGES.push(...Object.keys(DECORS_BIOMES));

for (const i of ['x_sphinx', 'x_sphinx2']) if (AUTRES_IMAGES.includes(i)) AUTRES_IMAGES.splice(AUTRES_IMAGES.indexOf(i), 1); AUTRES_IMAGES.push('f_sphinx', 'f_sphinx2');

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
  let coulees = [], tLave = 0;
  function vider() { coulees = []; tLave = 5; vent = null; sables = []; force = 0; tVent = RAFALES.premiere; }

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

  // Champignons : ce sont des objets du décor, ils servent aussi pendant un gardien
  let vol = null;
  function majChampignons(dt) {
    const h = heros; for (const d of decor) if (d.img === 'p_champignon') {
      d.pret = Math.max(0, (d.pret || 0) - dt); d.ecrase = Math.max(0, (d.ecrase || 0) - dt * 2.2);
      if (vol || d.pret || h.mort || h.sort || h.roule > 0 || h.z > 0 || passage || dist(h, d) > CHAMPIGNONS.r) continue;
      const [dx, dy] = direction(), n = H(dx, dy); if (!n) continue; d.pret = CHAMPIGNONS.recharge; d.ecrase = 1; vol = { ux: dx / n, uy: dy / n * 0.8 }; h.z = 1; h.vz = CHAMPIGNONS.elan; Son.jouer('roulade'); Fx.onde(d.x, d.y, 110, '255,210,220', 0.4, 16); Fx.fumee(d.x, d.y, 8, '255,240,220', 50, 200); dire('champignons', 'Boing !', 2, 'Les champignons te font passer par-dessus la foule');
    }
    if (!vol) return; if (h.mort || h.sort || passage) { vol = null; return; }
    if (h.z > 0) { h.invul = Math.max(h.invul, 0.15); h.x += vol.ux * CHAMPIGNONS.vitesse * dt; h.y += vol.uy * CHAMPIGNONS.vitesse * dt; h.pose = 'a_saut'; garder(h); return; }
    vol = null; h.invul = Math.max(h.invul, 0.25); source = 'chute'; frapper(h.x, h.y, CHAMPIGNONS.onde, 0, 360, CHAMPIGNONS.force, { recul: 800 }); Fx.onde(h.x, h.y, CHAMPIGNONS.onde, '255,240,190', 0.4, 26); Fx.fumee(h.x, h.y, 10, '220,210,170', 60, 260); Fx.secouer(9); Son.jouer('gros');
  }

  // Lave : une fissure traverse le sol près du chat, puis se remplit
  const dansBande = (o, c, marge = 0) => { const dx = o.x - c.x, dy = (o.y - c.y) * PERSPECTIVE, l = dx * c.ux + dy * c.uy, w = -dx * c.uy + dy * c.ux; return Math.abs(l) < c.long / 2 && Math.abs(w) < c.large / 2 + marge; };
  function majLaves(dt) {
    if (calme()) { coulees = coulees.filter(c => c.t > LAVES.annonce); tLave = Math.max(tLave, 3); } else if ((tLave -= dt) <= 0) {
      tLave = al(...LAVES.pause); const a = al(-0.5, 0.5) + (Math.random() < 0.5 ? 0 : Math.PI / 2), n = vague % 5 > 2 || vague % 5 === 0 ? 2 : 1;
      for (let i = 0; i < n; i++) { const b = a + i * Math.PI / 2, e = i ? al(-260, 260) : al(-120, 120); coulees.push({ x: heros.x - Math.sin(b) * e, y: heros.y + Math.cos(b) * e / PERSPECTIVE, ux: Math.cos(b), uy: Math.sin(b), a: b, long: LAVES.long, large: LAVES.large, t: 0, g: al(0, 99) }); }
      Son.jouer('vague'); dire('laves', 'La lave monte !', 2.4, 'Sors de la fissure : elle brûle aussi les monstres');
    }
    for (const c of coulees) {
      const avant = c.t; c.t += dt; if (c.t < LAVES.annonce || c.t > LAVES.annonce + LAVES.duree) continue; if (avant < LAVES.annonce) { Son.jouer('gros'); Fx.secouer(7); }
      if (Math.random() < dt * 16) { const l = al(-0.5, 0.5) * c.long; Fx.flamme(c.x + c.ux * l, c.y + c.uy * l / PERSPECTIVE, 26, 1, 40); }
      if (!heros.mort && heros.roule <= 0 && heros.z < 20 && dansBande(heros, c, 6)) toucherHeros(LAVES.degats, heros.x, heros.y, 0, 'lave');
      for (const m of monstres) if (!m.mort && !m.c.vole && !m.c.boss && !m.c.elite && !(m.saut > 0) && m.apparition <= 0 && dansBande(m, c)) { m.vie -= m.vieMax * (m.c.petit ? LAVES.petit : LAVES.grand) * dt; m.vu = 1; if (Math.random() < dt * 5) Fx.flamme(m.x, m.y - 20, m.r * 0.6, 1, 26); if (m.vie <= 0) tuer(m, 0, 0); }
    }
    coulees = coulees.filter(c => c.t < LAVES.annonce + LAVES.duree + 0.5);
  }
  function dessinerLave(q, c) { // un lit brisé, toujours le même pour une coulée : bord sombre, lave orange, cœur jaune qui défile
    if (!voit(c.x, c.y, c.long / 2 + 80, c.long / 2 + 80)) return; const chaud = c.t > LAVES.annonce, a = chaud ? borne((LAVES.annonce + LAVES.duree + 0.5 - c.t) * 2, 0, 1) : 1, k = Math.min(1, c.t / 0.5), L = c.long / 2 * k, W = c.large / 2;
    const bord = (l, s, f) => s * (W * f * Math.sqrt(Math.max(0.02, 1 - (l / (c.long / 2)) ** 4)) + Math.sin(l * 0.021 + c.g + s) * 9 * f);
    const lit = f => { const P = []; for (let s = -1; s <= 1; s += 2) for (let i = 0; i <= 12; i++) { const l = s * L * (i / 6 - 1) * (1 - (1 - f) * 0.08); P.push([l, bord(l, s, f)]); } q.beginPath(); for (let i = 0; i <= P.length; i++) { const a = P[i % P.length], b = P[(i + 1) % P.length], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; i ? q.quadraticCurveTo(a[0], a[1], x, y) : q.moveTo(x, y); } q.closePath(); }; // bords arrondis
    q.save(); q.translate(c.x, c.y); q.scale(1, 1 / PERSPECTIVE); q.rotate(c.a); q.lineJoin = 'round'; q.globalAlpha = a;
    if (!chaud) { lit(1); q.globalAlpha = 0.28 + 0.14 * Math.sin(temps * 14); q.fillStyle = '#ff4a1c'; q.fill(); q.globalAlpha = 0.95; q.strokeStyle = '#ff3b1c'; q.lineWidth = 6; q.setLineDash([26, 16]); q.stroke(); q.setLineDash([]); q.strokeStyle = '#4a1508'; q.lineWidth = 12; q.beginPath(); for (let i = 0; i <= 20; i++) { const l = -L + 2 * L * i / 20, w = Math.sin(i * 2.3 + c.g) * 20; i ? q.lineTo(l, w) : q.moveTo(l, w); } q.stroke(); q.strokeStyle = '#ffb02e'; q.lineWidth = 5; q.stroke(); }
    else { lit(1.5); q.globalAlpha = a * (0.26 + 0.07 * Math.sin(temps * 5)); q.fillStyle = '#ffb02e'; q.fill(); q.globalAlpha = a; lit(1.12); q.fillStyle = '#5a1c0c'; q.fill(); lit(0.98); q.fillStyle = '#ff5a14'; q.fill(); lit(0.7); q.fillStyle = '#ff9420'; q.fill(); lit(0.4); q.fillStyle = '#ffb52e'; q.fill(); q.fillStyle = '#8a2a0e'; for (let i = 0; i < 6; i++) { const u = ((temps * 0.13 + i / 6 + 0.04) % 1 * 2 - 1) * L * 0.86, w = Math.sin(i * 1.9 + c.g) * W * 0.5; q.beginPath(); q.ellipse(u, w, 20 + 7 * Math.sin(i * 3), 11, i, 0, TAU); q.fill(); } q.strokeStyle = '#ffe36a'; q.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = ((temps * 0.22 + i / 9) % 1 * 2 - 1) * L * 0.88, w = Math.sin(i * 2.4 + c.g) * W * 0.42; q.lineWidth = 11 + 5 * Math.sin(i * 1.7); q.beginPath(); q.moveTo(u - 30, w); q.quadraticCurveTo(u, w - 10, u + 30, w); q.stroke(); } }
    q.restore(); q.globalAlpha = 1;
  }

  // ---- Dessins au sol
  const ombreNuage = document.createElement('canvas'); ombreNuage.width = 256; ombreNuage.height = 128;
  { const q = ombreNuage.getContext('2d'); for (const [x, y, r] of [[70, 74, 50], [118, 56, 54], [170, 66, 56], [206, 82, 38], [130, 86, 40]]) { const d = q.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(20,70,110,.55)'); d.addColorStop(1, 'rgba(20,70,110,0)'); q.fillStyle = d; q.fillRect(x - r, y - r, r * 2, r * 2); } }
  const voit = (x, y, l, h) => Math.abs(x - cam.x) < vueL / 2 + l && Math.abs(y - cam.y) < vueH / 2 + h;
  function ombresNuages(q, force) { for (let i = 0; i < 4; i++) { const l = CARTE.l + 1600, X = (i * 1730 + temps * 46) % l - 800, Y = 420 + (i * 870) % (CARTE.h - 700); if (voit(X, Y, 760, 380)) { q.globalAlpha = force; q.drawImage(ombreNuage, X - 760, Y - 380, 1520, 760); } } q.globalAlpha = 1; }
  function sol(q) {
    const B = ici(); if (!B) return;
    if (B.particularite === 'champignons') { ombresNuages(q, 0.3); return; }
    if (B.particularite === 'laves') { for (const c of coulees) dessinerLave(q, c); return; }
    if (B.particularite === 'rafales') {
      ombresNuages(q, 0.34);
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
  const AIRS = { rafales: { petale: true, c: ['#ffb3d4', '#ffd7e8', '#ff96c2'] }, sables: { c: ['#ffd987', '#fff0c2'] }, champignons: { petale: true, c: ['#ffffff', '#ffe27a', '#d8f59a'] }, laves: { monte: true, c: ['#ffb347', '#ffe27a'] } };
  const airs = Array.from({ length: 34 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: al(0.5, 1.2), p: al(0, TAU), r: al(6, 11), i })); let glisse = 0, sens = 1;
  function avancerAir(dt) { if (vent) sens = vent.ux < 0 ? -1 : 1; glisse += dt * sens * (0.035 + force * 0.75); }
  function dessus(q) {
    const B = ici(); if (!B || etat === 'titre') return; const air = AIRS[B.particularite], ciel = air.petale, gx = cam.x - vueL / 2, gy = cam.y - vueH / 2, n = vueL < 900 ? 18 : airs.length;
    for (let i = 0; i < n; i++) {
      const p = airs[i], X = gx + (((p.x + glisse * p.v - cam.x / 2600) % 1 + 1) % 1) * vueL, Y = gy + (((p.y + temps * 0.03 * p.v * (ciel ? 1 : 0.2) - cam.y / 1700) % 1 + 1) % 1) * vueH + Math.sin(temps * 1.6 + p.p) * 16; q.globalAlpha = ciel ? 0.9 : 0.6;
      if (ciel) { const k = Math.cos(temps * 2.6 * p.v + p.p); q.fillStyle = air.c[i % 3]; q.beginPath(); q.ellipse(X, Y, p.r, Math.max(1.5, p.r * 0.6 * Math.abs(k)), temps * p.v + p.p, 0, TAU); q.fill(); } else { q.fillStyle = air.c[i % 2]; air.monte ? q.fillRect(X, gy + vueH - (Y - gy), p.r * 0.6, p.r * 0.6) : q.fillRect(X, Y, p.r * 1.6, 2.5); }
    } q.globalAlpha = 1;
  }
  // Petites tornades de sable, pales qui soufflent : ce que certains monstres laissent derrière eux
  function trainees(dt) { for (const m of monstres) if (m.type === 'tourbillon' && m.apparition <= 0 && Math.random() < dt * 9) Fx.fumee(m.x, m.y, 1, '225,178,95', 30, 60); }

  // ---- Objets du décor qui bougent
  const angleMoulin = () => temps * 1.4 + glisse * 26;
  function objet(d) { // vrai si l'objet est dessiné ici
    const D = DECORS_BIOMES[d.img]; if (!D || !(D.moulin || D.v || D.flotte || D.tremplin)) return false; const im = img[d.img], e = d.h / im.height, w = im.width * e, cache = heros.y < d.y && d.y - heros.y < d.h * 0.85 && Math.abs(heros.x - d.x) < w * 0.45;
    ombre(d.x, d.y - 4, D.moulin ? 34 : w * 0.36, 0.3); g.globalAlpha = cache ? 0.5 : 1; g.save(); g.translate(d.x, d.y + 8);
    if (D.moulin) { const cx = MOULIN.x * e, cy = MOULIN.y * e, R = MOULIN.r * e, [px, pl] = MOULIN.mat; g.drawImage(im, px, 300, pl, 160, -pl * e / 2, -d.h + cy, pl * e, d.h - cy); g.translate(0, -d.h + cy); g.rotate(angleMoulin()); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.drawImage(im, 0, 0, im.width, MOULIN.bas, -cx, -cy, w, MOULIN.bas * e); }
    else if (D.tremplin) { const k = Math.sin((d.ecrase || 0) * Math.PI * 3) * (d.ecrase || 0) * 0.35 + (d.pret ? 0 : Math.sin(temps * 3 + d.ph) * 0.035); g.scale(1 + k, 1 - k); g.drawImage(im, -w / 2, -d.h, w, d.h); }
    else if (D.flotte) g.drawImage(im, -w / 2, -d.h - 14 + Math.sin(temps * 1.6 + d.ph) * 9, w, d.h);
    else { g.transform(1, 0, Math.sin(temps * 1.5 + d.ph) * D.v * 0.6 - sens * force * D.v * 3, 1, 0, 0); g.drawImage(im, -w / 2, -d.h, w, d.h); }
    g.restore(); g.globalAlpha = 1; return true;
  }
  const MOULIN = { x: 129, y: 143, r: 134, bas: 262, mat: [97, 50] }; // relevés sur le dessin : moyeu, rayon des pales, mât

  // Pour les essais : la particularité est-elle à l'écran ? fort = en pleine action
  function enScene(fort) {
    const pres = o => Math.abs(o.x - cam.x) < vueL * 0.42 && Math.abs(o.y - cam.y) < vueH * 0.4;
    switch (ici() && ici().particularite) { case 'rafales': return !!vent && (fort ? vent.lance : vent.t > 0.8); case 'sables': return sables.some(s => actif(s) && pres(s)); case 'champignons': return fort ? !!vol && heros.z > 90 : decor.some(d => d.img === 'p_champignon' && pres(d)); case 'laves': return coulees.some(c => pres(c) && (fort ? c.t > LAVES.annonce + 0.5 && c.t < LAVES.annonce + 2.5 : c.t > 0.8 && c.t < LAVES.annonce)); }
  }
  const MAJ = { rafales: majRafales, sables: majSables, champignons: majChampignons, laves: majLaves };
  function maj(dt) { const B = ici(); if (!B) return; MAJ[B.particularite](dt); avancerAir(dt); trainees(dt); }
  function recommencer() { dits = new Set(); }
  return { enScene, preparerCartes, vider, maj, sol, dessus, objet, freiner, recommencer, carteLue: n => { const B = biomeDe(n); return !B || img[B.carte] instanceof Image; }, get vent() { return vent; }, set vent(v) { vent = v; }, get sables() { return sables; }, get coulees() { return coulees; }, get vol() { return vol; }, objets: () => (ici() && ici().objets) || [] };
})();

Biomes.preparerCartes(0); // la première carte doit être prête avant la première partie

// ================= Branchements =================
{
  const batir0 = batir; batir = function (n) { if (n === 0) Biomes.recommencer(); Biomes.preparerCartes(n); Biomes.vider(); habillerBiome(n); batir0(n); for (const [i, x, y] of Biomes.objets()) decor.push({ img: i, x, y, choc: 0, ph: al(0, 9) }); for (const d of decor) if (DECORS_BIOMES[d.img]) { d.h = DECORS_BIOMES[d.img].h; d.r = DECORS_BIOMES[d.img].r; } };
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
