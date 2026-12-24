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
      decor: [['p_fourneau', 1200, 950], ['p_fourneau', 3200, 950], ['p_mortier', 1150, 1600], ['p_mortier', 3250, 1600]] },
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
  neige: {
    arene: 4, carte: 'b5', sol: '#eef0fb', particularite: 'glace',
    salle: { taille: { l: 4400, h: 2475 }, cadre: true, centre: [2200, 1230], feux: [], eaux: [], murs: [], sol: [[1450, 500], [2950, 500], [3230, 640], [3560, 640], [3890, 830], [4000, 1390], [3850, 1650], [3330, 1900], [2950, 2060], [1450, 2060], [1080, 1900], [540, 1650], [400, 1390], [510, 830], [860, 640], [1170, 640]] },
    fiche: { nom: 'La Montagne du géant', fond: 'fond1', ambiance: [252, 253, 255], halo: '255,250,235', brume: '170,215,255', porte: '110,205,255', poussiere: ['255,255,255', '200,235,255'], sombre: '#24508c',
      petits: ['gant', 'bonnet', 'boule', 'patin'], grands: ['luge', 'canon', 'frigo'],
      decor: [['p_sapin', 1200, 900], ['p_sapin', 3200, 1690], ['p_sapin', 3330, 880], ['p_sapin', 1050, 1650], ['p_glace', 1750, 1720], ['p_glace', 2750, 800]] },
  },
  neons: {
    arene: 5, carte: 'b6', sol: '#b0a6dc', particularite: 'dalles',
    salle: { taille: { l: 4400, h: 2475 }, cadre: true, centre: [2200, 1230], feux: [], eaux: [], murs: [], sol: [[1450, 500], [2950, 500], [3230, 640], [3560, 640], [3890, 830], [4000, 1390], [3850, 1650], [3330, 1900], [2950, 2060], [1450, 2060], [1080, 1900], [540, 1650], [400, 1390], [510, 830], [860, 640], [1170, 640]] },
    fiche: { nom: 'La Ville de néons', fond: 'fond2', ambiance: [250, 246, 255], halo: '255,220,250', brume: '150,90,220', porte: '255,110,200', poussiere: ['255,170,220', '120,230,255'], sombre: '#241a58',
      petits: ['souris', 'telephone', 'manette', 'casque'], grands: ['cable', 'robot', 'borne'],
      decor: [['p_cerisier', 1200, 900], ['p_cerisier', 3200, 1690], ['p_toro', 3330, 880], ['p_toro', 1050, 1650], ['p_toro', 1750, 1720], ['p_toro', 2750, 800]] },
  },
  plage: {
    arene: 6, carte: 'b7', sol: '#fad68e', particularite: 'maree', mer: { x: 2200, y: 1230, rx: 2000, ry: 900 },
    salle: { taille: { l: 4400, h: 2475 }, cadre: true, centre: [2200, 1230], feux: [], eaux: [], murs: [], sol: [[1450, 500], [2950, 500], [3230, 640], [3560, 640], [3890, 830], [4000, 1390], [3850, 1650], [3330, 1900], [2950, 2060], [1450, 2060], [1080, 1900], [540, 1650], [400, 1390], [510, 830], [860, 640], [1170, 640]] },
    fiche: { nom: 'Le Lagon de la Lusca', fond: 'fond1', ambiance: [255, 252, 244], halo: '255,250,225', brume: '90,220,235', porte: '60,220,235', poussiere: ['255,255,255', '255,226,150'], sombre: '#0f5a86',
      petits: ['lunettes', 'seau', 'bouteille', 'crabe'], grands: ['bouee', 'transat', 'goudron'],
      decor: [['p_parasol', 1200, 900], ['p_parasol', 3200, 1690], ['p_chateau', 3330, 880], ['p_chateau', 1050, 1650], ['p_parasol', 1750, 1720], ['p_chateau', 2750, 800]] },
  },
  jungle: {
    arene: 7, carte: 'b8', sol: '#9cd4aa', particularite: 'plantes',
    salle: { taille: { l: 4400, h: 2475 }, cadre: true, centre: [2200, 1230], feux: [], eaux: [], murs: [], sol: [[1450, 500], [2950, 500], [3230, 640], [3560, 640], [3890, 830], [4000, 1390], [3850, 1650], [3330, 1900], [2950, 2060], [1450, 2060], [1080, 1900], [540, 1650], [400, 1390], [510, 830], [860, 640], [1170, 640]] },
    fiche: { nom: 'La Jungle de la Boiúna', fond: 'fond1', ambiance: [248, 255, 244], halo: '240,255,205', brume: '70,190,130', porte: '120,240,120', poussiere: ['200,255,140', '255,220,120'], sombre: '#0f4a3a',
      petits: ['gantjardin', 'mousse', 'pot', 'arrosoir'], grands: ['tuyau', 'tondeuse', 'brouette'],
      decor: [['p_piege', 1300, 900], ['p_piege', 3100, 1660], ['p_piege', 2720, 820], ['p_piege', 1680, 1740], ['p_heliconia', 3330, 960], ['p_heliconia', 1050, 1600], ['p_idole', 780, 1180], ['p_idole', 3620, 1300]] },
  },
  ocean: {
    arene: 8, carte: 'b9', sol: '#e8e2de', particularite: 'courants',
    salle: { taille: { l: 4400, h: 2475 }, cadre: true, centre: [2200, 1230], feux: [], eaux: [], murs: [], sol: [[1450, 500], [2950, 500], [3230, 640], [3560, 640], [3890, 830], [4000, 1390], [3850, 1650], [3330, 1900], [2950, 2060], [1450, 2060], [1080, 1900], [540, 1650], [400, 1390], [510, 830], [860, 640], [1170, 640]] },
    fiche: { nom: 'La Cité engloutie de Cétus', fond: 'fond1', ambiance: [240, 250, 255], halo: '215,248,255', brume: '50,150,225', porte: '90,230,255', poussiere: ['190,245,255', '255,255,255'], sombre: '#0c2f6e',
      petits: ['masque', 'palme', 'cuillere', 'bille'], grands: ['filet', 'ancre', 'scaphandre'],
      decor: [['p_colonne_grecque', 1200, 900], ['p_colonne_grecque', 3200, 1690], ['p_colonne_grecque', 2750, 800], ['p_corail', 3330, 880], ['p_corail', 1050, 1650], ['p_corail', 1750, 1720]] },
  },
  fumee: {
    arene: 9, carte: 'b10', sol: '#788eba', particularite: 'nuages',
    salle: { taille: { l: 4400, h: 2475 }, cadre: true, centre: [2200, 1230], feux: [], eaux: [], murs: [], sol: [[1450, 500], [2950, 500], [3230, 640], [3560, 640], [3890, 830], [4000, 1390], [3850, 1650], [3330, 1900], [2950, 2060], [1450, 2060], [1080, 1900], [540, 1650], [400, 1390], [510, 830], [860, 640], [1170, 640]] },
    fiche: { nom: 'La Lande de Balor', fond: 'fond2', ambiance: [250, 246, 255], halo: '255,226,246', brume: '170,70,190', porte: '110,240,170', poussiere: ['255,190,245', '190,255,190'], sombre: '#2a1050',
      petits: ['fumigene', 'briquet', 'cendrier', 'grillepain'], grands: ['voiture', 'vapeur', 'cheminee'],
      decor: [['p_menhir', 1200, 900], ['p_menhir', 3200, 1690], ['p_menhir', 2750, 800], ['p_marmite', 3330, 880], ['p_marmite', 1050, 1650], ['p_marmite', 1750, 1720]] },
  },
};
// h = hauteur, r = rayon de l'obstacle, v = force du balancement
const DECORS_BIOMES = { p_menhir: { h: 290, r: 54 }, p_marmite: { h: 170, r: 60 }, p_colonne_grecque: { h: 290, r: 56 }, p_corail: { h: 220, r: 56, v: 0.03 }, p_heliconia: { h: 280, r: 30, v: 0.05 }, p_idole: { h: 220, r: 70 }, p_parasol: { h: 300, r: 30, v: 0.03 }, p_chateau: { h: 170, r: 66 }, p_cerisier: { h: 340, r: 32, v: 0.04 }, p_toro: { h: 200, r: 50 }, p_piege: { h: 210, r: 0, piege: true }, p_sapin: { h: 330, r: 44, v: 0.03 }, p_glace: { h: 210, r: 66 }, p_champignon: { h: 150, r: 0, tremplin: true }, p_marguerite: { h: 300, r: 26, v: 0.07 }, p_fourneau: { h: 260, r: 62 }, p_mortier: { h: 300, r: 60 }, p_moulin: { h: 270, r: 20, moulin: true }, p_arbre_ciel: { h: 330, r: 34, v: 0.05 }, p_cristal_ciel: { h: 190, r: 52, flotte: true }, p_palmier: { h: 370, r: 30, v: 0.06 }, p_obelisque: { h: 330, r: 48 }, p_chat_sable: { h: 230, r: 52 } };
// Rafales : le vent prévient, puis pousse tout le monde. pousse = pixels par seconde ; le chat garde l'avantage en courant dans le bon sens. Jamais pendant un gardien.
const RAFALES = { premiere: 6, pause: [9, 13], annonce: 1.6, duree: 3.6, heros: 165, petit: 190, grand: 60, butin: 130 };
// Sables mouvants : ils se déplacent ; heros, petit, grand = part de la vitesse gardée dedans (la roulade et ce qui vole passent sans ralentir). Jamais pendant un gardien.
const SABLES = { nombre: 5, r: [150, 195], vie: [13, 19], annonce: 1.3, heros: 0.55, petit: 0.3, grand: 0.45, aspire: 45 };

