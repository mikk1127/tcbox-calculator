"use strict";

// ========================================
// TCBox Calculator Service Worker
// ========================================

const VERSION = "1.0.5";

const CACHE_PREFIX = "tcbox-calculator-app-";

const CACHE_NAME = CACHE_PREFIX + VERSION;

const BASE_URL = self.registration.scope;

const INDEX_URL =
    new URL("./index.html", BASE_URL).href;

const APP_FILES = [
    "./index.html",
    "./style.css?v=1.0.5",
    "./app.js?v=1.0.5",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png",
    "./apple-touch-icon.png"
].map(path => new URL(path, BASE_URL).href);

const APP_FILE_SET = new Set(APP_FILES);

// ========================================
// Install
// ========================================

self.addEventListener("install", event => {

    event.waitUntil(

        (async () => {

            const cache = await caches.open(
                CACHE_NAME
            );

            await cache.addAll(

                APP_FILES.map(url =>

                    new Request(url, {
                        cache: "reload"
                    })

                )

            );

            await self.skipWaiting();

        })()

    );

});

// ========================================
// Activate
// ========================================

self.addEventListener("activate", event => {

    event.waitUntil(

        (async () => {

            const keys = await caches.keys();

            await Promise.all(

                keys
                    .filter(key =>
                        key.startsWith(CACHE_PREFIX) &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))

            );

            await self.clients.claim();

        })()

    );

});

// ========================================
// Network-first navigation
// ========================================

async function handleNavigation(request) {

    const cache = await caches.open(CACHE_NAME);

    try {

        const response = await fetch(request, {
            cache: "no-cache"
        });

        if (response.ok) {

            await cache.put(
                INDEX_URL,
                response.clone()
            );

            return response;
        }

        throw new Error("Navigation unavailable");

    } catch {

        const cached = await cache.match(
            INDEX_URL
        );

        if (cached) {
            return cached;
        }

        return new Response(

            "TCBox Calculator 尚未完成離線快取，請先連線開啟網站。",

            {
                status: 503,
                headers: {
                    "Content-Type":
                        "text/plain; charset=utf-8"
                }
            }

        );
    }
}

// ========================================
// Versioned application files
// ========================================

async function handleAppFile(request) {

    const cache = await caches.open(CACHE_NAME);

    const cached = await cache.match(request);

    if (cached) {
        return cached;
    }

    const response = await fetch(request);

    if (response.ok) {

        await cache.put(
            request,
            response.clone()
        );
    }

    return response;
}

// ========================================
// Fetch
// ========================================

self.addEventListener("fetch", event => {

    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // 外部 API 不由 Service Worker 處理。

    if (url.origin !== self.location.origin) {
        return;
    }

    // 不影響同一 GitHub 帳號下的其他網站。

    if (!url.href.startsWith(BASE_URL)) {
        return;
    }

    // 網頁優先取得最新版本。

    if (request.mode === "navigate") {

        event.respondWith(
            handleNavigation(request)
        );

        return;
    }

    // 已標記版本的程式檔案優先使用快取。

    if (APP_FILE_SET.has(url.href)) {

        event.respondWith(
            handleAppFile(request)
        );

    }

});
