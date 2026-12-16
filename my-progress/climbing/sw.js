const CACHE='vh-climbing-shell-v4';
const TILE_CACHE='vh-ofm-viewed-assets-v1';
const SHELL=['./','./index.html','./styles.css','./assets/app.js','./manifest.webmanifest','./icon.svg','../../img/logo.jpg','../../img/moulinette-outdoor.jpg','../../img/aventures.jpg',
'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
'https://unpkg.com/leaflet@1.9.4/dist/leaflet-src.esm.js',
'https://unpkg.com/maplibre-gl@6.22.0/dist/maplibre-gl.css',
'https://unpkg.com/maplibre-gl@6.22.0/dist/maplibre-gl.mjs',
'https://unpkg.com/maplibre-gl@6.22.0/dist/maplibre-gl-worker.mjs',
'https://unpkg.com/maplibre-gl@6.22.0/dist/maplibre-gl-csp-worker.mjs',
'https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.1.4/dist/leaflet-maplibre-gl.mjs'];
const DAY=86400000;
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(async cache=>{
 const local=SHELL.filter(path=>new URL(path,self.registration.scope).origin===self.location.origin);
 const external=SHELL.filter(path=>new URL(path,self.registration.scope).origin!==self.location.origin);
 await cache.addAll(local);await Promise.allSettled(external.map(path=>cache.add(path)));
}).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('vh-climbing-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
async function findPackResponse(request){
 const keys=(await caches.keys()).filter(k=>k.startsWith('vh-ofm-pack-'));
 for(const key of keys){const cache=await caches.open(key),response=await cache.match(request,{ignoreVary:true});if(response)return response;}
 return null;
}
function cacheFresh(response,fallback=DAY){
 const control=response.headers.get('Cache-Control')||'';
 if(/no-store|no-cache|must-revalidate/i.test(control))return false;
 const max=control.match(/max-age=(\d+)/i),ttl=max?Number(max[1])*1000:fallback;
 const age=Number(response.headers.get('X-VH-Cached-At'))||0;
 return age>0&&Date.now()-age<ttl;
}
async function ofmResponse(request){
 const url=new URL(request.url),isTile=url.pathname.includes('/planet/')&&url.pathname.endsWith('.pbf');
 const pack=await findPackResponse(request);
 if(isTile){
  // Vector tiles are cached only inside a user-initiated offline pack, never as silent prefetch.
  if(pack&&cacheFresh(pack,365*DAY))return pack;
  try{return await fetch(request);}catch(error){return pack||Promise.reject(error);}
 }
 const isStyleOrTileJson=url.pathname.startsWith('/styles/')||url.pathname==='/planet'||url.pathname==='/planet/latest';
 const cache=await caches.open(TILE_CACHE),cached=await cache.match(request);
 if(isStyleOrTileJson){
  try{
   const response=await fetch(request);
   if(response.ok&&!/no-store/i.test(response.headers.get('Cache-Control')||'')){
    const copy=response.clone(),headers=new Headers(copy.headers);headers.set('X-VH-Cached-At',String(Date.now()));
    await cache.put(request,new Response(copy.body,{status:copy.status,statusText:copy.statusText,headers}));
   }
   return response;
  }catch(error){return pack||cached||Promise.reject(error);}
 }
 if(pack&&cacheFresh(pack,30*DAY))return pack;
 if(cached&&cacheFresh(cached,30*DAY))return cached;
 try{
  const response=await fetch(request);
  if(response.ok&&!/no-store/i.test(response.headers.get('Cache-Control')||'')){
   const copy=response.clone(),headers=new Headers(copy.headers);headers.set('X-VH-Cached-At',String(Date.now()));
   await cache.put(request,new Response(copy.body,{status:copy.status,statusText:copy.statusText,headers}));
  }
  return response;
 }catch(error){return cached||pack||Promise.reject(error);}
}
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.hostname==='tiles.openfreemap.org'){
  // Cache only active map requests; offline packs are downloaded explicitly by the user.
  event.respondWith(ofmResponse(request));return;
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
  body:payload.body||'Tienes una nueva actividad.',icon:'icon.svg',badge:'icon.svg',tag:payload.tag||'vh-climbing',
  data:{url:payload.url||'./index.html'}
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();let targetUrl=new URL(event.notification.data?.url||'./index.html',self.registration.scope);const scopeUrl=new URL(self.registration.scope);if(targetUrl.origin!==self.location.origin||!targetUrl.pathname.startsWith(scopeUrl.pathname))targetUrl=new URL('./index.html',self.registration.scope);const target=targetUrl.href;
 event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  const client=list.find(c=>c.url.startsWith(self.registration.scope));
  if(client){client.navigate(target);return client.focus();}
  return clients.openWindow(target);
 }));
});
