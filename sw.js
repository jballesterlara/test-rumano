// Red primero (así llegan las actualizaciones) y copia guardada si no hay conexión o tarda más de 3 s.
const CACHE="test-rumano-1", FILES=["./","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("test-rumano-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  const key=e.request.mode==="navigate"?"./":e.request;
  const net=fetch(e.request,{cache:"no-cache"}).then(async r=>{if(r.ok&&!r.redirected)await (await caches.open(CACHE)).put(key,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const saved=await caches.match(key);
    if(!saved)return net;
    const late=new Promise(r=>setTimeout(r,3000,saved));
    return Promise.race([net.then(r=>r.ok?r:saved).catch(()=>saved),late]);
  })());
});
