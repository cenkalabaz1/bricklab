// Görüş bildir (belgeler/SISTEM.md): form, cihazda duran taslak ve gönderilecekler, görüşlerim, yöneticinin gelen kutusu. Uçlar: Gorus.cs, belgeler/API.md.
// Teknik bilgi gönderilmeden önce ekranda durur ve kapatılabilir. İçine yalnız teknikBilgi'deki alanlar girer: liste, fiyat ve anahtar buraya hiç gelmez.
import {ARAYUZ,ileti,iste,sonHata} from './esit.js';
import {SURUMLER,notluSurum} from './surumler.js';

export const TURLER={fikir:'Fikir',hata:'Hata',soru:'Soru',tasarim:'Tasarım',katalog:'Fiyat/katalog yanlışı'},ONEMLER={dusuk:'Düşük',orta:'Orta',durduruyor:'İşimi durduruyor'};
export const DURUMLAR={yeni:'Yeni',bakiliyor:'Bakılıyor',planlandi:'Planlandı',yapildi:'Yapıldı',yapilmayacak:'Yapılmayacak'};
export const EKRANLAR={ana:'Ana sayfa',listeler:'Listeler',tara:'Tara',katalog:'Katalog',ozet:'Satış özeti',ayar:'Ayarlar',giris:'Giriş',baska:'Başka bir yer'};
const EK={hata:{yapiyordun:'Ne yapıyordun?',oldu:'Ne oldu?',olmaliydi:'Ne olmalıydı?',herSefer:'Her seferinde oluyor mu?'},fikir:{yarar:'Ne işe yarar?',ornek:'Örnek'}},EK_AD={...EK.hata,...EK.fikir,kod:'Ürün kodu'};
const HER_SEFER=['Evet','Bazen','Bir kez oldu'],TEKNIK_AD={surum:'Sürüm',arayuz:'Arayüz',cihaz:'Cihaz',tarayici:'Tarayıcı',ekran:'Ekran boyu',baglanti:'Bağlantı',hata:'Son hata kodu'};
export const EN_COK_RESIM=5,RESIM_BOY=2*1024*1024;

// ---- Arayüzsüz kısım (arayuz.test.mjs)
export const bosTaslak=(ekran='ana')=>({tur:'fikir',baslik:'',aciklama:'',ekran:EKRANLAR[ekran]?ekran:'baska',onem:'orta',ek:{},teknik:true,resimler:[]});
export const taslakDolu=t=>!!t&&!!(t.baslik.trim()||t.aciklama.trim()||t.resimler.length||Object.values(t.ek).some(x=>x.trim()));
export const eksikler=t=>({baslik:t.baslik.trim()?'':'Başlık yaz',aciklama:t.aciklama.trim()?'':'Kısaca açıkla',kod:/^[A-Za-z0-9._-]{0,60}$/.test((t.ek.kod||'').trim())?'':'Kodda yalnız harf, rakam ve . _ - olur'});
export function teknikBilgi({ua='',dokunma=0,en=0,boy=0,isik='',hata=''}={}){
 const cihaz=/iPhone/.test(ua)?'iPhone':/iPad/.test(ua)||/Macintosh/.test(ua)&&dokunma>1?'iPad':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Macintosh/.test(ua)?'Mac':/Linux/.test(ua)?'Linux':'Bilinmiyor';
 const t=[['Edge',/Edg(?:A|iOS)?\/(\d+)/],['Opera',/OPR\/(\d+)/],['Samsung',/SamsungBrowser\/(\d+)/],['Firefox',/(?:Firefox|FxiOS)\/(\d+)/],['Chrome',/(?:Chrome|CriOS)\/(\d+)/],['Safari',/Version\/(\d+).*Safari/]].map(([ad,r])=>[ad,ua.match(r)?.[1]]).find(x=>x[1]);
 return {surum:SURUMLER[0].surum,arayuz:ARAYUZ,cihaz,tarayici:t?t.join(' '):'Bilinmiyor',ekran:en+' x '+boy,baglanti:{yesil:'Bağlı',sari:'Bağlanıyor',kirmizi:'Kopuk'}[isik]||'Bilinmiyor',hata:hata||'Yok'};
}
// Sunucuya giden: türüne ait olmayan ve boş alan gönderilmez; teknik bilgi kapalıysa null
export function govde(t,istek,teknik){
 const izin=[...Object.keys(EK[t.tur]||{}),'kod'],ek=Object.fromEntries(izin.map(k=>[k,(t.ek[k]||'').trim()]).filter(x=>x[1]));
 return {istek,tur:t.tur,baslik:t.baslik.trim(),aciklama:t.aciklama.trim(),ekran:t.ekran,onem:t.onem,ek,teknik:t.teknik?teknik:null};
}
export const dosyaMetni=l=>l.map(g=>['#'+g.no+' '+g.baslik,[TURLER[g.tur],ONEMLER[g.onem],DURUMLAR[g.durum]+(g.surum?' ('+g.surum+')':''),EKRANLAR[g.ekran]||g.ekran,g.kisi,g.tarih.slice(0,10),g.resim&&g.resim+' resim',g.ana&&'asıl görüş #'+g.ana].filter(Boolean).join(' | '),'',g.aciklama,
 ...Object.entries(g.ek||{}).map(([k,v])=>(EK_AD[k]||k)+' '+v),...(g.teknik?['Teknik: '+Object.entries(g.teknik).map(([k,v])=>(TEKNIK_AD[k]||k)+' '+v).join(', ')]:[]),...g.yazilar.map(y=>(y.ic?'[İç not] ':y.yonetici?'[Yönetici] ':'[Kişi] ')+y.metin)].join('\n')).join('\n\n'+'-'.repeat(60)+'\n\n')+'\n';

