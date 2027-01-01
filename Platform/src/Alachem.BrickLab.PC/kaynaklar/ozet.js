// Özet sayfası: satışlar, eldekiler, fiyat değişimi. Üstteki hesaplar arayüzsüzdür (test.mjs), alttaki sayfa araçları uygulama.js'ten alır.
export const DONEM={ay:'Bu ay',uc:'Son 3 ay',yil:'Bu yıl',hepsi:'Hepsi'};
const AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const kr=v=>Math.round(v*100)/100,anahtar=u=>[u.tur,u.kod,u.renk||0].join();
export function donemBasi(d,simdi=Date.now()){const t=new Date(simdi),y=t.getFullYear(),a=t.getMonth();return d==='ay'?+new Date(y,a,1):d==='uc'?+new Date(y,a-2,1):d==='yil'?+new Date(y,0,1):0;}
// Grafiğin dilimleri: ayda gün, üç ayda ve yılda ay, hepsinde yıl. [ad, kısa ad, başlangıç, bitiş]
function dilimler(d,simdi,ilk){
 const t=new Date(simdi),y=t.getFullYear(),a=t.getMonth();
 if(d==='ay')return Array.from({length:new Date(y,a+1,0).getDate()},(_,i)=>[(i+1)+' '+AY[a],String(i+1),+new Date(y,a,i+1),+new Date(y,a,i+2)]);
 if(d==='hepsi'){const b=new Date(ilk||simdi).getFullYear();return Array.from({length:y-b+1},(_,i)=>[String(b+i),String(b+i),+new Date(b+i,0,1),+new Date(b+i+1,0,1)]);}
 const [bas,n]=d==='uc'?[a-2,3]:[0,12];
 return Array.from({length:n},(_,i)=>{const b=new Date(y,bas+i,1),ad=AY[b.getMonth()];return [ad+' '+b.getFullYear(),ad,+b,+new Date(y,bas+i+1,1)];});
}
// urunler: satılmış ve satılmamış bütün satırlar. Kâr yalnız alışı yazılı satıştan hesaplanır, alışı olmayan ayrıca sayılır.
export function satisOzeti(urunler,donem,simdi=Date.now()){
 const hepsi=urunler.filter(u=>u.satildi!=null),bas=donemBasi(donem,simdi),l=hepsi.filter(u=>donem==='hepsi'||u.satildiT>=bas);
 const o={adet:0,ciro:0,maliyet:0,kar:0,karli:false,alissiz:0,tarihsiz:hepsi.filter(u=>!u.satildiT).reduce((a,u)=>a+u.adet,0),kazandiran:[],dilim:[]},g=new Map();
 for(const u of l){
  o.adet+=u.adet;o.ciro+=u.satildi*u.adet;if(u.alis==null){o.alissiz+=u.adet;continue;}
  const k=(u.satildi-u.alis)*u.adet;o.karli=true;o.maliyet+=u.alis*u.adet;o.kar+=k;
  const x=g.get(anahtar(u));if(x){x.kar+=k;x.adet+=u.adet;}else g.set(anahtar(u),{u,kar:k,adet:u.adet});
 }
 for(const k of ['ciro','maliyet','kar'])o[k]=kr(o[k]);
 o.kazandiran=[...g.values()].filter(x=>x.kar>0).map(x=>({...x,kar:kr(x.kar)})).sort((a,b)=>b.kar-a.kar).slice(0,5);
 const t=l.filter(u=>u.satildiT);
 o.dilim=dilimler(donem,simdi,t.reduce((a,u)=>Math.min(a,u.satildiT),simdi)).map(([ad,kisa,b,s])=>({ad,kisa,v:kr(t.reduce((a,u)=>a+(u.satildiT>=b&&u.satildiT<s?u.satildi*u.adet:0),0))}));
 return o;
}
// sonuc[i] → urunler[i]: sunucunun son iki kayıtlı günü. Tutar listedeki adet kadardır, aynı ürünün satırları toplanır.
export function degisimOzeti(urunler,sonuc){
 const g=new Map();let toplam=0;
 urunler.forEach((u,i)=>{const s=sonuc[i];if(!s||!(s.once>0)||kr(s.simdi)===kr(s.once))return;const f=(s.simdi-s.once)*u.adet,k=anahtar(u)+u.durum;toplam+=f;
  const x=g.get(k);if(x){x.fark+=f;x.adet+=u.adet;}else g.set(k,{u,fark:f,adet:u.adet,once:s.once,simdi:s.simdi,yuzde:Math.round((s.simdi/s.once-1)*100),gun:s.gun,onceGun:s.onceGun});});
 const l=[...g.values()].map(x=>({...x,fark:kr(x.fark)}));
 return {toplam:kr(toplam),adet:l.length,artan:l.filter(x=>x.fark>0).sort((a,b)=>b.fark-a.fark),azalan:l.filter(x=>x.fark<0).sort((a,b)=>a.fark-b.fark)};
}
// Hedefin altına inen istek
export const firsatMi=(u,bl)=>u.hedef!=null&&bl!=null&&bl<=u.hedef;

