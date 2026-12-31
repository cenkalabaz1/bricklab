// Girişteki tanıtım ve ilk açılıştaki adım adım gezinti. Çizimler kodla kurulur: dış resim, yazı tipi ve satır içi stil yoktur (CSP).
// Tuğlalar genel eş ölçülü bloklardır, marka görseli kullanılmaz. Örnek ürün ve fiyatlar süstür, ekran okuyucuya okunmaz.
const NS='http://www.w3.org/2000/svg',U=20,K30=Math.cos(Math.PI/6);
const s=(ad,oz,...ic)=>{const e=document.createElementNS(NS,ad);for(const [k,v] of Object.entries(oz||{}))e.setAttribute(k,v);e.append(...ic);return e;};
export const nokta=(x,y,z)=>[(x-y)*K30*U,(x+y)*U/2-z*U];
// Rengi n kadar (0-1) karartır
export const koyu=(c,n)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-n)).toString(16).padStart(2,'0')).join('');
const yuz=(c,...n)=>s('polygon',{points:n.map(p=>nokta(...p).map(v=>v.toFixed(1)).join(',')).join(' '),fill:c});
// [x, y, z, en, boy, yükseklik, renk]; arkadan öne verilir
function tugla([x,y,z,e,b,y2,c]){
 const t=z+y2,g=s('g',{class:'tugla'},yuz(koyu(c,.34),[x,y+b,z],[x+e,y+b,z],[x+e,y+b,t],[x,y+b,t]),yuz(koyu(c,.18),[x+e,y,z],[x+e,y+b,z],[x+e,y+b,t],[x+e,y,t]),yuz(c,[x,y,t],[x+e,y,t],[x+e,y+b,t],[x,y+b,t]));
 for(let i=0;i<e;i++)for(let j=0;j<b;j++){
  const [cx,cy]=nokta(x+i+.5,y+j+.5,t),rx=.3*U*1.2247,ry=.3*U*.7071,h=.2*U;
  g.append(s('path',{d:`M${(cx-rx).toFixed(1)} ${(cy-h).toFixed(1)}v${h}a${rx} ${ry} 0 0 0 ${2*rx} 0v${-h}z`,fill:koyu(c,.26)}),s('ellipse',{cx:cx.toFixed(1),cy:(cy-h).toFixed(1),rx,ry,fill:c,stroke:koyu(c,.14),'stroke-width':.6}));
 }
 return g;
}
const cizim=(kutu,l)=>s('svg',{viewBox:kutu,class:'cizim','aria-hidden':'true',focusable:'false'},...l.map(tugla));
const SARI='#ffcf1f',KIRMIZI='#e5484d',MAVI='#3b82f6',YESIL='#2fa56f',BEYAZ='#eef1f6',KUM='#e2b878';
// Küçük ev: zemin, iki kat duvar, çatı
const EV=[[0,0,0,7,7,.4,YESIL],[1,1,.4,5,2,1.2,BEYAZ],[1,3,.4,2,3,1.2,BEYAZ],[4,3,.4,2,3,1.2,MAVI],[1,1,1.6,2,5,1.2,SARI],[3,1,1.6,3,5,1.2,BEYAZ],[1,1,2.8,5,5,.4,KIRMIZI],[2,2,3.2,3,3,1.2,KIRMIZI],[3,3,4.4,1,1,1.2,SARI]];
export const ev=()=>cizim('-126 -98 252 246',EV);
const tek=()=>cizim('-42 -34 112 104',[[0,0,0,4,2,1.2,KIRMIZI]]);
const kule=()=>cizim('-84 -76 168 164',[[0,0,0,4,4,1.2,MAVI],[0,0,1.2,2,4,1.2,SARI],[2,0,1.2,2,4,1.2,KIRMIZI],[1,1,2.4,2,2,1.2,KUM]]);

export const ADIMLAR=[
 ['hos','Koleksiyonun tek yerde','Parça, figür ve setlerini listele, kaç tane olduğunu ve ne ettiğini gör.',['Telefonda ve bilgisayarda aynı liste','Kendi listelerin, yalnız senin hesabında','Değişiklikler kendiliğinden kaydedilir']],
 ['ekle','Eklemek birkaç saniye','Kodunu yaz, adıyla ara ya da fotoğrafını çek.',['Katalogda ada, koda ve kategoriye göre ara','Tara: kamerayı ürüne tut, bulunanı seç','Excel ya da BSX dosyanı içe aktar']],
 ['fiyat','Fiyatlar yanı başında','Her ürünün piyasa fiyatı, alışın ve satışın yan yana durur.',['BL: BrickLink fiyatı','Alış: sana kaça geldi','Satış: kaça satıyorsun']],
 ['yildiz','Yıldızlar ne demek?','Resmin sol üstünde çıkan küçük yıldızlar ürünü bir bakışta anlatır.',[]],
 ['kaynak','Fiyatlar nereden gelsin?','Birini seç. Sonra Ayarlar, Fiyat bölümünden değiştirebilirsin.',[]]];

