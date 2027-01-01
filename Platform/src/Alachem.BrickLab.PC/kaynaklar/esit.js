// Eşitleme: sunucuya istek, bu cihazdaki kopya, değişen alanı gönderme, öbür cihazdan geleni alma, canlı akış. Arayüz bilmez; arayuz.test.mjs Node'da da çalıştırır.
// Sunucudaki tek doğru kopya hesabın kendi satırlarıdır. Burada iki hâl durur: taban (sunucunun bildiğimiz son hâli) ve yerel (ekrandaki). İkisinin farkı
// gönderilecek kuyruktur; ikisi de cihaza yazıldığı için uygulama kapansa da kaybolmaz. Yanıtı beklenen istek (giden) de yazılır, aynı kimlikle yeniden gönderilir.
import {olay} from './veri.js';

// Sunucuyla konuşma sürümü (Program.cs, Istemci). Veri uçlarının biçimi değişince ikisi birlikte artar
export const ISTEMCI=2;
// Bu arayüzün sürümü: sw.js'teki önbellek adıyla aynı. Sunucununki (sw.js'ten okunur) farklıysa yeni sürüm vardır
export const ARAYUZ='1.1p';
const BASLIK={'X-BrickLab':'1','X-Alachem':'1','X-BrickLab-Istemci':String(ISTEMCI)};
// PC uygulaması 502 yanıtında nedeni ({hata, kod}) söyler; bilinmiyorsa neden boştur
export class BaglantiYok extends Error{constructor(j){const n=typeof j?.kod==='string'&&typeof j.hata==='string'?j.hata:'';super(n||'Bağlantı yok. BrickLab sunucusuna ulaşılamıyor.');this.neden=n;}}
// {kod, j}: sunucu yanıt verdiyse hata fırlatmaz; kararı çağıran verir. Asılı kalan istek süre dolunca ya da signal ile bırakılır
// Son başarısız isteğin kodu ve ucu; görüş bildirirken gösterilir (gorus.js). İçerik tutulmaz
export const sonHata={kod:''};
export async function iste(yol,{yontem='GET',govde,signal}={}){
 let r,j;const b=govde&&JSON.stringify(govde),c=new AbortController(),kes=()=>c.abort();
 // Açılıştaki soru 5 sn, okuma 15 sn, yazma 30 sn; büyük gövdeye boyuna göre ek süre
 const s=setTimeout(kes,yol==='hesap/durum'?5000:yol==='verilerim'||yol==='veri'?60000:b?30000+b.length/50:15000);signal?.addEventListener('abort',kes);if(signal?.aborted)kes();
 try{r=await fetch('/api/'+yol,{method:yontem,credentials:'same-origin',cache:'no-store',headers:{...BASLIK,...(b?{'Content-Type':'application/json'}:{})},body:b,signal:c.signal});j=await r.json();}
 catch{sonHata.kod='bağlantı '+yol.split('?')[0];throw new BaglantiYok();}finally{clearTimeout(s);signal?.removeEventListener('abort',kes);}
 if(r.status>=400)sonHata.kod=r.status+' '+yol.split('?')[0];
 if(r.status===502||r.status===503||r.status===504)throw new BaglantiYok(j);
 return {kod:r.status,j:j||{}};
}
export const ileti=(r,yedek)=>String(r.j.hata||r.j.error||yedek||'Sunucu işlemi yapamadı').slice(0,300);
const hataVer=(r,yedek)=>{if(r.kod===401){olay.oturumBitti();throw Object.assign(new Error('Oturum kapandı'),{oturum:true});}throw Object.assign(new Error(ileti(r,yedek)),{kod:r.kod});};

