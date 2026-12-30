// Хранит страницу в телефоне, чтобы она открывалась без интернета.
// Изменили файлы на сайте? Поменяйте номер версии, и телефоны обновятся.
const VERSION = 'v1';
const SHELL = 'shell-' + VERSION, RUN = 'run';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'fonts/golos-text-cyrillic-wght-normal.woff2', 'fonts/golos-text-latin-wght-normal.woff2',
  'icons/192.png', 'icons/512.png', 'icons/apple.png', 'icons/maskable.png', 'samples/rashody.html'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('shell-') && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const path = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (path.startsWith('run/')) { // приложение ученика: код лежит только в телефоне
    e.respondWith(caches.open(RUN).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || new Response('Приложение не найдено', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })));
    return;
  }
  e.respondWith(caches.open(SHELL).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