// Champignons-tremplins : le chat bondit dans le sens où il court, sans pouvoir être touché, et repousse la foule en retombant
const CHAMPIGNONS = { r: 78, elan: 1050, vitesse: 760, recharge: 2.5, onde: 230, force: 1.4 };
// Coulées de lave : une fissure prévient, puis la lave passe. degats = chat ; petit, grand = part de vie perdue par seconde ; rien contre les élites
const LAVES = { pause: [6, 9], annonce: 1.5, duree: 3.4, long: 1250, large: 130, degats: 6, petit: 0.45, grand: 0.1 };
// Plaques de glace : on y va plus vite (elan), mais on met du temps à tourner (inertie : plus c'est bas, plus ça glisse). Les petits monstres glissent aussi. Jamais pendant un gardien.
const GLACE = { nombre: 4, r: [240, 330], vie: [16, 24], annonce: 0.9, elan: 1.22, inertie: 2.6, petit: 1.3 };
// Dalles électriques : elles clignotent, puis se déchargent une fois. degats = chat ; petit, grand = part de vie perdue ; etourdi en secondes. Jamais pendant un gardien.
const DALLES = { l: 300, h: 210, pause: [5, 7.5], annonce: 1.25, duree: 0.45, degats: 3, petit: 0.4, grand: 0.08, etourdi: 0.9 };
const MOTIFS = [[[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]], [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]], [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]], [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2], [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2]]]; // damier, croix, anneau, rangées : il reste toujours une dalle sûre à côté
// Marée : le sable sec rétrécit jusqu'à min, puis revient. heros, petit, grand = part de la vitesse gardée dans l'eau. Basse pendant un gardien.
const MAREE = { bas: 13, monte: 3, haut: 8, descend: 3, min: 0.55, heros: 0.65, petit: 0.5, grand: 0.75 };
// Plantes gourmandes : elles croquent tout ce qui s'approche, puis digèrent. petits = nombre avalé d'un coup ; grand = part de vie perdue ; degats = chat. Endormies pendant un gardien.
const PLANTES = { r: 135, annonce: 0.8, digere: 4, petits: 3, grand: 0.15, degats: 5 };
// Courants marins : trois bandes qui poussent, et qui changent de sens. En pixels par seconde. Jamais pendant un gardien.
const COURANTS = { large: 400, ecart: 520, change: 14, heros: 150, petit: 180, grand: 60, butin: 110 };
// Nuages de fumée : le chat les dissipe en restant dedans (tenir secondes) et se soigne ; oubliés, ils éclatent. Jamais pendant un gardien.
const NUAGES = { nombre: 2, r: 150, pause: [5, 8], vie: 10, tenir: 1.1, soin: 0.03, eclat: 250, annonce: 1.5, degats: 5 };