// ---- Karşılaştırma: anahtar sırasından bağımsız
export function kanon(x){
 if(Array.isArray(x))return '['+x.map(y=>kanon(y===undefined?null:y)).join(',')+']';
 if(x&&typeof x==='object')return '{'+Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+kanon(x[k])).join(',')+'}';
 return JSON.stringify(x??null);
}
const ayni=(a,b)=>a===b||a!==null&&b!==null&&typeof a==='object'&&typeof b==='object'&&kanon(a)===kanon(b);
// Hesaba (SQL) yalnız kullanıcının listesi yazılır. Çekilen fiyat, BrickLink'te yok bilgisi ve koddan bulunan resim cihazdaki kopyada kalır.
// Kategori yeni üründe gönderilir, katalogda varsa sunucu yazmaz (ListeSade.cs); bu yüzden karşılaştırmaya girmez.
const urunSade=({fiyat,diger,yok,gorsel,...u})=>u.esiz&&gorsel?{...u,gorsel}:u;
export const sade=b=>({...b,urunler:(b.urunler||[]).map(urunSade)});
export const oz=b=>b&&kanon({...b,urunler:sade(b).urunler.map(({kategori,...u})=>u)});
const yeniF=(a,b)=>!a||b?.alindi>a.alindi?b||a:a;
// Sunucudan gelen ürünlere eldeki kopyalardaki fiyat, kategori ve resim takılır
export function fiyatKoy(b,...eski){
 const m=new Map(),no=u=>[u.tur,u.kod,u.renk||0,u.esiz?u.id:''].join();
 for(const e of eski)for(const u of e?.urunler||[]){const k=no(u),o=m.get(k)||{f:[]};o.f[u.durum]=yeniF(o.f[u.durum],u.fiyat);o.f[1-u.durum]=yeniF(o.f[1-u.durum],u.diger);o.kategori||=u.kategori;o.gorsel||=u.gorsel;o.yok||=u.yok;m.set(k,o);}
 return {...b,urunler:(b.urunler||[]).map(u=>{const o=m.get(no(u))||{f:[]};return {...u,kategori:u.kategori||o.kategori||'',gorsel:u.gorsel||o.gorsel||'',fiyat:yeniF(u.fiyat,o.f[u.durum])||null,diger:yeniF(u.diger,o.f[1-u.durum])||null,...(o.yok?{yok:true}:{})};})};
}
const kop=x=>JSON.parse(JSON.stringify(x)),kendi=({urunler,...b})=>b,parca=(m,id)=>m.get(id);
// Sunucunun satır kimliği kuralı. Kimliği olmayan, bozuk olan ya da listede daha önce geçen ürünlerin yerleri
const kimlikMi=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(id);
export function kotuKimlik(urunler){const g=new Set(),k=[];urunler.forEach((u,i)=>{if(!kimlikMi(u.id)||g.has(u.id))k.push(i);else g.add(u.id);});return k;}
// Aslına dokunmadan kimlikleri tamamlar
export function kimlikli(l){const k=new Set(kotuKimlik(l.urunler));return k.size?{...l,urunler:l.urunler.map((u,i)=>k.has(i)?{...u,id:crypto.randomUUID()}:u)}:l;}

// ---- Yer: aralıklı sayı (sira, eşitse kimlik). Yalnız eklenen ve taşınan yeni sayı alır, öbürleri yeniden yazılmaz
const once=(a,b)=>a[1]<b[1]||a[1]===b[1]&&a[0]<b[0];
export function siraVer(idler,eski){
 const s=new Map(),v=idler.map(id=>[id,eski.get(id)]),kal=new Set();
 // Yerinde duranlar: en uzun artan dizi
 const uc=[],on=[];v.forEach((x,i)=>{if(!Number.isFinite(x[1]))return;let a=0,b=uc.length;while(a<b){const o=a+b>>1;if(once(v[uc[o]],x))a=o+1;else b=o;}on[i]=a?uc[a-1]:-1;uc[a]=i;});
 for(let i=uc.length?uc.at(-1):-1;i>=0;i=on[i])kal.add(i);
 for(let i=0;i<v.length;){
  if(kal.has(i)){s.set(...v[i]);i++;continue;}
  let j=i;while(j<v.length&&!kal.has(j))j++;
  const alt=i?s.get(idler[i-1]):null,ust=j<v.length?v[j][1]:null,n=j-i,adim=alt!=null&&ust!=null?(ust-alt)/(n+1):1000,bas=alt??(ust!=null?ust-1000*(n+1):0);
  if(adim<1e-6)return new Map(idler.map((id,k)=>[id,(k+1)*1000])); // araya yer kalmadı
  for(let k=0;k<n;k++)s.set(idler[i+k],bas+adim*(k+1));i=j;
 }
 return s;
}

// ---- Değişen alanlar
function alanFark(taban,ben,atla){
 const alan={},sil=[];let var_=false;
 for(const k of Object.keys(ben))if(k!==atla&&(!Object.hasOwn(taban,k)||!ayni(taban[k],ben[k]))){alan[k]=ben[k];var_=true;}
 for(const k of Object.keys(taban))if(k!==atla&&!Object.hasOwn(ben,k)){sil.push(k);var_=true;}
 return var_?{...(Object.keys(alan).length?{alan}:{}),...(sil.length?{sil}:{})}:null;
}
// Üç yönlü birleştirme: burada değişip henüz gitmemiş alan kalır, geri kalanı uzaktakidir
export function birlestir(taban,ben,uzak){
 const c={...ben};
 for(const k of new Set([...Object.keys(taban||{}),...Object.keys(uzak)])){
  const t=Object.hasOwn(taban||{},k),b=Object.hasOwn(ben,k);if(k!=='kategori'&&(t!==b||b&&!ayni(taban[k],ben[k]))&&(t||b))continue;
  if(Object.hasOwn(uzak,k))c[k]=uzak[k];else delete c[k];
 }
 return c;
}
const uygulaIs=(o,{alan,sil})=>{Object.assign(o,kop(alan||{}));for(const k of sil||[])delete o[k];};
// Bir listeyi sıfırdan yazan işler (3.0 kaydını alma)
export const listeIsleri=(l,sira)=>[{is:'liste',id:l.id,yeni:true,sira,alan:kendi(l)},...sade(l).urunler.map((u,i)=>({is:'urun',liste:l.id,id:u.id,yeni:true,sira:(i+1)*1000,alan:u}))];
// /api/veri yanıtındaki listeler, ekrandaki biçimde
export const listeleriOku=j=>j.listeler.map(l=>({id:l.id,sira:l.sira,belge:{...l.belge,id:l.id,urunler:l.urunler.map(x=>x[1])}}));

