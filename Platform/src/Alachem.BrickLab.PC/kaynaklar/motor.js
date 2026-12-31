// BrickLab kalıbı ve uydurma motoru. Her dosya önce satırlara çevrilir (dosya.js), burada tek kalıba oturtulur.
// Arayüz ve dosya biçimi bilmez. Yeni bir dosya tarzı gelince yalnızca buradaki sözlük genişler.
const duz=t=>String(t??'').toLocaleLowerCase('tr').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
export const sade=t=>duz(t).replace(/[^a-z0-9]/g,'');
const sozcukler=t=>duz(t).split(/[^a-z0-9]+/).filter(Boolean);
// Tek kalıp: sütun sırası, başlık, Excel genişliği, açıklama. es: aynı anlama gelen başlıklar, icinde: başlıkta geçmesi yeten sözcükler
export const KALIP=[
 {alan:'kod',baslik:'Kod',en:13,acik:'Zorunlu. BrickLink kodu: sw0098, 10179-1, 3001',es:['kod','kodu','urunkodu','itemid','itemno','itemnumber','item','part','partnum','partnumber','partno','number','no','id','code','setnumber','setnum','setcode','setkodu','setno','blitemno','bricklinkid','fignum','boid'],icinde:['kod','kodu','code','boid']},
 {alan:'ad',baslik:'Ürün',en:44,acik:'Boş bırakabilirsin, koddan kendisi gelir',es:['urun','ad','adi','urunadi','name','itemname','description','setname','setadi','partname','aciklama'],icinde:['name','urun','adi']},
 {alan:'tur',baslik:'Tür',en:12,acik:'Minifigür, Set ya da Parça. Boşsa koddan anlaşılır',es:['tur','type','itemtype','itemtypeid','itemtypename'],icinde:[]},
 {alan:'renk',baslik:'Renk',en:16,acik:'Yalnızca parçada: Black, Red gibi BrickLink renk adı',es:['renk','color','colour','colorname','blcolorname','renkad'],icinde:['renk','color','colour']},
 {alan:'adet',baslik:'Adet',en:8,acik:'Boşsa 1 sayılır',es:['adet','miktar','qty','quantity','minqty','count','stok','sayi'],icinde:['adet','miktar','qty','quantity']},
 {alan:'durum',baslik:'Durum',en:9,acik:'U = kullanılmış, S = sıfır. Bir listede tek durum olur',es:['durum','durumu','condition','cond','kondisyon','yeni','new','isnew','sifir'],icinde:['durum','condition']},
 {alan:'bl',baslik:'BL fiyatı',en:12,acik:'Boş bırak, BrickLab BrickLink fiyatını kendisi yazar',es:['blfiyati','blfiyat','bricklink','bricklinkfiyati'],icinde:['bricklink','bl']},
 {alan:'alis',baslik:'Alış',en:12,acik:'Senin aldığın fiyat, TL',es:['alis','alisfiyati','alisfiyat','maliyet','cost','mycost'],icinde:['alis','cost','maliyet']},
 {alan:'satis',baslik:'Satış',en:12,acik:'Senin satış fiyatın, TL',es:['satis','satisfiyati','satisfiyat'],icinde:['satis']},
 {alan:'not',baslik:'Not',en:34,acik:'Kondisyon, eksik parça gibi',es:['not','notlar','comments','comment','note','notes'],icinde:['not','note','notu']},
 {alan:'satildi',baslik:'Satıldı',en:12,acik:'Satıldıysa tanesinin satış tutarı',es:['satildi','sold'],icinde:[]}];
