// Appelée une fois par jour par Vercel (vercel.json) : l'offre gratuite de Supabase met en pause une base restée une semaine sans activité.
// Mêmes adresse et clé publique que dans salves.js ; cette clé n'ouvre que les 4 fonctions de recuperation/base.sql.
const ADRESSE = 'https://bdococnrnpwrsowamqoh.supabase.co', CLE = 'sb_publishable_WnV2H5pqF8wBERdf4WdL6g_Mi26wzOl';

export default async function reveil(req, res) {
  try {
    const r = await fetch(`${ADRESSE}/rest/v1/rpc/pattes_reveil`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: CLE }, body: '{}' });
    res.status(r.ok ? 200 : 502).json({ eveillee: r.ok });
  } catch (e) {
    res.status(502).json({ eveillee: false });
  }
}
