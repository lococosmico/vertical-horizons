const CACHE='vh-climbing-shell-v20-assessment-route-sketch-history';
const SHELL=['./','./index.html','./styles.css?v=20261230-community-sketch-history','./assets/app.js?v=20261230-community-sketch-history','./manifest.webmanifest','./icon.svg','../assets/i18n.js?v=20261230-community-sketch-history','../assets/i18n.css','../../img/logo.jpg','../../img/moulinette-outdoor.jpg','../../img/aventures.jpg'];
const LIBRARY_ASSETS=[
 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
];
const FRESH_ASSETS=['./assets/app.js?v=20261230-community-sketch-history','../assets/i18n.js?v=20261230-community-sketch-history'].map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(SHELL);
 await Promise.all(LIBRARY_ASSETS.map(async url=>{try{const response=await fetch(url,{mode:'cors'});if(response.ok&&response.type!=='opaque')await cache.put(url,response);}catch(error){console.warn('Optional offline library cache failed',url,error);}}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('vh-climbing-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(LIBRARY_ASSETS.includes(request.url)){
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(request))||fetch(request)));
  return;
 }
 if(FRESH_ASSETS.includes(request.url)){
  event.respondWith(fetch(request).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
   return response;
  }).catch(()=>caches.match(request)));
  return;
 }
 if(url.origin!==self.location.origin||/\/(auth|rest|storage|functions)\/v1\//.test(url.pathname))return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put('./index.html',copy));}return response;}).catch(()=>caches.match('./index.html')));
  return;
 }
 if(SHELL.some(path=>new URL(path,self.registration.scope).href===request.url)){
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}return response;})));
 }
});
self.addEventListener('push',event=>{
 let data={};try{data=event.data?.json()||{};}catch{data={body:event.data?.text()||''};}
 const title=data.title||'Vertical Horizons';
 event.waitUntil(self.registration.showNotification(title,{
  body:data.body||'Vous avez une nouvelle activité sur Climbing.',
  icon:'icon.svg',badge:'icon.svg',tag:data.tag||'vh-climbing',
  data:{url:data.url||'index.html'},renotify:true
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const raw=event.notification.data?.url||'index.html';
  let target=new URL(raw,self.registration.scope);
  if(target.origin!==self.location.origin)target=new URL('index.html',self.registration.scope);
  const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of clients){if(client.url.startsWith(self.registration.scope)){await client.focus();if('navigate'in client)await client.navigate(target.href);return;}}
  await self.clients.openWindow(target.href);
 })());
});
