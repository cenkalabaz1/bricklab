// Paylaşım resmi: ürün kartı ya da kolaj, tuvale çizilir. Alış, kâr, BL fiyatı ve teklif buraya hiç gelmez; yalnız kartUrunu'nun seçtiği alanlar.
export const BOY={kare:['Kare',1080,1080],hikaye:['Hikâye',1080,1920]};
export const ZEMIN={sari:{ad:'Sarı',zemin:'#ffcf1f',yazi:'#191300',soluk:'#5c4a00',etiket:'#191300',etiketYazi:'#ffcf1f'},acik:{ad:'Açık',zemin:'#e9ecf1',yazi:'#101828',soluk:'#535c6e',etiket:'#101828',etiketYazi:'#ffffff'},koyu:{ad:'Koyu',zemin:'#0c111d',yazi:'#f5f5f6',soluk:'#a3a8b4',etiket:'#ffcf1f',etiketYazi:'#191300'}};
export const EN_COK=45,SAYFADA=9;
export const kartUrunu=(u,durum)=>({tur:u.tur,kod:u.kod,ad:u.ad,renk:u.renk||0,sifir:!u.durum,durum,fiyat:u.satis??null,esiz:!!u.esiz});
// 10 ürün 9+1 değil 5+5 olur: son resimde tek ürün kalmaz
export function sayfala(l,n=SAYFADA){const s=Math.ceil(l.length/n)||1,az=Math.floor(l.length/s),cok=l.length%s;let i=0;return Array.from({length:s},(_,k)=>l.slice(i,i+=az+(k<cok?1:0)));}
export const izgara=(n,boy)=>boy==='hikaye'?(n<=2?[1,2]:n<=4?[2,2]:n<=6?[2,3]:n<=8?[2,4]:[3,3]):n<=2?[2,1]:n<=4?[2,2]:n<=6?[3,2]:[3,3];
export const tutar=v=>v==null?'':v.toLocaleString('tr-TR',{maximumFractionDigits:2})+' TL';
export const dosyaAdi=(l,i,n)=>'BrickLab '+(l.length===1?l[0].kod:l.length+' ürün')+(n>1?' '+(i+1):'')+'.png';

