// Минимальный service worker: нужен, чтобы Chrome на Android предлагал установку как приложение.
// Ничего не кэширует и не перехватывает, поэтому обновления сайта приходят сразу.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
