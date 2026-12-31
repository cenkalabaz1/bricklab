// Ayarlar › Hakkında: sürüm, tarih, sürüm notları (herkese); yöneticiye Güncelle ve Geri dön.
// Güncelleme uçları (belgeler/API.md, "Güncelleme") sunucuda yokken hiçbir düğme çıkmaz: /api/surum yanıtında guncelleme:true gelince sorulur.
import {ileti,iste} from './esit.js';
import {SURUMLER} from './surumler.js';
import {paketYukle,pcPaketYukle} from './guncelle.js';

const gun=t=>new Date(t+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});
const ISLER={'guncelle':'Güncelle','geri-don':'Geri dön','ileri-don':'Geri dönmekten vazgeç'};
// d: GET /api/guncelleme yanıtı ({simdiki,paket,onceki,ileri,is}). Hangi düğmeler görünür: [iş, sürüm]
export const guncellemeIsleri=d=>[d.paket&&d.paket.surum!==d.simdiki?.surum&&['guncelle',d.paket.surum],d.onceki&&['geri-don',d.onceki.surum],d.ileri&&['ileri-don',d.ileri.surum]].filter(Boolean);
// is: Pi'nin durum dosyası (belgeler/pi/SOZLESME.md, 2). no: beklenen istek; başka işin durumu gösterilmez
export function isDurumu(is,no){
 if(!is||no&&is.no!==no)return {yazi:'Sırada…',bitti:false};
 if(is.durum==='calisiyor')return {yazi:is.ileti||'Sürüyor…',bitti:false};
 return {yazi:is.ileti||(is.durum==='tamam'?'Tamamlandı.':'Olmadı.'),bitti:true,tamam:is.durum==='tamam',onay:is.kod==='sema-onay-gerekli'};
}
// PC paketi yeri olan sunucuda yöneticiye: yüklü PC sürümü ve yükleme
function pcKutu(a,pc,yenile){return [a.h('p',{},pc.surum?'Bilgisayarlara verilen sürüm: '+pc.surum:'Bilgisayarlar için paket yüklenmedi.'),pcPaketYukle(a,yenile)];}
// d: GET /api/depo yanıtı. GitHub'daki paket deposunun durumu, tek cümle
export const depoYazisi=d=>d.suruyor?(d.iniyor?d.iniyor+' indiriliyor…':'GitHub\'a bakılıyor…'):d.hata?d.hata
 :d.yeni?'Yeni sürüm var: '+d.yeni+(d.kurulabilir?'':'. Bu sunucuya kurulum dosyasıyla kurulur.'):d.son?'Yeni sürüm yok.':'GitHub\'a henüz bakılmadı.';
function depoKutu(a,d,yenile){
 const {h}=a,n=h('p',{role:'status'}),z=h('p.asnot'),dugme=h('button',{type:'button',onclick:a.dene(()=>bak('POST'))},'Şimdi denetle');
 const yaz=()=>{n.textContent=depoYazisi(d);z.textContent=d.son?'Son denetim: '+new Date(d.son).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'';z.hidden=!d.son;dugme.disabled=d.suruyor;};
 async function bak(yontem){
  let r=await iste('depo',{yontem});if(r.kod!==200)throw new Error(ileti(r));d=r.j;yaz();if(!d.suruyor)return;
  while(d.suruyor&&n.isConnected){await new Promise(x=>setTimeout(x,2000));r=await iste('depo');if(r.kod!==200)break;d=r.j;yaz();}
  if(n.isConnected)await yenile();
 }
 yaz();if(d.suruyor)setTimeout(()=>bak('GET').catch(()=>{}),2000);
 return [n,z,h('div.satir',{},dugme)];
}
let bilgi=null,suren=null; // suren: {no, is}; ekran yeniden çizilse de izleme sürer
async function guncellemeOku(){const r=await iste('guncelleme');return r.kod===200&&r.j.simdiki?r.j:null;}
export async function hakkindaBak(a){
 const [s,d]=await Promise.all([iste('surum'),iste('hesap/durum')]);if(s.kod!==200)return bilgi;
 const yon=d.j.me?.admin===true,[g,p,dp]=await Promise.all([yon&&s.j.guncelleme===true?guncellemeOku():null,yon?iste('pc/paket'):null,yon?iste('depo'):null]);
 bilgi={surum:s.j.surum,g,pc:p?.kod===200?p.j:null,depo:dp?.kod===200?dp.j:null};
 a.isaret.hakkinda=bilgi.g&&guncellemeIsleri(bilgi.g).some(x=>x[0]==='guncelle')?'Yeni sürüm hazır':bilgi.depo?.yeni?'Yeni sürüm var':'';return bilgi;
}

