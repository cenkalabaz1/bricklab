// Veri kuralları, şifreleme ve servis çağrıları. Arayüz bilmez.
export const SURUM='1.0';
export const SAAT6=6*3600e3;
const enc=new TextEncoder(),dec=new TextDecoder();
export const b64=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s);};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

// ---- 3.0'ın bu cihazdaki kaydı. Yalnız okunur: listeler artık hesapta (hesap.js), bunlar hesaba alınabilsin diye durur
let db;
function ac(){return db??=new Promise((ok,no)=>{const r=indexedDB.open('brickoto',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('profil',{keyPath:'id'});
 r.onsuccess=()=>{r.result.onclose=()=>{db=null;};ok(r.result);};r.onerror=()=>{db=null;no(r.error);};});}
// iPhone arka plandaki uygulamanın veritabanı bağlantısını koparabilir: bir kez yeniden açılır
const depo=(mod,is)=>depoIs(mod,is).catch(e=>{if(!['InvalidStateError','UnknownError'].includes(e?.name))throw e;db=null;return depoIs(mod,is);});
async function depoIs(mod,is){const d=await ac();return new Promise((ok,no)=>{const t=d.transaction('profil',mod),r=is(t.objectStore('profil'));
 t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error||new Error('Kaydedilemedi'));});}
export const kayitlar=()=>depo('readonly',s=>s.getAll());
// Eski otomatik giriş: dışarı çıkarılamayan anahtar nesnesi ayrı depoda durur
const oturumDepo=(mod,is)=>new Promise((ok,no)=>{const r=indexedDB.open('brickoto-oturum',1);r.onupgradeneeded=()=>r.result.createObjectStore('anahtar');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);})
 .then(d=>new Promise((ok,no)=>{const t=d.transaction('anahtar',mod),r=is(t.objectStore('anahtar'));t.oncomplete=()=>{d.close();ok(r.result);};t.onerror=t.onabort=()=>no(t.error);}));
export const oturumOku=id=>oturumDepo('readonly',s=>s.get(id)).catch(()=>null);

// ---- Şifre: PBKDF2-SHA256 + AES-256-GCM
export const TUR=600000;
export async function anahtar(parola,tuz,tur=TUR){
 const k=await crypto.subtle.importKey('raw',enc.encode(parola),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:unb64(tuz),iterations:tur},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
export const yeniTuz=()=>b64(crypto.getRandomValues(new Uint8Array(16)));
export async function sifrele(k,veri){const iv=crypto.getRandomValues(new Uint8Array(12));
 return {iv:b64(iv),ct:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(JSON.stringify(veri))))};}
export async function coz(k,p){try{return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(p.iv)},k,unb64(p.ct))));}
 catch{throw new Error('Şifre yanlış');}}

// ---- Dışarıdan gelen yedek güvenilmezdir: yalnızca tanınan alanlar alınır
const yazi=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const sayi=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1e9?v:null;
// Zaman damgası sayi'nın üst sınırını aşar; gelecekteki tarih alınmaz, yoksa fiyat hiç yenilenmez
const zaman=v=>Number.isFinite(+v)&&+v>0&&+v<=Date.now()+864e5?Math.round(+v):0;
const no=()=>crypto.randomUUID();
// Kimlik: [ad, açıklama]. Renkleri stil.css içinde.
export const TEMALAR={sistem:['BrickLab','Cihazla aynı'],koyu:['BrickLab koyu','Koyu · Sarı'],acik:['BrickLab açık','Açık · Sarı'],aurora:['Aurora','Koyu · Nane'],gece:['Gece','Koyu · Buz'],nebula:['Nebula','Koyu · Lavanta'],karbon:['Karbon','Koyu · Kehribar'],gul:['Gül kuvars','Koyu · Gül'],siyah:['Gece yarısı','Siyah · Nane'],inci:['İnci','Açık · Adaçayı'],buzul:['Buzul','Açık · Mavi'],leylak:['Leylak','Açık · Mor'],kum:['Kum','Açık · Bal']};
// Yazı tipi ve boyu: ad. Yığınları ve ölçüleri stil.css içinde.
export const YAZI_TIPLERI={sistem:'BrickLab',yuvarlak:'Geniş',klasik:'Eski'},YAZI_BOYLARI={kucuk:'Küçük',orta:'Orta',buyuk:'Büyük'};
const izinli=(v,l,o)=>typeof v==='string'&&Object.hasOwn(l,v)?v:o;
export function bosVeri(){return {listeler:[{id:no(),ad:'Listem',urunler:[]}],aktif:0,ayar:{izin:false,api:null,hesap:'bricklink',ek:200,birim:'TL',gorunum:'liste',goster:'satis',tema:'sistem',yeniDurum:'oto',avatar:0,bsAc:true,boy:190,yenile:7,oto:false,yaziTipi:'sistem',yaziBoyu:'orta'}};}
export const gorselMi=u=>{try{const x=new URL(u);return x.protocol==='https:'&&(x.hostname==='storage.googleapis.com'&&x.pathname.startsWith('/brickognize-static/'));}catch{return false;}};
function fiyatTemiz(f){if(!f||typeof f!=='object')return null;const b=x=>({min:sayi(x?.min),ort:sayi(x?.ort),max:sayi(x?.max),adet:sayi(x?.adet),duz:sayi(x?.duz),ilan:sayi(x?.ilan)});
 return {kaynak:f.kaynak==='BrickLink API'?'BrickLink API':'Sunucu',tarih:zaman(f.tarih),alindi:zaman(f.alindi),satilan:b(f.satilan),satista:b(f.satista)};}
