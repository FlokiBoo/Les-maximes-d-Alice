/* Changement d'adresse du site (23/12/2026). À charger en premier, sans defer, sur chaque page.
   Les progressions des jeux sont rangées par adresse dans le navigateur : l'ancienne adresse les emporte
   donc avec elle, après le #, que le navigateur n'envoie à aucun serveur. */
(() => {
  const ANCIENNE = 'https://les-maximes-d-alice.vercel.app', NOUVELLE = 'https://atelier-de-maxime.vercel.app', MARQUE = '#transfert=';
  const JEUX = [
    // Pattes & Légendes est absent exprès : sa progression repart de zéro à la nouvelle adresse
    { cles: /^(og\.|orbes2\.)/, repere: 'orbes2.prog', valeurs: m => [m.xp, m.orbs] },
  ];
  if (location.origin === ANCIENNE) {
    const boite = { hash: location.hash, cles: {} };
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (JEUX.some(j => j.cles.test(k))) boite.cles[k] = localStorage.getItem(k); } } catch (e) { /* stockage refusé : rien à emporter */ }
    const rien = !Object.keys(boite.cles).length;
    document.documentElement.style.display = 'none';
    location.replace(NOUVELLE + location.pathname + location.search + (rien ? location.hash : MARQUE + encodeURIComponent(JSON.stringify(boite))));
    return;
  }
  if (!location.hash.startsWith(MARQUE)) return;
  let boite = null; try { boite = JSON.parse(decodeURIComponent(location.hash.slice(MARQUE.length))); } catch (e) { /* lien abîmé */ }
  history.replaceState(null, '', location.pathname + location.search + (boite && typeof boite.hash === 'string' ? boite.hash : ''));
  // Seule l'ancienne adresse a le droit d'apporter une progression
  if (!boite || !boite.cles || !document.referrer.startsWith(ANCIENNE + '/')) return;
  const lire = (texte, j) => { try { return j.valeurs(JSON.parse(texte) || {}).map(v => +v || 0); } catch (e) { return [0, 0]; } };
  try {
    for (const j of JEUX) {
      const ici = localStorage.getItem(j.repere), avant = lire(boite.cles[j.repere], j), apres = lire(ici, j);
      if (ici !== null && (avant[0] < apres[0] || avant[0] === apres[0] && avant[1] <= apres[1])) continue; // on a déjà mieux ici
      for (const k in boite.cles) if (j.cles.test(k)) localStorage.setItem(k, String(boite.cles[k]));
    }
  } catch (e) { /* stockage refusé */ }
})();