// ---- Cihazda duran: taslak (id 'taslak') ve gönderilecekler (id: istek numarası). Hesaba göre ayrı; çıkışta ve hesap silinince silinir.
let db;
const ac=()=>db??=new Promise((ok,no)=>{const r=indexedDB.open('bricklab-gorus',1);r.onupgradeneeded=()=>r.result.createObjectStore('kayit',{keyPath:['hesap','id']});r.onsuccess=()=>{r.result.onclose=()=>{db=null;};ok(r.result);};r.onerror=()=>{db=null;no(r.error);};});
const depo=async(mod,is)=>{const d=await ac();return new Promise((ok,no)=>{const t=d.transaction('kayit',mod),r=is(t.objectStore('kayit'));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error||new Error('Kaydedilemedi'));});};
const hepsi=no=>depo('readonly',s=>s.getAll(IDBKeyRange.bound([no,''],[no,'\uffff']))),koy=x=>depo('readwrite',s=>s.put(x)),kaldir=(no,id)=>depo('readwrite',s=>s.delete([no,id]));
export const yerelSil=no=>{clearTimeout(taslakSayac);clearTimeout(sayac);hesap=null;return depo('readwrite',s=>s.delete(IDBKeyRange.bound([no,''],[no,'\uffff']))).catch(()=>{});};

