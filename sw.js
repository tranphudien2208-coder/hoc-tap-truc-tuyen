"use strict";

const CACHE_NAME = "tdth-pwa-v15";
const PRECACHE_ASSETS = [
  "./",
  "index.html",
  "lam-bai.html",
  "cong-cu.html",
  "so-do-tu-duy.html",
  "soan-thao.html",
  "tro-choi.html",
  "admin.html",
  "404.html",
  "manifest.json",
  "style.css",
  "lab3d.css",
  "mindmap.css",
  "word-editor.css",
  "world2d.css",
  "admin.css",
  "common.js",
  "student.js",
  "quiz.js",
  "admin.js",
  "mindmap.js",
  "word-editor.js",
  "tools.js",
  "tools-typing.js",
  "tools-mouse-explorer.js",
  "tools-maze.js",
  "tools-algo.js",
  "tools-sql.js",
  "tools-pixel.js",
  "tools-sheet.js",
  "tools-logic-shortcuts.js",
  "ai-chatbot.js",
  "tools-lab3d-addons.js",
  "tools-lab3d.js",
  "games-core.js",
  "games-arena.js",
  "games-binary.js",
  "games-meteor.js",
  "games-cyber.js",
  "games-world.js",
  "games-classroom.js",
  "logo.png",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        PRECACHE_ASSETS.map((asset) => cache.add(asset).catch(() => null))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function isBypassHost(url) {
  return url.hostname === "script.google.com"
    || url.hostname === "script.googleusercontent.com"
    || url.hostname === "generativelanguage.googleapis.com"
    || /(?:^|\.)supabase\.co$/i.test(url.hostname);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Tuyệt đối không cache API Apps Script / Gemini để tránh dính dữ liệu thi & điểm cũ
  if (isBypassHost(url)) return;

  // Chỉ cache request cùng origin cục bộ (bỏ qua CDN ngoài nếu cần hoặc vẫn fallback mạng)
  if (url.origin !== self.location.origin) return;

  const isHtmlNav = req.mode === "navigate"
    || (req.headers.get("accept") || "").includes("text/html")
    || url.pathname.endsWith(".html")
    || url.pathname === "/";

  if (isHtmlNav) {
    // Network-First cho trang HTML (mất mạng trả về bản cache kể cả khi URL có query ?v= / ?bai=)
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname === "/" ? "index.html" : req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const exact = await cache.match(req, { ignoreSearch: true });
          if (exact) return exact;
          const cleanName = url.pathname.replace(/^\/+/, "") || "index.html";
          const byName = await cache.match(cleanName, { ignoreSearch: true });
          if (byName) return byName;
          return (await cache.match("404.html")) || (await cache.match("index.html"));
        })
    );
    return;
  }

  // Network-First cho file JS/CSS cùng origin để luôn nhận code mới nhất khi online
  const isCodeAsset = /\.(?:js|mjs|css)$/i.test(url.pathname);
  if (isCodeAsset) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(url.pathname, copy))
              .catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const byCleanPath = await cache.match(url.pathname);
          if (byCleanPath) return byCleanPath;
          const fallback = await cache.match(req, { ignoreSearch: true });
          return fallback || Response.error();
        })
    );
    return;
  }

  // Stale-While-Revalidate chỉ cho ảnh, icon và manifest.json
  const isMediaOrManifest = /\.(?:png|jpe?g|webp|gif|svg|ico|woff2?|ttf)$/i.test(url.pathname)
    || /(?:^|\/)manifest\.json$/i.test(url.pathname);
  if (isMediaOrManifest) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req, { ignoreSearch: true });
        const fetchPromise = fetch(req)
          .then((res) => {
            if (res && res.ok) {
              cache.put(url.pathname, res.clone()).catch(() => {});
            }
            return res;
          })
          .catch(() => null);
        if (cached) {
          event.waitUntil(fetchPromise);
          return cached;
        }
        const networkRes = await fetchPromise;
        return networkRes || Response.error();
      })
    );
  }
});
