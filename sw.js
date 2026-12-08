// Định Tâm Đường: chạy được khi mất mạng. Trang: lấy mạng trước, mất mạng thì dùng bản đã lưu.
const CACHE = 'dtd-568a7b1c92';
const CORE = ['/', '/index.html', '/hoc-phap/', '/hoc-phap/cuoc-doi-duc-phat.html', '/hoc-phap/tu-buoc.html', '/hoc-phap/hai-con-duong.html',
  '/hoc-phap/ke-hoach.html', '/hoc-phap/tri-an-ly-tu.html', '/tuyen-ngon.html', '/van-chuong/', '/css/vuon.css', '/css/phong.css', '/img/logo-sen.svg', '/js/dem.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {}))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dtd-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; const u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/an-vui/')) return;
  if (r.headers.has('range') || /\.(mp4|m4a|mp3|webm)$/i.test(u.pathname)) return;
  const trang = r.mode === 'navigate' || (r.headers.get('accept') || '').includes('text/html');
  if (trang) {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('/'))));
  } else {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); } return res; })));
  }
});
