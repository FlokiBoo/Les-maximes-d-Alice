/* Les cartes de Carrément, une par ligne :
   thème | qui suis-je | mot à faire deviner | 5 mots interdits | réponse aux indices | 3 indices, du plus dur au plus facile | citez des… */
const CARTES=`
La plage|Une méduse|Marée basse|mer,eau,Lune,descendre,sable|Le crabe|J’ai dix pattes;Je change de carapace en grandissant;Je marche de côté|choses qu’on met dans un sac de plage
L’école|Une antisèche|Heure de colle|punition,retenue,élève,professeur,bêtise|La craie|Je rétrécis à chaque utilisation;Je laisse de la poussière sur les doigts;J’écris en blanc sur fond noir|matières scolaires
La cuisine|Une cocotte-minute|Pincée|sel,doigts,petit,quantité,recette|L’oignon|J’ai plusieurs couches;Je pousse dans la terre;Je fais pleurer le cuisinier|ustensiles de cuisine
L’espace|Laïka, la chienne de l’espace|Apesanteur|flotter,espace,gravité,astronaute,poids|La Lune|Je montre toujours la même face;Douze hommes ont marché sur moi;Je provoque les marées|mots liés à l’espace
La ferme|Un épouvantail|Moisson|blé,récolte,champ,été,agriculteur|L’œuf|On me trouve dans la paille;Je casse au moindre choc;Je peux être à la coque|animaux de la ferme
Le sport|Un ramasseur de balles|Prolongations|match,temps,égalité,football,minutes|Le tennis|Une partie peut durer plus de cinq heures;On compte 15, 30, 40;On me joue à Roland-Garros|sports avec une balle ou un ballon
Le cinéma|La statuette des Oscars|Figurant|film,acteur,rôle,arrière-plan,parler|Le clap|Je suis souvent noir et blanc;Je donne le numéro de la prise;Je claque juste avant « Action ! »|films
La musique|La Castafiore|Refrain|chanson,répéter,couplet,paroles,chanter|Le piano|J’ai des marteaux mais je ne bricole pas;J’ai des pédales mais je ne roule pas;J’ai 88 touches|instruments de musique
Les contes|La pantoufle de Cendrillon|Il était une fois|début,histoire,conte,commencer,raconter|La citrouille|On me mange surtout en automne;On me creuse en octobre;Une fée m’a changée en carrosse|personnages de contes
Halloween|Un chat noir|Frisson|peur,froid,trembler,peau,corps|La toile d’araignée|Je suis faite de soie;Je brille avec la rosée;Je piège les mouches|créatures qui font peur
Noël|Rodolphe, le renne au nez rouge|Calendrier de l’Avent|chocolat,décembre,jours,fenêtre,compter|Le bonhomme de neige|Je ne supporte pas la chaleur;On me prête une écharpe;J’ai une carotte au milieu du visage|choses qu’on mange à Noël
La savane|Un vautour|Camouflage|cacher,invisible,couleur,animal,militaire|La girafe|J’ai autant de vertèbres dans le cou que toi;Ma langue est très foncée;Je broute en haut des arbres|animaux sauvages d’Afrique
Paris|Quasimodo|Bateau-mouche|Seine,touriste,croisière,fleuve,visiter|La tour Eiffel|Je grandis un peu quand il fait chaud;On devait me démonter au bout de vingt ans;On m’appelle la Dame de fer|monuments ou lieux de Paris
L’hôpital|Un thermomètre|Salle d’attente|médecin,patient,s’asseoir,magazine,rendez-vous|Le plâtre|Je commence mou et je finis dur;On écrit parfois des mots gentils sur moi;Je protège un os cassé|parties du corps
La montagne|Le yéti|Vertige|hauteur,peur,vide,tomber,tête|La raclette|Je viens des Alpes;Je coule dans l’assiette;On me mange avec des pommes de terre et de la charcuterie|sports d’hiver
La mer|Un phare|Mal de mer|vomir,bateau,nausée,vagues,malade|La pieuvre|J’ai trois cœurs;Je crache de l’encre;J’ai huit bras|animaux marins
Le jardin|Une taupe|Compost|déchets,terre,épluchures,recycler,engrais|L’escargot|J’ai des milliers de dents minuscules;Je sors quand il pleut;Je porte ma maison sur le dos|légumes
La salle de bain|Un rideau de douche|Buée|miroir,vapeur,douche,vitre,chaud|Le miroir|Je ne mens jamais;Je me couvre de buée;Tu te vois en moi|choses qu’on trouve dans une salle de bain
L’aéroport|Un chien renifleur|Décalage horaire|avion,heure,fatigue,voyage,dormir|Le passeport|J’ai souvent une photo peu flatteuse;On me tamponne;Je sers à passer les frontières|capitales
Le cirque|Un lanceur de couteaux|Équilibre|tomber,fil,tenir,debout,funambule|Le chapiteau|Je voyage en camion;Je tiens avec des mâts et des câbles;Le public s’assoit sous moi|choses qu’on voit au cirque
Le mariage|La pièce montée|Lune de miel|voyage,mariage,couple,après,amoureux|Le bouquet|Je fane en quelques jours;La mariée me tient à la main;On me lance aux invités|choses qu’on voit à un mariage
Le camping|Un matelas gonflable|Belle étoile|dormir,dehors,nuit,ciel,tente|Le feu de camp|On me nourrit avec du bois;On s’assoit autour de moi;On grille des chamallows au-dessus de moi|choses à emporter au camping
La forêt|Robin des Bois|Écho|répéter,voix,montagne,son,crier|Le hérisson|Je mange des insectes et des vers;Je dors tout l’hiver;Je me roule en boule piquante|arbres
Le Moyen Âge|Merlin l’Enchanteur|Oubliettes|prison,château,trou,prisonnier,cachot|L’armure|Je pèse une vingtaine de kilos;On m’enfile pièce par pièce;Je suis l’habit de métal du chevalier|mots liés au Moyen Âge
L’Égypte|Le Sphinx|Malédiction|sort,pharaon,tombeau,malheur,momie|La momie|Je suis très bien conservée;On m’a retiré plusieurs organes;Je suis enroulée dans des bandelettes|choses qui font penser à l’Égypte
L’Italie|Pinocchio|Dolce vita|vie,douce,Italie,film,profiter|Venise|Je suis bâtie sur des îles;Mon carnaval est célèbre;On me visite en gondole|plats italiens
L’Espagne|Don Quichotte|Tapas|manger,apéritif,petit,bar,Espagne|La paella|Je porte le nom de mon plat de cuisson;Le safran me colore;Je suis à base de riz|villes espagnoles
Le Japon|Godzilla|Origami|papier,plier,Japon,grue,feuille|Le mont Fuji|Je suis un volcan;On me voit depuis Tokyo par temps clair;Je suis le plus haut sommet du Japon|choses qui viennent du Japon
Les petites bêtes|Un ver luisant|Fourmilière|insecte,colonie,terre,reine,nid|La fourmi|Je porte bien plus que mon poids;Je vis en colonie;La cigale est venue me demander à manger|insectes et petites bêtes
Les bébés|Une cigogne|Première dent|bébé,pousser,bouche,petite souris,lait|La tétine|On me perd toujours au pire moment;Je calme les pleurs;On me suce sans me manger|prénoms qui commencent par L
Le bureau|La machine à café|Pause-café|travail,boire,collègues,machine,arrêt|L’imprimante|Je tombe en panne au mauvais moment;J’avale du papier;J’ai besoin d’encre|métiers
Le petit déjeuner|Un grille-pain|Grasse matinée|dormir,lit,tard,dimanche,réveil|Le café|Je pousse sur un arbuste;Je suis noir et souvent amer;On me boit pour se réveiller|choses qu’on mange au petit déjeuner
Les fruits|Blanche-Neige|Pépin|graine,fruit,pomme,problème,raisin|La fraise|Mes graines sont à l’extérieur;Je pousse au ras du sol;On m’aime avec de la chantilly|fruits
Les super-héros|Le majordome de Batman|Double identité|secret,masque,cacher,nom,héros|Le masque|Je cache une identité;On me porte aussi au carnaval;Zorro ne sort pas sans moi|super-pouvoirs
Les enquêtes|Un détecteur de mensonges|Alibi|police,innocent,crime,preuve,ailleurs|L’empreinte digitale|Je suis unique;Je reste sur les verres;Tu me laisses avec le bout des doigts|choses qu’un voleur peut voler
La route|Un dos-d’âne|Angle mort|voiture,rétroviseur,voir,côté,danger|Le feu tricolore|Je change d’avis toute la journée;Je n’ai que trois couleurs;Au rouge, tu t’arrêtes|marques de voiture
Le supermarché|Un vigile|Pouvoir d’achat|argent,salaire,prix,acheter,cher|Le code-barres|Je suis rayé mais je ne suis pas un zèbre;On me scanne;Je donne le prix à la caisse|choses qu’on achète au supermarché
La nuit|Le marchand de sable|Insomnie|dormir,nuit,sommeil,réveillé,fatigue|La chauve-souris|J’allaite mes petits;Je dors la tête en bas;Je suis un mammifère qui vole|choses qu’on fait le soir
La météo|Une grenouille|Canicule|chaud,été,température,soleil,degrés|Le parapluie|On m’oublie partout;Le vent me retourne;Je m’ouvre quand il pleut|mots liés à la météo
L’amour|Roméo|Coup de foudre|amour,premier,regard,éclair,tomber|La rose|J’ai des épines;Le Petit Prince s’occupe de moi;On m’offre à la Saint-Valentin|chansons d’amour
Les animaux|Noé|Instinct|animal,naturel,réflexe,sentir,intuition|Le poisson rouge|Je ne ferme jamais les yeux;On dit à tort que j’ai peu de mémoire;On me gagnait à la fête foraine|races de chiens
La préhistoire|Lucy, l’australopithèque|Évolution|singe,Darwin,changer,espèce,temps|Le mammouth|J’ai connu l’ère glaciaire;On me retrouve congelé en Sibérie;Je ressemble à un éléphant poilu|animaux disparus
Les pirates|Une jambe de bois|Mutinerie|capitaine,équipage,révolte,bateau,obéir|Le perroquet|Je peux vivre plusieurs dizaines d’années;Je répète ce que tu dis;Je me pose sur l’épaule du capitaine|mots liés aux pirates
Le restaurant|Un homard|À volonté|manger,buffet,illimité,resservir,prix|L’addition|On m’attend parfois longtemps;Personne ne se précipite pour me prendre;J’arrive à la fin, avec le total|fromages
Les jeux|Le roi d’un jeu d’échecs|Tricheur|règles,jeu,mentir,gagner,honnête|Le dé|J’ai 21 points en tout;Mes faces opposées font sept;On me lance pour avancer|jeux de société
La maison|Une souris|Crémaillère|fête,appartement,déménager,maison,inviter|L’escalier|Je monte et je descends sans bouger;J’ai souvent une rampe;Je suis fait de marches|meubles
Les vêtements|Un cintre|Friperie|occasion,vêtements,magasin,seconde main,acheter|Le pyjama|Je sors rarement de la maison;Je suis confortable;On me met pour dormir|vêtements
Internet|Un cookie|Spoiler|fin,série,film,raconter,révéler|L’émoji|Je suis né au Japon;Je remplace parfois une phrase;Je suis souvent jaune et je souris|applis ou sites internet
La salle de sport|Rocky|Courbatures|muscles,mal,lendemain,sport,douleur|La corde à sauter|Je tourne très vite;Les boxeurs m’adorent;On bondit par-dessus moi|exercices de musculation
Les pays|Christophe Colomb|Mal du pays|nostalgie,maison,loin,manquer,étranger|L’Australie|Je suis gigantesque et entourée d’eau;Ma capitale est Canberra;Les kangourous vivent chez moi|pays d’Europe
L’anniversaire|Une piñata|Surprise|cadeau,inattendu,fête,secret,étonner|Le ballon de baudruche|Je grossis quand on souffle dedans;Avec de l’hélium, je monte au plafond;Une aiguille et j’éclate|idées de cadeaux
La boulangerie|Un pigeon|Levure|pain,gonfler,pâte,farine,boulanger|La galette des rois|On me mange en janvier;Je cache un petit objet;Qui trouve ma fève porte une couronne|pâtisseries
L’histoire|Astérix|Guillotine|tête,couper,Révolution,mort,roi|Jeanne d’Arc|Je viens de Domrémy;J’ai dit entendre des voix;J’ai délivré Orléans|rois, reines ou présidents
La peinture|Vincent van Gogh|Autoportrait|peintre,soi-même,visage,selfie,tableau|La Joconde|On m’a volée en 1911;Je vis au Louvre;On parle toujours de mon sourire|couleurs
Le bricolage|Un pot de colle|Système D|débrouiller,bricoler,solution,astuce,malin|Le mode d’emploi|On me jette souvent trop vite;Je suis plein de schémas;On me lit quand plus rien ne marche|outils
Le grand froid|L’iceberg du Titanic|Hibernation|dormir,hiver,ours,animal,froid|L’ours polaire|Ma peau est noire;Je nage très bien;Je vis sur la banquise et ma fourrure paraît blanche|choses froides
La danse|Michael Jackson|Pas chassés|danse,côté,pieds,glisser,sport|Les claquettes|On nous entend autant qu’on nous voit;Fred Astaire était notre maître;Nos chaussures ont du métal dessous|danses
Le désert|Aladdin|Oasis|désert,eau,palmier,soif,boisson|Le dromadaire|Je peux boire cent litres d’un coup;Je sais fermer mes narines;Je n’ai qu’une bosse|choses à emporter sur une île déserte
Le réveillon|Une huître|Compte à rebours|dix,zéro,minuit,secondes,fusée|Le champagne|Je porte le nom d’une région;J’ai des millions de bulles;Mon bouchon saute à minuit|choses qu’on fait au réveillon
Les transports|Un cheval|Grève|travail,train,arrêter,syndicat,manifester|Le TGV|Je suis entré en service en 1981;Je relie les grandes villes;Je file à 300 km/h sur des rails|moyens de transport
`.trim().split('\n').map(l=>{const[t,qui,mot,non,rep,ind,liste]=l.split('|');return{t,qui,mot,non:non.split(','),rep,ind:ind.split(';'),liste}});
/* Mots interdits : une contrainte tirée au sort s'ajoute aux cinq mots */
const CONTRAINTES=['Phrases de 4 mots maximum','Uniquement des questions','Sans jamais dire « c’est »','Un seul mot à la fois, 6 mots en tout','Sans jamais dire « on » ni « je »','Raconte une scène, sans donner de définition','Chaque phrase commence par « Imagine »','Seulement des exemples, aucune explication'].map(x=>x.replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»'));
