// Uygulama kabuğu çevrimdışı ve sunucu yanıtsızken açılsın. Yalnız aşağıdaki kabuk dosyaları saklanır; /api yanıtı, liste, hesap ve fotoğraf asla önbelleğe alınmaz.
// Önbellek yalnız kurulumda, bir bütün olarak dolar: eski ve yeni dosya karışmaz. Bu yüzden her arayüz değişikliğinde AD ve esit.js'teki ARAYUZ birlikte artar.
const AD='bricklab-1.1o',KABUK=['/','/stil.css','/uygulama.js','/veri.js','/hesap.js','/esit.js','/yasal.js','/kurulum.js','/tanitim.js','/ayarlar.js','/gorus.js','/hakkinda.js','/surumler.js','/yedek.js','/guncelle.js','/pcguncelle.js','/paylas.js','/ozet.js','/icerik.js','/dil.js','/en.js','/dosya.js','/motor.js','/manifest.webmanifest','/ikon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(AD).then(c=>c.addAll(KABUK.map(y=>new Request(y,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==AD).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Sayfası önbellekten açılan pencere öbür dosyalarını da oradan alır
const onbellekten=new Set();
const ag=(istek,ms)=>{const c=new AbortController(),s=setTimeout(()=>c.abort(),ms);return fetch(istek,{signal:c.signal}).then(r=>{if(r.status>=500)throw new Error('sunucu '+r.status);return r;}).finally(()=>clearTimeout(s));};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(u.origin!==location.origin||e.request.method!=='GET'||!KABUK.includes(u.pathname))return;
 const kopya=()=>caches.match(u.pathname,{cacheName:AD}),sayfa=e.request.mode==='navigate';
 if(!sayfa&&onbellekten.has(e.clientId)){e.respondWith(kopya().then(r=>r||fetch(e.request)));return;}
 // Ağ sayfaya 3, dosyaya 10 saniyede yanıt vermezse ya da sunucu hatası dönerse (güncelleme sırasında 502) kopya
 e.respondWith(ag(e.request,sayfa?3000:10000).catch(async()=>{const r=await kopya();if(r&&sayfa&&e.resultingClientId)onbellekten.add(e.resultingClientId);return r||fetch(e.request);}));});
