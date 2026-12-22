const scope=self.registration.scope;
const key='ceso-cny-2027:'+scope+'v1';
const page=new URL('index.html',scope).href;
const assets=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(path=>new URL(path,scope).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url);
  url.hash=url.search='';
  const dest=url.href===scope?page:url.href;
  if(req.method!=='GET'||!assets.includes(dest))return;
  event.respondWith((async()=>{
    const c=await caches.open(key);
    try{
      const res=await fetch(req);
      if(!res.ok)throw Error();
      await c.put(dest,res.clone()).catch(()=>{});
      return res;
    }catch{return await c.match(dest)||Response.error()}
  })())
});