// Teklif, teklif:true bayraklı listedir; ürünü ayrıca gelen ve benim (tek ürünün teklifi) taşır. 19.12.2026 öncesinde ayrı teklifler
// dizisinde, ürünleri satirlar adıyla dururdu: listelerin sonuna eklenir, aktif liste kaymaz. Eski tarih ve not ekranda yok ama silinmez.
export function teklifCevir(v){
 if(!('teklifler' in v))return v;const {teklifler,...k}=v,n=x=>x&&typeof x==='object';
 return {...k,listeler:[...v.listeler,...(Array.isArray(teklifler)?teklifler:[]).filter(n).reverse().map(({satirlar,...t})=>({...t,teklif:true,urunler:(Array.isArray(satirlar)?satirlar:[]).filter(n).map(({bl,blSon,...s})=>({kategori:'',kom:null,satildi:null,not:'',...s,
  fiyat:bl>0?fiyatTemiz({kaynak:blSon?'BrickLink API':'Sunucu',tarih:blSon||t.tarih||1,alindi:blSon||t.tarih||1,satista:{ort:bl}}):null,diger:null}))}))]};
}
// Yedeğin sınırları. Aşan yedek hiç yüklenmez; eksik yüklenip sessizce ürün kaybolmaz
export const YEDEK_BOY=50e6;
export function sinirAsimi(v){
 const say=n=>n.toLocaleString('tr-TR');if(v.listeler.length>500)return say(v.listeler.length)+' liste var, en çok 500 liste yüklenebilir';
 const l=v.listeler.find(x=>x?.urunler?.length>20000);return l?'"'+(yazi(l.ad,60)||'Liste')+'" listesinde '+say(l.urunler.length)+' ürün var, bir listede en çok 20.000 ürün yüklenebilir':(t=>t>100000?say(t)+' ürün var, bütün listelerde toplam en çok 100.000 ürün yüklenebilir':'')(v.listeler.reduce((n,x)=>n+(x?.urunler?.length||0),0));
}
// Eksik parçalar: alan yoksa hiç bakılmamış, boş dizi ise bakılmış ve tam
const eksikTemiz=l=>Array.isArray(l)?{eksik:l.filter(x=>x&&/^[MSPGBCIO]$/.test(x.tur)&&/^[A-Za-z0-9._-]{1,60}$/.test(x.kod)).slice(0,3000).map(x=>({tur:x.tur,kod:x.kod,ad:yazi(x.ad,300)||x.kod,renk:Math.round(Math.min(sayi(x.renk)??0,9999)),renkAd:yazi(x.renkAd,60),adet:Math.max(1,Math.round(sayi(x.adet)??1))}))}:{};
// Parçalarına ayrılırken eksik işaretlenenler düşer. Dönen {p, n: düşen adet}
export function eksikDus(p,eksik){
 const k=x=>[x.tur,x.kod,x.renk||0].join('|'),m=new Map(eksik.map(x=>[k(x),x.adet]));let n=0;
 return {p:p.map(x=>{const d=Math.min(m.get(k(x))||0,x.adet);if(!d)return x;m.set(k(x),m.get(k(x))-d);n+=d;return {...x,adet:x.adet-d};}).filter(x=>x.adet>0),n};
}
export const eksikSay=u=>(u.eksik||[]).reduce((t,x)=>t+x.adet,0);
export function temizle(v){
 const o=bosVeri();if(!v||!Array.isArray(v.listeler))throw new Error('Yedek dosyası geçersiz');
 v=teklifCevir(v);const asim=sinirAsimi(v);if(asim)throw new Error('Yedek yüklenmedi: '+asim+'.');
 const l=v.listeler.map(x=>({id:no(),ad:yazi(x?.ad,60)||'Liste',belge:yazi(x?.belge,400),...(x?.durum===0||x?.durum===1?{durum:x.durum}:{}),...(x?.istek===true&&x.teklif!==true?{istek:true}:{}),...(x?.teklif===true?{teklif:true,...(zaman(x.tarih)?{tarih:zaman(x.tarih)}:{}),...(yazi(x.not,300)?{not:yazi(x.not,300)}:{})}:{}),urunler:(Array.isArray(x?.urunler)?x.urunler:[])
 .filter(u=>u&&/^[MSPGBCIO]$/.test(u.tur)&&/^[A-Za-z0-9._-]{1,60}$/.test(u.kod)).map(u=>({id:no(),tur:u.tur,kod:u.kod,ad:yazi(u.ad,300)||u.kod,kategori:yazi(u.kategori,120),
 gorsel:gorselMi(u.gorsel)?u.gorsel:'',adet:Math.max(1,Math.round(sayi(u.adet)??1)),durum:u.durum===0?0:1,renk:Math.round(Math.min(sayi(u.renk)??0,9999)),renkAd:yazi(u.renkAd,60),alis:sayi(u.alis),satis:sayi(u.satis),kom:sayi(u.kom),satildi:sayi(u.satildi),...(x.teklif===true?{gelen:sayi(u.gelen),benim:sayi(u.benim)}:{}),...(x.istek===true&&sayi(u.hedef)!=null?{hedef:sayi(u.hedef)}:{}),...(sayi(u.satildi)!=null&&zaman(u.satildiT)?{satildiT:zaman(u.satildiT)}:{}),not:yazi(u.not,300),...(yazi(u.yer,40)?{yer:yazi(u.yer,40)}:{}),...eksikTemiz(u.eksik),agirlik:sayi(u.agirlik),...(u.esiz===true?{esiz:true}:{}),...(typeof u.bak==='number'&&sayi(u.bak)!=null?{bak:sayi(u.bak)}:{}),fiyat:fiyatTemiz(u.fiyat),diger:fiyatTemiz(u.diger)}))}));
 if(l.length)o.listeler=l;
 const a=v.ayar||{};o.aktif=Number.isInteger(v.aktif)&&v.aktif>=0&&v.aktif<o.listeler.length?v.aktif:0;
 o.ayar.izin=a.izin===true;o.ayar.bsAc=a.bsAc!==false;o.ayar.yenile=[0,1,7,30].includes(a.yenile)?a.yenile:7;o.ayar.boy=Math.min(340,Math.max(120,Math.round(sayi(a.boy)??190)));
 o.ayar.hesap=a.hesap==='alis'?'alis':'bricklink';o.ayar.birim=a.birim==='%'?'%':'TL';o.ayar.ek=Number.isFinite(a.ek)&&Math.abs(a.ek)<=999999?a.ek:200;if(!(Number.isFinite(a.ekDiger)&&Math.abs(a.ekDiger)<=999999))delete o.ayar.ekDiger;else o.ayar.ekDiger=a.ekDiger;
 o.ayar.gorunum=a.gorunum==='gorsel'?'gorsel':'liste';o.ayar.goster=a.goster==='bl'?'bl':'satis';
 o.ayar.satisBakildi=a.satisBakildi===true;o.ayar.tema=izinli(a.tema,TEMALAR,'sistem');o.ayar.yaziTipi=izinli(a.yaziTipi,YAZI_TIPLERI,'sistem');o.ayar.yaziBoyu=izinli(a.yaziBoyu,YAZI_BOYLARI,'orta');
 o.ayar.oto=a.oto===true;o.ayar.yeniDurum=['0','1'].includes(a.yeniDurum)?a.yeniDurum:'oto';o.ayar.avatar=Number.isInteger(a.avatar)&&a.avatar>=0&&a.avatar<6?a.avatar:0;
 if(a.tanit===1)o.ayar.tanit=1;
 if(a.kaynak&&typeof a.kaynak==='string')o.ayar.kaynak=a.kaynak==='bricklink'?'bricklink':'sunucu'; // 1.0.4 ve öncesi ikinciyi başka adla yazıyordu; seçim yeniden sorulmasın
 if(a.api&&['ck','cs','tk','ts'].every(k=>/^[A-Za-z0-9]{8,64}$/.test(a.api[k])))o.ayar.api={ck:a.api.ck,cs:a.api.cs,tk:a.api.tk,ts:a.api.ts};
 return o;}