let a=null,hesap=null,sonEkran='ana',sayac,taslakSayac,gonderim=null,liste=null,suz={tur:'',durum:'',ara:''},cizici=null;
const yerelden=async()=>{const l=await hepsi(hesap).catch(()=>[]);return {taslak:l.find(x=>x.id==='taslak')?.t||null,giden:l.filter(x=>x.id!=='taslak')};};
// ortak: uygulamanın parçaları. Girişten sonra bir kez çağrılır
export function baslat(ortak,no){
 a=ortak;hesap=no;const s=document.getElementById('sayfa'),bak=()=>{const k=s.dataset.s;if(k&&!['ayar','giris'].includes(k))sonEkran=k;};bak();new MutationObserver(bak).observe(s,{attributeFilter:['data-s']});
 addEventListener('online',()=>gonder());document.addEventListener('visibilitychange',()=>{if(!document.hidden)gonder();});
 setTimeout(()=>{gonder();yukle().catch(()=>{});},3000);
}
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>no(r.error);r.readAsDataURL(b);});
// Bekleyenleri sırayla yollar. Bağlantı yoksa dakikada bir yeniden dener; sunucu kabul etmezse nedeni görüşün altında yazar
export const gonder=()=>gonderim??=(async()=>{
 clearTimeout(sayac);const no=hesap;if(!no)return;let kaldi=false,degisti=false;
 try{
  const l=(await yerelden()).giden.filter(x=>!x.hata);if(!l.length)return;kaldi=true;
  // Oturum başka hesaba geçtiyse onun adına gönderilmez
  if(String((await iste('hesap/durum')).j.me?.id)!==no)return;
  for(const x of l){
   const r=await iste('gorus',{yontem:'POST',govde:{...x.govde,resimler:await Promise.all(x.resimler.map(b64))}});
   if(r.kod<300)await kaldir(no,x.id);else if(r.kod===400||r.kod===413){x.hata=ileti(r);await koy(x);}else return;
   degisti=true;
  }
  kaldi=false;
 }catch{/* sonra yeniden */}
 finally{if(kaldi&&hesap)sayac=setTimeout(()=>gonder(),60000);if(degisti)await yukle().catch(()=>{});cizici?.();}
})().finally(()=>{gonderim=null;});
// Çıkıştan önce: gönderilmemiş görüş varsa sorulur. true: çıkılabilir
export async function cikisSor(ortak){
 await Promise.race([gonder(),new Promise(r=>setTimeout(r,8000))]);const {taslak,giden}=await yerelden();if(!giden.length&&!taslakDolu(taslak))return true;
 return !!await ortak.onay('Gönderilmemiş görüş var','Çıkarsan bu cihazda duran '+(giden.length?giden.length+' görüş':'görüş taslağı')+' silinir.','Sil ve çık','tehlike');
}
async function yukle(){
 const benim=await iste('gorusler');if(benim.kod!==200)throw new Error(ileti(benim));let j=benim.j;
 if(j.yonetici){const r=await iste('gorusler?hepsi=1'+Object.entries(suz).map(([k,v])=>v&&'&'+k+'='+encodeURIComponent(v)).filter(Boolean).join(''));if(r.kod!==200)throw new Error(ileti(r));j=r.j;}
 liste={hesap,...j};const y=j.okunmadi?j.okunmadi+(j.yonetici?' yeni görüş ya da yanıt':' yeni yanıt'):'';if(a.isaret.gorus!==y){a.isaret.gorus=y;a.ekranYenile();}
 cizici?.();
}

// ---- Resim: canvas'ta yeniden çizilir, konum gibi gizli bilgiler düşer; 2 MB'a sığana dek küçülür
async function resimHazirla(f){
 const m=a.h('img',{src:URL.createObjectURL(f)});
 try{
  await m.decode().catch(()=>{throw new Error('Bu resim açılamadı');});
  for(const [kenar,kalite] of [[2048,.86],[1600,.8],[1200,.7]]){
   const o=Math.min(1,kenar/Math.max(m.naturalWidth,m.naturalHeight)),c=a.h('canvas',{width:Math.max(1,Math.round(m.naturalWidth*o)),height:Math.max(1,Math.round(m.naturalHeight*o))}),g=c.getContext('2d');
   g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(m,0,0,c.width,c.height);const b=await new Promise(ok=>c.toBlob(ok,'image/jpeg',kalite));c.width=0;if(b&&b.size<=RESIM_BOY)return b;
  }
  throw new Error('Resim çok büyük');
 }finally{URL.revokeObjectURL(m.src);}
}

