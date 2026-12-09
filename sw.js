// 缓存只管理本应用前缀和作用域，完全独立于 localStorage 存档。
const IMPRINT='4bbe93246e75b1de';
const prefix='garden-english-adventure:'+self.registration.scope+':';
const cacheName=prefix+IMPRINT;
const page=new URL('index.html',self.registration.scope).href;
const files=["assets/index-B3OZbmXo.css","assets/index-Bm7uuB8p.js","garden.webp","icon-192.png","icon-512.png","index.html","manifest.webmanifest"].map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const list=await caches.keys();
  await Promise.all(list.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{
  if(event.data==='ACTIVATE_GARDEN_UPDATE')event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(!url.href.startsWith(self.registration.scope) || url.href===new URL('sw.js',self.registration.scope).href)return;
  if(event.request.mode!=='navigate'&&!files.includes(url.href))return;
  // 整个版本原子缓存。等待新版激活前仍用同一版的 HTML 和散列资源。
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    return (await cache.match(event.request.mode==='navigate'?page:event.request)) ?? fetch(event.request);
  })());
});