// Mêmes forces que les monstres qu'ils remplacent. bande = lanière qui ralentit au lieu de foudroyer.
Object.assign(MONSTRES, {
  panier: { img: ['m_panier'], h: 160, r: 48, vie: 90, vitesse: 160, degats: 10, zone: 145, portee: 280, arme: 0.7, repos: 1.4, poids: 0.7, or: 3, animal: true, saute: true },
  boulon: { img: ['t_boulon'], h: 92, r: 30, vie: 21, vitesse: 185, degats: 7, portee: 300, arme: 0.6, repos: 1.4, poids: 1, or: 2, petit: true, fonce: 330 },
  allumette: { img: ['t_allumette'], h: 118, r: 25, vie: 11, vitesse: 245, degats: 5, zone: 88, portee: 92, arme: 0.55, repos: 1.1, poids: 1.7, or: 1, petit: true, eclatement: 6 },
  gant: { img: ['t_gant'], h: 110, r: 27, vie: 11, vitesse: 235, degats: 5, zone: 84, portee: 86, arme: 0.5, repos: 1.1, poids: 1.7, or: 1, petit: true },
  bonnet: { img: ['t_bonnet'], h: 104, r: 28, vie: 11, vitesse: 262, degats: 4, zone: 78, portee: 84, arme: 0.45, repos: 0.9, poids: 1.9, or: 1, petit: true },
  boule: { img: ['t_boule'], h: 112, r: 29, vie: 21, vitesse: 185, degats: 6, zone: 96, portee: 100, arme: 0.6, repos: 1.2, poids: 1.1, or: 1, petit: true, froid: 0.8 },
  patin: { img: ['t_patin'], h: 108, r: 30, vie: 14, vitesse: 220, degats: 6, portee: 360, arme: 0.55, repos: 1.3, poids: 1.5, or: 1, petit: true, fonce: 400 },
  luge: { img: ['m_luge'], h: 160, r: 52, vie: 105, vitesse: 190, degats: 12, portee: 520, arme: 0.8, repos: 1.6, poids: 0.6, or: 3, animal: true, fonce: 600, large: 112 },
  canon: { img: ['m_canon'], h: 158, r: 48, vie: 80, vitesse: 155, degats: 9, portee: 320, arme: 0.75, repos: 1.5, poids: 0.8, or: 3, animal: true, jet: 430 },
  souris: { img: ['t_souris'], h: 90, r: 30, vie: 12, vitesse: 250, degats: 5, zone: 92, portee: 95, arme: 0.55, repos: 1.1, poids: 1.6, or: 1, petit: true, eclair: true },
  telephone: { img: ['t_telephone'], h: 116, r: 27, vie: 13, vitesse: 205, degats: 5, portee: 430, arme: 0.6, repos: 1.8, poids: 1.4, or: 1, petit: true, tireur: true, salve: 1 },
  manette: { img: ['t_manette'], h: 104, r: 31, vie: 14, vitesse: 215, degats: 6, zone: 112, portee: 260, arme: 0.55, repos: 1.3, poids: 1.5, or: 1, petit: true, saute: true },
  casque: { img: ['t_casque'], h: 104, r: 29, vie: 10, vitesse: 280, degats: 5, zone: 82, portee: 110, arme: 0.45, repos: 0.9, vole: 52, poids: 1.7, or: 1, petit: true },
  robot: { img: ['m_robot'], h: 118, r: 54, vie: 100, vitesse: 195, degats: 10, portee: 400, arme: 0.7, repos: 1.4, poids: 0.6, or: 3, animal: true, fonce: 460, large: 118 },
  borne: { img: ['m_borne'], h: 190, r: 50, vie: 115, vitesse: 150, degats: 8, portee: 500, arme: 0.8, repos: 1.9, poids: 0.5, or: 4, animal: true, tireur: true },
  lunettes: { img: ['t_lunettes'], h: 66, r: 28, vie: 10, vitesse: 280, degats: 5, zone: 82, portee: 110, arme: 0.45, repos: 0.9, vole: 60, poids: 1.8, or: 1, petit: true },
  seau: { img: ['t_seau'], h: 110, r: 29, vie: 16, vitesse: 200, degats: 6, zone: 112, portee: 260, arme: 0.6, repos: 1.3, poids: 1.3, or: 1, petit: true, saute: true },
  bouee: { img: ['m_bouee'], h: 138, r: 50, vie: 90, vitesse: 190, degats: 10, portee: 440, arme: 0.75, repos: 1.5, poids: 1, or: 3, animal: true, fonce: 520, large: 110, nage: true },
  transat: { img: ['m_transat'], h: 180, r: 50, vie: 110, vitesse: 170, degats: 11, zone: 175, portee: 380, arme: 0.65, repos: 1.4, poids: 0.7, or: 3, animal: true, saute: true },
  gantjardin: { img: ['t_gantjardin'], h: 108, r: 27, vie: 11, vitesse: 240, degats: 5, zone: 84, portee: 86, arme: 0.5, repos: 1.1, poids: 1.7, or: 1, petit: true },
  pot: { img: ['t_pot'], h: 112, r: 30, vie: 21, vitesse: 185, degats: 6, zone: 96, portee: 100, arme: 0.6, repos: 1.2, poids: 1.1, or: 1, petit: true },
  arrosoir: { img: ['t_arrosoir'], h: 108, r: 30, vie: 13, vitesse: 205, degats: 5, portee: 430, arme: 0.6, repos: 1.8, poids: 1.4, or: 1, petit: true, tireur: true, salve: 1 },
  tuyau: { img: ['m_tuyau'], h: 170, r: 46, vie: 85, vitesse: 160, degats: 9, portee: 320, arme: 0.75, repos: 1.5, poids: 0.8, or: 3, animal: true, jet: 430 },
  tondeuse: { img: ['m_tondeuse'], h: 150, r: 54, vie: 110, vitesse: 190, degats: 12, portee: 520, arme: 0.8, repos: 1.6, poids: 0.5, or: 3, animal: true, fonce: 600, large: 118 },
  brouette: { img: ['m_brouette'], h: 160, r: 52, vie: 100, vitesse: 185, degats: 11, zone: 180, portee: 400, arme: 0.65, repos: 1.4, poids: 0.7, or: 3, animal: true, saute: true },
  masque: { img: ['t_masque'], h: 104, r: 29, vie: 14, vitesse: 225, degats: 5, zone: 86, portee: 90, arme: 0.5, repos: 1.1, poids: 1.5, or: 1, petit: true },
  palme: { img: ['t_palme'], h: 112, r: 28, vie: 12, vitesse: 230, degats: 5, zone: 108, portee: 260, arme: 0.55, repos: 1.3, poids: 1.6, or: 1, petit: true, saute: true },
  cuillere: { img: ['t_cuillere'], h: 116, r: 24, vie: 10, vitesse: 255, degats: 5, portee: 320, arme: 0.55, repos: 1.2, poids: 1.8, or: 1, petit: true, fonce: 360 },
  filet: { img: ['m_filet'], h: 170, r: 50, vie: 110, vitesse: 160, degats: 9, portee: 480, arme: 0.8, repos: 1.6, poids: 0.7, or: 3, animal: true, bande: 600, ralentit: 1.2 },
  ancre: { img: ['m_ancre'], h: 188, r: 50, vie: 140, vitesse: 150, degats: 13, zone: 185, portee: 380, arme: 0.7, repos: 1.5, poids: 0.4, or: 4, animal: true, saute: true },
  scaphandre: { img: ['m_scaphandre'], h: 192, r: 50, vie: 130, vitesse: 145, degats: 10, portee: 500, arme: 0.7, repos: 1.6, poids: 0.5, or: 4, animal: true, tireur: true },
  fumigene: { img: ['t_fumigene'], h: 118, r: 26, vie: 13, vitesse: 215, degats: 5, zone: 90, portee: 95, arme: 0.6, repos: 1.2, poids: 1.6, or: 1, petit: true, eclatement: 6 },
  briquet: { img: ['t_briquet'], h: 122, r: 25, vie: 12, vitesse: 250, degats: 5, zone: 88, portee: 92, arme: 0.5, repos: 1.1, poids: 1.7, or: 1, petit: true },
  cendrier: { img: ['t_cendrier'], h: 92, r: 33, vie: 22, vitesse: 180, degats: 6, portee: 300, arme: 0.6, repos: 1.4, poids: 1, or: 2, petit: true, fonce: 330 },
  grillepain: { img: ['t_grillepain'], h: 104, r: 30, vie: 14, vitesse: 205, degats: 5, portee: 430, arme: 0.6, repos: 1.8, poids: 1.3, or: 1, petit: true, tireur: true, salve: 1 },
  cheminee: { img: ['m_cheminee'], h: 186, r: 50, vie: 130, vitesse: 145, degats: 11, portee: 520, arme: 0.7, repos: 1.5, poids: 0.5, or: 4, animal: true, tireur: true, feu: true },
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
MONSTRES.crabe.nage = true; 
Object.assign(NOMS, { plante: 'Plante gourmande', nuage: 'Nuage de fumée', gantjardin: 'Gant de jardin', pot: 'Pot de fleurs', arrosoir: 'Arrosoir', tuyau: 'Tuyau d\'arrosage', tondeuse: 'Tondeuse', brouette: 'Brouette', masque: 'Masque de plongée', palme: 'Palme', cuillere: 'Cuillère', filet: 'Filet oublié', ancre: 'Ancre rouillée', scaphandre: 'Scaphandre', fumigene: 'Fumigène', briquet: 'Briquet', cendrier: 'Cendrier', grillepain: 'Grille-pain', cheminee: 'Cheminée', gant: 'Moufle', bonnet: 'Bonnet', boule: 'Boule à neige', patin: 'Patin à glace', luge: 'Luge folle', canon: 'Canon à neige', dalle: 'Dalle électrique', souris: 'Souris', telephone: 'Téléphone fêlé', manette: 'Manette', casque: 'Casque audio', robot: 'Robot aspirateur', borne: 'Borne d\'arcade', lunettes: 'Lunettes de soleil', seau: 'Seau de plage', bouee: 'Bouée', transat: 'Transat', panier: 'Panier glouton', boulon: 'Boulon', allumette: 'Allumette', lave: 'Coulée de lave', cerfvolant: 'Cerf-volant', sachet: 'Sachet volant', parapluie: 'Parapluie', drone: 'Drone', ventilo: 'Ventilateur', grappe: 'Grappe de ballons', canopot: 'Canopot', tong: 'Tongalong', gourde: 'Gourde', cactus: 'Cactus à fourchettes', momie: 'Momie', tourbillon: 'Tourbilloplast' });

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
}, plage: { // légendes des Caraïbes
  capsule: { img: ['f_coco'], pose: 'f_coco2', nom: 'Coco hanté' }, bouteille: { img: ['f_duppy'], pose: 'f_duppy2', h: 128, nom: 'Duppy' }, crabe: { img: ['f_coffre'], pose: 'f_coffre2', h: 104, nom: 'Coffre maudit' },
  goudron: { img: ['f_massa'], pose: 'f_massa2', h: 178, nom: 'Massacooramaan' }, goutte: { img: ['f_boue'], nom: 'Goutte de vase' },
  neonterne: { img: ['f_tambour'], nom: 'Tambour enchanté' }, cartox: { img: ['f_pirate'], pose: 'f_pirate2', nom: 'Pirate maudit' }, ferraille: { img: ['f_moko'], pose: 'f_moko2', nom: 'Moko Jumbie' },
}, fumee: { // légendes d'Irlande : les cinq types nés avec ce biome sont dans NEUFS
  capsule: { img: ['f_trefle'], pose: 'f_trefle2', nom: 'Trèfle malicieux' }, vapeur: { img: ['f_banshee'], pose: 'f_banshee2', h: 200, nom: 'Banshee' }, voiture: { img: ['f_carrosse'], pose: 'f_carrosse2', h: 184, nom: 'Carrosse fantôme' },
  neonterne: { img: ['f_harpe'], nom: 'Harpe enchantée' }, cartox: { img: ['f_dullahan'], pose: 'f_dullahan2', nom: 'Dullahan' }, ferraille: { img: ['f_chaussee'], pose: 'f_chaussee2', nom: 'Géant de la Chaussée' },
}, ocean: { // mythes de la Grèce antique : les six types nés avec ce biome sont dans NEUFS
  bille: { img: ['f_grees'], pose: 'f_grees2', h: 102, nom: 'Œil des Grées' }, capsule: { img: ['f_theatre'], pose: 'f_theatre2', nom: 'Masque de théâtre' },
  neonterne: { img: ['f_amphore'], nom: 'Amphore enchantée' }, cartox: { img: ['f_spartoi'], pose: 'f_spartoi2', nom: 'Guerrier spartoï' }, ferraille: { img: ['f_talos'], pose: 'f_talos2', nom: 'Talos' },
}, jungle: { // légendes du Brésil : les six types nés avec ce biome sont dans NEUFS
  mousse: { img: ['f_boitata'], pose: 'f_boitata2', h: 100, nom: 'Boitatá' }, capsule: { img: ['f_guarana'], pose: 'f_guarana2', nom: 'Guarana curieux' },
  neonterne: { img: ['f_nenuphar'], nom: 'Vitória-régia' }, cartox: { img: ['f_caipora'], pose: 'f_caipora2', nom: 'Caipora' }, ferraille: { img: ['f_anhanga'], pose: 'f_anhanga2', nom: 'Anhangá' },
}, neons: { // esprits du Japon : les six types nés avec ce biome sont dans NEUFS
  capsule: { img: ['f_sandale'], pose: 'f_sandale2', nom: 'Sandale hantée' }, cable: { img: ['f_miroir'], pose: 'f_miroir2', h: 180, nom: 'Miroir hanté' },
  neonterne: { img: ['f_theiere'], nom: 'Théière tanuki' }, cartox: { img: ['f_oni'], pose: 'f_oni2', nom: 'Oni' }, ferraille: { img: ['f_gasha'], pose: 'f_gasha2', nom: 'Squelette géant' },
}, neige: { // légendes de Norvège : les six types nés avec ce biome sont dans NEUFS
  capsule: { img: ['f_mare'], pose: 'f_mare2', nom: 'Mare des cauchemars' }, frigo: { img: ['f_trollglace'], pose: 'f_trollglace2', h: 200, nom: 'Troll des glaces' },
  neonterne: { img: ['f_chaudron'], nom: 'Chaudron d\'hydromel' }, cartox: { img: ['f_garde'], pose: 'f_garde2', nom: 'Garde du tumulus' }, ferraille: { img: ['f_jotun'], pose: 'f_jotun2', nom: 'Géant de givre' },
}, desert: {
  capsule: { img: ['f_amulette'], pose: 'f_amulette2', nom: 'Scarabée ailé' }, neonterne: { img: ['f_stele'], nom: 'Stèle guérisseuse' },
  cartox: { img: ['f_statue'], pose: 'f_statue2', nom: 'Statue du ka' }, ferraille: { img: ['f_colosse'], pose: 'f_colosse2', nom: 'Colosse de Memnon' },
} };
// Types créés pour un biome : ils portent toujours l'image et le nom de son folklore
const NEUFS = {
  gant: { img: ['f_nisse'], pose: 'f_nisse2', h: 124, nom: 'Nisse' }, bonnet: { img: ['f_trollinet'], pose: 'f_trollinet2', h: 118, nom: 'Trollinet' }, boule: { img: ['f_jokul'], pose: 'f_jokul2', h: 122, nom: 'Jokul' }, patin: { img: ['f_bouc'], pose: 'f_bouc2', h: 118, nom: 'Bouc de Yule' },
  luge: { img: ['f_draugen'], pose: 'f_draugen2', h: 170, nom: 'Draugen' }, canon: { img: ['f_nokk'], pose: 'f_nokk2', h: 182, nom: 'Nøkk' },
  souris: { img: ['f_raiju'], pose: 'f_raiju2', h: 108, nom: 'Raijū' }, telephone: { img: ['f_lanterne'], pose: 'f_lanterne2', h: 126, nom: 'Lanterne fantôme' }, manette: { img: ['f_kasa'], pose: 'f_kasa2', h: 132, nom: 'Parapluie farceur' }, casque: { img: ['f_ittan'], pose: 'f_ittan2', h: 92, nom: 'Drap volant' },
  robot: { img: ['f_roue'], pose: 'f_roue2', h: 160, nom: 'Roue de feu' }, borne: { img: ['f_kappa'], pose: 'f_kappa2', h: 182, nom: 'Kappa' },
  lunettes: { img: ['f_soucouyant'], pose: 'f_soucouyant2', h: 116, nom: 'Soucouyant' }, seau: { img: ['f_baccoo'], pose: 'f_baccoo2', h: 128, nom: 'Baccoo' },
  bouee: { img: ['f_rolling'], pose: 'f_rolling2', h: 160, nom: 'Rolling Calf' }, transat: { img: ['f_lagahou'], pose: 'f_lagahou2', h: 190, nom: 'Lagahou' },
  gantjardin: { img: ['f_curupira'], pose: 'f_curupira2', h: 122, nom: 'Curupira' }, pot: { img: ['f_cuia'], pose: 'f_cuia2', h: 124, nom: 'Cabeça de Cuia' }, arrosoir: { img: ['f_cuca'], pose: 'f_cuca2', h: 124, nom: 'Cuca' },
  tuyau: { img: ['f_boto'], pose: 'f_boto2', h: 184, nom: 'Boto enchanté' }, tondeuse: { img: ['f_mule'], pose: 'f_mule2', h: 168, nom: 'Mule sans tête' }, brouette: { img: ['f_mapi'], pose: 'f_mapi2', h: 184, nom: 'Mapinguari' },
  fumigene: { img: ['f_darrig'], pose: 'f_darrig2', h: 134, nom: 'Far Darrig' }, briquet: { img: ['f_grogoch'], pose: 'f_grogoch2', h: 122, nom: 'Grogoch' }, cendrier: { img: ['f_pooka'], pose: 'f_pooka2', h: 124, nom: 'Pooka' },
  grillepain: { img: ['f_leprechaun'], pose: 'f_leprechaun2', h: 130, nom: 'Leprechaun' }, cheminee: { img: ['f_jack'], pose: 'f_jack2', h: 198, nom: 'Jack à la lanterne' },
  masque: { img: ['f_gorgone'], pose: 'f_gorgone2', h: 126, nom: 'Petite gorgone' }, palme: { img: ['f_hippo'], pose: 'f_hippo2', h: 122, nom: 'Hippocampe' }, cuillere: { img: ['f_triton'], pose: 'f_triton2', h: 124, nom: 'Triton' },
  filet: { img: ['f_sirene'], pose: 'f_sirene2', h: 184, nom: 'Sirène' }, ancre: { img: ['f_cyclope'], pose: 'f_cyclope2', h: 192, nom: 'Cyclope' }, scaphandre: { img: ['f_hydre'], pose: 'f_hydre2', h: 194, nom: 'Hydre de Lerne' },
};
for (const k in NEUFS) { Object.assign(MONSTRES[k], NEUFS[k]); NOMS[k] = NEUFS[k].nom; }
Object.assign(MONSTRES.bigfoot, { img: ['f_roitroll'], pose: 'f_roitroll2', nom: 'Roi des trolls' }); Object.assign(MONSTRES.kraken, { img: ['f_lusca'], pose: 'f_lusca2', nom: 'La Lusca' }); Object.assign(MONSTRES.ecrangoule, { img: ['f_masque'], pose: 'f_masque2', nom: 'Renard aux neuf queues' }); Object.assign(MONSTRES.devoreuse, { img: ['f_boiuna'], pose: 'f_boiuna2', nom: 'La Boiúna' }); Object.assign(MONSTRES.leviathan, { img: ['f_cetus'], pose: 'f_cetus2', nom: 'Cétus' }); Object.assign(MONSTRES.fumee, { img: ['f_balor'], pose: 'f_balor2', nom: 'Balor au mauvais œil' }); AUTRES_IMAGES.push('f_balor', 'f_balor2', 'f_cetus', 'f_cetus2', 'f_boiuna', 'f_boiuna2', 'f_roitroll', 'f_roitroll2', 'f_masque', 'f_masque2', 'f_lusca', 'f_lusca2');
MONSTRES.dragon.nom = 'Zmeï Gorynytch'; MONSTRES.sylphe.nom = 'Génie des tempêtes'; // leurs dessins gardent leurs noms : g_idle, g_up, g_souffle, s_idle, s_souffle
const COMMUNS = Object.fromEntries([...new Set(Object.values(TENUES).flatMap(Object.keys))].map(k => [k, { ...MONSTRES[k], nom: MONSTRES[k].nom || NOMS[k] }])), NOMS_COMMUNS = Object.fromEntries(Object.keys(COMMUNS).map(k => [k, NOMS[k]]));
// Un type commun garde toujours un habit de folklore, même si un gardien l'appelle sur une carte qui ne l'habille pas : les dessins de déchets ne servent plus
for (const k in COMMUNS) { const T = Object.values(TENUES).find(T => T[k])[k]; Object.assign(COMMUNS[k], T); MONSTRES[k] = { ...COMMUNS[k] }; NOMS[k] = NOMS_COMMUNS[k] = T.nom; }
function habillerBiome(n) {
  const T = TENUES[ARENES[n % ARENES.length].biome] || {};
  for (const k in COMMUNS) { MONSTRES[k] = { ...COMMUNS[k], ...T[k] }; if (T[k]) NOMS[k] = T[k].nom; else if (NOMS_COMMUNS[k]) NOMS[k] = NOMS_COMMUNS[k]; else delete NOMS[k]; }
}

