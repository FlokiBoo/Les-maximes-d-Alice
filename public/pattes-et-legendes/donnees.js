// Réglages des salves 2D. Tout ce qui se règle (vie, dégâts, vagues, armes, arbre de compétences) est ici.
// Les valeurs de combat viennent de CombatConfig.luau (version Roblox) : combo 100/100/140/280 %,
// Lancer de souche 220 %, Chute de l'arbre 300 %, Racines 80 % + 3 s d'immobilisation.

const PERSPECTIVE = 1.45; // la vue est plongeante : 1 pas vertical à l'écran « vaut » plus au sol

// ================= Cartes =================
// Chaque carte est un grand dessin posé dans un monde de 4800 x 2700. Coordonnées relevées sur le dessin :
// sol = contour où l'on marche ; feux et eaux = lumières peintes que l'on fait palpiter [x, y, taille] ; murs = obstacles ronds [x, y, rayon]
const CARTE = { l: 4800, h: 2700 }; // taille par défaut ; une salle peut avoir la sienne (taille), avec une caméra qui ne sort pas de l'image (cadre)
const ovale = (x, y, a, b) => Array.from({ length: 40 }, (_, i) => [Math.round(x + a * Math.cos(i * Math.PI / 20)), Math.round(y + b * Math.sin(i * Math.PI / 20))]);
const miroir = L => L.flatMap(([x, y, ...r]) => [[x, y, ...r], [CARTE.l - x, y, ...r]]);
const SALLES = {
  p1: { taille: { l: 4400, h: 2475 }, cadre: true, centre: [2200, 1250], sol: [[440,430],[3965,430],[3965,2095],[440,2095]], feux: [], eaux: [], murs: [] },
  g1: { centre: [2400, 1250], sol: [[300,1180],[420,900],[820,830],[1180,740],[1600,600],[2400,540],[3200,600],[3640,740],[3980,830],[4380,900],[4500,1180],[4130,1390],[3930,1490],[3300,1790],[2600,1960],[2440,1985],[2300,1960],[1700,1790],[900,1490],[660,1360]],
    feux: [[835,1300],[1620,1660],[2455,1860],[3275,1660],[3965,1300],[230,990],[4560,990]], eaux: [[525,1000,190],[4290,1000,190],[1290,1670,170],[3520,1670,170]], murs: [[525,1050,130],[4290,1050,130],[1290,1710,130],[3520,1710,130]] },
  g2: { centre: [2400, 1300], sol: [[690,700],[4120,700],[4300,1000],[4460,1300],[4600,1600],[4630,1950],[4500,1985],[300,1985],[170,1950],[210,1600],[350,1300],[510,1000]],
    feux: [[560,2010],[945,2010],[1330,2010],[1715,2010],[2105,2010],[2490,2010],[2880,2010],[3270,2010],[3655,2010],[4040,2010],[4420,2010],...miroir([[650,570],[560,750],[470,930],[380,1100],[290,1270],[200,1450],[160,1620],[150,1790],[1170,640],[1625,640]]),[2035,590],[2400,590],[2750,590]], eaux: [], murs: [] },
  g3: { centre: [2400, 1240], sol: ovale(2400, 1235, 1940, 690),
    feux: miroir([[562,571],[1176,322],[2006,202],[216,1008],[542,1512],[1646,1896]]), eaux: miroir([[1570,466,130],[2136,427,120],[890,690,130],[400,1250,140]]), murs: [] },
  g4: { centre: [2400, 1330], sol: ovale(2405, 1330, 2170, 545),
    feux: [[1325,610],[2400,542],[3475,610],[1109,1738],[3700,1738],[4704,1210],[105,1210]], eaux: [], murs: [] },
};

// ================= Arènes =================
// Une arène dure 5 vagues : 4 vagues de horde puis le gardien. Les 5 dessins servent deux fois, avec une autre lumière, d'autres monstres et un autre gardien. petits / grands = monstres qui y vivent, du plus faible au plus fort.
const ARENES = [
  { id: 'p1', nom: 'La Grande Clairière', fond: 'fond1', ambiance: [246,248,240], halo: '255,236,196', brume: '40,130,140', porte: '90,240,225', poussiere: ['255,240,160', '190,255,140'], sombre: '#0d2a14', boss: 'boss', petits: ['papier', 'canette', 'capsule', 'gobelet'], grands: ['pile', 'fut', 'araignee'],
    decor: [['o_pot',560,560],['o_pot',640,510],['o_caisses',3830,560],['o_caisses',580,1980],['o_pot',3760,2010],['o_pot',3850,1960]] },
  { id: 'g2', nom: 'La Forge engloutie', fond: 'fond2', ambiance: [248,238,230], halo: '255,214,170', brume: '190,70,60', porte: '255,140,50', poussiere: ['255,150,50', '255,210,90'], sombre: '#1c0a12', boss: 'dragon', petits: ['ampoule', 'crabe', 'pneu', 'canette'], grands: ['megot', 'serpent', 'fut'],
    decor: [['o_caisses',900,820],['o_pot',1010,900],['o_caisses',3900,820],['o_pot',3780,900],['o_caisses',600,1800],['o_pot',720,1850],['o_caisses',4200,1800],['o_pot',4080,1850],['p_colonne',1500,1300],['p_colonne',3300,1300],['o_pot',2400,900]] },
  { id: 'g3', nom: 'Le Cercle des racines', fond: 'fond1', ambiance: [240,244,240], halo: '255,226,176', brume: '40,130,140', porte: '90,240,225', poussiere: ['190,255,140', '120,250,235'], sombre: '#061d22', boss: 'sylphe', petits: ['journal', 'capsule', 'ballon', 'gobelet'], grands: ['fantome', 'araignee', 'pile'],
    decor: [['p_cristal',1300,980],['p_cristal',3500,980],['p_cristal',1500,1620],['p_cristal',3300,1620],['o_pot',2350,640],['o_pot',2480,660],['o_caisses',800,1250],['o_caisses',4000,1250]] },
  { id: 'g4', nom: 'Le Temple des énigmes', fond: 'fond2', ambiance: [255,240,206], halo: '255,226,150', brume: '200,140,50', porte: '255,206,80', poussiere: ['255,220,110', '90,240,255'], sombre: '#2a1a08', boss: 'sphinx', petits: ['bille', 'bouteille', 'crabe', 'pneu'], grands: ['voiture', 'serpent', 'vapeur'],
    decor: [['o_pot',1300,980],['o_caisses',3500,980],['p_colonne',1250,1560],['p_colonne',3550,1560],['o_pot',2380,900],['o_pot',2480,880],['o_caisses',700,1330],['o_caisses',4100,1330]] },
  { id: 'g1', nom: 'Le Bois du géant', fond: 'fond1', ambiance: [240,250,226], halo: '226,255,170', brume: '70,130,50', porte: '190,255,90', poussiere: ['190,255,110', '255,226,130'], sombre: '#12240a', boss: 'bigfoot', petits: ['mousse', 'papier', 'frite', 'canette'], grands: ['fauteuil', 'megot', 'araignee'],
    decor: [['o_pot',900,1000],['o_pot',980,950],['o_pot',3900,1010],['o_caisses',1500,800],['o_caisses',3330,800],['p_colonne',1450,1230],['p_colonne',3350,1230],['o_caisses',2050,1800],['o_pot',2750,1850],['o_pot',2380,700],['o_pot',3700,1480]] },
  { id: 'g2', nom: 'La Salle des écrans', fond: 'fond2', ambiance: [232,236,255], halo: '190,214,255', brume: '70,90,220', porte: '110,190,255', poussiere: ['120,200,255', '255,214,90'], sombre: '#0a1030', boss: 'ecrangoule', petits: ['ampoule', 'capsule', 'bille', 'journal'], grands: ['cable', 'pile', 'frigo'],
    decor: [['o_caisses',900,820],['o_pot',1010,900],['o_caisses',3900,820],['o_pot',3780,900],['o_caisses',600,1800],['o_pot',720,1850],['o_caisses',4200,1800],['o_pot',4080,1850],['p_colonne',1500,1300],['p_colonne',3300,1300],['o_pot',2400,900]] },
  { id: 'g4', nom: 'La Marée noire', fond: 'fond2', ambiance: [232,240,250], halo: '214,226,255', brume: '70,60,150', porte: '170,130,255', poussiere: ['190,140,255', '90,240,225'], sombre: '#120a26', boss: 'kraken', petits: ['bouteille', 'gobelet', 'ballon', 'crabe'], grands: ['goudron', 'fut', 'fantome'],
    decor: [['o_pot',1300,980],['o_caisses',3500,980],['p_colonne',1250,1560],['p_colonne',3550,1560],['o_pot',2380,900],['o_pot',2480,880],['o_caisses',700,1330],['o_caisses',4100,1330]] },
  { id: 'p1', nom: 'Le Jardin vorace', fond: 'fond1', ambiance: [236,252,226], halo: '236,255,176', brume: '60,150,60', porte: '170,255,90', poussiere: ['200,255,120', '255,190,220'], sombre: '#0e2a10', boss: 'devoreuse', petits: ['frite', 'mousse', 'journal', 'papier'], grands: ['fauteuil', 'araignee', 'megot'],
    decor: [['o_pot',560,560],['o_pot',640,510],['o_caisses',3830,560],['o_caisses',580,1980],['o_pot',3760,2010],['o_pot',3850,1960]] },
  { id: 'g1', nom: 'Les Abysses de plastique', fond: 'fond1', ambiance: [222,240,255], halo: '196,232,255', brume: '30,110,190', porte: '90,210,255', poussiere: ['150,230,255', '255,255,255'], sombre: '#06203a', boss: 'leviathan', petits: ['bouteille', 'bille', 'ballon', 'mousse'], grands: ['frigo', 'cable', 'goudron'],
    decor: [['o_pot',900,1000],['o_pot',980,950],['o_pot',3900,1010],['o_caisses',1500,800],['o_caisses',3330,800],['p_colonne',1450,1230],['p_colonne',3350,1230],['o_caisses',2050,1800],['o_pot',2750,1850],['o_pot',2380,700],['o_pot',3700,1480]] },
  { id: 'g3', nom: 'Le Cœur de la Fumée', fond: 'fond2', ambiance: [252,232,250], halo: '255,206,240', brume: '170,70,190', porte: '240,130,255', poussiere: ['255,150,240', '255,190,90'], sombre: '#26082e', boss: 'fumee', petits: ['frite', 'bille', 'bouteille', 'journal'], grands: ['voiture', 'vapeur', 'goudron'],
    decor: [['p_cristal',1300,980],['p_cristal',3500,980],['p_cristal',1500,1620],['p_cristal',3300,1620],['o_pot',2350,640],['o_pot',2480,660],['o_caisses',800,1250],['o_caisses',4000,1250]] },
];

