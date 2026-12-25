'use strict';
// Héros, armes et éléments : tous les réglages. N'importe quel héros prend n'importe quelle arme, et n'importe quel élément s'ajoute à n'importe quelle touche.

// ================= Les héros : vie, vitesse, esquive et ultime =================
const PERSOS = {
  ours: { nom: 'L\'Ours', petit: 'Solide', c: '255,140,70', vie: 120, vitesse: 410, special: 1, esquive: { vitesse: 1300, duree: 0.24, recharge: 0.42, invul: 0.3 },
    ultime: { nom: 'Rage du viking', duree: 7, degats: 1.5, vitesse: 1.3, c: '255,190,60' }, texte: 'Beaucoup de vie. Il roule. Ultime : une rage qui le rend plus fort et plus rapide.' },
  chat: { nom: 'Le Chat', petit: 'Rapide', c: '255,190,60', vie: 100, vitesse: 480, special: 1, esquive: { vitesse: 1900, duree: 0.17, recharge: 0.34, invul: 0.31, pose: 'r2' }, traitre: 1.6,
    ultime: { nom: 'Danse des ombres', duree: 5, degats: 1.15, vitesse: 1.4, c: '255,90,120' }, texte: 'Le plus vif. Après une esquive, son coup suivant fait plus mal. Ultime : il surgit derrière chaque monstre, puis son ombre double ses coups.' },
  grenouille: { nom: 'La Grenouille', petit: 'Magicienne', c: '110,220,90', vie: 105, vitesse: 420, special: 0.68, esquive: { vitesse: 1050, duree: 0.4, recharge: 0.42, invul: 0.42, pose: 'a_saut', haut: 130 },
    ultime: { nom: 'Grande averse', duree: 6.5, degats: 1.1, vitesse: 1.15, c: '90,190,255' }, texte: 'Son attaque spéciale revient plus vite. Elle bondit et écrase ce qui est dessous. Ultime : une averse qui frappe tous les monstres.' },
  hibou: { nom: 'Le Hibou', petit: 'Aérien', c: '150,130,255', vie: 100, vitesse: 440, special: 1, esquive: { vitesse: 1150, duree: 0.46, recharge: 0.32, invul: 0.5, pose: 'a_saut', haut: 95 },
    ultime: { nom: 'Tempête de plumes', duree: 6, degats: 1.1, vitesse: 1.2, c: '150,130,255' }, texte: 'Il vole longtemps par-dessus le danger et lance des plumes en se posant et à chaque 3e coup. Ultime : des plumes dans toutes les directions.' },
};

