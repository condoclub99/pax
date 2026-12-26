// Pax service worker: fresh news when online, the last edition when offline.
const V="pax-v10";
const CORE=["./","index.html","app.js","editions.json","manifest.json","icon-192.png","icon-512.png","apple-touch-icon.png","art/melencolia.jpg","art/primavera.jpg","art/jerome.jpg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const keyOf=u=>{const x=new URL(u);x.search="";return x.toString()};
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  const feed=u.hostname==="raw.githubusercontent.com"&&u.pathname.endsWith(".json");
  const fresh=feed||(u.origin===location.origin&&(r.mode==="navigate"||/\.(html|json|js)$/.test(u.pathname)||u.pathname.endsWith("/")));
  if(fresh){ // network first, so every edition is current; cache keyed without the cache-busting query
    e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(keyOf(r.url),c))}return res}).catch(()=>caches.match(keyOf(r.url)).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):Response.error()))));
    return;
  }
  const media=r.destination==="image"||r.destination==="font"||r.destination==="style"||u.pathname.startsWith("/art/");
  if(media){ // cache first for paintings, photos and fonts
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
  }
});