// ax = point d'appui horizontal du dessin (en pixels du fichier), e = échelle propre à la planche
const POSES = {
  h_idle: { ax: 165 }, h_up: { ax: 172 }, h_hit: { ax: 135 }, h_roll: { ax: 123 },
  r1: { ax: 186 }, r2: { ax: 167 }, r3: { ax: 192 }, r4: { ax: 184 }, r5: { ax: 165 }, r6: { ax: 187 },
  a_arme: { ax: 190, e: 1.17 }, a_fin: { ax: 165, e: 1.17 }, a_tour: { ax: 85, e: 1.17 },
  d_idle: { ax: 214, e: 0.87 }, d1: { ax: 196, e: 0.87 }, d2: { ax: 150, e: 0.87 }, d3: { ax: 205, e: 0.87 }, d_up: { ax: 160, e: 0.87 }, d_hit: { ax: 182, e: 0.87 },
  // Avec l'arc : c = de face, e = de dos
  c1: { ax: 199 }, c2: { ax: 183 }, c3: { ax: 186 }, c4: { ax: 198 }, c5: { ax: 181 }, c6: { ax: 188 }, c_idle: { ax: 176 }, c_vise: { ax: 198 }, c_tir: { ax: 179 }, c_saut: { ax: 161 }, c_cri: { ax: 182 }, c_roll: { ax: 126 },
  e1: { ax: 164 }, e2: { ax: 136 }, e3: { ax: 148 }, e_idle: { ax: 166 }, e_vise: { ax: 152 }, e_tir: { ax: 164 },
  // Avec le bâton fleuri : f = de face, q = de dos
  f1: { ax: 195 }, f2: { ax: 191 }, f3: { ax: 192 }, f4: { ax: 194 }, f5: { ax: 190 }, f6: { ax: 193 }, f_idle: { ax: 182 }, f_vise: { ax: 176 }, f_tir: { ax: 197 }, f_saut: { ax: 161 }, f_cri: { ax: 183 }, f_roll: { ax: 138 },
  q1: { ax: 165 }, q2: { ax: 146 }, q3: { ax: 155 }, q_idle: { ax: 162 }, q_tir: { ax: 167 },
  // Le Hibou : hb = de face, hd = de dos
  hb_idle: { ax: 151 }, hb1: { ax: 150 }, hb2: { ax: 150 }, hb3: { ax: 149 }, hb4: { ax: 148 }, hb5: { ax: 149 }, hb6: { ax: 150 }, hb_vise: { ax: 260 }, hb_tir: { ax: 205 }, hb_vol1: { ax: 149 }, hb_vol2: { ax: 202 }, hb_cri: { ax: 250 }, hb_sol: { ax: 210 }, hd_idle: { ax: 151 }, hd1: { ax: 154 }, hd2: { ax: 151 }, hd3: { ax: 151 }, hd_tir: { ax: 203 },
  a_saut: { ax: 165, e: 1.12 }, a_sol: { ax: 125, e: 1.17 }, a_cri: { ax: 193, e: 1.1 },
};
const AUTRES_IMAGES = ['x_sphinx','x_sphinx2','x_troll','x_troll2','x_tele','x_tele2','x_kraken','x_kraken2','x_tentacule','x_plante','x_plante2','x_levia','x_levia2','x_fumee','x_fumee2','t_frite','t_bille','t_journal','t_bouteille','t_ballon','t_mousse','m_frigo','m_cable','m_voiture','m_goudron','m_fauteuil','m_vapeur',
  'o_soin','m_pile','m_caps','m_capb','m_ghost','b_idle','b_up','b_slam','p_chene','p_cristal','p_tronc','p_colonne','n_renard','n_herisson','n_lapin','n_grenouille','titre_chat',
  'm_fut','m_araignee','m_ferraille','m_megot','m_serpent','g_idle','g_up','g_souffle','o_pot','o_caisses','t_can1','t_can2','t_pap1','t_pap2','t_gobelet','t_ampoule','t_crabe','t_pneu',
  'i_maillet0','i_maillet1','i_maillet2','i_maillet3','i_casque1','i_gants','i_bottes','i_armure0','i_armure1','i_amulette0','i_amulette1','w_ronde','w_souche','w_racines','w_foudre','w_glace','w_feu','w_feuilles','w_chene',
  'm_neon','m_golem','m_mimic','o_coffre','s_idle','s_souffle','w_soleil','w_foret','w_orage','w_automne','p_automne','i_arc','i_maillet','p_fleche','p_pluie','p_ronces','i_baton','p_rosee','p_fleur','p_totem','p_lotus','i_hache','i_bouclier','i_sang','i_poison','i_fleche_feu','i_fleche_or','o_epee','o_marteau','o_haches','o_sabre','o_poignard','o_shuriken','o_boomerang','o_cristal','o_dragon','o_rune','i_eau','i_anneau','hb_plume','i_plumes'];
