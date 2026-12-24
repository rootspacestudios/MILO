const C='milo-v4-4';
const SHELL=['./','./index.html','./styles.css','./app.js','./sync-config.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./milo-logo.png','./apple-touch-icon.png','./assets/cover.jpg','./assets/cover-math.jpg','./assets/cover-physics.jpg','./assets/cover-lit.jpg','./assets/cover-cs.jpg','./assets/cover-bio.jpg','./assets/cover-history.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
// Network first so updates reach users; falls back to cache when offline. Same-origin only.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(u.pathname.startsWith('/api/'))return; // sync calls always go to the network
 e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))))});
