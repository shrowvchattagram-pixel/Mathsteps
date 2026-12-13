var CACHE="mathsteps-v1";
var ASSETS=["./","index.html","chapters.json"];

self.addEventListener("install",function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS)}).then(function(){return self.skipWaiting()}));
});

self.addEventListener("activate",function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
    }).then(function(){return self.clients.claim()})
  );
});

// নেটওয়ার্ক আগে (সবসময় নতুন ডেটা), না পেলে সেভ করা কপি
self.addEventListener("fetch",function(e){
  var req=e.request;
  if(req.method!=="GET")return;
  var url=new URL(req.url);
  if(url.origin!==location.origin)return;
  e.respondWith(
    fetch(req).then(function(res){
      if(res&&res.ok){
        var copy=res.clone();
        caches.open(CACHE).then(function(c){c.put(new Request(url.origin+url.pathname),copy)});
      }
      return res;
    }).catch(function(){
      return caches.match(req,{ignoreSearch:true}).then(function(r){
        return r||(req.mode==="navigate"?caches.match("index.html"):Response.error());
      });
    })
  );
});