// ---- Yedek hatırlatma. ayar.yedek: {tarih: son yedek, iz: o andaki listeler, bas: hesabın açıldığı gün}
// Fiyatlar ve kimlikler ize girmez: fiyat yenilemek ya da yedeği geri yüklemek değişiklik sayılmaz
export function listeIzi(v){
 const t=JSON.stringify(v.listeler.map(l=>[l.ad,!!l.teklif,l.urunler.map(u=>[u.tur,u.kod,u.renk||0,u.durum,u.adet,u.alis,u.satis,u.kom,u.satildi,u.gelen,u.benim,u.not||'',...(u.hedef!=null?[u.hedef]:[]),...(u.yer?['y'+u.yer]:[]),...(u.eksik?[u.eksik.map(x=>[x.kod,x.renk,x.adet])]:[])])]));
 let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}
 return (a>>>0).toString(36)+(b>>>0).toString(36);
}
export function yedekGerek(v,simdi=Date.now()){
 const y=v.ayar.yedek||{};return v.listeler.some(l=>l.urunler.length)&&simdi-(y.tarih||y.bas||0)>7*864e5&&y.iz!==listeIzi(v);
}
// Kayıtlı fiyat ne kadar süre yeterli: API'de BrickLink şartı gereği 6 saat, yoksa ayardaki gün (0: yalnızca elle)
// Fiyatın geldiği yer: hesabın seçimi (ayar.kaynak); seçim yoksa eskisi gibi anahtar varsa BrickLink. Uygulayan sunucudur, burası yalnız ekrana göredir.
// 1.0.4 ve öncesi 'sunucu'yu başka adla yazıyordu, hesapta öyle kalmış olabilir.
export const kaynak=a=>a.kaynak==='bricklink'||!a.kaynak&&a.api?'bricklink':'sunucu',blMi=a=>kaynak(a)==='bricklink';
export const omur=a=>blMi(a)?SAAT6:a.yenile?a.yenile*864e5:1e13;
// BrickLink şartı: API'den gelen ürün verisi 6 saatten eskiyse gösterilmez
export const gecerli=f=>f&&(f.kaynak!=='BrickLink API'||Date.now()-f.alindi<SAAT6)?f:null;

// ---- Brickognize
// O: Otomatik, türü bilmeden arayan genel uç. Belgesi puanların türler arasında karşılaştırılabildiğini söylemez
const TANI_UCU={O:'',M:'figs/',S:'sets/',P:'parts/'},TANI_TUR={fig:'M',set:'S',part:'P'};
// Parça yalnız parça taranınca ya da Otomatik'te alınır; parça kodunda nokta da olabilir
export function adaylar(j,tur='M'){return (Array.isArray(j?.items)?j.items:[]).filter(x=>TANI_TUR[x.type]&&(tur==='O'||(x.type==='part')===(tur==='P'))&&(x.type==='part'?/^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$/:/^[A-Za-z0-9_-]{1,60}$/).test(x.id)&&Number.isFinite(x.score)).slice(0,6)
 .map(x=>({tur:TANI_TUR[x.type],kod:x.id,ad:yazi(x.name,300)||x.id,kategori:yazi(x.category,120),gorsel:gorselMi(x.img_url)?x.img_url:'',skor:x.score}));}
