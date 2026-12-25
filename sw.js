const APP='londres-app-v13',TILES='londres-tiles-v1',ROUTES='londres-routes-v1';
const SHELL=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','regalo-carta.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>![APP,TILES,ROUTES].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function trim(name,max){const c=await caches.open(name);const ks=await c.keys();for(let i=0;i<ks.length-max;i++)await c.delete(ks[i])}
async function cacheFirst(req,name,max){const c=await caches.open(name);const hit=await c.match(req);if(hit)return hit;try{const r=await fetch(req);if(r.ok||r.type==='opaque'){c.put(req,r.clone());trim(name,max)}return r}catch(e){return hit||Response.error()}}
async function netFirst(req){const c=await caches.open(APP);try{const r=await fetch(req,{cache:'no-cache'});if(r.ok)c.put(req,r.clone());return r}catch(e){return (await c.match(req))||(await c.match('index.html'))}}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.hostname.endsWith('tile.openstreetmap.org'))return e.respondWith(cacheFirst(e.request,TILES,3000));
 if(u.hostname==='routing.openstreetmap.de')return e.respondWith(cacheFirst(e.request,ROUTES,300));
 if(u.origin===self.location.origin)return e.respondWith(netFirst(e.request));
});