// ---- Form
const simdikiTeknik=()=>teknikBilgi({ua:navigator.userAgent,dokunma:navigator.maxTouchPoints,en:innerWidth,boy:innerHeight,isik:document.getElementById('isik')?.dataset.d,hata:sonHata.kod});
const dlist=(d,ad)=>a.h('dl.gorusbilgi',{},Object.entries(d).flatMap(([k,v])=>[a.h('dt',{},ad[k]||k),a.h('dd',{},v)]));
const secKutu=(o,deger,is,oz={})=>{const s=a.h('select',{...oz,onchange:()=>is(s.value)},Object.entries(o).map(([k,y])=>a.h('option',{value:k},y)));s.value=deger;return s;};
export async function formAc(){
 const {h,ikon,I,dene,alan}=a,t=(await yerelden()).taslak||bosTaslak(sonEkran),teknik=simdikiTeknik(),no=hesap;
 const kaydet=()=>{clearTimeout(taslakSayac);taslakSayac=setTimeout(()=>{if(hesap===no)koy({hesap:no,id:'taslak',t}).then(()=>cizici?.()).catch(()=>{});},300);};
 const metin=(o,k,en,satir)=>h(satir?'textarea':'input',{value:o[k]||'',maxLength:en,autocomplete:'off',...(satir?{rows:satir}:{}),oninput:e=>{o[k]=e.target.value;kaydet();}});
 const baslik=alan('Başlık',metin(t,'baslik',120),{bak:()=>eksikler(t).baslik}),aciklama=alan('Açıklama',metin(t,'aciklama',4000,4),{bak:()=>eksikler(t).aciklama}),kod=alan('Ürün kodu (isteğe bağlı)',metin(t.ek,'kod',60),{bak:()=>eksikler(t).kod});
 const ek=h('div.form'),ekCiz=()=>{ek.replaceChildren(...Object.entries(EK[t.tur]||{}).map(([k,y])=>alan(y,k==='herSefer'?secKutu({'':'Seç',...Object.fromEntries(HER_SEFER.map(x=>[x,x]))},t.ek[k]||'',v=>{t.ek[k]=v;kaydet();}):metin(t.ek,k,1000,2))));ek.hidden=!ek.childElementCount;};ekCiz();
 const resimler=h('div.gorusresim'),dosya=h('input',{type:'file',accept:'image/png,image/jpeg,image/webp',multiple:true,hidden:true,onchange:dene(async()=>{
  const l=[...dosya.files];dosya.value='';const yer=EN_COK_RESIM-t.resimler.length;for(const f of l.slice(0,yer)){t.resimler.push(await resimHazirla(f));resimCiz();kaydet();}if(l.length>yer)throw new Error('En çok 5 resim eklenebilir');})});
 const resimEkle=h('button',{type:'button',onclick:()=>dosya.click()},ikon(I.foto),'Resim ekle'),resimCiz=()=>{resimler.replaceChildren(...t.resimler.map((b,i)=>{const u=URL.createObjectURL(b),r=h('img',{src:u,alt:'Resim '+(i+1)});r.addEventListener('load',()=>URL.revokeObjectURL(u));
  return h('div',{},r,h('button.simge',{type:'button','aria-label':'Resim '+(i+1)+' kaldır',onclick:()=>{t.resimler.splice(i,1);resimCiz();kaydet();resimEkle.focus();}},ikon(I.kapat)));}));resimler.hidden=!t.resimler.length;resimEkle.disabled=t.resimler.length>=EN_COK_RESIM;};resimCiz();
 const tb=dlist(teknik,TEKNIK_AD),tk=h('input',{type:'checkbox',checked:t.teknik,onchange:()=>{t.teknik=tk.checked;tb.hidden=!t.teknik;kaydet();}});tb.hidden=!t.teknik;
 a.tabaka('Görüş bildir',kapat=>h('div.form.gorusform.iki2',{},a.grup('Tür',a.secimler('Tür',Object.entries(TURLER),t.tur,v=>{t.tur=v;ekCiz();kaydet();})),h('div.form',{},baslik,aciklama,ek,kod),h('div.form',{},alan('Hangi ekran',secKutu(EKRANLAR,t.ekran,v=>{t.ekran=v;kaydet();})),
  a.grup('Önem',a.secimler('Önem',Object.entries(ONEMLER),t.onem,v=>{t.onem=v;kaydet();},'bolum')),
  a.grup('Resim (en çok 5)',resimler,h('div.satir',{},resimEkle,dosya),h('small',{},'Ekran resminde listen ve fiyatların görünebilir. Paylaşmak istemediğini ekleme.')),
  a.grup('Teknik bilgi',h('label.onay',{},tk,'Görüşle birlikte gönder'),tb,h('small',{},'Yalnız burada yazanlar gider. Liste, fiyat ve anahtar eklenmez.')),
  h('small',{},'Görüşünü, resimlerini ve adını BrickLab yöneticisi görür.')),
  h('button.ana',{type:'button',onclick:dene(async()=>{
   const kotu=[baslik,aciklama,kod].filter(x=>!x.bak());if(kotu.length){kotu[0].i.focus();return;}
   const id=crypto.randomUUID();clearTimeout(taslakSayac);await koy({hesap:no,id,govde:govde(t,id,teknik),taslak:{...t,resimler:[]},resimler:t.resimler,hata:''});clearTimeout(taslakSayac);await kaldir(no,'taslak');kapat();cizici?.();gonder();})},'Gönder')));
}

