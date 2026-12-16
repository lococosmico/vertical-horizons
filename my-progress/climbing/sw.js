const CACHE='vh-climbing-shell-v2';
const TILE_CACHE='vh-climbing-osm-viewed-tiles-v1';
const SHELL=['./','./index.html','./styles.css','./assets/app.js','./manifest.webmanifest','./icon.svg','../../img/logo.jpg','../../img/moulinette-outdoor.jpg','../../img/aventures.jpg','https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js','https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png','https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png','https://unpkg.com/leaflet@1.9.4/dist/images/layers.png','https://unpkg.com/leaflet@1.9.4/dist/images/layers-2x.png'];
const DAY=7*24*60*60*1000;
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(async cache=>{const local=SHELL.filter(path=>new URL(path,self.registration.scope).origin===self.location.origin);const external=SHELL.filter(path=>new URL(path,self.registration.scope).origin!==self.location.origin);await cache.addAll(local);await Promise.allSettled(external.map(path=>cache.add(path)));}).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('vh-climbing-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
async function tileResponse(request){
 const cache=await caches.open(TILE_CACHE),cached=await cache.match(request);
 const metaRequest=new Request(request.url+'?__vh_tile_meta=1');
 let cachedAt=Number(cached?.headers.get('X-VH-Cached-At'))||0;
 if(cached&&!cachedAt){const meta=await cache.match(metaRequest);if(meta)cachedAt=Number(await meta.text())||0;}
 if(cached){
  const control=cached.headers.get('Cache-Control')||'',max=control.match(/max-age=(\d+)/i),ttl=max?Number(max[1])*1000:DAY;
  if(!/no-store/i.test(control)&&cachedAt&&Date.now()-cachedAt<ttl)return cached;
 }
 try{
  const headers=new Headers(request.headers);
  if(request.mode!=='no-cors'){
   if(cached?.headers.get('ETag'))headers.set('If-None-Match',cached.headers.get('ETag'));
   if(cached?.headers.get('Last-Modified'))headers.set('If-Modified-Since',cached.headers.get('Last-Modified'));
  }
  const response=await fetch(request.mode==='no-cors'?request:new Request(request,{headers}));
  if(response.status===304&&cached)return cached;
  if(response.ok&&!/no-store/i.test(response.headers.get('Cache-Control')||'')){
   const copy=response.clone(),serverAge=Number(copy.headers.get('Age')||0)*1000,stamp=String(Date.now()-serverAge);
   if(copy.type==='opaque'){await cache.put(request,copy);await cache.put(metaRequest,new Response(stamp));}
   else{const storedHeaders=new Headers(copy.headers);storedHeaders.set('X-VH-Cached-At',stamp);await cache.put(request,new Response(copy.body,{status:copy.status,statusText:copy.statusText,headers:storedHeaders}));}
   const keys=await cache.keys();if(keys.length>2500){const old=keys.slice(0,keys.length-2500);await Promise.all(old.map(k=>cache.delete(k)));}
  }
  return response;
 }catch(error){if(cached)return cached;throw error;}
}
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.hostname==='tile.openstreetmap.org'&&/^\/\d+\/\d+\/\d+\.png$/.test(url.pathname)){
  // Cache only tiles the climber actively views. Never prefetch or bulk-download.
  event.respondWith(tileResponse(request));return;
 }
 const externalShell=SHELL.some(path=>new URL(path,self.registration.scope).href===request.url);
 if((url.origin!==self.location.origin&&!externalShell)||/\/(auth|rest|storage|functions)\/v1\//.test(url.pathname))return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put('./index.html',copy));}return response;}).catch(()=>caches.match('./index.html')));return;
 }
 if(SHELL.some(path=>new URL(path,self.registration.scope).href===request.url)){
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}return response;})));
 }
});
self.addEventListener('push',event=>{
 let payload={};try{payload=event.data?.json()||{};}catch{payload={body:event.data?.text()||''};}
 event.waitUntil(self.registration.showNotification(payload.title||'Vertical Horizons',{
  body:payload.body||'Tienes una nueva actividad.',
  icon:'icon.svg',badge:'icon.svg',tag:payload.tag||'vh-climbing',
  data:{url:payload.url||'./index.html'}
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();const target=new URL(event.notification.data?.url||'./index.html',self.registration.scope).href;
 event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  const client=list.find(c=>c.url.startsWith(self.registration.scope));
  if(client){client.navigate(target);return client.focus();}
  return clients.openWindow(target);
 }));
});
