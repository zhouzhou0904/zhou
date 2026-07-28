/* 我的助手 PWA —— Service Worker：缓存应用外壳，实现离线可用 */
const CACHE = 'my-assistant-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon.svg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(SHELL); })
      .catch(function () { /* 某个资源缺失也不阻断安装 */ })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  // 同源资源：先联网取最新，失败回退缓存（保证断网也能开 App 外壳）
  if (new URL(e.request.url).origin === self.location.origin) {
    e.respondWith(
      fetch(e.request)
        .catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match('./index.html'); }); })
    );
  }
  // 跨域资源（如新闻抓取）交给浏览器默认处理，不动
});
