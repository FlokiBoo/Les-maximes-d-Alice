'use strict';
// Essai « façon Hades » : tout ce qui se règle est ici. Le joueur attaque lui-même, il n'y a aucune arme automatique.
const PERSPECTIVE = 1.45; // vue plongeante : un pas vertical à l'écran vaut plus au sol

// ================= Le héros =================
const HEROS = { vie: 100, vitesse: 430, echelle: 0.44, r: 32, secondeChance: 0.5 }; // secondeChance : part de vie rendue, une fois par partie
// Le combo. frappe = moment où le coup touche ; fin = moment où l'on peut enchaîner ; elan = pas vers l'avant
const COMBO = [
  { d: 0.30, frappe: 0.08, fin: 0.21, p: 20, portee: 185, ouv: 2.7, elan: 520, recul: 260, pose: ['h_up', 'a_fin'], sens: 1 },
  { d: 0.30, frappe: 0.08, fin: 0.21, p: 22, portee: 185, ouv: 2.7, elan: 520, recul: 260, pose: ['a_arme', 'h_hit'], sens: -1 },
  { d: 0.52, frappe: 0.18, fin: 0.40, p: 48, portee: 215, ouv: 3.4, elan: 760, recul: 1150, pose: ['a_saut', 'a_sol'], sens: 1, gros: true },
];
const SORTIE_ROULADE = { d: 0.30, frappe: 0.05, fin: 0.20, p: 34, portee: 200, ouv: 2.2, elan: 1100, recul: 620, pose: ['a_arme', 'a_fin'], sens: 1 };
const SPECIAL = { recharge: 2.6, saut: 0.36, distance: 360, rayon: 190, p: 55, recul: 700 };
const HACHE = { v: 1150, portee: 620, p: 32, r: 62 };
const ROULADE = { vitesse: 1300, duree: 0.24, recharge: 0.42, invul: 0.3 };
const ULTIME = { parCoup: 3, parMort: 7, blesse: 6, duree: 7, rayon: 430, p: 60, degats: 1.5, vitesse: 1.3 };

// ================= Les monstres : peu nombreux, chacun demande une réponse différente =================
// leger : un coup interrompt son attaque ; sinon il faut le 3e coup ou le spécial. arme = durée de l'annonce au sol
const MONSTRES = {
  korrigan: { nom: 'Korrigan', img: 'f_korrigan', h: 122, r: 34, vie: 150, v: 245, portee: 200, arme: 0.56, repos: [0.5, 1.0], degats: 13, leger: true, att: 'bond', rayon: 100 },
  lutin: { nom: 'Lutin', img: 'f_lutin', h: 124, r: 32, vie: 115, v: 175, portee: 620, loin: 360, arme: 0.7, repos: [1.0, 1.6], degats: 12, leger: true, att: 'tir' },
  follet: { nom: 'Feu follet', img: 'f_follet', h: 112, r: 32, vie: 60, v: 330, portee: 135, arme: 0.55, repos: [0.2, 0.5], degats: 18, leger: false, att: 'boum', rayon: 165, vole: 12 },
  mallet: { nom: 'Cheval Mallet', img: 'f_mallet', h: 172, r: 48, vie: 330, v: 190, portee: 640, loin: 260, arme: 0.75, repos: [0.8, 1.4], degats: 20, att: 'charge', long: 760, large: 120 },
  armure: { nom: 'Armure enchantée', img: 'f_armure', h: 176, r: 42, vie: 300, v: 165, portee: 185, arme: 0.6, repos: [0.9, 1.5], degats: 18, att: 'epee', rayon: 235, ouv: 1.7, bouclier: true },
  gargouille: { nom: 'Gargouille', img: 'f_gargouille', h: 176, r: 46, vie: 270, v: 170, portee: 700, arme: 1.25, repos: [1.2, 1.9], degats: 14, att: 'pique', rayon: 125 },
  geant: { nom: 'Géant de Carnac', img: 'f_geant', h: 300, r: 74, vie: 1150, v: 125, portee: 330, arme: 0.8, repos: [0.6, 1.0], degats: 22, att: 'poing', rayon: 175, lourd: true },
  ogre: { nom: 'L\'Ogre de sept lieues', img: 'f_ogre', h: 350, r: 82, vie: 5200, v: 190, portee: 900, arme: 0.8, repos: [0.45, 0.8], degats: 20, att: 'ogre', lourd: true, boss: true },
};
// Un monstre interrompu trop souvent se fâche : il devient rouge, plus rien ne l'arrête, et il frappe tout de suite. Il faut alors rouler.
const COLERE = { coups: { leger: 3, lourd: 6 }, duree: 1.5 };
const ATTAQUANTS = [2, 2, 3, 3, 3, 4]; // au plus tant de monstres attaquent en même temps, salle par salle

