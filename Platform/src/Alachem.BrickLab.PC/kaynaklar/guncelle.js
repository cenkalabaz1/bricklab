// Pi paketini ve PC uygulamasının paketini yükleme (Ayarlar › Hakkında, yalnız yönetici). Kurma, geri dönme ve durum hakkinda.js'tedir; uçlar belgeler/API.md, "Güncelleme" ve "PC paketi".
// Paketin imzasını sunucu değil, kuran yan denetler (Pi ya da PC uygulaması): burada yalnız dosya gönderilir.
import {ileti,iste} from './esit.js';

export const EN_COK=600*2**20,PC_EN_COK=250*2**20;
export const dosyaHata=(f,enCok=EN_COK)=>!f.size?'Dosya boş.':f.size>enCok?'Paket en çok '+enCok/2**20+' MB olabilir.':'';
export const yuzde=(gelen,boy)=>boy?Math.min(100,Math.floor(gelen/boy*100)):0;

// Dosya seçicide tür süzgeci yok: iPhone tanımadığı uzantıyı seçtirmeyebilir. Yanlış dosyayı sunucu söyler.
// fetch gönderme ilerlemesini bildirmez
function gonder(yol,dosya,ilerle,al){return new Promise((ok,ret)=>{
 const x=new XMLHttpRequest(),kopuk=()=>ret(new Error('Bağlantı koptu, paket yüklenmedi. Yeniden dene.'));al(()=>x.abort());
 x.open('PUT','/api/'+yol);for(const [k,v] of [['X-BrickLab','1'],['X-Alachem','1'],['Content-Type','application/octet-stream']])x.setRequestHeader(k,v);
 x.upload.onprogress=e=>ilerle(yuzde(e.loaded,dosya.size));x.onerror=kopuk;x.onabort=()=>ok(null);
 x.onload=()=>{let j={};try{j=JSON.parse(x.responseText);}catch{}if(x.status>=200&&x.status<300)ok(j);else ret(new Error(ileti({j},'Paket yüklenemedi.')));};
 x.send(dosya);});}

async function parolaSor(a){
 const p=a.parolaAlan('Parolan','current-password');
 return a.pencere('Paket yükle',a.h('div',{},a.h('p',{},'Bu iş için parolan yeniden sorulur.'),p),[['Vazgeç',null],['Yükle',async()=>{
  if(!p.i.value){p.hata('Parolanı yaz');return undefined;}
  const r=await iste('guncelleme/parola',{yontem:'POST',govde:{parola:p.i.value}});if(r.kod<300)return true;if(r.kod>=500)throw new Error(ileti(r));p.hata(ileti(r));return undefined;},'ana']]);
}

// durumYolu yanıtında {mesgul, parola} vardır, dosya paketYolu'na gider.
// Yükleme ekrandan bağımsızdır: sayfa yeniden çizilse de sürer, çizici en son çizilen kutuyu yeniler
function yukleyici(ad,durumYolu,paketYolu,enCok){
 let yukleme=null,hata='',cizici=()=>{};
 async function yukle(a,dosya,bitti){
  if(yukleme)return;hata=dosyaHata(dosya,enCok);if(hata)return cizici();
  // Büyük dosya boşuna gönderilmesin: sunucu meşgulse ya da parola gerekiyorsa önce anlaşılır
  const d=await iste(durumYolu);if(d.kod>=400)throw new Error(ileti(d));if(d.j.mesgul)throw new Error(d.j.mesgul);
  if(!d.j.parola&&!await parolaSor(a)||yukleme)return;
  yukleme={oran:0,dur:()=>{}};cizici();let r=null;
  try{r=await gonder(paketYolu,dosya,n=>{yukleme.oran=n;cizici();},dur=>yukleme.dur=dur);}catch(e){hata=e.message;}
  yukleme=null;cizici();if(r)await bitti(r);
 }
 return (a,bitti)=>{
  const {h,dene}=a,n=h('p',{role:'status'}),yazi=h('span'),cubuk=h('progress',{max:100,'aria-label':'Yüklenen'}),sec=h('input',{type:'file',hidden:true,onchange:dene(async e=>{const f=e.currentTarget.files[0];e.currentTarget.value='';if(f)await yukle(a,f,bitti);})}),
  dugme=h('button',{type:'button',onclick:()=>sec.click()},ad),surer=h('div.is',{},yazi,cubuk,h('button',{type:'button',onclick:()=>yukleme?.dur()},'Vazgeç')),satir=h('div.satir',{},dugme,sec);
  cizici=()=>{n.textContent=hata;n.hidden=!hata;surer.hidden=!yukleme;satir.hidden=!!yukleme;if(yukleme){cubuk.value=yukleme.oran;yazi.textContent=yukleme.oran<100?'Yükleniyor, %'+yukleme.oran:'Diske yazılıyor…';}};
  cizici();return h('div',{},satir,surer,n);
 };
}

// (a, bitti) → kutu. a: hakkinda.js'in araçları (h, dene, pencere, parolaAlan). bitti: paket yüklenince çağrılır (ekranı yeniler)
export const paketYukle=yukleyici('Paket yükle','guncelleme','guncelleme/paket',EN_COK);
// PC uygulamasının yeni sürümü; sunucuda PC paketi yeri yoksa GET /api/pc/paket 404 döner, o zaman çizilmez
export const pcPaketYukle=yukleyici('PC paketi yükle','pc/paket','pc/paket',PC_EN_COK);
