const CACHE = 'penny-v2';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./index.html'])));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(list => {
    if (list.length) return list[0].focus();
    return clients.openWindow('./');
  }));
});
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'CHECK_BILLS') return;
  const { bills, today } = e.data;
  if (!bills) return;
  bills.filter(b => b.dueDate === today && !b.paid).forEach(b => {
    self.registration.showNotification('💸 Bill Due Today — Penny', {
      body: `${b.name}: ${b.currency||'$'}${parseFloat(b.amount).toFixed(2)} is due today!`,
      tag: 'bill-' + b.id,
      requireInteraction: true
    });
  });
});