// ================= Mise en place =================
for (const [nom, B] of Object.entries(BIOMES)) {
  SALLES[B.carte] = B.salle; Object.assign(ARENES[B.arene], B.fiche, { id: B.carte, biome: nom });
  for (const c of [...B.fiche.petits, ...B.fiche.grands].map(k => MONSTRES[k]).concat(Object.values(TENUES[nom] || {}))) for (const i of [...c.img, ...(c.pose ? [c.pose] : [])]) if (!AUTRES_IMAGES.includes(i)) AUTRES_IMAGES.push(i);
}
AUTRES_IMAGES.push(...new Set(Object.values(BIOMES).flatMap(B => [...B.fiche.decor, ...(B.objets || [])]).map(d => d[0]).filter(k => DECORS_BIOMES[k])));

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
  let coulees = [], tLave = 0, plaques = [], dalles = null, tDalle = 0, tMer = 0, mer = 0, flux = [1, -1, 1], tFlux = 0, nuages = [], tNuage = 0; // mer : 0 = marée basse, 1 = marée haute
  function vider() { flux = [1, -1, 1]; tFlux = 0; nuages = []; tNuage = 4; plaques = []; dalles = null; tDalle = 4; tMer = 5; mer = 0; coulees = []; tLave = 5; vent = null; sables = []; force = 0; tVent = RAFALES.premiere; }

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
      if (p) { sables.push({ x: p.x, y: p.y, r: al(...SABLES.r), t: 0, d: al(...SABLES.vie) }); dire('sables', 'Sables mouvants !', 2.6, 'Ils ralentissent aussi les monstres'); }
    }
    for (const s of sables) s.t += dt; sables = sables.filter(s => s.t < s.d);
  }
  const actif = s => s.t > SABLES.annonce && s.t < s.d - 0.4, dansSable = o => sables.find(s => actif(s) && dist(s, o) < s.r);
  // Après chaque pas du chat ou d'un monstre, le sol peut retenir ou faire glisser : x, y = place avant le pas
  function pas(o, x, y, dt, chat) {
    const regle = ici() && ici().particularite; if (dt <= 0) return;
    if (regle === 'sables') {
      const s = sables.length && dansSable(o); if (!s) return; const part = chat ? SABLES.heros : o.c.petit ? SABLES.petit : SABLES.grand; o.x = x + (o.x - x) * part; o.y = y + (o.y - y) * part;
      if (chat) { if ((o.x !== x || o.y !== y) && Math.random() < dt * 14) Fx.fumee(o.x, o.y, 1, '225,170,85', 20, 60); } else { const d = Math.max(30, H(s.x - o.x, s.y - o.y)); o.x += (s.x - o.x) / d * SABLES.aspire * dt; o.y += (s.y - o.y) / d * SABLES.aspire * dt; }
    } else if (regle === 'glace') {
      const vx = (o.x - x) / dt, vy = (o.y - y) / dt; if (!plaques.length || !(chat || o.c.petit) || !surGlace(o)) { o.glisse = null; return; }
      const v = o.glisse || (o.glisse = [vx, vy]), k = Math.min(1, dt * GLACE.inertie), e = chat ? GLACE.elan : GLACE.petit; v[0] += (vx * e - v[0]) * k; v[1] += (vy * e - v[1]) * k; o.x = x + v[0] * dt; o.y = y + v[1] * dt; garder(o);
      if (chat && Math.random() < dt * 20 && H(...v) > 120) Fx.braises(o.x, o.y, 26, 1, '215,245,255');
    } else if (regle === 'maree') {
      if (mer < 0.02 || !dansEau(o) || !chat && o.c.nage) return; const part = chat ? MAREE.heros : o.c.petit ? MAREE.petit : MAREE.grand; o.x = x + (o.x - x) * part; o.y = y + (o.y - y) * part;
      if (chat && (o.x !== x || o.y !== y) && Math.random() < dt * 16) Fx.fumee(o.x, o.y, 1, '225,250,255', 18, 80);
    }
  }

  // Glace : les plaques naissent près du chat et fondent
  const surGlace = o => plaques.some(p => p.t > GLACE.annonce && p.t < p.d - 0.4 && dist(p, o) < p.r);
  function majGlace(dt) {
    if (calme()) { for (const p of plaques) p.d = Math.min(p.d, p.t + 0.6); } else if (plaques.length < GLACE.nombre) {
      let q = null; for (let k = 0; k < 12 && !q; k++) { const c = placeLibre(plan[0], 330); if (dist(c, heros) < 1300 && !plaques.some(p => dist(p, c) < 620)) q = c; }
      if (q) { plaques.push({ x: q.x, y: q.y, r: al(...GLACE.r), t: 0, d: al(...GLACE.vie), g: al(0, 99) }); dire('glace', 'Ça glisse !', 2.6, 'Tu vas plus vite, mais tu tournes mal'); }
    }
    for (const p of plaques) p.t += dt; plaques = plaques.filter(p => p.t < p.d);
  }
  function dessinerGlace(q, p) {
    if (!voit(p.x, p.y, p.r * 1.15, p.r * 1.15)) return; const a = Math.min(1, p.t / GLACE.annonce, (p.d - p.t) * 1.6), r = p.r * (0.55 + 0.45 * a);
    const bord = f => { q.beginPath(); for (let i = 0; i <= 26; i++) { const b = i / 26 * TAU, R = r * f * (1 + 0.05 * Math.sin(b * 3 + p.g) + 0.035 * Math.sin(b * 7 + p.g * 2)); i ? q.lineTo(Math.cos(b) * R, Math.sin(b) * R) : q.moveTo(Math.cos(b) * R, Math.sin(b) * R); } q.closePath(); };
    q.save(); q.translate(p.x, p.y); q.scale(1, 1 / PERSPECTIVE); q.lineJoin = q.lineCap = 'round'; q.globalAlpha = a; bord(1.05); q.fillStyle = '#ffffff'; q.fill(); q.strokeStyle = '#5aa9dd'; q.lineWidth = 5; q.stroke(); bord(0.96); q.fillStyle = '#7fd4f7'; q.fill(); q.save(); q.clip();
    q.fillStyle = '#a9e6ff'; q.beginPath(); q.ellipse(-r * 0.2, -r * 0.25, r * 0.7, r * 0.5, 0, 0, TAU); q.fill();
    q.strokeStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 6; i++) { const u = (i * 0.37 + p.g) % 1 * 1.5 - 0.75, w = Math.sin(i * 2.7 + p.g) * 0.6, l = 0.16 + 0.1 * Math.sin(i * 5); q.lineWidth = 9 + 5 * (i % 2); q.beginPath(); q.moveTo(r * (u - l), r * (w + l * 0.7)); q.lineTo(r * (u + l), r * (w - l * 0.7)); q.stroke(); }
    q.strokeStyle = '#4fa6d8'; q.lineWidth = 3.5; q.beginPath(); for (let i = 0; i < 5; i++) { const b = p.g + i * 1.3; q.moveTo(r * 0.12 * Math.cos(p.g), r * 0.12 * Math.sin(p.g)); q.lineTo(r * 0.45 * Math.cos(b), r * 0.45 * Math.sin(b)); q.lineTo(r * 0.85 * Math.cos(b + 0.25), r * 0.85 * Math.sin(b + 0.25)); } q.stroke();
    const z = (temps * 0.35 + p.g) % 2.4 - 1.2; q.globalAlpha = a * 0.35; q.fillStyle = '#fff'; q.beginPath(); q.moveTo(r * z, -r); q.lineTo(r * (z + 0.3), -r); q.lineTo(r * (z - 0.4), r); q.lineTo(r * (z - 0.7), r); q.fill(); q.restore(); q.restore(); q.globalAlpha = 1;
  }

  // Dalles électriques : un motif s'allume autour du chat, puis se décharge d'un coup
  function majDalles(dt) {
    if (calme()) { if (dalles && dalles.t < DALLES.annonce) dalles = null; tDalle = Math.max(tDalle, 3); } else if (!dalles && (tDalle -= dt) <= 0) {
      const M = MOTIFS[Math.floor(Math.random() * MOTIFS.length)], cx = Math.round(heros.x / DALLES.l), cy = Math.round(heros.y / DALLES.h); dalles = { t: 0, n: 0, L: M.map(([i, k]) => ({ x: (cx + i) * DALLES.l, y: (cy + k) * DALLES.h })).filter(c => dedansPoly(c.x, c.y, plan[0].poly)) };
      Son.jouer('pret'); dire('dalles', 'Court-circuit !', 2.4, 'Quitte les dalles jaunes');
    }
    if (!dalles) return; const avant = dalles.t; dalles.t += dt;
    if (avant < DALLES.annonce && dalles.t >= DALLES.annonce) {
      const dessus = o => dalles.L.some(c => Math.abs(o.x - c.x) < DALLES.l * 0.48 && Math.abs(o.y - c.y) < DALLES.h * 0.48); Son.jouer('eclair'); Fx.secouer(9); Fx.flash(0.12, '255,240,140');
      for (const c of dalles.L) if (voit(c.x, c.y, 160, 120)) { Fx.foudre(c.x + al(-60, 60), c.y - 520, c.x, c.y, '255,236,110', 0.28); Fx.etincelles(c.x, c.y, 30, 5, '255,236,110'); }
      if (!heros.mort && heros.roule <= 0 && heros.z < 20 && dessus(heros)) toucherHeros(DALLES.degats, heros.x, heros.y, 0, 'dalle');
      for (const m of monstres) if (!m.mort && !m.c.vole && !m.c.boss && !m.c.elite && !(m.saut > 0) && m.apparition <= 0 && dessus(m)) { m.vie -= m.vieMax * (m.c.petit ? DALLES.petit : DALLES.grand); m.vu = 1; m.flash = 0.12; m.etourdi = Math.max(m.etourdi, DALLES.etourdi); if (m.vie <= 0) tuer(m, 0, -1); }
    }
    if (dalles.t > DALLES.annonce + DALLES.duree) { dalles = null; tDalle = al(...DALLES.pause); }
  }
  function dessinerDalles(q) {
    const t = dalles.t, pret = t >= DALLES.annonce, k = Math.min(1, t / DALLES.annonce), l = DALLES.l - 18, h = DALLES.h - 14, fin = pret ? 1 - (t - DALLES.annonce) / DALLES.duree : 1; q.lineJoin = 'round';
    for (const c of dalles.L) {
      if (!voit(c.x, c.y, l, h)) continue; const x = c.x - l / 2, y = c.y - h / 2; q.globalAlpha = pret ? 0.9 * fin : 0.25 + 0.2 * Math.sin(temps * 18); q.fillStyle = pret ? '#fff6b0' : '#ffd21f'; q.fillRect(x, y, l, h);
      if (!pret) { q.globalAlpha = 0.5; q.fillRect(x, y + h * (1 - k), l, h * k); }
      q.globalAlpha = fin; q.strokeStyle = '#5a2a00'; q.lineWidth = 13; q.strokeRect(x, y, l, h); q.strokeStyle = '#ffe23d'; q.lineWidth = 7; q.strokeRect(x, y, l, h);
      q.save(); q.translate(c.x, c.y); const e = 1 + 0.12 * Math.sin(temps * 18); q.scale(e, e * 0.8); q.beginPath(); for (const [X, Y] of [[14, -52], [-30, 8], [-4, 8], [-14, 52], [30, -10], [4, -10]]) q.lineTo(X, Y); q.closePath(); q.fillStyle = '#fffbe0'; q.strokeStyle = '#5a2a00'; q.lineWidth = 9; q.stroke(); q.fill(); q.restore();
    } q.globalAlpha = 1;
  }

  // Marée : l'eau entre par les bords, le sable sec reste au milieu
  const rivage = () => { const M = ici().mer, k = 1 - (1 - MAREE.min) * mer; return [M.x, M.y, M.rx * k, M.ry * k]; }, dansEau = o => { const [x, y, a, b] = rivage(); return ((o.x - x) / a) ** 2 + ((o.y - y) / b) ** 2 > 1; };
  function majMaree(dt) {
    const T = MAREE, tour = T.bas + T.monte + T.haut + T.descend, avant = tMer; tMer = calme() ? (tMer < T.bas ? tMer : tMer < T.bas + T.monte + T.haut ? T.bas + T.monte + T.haut + (1 - mer) * T.descend : Math.min(tour - 0.01, tMer + dt)) : (tMer + dt) % tour;
    const u = tMer - T.bas, s = k => k * k * (3 - 2 * k); mer = u <= 0 ? 0 : u < T.monte ? s(u / T.monte) : u < T.monte + T.haut ? 1 : 1 - s(borne((u - T.monte - T.haut) / T.descend, 0, 1));
    if (avant <= T.bas && tMer > T.bas) { Son.jouer('vague'); dire('maree', 'La marée monte !', 2.6, 'L\'eau ralentit : reste au sec'); }
  }
  function dessinerMer(q) {
    const [X, Y, a, b] = rivage(), g0 = cam.x - vueL / 2 - 40, h0 = cam.y - vueH / 2 - 40, bord = (e, f = 0) => { for (let i = 0; i <= 72; i++) { const u = i / 72 * TAU, r = 1 + 0.018 * Math.sin(u * 9 + temps * 1.3 + f) + 0.012 * Math.sin(u * 5 - temps * 0.9); q[i ? 'lineTo' : 'moveTo'](X + Math.cos(u) * (a + e) * r, Y + Math.sin(u) * (b + e * 0.7) * r); } q.closePath(); };
    q.lineJoin = 'round'; q.globalAlpha = 0.3; q.strokeStyle = '#b9834a'; q.lineWidth = 46; q.beginPath(); bord(-18); q.stroke();
    q.globalAlpha = 0.62; q.fillStyle = '#35c9dc'; q.beginPath(); q.rect(g0, h0, vueL + 80, vueH + 80); bord(0); q.fill('evenodd'); q.globalAlpha = 0.35; q.fillStyle = '#1597c4'; q.beginPath(); q.rect(g0, h0, vueL + 80, vueH + 80); bord(150, 2); q.fill('evenodd');
    q.globalAlpha = 0.95; q.strokeStyle = '#ffffff'; q.lineWidth = 15; q.beginPath(); bord(0); q.stroke(); q.globalAlpha = 0.55; q.lineWidth = 7; q.beginPath(); bord(56 + 16 * Math.sin(temps * 1.4), 1); q.stroke(); q.globalAlpha = 1;
  }

  // Plantes gourmandes : des objets du décor (arme = va mordre, pret = digère, coup = vient de mordre)
  function majPlantes(dt) {
    const P = PLANTES, dort = calme(), proie = (o, d, r) => dist(o, d) < r, mangeable = m => !m.mort && !m.c.vole && !m.c.boss && !m.c.elite && !(m.saut > 0) && m.apparition <= 0;
    for (const d of decor) if (d.img === 'p_piege') {
      d.pret = Math.max(0, (d.pret || 0) - dt); d.coup = Math.max(0, (d.coup || 0) - dt * 2.4); if (dort) { d.arme = 0; continue; }
      if (!d.arme) { if (d.pret || !(!heros.mort && heros.z < 20 && proie(heros, d, P.r * 0.85) || monstres.some(m => mangeable(m) && proie(m, d, P.r * 0.8)))) continue; d.arme = 0.001; if (voit(d.x, d.y, 100, 100)) { Son.jouer('racines'); dire('plantes', 'Plantes gourmandes !', 2.6, 'Elles croquent aussi les monstres'); } continue; }
      if ((d.arme += dt) < P.annonce) continue; d.arme = 0; d.pret = P.digere; d.coup = 1; if (voit(d.x, d.y, 100, 100)) { Son.jouer('gros'); Fx.secouer(6); } Fx.feuilles(d.x, d.y, 40, 14); Fx.onde(d.x, d.y, P.r, '190,255,110', 0.3, 18);
      if (!heros.mort && heros.roule <= 0 && heros.z < 20 && proie(heros, d, P.r)) toucherHeros(P.degats, d.x, d.y, 520, 'plante');
      let n = P.petits; for (const m of monstres) if (mangeable(m) && proie(m, d, P.r)) { if (m.c.petit) { if (n-- > 0) { m.vie = 0; tuer(m, (d.x - m.x) / 60, -1); } } else { m.vie -= m.vieMax * P.grand; m.vu = 1; m.flash = 0.12; if (m.vie <= 0) tuer(m, 0, -1); } }
    }
  }
  function dessinerPieges(q) { for (const d of decor) if (d.img === 'p_piege' && voit(d.x, d.y, 160, 120)) { const k = d.arme ? Math.min(1, d.arme / PLANTES.annonce) : 0, r = PLANTES.r; q.save(); q.translate(d.x, d.y); q.scale(1, 1 / PERSPECTIVE); q.lineWidth = 6; q.setLineDash([22, 14]); q.strokeStyle = k ? '#ff2f5e' : d.pret ? 'rgba(255,255,255,.35)' : '#ff8ab5'; q.globalAlpha = 0.95; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.stroke(); q.setLineDash([]); if (k) { q.globalAlpha = 0.4; q.fillStyle = '#ff2f5e'; q.beginPath(); q.arc(0, 0, r * k, 0, TAU); q.fill(); } q.restore(); } q.globalAlpha = 1; }

  // Courants : trois bandes couchées en travers de la carte
  const bande = y => { const i = Math.round((y - CARTE.h / 2) / COURANTS.ecart); return Math.abs(i) <= 1 && Math.abs(y - CARTE.h / 2 - i * COURANTS.ecart) < COURANTS.large / 2 ? i + 1 : -1; };
  const forceFlux = () => borne(tFlux * 1.2, 0, 1) * borne((COURANTS.change - tFlux) * 1.2, 0, 1);
  function majCourants(dt) {
    if (calme()) { tFlux = 0; return; } tFlux += dt; if (tFlux > COURANTS.change) { tFlux = 0; flux = flux.map(v => -v); Son.jouer('vague'); } if (tFlux < 1.5) dire('courants', 'Courants marins !', 2.6, 'Suis les flèches pour filer plus vite');
    const f = forceFlux() * dt; if (f <= 0) return; const pousser = (o, v) => { const i = bande(o.y); if (i < 0) return; o.x += flux[i] * v * f; garder(o); };
    if (!heros.mort && heros.roule <= 0 && heros.z < 20) pousser(heros, COURANTS.heros); for (const m of monstres) if (m.apparition <= 0 && !(m.saut > 0) && !m.c.boss && !m.c.elite && !(m.arme > 0)) pousser(m, m.c.petit ? COURANTS.petit : COURANTS.grand); for (const b of butins) if (b.k === 'gland') pousser(b, COURANTS.butin);
  }
  function dessinerCourants(q) {
    const F = forceFlux(), gx = cam.x - vueL / 2 - 80, w = vueL + 160; if (F <= 0) return; const H2 = COURANTS.large / 2; q.lineCap = q.lineJoin = 'round';
    for (let i = 0; i < 3; i++) { const y = CARTE.h / 2 + (i - 1) * COURANTS.ecart; if (!voit(cam.x, y, 0, H2 + 20)) continue; const s = flux[i], gl = (temps * 260 * s % 330 + 330) % 330;
      q.globalAlpha = 0.24 * F; q.fillStyle = '#8df3ff'; q.beginPath(); for (let k = 0; k <= 20; k++) { const x = gx + w * k / 20; q.lineTo(x, y - H2 + 12 * Math.sin(x * 0.009 + temps * 1.4 * s)); } for (let k = 20; k >= 0; k--) { const x = gx + w * k / 20; q.lineTo(x, y + H2 + 12 * Math.sin(x * 0.008 - temps * 1.2 * s)); } q.fill();
      for (let r = -1; r <= 1; r++) for (let X = Math.floor(gx / 330) * 330 + gl + (r ? 165 : 0); X < gx + w + 60; X += 330) { const Y = y + r * 118; q.beginPath(); q.moveTo(X - 24 * s, Y - 30); q.lineTo(X + 18 * s, Y); q.lineTo(X - 24 * s, Y + 30); q.globalAlpha = 0.75 * F; q.strokeStyle = '#0d6fa8'; q.lineWidth = 20; q.stroke(); q.globalAlpha = 0.95 * F; q.strokeStyle = '#ffffff'; q.lineWidth = 10; q.stroke(); }
    } q.globalAlpha = 1;
  }

  // Nuages de fumée : à dissiper avant qu'ils n'éclatent
  function majNuages(dt) {
    const N = NUAGES; if (calme()) { nuages = nuages.filter(n => (n.fin = (n.fin || 0) + dt) < 0.6); tNuage = Math.max(tNuage, 3); return; }
    if (nuages.length < N.nombre && (tNuage -= dt) <= 0) { tNuage = al(...N.pause); let p = null; for (let k = 0; k < 14 && !p; k++) { const q = placeLibre(plan[0], 330); if (dist(q, heros) < 720 && !nuages.some(n => dist(n, q) < 450)) p = q; } if (p) { nuages.push({ x: p.x, y: p.y, t: 0, k: 0, g: al(0, 99) }); dire('nuages', 'Nuage de fumée !', 2.8, 'Reste dedans : il se dissipe et soigne'); } }
    for (const n of nuages) {
      const avant = n.t; n.t += dt; if (n.fin) { n.fin += dt; continue; } const dedans = !heros.mort && n.t > 0.5 && dist(n, heros) < N.r; n.k = borne(n.k + (dedans ? dt / N.tenir : -dt * 0.5), 0, 1);
      if (n.k >= 1) { n.fin = 0.001; soigner(heros.vieMax * N.soin, 'nuage'); Son.jouer('cristal'); Fx.onde(n.x, n.y, 260, '255,220,255', 0.4, 24); Fx.fumee(n.x, n.y, 16, '255,215,250', 90, 320); for (const m of monstres) if (!m.c.boss && !m.c.elite) { const d = Math.max(1, dist(m, n)); if (d < 300) { m.kx += (m.x - n.x) / d * 760 * m.c.poids; m.ky += (m.y - n.y) / d * 760 * m.c.poids; } } }
      else if (avant < N.vie - N.annonce && n.t >= N.vie - N.annonce) zone({ x: n.x, y: n.y, r: N.eclat, d: N.annonce, degats: N.degats, qui: 'nuage', nuage: n });
      else if (n.t >= N.vie) { n.fin = 0.001; Son.jouer('gros'); Fx.secouer(8); Fx.fumee(n.x, n.y, 20, '190,110,190', 160, 420); }
    } nuages = nuages.filter(n => !n.fin || n.fin < 0.6);
    if (zones.some(z => z.nuage && z.nuage.fin && z.nuage.k >= 1)) zones = zones.filter(z => !(z.nuage && z.nuage.fin && z.nuage.k >= 1)); // dissipé à temps : plus d'éclat
  }
  function dessinerNuages(q) { // dessus : le nuage flotte, avec un anneau qui se remplit
    for (const n of nuages) { if (!voit(n.x, n.y, 260, 260)) continue; const a = Math.min(1, n.t * 2) * (n.fin ? 1 - n.fin / 0.6 : 1), gros = 1 + (n.fin || 0) * 1.4 + Math.max(0, n.t - NUAGES.vie + NUAGES.annonce) * 0.16 * (1 + 0.3 * Math.sin(temps * 22)), r = NUAGES.r * gros;
      for (const [c, e, dy] of [['#8a3f93', 1.06, 5], ['#d98be0', 1, 0], ['#f7c3f4', 0.72, -14]]) { q.fillStyle = c; q.globalAlpha = a * (e === 1.06 ? 0.5 : 0.42) * (1 - n.k * 0.5); q.beginPath(); for (let i = 0; i < 7; i++) { const b = i / 7 * TAU + n.g + temps * 0.35, R = r * 0.6, X = n.x + Math.cos(b) * R * e, Y = n.y - 40 + dy + Math.sin(b) * R * 0.55 * e, s = r * (0.4 + 0.07 * Math.sin(temps * 2 + i * 2)) * e; q.moveTo(X + s, Y); q.arc(X, Y, s, 0, TAU); } q.fill(); }
      if (!n.fin) { q.save(); q.translate(n.x, n.y); q.scale(1, 1 / PERSPECTIVE); q.globalAlpha = a; q.lineWidth = 12; q.strokeStyle = 'rgba(80,20,90,.45)'; q.beginPath(); q.arc(0, 0, NUAGES.r, 0, TAU); q.stroke(); if (n.k > 0) { q.strokeStyle = '#7dffb0'; q.lineCap = 'round'; q.beginPath(); q.arc(0, 0, NUAGES.r, -Math.PI / 2, -Math.PI / 2 + TAU * n.k); q.stroke(); } q.restore(); }
    } q.globalAlpha = 1;
  }

  // Champignons : ce sont des objets du décor, ils servent aussi pendant un gardien
  let vol = null;
  function majChampignons(dt) {
    const h = heros; for (const d of decor) if (d.img === 'p_champignon') {
      d.pret = Math.max(0, (d.pret || 0) - dt); d.ecrase = Math.max(0, (d.ecrase || 0) - dt * 2.2);
      if (vol || d.pret || h.mort || h.sort || h.roule > 0 || h.z > 0 || passage || dist(h, d) > CHAMPIGNONS.r) continue;
      const [dx, dy] = direction(), n = H(dx, dy); if (!n) continue; d.pret = CHAMPIGNONS.recharge; d.ecrase = 1; vol = { ux: dx / n, uy: dy / n * 0.8 }; h.z = 1; h.vz = CHAMPIGNONS.elan; Son.jouer('roulade'); Fx.onde(d.x, d.y, 110, '255,210,220', 0.4, 16); Fx.fumee(d.x, d.y, 8, '255,240,220', 50, 200); dire('champignons', 'Boing !', 2, 'Tu passes par-dessus la foule');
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
      Son.jouer('vague'); dire('laves', 'La lave monte !', 2.4, 'Sors de la fissure !');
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
    if (B.particularite === 'plantes') { dessinerPieges(q); return; }
    if (B.particularite === 'courants') { dessinerCourants(q); return; }
    if (B.particularite === 'nuages') return;
    if (B.particularite === 'glace') { for (const p of plaques) dessinerGlace(q, p); return; }
    if (B.particularite === 'dalles') { if (dalles) dessinerDalles(q); return; }
    if (B.particularite === 'maree') { dessinerMer(q); return; }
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
  const AIRS = { rafales: { petale: true, c: ['#ffb3d4', '#ffd7e8', '#ff96c2'] }, sables: { c: ['#ffd987', '#fff0c2'] }, champignons: { petale: true, c: ['#ffffff', '#ffe27a', '#d8f59a'] }, laves: { monte: true, c: ['#ffb347', '#ffe27a'] }, glace: { petale: true, rond: true, c: ['#ffffff', '#e4f4ff', '#cfe9ff'] }, dalles: { monte: true, c: ['#ff7ad9', '#7df0ff'] }, maree: { c: ['#fff6d8', '#ffffff'] }, plantes: { petale: true, c: ['#b6f05a', '#ffd23f', '#ff9ec4'] }, courants: { monte: true, bulle: true, c: ['#dffbff', '#a8f0ff'] }, nuages: { monte: true, c: ['#ffb0f0', '#ffd27a'] } };
  const airs = Array.from({ length: 34 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: al(0.5, 1.2), p: al(0, TAU), r: al(6, 11), i })); let glisse = 0, sens = 1;
  function avancerAir(dt) { if (vent) sens = vent.ux < 0 ? -1 : 1; glisse += dt * sens * (0.035 + force * 0.75); }
  function dessus(q) {
    const B = ici(); if (!B || etat === 'titre') return; if (nuages.length) dessinerNuages(q); const air = AIRS[B.particularite], ciel = air.petale, gx = cam.x - vueL / 2, gy = cam.y - vueH / 2, n = vueL < 900 ? 18 : airs.length;
    for (let i = 0; i < n; i++) {
      const p = airs[i], X = gx + (((p.x + glisse * p.v - cam.x / 2600) % 1 + 1) % 1) * vueL, Y = gy + (((p.y + temps * 0.03 * p.v * (ciel ? 1 : 0.2) - cam.y / 1700) % 1 + 1) % 1) * vueH + Math.sin(temps * 1.6 + p.p) * 16; q.globalAlpha = ciel ? 0.9 : 0.6;
      if (ciel) { const k = Math.cos(temps * 2.6 * p.v + p.p); q.fillStyle = air.c[i % 3]; q.beginPath(); q.ellipse(X, Y, p.r, air.rond ? p.r : Math.max(1.5, p.r * 0.6 * Math.abs(k)), temps * p.v + p.p, 0, TAU); q.fill(); } else { q.fillStyle = air.c[i % 2]; if (air.bulle) { q.strokeStyle = air.c[i % 2]; q.lineWidth = 3; q.beginPath(); q.arc(X, gy + vueH - (Y - gy), p.r, 0, TAU); q.stroke(); } else air.monte ? q.fillRect(X, gy + vueH - (Y - gy), p.r * 0.6, p.r * 0.6) : q.fillRect(X, Y, p.r * 1.6, 2.5); }
    } q.globalAlpha = 1;
  }
  // Petites tornades de sable, pales qui soufflent : ce que certains monstres laissent derrière eux
  function trainees(dt) { for (const m of monstres) if (m.type === 'tourbillon' && m.apparition <= 0 && Math.random() < dt * 9) Fx.fumee(m.x, m.y, 1, '225,178,95', 30, 60); }

  // ---- Objets du décor qui bougent
  const angleMoulin = () => temps * 1.4 + glisse * 26;
  function objet(d) { // vrai si l'objet est dessiné ici
    const D = DECORS_BIOMES[d.img]; if (!D || !(D.moulin || D.v || D.flotte || D.tremplin || D.piege)) return false; const im = img[d.img], e = d.h / im.height, w = im.width * e, cache = heros.y < d.y && d.y - heros.y < d.h * 0.85 && Math.abs(heros.x - d.x) < w * 0.45;
    ombre(d.x, d.y - 4, D.moulin ? 34 : w * 0.36, 0.3); g.globalAlpha = cache ? 0.5 : 1; g.save(); g.translate(d.x, d.y + 8);
    if (D.moulin) { const cx = MOULIN.x * e, cy = MOULIN.y * e, R = MOULIN.r * e, [px, pl] = MOULIN.mat; g.drawImage(im, px, 300, pl, 160, -pl * e / 2, -d.h + cy, pl * e, d.h - cy); g.translate(0, -d.h + cy); g.rotate(angleMoulin()); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.drawImage(im, 0, 0, im.width, MOULIN.bas, -cx, -cy, w, MOULIN.bas * e); }
    else if (D.tremplin) { const k = Math.sin((d.ecrase || 0) * Math.PI * 3) * (d.ecrase || 0) * 0.35 + (d.pret ? 0 : Math.sin(temps * 3 + d.ph) * 0.035); g.scale(1 + k, 1 - k); g.drawImage(im, -w / 2, -d.h, w, d.h); }
    else if (D.piege) { const u = d.arme ? d.arme / PLANTES.annonce : 0, c = d.coup || 0, k = u ? -0.16 * u + 0.03 * Math.sin(temps * 40) : c ? Math.sin(c * Math.PI * 2) * 0.28 * c : (d.pret ? -0.1 : 0.03) * (d.pret ? 1 : Math.sin(temps * 2.2 + d.ph)); g.transform(1 - k * 0.7, 0, Math.sin(temps * 1.4 + d.ph) * 0.05, 1 + k, 0, 0); g.drawImage(im, -w / 2, -d.h, w, d.h); }
    else if (D.flotte) g.drawImage(im, -w / 2, -d.h - 14 + Math.sin(temps * 1.6 + d.ph) * 9, w, d.h);
    else { g.transform(1, 0, Math.sin(temps * 1.5 + d.ph) * D.v * 0.6 - sens * force * D.v * 3, 1, 0, 0); g.drawImage(im, -w / 2, -d.h, w, d.h); }
    g.restore(); g.globalAlpha = 1; return true;
  }
  const MOULIN = { x: 129, y: 143, r: 134, bas: 262, mat: [97, 50] }; // relevés sur le dessin : moyeu, rayon des pales, mât

  // Pour les essais : la particularité est-elle à l'écran ? fort = en pleine action
  function enScene(fort) {
    const pres = o => Math.abs(o.x - cam.x) < vueL * 0.42 && Math.abs(o.y - cam.y) < vueH * 0.4;
    switch (ici() && ici().particularite) { case 'rafales': return !!vent && (fort ? vent.lance : vent.t > 0.8); case 'sables': return sables.some(s => actif(s) && pres(s)); case 'champignons': return fort ? !!vol && heros.z > 90 : decor.some(d => d.img === 'p_champignon' && pres(d)); case 'glace': return plaques.some(p => p.t > 1.5 && pres(p) && (!fort || surGlace(heros))); case 'dalles': return !!dalles && (fort ? dalles.t > DALLES.annonce && dalles.t < DALLES.annonce + 0.12 : dalles.t > 0.7 && dalles.t < DALLES.annonce); case 'maree': return fort ? mer === 1 : mer > 0.4 && mer < 0.8; case 'plantes': return decor.some(d => d.img === 'p_piege' && pres(d) && (fort ? d.coup > 0.6 : d.arme > 0.4)); case 'courants': return fort ? forceFlux() === 1 && bande(heros.y) >= 0 : forceFlux() === 1; case 'nuages': return nuages.some(n => pres(n) && (fort ? n.t > NUAGES.vie - 0.6 && !n.fin : n.t > 1)); case 'laves': return coulees.some(c => pres(c) && (fort ? c.t > LAVES.annonce + 0.5 && c.t < LAVES.annonce + 2.5 : c.t > 0.8 && c.t < LAVES.annonce)); }
  }
  const MAJ = { rafales: majRafales, sables: majSables, champignons: majChampignons, laves: majLaves, glace: majGlace, dalles: majDalles, maree: majMaree, plantes: majPlantes, courants: majCourants, nuages: majNuages };
  function maj(dt) { const B = ici(); if (!B) return; MAJ[B.particularite](dt); avancerAir(dt); trainees(dt); }
  function recommencer() { dits = new Set(); }
  return { enScene, preparerCartes, vider, maj, sol, dessus, objet, pas, recommencer, carteLue: n => { const B = biomeDe(n); return !B || img[B.carte] instanceof Image; }, get vent() { return vent; }, set vent(v) { vent = v; }, get solActif() { return sables.length + plaques.length + (mer > 0.02 ? 1 : 0) > 0; }, get sables() { return sables; }, get plaques() { return plaques; }, get dalles() { return dalles; }, get mer() { return mer; }, get coulees() { return coulees; }, get vol() { return vol; }, objets: () => (ici() && ici().objets) || [] };
})();

