/* Quote Desk service worker: shows phone alerts and opens the right case when one is tapped.
   It does not cache anything, so the app is always the latest published version. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Quote Desk', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Quote Desk', {
    body: d.body || '',
    icon: 'icon-192.png?v=3',
    badge: 'icon-192.png?v=3',
    tag: d.tag || undefined,
    renotify: !!d.tag,
    data: { url: d.url || '' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const hash = (e.notification.data && e.notification.data.url) || '';
  const base = self.registration.scope;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const win = all.find(c => c.url.startsWith(base));
    if (win) {
      await win.focus();
      win.postMessage({ type: 'qd-open', url: hash });
      return;
    }
    await self.clients.openWindow(base + hash);
  })());
});