export function kur({h,ikon,I}){
 const cip=(c,...ic)=>h('span.cip'+c,{},...ic),yildiz=c=>h('i.'+c,{},ikon(I.dort));
 const urun=(resim,ad,kod,yil,hane)=>h('div.tanurun',{},h('div.oresim',{},resim,h('span.oyil',{},yil.map(yildiz))),h('div.oyazi',{},h('b',{translate:'no'},ad),h('small',{translate:'no'},kod),hane&&h('div.ohane',{},hane.map(([y,v,c])=>h('span'+c,{},h('small',{},y),h('b',{},v))))));
 const HANE=[['Adet','4',''],['BL','254','.bl'],['Alış','100','.alis'],['Satış','280','.satis']];
 const sahne={
  hos:()=>[ev()],
  ekle:()=>[h('div.arakutu',{},ikon(I.ara),h('span',{},'3001')),h('div.vizor',{},tek()),cip('.cbul',ikon(I.tik),h('span',{translate:'no'},'Brick 2 x 4'))],
  fiyat:()=>[urun(tek(),'Brick 2 x 4','3001',[],HANE),h('div.toplamkutu',{},h('small',{},'toplam değer'),h('b',{},'1.016 TL'))],
  yildiz:()=>[urun(ev(),'Small House','Set',['mavi','sari','kirmizi'],null)],
  kaynak:()=>[kule(),cip('.kbir',h('span',{},'Sunucu')),cip('.kiki',h('span',{translate:'no'},'BrickLink'))]};
 const sahneKur=k=>h('div.sahneic',{'data-k':k,'aria-hidden':'true'},sahne[k]());
 // Giriş sayfasının tanıtımı: genişte sol yarı, telefonda formun üstünde ince bir bant
 const giris=marka=>h('aside.tanitim',{},marka,h('div.tyazi',{},h('h2',{},'Parça, figür ve setlerin tek yerde.'),h('p',{},'Say, fiyatını gör, eksiğini takip et.')),
  h('div.tsahne',{'aria-hidden':'true'},ev(),cip('.c1',yildiz('sari'),h('span',{},'İstek listende')),cip('.c2',h('small',{},'BL'),h('b',{},'254 TL')),cip('.c3',yildiz('yesil'),h('span',{},'Parçaları tam'))),
  h('ul.tozellik',{},[[I.etiket,'Güncel fiyat','Sıfır ve ikinci el'],[I.kamera,'Fotoğrafla tara','Bul, listene ekle'],[I.telefon,'Her cihazda','Telefon ve bilgisayar'],[I.kisi,'Sana özel','Listeni başkası görmez']].map(([i,b,a])=>h('li',{},ikon(i),h('span',{},h('b',{},b),h('small',{},a))))));
 // Adım adım gezinti. icerik: {adım: () => ek parçalar}; bitir(): son düğme, true dönerse kapanır; hazir(): son düğme basılabilir mi
 function gezinti(adimlar,{icerik={},bitir,hazir=()=>true,son='Başla'}){
  let n=0,yon=1;const govde=h('div.hmetin',{}),resim=h('div.hsahne',{}),sayi=h('small.hsayi',{role:'status'}),
   noktalar=h('div.hnokta',{'aria-hidden':'true'},adimlar.map(()=>h('i'))),geri=h('button.hgeri',{type:'button',onclick:()=>git(n-1)},'Geri'),
   ileri=h('button.ana',{type:'button',onclick:()=>n<adimlar.length-1?git(n+1):bitir()},'Devam');
  const tazele=()=>{const s=n===adimlar.length-1;ileri.textContent=s?son:'Devam';ileri.disabled=s&&!hazir();};
  function git(y,odak=true){
   if(y<0||y>=adimlar.length)return;yon=y<n?-1:1;n=y;const [k,b,a,m]=adimlar[n],baslik=h('h3',{tabIndex:-1},b);
   resim.replaceChildren(sahneKur(k));govde.replaceChildren(h('div.hic'+(yon<0?'.geriden':''),{},baslik,h('p',{},a),m.length>0&&h('ul.hmadde',{},m.map(x=>h('li',{},ikon(I.tik),h('span',{},x)))),...[icerik[k]?.()].flat().filter(Boolean)));
   govde.scrollTop=0;kok.dataset.k=k;geri.hidden=!n;sayi.textContent=(n+1)+' / '+adimlar.length;[...noktalar.children].forEach((e,i)=>e.classList.toggle('acik',i===n));tazele();if(odak)baslik.focus({preventScroll:true});
  }
  const kok=h('div.gezinti',{},resim,govde,h('div.hayak',{},noktalar,sayi,geri,ileri));
  let x0=null,y0=0;kok.addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY;},{passive:true});
  kok.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0],dx=t.clientX-x0;if(Math.abs(dx)>60&&Math.abs(t.clientY-y0)<50)git(n+(dx<0?1:-1));x0=null;},{passive:true});
  kok.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowRight')git(n+1);if(e.key==='ArrowLeft')git(n-1);});
  git(0,false);return {kok,tazele};
 }
 return {giris,gezinti};
}