// ---- Bir görüş: ayrıntı, yazışma; yöneticide durum, birleştirme, iç not
const gunSaat=t=>new Date(t).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),durumYazi=g=>DURUMLAR[g.durum]+(g.surum?', '+g.surum:'');
async function gorusAc(no){
 const {h,dene,alan}=a,oku=async()=>{const r=await iste('gorus/'+no);if(r.kod!==200)throw new Error(ileti(r));return r.j;};let g=await oku();const yon=liste?.yonetici,k=h('div.form.gorusform');let yazi='',ic=false;
 const post=async(yol,b)=>{const r=await iste('gorus/'+no+'/'+yol,{yontem:'POST',govde:b});if(r.kod>=300)throw new Error(ileti(r));};
 const yenile=async()=>{g=await oku();ciz();yukle().catch(()=>{});};
 function yonetim(){
  let d=g.durum;const s=h('input',{value:g.surum||SURUMLER[0].surum,maxLength:40,autocomplete:'off'}),sa=alan('Hangi sürümde',s),an=h('input',{value:g.ana||'',inputMode:'numeric',maxLength:12,autocomplete:'off',placeholder:'Numara'});sa.hidden=d!=='yapildi';
  return h('details',{},h('summary',{},'Durumu değiştir'),h('div.form',{},alan('Durum',secKutu(DURUMLAR,d,v=>{d=v;sa.hidden=d!=='yapildi';})),sa,alan('Aynı konudaki asıl görüş (isteğe bağlı)',an,{ipucu:'Birleşen görüş, aslının durumunu izler.'}),h('button',{type:'button',onclick:dene(async()=>{
   const n=an.value.trim().replace('#','');if(n&&!/^\d{1,12}$/.test(n))throw new Error('Görüş numarası yaz. Örnek: 12');await post('durum',{durum:d,surum:d==='yapildi'?s.value.trim():'',ana:n?+n:null});await yenile();})},'Kaydet')));
 }
 function ciz(){
  const y=h('textarea',{rows:3,maxLength:4000,value:yazi,oninput:()=>{yazi=y.value;}}),i=h('input',{type:'checkbox',checked:ic,onchange:()=>{ic=i.checked;}}),not=g.surum&&notluSurum(g.surum);let istek=crypto.randomUUID();
  k.replaceChildren(...[h('dl.gorusbilgi',{},[['Durum',durumYazi(g)],['Tür',TURLER[g.tur]],['Önem',ONEMLER[g.onem]],['Ekran',EKRANLAR[g.ekran]||g.ekran],['Tarih',gunSaat(g.tarih)],g.kisi&&['Gönderen',g.kisi+' ('+g.kullanici+')'],g.ana&&['Asıl görüş','#'+g.ana]].filter(Boolean).flatMap(([x,v])=>[h('dt',{},x),h('dd',{},v)])),
   not&&h('details',{},h('summary',{},'Sürüm notu'),h('ul',{},(not.notlar.some(n=>n[1]===g.no)?not.notlar.filter(n=>n[1]===g.no):not.notlar).map(n=>h('li',{},Array.isArray(n)?n[0]:n)))),
   h('p.gorusmetin',{},g.aciklama),...Object.entries(g.ek||{}).map(([e,v])=>h('div',{},h('h3',{},EK_AD[e]||e),h('p.gorusmetin',{},v))),
   g.resim>0&&h('div.gorusresim',{},Array.from({length:g.resim},(_,n)=>h('button.resimac',{type:'button','aria-label':'Resim '+(n+1)+', büyüt',onclick:e=>e.currentTarget.classList.toggle('buyuk')},h('img',{src:'/api/gorus/'+g.no+'/resim/'+(n+1),alt:'',loading:'lazy'})))),
   g.teknik&&h('details',{},h('summary',{},'Teknik bilgi'),dlist(g.teknik,TEKNIK_AD)),
   g.yazilar.length>0&&h('div.yazisma',{},g.yazilar.map(x=>h('div'+(x.ic?'.ic':x.yonetici?'.yon':''),{},h('small',{},(x.ic?'İç not':x.yonetici?'Yönetici':yon&&!g.benim?g.kisi:'Sen')+', '+gunSaat(x.zaman)),h('p.gorusmetin',{},x.metin)))),
   alan('Yanıt yaz',y),yon&&h('label.onay',{},i,'İç not: yalnız yönetici görür'),
   h('button.ana',{type:'button',onclick:dene(async()=>{if(!y.value.trim())throw new Error('Bir şey yaz');await post('yazi',{istek,metin:y.value.trim(),ic});istek=crypto.randomUUID();yazi='';ic=false;await yenile();})},'Gönder'),yon&&yonetim()].filter(Boolean));
 }
 ciz();a.tabaka('#'+g.no+' '+g.baslik,()=>k);k.closest('dialog').addEventListener('close',()=>a.ekranYenile());yukle().catch(()=>{});
}

