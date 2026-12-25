// Menyimpan file aplikasi agar bisa dibuka offline, dan menerima "Bagikan ke Disipling Arto"
// tanpa mengirim isinya ke server. Tidak menyentuh data keuangan.
const CACHE = 'catat-uang-v8';
const INBOX = 'share-inbox';
const OCR = 'ocr-v1';
const FILES = ['./', './index.html', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './font.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== INBOX && k !== OCR).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function handleShare(req) {
  const fd = await req.formData();
  const scope = self.registration.scope;
  const data = { title: fd.get('title') || '', text: fd.get('text') || '', url: fd.get('url') || '' };
  const c = await caches.open(INBOX);
  await c.put(new URL('share-data', scope).href, new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } }));
  const img = fd.get('image');
  if (img && img.size) await c.put(new URL('share-image', scope).href, new Response(img));
  else await c.delete(new URL('share-image', scope).href);
  return Response.redirect(new URL('./?share=1#home', scope).href, 303);
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'POST' && url.pathname.endsWith('/share-target')) { e.respondWith(handleShare(e.request)); return; }
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // File OCR besar: pakai cache dulu supaya tidak diunduh ulang.
  if (url.pathname.includes('/ocr/')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) { const cp = res.clone(); caches.open(OCR).then(c => c.put(e.request, cp)); } return res; })));
    return;
  }
  // Selain itu: versi terbaru kalau online, cache kalau offline.
  e.respondWith(
    fetch(e.request)
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