function guncellemeKutu(a,d,yenile){
 const {h,dene}=a,n=h('p',{role:'status'}),k=h('div.satir'),yuk=paketYukle(a,yenile);
 // İş sırasında sunucu kapanır: bağlantı kopması beklenir, dönünce durum okunur
 async function izle(){
  k.hidden=yuk.hidden=true;let x={yazi:'Sırada…'};
  while(suren&&n.isConnected){
   n.textContent=x.yazi;await new Promise(r=>setTimeout(r,3000));if(!suren)return;
   try{const y=await guncellemeOku();if(y)x=isDurumu(y.is,suren.no);}catch{x={yazi:'Sunucu yeniden açılıyor…'};}
   if(!x.bitti)continue;
   const is=suren.is;suren=null;n.textContent=x.yazi;
   if(x.onay&&await a.onay(ISLER[is],x.yazi,'Yine de sürdür','tehlike')){k.hidden=yuk.hidden=false;return istek(is,true);}
   if(x.tamam)k.replaceChildren(h('button.ana',{onclick:()=>location.reload()},'Yenile'));else await yenile().catch(()=>{});
   k.hidden=yuk.hidden=false;return;
  }
 }
 async function istek(is,semaOnay){
  const p=a.parolaAlan('Parolan','current-password'),no=crypto.randomUUID();
  if(!await a.pencere(ISLER[is],h('div',{},h('p',{},'Önce veri yedeği alınır. BrickLab birkaç dakika kapanır; bu sırada yazılanlar cihazlarda bekler.'),p),[['Vazgeç',null],[ISLER[is],async()=>{
   if(!p.i.value){p.hata('Parolanı yaz');return undefined;}
   const r=await iste('guncelleme',{yontem:'POST',govde:{no,is,semaOnay,parola:p.i.value}});if(r.kod<300)return true;if(r.kod>=500)throw new Error(ileti(r));p.hata(ileti(r));return undefined;},'ana']]))return;
  suren={no,is};izle();
 }
 k.append(...guncellemeIsleri(d).map(([is,s])=>h('button'+(is==='guncelle'?'.ana':''),{onclick:dene(()=>istek(is,false))},ISLER[is]+' ('+s+')')));
 if(suren)setTimeout(izle);else if(d.is?.durum==='hata')n.textContent=d.is.ileti||'Son güncelleme tamamlanmadı.';
 return [n,k,yuk];
}
// pc: bilgisayar uygulamasının /pc/durum yanıtı ya da null
export function surumKarti(a){
 const {h}=a,s=SURUMLER[0],dl=h('div.asliste',{'data-ayar':'surum'}),g=h('div.surumis');
 const yaz=pc=>{
  const satir=[['Sürüm',s.surum],['Tarih',gun(s.tarih)],...(bilgi&&bilgi.surum!==s.surum?[['Sunucudaki sürüm',bilgi.surum]]:[]),...(pc?.surum&&pc.surum!==s.surum?[['Bilgisayar uygulaması',pc.surum]]:[])];
  dl.replaceChildren(...satir.map(([x,y])=>h('div.as.asdeger',{},h('div.asad',{},x),h('div.asdenetim',{},h('b',{},y)))));
  g.replaceChildren(...(bilgi?.depo?depoKutu(a,bilgi.depo,yenile):[]),...(bilgi?.g?guncellemeKutu(a,bilgi.g,yenile):[]),...(bilgi?.pc?pcKutu(a,bilgi.pc,yenile):[]));g.hidden=!g.childElementCount;};
 async function yenile(){const once=a.isaret.hakkinda,[,pc]=await Promise.all([hakkindaBak(a),a.pcDurum()]);if(!g.isConnected)return;yaz(pc);if(once!==a.isaret.hakkinda)a.ekranYenile();}
 yaz();setTimeout(()=>yenile().catch(()=>{}));
 return [h('section',{},h('h2',{},'Sürüm bilgisi'),dl,g),
  h('section',{},h('h2',{},'Sürüm notları'),h('div.notlar',{'data-ayar':'notlar'},SURUMLER.map((x,i)=>h('details',{},h('summary',{},x.surum+(i?'':' (şimdiki)')),h('ul',{},x.notlar.map(y=>h('li',{},Array.isArray(y)?y[0]:y)))))))];
}
