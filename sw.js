const prefix='meowmemo-'+self.registration.scope+'-',version=prefix+'1fd58ebdba481216'
const assets=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
const resolve=name=>new URL(name,self.registration.scope).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(assets.map(name=>new Request(resolve(name),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 let url=new URL(e.request.url);url.search=''
 const key=url.href===resolve('./')?resolve('index.html'):url.href
 if(!assets.some(name=>resolve(name)===key))return
 e.respondWith((async()=>{
  const hit=await (await caches.open(version)).match(key)
  return hit||fetch(e.request)
 })())
})