// ---- Resim: kendi sunucumuzdan (/resim), yoksa bu bilgisayarda kayıtlı olan (/gorsel). Başka adresten gelen resim tuvali kilitler.
const bellek=new Map(),yukle=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});
function resim(u){
 const k=[u.tur,u.kod,u.renk,u.sifir].join();if(bellek.has(k))return bellek.get(k);
 const l=[!u.esiz&&u.tur==='S'&&u.sifir&&`/resim/O/${u.kod}/0`,!u.esiz&&u.renk<9999&&`/resim/${u.tur}/${u.kod}/${u.renk}`,`/gorsel/${u.tur}/${u.kod}/${u.renk}`].filter(Boolean);
 const is=(async()=>{for(const s of l){const i=await yukle(s);if(i)return i;}bellek.delete(k);return null;})();
 if(bellek.size>120)bellek.clear();bellek.set(k,is);return is;
}
// ---- Çizim
const yaziTipi=()=>getComputedStyle(document.documentElement).getPropertyValue('--ytb').trim()||'system-ui, sans-serif';
// Sığan satırlar; sığmayanın sonu … olur
export function satirla(olc,t,en,n){
 const kes=s=>{if(olc(s)<=en)return s;while(s&&olc(s+'…')>en)s=s.slice(0,-1);return s.trimEnd()+'…';},k=String(t).trim().split(/\s+/),l=[];let s='';
 while(k.length){const y=s?s+' '+k[0]:k[0];if(!s||olc(y)<=en){s=y;k.shift();if(olc(s)>en)break;}else if(l.length<n-1){l.push(s);s='';}else break;}
 l.push(kes(k.length?s+' '+k.join(' '):s));return l;
}
function kutu(c,x,y,g,b,r,renk){c.fillStyle=renk;c.beginPath();c.roundRect(x,y,g,b,r);c.fill();}
function yerlestir(c,i,x,y,g,b){
 if(!i){ // resim yok: sade figür çizgisi
  c.save();const s=Math.min(g,b)*.5/24;c.translate(x+g/2-12*s,y+b/2-12*s);c.scale(s,s);c.strokeStyle='#b4bac6';c.lineWidth=1;c.lineJoin=c.lineCap='round';
  c.stroke(new Path2D('M8.500 4.500h7v5h-7zM10.500 4.500V3h3v1.500M8 11h8l1.500 6.500h-11zM8.500 17.500V21h3v-3.500M12.500 17.500V21h3v-3.500'));c.restore();return;}
 const o=Math.min(g/i.naturalWidth,b/i.naturalHeight,2.6),w=i.naturalWidth*o,k=i.naturalHeight*o;c.imageSmoothingQuality='high';c.drawImage(i,x+(g-w)/2,y+(b-k)/2,w,k);
}
const KENAR=56;
// a: {boy,zemin,fiyat,durum,marka,not}
export async function cizim(urunler,a){
 const [,W,H]=BOY[a.boy],z=ZEMIN[a.zemin],hik=a.boy==='hikaye',resimler=await Promise.all(urunler.map(resim)),t=document.createElement('canvas');t.width=W;t.height=H;
 const c=t.getContext('2d'),aile=yaziTipi(),yaz=(k,p)=>{c.font=k+' '+p+'px '+aile;},olc=s=>c.measureText(s).width;c.fillStyle=z.zemin;c.fillRect(0,0,W,H);c.textBaseline='alphabetic';
 // Hikâyede üst ve alt, uygulamanın kendi düğmeleriyle örtülür: orası boş kalır
 let ust=hik?230:KENAR,alt=hik?H-300:H-KENAR;const G=W-2*KENAR;
 if(a.marka){yaz(600,26);c.fillStyle=z.soluk;c.textAlign='center';c.fillText('BrickLab · ALACHEM',W/2,alt-2);c.textAlign='left';alt-=54;}
 if(urunler.length>1)kolaj();else tek(urunler[0],resimler[0]);
 return t;
 function tek(u,r){
  let y=alt;const fiyat=a.fiyat?tutar(u.fiyat):'';
  if(a.not){yaz(400,36);const l=satirla(olc,a.not,G,2);c.fillStyle=z.yazi;l.toReversed().forEach(s=>{c.fillText(s,KENAR,y-8);y-=46;});y-=18;}
  // Solda durum ve kod, sağda fiyat etiketi
  let sag=W-KENAR;const B=116;
  if(fiyat){let p=70;do yaz(700,p);while(olc(fiyat)>G*.56&&(p-=4)>30);const g=olc(fiyat)+72;sag-=g;kutu(c,sag,y-B,g,B,30,z.etiket);c.fillStyle=z.etiketYazi;c.fillText(fiyat,sag+36,y-B/2+p*.355);sag-=28;}
  const en=sag-KENAR;
  if(a.durum){yaz(600,32);const s=satirla(olc,u.durum,en-48,1)[0],g=olc(s)+48;c.strokeStyle=z.yazi;c.lineWidth=3;c.beginPath();c.roundRect(KENAR+1.5,y-B+1.5,g-3,55,28);c.stroke();c.fillStyle=z.yazi;c.fillText(s,KENAR+24,y-B+40);}
  yaz(600,38);c.fillStyle=z.soluk;c.fillText(satirla(olc,u.kod,en,1)[0],KENAR,a.durum?y-8:y-B/2+13);y-=B+30;
  let p=58,l;do{yaz(700,p);l=satirla(olc,u.ad,G,2);}while(l.at(-1).endsWith('…')&&(p-=4)>=42);
  c.fillStyle=z.yazi;l.toReversed().forEach((s,i)=>c.fillText(s,KENAR,y-p*.22-i*p*1.16));y-=l.length*p*1.16+22;
  kutu(c,KENAR,ust,G,y-ust,44,'#fff');yerlestir(c,r,KENAR+36,ust+36,G-72,y-ust-72);
 }
 function kolaj(){
  if(a.not){let p=56,l;do{yaz(700,p);l=satirla(olc,a.not,G,2);}while(l.at(-1).endsWith('…')&&(p-=4)>=38);c.fillStyle=z.yazi;for(const s of l){c.fillText(s,KENAR,ust+p*.82);ust+=p*1.16;}ust+=20;}
  const n=urunler.length,[sut,sat]=izgara(n,a.boy),ara=20,g=(G-ara*(sut-1))/sut,b=(alt-ust-ara*(sat-1))/sat,buyuk=g>400,p=buyuk?32:25,ic=buyuk?22:16;
  // Yatık kutuda resim solda, yazı sağda; dik kutuda resim üstte. Fiyatı olmayan ürün varsa da yazılar aynı hizada kalır.
  const yatik=g/b>1.3,fiyatli=a.fiyat&&urunler.some(u=>u.fiyat!=null),F=buyuk?50:36,rg=yatik?g*.42:g-2*ic;
  urunler.forEach((u,i)=>{
   const s=Math.floor(i/sut),son=n-s*sut,kay=son<sut?(sut-son)*(g+ara)/2:0,x=KENAR+(i%sut)*(g+ara)+kay,y=ust+s*(b+ara),yx=yatik?x+ic+rg+14:x+ic,en=x+g-ic-yx;let k=y+b-ic;
   const satir=(t,adet,renk)=>{const l=satirla(olc,t,en,adet);c.fillStyle=renk;l.toReversed().forEach(m=>{c.fillText(m,yx,k-5);k-=p*1.2;});};
   kutu(c,x,y,g,b,buyuk?34:26,'#fff');
   if(fiyatli){if(u.fiyat!=null){let f=F;do yaz(700,f);while(olc(tutar(u.fiyat))>en&&(f-=2)>18);c.fillStyle='#101828';c.fillText(tutar(u.fiyat),yx,k-4);}k-=F+8;}
   yaz(500,p-4);if(yatik&&a.durum)satir(u.durum,1,'#596275');satir(a.durum&&!yatik?u.kod+' · '+u.durum:u.kod,1,'#596275');
   yaz(600,p);satir(u.ad,yatik?3:b>330?2:1,'#101828');
   if(yatik)yerlestir(c,resimler[i],x+ic,y+ic,rg,b-2*ic);else yerlestir(c,resimler[i],x+ic,y+ic,rg,k-y-ic-6);
  });
 }
}
const dosyaYap=async(u,a,ad)=>{const t=await cizim(u,a),b=await new Promise(ok=>t.toBlob(ok,'image/png'));t.width=0;if(!b)throw new Error('Resim yapılamadı. Yeniden dene.');return new File([b],ad,{type:'image/png'});};

