// Keeps a copy of the app on the device so the installed web version works offline.
importScripts('version.js'); // a new version number refreshes the copy
const CACHE = 'axolotalk-' + VERSION;
const FILES = ['./', 'index.html', 'app.css', 'font.css', 'version.js', 'words.js', 'stories.js', 'art.js', 'app.js', 'app.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('axolotalk-') && k !== CACHE).map(k => caches.delete(k)))
    .then(() => self.clients.claim())
    // Pages from these first versions can't switch by themselves, so reload them once. Nothing may wait for this:
    // the reload itself waits for this step to end.
    .then(() => { if (ks.some(k => /-2026\.12\.[123]$/.test(k))) self.clients.matchAll().then(cs => cs.forEach(c => c.navigate(c.url).catch(() => { /* the next visit will do */ }))); }))));
self.addEventListener('fetch', e => {
  if (e.request.url.endsWith('/speech/vosk.js')) { // kept across app updates because it is large and rarely changes
    e.respondWith(caches.open('speech-engine-1').then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
    return;
  }
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
