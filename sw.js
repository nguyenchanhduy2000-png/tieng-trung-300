// Giữ toàn bộ app trong máy để mở được khi không có mạng.
// Đổi tệp nào trong FILES thì tăng số ở CORE. Đổi tệp âm thanh hoặc tranh thì tăng AUDIO ở đây và CACHE trong part3.js.
const CORE='tt300-core-3', AUDIO=['tt300-audio-1','vtcn-audio-2'];
const FILES=['./','index.html','style2.css','q1.js','plan.js','app2.js','chu.js','ve2.js','giai.js','bien.js','hanzi-writer.min.js',
  'al-r.woff2','al-b.woff2','ali.woff2','as-r.woff2','as-b.woff2','ms.woff2','wk.woff2','ph.woff2',
  'manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',
  'quyen2.html','style.css','app.js','data.js','strokes.json','as-Medium.woff2','as-ExtraBold.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>{
  // hai bản đầu không biết tự mở lại khi có bản mới, nên mở lại giúp; không chờ kết quả, vì trang chỉ tải được sau khi bước này xong
  const cu=k.some(n=>/^tt300-core-[12]$/.test(n));
  return Promise.all(k.filter(n=>/^(tt300|vtcn)-/.test(n)&&n!==CORE&&!AUDIO.includes(n)).map(n=>caches.delete(n))).then(()=>self.clients.claim())
    .then(()=>cu?self.clients.matchAll({type:'window'}):[]).then(L=>{L.forEach(c=>{c.navigate&&c.navigate(c.url).catch(()=>{})})})})));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('index.html'):Response.error())))});
