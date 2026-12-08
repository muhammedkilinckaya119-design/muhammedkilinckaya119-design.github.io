/* Elçi web: önce ağ, olmazsa önbellek (yalnızca bu sitenin dosyaları). Firebase isteklerine dokunmaz. */
var CN='elci-web-v1';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!=CN}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;
 e.respondWith(fetch(r).then(function(res){if(res&&res.ok){var c=res.clone();caches.open(CN).then(function(ca){ca.put(r,c)})}return res}).catch(function(){return caches.match(r)}))});
self.addEventListener('notificationclick',function(e){e.notification.close();var cid=e.notification.data&&e.notification.data.cid;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
  for(var i=0;i<cs.length;i++){cs[i].postMessage({cid:cid});return cs[i].focus()}
  return self.clients.openWindow('./')}))});
