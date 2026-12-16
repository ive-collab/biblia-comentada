importScripts('./archivos.js')
const prefix='biblia-comentada:'+self.registration.scope+':',name=prefix+'pdf-only-v1'
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return
 const k=r.mode==='navigate'&&!new URL(r.url).pathname.toLowerCase().endsWith('.pdf')?'./index.html':r
 e.respondWith(caches.open(name).then(async c=>(await c.match(k))||fetch(r)))
})
