const V='meudia-v1',SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='lembretes'&&k!=='fontes').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.origin===location.origin){ // app: rede primeiro (pega a versão nova), cache se estiver sem internet
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));return}
  if(u.hostname.endsWith('googleapis.com')||u.hostname.endsWith('gstatic.com')){ // fontes
    e.respondWith(caches.open('fontes').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{c.put(e.request,n.clone());return n}))))}});
const hoje=()=>{const d=new Date(Date.now()-3*3600*1000);return d.toISOString().slice(0,10)};
async function lembrar(){const c=await caches.open('lembretes');const r=await c.match('/lembretes.json');if(!r)return;
  const itens=await r.json(),fr=await c.match('/avisados.json'),av=fr?await fr.json():[],h=hoje();
  for(const x of itens){if(x.data!==h||av.includes(x.k))continue;await self.registration.showNotification(x.t,{body:x.b,icon:'icon-192.png',badge:'icon-192.png',tag:x.k});av.push(x.k)}
  await c.put('/avisados.json',new Response(JSON.stringify(av.slice(-200))))}
self.addEventListener('periodicsync',e=>{if(e.tag==='lembretes')e.waitUntil(lembrar())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(cs=>cs.length?cs[0].focus():self.clients.openWindow('./')))});
