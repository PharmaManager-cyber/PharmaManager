// Service worker PharmaManager : l'application s'ouvre même sans réseau (les données se resynchronisent au retour du réseau).
const V='pm-v2';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','firebase-config.js','firebase-shim.js','seed-defaults.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const ok=u.origin===location.origin||/gstatic\.com|fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.hostname);
  if(!ok)return;
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):undefined))));
});

// Notifications Web Push (envoyées par le relais du NAS)
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){d={title:'PharmaManager',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'PharmaManager',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
