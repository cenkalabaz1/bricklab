// Fiyatın ve kataloğun nereden geleceği: Ayarlar › Fiyat'taki iki seçenek. Ayrı kurulum ekranı yoktur (kullanıcı kararı): verinin nasıl toplandığı sunucunun işidir.
// Seçim hesabın ayarındadır (ayar.kaynak), uygulayan sunucudur. Bilgiler belgeler/BRICKLINK-API.md'ye uyar.
export const KAYNAKLAR={
 sunucu:{ad:'Sunucu',cumle:'Fiyat hazır olarak sunucudan gelir, senin bir şey kurman gerekmez.',arti:['Anahtar ve satıcı hesabı istemez'],eksi:[]},
 bricklink:{ad:'BrickLink',cumle:'Fiyat, kendi API anahtarınla BrickLink\'ten gelir.',arti:['Fiyat en çok 6 saatlik olur'],eksi:['Kayıtlı satıcı hesabı ve anahtar ister','Günde yaklaşık 2.450 ürünün fiyatı yenilenir']}};
export const KATALOG_NOTU='İki seçenekte de ada göre arama sunucudaki ortak katalogdan yapılır.';

// İki seçenek, radyo düğmesi olarak. secili: null da olabilir. sec(kaynak): seçilince
export function kaynakKartlari(a,secili,sec){
 const {h}=a;
 return h('div.kaynaklar',{role:'radiogroup','aria-label':'Fiyat kaynağı'},Object.entries(KAYNAKLAR).map(([k,x])=>h('label.kaynakkart',{'data-k':k},
  h('input.gizli',{type:'radio',name:'kaynak',value:k,checked:secili===k,'aria-label':x.ad,'aria-describedby':'kaynak-'+k,onchange:e=>{if(e.currentTarget.checked)sec(k);}}),h('i.radyo'),
  h('div.kyazi',{id:'kaynak-'+k},h('b',{},x.ad),h('span',{},x.cumle),h('ul',{},[...x.arti,...x.eksi].map(y=>h('li',{},y)))))));
}
