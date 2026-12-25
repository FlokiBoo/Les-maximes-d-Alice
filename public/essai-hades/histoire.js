// Ce que disent les personnages du camp. Chaque réplique « une fois » n'est dite qu'une seule fois, la première qui convient gagne.
// s : la sauvegarde (parties, victoires, dernier = { gagne, salle, tueur }, liberes, ameliorations). Textes courts : une ou deux bulles.
const GENS = {
  hibou: { nom: 'Le Hibou', img: 'hb_idle', h: 178, x: 985, y: 640 },
  grenouille: { nom: 'La Grenouille', img: 'f_idle', h: 158, x: 1765, y: 640 },
  chat: { nom: 'Le Chat', img: 'heros/chat_arc_h_idle', h: 176, x: 1660, y: 985 },
  ours: { nom: 'L\'Ours', img: 'heros/ours_hache_h_idle', h: 178, x: 1040, y: 990 },
};
const perdu = s => s.dernier && !s.dernier.gagne;
const UNE_FOIS = {
  hibou: [
    { id: 'h0', si: s => s.parties === 0, t: ['Te voilà enfin ! L\'Ogre a chaussé les bottes de sept lieues, et il enferme les animaux de la forêt dans des monstres.', 'Passe le grand portail et libère-les. Même si tu tombes, il te ramène toujours ici, et tu gardes tes glands.'] },
    { id: 'h_v1', si: s => s.victoires >= 1, t: ['Tu as battu l\'Ogre ! Mais regarde : ses bottes ont disparu avant de toucher le sol.', 'Quelqu\'un les a reprises. Il s\'en trouvera un autre pour les chausser. Il faudra y retourner.'] },
    { id: 'h1', si: s => s.parties >= 1, t: ['Déjà de retour ? Personne ne traverse la clairière du premier coup. J\'ai tout noté dans mon carnet.'] },
    { id: 'h_boss', si: s => s.meilleure >= 5 && !s.victoires, t: ['Tu l\'as vu de près, alors. L\'Ogre annonce chacun de ses coups : regarde le sol, pas ses dents.'] },
    { id: 'h2', si: s => s.parties >= 2, t: ['Je cherche d\'où viennent ces bottes. L\'Ogre est trop bête pour les avoir cousues lui-même.'] },
    { id: 'h_lib', si: s => s.liberes >= 60, t: ['Les animaux que tu libères s\'installent au camp. Un hérisson dort dans mon chapeau. Je n\'ai pas de chapeau.'] },
    { id: 'h3', si: s => s.parties >= 4, t: ['J\'ai trouvé une plume de corbeau près du portail. Elle sent la suie et le chou. Drôle de parfum.'] },
    { id: 'h4', si: s => s.parties >= 6 && s.vus.c3, t: ['Le Chat t\'a parlé de ses bottes ? Il était temps. Il n\'en dort plus depuis des lunes.'] },
    { id: 'h5', si: s => s.parties >= 7, t: ['La suie, le chou, une maison qui marche... Je connais une seule sorcière qui vit comme cela. Elle s\'appelle Baba Yaga.'] },
    { id: 'h_v3', si: s => s.victoires >= 3, t: ['Trois ogres, trois fois les mêmes bottes. Elle les redonne à chaque fois. Un jour, il faudra aller la voir dans sa forge.'] },
  ],
  grenouille: [
    { id: 'g0', si: s => s.parties === 0, t: ['Coâ ! Rapporte-moi des Glands d\'étoile. J\'en fais des recettes qui rendent plus fort, et pour toujours.'] },
    { id: 'g_v1', si: s => s.victoires >= 1, t: ['L\'Ogre, battu ! J\'avais parié contre toi. Je te dois une soupe.'] },
    { id: 'g1', si: s => s.glands >= 20 && !Object.keys(s.ameliorations).length, t: ['Tes poches font un joli bruit de glands. Viens, regarde ma marmite.'] },
    { id: 'g_a1', si: s => Object.keys(s.ameliorations).length >= 1, t: ['Alors, cette recette ? Ce goût de vase, c\'est normal. C\'est même le meilleur.'] },
    { id: 'g2', si: s => s.parties >= 3, t: ['On me demande souvent si je suis une princesse. Non. Et le premier qui essaie de m\'embrasser finit en têtard.'] },
    { id: 'g3', si: s => s.parties >= 5, t: ['Avant, je cuisinais pour une vieille dame très impolie. Sa maison avait des pattes de poule. Je n\'aime pas en parler.'] },
    { id: 'g4', si: s => s.parties >= 8 && s.vus.h5, t: ['Baba Yaga ? Oui, c\'était elle. Elle collectionne les objets magiques. Elle les prête, et on paye toujours trop cher.'] },
    { id: 'g_tout', si: s => Object.keys(s.ameliorations).length >= 5, t: ['Tu as presque vidé mon livre de recettes. Il ne reste que la page sur les cuisses de grenouille. Je l\'ai mangée.'] },
  ],
  ours: [
    { id: 'o0', si: () => true, t: ['Tu prends ma place dans la clairière ? Tant mieux, j\'ai du miel sur le feu. Et du feu sur le miel.'] },
    { id: 'o1', si: s => s.parties >= 3, t: ['Chez moi, on dit qu\'un ours ne tombe jamais. Il s\'assoit très fort.'] },
    { id: 'o2', si: s => s.victoires >= 1, t: ['Battre l\'Ogre, c\'est bien. Le faire pieds nus dans la rosée, c\'est mieux.'] },
    { id: 'o3', si: s => s.parties >= 6, t: ['Je viens du Nord. J\'ai suivi des traces de pas espacées de sept lieues. J\'ai mis trois ans.'] },
  ],
  chat: [
    { id: 'c0', si: s => s.parties === 0, t: ['Frappe vite, charge ton attaque forte, et esquive quand le sol devient rouge. Le reste, c\'est du style. Moi, j\'ai du style.'] },
    { id: 'c_v1', si: s => s.victoires >= 1, t: ['Tu l\'as eu ? Et les bottes ? Disparues ? Bien sûr. Non, rien. Oublie.'] },
    { id: 'c1', si: s => s.parties >= 1, t: ['Pousse-les contre les menhirs. Un monstre qui prend un rocher dans le dos réfléchit beaucoup moins.'] },
    { id: 'c_champi', si: s => s.parties >= 2, t: ['Les gros champignons rouges explosent quand on les tape. Tape, puis cours. Dans cet ordre.'] },
    { id: 'c2', si: s => s.parties >= 3, t: ['Pourquoi je marche pieds nus ? Pour le silence. C\'est tout. Pourquoi, tu as entendu quelque chose ?'] },
    { id: 'c3', si: s => s.parties >= 5, t: ['Bon. Mon grand-père, c\'était le Chat botté. Les bottes de sept lieues, il les avait prises à un ogre.', 'Et moi, je les ai perdues aux cartes. Contre une vieille dame. Elle trichait. Moi aussi, d\'ailleurs.'] },
    { id: 'c4', si: s => s.victoires >= 2, t: ['Chaque fois que tu bats l\'Ogre, je dors un peu mieux. Continue. Je te garde une place près du feu.'] },
  ],
};
// Réactions à la dernière partie, selon ce qui l'a arrêtée. Elles peuvent revenir.
const TUEURS = {
  'Korrigan': [['hibou', 'Un Korrigan ? Il se ramasse avant de bondir. Roule à ce moment-là, puis frappe-le quand il retombe.'], ['chat', 'Battu par un Korrigan. Il t\'arrive au genou. Je ne dirai rien à personne.']],
  'Lutin': [['hibou', 'Les Lutins visent de loin. Un coup bien placé au bon moment, et leur boule repart d\'où elle vient.'], ['grenouille', 'Une boule de Lutin dans la figure ? J\'ai une crème pour cela. Elle pique aussi.']],
  'Feu follet': [['hibou', 'Ne poursuis jamais un Feu follet. Laisse-le s\'allumer près des autres, et recule.'], ['chat', 'Tu sens le brûlé. Le Feu follet explose, au cas où tu n\'aurais pas remarqué.']],
  'Cheval Mallet': [['hibou', 'Le Cheval Mallet charge tout droit. Place-toi devant un menhir, et décale-toi au dernier moment.'], ['grenouille', 'Un sabot sur le front ! Tiens, un peu de vase fraîche. Non, ne la mange pas.']],
  'Armure enchantée': [['hibou', 'Le bouclier de l\'Armure pare devant elle. Le troisième coup ou l\'attaque forte brisent sa garde.'], ['chat', 'L\'Armure ? Passe derrière. Toujours derrière. C\'est presque trop facile.']],
  'Gargouille': [['hibou', 'Quand la Gargouille s\'envole, son ombre te dit où elle va tomber. Sors du rond, puis frappe-la au sol.'], ['chat', 'Aplati par une Gargouille. Au moins, tu n\'as rien vu venir. Ah si, il y avait un grand rond rouge.']],
  'Géant de Carnac': [['hibou', 'Le Géant est lent. Un coup, deux coups, une roulade. Ne sois jamais gourmand avec lui.'], ['grenouille', 'Le Géant de Carnac t\'a pris pour un caillou. Ma recette du Cœur d\'ours aide à tenir debout.']],
  'L\'Ogre de sept lieues': [['hibou', 'L\'Ogre devient furieux à la moitié de sa vie. Garde ton Ultime pour ce moment-là.'], ['chat', 'Si près des bottes... Je veux dire, si près de la victoire. Recommence.'], ['grenouille', 'L\'Ogre t\'a renvoyé ici d\'un coup de pied ? Sept lieues d\'un coup, quel voyage !']],
};
const SOUVENT = {
  hibou: [[s => s.dernier && s.dernier.gagne, 'Encore un ogre au tapis. Je vais manquer de pages.'], [perdu, 'Tu es tombé, et pourtant tu en sais plus qu\'hier. C\'est comme cela qu\'on lit une forêt.'], [perdu, 'Les salles changent à chaque voyage. Les monstres, eux, gardent leurs habitudes.'], [() => 1, 'La porte que tu choisis décide de ta prochaine force. Prends ton temps, le portail attend.'], [() => 1, 'Une roulade au tout dernier moment, et le monde entier semble ralentir. Avec le bon pouvoir, il ralentit vraiment.']],
  grenouille: [[perdu, 'Tu reviens cabossé, mais tu reviens avec des glands. C\'est l\'essentiel.'], [s => s.dernier && s.dernier.gagne, 'Une victoire, ça creuse. Ma soupe est presque buvable aujourd\'hui.'], [() => 1, 'Plus tu vas loin, plus les glands sont nombreux. Je dis cela pour toi. Et un peu pour moi.'], [() => 1, 'Les petits que tu libères jouent dans ma marmite. Elle n\'a jamais été aussi propre.']],
  ours: [[perdu, 'Une chute, c\'est une sieste un peu brusque. Repars quand tu veux.'], [() => 1, 'Le feu est bon ce soir. Assieds-toi deux minutes. Ou une. D\'accord, vas-y.'], [() => 1, 'Je garde le camp. Personne ne vole la soupe tant que je suis là. À part moi.']],
  chat: [[perdu, 'Tu tapes trop longtemps. Trois coups, une roulade, trois coups. Danse un peu !'], [s => s.dernier && s.dernier.gagne, 'Pas mal. J\'aurais fait plus vite, mais pas mal.'], [() => 1, 'Un coup juste après une roulade va plus loin et frappe plus fort. Voilà, c\'était gratuit.'], [() => 1, 'Garde Attaque enfoncée, et choisis la direction. Le reste vient tout seul.']],
};
