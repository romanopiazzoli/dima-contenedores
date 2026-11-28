// Dima Express · service worker: permite instalar la app y abrirla rápido.
// Los datos (Supabase) nunca se guardan aquí: siempre vienen en vivo.
const CACHE="dima-v1";
const BASE=["./","index.html","supabase-config.js","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  const propio=u.origin===location.origin, lib=u.host==="cdn.jsdelivr.net"||u.host.endsWith("fonts.googleapis.com")||u.host.endsWith("fonts.gstatic.com");
  if(!propio&&!lib)return; // Supabase y todo lo demás: directo a la red
  // primero la red (siempre la versión más nueva); si no hay conexión, la copia guardada
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:propio&&u.pathname.endsWith("index.html")}).then(m=>m||caches.match("index.html"))));
});
