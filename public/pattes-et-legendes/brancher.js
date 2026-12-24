// Relie le jeu, la boutique et le code de récupération. À charger en dernier, après salves.js et boutique.js.
Recuperation.installer({
  adresse: 'https://bdococnrnpwrsowamqoh.supabase.co', cle: 'sb_publishable_WnV2H5pqF8wBERdf4WdL6g_Mi26wzOl', // clé publique, faite pour être visible
  apres: '#musique', occupe: () => etat === 'jeu' || etat === 'choix' || etat === 'pause',
  lire: () => (typeof Boutique === 'undefined' ? memoire : { ...memoire, boutique: Boutique.donnees() }),
  recevoir(m) { fusionner(m); if (m.boutique && typeof Boutique !== 'undefined') Boutique.restaurer(m.boutique); garderMemoire(); remplirSouvenirs(); if (!$('arbre').hidden) majArbre(); },
});
// Les ultimes de classe, montrés sur l'écran de choix après la classe
for (const k in DEPARTS) Boutique.ultimesDeClasse[k] = DEPARTS[k].ultime;