export async function tani(blob,tur){
 const f=new FormData();f.append('query_image',blob,'foto.jpg');let r;
 try{r=await fetch('https://api.brickognize.com/predict/'+TANI_UCU[tur],{method:'POST',body:f,credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});}
 catch{throw new Error('Brickognize\'a ulaşılamadı. İnternetini kontrol et.');}
 if(r.status===429)throw new Error('Çok hızlı tarandı. Biraz bekleyip tekrar dene.');
 if(!r.ok)throw new Error('Brickognize yanıt vermedi ('+r.status+').');
 return adaylar(await r.json(),tur);}

// Oturum kapandıysa (401) arayüz girişe döner
export const olay={oturumBitti:()=>{}};
// Mağaza sürümünde yalnızca bu işlev cihazın kendi ağ katmanına bağlanacak
// sunucuyu ve BrickLink'i bekleyen, program kuran işler uzun sürebilir
const UZUN=new Set(['fiyat','belge','coz','katalog-yenile','gecen','icerik']);
// baglanti: sunucuya ulaşılamadı; bağlantı gelince iş kendiliğinden yeniden denenir (uygulama.js, baglantiGeldi)
const kopuk=ileti=>Object.assign(new Error(ileti),{baglanti:true});
async function sunucu(yol,govde){let r;
 try{r=await fetch('/api/'+yol,{method:govde?'POST':'GET',credentials:'same-origin',headers:{'X-BrickLab':'1','X-Alachem':'1','Content-Type':'application/json'},body:govde&&JSON.stringify(govde),signal:AbortSignal.timeout(UZUN.has(yol)?180000:30000)});}
 catch{throw kopuk('Sunucuya ulaşılamıyor.');}
 let j;try{j=await r.json();}catch{throw kopuk('Fiyat bağlantısı yok.');}
 if(r.status===401)olay.oturumBitti();if(r.status===502||r.status===503||r.status===504)throw kopuk(j.hata||j.error||'Sunucuya ulaşılamıyor.');if(!r.ok)throw new Error(j.hata||j.error||'Fiyat alınamadı');return j;}
export const durum=()=>sunucu('durum');
export const katalog=s=>sunucu('katalog',s);
// Hangi setlerde, figürün ve setin parçaları (belgeler/ICERIK.md, PARCA.md). icerik: {tur:'M'|'S',kod,figur?:'butun'|'parca'}
export const gecen=s=>sunucu('gecen',s);
export const icerik=s=>sunucu('icerik',s);
// Parçanın bilinen renkleri [[no,ad],...]: katalogdan, yoksa BrickLink'ten; ikisinde de yoksa boş
export async function parcaRenkleri(kod,ayar){
 const k=await katalog({tur:'P',metin:kod,bas:0}).catch(()=>null),u=k?.urunler?.find(x=>x.kod===kod);if(u?.renkler?.length)return u.renkler;
 const b=blMi(ayar)&&ayar.api&&await urunBilgi('P',kod,true).catch(()=>null);return b?.renkler||[];}
export const gecmisSil=()=>sunucu('gecmis-sil',{});
// Son iki kayıtlı günün fiyatı, urunler ile aynı sırada: {once,onceGun,simdi,gun} ya da null
export async function degisim(urunler){const s=[];for(let i=0;i<urunler.length;i+=1000)s.push(...await sunucu('degisim',{urunler:urunler.slice(i,i+1000).map(u=>({tur:u.tur,kod:u.kod,renk:u.renk||0,durum:u.durum}))}));return s;}
// Ortak katalogdaki kategori ve [sıfır, ikinci el] fiyatı; sunucunun kaynağına ve BrickLink'e sorulmaz
export async function kayitli(urunler){const s=[];for(let i=0;i<urunler.length;i+=1000)s.push(...await sunucu('kayitli',{urunler:urunler.slice(i,i+1000).map(u=>({tur:u.tur,kod:u.kod,renk:u.renk||0}))}));return s;}
export const gecmis=u=>sunucu('gecmis',{tur:u.tur,kod:u.kod,renk:u.renk||0,durum:u.durum});
// sunucuda açık olan liste
export const belge=()=>sunucu('belge');
// [[no,ad,rgb]]; rgb "rrggbb" ya da null
export const renkler=()=>sunucu('renkler');
export const kodCoz=urunler=>sunucu('coz',{urunler});
// Tarama adaylarını (tani/adaylar çıktısı) sunucu kataloğuna bağlar; sıra ve öbür alanlar korunur.
// kesin:true  kod katalogda birebir var; tur, kod, ad, kategori katalogdan yazılır.
// kesin:false emin değil; aday olduğu gibi kalır, oneriler en yakın 0-5 kayıttır: {tur,kod,ad,kategori,yil,renk}.
//             Kullanıcı seçmeden hiçbiri kullanılmaz; seçilmeden listeye eklenecekse ürüne esiz:true yazılmalı.
// resimRenk: parçanın katalogdaki renklerinden biri, yalnız resmi göstermek için; taranan parçanın rengi bilinmez.
// kesin yalnızca kodun varlığını söyler, fotoğrafın doğru tanındığını değil (o: skor). Katalog yoksa hata alanı dolar, tarama durmaz.
export async function taramaBagla(adaylar){
 if(!adaylar.length)return [];let r=[],hata='';
 try{r=await sunucu('esle',{urunler:adaylar.map(x=>({tur:x.tur,kod:x.kod,ad:x.ad}))});}catch(e){hata=e.message;}
 return adaylar.map((x,i)=>{const e=r[i],u=e?.kesin?e.urun:null;
 return {...x,...(u?{tur:u.tur,kod:u.kod,ad:u.ad,kategori:u.kategori,...(u.tur==='P'?{resimRenk:u.renk||0}:{})}:{}),kesin:!!u,oneriler:e?.oneriler||[],...(hata?{hata}:{})};});
}
export const kategoriler=tur=>sunucu('kategoriler',{tur});
export const katalogYenile=()=>sunucu('katalog-yenile',{});
const BL={M:'MINIFIG',S:'SET',P:'PART',G:'GEAR',B:'BOOK',C:'CATALOG',I:'INSTRUCTION',O:'ORIGINAL_BOX'};
// BrickLink'in kendisine soru. Anahtar yalnız sunucudadır, imzayı da o atar; istemci anahtarı bilmez
async function bl(yol,param){
 const q=new URLSearchParams(param).toString(),j=await sunucu('bricklink',{yol:yol+(q?'?'+q:'')});
 const kod=j.meta?.code,ek=[j.meta?.message,j.meta?.description].map(x=>yazi(x,150)).filter(Boolean).join(', ');
 if(kod===404)return null;
 if(kod===401||kod===403)throw new Error((/IP/.test(ek)?'BrickLink bu internet adresine izin vermiyor. BrickLink API sayfasında IP adresini güncelle.':'BrickLink anahtarı kabul etmedi. Dört değeri ve izinli IP adresini kontrol et.')+(ek?' ('+ek+')':''));
 if(kod!==200)throw new Error('BrickLink: '+(ek||'beklenmeyen yanıt'));
 return j.data;}