// Une partie = 5 salles tirées au sort dans ces réserves (une par étape), puis le gardien. Le décor est tiré à part.
const RESERVE = [
  [
    { nom: 'L\'orée', lumiere: '255,250,200', vagues: [['korrigan', 'korrigan', 'korrigan'], ['korrigan', 'korrigan', 'lutin', 'lutin']] },
    { nom: 'Le champ de trèfles', lumiere: '235,255,205', vagues: [['korrigan', 'korrigan', 'lutin'], ['korrigan', 'korrigan', 'korrigan', 'korrigan']] },
    { nom: 'Le ruisseau', lumiere: '215,245,255', vagues: [['lutin', 'lutin', 'korrigan'], ['korrigan', 'korrigan', 'korrigan', 'lutin']] },
  ], [
    { nom: 'Le sentier des lutins', lumiere: '255,235,170', vagues: [['lutin', 'lutin', 'korrigan', 'korrigan'], ['mallet', 'korrigan', 'korrigan'], ['mallet', 'lutin', 'lutin']] },
    { nom: 'Le pré du Cheval Mallet', lumiere: '255,240,190', vagues: [['mallet', 'korrigan'], ['korrigan', 'korrigan', 'korrigan', 'lutin'], ['mallet', 'mallet']] },
    { nom: 'La ronde des Korrigans', lumiere: '240,225,255', vagues: [['korrigan', 'korrigan', 'korrigan', 'korrigan'], ['follet', 'follet', 'lutin'], ['mallet', 'korrigan', 'korrigan', 'follet']] },
  ], [
    { nom: 'Les feux follets', lumiere: '190,240,255', vagues: [['follet', 'follet', 'follet', 'korrigan'], ['armure', 'lutin', 'lutin'], ['armure', 'follet', 'follet', 'korrigan']] },
    { nom: 'La salle d\'armes', lumiere: '225,230,255', vagues: [['armure', 'korrigan', 'korrigan'], ['lutin', 'lutin', 'lutin', 'follet'], ['armure', 'armure', 'lutin']] },
    { nom: 'Le bois aux lucioles', lumiere: '220,255,190', vagues: [['lutin', 'lutin', 'follet', 'follet'], ['armure', 'korrigan', 'korrigan', 'korrigan'], ['mallet', 'armure', 'follet']] },
  ], [
    { nom: 'Le nid des gargouilles', lumiere: '255,215,190', vagues: [['gargouille', 'korrigan', 'korrigan', 'korrigan'], ['mallet', 'mallet', 'lutin'], ['gargouille', 'gargouille', 'lutin']] },
    { nom: 'Le vieux cloître', lumiere: '255,225,205', vagues: [['armure', 'lutin', 'lutin', 'korrigan'], ['gargouille', 'follet', 'follet', 'follet'], ['gargouille', 'armure', 'korrigan']] },
    { nom: 'La grande chasse', lumiere: '255,235,175', vagues: [['mallet', 'korrigan', 'korrigan', 'lutin'], ['mallet', 'mallet', 'follet', 'follet'], ['gargouille', 'mallet', 'lutin']] },
  ], [
    { nom: 'Le géant de pierre', lumiere: '225,215,255', vagues: [['armure', 'gargouille', 'follet', 'follet'], ['geant', 'lutin', 'korrigan']] },
    { nom: 'L\'allée des menhirs', lumiere: '215,235,255', vagues: [['gargouille', 'mallet', 'lutin', 'lutin'], ['geant', 'follet', 'follet']] },
    { nom: 'Les gardes du château', lumiere: '255,220,215', vagues: [['armure', 'armure', 'lutin', 'lutin'], ['gargouille', 'gargouille', 'mallet'], ['armure', 'armure', 'gargouille']] },
  ],
];
const GARDIEN = { nom: 'L\'Ogre de sept lieues', lumiere: '255,205,140', vagues: [['ogre']], boss: true, decor: [['menhir', -520, 150], ['menhir', 520, 150], ['champi', -430, -190], ['champi', 430, -190]] };
const DECORS = [
  [['menhir', -430, -90], ['menhir', 430, 120], ['champi', 330, -190], ['champi', -340, 210]],
  [['menhir', -300, -180], ['menhir', 300, -180], ['menhir', 0, 230], ['champi', -480, 120], ['champi', 480, 120]],
  [['menhir', 0, -210], ['champi', -260, 60], ['champi', 260, 60], ['champi', 520, -120], ['menhir', -560, 40]],
  [['menhir', -380, 100], ['menhir', 380, 100], ['menhir', -180, -220], ['menhir', 180, -220], ['champi', 0, 250]],
  [['menhir', -520, -60], ['menhir', 520, -60], ['champi', -300, 200], ['champi', 300, 200], ['champi', 0, -230]],
  [['menhir', -220, 0], ['menhir', 220, 0], ['champi', -560, -130], ['champi', 560, 150]],
  [['champi', -200, -170], ['champi', 0, 60], ['champi', 200, -170], ['menhir', -520, 170], ['menhir', 520, 170]],
  [['menhir', -470, -170], ['menhir', -470, 90], ['menhir', 470, -40], ['champi', 60, 220], ['champi', 250, -210]],
];
const SALLES = []; // remplie par tirerSalles() au début de chaque partie
let dernieresSalles = [];
function tirerSalles() { // jamais deux fois de suite la même salle à la même étape
  const D = [...DECORS].sort(() => Math.random() - 0.5); SALLES.length = 0;
  RESERVE.forEach((R, i) => { const L = R.filter(r => r.nom !== dernieresSalles[i]), r = L[Math.floor(Math.random() * L.length)], miroir = Math.random() < 0.5 ? -1 : 1; SALLES.push({ ...r, decor: D[i].map(([k, x, y]) => [k, x * miroir, y]) }); });
  SALLES.push(GARDIEN); dernieresSalles = SALLES.map(s => s.nom);
}