// Komisyon kaldırıldı: eski dosyadaki sütun tanınır ki satış sanılmasın, ama alınmaz ve yazılmaz
const ESKI={alan:'kom',es:['komisyonlu','komisyonlufiyat'],icinde:['komisyonlu']};
// Kalıpta sütunu olmayan ama dosyalarda işe yarayanlar. fiyat: alış mı satış mı yazmayan tutar
const EK=[{alan:'renkNo',es:['renkno','colorid','blcolorid','colourid'],icinde:[]},{alan:'fiyat',es:['fiyat','price','unitprice','birimfiyat','tutar'],icinde:['fiyat','fiyati','price']}];
export const TURLER={M:'Minifigür',S:'Set',P:'Parça',G:'Eşya',B:'Kitap',C:'Katalog',I:'Kılavuz',O:'Kutu'};
const TURADI=[['M',['minif','fig']],['O',['original','kutu','box']],['I',['instr','kilavuz']],['S',['set']],['P',['part','parca']],['G',['gear','esya']],['B',['book','kitap']],['C',['catalog','katalog']]];
// Başka sitelerin aynı renge verdiği adlar
const RENKES={'Medium Stone Gray':'Light Bluish Gray','Dark Stone Gray':'Dark Bluish Gray','Light Flesh':'Light Nougat','Flesh':'Nougat','Medium Dark Flesh':'Medium Nougat','Warm Gold':'Pearl Gold','Siyah':'Black','Beyaz':'White','Kırmızı':'Red','Sarı':'Yellow','Mavi':'Blue','Yeşil':'Green','Turuncu':'Orange'};
const KODU=/^[A-Za-z0-9._-]{1,60}$/,kurus=v=>Math.round(v*100)/100;

