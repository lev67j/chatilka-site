const CACHE_NAME = 'chatilka-v2';
const ASSETS = [
  '/',
  '/index.html',
  '/icon192.png',
  '/icon512.png',
  '/manifest.webmanifest',
  '/feed.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok)
            await (await caches.open(CACHE_NAME)).put('/index.html', response.clone());
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (!response.ok || response.status !== 200) return response;
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        return response;
      });
    })
  );
});

self.addEventListener('push', (event) =>
  event.waitUntil(
    self.registration.showNotification('Чатилка', {
      body: 'Новое уведомление',
      icon: '/icon192.png',
      tag: 'chatilka',
    })
  )
);

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const url = new URL('/#chat', self.location.origin).href;
      for (const tab of await clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      })) {
        if (new URL(tab.url).origin === self.location.origin) {
          await tab.navigate(url);
          return tab.focus();
        }
      }
      return clients.openWindow(url);
    })()
  );
});