const DECORS_PEINTS = ['p1','g1','g2','g3','g4','fond1','fond2']; // grandes images, sans version blanche

const HEROS = {
  vie: 1200, vitesse: 500, attaque: 130, critique: 0.15, echelle: 0.46,
  roulade: { vitesse: 1250, duree: 0.27, recharge: 0.38 },
  seve: 20, // recharge de l'ultime (U), en secondes : prêt dès le début, il dépend de la classe (demandé par Maxime le 24/12/2026)
  fusion: 25, // recharge de l'attaque de chaque fusion, en secondes ; chacune a son bouton
};
const SORTS = {

  chene: { nom: 'Chute du chêne', puissance: 9, rayon: 470, etourdit: 2.5 },
};

// ================= Classes de départ =================
// Familles des armes automatiques. La classe donne un bonus de dégâts (BONUS_FAMILLE) aux armes de sa famille. Il reste modéré : une carte
// d'une autre famille doit rester un bon choix (un niveau d'arme, lui, vaut ×1,5).
const FAMILLES = { contact: 'Armes lourdes', distance: 'Armes légères', magie: 'Magie' }, BONUS_FAMILLE = 1.25;
// La classe choisie avant la partie donne l'arme de départ et la famille d'armes renforcée. vie, resiste, allure = multiplient les valeurs du chat.
const DEPARTS = {
  maillet: { nom: 'Viking', arme: 'hache', famille: 'contact', img: 'i_hache', style: 'Tank', texte: 'Ta hache balaie tout, mais de près. Beaucoup de vie, 10 % de résistance, 3 % d\'esquive.', esquive: 0.03, voies: ['defense', 'lames'], vie: 1.15, resiste: 0.9, allure: 1,
    ultime: { nom: 'Colère du Viking', texte: 'Tu sautes et tu t\'écrases : trois ondes de choc repoussent et étourdissent.', img: 'i_hache' },
    dessins: { chene: ['i_hache', 1.5], roulade: ['h_roll', 1.7] } },
  arc: { nom: 'Ninja', arme: 'arc', famille: 'distance', img: 'i_arc', style: 'Chasseur', texte: 'Tes flèches partent vite et loin. Rapide, 15 % d\'esquive, mais fragile.', esquive: 0.15, voies: ['vitesse', 'tir'], vie: 0.95, resiste: 1, allure: 1.1,
    ultime: { nom: 'Danse de l\'ombre', texte: 'Ton ombre tranche une douzaine d\'ennemis en un éclair.', img: 'c_saut' },
    dessins: { chene: ['c_saut', 1.7], roulade: ['c_roll', 1.6] } },
  baton: { nom: 'Mage', arme: 'baguette', famille: 'magie', img: 'i_baton', style: 'Magicien', texte: 'Tes orbes suivent les monstres et éclatent sur le groupe. Fragile, 8 % d\'esquive.', esquive: 0.08, voies: ['feu', 'froid', 'foudre'], vie: 0.9, resiste: 1, allure: 1,
    ultime: { nom: 'Aurore', texte: 'Trois grands rayons de lumière tournent autour de toi.', img: 'p_lotus' },
    dessins: { chene: ['p_lotus', 1.6], roulade: ['f_roll', 1.6] } },
  // vol = remplace la roulade (HEROS.roulade) : il passe au-dessus des monstres, plus loin mais moins souvent ; haut = hauteur en pixels
  hibou: { nom: 'Hibou', arme: 'plumes', famille: 'distance', img: 'hb_idle', style: 'Voltigeur', texte: 'Ses plumes partent en éventail : plus il est près, plus il fait mal. Il s\'envole au-dessus de la horde. Très peu de vie.', esquive: 0.08, voies: ['tir', 'nature'], vie: 0.85, resiste: 1, allure: 1.08,
    vol: { vitesse: 1080, duree: 0.5, recharge: 0.7, haut: 120 },
    ultime: { nom: 'Tempête de plumes', texte: 'Des centaines de plumes tournent autour de toi et tranchent la horde.', img: 'hb_cri' },
    dessins: { chene: ['hb_cri', 1.5], roulade: ['hb_vol1', 1.8] } },
};
// Totem fleuri : planté là où tu es ; il étourdit autour de lui, tire des orbes tout seul et soigne le chat resté dans son cercle (soin = part de la vie à chaque tir). max = totems en même temps
const TOTEM = { rayon: 330, etourdit: 2, choc: 1.6, duree: 8, pas: 0.7, tirs: 2, portee: 760, puissance: 0.8, eclat: 105, soin: 0.01, max: 2 };
// Bond de ronces : recule d'un saut en tirant un éventail qui étourdit (il coupe donc les pouvoirs de Cartox et de Néonterne), et laisse au départ un piège qui retient (sauf les gardiens) et blesse toutes les 0,5 s
const POUVOIRS = { // donnés par l'arbre de compétences, ils partent tout seuls. delai en secondes
  seisme: { delai: 7, puissance: 3, rayon: 340, etourdit: 1.2 }, volee: { delai: 3.2, puissance: 1.1, n: 5, ouv: 0.15, perce: 4 }, pluie: { delai: 10, puissance: 0.7, rayon: 330 },
  totem: { delai: 11 }, orbes: { delai: 2.4, puissance: 1.1, n: 2, eclat: 125 }, bouclier: { delai: 16 }, ronces: { rayon: 200, duree: 3, puissance: 0.5 }, belier: { puissance: 1.6 },
};
const LOIN = 420; // à partir de cette distance, les compétences « de loin » s'appliquent
// Pluie de flèches : suit lentement le groupe le plus proche ; puissance = à chaque salve, une salve tous les « pas »
const PLUIE = { rayon: 430, duree: 2.6, pas: 0.16, puissance: 1.0, suivi: 190 };

