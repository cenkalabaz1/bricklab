// Ürün sayfası: set, minifigür ve parçanın düzeni aynıdır; altına (parçaları) ve üstüne (figürleri, setleri) geçilir (belgeler/ICERIK.md) ve ekleme panelindeki özeti (kisa, belgeler/PARCA.md). Uçları veri.js çağırır, arayüz parçaları uygulama.js'ten verilir (kur).
export const BOLUM={S:'Setler',M:'Minifigürler',D:'Diğer',I:'Parçaları'};
// Sayfanın bölümleri: ürünün üstü ve altı. Her ürün kendi sayfasında durur, başlıkta türü yazar
const SEKME={S:'Setleri',M:'Figürleri',D:'Diğer',I:'Parçaları'},TURU={S:'Set',M:'Minifigür',P:'Parça'};
export const SIRALA=[['yeni','En yeni'],['eski','En eski'],['adet','Adet'],['ad','Ad']];
const SAYFA=40,DIZ=40; // DIZ: bir kerede çizilen satır; kalanı aşağı indikçe eklenir
// Kişinin listelerinde duranlar: cihazda hesaplanır, sunucuya gitmez. Parça rengiyle de aranır.
export function listedekiler(listeler){
 const s=new Set();for(const l of listeler)for(const u of l.urunler)if(u.satildi==null&&!u.esiz){s.add(u.tur+u.kod);s.add(u.tur+u.kod+'|'+(u.renk||0));}return s;
}
// Kodun altındaki yazı; adet resmin köşesinde rozettir (satirKur). parca: figürün parçaları bölümü (renk adı yazar, listede aynı renk aranır)
export const satirYazi=(x,liste,parca=false)=>[parca&&x.renkAd,x.yil,x.figur&&x.figur.kod+' figüründe',liste.has(x.tur+x.kod+(parca&&x.tur==='P'?'|'+(x.renk||0):''))&&'Listende'].filter(Boolean);
// Satırdaki sayılar: figürde "5 sette", figürün parçasında "başka 3 figürde, 5 sette". Bilinmeyen sayı (API) yazılmaz.
export function sayiYazi(x){
 const s=n=>n.toLocaleString('tr-TR'),set=x.setSayi>0?s(x.setSayi)+' sette':'';
 if(x.tur==='P')return [x.figurSayi==null?'':x.figurSayi?'başka '+s(x.figurSayi)+' figürde':'Yalnız bu figürde',set].filter(Boolean).join(', ');
 return x.tur==='M'&&x.setSayi===0?'Hiçbir sette yok':set;
}
// ---- Parçalar sayfası: süzme, sıralama ve sayılar cihazda yapılır (sunucu bütün parçaları tek yanıtta verir)
export const PSIRA=[['set','Setteki sıra'],['cok','Çok adetten aza'],['az','Az adetten çoğa'],['ad','Ad'],['kod','Kod'],['renk','Renge göre topla'],['kat','Kategoriye göre topla']];
export const bosSuzgec=()=>({ara:'',tur:'',renk:'',kat:'',var:'',sira:'set'});
const kucuk=t=>String(t||'').toLocaleLowerCase('tr').replaceAll('ı','i'),listeAnahtar=x=>x.tur+x.kod+(x.tur==='P'?'|'+(x.renk||0):'');
export function parcaSuz(l,f,liste=new Set(),eksik=new Map()){
 const s=kucuk(f.ara).split(/\s+/).filter(Boolean);
 const r=l.filter(x=>{
  if(f.tur&&(x.tur==='M'?'M':'P')!==f.tur||f.renk!==''&&String(x.renk||0)!==f.renk||f.kat&&(x.kategori||'')!==f.kat||f.var==='eksik'&&!eksik.has(listeAnahtar(x))||f.var&&f.var!=='eksik'&&liste.has(listeAnahtar(x))!==(f.var==='var'))return false;
  if(!s.length)return true;const y=kucuk([x.kod,x.ad,x.renkAd,x.kategori].join(' '));return s.every(k=>y.includes(k));});
 const c=(a,b)=>String(a||'').localeCompare(String(b||''),'tr',{numeric:true}),k={cok:(a,b)=>b.adet-a.adet,az:(a,b)=>a.adet-b.adet,ad:(a,b)=>c(a.ad,b.ad),kod:(a,b)=>c(a.kod,b.kod),renk:(a,b)=>c(a.renkAd,b.renkAd)||c(a.ad,b.ad),kat:(a,b)=>c(a.kategori,b.kategori)||c(a.ad,b.ad)}[f.sira];
 return k?r.sort(k):r;
}
export function parcaOzet(l,liste=new Set()){
 const o={cesit:0,parca:0,figur:0,renk:0,var:0},r=new Set();
 for(const x of l){if(x.tur==='M')o.figur+=x.adet;else{o.cesit++;o.parca+=x.adet;if(x.renk)r.add(x.renk);}if(liste.has(listeAnahtar(x)))o.var++;}o.renk=r.size;return o;
}
const anahtar=x=>[x.tur,x.kod,x.figur?.kod||'',x.renk||0].join('|');
const YOK={S:'Hiçbir sette geçmiyor',M:'Hiçbir minifigürde geçmiyor',D:'Kitap ve eşyada geçmiyor',I:'Parçası kayıtlı değil'};

