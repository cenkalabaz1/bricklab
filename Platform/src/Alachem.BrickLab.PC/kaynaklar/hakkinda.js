// Ayarlar › Hakkında: sürüm, tarih, sürüm notları. Sunucuyu güncelleme ve geri dönme Kontrol'dedir.
import {iste} from './esit.js';
import {SURUMLER} from './surumler.js';

const gun=t=>new Date(t+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});
let sunucu='';
// pc: bilgisayar uygulamasının /pc/durum yanıtı ya da null
export function surumKarti(a){
 const {h}=a,s=SURUMLER[0],dl=h('div.asliste',{'data-ayar':'surum'});
 const yaz=pc=>{
  const satir=[['Sürüm',s.surum],['Tarih',gun(s.tarih)],...(sunucu&&sunucu!==s.surum?[['Sunucudaki sürüm',sunucu]]:[]),...(pc?.surum&&pc.surum!==s.surum?[['Bilgisayar uygulaması',pc.surum]]:[])];
  dl.replaceChildren(...satir.map(([x,y])=>h('div.as.asdeger',{},h('div.asad',{},x),h('div.asdenetim',{},h('b',{},y)))));
 };
 yaz();Promise.all([iste('surum'),a.pcDurum()]).then(([x,pc])=>{if(x.kod===200)sunucu=x.j.surum;yaz(pc);}).catch(()=>{});
 return [h('section',{},h('h2',{},'Sürüm bilgisi'),dl),
  h('section',{},h('h2',{},'Sürüm notları'),h('div.notlar',{'data-ayar':'notlar'},SURUMLER.map((x,i)=>h('details',{},h('summary',{},x.surum+(i?'':' (şimdiki)')),h('ul',{},x.notlar.map(y=>h('li',{},Array.isArray(y)?y[0]:y)))))))];
}
