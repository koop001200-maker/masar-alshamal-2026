// Network first (so updates arrive), saved copy when offline or slow.
const C='masar-v1',FONTS='https://fonts.googleapis.com/css2?family=Readex+Pro:wght@500;700&family=IBM+Plex+Sans+Arabic:wght@400;600&display=swap';
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);
await c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png']);
try{const r=await fetch(FONTS);const t=await r.clone().text();await c.put(FONTS,r);
await Promise.allSettled([...t.matchAll(/url\((https:[^)]+)\)/g)].map(m=>c.add(m[1])))}catch(_){}
self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(q.url).then(m=>m||fetch(q)));return}
if(u.origin!==location.origin)return;
const key=q.mode==='navigate'?'./':q;
const net=fetch(q).then(async r=>{if(r.ok){const c=await caches.open(C);await c.put(key,r.clone())}return r});
e.respondWith((async()=>{const saved=await caches.match(key);if(!saved)return net;
try{return await Promise.race([net,new Promise((_,x)=>setTimeout(x,4000))])}catch(_){return saved}})());
e.waitUntil(net.catch(()=>{}))});
