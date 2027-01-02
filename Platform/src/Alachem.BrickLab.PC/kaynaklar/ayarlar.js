// Ayarlar: gruplu menü, ayar arama, bölümler. Uygulamanın parçalarını kur(ortak) ile alır; kendisi uygulama.js'i içe almaz.
// Üstteki kısım arayüzsüzdür (arayuz.test.mjs). Kaynak seçimi kurulum.js, görüş gorus.js, sürüm hakkinda.js, sunucu yedeği yedek.js'tedir.
import * as V from './veri.js';
import * as H from './hesap.js';
import * as K from './kurulum.js';
import * as GB from './gorus.js';
import * as HK from './hakkinda.js';
import * as YD from './yedek.js';
import {BL_MARKA,YASAL_SURUM} from './yasal.js';
import {SURUMLER} from './surumler.js';

// Menü: [grup, [bölüm, ad, simge, bölümün başındaki açıklama]]
export const GRUPLAR=[
 ['Uygulama',[['gorunum','Görünüm','gunes','Renkler ve yazı. Bütün cihazlarında aynı olur.'],['liste','Liste ve tarama','liste','Listede ne öne çıksın, kamera nasıl çalışsın.'],['sunucu','Sunucu','sunucu','Listelerinin durduğu sunucunun adresi ve bağlantısı.']]],
 ['Veri',[['fiyat','Fiyat','etiket','Fiyat nereden gelsin, ne sıklıkta yenilensin.'],['katalog','Katalog','kareler','Herkesin ortak kullandığı ürün kayıtları.'],['dosya','Dosya ve yedek','getir','Listelerini dosyadan al, dosyaya ver, yedekle.']]],
 ['Hesap',[['hesap','Hesap','kisi','Bilgilerin, parolan ve verilerin.'],['yasal','Gizlilik ve yasal','kilit','Hangi verinin neden işlendiği ve kullanım koşulları.']]],
 ['Destek',[['gorus','Görüş bildir','gorus','Fikrini, gördüğün hatayı ya da sorunu yaz. Yanıtı burada okursun.'],['hakkinda','Hakkında','info','Sürüm, yenilikler ve özellikler.']]]];
export const BOLUMLER=GRUPLAR.flatMap(g=>g[1]);
// Menüde olmayan alt sayfalar: [ad, üst bölüm, açıklama]
export const ALT={ozellik:['Özellikler','hakkinda','Dokununca ilgili yere gider.']};
// Aramanın dizini: [bölüm, satır (data-ayar), ad, başka sözler, koşul]. Her satır anahtarı bölümün kodunda durmalı (test denetler)
export const DIZIN=[
 ['gorunum','tema','Tema','renk koyu açık karanlık gece siyah nebula'],['gorunum','yaziTipi','Yazı tipi','font harf geniş eski'],['gorunum','yaziBoyu','Yazı boyu','büyük küçük punto okunaklı'],
 ['liste','goster','Vurgulanan fiyat','satış öne çıkan'],['liste','yeniDurum','Boş listeye ilk eklenen','sıfır ikinci el durum'],['liste','oto','Oto çekim','kamera tarama kendiliğinden'],
 ['sunucu','sunucuAdres','Sunucu adresi','tailscale bağlantı ip pi link kopyala'],['sunucu','sunucuDurum','Bağlantı','tailscale dene çevrimdışı kopuk'],['sunucu','sunucuDegis','Sunucuyu değiştir','tailscale adres başka yeni pi'],
 ['fiyat','kaynak','Fiyat kaynağı','bricklink sunucu nereden'],['fiyat','yenile','Fiyatları yenile','sıklık haftada bir her gün'],['fiyat','cek','Bütün fiyatları şimdi çek','güncelle tazele'],['fiyat','api','BrickLink API anahtarı','bağlantı consumer token çağrı'],['fiyat','apiSil','Anahtarı sil','bricklink api kaldır','anahtar'],
 ['katalog','katalog','Kataloğu güncelle','ürün sayısı yenile minifigür set'],
 ['dosya','yedekAl','Yedek indir','kopya sakla json'],['dosya','yedekYukle','Yedekten yükle','geri yükle kopya'],['dosya','al','Dosyadan al','içe aktar excel bsx csv xml'],['dosya','ver','Dışa aktar','excel bsx kaydet ver'],['dosya','ornek','Örnek Excel','kalıp şablon'],['dosya','sunucuyedek','Sunucu yedeği','gece bilgisayar klasör','sunucuyedek'],
 ['hesap','bilgi','Ad ve e-posta','bilgilerim profil isim'],['hesap','avatar','Hesap rengi','avatar'],['hesap','parola','Parola','şifre güvenlik değiştir'],['hesap','ikiAdim','İki adımlı giriş','güvenlik doğrulama kod telefon authenticator'],['hesap','oturumlar','Açık oturumlar','cihaz güvenlik oturum'],['hesap','cikis','Çıkış yap','oturum kapat'],['hesap','izin','Fotoğrafla tanıma izni','brickognize kamera gizlilik'],['hesap','verilerim','Verilerimi indir','kvkk kişisel veri'],['hesap','hesapSil','Hesabımı sil','kapat kaldır'],
 ['yasal','metinler','Gizlilik ve yasal metinler','kvkk koşullar lisans açık rıza'],
 ['gorus','yeniGorus','Yeni görüş','hata bildir fikir soru öneri destek yardım'],
 ['hakkinda','surum','Sürüm','güncelleme güncelle geri dön'],['hakkinda','notlar','Sürüm notları','yenilikler'],['hakkinda','ozellik','Özellikler','neler var'],['hakkinda','yildiz','Yıldızlar ne demek?','renk işaret mavi sarı kırmızı yeşil not istek eksik'],['hakkinda','tanitim','Tanıtımı yeniden izle','başlangıç hoş geldin yardım nasıl']];
