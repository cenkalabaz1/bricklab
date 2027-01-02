// Hesap uçları, kayıt kuralları, 3.0 kaydını ve yedeği hesaba alma. Arayüz bilmez; arayuz.test.mjs Node'da da çalıştırır. Eşitleme esit.js'te.
import {listeIzi,teklifCevir} from './veri.js';
import {ileti,iste,kimlikli,listeIsleri,listeleriOku,oz} from './esit.js';

async function tamam(yol,s){const r=await iste(yol,s);if(r.kod>=400){const e=new Error(ileti(r));e.kod=r.kod;e.ikiAdim=r.j?.kod===true;throw e;}return r.j;}
const yaz=(yol,govde={})=>tamam(yol,{yontem:'POST',govde});
export const durum=()=>tamam('hesap/durum');
export const giris=(kullanici,parola,hatirla,kod)=>yaz('hesap/giris',{username:kullanici,password:parola,remember:hatirla,...(kod&&{code:kod})});
export const kayit=g=>yaz('hesap/kayit',g);
export const cikis=()=>yaz('hesap/cikis');
export const parolaDegis=(eski,yeni)=>yaz('hesap/parola',{current:eski,new:yeni});
// Şifremi unuttum: istek yöneticiye gider, verdiği kodla yeni şifre konur. Eski sunucu bu uçları bilmez, oturum ister ya da bulamaz
const sifre=async(yol,g)=>{try{await yaz('sifre/'+yol,g);}catch(e){if([401,404,405].includes(e.kod))e.message='Sunucunun güncellenmesi gerekiyor.';throw e;}};
export const sifreIste=kullanici=>sifre('unuttum',{username:kullanici});
export const sifreYenile=(kullanici,kod,yeni)=>sifre('yenile',{username:kullanici,code:kod,password:yeni});
export const kodTemiz=t=>String(t).toUpperCase().replace(/[\s-]/g,'');
export const kodHata=t=>!kodTemiz(t)?'Kodu yaz':/^[2-9A-HJ-NP-Z]{8}$/.test(kodTemiz(t))?'':'Kod 8 harf ve rakamdan oluşur, örnek: ABCD-2345';
// Kayıtta onaylanan metnin sürümü. Sunucu daha eskiyse onun istediği sürüm gider, yoksa kayıt kapanırdı
export const onaySurum=(bu,sunucu)=>sunucu&&sunucu<bu?sunucu:bu;
export const profil=()=>tamam('hesap/profil');
// Sunucu gönderilmeyen alanı boşaltır: önce okunur, yalnız ad ve e-posta değişir
export async function profilYaz(ad,eposta){const p=await profil(),n=x=>typeof x==='string'?JSON.parse(x):x||{};
 await yaz('hesap/profil',{name:ad,email:eposta,phone:p.telefon||'',profile:n(p.profil),preferences:n(p.tercihler)});}
export const oturumlar=()=>tamam('hesap/oturumlar');
export const oturumKapat=(id='')=>yaz('hesap/oturumlar/kapat',{id});
export const cihazAdi=(t='')=>[/iPhone/.test(t)?'iPhone':/iPad/.test(t)?'iPad':/Android/.test(t)?'Android':/Windows/.test(t)?'Windows':/Mac OS/.test(t)?'Mac':/Linux/.test(t)?'Linux':'',/Edg/.test(t)?'Edge':/Firefox|FxiOS/.test(t)?'Firefox':/Chrome|CriOS/.test(t)?'Chrome':/Safari/.test(t)?'Safari':''].filter(Boolean).join(' · ')||'Bilinmeyen cihaz';
// İki adımlı giriş: kalan yedek kod sayısı, kapalıysa null
export const ikiAdim=async()=>(await tamam('hesap/iki-adim')).kalan;
export const ikiAdimIs=(is,g)=>yaz('hesap/iki-adim/'+is,g);
export const verilerim=()=>tamam('verilerim');
export const hesapSil=parola=>yaz('hesap-sil',{parola});
export const anahtarYaz=k=>tamam('bl-anahtar',{yontem:'PUT',govde:k});
export const anahtarSil=()=>tamam('bl-anahtar',{yontem:'DELETE'});

// ---- Kayıt kuralları: sunucudakiyle aynı (Altyapi/Parola.cs). Son sözü yine sunucu söyler.
export const EN_AZ=15;
export const kullaniciTemiz=t=>String(t).trim().toLowerCase();
export const kullaniciHata=t=>!t?'Kullanıcı adını yaz':/[çğıöşüâîû]/.test(t)?'Türkçe harf olmaz. Örnek: ayse.k':!/^[a-z0-9_.@+-]{3,100}$/.test(t)?'En az 3 karakter; harf, rakam ve . _ @ + - olabilir':'';
export function parolaHata(p,kullanici=''){
 if(p.length<EN_AZ)return p?'En az 15 karakter olmalı, '+(EN_AZ-p.length)+' eksik':'Parola yaz';if(p.length>256)return 'En çok 256 karakter olabilir';
 if(kullanici.length>2&&p.toLowerCase().includes(kullanici))return 'Kullanıcı adın parolanın içinde geçmesin';
 return new Set(p).size<5?'Kolay tahmin edilir, farklı karakterler kullan':'';
}
// 0 yetersiz, 1 zayıf, 2 iyi, 3 güçlü
export function parolaGucu(p,kullanici=''){
 if(parolaHata(p,kullanici))return 0;const tur=[/[a-zçğıöşü]/,/[A-ZÇĞİÖŞÜ]/,/\d/,/[^\p{L}\d]/u].filter(r=>r.test(p)).length;
 if(/^(.{1,4})\1+$|12345|qwert|asdf|password|parola|sifre|şifre/i.test(p))return 1;
 return p.length>=16&&tur>=2||p.length>=20?3:tur>=2?2:1;
}