// h = hauteur à l'écran ; r = rayon du corps ; zone = rayon de l'attaque ; arme = durée d'annonce (zone rouge)
// La vie et les dégâts des monstres sont multipliés par 10, puis par VAGUES.vie à chaque vague.
// petit = monstre de horde : il meurt en un ou deux coups, et seuls quelques petits attaquent en même temps (VAGUES.assauts).
const MONSTRES = {
  canette: { img: ['t_can1', 't_can2'], h: 96, r: 27, vie: 13, vitesse: 215, degats: 5, zone: 88, portee: 88, arme: 0.55, repos: 1.1, poids: 1.5, or: 1, petit: true },
  papier: { img: ['t_pap1', 't_pap2'], h: 88, r: 29, vie: 10, vitesse: 240, degats: 4, zone: 82, portee: 84, arme: 0.5, repos: 1.1, poids: 1.8, or: 1, petit: true },
  gobelet: { img: ['t_gobelet'], h: 100, r: 27, vie: 16, vitesse: 200, degats: 6, zone: 92, portee: 110, arme: 0.6, repos: 1.2, poids: 1.3, or: 1, petit: true },
  ampoule: { img: ['t_ampoule'], h: 104, r: 28, vie: 12, vitesse: 235, degats: 6, zone: 96, portee: 95, arme: 0.6, repos: 1.2, poids: 1.5, or: 1, petit: true, eclair: true },
  crabe: { img: ['t_crabe'], h: 88, r: 36, vie: 24, vitesse: 175, degats: 7, zone: 100, portee: 105, arme: 0.62, repos: 1.2, poids: 0.9, or: 2, petit: true },
  pneu: { img: ['t_pneu'], h: 104, r: 32, vie: 20, vitesse: 190, degats: 7, portee: 300, arme: 0.6, repos: 1.4, poids: 1, or: 2, petit: true, fonce: 330 },
  capsule: { img: ['m_caps', 'm_capb'], petit: true, h: 78, r: 27, vie: 9, vitesse: 290, degats: 5, zone: 78, portee: 90, arme: 0.40, repos: 0.79, vole: 46, poids: 1.4, or: 1 },
  pile: { img: ['m_pile'], h: 142, r: 42, vie: 72, vitesse: 169, degats: 9, zone: 135, portee: 115, arme: 0.62, repos: 1.01, poids: 1, or: 2, animal: true, eclair: true },
  fantome: { img: ['m_ghost'], h: 178, r: 44, vie: 85, vitesse: 182, degats: 8, portee: 520, arme: 0.66, repos: 1.44, poids: 1, or: 3, animal: true, tireur: true, vole: 22 },
  fut: { img: ['m_fut'], h: 165, r: 48, vie: 115, vitesse: 142, degats: 11, zone: 150, portee: 125, arme: 0.66, repos: 1.08, poids: 0.7, or: 3, animal: true, explose: true },
  araignee: { img: ['m_araignee'], h: 118, r: 46, vie: 66, vitesse: 230, degats: 9, zone: 120, portee: 300, arme: 0.53, repos: 1.15, poids: 0.9, or: 2, animal: true, saute: true },
  megot: { img: ['m_megot'], h: 160, r: 38, vie: 80, vitesse: 176, degats: 10, portee: 540, arme: 0.62, repos: 1.37, poids: 1, or: 3, animal: true, tireur: true, feu: true },
  serpent: { img: ['m_serpent'], h: 175, r: 46, vie: 150, vitesse: 182, degats: 14, portee: 380, arme: 0.66, repos: 1.15, poids: 0.6, or: 4, animal: true, fonce: 430 },
  // Arrivés avec les 50 manches
  frite: { img: ['t_frite'], h: 100, r: 30, vie: 22, vitesse: 185, degats: 6, zone: 96, portee: 100, arme: 0.6, repos: 1.2, poids: 1.1, or: 1, petit: true },
  bille: { img: ['t_bille'], h: 92, r: 30, vie: 15, vitesse: 230, degats: 7, portee: 380, arme: 0.55, repos: 1.3, poids: 1.5, or: 1, petit: true, fonce: 420 },
  journal: { img: ['t_journal'], h: 92, r: 28, vie: 10, vitesse: 285, degats: 5, zone: 82, portee: 120, arme: 0.45, repos: 0.9, vole: 62, poids: 1.7, or: 1, petit: true },
  bouteille: { img: ['t_bouteille'], h: 112, r: 26, vie: 14, vitesse: 205, degats: 5, portee: 430, arme: 0.6, repos: 1.8, poids: 1.4, or: 1, petit: true, tireur: true, salve: 1 },
  ballon: { img: ['t_ballon'], h: 128, r: 28, vie: 9, vitesse: 175, degats: 5, zone: 90, portee: 95, arme: 0.6, repos: 1.2, vole: 40, poids: 2, or: 1, petit: true, eclatement: 7 },
  mousse: { img: ['t_mousse'], h: 84, r: 28, vie: 11, vitesse: 270, degats: 4, zone: 78, portee: 84, arme: 0.45, repos: 0.9, poids: 2, or: 1, petit: true },
  goutte: { img: ['m_goudron'], h: 82, r: 30, vie: 22, vitesse: 200, degats: 6, zone: 88, portee: 90, arme: 0.55, repos: 1.1, poids: 1, or: 1, petit: true },
  frigo: { img: ['m_frigo'], h: 200, r: 50, vie: 150, vitesse: 140, degats: 10, zone: 200, portee: 170, arme: 0.75, repos: 1.4, poids: 0.5, or: 4, animal: true, froid: 1.8 },
  cable: { img: ['m_cable'], h: 170, r: 44, vie: 100, vitesse: 165, degats: 11, portee: 560, arme: 0.75, repos: 1.7, poids: 0.9, or: 3, animal: true, ligne: 760 },
  voiture: { img: ['m_voiture'], h: 172, r: 62, vie: 165, vitesse: 190, degats: 13, portee: 620, arme: 1.2, repos: 1.6, poids: 0.4, or: 4, animal: true, fonce: 720, large: 130 },
  goudron: { img: ['m_goudron'], h: 160, r: 54, vie: 130, vitesse: 130, degats: 10, zone: 160, portee: 150, arme: 0.8, repos: 1.6, poids: 0.5, or: 3, animal: true, toxique: true, division: 'goutte' },
  fauteuil: { img: ['m_fauteuil'], h: 176, r: 52, vie: 135, vitesse: 190, degats: 13, zone: 190, portee: 420, arme: 0.65, repos: 1.4, poids: 0.7, or: 3, animal: true, saute: true },
  vapeur: { img: ['m_vapeur'], h: 188, r: 46, vie: 110, vitesse: 155, degats: 10, portee: 300, arme: 0.75, repos: 1.5, poids: 0.8, or: 3, animal: true, jet: 420 },
  // Trois monstres à rôle : ils aident la horde au lieu de taper fort (voir SOUTIENS)
  neonterne: { img: ['m_neon'], h: 205, r: 40, vie: 60, vitesse: 0, degats: 0, portee: 0, arme: 1, repos: 1, poids: 0, or: 4, animal: true, soin: { part: 0.05, rayon: 380 }, nom: 'Néonterne', conseil: 'Il soigne les petits monstres : casse-le en premier' },
  cartox: { img: ['m_golem'], h: 185, r: 50, vie: 80, vitesse: 150, degats: 6, zone: 145, portee: 125, arme: 0.7, repos: 1.2, poids: 0.4, or: 4, animal: true, garde: { reduit: 0.5, rayon: 340 }, nom: 'Cartox', conseil: 'Il protège la horde : roule dedans pour casser sa protection' },
  coffre: { img: ['m_mimic'], h: 128, r: 52, vie: 60, vitesse: 0, degats: 0, portee: 0, arme: 1, repos: 1, poids: 0, or: 8, piege: { reveil: 340, crache: 'capsule', n: 3, delai: 6, max: 6 }, nom: 'Coffre-Rebut', conseil: 'Un faux coffre ! Casse-le avant la deuxième salve' },
  ferraille: { img: ['m_ferraille'], h: 330, r: 92, vie: 700, vitesse: 100, degats: 21, zone: 270, portee: 210, arme: 0.84, repos: 1.01, poids: 0.05, or: 18, animal: true, elite: true, nom: 'Golem de ferraille' },
  boss: { img: ['b_idle'], h: 400, r: 105, vie: 1900, vitesse: 94, degats: 14, zone: 270, portee: 230, arme: 0.84, repos: 0.83, poids: 0, or: 40, boss: true, nom: 'Totem de papier' },
  dragon: { img: ['g_idle'], h: 470, r: 135, vie: 2500, vitesse: 108, degats: 16, zone: 300, portee: 300, arme: 0.84, repos: 0.72, poids: 0, or: 60, boss: true, nom: 'Dragon de la casse' },
  // Les gardiens des manches 20 à 50 : leurs attaques sont dans boss.js. pose = dessin quand il attaque
  sphinx: { img: ['x_sphinx'], pose: 'x_sphinx2', h: 430, r: 125, vie: 2900, vitesse: 96, degats: 15, portee: 300, arme: 1, repos: 0.9, poids: 0, or: 60, boss: true, nom: 'Sphinx des dunes' },
  bigfoot: { img: ['x_troll'], pose: 'x_troll2', h: 440, r: 120, vie: 3200, vitesse: 120, degats: 16, portee: 300, arme: 0.95, repos: 0.8, poids: 0, or: 60, boss: true, nom: 'Bigfoot' },
  ecrangoule: { img: ['x_tele'], pose: 'x_tele2', h: 470, r: 105, vie: 3000, vitesse: 90, degats: 15, portee: 300, arme: 0.7, repos: 1, poids: 0, or: 60, boss: true, nom: 'Écrangoule' },
  kraken: { img: ['x_kraken'], pose: 'x_kraken2', h: 390, r: 130, vie: 3300, vitesse: 85, degats: 15, portee: 300, arme: 0.8, repos: 1, poids: 0, or: 60, boss: true, nom: 'Kraken de mazout' },
  devoreuse: { img: ['x_plante'], pose: 'x_plante2', h: 500, r: 115, vie: 3400, vitesse: 70, degats: 16, portee: 300, arme: 1, repos: 0.9, poids: 0, or: 60, boss: true, nom: 'Grande Dévoreuse' },
  leviathan: { img: ['x_levia'], pose: 'x_levia2', h: 450, r: 130, vie: 3400, vitesse: 110, degats: 16, portee: 300, arme: 0.75, repos: 1, poids: 0, or: 60, boss: true, nom: 'Léviathan de plastique' },
  fumee: { img: ['x_fumee'], pose: 'x_fumee2', h: 560, r: 130, vie: 4200, vitesse: 95, degats: 17, portee: 300, arme: 0.85, repos: 0.9, poids: 0, or: 80, boss: true, nom: 'La Grande Fumée' },
  sylphe: { img: ['s_idle'], h: 450, r: 105, vie: 2800, vitesse: 130, degats: 15, zone: 300, portee: 300, arme: 0.95, repos: 0.8, poids: 0, or: 50, boss: true, vole: 26, nom: 'Génie des tempêtes',
    aspire: { duree: 2.1, force: 330, rayon: 1100, coeur: 215, degats: 18, essouffle: 2 }, trombe: { degats: 10, tours: 0.62, r: 58 } },
};
// Un seul monstre de chaque rôle à la fois, jamais pendant un gardien ; chance = à chaque groupe qui surgit.
const SOUTIENS = { manche: 6, chance: 0.35, roles: ['neonterne', 'cartox', 'coffre'] };
// Jauge de chaîne : plus on enchaîne sans s'arrêter, plus le chat frappe fort et court vite
const CHAINE = { paliers: [100, 500, 2000], degats: 0.2, perte: 0.1 }; // coups à donner pour chaque palier, +20 % de dégâts par palier ; un coup reçu d'au moins 10 % de la vie en fait perdre un
// ================= Vagues sans fin =================
// vie et degats : multipliés à CHAQUE vague . Avec les Failles sans fin, c'est ce qui rend la défaite certaine un jour ou l'autre.
// pause : secondes entre deux manches, le temps de l'annonce.
// Début lent (peu d'ennemis, faibles), puis tout monte très vite : quantite + plus × manche + plusVite × manche² ennemis, vivants + vivantsPlus × manche à la fois (au plus maxVivants), et des meutes de plus en plus rapprochées.
// Aucun combat sans fin (23/12) : passé debut secondes face au chat, un gros monstre ou un gardien s'épuise et prend hausse fois plus de dégâts à chaque seconde de plus.
const EPUISE = { debut: 20, hausse: 1.08 };
const VAGUES = { pause: 2.2, departVie: 0.8, vie: 1.8, departDegats: 0.8, degats: 1.2, tournant: 20, vieApres: 1.4, degatsApres: 1.09, quantite: 14, plus: 10, plusVite: 1, plafond: 450, vivants: 8, vivantsPlus: 7, maxVivants: 85, gardien: 5, vieGardien: [0.3, 0.6], elite: 8, assauts: 8 };
// Jusqu'à VAGUES.tournant la montée est brutale ; ensuite les armes sont au maximum, alors elle continue moins vite (vieApres, degatsApres). plafond = ennemis par manche au plus.
const croissance = (k, v) => VAGUES[k] ** (Math.min(v, VAGUES.tournant) - 1) * VAGUES[k + 'Apres'] ** Math.max(0, v - VAGUES.tournant);
// Les gardiens déjà vaincus qui reviennent sans prévenir. manche = la première possible, chance = par manche, deux = manche où il peut en venir deux de suite. vie, degats, taille = parts d'un vrai gardien.
const RETOURS = { manche: 20, chance: v => Math.min(0.85, 0.5 + 0.012 * (v - 20)), deux: 35, vie: 0.5, degats: 0.8, taille: 0.85 };
// ================= Argent =================
// Chaque Gland ramassé vaut 1 en poche, le temps de la partie. À chaque niveau le premier changement de cartes est gratuit ; les suivants se paient,
// et chaque changement payé rend le prochain plus cher, jusqu'à la fin de la partie : prix × hausse ^ (déjà payés).
const CHANGER = { prix: 50, hausse: 1.35 };
// ================= Failles =================
// Une partie = 50 manches (les 10 cartes). La terminer ouvre la Faille suivante, où l'on repart de la manche 1 avec son arbre, face à des ennemis plus forts.
// vie et degats : multipliés à chaque niveau de Faille ; points : part de points en plus par niveau de Faille ; prime : points offerts quand on termine.
// Le reste teinte les cartes : lumière lilas claire, brume et tourbillon violets.
const FAILLE = { manches: 50, vie: 8, degats: 1.5, points: 1, prime: 10,
  teinte: { ambiance: [238, 226, 255], halo: '244,214,255', brume: '150,90,230', porte: '205,130,255', poussiere: ['225,160,255', '255,205,250'] } };
