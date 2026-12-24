// Le signal avant chaque grosse attaque. Il dépend de l'attaque et non du dessin du monstre :
// un « ! » au-dessus de l'attaquant, qui se remplit jusqu'au coup, et le contour de la zone redessiné par-dessus la horde.
// À charger après boss.js. Réglages : DANGER.
const DANGER = {
  degats: 10, long: 400, // une attaque est grosse à partir de ces dégâts de base, ou de cette longueur
  zones: 9,              // contours redessinés à la fois au plus, les plus proches du chat d'abord
  foncent: 2,            // monstres qui peuvent préparer une longue charge en même temps
};
const Danger = (() => {
  let dernierSon = 0;
  const charge = m => !m.c.petit && (m.c.fonce >= DANGER.long || !!m.c.ligne);
  const grosse = z => !z.fini && !(z.proprio && z.proprio.c.petit) && !(z.attend > 0) && !ZONES[z.k] && z.k !== 'anneau' && z.d - z.t > 0 && (z.degats >= DANGER.degats || z.proprio && (z.proprio.c.boss || z.proprio.c.elite) || z.k === 'rect' && z.long >= DANGER.long);
  const dessous = z => (z.k === 'rect' || z.k === 'cone' ? dansZone(z) : dist(heros, z) < z.r + heros.r * 0.4);
  const visible_ = (m, marge = 0) => Math.abs(m.x - cam.x) < vueL / 2 - marge && Math.abs(m.y - cam.y) < vueH / 2 - marge;
  // Une longue charge ne part que d'un monstre qu'on voit, et jamais plus de quelques-unes à la fois
  function peut(m) {
    if (m.c.petit || m.c.boss) return true; if (!visible_(m, 10)) return false;
    return !charge(m) || monstres.filter(o => o !== m && o.arme > 0 && charge(o)).length < DANGER.foncent;
  }
  const cache = m => !m.c.petit && !m.c.boss && !m.c.tireur && !visible_(m, 30);
  function annonce(m) { // appelée quand un monstre commence à préparer son coup
    if (m.c.petit || !m.zone || !grosse(m.zone) || temps - dernierSon < 0.5) return; dernierSon = temps; Son.jouer('alerte');
  }
  function tracer(z) {
    g.beginPath(); if (z.k === 'rect') g.rect(0, -z.large / 2, z.long, z.large); else if (z.k === 'cone') { g.moveTo(0, 0); g.arc(0, 0, z.r, -z.ouv / 2, z.ouv / 2); g.closePath(); } else g.arc(0, 0, z.r, 0, TAU);
  }
  function dessus() { // au-dessus des monstres, des effets et des chiffres
    if (etat === 'titre' || heros.mort) return; const L = zones.filter(grosse); let touche = false;
    if (L.length > DANGER.zones) L.sort((a, b) => dist(a, heros) - dist(b, heros));
    for (const z of L.slice(0, DANGER.zones)) {
      const k = borne(z.t / z.d, 0, 1), ici = dessous(z), vif = k > 0.75 && Math.floor(temps * 16) % 2; if (ici) touche = true;
      g.save(); g.translate(z.x, z.y); g.scale(1, 1 / PERSPECTIVE); g.rotate(z.angle || 0); g.lineJoin = 'round'; tracer(z);
      if (ici) { g.globalAlpha = 0.16 + 0.16 * k; g.fillStyle = '#ff1e1e'; g.fill(); }
      g.globalAlpha = 0.75; g.strokeStyle = '#4a0808'; g.lineWidth = 11; g.stroke(); g.globalAlpha = 1; g.strokeStyle = vif ? '#fff' : '#ff3b2e'; g.lineWidth = 5; g.stroke();
      if (z.k === 'rect' && z.proprio) { // des chevrons montrent le sens de la charge et accélèrent
        const pas = 120, e = z.large * 0.24; g.lineCap = 'round'; g.beginPath(); for (let x = (z.t * (150 + 420 * k)) % pas; x < z.long - 20; x += pas) { g.moveTo(x - e * 0.7, -e); g.lineTo(x, 0); g.lineTo(x - e * 0.7, e); }
        g.globalAlpha = 0.6; g.strokeStyle = '#4a0808'; g.lineWidth = 14; g.stroke(); g.globalAlpha = 0.95; g.strokeStyle = vif ? '#fff' : '#ffd23f'; g.lineWidth = 7; g.stroke();
      }
      g.restore();
    }
    for (const m of monstres) if (m.arme > 0 && !m.mort && !m.c.petit && (m.c.tireur || m.zone && grosse(m.zone))) {
      if (m.c.tireur) viseur(m); const haut = cam.y - vueH / 2 + vueH * (tactile && vueH > vueL ? 0.29 : 0.12) + (m.c.boss || m.c.elite ? 40 : 0), bord = vueL / 2 - 60; // le « ! » reste à l'écran, même si l'attaquant en dépasse
      point(borne(m.x, cam.x - bord, cam.x + bord), borne(m.y - m.z - m.h - (m.c.boss ? 10 : 34), haut, cam.y + vueH / 2 - 60), m.c.boss || m.c.elite ? 46 : m.c.tireur ? 27 : 36, 1 - m.arme / m.armeMax, m.c.tireur);
    }
    if (touche) { const r = 74 + 6 * Math.sin(temps * 20); g.globalAlpha = 1; g.strokeStyle = '#4a0808'; g.lineWidth = 12; g.beginPath(); g.ellipse(heros.x, heros.y, r, r / PERSPECTIVE, 0, 0, TAU); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); }
    g.globalAlpha = 1;
  }
  function viseur(m) { // les tireurs montrent où partiront leurs tirs
    const a = Math.atan2(heros.y - m.y, heros.x - m.x), k = 1 - m.arme / m.armeMax; g.lineCap = 'round'; g.setLineDash([2, 26]); g.lineDashOffset = -temps * 150; g.strokeStyle = '#ff3b2e'; g.lineWidth = 9; g.globalAlpha = 0.35 + 0.55 * k;
    for (const e of m.c.feu ? [-0.12, 0.12] : [-0.24, 0, 0.24]) { g.beginPath(); g.moveTo(m.x + Math.cos(a + e) * 60, m.y + Math.sin(a + e) * 54); g.lineTo(m.x + Math.cos(a + e) * 370, m.y + Math.sin(a + e) * 330); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1;
  }
  function point(x, y, r, k, leger) { // pastille « ! » qui se remplit de bas en haut
    const e = Math.min(1, k * 7) * (1 + 0.1 * Math.sin(temps * 22) * k); g.save(); g.translate(x, y); g.scale(e, e); g.fillStyle = '#4a0808'; g.beginPath(); g.arc(0, 0, r + 5, 0, TAU); g.fill(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = leger ? '#ffb02e' : '#ffd23f'; g.fill(); g.clip(); g.fillStyle = '#ff2a1c'; g.fillRect(-r, r - 2 * r * k, 2 * r, 2 * r * k); g.restore();
    ecrire('!', x, y + r * 0.06, r * 1.7 * Math.max(0.05, e), '#fff', 'center', 0.18);
  }
  return { peut, cache, annonce, dessus, grosse };
})();
