import * as V from './veri.js';
import {SURUMLER} from './surumler.js';
import * as D from './dosya.js';
import * as M from './motor.js';
import * as H from './hesap.js';
import * as E from './esit.js';
import {METINLER,YASAL_SURUM} from './yasal.js';
import * as P from './paylas.js';
import * as O from './ozet.js';
import * as GB from './gorus.js';
import * as HK from './hakkinda.js';
import * as K from './kurulum.js';
import {kur as icerikKur} from './icerik.js';
import {DIL,dilYukle,dilSec} from './dil.js';
await dilYukle();
import {gunYazi,kur as ayarKur} from './ayarlar.js';
import {ADIMLAR,kur as tanitimKur} from './tanitim.js';
import {guncelleHapi,guncelleSeridi} from './pcguncelle.js';
const $=id=>document.getElementById(id);
// iPad kendini Mac olarak tanıtır
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
// Öğeler yalnızca metin olarak kurulur; dışarıdan gelen ad ve kod asla HTML sayılmaz.
function h(ad,oz={},...ic){
 const [t,...s]=ad.split('.'),e=document.createElement(t);if(s.length)e.className=s.join(' ');
 for(const [k,v] of Object.entries(oz)){
 if(k.startsWith('on'))e.addEventListener(k.slice(2),v);
 else if(k in e)e[k]=v;
 else if(v!=null&&v!==false)e.setAttribute(k,v);
 }
 e.append(...ic.flat().filter(x=>x!=null&&x!==false));return e;
}
// Renkli simgeler (Alachemin'deki gorsel/*.svg dili): menü, menü satırı, sayfa başlığı ve boş ekran. $ad geçişli dolgu rengidir.
const GECIS={mavi:'7fb0ff 4656e0',mercan:'ff9a6c ee3f7a',yesil:'7ff0bd 22a877',gri:'c2cbe0 6b7899',sari:'ffcf6b f28a2e',krem:'ffe5b8 f0bd7c',mor:'8b6bff 4c39d6',cam:'7ee0ff 3a63f0'};
const RENKLI={
 ev:'<path d="M32 5 60 29a3 3 0 0 1-2 5.300H6A3 3 0 0 1 4 29Z" fill="$mercan"/><path d="M11 32h42v22a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5Z" fill="$krem"/><path d="M26 59V44a6 6 0 0 1 12 0v15Z" fill="#b23a5e"/><rect x="16" y="37" width="8" height="8" rx="2" fill="#fff"/><rect x="40" y="37" width="8" height="8" rx="2" fill="#fff"/>',
 liste:'<rect x="6" y="8" width="14" height="48" rx="4" fill="$mavi"/><rect x="22" y="14" width="13" height="42" rx="4" fill="$mercan"/><rect x="37" y="9" width="14" height="47" rx="4" fill="$yesil" transform="rotate(-11 44 56)"/><rect x="9" y="14" width="8" height="3" rx="1.5" fill="#fff"/><rect x="25" y="20" width="7" height="3" rx="1.5" fill="#fff"/><rect x="3" y="56" width="58" height="4" rx="2" fill="#8d97ab"/>',
 kamera:'<path d="M19 18l5-9h16l5 9Z" fill="$gri"/><rect x="4" y="16" width="56" height="42" rx="11" fill="$mavi"/><circle cx="32" cy="37" r="15" fill="#232838"/><circle cx="32" cy="37" r="9" fill="$cam"/><circle cx="29" cy="34" r="3" fill="#fff"/><circle cx="49" cy="26" r="3.5" fill="#ffd166"/>',
 ara:'<rect x="36" y="42" width="28" height="11" rx="5" fill="$sari" transform="rotate(45 42 44)"/><circle cx="27" cy="27" r="23" fill="$gri"/><circle cx="27" cy="27" r="16" fill="$cam"/><path d="M17 25a11 11 0 0 1 9-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 ayar:'<rect x="27" y="2" width="10" height="60" rx="4" fill="$gri" transform="rotate(0 32 32)"/><rect x="27" y="2" width="10" height="60" rx="4" fill="$gri" transform="rotate(45 32 32)"/><rect x="27" y="2" width="10" height="60" rx="4" fill="$gri" transform="rotate(90 32 32)"/><rect x="27" y="2" width="10" height="60" rx="4" fill="$gri" transform="rotate(135 32 32)"/><circle cx="32" cy="32" r="22" fill="$gri"/><circle cx="32" cy="32" r="11" fill="$sari"/><circle cx="32" cy="32" r="4.5" fill="#7a3c00"/>',
 gunes:'<path d="M32 4c17 0 29 11 29 25 0 10-7 14-14 14h-6c-6 0-5 6-3 9s0 8-6 8C16 60 3 48 3 32S16 4 32 4Z" fill="$krem"/><circle cx="19" cy="22" r="5.5" fill="#ee3f7a"/><circle cx="34" cy="15" r="5.5" fill="#ffb02e"/><circle cx="48" cy="24" r="5.5" fill="#22a877"/><circle cx="14" cy="37" r="5.5" fill="#4a55e0"/><circle cx="24" cy="48" r="4.5" fill="#8b4dff"/>',
 durum:'<circle cx="32" cy="32" r="28" fill="$mercan"/><path d="M19 24h26m-8-7 8 7-8 7M45 41H19m8-7-8 7 8 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 sunucu:'<rect x="5" y="5" width="54" height="16" rx="5" fill="#4a5a80"/><circle cx="14" cy="13" r="3" fill="#6ff0b0"/><circle cx="23" cy="13" r="3" fill="#ffd166"/><rect x="34" y="11.5" width="19" height="3" rx="1.5" fill="#ffffff55"/><rect x="5" y="24" width="54" height="16" rx="5" fill="#4a5a80"/><circle cx="14" cy="32" r="3" fill="#6ff0b0"/><circle cx="23" cy="32" r="3" fill="#ffd166"/><rect x="34" y="30.5" width="19" height="3" rx="1.5" fill="#ffffff55"/><rect x="5" y="43" width="54" height="16" rx="5" fill="#4a5a80"/><circle cx="14" cy="51" r="3" fill="#6ff0b0"/><circle cx="23" cy="51" r="3" fill="#ffd166"/><rect x="34" y="49.5" width="19" height="3" rx="1.5" fill="#ffffff55"/>',
 gorus:'<path d="M8 8h40a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8H30L14 60V48H8a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6Z" fill="$mercan"/><path d="M17 22h26M17 33h16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 yildiz:'<path d="M32 3l8.500 18 19.500 2.500-14.500 13.500 4 19.500L32 47l-17.500 9.500 4-19.500L4 23.500 23.500 21Z" fill="$sari"/>',
 suz:'<path d="M6 8h52L39 33v22l-14-8V33Z" fill="$cam"/><path d="M15 15h34" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 etiket:'<path d="M6 10a4 4 0 0 1 4-4h21a6 6 0 0 1 4 2l22 22a5 5 0 0 1 0 7L37 57a5 5 0 0 1-7 0L8 35a6 6 0 0 1-2-4Z" fill="$sari"/><circle cx="20" cy="20" r="6" fill="#fff"/><path d="M30 39l11-11M37 46l8-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 kareler:'<rect x="9" y="5" width="46" height="54" rx="7" fill="$mor"/><rect x="14" y="49" width="41" height="7" rx="2" fill="#dfe6f5"/><rect x="23" y="13" width="26" height="20" rx="4" fill="#fff"/><path d="M29 20h14M29 26h9" fill="none" stroke="#5a45d8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 45h8v17l-4-4-4 4Z" fill="#ff6b7f"/>',
 getir:'<rect x="6" y="26" width="52" height="33" rx="6" fill="$sari"/><rect x="3" y="17" width="58" height="13" rx="4" fill="#f2b56a"/><rect x="25" y="17" width="14" height="16" rx="2" fill="#fff"/><path d="M32 3l11 12h-7v9h-8v-9h-7Z" fill="$mavi"/><rect x="13" y="47" width="16" height="4" rx="2" fill="#ffffff90"/>',
 ver:'<rect x="9" y="4" width="40" height="54" rx="7" fill="$mavi"/><path d="M19 18h20M19 28h20M19 38h10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="45" cy="46" r="15" fill="$yesil"/><path d="M45 53V40m-6 6 6-6 6 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 kisi:'<circle cx="32" cy="32" r="28" fill="$mavi"/><circle cx="32" cy="25" r="10.5" fill="$krem"/><path d="M12 51.500C14 41 23 38 32 38s18 3 20 13.500A28 28 0 0 1 12 51.500Z" fill="#fff"/><path d="M21.500 24a10.500 10.500 0 0 1 21 0c-5 0-7-2-9-5-2 4-6 5-12 5Z" fill="#5a3420"/>',
 kilit:'<path d="M32 3 56 12v17c0 16-12 27-24 32C20 56 8 45 8 29V12Z" fill="$yesil"/><path d="M32 3v58C20 56 8 45 8 29V12Z" fill="#ffffff26"/><rect x="22" y="28" width="20" height="17" rx="4" fill="#fff"/><path d="M26 28v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 kalem:'<path d="M42 6a6 6 0 0 1 8.500 0l7.500 7.500a6 6 0 0 1 0 8.500L27 53 7 58l5-20Z" fill="$sari"/><path d="M12 38 27 53 7 58Z" fill="#ffe5c4"/><path d="M7 58l2-8 6 6Z" fill="#4a5266"/><path d="M36 16l13 13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 info:'<rect x="5" y="5" width="54" height="54" rx="16" fill="$mavi"/><circle cx="32" cy="19" r="4.5" fill="#fff"/><rect x="27.5" y="27" width="9" height="22" rx="4" fill="#fff"/>',
 arti:'<circle cx="32" cy="32" r="28" fill="$yesil"/><path d="M32 19v26M19 32h26" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
 cop:'<path d="M13 20h38l-3 35a6 6 0 0 1-6 5H22a6 6 0 0 1-6-5Z" fill="$mercan"/><rect x="7" y="11" width="50" height="9" rx="4" fill="#c2cbe0"/><rect x="24" y="4" width="16" height="9" rx="3" fill="#8d97ab"/><path d="M25 30v20M39 30v20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 yenile:'<circle cx="32" cy="32" r="28" fill="$cam"/><path d="M46 32a14 14 0 1 1-4.500-10.300M46 14v9h-9" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
 grafik:'<rect x="6" y="34" width="14" height="24" rx="4" fill="$mavi"/><rect x="25" y="20" width="14" height="38" rx="4" fill="$mercan"/><rect x="44" y="6" width="14" height="52" rx="4" fill="$yesil"/>',
 paylas:'<circle cx="32" cy="32" r="28" fill="$mor"/><path d="M32 40V18m-9 8 9-9 9 9M20 36v10h24V36" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 kopya:'<rect x="6" y="6" width="38" height="44" rx="8" fill="$gri"/><rect x="20" y="16" width="38" height="44" rx="8" fill="$mavi"/><path d="M30 30h18M30 40h12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 tasi:'<circle cx="32" cy="32" r="28" fill="$sari"/><path d="M18 32h28m-11-11 11 11-11 11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
};
let gecisNo=0;
function ikon(d,renkli){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('aria-hidden','true');
 const ad=renkli&&Object.keys(RENKLI).find(k=>I[k]===d);
 if(ad){const n='g'+(++gecisNo),sekil=RENKLI[ad],renk=[...new Set(sekil.match(/\$[a-z]+/g))].map(x=>x.slice(1));
  s.setAttribute('viewBox','0 0 64 64');s.setAttribute('class','r');
  s.innerHTML=renk.map(r=>{const [a,b]=GECIS[r].split(' ');return `<linearGradient id="${n}${r}" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#${a}"/><stop offset="1" stop-color="#${b}"/></linearGradient>`;}).join('')+sekil.replace(/\$([a-z]+)/g,`url(#${n}$1)`);
  return s;}
 const p=document.createElementNS(ns,'path');s.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',d);s.append(p);return s;
}
const I={sunucu:'M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01',gorus:'M4 5h16v11H9l-5 4z',durum:'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',asagi:'M6 9l6 6 6-6',sag:'M9 6l6 6-6 6',nokta:'M5 12h.01M12 12h.01m7 0h.01',tasi:'M5 12h14m-6-6 6 6-6 6',tik:'m5 12 4 4L19 6',gunes:'M12 2v2m0 16v2M2 12h2m16 0h2M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',kilit:'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',kisi:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 3.6-7 8-7s8 3 8 7',info:'M12 11v6m0-10h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',geri:'M19 12H5m6 6-6-6 6-6',ev:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',liste:'M5 3h14v18H5zM8 7h8m-8 4h8m-8 4h5',kamera:'M4 8h4l1.5-3h5L16 8h4v11H4zM12 10a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4',ara:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 5 5',ayar:'M4 7h16M4 17h16M8 4v6m8 4v6',arti:'M12 5v14M5 12h14',eksi:'M5 12h14',kapat:'m6 6 12 12M6 18 18 6',
 grafik:'M3 3v18h18M7 16l4-6 4 3 5-8',dort:'M12 1c.35 7.300 3.700 10.650 11 11-7.300.35-10.650 3.700-11 11-.35-7.300-3.700-10.650-11-11 7.300-.35 10.650-3.700 11-11z',yildiz:'M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z',paylas:'M12 15V4M8 7.500L12 4l4 3.500M7 11H5v9h14v-9h-2',
 suz:'M4 6h16M7 12h10M10 18h4',ver:'M12 15V3m-5 5 5-5 5 5M4 17v4h16v-4',etiket:'M4 4h8l8 8-8 8-8-8zM8 8h.01',yenile:'M20 11a8 8 0 1 0-2 6M20 5v6h-6',satirlar:'M4 6h16M4 12h16M4 18h16',telefon:'M7 3h10v18H7zM11 18h2',ekran:'M3 4h18v12H3zM8 21h8m-4-5v5',cevir:'M4 8h3l1.5-3h7L17 8h3v11H4zM9 12.5a3.2 3.2 0 0 1 5.6-1M15 14.500a3.2 3.2 0 0 1-5.600 1M14.800 9.500v2.200h-2.200M9.200 17.500v-2.200h2.200',kareler:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',getir:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',foto:'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5',kalem:'M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4',kopya:'M9 9h11v11H9zM15 9V4H4v11h5',cop:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'};
const para=v=>v==null?'—':v.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL';
const oku=t=>{
 t=String(t).trim().replace(/\s|TL/gi,'');if(!t)return null;
 if(/^[1-9]\d{0,2}(\.\d{3})+$/.test(t))t=t.replaceAll('.',''); // 1.250 binliktir, uygulama da böyle gösterir
 if(t.includes(','))t=t.replaceAll('.','').replace(',','.');
 if(!/^\d{1,8}(\.\d{1,2})?$/.test(t))throw new Error('Geçerli fiyat gir. Örnek 250,50');
 return +t;
};
const tam=v=>para(v).replace(',00 TL',' TL');
const yaz=v=>v==null?'':String(Math.round(v*100)/100).replace('.',',');
let sayac;
// Pencere açıkken dışındaki her şey dokunulmaz olur; bildirim bu yüzden en üstteki pencerenin içine taşınır, kapanınca geri döner
const bildirim=$('bilgi'),bildirimTasi=y=>{if(bildirim.parentNode===y)return;const a=bildirim.matches(':popover-open');y.append(bildirim);if(a)bildirim.showPopover();};
const usttekiPencere=()=>[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
// Bildirim yalnızca hatada çıkar (kullanıcının isteği). Yapılan işin geri alması "…" menüsünde durur.
// Liste o işten sonra başka bir şeyle değiştiyse geri alma kalkar: eski hâli yüklemek yeni yazılanı silerdi.
let sonIs=null;
const imza=()=>JSON.stringify(veri.listeler.map(l=>[l.id,l.urunler.map(u=>[u.id,u.durum,u.adet,u.alis,u.satis,u.kom,u.not,u.gelen,u.benim,u.hedef,u.satildi,u.satildiT,u.renk,u.yer,u.eksik])]));
function yapildi(m,geri){sonIs=geri?{m,geri,imza:imza()}:null;}
const geriSecenek=kapat=>sonIs&&sonIs.imza===imza()&&secenek(kapat,I.geri,'Geri al',sonIs.m,async()=>{const g=sonIs.geri;sonIs=null;await g();});
function hata(m){
 const b=bildirim;if(b.matches(':popover-open'))b.hidePopover();bildirimTasi(usttekiPencere());
 b.classList.remove('geri');b.replaceChildren(h('span',{},m));
 b.showPopover();clearTimeout(sayac);sayac=setTimeout(()=>b.hidePopover(),5000);
}
// Silinen ürün için: yazı ve "Geri al"
function geriBildir(m,geri){
 hata(m);const b=bildirim;b.classList.add('geri');b.append(h('button',{onclick:dene(async()=>{b.hidePopover();await geri();})},ikon(I.geri),'Geri al'));clearTimeout(sayac);sayac=setTimeout(()=>b.hidePopover(),5000);
}
const dene=is=>async e=>{
 const b=e?.currentTarget;if(b&&'disabled' in b)b.disabled=true;
 try{await is(e);}catch(x){hata(x.message||'İşlem tamamlanamadı');}finally{if(b)b.disabled=false;}
};
// Resim sırası: sunucuda saklanan (yoksa sunucu BrickLink'ten alır), BrickLink, taramadan gelen
// kutulu: sıfır sette önce kapalı kutunun resmi, yoksa setin kendisi
function foto(u,renk=u.renk||0,kutulu=false){
 const l=[kutulu&&!u.esiz&&V.blKutu(u.kod),...(!u.esiz&&renk<9999?[`/resim/${u.tur}/${encodeURIComponent(u.kod)}/${renk}`,V.blResim(u.tur,u.kod,renk)]:[]),u.gorsel].filter(Boolean),e=h('img.foto',{alt:'',referrerPolicy:'no-referrer',loading:'lazy'});let n=0;
 e.addEventListener('error',()=>{if(++n<l.length)e.src=l[n];else e.replaceWith(h('span.foto.resimsiz',{},ikon(I.foto)));});
 e.src=l[0];return e;
}
// genis: yanda ayrıntı paneli; pc: tablo gibi liste
// panelli: katalogda ayrıntı yanda durur; enli: ürün paneli açıkken Renk sütununa da yer var
const genis=matchMedia('(min-width:1200px)'),pc=matchMedia('(min-width:900px)'),panelli=matchMedia('(min-width:900px) and (min-height:501px)'),enli=matchMedia('(min-width:1400px)');for(const x of [genis,pc,panelli,enli])x.addEventListener('change',()=>{if(kayit)ciz();});

// ---- Pencereler
function pencere(baslik,icerik,dugmeler){return new Promise(ok=>{
 const d=h('dialog.soru',{'aria-label':baslik},h('div.pbas',{},h('h2',{},baslik)),icerik),odak=document.activeElement;
 const bitir=v=>{d.close();if(d.contains(bildirim))bildirimTasi(usttekiPencere());d.remove();if(odak?.isConnected)odak.focus({preventScroll:true});ok(v);};
 d.append(h('div.palt',{},dugmeler.map(([y,is,c])=>h('button'+(c?'.'+c:''),{type:'button',onclick:dene(async()=>{
 const r=is?await is():null;if(r!==undefined)bitir(r);})},y))));
 d.addEventListener('cancel',e=>{e.preventDefault();bitir(null);});
 d.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();d.querySelector('.palt .ana')?.click();}});
 document.body.append(d);d.showModal();bildirimTasi(d);
});}
// Ürün formu yazdıkça kaydeder; kapanırken ya da ekran yeniden çizilirken bekleyen yazı hemen yazılır
const formKapan=k=>{for(const f of k.querySelectorAll('form.detay'))f.kapan?.();};
// Telefonda alttan, PC'de ortada açılır. capa verilirse PC'de o düğmenin altında. Dışına dokununca kapanır, odak açan düğmeye döner.
function tabaka(ad,kur,capa){
 const d=h('dialog',{'aria-label':ad}),odak=document.activeElement;let bitti=false;
 const kapat=()=>{if(bitti)return;bitti=true;formKapan(d);if(d.open)d.close();if(d.contains(bildirim))bildirimTasi(usttekiPencere());d.remove();const o=odak?.isConnected&&odak!==document.body?odak:capa&&document.querySelector(capa);o?.focus({preventScroll:true});};
 d.append(h('div.pbas',{},h('h2',{},ad),h('button.simge',{'aria-label':'Kapat',onclick:kapat},ikon(I.kapat))),...[kur(kapat)].flat().filter(Boolean));
 d.addEventListener('close',kapat);d.addEventListener('cancel',e=>{if(e.target===d)setTimeout(kapat);});d.addEventListener('click',e=>{if(e.target===d)kapat();});
 document.body.append(d);const b=capa&&pc.matches&&document.querySelector(capa)?.getBoundingClientRect();
 if(b)d.className='acilir';
 d.showModal();bildirimTasi(d);if(!history.state?.ic)history.pushState({ic:1},'');
 if(b){const yer=(k,v)=>d.style.setProperty(k,Math.max(12,v)+'px');yer('--x',Math.min(b.left,innerWidth-356));yer('--y',12);yer('--y',Math.min(b.bottom+8,$('menu').getBoundingClientRect().top-d.offsetHeight-8));}
}
// Menü satırı: önce pencere kapanır, sonra iş yapılır
const secenek=(kapat,i,y,alt,is,c='')=>h('button.secenek'+c,{onclick:dene(async()=>{kapat();await is();})},ikon(i,1),h('span',{},y,alt&&h('small',{},alt)));
const ayrac=()=>h('div.ayrac');
const simge=(i,y,is,c='',oz={})=>h('button.simge'+c,{'aria-label':y,title:y,onclick:is,...oz},ikon(i));
// Yan yana seçenekler. o: [değer, yazı, simge?]
function secimler(ad,o,deger,is,c='secimler'){
 const k=h('div.'+c,{role:'group','aria-label':ad},o.map(([v,y,i])=>{const b=h('button',{type:'button','aria-pressed':String(v===deger),onclick:dene(async()=>{for(const x of k.children)x.setAttribute('aria-pressed',String(x===b));await is(v);})},i&&ikon(i),y);return b;}));return k;
}
const grup=(y,...ic)=>h('div.grup',{},h('h3',{},y),ic);
const araKutu=(y,deger,yazildi,dugme)=>h('div.ara',{role:'search'},ikon(I.ara),h('input',{type:'search',placeholder:y,'aria-label':y,value:deger,autocomplete:'off',oninput:e=>yazildi(e.target.value)}),dugme);
// Süzgeç düğmesi: açık süzgeç sayısı üstünde yazar
const suzDugme=is=>simge(I.suz,'Süzgeç',is,'.suzac');
function suzSay(n){const b=document.querySelector('#ust .suzac');if(!b)return;b.classList.toggle('acik',n>0);if(n)b.dataset.n=n;else delete b.dataset.n;b.setAttribute('aria-label','Süzgeç'+(n?', '+n+' açık':''));}
const suzulenler=l=>l.map(([y,kaldir])=>h('button',{title:'Süzgeci kaldır',onclick:kaldir},y,ikon(I.kapat)));
const onay=(b,m,evet,c='ana')=>pencere(b,h('p',{},m),[['Vazgeç',null],[evet,()=>true,c]]);
function sor(b,etiket,deger='',tur='text'){
 const i=h('input',{type:tur,value:deger,maxLength:tur==='password'?200:60,autocomplete:'off'});
 return pencere(b,h('label',{},etiket,i),[['Vazgeç',null],['Tamam',()=>{
 const t=tur==='password'?i.value:i.value.trim();if(!t)throw new Error('Boş bırakılamaz');return t;},'ana']]);
}
// ---- Profil
let kayit,veri,es=null,sayfa='ana',sonYazma=Promise.resolve(); // kayit: girilen hesap {id,ad,kullanici}; es: hesabın eşitlemesi (hesap.js)
const liste=()=>veri.listeler[veri.aktif];
// Teklif de bir listedir (teklif:true). Bütün listeleri birlikte toplayan, yenileyen ve dışa aktaran yerler listeler()'i kullanır, teklif karışmaz.
// İstek listesi de öyledir (istek:true, üründe hedef); hesapta bir tane olur, ilk açılışta kurulur.
const listeler=()=>veri.listeler.filter(l=>!l.teklif&&!l.istek),istekler=()=>veri.listeler.filter(l=>l.istek),teklifler=()=>veri.listeler.filter(l=>l.teklif).reverse();
const tamAd=l=>l.ad+(l.teklif?' (Teklif)':''),adYaz=l=>[h('span',{},l.ad),l.teklif&&h('i',{},'(Teklif)')];
// Tek pencere: uygulama ikinci kez açılınca ilki durur, yoksa eski veri yenisinin üstüne yazılırdı
let durdu=false;const kanal=new BroadcastChannel('bricklab');
const oburleriDurdur=()=>new Promise(ok=>{const s=setTimeout(ok,400);kanal.onmessage=e=>{if(e.data==='durdum'){clearTimeout(s);ok();}};kanal.postMessage('actim');}).then(()=>{kanal.onmessage=async e=>{
 if(e.data!=='actim'||durdu)return;duzen?.birak();await sonYazma;canli?.durdur();await es?.kapat();durdu=true;kanal.postMessage('durdum');kameraKapat();clearInterval(otoSayac);kontroller.clear();
 for(const d of document.querySelectorAll('dialog'))d.remove();
 document.body.replaceChildren(h('main.durdu',{},h('h1',{},'BrickLab başka pencerede açıldı'),h('p',{},'Listelerin karışmasın diye aynı anda tek pencerede çalışır.'),h('button.ana',{onclick:()=>location.reload()},'Burada kullan')));
};});
// Ekrandaki veriyi hesaba yazar: önce bu cihazdaki kopyaya, sonra yalnız değişen listeler sunucuya (hesap.js)
function yazVeri(){
 eldeB=null;queueMicrotask(sonucTazele);
 if(durdu||!es)return Promise.resolve();
 const is=es.yaz(veri);sonYazma=is.catch(()=>{});return is;
}
function gec(k,v){
 kayit={id:String(k.id),ad:k.name,kullanici:k.username,yonetici:!!k.admin};veri=v;if(veri.ayar.goster!=='bl')veri.ayar.goster='satis';listeSifirla();katalog=bosKatalog();G.unut();if(sayfa==='gecen')sayfa='ana';taramaNo++;sorulan.clear();kontroller.clear();surenIs=null;
 if(tarama.url)URL.revokeObjectURL(tarama.url);tarama=bosTarama();parcadan=false;ekler=[];sonRenk=null;kuyruk=[];
 ciz();eskiSatisBak().catch(()=>{}); // sunucu yanıt vermezse sonraki açılışta yeniden denenir
}
// ---- Eşitleme: sunucudan geleni ekrana işler, durumu üstte gösterir
const mesgul=()=>!!document.querySelector('dialog[open]')||!!duzen||yaziyor()||sayfa==='tara'&&!!tarama.url;
let cizSayac,canli=null,neden='',pcMi=null;
// Bilgisayar uygulamasında mı (Alachem.BrickLab.PC): yalnız gerekince sorulur. {durum, ileti, bagli, hedef, surum, sunucuSurum} ya da null
const pcDurum=async()=>{if(pcMi===false)return null;try{const r=await fetch('/pc/durum',{cache:'no-store',signal:AbortSignal.timeout(15000)}),j=r.ok?await r.json():null;pcMi=typeof j?.durum==='string';return pcMi?j:null;}catch{return null;}};
const ekranYenile=()=>{clearTimeout(cizSayac);cizSayac=setTimeout(()=>{if(!mesgul()&&sayfa!=='tara'&&!document.body.dataset.giris)ciz();},60);};
// Alanlar silinip yeniden yazılır, nesne aynı kalır: açık işler (fiyat çekme, geri alma) elindeki ürünü kaybetmez
const yerineYaz=(o,y)=>{for(const k of Object.keys(o))delete o[k];return Object.assign(o,y);};
function uygula(d){
 const a=liste(),bos=V.bosVeri();
 if(d.ayar)yerineYaz(veri.ayar,{...bos.ayar,...d.ayar,api:veri.ayar.api});
 else{
 const i=veri.listeler.findIndex(l=>l.id===(d.sil||d.id));
 if(d.sil){if(i>=0)veri.listeler.splice(i,1);if(!veri.listeler.length)veri.listeler.push(bos.listeler[0]);}
 else if(i<0)veri.listeler.push(d.belge);
 else{const l=veri.listeler[i],m=new Map(l.urunler.map(u=>[u.id,u]));yerineYaz(l,{...d.belge,urunler:d.belge.urunler.map(u=>m.has(u.id)?yerineYaz(m.get(u.id),u):u)});}
 let son=0;const s=new Map(veri.listeler.map(l=>[l,son=es.m.get(l.id)?.sira??son+.5]));veri.listeler.sort((x,y)=>s.get(x)-s.get(y));veri.aktif=Math.max(0,veri.listeler.indexOf(a));
 }
 ekranYenile();if(d.belge)ekDoldur();
}
// ---- Bağlantı ışığı (belgeler/SISTEM.md). Yeşil daire, sarı üçgen, kırmızı kare: renk tek başına değil.
// Uygulamadaki bütün durum yazıları (tarama, fiyat çekme, kaydetme, hata) yalnız buradaki pencerede durur; ekranda şerit çıkmaz.
const isikRenk=()=>es?.isik==='kirmizi'||es?.hatali||es?.eski?'kirmizi':isler().length?'sari':es?.isik||'sari';
const degisiklik=n=>n+' değişiklik';
const isikYazi=()=>{const n=es?.bekleyen||0,i=isler();if(es?.isik!=='kirmizi'&&es?.hatali)return 'Kaydedilemedi';if(es?.isik==='yesil'&&i.length)return i.map(isMetni).join('. ');return {yesil:'Bağlı, her şey kayıtlı',sari:es?.eski?'Uygulama eski, kaydedemiyor':es?.canli&&es.yavas?'Bağlantı yavaş':es?.canli&&n?degisiklik(n)+' kaydediliyor':'Bağlanıyor'+(n?', '+degisiklik(n)+' bekliyor':''),kirmizi:'Sunucuya ulaşılamıyor'+(n?', '+degisiklik(n)+' bekliyor':'')}[es?.isik||'sari']+(yeniVar()?'. Yeni sürüm hazır':'');};
const isikDugme=()=>h('button.isik',{id:'isik','data-d':isikRenk(),'aria-label':'Bağlantı: '+isikYazi(),title:isikYazi(),onclick:isikAc},h('i'));
function isikAc(){
 let fiyat='Bakılıyor…',pcd=null;const pcBak=async()=>{pcd=await pcDurum();yaz();},g=h('div.baglanti'),isKap=h('div.durumisler'),isleriYaz=()=>isKap.replaceChildren(...isSatirlari()),yaz=()=>{
  isleriYaz();
  const k=es.kim.sonKayit,n=es.bekleyen,d=es.isik;
  g.replaceChildren(h('dl',{},[['Sunucu',d==='kirmizi'?'Ulaşılamıyor':es.canli&&!es.kopuk?es.yavas?'Bağlı, bağlantı yavaş':'Bağlı':'Bağlanıyor'],['Fiyat kaynağı',fiyat],['Son kayıt',k?new Date(k).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'Bu cihazdan henüz yok'],['Bekleyen',n?degisiklik(n):'Yok']].flatMap(([a,b])=>[h('dt',{},a),h('dd',{},b)])),
  ...(d==='kirmizi'?[h('p',{},pcd&&!pcd.bagli&&pcd.ileti||neden||'Bu cihazda Tailscale ve internet açık mı, bak. İkisi de açıksa sunucu kapalı olabilir.'),h('p',{},'Listelerin bu cihazdaki hâli açık. Yazdıkların burada bekler, bağlantı gelince gider.')]:[]),
  ...(pcd?[h('button',{onclick:dene(async()=>{const r=await fetch('/pc/ayar',{method:'POST',headers:{'X-BrickLab':'1'}});if(!r.ok)throw new Error('Adres penceresi açılamadı');})},'Sunucu adresini değiştir')]:[]),
  ...(yeniVar()&&pcd?[h('p',{},'Sunucu yenilendi. Bu bilgisayarın yeni sürümü hazır olunca üst çubukta çıkar.')]:yeniVar()?[h('p',{},'Yeni sürüm hazır.'+(n?' Değişiklikler kaydedilince yenileyebilirsin.':'')),h('button',{disabled:n>0,onclick:()=>location.reload()},'Yenile')]:[]));};
 const kaynakBak=async()=>{const bl=V.kaynak(veri.ayar)==='bricklink';try{const d=bl?await V.blDurum():await V.durum();fiyat=bl?d.anahtarVar?'BrickLink, bağlı':'BrickLink, anahtar kayıtlı değil':d.kaynakAcik?'Sunucu, açık':'Sunucu, fiyat servisi kapalı';}catch{fiyat=(bl?'BrickLink':'Sunucu')+', bakılamadı';}yaz();};
 tabaka('Durum',()=>[isKap,g,h('button.ana',{onclick:dene(async()=>{fiyat='Bakılıyor…';yaz();canli?.simdi();await es.yenidenDene();await Promise.all([kaynakBak(),pcBak()]);})},'Yeniden dene')],'#isik');
 yaz();isikYaz.pencere=yalnizIs=>{if(!g.isConnected)isikYaz.pencere=null;else if(yalnizIs)isleriYaz();else yaz();};kaynakBak();pcBak();
}
function isikYaz(yalnizIs){const e=$('isik'),y=isikYazi();if(e){e.dataset.d=isikRenk();e.title=y;e.setAttribute('aria-label','Bağlantı: '+y);}isikYaz.pencere?.(yalnizIs);}
function esitYaz(){isikYaz();guncelBak();}
// Yeni sürüm: sunucu her fark ve akış iletisinde arayüzünün sürümünü söyler. Boştayken kendiliğinden yenilenir; aynı sürüm için bir kez,
// yenileme eski dosyayı getirirse dönüp durmasın. Değilse ışık penceresinde "Yenile" durur
let sonDokunus=Date.now(),guncelSayac;for(const o of ['pointerdown','keydown','wheel','touchmove'])addEventListener(o,()=>{sonDokunus=Date.now();},{passive:true,capture:true});
const yeniVar=()=>!!es?.arayuz&&es.arayuz!==E.ARAYUZ;
function guncelBak(){
 clearTimeout(guncelSayac);if(!yeniVar()||durdu||sessionStorage.getItem('yenilendi')===es.arayuz)return;
 if(!mesgul()&&sayfa!=='tara'&&!surenIs&&!es.bekleyen&&!es.kim.giden&&es.canli&&Date.now()-sonDokunus>10000){
  // Bilgisayar uygulamasında arayüz programın içindedir: yenilemek yetmez, kurulum gerekir (ışık penceresi söyler)
  if(pcMi===null){pcDurum().then(guncelBak);return;}if(pcMi)return;
  sessionStorage.setItem('yenilendi',es.arayuz);location.reload();return;}
 guncelSayac=setTimeout(guncelBak,3000);
}
// Pencereye dönünce akış yeniden açılır ve aradaki değişiklik gelir
function canliKur(ac){
 canli?.durdur();
 canli=new E.CanliAkis({ac,geldi:x=>es?.geldi(x),durum:(d,ileti)=>{
  if(!es)return;es.canli=d==='bagli'||d==='dolu';if(es.canli){es.kopuk=false;if(es.bekleyen||es.kim.giden)es.gonder();}else if(d==='kopuk')es.kopuk=true;else if(d==='eski')es.eski=ileti||'Bu ekran eski, sayfayı yenile.';
  if(es.canli){neden='';baglantiGeldi(0);}else if(d==='kopuk')neden=ileti||'';
  if(d==='dolu')es.cek().catch(()=>{});esitYaz();}});
 if(!document.hidden)canli.baslat();
}
addEventListener('online',()=>{canli?.simdi();es?.yenidenDene();});
document.addEventListener('visibilitychange',()=>{if(!es||durdu)return;if(document.hidden){formKapan(document);es.gonder();canli?.durdur();}else{canli?.baslat();if(es.bekleyen||es.kim.giden)es.yenidenDene();}});

