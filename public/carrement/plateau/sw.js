/* Carrément, mode parcours hors ligne : tout est gardé à la première visite. Réseau d'abord (3 s au plus), sinon la copie gardée.
   Police et icônes : copie gardée d'abord. Changer V quand l'un d'eux change. */
const V='troiscoup-2',FIXES=['rubik.woff2','icone-192.png','icone-512.png'];
const TOUT=['index.html','questions.js','../surprises.js','manifest.json','../../menu.js','../../adresse.js',...FIXES];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(TOUT.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('troiscoup-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(!TOUT.some(f=>new URL(f,location).pathname===u.pathname))return;
  e.respondWith((async()=>{
    const c=await caches.open(V),garde=await c.match(u.pathname);
    if(garde&&FIXES.some(f=>u.pathname.endsWith('/'+f)))return garde;
    const reseau=fetch(e.request).then(r=>{if(r.ok&&!r.redirected)e.waitUntil(c.put(u.pathname,r.clone()));return r});
    if(!garde)return reseau;
    return Promise.race([reseau.then(r=>r.ok?r:garde),new Promise(f=>setTimeout(f,3000,garde))]).catch(()=>garde);
  })());
});
