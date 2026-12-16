const CACHE_NAME = "tieudoan5-trungdoan20-pwa-v3";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

// CÀI ĐẶT SERVICE WORKER
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(FILES_TO_CACHE))
            .then(() => self.skipWaiting())
    );
});

// KÍCH HOẠT VÀ XÓA CACHE CŨ
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(key =>
                    key !== CACHE_NAME &&
                    (
                        key.startsWith("tieudoan5-trungdoan20-pwa-") ||
                        key === "tieudoan2-pwa-v1"
                    )
                ).map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

// XỬ LÝ TRUY CẬP WEBSITE
self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    // KHÔNG CAN THIỆP GOOGLE APPS SCRIPT VÀ API NGOÀI
    if (url.origin !== self.location.origin) return;

    if (!url.href.startsWith(self.registration.scope)) return;

    // ƯU TIÊN PHIÊN BẢN WEBSITE MỚI NHẤT
    event.respondWith(
        (async () => {
            try {
                const response = await fetch(event.request);

                if (response.ok && response.status === 200) {
                    try {
                        const cache = await caches.open(CACHE_NAME);
                        await cache.put(
                            event.request,
                            response.clone()
                        );
                    } catch (error) {
                        console.warn("Không lưu được cache:", error);
                    }
                }

                return response;

            } catch (error) {

                const cached = await caches.match(event.request);

                if (cached) return cached;

                // MỞ TRANG CHỦ KHI MẤT KẾT NỐI
                if (event.request.mode === "navigate") {

                    const fallback = await caches.match(
                        new URL(
                            "./index.html",
                            self.registration.scope
                        )
                    );

                    if (fallback) return fallback;
                }

                return new Response(
                    "Không có kết nối Internet. Vui lòng thử lại.",
                    {
                        status: 503,
                        headers: {
                            "Content-Type": "text/plain; charset=utf-8"
                        }
                    }
                );
            }
        })()
    );
});