// Fruits de vie posés au sol : part de vie rendue, secondes entre deux apparitions (deux fois moins sous 40 % de vie), nombre maximum qui attend, chance qu'un monstre en laisse un.
// Ils ne se ramassent que si le chat est blessé, et n'attirent que de près : il faut aller les chercher.
const SOINS = { part: 0.15, delai: 22, max: 3, petit: 0.012, grand: 0.08, attire: 130 };
// Ce qui se casse sur les cartes : toutes les armes le brisent. xp = part du niveau en cours qu'il contient, glands = en combien de Glands.
// vie = part de vie du fruit, chance = chance d'en trouver un, avec = chance que le fruit vienne en plus de l'expérience au lieu de la remplacer.
// Le coffre a exactement le dessin du Coffre-Rebut : on ne sait lequel est vrai qu'en s'approchant.
const CASSABLES = {
  o_pot: { h: 88, r: 28, xp: 0.02, glands: 3, vie: 0.04, chance: 0.35, avec: 0.4, eclats: ['#b5562c', '#8a3c1c'] },
  o_caisses: { h: 135, r: 50, xp: 0.035, glands: 5, vie: 0.05, chance: 0.35, avec: 0.4, eclats: ['#8a5a2b', '#5a3515'] },
  o_coffre: { h: 128, r: 52, xp: 0.18, glands: 14, vie: 0.15, chance: 1, avec: 1, tresor: true, eclats: ['#8a5a2b', '#ffc531'] },
};
// Posés une seule fois par carte (5 manches), en plus de ceux du décor : ce qui est cassé ne revient qu'à la carte suivante (demandé le 23/12/2026).
// nombre = vases et caisses, caisse = part de caisses, coffres = coffres sûrs, coffre = chance d'un de plus, ecart = distance entre deux objets
const SEMIS = { nombre: 20, caisse: 0.35, coffres: 1, coffre: 0.5, ecart: 230 };
// Niveaux : expérience demandée, puis ce que chaque niveau apporte tout seul
const NIVEAUX = { besoin: n => Math.round(12 + 15 * n + 2 * n * n), attaque: 1.18, vie: 1.08, maitrise: 1.12 }; // maitrise : en plus, pour l'ultime et les pouvoirs de l'arbre, qui n'ont pas de niveau à eux

