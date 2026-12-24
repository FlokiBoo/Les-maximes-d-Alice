'use strict';
// Tenues du chat selon le biome. À charger après biomes.js et boutique.js. Un skin acheté et porté passe toujours avant.
// Images : img/<biome>_<pose>.webp, même pied et même largeur que la pose d'origine. En ligne elles sont rangées dans un paquet par classe,
// img/t_<biome>_<classe>.js (sources/salves/telephone/paquets.py) ; sans paquet, le jeu prend les images une par une.
const POSES_TENUES = { // poses de chaque personnage ; pour un nouveau personnage : une ligne ici et ses images
  maillet: 'h_idle h_up h_hit h_roll r1 r2 r3 r4 r5 r6 a_arme a_cri a_fin a_saut a_sol a_tour d_idle d_up d_hit d1 d2 d3'.split(' '),
  arc: 'c_idle c1 c2 c3 c4 c5 c6 c_vise c_tir c_saut c_cri c_roll e_idle e1 e2 e3 e_vise e_tir'.split(' '),
  baton: 'f_idle f1 f2 f3 f4 f5 f6 f_vise f_tir f_saut f_cri f_roll q_idle q1 q2 q3 q_vise q_tir'.split(' '),
  hibou: 'hb_idle hb1 hb2 hb3 hb4 hb5 hb6 hb_vise hb_tir hb_vol1 hb_vol2 hb_cri hb_sol hd_idle hd1 hd2 hd3 hd_tir'.split(' '),
};
const COSTUMES = { jarl: ['maillet'], archimage: ['baton'], fumee: ['maillet', 'arc', 'baton', 'hibou'], ocean: ['maillet', 'arc', 'baton', 'hibou'], jungle: ['maillet', 'arc', 'baton', 'hibou'], neons: ['maillet', 'arc', 'baton', 'hibou'], plage: ['maillet', 'arc', 'baton', 'hibou'], clairiere: ['maillet', 'arc', 'baton', 'hibou'], forge: ['maillet', 'arc', 'baton', 'hibou'], ciel: ['maillet', 'arc', 'baton', 'hibou'], neige: ['maillet', 'arc', 'baton', 'hibou'], desert: ['maillet', 'arc', 'baton', 'hibou'] }; // biome -> personnages qui y ont une tenue ; jarl et archimage = skins de la boutique, en jeux d'images complets

const Tenues = (() => {
  const pretes = {}, enRoute = {}, paquets = {}; let voulu = '', mises = {}; // pretes : tenue -> pose -> [dessin, version blanche] ; mises : pose -> [avant, pendant]
  const blanchir = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return c; };
  const costume = n => { const s = skin(); if (s) return Boutique.SKINS[s].dessine ? { b: s, L: POSES_TENUES[monArme], cle: s + ':' + monArme } : null; const b = ARENES[n % ARENES.length].biome, L = (COSTUMES[b] || []).includes(monArme) && POSES_TENUES[monArme]; return L ? { b, L, cle: b + ':' + monArme } : null; };
  const skin = () => Boutique.donnees().portes.find(k => Boutique.SKINS[k].classe === monArme);
  const paquet = (cle, P) => { paquets[cle] = P; };
  const ouvrirPaquet = cle => new Promise(fin => { const e = document.createElement('script'); e.src = `img/t_${cle.replace(':', '_')}.js`; e.onload = e.onerror = () => { e.remove(); const P = paquets[cle]; delete paquets[cle]; fin(P); }; document.head.append(e); });
  function charger({ b, L, cle }) {
    if (enRoute[cle]) return; const jeton = enRoute[cle] = {};
    ouvrirPaquet(cle).then(P => Promise.all(L.map(async p => { const i = new Image(); i.src = P ? 'data:image/webp;base64,' + P[p] : `img/${b}_${p}.webp`; await i.decode(); return [p, [i, blanchir(i)]]; })))
      .then(R => { if (enRoute[cle] === jeton) { pretes[cle] = Object.fromEntries(R); mettre(); } }).catch(() => { if (enRoute[cle] === jeton) delete enRoute[cle]; }); // sans réseau : le chat garde sa tenue
  }
  function mettre() { const T = pretes[voulu]; for (const p in T) if (!mises[p]) { mises[p] = [[img[p], blanc[p]], T[p]]; [img[p], blanc[p]] = T[p]; } }
  function oter() { for (const p in mises) { const [avant, pendant] = mises[p]; if (img[p] === pendant[0]) [img[p], blanc[p]] = avant; } mises = {}; }
  function changer(n) { // charge la tenue de cette carte et de la suivante, oublie les autres
    oter(); const ici = costume(n), apres = costume(n + 1); voulu = ici ? ici.cle : '';
    for (const k in enRoute) if (![ici, apres].some(C => C && C.cle === k)) { delete enRoute[k]; delete pretes[k]; }
    for (const C of [ici, apres]) if (C) charger(C); mettre();
  }
  return { changer, oter, paquet, get porte() { return Object.keys(mises).length; } };
})();
{ const batir0 = batir; batir = function (n) { Tenues.changer(n); batir0(n); setTimeout(() => Tenues.changer(n)); }; } // une 2e fois : au départ d'une partie, la boutique rhabille le chat juste après
for (const k of ['ouvrir', 'porter', 'acheter', 'restaurer', 'habiller']) { const f = Boutique[k]; Boutique[k] = (...a) => { Tenues.oter(); return f(...a); }; } // la boutique repart toujours des dessins d'origine
