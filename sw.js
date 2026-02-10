// ==================== SERVICE WORKER ====================

const CACHE_NAME = 'chatapp-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/styles/globals.css',
    '/styles/auth.css',
    '/styles/chat.css',
    '/styles/calls.css',
    '/styles/notifications.css',
    '/js/config.js',
    '/js/api-client.js',
    '/js/utils.js',
    '/js/auth.js',
    '/js/chat.js',
    '/js/calls.js',
    '/js/notifications.js',
    '/js/media.js',
    '/js/app.js'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(urlsToCache);
        }).catch((error) => {
            console.log('Cache installation error:', error);
        })
    );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    // Only cache GET requests
    if (event.request.method !== 'GET') {
        return;
    }

    // Don't cache API requests
    if (event.request.url.includes('/api/')) {
        event.respondWith(
            fetch(event.request)
                .catch(() => {
                    // Return offline response for failed API requests
                    return new Response(JSON.stringify({ error: 'Offline' }), {
                        status: 503,
                        headers: new Headers({ 'Content-Type': 'application/json' })
                    });
                })
        );
        return;
    }

    // Cache-first strategy for static assets
    event.respondWith(
        caches.match(event.request).then((response) => {
            if (response) {
                return response;
            }

            return fetch(event.request).then((response) => {
                // Cache successful responses
                if (!response || response.status !== 200 || response.type !== 'basic') {
                    return response;
                }

                const responseToCache = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseToCache);
                });

                return response;
            }).catch(() => {
                // Return offline page
                return caches.match('/index.html');
            });
        })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Handle messages from client
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// Push notification event
self.addEventListener('push', (event) => {
    const data = event.data ? event.data.json() : {};
    const options = {
        body: data.body || 'New notification',
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        data: data
    };

    event.waitUntil(
        self.registration.showNotification(data.title || 'ChatApp', options)
    );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    event.waitUntil(
        clients.matchAll({ type: 'window' }).then((clientList) => {
            // Check if app is already open
            for (let client of clientList) {
                if (client.url === '/' && 'focus' in client) {
                    return client.focus();
                }
            }

            // Open new window if not already open
            if (clients.openWindow) {
                return clients.openWindow('/');
            }
        })
    );
});
