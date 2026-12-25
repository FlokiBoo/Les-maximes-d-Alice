'use strict';
// Essai « façon Diablo » : une zone à explorer, des groupes de monstres, du butin qui change les sorts. Tout ce qui se règle est ici.
const PERSPECTIVE = 1.45; // vue plongeante : un pas vertical à l'écran vaut plus au sol

// ================= Le héros =================
const HEROS = { vie: 100, degats: 14, vitesse: 470, echelle: 0.43, r: 32, parNiveau: { degats: 0.06, vie: 8 }, potions: 3, potionsMax: 5, potion: 0.45 };
const NIVEAUX = [9, 22, 34, 46, 60, 75, 90, 105, 120, 140, 160]; // expérience pour passer au niveau suivant (1 par petit monstre)
const APPRENDRE = { special: 1, tourbillon: 2, ultime: 4 }; // niveau où chaque sort arrive
// p = part des dégâts du héros ; frappe = moment où le coup touche ; fin = moment où l'on peut enchaîner
const COMBO = [
  { d: 0.26, frappe: 0.06, fin: 0.17, p: 1, portee: 190, ouv: 2.8, elan: 480, recul: 330, pose: ['h_up', 'a_fin'], sens: 1 },
  { d: 0.26, frappe: 0.06, fin: 0.17, p: 1.1, portee: 190, ouv: 2.8, elan: 480, recul: 330, pose: ['a_arme', 'h_hit'], sens: -1 },
  { d: 0.44, frappe: 0.14, fin: 0.31, p: 2.3, portee: 225, ouv: 3.6, elan: 700, recul: 1000, pose: ['a_saut', 'a_sol'], sens: 1, gros: true },
];
const SORTS = {
  special: { nom: 'Saut écrasant', touche: 'K', recharge: 3.4, saut: 0.34, distance: 400, rayon: 215, p: 2.6, image: 'i_maillet' },
  tourbillon: { nom: 'Tourbillon', touche: 'L', recharge: 7.5, duree: 2.3, pas: 0.13, rayon: 215, p: 0.6, image: 'w_ronde' },
  ultime: { nom: 'Cri du viking', touche: 'U', recharge: 24, rayon: 480, p: 6, image: 'w_orage' },
  roulade: { nom: 'Roulade', touche: 'I', recharge: 0.75, duree: 0.24, vitesse: 1350, invul: 0.3, image: 'i_bottes' },
};

