const CACHE='pulse-case-v12-pathology-bank';
const CORE=['./','./index.html','./styles.css?v=12','./library.css?v=12','./cases.js?v=12','./case-authoring.js?v=12','./cases-medical.js?v=12','./cases-injury-toxicology.js?v=12','./cases-special-populations.js?v=12','./cases-resuscitation.js?v=12','./library.js?v=12','./app.js?v=12','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k.startsWith('pulse-case-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;const url=new URL(event.request.url);if(url.origin!==self.location.origin)return;event.respondWith(fetch(event.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(event.request,copy))}return r}).catch(()=>caches.match(event.request)))});