// ---- 3.0'ın bu cihazdaki kaydını hesaba alma. Eski kayıt yalnız okunur, asla silinmez ve değişmez.
// iz: kaydın o günkü hâli; şifreli kayıtta her kayıtta değişen iv yeter, içi açılmadan bakılır
export const eskiIz=k=>k.kilit?String(k.veri?.iv||''):listeIzi(teklifCevir(k.veri));
const kop=x=>JSON.parse(JSON.stringify(x)),liIz=l=>listeIzi({listeler:[{...l,urunler:l.urunler||[]}]});
// eski: açılmış veri. alinan: {eski liste kimliği: alındığı günkü izi}. Dönen kayıtların kimliği hep aynıdır, ikinci alma kopya açmaz.
export function eskiListeler(eski,alinan={}){
 return teklifCevir(eski).listeler.map((l,i)=>{const u={...l,urunler:Array.isArray(l.urunler)?l.urunler:[]},iz=liIz(u),id=/^[A-Za-z0-9-]{1,64}$/.test(l.id||'')?l.id:'eski-'+i+'-'+iz;
  // Eski sürümde alındıktan sonra değişmişse hesaptakinin üstüne yazılmaz, ayrı liste olur
  return alinan[id]&&alinan[id]!==iz?{...u,id:id+'-'+iz,ad:String(u.ad||'Liste').slice(0,45)+' (bu cihazdan)',asil:id,iz}:{...u,id,asil:id,iz};}).filter(l=>l.urunler.length||l.teklif||l.ad!=='Listem');
}
// Her listeyi fiyatsız yazar, sonra hepsini sunucudan geri okuyup karşılaştırır. sorunlu boşsa hepsi sunucuda aynen duruyor demektir.
// yazilan fiyatlarıyla döner: çağıran onları cihazdaki kopyaya koyar (Esitleme.ek).
export async function eskiAl(eski,alinan={},{istek=iste,ilerle=()=>{}}={}){
 const l=eskiListeler(eski,alinan).map(kimlikli),belge=({asil,iz,...b})=>kop(b),oku=async()=>{const r=await istek('veri');if(r.kod>=400)throw new Error(ileti(r,'Listelerin okunamadı'));return new Map(listeleriOku(r.j).map(x=>[x.id,x]));};
 const once=await oku(),yazilan=[],zaten=[],sorunlu=[],yeniAlinan={};let sira=Math.max(0,...[...once.values()].map(x=>+x.sira||0)),n=0;
 for(const x of l){
  ilerle(++n,l.length);
  // Hesapta duran liste (belki sonra düzenlendi) olduğu gibi kalır; içeriği başkaysa ve hiç alınmamışsa ayrı ad altında eklenir
  const v=once.get(x.id);if(v&&(alinan[x.asil]===x.iz||x.id!==x.asil||liIz(v.belge)===x.iz)){zaten.push(x);yeniAlinan[x.asil]=x.iz;continue;}
  if(v){x.id+='-'+x.iz;x.ad=String(x.ad||'Liste').slice(0,45)+' (bu cihazdan)';if(once.has(x.id)){zaten.push(x);yeniAlinan[x.asil]=x.iz;continue;}}
  const r=await istek('yaz',{yontem:'POST',govde:{istek:crypto.randomUUID(),isler:listeIsleri(belge(x),sira+=1000)}}); // liste ve ürünleri tek işlemde
  if(r.kod===401)throw new Error('Oturumun kapandı. Yeniden giriş yapıp tekrar dene, eski listelerin yerinde.');
  if(r.kod<300)yazilan.push(x);else sorunlu.push({ad:x.ad,neden:ileti(r)});
 }
 const sonra=yazilan.length?await oku():once;
 for(const x of [...yazilan]){const v=sonra.get(x.id);if(v&&oz(v.belge)===oz(belge(x)))yeniAlinan[x.asil]=x.iz;else{yazilan.splice(yazilan.indexOf(x),1);sorunlu.push({ad:x.ad,neden:'Sunucudan aynen okunamadı'});}}
 return {yazilan,zaten,sorunlu,alinan:yeniAlinan,urun:yazilan.reduce((t,x)=>t+x.urunler.length,0)};
}
// Yedekten eklenecek listeler. temiz: V.temizle'den geçmiş hâli (kimlikler yeni); ham: kimliği okunan aslı. Hesapta aynısı duran liste eklenmez
export function yedekListeler(duran,ham,temiz){
 const v=new Map(duran.map(l=>[l.id,l])),h=teklifCevir(ham).listeler;
 return temiz.map((l,i)=>({...l,id:/^[A-Za-z0-9-]{1,64}$/.test(h[i]?.id||'')?h[i].id:l.id})).flatMap(l=>{
  const d=v.get(l.id),iz=liIz(l);if(!l.urunler.length&&!l.teklif&&l.ad==='Listem'||d&&liIz(d)===iz)return [];
  const y=d?{...l,id:l.id+'-'+iz,ad:l.ad.slice(0,45)+' (yedek)'}:l;if(d&&v.has(y.id))return [];v.set(y.id,y);return [y];});
}