// ================= Le butin : 6 emplacements, et chaque objet change une touche ou la façon de jouer =================
const EMPLACEMENTS = { arme: 'Arme', gants: 'Gants', casque: 'Casque', armure: 'Armure', bottes: 'Bottes', amulette: 'Amulette' };
const RARETES = { // stat = multiplicateur des chiffres ; force = multiplicateur du pouvoir
  vert: { nom: 'Enchanté', c: '120,235,90', stat: 1, force: 1, son: 'butin1' }, bleu: { nom: 'Rare', c: '95,175,255', stat: 1.22, force: 1.2, son: 'butin2' },
  or: { nom: 'Légendaire', c: '255,196,40', stat: 1.5, force: 1.5, son: 'butin3' }, rouge: { nom: 'Mythique', c: '255,70,90', stat: 1.9, force: 1.8, son: 'butin3' },
};
const STATS = { arme: { degats: [5, 3] }, gants: { degats: [2, 1.2] }, amulette: { degats: [2, 1.2] }, casque: { vie: [8, 5] }, armure: { vie: [14, 7] }, bottes: { vie: [6, 4] } }; // [départ, par niveau de zone]
const OBJETS = {
  braise: { e: 'arme', nom: 'Marteau de braise', image: 'o_braise', touche: 'J', texte: 'Le 3e coup explose et met le feu.' },
  givre: { e: 'arme', nom: 'Marteau de givre', image: 'o_givre', touche: 'J', texte: 'Le 3e coup gèle. Un monstre gelé éclate en morceaux de glace.' },
  etoile: { e: 'arme', nom: 'Masse étoilée', image: 'i_maillet3', touche: 'J', texte: 'Chaque coup lance une lame de lumière qui traverse tout.' },
  jumelles: { e: 'arme', nom: 'Haches jumelles', image: 'o_haches', touche: 'J', texte: 'Tu frappes tout autour de toi, presque deux fois plus vite.' },
  foudre: { e: 'arme', nom: 'Sceptre d\'orage', image: 'i_maillet2', touche: 'J', texte: 'Tes coups font sauter la foudre de monstre en monstre.' },
  massue: { e: 'arme', nom: 'Massue de l\'Ogre', image: 'p_tronc', touche: 'J', rouge: true, texte: 'Le 3e coup fait trembler le sol : une onde renverse tout sur son passage.' },
  ouragan: { e: 'gants', nom: 'Gants d\'ouragan', image: 'i_gants', touche: 'L', texte: 'Le tourbillon aspire les monstres vers toi.' },
  eclairs: { e: 'gants', nom: 'Gants de foudre', image: 'i_gants', teinte: '90,190,255', touche: 'L', texte: 'Le tourbillon fait tomber la foudre autour de toi.' },
  lanceur: { e: 'gants', nom: 'Gants du lanceur', image: 'i_gants', teinte: '255,120,60', touche: 'L', texte: 'Le tourbillon projette des haches dans toutes les directions.' },
  chene: { e: 'casque', nom: 'Couronne du vieux chêne', image: 'i_casque0', touche: 'U', texte: 'Ton cri fait tomber un chêne géant sur les monstres.' },
  geant: { e: 'casque', nom: 'Casque aux grands bois', image: 'i_casque1', touche: 'U', texte: 'Ton cri te transforme en ours géant pendant 9 secondes.' },
  orage: { e: 'casque', nom: 'Casque de Thor', image: 'i_casque1', teinte: '110,170,255', touche: 'U', texte: 'Ton cri déclenche un orage qui te suit pendant 8 secondes.' },
  ronces: { e: 'armure', nom: 'Cuirasse de ronces', image: 'i_armure0', touche: 'K', texte: 'Là où ton saut retombe, des ronces retiennent et blessent les monstres.' },
  double: { e: 'armure', nom: 'Plastron d\'émeraude', image: 'i_armure1', touche: 'K', texte: 'Tu peux sauter deux fois de suite, et chaque saut te protège d\'un coup.' },
  gel: { e: 'armure', nom: 'Plastron de glace', image: 'i_armure1', teinte: '110,210,255', touche: 'K', texte: 'Ton saut gèle les monstres autour du point de chute.' },
  feu: { e: 'bottes', nom: 'Bottes de braise', image: 'i_bottes', teinte: '255,110,50', touche: 'I', texte: 'Ta roulade laisse un chemin de feu.' },
  boule: { e: 'bottes', nom: 'Bottes du sanglier', image: 'i_bottes', touche: 'I', texte: 'Tu roules à travers les monstres et tu les envoies voler.' },
  lievre: { e: 'bottes', nom: 'Bottes du lièvre', image: 'i_bottes', teinte: '150,235,120', touche: 'I', texte: 'Deux roulades de suite, et tu cours plus vite.' },
  gland: { e: 'amulette', nom: 'Gland explosif', image: 'i_amulette0', touche: 'Toujours', texte: 'Les monstres vaincus explosent et blessent leurs voisins.' },
  renard: { e: 'amulette', nom: 'Collier du renard', image: 'n_renard', touche: 'Toujours', texte: 'Un renard se bat à tes côtés.' },
  sang: { e: 'amulette', nom: 'Goutte de vie', image: 'i_sang', touche: 'Toujours', texte: 'Chaque monstre vaincu te rend de la vie.' },
  hiver: { e: 'amulette', nom: 'Cœur d\'hiver', image: 'i_amulette1', touche: 'Toujours', texte: 'Tous les 8 monstres vaincus, une vague de froid gèle les autres.' },
};
const TIRAGE = { groupe: { vert: 60, bleu: 32, or: 8 }, champion: { vert: 0, bleu: 72, or: 28 }, coffre: { vert: 25, bleu: 55, or: 20 }, gardien: { vert: 0, bleu: 35, or: 65 } };

