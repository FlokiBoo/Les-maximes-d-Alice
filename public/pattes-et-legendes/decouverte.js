// Les premières minutes d'un nouveau joueur : les éléments du jeu apparaissent un par un, chacun avec une phrase courte.
// Un joueur qui a déjà une partie en mémoire voit tout, tout de suite. À charger en premier.

// Adresse finissant par ?nouveau : la page se comporte comme chez quelqu'un qui n'a jamais joué, sans lire ni toucher la vraie progression.
// Tout est oublié au rechargement, ce qui permet de passer le même appareil à plusieurs testeurs.
if (new URLSearchParams(location.search).has('nouveau')) {
  const M = new Map(), faux = { getItem: k => (M.has(k) ? M.get(k) : null), setItem(k, v) { M.set(k, String(v)); }, removeItem(k) { M.delete(k); }, clear() { M.clear(); }, key: i => [...M.keys()][i] ?? null, get length() { return M.size; } };
  try { Object.defineProperty(window, 'localStorage', { value: faux, configurable: true }); } catch (e) { /* navigateur qui refuse : la vraie progression reste utilisée */ }
}

const Decouverte = (() => {
  const CLE = 'pattes-decouverte';
  let vu = {}; try { vu = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { /* tout reste à découvrir */ }
  let bulle = null, repos = 0, marche = 0, carte = null; // bulle affichée, secondes avant la suivante, secondes de course
  const garder_ = () => { try { localStorage.setItem(CLE, JSON.stringify(vu)); } catch (e) { /* oublié au rechargement */ } };
  const ancien = () => !vu.debut && memoire.parties > 0;
  const montre = k => ancien() || !!vu[k];
  function noter(k) { if (ancien() || vu[k]) return; vu[k] = 1; garder_(); }
  const touche = (doigt, clavier, pad) => (tactile ? doigt : manette ? pad : clavier);
  const autour = r => monstres.reduce((n, m) => n + (!m.mort && dist(m, heros) < r), 0);

  // Dans l'ordre d'importance. quand = le bon moment ; fait = le joueur a compris ; reste = secondes d'affichage au plus ; bouton = celui qu'on entoure
  const BULLES = {
    bouger: { quand: () => true, fait: () => marche > 0.9, reste: 60, texte: () => ['Tes armes attaquent toutes seules.', touche('Pose ton pouce à gauche et déplace-toi.', 'Déplace-toi avec Z Q S D ou les flèches.', 'Déplace-toi avec le stick gauche.')] },
    fruit: { quand: () => heros.vie < heros.vieMax * 0.7 && butins.some(b => b.k === 'soin'), fait: () => heros.vie > heros.vieMax * 0.9, reste: 6, texte: () => ['Tu es blessé.', 'Ramasse un fruit rose pour te soigner.'] },
    roulade: { bouton: 'roulade', quand: () => vu.bouger && zones.some(z => z.proprio && dist(z, heros) < 420), fait: () => heros.roule > 0, reste: 9, texte: () => ['Rouge au sol = danger.', `Sors de là, ou ${monArme === 'hibou' ? 'envole-toi' : 'roule à travers'} : ${touche('R', 'I ou Espace', '✕')}.`] },
    ultime: { bouton: 'chene', quand: () => vu.roulade && autour(520) >= 5, fait: () => heros.seve < 50, reste: 12, texte: () => [`Ton ultime est prêt : ${Ultime.nom()}.`, `Lance-le au milieu de la horde : ${touche('U', 'J ou clic', '◯')}.`] },
    chaine: { quand: () => rangChaine() > 0, fait: () => false, reste: 6, texte: () => ['La chaîne monte à chaque coup donné.', 'Tu frappes plus fort. Un gros coup reçu la casse.'] },
  };
  function maj(dt) {
    if (ancien() || etat !== 'jeu' || heros.mort || passage) return;
    if (heros.marche > 0) marche += dt; if (heros.roule > 0 && !bulle) noter('roulade'); if (vague > 5) noter('chiffres');
    if (bulle) { bulle.t += dt; const B = BULLES[bulle.k]; if (bulle.t > 1.2 && B.fait() || bulle.t > B.reste) { bulle = null; repos = 2.5; } return; }
    if ((repos -= dt) > 0 || banniere) return; const k = Object.keys(BULLES).find(k => !vu[k] && BULLES[k].quand()); if (!k) return;
    noter(k); bulle = { k, t: 0 }; Son.jouer('pret');
  }
  function dessiner(L, B, u) { // la phrase, au-dessus des boutons, et un cercle autour du bouton dont elle parle
    if (!bulle || etat !== 'jeu' || heros.mort) return; const D = BULLES[bulle.k], [a, b] = D.texte(), t = tactile ? Math.min(19, L / 21.5) : 23 * u, l = Math.min(L * 0.94, 640 * u), A = lignesDe(a, t, l - 34), Z = lignesDe(b, t, l - 34), n = A.length + Z.length, h = n * t * 1.3 + 22;
    const k = Math.min(1, bulle.t / 0.2), debout = tactile && B > L, w = Math.min(l, Math.max(...[...A, ...Z].map(s => g.measureText(s).width)) + 40), x = L / 2, y = B - (debout ? 168 : tactile ? 130 : 150 * u) - h / 2 + (1 - k) * 20;
    g.globalAlpha = k; g.fillStyle = '#ffd23f'; bande(x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, 17); g.fillStyle = 'rgba(48,28,12,.94)'; bande(x - w / 2, y - h / 2, w, h, 14);
    [...A.map(s => [s, '#fff']), ...Z.map(s => [s, '#ffe14d'])].forEach(([s, c], i) => ecrire(s, x, y - h / 2 + 11 + (i + 0.5) * t * 1.3, t, c, 'center', 0.12)); g.globalAlpha = 1;
    const c = D.bouton && cases.find(q => q.a === D.bouton); if (c) { const p = temps * 1.4 % 1; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(c.x, c.y, c.r + 9, 0, TAU); g.stroke(); g.globalAlpha = 1 - p; g.beginPath(); g.arc(c.x, c.y, c.r + 9 + 26 * p, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  }
  // Écran des cartes : au début, quatre cartes et rien d'autre. Une seule nouveauté par écran.
  const CARTES = {
    cartes: [() => true, 'Prends une arme ou un bonus. Il dure toute la partie.'],
    fusion: [() => Object.values(armes).some(n => n >= 3), 'Nouveau : au niveau 5, deux armes peuvent fusionner.'],
    voies: [() => vu.choix > 3, 'Nouveau : 5 cartes de la même couleur débloquent une carte forte.'],
    changer: [() => vu.choix > 5, 'Nouveau : si rien ne te plaît, change les cartes.'],
  };
  function choixOuvert(change) {
    const E = $('choix'); let phrase = ''; if (!ancien() && !change && carte !== niveauChat) { carte = niveauChat; vu.choix = (vu.choix || 0) + 1; garder_(); const k = Object.keys(CARTES).find(k => !vu[k] && CARTES[k][0]()); if (k) { noter(k); phrase = CARTES[k][1]; } }
    for (const k of ['fusion', 'voies', 'changer']) E.classList.toggle('sans-' + k, !montre(k)); $('conseil').textContent = phrase; $('conseil').hidden = !phrase;
  }
  function debut() { bulle = null; repos = 0.6; marche = 0; carte = null; if (!ancien()) { vu.debut = 1; garder_(); } }
  function titre() { const neuf = !ancien() && !memoire.parties; document.body.classList.toggle('nouveau', neuf); }
  function fin() { const premiere = !ancien() && !vu.fin; if (premiere) noter('fin'); titre(); return premiere ? 'Même en perdant, chaque niveau te donne un point. Dépense-les dans l\'arbre : tu repartiras plus fort.' : ''; }
  return { montre, noter, maj, dessiner, choixOuvert, debut, titre, fin, ancien, get bulle() { return bulle && bulle.k; } };
})();
const montre = Decouverte.montre;