// ================= Armes automatiques =================
// p = puissance (1 = une attaque de base) ; chaque niveau multiplie les dégâts de l'arme par ARME_NIVEAU.
const ARME_NIVEAU = 1.5, ARME_MAX = 8;
const ARMES = {
  souche: { famille: 'distance', nom: 'Souches roulantes', img: 'w_souche', texte: 'Des souches foncent sur les ennemis et traversent la horde.', plus: 'Dégâts +50 %, une souche de plus tous les 2 niveaux.', p: 1.5, delai: 2.3, n: l => Math.ceil(l / 2) + talent('projectile') },
  racines: { famille: 'contact', nom: 'Racines agrippantes', img: 'w_racines', texte: 'Des racines jaillissent autour de toi et retiennent les ennemis.', plus: 'Dégâts +50 %, zone plus large.', p: 2.4, delai: 4.4, rayon: l => 270 + 22 * l },
  foudre: { famille: 'magie', nom: 'Foudre verte', img: 'w_foudre', texte: 'La foudre tombe au hasard sur les ennemis.', plus: 'Dégâts +50 %, un éclair de plus.', p: 1.5, delai: 1.7, n: l => 2 + l + talent('eclair') },
  glace: { famille: 'magie', nom: 'Couronne de givre', img: 'w_glace', texte: 'Des pics de glace jaillissent et ralentissent les ennemis.', plus: 'Dégâts +50 %, zone plus large.', p: 2.8, delai: 3.8, rayon: l => 230 + 20 * l },
  feuilles: { famille: 'distance', nom: 'Feuilles tranchantes', img: 'w_feuilles', texte: 'Des lames de feuilles partent en spirale et traversent tout.', plus: 'Dégâts +50 %, plus de lames.', p: 1.2, delai: 0.75, n: l => 2 + Math.floor(l / 2) + talent('projectile') },
  chene: { famille: 'contact', nom: 'Pluie de chênes', img: 'w_chene', texte: 'Un chêne tombe sur le groupe le plus serré.', plus: 'Dégâts +50 %, il tombe plus souvent.', p: 3.6, delai: 7.5 },
};
// Fusions : deux armes au niveau FUSION.niveau peuvent toujours fusionner, quelles qu'elles soient (orbites.js). Les trois ci-dessous sont dessinées à la main, les autres se composent toutes seules. L'arme obtenue remplace les deux,
// garde les dégâts de chacune et les multiplie par FUSION.bonus. Son niveau de départ est la moyenne des deux, puis elle monte comme une arme.
const FUSION = { niveau: 5, bonus: 1.5, max: 50, apres: 1.15, nombre: 9 }; // nombre = fusions en même temps au plus, une par bouton ; max = niveau le plus haut d'une fusion (après ARME_MAX ses dégâts montent de « apres » par niveau, son dessin s'arrête à ARME_MAX)
Object.assign(ARMES, {
  // L'arme de départ de chaque classe, la seule au début ; les autres classes ne la trouvent jamais. delai = temps entre deux attaques, en secondes
  hache: { famille: 'contact', classe: 'maillet', nom: 'Hache', img: 'i_hache', texte: 'Balaie tout devant toi.', plus: 'Dégâts +50 %, elle frappe plus large.', p: 2.8, delai: 0.9, rayon: l => 235 + 16 * l, angle: 220 },
  arc: { famille: 'distance', classe: 'arc', nom: 'Arc', img: 'i_arc', texte: 'Tire sur le monstre le plus proche.', plus: 'Dégâts +50 %, une flèche de plus tous les 2 niveaux.', p: 1.1, delai: 0.62, n: l => 1 + Math.floor(l / 2) + talent('projectile'), ouv: 0.13, perce: 3 },
  baguette: { famille: 'magie', classe: 'baton', nom: 'Baguette', img: 'i_baton', texte: 'Lance un orbe qui suit sa cible et éclate.', plus: 'Dégâts +50 %, un orbe de plus tous les 2 niveaux.', p: 2, delai: 0.85, n: l => 1 + Math.floor(l / 2), eclat: 130 },
  plumes: { famille: 'distance', classe: 'hibou', nom: 'Plumes tranchantes', img: 'i_plumes', texte: 'Lance un éventail de plumes, terrible de près.', plus: 'Dégâts +50 %, une plume de plus tous les 2 niveaux.', p: 1.1, delai: 0.68, n: l => 3 + Math.floor(l / 2) + talent('projectile'), ouv: 0.15, perce: 3 },
  foret: { nom: 'Forêt en marche', img: 'w_foret', de: ['souche', 'racines'], texte: 'Des racines jaillissent sur tout le trajet des souches et retiennent les ennemis.', plus: 'Dégâts +50 %, plus de souches.', delai: 2.3 },
  orage: { nom: 'Orage de grêle', img: 'w_orage', de: ['foudre', 'glace'], texte: 'Chaque éclair gèle sa cible et rebondit sur 3 ennemis voisins.', plus: 'Dégâts +50 %, un éclair de plus.', delai: 1.7 },
  automne: { nom: 'Grand automne', img: 'w_automne', de: ['feuilles', 'chene'], texte: 'Chaque chêne qui tombe éclate en 12 lames de feuilles.', plus: 'Dégâts +50 %, les chênes tombent plus souvent.', delai: 7.5 },
});
// Bonus simples, proposés de temps en temps à la place d'une arme (un au plus par choix)
// styles = ses voies (voir VOIES) ; tous les objets sont ouverts aux trois personnages
const BONUS = {
  force: { nom: 'Force du chêne', img: 'i_gants', styles: [], texte: 'Tous les dégâts +25 %.', v: 1.25 },
  gros: { nom: 'Coup de géant', img: 'i_fleche_or', styles: [], texte: 'Ton arme de départ : attaques 20 % plus grosses, dégâts +15 %.', v: 1.2, max: 5 },
  cadence: { nom: 'Vent vif', img: 'i_casque1', styles: ['vitesse'], texte: 'Toutes tes armes attaquent 12 % plus vite.', v: 1.12, max: 7 },
  critique: { nom: "Larme d'étoile", img: 'i_amulette1', styles: ['chance', 'lames'], texte: 'Chance de coup critique +7 %.', plus: 0.07, max: 7 },
  vitesse: { nom: 'Pas du lièvre', img: 'i_bottes', styles: ['vitesse'], texte: 'Tu cours 8 % plus vite.', v: 1.08, max: 5 },
  esquive: { nom: "Pas de l'ombre", img: 'c_roll', styles: ['vitesse'], texte: 'Esquive automatique +5 %.', plus: 0.05, max: 6 },
  sagesse: { nom: 'Cercle des anciens', img: 'o_portail', styles: ['chance'], texte: 'Tu gagnes 12 % d\'XP en plus.', v: 1.12, max: 5 },
  aimant: { nom: 'Gland aimanté', img: 'i_amulette0', styles: ['chance'], texte: 'Les Glands viennent de plus loin (+50 %).', v: 1.5, max: 4 },
  zone: { nom: 'Grandes ramures', img: 'i_maillet2', styles: ['nature'], texte: 'Zones et rondes 10 % plus larges.', v: 1.1, max: 6 },
  vie: { nom: 'Écorce épaisse', img: 'i_armure1', styles: ['defense'], texte: 'Vie maximale +20 %, et tu es soigné.', v: 1.2 },
  cuir: { nom: 'Vieux cuir', img: 'i_armure0', styles: ['defense'], texte: 'Résistance : tu subis 8 % de dégâts en moins.', v: 0.92, max: 5 },
  epines: { nom: 'Peau de ronces', img: 'p_ronces', styles: ['defense', 'nature'], texte: 'Quand un monstre te blesse, des ronces frappent tout autour de toi.', plus: 2, max: 5 },
  seve: { nom: 'Sève qui soigne', img: 'w_racines', styles: ['defense', 'nature'], texte: 'Tu récupères 0,4 % de ta vie par seconde.', plus: 0.004, max: 5 },
  // Effets posés par toutes les armes, à pleine force par celle de départ
  sang: { nom: 'Pointes barbelées', img: 'i_sang', styles: ['lames'], texte: 'Toutes tes armes font saigner pendant 4 secondes, cumulable.', plus: 1, max: 5 },
  poison: { nom: 'Poison vert', img: 'i_poison', styles: ['nature'], texte: 'Toutes tes armes empoisonnent : la cible perd sa vie et frappe 25 % moins fort.', plus: 1, max: 5 },
  orbefeu: { nom: 'Armes de feu', img: 'i_fleche_feu', styles: ['feu'], texte: 'Toutes tes armes brûlent, et le feu saute sur les voisins.', plus: 1, max: 5 },
  orbeglace: { nom: 'Armes de glace', img: 'w_glace', styles: ['froid'], texte: 'Toutes tes armes gèlent : monstres ralentis, qui subissent 8 % de dégâts en plus.', plus: 1, max: 5 },
  orbefoudre: { nom: 'Armes électriques', img: 'w_foudre', styles: ['foudre'], texte: 'Tes armes lancent un éclair qui saute sur 2 voisins, puis 1 de plus par niveau.', plus: 1, max: 5 },
  // Cartes fortes : une par voie, seulement après VOIES.seuil choix dans cette voie
  fLames: { fort: 'lames', nom: 'Danse des lames', img: 'o_haches', texte: 'Tes armes de la voie Lames font 40 % de dégâts en plus.' },
  fTir: { fort: 'tir', nom: 'Œil du faucon', img: 'i_fleche_or', texte: 'Tes armes de la voie Tir font 40 % de dégâts en plus.' },
  fFeu: { fort: 'feu', nom: 'Cœur de braise', img: 'o_braise', texte: 'Tes armes de la voie Feu font 40 % de dégâts en plus, et tes brûlures aussi.' },
  fFroid: { fort: 'froid', nom: 'Hiver sans fin', img: 'o_givre', texte: 'Tes armes de la voie Glace et eau font 40 % de dégâts en plus.' },
  fFoudre: { fort: 'foudre', nom: 'Colère du ciel', img: 'w_orage', texte: 'Tes armes de la voie Foudre font 40 % de dégâts en plus, et tes éclairs aussi.' },
  fNature: { fort: 'nature', nom: 'Vieille forêt', img: 'w_foret', texte: 'Tes armes de la voie Nature font 40 % de dégâts en plus.' },
  fDefense: { fort: 'defense', nom: 'Montagne vivante', img: 'i_casque0', texte: 'Vie maximale +25 %, et tu subis 15 % de dégâts en moins.' },
  fVitesse: { fort: 'vitesse', nom: 'Ombre insaisissable', img: 'c_saut', texte: 'Esquive +10 %, et chaque esquive frappe tout autour de toi.' },
  fChance: { fort: 'chance', nom: "Coffre d'abondance", img: 'o_ouvert', texte: 'XP +25 %, et les fruits soignent deux fois plus.' },
};
for (const k in BONUS) if (BONUS[k].fort) Object.assign(BONUS[k], { styles: [BONUS[k].fort], max: 1 });
const CARTE_FORTE = Object.fromEntries(Object.keys(BONUS).filter(k => BONUS[k].fort).map(k => [BONUS[k].fort, k])); // voie → sa carte forte
const FORTES = { degats: 1.4, vie: 1.25, resiste: 0.85, esquive: 0.1, riposte: 3, xp: 1.25, fruits: 2 };
const ESQUIVE = { max: 0.5, repit: 0.35 }; // chance d'esquive la plus haute possible ; secondes où on reste intouchable après une esquive

