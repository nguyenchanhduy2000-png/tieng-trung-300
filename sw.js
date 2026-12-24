// Giữ toàn bộ app trong máy để mở được khi không có mạng.
// Đổi tệp nào trong FILES thì tăng số ở CORE. Đổi tệp âm thanh hoặc tranh thì tăng AUDIO ở đây và CACHE trong app2.js.
const CORE='tt300-core-2', AUDIO=['tt300-audio-1','vtcn-audio-1'];
const FILES=['./','index.html','style2.css','q1.js','plan.js','app2.js','hanzi-writer.min.js',
  'al-r.woff2','al-b.woff2','ali.woff2','as-r.woff2','as-b.woff2','ms.woff2','wk.woff2',
  'manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',
  'quyen2.html','style.css','app.js','data.js','strokes.json','as-Medium.woff2','as-ExtraBold.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(tt300|vtcn)-/.test(n)&&n!==CORE&&!AUDIO.includes(n)).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('index.html'):Response.error())))});