// {anahtarVar, cagri, uyari}: hesabın son 24 saatteki BrickLink çağrısı. Sayacı sunucu tutar
export const SINIR=5000;
export const blDurum=()=>sunucu('bl-durum');
// BrickLink adları HTML kodlu gelebilir
const HTML={amp:'&',quot:'"',lt:'<',gt:'>',apos:"'"};
export const duz=t=>yazi(t,300).replace(/&(?:#(\d{1,6})|(amp|quot|lt|gt|apos));/g,(m,n,a)=>n?String.fromCodePoint(Math.min(+n,0x10ffff)):HTML[a]);
// Renk ve kategori adları oturumda bir kez istenir, en fazla 6 saat tutulur
const sozluk=new Map();
function adlar(yol,id,ad){const e=sozluk.get(yol);if(e&&Date.now()-e.t<SAAT6)return e.is;
 const is=bl(yol,{}).then(l=>new Map((l||[]).map(x=>[+x[id],duz(x[ad])])));sozluk.set(yol,{t:Date.now(),is});is.catch(()=>sozluk.delete(yol));return is;}
const renkAdlari=()=>adlar('/colors','color_id','color_name'),kategoriAdlari=()=>adlar('/categories','category_id','category_name');
// Ürünün güncel BrickLink kaydı; bulunmazsa null
export async function urunBilgi(tur,kod,renkli=false){
 const yol='/items/'+BL[tur]+'/'+kod,x=await bl(yol,{});if(!x?.no)return null;
 const kat=(await kategoriAdlari()).get(+x.category_id)||'',u={tur,kod:x.no,ad:duz(x.name)||x.no,kategori:kat,yil:+x.year_released||null,renk:0,renkler:[]};
 if(renkli&&(tur==='P'||tur==='G')){const [l,a]=await Promise.all([bl(yol+'/colors',{}),renkAdlari()]);u.renkler=(l||[]).map(r=>+r.color_id).filter(Boolean).map(i=>[i,a.get(i)||String(i)]);u.renk=u.renkler[0]?.[0]||0;}
 return u;}
// Kullanıcının kendi BrickLink mağazası. Yalnızca okunur.
export async function magaza(){
 const [l,kat]=await Promise.all([bl('/inventories',{}),kategoriAdlari()]),tur=Object.fromEntries(Object.entries(BL).map(([a,b])=>[b,a]));
 return {ad:'BrickLink mağazam',belge:'bricklink-magaza',urunler:(l||[]).filter(x=>tur[x.item?.type]&&/^[A-Za-z0-9._-]{1,60}$/.test(x.item.no)&&+x.quantity>0).map(x=>({tur:tur[x.item.type],kod:x.item.no,ad:duz(x.item.name)||x.item.no,
 kategori:kat.get(+(x.item.category_id??x.item.categoryID))||'',adet:Math.round(+x.quantity),durum:x.new_or_used==='N'?0:1,renk:+x.color_id||0,renkAd:+x.color_id?duz(x.color_name):'',alis:null,fiyat:null}))};}
// Ürünün durumu yazıyla
export const durumYazi=(tur,d)=>d?'İkinci el ürün':tur==='S'?'Sıfır, kapalı kutu':'Sıfır';
// Setin orijinal kutusu
export const blKutu=kod=>`https://img.bricklink.com/ItemImage/ON/0/${kod}.png`;
export const blResim=(tur,kod,renk)=>`https://img.bricklink.com/ItemImage/${tur}N/${renk||0}/${kod}.png`;
// Kayıtlı anahtar gerçek bir fiyat isteğiyle denenir
export async function anahtarDene(ayar){const [x]=await fiyatlar([{tur:'M',kod:'sw0004',renk:0,durum:1}],ayar,true);if(x?.hata||!x?.fiyat)throw new Error(x?.hata||'BrickLink deneme ürününü vermedi. Biraz sonra yeniden dene.');return x.fiyat;}
// Fiyatın sunucudan mı BrickLink API'den mi geleceğini sunucu seçer. Ürün başına {fiyat} | {yok} | {hata, eldeki fiyat}: birinin hatası öbürlerini götürmez
export const fiyatlar=(urunler,ayar,yeniden=false)=>sunucu('fiyat',{yeniden,omur:omur(ayar),ac:ayar.bsAc===true,urunler:urunler.map(u=>({tur:u.tur,kod:u.kod,renk:u.renk||0,durum:u.durum}))});

// Bütün listeyi parça parça yeniden sorar (U/S değişince). Sonuç başlangıçtaki duruma aittir: yazmadan önce ürünün durumu aynı mı bak.
// ilerle({biten,toplam,bas,sonuc}): sonuc[i] → urunler[bas+i]. dur() true dönerse sıradaki parça sorulmaz.
// Hata atarsa o ana kadar gelenler ilerle ile verilmiştir; e.biten kaç ürünün sorulduğunu söyler.
export async function fiyatTazele(urunler,ayar,{ilerle,dur,yeniden=true}={}){
 const l=urunler.map(u=>({tur:u.tur,kod:u.kod,renk:u.renk||0,durum:u.durum})),boy=blMi(ayar)?8:40,toplam=l.length,sonuc=[];
 while(sonuc.length<toplam&&!dur?.()){
 const bas=sonuc.length;let r;try{r=await fiyatlar(l.slice(bas,bas+boy),ayar,yeniden);}catch(e){e.biten=bas;throw e;}
 sonuc.push(...r);await ilerle?.({biten:sonuc.length,toplam,bas,sonuc:r});
 }
 return {biten:sonuc.length,toplam,sonuc,durdu:sonuc.length<toplam};
}

// ---- Fiyat hesabı: TL fiyatları 25'in katına yuvarlanır
export const yuvarla=v=>v>0?Math.max(25,Math.round(v/25)*25):0;
export const hesapla=(taban,ayar)=>taban?yuvarla(ayar.birim==='%'?taban*(1+ayar.ek/100):taban+ayar.ek)||null:null;
// Aynı ürün (satılmamış): eklenince yeni satır açılmaz, adedi artar. durum null: U ya da S fark etmez
export const aynisi=(a,l,durum)=>l.urunler.find(u=>u.tur===a.tur&&u.kod===a.kod&&(u.renk||0)===(a.renk||0)&&(u.renk!==9999||u.renkAd===a.renkAd)&&(durum==null||u.durum===durum)&&u.satildi==null&&!u.esiz===!a.esiz);
// Satış. l: ürün dizisi, yerinde değişir. n tanesi t liraya satıldı; kalanı kendi satırında satışta kalır. satildiT: satış günü (Özet)
export function sat(l,id,n,t,gun=Date.now()){
 const i=l.findIndex(u=>u.id===id),u=l[i];if(n>=u.adet){u.satildi=t;u.satildiT=gun;return u;}
 u.adet-=n;const y={...structuredClone(u),id:no(),adet:n,satildi:t,satildiT:gun};l.splice(i+1,0,y);return y;
}
// Satış gününün takvim kutusu (YYYY-AA-GG) ve geri okunuşu. Gün öğle saatiyle yazılır: dönem sınırında kaymaz
export const gunYaz=t=>{if(!t)return '';const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');};
export function gunOku(v,simdi=Date.now()){if(!/^\d{4}-\d\d-\d\d$/.test(v)||v<'2000'||v>gunYaz(simdi))throw new Error('Geçerli bir satış tarihi seç');return +new Date(v+'T12:00');}
// Yeniden satışa alır; aynı ürünün fiyatları ve notu aynı olan açık satırı varsa ona katılır. Dönen, kalan satırdır
export function satisaAl(l,id){
 const i=l.findIndex(u=>u.id===id),u=l[i];delete u.satildiT;const alan=x=>JSON.stringify([x.tur,x.kod,x.renk||0,x.renkAd||'',x.durum,!!x.esiz,x.alis??null,x.satis??null,x.kom??null,x.not||'']);
 const v=l.find(x=>x!==u&&x.satildi==null&&alan(x)===alan(u));if(!v){u.satildi=null;return u;}
 v.adet+=u.adet;l.splice(i,1);return v;
}
// Teklifin ürünlerini listeye (l, yerinde değişir) işler; alış Benim teklif olur. Aynı ürün ve durum varsa adedi artar, alış adetle
// ağırlıklı ortalamadır; satışı ve satılmış satırlar değişmez. Dönen iz teklifAktarGeri içindir.
const kr=v=>Math.round(v*100);
// Adetle ağırlıklı alış; biri bilinmiyorsa öbürü geçerli
const alisOrt=(a,an,b,bn)=>b==null?a??null:a==null?b:Math.round((kr(a)*an+kr(b)*bn)/(an+bn))/100;
export function teklifAktar(t,l){
 return t.urunler.map(({gelen,benim,...u})=>{
  const b=benim??null,v=aynisi(u,l,u.durum);
  if(!v){const y={...u,id:no(),alis:b,satis:null,kom:null};l.urunler.unshift(y);return {id:y.id,adet:u.adet,yeni:true};}
  const once=v.alis??null,sonra=alisOrt(once,v.adet,b,u.adet);
  v.adet+=u.adet;v.alis=sonra;return {id:v.id,adet:u.adet,once,sonra};
 });
}
// Yalnızca gelen adet düşer, alış elle değiştirilmediyse eski hâline döner. Satılmış ya da silinmiş satıra dokunulmaz.
export function teklifAktarGeri(l,iz){
 for(const x of [...iz].reverse()){
  const i=l.urunler.findIndex(u=>u.id===x.id),v=l.urunler[i];if(!v||v.satildi!=null)continue;
  if(v.adet>x.adet)v.adet-=x.adet;else if(x.yeni){l.urunler.splice(i,1);continue;}
  if(!x.yeni&&v.alis===x.sonra)v.alis=x.once;
 }
}

// ---- Listede parça (belgeler/PARCA.md). Arayüzsüz: diziler yerinde değişir, geri alma için iz döner
export const EN_COK_URUN=20000,EN_COK_ADET=99999;
const bos=v=>v==null||v==='',dolu=()=>new Error('Bir listede en çok 20.000 ürün durur'),cokAdet=()=>new Error('Bir üründe adet en çok 99.999 olabilir');
export const renkAnahtar=u=>u.renk===9999?'9999:'+(u.renkAd||''):String(u.renk||0);
const urunAnahtar=(u,durum=u.durum)=>[u.tur,u.kod,renkAnahtar(u),durum,!!u.esiz].join('|');
// Eklenecek ürünün (a) katılacağı satır. Yazılan satış ya da teklif tutarı satırdakinden farklıysa ona katılmaz, ayrı satır olur; not yalnız eklenenlere aittir, aynı değilse yine ayrılır
const FARK=['satis','not','gelen','benim','hedef'];
export const katilan=(a,l,x={})=>{const k=urunAnahtar(a);return l.urunler.find(u=>u.satildi==null&&u.kod===a.kod&&urunAnahtar(u)===k&&FARK.every(f=>bos(x[f])||x[f]===u[f]||f!=='not'&&bos(u[f])));};
// x: {adet,alis,satis,not}; teklifte gelen ve benim, istekte hedef. Dönen {u, iz}; iz ekleGeri içindir
export function ekle(a,l,x={}){
 const adet=x.adet||1,v=katilan(a,l,x);
 if(v){
  if(v.adet+adet>EN_COK_ADET)throw cokAdet();
  const once={},sonra={},yaz=(k,d)=>{if((v[k]??null)!==d){once[k]=v[k];sonra[k]=v[k]=d;}};
  yaz('alis',alisOrt(v.alis??null,v.adet,x.alis,adet));for(const k of FARK)if(!bos(x[k])&&bos(v[k]))yaz(k,x[k]);
  v.adet+=adet;if(a.fiyat)v.fiyat=a.fiyat;return {u:v,iz:{id:v.id,adet,yeni:false,once,sonra}};
 }
 if(l.urunler.length>=EN_COK_URUN)throw dolu();if(adet>EN_COK_ADET)throw cokAdet();
 const u={id:no(),tur:a.tur,kod:a.kod,ad:a.ad,kategori:a.kategori,gorsel:a.gorsel||'',renk:a.renk||0,renkAd:a.renkAd||'',adet,durum:a.durum,alis:x.alis??null,satis:x.satis??null,satildi:null,...(a.esiz?{esiz:true}:{}),fiyat:a.fiyat||null,diger:a.diger||null};
 for(const k of ['not','gelen','benim','hedef'])if(!bos(x[k]))u[k]=x[k];
 l.urunler.unshift(u);return {u,iz:{id:u.id,adet,yeni:true}};
}
// Yalnızca eklenen adet düşer; sonradan elle değiştirilen alan olduğu gibi kalır. Satılmış ya da silinmiş satıra dokunulmaz
export function ekleGeri(l,iz){
 const i=l.urunler.findIndex(u=>u.id===iz.id),v=l.urunler[i];if(!v||v.satildi!=null)return;
 if(v.adet>iz.adet)v.adet-=iz.adet;else if(iz.yeni){l.urunler.splice(i,1);return;}else return;
 for(const k of Object.keys(iz.sonra||{}))if(v[k]===iz.sonra[k]){if(iz.once[k]===undefined)delete v[k];else v[k]=iz.once[k];}
}
// Parçalarına ayırma. p: /api/icerik parçaları, kac: kaç set ya da figür ayrılıyor
export const icerikOzet=(p,kac=1)=>p.reduce((t,x)=>{if(x.tur==='M')t.figur+=x.adet*kac;else{t.cesit++;t.parca+=x.adet*kac;}return t;},{cesit:0,parca:0,figur:0});
const ayrilan=(p,kac,durum)=>{const m=new Map();for(const x of p){const k=urunAnahtar(x,durum),e=m.get(k);if(e)e.adet+=x.adet*kac;else m.set(k,{...x,durum,adet:x.adet*kac});}return m;};
const acikDizin=l=>{const m=new Map();for(const u of l.urunler)if(u.satildi==null){const k=urunAnahtar(u);if(!m.has(k))m.set(k,u);}return m;};
// Yazmadan önce: kaç satır açılır, sınır aşılır mı. l null: yeni liste
export function ayirPlan(p,l,kac,durum){
 const m=ayrilan(p,kac,durum),d=l?acikDizin(l):new Map();let cok=false;const acilan=[];
 for(const [k,x] of m){const v=d.get(k);if(!v)acilan.push(x);if((v?.adet||0)+x.adet>EN_COK_ADET)cok=true;}
 const yeni=acilan.length,toplam=(l?.urunler.length||0)+yeni;
 return {...icerikOzet(p,kac),satir:m.size,yeni,artan:m.size-yeni,toplam,hata:toplam>EN_COK_URUN?dolu().message:cok?cokAdet().message:'',acilan};
}
// kaynak: {l,id} verilirse o satırdan kac adet düşer. Dönen geri(): kaynağı da hedefi de tek adımda eski hâline getirir
export function parcala({p,l,kac,durum,kaynak}){
 const plan=ayirPlan(p,l,kac,durum);if(plan.hata)throw new Error(plan.hata);
 const ku=kaynak&&kaynak.l.urunler.find(u=>u.id===kaynak.id&&u.satildi==null);if(kaynak&&(!ku||ku.adet<kac))throw new Error('Listedeki adet değişmiş, yeniden dene');
 const d=acikDizin(l),yeni=[],iz=[];
 for(const [k,x] of ayrilan(p,kac,durum)){
  const v=d.get(k);if(v){v.adet+=x.adet;iz.push({id:v.id,adet:x.adet,yeni:false});continue;}
  const u={id:no(),tur:x.tur,kod:x.kod,ad:x.ad||x.kod,kategori:x.kategori||'',gorsel:'',renk:x.renk||0,renkAd:x.renkAd||'',adet:x.adet,durum,alis:null,satis:null,satildi:null,fiyat:null,diger:null};
  yeni.push(u);iz.push({id:u.id,adet:x.adet,yeni:true});
 }
 l.urunler=[...yeni,...l.urunler];
 let sira=-1;if(ku){if(ku.adet>kac)ku.adet-=kac;else{sira=kaynak.l.urunler.indexOf(ku);kaynak.l.urunler.splice(sira,1);}}
 return {yeni,plan,geri(){
  if(ku){const v=kaynak.l.urunler.find(u=>u.id===ku.id);if(sira<0){if(v)v.adet+=kac;}else if(!v)kaynak.l.urunler.splice(Math.min(sira,kaynak.l.urunler.length),0,ku);}
  const m=new Map(iz.map(x=>[x.id,x]));
  l.urunler=l.urunler.filter(u=>{const x=m.get(u.id);if(!x||u.satildi!=null)return true;if(u.adet>x.adet){u.adet-=x.adet;return true;}return !x.yeni;});
 }};
}
// BrickLink anahtarıyla fiyat sorulunca giden çağrı: ürün, renk ve durum başına 2 (satışta ve satılan)
export const cagriSay=urunler=>new Set(urunler.filter(u=>!u.esiz&&u.renk!==9999).map(u=>urunAnahtar(u))).size*2;
// d: blDurum() yanıtı. Son 24 saatteki çağrıyla birlikte günlük pay yetiyor mu
export const payYeter=(n,d)=>n<=(d?.sinir||SINIR)-(d?.cagri||0);
// Aynı ürünleri birleştirme: tür, kod, renk, durum, satış ve not aynıysa; satılmamış satırlar. Dönen, kalkacak satır sayısı
const birlesenler=l=>{const m=new Map();for(const u of l){if(u.satildi!=null)continue;const k=urunAnahtar(u)+JSON.stringify([u.satis??null,u.not||'',u.kom??null]),e=m.get(k);if(!e)m.set(k,{adet:u.adet,l:[u]});else if(e.adet+u.adet<=EN_COK_ADET){e.adet+=u.adet;e.l.push(u);}}return [...m.values()].filter(x=>x.l.length>1);};
export const birlesecek=l=>birlesenler(l).reduce((t,x)=>t+x.l.length-1,0);
// l: ürün dizisi. Üstteki satır kalır, adet toplanır, alış adetle ağırlıklı ortalanır (alışı boş olan ortalamaya girmez)
export function birlestir(l){
 const giden=new Set();
 for(const {l:[v,...d],adet} of birlesenler(l)){
  const b=[v,...d].filter(u=>u.alis!=null),n=b.reduce((t,u)=>t+u.adet,0);if(n)v.alis=Math.round(b.reduce((t,u)=>t+kr(u.alis)*u.adet,0)/n)/100;
  v.adet=adet;for(const u of d){giden.add(u);v.fiyat||=u.fiyat;v.diger||=u.diger;v.agirlik||=u.agirlik;}
 }
 let n=0;for(let i=l.length-1;i>=0;i--)if(giden.has(l[i])){l.splice(i,1);n++;}return n;
}
// ---- Renkler. Benzer renkler yan yana: griler (açıktan koyuya), sonra renk çemberi; rengi bilinmeyen sona
const rgbMi=x=>/^[0-9a-f]{6}$/i.test(x||'');
function renkYeri(rgb){
 if(!rgbMi(rgb))return [2,0,0];const [r,g,b]=[0,2,4].map(i=>parseInt(rgb.slice(i,i+2),16)/255),ust=Math.max(r,g,b),alt=Math.min(r,g,b),f=ust-alt,isik=(ust+alt)/2;
 if(f<.09)return [0,0,-isik];const t=(ust===r?(g-b)/f+6:ust===g?(b-r)/f+2:(r-g)/f+4)%6*60;return [1,Math.floor(((t+15)%360)/30),-isik];
}
export const renkSirala=l=>l.map(x=>[x,renkYeri(x[2])]).sort(([a,x],[b,y])=>x[0]-y[0]||x[1]-y[1]||x[2]-y[2]||String(a[1]).localeCompare(String(b[1]))).map(x=>x[0]);
const renkSade=t=>String(t).toLocaleLowerCase('tr').replaceAll('ı','i');
export const renkAra=(l,metin)=>{const s=renkSade(metin).split(/\s+/).filter(Boolean);return l.filter(x=>s.every(k=>renkSade(x[1]).includes(k)));};
// Listedeki parçaların renkleri, süzgeç için: [[anahtar, ad, satır sayısı, renk no]], çok olan önce
export function listeRenkleri(urunler){
 const m=new Map();for(const u of urunler)if(u.renk){const k=renkAnahtar(u),e=m.get(k);if(e)e[2]++;else m.set(k,[k,u.renkAd||'Renk '+u.renk,1,u.renk]);}
 return [...m.values()].sort((a,b)=>b[2]-a[2]||a[1].localeCompare(b[1]));
}