// ================= Les monstres =================
// leger : un coup l'interrompt. n = expérience donnée. Vie et dégâts montent avec le niveau de la zone
const PROGRES = { vie: 0.95, degats: 0.28 };
const MONSTRES = {
  korrigan: { nom: 'Korrigan', img: 'f_korrigan', h: 112, r: 32, vie: 60, v: 255, portee: 165, arme: 0.55, repos: [0.4, 1.1], degats: 9, leger: true, att: 'bond', rayon: 82, n: 1 },
  cocadrille: { nom: 'Cocadrille', img: 'f_cocadrille', h: 84, r: 26, vie: 34, v: 340, portee: 130, arme: 0.42, repos: [0.4, 1], degats: 6, leger: true, att: 'bond', rayon: 62, n: 1 },
  lutin: { nom: 'Lutin', img: 'f_lutin', h: 116, r: 30, vie: 52, v: 190, portee: 600, loin: 380, arme: 0.65, repos: [1, 1.9], degats: 9, leger: true, att: 'tir', n: 1 },
  follet: { nom: 'Feu follet', img: 'f_follet', h: 104, r: 30, vie: 40, v: 330, portee: 125, arme: 0.6, repos: [0.2, 0.5], degats: 13, att: 'boum', rayon: 150, vole: 12, n: 1 },
  mallet: { nom: 'Cheval Mallet', img: 'f_mallet', h: 168, r: 46, vie: 340, v: 210, portee: 620, loin: 280, arme: 0.8, repos: [1.3, 2.2], degats: 16, att: 'charge', long: 740, large: 115, n: 3 },
  armure: { nom: 'Armure enchantée', img: 'f_armure', h: 172, r: 40, vie: 360, v: 185, portee: 180, arme: 0.65, repos: [1.1, 1.8], degats: 14, att: 'epee', rayon: 225, ouv: 1.7, n: 3 },
  tarasque: { nom: 'Tarasque', img: 'f_tarasque', h: 158, r: 56, vie: 560, v: 135, portee: 330, arme: 0.85, repos: [1.4, 2.2], degats: 16, att: 'souffle', rayon: 400, ouv: 0.95, n: 4 },
  gargouille: { nom: 'Gargouille', img: 'f_gargouille', h: 170, r: 44, vie: 320, v: 180, portee: 650, arme: 1.2, repos: [1.6, 2.6], degats: 15, att: 'pique', rayon: 125, n: 3 },
  voleur: { nom: 'Korrigan voleur', img: 'f_korrigan2', img2: 'f_korrigan2', h: 138, r: 34, vie: 420, v: 370, att: 'fuite', portee: 0, repos: [9, 9], n: 5 },
  mimic: { nom: 'Coffre glouton', img: 'm_mimic', img2: 'm_mimic', h: 175, r: 56, vie: 1300, v: 240, portee: 240, arme: 0.6, repos: [0.7, 1.2], degats: 17, att: 'bond', rayon: 125, lourd: true, n: 8 },
  geant: { nom: 'Géant de Carnac', img: 'f_geant', h: 310, r: 76, vie: 2600, v: 125, portee: 340, arme: 0.85, repos: [0.8, 1.3], degats: 19, att: 'poing', rayon: 175, lourd: true, n: 12 },
  ogre: { nom: 'L\'Ogre de sept lieues', img: 'f_ogre', h: 370, r: 84, vie: 26000, v: 190, portee: 950, arme: 0.8, repos: [0.55, 0.9], degats: 17, att: 'ogre', lourd: true, boss: true, n: 30 },
  // Le début du monde suivant : contes slaves
  kolobok: { nom: 'Kolobok', img: 'f_kolobok', h: 96, r: 32, vie: 52, v: 330, portee: 140, arme: 0.45, repos: [0.4, 1], degats: 8, leger: true, att: 'bond', rayon: 74, n: 1 },
  domovoi: { nom: 'Domovoï', img: 'f_domovoi', h: 118, r: 32, vie: 56, v: 190, portee: 600, loin: 380, arme: 0.65, repos: [1, 1.9], degats: 9, leger: true, att: 'tir', n: 1 },
  bannik: { nom: 'Bannik', img: 'f_bannik', h: 122, r: 34, vie: 70, v: 250, portee: 165, arme: 0.55, repos: [0.4, 1.1], degats: 10, leger: true, att: 'bond', rayon: 86, n: 1 },
  isba: { nom: 'Isba à pattes de poule', img: 'f_isba', h: 250, r: 70, vie: 2200, v: 150, portee: 330, arme: 0.85, repos: [0.8, 1.3], degats: 18, att: 'poing', rayon: 165, lourd: true, n: 12 },
};
const ATTAQUANTS = 6; // au plus tant de monstres attaquent en même temps (les gros comptent aussi)
// Champions : un par groupe marqué, plus grand, avec un nom et un pouvoir. Il lâche toujours un objet rare ou mieux
const CHAMPIONS = [{ nom: 'le Vif', c: '255,230,80', vitesse: 1.5 }, { nom: 'le Givrant', c: '120,210,255', givre: true }, { nom: 'le Brûlant', c: '255,120,50', feu: true }, { nom: 'le Costaud', c: '220,130,255', vie: 1.6 }];