// ---- Sayfa. a: {h,ikon,I,foto,secimler,lira,V,urunler(),toplam(),api}
let donem='ay',bolum='satis',bellek=null;
export const ozetUnut=()=>{bellek=null;};
function grafik({h,lira},o){
 const d=o.dilim,en=Math.max(...d.map(x=>x.v));if(d.length<2||!en)return null;
 const ilk=d.reduce((a,x,i)=>x.v===en?i:a,0),yazi=h('p.grafikyazi',{role:'status'}),kutu=h('div.cubuklar',{tabIndex:0,role:'slider','aria-label':'Ciro grafiği','aria-valuemin':0,'aria-valuemax':d.length-1});let sec=-1;
 const goster=i=>{if(i===sec)return;sec=i;[...kutu.children].forEach((e,j)=>e.classList.toggle('secili',j===i));yazi.replaceChildren(d[i].ad+' ',h('b',{},lira(d[i].v)));kutu.setAttribute('aria-valuenow',i);kutu.setAttribute('aria-valuetext',d[i].ad+' '+lira(d[i].v));};
 kutu.append(...d.map(x=>{const c=h('i');c.style.height=x.v?Math.max(3,x.v/en*100)+'%':'0';return h('span',{},c);}));
 const yer=e=>{const r=kutu.getBoundingClientRect();goster(Math.min(d.length-1,Math.max(0,Math.floor((e.clientX-r.left)/r.width*d.length))));};
 kutu.addEventListener('pointermove',yer);kutu.addEventListener('pointerdown',yer);
 kutu.addEventListener('keydown',e=>{const n={ArrowLeft:-1,ArrowRight:1}[e.key];if(n){e.preventDefault();goster(Math.min(d.length-1,Math.max(0,sec+n)));}});goster(ilk);
 const az=d.length>12?[0,Math.floor(d.length/2),d.length-1]:d.map((_,i)=>i);
 return h('div.grafik',{},yazi,kutu,h('div.eksen'+(d.length>12?'.az':''),{'aria-hidden':'true'},az.map(i=>h('small',{},d[i].kisa))),
  h('details',{},h('summary',{},'Tablo olarak gör'),h('table',{},h('tbody',{},d.filter(x=>x.v).map(x=>h('tr',{},h('th',{},x.ad),h('td',{},lira(x.v))))))));
}
export function sayfaOzet(a){
 const {h,foto,secimler,lira}=a,kutular=(c,l)=>h('dl.olcu'+c,{},l.map(([y,v])=>h('div',{},h('dt',{},y),h('dd',{},v)))),tane=v=>v<100?v.toLocaleString('tr-TR',{maximumFractionDigits:2})+' TL':lira(v),isaretli=v=>(v>0?'+':v<0?'−':'')+lira(Math.abs(v));
 const satir=(u,alt,v,c='')=>h('div.ozetsatir',{},foto(u),h('div',{},h('b',{},u.ad),h('small',{},alt)),h('b.deger'+c,{},v));
 const satis=h('section.satislar'),kazanan=h('section'),degisim=h('section',{},h('h2',{},'Fiyat değişimi'),h('p',{role:'status'},'Bakılıyor…'));
 const doldur=()=>{
  const o=satisOzeti(a.urunler(),donem),t=[o.alissiz&&o.alissiz+' üründe alış yazmıyor, kâra katılmadı.',o.tarihsiz&&(donem==='hepsi'?o.tarihsiz+' satışın tarihi yok, grafikte görünmez.':o.tarihsiz+' eski satışın tarihi yok, yalnız Hepsi\'nde sayılır.')].filter(Boolean);
  satis.replaceChildren(...[h('h2',{},'Satışlar'),secimler('Dönem',Object.entries(DONEM),donem,v=>{donem=v;doldur();},'bolum'),
   kutular('.satisolcu',[['Ciro',lira(o.ciro)],['Kâr',o.karli?isaretli(o.kar):'—'],['Alış maliyeti',o.karli?lira(o.maliyet):'—'],['Satılan',o.adet.toLocaleString('tr-TR')+' adet']]),
   o.adet?grafik(a,o):h('p',{},'Bu dönemde satış yok. Ürün penceresindeki Satıldı ile işaretlenen ürünler burada toplanır.'),...t.map(x=>h('small',{},x))].filter(Boolean));
  kazanan.hidden=!o.kazandiran.length;kazanan.replaceChildren(h('h2',{},'En çok kazandıranlar'),...o.kazandiran.map(x=>satir(x.u,x.u.kod+' · '+x.adet+' adet',isaretli(x.kar),'.arti')));
  // Seçim yeniden kurulunca odak kaybolmasın
  if(doldur.oldu)satis.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});doldur.oldu=true;
 };
 doldur();
 // Her listenin değeri ve en değerlisine göre çubuğu
 function paylar(){
  const l=a.listeler().filter(x=>x.deger>0).sort((x,y)=>y.deger-x.deger);if(l.length<2)return '';
  return h('div.paylar',{},h('h3',{},'Listelere göre değer'),h('ul',{},l.map(x=>{const c=h('i',{'aria-hidden':'true'});c.style.width=Math.max(1,x.deger/l[0].deger*100)+'%';return h('li',{},h('span',{translate:'no'},x.ad),h('b',{},lira(x.deger)),h('div.paycubuk',{},c));})));
 }
 const t=a.toplam(),elde=h('section',{},h('h2',{},'Elindekiler'),kutular('',[['Değer',lira(t.bl)],['Ürün',t.adet.toLocaleString('tr-TR')],['Alış',t.alis?lira(t.alis):'—'],['Satış',t.satis?lira(t.satis):'—']]),paylar());
 const yaz=(...ic)=>degisim.replaceChildren(h('h2',{},'Fiyat değişimi'),...ic);
 const degisimYaz=(l,s)=>{
  const o=degisimOzeti(l,s);if(!o.adet)return yaz(h('p',{},'Henüz değişen fiyat yok. Fiyatlar başka bir gün yenilenince artan ve azalanlar burada görünür.'));
  const bol=(y,d,c)=>{if(!d.length)return null;const k=h('div'),ac=n=>k.replaceChildren(h('h3',{},y+' ('+d.length+')'),...d.slice(0,n).map(x=>satir(x.u,x.u.kod+(x.adet>1?' · '+x.adet+' adet':'')+' · '+tane(x.once)+' → '+tane(x.simdi),[isaretli(x.fark),h('small',{},(x.yuzde>0?'+':x.yuzde<0?'−':'')+'%'+Math.abs(x.yuzde))],c)),...(d.length>n?[h('button',{onclick:()=>ac(50)},'Daha çok göster')]:[]));ac(3);return k;};
  yaz(h('p',{},'Son iki kontrol arasında listelerin ',h('b',{},lira(Math.abs(o.toplam))),o.toplam<0?' değer kaybetti.':' değer kazandı.'),...[bol('Artan',o.artan,'.arti'),bol('Azalan',o.azalan,'.eksi')].filter(Boolean));};
 const l=a.urunler().filter(u=>u.satildi==null&&!u.esiz&&u.renk!==9999);
 if(!l.length||a.api)yaz(h('p',{},a.api?'BrickLink anahtarıyla gelen fiyatlar 6 saatten uzun saklanamaz, bu yüzden karşılaştırılmaz.':'Listelerinde ürün yok.'));
 else{const iz=l.map(u=>anahtar(u)+u.durum).join(';');
  if(bellek?.iz===iz&&Date.now()-bellek.t<60e3)degisimYaz(l,bellek.s);
  else a.V.degisim(l).then(s=>{bellek={iz,t:Date.now(),s};degisimYaz(l,s);},e=>yaz(h('p',{},e.message)));}
 // Telefonda üç bölümden biri görünür, sayfa uzamaz; geniş ekranda üçü yan yanadır
 const kok=h('div.ozetduzen',{'data-b':bolum},h('div.ozetsec',{},secimler('Bölüm',[['satis','Satışlar'],['elde','Elindekiler'],['degisim','Değişim']],bolum,v=>{bolum=kok.dataset.b=v;},'bolum')),satis,h('div',{},elde,kazanan),degisim);return kok;
}
