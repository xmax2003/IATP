/* Réseau d'abord (4 s), sinon la copie gardée : la dernière édition ouverte reste lisible sans réseau. */
const C='iatp-2',BASE=['./','index.html','manifest.webmanifest','icones/icone-192.png','img/mur.webp','img/station-large.webp','img/station-haut.webp','editions/index.json'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(BASE);
  try{const d=(await (await c.match('editions/index.json')).json()).sort().pop();await c.add('editions/'+d+'.json')}catch{}
  self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await clients.claim()})()));
const reseau=async r=>{const rep=await fetch(r);if(rep.ok||rep.type==='opaque'){const c=await caches.open(C);await c.put(r,rep.clone())}return rep};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const police=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!police)return;
  const net=reseau(r);e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{const garde=await caches.match(r,{ignoreVary:true});if(!garde)return net;if(police)return garde;
    return Promise.race([net.catch(()=>garde),new Promise(f=>setTimeout(f,4000,garde))])})())});
