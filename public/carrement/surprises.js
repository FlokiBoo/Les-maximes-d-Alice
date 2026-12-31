/* Tu préfères… : deux choix séparés par |. Surgissent au hasard pendant la partie. */
const PREFERES=`
Camper dans la boue sous la pluie|Camper au sec à côté d’un ronfleur
Dormir dans une tente avec un putois|Dormir dehors avec des fourmis
Oublier ton pantalon au camping|Oublier le papier toilette au camping
Parler en rimes toute ta vie|Chanter au lieu de parler
Avoir des doigts en saucisse|Avoir des cheveux en spaghettis
Te battre contre une oie géante|Te battre contre cent mini-chevaux
Transpirer de la mayonnaise|Pleurer du ketchup
Lire dans les pensées de ta belle-mère|Qu’elle lise dans les tiennes
Rire à tous les enterrements|Pleurer à tous les anniversaires
Avoir toujours une chaussette mouillée|Avoir toujours un caillou dans la chaussure
Marcher à reculons pour toujours|Ne tourner qu’à gauche pour toujours
Montrer ton historique internet à ton patron|Montrer tes messages à ta mère
Éternuer des paillettes|Roter des bulles de savon
Ne plus jamais manger de fromage|Ne plus jamais manger de chocolat
Être coincé dans un ascenseur avec ton ex|Être coincé dans un ascenseur avec ton patron
Avoir une queue de castor|Avoir des oreilles de lapin
Prendre une douche glacée chaque matin|Manger ton dîner froid chaque soir
Avoir la voix d’un canard|Avoir le rire d’une hyène
Être célèbre pour une énorme bêtise|Faire un exploit que personne ne croit
Voler, mais à 50 cm du sol|Être invisible, mais seulement tout seul
Porter un costume de banane au mariage d’un ami|Faire un discours de 20 minutes sans préparation
Connaître la date de ta mort|Connaître la cause de ta mort
Ne plus avoir de téléphone pendant un an|Ne plus avoir de lit pendant un an
Embrasser un crapaud|Faire un câlin à un hérisson
Avoir des mains à la place des pieds|Avoir des pieds à la place des mains
Un marathon en tongs|Une séance de muscu en smoking
Vivre dans un phare|Vivre dans une grotte tout équipée
Avoir un moustique à vie dans ta chambre|Avoir un voisin qui apprend la trompette
Que ton chat parle, mais il te juge|Que ton chien parle, mais il répète tout
Refaire toute ta scolarité|Repasser ton permis chaque année
Manger une cuillère de moutarde forte|Boire un verre de vinaigre
Dire tout ce que tu penses|Ne plus jamais parler
Être toujours en avance d’une heure|Être toujours en retard de dix minutes
Avoir un bouton « pause »|Avoir un bouton « retour en arrière »
Sentir l’ail en permanence|Sentir le chien mouillé en permanence
Vivre sans musique|Vivre sans films ni séries
Un tatouage avec une faute d’orthographe|Le prénom de ton ex tatoué sur le bras
Te réveiller chaque jour dans un pays différent|Ne plus jamais quitter ta ville
Avoir un genou qui couine|Avoir des chaussures qui couinent
Partir en vacances avec tes beaux-parents|Partir en vacances avec tes collègues
Être un génie que personne ne comprend|Être un idiot que tout le monde adore
Avoir 10 frères et sœurs|Avoir 10 chats
Applaudir à la fin de chaque phrase|Saluer chaque pigeon que tu croises
Vivre un an au Moyen Âge|Vivre un an sur Mars
Manger pareil toute ta vie|Ne jamais remanger deux fois la même chose
Glisser devant 500 personnes|Appeler ta prof « maman » devant la classe
Nager dans de la gelée|Nager dans du chocolat fondu froid
Des sourcils d’un mètre|Des ongles de pied d’un mètre
Être riche et détesté|Être pauvre et adoré
Une mouche dans ta soupe|Un cheveu dans ta raclette
Te raser la tête ce soir|Porter un mulet pendant deux ans
Danser dès que tu entends de la musique|Hurler dès que tu vois un chien
Une île déserte avec ton pire ennemi|Une île déserte complètement seul
Un dragon de la taille d’un chat|Un chat de la taille d’un dragon
Voir dix minutes dans le futur|Revivre dix minutes du passé
Ne porter que du fluo|Ne porter que du velours, même en été
Travailler la nuit toute ta vie|Travailler dimanche et jours fériés
Que tes rêves soient diffusés à la télé|Que tes pensées s’affichent sur ton front
Une journée dans le corps de l’autre joueur|Une journée dans le corps de ton chien ou de ton chat
Gagner au loto et le dire à tout le monde|Gagner deux fois moins, en secret
Le hoquet pendant un mois|Un fou rire de 24 heures
Te laver les dents au savon|Te laver les cheveux au dentifrice
Un petit déjeuner aux huîtres|Un dessert au boudin noir
Avoir toujours trop chaud|Avoir toujours trop froid
`.trim().split('\n').map(l=>l.replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»').split('|'));
/* « Cite 3 » plus difficiles : niveaux Difficile et Extrême, et mode parcours */
const DURES=`
capitales africaines|mots de plus de dix lettres|animaux qui commencent par C|pays sans accès à la mer|fruits qui commencent par P|peintres impressionnistes|mots sans la lettre E|os de la jambe ou du pied|métiers qui ont disparu|chansons avec un prénom dans le titre|films avec un nombre dans le titre|villes françaises qui commencent par L|mots qui riment avec « orange », même de loin|monnaies autres que l’euro et le dollar|inventeurs ou inventrices|races de chats|dieux grecs|figures de style|fromages étrangers|mots qui ont changé de sens|planètes, sans la Terre ni Mars|présidents américains|expressions avec un animal|expressions avec une partie du corps|mots qui se lisent dans les deux sens|pays à drapeau rouge et blanc|romans de Victor Hugo ou de Jules Verne|instruments à vent|légumes qui poussent sous la terre|départements par leur numéro et leur nom|animaux sans pattes|sports où l’on recule|mots avec un accent circonflexe|arbres fruitiers|muscles du dos ou des bras|prénoms qui marchent pour une fille et un garçon|réalisateurs de films|mots qui commencent et finissent par la même lettre|plats qui portent un nom de ville ou de région|chanteuses mortes|volcans|pays d’Amérique du Sud|métaux|objets qui ont des dents mais ne mordent pas|choses qui ont un pied mais ne marchent pas|mots qui existent aussi en anglais avec un autre sens|fables de La Fontaine|danses qui viennent d’Amérique latine|poissons d’eau douce|expressions avec une couleur|mots avec deux Z|choses qu’on peut lever sans les mains|îles françaises|mers|groupes de musique des années 80 ou 90|personnages dont le nom commence par un titre, comme Monsieur|adjectifs pour décrire un vin|mots de la météo marine|philosophes|choses qu’on ne peut faire qu’une fois|synonymes de « manger »|synonymes de « argent »|choses plus légères qu’une plume|instruments de mesure|guerres ou batailles|sports inventés au vingtième siècle|mots d’origine arabe|mots d’origine italienne|animaux dont le mâle et la femelle ont des noms différents|petits d’animaux, par leur nom|villes traversées par la Seine ou la Garonne|séries dont le titre fait un seul mot|choses qui se conjuguent au pluriel seulement, comme « fiançailles »|proverbes|mots qui se terminent par « ou »|épices qui commencent par C|personnages de Shakespeare ou de Molière|marques qui sont devenues des noms communs|records du monde insolites|ponts ou tunnels célèbres
`.trim().split('|').map(x=>x.replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»'));
/* Option 18+ : adultes seulement, suggestif sans être cru. Désactivée par défaut, à réactiver à chaque visite. */
const PREFERES18=`
Un premier baiser raté|Une première nuit ratée
Être surpris par tes voisins|Être surpris par tes beaux-parents
La lumière allumée|Le noir complet
Un message coquin envoyé à ton patron|Un message coquin envoyé au groupe familial
Quelqu’un qui parle trop pendant|Quelqu’un qui ne dit pas un mot
Dix minutes inoubliables|Deux heures correctes
Le matin au réveil|Au milieu de la nuit
Un massage qui dérape|Un dîner qui dérape
Crier le mauvais prénom|Entendre le mauvais prénom
Un week-end sans sortir du lit|Un week-end d’aventure sans une minute d’intimité
Ton ex en voisin de palier|Ton ex en collègue de bureau
Une tenue très sexy mais ridicule|Un vieux pyjama troué mais assumé
Un strip-tease devant l’autre joueur|Un slow très collé avec l’autre joueur
Raconter ta pire nuit|Raconter ton plus grand fantasme
Dans une tente au camping, voisins tout près|Dans une voiture, vitres embuées
Un an sans baiser|Un an sans rien d’autre que des baisers
Un coup d’un soir incroyable|Une histoire tiède de six mois
Être très doué, mais très bruyant|Être discret, mais très moyen
Un fou rire au pire moment|Une crampe au pire moment
Que ton lit grince à réveiller l’immeuble|Que ton chat te fixe tout du long
Montrer tes photos les plus osées|Lire à voix haute tes messages les plus osés
Un partenaire avec beaucoup d’expérience|Un partenaire avec beaucoup d’imagination
Des menottes dont on a perdu la clé|Un bandeau et aucune idée de la suite
Tomber amoureux après une nuit|T’endormir avant la fin de la soirée
Le canapé|La table de la cuisine
La douche à deux, trop petite|Le bain à deux, trop froid
Séduire avec un accent ridicule|Séduire sans dire un mot
Connaître le nombre de conquêtes de l’autre|Avouer le tien
Un baiser dans le cou|Une main dans les cheveux
Prendre toujours les devants|Toujours te laisser faire
Un rendez-vous coquin dans un musée|Un rendez-vous coquin dans un ascenseur
Dormir nu chez tes beaux-parents|Croiser ta belle-mère nue
Un compliment sur tes fesses|Un compliment sur tes baisers
Une playlist gênante au mauvais moment|Un appel de ta mère au mauvais moment
Oublier son prénom le lendemain|Qu’on oublie le tien
Du chocolat fondu|Des glaçons
Une semaine de drague par messages|Dix minutes de drague en face
Embrasser l’ex de ton meilleur ami|Que ton meilleur ami embrasse ton ex
Rejouer ta première fois|L’effacer de ta mémoire
Un jeu de rôle avec costumes|Un scénario sans aucun costume
`.trim().split('\n').map(l=>l.split('|'));
const CITE18=`
endroits insolites où faire des câlins|excuses pour dire « pas ce soir »|parties du corps où tu aimes être embrassé|choses à ne jamais dire au lit|surnoms coquins|choses qu’on cache dans une table de nuit|bruits gênants dans une chambre|positions, avec leur petit nom|choses qui tuent le désir|façons de séduire sans parler|chansons pour une nuit torride|raisons de quitter un lit en pleine nuit|personnes célèbres et adultes qui te font craquer|qualités d’un bon amant ou d’une bonne amante|matières agréables sur la peau|phrases de drague catastrophiques|aliments réputés aphrodisiaques|choses qu’on peut faire les yeux bandés|sous-vêtements|signes que quelqu’un te plaît|choses à faire avant de passer au lit|accessoires d’une soirée coquine|façons de dire « faire l’amour »|gaffes à ne pas faire après une première nuit|vêtements qui te font craquer chez l’autre|pièces de la maison à baptiser|mensonges qu’on raconte après une nuit ratée|choses qu’on fait pour être sexy|moyens de contraception|films ou séries très chauds|choses excitantes sans se toucher|endroits où il ne faut surtout pas se faire surprendre|détails qu’on remarque au premier regard|choses qu’on n’ose pas demander à l’autre|raisons de rester au lit toute la journée
`.trim().split('|').map(x=>x.replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»'));
