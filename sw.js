// Guarda la app en el teléfono para que abra sin internet
const V='sapo-4261c3f980',LETRAS='sapo-letras-1',F=["./", "app.js", "contenido.js", "estilo.css", "logo-sapo.png", "icono-180.png", "icono-192.png", "icono-512.png", "manifest.webmanifest"],CSS='https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@700&family=Figtree:wght@400;500;600;700&family=Gochi+Hand&display=swap';
async function letras(){const c=await caches.open(LETRAS);if(await c.match(CSS))return;
  const r=await fetch(CSS);if(!r.ok)return;const t=await r.clone().text(),u=[...t.matchAll(/url\((https:[^)]+)\)/g)].map(x=>x[1]);
  await Promise.all(u.map(async x=>{const y=await fetch(x);if(y.ok)await c.put(x,y)}));await c.put(CSS,r)}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(F.map(f=>new Request(f,{cache:'reload'})));await letras().catch(()=>{});await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('sapo-')&&k!==V&&k!==LETRAS)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.origin===location.origin)e.respondWith((async()=>{const c=await caches.open(V);return await c.match(q.mode==='navigate'?'./':q,{ignoreSearch:true})||fetch(q)})());
  else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith((async()=>await(await caches.open(LETRAS)).match(q.url)||fetch(q))())});