// ================= Les armes : attaque rapide en 3 coups, attaque spéciale, attaque forte =================
// forte : on garde la touche enfoncée pour charger. min = charge obligatoire, max = pleine charge, p = [dégâts au minimum, à pleine charge]
const ARMES = {
  hache: { nom: 'La Hache', petit: 'De près, lourde', c: '110,200,255', image: 'arme_hache', portee: 330, combo: COMBO, sortie: SORTIE_ROULADE, recharge: SPECIAL.recharge,
    forte: { nom: 'Fendoir', min: 0.3, max: 0.85, p: [55, 125], pose: ['h_up', 'h_hit'] }, texte: 'Rapide : 3 coups larges. Spéciale : un saut qui écrase. Forte : un fendoir qui ouvre le sol devant toi.' },
  arc: { nom: 'L\'Arc', petit: 'De loin, précis', c: '130,240,150', image: 'arme_arc', portee: 820, recharge: 3.2,
    combo: [
      { d: 0.34, frappe: 0.09, fin: 0.25, p: 20, tir: 1, elan: -150, pose: ['h_up', 'h_hit'] },
      { d: 0.34, frappe: 0.09, fin: 0.25, p: 20, tir: 1, elan: -150, pose: ['h_up', 'h_hit'] },
      { d: 0.55, frappe: 0.17, fin: 0.43, p: 17, tir: 3, elan: -420, pose: ['a_arme', 'a_fin'], gros: true },
    ],
    sortie: { d: 0.34, frappe: 0.05, fin: 0.22, p: 11, tir: 5, elan: -200, pose: ['h_up', 'a_fin'] },
    forte: { nom: 'Flèche perçante', min: 0.34, max: 0.95, p: [48, 130], pose: ['a_arme', 'a_fin'] }, texte: 'Rapide : 2 flèches, puis 3 d\'un coup. Spéciale : une pluie de flèches. Forte : une flèche qui traverse tout.' },
  eventail: { nom: 'L\'Éventail', petit: 'Mi-distance, vent', c: '255,130,170', image: 'arme_eventail', portee: 380, recharge: 3.4,
    combo: [
      { d: 0.27, frappe: 0.06, fin: 0.18, p: 16, portee: 225, ouv: 3.3, elan: 420, recul: 200, pose: ['h_up', 'h_hit'], sens: 1 },
      { d: 0.27, frappe: 0.06, fin: 0.18, p: 16, portee: 225, ouv: 3.3, elan: 420, recul: 200, pose: ['a_arme', 'a_fin'], sens: -1 },
      { d: 0.46, frappe: 0.13, fin: 0.34, p: 34, portee: 255, ouv: 7, elan: 300, recul: 850, pose: ['a_saut', 'a_tour'], sens: 1, gros: true },
    ],
    sortie: { d: 0.3, frappe: 0.05, fin: 0.19, p: 28, portee: 250, ouv: 2.4, elan: 1000, recul: 700, pose: ['a_arme', 'a_fin'], sens: 1 },
    forte: { nom: 'Grand souffle', min: 0.28, max: 0.8, p: [34, 85], pose: ['a_arme', 'a_fin'] }, texte: 'Rapide : 2 balayages, puis un tour complet. Spéciale : un tourbillon qui aspire les monstres. Forte : un souffle qui les projette contre les murs.' },
};
const PLUIE = { rayon: 185, duree: 1.35, chaque: 0.15, p: 10 }, TOURBILLON = { rayon: 125, aspire: 280, duree: 2.0, chaque: 0.2, p: 8, v: 210 };

// ================= Les éléments =================
const ELEMENTS = {
  feu: { nom: 'Feu bleu', de: 'de feu bleu', c: '70,150,255', clair: '170,225,255', image: 'e_feu', effet: ['enflamme', 'enflamment'], texte: 'les monstres. Les brûlures s\'additionnent.' },
  glace: { nom: 'Glace', de: 'de glace', c: '120,225,255', clair: '235,252,255', image: 'e_glace', effet: ['ralentit', 'ralentissent'], texte: 'les monstres. À la 4e touche, ils gèlent sur place.' },
  nature: { nom: 'Nature', de: 'de la nature', c: '120,220,60', clair: '225,255,150', image: 'e_nature', effet: ['enracine', 'enracinent'], texte: 'les monstres au sol, et chaque touche te rend un peu de vie.' },
  tenebres: { nom: 'Ténèbres', de: 'des ténèbres', c: '150,70,240', clair: '225,170,255', image: 'e_tenebres', effet: ['maudit', 'maudissent'], texte: 'les monstres. La malédiction explose peu après, selon les dégâts reçus.' },
};
const CIBLES = { attaque: ['Tes attaques rapides', 1, 'Attaque rapide'], special: ['Ton attaque spéciale', 0, 'Attaque spéciale'], forte: ['Ton attaque forte', 0, 'Attaque forte'], roulade: ['Ton esquive', 0, 'Esquive'] };
// Deux éléments différents sur le même monstre se combinent
const MELANGES = {
  'feu+glace': { nom: 'Choc thermique', c: '200,240,255' }, 'feu+nature': { nom: 'Grand brasier', c: '70,150,255' }, 'feu+tenebres': { nom: 'Soleil noir', c: '150,70,240' },
  'glace+nature': { nom: 'Fleur de givre', c: '170,255,220' }, 'glace+tenebres': { nom: 'Nuit polaire', c: '120,130,255' }, 'nature+tenebres': { nom: 'Ronces noires', c: '130,60,190' },
};