// ---- Bu cihazdaki kopya: kendi veritabanında, anahtarı [hesap, liste]. '' ayardır. Eski sürümün 'brickoto' veritabanına dokunmaz.
let db;
const ac=()=>db??=new Promise((ok,no)=>{const r=indexedDB.open('bricklab-hesap',1);r.onupgradeneeded=()=>{r.result.createObjectStore('satir',{keyPath:['hesap','id']});r.result.createObjectStore('hesap',{keyPath:'id'});};
 r.onsuccess=()=>{r.result.onclose=()=>{db=null;};ok(r.result);};r.onerror=()=>{db=null;no(r.error);};});
async function islem(mod,is){const d=await ac();return new Promise((ok,no)=>{const t=d.transaction(['satir','hesap'],mod),r=is(t.objectStore('satir'),t.objectStore('hesap'));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error||new Error('Kaydedilemedi'));});}
const yeniden=(mod,is)=>islem(mod,is).catch(e=>{if(!['InvalidStateError','UnknownError'].includes(e?.name))throw e;db=null;return islem(mod,is);});
const aralik=h=>IDBKeyRange.bound([h,''],[h,'\uffff']);
export const yerelDepo={
 satirlar:h=>yeniden('readonly',s=>s.getAll(aralik(h))),
 kim:h=>yeniden('readonly',(s,k)=>k.get(h)),
 yaz:(h,satirlar,silinen,kim)=>yeniden('readwrite',(s,k)=>{for(const x of satirlar)s.put({...x,hesap:h});for(const id of silinen)s.delete([h,id]);if(kim)k.put({...kim,id:h});}),
 sil:h=>yeniden('readwrite',(s,k)=>{s.delete(aralik(h));k.delete(h);}),
};
// taban: {sira, b: listenin kendi alanları, u: Map(ürün kimliği → {s: yeri, o: ürün})}; ayarda yalnız b
const tabanKur=(l,s,sira)=>({sira,b:kendi(l),u:new Map(sade(l).urunler.map((u,i)=>[u.id,{s:s[i],o:u}]))});
const tabanYaz=t=>t&&JSON.stringify({sira:t.sira,b:t.b,...(t.u?{u:[...t.u.values()].map(x=>[x.s,x.o])}:{})});
const tabanOku=j=>{const t=JSON.parse(j);return {sira:t.sira,b:t.b,...(t.u?{u:new Map(t.u.map(([s,o])=>[o.id,{s,o}]))}:{})};};

