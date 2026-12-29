/* Lets the app open without a connection. Only this app's own files are kept here
   (code and icons), always taken fresh from the site when there is a connection. */
var CACHE = 'enumerated-shell-v1', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png'];
self.addEventListener('install', function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if(e.request.method !== 'GET' || u.origin !== location.origin) return;
  var key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async function(){
    var c = await caches.open(CACHE), kept = await c.match(key);
    var net = fetch(e.request).then(function(r){ if(r.ok) c.put(key, r.clone()); return r; });
    if(!kept) return net;
    net.catch(function(){});
    var slow = new Promise(function(r){ setTimeout(r, 2500); });
    try{ return (await Promise.race([net, slow])) || kept; }catch(x){ return kept; }
  })());
});