// en: virgülle ayrılmış (İngilizce) dosya; orada nokta ondalık, virgül binliktir. Öbürlerinde tersi.
export function para(v,en=false){
 if(typeof v==='number')return v>=0&&v<=1e9?kurus(v):null;
 let t=String(v??'').replace(/^'/,'').replace(/[^\d.,-]/g,'').replace(/[.,]+$/,'');if(!t||t.startsWith('-'))return null;
 const n=t.lastIndexOf(','),k=t.lastIndexOf('.');
 if(n>=0&&k>=0)t=n>k?t.replaceAll('.','').replace(',','.'):t.replaceAll(',','');
 else if(n>=0||k>=0){const c=n>=0?',':'.';t=t.split(c).length>2||(/^[1-9]\d{0,2}[.,]\d{3}$/.test(t)&&(c==='.')!==en)?t.replaceAll(c,''):t.replace(c,'.');}
 const s=+t;return Number.isFinite(s)&&s<=1e9?kurus(s):null;
}
const yabanci=v=>/[$€£]|\b(usd|eur|gbp)\b/i.test(String(v??''));
// "SW 98", "#10273", "LEGO 10273" gibi yazımlar toparlanır
export function kodDuzelt(v){
 let k=String(v??'').trim().replace(/^'/,'').replace(/^lego\s+/i,'').replace(/^#\s*/,'').replace(/^(\d+)\.0$/,'$1');
 const m=/^([a-z]{2,6})[\s-]+(\d{1,5}[a-z]?)$/i.exec(k);if(m&&!/^(fig|moc|set|no)$/i.test(m[1]))k=m[1]+m[2];
 return /^[a-z]{2,6}\d{1,5}[a-z]?$/i.test(k)?k.toLowerCase():k;
}
const figur=k=>/^[a-z]{2,6}\d{1,5}[a-z]?$/i.test(k),setMi=k=>/^\d{3,7}-\d{1,2}$/.test(k);
const turBul=t=>{const a=sade(t);if(/^[mspgbcio]$/.test(a))return a.toUpperCase();if(a)for(const [k,l] of TURADI)if(l.some(y=>a.startsWith(y)))return k;return null;};
// Başlık "Yeni" ise hücre evet/hayırdır
function durumBul(v,baslik){
 const a=sade(v);if(!a)return null;
 if(/^(yeni|new|isnew|sifir)$/.test(sade(baslik))&&/^(yes|evet|e|y|x|1|true|no|hayir|h|0|false)$/.test(a))return /^(yes|evet|e|y|x|1|true)$/.test(a)?0:1;
 return /^(u|1)$|used|kullan|ikinciel/.test(a)?1:/^(n|s|0)$|new|yeni|sifir|sealed|misb/.test(a)?0:null;
}

// ---- 1. adım: hangi sütun ne? Başlık ilk 20 satırda aranır; yoksa hücrelerin içine bakılır.
export function oner(satirlar){
 let en={puan:0,n:-1,sutun:{}};const alanlar=[ESKI,...KALIP,...EK];
 for(let n=0;n<Math.min(20,satirlar.length);n++){
  const r=satirlar[n],s={},dolu=new Set(),al=(k,f)=>{const i=r.findIndex((y,j)=>!dolu.has(j)&&typeof y==='string'&&f(y));if(i>=0){s[k.alan]=i;dolu.add(i);}return i>=0;};
  for(const k of alanlar)k.es.some(e=>al(k,y=>sade(y)===e));
  for(const k of alanlar)if(s[k.alan]==null)al(k,y=>{const w=sozcukler(y);return y.length<40&&w.some(z=>k.icinde.includes(z))&&!w.some(z=>/^(lot|order|refunded|total|toplam)$/.test(z));});
  const say=Object.keys(s).length,puan=say+(s.kod!=null?1.5:0);if(puan>en.puan&&(say>1||s.kod!=null))en={puan,n,sutun:s};
 }
 const baslik=en.n,sutun=en.sutun,govde=satirlar.slice(baslik+1,baslik+201),genis=Math.max(0,...satirlar.slice(0,200).map(r=>r.length));
 const oran=(i,f)=>{const d=govde.map(r=>r[i]).filter(y=>y!=null&&y!=='');return d.length?d.filter(f).length/Math.max(d.length,govde.length/2):0;};
 const enIyi=(f,alt)=>{let b=null,p=alt;for(let i=0;i<genis;i++)if(!Object.values(sutun).includes(i)){const o=oran(i,f);if(o>p){p=o;b=i;}}return b;},dene=(k,f,a)=>{if(sutun[k]==null){const j=enIyi(f,a);if(j!=null)sutun[k]=j;}};
 dene('kod',y=>{const k=kodDuzelt(y);return figur(k)||setMi(k);},.4);dene('kod',y=>/^\d{4,7}[a-z]{0,3}\d{0,4}$/i.test(kodDuzelt(y)),.6);
 if(baslik<0){
  dene('fiyat',y=>/\d\s*(tl|₺|try)\s*$/i.test(String(y)),.5);dene('adet',y=>/^\s*\d{1,3}\s*$/.test(String(y)),.7);
  dene('fiyat',y=>para(y)!=null&&!/[a-z]/i.test(String(y)),.7);dene('ad',y=>typeof y==='string'&&/\p{L}{3}/u.test(y),.6);
 }
 return {baslik,sutun,adlar:Array.from({length:genis},(_,i)=>String(baslik>=0?satirlar[baslik][i]??'':'').trim())};
}
// BrickLab'ın kendi örneği mi? Öyleyse hiçbir şey sorulmaz.
export const kalipMi=o=>o.baslik>=0&&['Kod','Adet','Durum','Alış','Satış'].every(b=>o.adlar.includes(b));

// ---- 2. adım: satırlar kalıba oturur. s: {baslik,sutun,adlar}
// sabit: {tur,durum} bütün satırlar için elle seçilen; fiyatNe: ne olduğu yazmayan fiyat 'alis' mı 'satis' mı
export function uydur(satirlar,s,renkler,{sabit={},fiyatNe='satis'}={}){
 const {sutun}=s,h=(r,k)=>sutun[k]==null?'':r[sutun[k]]??'',y=(r,k)=>String(h(r,k)).trim(),ust=k=>s.adlar[sutun[k]]||'',boid=sade(ust('kod'))==='boid';
 // Rebrickable dosyasındaki renk numaraları BrickLink numarası değildir
 const ilk=s.adlar.map(sade),rb=ilk[0]==='part'&&ilk[1]==='color'&&ilk[2]==='quantity'||ilk[sutun.kod]==='partnum'&&ilk[sutun.renkNo]==='colorid';
 const adi=new Map(renkler),no2=new Map(renkler.map(([n,a])=>[sade(a),n]));for(const [a,b] of Object.entries(RENKES)){const n=no2.get(sade(b));if(n!=null&&!no2.has(sade(a)))no2.set(sade(a),n);}
 const ipucu=/\bset\b/i.test(ust('kod')+' '+ust('ad'))?'S':/fig/i.test(ust('kod')+' '+ust('ad'))?'M':null,urunler=[],atlanan=[];let doviz=0;
 const tutar=(r,k)=>{const v=h(r,k);if(v==='')return null;if(yabanci(v)||yabanci(ust(k))){doviz++;return null;}return para(v,satirlar.en)||null;};
 for(let i=s.baslik+1;i<satirlar.length;i++){
  if(urunler.length>=20000){atlanan.push({satir:i+1,neden:'bir listeye en çok 20.000 ürün alınır'});continue;}
  const r=satirlar[i];if(!r.some(v=>String(v??'').trim()))continue;
  const ad=y(r,'ad').replace(/^'/,''),yazili=sabit.tur||turBul(y(r,'tur'));let kod=kodDuzelt(h(r,'kod'));
  // BrickOwl kendi numarasını yazar; gerçek parça kodları adın sonundaki parantezdedir
  const ek=boid?(/\(([\w\s/.-]+)\)\s*$/.exec(ad)?.[1]||'').split('/').map(x=>x.trim()).filter(x=>KODU.test(x)&&/\d/.test(x)):[];if(boid)kod=ek[0]||'';
  if(!kod||!KODU.test(kod)||!/\d/.test(kod)){atlanan.push({satir:i+1,neden:kod?'“'+kod.slice(0,30)+'” ürün kodu değil':'ürün kodu yok'});continue;}
  const tur=yazili||(figur(kod)?'M':setMi(kod)?'S':ipucu||'P'),ra=y(r,'renk'),no=y(r,'renkNo')||(/^\d+$/.test(ra)?ra:'');let renk=0,renkAd='';
  if(tur==='P'||tur==='G'){if(no)renk=rb?9999:+no||0;else if(ra)renk=no2.get(sade(ra))??9999;renk=Math.min(9999,renk);if(renk)renkAd=adi.get(renk)||(/^\d+$/.test(ra)?'':ra);}
  // Kod kesinleşene kadar denenecek yazımlar; katalogda adı en çok tutan alınır
  const aday=[[tur,kod],...ek.slice(1).map(x=>[tur,x])],k4=/^([a-z]+)(\d{1,3})$/.exec(kod);if(tur==='S'&&!setMi(kod))aday.push(['S',kod+'-1']);if(k4)aday.push(['M',k4[1]+k4[2].padStart(4,'0')],['M',k4[1]+k4[2].padStart(3,'0')]);
  if(!yazili)for(const t of ['M','S','P','G'])if(t!==tur){aday.push([t,kod]);if(t==='S'&&!setMi(kod))aday.push(['S',kod+'-1']);}
  const genel=tutar(r,'fiyat');
  urunler.push({tur,kod,ad:ad||kod,kategori:'',adet:Math.min(99999,Math.max(1,Math.round(para(h(r,'adet'),satirlar.en)??1))),durum:sabit.durum??durumBul(h(r,'durum'),ust('durum')),renk,renkAd,
   alis:tutar(r,'alis')??(fiyatNe==='alis'?genel:null),satis:tutar(r,'satis')??(fiyatNe==='alis'?null:genel),satildi:tutar(r,'satildi'),not:y(r,'not').replace(/^'/,'').slice(0,300),fiyat:null,adaylar:aday,...(boid?{tahmin:true}:{})});
 }
 // Durum yazmayan satırlar listenin çoğunluğuna uyar; hiç yazmıyorsa figür listesi U, öbürleri S
 const b=urunler.filter(u=>u.durum!=null),cok=b.length?+(b.filter(u=>u.durum).length*2>=b.length):+(urunler.filter(u=>u.tur==='M').length*2>=urunler.length);
 for(const u of urunler)u.durum??=cok;
 return {urunler,atlanan,doviz};
}

// ---- 3. adım: katalogdan çıkan kayıtlardan doğrusunu seç. bul(tur,kod) kaydı ya da null verir
export function kesinlestir(u,bul){
 const w=new Set(sozcukler(u.ad).filter(x=>x.length>2));
 const l=u.adaylar.map(([t,k],i)=>({x:bul(t,k),i})).filter(y=>y.x).map(y=>({...y,p:new Set(sozcukler(y.x.ad).filter(z=>w.has(z))).size}));
 return l.sort((a,b)=>b.p-a.p||a.i-b.i)[0]?.x||null;
}

// Kod addan çıkarıldıysa (BrickOwl) baskılı parça düz kalıbın koduna düşebilir; o zaman fiyatı da yanlış olur
export const supheli=(u,x)=>!!u.tahmin&&(/\bplain\b/i.test(x.ad)&&!/\bplain\b/i.test(u.ad)||/print|decorat|sticker|pattern/i.test(u.ad)&&!/pattern|sticker|print/i.test(x.ad));

// ---- Düz yazı: "Luke Skywalker (sw0098) (kafası farklı) 300 TL" gibi satırlar tabloya çevrilir
const YAZIKOD=/(?<![\w-])([a-z]{2,6}\d{3,5}[a-z]?|\d{4,7}-\d{1,2}|\d{4,7})(?![\w-])(?!\s*(?:tl|₺|try|lira)(?!\p{L}))/iu,FIYAT=/(\d[\d.,]*)\s*(?:tl|₺|try|lira)(?!\p{L})/iu,ADET=/(?<![\w/])(?:(\d{1,4})\s*(?:adet|x|pcs)|x\s*(\d{1,4}))(?!\w)/iu;
export function metinden(t){
 const o=[['Kod','Ürün','Adet','Fiyat','Not']];
 for(const s of t.split(/\r?\n/).map(x=>x.trim().slice(0,2000)).filter(Boolean)){
  const k=YAZIKOD.exec(s);if(!k){o.push(['',s,'','','']);continue;}
  const f=FIYAT.exec(s),notlar=[],sil=(y,r)=>y.replace(r,' ');let adet='',on=sil(s.slice(0,k.index).replace(/[([]\s*$/,''),FIYAT),son=sil(s.slice(k.index+k[0].length).replace(/^\s*[)\]]/,''),FIYAT);
  const tek=/^\s*(\d{1,4})\s*$/.exec(son),m=tek||ADET.exec(son)||ADET.exec(on);
  if(m){adet=m[1]||m[2];if(tek)son='';else{son=sil(son,ADET);on=sil(on,ADET);}}
  on=on.replace(/\(([^)]*)\)/g,(_,y)=>{notlar.push(y.trim());return ' ';}).replace(/(?<!\p{L})kond\.?.*$/iu,y=>{notlar.push(y.trim());return '';});
  son=son.replace(/[()[\]]/g,' ').replace(/\s+/g,' ').replace(/^[\s:;,–-]+|[\s:;,–-]+$/g,'');
  on=on.replace(/\s+/g,' ').replace(/^[\s:;,–-]+|[\s:;,–-]+$/g,'');
  if(on)notlar.push(son);else on=son;
  o.push([k[1],on,adet,f?f[1]:'',notlar.filter(Boolean).join(', ')]);
 }
 return o;
}