// ---- hesap: hesabın kimliği. uygula(degisim): sunucudan geleni ekrandaki veriye işler ({ayar} | {id,belge} | {sil}).
// mesgul(): açık pencere ya da yazılan kutu varken gelen değişiklik bekletilir. yakala(): ekranda değişip henüz yazılmamış ne varsa yaz() ile verir. haber(): durum değişti.
export class Esitleme{
 constructor({hesap,kim,depo=yerelDepo,istek=iste,uygula=()=>{},mesgul=()=>false,yakala=()=>{},haber=()=>{},bekle=800}){
  Object.assign(this,{hesap,kim,depo,istek,uygula,mesgul,yakala,haber,bekle});
  this.m=new Map();this.ek=new Map();this.zincir=Promise.resolve();this._kopuk=false;this.canli=false;this.yavas=false;this.arayuz='';this.alindi=false;this.ilkCek=new Promise(ok=>{this.ilkCekOk=ok;});this.anahtarVar=false;this.durdu=false;this.geri=0;this.eski='';
 }
 // Kısa kopmada ışık yanıp sönmesin: kırmızı 5 saniye sonra yanar
 get kopuk(){return this._kopuk;}
 set kopuk(v){if(v&&!this._kopuk){this.kopukT=Date.now();setTimeout(()=>{if(!this.durdu)this.haber();},5100).unref?.();}this._kopuk=v;}
 // Eşitlemenin istekleri tek sırada gider; asılı kalan, yenidenDene ile bırakılır. Yazma aynı kimlikle yeniden gider, iki kez uygulanmaz
 async sor(yol,s){
  const c=new AbortController(),yavas=setTimeout(()=>{this.yavas=true;this.haber();},8000);yavas.unref?.();this.suren={c,t:Date.now()};
  try{return await Promise.race([this.istek(yol,{...s,signal:c.signal}),new Promise((_,no)=>c.signal.addEventListener('abort',()=>no(new BaglantiYok())))]);}
  finally{clearTimeout(yavas);this.yavas=false;this.suren=null;}
 }
 // Depodaki satır. Değişmemiş listede taban yazılmaz, yerelin fiyatsız hâlidir
 satir=x=>({id:x.id,v:2,sira:x.sira,yerel:x.yerel,s:x.s&&[...x.s.values()],taban:x.kirli?tabanYaz(x.taban):null,kirli:x.kirli,silindi:!!x.silindi});
 yeni=(id,o)=>({id,sira:0,yerel:null,s:id?new Map():null,taban:null,kirli:false,adet:0,silindi:false,...o});
 oku(r){
  const x=this.yeni(r.id,{sira:r.sira,yerel:r.yerel,silindi:!!r.silindi});
  if(!r.id){const b=r.kirli?r.taban&&JSON.parse(r.taban):JSON.parse(r.yerel);x.taban=b?{b:r.v===2&&r.kirli?b.b:b}:null;return this.say(x);}
  let l=JSON.parse(r.yerel);
  if(r.v===2){x.s=new Map(l.urunler.map((u,i)=>[u.id,r.s[i]]));x.taban=r.kirli?r.taban&&tabanOku(r.taban):tabanKur(l,r.s,r.sira);return this.say(x);}
  // 4.0 beta 1'in cihaz kopyası: gönderilmemiş değişiklik kaybolmasın. O sürümde taban listenin sıralı yazılmış hâliydi
  l=kimlikli({...l,urunler:l.urunler||[]});x.yerel=JSON.stringify(l);const t=r.kirli?r.taban&&kimlikli(JSON.parse(r.taban)):l;
  x.taban=t?tabanKur(t,t.urunler.map((u,i)=>(i+1)*1000),r.sira):null;x.s=siraVer(l.urunler.map(u=>u.id),new Map(x.taban?[...x.taban.u].map(([k,v])=>[k,v.s]):[]));return this.say(x);
 }
 // Gönderilecek işler: [liste ve ayar, yeni ürün, ürün değişikliği, silme]
 isler(x,l=x.yerel&&JSON.parse(x.yerel)){
  const t=x.taban;if(x.atla?.has(''))return [];
  if(!x.id){const f=t?alanFark(t.b,l):{alan:l};return f?[{is:'ayar',...f}]:[];}
  if(x.silindi)return t?[{is:'listeSil',id:x.id}]:[];
  const g=[],y=[],d=[],s=[],f=t?alanFark(t.b,kendi(l)):{alan:kendi(l),yeni:true};
  if(f||t.sira!==x.sira)g.push({is:'liste',id:x.id,...f,...(t?.sira!==x.sira?{sira:x.sira}:{})});
  const duran=new Set();
  for(const h of l.urunler){
   const u=urunSade(h),o=t?.u.get(u.id),sira=x.s.get(u.id);duran.add(u.id);if(x.atla?.has(u.id))continue;
   if(!o){y.push({is:'urun',liste:x.id,id:u.id,yeni:true,sira,alan:u});continue;}
   const f=alanFark(o.o,u,'kategori');if(!f&&o.s===sira)continue;
   if(f?.alan&&u.kategori&&['tur','kod','esiz'].some(k=>k in f.alan))f.alan.kategori=u.kategori;
   d.push({is:'urun',liste:x.id,id:u.id,...f,...(o.s!==sira?{sira}:{})});
  }
  for(const id of t?t.u.keys():[])if(!duran.has(id)&&!x.atla?.has(id))s.push({is:'urunSil',liste:x.id,id});
  return [...g,...y,...d,...s];
 }
 say(x,l){x.adet=this.isler(x,l).length;x.kirli=x.adet>0||!!x.atla?.size;return x;}
 // Cihazdaki kopyayı ve ulaşılırsa sunucudakini birleştirir. Dönen: {ayar|null, listeler, aktif}; hiç kayıt yoksa listeler boş
 async ac(hemen=false){
  const [l,kim]=await Promise.all([this.depo.satirlar(this.hesap),this.depo.kim(this.hesap)]).catch(()=>[[],null]);
  for(const r of l)this.m.set(r.id,this.oku(r));
  this.kim={...this.kim,aktif:kim?.aktif,sonra:kim?.sonra||0,kusak:kim?.kusak||'',giden:kim?.giden||null,sonKayit:kim?.sonKayit||0};
  // hemen: sunucu beklenmeden cihazdaki kopya açılır, fark canlı akış bağlanınca gelir
  if(hemen&&kim)this.anahtarVar=!!kim.anahtarVar;else try{await this.cek(false);}catch(e){if(!(e instanceof BaglantiYok)||!kim)throw e;this.kopuk=true;this.anahtarVar=!!kim.anahtarVar;}
  const s=[...this.m.values()].filter(x=>x.id&&!x.silindi).sort((a,b)=>a.sira-b.sira||(a.id<b.id?-1:1)),a=this.m.get('');
  await this.sakla([...this.m.values()]).catch(()=>{});this.planla();
  return {ayar:a?JSON.parse(a.yerel):null,listeler:s.map(x=>JSON.parse(x.yerel)),aktif:this.kim.aktif};
 }
 // Açılışta tamamlanan ayar (yeni alanların varsayılanı) değişiklik sayılmasın
 baslangic(veri){const a=this.m.get('');if(a&&!a.kirli){const b=this.ayarBelge(veri);a.yerel=JSON.stringify(b);a.taban={b:kop(b)};}for(const l of veri.listeler){const x=this.m.get(l.id);if(x&&!x.kirli)x.yerel=JSON.stringify(l);}}
 // BrickLink anahtarı belgeye asla yazılmaz
 ayarBelge({ayar}){const {api,...a}=ayar;return a;}
 sakla(l,silinen=[]){const s=l.map(this.satir),k={...this.kim,anahtarVar:this.anahtarVar};const is=this.zincir.then(()=>this.depo.yaz(this.hesap,s,silinen,k));this.zincir=is.catch(()=>{});return is;}
 get kirli(){return [...this.m.values()].filter(x=>x.kirli);}
 // Gönderilmeyi bekleyen değişiklik sayısı ve sunucunun almadığı
 get bekleyen(){return [...this.m.values()].reduce((t,x)=>t+x.adet,0);}
 get hatali(){return [...this.m.values()].find(x=>x.hata&&x.kirli);}
 // Bağlantı ışığı: yesil | sari | kirmizi (belgeler/SISTEM.md)
 get isik(){return this.kopuk&&Date.now()-this.kopukT>=5000?'kirmizi':this.kopuk||!this.canli||this.bekleyen||this.eski?'sari':'yesil';}
 // Ekrandaki veriyi alır; değişeni önce bu cihaza yazar, sonra göndermeyi planlar
 yaz(veri){
  if(this.durdu)return Promise.resolve();
  const deg=[],sil=[],sira=siraVer(veri.listeler.map(l=>l.id),new Map([...this.m.values()].filter(x=>x.id).map(x=>[x.id,x.sira]))),bak=(id,b,s)=>{
   let y=JSON.stringify(b),x=this.m.get(id);if(!x)this.m.set(id,x=this.yeni(id));
   if(x.yerel===y&&x.sira===s&&!x.silindi)return;
   if(id){const k=kotuKimlik(b.urunler);if(k.length){for(const i of k)b.urunler[i].id=crypto.randomUUID();y=JSON.stringify(b);}}
   Object.assign(x,{yerel:y,sira:s,silindi:false,hata:null});const l=JSON.parse(y);if(id)x.s=siraVer(l.urunler.map(u=>u.id),x.s);this.say(x,l);deg.push(x);};
  bak('',this.ayarBelge(veri),0);for(const l of veri.listeler)bak(l.id,l,sira.get(l.id));
  for(const x of [...this.m.values()])if(x.id&&!x.silindi&&!sira.has(x.id)){
   if(!x.taban&&!this.kim.giden?.isler.some(i=>i.id===x.id)){this.m.delete(x.id);sil.push(x.id);}else{Object.assign(x,{silindi:true,hata:null});this.say(x);x.kirli=true;deg.push(x);}}
  const aktif=veri.listeler[veri.aktif]?.id;if(!deg.length&&!sil.length&&this.kim?.aktif===aktif)return this.zincir;
  this.kim={...this.kim,aktif};this.planla();this.haber();
  // Cihaza yazılamıyorsa (depolama dolu) sunucuya yazılmış olması yeter
  return this.sakla(deg,sil).catch(async()=>{await this.gonder();if(this.bekleyen)throw new Error('Kaydedilemedi. Bağlantı yok ve cihazın depolaması dolu olabilir.');});
 }
 planla(ms=this.bekle){
  if(this.durdu||!this.kim?.giden&&!this.kirli.some(x=>!x.hata&&x.adet))return;
  // Art arda yazımlar birleşir ama 5 saniyeden çok beklemez
  this.ilk??=Date.now();clearTimeout(this.sayac);this.sayac=setTimeout(()=>this.gonder(),Math.max(0,Math.min(ms,ms>5000?ms:this.ilk+5000-Date.now())));this.sayac.unref?.();
 }
 // Aynı anda tek iş: gönderme ve çekme birbirini beklemeden çalışmaz
 tek(is){const p=(this.sirada||Promise.resolve()).then(is);this.sirada=p.catch(()=>{});return p;}
 gonder(){clearTimeout(this.sayac);this.ilk=null;return this.tek(()=>this.gonderIs());}
 // Bekleyenlerin hepsi tek istekte (tek işlemde) gider; çok büyükse bölünür: önce eklenenler, en son silinenler, yarıda kalırsa ürün kaybolmaz
 topla(){
  const l=[];for(const x of this.kirli)if(!x.hata){const i=this.isler(x);if(i.length)l.push(...i);if(this.ayri&&l.length)break;}
  const sira=i=>i.is==='ayar'||i.is==='liste'?0:i.is==='urun'?i.yeni?1:2:3;l.sort((a,b)=>sira(a)-sira(b));
  if(l.length<2000)return l;let boy=0;const n=l.findIndex((i,k)=>k>=20000||k&&(boy+=JSON.stringify(i).length)>6e6);return n<0?l:l.slice(0,n);
 }
 async gonderIs(){
  let sonra=0;
  try{for(let n=0;!this.durdu&&!this.eski;n++){
   if(!this.kim.giden){const isler=this.topla();if(!isler.length)break;if(n>=100){sonra=10000;break;}
    this.kim={...this.kim,giden:{istek:crypto.randomUUID(),isler}};await this.sakla([]).catch(()=>{});}
   await this.yolla();
  }}catch(e){
   if(e.oturum)return;
   if(!(e instanceof BaglantiYok||e.kod===429||e.kod>=500))throw e;
   this.kopuk=true;this.geri=Math.min(60000,this.geri*2||4000);sonra=this.geri;
  }
  this.haber();if(sonra)this.planla(sonra);
 }
 // Kimliği belli isteği gönderir. Yanıt gelmediyse giden durur, aynı kimlikle yeniden gider: sunucu ikinci kez uygulamaz
 async yolla(){
  const g=this.kim.giden,r=await this.sor('yaz',{yontem:'POST',govde:g});
  if(r.kod===401)hataVer(r);if(r.kod===429||r.kod>=500)hataVer(r);
  this.geri=0;this.kopuk=false;const idler=new Set(g.isler.map(i=>i.is==='ayar'?'':i.liste||i.id));this.kim={...this.kim,giden:null};
  if(r.kod>=400){
   // Sunucu almadı ve hiçbirini uygulamadı. Biri yüzünden öbürleri kalmasın: listeler tek tek denenir, alınmayan işaretlenir
   if(r.kod===426)this.eski=ileti(r);else if(idler.size>1)this.ayri=true;else for(const id of idler){const x=this.m.get(id);if(x)x.hata=ileti(r);}
   return void await this.sakla([]).catch(()=>{});
  }
  const dustu=new Set(r.j.dusen||[]),bak=(m,id)=>{if(m)(m.atla??=new Set()).add(id);};
  g.isler.forEach((i,n)=>{
   const x=this.m.get(i.is==='ayar'?'':i.liste||i.id);if(!x)return;
   // Öbür cihazda silinmiş: düzeltme uygulanmadı. Tamamı alınana kadar yeniden gönderilmez
   if(dustu.has(n))return bak(x,i.liste?i.id:'');
   if(i.is==='listeSil'){x.taban=null;return;}
   if(i.is==='urunSil'){x.taban?.u.delete(i.id);return;}
   if(i.is==='urun'){const o=x.taban?.u.get(i.id)||{s:0,o:{}};uygulaIs(o.o,i);if(i.sira!=null)o.s=i.sira;x.taban?.u.set(i.id,o);return;}
   x.taban??={sira:0,b:{},...(x.id?{u:new Map()}:{})};uygulaIs(x.taban.b,i);if(i.sira!=null)x.taban.sira=i.sira;
  });
  const yaz=[],sil=[];for(const id of idler){const x=this.m.get(id);if(!x)continue;if(x.silindi&&!x.taban){this.m.delete(id);sil.push(id);}else{this.say(x);yaz.push(x);}}
  if(!this.kirli.some(x=>!x.hata))this.ayri=false;
  // Arada başka cihaz yazmadıysa bildiğimiz sıra ilerler; yazdıysa fark alınır
  if(dustu.size)this.kim.sonra=0;else if(r.j.kusak===this.kim.kusak&&r.j.onceki===this.kim.sonra)this.kim.sonra=r.j.sira;
  this.kim.sonKayit=Date.now();if(dustu.size||r.j.kusak!==this.kim.kusak||r.j.sira>this.kim.sonra)this.cekSonra(0);
  await this.sakla(yaz,sil).catch(()=>{});this.haber();
 }
 // Asılı isteği bırakıp baştan başlar
 yenidenDene(){if(this.suren&&Date.now()-this.suren.t>1000)this.suren.c.abort();for(const x of this.m.values())x.hata=null;this.geri=0;return this.gonder();}
 // Ekran meşgulken gelen değişiklik bekletilir: kullanıcının yazdığı altından çekilmez, kaydettiği de yalnız değiştirdiği alandır
 cekSonra(ms=700){clearTimeout(this.cekSayac);if(this.durdu)return;this.cekSayac=setTimeout(()=>{if(this.mesgul())this.cekSonra();else this.cek().catch(()=>{});},ms);this.cekSayac.unref?.();}
 // Canlı akıştan: hesabın verisi bu sıraya geldi
 geldi({sira,kusak,arayuz}){if(arayuz&&arayuz!==this.arayuz){this.arayuz=arayuz;this.haber();}return this.tek(async()=>{if(kusak!==this.kim.kusak||sira>this.kim.sonra)await this.cekIs(true);}).catch(e=>{if(e instanceof BaglantiYok){this.kopuk=true;this.haber();}});}
 // Öbür cihazlarda değişeni alır. false: ekran meşgul, sonra yeniden bakılır
 cek(ekran=true){return this.tek(()=>this.cekIs(ekran));}
 async cekIs(ekran){
  if(this.durdu)return false;if(ekran&&this.mesgul()){this.cekSonra();return false;}
  if(this.kim.giden&&!this.eski)await this.yolla(); // önce belirsiz istek kesinleşir, yoksa kendi yazdığımız öbür cihazınki sanılır
  const {sonra,kusak}=this.kim,r=await this.sor(sonra?'veri?sonra='+sonra+'&kusak='+encodeURIComponent(kusak):'veri');
  if(r.kod>=400||!Array.isArray(r.j.listeler))hataVer(r,'Listelerin alınamadı');
  this.kopuk=false;if(this.durdu)return false;if(ekran&&this.mesgul()){this.cekSonra();this.haber();return false;}if(ekran)this.yakala();
  const j=r.j,yaz=new Set(),sil=[],gelen=new Map(j.listeler.map(l=>[l.id,l])),uy=d=>{if(ekran)this.uygula(d);};this.anahtarVar=!!j.anahtarVar;this.arayuz=j.arayuz||this.arayuz;
  if(j.tam)for(const x of this.m.values())x.atla=null;
  // Silinenler. Burada henüz sunucunun bilmediği (taban'ı olmayan) kayıt yenidir, silinmiş sayılmaz
  const giden=j.tam?[...this.m.values()].filter(x=>x.id&&x.taban&&!gelen.has(x.id)).map(x=>x.id):(j.silinen||[]).filter(x=>!x[1]).map(x=>x[0]);
  for(const id of giden){const x=this.m.get(id);if(!x?.taban)continue;this.m.delete(id);sil.push(id);if(!x.silindi)uy({sil:id});}
  const urunSil=new Map();for(const [l,u] of j.tam?[]:j.silinen||[])if(u)urunSil.set(l,[...(urunSil.get(l)||[]),u]);
  for(const id of urunSil.keys())if(!gelen.has(id)&&this.m.has(id))gelen.set(id,{id,urunler:[]});
  if(j.ayar){
   let x=this.m.get('');if(!x)this.m.set('',x=this.yeni(''));const c=x.yerel?birlestir(x.taban?.b,JSON.parse(x.yerel),j.ayar):j.ayar;
   Object.assign(x,{taban:{b:j.ayar},yerel:JSON.stringify(c)});this.say(x);yaz.add(x);uy({ayar:kop(c)});
  }
  for(const l of gelen.values()){
   let x=this.m.get(l.id);if(!x){if(!l.belge)continue;this.m.set(l.id,x=this.yeni(l.id));}
   const b=this.al(x,l,urunSil.get(l.id)||[]);yaz.add(x);if(b)uy({id:l.id,belge:b});
  }
  this.kim={...this.kim,sonra:j.sira,kusak:j.kusak};await this.sakla([...yaz],sil).catch(()=>{});this.haber();this.planla();this.alindi=true;this.ilkCekOk();return yaz.size+sil.length>0;
 }
 // Listenin gelen farkını taban ile yerele işler. Dönen: ekrandaki yeni hâli; ekranda bir şey değişmediyse null
 al(x,l,silinen){
  const t=x.taban,ben=x.yerel?JSON.parse(x.yerel):null,u=l.tam||!t?new Map():new Map(t.u);
  for(const [s,o] of l.urunler)u.set(o.id,{s,o});for(const id of silinen)u.delete(id);
  const yt={sira:l.sira??t?.sira??0,b:l.belge?{...l.belge,id:l.id}:t?.b||{id:l.id},u};
  if(x.silindi){x.taban=yt;this.say(x);return null;} // burada silindi, isteği yolda
  const kl=birlestir(t?.b,ben?kendi(ben):{},yt.b),duran=new Map((ben?.urunler||[]).map(b=>[b.id,b])),yeni=[],s=new Map(x.s);
  if(!ben||!t||x.sira===t.sira)x.sira=ben&&!t?x.sira:yt.sira;
  for(const [id] of t?.u||[])if(!u.has(id)){duran.delete(id);s.delete(id);}
  for(const [us,o] of l.urunler){
   const b=duran.get(o.id),e=t?.u.get(o.id);if(!b&&e)continue; // burada silindi, isteği yolda
   const {kategori,...bs}=b?urunSade(b):{};yeni.push(b?birlestir(e?.o,bs,o):kop(o));if(!b||e&&s.get(o.id)===e.s)s.set(o.id,us);
  }
  for(const n of fiyatKoy({urunler:yeni},ben,parca(this.ek,x.id)).urunler)duran.set(n.id,n);
  const urunler=[...duran.values()].sort((a,b)=>s.get(a.id)-s.get(b.id)||(a.id<b.id?-1:1)),b={...kl,urunler},y=JSON.stringify(b),ayniMi=y===x.yerel;
  Object.assign(x,{taban:yt,yerel:y,s:new Map(urunler.map(q=>[q.id,s.get(q.id)])),hata:null});this.say(x);return ayniMi?null:kop(b);
 }
 kapat(){this.durdu=true;clearTimeout(this.sayac);clearTimeout(this.cekSayac);return this.zincir;}
}

