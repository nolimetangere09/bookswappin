// Lets phones install the site as an app. It doesn't store anything: every request goes to the network.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});

// Phone notifications: Firebase delivers a small message and this shows it
self.addEventListener('push', e => {
  let d = {};
  try { const j = e.data ? e.data.json() : {}; d = j.data || (j.notification) || j; } catch (er) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Bookswappin’', {
    body: d.body || '', icon: '/icon-192.png', data: { url: d.url || '/' }
  }));
});
// Tapping it opens the site (or brings it to the front if it's already open)
self.addEventListener('notificationclick', e => {
  e.notification.close();
  // Only ever opens a page of this site
  let url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin);
  if (url.origin !== self.location.origin) url = new URL('/', self.location.origin);
  url = url.href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => c.url.split('?')[0] === url.split('?')[0]);
    return open ? open.focus() : self.clients.openWindow(url);
  }));
});
