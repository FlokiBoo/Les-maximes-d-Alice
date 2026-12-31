/* Les cartes de Carrément, une par ligne :
   thème | qui suis-je | mot à faire deviner | 3 mots interdits | réponse aux indices | 3 indices, du plus dur au plus facile | citez des… */
const CARTES=`
La plage|Une méduse|Château de sable|seau,pelle,construire|Le crabe|J’ai dix pattes;Je change de carapace en grandissant;Je marche de côté|choses qu’on met dans un sac de plage
L’école|Une antisèche|Récréation|cour,pause,jouer|La craie|Je rétrécis à chaque utilisation;Je laisse de la poussière sur les doigts;J’écris en blanc sur fond noir|matières scolaires
La cuisine|Une cocotte-minute|Crêpe|Bretagne,poêle,sauter|L’oignon|J’ai plusieurs couches;Je pousse dans la terre;Je fais pleurer le cuisinier|ustensiles de cuisine
L’espace|Laïka, la chienne de l’espace|Étoile filante|vœu,ciel,nuit|La Lune|Je montre toujours la même face;Douze hommes ont marché sur moi;Je provoque les marées|mots liés à l’espace
La ferme|Un épouvantail|Tracteur|agriculteur,champ,rouler|L’œuf|On me trouve dans la paille;Je casse au moindre choc;Je peux être à la coque|animaux de la ferme
Le sport|Un ramasseur de balles|Marathon|courir,kilomètres,42|Le tennis|Une partie peut durer plus de cinq heures;On compte 15, 30, 40;On me joue à Roland-Garros|sports avec une balle ou un ballon
Le cinéma|La statuette des Oscars|Pop-corn|maïs,salle,manger|Le clap|Je suis souvent noir et blanc;Je donne le numéro de la prise;Je claque juste avant « Action ! »|films
La musique|La Castafiore|Karaoké|chanter,paroles,micro|Le piano|J’ai des marteaux mais je ne bricole pas;J’ai des pédales mais je ne roule pas;J’ai 88 touches|instruments de musique
Les contes|La pantoufle de Cendrillon|Baguette magique|fée,sort,sorcière|La citrouille|On me mange surtout en automne;On me creuse en octobre;Une fée m’a changée en carrosse|personnages de contes
Halloween|Un chat noir|Fantôme|drap,hanter,mort|La toile d’araignée|Je suis faite de soie;Je brille avec la rosée;Je piège les mouches|créatures qui font peur
Noël|Rodolphe, le renne au nez rouge|Sapin|arbre,boules,guirlande|Le bonhomme de neige|Je ne supporte pas la chaleur;On me prête une écharpe;J’ai une carotte au milieu du visage|choses qu’on mange à Noël
La savane|Un vautour|Safari|animaux,Afrique,jeep|La girafe|J’ai autant de vertèbres dans le cou que toi;Ma langue est très foncée;Je broute en haut des arbres|animaux sauvages d’Afrique
Paris|Quasimodo|Métro|souterrain,station,ticket|La tour Eiffel|Je grandis un peu quand il fait chaud;On devait me démonter au bout de vingt ans;On m’appelle la Dame de fer|monuments ou lieux de Paris
L’hôpital|Un thermomètre|Ambulance|sirène,urgence,transporter|Le plâtre|Je commence mou et je finis dur;On écrit parfois des mots gentils sur moi;Je protège un os cassé|parties du corps
La montagne|Le yéti|Avalanche|neige,dévaler,danger|La raclette|Je viens des Alpes;Je coule dans l’assiette;On me mange avec des pommes de terre et de la charcuterie|sports d’hiver
La mer|Un phare|Requin|dents,aileron,nager|La pieuvre|J’ai trois cœurs;Je crache de l’encre;J’ai huit bras|animaux marins
Le jardin|Une taupe|Arroser|eau,plantes,tuyau|L’escargot|J’ai des milliers de dents minuscules;Je sors quand il pleut;Je porte ma maison sur le dos|légumes
La salle de bain|Un rideau de douche|Dentifrice|brosse,dents,tube|Le miroir|Je ne mens jamais;Je me couvre de buée;Tu te vois en moi|choses qu’on trouve dans une salle de bain
L’aéroport|Un chien renifleur|Valise|voyage,bagage,roulettes|Le passeport|J’ai souvent une photo peu flatteuse;On me tamponne;Je sers à passer les frontières|capitales
Le cirque|Un lanceur de couteaux|Trapèze|acrobate,voler,barre|Le chapiteau|Je voyage en camion;Je tiens avec des mâts et des câbles;Le public s’assoit sous moi|choses qu’on voit au cirque
Le mariage|La pièce montée|Alliance|bague,doigt,or|Le bouquet|Je fane en quelques jours;La mariée me tient à la main;On me lance aux invités|choses qu’on voit à un mariage
Le camping|Un matelas gonflable|Tente|dormir,toile,piquets|Le feu de camp|On me nourrit avec du bois;On s’assoit autour de moi;On grille des chamallows au-dessus de moi|choses à emporter au camping
La forêt|Robin des Bois|Champignon|cueillir,omelette,chapeau|Le hérisson|Je mange des insectes et des vers;Je dors tout l’hiver;Je me roule en boule piquante|arbres
Le Moyen Âge|Merlin l’Enchanteur|Château fort|pierre,douves,roi|L’armure|Je pèse une vingtaine de kilos;On m’enfile pièce par pièce;Je suis l’habit de métal du chevalier|mots liés au Moyen Âge
L’Égypte|Le Sphinx|Pyramide|triangle,pharaon,tombeau|La momie|Je suis très bien conservée;On m’a retiré plusieurs organes;Je suis enroulée dans des bandelettes|choses qui font penser à l’Égypte
L’Italie|Pinocchio|Pizza|pâte,four,fromage|Venise|Je suis bâtie sur des îles;Mon carnaval est célèbre;On me visite en gondole|plats italiens
L’Espagne|Don Quichotte|Sieste|dormir,après-midi,repos|La paella|Je porte le nom de mon plat de cuisson;Le safran me colore;Je suis à base de riz|villes espagnoles
Le Japon|Godzilla|Sushi|riz,poisson,cru|Le mont Fuji|Je suis un volcan;On me voit depuis Tokyo par temps clair;Je suis le plus haut sommet du Japon|choses qui viennent du Japon
Les petites bêtes|Un ver luisant|Papillon|ailes,chenille,voler|La fourmi|Je porte bien plus que mon poids;Je vis en colonie;La cigale est venue me demander à manger|insectes et petites bêtes
Les bébés|Une cigogne|Couche|fesses,changer,sale|La tétine|On me perd toujours au pire moment;Je calme les pleurs;On me suce sans me manger|prénoms qui commencent par L
Le bureau|La machine à café|Réunion|salle,collègues,parler|L’imprimante|Je tombe en panne au mauvais moment;J’avale du papier;J’ai besoin d’encre|métiers
Le petit déjeuner|Un grille-pain|Croissant|lune,beurre,viennoiserie|Le café|Je pousse sur un arbuste;Je suis noir et souvent amer;On me boit pour se réveiller|choses qu’on mange au petit déjeuner
Les fruits|Blanche-Neige|Citron|jaune,acide,jus|La fraise|Mes graines sont à l’extérieur;Je pousse au ras du sol;On m’aime avec de la chantilly|fruits
Les super-héros|Le majordome de Batman|Invisible|voir,disparaître,cape|Le masque|Je cache une identité;On me porte aussi au carnaval;Zorro ne sort pas sans moi|super-pouvoirs
Les enquêtes|Un détecteur de mensonges|Menottes|poignets,arrêter,prison|L’empreinte digitale|Je suis unique;Je reste sur les verres;Tu me laisses avec le bout des doigts|choses qu’un voleur peut voler
La route|Un dos-d’âne|Embouteillage|voitures,attendre,bouchon|Le feu tricolore|Je change d’avis toute la journée;Je n’ai que trois couleurs;Au rouge, tu t’arrêtes|marques de voiture
Le supermarché|Un vigile|Chariot|pousser,roues,courses|Le code-barres|Je suis rayé mais je ne suis pas un zèbre;On me scanne;Je donne le prix à la caisse|choses qu’on achète au supermarché
La nuit|Le marchand de sable|Cauchemar|rêve,peur,dormir|La chauve-souris|J’allaite mes petits;Je dors la tête en bas;Je suis un mammifère qui vole|choses qu’on fait le soir
La météo|Une grenouille|Arc-en-ciel|couleurs,pluie,soleil|Le parapluie|On m’oublie partout;Le vent me retourne;Je m’ouvre quand il pleut|mots liés à la météo
L’amour|Roméo|Bisou|bouche,joue,lèvres|La rose|J’ai des épines;Le Petit Prince s’occupe de moi;On m’offre à la Saint-Valentin|chansons d’amour
Les animaux|Noé|Laisse|chien,promener,attacher|Le poisson rouge|Je ne ferme jamais les yeux;On dit à tort que j’ai peu de mémoire;On me gagnait à la fête foraine|races de chiens
La préhistoire|Lucy, l’australopithèque|Dinosaure|disparu,géant,reptile|Le mammouth|J’ai connu l’ère glaciaire;On me retrouve congelé en Sibérie;Je ressemble à un éléphant poilu|animaux disparus
Les pirates|Une jambe de bois|Trésor|coffre,or,carte|Le perroquet|Je peux vivre plusieurs dizaines d’années;Je répète ce que tu dis;Je me pose sur l’épaule du capitaine|mots liés aux pirates
Le restaurant|Un homard|Pourboire|argent,laisser,service|L’addition|On m’attend parfois longtemps;Personne ne se précipite pour me prendre;J’arrive à la fin, avec le total|fromages
Les jeux|Le roi d’un jeu d’échecs|Cache-cache|compter,trouver,chercher|Le dé|J’ai 21 points en tout;Mes faces opposées font sept;On me lance pour avancer|jeux de société
La maison|Une souris|Canapé|salon,asseoir,télé|L’escalier|Je monte et je descends sans bouger;J’ai souvent une rampe;Je suis fait de marches|meubles
Les vêtements|Un cintre|Chaussette|pied,paire,chaussure|Le pyjama|Je sors rarement de la maison;Je suis confortable;On me met pour dormir|vêtements
Internet|Un cookie|Mot de passe|secret,compte,oublier|L’émoji|Je suis né au Japon;Je remplace parfois une phrase;Je suis souvent jaune et je souris|applis ou sites internet
La salle de sport|Rocky|Pompes|bras,sol,muscles|La corde à sauter|Je tourne très vite;Les boxeurs m’adorent;On bondit par-dessus moi|exercices de musculation
Les pays|Christophe Colomb|Drapeau|nation,couleurs,tissu|L’Australie|Je suis gigantesque et entourée d’eau;Ma capitale est Canberra;Les kangourous vivent chez moi|pays d’Europe
L’anniversaire|Une piñata|Bougie|cire,souffler,gâteau|Le ballon de baudruche|Je grossis quand on souffle dedans;Avec de l’hélium, je monte au plafond;Une aiguille et j’éclate|idées de cadeaux
La boulangerie|Un pigeon|Baguette|pain,boulanger,France|La galette des rois|On me mange en janvier;Je cache un petit objet;Qui trouve ma fève porte une couronne|pâtisseries
L’histoire|Astérix|Révolution|peuple,roi,1789|Jeanne d’Arc|Je viens de Domrémy;J’ai dit entendre des voix;J’ai délivré Orléans|rois, reines ou présidents
La peinture|Vincent van Gogh|Musée|tableaux,visiter,exposition|La Joconde|On m’a volée en 1911;Je vis au Louvre;On parle toujours de mon sourire|couleurs
Le bricolage|Un pot de colle|Marteau|clou,taper,outil|Le mode d’emploi|On me jette souvent trop vite;Je suis plein de schémas;On me lit quand plus rien ne marche|outils
Le grand froid|L’iceberg du Titanic|Igloo|glace,maison,neige|L’ours polaire|Ma peau est noire;Je nage très bien;Je vis sur la banquise et ma fourrure paraît blanche|choses froides
La danse|Michael Jackson|Tango|Argentine,couple,danser|Les claquettes|On nous entend autant qu’on nous voit;Fred Astaire était notre maître;Nos chaussures ont du métal dessous|danses
Le désert|Aladdin|Mirage|illusion,eau,voir|Le dromadaire|Je peux boire cent litres d’un coup;Je sais fermer mes narines;Je n’ai qu’une bosse|choses à emporter sur une île déserte
Le réveillon|Une huître|Résolution|promesse,janvier,arrêter|Le champagne|Je porte le nom d’une région;J’ai des millions de bulles;Mon bouchon saute à minuit|choses qu’on fait au réveillon
Les transports|Un cheval|Vélo|pédales,roues,guidon|Le TGV|Je suis entré en service en 1981;Je relie les grandes villes;Je file à 300 km/h sur des rails|moyens de transport
`.trim().split('\n').map(l=>{const[t,qui,mot,non,rep,ind,liste]=l.split('|');return{t,qui,mot,non:non.split(','),rep,ind:ind.split(';'),liste}});