const duz=t=>String(t).toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g,c=>'cgiosuaiu'['çğıöşüâîû'.indexOf(c)]).trim();
export const bolumAd=k=>ALT[k]?.[0]||BOLUMLER.find(b=>b[0]===k)?.[1]||'';
// Her söz bir kelimenin başında geçmeli; adı tutanlar önce gelir. kosul(ad): koşullu satır şimdi var mı
export function ara(metin,kosul=()=>true){
 const s=duz(metin).split(/\s+/).filter(Boolean);if(!s.length)return [];
 return DIZIN.filter(d=>!d[4]||kosul(d[4])).map((d,i)=>{const ad=' '+duz(d[2]),hepsi=ad+' '+duz(d[3])+' '+duz(bolumAd(d[0]));return {d,i,puan:!s.every(x=>hepsi.includes(' '+x))?0:s.every(x=>ad.includes(' '+x))?2:1};})
  .filter(x=>x.puan).sort((a,b)=>b.puan-a.puan||a.i-b.i).map(x=>x.d);
}
// Yazılan sunucu adresi: "ad.ağ.ts.net" da olur, sondaki yol atılır. Kural PC uygulamasındakiyle aynı (Ayar.cs, Adres): yalnız https ve *.ts.net. Uymuyorsa null
export function adresCoz(t){
 let s=String(t??'').trim().toLowerCase();if(!s.includes('://'))s='https://'+s;s=s.replace(/^(https:\/\/[^/]+)\/.*$/,'$1');
 const m=/^https:\/\/((?=.{1,253}(?::|$))[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+\.ts\.net)(?::([1-9][0-9]{0,4}))?$/.exec(s);
 return m&&!(+m[2]>65535)?s:null;
}
// ---- Menüde yazan şimdiki değerler
const TEMA_KISA={sistem:'Cihazla aynı',koyu:'Koyu',acik:'Açık'},YENILE=[[1,'Her gün'],[7,'Haftada bir'],[30,'Ayda bir'],[0,'Yalnız ben isteyince']];
const kucuk=t=>t[0].toLocaleLowerCase('tr')+t.slice(1),temaAd=k=>TEMA_KISA[k]||V.TEMALAR[k][0];
export const gorunumYazi=a=>temaAd(a.tema)+', '+kucuk(V.YAZI_BOYLARI[a.yaziBoyu])+' yazı';
export const listeYazi=a=>(a.goster==='bl'?'Vurgu yok':'Satış vurgulu')+', oto çekim '+(a.oto?'açık':'kapalı');
export const fiyatYazi=a=>K.KAYNAKLAR[V.kaynak(a)].ad+', '+(V.blMi(a)?a.api?'en çok 6 saatlik':'anahtar girilmedi':a.yenile?kucuk(YENILE.find(x=>x[0]===a.yenile)?.[1]||a.yenile+' günde bir'):'elle yenilenir');
export const gunYazi=t=>new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});
export function gecenGun(t,simdi=Date.now()){
 const g=x=>{const d=new Date(x);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());},n=Math.round((g(simdi)-g(t))/864e5);return n<=0?'bugün':n===1?'dün':n<=30?n+' gün önce':gunYazi(t);
}
export const yedekYazi=(a,simdi)=>a.yedek?.tarih?'Son yedek '+gecenGun(a.yedek.tarih,simdi):'Henüz yedek yok';