// ---- Hesap: sunucudadır (SQL). Giriş yapılmadan hiçbir liste yüklenmez.
// Ailedeki gibi: simge, uygulama adı, altında ALACHEM
const marka=()=>h('div.marka',{},h('img',{src:'/ikon-192.png',alt:''}),h('span',{},h('b',{},'BrickLab'),h('small',{},'ALACHEM')));
// Geniş ekranda girişin solunda durur, telefonda görünmez
// Her sayfanın en üstü: hangi program, neresi, bağlantı ve dil
const konum=()=>{
 const ad=k=>menu.find(x=>x[0]===k)?.[1],don=k=>()=>git(k),kisi=x=>h('span',{translate:'no'},x);
 if(sayfa==='gecen')return [[ad(G.gelinen()==='ozet'?'listeler':G.gelinen()),()=>G.cik()],[kisi(G.konum())]];
 if(sayfa==='ana')return [['Listeler',don('listeler')],[kisi(tamAd(liste()))]];
 if(sayfa==='ozet')return [['Listeler',don('listeler')],['Özet']];
 if(sayfa==='katalog')return [['Katalog'],[{MS:'Minifigür ve set',hepsi:'Bütün türler'}[katalog.tur]||turAd[katalog.tur]]];
 if(sayfa==='ayar'){const b=A.konum();return [['Ayarlar',b&&!pc.matches?()=>A.geri():null],...(b?[[b]]:[])];}
 return [[ad(sayfa)]];};
const dilDugme=()=>h('div.dil',{role:'group','aria-label':'Dil',translate:'no'},[['tr','TR','Türkçe'],['en','EN','English']].map(([k,y,t])=>h('button',{type:'button',title:t,'aria-label':t,'aria-pressed':String(DIL===k),onclick:()=>DIL!==k&&dilSec(k)},y)));
const serit=()=>{const l=konum();return h('div.serit',{},h('button.marka',{type:'button',title:'Ana sayfa',onclick:()=>git('ana')},h('img',{src:'/ikon-192.png',alt:''}),h('span',{translate:'no'},h('b',{},'BrickLab',h('i.surumno',{title:'Sürüm '+SURUMLER[0].surum},SURUMLER[0].surum)),h('small',{},'ALACHEM'))),
 h('nav.konum',{'aria-label':'Neredesin'},l.flatMap(([y,is],i)=>[i>0&&h('span.yolok',{'aria-hidden':'true'},ikon(I.sag)),is&&i<l.length-1?h('button',{type:'button',onclick:is},y):h('span'+(i===l.length-1?'.burasi':''),i===l.length-1?{'aria-current':'page'}:{},y)]).filter(Boolean)),guncelleHapi({h,dene,pencere,ikon:ikon(I.yenile),bu:SURUMLER[0]}),isikDugme(),simge(I.info,'Yıldızlar ne demek?',yildizAc,'.bilgidugme'),dilDugme());};
