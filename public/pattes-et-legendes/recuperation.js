// Code de récupération : un code court retrouve la progression sur un autre navigateur.
// Rien n'est envoyé en ligne tant que le joueur n'a pas ouvert « Mon code » ; ensuite chaque sauvegarde du jeu part aussi en ligne.
// Le jeu appelle Recuperation.installer({...}) une fois au départ, puis Recuperation.garder() après chaque sauvegarde (voir LISEZMOI.md).
const Recuperation = (() => {
  const RANGEMENT = 'pattes-code', DELAI = 1500, objet = v => v !== null && typeof v === 'object' && !Array.isArray(v), copie = v => JSON.parse(JSON.stringify(v));
  let jeu = null, lien = null; // lien = { code, version, ligne, vu } ; ligne : dernière copie connue de ce qui est en ligne, vu : la dernière que le jeu a reçue ou envoyée
  let minuteur = 0, enCours = null, encore = false, aAppliquer = false;

  // ================= Fusion de deux progressions =================
  // Nombre : le plus grand. Vrai/faux : vrai. Liste : réunion. Objet : clé par clé. Texte (ex. skin porté) : le choix fait ici s'il a changé, sinon celui en ligne.
  // Un nouveau champ (Glands, achats...) est donc pris en charge sans rien ajouter ici.
  // La boutique (gagne, cagnotte, achats, maj) : le plus grand total gagné, tous les achats, moins la plus grosse dépense. Un achat fait ailleurs n'est donc ni perdu ni remboursé.
  // Le reste (skins portés, choix) vient du dernier appareil utilisé. Seule la date diffère : rien à renvoyer.
  const bourse = v => objet(v) && typeof v.gagne === 'number' && typeof v.cagnotte === 'number';
  function fondreBourse(ici, ligne) {
    const r = { ...((+ici.maj || 0) > (+ligne.maj || 0) ? ici : ligne) }; r.gagne = Math.max(ici.gagne, ligne.gagne); r.achats = [...new Set([...(ligne.achats || []), ...(ici.achats || [])])];
    r.cagnotte = Math.max(0, r.gagne - Math.max(ici.gagne - ici.cagnotte, ligne.gagne - ligne.cagnotte)); return pareil({ ...r, maj: 0 }, { ...ligne, maj: 0 }) ? ligne : r;
  }
  function fondreValeur(ici, ligne, base) {
    if (ici === undefined || ici === null) return ligne; if (ligne === undefined || ligne === null) return ici;
    if (typeof ici === 'number' && typeof ligne === 'number') return Math.max(ici, ligne);
    if (typeof ici === 'boolean' && typeof ligne === 'boolean') return ici || ligne;
    if (Array.isArray(ici) && Array.isArray(ligne)) return [...new Set([...ligne, ...ici])];
    if (bourse(ici) && bourse(ligne)) return fondreBourse(ici, ligne);
    if (objet(ici) && objet(ligne)) { const r = {}; for (const k of new Set([...Object.keys(ligne), ...Object.keys(ici)])) r[k] = fondreValeur(ici[k], ligne[k], objet(base) ? base[k] : undefined); return r; }
    return ici !== base ? ici : ligne;
  }
  function fondre(ici, ligne, base) {
    if (!ligne) return copie(ici); if (!ici) return copie(ligne);
    const ei = +ici.ere || 0, el = +ligne.ere || 0; if (ei !== el) return copie(ei > el ? ici : ligne); // remise à zéro générale : l'ancienne ère ne compte plus
    const r = fondreValeur(ici, ligne, base);
    // L'arbre ne se mélange pas : la version d'arbre la plus récente, puis le dernier arbre modifié
    const a = (+ici.v || 0) !== (+ligne.v || 0) ? ((+ici.v || 0) > (+ligne.v || 0) ? ici : ligne) : (+ici.maj || 0) > (+ligne.maj || 0) ? ici : ligne;
    for (const k of ['v', 'maj', 'arbre']) if (a[k] === undefined) delete r[k]; else r[k] = a[k];
    return copie(r);
  }
  // Même contenu, quel que soit l'ordre des clés (la base les range à sa façon)
  const texteTrie = v => JSON.stringify(v, (k, x) => (objet(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
  const pareil = (a, b) => texteTrie(a) === texteTrie(b);

  // ================= Échanges avec la base =================
  async function appeler(nom, corps, vite) {
    const r = await fetch(`${jeu.adresse}/rest/v1/rpc/pattes_${nom}`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: jeu.cle }, body: JSON.stringify(corps), keepalive: !!vite, signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(`Sauvegarde en ligne : ${r.status}`); return r.json();
  }
  function noterLien() { try { if (lien) localStorage.setItem(RANGEMENT, JSON.stringify(lien)); else localStorage.removeItem(RANGEMENT); } catch (e) { /* stockage refusé : le code est à retaper à la prochaine visite */ } }
  // Pendant une partie on ne touche pas à l'arbre du joueur : ce qui vient d'ailleurs attend la fin
  function appliquer() { if (!lien || !aAppliquer || jeu.occupe()) return; aAppliquer = false; const m = fondre(jeu.lire(), lien.ligne, lien.vu); lien.vu = lien.ligne; noterLien(); jeu.recevoir(m); }
  function recevoirLigne(r) { lien.version = r.version; lien.ligne = r.donnees; aAppliquer = true; noterLien(); }

  async function envoyer(vite) {
    for (let essai = 0; lien && essai < 5; essai++) {
      const suivi = lien, d = fondre(jeu.lire(), lien.ligne, lien.vu); if (pareil(d, lien.ligne)) return 'ok';
      const r = await appeler('garder', { code: lien.code, version: lien.version, donnees: d }, vite); if (lien !== suivi) return 'ok'; // un autre code a été entré entre-temps
      if (r.etat === 'ok') { lien.version = r.version; lien.ligne = d; if (!aAppliquer) lien.vu = d; noterLien(); return 'ok'; }
      if (r.etat === 'conflit') { recevoirLigne(r); continue; }
      if (r.etat === 'inconnu') { lien = null; noterLien(); }
      return r.etat;
    }
    return 'attente';
  }
  async function actualiser() {
    const suivi = lien; if (!suivi) return; const r = await appeler('lire', { code: suivi.code }); if (lien !== suivi) return;
    if (r.etat === 'ok') { if (r.version !== lien.version) recevoirLigne(r); } else if (r.etat === 'inconnu') { lien = null; noterLien(); }
  }
  // Un seul échange à la fois ; une demande arrivée pendant un échange en relance un. Hors ligne, rien n'est perdu : la prochaine sauvegarde ou visite renvoie tout.
  function synchroniser({ lire = false, vite = false } = {}) {
    clearTimeout(minuteur); minuteur = 0; if (!lien) return Promise.resolve(); if (enCours) { encore = true; return enCours; }
    enCours = (async () => { try { if (lire) await actualiser(); appliquer(); await envoyer(vite); appliquer(); } catch (e) { /* hors ligne */ } finally { enCours = null; if (encore) { encore = false; garder(); } } })();
    return enCours;
  }
  function garder() { if (!lien) return; clearTimeout(minuteur); minuteur = setTimeout(synchroniser, DELAI); }

  async function creer() {
    if (lien) return 'ok'; const d = copie(jeu.lire()), r = await appeler('creer', { donnees: d });
    if (r.etat === 'ok') { lien = { code: r.code, version: r.version, ligne: d, vu: d }; noterLien(); garder(); } return r.etat;
  }
  // Accents, minuscules, espaces et tirets oubliés sont acceptés : « renard gland mousse 4827 »
  function ranger(saisie) { const m = saisie.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().match(/[A-Z]+|\d+/g) || []; return m.length === 4 && /^\d{4}$/.test(m[3]) && m.slice(0, 3).every(x => /^[A-Z]+$/.test(x)) ? m.join('-') : null; }
  async function retrouver(saisie) {
    const code = ranger(saisie); if (!code) return 'forme'; if (lien && lien.code === code) { await synchroniser({ lire: true }); return 'deja'; }
    const r = await appeler('lire', { code }); if (r.etat !== 'ok') return r.etat;
    lien = { code, version: r.version, ligne: r.donnees, vu: copie(jeu.lire()) }; // vu = ici : pour un choix (skin porté), celui du code l'emporte
    aAppliquer = true; noterLien(); appliquer(); garder(); return 'ok';
  }

  // ================= Écran « Mon code » =================
  const MESSAGES = {
    ok: 'Progression retrouvée ! Cet appareil suit maintenant ce code.', deja: 'Cet appareil suit déjà ce code. Tout est à jour.',
    forme: 'Un code, c\'est trois mots et quatre chiffres, comme RENARD-GLAND-MOUSSE-4827.', inconnu: 'Ce code n\'existe pas. Vérifie chaque mot et les chiffres.',
    attente: 'Trop d\'essais. Réessaie dans une heure.', refus: 'La sauvegarde en ligne a refusé cette progression.', ligne: 'Pas de connexion à la sauvegarde en ligne. Ta progression reste sur cet appareil.',
  };
  let ecran = null, ouvreur = null, avant = null;
  const el = i => ecran.querySelector('#' + i);
  function dire(t, mal) { el('rcMessage').textContent = t; el('rcMessage').classList.toggle('mal', !!mal); }
  function montrerCode() { el('rcCode').textContent = lien ? lien.code : '…'; el('rcCopier').disabled = !lien; }
  function creerEcran() {
    ecran = document.createElement('section'); ecran.id = 'recuperation'; ecran.hidden = true; ecran.setAttribute('aria-label', 'Code de récupération');
    ecran.innerHTML = `<div class="panneau">
      <h2>Mon code</h2>
      <p>Note-le : il rend tes points et ton arbre sur un autre appareil. Un code perdu ne se retrouve pas, et celui qui l'a peut jouer ta progression.</p>
      <output id="rcCode">…</output>
      <button id="rcCopier" type="button" disabled>Copier mon code</button>
      <form id="rcForme"><label for="rcSaisie">J'ai déjà un code</label>
        <input id="rcSaisie" type="text" maxlength="60" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="RENARD-GLAND-MOUSSE-4827">
        <button id="rcValider" class="second" type="submit">Retrouver ma progression</button></form>
      <p id="rcMessage" role="status"></p>
      <button id="rcRetour" class="second" type="button">Retour</button></div>`;
    document.body.append(ecran);
    el('rcRetour').onclick = fermer;
    el('rcCopier').onclick = async () => { try { await navigator.clipboard.writeText(lien.code); dire('Code copié. Garde-le dans tes notes.'); } catch (e) { getSelection().selectAllChildren(el('rcCode')); dire('Le code est sélectionné : copie-le à la main.'); } };
    el('rcForme').onsubmit = async e => {
      e.preventDefault(); const b = el('rcValider'); if (b.disabled) return; b.disabled = true; dire('Recherche…'); let r; try { r = await retrouver(el('rcSaisie').value); } catch (x) { r = 'ligne'; }
      b.disabled = false; const bon = r === 'ok' || r === 'deja'; dire(MESSAGES[r] || MESSAGES.ligne, !bon); if (bon) { el('rcSaisie').value = ''; montrerCode(); el('rcRetour').focus(); }
    };
    // Le jeu écoute le clavier sur toute la page : M y coupe la musique, Q et D changent de bouton. Pas pendant la saisie.
    addEventListener('keydown', e => { if (ecran.hidden) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fermer(); } else if (e.target === el('rcSaisie')) { e.stopImmediatePropagation(); if (e.key === 'ArrowDown') { e.preventDefault(); el('rcValider').focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); el('rcCopier').focus(); } } }, true);
  }
  async function ouvrir() {
    if (!ecran) creerEcran(); if (!ecran.hidden) return; avant = document.querySelector(jeu.derriere); if (avant) avant.hidden = true;
    ecran.hidden = false; montrerCode(); dire(''); el('rcRetour').focus();
    if (lien) { await synchroniser({ lire: true }); montrerCode(); if (lien) return; }
    let r; try { r = await creer(); } catch (e) { r = 'ligne'; } montrerCode(); if (r !== 'ok') { el('rcCode').textContent = 'Indisponible'; dire(MESSAGES[r] || MESSAGES.ligne, true); }
  }
  function fermer() { ecran.hidden = true; if (avant) avant.hidden = false; if (ouvreur) ouvreur.focus(); }

  function installer(o) {
    jeu = { occupe: () => false, derriere: '#ecran', ...o };
    try { const l = JSON.parse(localStorage.getItem(RANGEMENT)); if (l && typeof l.code === 'string' && objet(l.ligne)) lien = l; } catch (e) { /* pas de code sur ce navigateur */ }
    if (jeu.apres) { ouvreur = document.createElement('button'); ouvreur.id = 'voirCode'; ouvreur.type = 'button'; ouvreur.className = 'second'; ouvreur.textContent = 'Mon code'; ouvreur.onclick = ouvrir; document.querySelector(jeu.apres).after(ouvreur); }
    aAppliquer = !!lien; synchroniser({ lire: true });
    addEventListener('online', () => synchroniser({ lire: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) synchroniser({ lire: true }); else if (minuteur) synchroniser({ vite: true }); });
  }
  return { installer, garder, synchroniser, ouvrir, retrouver, fondre, ranger, get code() { return lien && lien.code; } };
})();
