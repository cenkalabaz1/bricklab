// Ayarlar › Dosya ve yedek › "Sunucu yedeği": Pi'nin şifreli gece yedeğini bu bilgisayara indirme. Yalnız PC uygulamasında ve yöneticide görünür.
// İşi PC uygulaması yapar (Alachem.BrickLab.PC/Yedek.cs, /pc/yedek); burası yalnız gösterir. Anahtar arayüze hiç gelmez.
import {iste,ileti} from './esit.js';

let yonetici=null,pcDegil=false,son=null; // çıkışta sayfa yenilenir, hepsi sıfırlanır
async function pc(is='',govde){
 const r=await fetch('/pc/yedek'+is,{cache:'no-store',...(govde?{method:'POST',headers:{'X-BrickLab':'1','Content-Type':'application/json'},body:JSON.stringify(govde)}:{})}),j=await r.json().catch(()=>null);
 if(!r.ok||typeof j?.acik!=='boolean')throw Object.assign(new Error(j?.hata||'Yedek durumu okunamadı'),{kod:r.status});
 return j;
}
// Yönetici değilse ya da tarayıcıdaysa null
async function durum(){
 if(pcDegil)return null;
 if(yonetici===null){const r=await iste('hesap/durum');if(r.kod<300)yonetici=!!r.j.me?.admin;}
 if(!yonetici)return null;
 try{return son={...son,...await pc()};}catch(e){if(e.kod===404)pcDegil=true;return null;}
}
const cihazlar=async()=>{const r=await iste('yedek/anahtarlar');return r.kod<300&&Array.isArray(r.j)?r.j:[];};
const gun=t=>new Date(t).toLocaleString('tr-TR',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
export const sonYazi=d=>(d.sonYedek?'Son yedek: '+gun(d.sonYedek):d.calisiyor?'İlk yedek alınıyor.':'Henüz yedek inmedi.')+(d.eski&&d.sonYedek?'. İki günden eski.':'');

// a: {h, dene, pencere, onay, parolaAlan} ve ayarlar.js'in satır parçaları (satir, anahtar)
export function yedekKarti(a){
 const {h,dene,pencere,onay,parolaAlan,satir,anahtar}=a,s=h('section.sunucuyedek',{hidden:true});let l=[],sayac;
 async function ac(){
  const p=parolaAlan('Parolan','current-password');
  const d=await pencere('Yedeği bu bilgisayara al',h('div',{},h('p',{},'Yedek bütün hesapların verisini içerir, şifrelidir ve burada açılamaz. Devam etmek için parolanı yeniden yaz.'),p),[['Vazgeç',null],['Aç',async()=>{if(!p.i.value)throw new Error('Parolanı yaz');return pc('/ac',{parola:p.i.value});},'ana']]);
  if(d)await yenile();
 }
 async function kapat(){if(await onay('Yedeği kapat','Bu bilgisayara yeni yedek inmez, sen açana kadar kapalı kalır. İnmiş dosyalar yerinde kalır.','Kapat')){await pc('/kapat',{});await yenile();}}
 async function iptal(x){
  if(!await onay('Anahtarı iptal et',x.cihaz+' artık yedek alamaz. İnmiş dosyalar orada kalır.','İptal et','tehlike'))return;
  const r=await iste('yedek/anahtar-iptal',{yontem:'POST',govde:{no:x.no}});if(r.kod>=400)throw new Error(ileti(r));await yenile();
 }
 function ciz(){
  const d=son,oteki=l.filter(x=>!d.acik||x.no!==d.no),odak=s.contains(document.activeElement)&&document.activeElement.dataset.k;
  s.hidden=false;s.replaceChildren(h('h2',{},'Sunucu yedeği'),h('div.asliste',{},...[
   anahtar('sunucuyedek','Yedeği bu bilgisayara al','Sunucu her gece şifreli yedek alır. Yönetici giriş yapınca kendiliğinden açılır: BrickLab açılınca, bağlantı geri gelince ve saatte bir bakılır, son 30 yedek durur. Kapatırsan sen açana kadar kapalı kalır.',d.acik,d.acik?kapat:ac,{'data-k':'ac'}),
   (d.acik||d.sonYedek)&&satir('sonyedek','Son yedek',h('small'+(d.eski?'.eski':''),{role:'status'},sonYazi(d).replace('Son yedek: ','')),d.acik&&h('button',{type:'button','data-k':'simdi',disabled:d.calisiyor,onclick:dene(async()=>{await pc('/simdi',{});await yenile();})},d.calisiyor?'Alınıyor…':'Şimdi al')),
   (d.acik||d.sonYedek)&&satir('yedekyeri','Klasör',d.klasor),d.hata&&h('p.hata',{role:'status'},d.hata),
   oteki.length&&h('h3',{},'Yedek alabilen öbür bilgisayarlar'),...oteki.map(x=>satir('cihaz'+x.no,x.cihaz,x.kisi+(x.gecerli?'':', artık yönetici değil')+'. '+(x.sonKullanim?'Son: '+gun(x.sonKullanim):'Hiç kullanılmadı'),h('button.tehlike',{type:'button','aria-label':x.cihaz+' anahtarını iptal et',onclick:dene(()=>iptal(x))},'İptal et')))].filter(Boolean)));
  if(odak)s.querySelector('[data-k='+odak+']')?.focus();
 }
 async function yenile(listele=true){
  clearTimeout(sayac);const d=await durum().catch(()=>null);if(!d)return;
  if(listele)l=await cihazlar().catch(()=>l);
  const bitti=!son.calisiyor;ciz();if(!bitti)sayac=setTimeout(()=>{if(s.isConnected)yenile(false);},1500);
 }
 if(son)ciz();yenile();return s;
}
// Kart bu ekranda görünüyor mu (ayar araması için)
export const gorunur=()=>!!son&&!pcDegil;
// Menüdeki işaret: bu bilgisayardaki en yeni yedek iki günden eski mi
export const yedekEski=async()=>!!(await durum())?.eski;