// ================= Le camp : ce que l'on garde pour toujours =================
const GLANDS = { petit: 1, gros: 2, geant: 6, ogre: 30, salle: 3 };
const RECETTES = { // prix : un par niveau
  coeur: { nom: 'Cœur d\'ours', image: 'o_soin', c: '255,110,150', prix: [20, 40, 80], texte: n => `Tu as ${15 * (n + 1)} points de vie de plus.` },
  roulades: { nom: 'Double roulade', image: 'i_bottes', c: '130,230,90', prix: [50], texte: () => 'Tu peux rouler deux fois de suite, sans attendre.' },
  rage: { nom: 'Soupe qui pique', image: 'i_sang', c: '255,140,60', prix: [30, 60], texte: n => `Ta jauge d'ultime est remplie à ${25 * (n + 1)} % au moins en entrant dans chaque salle.` },
  festin: { nom: 'Panier-repas', image: 'i_gants', c: '255,205,60', prix: [30, 60], texte: n => `Chaque salle gagnée te rend ${6 + 4 * (n + 1)} % de ta vie, au lieu de ${6 + 4 * n} %.` },
  depart: { nom: 'Pouvoir du matin', image: 'o_rune', c: '190,130,255', prix: [80], texte: () => 'Tu choisis un premier pouvoir dès le début de chaque partie.' },
  chance: { nom: 'Vieille amitié', image: 'i_bouclier', c: '90,190,255', prix: [120], texte: () => 'Tu as deux secondes chances par partie au lieu d\'une.' },
};

// ================= Les bonus : chacun change une touche, aucun n'ajoute seulement un pourcentage =================
const TOUCHES = {
  attaque: { nom: 'Attaque', c: '255,120,70', image: 'i_hache' },
  special: { nom: 'Spécial', c: '90,190,255', image: 'o_marteau' },
  roulade: { nom: 'Roulade', c: '130,230,90', image: 'i_bottes' },
  ultime: { nom: 'Ultime', c: '255,205,60', image: 'w_orage' },
  soin: { nom: 'Fruit de vie', c: '255,110,150', image: 'o_soin' },
};
const BONUS = {
  tornade: { touche: 'attaque', nom: 'Danse de la hache', image: 'w_ronde', texte: 'Après le 3e coup, garde Attaque enfoncée : tu tournoies en te déplaçant et tu renvoies les tirs.' },
  vent: { touche: 'attaque', nom: 'Lames de vent', image: 'w_feuilles', texte: 'Chaque coup lance une lame qui traverse les monstres. Tu peux te battre de loin.' },
  foudre: { touche: 'attaque', nom: 'Chaîne de foudre', image: 'w_foudre', texte: 'Tes coups sautent d\'un monstre à l\'autre. Mieux vaut frapper dans le tas.' },
  boomerang: { touche: 'special', nom: 'Hache boomerang', image: 'o_boomerang', texte: 'Le spécial ne saute plus : il lance ta hache, qui traverse tout et revient. Recharge 2 fois plus courte.' },
  seisme: { touche: 'special', nom: 'Séisme', image: 'w_racines', texte: 'Le spécial a 2 charges, et assomme les monstres touchés.' },
  aimant: { touche: 'special', nom: 'Appel de la meute', image: 'o_rune', texte: 'Le spécial attire d\'abord tous les monstres proches, puis frappe.' },
  feu: { touche: 'roulade', nom: 'Traînée de braises', image: 'w_feu', texte: 'Ta roulade laisse un chemin de feu. Fais courir les monstres dedans.' },
  boule: { touche: 'roulade', nom: 'Boule d\'ours', image: 'w_souche', texte: 'Tu roules à travers les monstres et tu les projettes contre les murs et les menhirs.' },
  contre: { touche: 'roulade', nom: 'Esquive parfaite', image: 'i_bouclier', texte: 'Esquive au dernier moment : le temps ralentit et ton prochain coup fait 3 fois plus mal.' },
  geant: { touche: 'ultime', nom: 'Ours géant', image: 'i_gants', texte: 'Pendant l\'ultime, tu deviens énorme : tu frappes très loin et rien ne t\'arrête.' },
  orage: { touche: 'ultime', nom: 'Orage de Thor', image: 'w_orage', texte: 'Pendant l\'ultime, la foudre tombe sans arrêt sur les monstres autour de toi.' },
  soif: { touche: 'ultime', nom: 'Festin du viking', image: 'i_sang', texte: 'Pendant l\'ultime, chaque coup te rend de la vie. Garde-le pour les moments difficiles.' },
};
const SOIN_PORTE = 0.45, SOIN_SALLE = 0.06;
