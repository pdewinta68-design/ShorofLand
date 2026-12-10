/* Shorofland Web Push service worker. */
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { data = { body:event.data?.text() || 'Ayo lanjutkan petualangan Shorofland!' }; }
  const title = data.title || 'Shorofland · Pengingat Belajar';
  const options = {
    body: data.body || 'Selesaikan satu soal hari ini untuk menjaga api streak-mu.',
    icon: '/assets/arena.svg', badge: '/assets/awards.svg',
    tag: data.tag || 'shorofland-learning', renotify:false,
    data: { url:data.url || '/?streak=1' },
    actions: [{ action:'learn', title:'Mulai belajar' }, { action:'later', title:'Nanti' }]
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action === 'later') return;
  const target = new URL(event.notification.data?.url || '/?streak=1', self.location.origin).href;
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type:'window', includeUncontrolled:true });
    for (const client of clientsList) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) { await client.focus(); client.navigate(target); return; }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
self.addEventListener('pushsubscriptionchange', event => {
  // The next visit asks the signed-in user to renew the subscription safely.
  event.waitUntil(self.registration.showNotification('Shorofland', { body:'Perbarui izin notifikasi di Pengaturan Shorofland.', data:{url:'/'} }));
});