// ---- Pencereler. a: {h,ikon,I,foto,tabaka,secimler,simge,araKutu,hata,dene,oku,yaz,IOS}
let adresler=[];
const secenekler=()=>{let s={};try{s=JSON.parse(localStorage.getItem('paylas'))||{};}catch{}return {boy:Object.hasOwn(BOY,s.boy)?s.boy:'kare',zemin:Object.hasOwn(ZEMIN,s.zemin)?s.zemin:'sari',fiyat:s.fiyat!==false,durum:s.durum!==false,marka:s.marka!==false};};
export function paylasAc(a,urunler){
 const {h,ikon,I,tabaka,secimler,simge,dene,oku}=a,tek=urunler.length===1,l=urunler.map(u=>({...u})),o={...secenekler(),not:''};
 for(const x of adresler)URL.revokeObjectURL(x);adresler=[];
 tabaka('Paylaş',()=>{
  let dosyalar=[],sira=0,no=0,bekle,sonuc=Promise.resolve();
  const img=h('img',{alt:'Paylaşım resmi'}),say=h('small',{role:'status'}),onizle=h('div.onizle',{},img),don=n=>{sira=(sira+n+dosyalar.length)%dosyalar.length;goster();};
  const cok=l.length>SAYFADA&&h('div.sayfalar',{},simge(I.geri,'Önceki resim',()=>don(-1)),say,simge(I.sag,'Sonraki resim',()=>don(1)));
  const goster=()=>{img.src=adresler[sira];say.textContent=(sira+1)+' / '+dosyalar.length;};
  const yap=()=>{const ben=++no;onizle.classList.add('suruyor');paylasD.disabled=kaydetD.disabled=true;
   return sonuc=(async()=>{const b=sayfala(l),d=[];for(let i=0;i<b.length;i++){d.push(await dosyaYap(b[i],o,dosyaAdi(b[i],i,b.length)));if(ben!==no)return;}
    const eski=adresler;dosyalar=d;adresler=d.map(x=>URL.createObjectURL(x));sira=Math.min(sira,d.length-1);goster();for(const x of eski)URL.revokeObjectURL(x);
    onizle.classList.remove('suruyor');paylasD.disabled=kaydetD.disabled=false;})().catch(e=>{if(ben===no)a.hata(e.message);});};
  const degis=()=>{const {not:_,...s}=o;try{localStorage.setItem('paylas',JSON.stringify(s));}catch{}yap();},yazildi=()=>{clearTimeout(bekle);bekle=setTimeout(yap,250);};
  const paylasD=h('button.ana',{onclick:dene(async()=>{try{await navigator.share({files:dosyalar});}catch(e){if(e.name!=='AbortError')throw new Error('Paylaşılamadı. Resmi kaydedip oradan paylaş.');}})},ikon(I.ver),'Paylaş');
  // iPhone indirmeyi Fotoğraflar'a koymaz: resim büyük açılır, basılı tutup kaydedilir
  const kaydetD=h('button',{onclick:dene(async()=>{
   if(a.IOS)return tabaka('Resmi kaydet',()=>[h('p',{},'Resme basılı tut, "Fotoğraflar\'a Kaydet"i seç.'),h('div.basilitut',{},adresler.map((x,i)=>h('img',{src:x,alt:'Paylaşım resmi '+(i+1)})))]);
   for(let i=0;i<dosyalar.length;i++){if(i)await new Promise(r=>setTimeout(r,350));h('a',{href:adresler[i],download:dosyalar[i].name}).click();}})},ikon(I.getir),l.length>SAYFADA?'Resimleri kaydet':'Resmi kaydet');
  let dosyaOlur=false;try{dosyaOlur=!!navigator.canShare?.({files:[new File(['x'],'x.png',{type:'image/png'})]});}catch{}
  if(!dosyaOlur)kaydetD.classList.add('ana');
  const fiyatK=tek&&h('label',{},'Fiyat (TL)',h('input',{inputMode:'decimal',placeholder:'Yazmazsan görünmez',value:a.yaz(l[0].fiyat),maxLength:14,oninput:e=>{try{l[0].fiyat=oku(e.target.value);e.target.removeAttribute('aria-invalid');yazildi();}catch{e.target.setAttribute('aria-invalid','true');}}}));
  if(fiyatK)fiyatK.hidden=!o.fiyat;
  const goz=h('div.secimler',{role:'group','aria-label':'Resimde görünsün'},[['fiyat','Fiyat'],['durum','Durum'],['marka','ALACHEM adı']].map(([k,y])=>h('button',{type:'button','aria-pressed':String(o[k]),onclick:e=>{o[k]=!o[k];e.currentTarget.setAttribute('aria-pressed',String(o[k]));if(k==='fiyat'&&fiyatK)fiyatK.hidden=!o.fiyat;degis();}},y)));
  yap();
  return [h('div.paylas',{},h('div.onizleme',{},onizle,cok),h('div.form',{},
   secimler('Boy',Object.entries(BOY).map(([k,x])=>[k,x[0]]),o.boy,v=>{o.boy=v;degis();},'bolum'),secimler('Zemin',Object.entries(ZEMIN).map(([k,x])=>[k,x.ad]),o.zemin,v=>{o.zemin=v;degis();},'bolum'),goz,fiyatK,
   h('label',{},tek?'Not':'Başlık',h('input',{maxLength:90,placeholder:tek?'Aksesuarları tam…':'Satılık figürler…',oninput:e=>{o.not=e.target.value.trim();yazildi();}})))),
   h('div.palt',{},kaydetD,dosyaOlur&&paylasD)];
 });
}
// Listeden seçim. hepsi: [{u: kart ürünü, foto: listedeki ürün}]
export function secAc(a,hepsi){
 const {h,tabaka,foto,araKutu,dene}=a,secilen=new Set();let q='';
 if(!hepsi.length)throw new Error('Listede satışta ürün yok');
 const sade=t=>t.toLocaleLowerCase('tr').replaceAll('ı','i');
 tabaka('Hangi ürünler?',kapat=>{
  const kutu=h('div.secliste'),git=h('button.ana',{onclick:dene(()=>{const l=hepsi.filter(x=>secilen.has(x)).map(x=>x.u);kapat();paylasAc(a,l);})}),temiz=h('button',{onclick:()=>{secilen.clear();ciz();}},'Temizle');
  const yaz=()=>{git.disabled=!secilen.size;temiz.disabled=!secilen.size;git.textContent=secilen.size?secilen.size+' ürünle resim yap':'Ürün seç';};
  const ciz=()=>{const l=hepsi.filter(x=>sade(x.u.ad+' '+x.u.kod).includes(sade(q.trim())));
   kutu.replaceChildren(...l.slice(0,100).map(x=>h('label.secsatir',{},h('input',{type:'checkbox',checked:secilen.has(x),onchange:e=>{if(e.target.checked&&secilen.size>=EN_COK){e.target.checked=false;a.hata('Bir seferde en çok '+EN_COK+' ürün seçilir.');}else e.target.checked?secilen.add(x):secilen.delete(x);yaz();}}),foto(x.foto),h('span',{},h('b',{},x.u.ad),h('small',{},[x.u.kod,x.u.durum,tutar(x.u.fiyat)].filter(Boolean).join(' · '))))),
    ...(l.length>100?[h('small',{},(l.length-100)+' ürün daha var, aramayla bul.')]:!l.length?[h('p',{},'Uyan ürün yok.')]:[]));yaz();};
  ciz();return [hepsi.length>8&&araKutu('Ürün ara','',v=>{q=v;ciz();}),kutu,h('div.palt',{},temiz,git)];
 });
}
