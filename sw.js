var CACHE = 'anticuerpos-v54';
var ASSETS = [
  './',
  './index.html',
  './styles.css',
  './interface.css',
  './i18n.js',
  './app.js',
  './vendor/firebase-app-compat.js',
  './vendor/firebase-auth-compat.js',
  './vendor/firebase-firestore-compat.js',
  './firebase-config.js',
  './manifest.webmanifest',
  './icons/scenes/classic.svg',
  './icons/scenes/cosmos.svg',
  './icons/scenes/forest.svg',
  './icons/scenes/iris.svg',
  './icons/scenes/lagoon.svg',
  './icons/scenes/sunset.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512-maskable.png'
];

/* Siempre se pide la versiÃ³n fresca al servidor (cache:'no-cache' revalida y se salta los 10 min
   de cachÃ© HTTP de GitHub Pages); la copia guardada solo se usa si no hay conexiÃ³n. */
function fresh(url){ return fetch(url, {cache:'no-cache'}); }

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return Promise.all(ASSETS.map(function(url){
        return fresh(url).then(function(resp){
          if(!resp.ok) throw new Error('No se pudo guardar '+url);
          return c.put(url, resp);
        });
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k.startsWith('anticuerpos-v') && k!==CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  if(e.request.method!=='GET') return;
  var url = new URL(e.request.url);
  if(url.origin !== location.origin) return; // never intercept Firebase/network calls

  if(url.pathname.startsWith(new URL('vendor/', self.registration.scope).pathname)){
    e.respondWith(caches.open(CACHE).then(function(c){
      return c.match(e.request).then(function(hit){ return hit || fetch(e.request); });
    }));
    return;
  }
  e.respondWith(
    fresh(e.request.url).then(function(resp){
      if(resp && resp.status===200){
        var copy = resp.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
      }
      return resp;
    }).catch(function(){
      return caches.match(e.request).then(function(cached){
        if(cached) return cached;
        if(e.request.mode==='navigate') return caches.match('./index.html').then(function(page){ return page || Response.error(); });
        return Response.error();
      });
    })
  );
});