Biomes.preparerCartes(0); // la première carte doit être prête avant la première partie

// ================= Branchements =================
{
  const batir0 = batir; batir = function (n) { if (n === 0) Biomes.recommencer(); Biomes.preparerCartes(n); Biomes.vider(); habillerBiome(n); batir0(n); for (const [i, x, y] of Biomes.objets()) decor.push({ img: i, x, y, choc: 0, ph: al(0, 9) }); for (const d of decor) if (DECORS_BIOMES[d.img]) { d.h = DECORS_BIOMES[d.img].h; d.r = DECORS_BIOMES[d.img].r; } };
  const dangers0 = majDangers; majDangers = function (dt) { dangers0(dt); Biomes.maj(dt); };
  const heros0 = majHeros; majHeros = function (dt) { const x = heros.x, y = heros.y; heros0(dt); if (heros.roule <= 0 && heros.z < 20 && !heros.mort) Biomes.pas(heros, x, y, dt, true); else heros.glisse = null; };
  const monstres0 = majMonstres; majMonstres = function (dt) {
    if (!Biomes.solActif) return monstres0(dt); const L = monstres.map(m => [m, m.x, m.y]); monstres0(dt);
    for (const [m, x, y] of L) if (!m.mort && !m.c.vole && !m.c.boss && !(m.saut > 0) && m.apparition <= 0) Biomes.pas(m, x, y, dt);
  };
  const decor0 = dessinerDecor; dessinerDecor = function (d) { if (!Biomes.objet(d)) decor0(d); };
  const sol0 = Fx.sol; Fx.sol = q => { Biomes.sol(q); sol0(q); }; const dessus0 = Fx.dessus; Fx.dessus = q => { dessus0(q); Biomes.dessus(q); };
  // Momie lance une lanière de scotch : elle blesse et colle un instant
  const armer0 = armer; armer = function (m, d) {
    if (!m.c.bande) return armer0(m, d); acteur = m; m.arme = m.armeMax = m.c.arme; m.suivre = false; m.angle = versHeros(m);
    m.zone = zone({ k: 'rect', x: m.x, y: m.y, angle: m.angle, long: m.c.bande, large: 78, d: m.arme, degats: m.c.degats, proprio: m, pousse: 'bande', ralentit: m.c.ralentit });
  };
  POUSSES.bande = z => { const X = z.x + Math.cos(z.angle) * z.long, Y = z.y + Math.sin(z.angle) / PERSPECTIVE * z.long; if (dansZone(z) && heros.roule <= 0 && heros.invul <= 0) heros.froid = z.ralentit; bandes.push({ x: z.x, y: z.y, X, Y, d: temps }); Son.jouer('lancer'); };
  let bandes = []; const zones0 = dessinerZones; dessinerZones = function () {
    zones0(); for (const b of bandes) { const t = temps - b.d, k = Math.min(1, t / 0.09), a = 1 - Math.max(0, t - 0.2) / 0.2; if (a <= 0) continue; g.globalAlpha = a; g.lineCap = 'round'; for (const [l, c] of [[34, '#6b4a12'], [26, '#ffd76a'], [8, '#fff4c8']]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(b.x, b.y - 60); g.quadraticCurveTo((b.x + b.X) / 2, (b.y + b.Y) / 2 - 90 + 60 * k, b.x + (b.X - b.x) * k, b.y - 30 + (b.Y - b.y) * k); g.stroke(); } } g.globalAlpha = 1; bandes = bandes.filter(b => temps - b.d < 0.4 && temps >= b.d);
  };
}