const T=tanitimKur({h,ikon,I});
// Hatası kendi altında yazan alan. bak: değere göre hata metni
function alan(etiket,i,{ipucu='',bak}={}){
 const no='a'+(alan.no=(alan.no||0)+1),n=h('small.alanhata',{id:no+'h',role:'alert'}),p=ipucu&&h('small',{id:no+'i'},ipucu);i.setAttribute('aria-describedby',no+'h'+(ipucu?' '+no+'i':''));
 const k=h('div.alan',{},h('label',{htmlFor:i.id=no},etiket),i.type==='password'?h('div.parola',{},i,h('button',{type:'button','aria-label':'Parolayı göster','aria-pressed':'false',onclick:e=>{const g=i.type==='password',b=e.currentTarget;i.type=g?'text':'password';b.textContent=g?'Gizle':'Göster';b.setAttribute('aria-pressed',String(g));}},'Göster')):i,n,p);
 const yazdir=m=>{n.textContent=m||'';i.toggleAttribute('aria-invalid',!!m);if(m)i.setAttribute('aria-invalid','true');if(p)p.hidden=!!m;return !m;};
 i.addEventListener('input',()=>{if(n.textContent)yazdir(bak?.(i.value));});
 return Object.assign(k,{i,hata:yazdir,bak:()=>yazdir(bak?.(i.value))});
}
const yazarak=oz=>h('input',{autocapitalize:'none',spellcheck:false,maxLength:100,...oz}),parolaAlan=(etiket,tur,oz)=>alan(etiket,h('input',{type:'password',autocomplete:tur,maxLength:256,autocapitalize:'none',spellcheck:false}),oz);
// Yeni parola ve tekrarı, altında gücü
function yeniParolaAlan(kullanici,etiket='Parola'){
 const p=parolaAlan(etiket,'new-password',{ipucu:'En az 15 karakter. Birkaç kelimeyi yan yana yazabilirsin.',bak:v=>H.parolaHata(v,kullanici())}),q=parolaAlan(etiket==='Yeni şifre'?'Yeni şifre (tekrar)':etiket+' tekrar','new-password',{bak:v=>v!==p.i.value?'Parolalar aynı değil':''}),y=h('small'),g=h('div.guc',{role:'status',hidden:true},h('span',{},h('i'),h('i'),h('i')),y);
 p.i.addEventListener('input',()=>{const n=H.parolaGucu(p.i.value,kullanici());g.hidden=!p.i.value;g.dataset.n=n;y.textContent=n?['','Zayıf','İyi','Güçlü'][n]:H.parolaHata(p.i.value,kullanici());});p.append(g);
 return [p,q];
}
const yasalIcerik=acik=>METINLER.map(m=>h('details.yasal',{open:m.id===acik,id:'yasal-'+m.id},h('summary',{},h('span',{},m.ad,h('small',{},m.ozet))),m.bol.flatMap(([b,...ic])=>[h('h3',{},b),...ic.map(x=>Array.isArray(x)?h('ul',{},x.map(y=>Array.isArray(y)?h('li',{},h('b',{},y[0]+': '),y[1]):h('li',{},y))):h('p',{},x))])));
const yasalAc=id=>{tabaka('Gizlilik ve yasal',()=>h('div.yasallar',{},yasalIcerik(id)));document.querySelector('dialog #yasal-'+id)?.scrollIntoView({block:'start'});};
const yasalBag=(id,y)=>h('button.bag',{type:'button',onclick:e=>{e.preventDefault();yasalAc(id);}},y);
// Bilgisayar programında programın sürümü yazar, sunucununki farklıysa yanında durur
const surumSatir=()=>{const e=h('p.surumsatir',{},'Sürüm '+SURUMLER[0].surum);pcDurum().then(p=>{if(p?.surum)e.textContent='Sürüm '+p.surum+(p.sunucuSurum&&p.sunucuSurum!==p.surum?' · sunucu '+p.sunucuSurum:'');});return e;};
function girisKart(kip,baslik,alt,icerik,dugme,is,...ek){
 document.body.dataset.giris=kip;$('ust').replaceChildren();$('menu').replaceChildren();
 const b=h('button.ana',{type:'submit'},dugme);
 const f=h('form.giris',{noValidate:true,onsubmit:async e=>{e.preventDefault();if(b.disabled)return;b.disabled=true;b.textContent='Bekle…';try{await is();}catch(x){hata(x.message||'Olmadı, yeniden dene');}b.disabled=false;b.textContent=dugme;f.querySelector('[aria-invalid=true]')?.focus();}},marka(),
 ['unuttum','kod'].includes(kip)?h('button.girisgeri',{type:'button',onclick:()=>girisEkrani.ac(kip==='kod'?'unuttum':'giris')},ikon(I.geri),'Geri'):h('div.bolum.giristur',{role:'group','aria-label':'Giriş ya da kayıt'},[['giris','Giriş yap'],['kayit','Kayıt ol']].map(([k,y])=>h('button',{type:'button','aria-pressed':String(k===kip),onclick:()=>k!==kip&&girisEkrani.ac(k)},y))),
 h('h1',{},baslik),alt&&h('p',{},alt),icerik,b,...ek,h('p.yasalbag',{},METINLER.slice(0,4).map(m=>yasalBag(m.id,m.ad))),surumSatir());
 $('sayfa').replaceChildren(h('div.giriskap',{},T.giris(marka()),f,dilDugme()));$('sayfa').dataset.s='giris';$('sayfa').scrollTop=0;
 if(matchMedia('(pointer:fine)').matches)f.querySelector('input')?.focus();
 return f;
}
const eskiVar=()=>V.kayitlar().then(l=>l.some(k=>k.veri&&(k.kilit||k.veri.listeler?.some(x=>x.urunler?.length))),()=>false);
// Girilen hesabı döndürür. mesaj: neden girişe dönüldüğü
const girisEkrani=mesaj=>new Promise(ok=>{
 let ad='';const eskiNot=f=>eskiVar().then(v=>{if(v)f.querySelector('h1').after(h('p.eskinot',{},'Bu cihazdaki eski listelerin duruyor. Girişten sonra hesabına alabilirsin.'));});
 const bitir=async ek=>{const d=await H.durum();if(!d.me)throw new Error('Oturum açılamadı. Çerezlere izin ver, sonra yeniden dene.');sessionStorage.setItem('oturum','1');ok({me:d.me,...ek});};
 const ekran={
 giris(tamam){
 const k=alan('Kullanıcı adı ya da e-posta',yazarak({name:'username',autocomplete:'username',inputMode:'email',enterKeyHint:'next',value:ad}),{bak:v=>v.trim()?'':'Kullanıcı adını yaz'}),p=parolaAlan('Parola','current-password',{bak:v=>v?'':'Parolanı yaz'}),o=h('input',{type:'checkbox',checked:localStorage.getItem('hatirla')!=='0'});p.i.name='password';
 const s=alan('Doğrulama kodu',yazarak({autocomplete:'one-time-code',maxLength:20}),{ipucu:'Uygulamadaki 6 hane ya da bir yedek kod.'});s.hidden=true;
 eskiNot(girisKart('giris','Giriş yap',tamam?h('span.tamamnot',{role:'status'},tamam):mesaj||'Listelerine kaldığın yerden devam et.',[k,p,s,h('label.onay',{},o,'Bu cihazda oturumum açık kalsın')],'Giriş yap',async()=>{
 ad=H.kullaniciTemiz(k.i.value);if(!k.bak()|!p.bak())return;
 try{await H.giris(ad,p.i.value,o.checked,s.hidden?'':s.i.value.trim());}catch(e){
 if(e.ikiAdim){s.hidden=false;s.hata(e.message);s.i.focus();return;}if(!s.hidden&&/kodu/i.test(e.message)){s.i.value='';s.hata(e.message);return;}
 if(e.kod===401||e.kod===400||e.kod===403){p.i.value='';p.hata(e.message);return;}throw e;}
 localStorage.setItem('hatirla',o.checked?'1':'0');await bitir();},
 h('button.bag.unuttum',{type:'button',onclick:()=>girisEkrani.ac('unuttum')},'Şifremi unuttum')));
 },
 // Şifremi unuttum: e-posta yok. 1) istek yöneticiye gider 2) verdiği kodla yeni şifre konur
 unuttum(){
 const k=alan('Kullanıcı adı',yazarak({name:'username',autocomplete:'username',inputMode:'email',enterKeyHint:'send',value:ad}),{bak:v=>v.trim()?'':'Kullanıcı adını yaz'}),n=h('p.tamamnot',{role:'status',hidden:true});
 girisKart('unuttum','Şifremi unuttum','Kullanıcı adını yaz. İsteğin yöneticiye gider, o da sana bir kod verir. Listelerin silinmez.',[k],'İstek gönder',async()=>{
 ad=H.kullaniciTemiz(k.i.value);n.hidden=true;if(!k.bak())return;
 await H.sifreIste(ad);
 n.textContent='İsteğin yöneticiye gitti. Sana 8 haneli bir kod verecek.';n.hidden=false;},n,h('button',{type:'button',onclick:()=>girisEkrani.ac('kod')},'Kodum var'));
 },
 kod(){
 const k=alan('Kullanıcı adı',yazarak({name:'username',autocomplete:'username',inputMode:'email',enterKeyHint:'next',value:ad}),{bak:v=>v.trim()?'':'Kullanıcı adını yaz'}),
 o=alan('Kod',h('input.kodalan',{name:'code',autocomplete:'one-time-code',autocapitalize:'characters',spellcheck:false,maxLength:20,enterKeyHint:'next',placeholder:'XXXX-XXXX'}),{bak:H.kodHata}),[p,q]=yeniParolaAlan(()=>H.kullaniciTemiz(k.i.value),'Yeni şifre');
 girisKart('kod','Yeni şifreni koy','Yöneticinin verdiği kodu yaz. Kod 30 dakika geçerlidir ve bir kez kullanılır.',[k,o,p,q],'Şifreyi değiştir',async()=>{
 ad=H.kullaniciTemiz(k.i.value);if([k,o,p,q].map(x=>x.bak()).includes(false))return;
 try{await H.sifreYenile(ad,H.kodTemiz(o.i.value),p.i.value);}catch(e){if(e.kod!==400)throw e;(/^Parola /.test(e.message)?p:o).hata(e.message);return;}
 ekran.giris('Şifren değişti. Yeni şifrenle gir.');});
 if(ad&&matchMedia('(pointer:fine)').matches)o.i.focus();
 },
 kayit(){
 const n=alan('Ad soyad',h('input',{name:'name',autocomplete:'name',maxLength:100,enterKeyHint:'next',autocapitalize:'words'}),{bak:v=>v.trim()?'':'Adını yaz'}),
 k=alan('Kullanıcı adı',yazarak({name:'username',autocomplete:'username',inputMode:'email',value:ad}),{ipucu:'Girişte bunu yazarsın. E-postan da olur.',bak:v=>H.kullaniciHata(H.kullaniciTemiz(v))}),
 m=alan('E-posta (isteğe bağlı)',yazarak({name:'email',type:'email',autocomplete:'email',inputMode:'email',maxLength:200}),{bak:v=>!v.trim()||/^\S+@\S+\.\S+$/.test(v.trim())?'':'E-posta eksik görünüyor'}),
 [p,q]=yeniParolaAlan(()=>H.kullaniciTemiz(k.i.value)),
 izin=(y,...ic)=>{const i=h('input',{type:'checkbox'}),u=h('small.alanhata',{role:'alert'}),kutu=h('div.izin',{},h('label.onay',{},i,h('span',{},ic)),u);i.addEventListener('change',()=>{u.textContent='';});return Object.assign(kutu,{i,yazi:()=>y,bak:()=>{u.textContent=i.checked?'':y;return i.checked;}});},
 kv=izin('Devam etmek için metni oku ve işaretle',yasalBag('kvkk','KVKK aydınlatma metnini'),' okudum.'),ko=izin('Devam etmek için koşulları kabul et',yasalBag('kosullar','Kullanım koşullarını'),' okudum ve kabul ediyorum.'),
 br=izin('','İsteğe bağlı: Taradığım fotoğrafların yurt dışındaki Brickognize\'a gönderilmesine açık rıza veriyorum. ',yasalBag('aktarim','Ayrıntı'));
 eskiNot(girisKart('kayit','Hesabını oluştur','Listelerin hesabında durur, başka hesap göremez.',[h('div.ikili',{},n,k),m,h('div.ikili',{},p,q),h('div.izinler',{},kv,ko,br)],'Kayıt ol',async()=>{
 ad=H.kullaniciTemiz(k.i.value);const tamam=[n,k,m,p,q,kv,ko].map(x=>x.bak());if(tamam.includes(false)){const eksik=[kv,ko].find(x=>!x.i.checked);if(eksik&&tamam.slice(0,5).every(Boolean))hata(eksik.yazi());(!kv.i.checked&&tamam.slice(0,5).every(Boolean)?kv.i:!ko.i.checked&&tamam.slice(0,6).every(Boolean)?ko.i:null)?.focus();return;}
 try{await H.kayit({name:n.i.value.trim(),username:ad,email:m.i.value.trim(),password:p.i.value,consent:H.onaySurum(YASAL_SURUM,(await H.durum()).legal)});}
 catch(e){const y=e.message,x=/kullanıcı adı/i.test(y)&&!/parola/i.test(y)?k:/parola/i.test(y)?p:/e-posta/i.test(y)?m:/ad soyad/i.test(y)?n:null;if(!x)throw e;x.hata(y);return;}
 await bitir({ilk:{izin:br.i.checked}});}));
 }};
 girisEkrani.ac=k=>{ad=document.querySelector('[name=username]')?.value||ad;ekran[k]();};ekran.giris();
});
const yerelTemizle=()=>{for(const k of ['sonHesap','tema','yaziTipi','yaziBoyu'])localStorage.removeItem(k);localStorage.removeItem(sonAnahtar());sessionStorage.removeItem('oturum');};
// Yarım kalan değişiklik varken çıkılırsa sorulur; çıkışta sayfa yenilenir, bellekte bir şey kalmaz
async function cikis(){
 if(!await GB.cikisSor(gorusArac))return;
 await yazVeri();await Promise.race([es.gonder(),new Promise(r=>setTimeout(r,8000))]);const n=es.bekleyen;let kalsin=false;
 if(n){const s=await pencere('Kaydedilmemiş değişiklik var',h('p',{},n+' değişiklik henüz hesabına gitmedi. Bu cihazda saklarsan aynı hesapla girince gönderilir; o zamana kadar bu cihazı kullanan biri görebilir.'),[['Vazgeç',null],['Sil ve çık',()=>'sil','tehlike'],['Sakla ve çık',()=>'kal','ana']]);if(!s)return;kalsin=s==='kal';}
 const no=kayit.id;canli?.durdur();await es.kapat();if(!kalsin)await E.yerelDepo.sil(no).catch(()=>{});yerelTemizle();
 await GB.yerelSil(no);
 try{await H.cikis();}catch{localStorage.setItem('cikisBekliyor','1');} // bağlantı yok: oturum ilk bağlantıda kapatılır
 location.reload();
}
async function verilerimIndir(){await yazVeri();await es.gonder();await indir(JSON.stringify(await H.verilerim(),null,1),'application/json','bricklab-verilerim-'+new Date().toISOString().slice(0,10)+'.json');}
async function hesapSil(){
 const p=parolaAlan('Parolan','current-password');
 if(!await pencere('Hesabımı sil',h('div',{},h('p',{},kayit.ad+' hesabı hemen kapanır; bütün listeleri, ayarları, görüşleri ve BrickLink anahtarı 30 gün sonra kalıcı olarak silinir. Bu sürede giriş yaparsan silmekten vazgeçmiş olursun.'),h('button',{type:'button',onclick:dene(verilerimIndir)},ikon(I.getir),'Önce verilerimi indir'),h('input',{type:'text',autocomplete:'username',value:kayit.kullanici,hidden:true}),p),[['Vazgeç',null],['Hesabımı sil',async()=>{
 if(!p.i.value){p.hata('Parolanı yaz');return undefined;}try{await H.hesapSil(p.i.value);}catch(e){if(!(e.kod<500))throw e;p.hata(e.message);return undefined;}return true;},'tehlike']]))return;
 const no=kayit.id;canli?.durdur();await es.kapat();await E.yerelDepo.sil(no).catch(()=>{});await GB.yerelSil(no);yerelTemizle();location.reload();
}
async function oturumlar(){
 const l=await H.oturumlar(),kutu=h('div.oturumlar',{});
 const satirlar=l.map(o=>{const s=h('div.as',{},h('div.asad',{},h('span',{translate:'no'},H.cihazAdi(o.tarayici)),h('small',{},new Date(o.son_kullanim).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'})+(o.ip?' · '+o.ip:''))),
  h('div.asdenetim',{},o.bu?h('small',{},'Bu cihaz'):h('button',{type:'button',onclick:dene(async()=>{await H.oturumKapat(o.id);s.remove();})},'Kapat')));return s;});
 kutu.append(h('p',{},'Tanımadığın cihaz varsa kapat ve parolanı değiştir.'),...satirlar);
 await pencere('Açık oturumlar',kutu,[...(l.length>1?[['Diğerlerini kapat',async()=>{await H.oturumKapat();return true;},'tehlike']]:[]),['Tamam',null,'ana']]);
}
async function parolaDegistir(){
 const e=parolaAlan('Şimdiki parola','current-password',{bak:v=>v?'':'Şimdiki parolanı yaz'}),[p,q]=yeniParolaAlan(()=>kayit.kullanici,'Yeni parola');
 await pencere('Parolayı değiştir',h('div',{},h('p',{},'Öbür cihazlardaki oturumların kapanır, burada açık kalır.'),h('input',{type:'text',autocomplete:'username',value:kayit.kullanici,hidden:true}),e,p,q),[['Vazgeç',null],['Değiştir',async()=>{
 if([e,p,q].map(x=>x.bak()).includes(false))return undefined;try{await H.parolaDegis(e.i.value,p.i.value);}catch(x){if(!(x.kod<500))throw x;(/mevcut/i.test(x.message)?e:p).hata(x.message);return undefined;}return true;},'ana']]);
}
// İki adımlı giriş: parola, karekod ve ilk kod, yedek kodlar; açıksa kapatma
async function ikiAdim(){
 const kalan=await H.ikiAdim(),p=parolaAlan('Parolan','current-password',{bak:v=>v?'':'Parolanı yaz'}),kodAlan=ipucu=>alan('Doğrulama kodu',yazarak({autocomplete:'one-time-code',maxLength:20}),{ipucu,bak:v=>v.trim()?'':'Kodu yaz'});
 const dene1=async(a,is)=>{try{return await is();}catch(x){if(!(x.kod<500))throw x;a.hata(x.message);return undefined;}};
 if(kalan!==null){const k=kodAlan('Uygulamadaki 6 hane ya da bir yedek kod.');
  if(await pencere('İki adımlı giriş açık',h('div',{},h('p',{},'Kalan yedek kod: '+kalan),h('p',{},'Kapatırsan girişte yalnız parolan sorulur.'),p,k),[['Vazgeç',null],['Kapat',async()=>[p,k].map(x=>x.bak()).includes(false)?undefined:dene1(k,()=>H.ikiAdimIs('kapat',{password:p.i.value,code:k.i.value})),'tehlike']]))bildir('İki adımlı giriş kapandı');return;}
 const b=await pencere('İki adımlı girişi aç',h('div',{},h('p',{},'Girişte parolandan sonra telefonundaki doğrulama uygulamasının kodu da sorulur. Google Authenticator, Microsoft Authenticator gibi bir uygulama yeter.'),p),[['Vazgeç',null],['Devam',async()=>p.bak()?dene1(p,()=>H.ikiAdimIs('baslat',{password:p.i.value})):undefined,'ana']]);if(!b)return;
 const k=kodAlan('Uygulamada görünen 6 hane.'),kare=document.importNode(new DOMParser().parseFromString(b.qr,'image/svg+xml').documentElement,true);kare.setAttribute('role','img');kare.setAttribute('aria-label','Karekod');kare.style.cssText='display:block;margin:0 auto;width:200px;height:200px;border-radius:8px;stroke:none';
 const s=await pencere('Uygulamana ekle',h('div',{},h('p',{},'Karekodu doğrulama uygulamanla okut. Okutamıyorsan anahtarı elle yaz:'),kare,h('p',{translate:'no',style:'text-align:center;user-select:all;overflow-wrap:anywhere'},h('code',{},b.secret.match(/.{4}/g).join(' '))),k),[['Vazgeç',null],['Etkinleştir',async()=>k.bak()?dene1(k,()=>H.ikiAdimIs('ac',{code:k.i.value})):undefined,'ana']]);if(!s)return;
 await pencere('Yedek kodların',h('div',{},h('p',{},'Telefonun yanında yoksa bunlarla girersin. Her biri bir kez geçer. Şimdi sakla, bir daha gösterilmez.'),h('pre',{translate:'no',style:'text-align:center;user-select:all;line-height:1.7'},s.codes.join('\n')),
  h('button',{type:'button',onclick:()=>{const a=h('a',{href:URL.createObjectURL(new Blob(['BrickLab · '+kayit.kullanici+'\r\n'+s.codes.join('\r\n')+'\r\n'],{type:'text/plain'})),download:'bricklab-yedek-kodlar.txt'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);}},'Dosyaya kaydet')),[['Sakladım',async()=>true,'ana']]);
}
async function bilgiDuzenle(){
 const g=await H.profil(),n=alan('Ad soyad',h('input',{autocomplete:'name',maxLength:100,value:g.ad||kayit.ad}),{bak:v=>v.trim()?'':'Adını yaz'}),m=alan('E-posta (isteğe bağlı)',yazarak({type:'email',autocomplete:'email',inputMode:'email',maxLength:200,value:g.eposta||''}),{bak:v=>!v.trim()||/^\S+@\S+\.\S+$/.test(v.trim())?'':'E-posta eksik görünüyor'});
 if(await pencere('Bilgilerim',h('div',{},n,m),[['Vazgeç',null],['Kaydet',async()=>{if([n,m].map(x=>x.bak()).includes(false))return undefined;await H.profilYaz(n.i.value.trim(),m.i.value.trim());return true;},'ana']])){kayit.ad=n.i.value.trim();sonHesapYaz();ciz();}
}
// ---- 3.0'ın bu cihazdaki listelerini hesaba alma. Eski kayıt yalnız okunur, silinmez.
const eskiBekleyen=async()=>(await V.kayitlar().catch(()=>[])).filter(k=>k.veri&&(k.kilit||k.veri.listeler?.some(l=>l.urunler?.length))&&veri.ayar.eski?.[k.id]!==H.eskiIz(k));
async function eskiAc(k){
 const baska=localStorage.getItem('eskiAlan:'+k.id),oto=k.kilit&&(!baska||baska===kayit.id)&&await V.oturumOku(k.id);
 let v=k.kilit?oto?await V.coz(oto,k.veri).catch(()=>null):null:k.veri;const p=!v&&parolaAlan('Eski şifren','off',{bak:x=>x?'':'Eski şifreni yaz'}),n=h('p',{role:'status'});
 const r=await pencere('Bu cihazdaki listelerini hesabına al',h('div',{},h('p',{},'"'+k.ad+'" kaydındaki listeler '+kayit.kullanici+' hesabına kopyalanır; BrickLink anahtarın varsa o da şifreli olarak alınır. Eski kayıt bu cihazda olduğu gibi kalır.'),p,p&&h('small.uyari',{},'BrickLab 3.0\'da girişte yazdığın şifre.'),n),[['Şimdi değil',null],['Hesabıma al',async()=>{
 if(p){if(!p.bak())return undefined;n.textContent='Açılıyor…';try{v=await V.coz(await V.anahtar(p.i.value,k.kilit.tuz,k.kilit.tur),k.veri);}catch(e){n.textContent='';p.hata(e.message);return undefined;}}
 await yazVeri();await es.gonder();if(es.kopuk)throw new E.BaglantiYok();
 try{return await es.tek(()=>H.eskiAl(v,veri.ayar.alinan||{},{ilerle:(i,t)=>{n.textContent='Alınıyor: '+i+' / '+t+' liste';}}));}finally{n.textContent='';}},'ana']]);
 if(!r)return false;
 // Hesaba fiyatsız yazıldı; eski kayıttaki fiyatlar bu cihazdaki kopyaya konur
 for(const l of r.yazilan)es.ek.set(l.id,l);
 const bos=veri.listeler.every(l=>!l.urunler.length),a=veri.ayar;await es.cek();es.ek.clear();
 a.alinan={...a.alinan,...r.alinan};if(!r.sorunlu.length){a.eski={...a.eski,[k.id]:H.eskiIz(k)};localStorage.setItem('eskiAlan:'+k.id,kayit.id);}
 if(bos&&r.yazilan.length){
 // Hesap daha boştu: görünüm ve fiyat seçimleri de gelir, izin gelmez; kendiliğinden açılan boş liste kalkar
 try{const {api,izin,yedek,...e}=V.temizle({listeler:[],ayar:v.ayar}).ayar;Object.assign(a,e);}catch{}
 const l=veri.listeler.filter(x=>x.urunler.length||x.teklif||x.ad!=='Listem');if(l.length)veri.listeler=l;veri.aktif=0;
 }
 let ek='';if(v.ayar?.api&&!a.api)try{await H.anahtarYaz(v.ayar.api);a.api={sunucuda:true};}catch{ek=' BrickLink anahtarı alınamadı, Ayarlar › Fiyat bölümünden yeniden gir.';}
 await ekDoldur();await yazVeri();ciz();eskiSatisBak().catch(()=>{});
 await pencere(r.sorunlu.length?'Bazı listeler alınamadı':'Listelerin hesabında',h('div',{},h('p',{},(r.yazilan.length?r.yazilan.length+' liste, '+r.urun+' satır alındı ve sunucuda doğrulandı.':'Yeni liste yok.')+(r.zaten.length?' '+r.zaten.length+' liste zaten hesabındaydı.':'')+' Eski kayıt bu cihazda duruyor.'+ek),r.sorunlu.length?h('ul',{},r.sorunlu.map(x=>h('li',{},x.ad+': '+x.neden))):null),[['Tamam',()=>true,'ana']]);
 return true;
}
// Girişten sonra kendiliğinden bir kez sunulur; "Şimdi değil" denirse Ayarlar › Hesap'ta durur
async function eskiOner(){
 for(const k of await eskiBekleyen()){
 const an='eskiSor:'+kayit.id+':'+k.id,b=localStorage.getItem('eskiAlan:'+k.id);if(localStorage.getItem(an)||b&&b!==kayit.id)continue;
 if(document.querySelector('dialog[open]'))return;if(!await eskiAc(k))localStorage.setItem(an,'1');
 }
}
const sonHesapYaz=()=>localStorage.setItem('sonHesap',JSON.stringify({id:kayit.id,name:kayit.ad,username:kayit.kullanici,admin:kayit.yonetici,hatirla:kayit.hatirla}));
async function hesabaGir({me,ilk,cevrimdisi}){
 let bak=!!cevrimdisi;const no=String(me.id);
 // Bağlantısız açıldıysa ilk bağlantıda oturumun hâlâ bu hesaba ait olduğu görülmeden hiçbir şey gönderilmez
 const benMi=async()=>{if(bak){const d=await H.durum().catch(e=>{throw e instanceof E.BaglantiYok?e:new E.BaglantiYok();});if(String(d.me?.id)!==no)return false;bak=false;
 // Cihazdaki kopyadan açılınca yetki eski kalabilir
 me.admin=!!d.me.admin;if(kayit?.id===no&&kayit.yonetici!==me.admin){kayit.yonetici=me.admin;sonHesapYaz();ekranYenile();}}return true;};
 const istek=async(yol,s)=>await benMi()?E.iste(yol,s):{kod:401,j:{}};
 const e=new E.Esitleme({hesap:no,kim:{ad:me.name,kullanici:me.username},istek,uygula,mesgul,yakala:()=>{yazVeri().catch(()=>{});},haber:esitYaz}),r=await e.ac(!!cevrimdisi),v=V.bosVeri();
 if(r.listeler.length)v.listeler=r.listeler;if(r.ayar)v.ayar={...v.ayar,...r.ayar};else{v.ayar.yedek={bas:Date.now()};v.ayar.izin=!!ilk?.izin;}
 v.ayar.api=e.anahtarVar?{sunucuda:true}:null;v.aktif=Math.max(0,v.listeler.findIndex(l=>l.id===r.aktif));
 es=e;gec(me,v);es.baslangic(veri);kayit.hatirla=me.hatirla??me.remembered===true;sonHesapYaz();await yazVeri();
 canliKur(async signal=>await benMi()?E.akisIste(signal):{status:401});
 // Bu cihazda fiyatı olmayan listeye ortak katalogdaki fiyat konur; uzarsa ekran beklemez
 if(cevrimdisi)ekDoldur();else await Promise.race([ekDoldur(),new Promise(r=>setTimeout(r,2500))]);
}
// Oturum sunucuda kapandı: yazılanlar bu cihazda durur, giriş ekranına dönülür
let bitti=false;
V.olay.oturumBitti=()=>{
 if(bitti||durdu||document.body.dataset.giris)return;bitti=true;canli?.durdur();const n=es?.bekleyen;sessionStorage.setItem('girisMesaj','Oturumun kapandı, yeniden giriş yap.'+(n?' Gönderilmeyen değişikliklerin bu cihazda duruyor.':''));
 Promise.resolve(yazVeri()).catch(()=>{}).then(()=>es?.kapat()).then(()=>{localStorage.removeItem('sonHesap');sessionStorage.removeItem('oturum');location.reload();});
};
async function hesapAc(){
 let d=null,g=null,mesaj=sessionStorage.getItem('girisMesaj');sessionStorage.removeItem('girisMesaj');
 // Oturumu açık bırakılmış hesabın bu cihazda kopyası varsa beklemeden açılır; oturum arkada denetlenir (hesabaGir, bak), geçersizse liste kapanır
 const cikacak=localStorage.getItem('cikisBekliyor'),s=JSON.parse(localStorage.getItem('sonHesap')||'null'),acik=!cikacak&&s&&(s.hatirla||sessionStorage.getItem('oturum'));
 if(acik&&await E.yerelDepo.kim(String(s.id)).catch(()=>null))g={me:s,cevrimdisi:true};
 else{
 $('sayfa').textContent='Bağlanıyor…';
 try{if(cikacak){await H.cikis();localStorage.removeItem('cikisBekliyor');}d=await H.durum();}catch{mesaj='BrickLab sunucusuna ulaşılamıyor. Bu cihazda Tailscale ve internet açık mı, bak.';}
 // Oturum açık bırakılmadıysa pencere yeniden açılınca parola istenir (ALACHEM ailesindeki gibi)
 if(d?.me&&!d.me.remembered&&!sessionStorage.getItem('oturum')){await H.cikis().catch(()=>{});d.me=null;}
 if(d?.me)g={me:d.me};
 }
 for(;;){
 g??=await girisEkrani(mesaj);
 try{await hesabaGir(g);break;}catch(e){es=null;g=null;mesaj=e.message;}
 }
 delete document.body.dataset.giris;
}

// ---- Fiyat
// Hesapta fiyat ve kategori durmaz (SQL'de yalnız liste): bu cihazda da yoksa sunucudaki ortak katalogdan alınır, sunucunun kaynağına ya da BrickLink'e gidilmez.
// tazele() bunu bekler, süresi dolmamış fiyat yeniden sorulmasın.
let ekIs=Promise.resolve();const ekBakildi=new WeakSet();
const ekDoldur=()=>ekIs=ekIs.then(ekDoldurIs).catch(()=>{});
async function ekDoldurIs(){
 if(!kayit||durdu)return;const p=kayit.id,m=new Map();
 for(const l of [liste(),...veri.listeler.filter(x=>x!==liste())])for(const u of l.urunler)if(!fiyatsiz(u)&&!ekBakildi.has(u)&&(!u.fiyat||!u.diger||!u.kategori)){const k=[u.tur,u.kod,u.renk||0].join();if(m.has(k))m.get(k).push(u);else m.set(k,[u]);}
 const g=[...m.values()];let deg=0;
 for(let i=0;i<g.length;i+=1000){
 const d=g.slice(i,i+1000),r=await V.kayitli(d.map(x=>x[0]));if(kayit.id!==p||durdu)return;
 d.forEach((x,j)=>{for(const u of x){ekBakildi.add(u);const s=r[j],f=s.fiyat[u.durum],o=s.fiyat[1-u.durum];if(!u.kategori&&s.kategori){u.kategori=s.kategori;deg++;}if(!u.diger&&o){u.diger=o;deg++;}if(!u.fiyat&&f){fiyatIsle(u,{fiyat:f});deg++;}}});
 }
 if(deg){await yazVeri();if((sayfa==='ana'||sayfa==='listeler')&&!document.body.dataset.giris&&!mesgul())ciz();}
}
// esiz: BrickLink kodundan emin olunmayan ürün; 9999: BrickLink'te olmayan renk. İkisinin fiyatı sorulmaz.
// renksiz: taranan parça, rengi seçilmeden fiyatı da olmaz
const fiyatsiz=u=>u.esiz||u.renk===9999||u.renksiz;
// Yenilenemeyen ürün → neden. Listeye yazılmaz, fiyat gelince kalkar
const fiyatHata=new WeakMap();
// x: V.fiyatlar biçiminde tek sonuç. Fiyat gelmediyse kayıtlı olan kalır.
function fiyatIsle(u,x){
 if(!x)return;const ht=x.hata||fiyatHata.get(x);if(ht)fiyatHata.set(u,String(ht).slice(0,200));else fiyatHata.delete(u);if(ht&&!x.fiyat)return;if(x.yok){u.yok=true;return;}
 delete u.yok;if(x.ad&&(!u.ad||u.ad===u.kod))u.ad=x.ad;if(x.kategori&&!u.kategori)u.kategori=x.kategori;if(x.fiyat)u.fiyat=x.fiyat;
 if(u.bak!=null&&u.fiyat){if(u.bak===u.satis&&blIleAyni(u)){sonraBosalan.set(u,u.satis);u.satis=null;clearTimeout(bosSayac);bosSayac=setTimeout(bosalanSoyle,600);}delete u.bak;}
}
// Fiyatı liste alındıktan sonra gelen ürünlerde boşalan Satış'lar, tek bildirimde ve geri alınabilir
const sonraBosalan=new Map();let bosSayac;
async function bosalanSoyle(){
 const p=kayit.id,eski=new Map([...sonraBosalan].filter(([u])=>veri.listeler.some(l=>l.urunler.includes(u))));sonraBosalan.clear();if(!eski.size||durdu)return;
 await yazVeri();if(sayfa==='ana'&&!yaziyor())ciz();yapildi(eski.size+' üründe Satış BL fiyatıyla aynıydı, boş bırakıldı',satisGeri(p,eski));
}
const satisGeri=(p,eski)=>async()=>{if(kayit.id!==p)return;for(const [u,v] of eski)if(u.satis==null)u.satis=v;await yazVeri();ciz();};
// sunucuda Price BL fiyatıyla doldurulmuşsa o sayı kullanıcının satış fiyatı değildir.
// bak: sunucudan gelen satış fiyatı, BL fiyatıyla henüz karşılaştırılmadı. Satış elle değiştiyse (bak !== satis) dokunulmaz
const blIleAyni=(u,gecmis=[])=>u.satis!=null&&u.kom==null&&[u.fiyat?.satista?.ort,u.diger?.satista?.ort,...gecmis].some(v=>v>0&&Math.abs(v-u.satis)<.006);
async function blSatisBosalt(urunler){
 const p=kayit.id,l=urunler.filter(u=>u.satis!=null&&u.kom==null&&!satildiMi(u)&&!fiyatsiz(u)),eski=new Map();
 for(let i=0;i<l.length;i+=10){
 const g=await Promise.all(l.slice(i,i+10).map(async u=>blIleAyni(u)?[]:(await Promise.all([0,1].map(durum=>V.gecmis({...u,durum})))).flat().map(x=>x.satista)));
 if(kayit.id!==p||durdu)return null;
 l.slice(i,i+10).forEach((u,j)=>{if(blIleAyni(u,g[j])){eski.set(u,u.satis);u.satis=null;delete u.bak;}if(u.fiyat||g[j].length)delete u.bak;});
 }
 return {n:eski.size,geri:satisGeri(p,eski)};
}
// Önceki sürümlerde alınmış listeler için bir kez (kullanıcının 19.12.2026 isteği)
async function eskiSatisBak(){
 if(veri.ayar.satisBakildi)return;
 const r=await blSatisBosalt(listeler().flatMap(l=>l.urunler));if(!r)return;
 veri.ayar.satisBakildi=true;await yazVeri();if(!r.n)return;
 if(!yaziyor())ciz();yapildi(r.n+' üründe Satış BL fiyatıyla aynıydı, boşaltıldı',r.geri);
}
// d: sorulduğu andaki durum; beklerken ürünün durumu değiştiyse fiyat öbür alana yazılır
const fiyatYerlestir=(u,x,d,renk=u.renk||0)=>{if((u.renk||0)!==renk)return;if(u.durum===d)fiyatIsle(u,x);else if(x?.fiyat)u.diger=x.fiyat;};
async function fiyatla(hepsi,yeniden=false){
 const urunler=hepsi.filter(u=>!fiyatsiz(u));if(!urunler.length)return;
 const ds=urunler.map(u=>[u.durum,u.renk||0]),r=await V.fiyatlar(urunler,veri.ayar,yeniden);
 urunler.forEach((u,i)=>fiyatYerlestir(u,r[i],...ds[i]));
}
const blFiyat=u=>V.gecerli(u.fiyat)?.satista.ort||null;
// Vurgulanan fiyatım: kartta kalın görünür, "Kaça sattın" önerisi olur. 'bl': hiçbiri vurgulanmaz.
const onerilen=u=>veri.ayar.goster==='bl'?blFiyat(u):u.satis??blFiyat(u);
const fiyatMetni=v=>v==null?'Fiyat yok':tam(v);
// Sıfır ve ikinci el fiyatı yan yana gösteren seçim. Sorulan fiyatlar kısa süre bellekte tutulur.
const durumAd=d=>d?'İkinci el':'Sıfır',durumBellek=new Map();
const durumAnahtar=(u,d)=>[V.blMi(veri.ayar)?'api':'bs',u.tur,u.kod,u.renk||0,d].join('|');
function durumFiyati(u,d){
 if(u.durum===d&&V.gecerli(u.fiyat))return Promise.resolve(u.fiyat);
 if(u.durum!==d&&V.gecerli(u.diger))return Promise.resolve(u.diger);
 const k=durumAnahtar(u,d),e=durumBellek.get(k);if(e&&Date.now()-e.t<3600e3)return e.is;
 const x={tur:u.tur,kod:u.kod,renk:u.renk||0,durum:d},is=fiyatla([x]).then(()=>x.fiyat||null);
 durumBellek.set(k,{t:Date.now(),is});is.then(f=>{if(!f)durumBellek.delete(k);},()=>durumBellek.delete(k));return is;
}
// sorma(d): o durumun fiyatı şimdilik sorulmaz, yerine dönen yazı görünür
function durumSec(u,secili,degis,sorma=()=>''){
 const kutu=h('div.bolum.durumsec',{role:'group','aria-label':'Durum'},[0,1].map(d=>{
 const not=sorma(d),f=h('small',{},not||'…'),b=h('button',{type:'button','aria-pressed':String(secili===d),onclick:()=>{kutu.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));degis(d);}},durumAd(d),f);
if(!not)(fiyatsiz(u)?Promise.resolve():durumFiyati(u,d)).then(x=>{f.textContent=V.gecerli(x)?.satista.ort?tam(x.satista.ort):'Fiyat yok';},()=>{f.textContent='Fiyat yok';});return b;}));
 return kutu;
}
// Listedeki ürünlerin ortak durumu; U ve S birlikteyse null (olağan). Boş listede seçilmiş durum geçerli.
function listeDurum(l){const a=l.urunler.filter(u=>u.satildi==null),x=a.length?a:l.urunler;return x.length?(x.every(u=>u.durum===x[0].durum)?x[0].durum:null):l.durum??null;}
const cevir=(u,d)=>{if(d!=null&&u.durum!==d)[u.durum,u.fiyat,u.diger]=[d,u.diger||null,u.fiyat||null];return u;};
// Süren iş ya da hata, ışık penceresinde satır. surenIs: {metin,biten,toplam} ya da {hata,tekrar}
let surenIs=null;
const kontroller=new Map(); // liste no → süren fiyat kontrolü
// Sunucu kopukken bağlantı hatası iş satırı olmaz: pencere zaten söyler, bağlantı gelince baglantiGeldi yeniden dener
const isler=()=>{const l=surenIsler();return kayit&&V.blMi(veri.ayar)&&!veri.ayar.api?[...l.filter(x=>!x.hata),{hata:'BrickLink anahtarı girilmedi, fiyat gelmiyor.',dugme:'Anahtar gir',tekrar:()=>A.apiGir()}]:l;};
const surenIsler=()=>[...[...kontroller].filter(([id,k])=>(!k.sessiz||k.hata||k.uyari)&&veri.listeler.some(l=>l.id===id)).map(([id,k])=>({...k,liste:veri.listeler.find(l=>l.id===id)?.ad})),surenIs].filter(x=>x&&!(x.hata&&x.baglanti&&es?.isik==='kirmizi'));
const isMetni=x=>(x.liste?x.liste+': ':'')+(x.hata||x.uyari||x.metin+', '+x.biten+' / '+x.toplam);
function isSatirlari(){
 const x=es?.hatali,y=es?.eski||x&&'Kaydedilemedi: '+x.hata,s=(m,...c)=>h('div.is',{},h('span',{},m),...c);
 return [y&&s(y,h('button',{onclick:es.eski?()=>location.reload():dene(()=>es.yenidenDene())},es.eski?'Yenile':'Yeniden dene')),
  ...isler().map(i=>i.hata||i.uyari?s(isMetni(i),h('button',{onclick:dene(i.tekrar)},i.dugme||'Yeniden dene')):s(isMetni(i),h('progress',{max:i.toplam||1,value:i.biten,'aria-label':i.metin})))].filter(Boolean);
}
function isYaz(x=surenIs){surenIs=x;isikYaz(true);}
async function listeCevir(d,l=liste()){
 if(listeDurum(l)===d)return;if(!l.urunler.length){l.durum=d;await yazVeri();ciz();return;}
 const p=kayit.id,eski=new Map(l.urunler.filter(u=>!satildiMi(u)&&u.durum!==d).map(u=>[u.id,u.durum])),yazi=eski.size+' ürün '+durumAd(d).toLocaleLowerCase('tr')+' oldu';
 // Geri al yalnızca durumu döndürür; arada yapılan öbür değişiklikler kalır. Eski fiyat ürünün öbür alanında durur.
 const geri=async()=>{if(kayit.id!==p||!veri.listeler.includes(l))return;durumGeri(l,l.urunler.filter(u=>eski.has(u.id)&&u.durum===d));await yazVeri();ciz();};
 for(const u of l.urunler)if(eski.has(u.id))cevir(u,d);
 await yazVeri();yapildi(yazi,geri);fiyatKontrol(l,l.urunler);if(kayit.id===p)ciz();
}
// Ürünleri öbür duruma döndürür. Döndüğü durumun fiyatı varsa yeniden sorulmaz, yoksa sırada kalır.
function durumGeri(l,urunler){
 const k=kontroller.get(l.id);if(k)k.bitti=null;
 for(const u of urunler)if(!satildiMi(u)){cevir(u,1-u.durum);if(V.gecerli(u.fiyat))k?.bekleyen.delete(u.id);}
}
// Rozete dokununca yalnızca o ürün çevrilir; bildirim çıkmaz (kullanıcının isteği), yeniden dokununca geri döner. Satır yerinde kalır, sayfa yeniden çizilmez.
async function rozetCevir(u){
 if(duzen)await duzen.bitir();
 const l=liste(),p=kayit.id;if(!l.urunler.includes(u)||satildiMi(u))return;
 const d=1-u.durum;cevir(u,d);fiyatKontrol(l,[u],null,true);satirlariYaz([u]);
 await yazVeri();
}
// Verilen ürünlerin fiyatını o anki durumlarıyla yeniden sorar. Her listede tek kontrol yürür: sürerken gelen ürün sıraya girer,
// beklerken durumu değişen ürün yeni durumuyla yeniden sorulur. sessiz: başlığın altında ilerleme yazmaz.
function fiyatKontrol(l,urunler,bitti=null,sessiz=false){
 const once=kontroller.get(l.id),suren=once&&!once.hata,sor=urunler.filter(u=>!satildiMi(u)&&!fiyatsiz(u)).map(u=>u.id);
 if(suren){sor.forEach(i=>once.bekleyen.add(i));once.bitti=bitti;once.sessiz&&=sessiz;isYaz();return;}
 const ben={metin:'BL fiyatları kontrol ediliyor',biten:0,bekleyen:new Set([...(once?.kalan||[]),...sor]),get toplam(){return this.biten+this.bekleyen.size;},bitti,sessiz,uyari:sessiz&&once?.hata,tekrar:once?.tekrar}; // uyari: önceki hata, yeni yanıt gelene dek satırı yerinde kalır
 if(!ben.bekleyen.size)return;
 kontroller.set(l.id,ben);if(!sessiz)isYaz();
 // Liste bu arada silindiyse kontrol yarıda biter: kaydı kalmasın, yoksa sonraki yenilemeler hep bekler
 kontrolYurut(l,ben).finally(()=>{if(kontroller.get(l.id)===ben&&!ben.hata){kontroller.delete(l.id);isYaz();}});
}
async function kontrolYurut(l,ben){
 const p=kayit.id,boy=V.blMi(veri.ayar)?8:40,dur=()=>kontroller.get(l.id)!==ben||kayit.id!==p||!veri.listeler.includes(l),burada=()=>sayfa==='ana'&&liste()===l;
 try{
 while(ben.bekleyen.size){
 const m=new Map();for(const u of l.urunler)if(ben.bekleyen.has(u.id)&&!satildiMi(u)){const k=[u.tur,u.kod,u.renk||0,u.durum].join();if(m.has(k))m.get(k).push(u);else if(m.size<boy)m.set(k,[u]);}
 if(!m.size)break; // kalanlar satıldı ya da silindi
 const g=[...m.values()],ds=g.map(x=>x[0].durum),rs=g.map(x=>x[0].renk||0);
 // sunucu yenilemesi birkaç saniye sürer: fiyatı olmayan ürüne önce sunucuda kayıtlı fiyat yazılır
 const hizli=V.blMi(veri.ayar)?[]:g.filter(x=>!blFiyat(x[0]));
 if(hizli.length){const hd=hizli.map(x=>[x[0].durum,x[0].renk||0]),r=await V.fiyatlar(hizli.map(x=>x[0]),veri.ayar).catch(()=>[]);if(kayit.id!==p)return;
 hizli.forEach((x,i)=>{if(r[i]?.fiyat)for(const u of x)fiyatYerlestir(u,r[i],...hd[i]);});if(burada())satirlariYaz(hizli.flat());}
 const {sonuc}=await V.fiyatTazele(g.map((x,i)=>({...x[0],durum:ds[i]})),veri.ayar);
 if(kayit.id!==p)return;
 g.forEach((x,i)=>{for(const u of x){fiyatYerlestir(u,sonuc[i],ds[i],rs[i]);if(u.durum===ds[i]&&ben.bekleyen.delete(u.id)){sorulan.set(u.id,Date.now());ben.biten++;}}});
 await yazVeri();if(dur())return;isYaz();if(burada())satirlariYaz(g.flat());
 }
 kontroller.delete(l.id);isYaz();ben.bitti?.();
 // Sıra fiyata göreyse yeni fiyatla yer değişir
 if(burada()&&!yaziyor()&&[...document.querySelectorAll('.urun')].map(x=>x.dataset.id).join()!==gorunenler().map(u=>u.id).join())ciz();
 }catch(e){if(dur())return;ben.hata=e.message+' Kayıtlı fiyatlar gösteriliyor.';ben.baglanti=e.baglanti;ben.kalan=[...ben.bekleyen];ben.bekleyen.clear();ben.tekrar=()=>{fiyatKontrol(l,[],ben.bitti);if(burada())satirlariYaz(l.urunler);};isYaz();if(burada())satirlariYaz(l.urunler);if(e.baglanti)baglantiGeldi();}
}
const ilkDurum=(tur,l=liste())=>listeDurum(l)??(veri.ayar.yeniDurum==='oto'?(tur==='M'?1:0):+veri.ayar.yeniDurum);
// Rozet U/S yerine açıkça yazar (kullanıcının isteği, her ekranda). Kapalı kutu yalnızca sette olur.
const kutuda=()=>veri.ayar.gorunum==='gorsel',kapaliKutu=u=>kutuda()&&u.tur==='S'&&!u.durum;
const rozetMetin=u=>V.durumYazi(u.tur,u.durum);
const listeFoto=u=>foto(u,u.renk||0,kapaliKutu(u));
const durumEtiket=u=>h('span.durum'+(u.durum?'':'.sifir'),{title:durumAd(u.durum),'aria-label':durumAd(u.durum)},rozetMetin(u));
// Listedeki rozet: dokununca ürün öbür duruma geçer. Satılmış üründe yalnızca yazıdır.
const rozetYaz=(b,u)=>{const y=durumAd(u.durum)+', '+durumAd(1-u.durum).toLocaleLowerCase('tr')+' yap';b.className='durum'+(u.durum?'':' sifir');b.title=y;b.setAttribute('aria-label',y);b.textContent=rozetMetin(u);return b;};
const rozet=u=>satildiMi(u)?durumEtiket(u):rozetYaz(h('button',{onclick:e=>{e.stopPropagation();rozetCevir(u).catch(x=>hata(x.message));}}),u);
// Ürünün BrickLink sayfası; parçada renk de seçili gelir
const blSayfa=u=>!fiyatsiz(u)&&h('a.blsayfa',{href:'https://www.bricklink.com/v2/catalog/catalogitem.page?'+u.tur+'='+encodeURIComponent(u.kod)+(u.renk?'&idColor='+u.renk:''),target:'_blank',rel:'noopener noreferrer'},'BrickLink\'te aç',ikon(I.sag));
// sunucudaki gibi tam fiyat tablosu: son 6 ay ve şu an satışta, sıfır ve ikinci el
// sec verilirse (ekleme penceresi) tutarlar düğmedir: dokununca Satış'a yazılır
function fiyatTablo(u,sec){
 const kutu=h('div.fiyattablo'+(sec?'.secilir':''),{},h('small',{},'Fiyat tablosu geliyor…')),s=v=>v>0?v.toLocaleString('tr-TR',{maximumFractionDigits:v<100?2:0}):'—',n=v=>(v||0).toLocaleString('tr-TR');
 Promise.allSettled([0,1].map(d=>durumFiyati(u,d))).then(r=>{
 const f=r.map(x=>x.status==='fulfilled'?V.gecerli(x.value):null);if(!f.some(Boolean)){kutu.replaceChildren();return;}
 const satir=(d,k)=>{const x=f[d]?.[k];return h('tr'+(u.durum===d?'.secilisatir':''),{},h('th',{scope:'row'},d?'İkinci el':'Sıfır'),(x?[n(x.adet)+(x.ilan?' ('+n(x.ilan)+')':''),...[x.min,x.duz,x.ort,x.max].map(v=>sec&&v>0?h('button',{type:'button',title:'Satışa yaz','aria-label':tam(v)+', satışa yaz',onclick:()=>sec(v)},s(v)):s(v))]:['—','—','—','—','—']).map(y=>h('td',{},y)));},baslik=y=>h('tr.ara2',{},h('th',{colSpan:6},y));
 kutu.replaceChildren(h('h3',{},'Fiyat tablosu'),h('div.kaydir',{},h('table',{},h('thead',{},h('tr',{},['TL','Adet (ilan)','En az','Ort.','Ağırlıklı','En çok'].map(y=>h('th',{scope:'col'},y)))),h('tbody',{},baslik('Şu an satışta'),satir(0,'satista'),satir(1,'satista'),baslik('Son 6 ayda satılan'),satir(0,'satilan'),satir(1,'satilan')))));
 if(!V.blMi(veri.ayar))V.gecmis(u).then(g=>{if(g.length>1)kutu.append(h('details',{},h('summary',{},'Fiyat geçmişi ('+g.length+' gün)'),h('ul',{},g.map(y=>h('li',{},new Date(y.gun).toLocaleDateString('tr-TR')+': '+tam(y.satista||null))))));}).catch(()=>{});
 });
 return kutu;
}
// Yenileme hatası ışık penceresinde yazar, liste yerinde kalır (tazele)
const otoTazele=()=>tazele();
let tazeleniyor=false,otoHata=0;
const gelecek=new Set(); // tazele'nin sırada bekleyen, fiyatı hiç gelmemiş ürünleri: satırında "Geliyor…" yazar
const fiyatMesgul=()=>tazeleniyor||[...kontroller.values()].some(x=>!x.hata);
// Kaynak ya da anahtar değişince eski hatalar ve beklemeler kalkar, fiyat hemen sorulabilir
function fiyatSifirla(){durumBellek.clear();sorulan.clear();otoHata=0;for(const [i,x] of kontroller)if(x.hata)kontroller.delete(i);if(surenIs?.hata)surenIs=null;isikYaz();}
// Bağlantı yüzünden kalan fiyat hatası, bağlantı gelince kendiliğinden yeniden denenir. Hata bağlantı geldikten sonra düşerse
// (asılı istek geç biter) 15 saniye sonra, yine olmazsa her seferinde iki kat geç (en çok 10 dakika).
let fiyatSayac=0,fiyatBekle=15000;
function baglantiGeldi(ms=fiyatBekle){
 clearTimeout(fiyatSayac);if(!ms)fiyatBekle=15000;const p=kayit?.id;
 fiyatSayac=setTimeout(()=>{
 if(!kayit||kayit.id!==p||durdu||!es?.canli)return; // bağlı değilse canlı akış bağlanınca yeniden gelinir
 const l=[...kontroller.values(),surenIs].filter(x=>x?.hata&&x.baglanti);if(!l.length){fiyatBekle=15000;return;}
 if(ms)fiyatBekle=Math.min(600000,fiyatBekle*2);
 for(const x of l)Promise.resolve(x.tekrar()).catch(()=>{});
 },ms);
}
// Yanıtsız kalan ürün her sayfa açılışında yeniden sorulmasın
const sorulan=new Map(),yeniSoruldu=u=>Date.now()-sorulan.get(u.id)<3600e3;
// Listedeki ürünlerin sıfır ve ikinci el fiyatı birlikte istenir. API'de çağrı sınırlı olduğu için yalnızca kendi durumu.
async function cift(l,yeniden){
 const m=new Map(),al=(u,d)=>{const k=[u.tur,u.kod,u.renk||0,d].join();if(!m.has(k))m.set(k,{tur:u.tur,kod:u.kod,renk:u.renk||0,durum:d});return m.get(k);};
 const is=l.map(u=>[u,[0,1].map(d=>d===u.durum||!V.blMi(veri.ayar)?al(u,d):null)]);await fiyatla([...m.values()],yeniden);
 for(const [u,x] of is){
 const a=x[u.durum],b=x[1-u.durum];if((a||b)?.renk!==(u.renk||0))continue;sorulan.set(u.id,Date.now());if(b?.fiyat)u.diger=b.fiyat;if(!a)continue;
 fiyatIsle(u,a);
 }
}
// hepsi: elle istendi, süresi dolmamış olanlar da yenilenir. Kendiliğinden ise yalnızca fiyatı olmayan ve süresi dolan ürünler.
async function tazele(hepsi,l0=hepsi?[liste()]:veri.listeler.filter(l=>!l.teklif||l===liste())){
 await ekIs;
 if(fiyatMesgul()){if(hepsi)throw new Error('Fiyatlar zaten çekiliyor');return;}
 if(!hepsi&&Date.now()-otoHata<600e3)return;
 const p=kayit.id,a=veri.ayar,bl=V.blMi(a),sure=V.omur(a),l=l0.flatMap(x=>x.urunler).filter(u=>!satildiMi(u)&&!fiyatsiz(u)),dolan=f=>f&&Date.now()-f.alindi>sure;
 const eski=l.filter(u=>hepsi||((dolan(u.fiyat)||(u.fiyat&&(u.fiyat.kaynak==='BrickLink API')!==bl))&&!yeniSoruldu(u))),es=new Set(eski);
 const eksik=l.filter(u=>!es.has(u)&&!yeniSoruldu(u)&&(!V.gecerli(u.fiyat)||(!bl&&!V.gecerli(u.diger)))),toplam=eski.length+eksik.length;
 if(!toplam){if(hepsi)throw new Error('Fiyatı çekilecek ürün yok');return;}
 tazeleniyor=true;
 try{
 // Günlük BrickLink payı yetmeyecekse çok ürünün fiyatı kendiliğinden sorulmaz (parçalarına ayrılan set); elle yenilenebilir
 if(!hepsi&&bl&&toplam>50){const d=await V.blDurum().catch(()=>null);if(kayit.id!==p||!V.payYeter(V.cagriSay([...eksik,...eski]),d))return;}
 const k=bl?20:50,ekranda=b=>{if(sayfa==='ana'&&!yaziyor())satirlariYaz(b);};let n=0;for(const u of eksik)gelecek.add(u.id);ekranda(eksik);
 for(const [d,yeniden] of [[eksik,false],[eski,true]])for(let i=0;i<d.length;i+=k){
 if(hepsi||toplam>k)isYaz({metin:'Fiyatlar çekiliyor',biten:n,toplam});const b=d.slice(i,i+k);await cift(b,yeniden);n+=b.length;for(const u of b)gelecek.delete(u.id);if(kayit.id!==p)return;await yazVeri();ekranda(b);}

 surenIs=null;if((sayfa==='ana'||sayfa==='listeler')&&!yaziyor())ciz();else{isYaz(null);if(sayfa==='ana')satirlariYaz(liste().urunler);}
 }catch(e){if(kayit?.id!==p)return;if(!hepsi)otoHata=Date.now();isYaz({hata:e.message+' Kayıtlı fiyatlar gösteriliyor.',baglanti:e.baglanti,tekrar:()=>{if(fiyatMesgul()){baglantiGeldi();return;}if(!hepsi)otoHata=0;isYaz(null);return tazele(hepsi,l0);}});if(e.baglanti)baglantiGeldi();}finally{tazeleniyor=false;if(gelecek.size){gelecek.clear();if(kayit?.id===p&&sayfa==='ana')satirlariYaz(liste().urunler);}if(surenIs&&!surenIs.hata)isYaz(null);}
}

// ---- Tara
// Art arda: liste seç → çek → onayla → kamera kendiliğinden sıradaki ürüne geçer.
// ekler: bu oturumda katalogdan ve taramadan eklenenler (seriKutu), en yeni önce: {lid,uid,iz,tara}. taraOturum: bu taramada eklenenleri ayırır. kuyruk: birlikte seçilen fotoğraflardan bekleyenler, kamerali: onaydan sonra kamera yeniden açılsın
// tur: ne taranıyor (O: Otomatik, türü bilmeden; M, S, P). parcadan: figür, kafasından ya da gövdesinden bulunuyor
let parcadan=false;
const bosTarama=(tur='O',not='')=>({tur,url:'',adaylar:null,not,sec:0});
let akis=null,akisVideo=null,kameraIs=null,tarama=bosTarama(),taramaNo=0,ekler=[],taraOturum=1,kuyruk=[],kamerali=false;
// Kamera takılı değilse (kameraYok) ya da açılamadıysa (kameraRed) baş düğme Fotoğraf seç olur
let kameraYok=false,kameraRed=false,kameraSayi=0,kameraSec={facingMode:'environment'};
async function kameraBak(){
 const d=await navigator.mediaDevices?.enumerateDevices?.().catch(()=>null),yok=!d?.some(x=>x.kind==='videoinput');kameraSayi=d?.filter(x=>x.kind==='videoinput').length||0;if(yok===kameraYok)return;
 kameraYok=yok;if(sayfa==='tara'&&!tarama.url&&!akis)ciz();
}
function kameraKapat(){akis?.getTracks().forEach(t=>t.stop());akis=null;if(akisVideo)akisVideo.srcObject=null;akisVideo=null;}
// Safari'de ikinci istek ilk görüntüyü keser: aynı anda tek istek
const kameraAc=()=>kameraIs??=kameraIste().finally(()=>{kameraIs=null;});
async function kameraIste(){
 if(!navigator.mediaDevices?.getUserMedia)throw new Error('Burada kamera açılamıyor. Fotoğraf seç.');
 let s;try{s=await navigator.mediaDevices.getUserMedia({video:{...kameraSec,width:{ideal:1280}}});}catch(e){kamerali=false;kameraRed=true;if(sayfa==='tara'&&!tarama.url)ciz();throw new Error(e?.name==='NotReadableError'?'Kamera başka bir uygulamada açık olabilir. Onu kapat ya da fotoğraf seç.':e?.name==='NotFoundError'?'Kamera bulunamadı. Fotoğraf seç.':'Kamera açılamadı. İzin ver ya da fotoğraf seç.');}
 if(sayfa!=='tara'||akis||document.hidden){s.getTracks().forEach(t=>t.stop());return;}
 akis=s;kamerali=true;kameraRed=kameraYok=false;if(tarama.not.startsWith('Kamera durdu'))tarama.not='';
 // Tek video öğesi: sayfa yeniden çizilince yenisi açılmaz
 akisVideo=h('video',{autoplay:true,muted:true,playsInline:true,srcObject:s});
 // Arama gelince ya da başka uygulama kamerayı alınca donuk kare kalmasın
 const iz=s.getVideoTracks()[0],kapandi=()=>{if(akis!==s)return;clearInterval(otoSayac);kameraKapat();if(sayfa==='tara'){if(!tarama.url)tarama.not='Kamera durdu. Yeniden aç.';ciz();}};
 iz?.addEventListener('ended',kapandi);iz?.addEventListener('mute',()=>setTimeout(()=>{if(iz.muted)kapandi();},1500));
 // Kamera sayısı izin verildikten sonra tam görünür
 kameraSayi=(await navigator.mediaDevices.enumerateDevices().catch(()=>[])).filter(x=>x.kind==='videoinput').length;if(akis===s)ciz();
}
// Telefonda ön ve arka kamera arasında geçer; yönü belli olmayan (bilgisayar) kameralarda sıradakine. Açılmazsa eskisine döner.
async function kameraCevir(){
 if(!akis)return;const once=kameraSec,a=akis.getVideoTracks()[0]?.getSettings?.()||{};
 if(a.facingMode)kameraSec={facingMode:a.facingMode==='user'?'environment':'user'};
 else{const l=(await navigator.mediaDevices.enumerateDevices()).filter(x=>x.kind==='videoinput');if(l.length<2)throw new Error('Başka kamera yok');kameraSec={deviceId:{exact:l[(l.findIndex(x=>x.deviceId===a.deviceId)+1)%l.length].deviceId}};}
 clearInterval(otoSayac);kameraKapat();
 try{await kameraAc();}catch{kameraSec=once;await kameraAc();throw new Error('Öbür kamera açılamadı');}
}
// Yeniden çizmek, fotoğraftaki konum gibi gizli bilgileri de siler.
async function kucult(b){
 // <img>: Safari'nin createImageBitmap'i fotoğrafın dönüklüğünü yok sayabiliyor (WebKit 237895)
 const m=h('img',{src:URL.createObjectURL(b)});
 try{
 await m.decode().catch(()=>{throw new Error('Bu resim açılamadı');});
 const o=Math.min(1,1024/Math.max(m.naturalWidth,m.naturalHeight)),c=h('canvas',{width:Math.round(m.naturalWidth*o),height:Math.round(m.naturalHeight*o)}),g=c.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(m,0,0,c.width,c.height);
 return await new Promise(ok=>c.toBlob(ok,'image/jpeg',.88));
 }finally{URL.revokeObjectURL(m.src);}
}
async function izinAl(){
 if(veri.ayar.izin)return true;
 const r=await onay('Fotoğraf Brickognize\'a gönderilecek','Ürünü tanımak için fotoğraf brickognize.com\'a gider. Şartlarına göre Brickognize yüklenen fotoğrafı saklayabilir, paylaşabilir ve yapay zekâ eğitiminde kullanabilir. Yalnızca ürünü çek; kişi, adres veya belge görünmesin.','Kabul ediyorum');
 if(r){veri.ayar.izin=true;await yazVeri();}
 return !!r;
}
async function tara(blob){
 if(!await izinAl()){kuyruk=[];return;}
 const no=++taramaNo,k=await kucult(blob),tur=tarama.tur;if(no!==taramaNo)return;
 if(tarama.url)URL.revokeObjectURL(tarama.url);
 tarama={...bosTarama(tur,'Ürün aranıyor…'),url:URL.createObjectURL(k)};ciz();
 const durum=m=>{if(no!==taramaNo)return;tarama.not=m;if(sayfa==='tara')ciz();};
 let a;try{a=await V.taramaBagla(await V.tani(k,tur));}catch(e){if(no===taramaNo)tarama.adaylar=[];durum(e.message);return;}
 if(no!==taramaNo)return;
 // Katalogda olmayan kod: kullanıcı doğrusunu seçene kadar esiz, fiyatı sorulmaz
 a=a.map(x=>{const y={...x,renk:0,durum:ilkDurum(x.tur),...(x.kesin?{}:{esiz:true}),...(x.tur==='P'?{renksiz:true}:{})};if(y.renksiz)return y;
 // Karışık listede ürün zaten duruyorsa onun durumuyla gelir, adedi artsın
 if(!aynisi(y,liste(),y.durum))y.durum=aynisi(y,liste())?.durum??y.durum;return y;});tarama.adaylar=a;
 if(!a.length){
 if(veri.ayar.oto&&akis&&seriVar()&&!kuyruk.length&&sayfa==='tara'){boslar=[otoKare,...boslar].filter(Boolean).slice(0,5);await siradaki('Eşleşme yok. Ürünü düzelt ya da değiştir.');return;}
 durum('Eşleşme yok. Düz zeminde, tek ürünle tekrar dene.');return;}
 if(a.every(fiyatsiz)){durum('');return;}
 tarama.fiyatta=true;durum('Fiyatlar geliyor…');
 // API çağrısı günlük sınırlı: yalnızca seçili adayın fiyatı sorulur
 const t=tarama;try{await fiyatla(V.blMi(veri.ayar)?a.slice(0,1):a);t.fiyatta=false;durum('');}catch(e){t.fiyatta=false;durum('Fiyat alınamadı: '+e.message);}
}
// Oto çekim: ilk onaydan sonra kamera görüntüsü değişip sabitlenince kendisi çeker.
// Görüntü 32x24 griye indirilip karşılaştırılır. boslar: eşleşmeyen ya da atlanan kareler; aynısı yeniden gönderilmez.
let otoSayac=0,otoKare=null,boslar=[],otoDegisti=false;
function kareAl(v){
 const c=h('canvas',{width:32,height:24}),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(v,0,0,32,24);
 const d=g.getImageData(0,0,32,24).data,y=[];for(let i=0;i<d.length;i+=4)y.push(d[i]*.3+d[i+1]*.59+d[i+2]*.11);
 const o=y.reduce((a,b)=>a+b,0)/y.length;return y.map(x=>x-o);
}
const kareFark=(a,b)=>a.reduce((t,x,i)=>t+(Math.abs(x-b[i])>22),0)/a.length;
function otoBasla(vid,cek){
 let son=null,sabit=0,mesgul=false;
 otoSayac=setInterval(async()=>{
 if(mesgul||!vid.isConnected||!vid.videoWidth||document.querySelector('dialog'))return;
 const k=kareAl(vid),oynadi=!son||kareFark(k,son)>.015;son=k;sabit=oynadi?0:sabit+1;
 if(!otoKare||kareFark(k,otoKare)>.03)otoDegisti=true;
 const bos=boslar.some(b=>kareFark(k,b)<.02),p=document.querySelector('.taranot'),m=!otoDegisti||bos?'Oto: yeni ürünü koy.':'Oto: sabit tut, çekiliyor…';
 if(p&&p.textContent!==m&&(otoDegisti||!tarama.not))p.textContent=m;
 if(!otoDegisti||bos||sabit<4)return;
 mesgul=true;try{await cek();}catch(e){hata(e.message);}finally{mesgul=false;}
 },300);
}
const atla=()=>{if(otoKare)boslar=[otoKare,...boslar].slice(0,5);return siradaki();};
// Figür tanınmadıysa: kafası ya da gövdesi tek başına taranır, o parçanın olduğu figürler gelir
const parcadanBul=dene(async()=>{parcadan=true;kuyruk=[];tarama.tur='P';await siradaki('Figürün kafasını ya da gövdesini tek başına koy.');});
const parcadanDugme=y=>h('button.parcadan',{onclick:parcadanBul},ikon(I.ara),y);
// Onaydan ya da atlamadan sonra: bekleyen fotoğraf varsa o, yoksa kamera
async function siradaki(not=''){
 taramaNo++;if(tarama.url)URL.revokeObjectURL(tarama.url);tarama=bosTarama(tarama.tur,not);
 while(kuyruk.length)try{return await tara(kuyruk.shift());}catch(e){hata(e.message);}
 if(sayfa!=='tara')return;if(akis?.getVideoTracks()[0]?.muted)kameraKapat();ciz();if(kamerali&&!akis)await kameraAc();
}
async function onayla(a,l=liste(),x={}){
 const p=kayit.id,u=await ekle(a,l,x,a.secildi);
 // Fiyat beklenmeden eklendiyse arkadan tamamlanır
 if(!fiyatsiz(u))cift([u],false).then(async()=>{if(kayit.id!==p)return;await yazVeri();seriYaz();}).catch(()=>{});
 await siradaki('Eklendi: '+u.ad+(u.adet>1?' (listede '+u.adet+' adet oldu)':'')+'. Sıradaki ürünü koy.');
}
// Eklenenler, ürün başına bir satır. Listeden silinmiş ya da satılmış olan görünmez
const seriVar=()=>ekler.some(x=>x.tara===taraOturum);
function ekGrup(l){
 const m=new Map();for(const e of l){const g=m.get(e.uid);if(g){g.n+=e.iz.adet;continue;}const li=veri.listeler.find(x=>x.id===e.lid),u=li?.urunler.find(x=>x.id===e.uid&&!satildiMi(x));if(u)m.set(e.uid,{u,l:li,n:e.iz.adet,son:e});}
 return [...m.values()];
}
// Son ekleme geri alınır: yalnızca o seferde eklenen adet düşer
async function seriGeri(x){
 V.ekleGeri(x.l,x.son.iz);ekler=ekler.filter(y=>y!==x.son);await yazVeri();if(tarama.not.startsWith('Eklendi'))tarama.not='';seriYaz();eklemeDegisti();
 const p=document.querySelector('.taranot');if(p)p.textContent=tarama.not;
}
const seriYaz=()=>{for(const e of document.querySelectorAll('.seri'))e.replaceWith(seriKutu(e.dataset.yer));};
// yer: 'tara' (bu taramada eklenenler) ya da 'katalog' (bu oturumda son eklenenler)
function seriKutu(yer='tara'){
 const tara=yer==='tara',l=ekGrup(tara?ekler.filter(x=>x.tara===taraOturum):ekler),n=l.reduce((t,x)=>t+x.n,0),top=l.reduce((t,x)=>t+(blFiyat(x.u)||0)*x.n,0);
 return h('section.seri',{'data-yer':yer},n>0&&h('div.bas2',{},h('h2',{},(tara?'Eklenenler (':'Son eklenenler (')+n+')',top>0&&h('small',{},lira(top))),tara&&h('button',{onclick:()=>git('ana')},'Bitir')),
 (tara?l:l.slice(0,8)).map(x=>h('div.serisatir',{},foto(x.u),h('div.kim',{},h('b',{},x.u.ad),h('small',{},[x.u.kod,x.u.renkAd,durumAd(x.u.durum),x.n>1&&x.n+' adet',x.l!==liste()&&tamAd(x.l)].filter(Boolean).join(' · '))),h('b',{},blFiyat(x.u)?lira(blFiyat(x.u)):'—'),simge(I.kapat,x.u.ad+' eklemesini geri al',dene(()=>seriGeri(x))))));
}
// ---- Liste seçme ve oluşturma
async function adDegistir(l){const y=await sor('Liste adı','Yeni ad',l.ad);if(y){l.ad=y;await yazVeri();ciz();}}
// Bütün listeler: dokununca açılır. sec verilirse (Tara) liste yalnızca hedef olur.
function listeSecici(capa,sec=listeAc){tabaka('Listeler',kapat=>{const satir=l=>{
 const t=toplamlar(l);
 return h('div.ls',{},h('button.secenek',{'aria-current':l===liste()?'true':null,onclick:dene(async()=>{kapat();await sec(l);})},h('span',{},h('b',{},adYaz(l)),h('small',{},t.adet+' ürün'+(l.istek?firsatYazi(l):''))),h('span.deger',{},lira(t.bl))),simge(I.kalem,l.ad+': adını değiştir',dene(async()=>{kapat();await adDegistir(l);})));},yeni=(y,teklif)=>secenek(kapat,I.arti,y,'',async()=>{const l=await yeniListe(teklif);if(l)await sec(l);}),t=teklifler();
 return [...listeler().map(satir),t.length>0&&h('h3.tekbas',{},'Teklifler'),...t.map(satir),istekler().length>0&&h('h3.tekbas',{},'İstekler'),...istekler().map(satir),ayrac(),yeni('Yeni liste'),yeni('Yeni teklif',true),secenek(kapat,I.liste,'Listeleri yönet','Kopyala, dışa aktar, sil',()=>git('listeler'))];},capa);}
async function yeniListe(teklif){
 const ad=await(teklif?sor('Yeni teklif','Kimin için?'):sor('Yeni liste','Liste adı'));if(!ad)return null;
 const l={id:crypto.randomUUID(),ad,...(teklif?{teklif}:{}),urunler:[]};veri.listeler.push(l);await yazVeri();return l;
}
async function listeAc(l){veri.aktif=veri.listeler.indexOf(l);listeSifirla();await yazVeri();git('ana');}
const yeniAc=teklif=>dene(async()=>{const l=await yeniListe(teklif);if(l)await listeAc(l);});
function istekListe(){let l=istekler()[0];if(!l){l={id:crypto.randomUUID(),ad:'İstek listem',istek:true,urunler:[]};veri.listeler.push(l);}return l;}
const istekAc=()=>listeAc(istekListe());
// Ürün penceresindeki düğme: istek listesine koyar, yeniden basınca çıkarır; ikisi de geri alınır
async function istekDegis(u,renk){
 const p0=kayit.id,l=istekListe(),x=listelik(u,renk,ilkDurum(u.tur)),k=istekAnahtar(x),i=l.urunler.findIndex(y=>istekAnahtar(y)===k);let geri;
 if(i>=0){const [e]=l.urunler.splice(i,1);geri=()=>l.urunler.splice(Math.min(i,l.urunler.length),0,e);}else{const {iz}=V.ekle(x,l);geri=()=>V.ekleGeri(l,iz);}
 await yazVeri();geriBildir(u.kod+(i>=0?' istek listenden çıktı':' istek listene eklendi'),async()=>{if(kayit.id!==p0||!veri.listeler.includes(l))return;geri();await yazVeri();});
}
// Listedeki ürünün eksik parçaları: Parçalar sayfası bununla okur ve yazar
function eksikBag(u,l,kip=false){
 const p0=kayit.id,bul=()=>kayit.id===p0&&veri.listeler.includes(l)?l.urunler.find(x=>x.id===u.id):null;
 return {kip,adet:()=>bul()?.adet||1,oku:()=>bul()?.eksik,yaz:async e=>{const x=bul();if(!x)return;if(e)x.eksik=e;else delete x.eksik;await yazVeri();},
 // İstekte zaten duran kadarı yeniden eklenmez
 istek:async()=>{const e=bul()?.eksik||[],w=istekListe(),iz=[];for(const y of e){const k=istekAnahtar(y),n=y.adet-w.urunler.filter(z=>istekAnahtar(z)===k).reduce((t,z)=>t+z.adet,0);if(n>0)iz.push(V.ekle({...y,kategori:'',durum:u.durum},w,{adet:n}).iz);}
 if(!iz.length)return ['Eksikler zaten istek listende',null];await yazVeri();return [iz.length+' çeşit istek listene eklendi',async()=>{if(kayit.id!==p0||!veri.listeler.includes(w))return;for(const z of iz.reverse())V.ekleGeri(w,z);await yazVeri();}];}};
}
// BL fiyatı hedefe inen istek listede öne çıkar; bildirim çıkmaz
const firsatMi=u=>O.firsatMi(u,blFiyat(u)),firsatSay=l=>l.urunler.filter(firsatMi).length,firsatYazi=l=>{const n=firsatSay(l);return n?' · '+n+' tanesi hedefin altında':'';};
async function hedefListe(baslik,evet){
 const d=listeler().filter(x=>x!==liste()),s=h('select',{},d.map((x,i)=>h('option',{value:String(i)},x.ad)),h('option',{value:'yeni'},'+ Yeni liste'));
 const n=await pencere(baslik,h('label',{},'Liste',s),[['Vazgeç',null],[evet,()=>s.value,'ana']]);if(n==null)return null;
 return n==='yeni'?yeniListe():d[+n];
}
const {aynisi}=V;
// x: {adet, alis, satis, not…} (V.ekle). secildi: durumu kullanıcı seçtiyse listenin durumuna çevrilmez
async function ekle(a,hedef=liste(),x={},secildi=false){
 if(!secildi)cevir(a,listeDurum(hedef));
 const {u,iz}=V.ekle(a,hedef,x);ekler=[{lid:hedef.id,uid:u.id,iz,tara:sayfa==='tara'?taraOturum:0},...ekler].slice(0,100);
 await yazVeri();
 return u;
}
// ---- Renkler. Ad ve gerçek renk (rgb) bir kez sorulur, bellekte durur; listeye yalnız renk numarası ve adı yazılır
let renkListe=[],renkIs=null,renkSoruldu=0,sonRenk=null;const rgb=new Map();
const renkYukle=()=>renkIs??=V.renkler().then(l=>{
 if(!l.length)renkIs=null;renkListe=V.renkSirala(l.filter(x=>x[0]>0));for(const x of l)rgb.set(x[0],x[2]);for(const e of document.querySelectorAll('.renkkare'))kareBoya(e);return renkListe;}).catch(e=>{renkIs=null;throw e;});
const kareBoya=e=>{const r=rgb.get(+e.dataset.renk),v=/^[0-9a-f]{6}$/i.test(r||'');e.classList.toggle('bilinmez',!v);e.style.backgroundColor=v?'#'+r:'';};
// Renk karesi tek başına durmaz, yanında hep adı yazar
function renkKare(no){
 const e=h('span.renkkare',{'data-renk':no,'aria-hidden':'true'});kareBoya(e);if(!renkIs&&Date.now()-renkSoruldu>60000){renkSoruldu=Date.now();renkYukle().catch(()=>{});}return e;
}
// Renk seçme penceresi. bilinen: [[no, ad, , kare no?]] ya da onu getirecek söz; yalnız bunlar görünür. hepsi: parçanın renkleri bilinmiyorsa bütün renkler. bos: "renk seçilmesin" satırı
function renkAc({bilinen=[],secili=null,sec,hepsi=true,bos}){tabaka('Renk',kapat=>{
 const soz=bilinen?.then&&bilinen;if(soz)bilinen=[];const butun=()=>hepsi&&!soz2&&!bilinen.length;let soz2=soz;
 const ara=h('input',{type:'search',placeholder:'Renk ara','aria-label':'Renk ara',autocomplete:'off',autofocus:matchMedia('(pointer:fine)').matches,oninput:()=>kur()}),kutu=h('div.renkliste'),durum=h('p.renknot',{role:'status'});let not='';
 const dugme=x=>h('button.renksec',{type:'button','aria-pressed':String(secili!=null&&String(x[0])===String(secili)),onclick:()=>{kapat();sec([x[0],x[1]]);}},renkKare(x[3]??x[0]),h('span',{},x[1]));
 const kur=()=>{
 const b=V.renkAra(bilinen,ara.value),t=butun()?V.renkAra(renkListe,ara.value):[],baslik=y=>h('h3',{},y);
 kutu.replaceChildren(...[bos&&!ara.value&&h('button.renksec',{type:'button','aria-pressed':String(secili==null),onclick:()=>{kapat();sec(null);}},h('span',{},bos)),...b.map(dugme),...(t.length?[baslik('Bu parçanın renkleri bilinmiyor, bütün renkler'),...t.map(dugme)]:[])].filter(Boolean));
 durum.textContent=ara.value&&!b.length&&!t.length?'Bu adda renk yok':not;};
 const gez=e=>{
 const l=[...kutu.querySelectorAll('button')],i=l.indexOf(e.target);if(e.key==='Enter'&&e.target===ara){e.preventDefault();if(ara.value.trim())l[0]?.click();return;}
 const d={ArrowDown:1,ArrowUp:-1}[e.key];if(!d||!l.length||i<0&&d<0)return;e.preventDefault();(l[i+d]||(i+d<0?ara:l[i])).focus();};
 const butunAl=()=>{not='';if(butun()&&!renkListe.length){not='Bütün renkler geliyor…';renkYukle().then(()=>{not='';kur();},e=>{not=e.message;kur();});}ara.hidden=!butun()&&bilinen.length<9;kur();};
 if(soz){not='Renkler geliyor…';kur();soz.catch(()=>[]).then(l=>{bilinen=l;soz2=null;butunAl();});}else butunAl();
 return h('div.renkpencere',{onkeydown:gez},ara,durum,kutu);
});}
// Form alanı: seçili rengin karesi ve adı. bilinen(): parçanın renkleri
function renkAlan(deger,bilinen,degis){
 const b=h('button.renkdugme',{type:'button','aria-haspopup':'dialog',onclick:()=>renkAc({bilinen:bilinen(),secili:deger?.[0],sec:r=>{e.koy(r);degis(r);}})}),e=h('div.renkalan',{},h('span',{'aria-hidden':'true'},'Renk'),b);
 e.koy=r=>{deger=r;b.replaceChildren(...[r&&renkKare(r[0]),h('span',{},r?r[1]||'Renk '+r[0]:'Renk seç'),ikon(I.asagi)].filter(Boolean));b.setAttribute('aria-label','Renk: '+(r?r[1]:'seçilmedi'));};e.koy(deger);return e;
}
const tarihYazi=f=>'Çekildiği tarih: '+new Date(f.alindi||f.tarih).toLocaleString('tr-TR',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
// Katalog ayrıntısında fiyatın altındaki açıklama
const fiyatNotu=a=>{const f=V.gecerli(a.fiyat),ht=fiyatHata.get(a);return ht?'Yenilenemedi: '+ht+(f?' '+tarihYazi(f):''):f?durumAd(a.durum)+' · 6 ayda satılan '+tam(f.satilan.ort||null)+' · '+tarihYazi(f):a.yok?'BrickLink\'te bulunamadı':a.hata||'Fiyat bekleniyor…';};
// Taramanın başı: birden fazla liste varsa hangisine ekleneceği sorulur. Seçilen liste açık liste olur.
async function hedefSec(l){
 veri.aktif=veri.listeler.indexOf(l);listeSifirla();
 // Durumunu kullanıcının seçmediği adaylar yeni listenin durumuna geçer
 const t=tarama,a=t.adaylar?.[t.sec];for(const x of t.adaylar||[])if(!x.secildi)cevir(x,listeDurum(l));
 await yazVeri();ciz();if(a)adayFiyati(t,a);if(kamerali&&!akis)await kameraAc();}
// Katalogda kodu bulunmayan aday: yakın kayıtlardan biri seçilir. Seçilmeden eklenirse fiyatı sorulmaz.
function oneriler(a){
 const sec=o=>dene(async()=>{
 const t=tarama,x=t.adaylar[t.sec]={...a,tur:o.tur,kod:o.kod,ad:o.ad,kategori:o.kategori,gorsel:'',renk:0,resimRenk:o.renk||0,renksiz:o.tur==='P',durum:ilkDurum(o.tur),kesin:true,oneriler:[],fiyat:null,diger:null};if(a.secildi)x.durum=a.durum;delete x.esiz;delete x.yok;ciz();
 await fiyatla([x]);if(tarama===t&&sayfa==='tara')ciz();});
 return h('div.oneriler',{},h('p',{},a.hata?a.hata+(a.renksiz?'':' Bu hâliyle eklenirse fiyatı sorulmaz.'):a.oneriler.length?'Bu kod katalogda yok. Hangisi olduğunu seç:':'Bu kod katalogda yok. '+(a.renksiz?'Katalogda ara ya da yeniden çek.':'Katalogda ara ya da bu hâliyle ekle, fiyatı sorulmaz.')),
 a.oneriler.map(o=>h('button.secenek',{onclick:sec(o)},foto(o),h('span',{},o.ad,h('small',{},[o.kod,o.kategori,o.yil].filter(Boolean).join(' · '))))));
}
// Seçili adayın o anki durumunun fiyatı yoksa sorulur
function adayFiyati(t,a){
 const d=a.durum;if(fiyatsiz(a)||V.gecerli(a.fiyat))return;
 durumFiyati(a,d).then(f=>{if(f&&a.durum===d){a.fiyat=f;if(tarama===t&&sayfa==='tara')ciz();}}).catch(()=>{});
}
// Kullanıcının taramada seçtiği durum: ürün listeye bununla eklenir, listenin durumuna çevrilmez
function adaySec(t,a,d){
 a.secildi=true;cevir(a,d);ciz();document.querySelector('.karar .durumsec [aria-pressed=true]')?.focus({preventScroll:true});adayFiyati(t,a);
}
// Taranan parçanın rengi fotoğraftan bilinmez: katalog ayrıntısında seçilir, sonra tarama sürer
const parcaEkle=a=>tabaka('Listeye ekle',kapat=>katalogDetay({tur:'P',kod:a.kod,ad:a.ad,kategori:a.kategori,yil:null,renk:a.resimRenk||0,renkler:[]},{kapat,eklendi:async(u,l,x)=>{
 if(l!==liste()){veri.aktif=veri.listeler.indexOf(l);listeSifirla();}await onayla({...u,secildi:true},l,x);}}));
// Parça taranırken katalog da parçalarla açılır
function katalogdaAra(){if((tarama.adaylar?.[tarama.sec]?.tur||tarama.tur)==='P'&&katalog.tur!=='P')katalogTur('P');else git('katalog');}
function karsilastir(){
 // Otomatik'te türler karışık gelebilir: hangisi olduğu tahmindir, puanlar da türler arasında karşılaştırılmaz, bu yüzden yazılmaz
 const t=tarama,a=t.adaylar[t.sec],karisikTur=new Set(t.adaylar.map(x=>x.tur)).size>1,var_=!a.renksiz&&aynisi(a,liste(),a.durum),ekleDugme=a.renksiz?h('button',{onclick:()=>parcaEkle(a)},ikon(I.arti),'Listeye ekle'):h('button'+(a.kesin?'.ana':''),{onclick:dene(()=>onayla(a))},ikon(I.tik),var_?'Ekle, adet '+(var_.adet+1)+' olsun':a.kesin?'Bu, listeye ekle':'Bu hâliyle ekle'),katalogda=h('button'+(a.kesin?'':'.ana'),{onclick:katalogdaAra},ikon(I.ara),'Katalogda ara'),setDugme=setlerdeMi(a)&&h('button'+(a.renksiz?'.ana':''),{onclick:()=>parcadan&&a.tur==='P'?G.ac(a,null,'M'):G.ac(a)},ikon(I.kareler),parcadan&&a.tur==='P'?'Hangi figürlerde?':'Hangi setlerde?'),atlaDugme=h('button',{onclick:dene(atla)},ikon(I.yenile),kuyruk.length?'Atla':'Yeniden çek');
 return [h('div.karsi',{},h('div',{},h('small',{},'Senin fotoğrafın'),h('img.foto',{src:t.url,alt:'Senin fotoğrafın'})),h('div',{},h('small',{},karisikTur?'Tahmin: '+turAd[a.tur]:(t.tur==='O'?turAd[a.tur]+', ':a.kesin?'Katalogda, ':'Tahmin, ')+'%'+Math.round(a.skor*100)+' benzer'),foto(a,a.resimRenk??a.renk??0))),
 h('div.bulunan',{},h('h2',{},a.ad),h('small.kod',{},!a.renksiz&&durumEtiket(a),h('b.kodno',{},a.kod)),h('div.tutar',{},a.kesin&&(a.fiyat||a.yok)?fiyatMetni(blFiyat(a)):''),var_&&h('small.listede',{},'Listende '+var_.adet+' tane var'),a.renksiz&&a.kesin&&h('small',{},'Rengi listeye eklerken seçilir')),
 !a.kesin&&oneriler(a),
 h('div.karar',{},// Önce adayların fiyatı gelir; API'de öbür durumun fiyatı ancak seçilince sorulur
 !a.renksiz&&durumSec(a,a.durum,d=>adaySec(t,a,d),d=>fiyatsiz(a)?'':t.fiyatta?'…':V.blMi(veri.ayar)&&d!==a.durum&&!V.gecerli(a.diger)?'Seçince gelir':''),
 h('div.onaysatir'+(setDugme&&!a.renksiz?'.dort':''),{},!a.kesin?[katalogda,atlaDugme,!a.renksiz&&ekleDugme]:a.renksiz?[setDugme,ekleDugme,atlaDugme]:[ekleDugme,setDugme,atlaDugme,katalogda]),
 t.adaylar.length>1&&h('div',{},h('h3',{},'Bu değilse doğrusuna dokun'),karisikTur&&h('small',{},'Türü fotoğraftan kesin bilinmez.'),h('div.adaylar'+(karisikTur?'.turlu':''),{},t.adaylar.map((x,i)=>h('button',{'aria-pressed':String(i===t.sec),'aria-label':(karisikTur?turAd[x.tur]+', ':'')+x.ad,title:x.ad+' · '+x.kod,onclick:dene(async()=>{t.sec=i;ciz();if(!x.fiyat&&!fiyatsiz(x)){await fiyatla([x]);if(tarama===t&&sayfa==='tara')ciz();}})},foto(x,x.resimRenk??x.renk??0),karisikTur&&h('small',{},turAd[x.tur])))))),
 a.tur==='M'&&!a.oneriler?.length&&parcadanDugme('Doğrusu yok mu? Parçasından bul'),G.kisa(a.renksiz?{...a,renk:a.resimRenk||0}:a)];
}
function sayfaTara(){
 clearInterval(otoSayac);if($('sayfa').dataset.s!=='tara')kameraBak();
 const t=tarama,sonuc=t.adaylar?.length>0,bos=t.adaylar&&!sonuc,ariyor=t.url&&!t.adaylar;
 const ust=h('div.tarabas',{},h('button.hedef',{'aria-haspopup':'dialog',onclick:()=>listeSecici('.hedef',hedefSec)},h('span',{},h('small',{},'Eklenecek liste'),h('b',{},adYaz(liste()))),ikon(I.asagi)),h('h1.gizli',{},'Tara'),!t.url&&secimler('Ne tarıyorsun?',[['O','Otomatik'],['M','Minifigür'],['S','Set'],['P','Parça']],t.tur,s=>{t.tur=s;parcadan=false;t.not='';ciz();},'bolum'));
 const dosya=h('input',{type:'file',accept:'image/*',multiple:true,hidden:true,onchange:dene(async e=>{kuyruk=[...e.currentTarget.files];if(kuyruk.length)await siradaki();})});
 const vid=akis&&!t.url?akisVideo:null;
 // Arkadaki bulanık görüntü iPhone'da yok: aynı akış iki videoya bağlanınca donabiliyor (WebKit 194802)
 // Ekranda görünen karenin tamamı gönderilir. Kırpılmaz: dik ekranda yatay kamera figürü kesiyor, tanınmıyordu
 const cek=async()=>{
 const w=vid.videoWidth,y=vid.videoHeight;if(!w)throw new Error('Kamera hazırlanıyor');
 otoKare=kareAl(vid);otoDegisti=false;
 const c=h('canvas',{width:w,height:y});c.getContext('2d').drawImage(vid,0,0,w,y);
 await tara(await new Promise(ok=>c.toBlob(ok,'image/jpeg',.92)));
 };
 if(vid&&veri.ayar.oto&&seriVar())otoBasla(vid,cek);
 const oto=h('button.yanis',{role:'switch','aria-checked':String(!!veri.ayar.oto),title:'Onaydan sonra yeni ürünü koy, kendisi çeksin',onclick:dene(async()=>{veri.ayar.oto=!veri.ayar.oto;await yazVeri();if(sayfa==='tara'&&!tarama.url)ciz();})},ikon(I.yenile),'Oto çekim '+(veri.ayar.oto?'açık':'kapalı'));
 const fotoBas=!vid&&(kameraYok||kameraRed),sec=()=>dosya.click(),yanis=(i,y,is,ipucu=y)=>h('button.yanis',{title:ipucu,onclick:dene(is)},ikon(i),y);
 const not=[t.not,kuyruk.length&&'Sırada '+kuyruk.length+' fotoğraf daha var.'].filter(Boolean).join(' ');
 return {ust,ic:[h('div.taraduzen',{},h('div.detay',{},
 ...(sonuc?karsilastir():[h('div.kamera',{},vid?!IOS&&h('video.arka',{autoplay:true,muted:true,playsInline:true,srcObject:akis,ariaHidden:'true'}):t.url&&h('img.arka',{src:t.url,alt:''}),vid&&kameraSayi>1&&h('button.simge.cevir',{'aria-label':'Kamerayı çevir',title:'Ön / arka kamera',onclick:dene(kameraCevir)},ikon(I.cevir)),vid||(t.url?h('img',{src:t.url,alt:'Taranan fotoğraf'}):[ikon(I.kamera),h('b',{},parcadan?'Kafayı ya da gövdeyi tek başına koy':t.tur==='P'?'Tek parçayı düz zemine koy':'Tek ürünü düz zemine koy'),h('small',{},kameraYok?'Bu cihazda kamera bulunamadı':kameraRed?'Kamera açılamadı, izin gerekebilir':'Kamera kapalı')])),
 !ariyor&&(bos?h('div.onaysatir',{},h('button.ana',{onclick:dene(()=>siradaki())},ikon(I.kamera),kuyruk.length?'Sıradaki':'Yeniden çek'),h('button',{onclick:katalogdaAra},ikon(I.ara),'Katalogda ara'),h('button',{onclick:()=>dosya.click()},ikon(I.foto),'Fotoğraf seç'),/^[OM]$/.test(t.tur)&&parcadanDugme('Figürse parçasından bul'),dosya):
 h('div.cekim',{},fotoBas?yanis(I.kamera,'Kamerayı aç',kameraAc):yanis(I.foto,'Fotoğraf seç',sec,'Birden fazla fotoğraf seçebilirsin'),
 fotoBas?h('button.ana.fotosec',{title:'Birden fazla fotoğraf seçebilirsin',onclick:sec},ikon(I.foto),'Fotoğraf seç'):h('button.deklansor',{'aria-label':vid?'Çek ve tara':'Kamerayı aç',title:vid?'Çek ve tara':'Kamerayı aç',onclick:dene(vid?cek:kameraAc)},ikon(I.kamera)),oto,dosya))]).filter(Boolean),
 h('p.taranot',{role:'status'},not)),seriKutu())],sonra:()=>{vid?.play().catch(()=>{});}};
}
// ---- Ana sayfa
let secili=null,ara='',sirala='yeni',suzgec;
const bosSuzgec=()=>({goster:'',tur:'',renk:null,min:null,max:null}); // renk: [V.renkAnahtar, ad]
function listeSifirla(){ara='';secili=null;suzgec=bosSuzgec();}
listeSifirla();
const yaziyor=()=>!!document.querySelector('dialog,[data-kirli]')||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName);
// Geri alınabilir işlem: listenin önceki hâlini saklar.
async function islem(is,mesaj){
 const l=liste(),p=kayit.id,once=structuredClone(l.urunler);is(l.urunler);await yazVeri();ciz();
 yapildi(mesaj,listeGeri(p,l,once));
}
const listeGeri=(p,l,once)=>async()=>{if(kayit.id!==p||!veri.listeler.includes(l))return;
 // Arada gelen fiyatlar geri alınmaz
 const simdiki=new Map(l.urunler.map(u=>[u.id,u]));l.urunler=once.map(o=>{const c=simdiki.get(o.id);if(!c){sorulan.delete(o.id);return o;}const ayni=c.durum===o.durum;for(const k of ['not','hedef','gelen','benim'])if(!(k in o))delete c[k];if((c.renk||0)!==(o.renk||0))return Object.assign(c,o);return Object.assign(c,o,{kom:o.kom??null,fiyat:(ayni?c.fiyat:c.diger)||o.fiyat,diger:(ayni?c.diger:c.fiyat)||o.diger});});await yazVeri();ciz();};
const satildiMi=u=>u.satildi!=null;
const altYazi=u=>[u.kod,u.renkAd,u.adet>1&&u.adet+' adet',u.kategori].filter(Boolean).join(' · ');
const kar=u=>u.alis!=null&&u.satis!=null?u.satis-u.alis:null;
const lira=v=>Math.round(v).toLocaleString('tr-TR')+' TL';
// Bir listenin bütün toplamları; satılanlar ayrı sayılır.
function toplamlar(l){
 const acik=l.urunler.filter(u=>!satildiMi(u)),sat=l.urunler.filter(satildiMi),t=(d,f)=>d.reduce((a,u)=>a+(f(u)||0)*u.adet,0),n=d=>d.reduce((a,u)=>a+u.adet,0);
 return {acik,adet:n(acik),bl:t(acik,blFiyat),alis:t(acik,u=>u.alis),satis:t(acik,u=>u.satis),gelen:t(acik,u=>u.gelen),benim:t(acik,u=>u.benim),hedef:t(acik,u=>u.hedef),kar:t(acik,kar),karli:acik.some(u=>kar(u)!=null),satilan:n(sat),gelir:t(sat,u=>u.satildi)};
}
// PC'de liste: BrickLab görünümünde satırlar, PC'nin sütun düzeni. Cost yerine Alış, yanında Satış.
const tabloMu=()=>pc.matches&&veri.ayar.gorunum!=='gorsel';
const kurus=v=>v==null?'—':v.toLocaleString('tr-TR',{maximumFractionDigits:2});
const agirlikli=()=>liste().urunler.some(u=>u.agirlik);
// Listede Alış, Satış; teklifte yerlerinde Gelen teklif ve Benim teklifim durur (stil.css'te alis ve satis gibi)
const fiyatAlan=()=>liste().istek?[['hedef','Hedef',u=>u.hedef]]:liste().teklif?[['gelen','Gelen teklif',u=>u.gelen],['benim','Benim teklifim',u=>u.benim]]:[['alis','Alış',u=>u.alis],['satis','Satış',u=>u.satis]];
const alanSinif=a=>({gelen:'alis',benim:'satis',hedef:'satis'}[a]||a);
// [alan, başlık, değer]; telefonda aynı satır kart gibi görünür (stil.css)
// Renk sütunu yalnız listede renkli parça varken durur; yer yoksa renk kodun yanında yazar
const renkSutunu=()=>tabloMu()&&(enli.matches||!(genis.matches&&secili))&&liste().urunler.some(u=>u.renk);
// Not sütunu geniş ekranda durur; yer yoksa ve telefonda satırın altında kendi şeridinde yazar
const notSutunu=()=>tabloMu()&&(enli.matches||genis.matches&&!secili);
const renkYazi=u=>u.renk?[renkKare(u.renk),h('span',{},u.renkAd||'Renk '+u.renk)]:null;
const sutunlar=()=>[['ad','Ürün',u=>u.ad],renkSutunu()&&['renk','Renk',u=>u.renk?u.renkAd||'Renk '+u.renk:null],['us','Durum',u=>rozetMetin(u)],['adet','Adet',u=>u.adet],agirlikli()&&['agirlik','Ağırlık',u=>u.agirlik?u.agirlik*u.adet:null],['bl','BL',blFiyat],...fiyatAlan(),notSutunu()&&['not','Not',u=>u.not||null]].filter(Boolean);
let sutunSira=null; // {alan,yon}: başlığa basılınca
const satirBaslik=l=>h('div.tablobas',{},h('span'),l.map(([a,y])=>h('button.sutun-'+alanSinif(a),{title:'Sırala','aria-label':y+' sütununa göre sırala',onclick:()=>{sutunSira=sutunSira?.alan!==a?{alan:a,yon:1}:sutunSira.yon===1?{alan:a,yon:-1}:null;anaDoldur();}},y+(sutunSira?.alan===a?(sutunSira.yon===1?' ▲':' ▼'):''))));
// Fiyatın yanında kaynağı yazmaz, yalnızca tutar
function fiyatHucre(u){
 const f=blFiyat(u),s=satildiMi(u),bekler=!s&&(gelecek.has(u.id)||!!kontroller.get(liste().id)?.bekleyen.has(u.id)),e=h('span.fiyat'+(bekler?'.eski':''),bekler?{title:'Fiyat yeniden soruluyor'}:{});
 // İlan yok: BrickLink'ten yanıt geldi ama bu durumda satılan yok
 const v=s?u.satildi:f,tutar=v==null?(bekler?'Geliyor…':u.fiyat?'İlan yok':'Fiyat yok'):kurus(s||tabloMu()?v:Math.round(v));
 e.append(h('b'+(v==null?'.yok':''),{},tutar,v!=null&&h('span.tel',{},' TL')),s?h('small',{},'satıldı'):h('small.bletiket',{},'BL'));
 const ht=!s&&!bekler&&fiyatHata.get(u);if(ht){e.title='Fiyat yenilenemedi: '+ht;e.classList.add('sorunlu');e.append(h('span.gizli',{},e.title));}return e;
}
// Listede sağ üstteki çöp kutusu: sormadan siler, birkaç saniye "Geri al" durur. Yalnız silinen ürün geri gelir, sonra yapılanlar kalır.
const hizliSil=u=>dene(async()=>{
 const l=liste(),p=kayit.id,i=l.urunler.findIndex(x=>x.id===u.id);if(i<0)return;const [x]=l.urunler.splice(i,1);if(secili===x.id)secili=null;await yazVeri();ciz();
 const geri=async()=>{if(kayit.id!==p||!veri.listeler.includes(l)||l.urunler.some(y=>y.id===x.id))return;l.urunler.splice(Math.min(i,l.urunler.length),0,x);await yazVeri();ciz();};
 yapildi(x.kod+' silindi',geri);geriBildir(x.kod+' silindi',geri);});
// Listelerdeki adetler ve istek listesindekiler. Liste değişince (yazVeri) yeniden sayılır
let eldeB=null;const istekAnahtar=u=>u.tur+u.kod+(u.tur==='P'?'|'+(u.renk||0):'');
function elde(){
 if(eldeB)return eldeB;const adet=new Map(),istek=new Set();
 for(const l of veri.listeler)if(!l.teklif)for(const u of l.urunler)if(u.satildi==null&&!u.esiz){const k=istekAnahtar(u);if(l.istek)istek.add(k);else adet.set(k,(adet.get(k)||0)+u.adet);}
 eldeB={adet,istek};setTimeout(()=>{eldeB=null;});return eldeB;
}
// Resmin sol üstünde yan yana ince yıldızlar (kullanıcının isteği): mavi not, sarı istek listesi, kırmızı eksik parça, yeşil parçaları tam
function yildizlar(u){
 const l=[u.not&&['mavi','Notu var'],!liste().istek&&!satildiMi(u)&&elde().istek.has(istekAnahtar(u))&&['sari','İstek listende'],u.eksik&&(u.eksik.length?['kirmizi','Eksik parçası var']:['yesil','Parçaları tam'])].filter(Boolean);
 return l.length>0&&h('span.yildizlar',{},l.map(([c,y])=>h('i.'+c,{role:'img','aria-label':y,title:y},ikon(I.dort))));
}
// Yıldızların anlamı: ilk açılıştaki tanıtımda, üstteki bilgi düğmesinde ve Ayarlar › Hakkında'da aynı liste durur
const YILDIZ=[['mavi','Notu var','Ürüne not yazınca çıkar.'],['sari','İstek listende','Almak istediklerinde durur.'],['kirmizi','Eksik parçası var','Üründe Diğer › Eksik parça ile işaretlersin.'],['yesil','Parçaları tam','Baktın, eksiği yok.']];
const yildizRehber=()=>h('div.yildizrehber',{},YILDIZ.map(([c,y,a])=>h('div',{},h('i.'+c,{'aria-hidden':'true'},ikon(I.dort)),h('span',{},h('b',{},y),h('small',{},a)))));
const yildizAc=()=>tabaka('Yıldızlar ne demek?',kapat=>[yildizRehber(),h('p.asnot',{},'Resmin sol üstünde yan yana durur.'),h('button.tekrar',{type:'button',onclick:()=>{kapat();tanitimAc();}},'Tanıtımı yeniden izle'),h('p.asnot',{translate:'no'},'BrickLab '+SURUMLER[0].surum)]);
function urunSatir(u,renkte=renkSutunu()){
 const tablo=tabloMu(),notlu=notSutunu(),hucre=(a,y,x,t)=>h('button.'+alanSinif(a)+(veri.ayar.goster===a?'.vurgulu':''),{'data-alan':a,title:tablo?y+': yazmak için bas':'','aria-label':y+' '+(x==null?'boş':kurus(x)),tabIndex:tablo?0:-1},t);
 const fiyat=([a,y,f],x=f(u))=>hucre(a,y,x,[h('small',{},y),h('b'+(x==null?'.yok':''),{},kurus(tablo||x==null?x:Math.round(x)))]);
 return h('div.urun'+(satildiMi(u)?'.satildi':'')+(liste().istek&&firsatMi(u)?'.firsat':'')+(genis.matches&&secili===u.id?'.secili':''),{'data-id':u.id,onclick:e=>{if(e.target.tagName==='INPUT')return;const c=tablo&&!satildiMi(u)&&e.target.closest('[data-alan]');dene(()=>c?hucreAc(u.id,c.dataset.alan):urunAc(u,!!e.target.closest('[data-not]')))();}},listeFoto(u),
 h('div.kim',{},h('button.ad',{title:u.ad},u.ad),h('small.kod',{},!tablo&&rozet(u),h('span.kodno',{},u.kod),u.yer&&!kutuda()&&h('span.yeryazi',{title:'Yeri: '+u.yer},u.yer),liste().istek&&h('b.firsatyazi',{},'Hedefin altında'),u.adet>1&&h('span.tel.adetcip',{},u.adet.toLocaleString('tr-TR')+' adet'),!renkte&&u.renk>0&&h('i.renkyazi',{},'· ',renkYazi(u)),tablo&&u.kategori&&h('i',{},'· '+u.kategori))),
 renkte&&h('span.renkhucre',{title:u.renkAd||''},renkYazi(u)),
 tablo&&h('span.ushucre',{},rozet(u)),hucre('adet','Adet',u.adet,tablo?String(u.adet):[h('small',{},'Adet'),h('b',{},u.adet.toLocaleString('tr-TR'))]),agirlikli()&&h('span.ek',{},u.agirlik?kurus(u.agirlik*u.adet)+' g':'—'),
 fiyatHucre(u),h('div.fiyatlar',{},fiyatAlan().filter(([a])=>veri.ayar.gorunum!=='gorsel'||a===(liste().istek?'hedef':liste().teklif?'benim':'satis')).map(x=>fiyat(x))),
 notlu?h('button.not',{'data-alan':'not',title:u.not||'Not: yazmak için bas','aria-label':'Not '+(u.not||'boş')},h('span',{},u.not||'')):u.not&&!kutuda()&&h('button.notserit',{'data-not':'',title:u.not,tabIndex:-1},h('b',{},'Not:'),h('span',{},u.not)),
 yildizlar(u),
 simge(I.cop,u.kod+' sil',e=>{e.stopPropagation();return hizliSil(u)();},'.hizlisil'));
}
// Yeni gelen fiyat ve durum: satırlar yeniden kurulmaz, yalnızca rozet ve tutarlar değişir. Açık ürün paneli de uyar.
function satirlariYaz(urunler){
 for(const u of urunler){const s=document.querySelector('.urun[data-id="'+u.id+'"]');if(!s)continue;s.querySelector('.fiyat').replaceWith(fiyatHucre(u));if(liste().istek)s.classList.toggle('firsat',firsatMi(u));const r=s.querySelector('button.durum');if(r)rozetYaz(r,u);if(kutuda()&&u.tur==='S')s.querySelector('.foto')?.replaceWith(listeFoto(u));
 if(u.id===secili)document.querySelector('.yan>.detay')?.yenile();}
 toplamYaz();
}
// Hücreye yazma: Enter kaydeder ve alt satıra geçer, Esc vazgeçer
let duzen=null;
// Aramada I, ı, İ ve i aynı sayılır: BrickLink adları İngilizce
const sade=t=>t.toLocaleLowerCase('tr').replaceAll('ı','i');
async function hucreAc(id,alan){
 if(duzen)await duzen.bitir();
 const u=liste().urunler.find(x=>x.id===id),bul=i=>document.querySelector('.urun[data-id="'+i+'"] [data-alan='+alan+']'),c=bul(id);if(!u||!c)return;
 const ilk=alan==='not'?u.not||'':alan==='adet'?String(u.adet):yaz(u[alan]),i=h('input'+(alan==='not'?'.notyaz':''),{value:ilk,inputMode:alan==='not'?'text':alan==='adet'?'numeric':'decimal','aria-label':c.title,maxLength:300});
 const sira=[...document.querySelectorAll('.urun')].map(x=>x.dataset.id),sonraki=sira[sira.indexOf(id)+1];
 const l0=liste(),p0=kayit.id;
 const oku1=v=>{const r={};
 if(alan==='adet'){const n=+v;if(!Number.isInteger(n)||n<1||n>99999)throw new Error('Adet 1 veya fazlası olmalı');r.adet=n;}
 else r[alan]=alan==='not'?v:oku(v);
 return r;};
 // birak: ekran yeniden çizilirken yarım kalan yazı kaydedilir. Hatalıysa eski değer kalır ve söylenir.
 const ben={bitti:false,birak(){
 if(ben.bitti)return;ben.bitti=true;duzen=null;const v=i.value.trim();if(v===ilk||kayit.id!==p0)return;
 try{const r=oku1(v),x=l0.urunler.find(x=>x.id===id);if(!x)return;Object.assign(x,r);yazVeri().catch(e=>hata(e.message));}catch(e){hata(u.kod+' kaydedilmedi. '+e.message);}
 },async bitir(){
 if(ben.bitti)return;const v=i.value.trim();let r;
 if(v!==ilk)try{r=oku1(v);}catch(e){i.focus();throw e;}
 ben.bitti=true;duzen=null;i.replaceWith(c);
 if(v!==ilk)await islem(l=>{const x=l.find(x=>x.id===id);if(x)Object.assign(x,r);},u.kod+' kaydedildi');
 }};
 i.addEventListener('keydown',e=>{
 if(e.key==='Escape'){ben.bitti=true;duzen=null;i.replaceWith(c);c.focus();}
 else if(e.key==='Enter'){e.preventDefault();dene(async()=>{await ben.bitir();if(sonraki&&bul(sonraki))await hucreAc(sonraki,alan);else bul(id)?.focus();})();}
 else if(e.key==='Tab'){e.preventDefault();dene(async()=>{await ben.bitir();
 const t=[...document.querySelectorAll('.urun [data-alan]')],n=t.indexOf(bul(id))+(e.shiftKey?-1:1);if(t[n])await hucreAc(t[n].closest('.urun').dataset.id,t[n].dataset.alan);else bul(id)?.focus();})();}});
 // Başka hücreye basıldıysa önce o tıklama işlenir
 i.addEventListener('blur',()=>setTimeout(()=>{if(!ben.bitti&&document.activeElement!==i)i.isConnected?dene(()=>ben.bitir())():ben.birak();},250));
 duzen=ben;c.replaceWith(i);i.focus();i.select();i.scrollIntoView({block:'nearest'});
}
// Açık süzgeçler: [yazı, kaldır]
function acikSuzgecler(){
 const s=suzgec,kaldir=(...a)=>()=>{const b=bosSuzgec();for(const k of a)s[k]=b[k];anaDoldur();};
 return [s.goster&&[{satista:'Satışta',satilan:'Satılan',eksik:'Fiyatı eksik'}[s.goster],kaldir('goster')],s.tur&&[turAd[s.tur],kaldir('tur')],s.renk&&[s.renk[1],kaldir('renk')],
 (s.min!=null||s.max!=null)&&[s.max==null?tam(s.min)+' ve üstü':s.min==null?tam(s.max)+' ve altı':kurus(s.min)+' – '+tam(s.max),kaldir('min','max')]].filter(Boolean);
}
// Pahalı ve Ucuz, ekranda görünen BL fiyatına göredir; PC'de sütun başlığı kendi sütununa göre sıralar
function gorunenler(){
 const bos=x=>x==null||x==='',q=sade(ara.trim()),z=suzgec,sayiKars=(al,yon)=>(a,b)=>{const x=al(a),y=al(b);return bos(x)||bos(y)?bos(x)-bos(y):yon*(typeof x==='number'?x-y:String(x).localeCompare(String(y),'tr',{numeric:true}));};
 const al=tabloMu()&&sutunSira&&sutunlar().find(x=>x[0]===sutunSira.alan)?.[2],s=al?sayiKars(al,sutunSira.yon):{yeni:()=>0,pahali:sayiKars(blFiyat,-1),ucuz:sayiKars(blFiyat,1),ad:sayiKars(u=>u.ad,1)}[sirala];
 const uyar=u=>{const v=blFiyat(u);return (!z.tur||u.tur===z.tur)&&(!z.renk||V.renkAnahtar(u)===z.renk[0])&&(!z.goster||(z.goster==='satilan'?satildiMi(u):!satildiMi(u)&&(z.goster==='satista'||v==null)))&&(z.min==null||v!=null&&v>=z.min)&&(z.max==null||v!=null&&v<=z.max);};
 return liste().urunler.filter(u=>uyar(u)&&sade(u.ad+' '+u.kod+' '+(u.renkAd||'')+' '+(u.kategori||'')+' '+(u.not||'')+' '+(u.yer||'')).includes(q)).sort((a,b)=>satildiMi(a)-satildiMi(b)||(liste().istek&&!al&&firsatMi(b)-firsatMi(a))||s(a,b));
}
const suzulu=()=>!!ara.trim()||acikSuzgecler().length>0;
async function hesapla(a){ // a: pencerede yazılan ayarlar, onaydan sonra kaydedilir
 const hepsi=gorunenler().filter(u=>!satildiMi(u)),taban=u=>a.hesap==='alis'?u.alis:blFiyat(u);
 const is=hepsi.map(u=>[u.id,V.hesapla(taban(u),a)]).filter(x=>x[1]),ad=a.hesap==='alis'?'Alış':'BrickLink';
 if(!is.length)throw new Error(ad+' fiyatı olan ürün yok.');
 const eski=hepsi.filter(u=>u.satis!=null&&is.some(x=>x[0]===u.id)).length;
 if(!await onay('Fiyatları hesapla',is.length+' ürünün satış fiyatı hesaplanacak.'+(eski?' '+eski+' üründe eski fiyatın yerine geçer.':'')+(is.length<hepsi.length?' '+(hepsi.length-is.length)+' ürün atlanacak, '+ad+' fiyatı yok.':'')+(suzulu()?' Yalnızca ekranda görünen ürünlere uygulanır.':''),'Hesapla'))return;
 Object.assign(veri.ayar,a);const m=new Map(is);await islem(l=>l.forEach(u=>{if(m.has(u.id))u.satis=m.get(u.id);}),is.length+' ürün fiyatlandı');
}
// Toplu fiyatlama: ayarlar ve örnek sonuç tek pencerede
const fiyatlaAc=()=>tabaka('Toplu fiyatla',kapat=>{
 const a=veri.ayar,k=h('select',{},h('option',{value:'bricklink'},'BrickLink fiyatı'),h('option',{value:'alis'},'Alış fiyatı'));k.value=a.hesap;
 // Tutar ve yüzde ayrı ayrı hatırlanır: 200 TL, yüzdeye geçince %200 olmaz
 let birim=a.birim;const son={TL:birim==='TL'?a.ek:a.ekDiger??200,'%':birim==='%'?a.ek:a.ekDiger??50};
 const e=h('input',{type:'number',inputmode:'decimal',value:String(a.ek),step:'any'}),ek=h('span'),ornek=h('p',{role:'status'}),
 b=h('div.bolum',{role:'group','aria-label':'Nasıl eklensin?'},[['TL','Tutar (TL)'],['%','Yüzde (%)']].map(([v,y])=>h('button',{type:'button','data-b':v,onclick:()=>{if(v===birim)return;if(e.value!=='')son[birim]=+e.value;birim=v;e.value=String(son[v]);boya();goster();}},y))),
 boya=()=>{for(const x of b.children)x.setAttribute('aria-pressed',String(x.dataset.b===birim));ek.textContent=birim==='%'?'Yüzde kaç eklensin?':'Kaç TL eklensin?';};
 const al=()=>{
 if(e.value===''||Math.abs(+e.value)>999999)throw new Error(birim==='%'?'Eklenecek yüzdeyi gir':'Üstüne eklenecek tutarı gir');
 return {hesap:k.value,ek:+e.value,birim,ekDiger:son[birim==='%'?'TL':'%']};};
 const goster=()=>{try{const x=al(),t=u=>x.hesap==='alis'?u.alis:blFiyat(u),u=gorunenler().find(y=>!satildiMi(y)&&t(y));
 if(!u){ornek.textContent='Bu listede '+(x.hesap==='alis'?'alış':'BrickLink')+' fiyatı olan ürün yok.';return;}
 const s=V.hesapla(t(u),x);ornek.textContent='Örnek, '+u.kod+': '+tam(t(u))+' → satış '+tam(s)}catch(y){ornek.textContent=y.message;}};
 [k,e].forEach(x=>x.addEventListener('input',goster));boya();goster();
 const kaydet=async()=>{Object.assign(a,al());await yazVeri();kapat();ciz();};
 return [h('div.form',{},h('label',{},'Hangi fiyattan hesaplansın?',k),b,h('label',{},ek,e),ornek,h('small',{},'Sonuç 25 TL\'nin katına yuvarlanır.')),
 h('div.palt',{},h('button',{onclick:dene(kaydet)},'Yalnızca kaydet'),h('button.ana',{onclick:dene(async()=>{const x=al();kapat();await hesapla(x);})},'Fiyatları hesapla'))];
});
// ---- Ana sayfanın pencereleri
const sonKontrol=l=>Math.max(0,...l.urunler.filter(u=>!satildiMi(u)).map(u=>V.gecerli(u.fiyat)?.alindi||0));
const kisaTarih=t=>new Date(t).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const eklemeAc=()=>tabaka('Ürün ekle',kapat=>[secenek(kapat,I.kamera,'Fotoğrafla tara','Ürünü tanır, fiyatını getirir',()=>git('tara')),secenek(kapat,I.ara,'Katalogdan seç','Minifigür, set ve diğerleri',()=>git('katalog')),secenek(kapat,I.arti,'Parça ekle','Rengini ve adedini seç',()=>katalogTur('P')),!liste().istek&&!liste().teklif&&secenek(kapat,I.kareler,'Seti parçalarına ayır','İçindeki parçalar listene girer',()=>katalogTur('S',{ayir:true})),...(liste().istek?[]:[ayrac(),...getirYollari().map(x=>secenek(kapat,...x))])],'#ust .ekle');
const hepsiniYap=(kapat,l)=>[1,0].filter(d=>listeDurum(l)!==d).map(d=>secenek(kapat,I.durum,'Hepsini '+durumAd(d).toLocaleLowerCase('tr')+' yap',l.urunler.length?'Fiyatlar yeniden sorulur, geri alabilirsin':'Eklenen ürünler böyle gelir',()=>listeCevir(d,l)));
const birlesen=l=>V.birlesecek(l.urunler);
const digerAc=()=>{const l=liste(),t=sonKontrol(l);if(l.teklif)return teklifIsler(l,'#ust .diger');if(l.istek)return istekIsler(l,'#ust .diger');tabaka(l.ad,kapat=>[yedekSatir(kapat),geriSecenek(kapat),secenek(kapat,I.etiket,'Toplu fiyatla','Satış fiyatlarını hesapla',fiyatlaAc),secenek(kapat,I.yenile,'BL fiyatlarını yenile',t?'Son kontrol '+kisaTarih(t):'Henüz kontrol edilmedi',()=>tazele(true)),resimSatir(kapat,l),
 secenek(kapat,I.ver,'Dışa aktar','Excel ya da BSX',()=>disaAktar()),secenek(kapat,I.nokta,'Diğer','Özet, durum değiştirme, silme',()=>seyrekAc(l))],'#ust .diger');};
// Seyrek işler ayrı pencerede: ana menü kısa kalır. Bütün listeyi çevirmek yalnızca buradan yapılır; üstte düğmesi yok (kullanıcının isteği)
const seyrekAc=l=>tabaka('Diğer',kapat=>[secenek(kapat,I.grafik,'Özet','Satış, kâr ve fiyat değişimi',()=>git('ozet')),birlesen(l)>0&&secenek(kapat,I.kopya,'Aynı ürünleri birleştir',birlesen(l)+' satır eksilir; satışı ya da notu farklı olan ayrı kalır',()=>{const n=birlesen(l);return islem(d=>V.birlestir(d),n+' satır birleştirildi');}),
 ...hepsiniYap(kapat,l),ayrac(),secenek(kapat,I.cop,'Listeyi sil','',()=>listeSil(l),'.tehlike')],'#ust .diger');
const resimSatir=(kapat,l)=>l.urunler.some(u=>!satildiMi(u))&&secenek(kapat,I.paylas,'Resim yap, paylaş','Seçtiğin ürünler tek resimde',()=>P.secAc(arac,gorunenler().filter(u=>!satildiMi(u)).map(u=>({u:kartUrunu(u),foto:u}))));
const istekIsler=(l,capa)=>tabaka(l.ad,kapat=>[yedekSatir(kapat),geriSecenek(kapat),secenek(kapat,I.yenile,'BL fiyatlarını yenile','',()=>tazele(true,[l])),...hepsiniYap(kapat,l),secenek(kapat,I.kalem,'Adını değiştir','',()=>adDegistir(l)),ayrac(),secenek(kapat,I.cop,'İstek listesini sil','',()=>listeSil(l),'.tehlike')],capa);
// Paylaşım resmi ve Özet ayrı dosyadadır (paylas.js, ozet.js); arayüz parçalarını buradan alır
const arac={h,ikon,I,foto,tabaka,secimler,simge,araKutu,hata,dene,oku,yaz},kartUrunu=u=>P.kartUrunu(u,rozetMetin(u));arac.IOS=IOS;
const toplamlarAc=()=>tabaka('Toplamlar',()=>{
 const t=toplamlar({urunler:gorunenler()}),d=listeDurum(liste()),n=t.acik.filter(blFiyat).length;
 return [h('dl.toplamlar',{},[['BL'+(d==null?'':' '+durumAd(d).toLocaleLowerCase('tr')),t.bl],...(liste().istek?[['Hedef',t.hedef]]:liste().teklif?[['Gelen teklif',t.gelen],['Benim teklifim',t.benim]]:[['Alış',t.alis],['Satış',t.satis],['Kâr',t.karli?t.kar:null],['Satılan ('+t.satilan+')',t.gelir]])].map(([y,v])=>h('div',{},h('dt',{},y),h('dd',{},v?lira(v):'—')))),h('small',{},t.acik.length+' çeşidin '+n+' tanesinin fiyatı var.'+(suzulu()?' Yalnızca görünen ürünler toplandı.':''))];},'#ust .toplam');
function suzgecAc(){tabaka('Süzgeç',kapat=>{
 const govde=h('div'),git2=h('button.ana',{onclick:kapat}),yazi=()=>{anaDoldur();git2.textContent=gorunenler().length+' ürünü göster';};
 const kur=()=>{
 const z=suzgec,turler=[...new Set(liste().urunler.map(u=>u.tur))],renkler=V.listeRenkleri(liste().urunler),sec=k=>v=>{z[k]=v;yazi();};
 const tutar=(k,y)=>h('input',{inputMode:'decimal',placeholder:y,'aria-label':'BL fiyatı, '+y.toLowerCase(),value:yaz(z[k]),oninput:e=>{try{z[k]=oku(e.target.value);yazi();}catch{}}});
 govde.replaceChildren(grup('Görünüm',secimler('Görünüm',[['liste','Liste',I.satirlar],['gorsel','Kutu',I.kareler]],veri.ayar.gorunum,async v=>{veri.ayar.gorunum=v;await yazVeri();ciz();kur();},'bolum')),
 grup('Sırala',secimler('Sırala',[['yeni','En yeni'],['pahali','Pahalı'],['ucuz','Ucuz'],['ad','Ada göre']],tabloMu()&&sutunSira?null:sirala,v=>{sirala=v;sutunSira=null;yazi();})),
 grup('Göster',secimler('Göster',[['','Hepsi'],...(liste().teklif||liste().istek?[]:[['satista','Satışta'],['satilan','Satılan']]),['eksik','Fiyatı eksik']],z.goster,sec('goster'))),
 ...(turler.length>1?[grup('Tür',secimler('Tür',[['','Hepsi'],...turler.map(x=>[x,turAd[x]])],z.tur,sec('tur')))]:[]),
 ...(renkler.length>1||z.renk?[grup('Renk',h('button.renkdugme',{type:'button','aria-haspopup':'dialog','aria-label':'Renk: '+(z.renk?z.renk[1]:'Bütün renkler'),onclick:()=>renkAc({bilinen:renkler,secili:z.renk?.[0],hepsi:false,bos:'Bütün renkler',sec:r=>{z.renk=r;kur();govde.querySelector('.renkdugme')?.focus();}})},z.renk&&renkKare(z.renk[0].split(':')[0]),h('span',{},z.renk?z.renk[1]:'Bütün renkler'),ikon(I.asagi)))]:[]),
 grup('BL fiyatı',h('div.cift',{},tutar('min','En az'),tutar('max','En çok'))));yazi();};
 kur();return [govde,h('div.palt',{},h('button',{onclick:()=>{suzgec=bosSuzgec();kur();}},'Temizle'),git2)];
},'#ust .suzac');}
let anaDoldur=()=>{};
function toplamYaz(){
 const k=document.querySelector('#ust .toplam');if(!k||sayfa!=='ana')return;
 const t=toplamlar({urunler:gorunenler()}),n=toplamlar(liste()).adet;const y=v=>v?Math.round(v).toLocaleString('tr-TR'):'—';k.replaceChildren(h('b',{},lira(t.bl)),liste().teklif&&(t.gelen||t.benim)?h('small.tekozet',{},'Gelen '+y(t.gelen)+' · Benim '+y(t.benim)):h('small',{},'toplam değer · '+(!liste().urunler.length?'boş':(suzulu()?t.adet+' / '+n:n)+' ürün')));
}
function sayfaAna(){
 const l=liste(),kutu=h('div.urunler'+(veri.ayar.gorunum==='gorsel'?'.kutu':'')+(agirlikli()?'.agirlikli':'')+(l.istek?'.istekli':'')+(renkSutunu()?'.renkli':'')+(notSutunu()?'.notlu':'')),suzulen=h('div.suzulen'),yan=h('aside.yan'),iki=h('div.iki',{},kutu,yan);
 anaDoldur=()=>{if(duzen)duzen.birak();
 const g=gorunenler(),a=acikSuzgecler();suzulen.hidden=!a.length;suzulen.replaceChildren(...suzulenler(a));suzSay(a.length);toplamYaz();
 const r=renkSutunu();if(g.length)kutu.replaceChildren(satirBaslik(sutunlar()),...g.map(u=>urunSatir(u,r)));
 else kutu.replaceChildren(l.urunler.length?h('div.bos',{},ikon(I.suz,1),h('b',{},'Uyan ürün yok'),h('button',{onclick:()=>{ara='';suzgec=bosSuzgec();ciz();}},a.length?'Süzgeci temizle':'Aramayı temizle')):h('div.bos',{},ikon(I.liste,1),h('b',{},l.istek?'İstek listen boş':l.teklif?'Bu teklif boş':'Bu liste boş'),h('p',{},l.istek?'Almak istediğin ürünü ekle, hedef fiyatını yaz. BL fiyatı hedefe inince burada öne çıkar.':'Fotoğrafla tara, katalogdan seç ya da hazır listeni getir.'),h('button.ana',{onclick:eklemeAc},ikon(I.arti),'Ürün ekle')));
 };
 // Ayrıntı paneli yalnızca ürün seçilince açılır
 const u=genis.matches&&secili&&l.urunler.find(x=>x.id===secili);
 if(u){iki.classList.add('acik');yan.append(h('div.pbas',{},h('h2',{},'Ürün'),simge(I.kapat,'Kapat',()=>{secili=null;ciz();})),urunDetay(u));}
 const ust=h('div.bas',{},h('button.ad',{'aria-haspopup':'dialog',title:'Liste değiştir',onclick:()=>listeSecici('#ust .ad')},h('small.adetiket',{},l.istek?'İstek':l.teklif?'Teklif':'Liste'),adYaz(l),ikon(I.asagi)),h('button.toplam',{title:'Bütün toplamlar',onclick:toplamlarAc}),araKutu('Listede ara',ara,v=>{ara=v;anaDoldur();},suzDugme(suzgecAc)),
 simge(...(veri.ayar.gorunum==='gorsel'?[I.satirlar,'Liste görünümüne geç']:[I.kareler,'Kutu görünümüne geç']),dene(async()=>{veri.ayar.gorunum=veri.ayar.gorunum==='gorsel'?'liste':'gorsel';await yazVeri();ciz();document.querySelector('#ust .gorunum')?.focus({preventScroll:true});}),'.gorunum'),simge(I.arti,'Ürün ekle',eklemeAc,'.ana.ekle'),digerDugme(digerAc));
 // Üstteki düğmelerin altında ne yaptıkları yazar (kullanıcının isteği: anlaşılsın)
 for(const [c,y] of [['.gorunum',veri.ayar.gorunum==='gorsel'?'Liste':'Kutu'],['.ekle','Ekle'],['.diger','Menü']])ust.querySelector(c)?.append(h('span.dugyazi',{},y));
 belgeBak();return {ust,alt:suzulen,ic:[guncelleSeridi({h,dene}),iki],sonra:()=>anaDoldur()};
}
// Pencerenin en altı: Hangi setlerde? (sette Parçaları), Parçalarına ayır (ayir verilirse) ve BrickLink'te aç
const setlerdeMi=u=>(u.tur==='M'||u.tur==='P')&&!u.esiz,ayrilirMi=u=>(u.tur==='M'||u.tur==='S')&&!u.esiz;
function altSira(u,is,ayir){
 const b=blSayfa(u),s=is&&(setlerdeMi(u)||ayrilirMi(u))&&h('button',{type:'button',onclick:is},ikon(I.kareler),u.tur==='S'?u.eksik?.length?'Parçaları: '+V.eksikSay(u)+' eksik':'Parçaları':'Hangi setlerde?'),y=ayir&&ayrilirMi(u)&&h('button',{type:'button',onclick:ayir},ikon(I.tasi),'Parçalarına ayır'),l=[s,y,b].filter(Boolean);
 return l.length>1?h('div.altsira',{},l):l[0];
}
async function urunAc(u,notaGit=false){
 if(duzen)await duzen.bitir();
 if(genis.matches){secili=u.id;ciz();return;}
 tabaka('Ürün',kapat=>urunDetay(u,kapat));
}
let fiyatAcik=false; // PC panelindeki Fiyat ayrıntısı açık mı (oturum boyunca)
function urunDetay(u,kapat=()=>{}){
 const g=(y,v,m)=>{const i=h('input',{inputMode:m,value:v});return [h('label',{},y,i),i];};
 // Satılan üründe Satış kutusu satıldığı fiyattır, altında günü yazar
 const ist=liste().istek,tk=liste().teklif||ist,stl=!tk&&satildiMi(u),[a1,a2]=ist?['hedef']:tk?['gelen','benim']:['alis',stl?'satildi':'satis'],[la,ia]=g(ist?'Hedef fiyat':tk?'Gelen teklif':'Alış',yaz(u[a1]),'decimal'),[ls,is]=g(tk?'Benim teklifim':stl?'Satış fiyatı':'Satış',a2?yaz(u[a2]):'','decimal'),inn=h('input',{inputMode:'numeric',value:String(u.adet),'aria-label':'Adet'}),gun=stl&&h('input',{type:'date',value:V.gunYaz(u.satildiT),min:'2000-01-01',max:V.gunYaz(Date.now())}),karYazi=h('small',{role:'status'}),nt=h('textarea',{value:u.not||'',maxLength:300,rows:1,placeholder:'Kutu durumu, kimden alındı…'});
 const dk=x=>{try{return oku(x.value);}catch{return null;}};
 const karYaz=()=>{const a=dk(ia),s=dk(is);if(!tk)karYazi.textContent=(a!=null&&s!=null?'Kâr '+tam(s-a):'');};
 // ---- Kendiliğinden kaydetme: yalnız değişen alan yazılır, başka cihazdan gelen öbür alanlar ezilmez
 const l0=liste(),p0=kayit.id,adetOku=v=>{const n=+v;if(!Number.isInteger(n)||n<1||n>99999)throw new Error('Adet 1 veya fazlası olmalı');return n;};
 const alanlar=[[a1,ia,oku,v=>yaz(v)],...(a2?[[a2,is,stl?v=>{const t=oku(v);if(t==null)throw new Error('Satış fiyatını yaz');return t;}:oku,v=>yaz(v)]]:[]),...(stl?[['satildiT',gun,v=>V.gunOku(v),V.gunYaz]]:[]),['adet',inn,adetOku,v=>String(v)],['not',nt,v=>v.replace(/\s*\n\s*/g,' ').trim(),v=>v||'']].map(([k,e,al,goster])=>({k,e,al,goster,son:e.value}));
 const urun=()=>kayit.id===p0&&veri.listeler.includes(l0)?l0.urunler.find(x=>x.id===u.id):null;
 const GERI=[a1,a2,stl&&'satildiT','adet','not','durum','renk','renkAd','gorsel','fiyat','diger','kom'].filter(Boolean),ilk=structuredClone(Object.fromEntries(GERI.filter(k=>k in u).map(k=>[k,u[k]])));
 const kayitYazi=h('div.kayit',{role:'status'});let bekleyen=0,yazmaNo=0;
 const kayitDurum=(y,c='',...ek)=>{kayitYazi.className='kayit'+c;kayitYazi.replaceChildren(...[c===' tamam'&&ikon(I.tik),h('span',{title:y},y),...ek].filter(Boolean));};
 const geriAl=async()=>{const x=urun();if(!x)return;clearTimeout(bekleyen);for(const k of GERI)if(k in ilk)x[k]=structuredClone(ilk[k]);else delete x[k];sorulan.delete(x.id);
 for(const a of alanlar)a.e.value=a.son=a.goster(x[a.k]);delete form.dataset.kirli;renkSec&&renkSec.koy(x.renk?[x.renk,x.renkAd]:null);karYaz();detay.yenile();satirYenile(x);await yazVeri();kayitDurum('Geri alındı');if(!form.isConnected)ciz();};
 const yazildi=async x=>{
 const no=++yazmaNo;kayitDurum('Kaydediliyor…');satirYenile(x);
 try{await yazVeri();if(no!==yazmaNo)return;yapildi(u.kod+' kaydedildi',geriAl);if(!form.dataset.hatali)kayitDurum('Kaydedildi',' tamam',h('button',{type:'button',onclick:dene(geriAl)},ikon(I.geri),'Geri al'));}
 catch(e){if(no===yazmaNo)kayitDurum(e.message||'Kaydedilemedi',' hatali',h('button',{type:'button',onclick:()=>yazildi(x)},'Yeniden dene'));hata(u.kod+' kaydedilmedi. '+(e.message||''));}};
 // Hatalı yazılan alan kaydedilmez, eski değeri kalır ve söylenir
 const simdi=()=>{
 clearTimeout(bekleyen);delete form.dataset.kirli;const x=urun();if(!x)return '';let h1='',var_=false;
 for(const a of alanlar){if(a.e.value===a.son)continue;try{const v=a.al(a.e.value);a.son=a.e.value;if((x[a.k]??null)!==(v??null)&&!(a.k==='not'&&!v&&!x.not)){x[a.k]=v;var_=true;}a.e.removeAttribute('aria-invalid');}catch(e){h1=e.message;a.e.setAttribute('aria-invalid','true');}}
 if(h1)form.dataset.hatali='1';else delete form.dataset.hatali;if(var_){if(stl)detay.yenile();yazildi(x);}if(h1)kayitDurum(h1,' hatali');return h1;};
 const bekle=ms=>{form.dataset.kirli='1';clearTimeout(bekleyen);bekleyen=setTimeout(simdi,ms);};
 const satirYenile=x=>{if(sayfa!=='ana'||liste()!==l0)return;const e=document.querySelector('.urun[data-id="'+x.id+'"]');if(e)e.replaceWith(urunSatir(x));toplamYaz();};
 // Durum ve renk hemen yazılır, fiyatı arkadan gelir
 const fiyatGelsin=x=>{const d=x.durum,r=x.renk;if(fiyatsiz(x))return;durumFiyati(x,d).catch(()=>null).then(async f=>{if(urun()!==x||x.durum!==d||x.renk!==r)return;if(!f){sorulan.delete(x.id);return tazele();}if(x.fiyat===f)return;x.fiyat=f;detay.yenile();satirYenile(x);await yazVeri();}).catch(()=>{});};
 const durumYaz=d=>{const x=urun();if(!x||x.durum===d)return;simdi();Object.assign(x,{durum:d,fiyat:x.diger||null,diger:x.fiyat||null});detay.yenile();yazildi(x);fiyatGelsin(x);};
 for(const x of [ia,is])x.addEventListener('input',karYaz);karYaz();
 const deg=n=>()=>{inn.value=String(Math.min(99999,Math.max(1,(parseInt(inn.value,10)||1)+n)));bekle(300);};
 const parca=u.tur==='P'&&!satildiMi(u);
 const renkSec=parca&&renkAlan(u.renk?[u.renk,u.renkAd]:null,()=>parcaRenk||renkSoz,r=>{
 const x=urun();if(!x||r[0]===(x.renk||0))return;simdi();Object.assign(x,{renk:r[0],renkAd:r[1],gorsel:'',fiyat:null,diger:null});detay.yenile();yazildi(x);fiyatGelsin(x);});
 let parcaRenk=null;const renkSoz=parca?V.parcaRenkleri(u.kod,veri.ayar).then(l=>parcaRenk=l,()=>parcaRenk=[]):null;
 const sil=dene(async()=>{kapat();await islem(l=>l.splice(l.findIndex(x=>x.id===u.id),1),u.kod+' silindi');});
 const satis=dene(async()=>{
 simdi();if(satildiMi(u)){kapat();return islem(l=>{const y=V.satisaAl(l,u.id);if(secili===u.id)secili=y.id;},u.kod+' yeniden satışta');}
 const cok=u.adet>1,a=cok&&h('input',{inputMode:'numeric',value:'1',maxLength:5}),f=h('input',{inputMode:'decimal',value:yaz(onerilen(u)),maxLength:60});
 const r=await pencere('Satıldı',h('div',{},cok&&h('label',{},'Kaç tane? ('+u.adet+' adet var)',a),h('label',{},'Tanesini kaça sattın? (TL)',f)),[['Vazgeç',null],['Tamam',()=>{
 const n=cok?+a.value:1,t=oku(f.value);if(!Number.isInteger(n)||n<1||n>u.adet)throw new Error('Adet 1 ile '+u.adet+' arası olmalı');if(t==null)throw new Error('Satış fiyatını yaz');return [n,t];},'ana']]);
 if(!r)return;kapat();await islem(l=>V.sat(l,u.id,...r),(cok?r[0]+' adet ':'')+u.kod+' satıldı');});
 const aktar=kopya=>dene(async()=>{
 const l=liste().urunler,d=await hedefListe(kopya?'Hangi listeye kopyalansın?':'Hangi listeye taşınsın?',kopya?'Kopyala':'Taşı');if(!d)return;
 const i=l.findIndex(x=>x.id===u.id);if(i<0)return;
 const ld=listeDurum(d),y=kopya?{...structuredClone(l[i]),id:crypto.randomUUID()}:l[i];
 const p=kayit.id,once=structuredClone(l[i]);
 kapat();if(!kopya)l.splice(i,1);d.urunler.unshift(satildiMi(y)?y:cevir(y,ld));await yazVeri();ciz();
 yapildi(u.kod+' → '+d.ad,async()=>{const k=d.urunler.findIndex(x=>x.id===y.id);if(kayit.id!==p||k<0)return;d.urunler.splice(k,1);if(!kopya)l.splice(Math.min(i,l.length),0,once);await yazVeri();ciz();});});
 // İstekten çıkar, alış fiyatıyla seçilen listeye girer
 const aldim=dene(async()=>{
 const ls2=listeler(),s=h('select',{},ls2.map((x,i)=>h('option',{value:String(i)},x.ad))),f=h('input',{inputMode:'decimal',value:yaz(u.hedef)}),k=liste(),p=kayit.id;
 const r=await pencere('Aldım',h('div',{},h('label',{},'Hangi listeye eklensin?',s),h('label',{},'Tanesini kaça aldın? (TL)',f)),[['Vazgeç',null],['Ekle',()=>[ls2[+s.value],oku(f.value)],'ana']]);
 const i=k.urunler.indexOf(u);if(!r||i<0)return;const [d,alis]=r,{hedef:_,...x}=structuredClone(u),y=cevir({...x,alis},listeDurum(d));
 kapat();k.urunler.splice(i,1);d.urunler.unshift(y);await yazVeri();ciz();
 yapildi(u.kod+' → '+d.ad,async()=>{const j=d.urunler.findIndex(z=>z.id===y.id);if(kayit.id!==p||j<0||!veri.listeler.includes(k))return;d.urunler.splice(j,1);k.urunler.splice(i,0,u);await yazVeri();ciz();});});
 const ayir=dene(async()=>{const l=liste();kapat();ayirAc(u,l);});
 const setlerde=dene(async()=>{simdi();kapat();G.ac(u,u.renk&&u.renk!==9999?[u.renk,u.renkAd]:null,undefined,eksikli()?eksikBag(u,l0):null,true);});
 const eksikli=()=>!tk&&ayrilirMi(u)&&!satildiMi(u),eksikAc=()=>{simdi();kapat();G.ac(u,null,'I',eksikBag(u,l0,true),true);};
 // Yeri boşsa hiçbir yerde görünmez; Diğer menüsünden yazılır
 const yerYaz=dene(async()=>{simdi();const no='yer'+Date.now(),eski=[...new Set(veri.listeler.flatMap(l=>l.urunler.map(x=>x.yer)).filter(Boolean))].slice(0,50),i=h('input',{value:u.yer||'',maxLength:40,placeholder:'Kutu 3, raf 2',autocomplete:'off'});i.setAttribute('list',no);
 const r=await pencere('Yeri',h('div',{},h('label',{},'Ürün nerede duruyor?',i),h('datalist',{id:no},eski.map(y=>h('option',{value:y})))),[['Vazgeç',null],['Tamam',()=>[i.value.trim()],'ana']]),x=r&&urun();if(!x)return;if(r[0])x.yer=r[0];else delete x.yer;detay.yenile();satirYenile(x);await yazVeri();});
 const form=h('form.detay',{oninput:()=>bekle(700),onchange:()=>simdi(),onsubmit:e=>{e.preventDefault();if(!simdi())document.activeElement?.blur?.();}},renkSec,h('div.cift'+(ist?'':'.uclu'),{},la,!ist&&ls,h('label',{},'Adet',h('span.sayac',{},simge(I.eksi,'Azalt',deg(-1),'',{type:'button'}),inn,simge(I.arti,'Artır',deg(1),'',{type:'button'})))),stl&&h('label.gunalan',{},'Satış tarihi',gun),h('div.notkap',{},h('label.notalan',{},'Not',nt),h('div.kayitsatir',{},!tk&&karYazi,kayitYazi)),h('button',{type:'submit',hidden:true}));
 form.kapan=()=>{if(form.dataset.kirli){const y=simdi();if(y)hata(u.kod+' kaydedilmedi: '+y);}};
 const b=(i,y,is,c='',oz={})=>h('button'+c,{onclick:is,...oz},ikon(i),y);
 // Az kullanılanlar: pencere sade kalsın (kullanıcının isteği)
 const paylasIs=()=>{simdi();P.paylasAc(arac,[kartUrunu(u)]);};
 const digerIs=()=>tabaka(u.kod,k2=>[eksikli()&&secenek(k2,I.dort,'Eksik parça',u.eksik?.length?V.eksikSay(u)+' parça eksik':u.eksik?'Parçaları tam':'Eksikleri işaretle, istek listene gönder',eksikAc),!tk&&secenek(k2,I.etiket,u.yer?'Yerini değiştir':'Yerini yaz',u.yer||'Kutu 3, raf 2 gibi',yerYaz),secenek(k2,I.kopya,'Kopyala','Başka listeye bir tane daha',aktar(true)),ayrilirMi(u)&&!satildiMi(u)&&secenek(k2,I.kareler,'Parçalarına ayır','Parçaları listeye girer',ayir),secenek(k2,I.paylas,'Paylaş','Resimli kart olarak gönder',paylasIs)].filter(Boolean));
 const isler=h('div.isler',{},ist&&b(I.tik,'Aldım',aldim),!tk&&b(satildiMi(u)?I.geri:I.tik,satildiMi(u)?'Satışa al':'Satıldı',satis),!tk&&b(I.tasi,'Taşı',aktar(false)),tk&&b(I.paylas,'Paylaş',paylasIs),b(I.cop,'Sil',sil,'.tehlike'),!tk&&b(I.nokta,'Diğer',digerIs,'',{'aria-haspopup':'dialog'})),detay=h('div.detay');
 // Fiyat ya da durum değişince form yerinde kalır, yarım yazı kaybolmaz
 detay.yenile=()=>{
 for(const a of alanlar)if(a.e.value===a.son&&a.e!==document.activeElement)a.e.value=a.son=a.goster(u[a.k]);const x=u,f=V.gecerli(x.fiyat);
 const ust=[h('div.kimlik',{},foto(x),h('div',{},h('h2',{},u.ad),h('small.kod',{},durumEtiket(u),h('b.kodno',{},u.kod),h('span',{},altYazi(x).slice(u.kod.length+3))),h('div.tutar'+(satildiMi(u)?'.satilan':''),{},satildiMi(u)?'Satıldı '+tam(u.satildi):fiyatMetni(blFiyat(x))))),
 u.esiz&&h('p',{},'BrickLink kodu belli değil, bu yüzden fiyatı gelmez. Doğrusunu Katalog\'dan ekleyebilirsin.'),durumSec(x,u.durum,durumYaz)].filter(Boolean),alt=[u.yer&&!tk&&h('button.yersatir',{type:'button',title:'Yerini değiştir',onclick:yerYaz},h('small',{},'Yeri'),h('b',{},u.yer),ikon(I.kalem)),altSira(u,setlerde),!fiyatsiz(x)&&(panelli.matches?h('details.fiyatac',{open:fiyatAcik,ontoggle:e=>{fiyatAcik=e.currentTarget.open;}},h('summary',{},'Fiyat ayrıntısı'),fiyatTablo(x)):fiyatTablo(x)),f&&h('small',{},f.kaynak+' · '+tarihYazi(f))].filter(Boolean);
 if(form.parentNode!==detay)detay.append(form,isler);
 while(detay.firstChild!==form)detay.firstChild.remove();while(detay.lastChild!==isler)detay.lastChild.remove();form.before(...ust);isler.after(...alt);};
 detay.yenile();return detay;
}
// ---- Dosya alma. Her dosya motordan geçer (motor.js) ve BrickLab kalıbına oturur.
const listeAdi=(g,t)=>g.tablolar.length>1?t.ad:g.ad,belgeNo=(g,t)=>g.tablolar.length>1?g.belge+' › '+t.ad:g.belge;
async function dosyaAl(d){
 const g=await D.dosyaOku(d);if(g.yedek)return A.yedekYukle(d);
 if(!(await d.slice(0,5000).text()).trim())throw new Error('Dosya boş');
 const renkler=await V.renkler();if(!g.tablolar[0].hazir)return uydurAc(g,renkler);
 // kendi: Satış sütunu açıkça yazan dosya (BrickLab kalıbı) olduğu gibi alınır; BSX'in Price'ı BL fiyatı olabilir
 const secim=g.tablolar.length>1?{cok:true}:{};
 for(const t of g.tablolar){const r=M.uydur(t.satirlar,t.oneri,renkler);if(r.urunler.length){if(await gelenAl({dosya:secim,ad:listeAdi(g,t),belge:belgeNo(g,t),urunler:r.urunler,not:g.not,atlanan:r.atlanan.length,kendi:!/\.(bsx|xml)$/i.test(d.name)})===false)return;}else if(g.tablolar.length===1)throw new Error('Dosyada ürün yok. Ürün kodlarını "Kod" sütununa yaz.');}
}
// Kalıba uymayan dosya: motorun eşleştirmesi gösterilir, yanlışsa düzeltilir, sonra alınır
function uydurAc(g,renkler){tabaka('Dosyayı uydur',kapat=>{
 let t=g.tablolar[0],s,sabit,fiyatNe;const govde=h('div'),on=h('div');
 const kur=()=>{
 s={...t.oneri,sutun:{...t.oneri.sutun}};sabit={};fiyatNe='satis';
 const harf=i=>String.fromCharCode(65+i%26),ornekler=i=>t.satirlar.slice(s.baslik+1,s.baslik+40).map(r=>String(r[i]??'').trim()).find(Boolean)||'boş';
 const ad=i=>(s.adlar[i]||'Sütun '+harf(i))+' ('+ornekler(i).slice(0,22)+')';
 const sutunSec=(alan,yazi,ekler=[])=>{const e=h('select',{onchange:()=>{delete sabit[alan];if(e.value.startsWith('=')){sabit[alan]=alan==='durum'?+e.value.slice(1):e.value.slice(1);delete s.sutun[alan];}else if(e.value==='')delete s.sutun[alan];else s.sutun[alan]=+e.value;goster();}},h('option',{value:''},'— yok —'),...ekler.map(([v,y])=>h('option',{value:'='+v},y)),...s.adlar.map((_,i)=>h('option',{value:String(i)},ad(i))));e.value=s.sutun[alan]==null?'':String(s.sutun[alan]);return h('label',{},yazi,e);};
 const ne=s.sutun.fiyat!=null&&h('div',{},h('b',{},'"'+(s.adlar[s.sutun.fiyat]||'Fiyat')+'" hangi fiyat?'),h('div.bolum',{role:'group'},[['alis','Alış fiyatım'],['satis','Satış fiyatım']].map(([v,y])=>h('button',{type:'button','aria-pressed':String(fiyatNe===v),onclick:e=>{fiyatNe=v;e.currentTarget.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===e.currentTarget)));goster();}},y))));
 govde.replaceChildren(...[ne,h('div.uydurma',{},sutunSec('kod','Kod (zorunlu)'),sutunSec('ad','Ürün adı'),sutunSec('adet','Adet'),sutunSec('durum','Durum',[[1,'Hepsi ikinci el'],[0,'Hepsi sıfır']]),sutunSec('tur','Tür',[['M','Hepsi minifigür'],['S','Hepsi set'],['P','Hepsi parça']]),sutunSec('renk','Renk'),sutunSec('alis','Alış'),sutunSec('satis','Satış'),sutunSec('not','Not'))].filter(Boolean));goster();};
 const sonuc=()=>s.sutun.kod==null?{urunler:[],atlanan:[],doviz:0}:M.uydur(t.satirlar,s,renkler,{sabit,fiyatNe});
 const goster=()=>{const r=sonuc(),y=v=>v==null?'—':tam(v);al.disabled=!r.urunler.length;
 on.replaceChildren(h('b',{},r.urunler.length?r.urunler.length+' ürün uyuyor'+(r.atlanan.length?', '+r.atlanan.length+' satır atlanacak':''):'Ürün kodunun hangi sütunda olduğunu seç'),...r.urunler.slice(0,3).map(u=>h('div.uyan',{},durumEtiket(u),h('div',{},h('b',{},u.kod),h('small',{},[u.ad!==u.kod&&u.ad,u.renkAd,u.not].filter(Boolean).join(' · '))),h('small',{},u.adet+' adet'),h('small',{},'Alış '+y(u.alis)),h('small',{},'Satış '+y(u.satis)))),
 ...(r.atlanan.length?[h('small',{},'Atlanan: '+r.atlanan.slice(0,3).map(a=>a.satir+'. satır, '+a.neden).join('; ')+(r.atlanan.length>3?'…':''))]:[]),...(r.doviz?[h('p',{},'Dolar ya da euro yazan tutarlar alınmaz, yalnızca TL alınır.')]:[]));};
 const al=h('button.ana',{onclick:dene(async()=>{const r=sonuc();kapat();await gelenAl({dosya:{},ad:listeAdi(g,t),belge:belgeNo(g,t),urunler:r.urunler,not:g.not,atlanan:r.atlanan.length,uydur:true});})},'Kalıba uydur ve al');
 const sayfalar=g.tablolar.length>1&&h('label',{},'Sayfa',h('select',{onchange:e=>{t=g.tablolar[+e.currentTarget.value];kur();}},g.tablolar.map((x,i)=>h('option',{value:String(i)},x.ad))));
 kur();return [h('div.form',{},h('p',{},g.belge+' BrickLab kalıbında değil. Eşleştirdiklerimi kontrol et, yanlış olanı değiştir.'),sayfalar,govde,h('div.uyanlar',{role:'status'},on)),h('div.palt',{},h('button',{onclick:kapat},'Vazgeç'),al)];
});}
// Kodlar BrickLink kaydıyla kesinleşir: ad, tür ve kategori oradan gelir. Sonra listeye yerleşir.
// tk: ana sayfada açık olan teklif; başladığı andaki geçerlidir. Kullanıcı vazgeçerse false döner
const acikTeklif=()=>sayfa==='ana'&&liste().teklif?liste():null;
async function gelenAl(g,tk=acikTeklif()){
 const no=(t,k)=>t+' '+k,l=[...new Map(g.urunler.flatMap(u=>(u.adaylar??=[[u.tur,u.kod]])).map(([tur,kod])=>[no(tur,kod),{tur,kod}])).values()],m=new Map();let bilinmeyen=0,emin=0,tamam=true;
 try{for(let i=0;i<l.length;i+=5000){const p=l.slice(i,i+5000);(await V.kodCoz(p)).forEach((x,j)=>{if(x)m.set(no(p[j].tur,p[j].kod),x);});}}catch{tamam=false;}
 g.urunler=g.urunler.map(({adaylar,tahmin,...u})=>{
 const x=M.kesinlestir({...u,adaylar},(t,k)=>m.get(no(t,k)));if(!x){if(tamam)bilinmeyen++;return u;}
 if(M.supheli({...u,tahmin},x)){emin++;return {...u,esiz:true};}
 const kendi=u.not&&x.ad.toLowerCase().includes(u.not.toLowerCase());return {...u,tur:x.tur,kod:x.kod,ad:x.ad,kategori:x.kategori,not:kendi?'':u.not,...(x.tur==='P'||x.tur==='G'?{}:{renk:0,renkAd:''})};});
 const y=await(tk?teklifeYerlestir(g,tk):listeYerlestir(g));if(!y)return false;const ek=[g.not,g.atlanan&&g.atlanan+' satır alınmadı (kodu yok ya da liste sınırı doldu)',bilinmeyen&&bilinmeyen+' kod BrickLink\'te bulunamadı',emin&&emin+' ürünün kodundan emin değilim, fiyatı sorulmadı'].filter(Boolean);if(ek.length)hata(ek.join(', '));
}
// Telefon ve tablet .bsx uzantısını tanımayabilir, süzülürse dosya seçilemez; kutu da sayfada durmalı
function dosyaSec(){const f=h('input',{type:'file',hidden:true,accept:IOS||matchMedia('(pointer:coarse)').matches?'':D.KABUL,oncancel:()=>f.remove(),onchange:dene(async()=>{f.remove();if(f.files[0])await dosyaAl(f.files[0]);})});document.body.append(f);f.click();}
// Ana Ekran uygulamasında indirme dosyayı kaydetmez, önizleme açar; orada paylaş penceresi (Dosyalara Kaydet) kullanılır.
// Vazgeçilirse false döner.
async function indir(veri,tur,ad){
 if(IOS&&navigator.standalone){
 const p={files:[new File([veri],ad,{type:tur})]};
 if(navigator.canShare?.(p))try{await navigator.share(p);return true;}catch(e){if(e.name==='AbortError')return false;}
 }
 const a=h('a',{href:URL.createObjectURL(new Blob([veri],{type:tur})),download:ad});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);return true;
}
const ornekIndir=async()=>{await indir(D.ornekExcel(),D.BICIM.xlsx[1],'BrickLab Örnek.xlsx');};
// Dışa aktarma: hangi liste, hangi dosya türü
const bicimNot={xlsx:'BrickLab kalıbı, bütün bilgilerle. Geri alınca aynen gelir',bsx:'Alış ve satış fiyatıyla, BSX okuyan programlar için'};
function disaAktar(l=liste()){tabaka('Dışa aktar',kapat=>{
 const ls=listeler(),s=h('select',{},ls.map((x,i)=>h('option',{value:String(i)},x.ad)),h('option',{value:'hepsi'},'Bütün listeler'));s.value=String(Math.max(0,ls.indexOf(l)));
 const ver=tur=>dene(async()=>{
 const sec=s.value==='hepsi'?ls:[ls[+s.value]],ad=s.value==='hepsi'?'BrickLab listeleri':sec[0].ad,r=sec.map(x=>({ad:x.ad,satirlar:x.urunler.map(u=>({u,bl:blFiyat(u)}))})),hepsi=r.flatMap(x=>x.satirlar),n=hepsi.filter(x=>D.aktarilabilir(x.u,tur)).length;
 if(!n)throw new Error('Aktarılacak ürün yok');
 if(!await indir(D.yazdir(tur,r),D.BICIM[tur][1],(ad.replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').trim()||'liste')+'.'+tur))return;
 kapat();if(n<hepsi.length)hata((hepsi.length-n)+' ürün atlandı: satılmış ya da BrickLink kodu yok');});
 return [h('label',{},'Liste',s),...Object.entries(D.BICIM).map(([k,[y]])=>h('button.secenek',{'data-tur':k,onclick:ver(k)},ikon(I.ver),h('span',{},y,h('small',{},bicimNot[k])))),secenek(kapat,I.getir,'Örnek Excel','Boş kalıp, doldurup geri alırsın',ornekIndir)];
});}
const belgeAl=async()=>{const tk=acikTeklif(),g=await V.belge();if(!g.urunler.length)throw new Error('Sunucudaki liste boş');await gelenAl(g,tk);};
const belgeAdi=x=>String(x||'').split(/[\\/]/).pop().toLowerCase(),yolMu=x=>/[\\/]/.test(x);
// sunucu belgesi tam yoluyla tanınır: başka klasördeki aynı adlı dosya ayrı listedir
const ayniBelge=(a,b)=>!!a&&!!b&&a.replaceAll('\\','/').toLowerCase()===b.replaceAll('\\','/').toLowerCase();
// sunucuda açık olan ve henüz alınmamış liste: Ekle simgesinde nokta, menüde adı
let acikBelge=null,belgeNoBak=0;
function belgeBak(kalan=8){
 const no=++belgeNoBak,yaz2=()=>{const b=document.querySelector('#ust .ekle');if(b){b.classList.toggle('var',!!acikBelge);b.setAttribute('aria-label',acikBelge?'Ürün ekle, sunucuda açık liste var':'Ürün ekle');}};
 if(V.blMi(veri.ayar)){acikBelge=null;return;}queueMicrotask(yaz2);
 V.durum().then(({belge:b})=>{
 if(no!==belgeNoBak||sayfa!=='ana')return;
 // sunucu yeni açılıyor olabilir, kısa süre beklenir
 if(!b&&kalan)setTimeout(()=>{if(no===belgeNoBak&&sayfa==='ana')belgeBak(kalan-1);},4000);
 acikBelge=b?.satir&&!listeler().some(l=>ayniBelge(l.belge,b.belge))?b:null;yaz2();}).catch(()=>{});
}
// BrickLink seçiliyken sunucunun kaynağına hiç bakılmaz, bu yol görünmez (Ayarlar › Fiyat'ta yazar)
const getirYollari=()=>[...(V.blMi(veri.ayar)||!kayit.yonetici?[]:[[I.getir,'Sunucuda açık listeyi al',acikBelge?acikBelge.ad+', '+acikBelge.satir+' çeşit':'Ekrandaki hâliyle gelir, dosyan değişmez',belgeAl]]),[I.liste,'Dosyadan al','Excel, BSX, CSV, TXT',dosyaSec],...(V.blMi(veri.ayar)&&veri.ayar.api&&!acikTeklif()?[[I.getir,'BrickLink mağazamı getir','Yalnızca okunur',async()=>listeYerlestir(await V.magaza(veri.ayar.api))]]:[])];
// Aynı adlı liste varsa hangisi olacağını sorar. Dönen: liste, 'yeni' ya da null (vazgeçildi)
async function hangiListe(g,b){
 if(g.dosya?.cevap==='yeni')return 'yeni';if(g.dosya?.cevap)return b[0];
 b.sort((x,y)=>(y===liste())-(x===liste()));const s=b.length>1&&h('select',{},b.map((l,i)=>h('option',{value:String(i)},l.ad)));
 const r=await pencere('Bu liste zaten var',h('div',{},h('p',{},(s?'Bu adla '+b.length+' listen var.':'"'+b[0].ad+'" listen var.')+' Güncellersen adetler ve alışlar dosyadakiyle değişir, satış fiyatların kalır.'+(g.dosya?.cok?' Seçimin dosyadaki öbür listeler için de geçerli olur.':'')),s&&h('label',{},'Güncellenecek liste',s)),
 [['Vazgeç',null],['Yeni liste',()=>'yeni'],['Listeyi güncelle',()=>b[s?+s.value:0],'ana']]);
 if(g.dosya?.cok&&r)g.dosya.cevap=r==='yeni'?r:'guncel';return r;
}
// Gelen listeyi yerleştirir. Aynı belge daha önce geldiyse adet, alış ve fiyat güncellenir; satış fiyatların kalır.
async function listeYerlestir(g){
 // sunucu ve mağaza: aynı belge sorulmadan güncellenir. Dosyanın yalnızca adı bilinir, o yüzden sorulur (g.dosya)
 const ad=g.ad.slice(0,60)||'Gelen liste',ayniAd=x=>belgeAdi(x)===belgeAdi(g.belge);let l=g.dosya?null:listeler().find(x=>ayniBelge(x.belge,g.belge));
 if(!l){
 const b=listeler().filter(x=>x.urunler.length&&(g.dosya?sade(x.ad)===sade(ad)||x.belge&&ayniAd(x.belge):x.belge&&!yolMu(x.belge)&&yolMu(g.belge)&&ayniAd(x.belge)));
 if(b.length){l=await hangiListe(g,b);if(!l)return null;if(l==='yeni')l=null;else if(!veri.listeler.includes(l))throw new Error('Bu liste silinmiş');else l.belge||=g.belge;}
 }
 const yeni=!l;
 if(!l){
 // Açık olan boş liste kullanılır, adı kalır; yalnızca "Listem" dosyanın adını alır
 const bos=x=>!x.teklif&&!x.istek&&!x.urunler.length;l=bos(liste())?liste():listeler().find(x=>bos(x)&&!x.belge&&x.ad==='Listem');if(!l){l={id:crypto.randomUUID(),ad:'Listem',urunler:[]};veri.listeler.push(l);}
 if(l.ad==='Listem'){let a=ad,n=2;while(listeler().some(x=>x!==l&&sade(x.ad)===sade(a)))a=ad.slice(0,54)+' ('+n+++')';l.ad=a;}l.belge=g.belge;
 }
 // Önce durumu da aynı olanlar, sonra durumu burada değiştirilmiş olanlar eşleşir; ürün iki kez eklenmez.
 const once=yeni?null:structuredClone(l.urunler),p=kayit.id,kalan=[...l.urunler],es=new Map(),ld=kalan.length?listeDurum(l):null;let eklenen=0;
 // Bir kısmı satılmış üründe açık satır açık olanla eşleşir
 for(const tam of [2,1,0])for(const u of g.urunler){
 if(es.has(u))continue;const i=kalan.findIndex(x=>x.tur===u.tur&&x.kod===u.kod&&(x.renk||0)===u.renk&&(!tam||x.durum===u.durum)&&(tam<2||satildiMi(x)===(u.satildi!=null)));
 if(i>=0)es.set(u,kalan.splice(i,1)[0]);
 }
 // Gelen adet, kalanla burada satılmış olanın toplamıysa belge satıştan önceki hâlindedir: satılan yeniden satışa çıkmaz
 const satilan=x=>kalan.reduce((t,y)=>t+(satildiMi(y)&&y.tur===x.tur&&y.kod===x.kod&&(y.renk||0)===(x.renk||0)&&y.durum===x.durum?y.adet:0),0);
 const gelen=[];for(const u of g.urunler){
 const x=es.get(u);
 if(x){if(!satildiMi(x)){if(u.adet!==x.adet+satilan(x))x.adet=u.adet;if(u.alis!=null)x.alis=u.alis;if(u.not)x.not=u.not;if(u.agirlik)x.agirlik=u.agirlik;if(u.fiyat&&x.durum===u.durum&&!(x.fiyat?.alindi>u.fiyat.alindi))x.fiyat=u.fiyat;}}
 else{l.urunler.push({...cevir(u,u.satildi==null?ld:null),id:crypto.randomUUID(),gorsel:V.gorselMi(u.gorsel)?u.gorsel:'',satis:u.satis??null,satildi:u.satildi??null,...(u.satis!=null&&!g.kendi?{bak:u.satis}:{})});gelen.push(l.urunler.at(-1));eklenen++;}
 }
 veri.aktif=veri.listeler.indexOf(l);listeSifirla();await yazVeri();const bos=g.kendi?null:await blSatisBosalt(gelen).catch(()=>null);if(bos?.n)await yazVeri();git('ana');
 const mesaj=(yeni?eklenen+' ürün geldi':'Liste güncellendi, '+eklenen+' yeni ürün')+(bos?.n?'. '+bos.n+' üründe Satış BL fiyatıyla aynıydı, boş bırakıldı':''),geri=once?listeGeri(p,l,once):bos?.n?bos.geri:undefined;
 yapildi(mesaj,geri);return {mesaj,geri};
}
// Teklif açıkken gelen ürünler ona eklenir. Dosyadaki fiyat karşı tarafındır, Gelen teklif'e yazılır; sunucununki alınmaz.
async function teklifeYerlestir(g,t){
 if(!veri.listeler.includes(t))throw new Error('Bu teklif silinmiş');
 const once=structuredClone(t.urunler),p=kayit.id,l=g.urunler.filter(u=>u.satildi==null);
 for(const u of l){
 const gelen=g.kendi||g.uydur?u.satis??u.alis??null:null,v=aynisi(u,t,u.durum);if(v){v.adet+=u.adet;v.gelen??=gelen;continue;}
 t.urunler.push({...u,id:crypto.randomUUID(),gorsel:V.gorselMi(u.gorsel)?u.gorsel:'',alis:null,satis:null,kom:null,satildi:null,gelen,benim:null});
 }
 await listeAc(t);const mesaj=l.length+' çeşit teklife eklendi',geri=listeGeri(p,t,once);yapildi(mesaj,geri);return {mesaj,geri};
}

// ---- Katalog: sunucudan alınan BrickLink kayıtları
const turAd={M:'Minifigür',S:'Set',P:'Parça',G:'Eşya',B:'Kitap',C:'Katalog',I:'Kılavuz',O:'Kutu'},digerTur=['G','B','C','I','O'];
const katalogAdi=t=>t==='MS'?'minifigür ve set':t==='hepsi'?'ürün':turAd[t].toLocaleLowerCase('tr');
const bosKatalog=()=>({tur:'MS',metin:'',kategori:'',yil1:0,yil2:0,suz:'',sirala:'',hepsi:true,urunler:[],toplam:null,bas:0,not:'',no:0,surer:false,bekle:false,secili:null,panel:null,ayir:false}); // secili, panel: sağdaki ekleme paneli; ayir: parçalarına ayrılacak set seçiliyor
let katalog=bosKatalog(),bekle;
// Katalogu istenen türde baştan açar
function katalogTur(tur,o={}){const no=katalog.no+1;katalog={...bosKatalog(),tur,no,...o};git('katalog');if(matchMedia('(pointer:fine)').matches)document.querySelector('#ust .ara input')?.focus();}
// Eski sonuçlar yenisi gelene kadar ekranda kalır. no: geç gelen eski yanıt yenisini ezmez.
async function katalogAra(devam=false){
 const k=katalog;if(devam&&(k.surer||k.bas>=(k.toplam??0)))return;
 const no=++k.no;k.surer=true;if(!devam){k.bas=0;k.not='';setTimeout(()=>{if(no===k.no&&k.surer&&katalog===k&&!k.urunler.length){k.bekle=true;katalogDoldur();}},150);}
 try{
 const r=await V.katalog({tur:k.tur,metin:k.metin,bas:k.bas,kategori:k.kategori,yil1:k.yil1,yil2:k.yil2,suz:k.suz,sirala:k.sirala,durum:k.durum=ilkDurum(k.tur)});if(no!==k.no)return;
 if(!devam)k.urunler=[];const eski=new Set(k.urunler.map(x=>x.tur+x.kod));k.toplam=r.toplam;if(!devam&&!r.toplam&&r.hata)k.not=r.hata;k.bas+=40;k.urunler.push(...r.urunler.filter(x=>!eski.has(x.tur+x.kod)));
 }catch(e){if(no===k.no){k.not=e.message;if(/hazırlanıyor|bekliyor/.test(e.message))setTimeout(()=>{if(sayfa==='katalog'&&katalog===k&&no===k.no)katalogAra();},2500);}}
 finally{if(no===k.no)k.surer=k.bekle=false;}
 if(katalog===k&&no===k.no)katalogDoldur();
}
let katalogDoldur=()=>{};
// Katalogda bulunmayan BrickLink kodu (örnek sw0004) doğrudan fiyatlanabilir. Harfle başlayan kod minifigür, rakamla başlayan set sayılır.
function kodDugme(k){
 const m=k.metin.trim(),api=V.blMi(veri.ayar)&&veri.ayar.api,tur=/^(MS|hepsi)$/.test(k.tur)?(/^[a-z]/i.test(m)?'M':'S'):k.tur;
 if(k.surer||k.toplam==null||k.urunler.length<k.toplam||!/^[MSP]$/.test(tur)||(tur==='P'&&!api)||!/^[A-Za-z0-9._-]{2,60}$/.test(m)||!/\d/.test(m)||k.urunler.some(u=>u.kod.toLowerCase()===m.toLowerCase()||u.kod===m+'-1'))return null;
 const kod=tur==='S'&&!m.includes('-')?m+'-1':m;
 return h('button',{onclick:dene(async()=>{let u={tur,kod,ad:kod,kategori:'',yil:null,renk:0,renkler:[]};
 if(api){const x=await V.urunBilgi(tur,kod,true);if(!x)throw new Error(kod+' BrickLink\'te bulunamadı. Tür doğru mu?');u={...u,...x};}
 katalogAc(u);})},ikon(I.etiket),kod+' için fiyat sor');
}
// Katalog ürününü listeye girecek hâle çevirir. r: [renk no, renk adı]
const listelik=(u,r,durum)=>({tur:u.tur,kod:u.kod,ad:u.ad,kategori:u.kategori,gorsel:'',renk:r?r[0]:0,renkAd:r?r[1]:'',durum});
const ilkRenk=u=>u.renkler?.[0];
const kategoriBellek=new Map();
// Son aramalar ve son bakılan kategoriler: bu cihazda, hesaba özel (kullanıcının isteği)
const sonAnahtar=()=>'katalogSon:'+(kayit?.id||'');
function sonOku(){try{const o=JSON.parse(localStorage.getItem(sonAnahtar()));return {ara:Array.isArray(o?.ara)?o.ara.filter(x=>typeof x==='string'):[],kat:Array.isArray(o?.kat)?o.kat.filter(x=>typeof x?.tur==='string'&&typeof x.ad==='string'):[]};}catch{return {ara:[],kat:[]};}}
const sonKoy=o=>{try{localStorage.setItem(sonAnahtar(),JSON.stringify(o));}catch{}};
// Harf harf yazılırken ara hâller birikmez: yenisinin başı olan eski arama çıkar
function sonAra(m){m=m.trim().slice(0,60);if(m.length<2)return;const o=sonOku(),q=m.toLowerCase();o.ara=[m,...o.ara.filter(x=>!q.startsWith(x.toLowerCase()))].slice(0,6);sonKoy(o);}
function sonKategori(tur,ad){const o=sonOku();o.kat=[{tur,ad},...o.kat.filter(x=>x.tur!==tur||x.ad!==ad)].slice(0,6);sonKoy(o);}
let sonBekle;
// aramali: pencerede kategori arama kutusu da olur
function kategoriAgaci(k,degisti,aramali){
 const l=h('div.agac',{role:'group','aria-label':'Kategoriler'}),a=aramali&&h('input',{type:'search',placeholder:'Kategori ara','aria-label':'Kategori ara',oninput:()=>kur()});let hepsi=[];
 const sec=kat=>{if(kat)sonKategori(k.tur,kat);k.kategori=kat;k.hepsi=!kat;kur();degisti();},dugme=(y,n,acik,is)=>h('button',{type:'button','aria-pressed':String(acik),onclick:is},h('span',{},y),n!=null&&h('small',{},n.toLocaleString('tr-TR')));
 const kur=()=>{const q=a?a.value.trim().toLowerCase():'';l.replaceChildren(dugme('Bütün ürünler',hepsi.reduce((t,x)=>t+x.adet,0)||null,!k.kategori,()=>sec('')),...hepsi.filter(x=>x.ad.toLowerCase().includes(q)).map(x=>dugme(x.ad,x.adet,k.kategori===x.ad,()=>sec(x.ad))));};
 const e=kategoriBellek.get(k.tur);(e?Promise.resolve(e):V.kategoriler(k.tur)).then(x=>{if(x.length)kategoriBellek.set(k.tur,x);hepsi=[...x.filter(y=>!y.ad.startsWith('(')),...x.filter(y=>y.ad.startsWith('('))];kur();const s=l.querySelector('[aria-pressed=true]'),u=l.closest('.kategoriler');if(s&&u)u.scrollTop=s.offsetTop-80;}).catch(()=>{});
 return h('div.kategoriler',{},a,l);
}
// Aranan sözcükler adda belirgin yazılır
function isaretli(ad,metin){
 const s=metin.trim().split(/\s+/).filter(x=>x.length>1).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));if(!s.length)return ad;
 return ad.split(new RegExp('('+s.join('|')+')','i')).map((x,i)=>i%2?h('mark',{},x):x).filter(x=>x!=='');
}
// Katalog ve "Hangi setlerde?" satırı. renk: [no, ad], resmi ona göredir. + seçili listeye ekler; parçanın rengi belli değilse (renkler birden çok ya da bilinmiyor) önce pencerede sorulur
const hizliEkle=(u,renk)=>dene(async()=>{if(katalog.ayir&&sayfa==='katalog'||u.tur==='P'&&!renk)return katalogAc(u);await ekle(listelik(u,renk,ilkDurum(u.tur)));git('ana');});
function sonucSatir(u,{renk,eklenen=renk,ad=u.ad,alt,ac,arti}){
 const kat=sayfa==='katalog'&&!arti,k=istekAnahtar({...u,renk:eklenen?.[0]||0}),bir=u.tur!=='P'||!!eklenen,var_=kat&&h('small.elde'),y=kat&&bir&&h('span.yildizlar',{},h('i.sari',{role:'img','aria-label':'İstek listende'},ikon(I.dort)));
 const e=h('div.sonuc',{onclick:e=>{if(!e.target.closest('.simge'))ac(u);}},foto(u,renk?.[0]??u.renk??0),h('div.kim',{},h('button.ad',{title:u.ad},ad),var_,h('small.alt',{},alt)),simge(I.arti,u.kod+' listeye ekle',arti?dene(arti):hizliEkle(u,eklenen),'',{title:tamAd(liste())+' içine ekle'}),y);
 // Rengi belli olmayan parçada bütün renkleri birlikte sayılır
 if(kat){e.tazele=()=>{const o=elde(),n=bir?o.adet.get(k)||0:[...o.adet].reduce((t,[x,a])=>x.startsWith(u.tur+u.kod+'|')?t+a:t,0);var_.hidden=!n;var_.textContent=n?'Listende var: '+n.toLocaleString('tr-TR')+' adet':'';
 if(y)y.hidden=!o.istek.has(k);};e.tazele();}
 return e;
}
function sonucTazele(){for(const e of document.querySelectorAll('.ekleme'))e.istekYaz?.();if(sayfa==='katalog')for(const e of document.querySelectorAll('.sonuc'))e.tazele?.();}
// Ayrıntı: PC'de katalogun sağ paneli, telefonda ve öbür sayfalarda pencere
const katalogPencere=u=>tabaka('Katalog',kapat=>katalogDetay(u,{kapat}));
function katalogAc(u){
 if(sayfa==='katalog')sonAra(katalog.metin);
 if(katalog.ayir&&sayfa==='katalog'&&ayrilirMi(u))return ayirAc(u);
 if(sayfa==='katalog'&&panelli.matches&&!document.querySelector('dialog[open]'))return katalogSec(u);
 // Set, figür ve parça kendi sayfasında açılır; ekleme, fiyat ve parçaları oradadır. BrickLink anahtarında içerik her bakışta sorulmasın diye pencere
 if(/^[SMP]$/.test(u.tur)&&!u.esiz&&!V.blMi(veri.ayar))return G.ac(u,u.tur==='P'&&u.renkler?.length===1?u.renkler[0]:null,u.tur==='P'?'S':'I');
 katalogPencere(u);
}
// Panel yerinde değişir, sonuçlar yeniden çizilmez. Seçili ürüne yeniden basınca (Enter) ekleme alanına geçilir
function katalogSec(u){
 const k=katalog;if(k.secili===u&&k.panel?.isConnected){k.panel.querySelector('.ekleme').odakla();return;}
 k.secili=u;const p=h('aside.yan',{'aria-label':u.ad},h('div.pbas',{},h('h2',{},'Listeye ekle'),simge(I.kapat,'Kapat',()=>katalogKapat())),katalogDetay(u,{panel:true}));
 if(k.panel?.isConnected)k.panel.replaceWith(p);else document.querySelector('.katduzen')?.append(p);k.panel=p;katalogIsaret();
}
function katalogKapat(){katalog.secili=katalog.panel=null;document.querySelector('.katduzen>.yan')?.remove();katalogIsaret();document.querySelector('#ust .ara input')?.focus({preventScroll:true});}
let katalogIsaret=()=>{};
const izgaraMi=()=>(localStorage.getItem('katalogGorunum')||'kutu')==='kutu';
const katSuzgecleri=k=>[k.kategori&&[k.kategori,{kategori:''}],(k.yil1||k.yil2)&&[(k.yil1||'…')+' – '+(k.yil2||'…'),{yil1:0,yil2:0}],k.suz&&['Fiyatı çekilmiş',{suz:''}]].filter(Boolean);
const temizSuzgec={kategori:'',yil1:0,yil2:0,suz:'',hepsi:true};
// Tür ya da süzgeç baştan değişince sonuçlar da boşalır
function katalogSifirla(o){Object.assign(katalog,o,{toplam:null,urunler:[],surer:false,not:''});katalog.no++;ciz();$('sayfa').scrollTop=0;}
function katalogSuzgecAc(){tabaka('Süzgeç',kapat=>{
 const k=katalog,govde=h('div'),git2=h('button.ana',{onclick:kapat});
 katSayi=()=>{git2.textContent=k.toplam==null?'Göster':k.toplam.toLocaleString('tr-TR')+' ürünü göster';};
 const uygula=()=>{k.hepsi=true;$('sayfa').scrollTop=0;katalogAra();};
 const yil=(y,alan)=>h('input',{type:'number',min:1949,max:2100,placeholder:y,'aria-label':'Yıl, '+y.toLowerCase(),value:k[alan]||'',onchange:e=>{const v=Math.round(+e.target.value);k[alan]=v>=1900&&v<=2100?v:0;if(!k[alan])e.target.value='';uygula();}});
 const kur=()=>{
 const boy=h('input',{type:'range',min:120,max:340,step:10,value:veri.ayar.boy,'aria-label':'Resim boyu',oninput:()=>document.querySelector('.sonuclar')?.style.setProperty('--boy',boy.value+'px'),onchange:dene(async()=>{veri.ayar.boy=+boy.value;await yazVeri();})});
 govde.replaceChildren(grup('Sırala',secimler('Sırala',[['','Önerilen'],['yeni','En yeni'],['eski','En eski'],['ad','Ada göre'],['kod','Koda göre'],['pahali','Pahalı'],['ucuz','Ucuz']],k.sirala,v=>{k.sirala=v;uygula();})),
 ...(k.tur==='P'?[]:[grup('Yıl',h('div.cift',{},yil('En az','yil1'),yil('En çok','yil2')))]),
 grup('Göster',secimler('Göster',[['','Hepsi'],['fiyat','Fiyatı çekilmiş']],k.suz,v=>{k.suz=v;uygula();})),
 ...(pc.matches?[grup('Resim boyu',boy)]:[]));katSayi();};
 kur();return [govde,h('div.palt',{},h('button',{onclick:()=>{Object.assign(k,temizSuzgec,{sirala:''});uygula();kur();}},'Temizle'),git2)];
},'#ust .suzac');}
// Telefon ve tablette kategoriler sağdan açılan menüdedir (kullanıcının isteği); geniş ekranda solda hep açık durur
const kategoriMenu=secildi=>tabaka('Kategoriler',kapat=>{const e=kategoriAgaci(katalog,()=>{kapat();secildi();},true);e.classList.add('sagkat');return e;},'#ust .katdugme');
let katSayi=()=>{};
const digerTurAc=()=>tabaka('Diğer türler',kapat=>[...digerTur,'hepsi'].map(t=>h('button.secenek',{'aria-current':katalog.tur===t?'true':null,onclick:()=>{kapat();katalogSifirla({tur:t,...temizSuzgec});}},h('span',{},t==='hepsi'?'Hepsi':turAd[t]),katalog.tur===t&&ikon(I.tik))),'#ust .digertur');
function sayfaKatalog(){
 const son=h('div.sonlar',{role:'group','aria-label':'Son baktıkların'}),sonKur=()=>{const o=sonOku();son.hidden=!!k.metin.trim()||!!katSuzgecleri(k).length||!(o.ara.length+o.kat.length);if(!son.hidden)son.replaceChildren(...o.ara.map(m=>h('button',{title:'Yeniden ara',onclick:()=>katalogSifirla({metin:m})},ikon(I.ara),h('span',{},m))),...o.kat.map(x=>h('button',{title:'Kategoriyi aç',onclick:()=>{sonKategori(x.tur,x.ad);katalogSifirla({tur:x.tur,...temizSuzgec,kategori:x.ad});}},ikon(I.satirlar),h('span',{},x.ad))),simge(I.cop,'Son baktıklarını temizle',()=>{sonKoy({ara:[],kat:[]});sonKur();}));};
 const k=katalog,kutu=h('div.sonuclar'+(izgaraMi()?'.izgara':'')),not=h('span',{role:'status'}),ustnot=h('div.ustnot'),alt=h('div.altnot'),suzulen=h('div.suzulen'),sonuclar=h('div');let n=0,ilk=null;kutu.style.setProperty('--boy',veri.ayar.boy+'px');
 // Sona yaklaşınca sonraki ürünler gelir
 const sonda=()=>{const m=$('sayfa');if(kutu.isConnected&&k.toplam!=null&&m.scrollHeight-m.scrollTop-m.clientHeight<800)katalogAra(true);};$('sayfa').onscroll=sonda;
 const bastan=()=>{$('sayfa').scrollTop=0;katalogAra();katalogDoldur();};
 const etiket=new Map(),etiketle=u=>{const e=etiket.get(u),f=V.gecerli(u.fiyat);if(!e)return;e.hidden=!f?.satista.ort;e.textContent=f?.satista.ort?tam(f.satista.ort):'';e.title=f?tarihYazi(f):'';};
 // Ayrıntıda çekilen fiyat, varsayılan durum ve renkteyse satıra da yazılır
 fiyatGeldi=(u,b)=>{if(b.durum===ilkDurum(u.tur)&&(b.renk||0)===(ilkRenk(u)?.[0]??0)){u.fiyat=b.fiyat;etiketle(u);}};
 // Yalnızca ekrana gelmiş ürünlerin fiyatı, toplu. API'de ürün başına 2 çağrı gider.
 const cek=dene(async()=>{
 const l=k.urunler.filter(u=>!(u.fiyat&&Date.now()-u.fiyat.alindi<V.omur(veri.ayar))).map(u=>[u,listelik(u,ilkRenk(u),ilkDurum(u.tur))]).filter(x=>!fiyatsiz(x[1])).slice(0,200);
 if(!l.length)throw new Error('Fiyatı çekilecek yeni ürün yok');
 for(let i=0;i<l.length;i+=40){const p=l.slice(i,i+40);await fiyatla(p.map(x=>x[1]));for(const [u,b] of p)if(b.fiyat){u.fiyat=b.fiyat;etiketle(u);}}
 });
 // Seçili ürün işaretlenir; panel açılıp sütunlar kayınca da görünür kalır
 const satirlar=new Map();katalogIsaret=()=>{duzenEl.classList.toggle('acik',!!k.panel);for(const [u,e] of satirlar)e.classList.toggle('secili',u===k.secili);satirlar.get(k.secili)?.scrollIntoView({block:'nearest'});};
 const satir=u=>{
 const f=h('b'),tur=k.tur.length>1&&turAd[u.tur];etiket.set(u,f);etiketle(u);
 const e=sonucSatir(u,{renk:ilkRenk(u),eklenen:u.tur==='P'&&u.renkler?.length!==1?null:ilkRenk(u),ad:isaretli(u.ad,k.metin),alt:[h('span',{},h('b.kodno',{},u.kod),h('span.ekbilgi',{},[u.yil,tur].filter(Boolean).map(x=>' · '+x).join(''))),f],ac:katalogAc});
 if(u===k.secili)e.classList.add('secili');satirlar.set(u,e);return e;};
 // Ok tuşları: yan, alt ve üst ürüne geçer, paneli açar. İlk satırdan yukarısı arama kutusudur
 const gez=e=>{
 const d0={ArrowRight:1,ArrowLeft:-1,ArrowDown:0,ArrowUp:0}[e.key];if(d0==null||!panelli.matches||!e.target.closest('.sonuc .ad'))return;e.preventDefault();
 const l=[...kutu.children],i=l.indexOf(e.target.closest('.sonuc')),b=l.findIndex(x=>x.offsetTop!==l[0].offsetTop),d=d0||(e.key==='ArrowDown'?1:-1)*(b<0?l.length:b);
 if(l[i+d])sec1(l[i+d]);else if(i+d<0)document.querySelector('#ust .ara input')?.focus();},
 sec1=e=>{e.querySelector('.ad').focus();if(!k.ayir)katalogSec([...satirlar].find(x=>x[1]===e)[0]);};
 kutu.addEventListener('keydown',gez);
 katalogDoldur=()=>{
 if(katalog!==k||sayfa!=='katalog')return;katSayi();
 const s=katSuzgecleri(k);suzulen.hidden=!s.length&&!k.ayir;suzulen.replaceChildren(...suzulenler([...(k.ayir?[['Parçalarına ayrılacak '+(k.tur==='M'?'figürü':'seti')+' seç',()=>{k.ayir=false;ciz();}]]:[]),...s.map(([y,o])=>[y,()=>katalogSifirla({...o,hepsi:true})])]));suzSay(s.length);
 const sayi=k.toplam?.toLocaleString('tr-TR'),b=kodDugme(k),aranan=k.metin.trim();
 if(k.not){sonuclar.replaceChildren(h('div.bos',{role:'status'},ikon(I.ara,1),h('p',{},k.not),h('button',{onclick:()=>katalogAra()},'Yeniden dene')));n=0;ilk=null;return;}
 if(k.bekle&&!k.urunler.length){sonuclar.replaceChildren(h('div.urunler',{role:'status','aria-label':'Aranıyor'},Array.from({length:6},()=>h('div.iskelet'))));return;}
 if(k.toplam===0&&!k.surer){sonuclar.replaceChildren(h('div.bos',{},ikon(I.ara,1),h('b',{},aranan?'“'+aranan+'” bulunamadı':'Uyan ürün yok'),h('p',{},b?'Yazımı ve türü kontrol et. Kod doğruysa doğrudan fiyat sorabilirsin.':'Yazımı, türü ve süzgeci kontrol et.'),b,s.length>0&&h('button',{onclick:()=>katalogSifirla({...temizSuzgec,hepsi:true})},'Süzgeci temizle')));n=0;ilk=null;return;}
 if(k.toplam==null)return;
 sonKur();clearTimeout(sonBekle);if(aranan&&k.toplam&&!k.surer)sonBekle=setTimeout(()=>{if(katalog===k&&k.metin.trim()===aranan)sonAra(aranan);},1500);
 not.textContent=aranan?sayi+' sonuç':(k.kategori?k.kategori+', ':'')+sayi+' '+katalogAdi(k.tur);ustnot.replaceChildren(not,h('button',{onclick:cek},ikon(I.etiket),'Fiyatları göster'),simge(...(izgaraMi()?[I.satirlar,'Liste görünümüne geç']:[I.kareler,'Kutu görünümüne geç']),()=>{localStorage.setItem('katalogGorunum',izgaraMi()?'liste':'kutu');ciz();document.querySelector('.ustnot .katgor')?.focus({preventScroll:true});},'.katgor'));alt.replaceChildren(...(b?[b]:[]));
 if(n>k.urunler.length||ilk!==k.urunler[0]){kutu.replaceChildren();etiket.clear();satirlar.clear();n=0;ilk=k.urunler[0];if(kutu.isConnected)$('sayfa').scrollTop=0;}
 if(!kutu.isConnected)sonuclar.replaceChildren(son,ustnot,kutu,alt);
 for(;n<k.urunler.length;n++)kutu.append(satir(k.urunler[n]));
 sonda();
 };
 // İkisi (minifigür ve set) açık gelir; hep tek düğme seçilidir
 const turDugme=t=>h('button',{'aria-pressed':String(k.tur===t),onclick:()=>k.tur!==t&&katalogSifirla({tur:t,...temizSuzgec})},t==='MS'?'İkisi':turAd[t]),baska=k.tur==='hepsi'?'Hepsi':digerTur.includes(k.tur)&&turAd[k.tur];
 const ust=h('div.katbas',{},h('h1.gizli',{},'Katalog'),h('div.bolum',{role:'group','aria-label':'Tür'},turDugme('MS'),turDugme('M'),turDugme('S'),turDugme('P'),h('button.digertur',{'aria-pressed':String(!!baska),'aria-haspopup':'dialog',onclick:digerTurAc},baska||'Diğer',ikon(I.asagi))),
 araKutu('Ad ya da kod yaz',k.metin,v=>{k.metin=v;clearTimeout(bekle);bekle=setTimeout(bastan,120);},suzDugme(katalogSuzgecAc)),
 !genis.matches&&h('button.katdugme'+(k.kategori?'.acik':''),{'aria-haspopup':'dialog',onclick:()=>kategoriMenu(()=>{bastan();ciz();})},ikon(I.satirlar),h('span',{},'Kategoriler')));
 ust.querySelector('.ara input').addEventListener('keydown',e=>{const s=kutu.firstElementChild;if(e.key==='ArrowDown'&&panelli.matches&&s?.isConnected){e.preventDefault();sec1(s);}});
 if(k.toplam!=null&&!k.surer&&k.durum!==ilkDurum(k.tur)){k.toplam=null;k.urunler=[];}
 if(!panelli.matches)k.secili=k.panel=null;
 // Panel aynı öğedir: sayfa yeniden çizilince yazılanlar kaybolmaz
 const duzenEl=h('div.katduzen'+(k.panel?'.acik':''),{},genis.matches&&kategoriAgaci(k,bastan),sonuclar,k.panel);k.panel?.querySelector('.ekleme').tazele();
 return {ust,alt:suzulen,ic:[duzenEl],sonra:()=>{katalogDoldur();if(k.toplam==null&&!k.surer)katalogAra();}};
}
let fiyatGeldi=()=>{};
// Ürünü inceleme ve listeye ekleme. Tek içerik: PC'de katalogun sağ panelinde (panel), telefonda ve öbür sayfalarda pencerede durur.
// eklendi: taranan parça, ekledikten sonra listeye gidilmez, o çağrılır. Parçada rengi seçilmeden eklenmez, fiyat sorulmaz.
const ALAN={alis:'Alış',satis:'Satış',gelen:'Gelen teklif',benim:'Benim teklifim',hedef:'Hedef fiyat'};
function katalogDetay(u,{kapat=()=>{},eklendi,panel=false}={}){
 u.renkler??=[];const parca=u.tur==='P',secilmis=()=>u.renkler.length===1||!parca?u.renkler[0]:u.renkler.find(x=>x[0]===sonRenk);
 const gecerli=()=>!panel||katalog.secili===u;let r=secilmis()||null,renkSecildi=false,a=null,no=0,sayac;
 const yazi=(y,i,...ek)=>h('label',{},y,i,...ek),sayi=o=>h('input',{inputMode:'decimal',maxLength:60,autocomplete:'off',...o});
 const du=h('select',{},[['1','İkinci el'],['0','Sıfır']].map(([v,y])=>h('option',{value:v},y)));du.value=String(ilkDurum(u.tur));
 const li=h('select'),hedef=()=>veri.listeler.find(l=>l.id===li.value),listeKur=s=>{li.replaceChildren(...veri.listeler.map(l=>h('option',{value:l.id},tamAd(l))),h('option',{value:'yeni'},'+ Yeni liste'));li.value=veri.listeler.some(l=>l.id===s)||s==='yeni'?s:liste().id;};listeKur(liste().id);
 const adet=h('input',{inputMode:'numeric',maxLength:5,value:'1','aria-label':'Adet'}),adim=n=>()=>{adet.value=String(Math.min(V.EN_COK_ADET,Math.max(1,(parseInt(adet.value,10)||1)+n)));bilgiYaz();};
 const i1=sayi(),i2=sayi(),y1=h('span'),y2=h('span'),l1=h('label',{},y1,i1),l2=h('label',{},y2,i2),nt=h('input',{maxLength:300,placeholder:'Kutu durumu, kimden alındı…'});
 // Listede Alış ve Satış; teklifte ve istekte onların kendi alanları
 const alanlar=()=>{const l=hedef();return l?.istek?[null,'hedef']:l?.teklif?['gelen','benim']:['alis','satis'];};
 const alanKur=()=>{const [x,y]=alanlar();l1.hidden=!x;y1.textContent=ALAN[x]||'';y2.textContent=ALAN[y];};
 const oku1=()=>{const n=+adet.value,[x,y]=alanlar(),o={adet:n,not:nt.value.trim()};if(!Number.isInteger(n)||n<1||n>V.EN_COK_ADET)throw new Error('Adet 1 veya fazlası olmalı');if(x)o[x]=oku(i1.value);o[y]=oku(i2.value);return o;};
 const bilgi=h('small.eklebilgi',{role:'status'}),bilgiYaz=()=>{
 const l=hedef();let x,y='';try{x=oku1();}catch{x={};}
 if(a&&l){const v=V.katilan(a,l,x),b=!v&&aynisi(a,l,a.durum),yer=l===liste()?'Listende ':l.ad+' içinde ',say=k=>k.adet.toLocaleString('tr-TR');y=v?yer+say(v)+' adet var, üstüne eklenecek.':b?yer+say(b)+' adet var; fiyatı ya da notu farklı, ayrı satır olur.':'';}
 bilgi.textContent=y;};
 const tutar=h('div.tutar'),f=h('small'),tablo=h('div'),resim=h('div'),ad=h('h2',{},u.ad),icinde=h('div');
 const goster=b=>{const v=blFiyat(b);tutar.hidden=false;tutar.textContent=v?tam(v):b.yok||b.hata||b.fiyat?'Fiyat yok':'\u00a0';f.textContent=fiyatNotu(b);};
 const renkler=parca||u.renkler.length?renkAlan(r,()=>u.renkler.length?u.renkler:renkSoz||[],x=>{r=x;renkSecildi=true;sonRenk=x[0];yenile();}):null;
 const satisaYaz=v=>{i2.value=yaz(v);bilgiYaz();};
 // Hızlı gezerken her ürün için sorulmaz: panelde kısa bir bekleme vardır, geç gelen eski yanıt yazılmaz
 const yenile=()=>{
 const m=++no;clearTimeout(sayac);tablo.replaceChildren();istekYaz();const icerik=()=>icinde.replaceChildren(G.kisa(u,{renk:renkSecildi?r:null,git:kapat}));
 if(parca&&!r){a=null;resim.replaceChildren(foto(u,u.renk||ilkRenk(u)?.[0]||0));tutar.hidden=true;f.textContent=u.renkler.length?'Rengini seçince fiyatı gelir.':'Rengini seç. Bilinen renkleri aranıyor…';bilgiYaz();sayac=setTimeout(()=>{if(gecerli())icerik();},panel?250:0);return;}
 const b=a=listelik(u,r,+du.value);resim.replaceChildren(foto(b));goster(b);bilgiYaz();
 sayac=setTimeout(async()=>{
 if(m!==no||!gecerli())return;icerik();
 try{await fiyatla([b]);if(!b.fiyat&&!b.yok)b.hata='BrickLink\'te fiyat yok';}catch(e){b.hata=e.message;}
 if(m!==no)return;ad.textContent=b.ad;goster(b);if(b.fiyat){tablo.replaceChildren(fiyatTablo(b,satisaYaz));fiyatGeldi(u,b);}},panel?250:0);};
 const listeyeUy=()=>{const l=hedef(),d=l&&listeDurum(l);alanKur();if(d!=null&&+du.value!==d){du.value=String(d);yenile();}else bilgiYaz();};
 du.addEventListener('change',yenile);li.addEventListener('change',listeyeUy);
 // kal: pencere kapanmaz, sıradaki girilir. Panelde odak aramaya döner.
 const ekleYap=kal=>dene(async()=>{
 if(!a)throw new Error('Önce rengini seç');const x=oku1(),y=a;let l=hedef();if(!l){l=await yeniListe();if(!l)return;l.durum=+du.value;listeKur(l.id);alanKur();}
 if(eklendi){kapat();return eklendi(y,l,x);}
 await ekle(y,l,x,true);if(!kal){kapat();return listeAc(l);}
 adet.value='1';i1.value=i2.value=nt.value='';seriYaz();eklemeDegisti();if(panel){const s=document.querySelector('#ust .ara input');s?.focus({preventScroll:true});s?.select();}
 else{const s=govde.closest('dialog');if(s)s.scrollTop=0;}});
 const dugmeler=panel?[h('button.ana',{type:'submit'},ikon(I.arti),'Ekle'),h('button',{type:'button',onclick:ekleYap(false)},'Ekle, listeye git')]:[h('button.ana',{type:'submit'},ikon(I.arti),'Listeye ekle'),!eklendi&&h('button',{type:'button',onclick:ekleYap(true)},'Ekle, devam et')];
 const form=h('form.form',{autocomplete:'off',oninput:bilgiYaz,onsubmit:e=>{e.preventDefault();ekleYap(panel)({currentTarget:form.querySelector('[type=submit]')});}},renkler,
 h('div.cift',{},h('label',{},'Liste',li),h('label',{},'Durum',du)),h('div.cift.uclu',{},l1,l2,h('label',{},'Adet',h('span.sayac',{},simge(I.eksi,'Azalt',adim(-1),'',{type:'button'}),adet,simge(I.arti,'Artır',adim(1),'',{type:'button'})))),h('label',{},'Not',nt),bilgi,h('div.eklesatir',{},dugmeler));
 // İstek listesi düğmesi: parçada önce renk seçilir
 const istekD=!eklendi&&!u.esiz&&h('button.istekdugme',{type:'button',onclick:dene(()=>istekDegis(u,r))},ikon(I.dort),h('span')),istekYaz=()=>{if(!istekD)return;const i=elde().istek.has(istekAnahtar({...u,renk:parca?r?.[0]||0:0}));istekD.disabled=parca&&!r;istekD.classList.toggle('acik',i);istekD.lastChild.textContent=i?'İstek listenden çıkar':'İstek listene ekle';};
 const govde=h('div.detay.ekleme',{},h('div.kimlik',{},resim,h('div',{},ad,h('small.kod',{},h('b.kodno',{},u.kod),h('span',{},[u.kategori,u.yil].filter(Boolean).join(' · '))),tutar,f)),form,istekD,
 icinde,tablo,altSira({...u,renk:0},!eklendi&&V.blMi(veri.ayar)&&(()=>{kapat();G.ac(u,renkSecildi?r:null);}),!eklendi&&(()=>{kapat();ayirAc(u);})),!eklendi&&seriKutu('katalog'));
 // odakla: seçili üründe Enter; tazele: listeler başka yerden değişmiş olabilir
 Object.assign(govde,{bilgiYaz,istekYaz,odakla(){(parca&&!r?renkler.querySelector('button'):adet).focus();if(r||!parca)adet.select();},tazele(){listeKur(li.value);alanKur();bilgiYaz();}});
 alanKur();listeyeUy();yenile();
 if(parca&&!u.renkler.length)(renkSoz=V.parcaRenkleri(u.kod,veri.ayar)).then(l=>{u.renkler=l;if(!r&&secilmis()){r=secilmis();renkler.koy(r);yenile();}else if(!r)f.textContent=l.length?'Rengini seçince fiyatı gelir.':'Bilinen renkleri bulunamadı, bütün renklerden seç.';},e=>{if(!r)f.textContent=e.message;});
 return govde;
}
const eklemeDegisti=()=>{for(const e of document.querySelectorAll('.ekleme'))e.bilgiYaz();};
const bosAd=ad=>{const s=ad.slice(0,60).trim();let a=s,n=2;while(veri.listeler.some(x=>sade(x.ad)===sade(a)))a=s.slice(0,54)+' ('+n+++')';return a;};
// Set ya da figür parçalarına ayrılır (hesap V.parcala). kaynak: listeden açıldıysa ürünün durduğu liste
// secili: yalnız bu parçalar eklenir. bitti(mesaj,geri): verilirse sayfada kalınır (Parçalar sayfası), yoksa hedef liste açılır
function ayirAc(u,kaynak,{secili,bitti}={}){tabaka(secili?'Seçilenleri ekle':bitti?'Bütün parçaları ekle':'Parçalarına ayır',kapat=>{let birer=false;
 const set=u.tur==='S',ls=listeler(),var_=kaynak&&u.adet,n=v=>v.toLocaleString('tr-TR');let p=null,ek='',hataYazi='',no=0,pay=null,figur='butun',plan=null;
 const adet=h('input',{inputMode:'numeric',maxLength:4,value:'1','aria-label':'Kaç adet',oninput:()=>yaz1()}),adim=k=>()=>{adet.value=String(Math.max(1,(parseInt(adet.value,10)||1)+k));yaz1();};
 const hs=h('select',{},h('option',{value:'yeni'},'+ Yeni liste (setin adıyla)'),ls.map(l=>h('option',{value:l.id},l.ad))),hedef=()=>ls.find(l=>l.id===hs.value)||null;
 const du=h('select',{},h('option',{value:'1'},'İkinci el'),h('option',{value:'0'},'Sıfır'));du.value=String(kaynak?u.durum:ilkDurum('P'));if(bitti&&ls.includes(liste()))hs.value=liste().id;
 const cik=kaynak&&h('input',{type:'checkbox',checked:true,onchange:()=>yaz1()}),ozet=h('b.ayirozet',{role:'status'}),notlar=h('div.ayirnot'),yap=h('button.ana',{disabled:true},bitti?'Listeye ekle':'Parçalarına ayır');
 const kac=()=>{const k=+adet.value;if(!Number.isInteger(k)||k<1||k>999)throw new Error('Adet 1 ile 999 arası olmalı');if(cik?.checked&&k>var_)throw new Error('Listende '+var_+' adet var');return k;};
 const yaz1=()=>{
 let k=1,y='';try{k=kac();}catch(e){y=e.message;}
 yap.disabled=true;if(!p){ozet.textContent=hataYazi||'Parçalar geliyor…';notlar.replaceChildren(...(hataYazi?[h('button',{type:'button',onclick:()=>getir()},ikon(I.yenile),'Yeniden dene')]:[]));return;}
 plan=V.ayirPlan(p,hedef(),k,+du.value);y||=plan.hata;ozet.textContent=!p.length?'Parçası kayıtlı değil':[plan.cesit&&n(plan.cesit)+' çeşit, '+n(plan.parca)+' parça',plan.figur&&n(plan.figur)+' minifigür'].filter(Boolean).join(', ');
 const c=V.blMi(veri.ayar)?V.cagriSay(plan.acilan):0;
 notlar.replaceChildren(...(p.length?[y&&h('p.hata',{role:'alert'},y),plan.artan>0&&h('p',{},n(plan.artan)+' çeşit bu listede var, adedi artar.'),h('p',{},'Alış fiyatları boş gelir, sonra yazabilirsin.'),
 c>0&&h('p',{},'Fiyatlar için en çok '+n(c)+' BrickLink çağrısı gider.'+(pay?' Son 24 saatte '+n(pay.cagri||0)+' / '+n(pay.sinir||V.SINIR)+' kullanıldı.':'')+(pay&&!V.payYeter(c,pay)?' Günlük pay yetmediği için fiyatlar kendiliğinden sorulmaz.':'')),ek&&h('p',{},ek)]:[]).filter(Boolean));
 yap.disabled=!!y||!p.length;};
 const getir=async()=>{if(secili){p=secili.map(x=>birer?{...x,adet:1}:x);return yaz1();}const m=++no;p=null;hataYazi='';ek='';yaz1();try{const r=await G.icerikAl(u,figur);if(m!==no)return;if(r.hazir){p=r.parcalar||[];ek=r.not||'';
 if(kaynak&&u.eksik?.length&&u.adet===1){const e=V.eksikDus(p,u.eksik);p=e.p;if(e.n)ek=[ek,n(e.n)+' eksik parça listeye girmez.'].filter(Boolean).join(' ');}}else hataYazi=r.hata||'İçerik bilgisi henüz yok.';}catch(e){if(m!==no)return;hataYazi=e.message;}yaz1();};
 hs.addEventListener('change',()=>{const d=hedef()&&listeDurum(hedef());if(d!=null)du.value=String(d);yaz1();});du.addEventListener('change',yaz1);
 yap.addEventListener('click',dene(async()=>{
 const k=kac(),p0=kayit.id,l0=liste(),d=+du.value,yeni=!hedef(),l=hedef()||{id:crypto.randomUUID(),ad:bosAd(u.ad),durum:d,urunler:[]};if(!yeni&&!veri.listeler.includes(l))throw new Error('Bu liste silinmiş');
 const r=V.parcala({p,l,kac:k,durum:d,kaynak:cik?.checked?{l:kaynak,id:u.id}:null});if(yeni)veri.listeler.push(l);kapat();const geri=async()=>{if(kayit.id!==p0)return;r.geri();const i=veri.listeler.indexOf(l);if(yeni&&i>=0&&!l.urunler.length)veri.listeler.splice(i,1);if(!veri.listeler[veri.aktif])veri.aktif=0;await yazVeri();ciz();};
 if(bitti){await yazVeri();const mesaj=n(r.plan.cesit+(r.plan.figur?p.filter(x=>x.tur==='M').length:0))+' çeşit eklendi: '+l.ad;yapildi(mesaj,geri);return bitti(mesaj,geri);}
 await listeAc(l);
 // Tek adım: hedefe girenler çıkar, kaynaktan düşen döner, açılan yeni liste kalkar
 yapildi(u.kod+' parçalarına ayrıldı',async()=>{if(kayit.id!==p0)return;r.geri();const i=veri.listeler.indexOf(l);if(yeni&&i>=0&&!l.urunler.length)veri.listeler.splice(i,1);await listeAc(veri.listeler.includes(l0)?l0:veri.listeler[0]);});}));
 getir();if(V.blMi(veri.ayar))V.blDurum().then(d=>{pay=d;yaz1();},()=>{});
 return [h('div.detay',{},h('div.kimlik',{},foto(u),h('div',{},h('h2',{},u.ad),h('small.kod',{},h('b.kodno',{},u.kod)),ozet)),
 h('div.form',{},h('div.cift',{},h('label',{},'Kaç adet',h('span.sayac',{},simge(I.eksi,'Azalt',adim(-1),'',{type:'button'}),adet,simge(I.arti,'Artır',adim(1),'',{type:'button'}))),h('label',{},'Parçaların durumu',du)),
 secili&&h('div.renkalan',{},h('span',{},'Her parçadan'),secimler('Her parçadan',[['set','Setteki adedi kadar'],['bir','Birer tane']],'set',v=>{birer=v==='bir';return getir();},'bolum')),set&&!secili&&h('div.renkalan',{},h('span',{},'Minifigürler'),secimler('Minifigürler',[['butun','Bütün kalsın'],['parca','Parçalansın']],figur,v=>{figur=v;return getir();},'bolum')),h('label',{},'Hangi listeye?',hs),
 cik&&h('label.onay',{},cik,'Bu ürünü listeden çıkar')),notlar),h('div.palt',{},h('button',{onclick:kapat},'Vazgeç'),yap)];
});}
// ---- Listeler sayfası
// Son liste de silinebilir, yerine boş liste açılır. Geri alınabilir.
async function listeSil(l){
 if(!await onay(l.teklif?'Teklifi sil':'Listeyi sil',l.ad+' ve içindeki '+l.urunler.length+' ürün silinsin mi?','Sil','tehlike'))return;
 const i=veri.listeler.indexOf(l),a=liste(),p=kayit.id;if(i<0)return;let bos=null;
 veri.listeler.splice(i,1);if(!listeler().length)veri.listeler.push(bos={id:crypto.randomUUID(),ad:'Listem',urunler:[]});
 const k=veri.listeler[Math.min(i,veri.listeler.length-1)];veri.aktif=veri.listeler.indexOf(a!==l?a:k.teklif||k.istek?listeler().at(-1):k);listeSifirla();kontroller.delete(l.id);await yazVeri();ciz();
 yapildi(l.ad+' silindi',async()=>{if(kayit.id!==p)return;if(bos&&!bos.urunler.length)veri.listeler.splice(veri.listeler.indexOf(bos),1);veri.listeler.splice(i,0,l);veri.aktif=veri.listeler.indexOf(l);await yazVeri();ciz();});
}
// ---- Teklif: ana sayfada liste gibi açılır; ona özel olan yalnızca "…" menüsü ve aktarmadır
const teklifIsler=(l,capa)=>tabaka(tamAd(l),kapat=>[yedekSatir(kapat),geriSecenek(kapat),secenek(kapat,I.tasi,'Listeye aktar','Teklif işi bitince',()=>teklifAktarAc(l,capa)),secenek(kapat,I.ver,'Excel','Karşı tarafa, yalnızca senin teklifinle',async()=>{
 if(!l.urunler.length)throw new Error('Teklifte ürün yok');await indir(D.teklifExcel(l.urunler),D.BICIM.xlsx[1],(l.ad.replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').trim()||'Teklif')+' teklif.xlsx');}),
 ...hepsiniYap(kapat,l),secenek(kapat,I.yenile,'BL fiyatlarını yenile','',()=>tazele(true,[l])),secenek(kapat,I.kalem,'Adını değiştir','',()=>adDegistir(l)),ayrac(),secenek(kapat,I.cop,'Teklifi sil','',()=>listeSil(l),'.tehlike')],capa);
// Ürünler listeye girer, teklif kalkar; geri alınca ikisi de döner. Hesap V.teklifAktar'dadır.
function teklifAktarAc(t,capa){
 if(!t.urunler.length)throw new Error('Teklifte ürün yok');
 tabaka('Listeye aktar',kapat=>{
 const ls=listeler(),s=h('select',{},h('option',{value:'yeni'},'+ Yeni liste: '+t.ad),ls.map((l,i)=>h('option',{value:String(i)},l.ad))),bos=t.urunler.filter(u=>u.benim==null).length;
 const yap=h('button.ana',{onclick:dene(async()=>{
 const p=kayit.id,i=veri.listeler.indexOf(t),yeni=s.value==='yeni',l=yeni?{id:crypto.randomUUID(),ad:t.ad,urunler:[]}:ls[+s.value];if(i<0||!yeni&&!veri.listeler.includes(l))return;
 kapat();if(yeni)veri.listeler.push(l);const iz=V.teklifAktar(t,l);veri.listeler.splice(i,1);kontroller.delete(t.id);await listeAc(l);
 yapildi(iz.length+' çeşit '+l.ad+' listesine aktarıldı',async()=>{
 if(kayit.id!==p||veri.listeler.includes(t))return;V.teklifAktarGeri(l,iz);const k=veri.listeler.indexOf(l);if(yeni&&k>=0&&!l.urunler.length)veri.listeler.splice(k,1);
 veri.listeler.splice(i,0,t);await listeAc(t);});})},'Aktar');
 return [h('div.form',{},h('label',{},'Hangi listeye?',s),h('p',{},'Benim teklifim alış fiyatı olur.'+(bos?' '+bos+' üründe boş, alışı da boş kalır.':'')+' Listede aynı ürün varsa adedi artar, alışın ortalaması yazılır.'),yap)];
 },capa);
}
async function listeKopyala(l){
 veri.listeler.push({id:crypto.randomUUID(),ad:(l.ad+' kopya').slice(0,60),...(l.durum!=null?{durum:l.durum}:{}),urunler:structuredClone(l.urunler).map(u=>({...u,id:crypto.randomUUID()}))});await yazVeri();ciz();
}
const istekKisa=()=>{const l=istekler()[0],n=l&&firsatSay(l);return n?n+' ürün hedefin altında':l?.urunler.length?l.urunler.length+' ürün':'Almak istediklerin';};
const sayfaOzet=()=>({ust:h('div.bas2.ayarbas',{},simge(I.geri,'Listelere dön',()=>git('listeler'),'.geri'),ikon(I.grafik,1),h('h1',{},'Özet')),ic:[O.sayfaOzet({...arac,lira,V,api:V.blMi(veri.ayar),urunler:()=>listeler().flatMap(l=>l.urunler),listeler:()=>listeler().map(l=>({ad:l.ad,deger:toplamlar(l).bl})),toplam:()=>toplamlar({urunler:listeler().flatMap(l=>l.urunler)})})]});
function sayfaListeler(){
 const kart=l=>{
 const t=toplamlar(l),tarih=sonKontrol(l),capa='#l'+l.id+' .simge';
 const isler=()=>tabaka(l.ad,kapat=>[secenek(kapat,I.kalem,'Adını değiştir','',()=>adDegistir(l)),secenek(kapat,I.kopya,'Kopyala','',()=>listeKopyala(l)),secenek(kapat,I.yenile,'BL fiyatlarını yenile',tarih?'Son kontrol '+kisaTarih(tarih):'',()=>tazele(true,[l])),secenek(kapat,I.ver,'Dışa aktar','Excel ya da BSX',()=>disaAktar(l)),ayrac(),secenek(kapat,I.cop,'Listeyi sil','',()=>listeSil(l),'.tehlike')],capa);
 const resim=(t.acik.length?t.acik:l.urunler).slice(0,4),tutar=(l.istek?[['Hedef',t.hedef]]:l.teklif?[['Gelen teklif',t.gelen],['Benim teklifim',t.benim]]:[['Alış',t.alis],['Satış',t.satis],['Kâr',t.karli?t.kar:0],['Satılan',t.gelir]]).filter(x=>x[1]);
 return h('div.listekart'+(l===liste()?'.secili':''),{id:'l'+l.id,onclick:e=>{if(!e.target.closest('.simge'))dene(()=>listeAc(l))();}},
 h('div.resimler',{},resim.map(u=>foto(u)),!resim.length&&h('span.foto.resimsiz.bosliste',{},ikon(I.liste,1))),
 h('div.ozet',{},h('b.tutar',{title:'BL toplamı'},lira(t.bl)),h('button.ad',{title:l.ad,'aria-current':l===liste()?'true':null},adYaz(l)),h('small',{},t.adet?t.adet+' ürün'+(l.istek?firsatYazi(l):tarih?' · fiyatlar '+new Date(tarih).toLocaleDateString('tr-TR',{day:'numeric',month:'short'}):''):l.urunler.length?'Hepsi satıldı':'Boş liste')),
 simge(I.nokta,tamAd(l)+': diğer işler',l.teklif?()=>teklifIsler(l,capa):l.istek?()=>istekIsler(l,capa):isler),
 tutar.length>0&&h('dl',{},tutar.map(([y,v])=>h('div',{},h('dt',{},y),h('dd',{},lira(v))))));
 };
 const isler=()=>tabaka('Bütün listeler',kapat=>[yedekSatir(kapat),secenek(kapat,I.yenile,'Bütün fiyatları yenile','',()=>tazele(true,listeler())),secenek(kapat,I.ver,'Dışa aktar','Excel ya da BSX',()=>disaAktar()),ayrac(),...getirYollari().map(x=>secenek(kapat,...x)),secenek(kapat,I.getir,'Örnek Excel indir','Doldurup geri alırsın',ornekIndir)],'#ust .diger');
 return {ust:h('div.bas2',{},ikon(I.liste,1),h('h1',{},'Listeler'),yazili(simge(I.arti,'Yeni liste',yeniAc(),'.ana'),'Yeni liste'),yazili(digerDugme(isler),'Menü')),
 ic:[h('div.listeduzen',{},h('div.kisayol',{},h('button.secenek',{onclick:()=>git('ozet')},ikon(I.grafik,1),h('span',{},'Özet',h('small',{},'Satış ve kâr')),ikon(I.sag)),h('button.secenek',{onclick:dene(istekAc)},ikon(I.yildiz,1),h('span',{},'İstek listem',h('small'+(istekler().some(firsatSay)?'.firsatyazi':''),{},istekKisa())),ikon(I.sag))),h('div.listeler',{'data-kay':'listeler'},listeler().map(kart)),h('div.teklifler',{'data-kay':'teklifler'},h('div.tekbas',{},h('h2',{},'Teklifler'),h('button',{onclick:yeniAc(true)},ikon(I.arti),'Yeni teklif')),h('div.listeler',{},teklifler().map(kart))))]};
}

// ---- Ayarlar (ekran ayarlar.js'te; burada yalnız verilen parçalar)
const yedekSatir=kapat=>A.yedekVar()&&secenek(kapat,I.getir,'Yedek al',veri.ayar.yedek?.tarih?'Son yedek '+gunYazi(veri.ayar.yedek.tarih):'Henüz yedek almadın',()=>A.yedekAl(),'.yedekle');
const yazili=(d,y)=>{d.append(h('span.dugyazi',{},y));return d;};
const digerDugme=is=>simge(I.nokta,'Diğer işler'+(A.yedekVar()?', yedek alma zamanı geldi':''),is,'.diger'+(A.yedekVar()?'.var':''));
// Sunucu kaynağı hesabın kayıtlı ayarından okur: seçim sunucuya yazılmadan geçerli sayılmaz.
async function kaynakSec(k){
 const a=veri.ayar,eski=a.kaynak,once=V.kaynak(a);a.kaynak=k;await yazVeri();await es.gonder();
 if(es.m.get('')?.kirli||veri.ayar.kaynak!==k){if(eski)a.kaynak=eski;else delete a.kaynak;await yazVeri();throw new Error('Seçim kaydedilemedi. Bağlantını kontrol edip yeniden dene.');}
 if(once===k&&eski)return;
 // Eldeki fiyatlar durur, yenisi gelince değişir. Anahtar yoksa sorulacak yer yok.
 durumBellek.clear();acikBelge=null;sorulan.clear();otoHata=0;if(once!==k){for(const [i,x] of kontroller)if(x.hata)kontroller.delete(i);surenIs=null;if(k!=='bricklink'||a.api)otoTazele();}
 isikYaz();
}
// İlk açılış: yıldızları tanıtır, fiyat kaynağını seçtirir. Hesapta bir kez görünür (ayar.tanit); 1.0.4'ten önce kaynak seçmiş olana da bir kez sorulur.
// Kaynak hiç seçilmeden kapatılırsa sunucu kullanılır ve sonraki açılışta yine sorulur
async function kaynakSor(){
 const gerek=()=>!veri.ayar.kaynak||!veri.ayar.tanit;
 if(!gerek()||!es)return;try{await es.cek();}catch{return;}if(!gerek()||durdu||mesgul())return;
 await new Promise(bitti=>{let secim=veri.ayar.kaynak?V.kaynak(veri.ayar):null,oldu=false,surer=false;tabaka('BrickLab\'a hoş geldin',kapat=>{
  const n=h('p.asnot',{role:'status'},K.KATALOG_NOTU);let s=null;
  const g=T.gezinti(ADIMLAR,{hazir:()=>!!secim&&!surer,icerik:{yildiz:yildizYardim,kaynak:()=>[s=K.kaynakKartlari(arac,secim,k=>{secim=k;g.tazele();}),n]},bitir:async()=>{
    if(surer||!secim)return;surer=true;s.inert=true;g.tazele();n.textContent='Kaydediliyor…';
    try{if(secim!==veri.ayar.kaynak)await kaynakSec(secim);veri.ayar.tanit=1;await yazVeri();oldu=true;kapat();if(secim==='bricklink'&&!veri.ayar.api)await A.apiGir();}catch(e){n.textContent=e.message;}finally{surer=false;s.inert=false;g.tazele();}
    if(oldu)bitti();}});
  return g.kok;});
  usttekiPencere().addEventListener('close',async()=>{if(oldu)return;if(veri.ayar.kaynak&&!surer){veri.ayar.tanit=1;await yazVeri().catch(()=>{});}bitti();},{once:true});});
}
const yildizYardim=()=>[yildizRehber(),h('p.asnot',{},'Unutursan sağ üstteki bilgi düğmesine bas.')];
// Sonradan yeniden izlenen tanıtım: fiyat kaynağı adımı yoktur
const tanitimAc=()=>tabaka('BrickLab tanıtımı',kapat=>T.gezinti(ADIMLAR.filter(([k])=>k!=='kaynak'),{son:'Bitti',bitir:kapat,icerik:{yildiz:yildizYardim}}).kok);
// isaret: bölüm satırındaki küçük işaretin yazısı (görüş yanıtı, yeni sürüm)
const isaret={},gorusArac={...arac,alan,parolaAlan,pencere,onay,grup,indir,ekranYenile,pcDurum,isaret};
const A=ayarKur({...arac,arac,gorusArac,isaret,pc,get veri(){return veri;},get kayit(){return kayit;},get es(){return es;},get sayfa(){return sayfa;},
 pencere,onay,sor,parolaAlan,ciz,git,ekranYenile,yazVeri,indir,izinAl,tazele,kaynakSec,isikYaz,fiyatSifirla,durumUnut:()=>durumBellek.clear(),katalogUnut(){kategoriBellek.clear();katalog=bosKatalog();},
 listeler,toplamlar,satildiMi,lira,tam,dosyaSec,ornekIndir,disaAktar,eskiBekleyen,eskiAc,bilgiDuzenle,parolaDegistir,oturumlar,ikiAdim,cikis,verilerimIndir,hesapSil,yasalIcerik,yildizAc,tanitimAc});
// Ürün sayfası (icerik.js)
// Ekleme alanı: Alış, Satış (teklifte ve istekte onların alanı), Adet, liste ve Ekle. Yazılanlar form içinde durur, sayfa yeniden çizilince kaybolmaz
function urunEkleme({form:f,urun,renkSec,bitti}){
 const l=liste(),[x,y]=l.istek?[null,'hedef']:l.teklif?['gelen','benim']:['alis','satis'],alan=k=>k&&h('label',{},ALAN[k],h('input',{inputMode:'decimal',maxLength:60,autocomplete:'off',value:f[k]||'',oninput:e=>{f[k]=e.target.value;}}));
 const adet=h('input',{inputMode:'numeric',maxLength:5,value:f.adet||'1','aria-label':'Adet',oninput:()=>{f.adet=adet.value;}}),adim=n=>()=>{f.adet=adet.value=String(Math.min(V.EN_COK_ADET,Math.max(1,(parseInt(adet.value,10)||1)+n)));};
 const bilgi=h('small.eklebilgi',{role:'status'}),not=h('input',{maxLength:500,autocomplete:'off',placeholder:'Kutu durumu, kimden alındı…',value:f.not||'',oninput:()=>{f.not=not.value;}}),dugme=h('button.ana',{type:'submit'},ikon(I.arti),h('span'));
 const e=h('form.urunekle',{autocomplete:'off',onsubmit:o=>{o.preventDefault();dene(async()=>{
  const b=urun();if(!b)return renkSec();const n=+adet.value;if(!Number.isInteger(n)||n<1||n>V.EN_COK_ADET)throw new Error('Adet 1 veya fazlası olmalı');
  const p0=kayit.id,k={adet:n};if(x)k[x]=oku(f[x]||'');k[y]=oku(f[y]||'');if(f.not?.trim())k.not=f.not.trim();b.gorsel='';const fy=await Promise.resolve(durumFiyati(b,b.durum)).catch(()=>null);if(fy)b.fiyat=fy;
  const {iz}=V.ekle(b,l,k);await yazVeri();for(const a in f)delete f[a];for(const i of e.querySelectorAll('input'))i.value=i===adet?'1':'';
  const mesaj=b.kod+' ×'+n+' eklendi: '+l.ad,geri=async()=>{if(kayit.id!==p0||!veri.listeler.includes(l))return;V.ekleGeri(l,iz);await yazVeri();ciz();};yapildi(mesaj,geri);bitti(mesaj,geri);e.tazele();
 })({currentTarget:dugme});}},h('div.cift.uclu',{},alan(x),alan(y),h('label',{},'Adet',h('span.sayac',{},simge(I.eksi,'Azalt',adim(-1),'',{type:'button'}),adet,simge(I.arti,'Artır',adim(1),'',{type:'button'})))),h('label.genis',{},'Not',not),
  h('div.eklesatir',{},h('button.hedefdugme',{type:'button','aria-haspopup':'dialog',title:'Eklenecek liste',onclick:()=>hedefDegis()},h('b',{translate:'no'},tamAd(l)),ikon(I.asagi)),dugme),bilgi);
 e.tazele=()=>{const b=urun(),v=b&&aynisi(b,l,b.durum);dugme.lastChild.textContent=b?'Listeye ekle':'Rengini seç';bilgi.textContent=v?'Listende '+v.adet.toLocaleString('tr-TR')+' adet var':'';};e.tazele();return e;
}
// Üstte büyük tutar, altında iki durumun fiyatı. API'de öbür durum ancak seçilince sorulur
function urunFiyat(u,d,sec){
 const x={...u,durum:d},t=h('div.tutar',{role:'status'},'…');
 durumFiyati(x,d).then(f=>{t.textContent=fiyatMetni(V.gecerli(f)?.satista.ort||null);},()=>{t.textContent='Fiyat alınamadı';});
 return [t,durumSec(x,d,sec,y=>V.blMi(veri.ayar)&&y!==d?'Seçince gelir':'')];
}
// Parçalar sayfasındaki +: setteki adediyle seçili listeye girer, sayfada kalınır
async function parcaKoy(p,bitti){
 const l=liste(),p0=kayit.id,r=V.parcala({p,l,kac:1,durum:ilkDurum(p[0].tur,l),kaynak:null});await yazVeri();
 const mesaj=(p.length===1?p[0].kod+' ×'+p[0].adet:p.length+' çeşit')+' eklendi: '+l.ad,geri=async()=>{if(kayit.id!==p0||!veri.listeler.includes(l))return;r.geri();await yazVeri();ciz();};yapildi(mesaj,geri);bitti(mesaj,geri);
}
const hedefDegis=()=>listeSecici('.hedefdugme',async l=>{veri.aktif=veri.listeler.indexOf(l);listeSifirla();await yazVeri();ciz();});
const darEkran=matchMedia('(max-width:899px)');
const G=icerikKur({...arac,V,get sayfa(){return sayfa;},durdu:()=>durdu,kaydir:()=>$('sayfa'),git,katalogAc:katalogPencere,satir:sonucSatir,ilkRenk,listeler,boy:()=>veri.ayar.boy,izgara:()=>pc.matches,sormaz:()=>V.blMi(veri.ayar),kare:renkKare,hedef:()=>tamAd(liste()),hedefSec:hedefDegis,ekle:parcaKoy,dene,fiyat:urunFiyat,tablo:fiyatTablo,ekleme:urunEkleme,dar:()=>darEkran.matches,disari:u=>altSira(u),renkAc,ilkDurum,ayir:(u,secili,bitti)=>ayirAc(u,null,{secili,bitti})});

// ---- Çatı
const menu=[['ana','Ana sayfa',I.ev],['listeler','Listeler',I.liste],['tara','Tara',I.kamera],['katalog','Katalog',I.ara],['ayar','Ayarlar',I.ayar]];
// Telefonun durum çubuğu üst çubukla aynı renkte
const cubukRengi=()=>document.querySelectorAll('meta[name=theme-color]').forEach(m=>{m.content=getComputedStyle(document.body).backgroundColor;});
// Tema ve yazı ayarı <html> üstünde durur; açılışta titremesin diye localStorage'a da yazılır
const gorunumAlan={tema:'tema',yaziTipi:'yazi',yaziBoyu:'boy'};
function gorunumUygula(oku){for(const [k,d] of Object.entries(gorunumAlan)){const v=oku(k);if(v)document.documentElement.dataset[d]=v;}cubukRengi();}
// Her sayfa {ust, alt?, ic, sonra?} verir: başlık, süzgeç satırı, içerik, ekrana konunca yapılacak iş
function ciz(){
 if(durdu)return;
 if(duzen)duzen.birak();formKapan($('sayfa'));
 const m=$('sayfa'),y=m.dataset.s===sayfa?m.scrollTop:0,kay=[...m.querySelectorAll('[data-kay]')].map(e=>[e.dataset.kay,e.scrollTop]);gorunumUygula(k=>{localStorage.setItem(k,veri.ayar[k]);return veri.ayar[k];});
 const p={ana:sayfaAna,listeler:sayfaListeler,ozet:sayfaOzet,katalog:sayfaKatalog,tara:sayfaTara,ayar:A.sayfa,gecen:G.sayfa}[sayfa]();
 $('ust').replaceChildren(...[serit(),p.ust,p.alt].filter(Boolean));
 const mn=$('menu');if(!mn.childElementCount)mn.append(...menu.map(([k,ad,d])=>h('button',{'data-k':k,onclick:()=>git(k)},ikon(d,1),ad)));
 for(const b of mn.children)b.dataset.k===(sayfa==='ozet'?'listeler':sayfa==='gecen'?G.gelinen():sayfa)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
 m.replaceChildren(...p.ic.filter(Boolean));m.dataset.s=sayfa;for(const [k,v] of kay){const e=m.querySelector('[data-kay="'+k+'"]');if(e)e.scrollTop=v;}p.sonra?.();m.scrollTop=y;if(sayfa!=='katalog'&&sayfa!=='gecen')m.onscroll=null;
}
// hedef: liste zaten belli (ana sayfadaki Ekle), tarama başında sorulmaz
function git(k){if(k!=='tara'){kameraKapat();clearInterval(otoSayac);}else if(sayfa!=='tara'&&!tarama.url){taraOturum++;kuyruk=[];boslar=[];otoKare=null;tarama.not='';}if(k==='ayar'&&sayfa==='ayar')A.sifirla();if(k!=='katalog')katalog.ayir=false;sayfa=k;ciz();if(k!=='ana'&&!history.state?.ic)history.pushState({ic:1},'');if(k==='ana'){if(otoHata&&Date.now()-otoHata>1000){otoHata=0;if(!surenIs||surenIs.hata)isYaz(null);}otoTazele();}}
// Telefonun geri tuşu: önce pencere, sonra ayar bölümü ya da önceki ürün (Hangi setlerde?), sonra ana sayfa
addEventListener('popstate',()=>{
 const d=[...document.querySelectorAll('dialog[open]')].at(-1);if(!kayit||document.body.dataset.giris){d?.close();return;}const bolum=sayfa==='ayar'&&A.geriVar();
 if(!d&&!bolum){if(sayfa==='gecen')G.geri();else if(sayfa!=='ana')git(sayfa==='ozet'?'listeler':'ana');return;}
 history.pushState({ic:1},'');
 if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();}else A.geri();
});
// sunucu açılıp pencereye dönülünce fiyatlar beklemeden yeniden denenir
addEventListener('focus',()=>{if(kayit&&!durdu&&!document.body.dataset.giris&&sayfa==='ana'&&otoHata&&Date.now()-otoHata>5000){otoHata=0;isYaz(null);otoTazele();}});
// Klavye açık mı: görünen yükseklik aynı genişlikteki en büyük hâlinden belirgin kısaysa ve yazı kutusundaysak.
// Yalnızca odağa bakılmaz: Android'de klavye kapanınca odak kutuda kalır, menü gizli kalırdı.
let gorunen={en:0,boy:0};
const klavyeBak=()=>{const v=window.visualViewport;if(!v||v.scale>1.05)return;if(v.width!==gorunen.en)gorunen={en:v.width,boy:0};gorunen.boy=Math.max(gorunen.boy,v.height);
 const k=document.documentElement,acik=matchMedia('(pointer:coarse)').matches&&gorunen.boy-v.height>150&&['INPUT','TEXTAREA'].includes(document.activeElement?.tagName),yeni=acik&&!k.hasAttribute('data-klavye');k.toggleAttribute('data-klavye',acik);
 // iPhone'da klavye sayfayı kısaltmaz, altındaki pencereyi örter: pencere klavye kadar yukarı alınır
 k.style.setProperty('--klavye',(acik?Math.max(0,Math.round(k.clientHeight-v.height-v.offsetTop)):0)+'px');k.style.setProperty('--gorunen',Math.round(v.height)+'px');if(yeni)alanGoster();};
// Yazılan alan klavyenin, pencere başlığının ve alttaki düğmenin altında kalmaz (pay: stil.css, scroll-margin)
const alanGoster=()=>document.activeElement?.scrollIntoView({block:'nearest'});
window.visualViewport?.addEventListener('resize',klavyeBak);window.visualViewport?.addEventListener('scroll',klavyeBak);addEventListener('focusin',()=>{klavyeBak();if(document.documentElement.hasAttribute('data-klavye'))alanGoster();});addEventListener('focusout',()=>setTimeout(klavyeBak));klavyeBak();
// Arka plana geçince kamera kapanır, Tara'ya geri dönülünce yeniden açılır
let kameraDon=false;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(akis){kameraDon=true;kameraKapat();if(sayfa==='tara')ciz();}return;}
 if(kameraDon&&sayfa==='tara'&&!tarama.url&&!akis&&!durdu)kameraAc().catch(e=>hata(e.message));kameraDon=false;
});
(async()=>{
 if(!window.isSecureContext||!window.indexedDB){$('sayfa').textContent='BrickLab güvenli bir adresten açılmalı.';return;}
 if(!bildirim.showPopover){$('sayfa').textContent='Tarayıcı eski. iPhone ve iPad\'de iOS 17.5 ya da üstü gerekir.';return;}
 navigator.serviceWorker?.register('/sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{});
 gorunumUygula(k=>localStorage.getItem(k));
 await oburleriDurdur();
 await hesapAc();
 GB.baslat(gorusArac,kayit.id);setTimeout(()=>HK.hakkindaBak(gorusArac).then(()=>{if(isaret.hakkinda)ekranYenile();}).catch(()=>{}),3000);
 // Bağlantı yokken seçim kaydedilemez, sonraki açılışta sorulur
 if(sayfa==='ana')git('ana');esitYaz();kaynakSor().then(eskiOner).catch(e=>hata(e.message));
})().catch(()=>{$('sayfa').textContent='Veriler açılamadı. Tarayıcının depolama iznini kontrol et.';});