// ================= La carte =================
// Clairières : x, y, r (rayon au sol). Chemins : deux clairières et une largeur. niveau = niveau des monstres et du butin
const LIEUX = {
  camp: { x: 900, y: 2950, r: 520, nom: 'Le camp', feu: true, niveau: 1 },
  pre: { x: 2150, y: 2700, r: 520, nom: 'La Prairie aux marguerites', niveau: 1 },
  pre2: { x: 3250, y: 3250, r: 600, nom: 'La Prairie aux marguerites', niveau: 2 },
  cache: { x: 2550, y: 1550, r: 460, nom: 'La cachette du voleur', niveau: 2 },
  bois: { x: 4550, y: 2850, r: 640, nom: 'Le Bois des champignons', niveau: 3, feu: true },
  menhirs: { x: 4300, y: 1500, r: 600, nom: 'Le Cercle des menhirs', niveau: 4 },
  ruines: { x: 5850, y: 3400, r: 560, nom: 'Les ruines', niveau: 4 },
  coffre: { x: 6350, y: 4450, r: 420, nom: 'Un coffre oublié', niveau: 5 },
  carnac: { x: 6950, y: 2650, r: 620, nom: 'Le Géant de Carnac', niveau: 5, feu: true },
  ogre: { x: 8300, y: 1850, r: 800, nom: 'L\'antre de l\'Ogre', niveau: 6 },
  forge: { x: 10350, y: 1700, r: 660, large: 370, nom: 'La Forge de Baba Yaga', niveau: 7 },
};
const CHEMINS = [['camp', 'pre', 170], ['pre', 'pre2', 190], ['pre', 'cache', 140], ['pre2', 'bois', 190], ['bois', 'menhirs', 160], ['bois', 'ruines', 190], ['ruines', 'coffre', 140], ['ruines', 'carnac', 190], ['carnac', 'ogre', 180], ['ogre', 'forge', 180]];
const MONDE = { l: 12000, h: 5400 };
// Groupes : lieu, décalage, monstres ; ch = champion ; objets = nombre d'objets lâchés par le dernier du groupe
const K = 'korrigan', C = 'cocadrille', L = 'lutin', F = 'follet';
const fois = (n, t) => Array(n).fill(t);
const GROUPES = [
  { lieu: 'pre', x: -60, y: 20, m: [...fois(6, K), ...fois(2, C)], sur: 'arme' },
  { lieu: 'pre2', x: -230, y: -60, m: [...fois(10, C), K, K, K], sur: 'gants' }, { lieu: 'pre2', x: 260, y: 90, m: [...fois(6, K), ...fois(3, L)], ch: K },
  { lieu: 'pre', x: 560, y: 250, m: [...fois(7, C), ...fois(2, L)] },
  { lieu: 'cache', x: 0, y: 0, m: ['voleur', ...fois(4, K)], objets: 2 },
  { lieu: 'bois', x: -250, y: 90, m: [...fois(5, F), ...fois(4, K)] }, { lieu: 'bois', x: 240, y: -130, m: ['mallet', ...fois(8, C)], ch: 'mallet' },
  { lieu: 'bois', x: -760, y: 200, m: [...fois(6, K), ...fois(4, C)] }, { lieu: 'bois', x: 640, y: 260, m: ['armure', ...fois(5, F), ...fois(4, C)] },
  { lieu: 'ruines', x: -150, y: -60, m: ['armure', 'armure', ...fois(4, L), ...fois(3, K)] }, { lieu: 'ruines', x: 280, y: 110, m: ['tarasque', ...fois(8, C)], ch: 'tarasque' },
  { lieu: 'ruines', x: 540, y: -370, m: ['mallet', 'mallet', ...fois(6, K)] }, { lieu: 'carnac', x: 500, y: -250, m: ['tarasque', 'armure', ...fois(6, C), ...fois(3, L)], ch: 'armure' },
  { lieu: 'carnac', x: -180, y: 170, m: ['gargouille', 'gargouille', ...fois(6, K)] }, { lieu: 'carnac', x: 150, y: -100, m: ['geant', ...fois(5, L)], objets: 2, tirage: 'champion' },
  { lieu: 'ogre', x: 60, y: -120, m: ['ogre'], objets: 4, tirage: 'gardien', sur: 'massue' },
  { lieu: 'forge', x: -320, y: 60, m: [...fois(8, 'kolobok'), ...fois(3, 'domovoi')] }, { lieu: 'forge', x: 330, y: -40, m: ['isba', ...fois(7, 'bannik'), ...fois(3, 'domovoi')], ch: 'isba', objets: 2, fin: true },
];
const VAGUES_MENHIRS = [[...fois(8, C), ...fois(2, K)], [...fois(6, K), ...fois(4, F)], ['armure', 'gargouille', ...fois(6, K), ...fois(2, L)]];