// ================= Voies =================
// Chaque carte appartient à une ou deux voies. En prendre une rend sa voie plus probable aux niveaux suivants ; rien n'est jamais fermé.
const STYLES = { lames: 'Lames', tir: 'Tir', feu: 'Feu', froid: 'Glace et eau', foudre: 'Foudre', nature: 'Nature', defense: 'Défense', vitesse: 'Vitesse', chance: 'Chance' };
const VOIES = { autres: 1, pas: 0.45, max: 8, seuil: 5, forte: 9, force: 1.4, famille: 1.5, suite: 2.2 }; // autres = cartes hors de tes voies à chaque tirage, sur 4 ; pas = poids gagné par choix, compté jusqu'à max ; seuil = choix à faire dans une voie avant sa carte forte ; forte = poids de celle-ci ; famille = arme de la famille de la classe ; suite = carte déjà prise
const STYLES_ARMES = { hache: ['lames'], epee: ['lames'], haches: ['lames'], poignard: ['lames'], sabre: ['lames', 'vitesse'], arc: ['tir'], plumes: ['tir', 'nature'], shuriken: ['tir', 'vitesse'], boomerang: ['tir'], feuilles: ['tir', 'nature'], souche: ['nature'], racines: ['nature'], chene: ['nature'], baguette: ['feu', 'foudre'], feu: ['feu'], glace: ['froid'], cristaux: ['froid'], eau: ['froid'], foudre: ['foudre', 'nature'], eclairs: ['foudre'], marteau: ['defense', 'foudre'], boucliers: ['defense'] };

const EFFETS = { autres: 0.5, pause: 0.25, sang: 0.22, feu: 0.16, poison: 0.13, glace: 0.08, foudre: 0.5 }; // part des dégâts de l'attaque, par niveau : chaque demi-seconde pour les trois premiers, par rebond pour la foudre autres = part de l'effet posée par les armes qui ne sont pas celle de départ, pause = secondes entre deux de leurs éclairs

// ================= Bilan =================
const VERSION = '2026-12-24 p'; // notée dans chaque fiche de partie, à changer quand l'équilibre change
// Noms affichés dans le bilan pour les monstres de la horde (les autres ont leur nom dans MONSTRES)
const NOMS = { canette: 'Canette', papier: 'Boule de papier', gobelet: 'Gobelet', ampoule: 'Ampoule', crabe: 'Crabe', pneu: 'Pneu', capsule: 'Capsulette', pile: 'Pile', fantome: 'Sac fantôme', fut: 'Fût toxique', araignee: 'Araignée', megot: 'Mégot', serpent: 'Serpent', frite: 'Fromage-frites', bille: 'Bille', journal: 'Oiseau de papier', bouteille: 'Bouteille', ballon: 'Ballon', mousse: 'Polystyrène', goutte: 'Goutte de goudron', frigo: 'Frigo', cable: 'Serpent de câbles', voiture: 'Voiture', goudron: 'Goudron', fauteuil: 'Fauteuil', vapeur: 'Robot à vapeur' };

