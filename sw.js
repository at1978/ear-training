// Service worker: מאפשר לאפליקציה לעבוד בלי אינטרנט אחרי הביקור הראשון.
// כשמעדכנים קבצים באתר, מעלים את המספר ב-VERSION כדי שהמכשירים ימשכו את הגרסה החדשה.
const VERSION = 'v1';
const CACHE = 'ear-training-' + VERSION;
const FILES = [
  './',
  'index.html',
  'interval.html',
  'solfege.html',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('ear-training-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// רשת קודם (כדי לקבל עדכונים), ואם אין חיבור, מהמטמון.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