// ---- Ekran
const RENKLER=[['#ffcf1f','Sarı'],['#5ed3a5','Yeşil'],['#8ab8ff','Mavi'],['#cfa5f3','Mor'],['#ff9d7a','Turuncu'],['#f3f5f8','Beyaz']];
const TEMA_GRUP=[['BrickLab',['sistem','acik','koyu']],['Açık renkler',['inci','buzul','leylak','kum']],['Koyu renkler',['aurora','gece','nebula','karbon','gul','siyah']]];
/** o: uygulamanın parçaları (uygulama.js, "Ayarlar"). Döner: sayfa, geri, geriVar, sifirla, yedekAl, yedekYukle, yedekVar */
export function kur(o){
 const {h,ikon,I,dene,pencere,onay,parolaAlan,secimler,simge}=o,$=id=>document.getElementById(id);
 let bolum=null,sekme=0,metin='',odak=null,kayitli=null,kayitSayac,katalogSayi=null,katalogZaman=0,yedekEski=false;
 const ayar=()=>o.veri.ayar,yedekVar=()=>V.yedekGerek(o.veri);

 // ---- Satır, kart ve denetimler. k: DIZIN'deki satır anahtarı
 const satir=(k,ad,alt,denetim,c='')=>h('div.as'+c,{'data-ayar':k},h('div.asad',{},h('span',{id:'as-'+k},ad),alt&&(alt.nodeType?alt:h('small',{},alt))),denetim&&h('div.asdenetim',{},denetim));
 const deger=(k,ad,d,alt='')=>satir(k,ad,alt,h('b',{},d),'.asdeger');
 // Anahtar: bütün satır dokunulur
 const anahtar=(k,ad,alt,acik,is,oz={})=>h('button.as.anahtar',{type:'button',role:'switch','aria-checked':String(!!acik),'aria-labelledby':'as-'+k,'aria-describedby':'ac-'+k,'data-ayar':k,onclick:dene(is),...oz},h('span.asad',{},h('span',{id:'as-'+k},ad),h('small',{id:'ac-'+k},alt)),h('i.kol'));
 const dugme=(y,is,c='')=>h('button'+c,{type:'button',onclick:dene(is)},y);
 // Bir satırdaki düğmenin adı satırın adıyla birlikte okunur ("Parola, Değiştir")
 const isSatir=(k,ad,alt,y,is,c='')=>{const b=dugme(y,is,c);b.id='ad-'+k;b.setAttribute('aria-labelledby','as-'+k+' ad-'+k);return satir(k,ad,alt,b);};
 const git=(k,ad,alt,is,c='')=>h('button.secenek'+c,{type:'button','data-ayar':k,onclick:is},h('span',{},ad,alt&&h('small',{},alt)),ikon(I.sag));
 const kart=(ad,...ic)=>h('section',{},h('h2',{},ad),h('div.asliste',{},ic));
 const tehlike=(...ic)=>h('section.tehlikeli',{},h('h2',{},'Geri alınamaz'),h('div.asliste',{},ic));

 // ---- Kaydetme: anında yazılır, kartın başında kısa süre "Kaydedildi" durur (üstten bildirim çıkmaz)
 const duyuru=()=>$('ayarduyuru')||document.body.appendChild(h('div.gizli',{id:'ayarduyuru',role:'status'}));
 function kaydedildi(k){
  const y=o.es?.isik==='kirmizi'?'Bu cihazda kaydedildi':'Kaydedildi';kayitli={k,y,t:Date.now()};o.ciz();const d=duyuru();d.textContent='';setTimeout(()=>{d.textContent=y;},50);
  clearTimeout(kayitSayac);kayitSayac=setTimeout(()=>{kayitli=null;document.querySelector('#sayfa .kayitli')?.remove();},2500);
 }
 async function kaydet(k,v,alan=k){
  const a=ayar(),eski=a[alan];if(eski===v)return;odakTut();a[alan]=v;
  try{await o.yazVeri();}catch(e){a[alan]=eski;o.ciz();throw e;}
  kaydedildi(k);
 }
 // Klavyeyle gezilirken ekran yeniden çizilince odak aynı denetimde kalır
 const odaklar=e=>[...(e.matches('button,a')?[e]:e.querySelectorAll('button,select,input,a,summary'))];
 function odakTut(){const e=document.activeElement,s=e?.closest?.('#sayfa [data-ayar]');if(s&&e.matches(':focus-visible'))odak=[s.dataset.ayar,odaklar(s).indexOf(e)];}
 const bul=k=>document.querySelector('#sayfa [data-ayar="'+k+'"]')||(k==='b-hesap'?document.querySelector('#sayfa [data-ayar="kisi"]'):null);

 // ---- Yedek
 async function yedekAl(){
  const p=parolaAlan('Yedek şifresi (isteğe bağlı)','new-password',{ipucu:'Boş bırakırsan dosyayı eline geçiren herkes listelerini okuyabilir.'}),s=await pencere('Yedek indir',h('div',{},h('p',{},'Listelerin zaten hesabında durur. Yedek, kendinde ayrı bir kopya olsun diyedir.'),p),[['Vazgeç',null],['İndir',()=>[p.i.value],'ana']]);if(!s)return;
  const veri=o.veri,iz=V.listeIzi(veri),tarih=Date.now(),{api,...ayarlar}=veri.ayar,v={...veri,ayar:ayarlar},kilit=s[0]?{tuz:V.yeniTuz(),tur:V.TUR}:null;
  const d=new Blob([JSON.stringify({tur:'bricklab-yedek',surum:1,tarih,ad:o.kayit.ad,kilit,veri:kilit?await V.sifrele(await V.anahtar(s[0],kilit.tuz),v):v})]),asim=d.size>V.YEDEK_BOY?'dosya 50 MB sınırını aşıyor':V.sinirAsimi(veri);
  if(asim&&!await onay('Bu yedek geri yüklenemez','Sebebi: '+asim+'. Önce listeleri bölmen gerekir.','Yine de indir'))return;
  if(!await o.indir(d,'application/json','bricklab-'+new Date().toISOString().slice(0,10)+'.json')||asim)return;
  veri.ayar.yedek={tarih,iz};await o.yazVeri();o.ciz();
 }
 async function yedekYukle(f){
  const bozuk=()=>new Error('Yedek dosyası geçersiz'),veri=o.veri;if(f.size>V.YEDEK_BOY)throw new Error('Yedek yüklenmedi: dosya 50 MB sınırını aşıyor.');
  let j;try{j=JSON.parse(await f.text());}catch{throw bozuk();}
  if(!['bricklab-yedek','brickoto-yedek'].includes(j?.tur)||j.surum!==1)throw bozuk();
  let v=j.veri;
  if(j.kilit){
   const t=j.kilit;if(typeof t.tuz!=='string'||!Number.isInteger(t.tur)||t.tur<100000||t.tur>2000000)throw bozuk();
   const p=await o.sor('Yedek şifresi','Şifre','','password');if(!p)return;
   v=await V.coz(await V.anahtar(p,t.tuz,t.tur),v);
  }
  // Yedekteki listeler hesaba eklenir, hesapta duranların üstüne yazılmaz
  const l=H.yedekListeler(veri.listeler,v,V.temizle(v).listeler);if(!l.length)throw new Error('Bu yedekteki listeler zaten hesabında.');
  const bos=veri.listeler.length===1&&!veri.listeler[0].urunler.length&&!veri.listeler[0].teklif;veri.listeler.splice(bos?0:veri.listeler.length,bos?1:0,...l);veri.aktif=veri.listeler.indexOf(l[0]);await o.yazVeri();o.git('listeler');return true;
 }

 // ---- BrickLink anahtarı
 async function apiGir(){
  const ad={ck:'Consumer Key',cs:'Consumer Secret',tk:'Token Value',ts:'Token Secret'},i={};for(const k in ad)i[k]=h('input',{type:'password',autocomplete:'off'});
  const r=await pencere('BrickLink API anahtarı',h('div',{},h('p',{},'Dört değeri BrickLink API sayfasından kopyala. Gerçek bir fiyatla denenir, sunucuda şifreli durur ve bir daha gösterilmez.'),h('p',{},h('a',{href:'https://www.bricklink.com/v2/api/welcome.page',target:'_blank',rel:'noopener noreferrer'},'BrickLink API sayfasını aç'),' (satıcı hesabı ister)'),Object.keys(ad).map(k=>h('label',{},ad[k],i[k]))),
  [['Vazgeç',null],['Kaydet ve dene',async()=>{const x={},once=ayar().api;for(const k in ad){x[k]=i[k].value.trim();if(!/^[A-Za-z0-9]{8,64}$/.test(x[k]))throw new Error(ad[k]+' eksik ya da hatalı');}
  // Anahtar yalnız sunucuda kullanılır: kaydedilir, denenir; ilk anahtar çalışmazsa geri silinir
  await H.anahtarYaz(x);try{await V.anahtarDene(ayar());}catch(e){if(!once)await H.anahtarSil().catch(()=>{});throw new Error(e.message+(once?' Yeni anahtar kayıtlı kaldı, değerleri düzeltip yeniden kaydet.':' Anahtar kaydedilmedi.'));}return true;},'ana']]);
  if(!r){o.ciz();return;}
  ayar().api={sunucuda:true};o.durumUnut();await o.yazVeri();o.ciz();o.fiyatSifirla();
  dene(()=>o.tazele(false))();
 }
 const anahtarSil=async()=>{const a=ayar();if(!await onay('Anahtarı sil',a.kaynak==='bricklink'?'Anahtar hesabından silinir. Yeni anahtar girene kadar fiyat gelmez.':'Anahtar hesabından silinir. Fiyat sunucudan gelir.','Sil','tehlike'))return;await H.anahtarSil();a.api=null;o.durumUnut();await o.yazVeri();o.ciz();o.isikYaz();};
 const blMarka=()=>h('p.blmarka',{},h('small',{lang:'en'},BL_MARKA));
 function apiKart(){
  const a=ayar();if(!a.api&&!V.blMi(a))return null;
  if(!a.api)return kart('BrickLink bağlantısı',isSatir('api','API anahtarı','Girilmedi. Anahtar olmadan fiyat gelmez.','Anahtar gir',apiGir,'.ana'),
   satir('apiYer','Anahtar nereden alınır?','BrickLink satıcı hesabınla açılır.',h('a.dugme',{href:'https://www.bricklink.com/v2/api/welcome.page',target:'_blank',rel:'noopener noreferrer'},'BrickLink API sayfası')),blMarka());
  if(!V.blMi(a))return kart('BrickLink bağlantısı',deger('api','API anahtarı','Kullanılmıyor','Anahtarın duruyor. BrickLink\'i seçersen yeniden girmen gerekmez.'));
  const n=h('small',{role:'status'},'Fiyat doğrudan BrickLink\'ten geliyor.'),sayi=h('b',{},'…'),uyari=h('p.hata'),
  goster=()=>V.blDurum().then(d=>{sayi.textContent=(+d.cagri||0).toLocaleString('tr-TR')+' / '+V.SINIR.toLocaleString('tr-TR');uyari.textContent=d.uyari||'';}).catch(()=>{sayi.textContent='Okunamadı';});
  goster();
  return kart('BrickLink bağlantısı',satir('baglanti','Bağlantı',n,dugme('Dene',async()=>{n.textContent='Deneniyor…';try{const f=await V.anahtarDene(a);n.textContent='Çalışıyor. Deneme: sw0004 ikinci el '+o.tam(f.satista.ort||f.satilan.ort||null);}catch(e){n.textContent=e.message;}goster();})),
   satir('cagri','Çağrı','Son 24 saatte kullanılan',sayi,'.asdeger'),uyari,isSatir('api','API anahtarı','Sunucuda şifreli durur, gösterilmez.','Değiştir',apiGir),blMarka());
 }

 // ---- Bölümler
 const icerik={
  gorunum(){
   const a=ayar();
   return [kart('Tema',h('div.temalar',{'data-ayar':'tema'},TEMA_GRUP.map(([y,l],i)=>h(i&&!o.pc.matches?'details':'div',{role:'group','aria-label':y,open:l.includes(a.tema)},h(i&&!o.pc.matches?'summary':'h3',{},y),h('div.temasira',{},l.map(k=>h('button.temakart',{type:'button',title:V.TEMALAR[k][1],'aria-pressed':String(a.tema===k),onclick:dene(()=>kaydet('tema',k))},h('span.ornek',{'data-tema':k},h('i'),h('i'),h('i')),h('span',{},temaAd(k))))))))),
    kart('Yazı',satir('yaziTipi','Yazı tipi','',yaziSec(a)),satir('yaziBoyu','Yazı boyu','',secimler('Yazı boyu',Object.entries(V.YAZI_BOYLARI),a.yaziBoyu,v=>kaydet('yaziBoyu',v),'bolum')))];
  },
  liste(){
   const a=ayar();
   return [kart('Liste',satir('goster','Vurgulanan fiyat','Listede öne çıkan sütun',secimler('Vurgulanan fiyat',[['satis','Satış'],['bl','Hiçbiri']],a.goster,v=>kaydet('goster',v),'bolum')),
    satir('yeniDurum','Boş listeye ilk eklenen','Türüne göre: minifigür ikinci el, öbürleri sıfır',secimler('Boş listeye ilk eklenen',[['oto','Türüne göre'],['1','İkinci el'],['0','Sıfır']],a.yeniDurum,v=>kaydet('yeniDurum',v),'bolum'))),
    kart('Tarama',anahtar('oto','Oto çekim','Onaydan sonra yeni ürünü koy, kamera kendisi çeker.',a.oto,()=>kaydet('oto',!a.oto)))];
  },
  sunucu(){
   const pcDurum=o.gorusArac.pcDurum,adres=h('small.sunadres',{},'…'),durum=h('small',{role:'status'},'Bakılıyor…'),surum=h('b',{},'…'),kap=h('div');let hedef='';
   const bak=async()=>{
    durum.textContent='Bakılıyor…';const [p,s]=await Promise.all([pcDurum(),fetch('/api/hesap/durum',{cache:'no-store',headers:{'X-BrickLab':'1'},signal:AbortSignal.timeout(15000)}).then(r=>r.ok?r.json():null).catch(()=>null)]);
    hedef=p?p.hedef||'':location.origin;adres.textContent=hedef||'Yazılmamış';durum.textContent=p?p.ileti:s?'Sunucuya bağlandı.':'Sunucuya ulaşılamıyor. Bu cihazda Tailscale ve internet açık mı, bak.';surum.textContent=p?.sunucuSurum||s?.surum||'Okunamadı';
    if(!kap.firstChild)kap.append(p?isSatir('sunucuDegis','Sunucuyu değiştir','Adres penceresi açılır, orada denenir. BrickLab yeni adresle yeniden açılır.','Değiştir',()=>degis(true)):isSatir('sunucuDegis','Sunucuyu değiştir','Yazdığın adres bu cihazda açılır.','Değiştir',()=>degis(false)));
   };
   const degis=async pc=>{
    const n=o.es?.bekleyen||0;if(n&&!await onay('Gönderilmemiş değişiklik var',n+' değişiklik henüz sunucuya gitmedi. Bu cihazda bekler, eski adrese dönünce gider.','Yine de değiştir'))return;
    if(pc){const r=await fetch('/pc/ayar',{method:'POST',headers:{'X-BrickLab':'1'}});if(!r.ok)throw new Error('Adres penceresi açılamadı');return;}
    const i=h('input',{type:'url',inputMode:'url',autocomplete:'off',autocapitalize:'none',spellcheck:false,maxLength:260,placeholder:'https://bricklab.ornek-ag.ts.net'});
    const u=await pencere('Sunucuyu değiştir',h('div',{},h('label',{},'Yeni sunucu adresi',i),h('p.asnot',{},'Listelerin taşınmaz, her sunucunun hesabı ve listeleri ayrıdır. Ana ekrandaki simge eski adreste kalır; yeni adres açılınca onu da ana ekrana ekle.')),
     [['Vazgeç',null],['Aç',()=>{const a=adresCoz(i.value);if(!a)throw new Error('Adres https://ad.ağ.ts.net biçiminde olmalı.');if(a===location.origin)throw new Error('Zaten bu adrestesin.');return a;},'ana']]);
    if(u)location.assign(u);
   };
   bak();
   return [kart('Bağlantı',isSatir('sunucuAdres','Sunucu adresi',adres,'Kopyala',async()=>{if(!hedef)return;try{await navigator.clipboard.writeText(hedef);}catch{throw new Error('Kopyalanamadı, adresi elle seç.');}durum.textContent='Adres kopyalandı.';}),
    isSatir('sunucuDurum','Bağlantı',durum,'Dene',bak),satir('sunucuSurum','Sunucu sürümü','',surum,'.asdeger')),
    kart('Başka sunucu',kap,h('p.asnot',{},'Aynı sunucunun Tailscale adı değiştiyse yeni adresini yaz; hesabın ve listelerin orada durur, yeniden giriş yaparsın.'))];
  },
  fiyat(){
   const a=ayar(),bl=V.blMi(a),n=h('p.asnot',{role:'status'},a.kaynak?'':'Henüz seçmedin. Şimdilik '+K.KAYNAKLAR[V.kaynak(a)].ad+' kullanılıyor.');
   const sec=K.kaynakKartlari(o,a.kaynak?V.kaynak(a):null,async y=>{
    odakTut();sec.inert=true;n.hidden=false;n.textContent='Kaydediliyor…';let oldu=false;try{await o.kaynakSec(y);oldu=true;}catch(e){o.hata(e.message);}
    if(o.sayfa!=='ayar')return;if(oldu)kaydedildi('kaynak');else o.ciz();});n.hidden=!!a.kaynak;sec.dataset.ayar='kaynak';
   const y=h('select',{'aria-labelledby':'as-yenile',onchange:dene(async()=>{await kaydet('yenile',+y.value);await o.tazele();})},YENILE.map(([v,t])=>h('option',{value:String(v)},t)));y.value=String(a.yenile);
   const t=o.listeler().flatMap(l=>l.urunler).filter(u=>!o.satildiMi(u)&&u.fiyat?.alindi).map(u=>u.fiyat.alindi),eski=t.length?t.reduce((p,q)=>Math.min(p,q)):0;
   return [kart('Fiyat kaynağı',sec,n,h('p.asnot',{},K.KATALOG_NOTU)),apiKart(),
    kart('Yenileme',bl?deger('yenile','Fiyatları yenile','6 saatte bir','BrickLink\'ten gelen fiyat en çok 6 saat gösterilebilir.'):satir('yenile','Fiyatları yenile','Süresi dolan fiyat kendiliğinden yenilenir.',y),
     isSatir('cek','Bütün fiyatları şimdi çek',eski?'En eski fiyat: '+gunYazi(eski):'Bütün listelerdeki ürünler','Şimdi çek',()=>o.tazele(true,o.listeler()))),
    a.api&&tehlike(isSatir('apiSil','BrickLink anahtarını sil','Hesabından silinir, istersen yeniden girersin.','Anahtarı sil',anahtarSil,'.tehlike'))];
  },
  katalog(){
   const n=h('b',{},'…'),g=h('b',{},'…'),f=h('b',{},'…'),d=h('small',{role:'status'}),b=dugme('Güncelle',async()=>{await V.katalogYenile();o.katalogUnut();setTimeout(bak,500);});
   const bak=()=>V.durum().then(({katalog:k,arsiv:s})=>{
    katalogYaz(k);n.textContent=k.adet?k.adet.toLocaleString('tr-TR'):'Henüz yok';g.textContent=k.adet?gunYazi(k.tarih):'Hiç';f.textContent=s?.fiyat?.toLocaleString('tr-TR')??'—';
    d.textContent=(k.calisiyor?'Alınıyor: '+k.alinan.toLocaleString('tr-TR')+' ürün':'Yeni çıkan ürünler eklenir.')+(k.hata?' '+k.hata:'');b.disabled=k.calisiyor;if(k.calisiyor)setTimeout(()=>{if(d.isConnected)bak();},1500);}).catch(e=>{d.textContent=e.message;});
   bak();
   return [kart('Ortak katalog',satir('sayi','Ürün','',n,'.asdeger'),satir('guncel','Son güncelleme','',g,'.asdeger'),satir('fiyatsayi','Kayıtlı fiyat','',f,'.asdeger'),satir('katalog','Kataloğu güncelle',d,b),h('p.asnot',{},'Ürün resimleri sunucuda saklanır; yenisi BrickLink\'ten gelir.'))];
  },
  dosya(){
   const dosya=h('input',{type:'file',accept:'.json,application/json',hidden:true,onchange:dene(async e=>{const f=e.currentTarget.files[0];e.currentTarget.value='';if(f)await yedekYukle(f);})}),y=ayar().yedek?.tarih;
   return [kart('Yedek',isSatir('yedekAl','Listelerimin yedeği',y?'Son yedek: '+gunYazi(y):'Henüz yedek almadın.','Yedek indir',yedekAl,yedekVar()?'.ana':''),isSatir('yedekYukle','Yedekten yükle','Listeler hesabına eklenir, duran listeler değişmez.','Dosya seç',()=>dosya.click()),dosya),
    kart('Liste dosyaları',isSatir('al','Dosyadan al','Excel, BSX, CSV, XML, JSON ve TXT','Dosya seç',()=>o.dosyaSec()),isSatir('ver','Dışa aktar','Excel ya da BSX','Aktar',()=>o.disaAktar()),isSatir('ornek','Örnek Excel','Boş kalıp, doldurup geri alırsın.','İndir',()=>o.ornekIndir())),
    YD.yedekKarti({...o.arac,pencere,onay,parolaAlan,satir,anahtar})];
  },
  hesap(){
   const a=ayar(),eski=kart('Bu cihazdaki eski listeler'),t=o.listeler().map(o.toplamlar),tp=k=>t.reduce((x,y)=>x+y[k],0);eski.hidden=true;
   o.eskiBekleyen().then(l=>{if(!l.length)return;eski.lastChild.append(...l.map(k=>satir('eski','Hesabına al','Eski kayıt: '+k.ad,dugme('Al',async()=>{if(await o.eskiAc(k))o.ciz();}))));eski.hidden=false;}).catch(()=>{});
   return [h('section.profil',{},h('div.kim2',{},avatar(),h('div',{},h('h2',{},o.kayit.ad),h('small',{},o.kayit.kullanici)),h('span.etiketcik',{},duzey())),
     h('dl.sayilar',{},[['Liste',String(o.listeler().length)],['Ürün',tp('adet').toLocaleString('tr-TR')],['Değer',o.lira(tp('bl'))],['Satılan',o.lira(tp('gelir'))]].map(([y,d])=>h('div',{},h('dt',{},y),h('dd',{},d))))),
    eski,
    kart('Profil',isSatir('bilgi','Ad ve e-posta',o.kayit.ad,'Düzenle',o.bilgiDuzenle),satir('avatar','Hesap rengi','',h('div.renkler',{role:'group','aria-label':'Hesap rengi'},RENKLER.map(([r,ad],i)=>{const b=h('button',{type:'button','aria-label':ad,title:ad,'aria-pressed':String(a.avatar===i),onclick:dene(()=>kaydet('avatar',i))});b.style.background=r;return b;})))),
    kart('Güvenlik',isSatir('parola','Parola','Değişince öbür cihazlardaki oturumların kapanır.','Değiştir',o.parolaDegistir),isSatir('ikiAdim','İki adımlı giriş','Parolandan sonra telefonundaki kod da sorulur.','Ayarla',o.ikiAdim),isSatir('oturumlar','Açık oturumlar','Hesabının açık olduğu cihazlar.','Göster',o.oturumlar),isSatir('cikis','Oturum','Bu cihazdaki oturumu kapatır.','Çıkış yap',o.cikis)),
    kart('İzin ve veriler',anahtar('izin','Fotoğrafla tanıma izni',a.izin?'Taradığın fotoğraf Brickognize\'a gider. Kapatırsan yenisi gönderilmez, öncekiler orada kalabilir.':'Kapalı. İlk taramada sorulur; vermezsen fotoğraf gönderilmez.',a.izin,async()=>{odakTut();if(a.izin)await kaydet('izin',false);else if(await o.izinAl())kaydedildi('izin');}),
     isSatir('verilerim','Verilerimi indir','Hesabındaki her şey tek dosyada.','İndir',o.verilerimIndir)),
    tehlike(isSatir('hesapSil','Hesabımı sil','Hesabın hemen kapanır, verilerin 30 gün sonra kalıcı olarak silinir.','Hesabımı sil',o.hesapSil,'.tehlike'))];
  },
  yasal:()=>[h('section',{},h('div.yasallar',{'data-ayar':'metinler'},o.yasalIcerik()))],
  gorus:()=>GB.gorusIcerik(),
  hakkinda:()=>[...HK.surumKarti(o.gorusArac),h('section',{},h('h2',{},'Daha fazla'),h('div.bolumler',{},git('ozellik','Özellikler','BrickLab neler yapar',()=>ac('ozellik')),git('yildiz','Yıldızlar ne demek?','Mavi, sarı, kırmızı, yeşil',()=>o.yildizAc()),git('tanitim','Tanıtımı yeniden izle','İlk açılıştaki kısa gezinti',()=>o.tanitimAc()),git('yasalBag','Gizlilik ve yasal','KVKK, koşullar, lisans',()=>ac('yasal')))),h('p.surum',{},'BrickLab v'+V.SURUM+' · Bir ALACHEM uygulaması')],
  ozellik(){
   const a=ayar(),b=k=>()=>ac(k),s=k=>()=>o.git(k),bl=V.blMi(a);
   return [h('section',{},h('div.bolumler.ozellikler',{},[['BrickLink araması','Kod ya da adla ara, kayıtlar sunucudan gelir',true,s('katalog')],['BrickLink fiyatı','Sıfır ve ikinci el, '+K.KAYNAKLAR[V.kaynak(a)].ad+' üzerinden',true,b('fiyat')],['Otomatik fiyat yenileme',bl?'En çok 6 saatte bir':YENILE.find(x=>x[0]===a.yenile)?.[1]||'',bl||!!a.yenile,b('fiyat')],
    ['Fotoğrafla tarama','Art arda çek, onayla, listeye eklensin',true,s('tara')],['Oto çekim','Onaydan sonra kamera kendisi çeker',a.oto,b('liste')],['Alış ve satış fiyatı','Ürüne dokun ya da Toplu fiyatla',true,s('ana')],['Dosya alma ve verme','Her dosya BrickLab kalıbına uydurulur',true,b('dosya')],['Hesap','Listelerin hesabında, bütün cihazlarda aynı',true,b('hesap')],
    ['BrickLink API',a.api&&!bl?'Anahtarın duruyor, Sunucu seçili':a.api?'Kendi anahtarınla':'Anahtarın olunca Fiyat bölümünden gir',!!a.api&&bl,b('fiyat')]].map(([y,alt,acik,is])=>h('button.secenek',{type:'button',onclick:is},h('span',{},y,h('small',{},alt)),h('span.etiketcik'+(acik?'.acik':''),{},acik?'Açık':'Kapalı')))))];
  }};
 function yaziSec(a){const k=secimler('Yazı tipi',Object.entries(V.YAZI_TIPLERI),a.yaziTipi,v=>kaydet('yaziTipi',v),'bolum');Object.keys(V.YAZI_TIPLERI).forEach((t,i)=>{k.children[i].dataset.yazi=t;});return k;}
 const duzey=()=>o.kayit.yonetici?'Yönetici':'Üye';
 function avatar(){const e=h('span.avatar',{'aria-hidden':'true'},[...o.kayit.ad][0].toLocaleUpperCase('tr'));e.style.background=(RENKLER[ayar().avatar]||RENKLER[0])[0];return e;}

 // ---- Menü
 const isaretler=()=>({gorus:o.isaret.gorus,hakkinda:o.isaret.hakkinda,dosya:yedekEski?'Sunucu yedeği eskidi':yedekVar()?ayar().yedek?.tarih?'Yedek alma zamanı geldi':'Henüz yedek almadın':''});
 const katalogYaz=k=>{katalogSayi=k.adet;katalogZaman=Date.now();const e=document.querySelector('#sayfa [data-ayar="b-katalog"] small');if(e)e.textContent=degerler.katalog();};
 const degerler={gorunum:()=>gorunumYazi(ayar()),liste:()=>listeYazi(ayar()),sunucu:()=>o.es?.isik==='kirmizi'?'Ulaşılamıyor':'Adres ve bağlantı',fiyat:()=>fiyatYazi(ayar()),katalog:()=>katalogSayi==null?'Ortak ürün kayıtları':katalogSayi?katalogSayi.toLocaleString('tr-TR')+' ürün':'Henüz boş',dosya:()=>yedekYazi(ayar()),
  hesap:()=>{const l=o.listeler();return l.length+' liste, '+l.reduce((x,y)=>x+o.toplamlar(y).adet,0).toLocaleString('tr-TR')+' ürün';},yasal:()=>'Son değişiklik '+gunYazi(YASAL_SURUM.slice(0,10)+'T12:00'),
  gorus:()=>{const n=GB.gorusSayi();return n==null?'Fikir, hata, soru':n?n+' görüş':'Henüz görüş yok';},hakkinda:()=>'Sürüm '+SURUMLER[0].surum};
 function menu(acik){
  const s=isaretler();
  // Telefonda Hesap satırı yok: üstteki kişi kartı aynı yere gider
  const g=o.pc.matches?GRUPLAR:[...GRUPLAR.slice(0,2),['Diğer',GRUPLAR.slice(2).flatMap(x=>x[1]).filter(b=>b[0]!=='hesap')]];
  return g.map(([y,l])=>h('div.mgrup',{role:'group','aria-label':y},h('h2',{},y),h('div.bolumler',{},l.map(([k,ad,i])=>h('button.secenek'+(s[k]?'.isaretli':''),{type:'button','data-ayar':'b-'+k,'aria-current':acik===k?'page':null,onclick:()=>ac(k)},ikon(I[i],1),h('span',{},ad,h('small',{},s[k]||degerler[k]())),s[k]&&h('i.nokta',{'aria-hidden':'true'}),ikon(I.sag))))));
 }
 const kosul=k=>k==='anahtar'?!!ayar().api:k==='sunucuyedek'?YD.gorunur():true;
 function sonuclar(){
  const l=ara(metin,kosul);if(!l.length)return [h('p.bossonuc',{},'"'+metin.trim()+'" için ayar bulunamadı.')];
  return [h('div.bolumler',{role:'group','aria-label':'Bulunan ayarlar'},l.map(([b,k,ad])=>h('button.secenek',{type:'button',onclick:()=>ac(b,k)},ikon(I[BOLUMLER.find(x=>x[0]===b)[2]],1),h('span',{},ad,h('small',{},bolumAd(b))),ikon(I.sag))))];
 }
 function menuKap(acik){
  const g=h('div.menuic'),say=h('span.gizli',{role:'status'}),sil=simge(I.kapat,'Aramayı temizle',()=>{metin=i.value='';ciz();i.focus();}),
  ciz=()=>{const v=metin.trim();sil.hidden=!v;g.replaceChildren(...v?sonuclar():menu(acik));say.textContent=v?g.querySelectorAll('.secenek').length+' ayar bulundu':'';},
  kutu=o.araKutu('Ayar ara',metin,v=>{metin=v.slice(0,60);ciz();},sil),i=kutu.querySelector('input');
  i.addEventListener('keydown',e=>{if(e.key==='Enter'&&metin.trim()){e.preventDefault();g.querySelector('.secenek')?.click();}else if(e.key==='Escape'&&metin){e.preventDefault();sil.click();}});ciz();
  return h('nav.ayarmenu',{'aria-label':'Ayarlar'},h('button.secenek.kisi',{type:'button','data-ayar':'kisi',onclick:()=>ac('hesap')},avatar(),h('span',{},o.kayit.ad,h('small',{},o.kayit.kullanici)),h('span.etiketcik',{},duzey()),ikon(I.sag)),kutu,say,g);
 }

 // Uzun bölüm telefonda kart başlıklarıyla sekmelere, PC'de iki sütuna ayrılır, sayfa uzamaz; başlığı sekme olmayan kart öncekinin yanındadır
 const SEKME={hesap:['Profil','Güvenlik','İzin ve veriler'],hakkinda:['Sürüm bilgisi','Sürüm notları','Daha fazla']};
 function sekmele(k,l){
  const t=SEKME[k];if(!t)return l;let i=0;l=l.filter(Boolean);
  for(const e of l){i=Math.max(i,t.indexOf(e.querySelector('h2')?.textContent));e.dataset.sekme=i;}
  // Sürüm notları uzundur, sağ sütun onundur; Hesap'ta solda Profil durur
  if(o.pc.matches){const sag=e=>k==='hesap'?+e.dataset.sekme>0:+e.dataset.sekme===1;return [h('div.asutun',{},l.filter(e=>!sag(e))),h('div.asutun',{},l.filter(sag))];}
  const goster=()=>{for(const e of l)e.classList.toggle('sekmedisi',+e.dataset.sekme!==sekme);};goster();
  return [secimler('Bölüm',t.map((y,j)=>[j,y]),sekme,v=>{sekme=v;goster();},'bolum'),...l];
 }
 // k: bölüm; satirK: aramadan gelindiyse gösterilecek satır
 function ac(k,satirK){
  const once=bolum;bolum=k;sekme=0;odak=o.pc.matches?k?['b-'+k,0]:null:k?['baslik']:['b-'+(ALT[once]?.[1]||once),0];
  if(satirK)odak=null;o.ciz();const g=satirK&&bul(satirK)?.closest('.sekmedisi');if(g){sekme=+g.dataset.sekme;o.ciz();}if(k||o.pc.matches)$('sayfa').scrollTop=0;else bul('b-'+once)?.scrollIntoView({block:'nearest'});
  const e=satirK&&bul(satirK);if(e){e.scrollIntoView({block:'center'});e.classList.add('bulundu');setTimeout(()=>e.classList.remove('bulundu'),2000);odaklar(e)[0]?.focus({preventScroll:true});}
 }
 function sayfa(){
  if(!odak)odakTut();const pc=o.pc.matches,sec=pc?bolum||'gorunum':bolum,alt=ALT[sec],eskiMenu=document.querySelector('#sayfa .ayarmenu')?.scrollTop||0;
  const ust=h('div.bas2.ayarbas',{},!pc&&sec&&simge(I.geri,alt?'Geri':'Ayarlara dön',geri,'.geri'),(pc||!sec)&&ikon(I.ayar,1),h('h1',{tabIndex:-1},!pc&&sec?bolumAd(sec):'Ayarlar'));
  const ic=sec&&h('div.ayaricerik',{'data-kay':'ayar-'+sec},h('div.bolumbas',{},pc&&alt&&simge(I.geri,'Geri',geri,'.geri'),h('div',{},pc&&h('h2',{},bolumAd(sec)),h('p',{},alt?.[2]||BOLUMLER.find(b=>b[0]===sec)[3]))),sekmele(sec,icerik[sec]()));
  if(kayitli&&ic&&Date.now()-kayitli.t<2500)ic.querySelector('[data-ayar="'+kayitli.k+'"]')?.closest('section').querySelector('h2')?.append(h('span.kayitli',{'aria-hidden':'true'},ikon(I.tik),kayitli.y));
  if(pc||!sec){
   if(Date.now()-katalogZaman>3e5){katalogZaman=Date.now();V.durum().then(d=>katalogYaz(d.katalog)).catch(()=>{});}
   YD.yedekEski().then(v=>{if(v!==yedekEski){yedekEski=v;o.ekranYenile();}}).catch(()=>{});
  }
  return {ust,ic:[pc?h('div.ayarduzen',{},menuKap(alt?.[1]||sec),ic):ic||menuKap()],sonra(){
   const m=document.querySelector('#sayfa .ayarmenu');if(m)m.scrollTop=eskiMenu;
   const x=odak;odak=null;if(!x)return;if(x[0]==='baslik'){ust.querySelector('h1').focus({preventScroll:true});return;}
   const e=bul(x[0]);if(e)(odaklar(e)[x[1]]||odaklar(e)[0])?.focus({preventScroll:true});}};
 }
 // Geri: alt sayfadan bölüme, telefonda bölümden menüye, menüde aramadan çıkış
 const geriVar=()=>!!ALT[bolum]||!o.pc.matches&&(!!bolum||!!metin.trim());
 function geri(){if(!bolum){metin='';o.ciz();}else ac(ALT[bolum]?.[1]||null);}
 // Menüdeki Ayarlar'a yeniden dokunulunca telefonda başa döner
 function sifirla(){metin='';if(!o.pc.matches)bolum=null;}
 const konum=()=>bolum?ALT[bolum]?.[0]&&typeof ALT[bolum][0]==='string'?ALT[bolum][0]:bolumAd(bolum):null;
 return {sayfa,geri,geriVar,konum,sifirla,yedekAl,yedekYukle,yedekVar,apiGir};
}
