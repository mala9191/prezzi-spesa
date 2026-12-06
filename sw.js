const CACHE='prezzi-spesa-v2';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const url=new URL(r.url);
  if(url.origin!==location.origin){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res}).catch(()=>m)));
    return;
  }
  e.respondWith(new Promise(resolve=>{
    let done=false;
    const fromCache=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'));
    const t=setTimeout(()=>{fromCache().then(m=>{if(m&&!done){done=true;resolve(m)}})},2500);
    fetch(r).then(res=>{clearTimeout(t);if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}if(!done){done=true;resolve(res)}})
      .catch(()=>{clearTimeout(t);fromCache().then(m=>{if(!done){done=true;resolve(m||Response.error())}})});
  }));
});