// ---- Ayarlar › Görüş bildir
// Menüde yazan sayı; daha okunmadıysa null
export const gorusSayi=()=>liste?.hesap===hesap?liste.gorusler.length:null;
export function gorusIcerik(){
 const {h,ikon,I,dene}=a,l=h('div.bolumler'),not=h('p',{role:'status'}),yeni=h('button.ana',{'data-ayar':'yeniGorus',onclick:dene(formAc)},ikon(I.arti),'Yeni görüş'),baslik=h('h2',{},'Görüşlerim'),suzgec=h('div.form.gorussuz',{hidden:true}),disa=h('div.satir',{hidden:true},h('button',{onclick:dene(async()=>{
  const r=await iste('gorus-dosya');if(r.kod!==200)throw new Error(ileti(r));await a.indir(dosyaMetni(r.j.gorusler),'text/plain;charset=utf-8','bricklab-gorusler-'+new Date().toISOString().slice(0,10)+'.txt');})},ikon(I.getir),'Dosyaya aktar'));
 if(liste?.hesap!==hesap)liste=null;let hata='',araSayac;const getir=()=>yukle().then(()=>{hata='';},e=>{hata=e.message;}).then(()=>cizici?.());
 suzgec.append(a.araKutu('Görüşlerde ara',suz.ara,v=>{suz.ara=v.trim().slice(0,100);clearTimeout(araSayac);araSayac=setTimeout(getir,350);}),h('div.cift',{},secKutu({'':'Bütün türler',...TURLER},suz.tur,v=>{suz.tur=v;getir();},{'aria-label':'Tür'}),secKutu({'':'Bütün durumlar',...DURUMLAR},suz.durum,v=>{suz.durum=v;getir();},{'aria-label':'Durum'})));
 const satir=(y,alt,etiket,is,c='')=>h('button.secenek'+c,{onclick:dene(is)},h('span',{},y,c&&h('span.gizli',{},', yeni'),h('small',{},alt)),h('span.etiketcik',{},etiket));
 const ciz=cizici=async()=>{
  if(cizici!==ciz)return;const {taslak,giden}=await yerelden(),yon=!!liste?.yonetici;if(cizici!==ciz)return;
  yeni.lastChild.textContent=taslakDolu(taslak)?'Taslağa devam et':'Yeni görüş';baslik.textContent=yon?'Gelen görüşler':'Görüşlerim';suzgec.hidden=disa.hidden=!yon;
  l.replaceChildren(...giden.map(x=>satir(x.govde.baslik,x.hata||'Bağlantı gelince gönderilir',x.hata?'Gönderilemedi':'Bekliyor',async()=>{
   if(!x.hata){await gonder();return;}
   if(taslakDolu(taslak)&&!await a.onay('Taslağın değişir','Şimdiki taslağın yerine bu görüş açılır.','Aç'))return;
   await koy({hesap,id:'taslak',t:{...x.taslak,resimler:x.resimler}});await kaldir(hesap,x.id);await formAc();cizici?.();})),
   ...(liste?.gorusler||[]).map(g=>satir(g.baslik,[TURLER[g.tur],'#'+g.no,new Date(g.tarih).toLocaleDateString('tr-TR',{day:'numeric',month:'long'}),g.kisi].filter(Boolean).join(' · '),durumYazi(g),()=>gorusAc(g.no),g.yeni?'.yeni':'')));
  l.hidden=!l.childElementCount;not.textContent=hata||(!liste?'Bakılıyor…':l.hidden?yon&&(suz.ara||suz.tur||suz.durum)?'Bu süzgece uyan görüş yok.':'Henüz görüş yok.':'');not.hidden=!not.textContent;
 };
 ciz();setTimeout(getir);
 return [h('div.satir',{},yeni),h('section',{},baslik,suzgec,not,l,disa)];
}
