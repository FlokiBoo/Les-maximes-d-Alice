// Bruitages fabriqués par le navigateur. Musiques : fichiers du dossier son/, composés pour le jeu (partitions dans composer.py).
const Son = (() => {
  const dernierSon = {}; // dans une horde, le même son ne part pas vingt fois à la fois
  let c, maitre, bruit, muet = false, suite = 0, pas = 0, danger = false;
  // Musiques : durée exacte de la boucle en secondes. Chaque fichier a 0,2 s de marge avant et après.
  const MARGE = 0.2, VOLUME = 1.1, PISTES = { titre: 91.42857, combat: 80, forge: 72.72727, gardien: 60 };
  const tampons = {}; // null = en chargement, false = fichier introuvable
  let sortie, fond = 'titre', actuelle = null, musiqueCoupee = false;
  try { musiqueCoupee = localStorage.getItem('essai-diablo-musique') === 'non'; } catch (e) { /* mémoire du navigateur refusée */ }
  function demarrer() {
    if (!c) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      c = new A();
      maitre = c.createGain(); maitre.gain.value = 0.55;
      const comp = c.createDynamicsCompressor();
      // Les gros coups font baisser un instant la musique, et rien ne sature à la sortie
      sortie = c.createDynamicsCompressor(); sortie.threshold.value = -5; sortie.knee.value = 4; sortie.ratio.value = 16; sortie.attack.value = 0.003; sortie.release.value = 0.2;
      maitre.connect(comp); comp.connect(sortie); sortie.connect(c.destination);
      bruit = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = bruit.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      suite = c.currentTime + 0.1;
      setInterval(musique, 120); choisirMusique();
    }
    if (c.state === 'suspended') c.resume().catch(() => {});
  }
  // ================= Musiques =================
  async function chargerMusique(nom) {
    if (nom in tampons) return;
    tampons[nom] = null;
    try {
      const r = await fetch(`son/${nom}.mp3`); if (!r.ok) throw new Error(r.status);
      const d = await r.arrayBuffer(); tampons[nom] = await new Promise((oui, non) => c.decodeAudioData(d, oui, non));
    } catch (e) { tampons[nom] = false; }
    choisirMusique();
  }
  // Fondu enchaîné vers la musique du moment ; le gardien passe devant tout le reste
  // Sur téléphone on ne garde en mémoire que la musique jouée : les quatre ensemble pèsent environ 100 Mo
  const leger = matchMedia('(pointer: coarse)').matches;
  function choisirMusique() {
    if (!c) return;
    const nom = musiqueCoupee || muet ? null : danger ? 'gardien' : fond;
    if (nom && !(nom in tampons)) chargerMusique(nom);
    if (nom && tampons[nom] === null) return; // la précédente continue pendant le chargement
    if (!musiqueCoupee && !leger) for (const n of fond === 'titre' ? ['combat'] : ['gardien']) if (!(n in tampons)) chargerMusique(n);
    if ((actuelle && actuelle.nom) === (nom && tampons[nom] ? nom : null)) return;
    const t = c.currentTime;
    if (actuelle) { const a = actuelle; a.g.gain.cancelScheduledValues(t); a.g.gain.setTargetAtTime(0, t, danger ? 0.12 : 0.4); a.s.stop(t + (danger ? 0.8 : 2.5)); actuelle = null; }
    if (!nom || !tampons[nom]) return;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = tampons[nom]; s.loop = true; s.loopStart = MARGE; s.loopEnd = MARGE + PISTES[nom];
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(VOLUME, t + (danger ? 0.15 : 0.9)); s.connect(g); g.connect(sortie); s.start(t, MARGE); actuelle = { nom, s, g };
    if (leger) for (const n in tampons) if (n !== nom && tampons[n]) delete tampons[n];
  }
  function env(t, vol, duree, attaque = 0.004) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attaque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    g.connect(maitre);
    return g;
  }
  function ton(f1, f2, duree, vol, type = 'sine', delai = 0, attaque) {
    if (!c) return;
    const t = c.currentTime + delai, o = c.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + duree);
    o.connect(env(t, vol, duree, attaque)); o.start(t); o.stop(t + duree + 0.02);
  }
  function souffle(f1, f2, duree, vol, q = 1, delai = 0, type = 'bandpass') {
    if (!c) return;
    const t = c.currentTime + delai, s = c.createBufferSource(), f = c.createBiquadFilter();
    s.buffer = bruit; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + duree);
    s.connect(f); f.connect(env(t, vol, duree, 0.02)); s.start(t, Math.random()); s.stop(t + duree + 0.02);
  }
  const jeu = {
    coup: () => { souffle(500, 2200, 0.17, 0.35, 1.4); },
    touche: () => { ton(190, 60, 0.13, 0.5, 'triangle'); souffle(2600, 700, 0.08, 0.35); },
    gros: () => { ton(120, 32, 0.55, 0.9); souffle(900, 90, 0.5, 0.7, 0.6, 0, 'lowpass'); ton(300, 70, 0.2, 0.3, 'square'); },
    enorme: () => { ton(85, 24, 1.3, 1); souffle(1400, 60, 1.2, 0.9, 0.5, 0, 'lowpass'); ton(220, 45, 0.5, 0.4, 'sawtooth'); },
    roulade: () => souffle(300, 1100, 0.24, 0.3, 0.9),
    lancer: () => { souffle(400, 1700, 0.3, 0.4, 2); ton(240, 420, 0.18, 0.18, 'triangle'); },
    racines: () => { souffle(200, 900, 0.6, 0.5, 1); ton(90, 220, 0.5, 0.35, 'sawtooth'); },
    eclate: () => { souffle(3800, 700, 0.26, 0.4, 0.8); [880, 1175, 1568].forEach((f, i) => ton(f, f, 0.22, 0.09, 'sine', i * 0.045)); },
    cristal: () => [1568, 2093, 2637, 3136].forEach((f, i) => ton(f, f * 0.98, 0.5, 0.1, 'sine', i * 0.04)),
    gland: () => { ton(1320, 1320, 0.09, 0.1, 'triangle'); ton(1760, 1760, 0.16, 0.1, 'triangle', 0.06); },
    mal: () => { ton(320, 90, 0.25, 0.5, 'sawtooth'); souffle(1200, 300, 0.15, 0.4); },
    eclair: () => { souffle(5000, 1500, 0.18, 0.35, 0.7); ton(1400, 200, 0.12, 0.15, 'square'); },
    tir: () => ton(700, 180, 0.3, 0.2, 'triangle'),
    potion: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, f, 0.3, 0.14, 'sine', i * 0.07)),
    alerte: () => { ton(988, 988, 0.1, 0.17, 'square'); ton(988, 988, 0.16, 0.17, 'square', 0.13); },
    pret: () => { ton(784, 784, 0.3, 0.13, 'triangle'); ton(1175, 1175, 0.5, 0.13, 'triangle', 0.1); },
    manche: () => [196, 196, 294, 392].forEach((f, i) => { ton(f, f, i === 3 ? 0.9 : 0.16, 0.22, 'sawtooth', i * 0.17, 0.02); ton(f / 2, f / 2, 0.3, 0.18, 'triangle', i * 0.17, 0.02); }),
    vague: () => [392, 523, 659].forEach((f, i) => ton(f, f, 0.6, 0.2, 'triangle', i * 0.12, 0.02)),
    boss: () => { ton(70, 45, 1.6, 0.7, 'sawtooth', 0, 0.2); ton(105, 60, 1.6, 0.5, 'sawtooth', 0.1, 0.2); },
    impact: () => { ton(150, 42, 0.16, 0.7, 'triangle'); souffle(3200, 500, 0.07, 0.4, 0.8); },
    niveau: () => [392, 523, 659, 784, 1047].forEach((f, i) => { ton(f, f, 0.5, 0.2, 'triangle', i * 0.07); ton(f / 2, f / 2, 0.5, 0.12, 'sawtooth', i * 0.07, 0.02); }),
    butin1: () => { ton(988, 988, 0.18, 0.14, 'triangle'); ton(1319, 1319, 0.3, 0.14, 'triangle', 0.08); },
    butin2: () => [784, 1175, 1568].forEach((f, i) => ton(f, f, 0.4, 0.15, 'triangle', i * 0.08)),
    butin3: () => { souffle(900, 5000, 0.5, 0.25, 0.8); [523, 784, 1047, 1319, 1568].forEach((f, i) => { ton(f, f, 0.9, 0.17, 'triangle', i * 0.09); ton(f * 2, f * 2, 0.7, 0.06, 'sine', i * 0.09); }); ton(98, 98, 1.3, 0.3, 'sine', 0, 0.05); },
    equiper: () => { souffle(1800, 4200, 0.1, 0.35, 3); ton(620, 930, 0.14, 0.2, 'square'); ton(1240, 1240, 0.35, 0.1, 'triangle', 0.07); },
    victoire: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => ton(f, f, 0.8, 0.2, 'triangle', i * 0.13)),
  };
  // Secours si les fichiers de musique ne se chargent pas : petite boucle de harpe, plus une basse et un tambour face au gardien
  const accords = [[0, 4, 7, 12], [-3, 0, 4, 9], [-7, -3, 0, 5], [-5, -1, 2, 7]];
  const motif = [0, 2, 1, 3, 2, 1, 3, 2];
  function musique() {
    if (!c || c.state !== 'running' || muet || musiqueCoupee || tampons[danger ? 'gardien' : fond] !== false) return;
    if (suite < c.currentTime) suite = c.currentTime + 0.05;
    const tempo = danger ? 0.17 : 0.24;
    while (suite < c.currentTime + 0.3) {
      const a = accords[Math.floor(pas / 16) % 4], n = pas % 8, d = suite - c.currentTime;
      if (n !== 5 || danger) ton(523.25 * 2 ** (a[motif[n]] / 12), 523.25 * 2 ** (a[motif[n]] / 12), 0.55, 0.055, 'triangle', d);
      if (n === 0) ton(130.8 * 2 ** (a[0] / 12), 130.8 * 2 ** (a[0] / 12), 1.1, 0.13, 'sine', d, 0.02);
      if (danger && n % 2 === 0) ton(110, 45, 0.18, 0.28, 'sine', d);
      if (!danger && pas % 37 === 0) { ton(2600, 3300, 0.09, 0.03, 'sine', d); ton(3100, 2500, 0.1, 0.03, 'sine', d + 0.13); }
      suite += tempo; pas++;
    }
  }
  return {
    demarrer,
    jouer(nom) { const t = performance.now(); if (t - (dernierSon[nom] || 0) < 55) return; dernierSon[nom] = t; if (c && !muet) try { jeu[nom](); } catch (e) { /* un son raté ne doit pas arrêter le jeu */ } },
    danger(v) { danger = v; choisirMusique(); },
    fond(nom) { fond = nom; choisirMusique(); },
    musiqueActive: () => !musiqueCoupee,
    basculerMusique() { musiqueCoupee = !musiqueCoupee; try { localStorage.setItem('essai-diablo-musique', musiqueCoupee ? 'non' : 'oui'); } catch (e) { /* réglage perdu au rechargement */ } choisirMusique(); return !musiqueCoupee; },
    piste: () => (actuelle ? actuelle.nom : null),
    couper() { muet = !muet; if (maitre) maitre.gain.value = muet ? 0 : 0.55; choisirMusique(); return muet; },
    pause(v) { if (c) (v ? c.suspend() : c.resume()).catch(() => {}); },
  };
})();