// ================= Armes qui tournent =================
// n = combien d'objets, rayon en pixels, tours = vitesse (négatif = sens inverse), taille du dessin ; large = touche plus loin autour de l'objet.
// objet : vraie arme, qui se croise avec une autre dans une fusion ; les éléments (feu, givre, éclairs, eau) l'habillent. seul + avec : morceaux du nom des fusions.
const enPlus = b => talent('maillet') + (b || 0);
Object.assign(ARMES, {
  epee: { famille: 'contact', objet: true, nom: 'Épées tournantes', seul: 'Épée', avec: 'tranchante', img: 'o_epee', texte: 'Des épées tournent autour de toi. Un coup sur trois tranche deux fois.', plus: 'Dégâts +50 %, une épée de plus tous les 2 niveaux.', p: 1.3, n: l => 1 + Math.ceil(l / 2) + enPlus(), rayon: 190, tours: 4.4, taille: 128, couleur: '255,214,90', large: 14 },
  haches: { famille: 'contact', objet: true, nom: 'Haches doubles', seul: 'Hache', avec: 'fracassante', img: 'o_haches', texte: 'De grandes haches tournoient et blessent aussi les voisins.', plus: 'Dégâts +50 %, une hache de plus tous les 2 niveaux.', p: 1.25, n: l => 1 + Math.floor(l / 2) + enPlus(), rayon: 245, tours: 2.9, taille: 126, pose: 'vrille', vrille: 9, couleur: '255,150,60', large: 20 },
  marteau: { famille: 'contact', objet: true, nom: 'Marteau de tonnerre', seul: 'Marteau', avec: 'assommant', img: 'o_marteau', texte: 'Un énorme marteau assomme et envoie valser les monstres.', plus: 'Dégâts +50 %, un marteau de plus tous les 3 niveaux.', p: 2.8, n: l => 1 + Math.floor(l / 3) + enPlus(), rayon: 215, tours: 3, taille: 150, couleur: '255,190,60', large: 26 },
  boucliers: { famille: 'contact', objet: true, nom: 'Boucliers tournants', seul: 'Bouclier', avec: 'protecteur', img: 'i_bouclier', texte: 'Des boucliers tournent autour de toi. Chacun arrête un coup, puis se répare.', plus: 'Dégâts +50 %, un bouclier de plus tous les 2 niveaux, réparation plus rapide.', p: 1.6, n: l => 1 + Math.ceil(l / 2), rayon: 140, tours: 2.6, repare: l => Math.max(6, 14 - l), taille: 86, pose: 'debout', couleur: '120,255,140' },
  sabre: { famille: 'distance', objet: true, nom: 'Sabres', seul: 'Sabre', avec: 'sanglant', img: 'o_sabre', texte: 'Des sabres très rapides, tout près de toi. Ils font saigner.', plus: 'Dégâts +50 %, un sabre de plus tous les 2 niveaux.', p: 1, n: l => 1 + Math.ceil(l / 2) + enPlus(), rayon: 165, tours: 7, taille: 132, pose: 'coupe', couleur: '255,120,80', large: 12 },
  poignard: { famille: 'distance', objet: true, nom: 'Poignards', seul: 'Poignard', avec: 'perçant', img: 'o_poignard', texte: 'Des poignards frappent par à-coups, et certains partent droit devant.', plus: 'Dégâts +50 %, un poignard de plus tous les 2 niveaux.', p: 1, n: l => 3 + Math.floor(l / 2) + enPlus(), rayon: 215, tours: 3.8, taille: 98, marche: 'pointe', couleur: '215,225,255' },
  shuriken: { famille: 'distance', objet: true, nom: 'Shurikens', seul: 'Shuriken', avec: 'à ricochets', img: 'o_shuriken', texte: 'Des étoiles tournent loin et rebondissent d\'un monstre à l\'autre.', plus: 'Dégâts +50 %, un shuriken de plus tous les 2 niveaux.', p: 0.55, n: l => 2 + Math.ceil(l / 2) + enPlus(), rayon: 300, tours: -4.8, taille: 78, pose: 'vrille', vrille: 16, couleur: '150,235,255' },
  boomerang: { famille: 'distance', objet: true, nom: 'Boomerangs', seul: 'Boomerang', avec: 'qui revient', img: 'o_boomerang', texte: 'Des boomerangs partent très loin et reviennent vers toi.', plus: 'Dégâts +50 %, un boomerang de plus tous les 2 niveaux.', p: 1.15, n: l => 1 + Math.ceil(l / 2) + enPlus(), rayon: 300, tours: 2.7, taille: 72, pose: 'vrille', vrille: 14, marche: 'retour', couleur: '255,110,60', large: 14 },
  feu: { famille: 'magie', nom: 'Boules de feu', seul: 'Flammes', avec: 'de feu', img: 'w_feu', texte: 'Des boules de feu tournent en sens inverse et brûlent.', plus: 'Dégâts +50 %, une boule de plus tous les 2 niveaux.', p: 0.75, n: l => 1 + Math.ceil(l / 2) + enPlus(talent('braise')), rayon: 285, tours: -3.2, taille: 82, pose: 'vrille', vrille: 7, couleur: '255,110,30' },
  cristaux: { famille: 'magie', nom: 'Pics de givre', seul: 'Givre', avec: 'de givre', img: 'o_cristal', texte: 'Une couronne de grands pics de glace gèle tout ce qu\'elle touche.', plus: 'Dégâts +50 %, un pic de plus tous les 2 niveaux.', p: 1.4, n: l => 3 + Math.ceil(l / 2) + enPlus(), rayon: 225, tours: 2, taille: 124, pose: 'debout', couleur: '120,215,255', large: 8 },
  eclairs: { famille: 'magie', nom: 'Anneau d\'éclairs', seul: 'Anneau', avec: 'électrique', img: 'i_anneau', dessin: 'o_rune', texte: 'Des pierres tournent, reliées par des éclairs. Tout ce qui les traverse est électrocuté.', plus: 'Dégâts +50 %, une pierre de plus tous les 2 niveaux.', p: 0.5, n: l => 2 + Math.ceil(l / 2) + enPlus(), rayon: 260, tours: 1.9, taille: 88, pose: 'debout', couleur: '190,120,255' },
  eau: { famille: 'magie', nom: 'Serpent d\'eau', seul: 'Serpent', avec: 'des eaux', img: 'i_eau', dessin: 'o_dragon', texte: 'Un long serpent d\'eau nage autour de toi et repousse les monstres.', plus: 'Dégâts +50 %, un serpent de plus tous les 3 niveaux.', p: 1.15, n: l => 1 + Math.floor(l / 3) + enPlus(), rayon: 235, tours: 2.7, taille: 104, pose: 'avance', couleur: '70,205,240', large: 10 },
});
// Les autres armes, quand elles entrent dans une fusion
for (const [k, seul, avec] of [['souche', 'Souche', 'de la forêt'], ['racines', 'Racines', 'aux racines'], ['foudre', 'Foudre', 'foudroyante'], ['glace', 'Grêle', 'du blizzard'], ['feuilles', 'Feuilles', 'd\'automne'], ['chene', 'Chêne', 'du grand chêne'], ['hache', 'Hache', 'de Viking'], ['arc', 'Arc', 'du Ninja'], ['baguette', 'Baguette', 'du Mage'], ['plumes', 'Plumes', 'du Hibou']]) Object.assign(ARMES[k], { seul, avec });
ARMES.foudre.avec = 'de tonnerre';
// Ce que chaque arme ajoute aux coups d'une fusion (l'effet lui-même est dans TOUCHES, orbites.js)
const DITS = { epee: 'tranche deux fois', haches: 'blesse les voisins', marteau: 'assomme', boucliers: 'te protège', sabre: 'fait saigner', poignard: 'lance des poignards', shuriken: 'rebondit', boomerang: 'frappe à l\'aller et au retour', feu: 'brûle', cristaux: 'gèle', eclairs: 'électrocute les voisins', eau: 'repousse', racines: 'retient', foudre: 'attire la foudre', glace: 'gèle', souche: 'bouscule', feuilles: 'lance des feuilles', chene: 'fait tomber des chênes', hache: 'balaie les voisins', arc: 'ricoche', baguette: 'éclate', plumes: 'lance des plumes' };
