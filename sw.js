const cacheName = 'bsj-fvc-shell-v5';
const assets = ['./','./style.css','./app.mjs','./compare.mjs','./manifest.webmanifest','./icon.svg'];
const urls = assets.map(path => new URL(path,self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(urls)));
});
self.addEventListener('activate', event => {
  // Remove only this app's older shell caches; leave other caches on the same origin alone.
  event.waitUntil(caches.keys().then(names => Promise.all(
    names.filter(name => name.startsWith('bsj-fvc-shell-') && name !== cacheName).map(name => caches.delete(name)))));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const root = self.registration.scope;
  const index = new URL('index.html', root).href;
  const url = request.url === index ? root : request.url;
  if (request.method === 'GET' && urls.includes(url)) {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(url) || fetch(request)));
  }
});