// a: {h,ikon,I,foto,simge,secimler,tabaka, V, sayfa (o anki), durdu(), kaydir() (kayan öğe), git, katalogAc, satir (ortak satır, + içinde), ilkRenk, listeler, boy(), izgara(), sormaz() (içerik kendiliğinden sorulmasın), kare (renk karesi), hedef() (eklenecek listenin adı), hedefSec(), ekle(parçalar,bitti) (o listeye hemen), ayir(ürün,seçilenler|null,bitti) (pencereyle), fiyat(ürün,durum,seçildi) (tutar ve Sıfır | İkinci el), tablo(ürün) (fiyat tablosu), ekleme({form,urun,bitti}) (adet, alış, satış, liste, Ekle), ilkDurum(tür), bekle?}
export function kur(a){
 const {h,ikon,I,foto,simge,secimler,V}=a,BEKLE=a.bekle||10000;
 // yigin: gelinen yol, sonuncusu ekranda; öncekilerin verisi bellekte durur. gelinen: ilk ürüne hangi sayfadan gelindi
 let kutulu=null; // parçaların görünümü: null ekrana göre
 let yigin=[],gelinen={sayfa:'ana',kay:0},doldur=()=>{},sayac=0,baslik=null,odakOge=null;
 const son=()=>yigin.at(-1),acik=g=>a.sayfa==='gecen'&&son()===g,ciz=g=>{if(acik(g))doldur();};
 // durum: '' (gelmedi) | hazir | degil (içerik bilgisi yok) | hata. no: geç gelen eski yanıt yenisini ezmez. nesil: satırlar baştan mı çizilsin
 const yuk=o=>({durum:'',ileti:'',surer:false,bekle:false,hazirlaniyor:false,no:0,nesil:0,urunler:[],toplam:0,bas:0,not:'',devamHata:'',...o});
 const yeni=(u,r,tip='S',bag=null)=>({bag,form:{},eksikKip:!!bag?.kip,u:{tur:u.tur,kod:u.kod,ad:u.ad,kategori:u.kategori,yil:u.yil,renk:u.renk||0,gorsel:u.gorsel||''},durum:a.ilkDurum?.(u.tur)??1,renk:u.tur==='P'&&r?r[0]:null,renkAd:r?.[1]||'',renkler:[],tip:u.tur==='S'?'I':tip,sirala:'yeni',sayi:null,kay:0,odak:null,f:bosSuzgec(),dizi:null,acikSuz:false,secili:null,haber:null,s:yuk(u.tur==='S'?{durum:'hazir'}:{tip:tip==='I'?'S':tip}),p:u.tur==='P'?null:yuk()}); // sette yalnız Parçaları vardır
 const yukler=g=>[g.s,g.p].filter(Boolean),simdiki=g=>g.tip==='I'?g.p:g.s;
 const bosalt=(y,o)=>Object.assign(y,{urunler:[],toplam:0,bas:0,cizilen:0,not:'',nesil:y.nesil+1},o);

 async function yukle(g,y,devam=false){
  if(devam&&(y.surer||y.durum!=='hazir'||y.devamHata||y.bas>=y.toplam))return;
  const no=++y.no;y.surer=true;y.devamHata='';
  if(!devam)setTimeout(()=>{if(no===y.no&&y.surer&&!y.durum){y.bekle=true;ciz(g);}},150);
  try{
   const r=y===g.p?await V.icerik({tur:g.u.tur,kod:g.u.kod}):await V.gecen({tur:g.u.tur,kod:g.u.kod,renk:g.renk,tip:y.tip,bas:devam?y.bas:0,sirala:g.sirala});if(no!==y.no)return;
   if(!r.hazir){
    const surer=await hazirlaniyorMu(r.hata);if(no!==y.no)return;
    bosalt(y,{durum:'degil',ileti:r.hata||'İçerik bilgisi henüz yok.',hazirlaniyor:surer});return;
   }
   if(!devam)bosalt(y);
   Object.assign(y,{durum:'hazir',ileti:'',not:r.not||'',hazirlaniyor:false}); // not: yanıtta eksik kalan (sunucu yazar), liste boşken de görünür
   if(y===g.p){g.dizi=null;y.urunler=r.parcalar||[];y.toplam=y.urunler.length;return;}
   const eski=new Set(y.urunler.map(anahtar));y.urunler.push(...(r.urunler||[]).filter(x=>!eski.has(anahtar(x))));y.bas+=SAYFA;y.toplam=r.toplam||0;
   g.sayi=r.sayi||{};if(r.renkler?.length)g.renkler=r.renkler;for(const k of ['ad','kategori','yil','renk'])if(r.urun?.[k])g.u[k]=r.urun[k];
  }catch(e){
   if(no!==y.no)return;
   if(devam)y.devamHata=e.message;
   // Hazırlık beklenirken bağlantı koparsa beklemeyi sürdürür
   else if(!(y.hazirlaniyor&&e.baglanti))bosalt(y,{durum:'hata',ileti:e.message,hazirlaniyor:false});
  }finally{if(no===y.no){y.surer=y.bekle=false;ciz(g);planla(g);}}
 }
 async function hazirlaniyorMu(ileti){const d=await V.durum().catch(()=>null);return !!(d?.icerik?.calisiyor||d?.katalog?.calisiyor)||/hazırlanıyor|bekliyor/.test(ileti||'');}
 // İçerik hazırlanıyorsa arada yeniden sorulur; sayfadan çıkınca durur, pencere arkadayken sormaz
 function planla(g){
  clearTimeout(sayac);if(!acik(g)||!yukler(g).some(y=>y.hazirlaniyor))return;
  sayac=setTimeout(()=>{if(!acik(g)||a.durdu())return;if(globalThis.document?.hidden)return planla(g);for(const y of yukler(g))if(y.hazirlaniyor&&!y.surer)yukle(g,y);},BEKLE);
 }

 function goster(g){
  const kay=g.kay;odakOge=null;a.git('gecen');a.kaydir().scrollTop=kay;
  (odakOge?.querySelector?.('.ad')||baslik)?.focus?.({preventScroll:true});
  for(const y of yukler(g))if(!y.surer&&y.durum!=='hazir')yukle(g,y);planla(g);
 }
 // renk: [no, ad] ya da boş (bütün renkler); tip: açılacak bölüm. Yolda duran ürüne yeniden girilince yol uzamaz, o sayfaya dönülür.
 function ac(u,renk,tip,bag,liste){
  const m=a.kaydir();
  if(a.sayfa!=='gecen'||!son()){yigin=[];gelinen={sayfa:a.sayfa,kay:m.scrollTop};}
  else{
   son().kay=m.scrollTop;const i=yigin.findIndex(g=>g.u.tur===u.tur&&g.u.kod===u.kod);
   if(i>=0){
    const g=yigin[i];if(u.tur==='P'&&renk&&g.renk!==renk[0]){Object.assign(g,{renk:renk[0],renkAd:renk[1],kay:0,odak:null});bosalt(g.s,{durum:'',surer:false,no:g.s.no+1});}
    return don(i);}
  }
  yigin.push({...yeni(u,renk,tip,bag),liste:liste?'dogrudan':''});goster(son());
 }
 // Yoldaki sayfaya döner; bölümü, rengi, sırası, satırları ve kaydırma yeri durduğu gibidir, yeniden sorulmaz
 function don(i){if(i===yigin.length-1&&son().s.durum)return;yigin.length=i+1;goster(son());}
 // Önceki ürüne, en sonda gelinen sayfaya döner
 function geri(){
  if(son()?.liste==='kart'&&a.dar?.())return son().karta();
  clearTimeout(sayac);if(yigin.length>1)return don(yigin.length-2);yigin=[];
  const d=gelinen;a.git(d.sayfa);a.kaydir().scrollTop=d.kay;
 }

 // Eksik parçalar (listedeki set ya da figür için): anahtar -> adet
 const eksikler=g=>new Map((g.bag?.oku()||[]).map(x=>[listeAnahtar(x),x.adet])),eksikTop=g=>(g.bag?.oku()||[]).reduce((t,x)=>t+x.adet,0);
 async function eksikYaz(g,x,n){
  const k=listeAnahtar(x),l=(g.bag.oku()||[]).filter(y=>listeAnahtar(y)!==k);n=Math.max(0,Math.min(n,x.adet*g.bag.adet()));
  if(n)l.push({tur:x.tur,kod:x.kod,ad:x.ad,renk:x.renk||0,renkAd:x.renkAd||'',adet:n});await g.bag.yaz(l.length?l:null);
 }
 // Satır: set ve diğerleri katalog ayrıntısını, parça ve figür kendi sayfasını açar. Figürün parçası figürdeki rengiyle ve Minifigürler açık gelir.
 function satirKur(g,x,liste){
  const icinde=g.tip==='I',r=icinde?x.renk?[x.renk,x.renkAd||'']:undefined:a.ilkRenk(x),sayi=sayiYazi(x);
  const sec=()=>{const k=anahtar(x);if(!g.secili.delete(k))g.secili.set(k,x);isaret();g.barYaz();},isaret=()=>{const v=!!g.secili?.has(anahtar(x));e.classList?.toggle('secili',v);e.querySelector('.ad')?.setAttribute('aria-pressed',String(v));};
  const eksikEl=icinde&&g.bag&&(g.eksikKip?h('span.eksiksay',{},simge(I.eksi,x.kod+' eksiğini azalt',()=>eksikDeg(-1)),h('b'),simge(I.arti,x.kod+' eksiğini artır',()=>eksikDeg(1))):h('b.eksikyazi')),
   eksikGoster=()=>{const n=eksikler(g).get(listeAnahtar(x))||0;if(g.eksikKip)eksikEl.children[1].textContent=n?n+' eksik':'Tam';else{eksikEl.hidden=!n;eksikEl.textContent=n>1?n+' eksik':'Eksik';}e.classList?.toggle('eksikli',n>0);},
   eksikDeg=async d=>{await eksikYaz(g,x,(eksikler(g).get(listeAnahtar(x))||0)+d);eksikGoster();g.barYaz();};
  const e=a.satir(x,{renk:r,...(a.ekle&&(icinde||/^[SM]$/.test(x.tur))?{arti:()=>g.ekle([icinde?x:{...x,adet:1}])}:{}),ac:()=>{if(icinde&&g.eksikKip)return eksikDeg(eksikler(g).get(listeAnahtar(x))?-1e6:1);if(icinde&&g.secili)return sec();g.odak=x;if(x.tur==='P')ac(x,r,icinde?'M':'S');else if(x.tur==='M'||x.tur==='S')ac(x);else a.katalogAc(x);},
   alt:[h('b.kodno',{},x.kod),h('span',{},icinde&&x.renk>0&&a.kare?.(x.renk),satirYazi(x,liste,icinde).join(' · ')),sayi&&h('span.kacta',{},sayi),eksikEl&&!g.eksikKip&&eksikEl].filter(Boolean)});
  if(eksikEl){if(g.eksikKip)e.append?.(eksikEl);eksikGoster();}
  if(x.adet>0)e.append?.(h('b.adetrozet',{title:x.adet.toLocaleString('tr-TR')+' adet','aria-label':x.adet.toLocaleString('tr-TR')+' adet'},'×'+x.adet.toLocaleString('tr-TR')));
  if(icinde&&g.secili)isaret();if(g.odak===x)odakOge=e;return e;
 }

 function sayfa(){
  const g=son(),parca=g.u.tur==='P',m=a.kaydir(),tipler=parca?['S','M','D']:g.u.tur==='S'?['I']:['S','I','D'];
  const resim=h('div'),ad=h('h2'),alt=h('small.kod'),govde=h('div'),altnot=h('div.altnot'),kutulumu=()=>g.tip==='I'&&kutulu!=null?kutulu:!!a.izgara?.(),kutu=h('div.sonuclar'),sesli=h('span.gizli',{role:'status'});
  kutu.style.setProperty('--boy',a.boy()+'px');
  const bastan=()=>{yukle(g,g.s);doldur();};
  const sekme=secimler('Bölüm',tipler.map(t=>[t,SEKME[t]]),g.tip,t=>{
   g.tip=t;if(t!=='I'&&g.s.tip!==t){bosalt(g.s,{tip:t,durum:''});return bastan();}doldur();},'bolum'),
   sayilar=[...sekme.children].map(b=>{const s=h('small');b.append(s);return s;});
  const renk=h('select',{'aria-label':'Renk',onchange:()=>renkSec(renk.value)}),sira=h('select',{'aria-label':'Sırala',onchange:()=>{g.sirala=sira.value;bastan();}},SIRALA.map(([v,y])=>h('option',{value:v},y)));sira.value=g.sirala;
  const renkSec=v=>{g.renk=v===''?null:+v;g.renkAd=g.renkler.find(x=>x[0]===g.renk)?.[1]||'';bastan();};
  const arac=h('div.gecenarac',{},sekme,sira),fiyat=h('div.urunfiyat'),isler=h('div.setis'),fiyatYeri=h('div.fiyatyeri'),tablo=h('div.uruntablo'),ozet=h('div.urunozet'),altlar=h('div.altlar'),tabloDugme=h('button.tabloac',{type:'button',onclick:()=>a.tabaka('Fiyat tablosu',()=>a.tablo(urun()))},'Fiyat tablosu'),disari=h('div.genis',{},a.disari?.(g.u));let fiyatIz='',altIz='';
  // Fiyat: parçada rengine göredir. Rengi tekse seçilmeden de gelir
  const fiyatRenk=()=>!parca?0:g.renk??(g.renkler.length===1?g.renkler[0][0]:null);
  // Ekleme: ürün, seçili renk ve durumla. Rengi belli değilse null döner
  const urun=()=>{const r=fiyatRenk();return r==null?null:{...g.u,renk:r,renkAd:g.renkler.find(x=>x[0]===r)?.[1]||g.renkAd||'',durum:g.durum};};
  // Kart, listedeki ürün penceresiyle aynı düzendedir (kullanıcının isteği)
  const form=a.ekleme?.({form:g.form,urun,renkSec:()=>a.renkAc({bilinen:g.renkler,secili:g.renk,sec:([no,ad])=>{g.renk=no;g.renkAd=ad;bastan();}}),bitti:(mesaj,geri)=>{g.haber={mesaj,geri};g.dizi=null;doldur();g.barYaz();}});
  // Dar ekranda önce yalnız kart görünür; bölümler düğmeyle açılır, listede üstte ürünün adı ve fiyatı kalır
  const listeAc=(v,t)=>{if(v)g.kartKay=m.scrollTop;g.liste=v;if(t&&t!==g.tip)sekme.children[tipler.indexOf(t)].click();else doldur();m.scrollTop=v?0:g.kartKay||0;};g.karta=()=>listeAc('');
  // Özet satırları sorulmayan hesapta (BrickLink anahtarı) bölümler düğmeyle açılır
  const gecit=h('div.gecit',{hidden:!a.sormaz?.()},tipler.map(t=>h('button',{onclick:()=>listeAc('kart',t)},SEKME[t],h('small'))));
  const fiyatYaz=()=>{const r=fiyatRenk(),iz=r+'|'+g.durum;if(iz===fiyatIz||!a.fiyat)return;fiyatIz=iz;
   const [tutar,sec]=r==null?[h('small',{},'Fiyatı renge göre değişir, rengini seç.')]:a.fiyat({...g.u,renk:r},g.durum,d=>{g.durum=d;fiyatYaz();fiyat.querySelector?.('[aria-pressed=true]')?.focus({preventScroll:true});});
   fiyatYeri.replaceChildren(tutar,...(r!=null&&a.tablo?[tabloDugme]:[]));fiyat.replaceChildren(...(sec?[sec]:[]));tablo.replaceChildren(...(r==null||!a.tablo?[]:[a.tablo(urun())]));form?.tazele?.();};
  // ---- Parçalar bölümünün araçları
  const f=g.f,say=v=>v.toLocaleString('tr-TR'),dizi=y=>y!==g.p?y.urunler:g.dizi||=parcaSuz(y.urunler,f,listedekiler(a.listeler()),eksikler(g));
  const suzVar=()=>['tur','renk','kat','var'].filter(k=>f[k]!=='').length,suz=()=>{g.dizi=null;g.p.nesil++;g.p.cizilen=0;m.scrollTop=Math.min(m.scrollTop,Math.max(0,(arama.offsetTop||0)-12));doldur();};
  const secenekler=(ad,k,l)=>{const e=h('select',{'aria-label':ad,onchange:()=>{f[k]=e.value;suz();}},l.map(([v,y])=>h('option',{value:v},y)));e.value=f[k];return e;};
  const suzTemizle=()=>{Object.assign(f,bosSuzgec(),{sira:f.sira});aracIz='';suz();};
  const setkart=h('div.setkart',{},h('div.kimlik',{onclick:()=>{if(g.liste&&a.dar?.())listeAc('');}},resim,h('div',{},ad,alt,fiyatYeri)),parca&&renk,fiyat,form,gecit,ozet,tablo,disari),arama=h('div.parcaarac'),bar=h('div.parcabar',{role:'status',hidden:true});let aracIz='',ozetIz='';
  g.ekle=l=>a.ekle(l,(mesaj,geri)=>{g.haber={mesaj,geri};g.dizi=null;doldur();g.barYaz();});
  const pencereyle=l=>a.ayir(g.u,l,(mesaj,geri)=>{g.secili=null;g.haber={mesaj,geri};aracIz='';suz();g.barYaz();});
  const eksikKip=v=>{g.eksikKip=v;g.secili=null;g.haber=null;aracIz='';ozetIz='';g.dizi=null;g.p.nesil++;if(v&&g.tip!=='I')sekme.children[tipler.indexOf('I')].click();else doldur();g.barYaz();};
  const secKip=v=>{g.eksikKip=false;g.secili=v?new Map():null;g.haber=null;aracIz='';g.p.nesil++;doldur();g.barYaz();};
  g.barYaz=()=>{
   const s=g.secili,t=g.haber,ic=g.tip==='I',ek=ic&&g.eksikKip&&g.p?.durum==='hazir'&&g.p.toplam>0;bar.hidden=!t&&!(ic&&s)&&!ek;if(bar.hidden)return;
   if(ek&&!s){const n=eksikTop(g),tam=!n&&!!g.bag.oku();return bar.replaceChildren(h('span',{},h('b',{},n?say(n)+' parça eksik':tam?'Parçaları tam':'Eksik olanlara dokun')),
    n?h('button',{onclick:async()=>{const [mesaj,geri]=await g.bag.istek();eksikKip(false);g.haber={mesaj,geri};g.barYaz();}},'İstek listesine ekle'):h('button',{disabled:tam,onclick:async()=>{await g.bag.yaz([]);eksikKip(false);g.haber={mesaj:'Parçaları tam olarak işaretlendi',geri:async()=>{await g.bag.yaz(null);ozetIz='';doldur();g.barYaz();}};g.barYaz();}},'Eksik yok, tam'),h('button.ana',{onclick:()=>eksikKip(false)},'Bitti'));}
   if(!s||!ic)return bar.replaceChildren(h('span',{},t.mesaj),...(t.geri?[h('button',{onclick:async()=>{g.haber=null;await t.geri();}},ikon(I.geri),'Geri al')]:[]),simge(I.kapat,'Kapat',()=>{g.haber=null;g.barYaz();}));
   const l=[...s.values()],hepsi=dizi(g.p),tamam=hepsi.length>0&&hepsi.every(x=>s.has(anahtar(x)));
   bar.replaceChildren(h('span',{},h('b',{},say(l.length)+' çeşit seçili'),h('small',{},say(l.reduce((t,x)=>t+x.adet,0))+' adet')),
    h('button',{onclick:()=>{for(const x of hepsi)if(tamam)s.delete(anahtar(x));else s.set(anahtar(x),x);g.p.nesil++;doldur();g.barYaz();}},tamam?'Seçimi kaldır':'Hepsini seç'),h('button',{onclick:()=>secKip(false)},'Vazgeç'),
    h('button.ana',{disabled:!l.length,onclick:()=>pencereyle(l)},ikon(I.arti),'Listeye ekle'));};
  // Parçaların toplu işleri
  const kartYaz=()=>{
   const o=g.p?.durum==='hazir'&&g.p.toplam>0,en=eksikTop(g),iz=JSON.stringify([o&&parcaOzet(g.p.urunler,listedekiler(a.listeler())),en,!!g.bag?.oku(),g.eksikKip]);if(iz===ozetIz)return;ozetIz=iz;
   const p=o&&parcaOzet(g.p.urunler,listedekiler(a.listeler()));ozet.replaceChildren(...(p?[h('small',{},[[p.cesit,'çeşit'],[p.parca,'parça'],[p.figur,'minifigür'],[p.renk,'renk']].filter(x=>x[0]).map(([v,y])=>say(v)+' '+y).join(' · ')),h('small',{},'Listende '+say(p.var)+' / '+say(g.p.urunler.length)),h('progress',{max:g.p.urunler.length,value:p.var,'aria-label':'Listende olan'})]:[]));
   isler.replaceChildren(...(o&&a.ayir?[h('button',{onclick:()=>pencereyle(null)},ikon(I.liste),'Bütün parçaları ekle')]:[]),...(o&&g.bag&&!g.eksikKip?[h('button.eksikdugme'+(en?'.var':''),{onclick:()=>eksikKip(true)},ikon(I.dort),en?say(en)+' parça eksik':g.bag.oku()?'Parçaları tam':'Eksik işaretle')]:[]));};
  const aracKur=()=>{
   const v=g.tip==='I'&&g.p?.durum==='hazir'&&g.p.toplam>0;arama.hidden=!v;if(!v)return;
   const iz=[g.p.no,g.p.toplam,g.acikSuz,!!g.secili,kutulumu()].join('|');if(iz===aracIz)return;aracIz=iz;
   const l=g.p.urunler,topla=(k,y)=>{const m=new Map();for(const x of l)if(y(x))m.set(k(x),[y(x),(m.get(k(x))?.[1]||0)+1]);return [...m].sort((a,b)=>a[1][0].localeCompare(b[1][0],'tr')).map(([k,[y,n]])=>[String(k),y+' ('+say(n)+')']);};
   const renkler=topla(x=>x.renk||0,x=>x.tur!=='M'&&x.renkAd),katlar=topla(x=>x.kategori,x=>x.kategori),fig=l.filter(x=>x.tur==='M').length;
   const kutuAra=h('input',{type:'search',placeholder:'Parça ara: ad, kod, renk','aria-label':'Parça ara',autocomplete:'off',value:f.ara,oninput:()=>{f.ara=kutuAra.value;suz();}});
   const suzDugme=h('button.suzac'+(suzVar()?'.acik':''),{'aria-label':'Süz','aria-expanded':String(g.acikSuz),onclick:()=>{g.acikSuz=!g.acikSuz;doldur();}},ikon(I.suz),h('span',{},'Süz'));
   arama.replaceChildren(...[
    h('div.parcaust',{},h('div.ara',{role:'search'},ikon(I.ara),kutuAra),suzDugme,h('button.secac',{'aria-label':'Seç','aria-pressed':String(!!g.secili),onclick:()=>secKip(!g.secili)},ikon(I.tik),h('span',{},'Seç'))),
    fig>0&&fig<l.length&&secimler('Tür',[['','Hepsi'],['P','Parçalar'],['M','Minifigürler']],f.tur,t=>{f.tur=t;suz();},'bolum'),
    h('div.parcasuz'+(g.acikSuz?'.acik':''),{},renkler.length>1&&secenekler('Renk','renk',[['','Bütün renkler'],...renkler]),katlar.length>1&&secenekler('Kategori','kat',[['','Bütün kategoriler'],...katlar]),secenekler('Listemde','var',[['','Listemde olan ve olmayan'],['yok','Listemde olmayanlar'],['var','Listemde olanlar'],...(g.bag?[['eksik','Eksik olanlar']]:[])]),secenekler('Sırala','sira',PSIRA),h('button',{onclick:()=>{kutulu=!kutulumu();g.p.nesil++;doldur();}},ikon(kutulumu()?I.satirlar:I.kareler),kutulumu()?'Liste görünümü':'Kutu görünümü')),
    h('div.parcaalt',{},h('small',{role:'status'}),isler)].filter(Boolean));};
  // Dar ekranda kartın altında Tara'daki özet satırları durur (kullanıcının isteği): Hangi setlerde?, Parçaları. Hepsi bölümün tamamını açar
  const altYaz=()=>{
   if(!a.dar?.())return;const no=fiyatRenk(),iz=[no,yukler(g).some(y=>y.hazirlaniyor)].join('|');if(iz===altIz)return;altIz=iz;
   altlar.replaceChildren(kisa(g.u,{renk:parca&&no!=null?[no,urun().renkAd]:null,hepsi:t=>listeAc('kart',t),acilir:g,ekle:(l,is)=>a.ekle(l,(mesaj,geri)=>{is(mesaj);g.haber={mesaj,geri};g.dizi=null;doldur();g.barYaz();})}));};
  const sayacYaz=()=>{const o=parcaOzet(dizi(g.p)),e=arama.querySelector?.('.parcaalt')?.children[0];if(e)e.textContent=[o.cesit&&say(o.cesit)+' çeşit, '+say(o.parca)+' parça',o.figur&&say(o.figur)+' minifigür'].filter(Boolean).join(', ');arama.querySelector?.('.suzac')?.classList?.toggle('acik',suzVar()>0);};
  const bos=(i,b,p,...dugme)=>{n=0;nesil=-1;const iz=[b,p,dugme.some(Boolean)].join('|');if(bosIz===iz)return;bosIz=iz;govde.replaceChildren(h('div.bos',{role:'status'},ikon(i,1),h('b',{},b),p&&h('p',{},p),dugme));},yeniden=y=>h('button',{onclick:()=>{y.durum='';yukle(g,y);doldur();}},ikon(I.yenile),'Yeniden dene');
  const sonda=()=>{if(!acik(g)||a.dar?.()&&!g.liste||m.scrollHeight-m.scrollTop-m.clientHeight>=1200)return;if(n&&n<dizi(simdiki(g)).length)doldur();else if(g.tip!=='I')yukle(g,g.s,true);};
  let n=0,nesil=-1,cizilen=null,grup=null,resimRenk=null,renkIz='',bosIz='';
  doldur=()=>{
   const y=simdiki(g),r=g.renk??g.renkler[0]?.[0]??g.u.renk;
   if(resimRenk!==r){resimRenk=r;resim.replaceChildren(foto(g.u,r));}
   ad.textContent=g.u.ad;alt.replaceChildren(h('b.kodno',{},g.u.kod),h('span',{},[g.u.kategori,g.u.yil].filter(Boolean).join(' · ')));
   const sayi=t=>t==='I'?g.p.durum==='hazir'?g.p.toplam:null:g.sayi?.[t]??null;
   tipler.forEach((t,i)=>{const s=sayi(t);sayilar[i].textContent=s==null?'':s.toLocaleString('tr-TR');sekme.children[i].hidden=t==='D'&&!s&&g.tip!=='D';gecit.children[i].hidden=t==='D'&&!s;const k=gecit.children[i].children;k[k.length-1].textContent=sayilar[i].textContent;});
   // Hiç bilgi yokken seçim de gösterilmez
   arac.hidden=g.u.tur==='S'||!g.sayi&&!!g.s.durum&&g.p?.durum!=='hazir';sira.hidden=g.tip==='I';
   const iz=[g.renk,...g.renkler].join('|');if(iz!==renkIz){renkIz=iz;
    const l=g.renk==null||g.renkler.some(x=>x[0]===g.renk)?g.renkler:[[g.renk,g.renkAd||'Renk '+g.renk],...g.renkler];
    renk.replaceChildren(h('option',{value:''},'Bütün renkler'),...l.map(([v,y])=>h('option',{value:String(v)},y)));renk.value=g.renk==null?'':String(g.renk);renk.hidden=!l.length;}
   fiyatYaz();kartYaz();altYaz();aracKur();g.barYaz();
   const ek=g.eksikKip&&g.tip==='I';kap.classList?.toggle('eksikte',ek);kap.classList?.toggle('listede',!!g.liste);baslik.textContent=ek?'Eksik parçalar':TURU[g.u.tur];
   if(y.durum==='hata')return bos(I.info,'Açılamadı',y.ileti,yeniden(y));
   if(y.durum==='degil')return bos(I.info,'Bilgi henüz hazır değil',y.ileti+(y.hazirlaniyor?' Hazır olunca kendiliğinden açılır.':''),!y.hazirlaniyor&&yeniden(y));
   if(!y.durum){n=0;nesil=-1;bosIz='';govde.replaceChildren(...(y.bekle?[h('div.urunler',{role:'status','aria-label':'Yükleniyor'},Array.from({length:6},()=>h('div.iskelet')))]:[]));return;}
   if(!y.toplam)return bos(I.liste,g.renk!=null&&g.tip!=='I'?'Bu renkte kayıt yok':y.not?'Burada görünen yok':YOK[g.tip],y.not,g.renk!=null&&g.tip!=='I'&&h('button',{onclick:()=>{renk.value='';renkSec('');}},'Bütün renklere bak'));
   const l0=dizi(y);if(g.tip==='I')sayacYaz();
   if(!l0.length)return bos(I.ara,'Uyan parça yok','Aramayı ya da süzmeyi değiştir.',h('button',{onclick:suzTemizle},'Hepsini göster'));
   if(nesil!==y.nesil||cizilen!==y){grup=null;kutu.className='sonuclar'+(kutulumu()?' izgara':'')+(g.tip==='I'&&g.secili?' secmeli':'')+(g.tip==='I'&&g.eksikKip?' eksikkip':'');kutu.replaceChildren();n=0;nesil=y.nesil;cizilen=y;bosIz='';govde.replaceChildren(kutu,altnot);sesli.textContent=BOLUM[g.tip]+': '+y.toplam.toLocaleString('tr-TR');}
   kutu.setAttribute('aria-busy',String(y.surer));
   if(n<l0.length){const alan=g.tip==='I'&&{renk:'renkAd',kat:'kategori'}[f.sira],l=listedekiler(a.listeler()),son=Math.min(l0.length,Math.max(n+DIZ,n?0:y.cizilen||0)),d=[];for(;n<son;n++){const x=l0[n],b=alan&&(x.tur==='M'&&alan==='renkAd'?BOLUM.M:x[alan]||'Diğer');if(alan&&b!==grup){grup=b;d.push(h('h3.parcagrup',{},b));}d.push(satirKur(g,x,l));}kutu.append(...d);y.cizilen=n;}
   altnot.replaceChildren(...(y.not?[h('span',{},y.not)]:[]),...(y.devamHata?[h('span',{role:'status'},y.devamHata),h('button',{onclick:()=>{y.devamHata='';yukle(g,y,true);}},'Yeniden dene')]:[]));
   sonda();
  };
  const kap=h('div.gecen',{},setkart,altlar,h('div.gecensag',{},arac,arama,sesli,govde),bar);
  baslik=h('h1',{tabIndex:-1},TURU[g.u.tur]);
  return {ust:h('div.bas2.ayarbas',{},simge(I.geri,'Geri',()=>geri(),'.geri'),baslik),
   ic:[kap],sonra:()=>{m.onscroll=sonda;doldur();}};
 }
 // ---- Özet: ekleme panelinde ve tarama sonucunda ilk 5 set, figür ve parça, sayılarıyla. Yanıtlar oturumda 10 dakika bellekte durur
 const bellek=new Map();
 function al(k,is){
  const e=bellek.get(k);if(e&&Date.now()-e.t<600e3)return e.is;const s=is();if(bellek.size>200)bellek.clear();bellek.set(k,{t:Date.now(),is:s});
  s.then(r=>{if(!r.hazir)bellek.delete(k);},()=>bellek.delete(k));return s;
 }
 const icerikAl=(u,figur)=>al(['icerik',u.tur,u.kod,figur||''].join('|'),()=>V.icerik({tur:u.tur,kod:u.kod,...(u.tur==='S'?{figur:figur||'butun'}:{})}));
 const gecenAl=(u,renk,tip)=>al(['gecen',u.tur,u.kod,renk,tip].join('|'),()=>V.gecen({tur:u.tur,kod:u.kod,renk,tip,bas:0,sirala:'yeni'}));
 // git: pencerede açıksa önce o kapanır. Hepsi kendi sayfasında açılır
 function kisa(u,{renk=null,git=()=>{},hepsi:hepsiAc,ekle=a.ekle,acilir}={}){
  // acilir: başlık düğme olur, basınca bölümü altında açılır, öbürü kapanır; açık kalan bölüm acilir.bolum'da durur
  const bolumler=[],acKapa=tip=>{acilir.bolum=acilir.bolum===tip?'':tip;for(const y of bolumler)y();};
  const kutu=h('div.kisalar'+(acilir?'.acilir':''));if(u.esiz||!/^[MSP]$/.test(u.tur)||a.sormaz?.())return kutu;
  const satir=(x,tip)=>{const r=tip==='I'?x.renk?[x.renk,x.renkAd||'']:null:a.ilkRenk(x);
   const alt=h('small',{},[x.kod,tip==='I'&&x.renkAd,x.figur&&x.figur.kod+' figüründe'].filter(Boolean).join(' · '));
   // + seçili listeye ekler, ekrandan çıkılmaz; satırın kendisi ürünün sayfasını açar
   const arti=a.ekle&&/^[SMP]$/.test(x.tur)&&(x.tur!=='P'||tip==='I'||r)&&simge(I.arti,x.kod+' listeye ekle',a.dene(()=>ekle([{...x,...(r&&{renk:r[0],renkAd:r[1]}),adet:tip==='I'?x.adet||1:1}],m=>{alt.textContent=m;alt.classList?.add('eklendi');})),'',{type:'button',title:'Listeye ekle'});
   return h('div.kisasira',{},h('button.kisasatir',{type:'button',title:x.ad,onclick:()=>{if(!/^[SMP]$/.test(x.tur))a.katalogAc({renkler:[],...x});else{git();ac(x,x.tur==='P'?r:null,tip==='I'&&x.tur==='P'?'M':'S');}}},foto(x,r?.[0]??x.renk??0),h('span',{},h('b',{},x.ad),alt),h('small',{},x.adet>0?x.adet.toLocaleString('tr-TR')+' adet':'')),arti);};
  const bolum=(bas,tip,is)=>{
   const sayi=h('small'),hepsi=h('button',{type:'button',hidden:true,'aria-label':bas+' hepsi',onclick:()=>{if(hepsiAc)return hepsiAc(tip);git();ac(u,renk,tip,null,true);}},'Hepsi'),ic=h('div',{role:'status'},h('small',{},'Geliyor…')),baslik=acilir?h('button.bolumac',{type:'button',onclick:()=>acKapa(tip)},h('h3',{},bas,sayi)):h('h3',{},bas,sayi),e=h('section.kisa',{},h('div.kisabas',{},baslik,hepsi),ic);
   if(acilir){const goster=()=>{const v=acilir.bolum===tip;ic.hidden=!v;baslik.setAttribute('aria-expanded',String(v));};bolumler.push(goster);goster();}
   is().then(r=>{
    if(!r.hazir)return ic.replaceChildren(h('small',{},r.hata||'İçerik bilgisi henüz yok.'));const l=r.parcalar||r.urunler||[],n=r.parcalar?l.length:r.toplam||0;
    if(!n)return tip==='M'&&!r.not?e.remove():ic.replaceChildren(h('small',{},r.not||YOK[tip]));sayi.textContent=n.toLocaleString('tr-TR');hepsi.hidden=false;ic.replaceChildren(...l.slice(0,acilir?20:5).map(x=>satir(x,tip)),...(r.not?[h('small',{},r.not)]:[]));
   },x=>ic.replaceChildren(h('small',{},x.message)));return e;};
  const no=renk?.[0]??null;
  if(u.tur!=='S')kutu.append(bolum('Hangi setlerde?','S',()=>gecenAl(u,no,'S')));
  kutu.append(u.tur==='P'?bolum('Hangi figürlerde?','M',()=>gecenAl(u,no,'M')):bolum('Parçaları','I',()=>icerikAl(u)));
  return kutu;
 }
 // Üst şeritteki yer: yalnız ekrandaki ürün (gelinen yol yazılmaz, Geri bir önceki ürüne döner). cik: gelinen sayfaya döner
 const konum=()=>son()?.u.ad||'';
 function cik(){yigin.length=Math.min(yigin.length,1);geri();}
 return {ac,geri,cik,konum,sayfa,kisa,icerikAl,gelinen:()=>gelinen.sayfa,unut(){clearTimeout(sayac);yigin=[];}};
}
