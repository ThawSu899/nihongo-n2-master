/* Local PWA notification click handler (no server push). */
self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  notification.close();

  const tag = notification && notification.tag ? String(notification.tag) : '';
  const targetUrl = tag === 'nihongo-srs-due' ? '/#/srs' : '/#/home';

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ('focus' in client) {
            if ('navigate' in client && tag === 'nihongo-srs-due') {
              client.navigate(targetUrl).catch(() => {});
            }
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      })
  );
});
