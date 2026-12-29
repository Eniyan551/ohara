// Cache only this reader's public HTML. Drive and Google requests bypass the cache.
const cacheName='ohara-shell-1';
const home=new URL('./',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.add(new Request(home,{cache:'reload'}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 url.search='';url.hash='';
 if(event.request.mode!=='navigate'||![home,home+'index.html'].includes(url.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  try{
   const response=await fetch(event.request);
   if(response.ok&&response.headers.get('content-type')?.includes('text/html')){
    try{await cache.put(home,response.clone())}catch{}
   }
   return response;
  }catch{return (await cache.match(home))||Response.error()}
 })());
});