// ---- Canlı akış (GET /api/akis, Server-Sent Events). Yalnız "şu sıraya kadar değişti" der. EventSource yerine fetch: oturum bitti (401) ile bağlantı yok ayrılabilsin.
// ac(signal): isteği yapar. geldi({sira,kusak}). durum('bagli'|'araniyor'|'kopuk'|'dolu'|'eski', ileti)
export class CanliAkis{
 constructor({ac=signal=>akisIste(signal),geldi,durum=()=>{},ara=1000,sessiz=40000}){Object.assign(this,{ac,geldi,durum,ara,sessiz});}
 baslat(){if(!this.d)this.dongu(this.d=new AbortController());}
 durdur(){this.d?.abort();this.d=null;this.uyan?.();}
 // Beklemeden yeniden dener
 simdi(){if(this.uyan)this.uyan();else if(!this.d)this.baslat();}
 async dongu(d){
  let g=this.ara;const bitti=()=>d.signal.aborted;
  while(!bitti()){
   const ic=new AbortController(),kes=()=>ic.abort();d.signal.addEventListener('abort',kes);let bekci,dolu=false,bagli=false,neden='';
   // Sunucu 15 saniyede bir boş satır yollar; ses yoksa bağlantı ölmüştür
   const kur=()=>{clearTimeout(bekci);bekci=setTimeout(kes,this.sessiz);bekci.unref?.();};
   try{
    kur();const r=await this.ac(ic.signal);if(bitti())return;
    if(r.status===401){olay.oturumBitti();return;}
    if(r.status===426){this.durum('eski',(await r.json().catch(()=>({}))).hata);return;}
    if(r.status===429)dolu=true;
    if(r.status===502)neden=(b=>b?.kod&&b.hata||'')(await r.json().catch(()=>null));
    if(r.ok){
     const o=r.body.getReader(),c=new TextDecoder();let y='';
     for(;;){
      const {done,value}=await o.read();if(done||bitti())break;kur();y+=c.decode(value,{stream:true});
      for(let i;(i=y.indexOf('\n\n'))>=0;y=y.slice(i+2)){const v=/^event: sira\ndata: (.+)$/m.exec(y.slice(0,i));if(!v)continue;if(!bagli){bagli=true;g=this.ara;this.durum('bagli');}this.geldi(JSON.parse(v[1]));}
     }
    }
   }catch{}finally{clearTimeout(bekci);d.signal.removeEventListener('abort',kes);kes();}
   if(bitti())return;this.durum(dolu?'dolu':bagli?'araniyor':'kopuk',neden);
   await new Promise(ok=>{const s=setTimeout(ok,dolu?30000:g*(.8+Math.random()*.4));s.unref?.();this.uyan=()=>{clearTimeout(s);ok();};});this.uyan=null;g=dolu||bagli?this.ara:Math.min(30000,g*2);
  }
 }
}
const cihaz=crypto.randomUUID();
export const akisIste=signal=>fetch('/api/akis?cihaz='+cihaz,{credentials:'same-origin',cache:'no-store',headers:BASLIK,signal});
