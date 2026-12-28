var CACHE = 'anticuerpos-v63';
var ASSETS = [
  './',
  './index.html',
  './styles.css',
  './interface.css',
  './i18n.js',
  './app.js',
  './updates.js',
  './audio/laboratory-loop.mp3',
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

// The single bundled music file also works offline for media range requests.
async function musicResponse(request){
  var cache=await caches.open(CACHE),url=new URL('audio/laboratory-loop.mp3',self.registration.scope).href;
  var hit=await cache.match(url);
  if(!hit){hit=await fresh(url);if(hit.ok)await cache.put(url,hit.clone());}
  var range=request.headers.get('Range');
  if(!range||!hit.ok)return hit;
  var bytes=await hit.arrayBuffer(),size=bytes.byteLength,m=/^bytes=(\d*)-(\d*)$/.exec(range);
  var start=m&&m[1]?Number(m[1]):m&&m[2]?Math.max(0,size-Number(m[2])):NaN;
  var end=m&&m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch', function(e){
  if(e.request.method!=='GET') return;
  var url = new URL(e.request.url);
  if(url.origin !== location.origin) return; // never intercept Firebase/network calls

  if(url.pathname===new URL('audio/laboratory-loop.mp3',self.registration.scope).pathname){e.respondWith(musicResponse(e.request));return;}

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
