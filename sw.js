/**
 * Service Worker - Clínica Sorriso Perfeito
 * Estratégia: Cache-First para assets, Network-First para HTML
 */

const CACHE_VERSION = 'v1.0.0';
const CACHE_NAME = `sorriso-perfeito-${CACHE_VERSION}`;

// Recursos para cache offline
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/styles.css',
    '/script.js',
    '/manifest.json',
    'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css'
];

// Instalação do Service Worker
self.addEventListener('install', (event) => {
    console.log('[SW] Instalando Service Worker...');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW] Fazendo cache dos assets estáticos');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => self.skipWaiting())
    );
});

// Ativação e limpeza de caches antigos
self.addEventListener('activate', (event) => {
    console.log('[SW] Ativando Service Worker...');

    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => {
                        console.log('[SW] Removendo cache antigo:', name);
                        return caches.delete(name);
                    })
            );
        })
            .then(() => self.clients.claim())
    );
});

// Estratégia de fetch
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Ignorar requisições não-HTTP
    if (!url.protocol.startsWith('http')) {
        return;
    }

    // Network-First para HTML
    if (request.headers.get('accept').includes('text/html')) {
        event.respondWith(networkFirst(request));
        return;
    }

    // Cache-First para assets estáticos
    if (
        request.destination === 'style' ||
        request.destination === 'script' ||
        request.destination === 'image' ||
        request.destination === 'font'
    ) {
        event.respondWith(cacheFirst(request));
        return;
    }

    // Network-Only para APIs externas do WhatsApp
    if (url.hostname.includes('wa.me') || url.hostname.includes('whatsapp')) {
        event.respondWith(fetch(request));
        return;
    }

    // Padrão: Network-First
    event.respondWith(networkFirst(request));
});

/**
 * Estratégia Cache-First
 * Tenta buscar do cache primeiro, senão busca da rede
 */
async function cacheFirst(request) {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);

    if (cached) {
        console.log('[SW] Servindo do cache:', request.url);
        return cached;
    }

    try {
        const response = await fetch(request);

        // Cachear apenas respostas válidas
        if (response && response.status === 200) {
            cache.put(request, response.clone());
        }

        return response;
    } catch (error) {
        console.error('[SW] Erro ao buscar:', request.url, error);

        // Retornar página offline se disponível
        if (request.destination === 'document') {
            return cache.match('/');
        }

        throw error;
    }
}

/**
 * Estratégia Network-First
 * Tenta buscar da rede primeiro, senão do cache
 */
async function networkFirst(request) {
    const cache = await caches.open(CACHE_NAME);

    try {
        const response = await fetch(request);

        // Cachear respostas válidas
        if (response && response.status === 200) {
            cache.put(request, response.clone());
        }

        return response;
    } catch (error) {
        console.log('[SW] Network falhou, tentando cache:', request.url);

        const cached = await cache.match(request);

        if (cached) {
            return cached;
        }

        throw error;
    }
}

// Mensagens do cliente
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }

    if (event.data && event.data.type === 'CLEAR_CACHE') {
        event.waitUntil(
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((name) => caches.delete(name))
                );
            })
        );
    }
});

// Sincronização em background (futuro)
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-whatsapp') {
        event.waitUntil(syncWhatsAppMessages());
    }
});

async function syncWhatsAppMessages() {
    // Implementação futura de sincronização
    console.log('[SW] Sincronizando mensagens...');
}

console.log('[SW] Service Worker carregado');
