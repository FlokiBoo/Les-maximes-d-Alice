/* Les questions « Cite 3 » (cartes éclair et mode parcours), une par ligne. « Cite 3 » est ajouté devant. */
const QUESTIONS=`
choses qu’on perd dans un canapé
excuses pour arriver en retard
choses qu’on fait sous la douche
aliments qui sentent mauvais
raisons de quitter une soirée tôt
choses qui collent
chanteurs français
objets qu’on trouve dans un sac à main
bruits qu’on entend la nuit
prénoms de grand-mère
choses rondes
animaux à cornes
fromages français
choses qu’on dit à un bébé
métiers où l’on porte un uniforme
mots qui riment avec « chapeau »
choses qu’on ne prête pas
desserts au chocolat
films qui font pleurer
villes du bord de mer
choses qu’on cache à ses parents
sports qu’on pratique dans l’eau
choses qui font du bruit en cuisine
animaux qui pondent des œufs
choses qu’on regrette le lendemain
personnages de dessin animé
légumes verts
choses qu’on fait en cachette au travail
instruments à cordes
îles
choses qu’on branche
raisons de réveiller quelqu’un
mots doux pour son amoureux
choses qu’on trouve dans un grenier
marques de vêtements
choses qui piquent
pays d’Asie
phrases qu’on entend chez le coiffeur
choses qu’on plie
fruits à noyau
choses à ne pas dire à un premier rendez-vous
émissions de télé
choses qu’on fait avec les pieds
super-héros
animaux plus petits qu’une main
choses qu’on achète et qu’on n’utilise jamais
métiers qui se lèvent très tôt
pâtes, par leur nom
choses qu’on trouve dans une trousse
façons de dire bonjour
mots qui commencent par K
choses froides
joueurs de football
choses qu’on fait quand on s’ennuie
pays qui ont une frontière avec la France
choses transparentes
gros mots pour enfants
objets qui ont des roues
épices
choses qu’on fait dans un avion
personnages historiques français
choses qu’on oublie en partant en vacances
insectes qui volent
plats à base de pommes de terre
choses qu’on dit au téléphone
rappeurs français
choses qu’on souffle
cadeaux ratés
jeux de cartes
choses qui brillent
animaux noir et blanc
prétextes pour ne pas faire de sport
muscles
choses qu’on trouve chez le dentiste
acteurs américains
choses qu’on attend
ingrédients d’une salade
mots espagnols
choses qu’on fait avant de dormir
fleurs
choses qui rendent jaloux
parties d’une voiture
choses qu’on mange avec les doigts
méchants de films ou de livres
choses qu’on ramasse
capitales européennes
choses qu’on dit à son chien
boissons chaudes
choses qui montent et qui descendent
départements français
choses qu’on fait le dimanche
objets qu’on trouve dans un garage
choses qui portent malheur
prénoms de quatre lettres
glaces, par leur parfum
choses qu’on casse
animaux qui vivent la nuit
sujets de dispute en famille
sports de combat
choses qu’on met sur une tartine
fleuves
choses qu’on fait en vieillissant
objets jaunes
choses qui sentent bon
héros de l’Antiquité ou de la mythologie
choses qu’on voit par la fenêtre
accessoires qu’on porte sur la tête
choses qu’on fait dans un embouteillage
plats de cantine
mots qui riment avec « lapin »
choses qu’on trouve dans une pharmacie
présidents français
choses qui font peur aux enfants
choses qu’on recharge
animaux qu’on n’aimerait pas croiser
choses qu’on fait à deux
séries télé
choses qu’on écrit à la main
choses qui durent trop longtemps
viennoiseries ou gâteaux de boulangerie
choses qu’un chat adore
stations ou lieux de ski
choses qu’on gratte
inventions qui ont changé la vie
choses qu’on trouve au fond de la mer
danses
choses qu’on crie
sauces
choses qu’on fait devant un miroir
objets qui ont un écran
choses qu’on compte
groupes de musique
choses qui prennent la poussière
mots qui commencent par Z
choses qu’on mange au cinéma
signes du zodiaque
choses qu’on fait mal le matin
objets en bois
choses qu’on dit pour consoler
animaux de la forêt
raisons d’appeler ses parents
choses molles
écrivains
choses qu’on met dans une valise
langues étrangères
choses qui donnent soif
jouets
choses qu’on fait quand personne ne regarde
os du corps humain
choses qu’on trouve à la fête foraine
plats épicés
choses qu’on peut ouvrir
Pokémon
choses qui coûtent trop cher
outils de jardin
choses qu’on fait à la plage
villes américaines
choses qu’on jette par erreur
chansons de Noël
choses qu’on répète aux enfants
appareils électroménagers
choses qui se mangent crues
femmes célèbres
choses qu’on repousse au lendemain
oiseaux
choses qu’on trouve dans une chambre d’hôtel
mots anglais utilisés en français
choses qui chatouillent
métiers qui n’existaient pas il y a 50 ans
choses qu’on fait quand il pleut
sportifs français
objets plus vieux que toi dans une maison
choses qui grandissent
tours de magie
choses qu’on ne dit pas à son patron
soupes
choses qui font rire tout le monde
planètes
choses qu’on fait pour impressionner quelqu’un
objets rouges
choses qu’on trouve sous un lit
monuments célèbres hors de France
choses qu’on partage
jeux vidéo
choses qu’on fait avec une serviette
matières qu’on n’aimait pas à l’école
choses qui flottent
personnages de Noël ou de l’hiver
choses qu’on lance
résolutions qu’on ne tient jamais
`.trim().split('\n');
