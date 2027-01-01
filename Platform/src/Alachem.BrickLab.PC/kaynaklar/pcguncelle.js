// Üst çubuktaki güncelleme hapı ve ana sayfanın üstündeki şerit (yalnız inerken, kurulurken ve hatada). Yalnız bilgisayar uygulamasında (Alachem.BrickLab.PC) görünür: /pc/guncelleme telefonda ve tarayıcıda yoktur.
// İndirme, imza ve kurulum uygulamanın işidir (Guncelle.cs); burası gösterir ve kullanıcı isteyince başlatır.
let yok=false,son=null,sayac=null,soran=null;const bagla={}; // bagla: ekranda duran hapı ve şeridi yeniden çizer
const SONRA='pcguncelle-sonra'; // Hatasına "Sonra" denen sürüm: pencere kapanana dek şerit çıkmaz, hap durur
const sonraki=()=>{try{return sessionStorage.getItem(SONRA);}catch{return null;}},sonrayaBirak=s=>{try{s?sessionStorage.setItem(SONRA,s):sessionStorage.removeItem(SONRA);}catch{}};
const surer=d=>d?.durum==='iniyor'||d?.durum==='kuruluyor';

// Şeridin hâli: {bicim:'yok|surer|hata', yazi, yuzde}. Yeni sürümü hap söyler
export function serit(d,sonra){
 if(!d?.var)return {bicim:'yok',yazi:''};
 if(d.durum==='iniyor')return {bicim:'surer',yazi:'İndiriliyor, %'+(d.yuzde||0),yuzde:d.yuzde||0};
 if(d.durum==='kuruluyor')return {bicim:'surer',yazi:'Kuruluyor. BrickLab kapanıp yeniden açılacak.',yuzde:100};
 if(d.durum==='hata'&&sonra!==d.surum)return {bicim:'hata',yazi:'Güncellenemedi: '+(d.hata||'bilinmeyen neden')};
 return {bicim:'yok',yazi:''};
}
// Üst çubuktaki hap: {ad, durum, c, ipucu}. Yeni sürüm varsa "Güncelleme", yoksa "Güncel"; denetlenmediyse sürüm yazar. bu: programın sürümü bilinmiyorsa arayüzünki
export function hap(d,bu){
 const s='Sürüm '+(d.kurulu||bu),ad=d.var?'Güncelleme':d.denetlendi?'Güncel':s,ipucu=d.var?'Yeni sürüm '+d.surum:s;
 if(surer(d))return {ad,durum:d.durum==='iniyor'?'iniyor %'+(d.yuzde||0):'kuruluyor',c:' suruyor',ipucu};
 return {ad,durum:d.durum==='hata'?'kurulamadı':'',c:d.var?' yeni':'',ipucu};
}
async function sor(baslat){
 const r=await fetch('/pc/guncelleme'+(baslat?'/baslat':''),{cache:'no-store',signal:AbortSignal.timeout(15000),...(baslat?{method:'POST',headers:{'X-BrickLab':'1'}}:{})});
 const j=await r.json().catch(()=>null);
 if(!baslat&&(r.status===404||r.ok&&typeof j?.var!=='boolean')){yok=true;son=null;return;}
 if(!r.ok)throw new Error(j?.hata||'Güncelleme başlatılamadı');
 son=j;
}
// Sürerken sık, dururken dakikada bir; uygulama GitHub'a kendisi saatte bir sorar
function yenile(){
 if(yok||soran)return soran;clearTimeout(sayac);
 return soran=sor().catch(()=>{}).then(()=>{soran=null;ciz();if(!yok)sayac=setTimeout(yenile,surer(son)?700:son?.denetlendi===false?5000:60000);});
}
const ciz=()=>{for(const k in bagla)bagla[k]();};
const gun=t=>new Date(t+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});

const baslat=async()=>{sonrayaBirak(null);await sor(true);ciz();clearTimeout(sayac);sayac=setTimeout(yenile,300);};
// a: {h, dene, pencere, ikon, bu: {surum, tarih, notlar}}. Tıklayınca yenilikler; yeni sürüm varsa oradan kurulur
export function guncelleHapi(a){
 const {h,dene,pencere}=a,ad=h('b'),durum=h('span');
 const yenilikler=async()=>{const yeni=son.var,d=yeni?son:a.bu;if(await pencere('BrickLab '+d.surum,h('div.pcyenilik',{},h('small',{},gun(d.tarih)),h('ul',{},d.notlar.map(x=>h('li',{},Array.isArray(x)?x[0]:x))),yeni&&h('p',{},'Güncellerken BrickLab kapanıp yeniden açılır. Listelerin ve ayarların durur.')),[['Kapat',null],...(!yeni||surer(son)?[]:[['Güncelle',()=>true,'ana']])]))await baslat();};
 const e=h('button.surumhap',{type:'button',hidden:true,onclick:dene(yenilikler)},a.ikon,ad,durum);
 if(yok)return e;
 const yaz=()=>{e.hidden=!son;if(!son)return;const x=hap(son,a.bu.surum);e.className='surumhap'+x.c;ad.textContent=x.ad;durum.textContent=x.durum;durum.hidden=!x.durum;e.title=x.ipucu;};
 bagla.hap=()=>{if(e.isConnected)yaz();};yaz();if(!son||!sayac)yenile();return e;
}
export function guncelleSeridi(a){
 const {h,dene}=a,e=h('div.pcguncelle',{hidden:true});let onceki='';
 if(yok)return e;
 function ciz(){
  const x=serit(son,sonraki());e.hidden=x.bicim==='yok';e.className='pcguncelle '+x.bicim;
  // Yalnız yüzde değiştiyse düğmeler ve odak yerinde kalsın
  if(x.bicim===onceki&&x.bicim==='surer'){e.querySelector('span').textContent=x.yazi;e.querySelector('progress').value=x.yuzde;return;}
  const imza=x.bicim+x.yazi;if(imza===onceki)return;onceki=x.bicim==='surer'?'surer':imza;
  const d=(y,is,c='')=>h('button'+c,{type:'button',onclick:dene(is)},y);
  e.replaceChildren(...({yok:()=>[],
   surer:()=>[h('span',{role:'status'},x.yazi),h('progress',{max:100,value:x.yuzde,'aria-label':'Güncelleme'})],
   hata:()=>[h('span',{role:'status'},x.yazi),d('Sonra',()=>{sonrayaBirak(son.surum);ciz();}),d('Yeniden dene',baslat,'.ana')]})[x.bicim]());
 }
 bagla.serit=()=>{if(e.isConnected)ciz();};ciz();if(!son||!sayac)yenile();return e;
}