// ================= Bonus propres à une arme, ou à l'attaque forte =================
Object.assign(TOUCHES.attaque, { nom: 'Attaque rapide' }); Object.assign(TOUCHES.special, { nom: 'Attaque spéciale', image: 'o_rune' }); TOUCHES.roulade.nom = 'Esquive';
TOUCHES.forte = { nom: 'Attaque forte', c: '255,150,60', image: 'i_gants' };
for (const [k, E] of Object.entries(ELEMENTS)) TOUCHES[k] = { nom: E.nom, c: E.c, image: E.image, element: true };
Object.assign(BONUS, {
  charge: { touche: 'forte', nom: 'Bras de titan', image: 'i_gants', texte: 'Ton attaque forte se charge 2 fois plus vite, et tu marches normalement pendant ce temps.' },
  echo: { touche: 'forte', nom: 'Écho', image: 'w_ronde', texte: 'Ton attaque forte frappe une deuxième fois, juste après, un peu moins fort.' },
  roc: { touche: 'forte', nom: 'Peau de pierre', image: 'i_bouclier', texte: 'Pendant que tu charges, rien ne t\'arrête et tu prends 2 fois moins de dégâts.' },
  tornade: { touche: 'attaque', nom: 'Danse sans fin', image: 'w_ronde', texte: 'Après le 3e coup, garde Attaque enfoncée : tu tournoies en te déplaçant et tu renvoies les tirs.', arc: 'Après le 3e tir, garde Attaque enfoncée : tu tires en rafale en te déplaçant.' },
  vent: { touche: 'attaque', nom: 'Lames de vent', image: 'w_feuilles', texte: 'Chaque coup lance une lame qui traverse les monstres. Tu peux te battre de loin.', arc: 'Tes flèches traversent les monstres et les rochers.' },
  boomerang: { touche: 'special', armes: ['hache'], nom: 'Hache boomerang', image: 'o_boomerang', texte: 'Le saut est remplacé : tu lances ta hache, qui traverse tout et revient. Recharge 2 fois plus courte.' },
  averse: { touche: 'special', armes: ['arc'], nom: 'Trois averses', image: 'w_feuilles', texte: 'Ta pluie de flèches tombe à trois endroits à la fois, sur les monstres les plus proches.' },
  cyclone: { touche: 'special', armes: ['eventail'], nom: 'Vents jumeaux', image: 'w_feuilles', texte: 'Tu lances deux tourbillons, plus larges, qui s\'écartent l\'un de l\'autre.' },
  seisme: { touche: 'special', nom: 'Deux charges', image: 'w_racines', texte: 'Tu peux faire 2 attaques spéciales de suite, et elles assomment les monstres.' },
  aimant: { touche: 'special', nom: 'Appel de la meute', image: 'w_souche', texte: 'Ton attaque spéciale attire d\'abord tous les monstres proches, puis frappe.' },
  feu: { touche: 'roulade', nom: 'Traînée bleue', image: 'w_feu', texte: 'Ton esquive laisse un chemin de feu bleu. Fais courir les monstres dedans.' },
  boule: { touche: 'roulade', nom: 'Boulet de canon', image: 'o_brasero', texte: 'Tu passes à travers les monstres et tu les projettes contre les murs et les menhirs.' },
  geant: { touche: 'ultime', nom: 'Forme géante', image: 'i_gants', texte: 'Pendant l\'ultime, tu deviens énorme : tu frappes plus loin et rien ne t\'arrête.' },
  soif: { touche: 'ultime', nom: 'Grand festin', image: 'i_sang', texte: 'Pendant l\'ultime, chaque coup te rend de la vie. Garde-le pour les moments difficiles.' },
});
