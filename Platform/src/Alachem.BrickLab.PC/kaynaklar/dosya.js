// Dosya kapısı: gelen her dosyayı satırlara çevirir, giden listeyi BrickLab Excel'i ya da sunucu dosyası yapar.
// Sütunların anlamına burada bakılmaz; onu motor.js yapar.
import {KALIP,TURLER,oner,kalipMi,metinden} from './motor.js';
const enc=new TextEncoder(),dec=new TextDecoder();
export const BICIM={xlsx:['BrickLab Excel (.xlsx)','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],bsx:['BSX (.bsx)','application/xml']};
export const KABUL='.xlsx,.bsx,.csv,.tsv,.txt,.xml,.json';
const TURAD={M:'Minifigure',S:'Set',P:'Part',G:'Gear',B:'Book',C:'Catalog',I:'Instruction',O:'Original Box'};
const x=v=>String(v??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

// ---- Dışa aktarma. listeler: [{ad,satirlar:[{u,bl}]}]
// sunucu yalnızca BrickLink kodlarını tanır; satılanlar da yazılmaz
export const aktarilabilir=(u,tur)=>tur!=='bsx'||(!u.esiz&&u.renk!==9999&&u.satildi==null);
export function yazdir(tur,listeler){
 if(tur==='xlsx')return kitap(listeler.map(l=>({ad:l.ad,satirlar:l.satirlar.map(({u,bl})=>({kod:u.kod,ad:u.ad,tur:TURLER[u.tur],renk:u.renk?u.renkAd||u.renk:'',adet:u.adet,durum:u.durum?'U':'S',bl,alis:u.alis,satis:u.satis,not:u.not,satildi:u.satildi}))})));
 const t=(n,v)=>v==null||v===''?'':`<${n}>${x(v)}</${n}>`;
 return '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE BrickStoreXML>\n<BrickStoreXML>\n<Inventory Currency="TRY">\n'+listeler.flatMap(l=>l.satirlar).filter(r=>aktarilabilir(r.u,'bsx')).map(({u})=>'<Item>'+t('ItemID',u.kod)+t('ItemTypeID',u.tur)+t('ColorID',u.renk||0)+t('ItemName',u.ad)+t('ItemTypeName',TURAD[u.tur])+t('ColorName',u.renkAd||(u.renk?'':'(Not Applicable)'))+t('CategoryName',u.kategori)+t('Status','I')+t('Qty',u.adet)+t('Price',u.satis??0)+t('Condition',u.durum?'U':'N')+(u.alis!=null?t('Cost',u.alis):'')+t('Comments',u.not)+'</Item>').join('\n')+'\n</Inventory>\n</BrickStoreXML>\n';
}
// Karşı tarafa giden teklif: alış, satış, BL, gelen teklif ve not yazılmaz
export function teklifExcel(urunler){
 const tutar=u=>u.benim==null?null:Math.round(u.benim*100)*u.adet/100,t=f=>urunler.reduce((a,u)=>a+(f(u)||0),0);
 return kitap([{ad:'Teklif',sutunlar:[['Ürün',52],['Kod',14,3],['Durum',19],['Adet',8],['Teklifim',13,2],['Toplam',14,2]],
  satirlar:[...urunler.map(u=>[u.ad+(u.renkAd?' ('+u.renkAd+')':''),u.kod,u.durum?'İkinci el ürün':u.tur==='S'?'Sıfır, kapalı kutu':'Sıfır',u.adet,u.benim,tutar(u)]),['Toplam','','',t(u=>u.adet),null,Math.round(t(tutar)*100)/100]]}]);
}
// Boş kalıp: ilk sayfa doldurulur, öbür ikisi örnek ve açıklamadır; geri alınırken atlanır
const ORNEKLER=['Örnek','Nasıl doldurulur'];
export function ornekExcel(){
 return kitap([{ad:'Liste',satirlar:[]},{ad:ORNEKLER[0],satirlar:[
  {kod:'sw0098',ad:'Luke Skywalker (Hoth)',tur:'Minifigür',adet:1,durum:'U',alis:300,satis:450,not:'Kafası farklı'},
  {kod:'sw0292',adet:2,durum:'U',alis:800},
  {kod:'10179-1',ad:'Millennium Falcon - UCS',tur:'Set',adet:1,durum:'U',alis:20000,satis:26000,not:'Kutusuz'},
  {kod:'3001',ad:'Brick 2 x 4',tur:'Parça',renk:'Red',adet:25,durum:'U',alis:1.5}]},
  {ad:ORNEKLER[1],anlat:[['Sütun','Ne yazılır'],...KALIP.map(k=>[k.baslik,k.acik]),['',''],['1.','Ürünlerini "Liste" sayfasına yaz. Yalnızca Kod zorunlu.'],['2.','Dosyayı kaydet, BrickLab\'da Listeler > Dosyadan al ile seç.'],['3.','Sütun başlıklarını değiştirme. "Örnek" sayfası ve bu sayfa BrickLab\'a alınmaz.']]}],true);
}
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0;});
const crc=b=>{let c=0xffffffff;for(const y of b)c=CRC[(c^y)&255]^c>>>8;return (c^0xffffffff)>>>0;};
function zip(dosyalar){
 const p=[],m=[];let yer=0;
 for(const [ad,metin] of dosyalar){
  const n=enc.encode(ad),b=enc.encode(metin),k=crc(b),bas=new DataView(new ArrayBuffer(30)),son=new DataView(new ArrayBuffer(46));
  const ortak=(v,i)=>{v.setUint16(i,20,true);v.setUint16(i+2,0x800,true);v.setUint16(i+8,0x21,true);v.setUint32(i+10,k,true);v.setUint32(i+14,b.length,true);v.setUint32(i+18,b.length,true);v.setUint16(i+22,n.length,true);};
  bas.setUint32(0,0x04034b50,true);ortak(bas,4);son.setUint32(0,0x02014b50,true);son.setUint16(4,20,true);ortak(son,6);son.setUint32(42,yer,true);
  p.push(new Uint8Array(bas.buffer),n,b);m.push(new Uint8Array(son.buffer),n);yer+=30+n.length+b.length;
 }
 const boy=m.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));
 e.setUint32(0,0x06054b50,true);e.setUint16(8,dosyalar.length,true);e.setUint16(10,dosyalar.length,true);e.setUint32(12,boy,true);e.setUint32(16,yer,true);
 const o=new Uint8Array(yer+boy+22);let i=0;for(const b of [...p,...m,new Uint8Array(e.buffer)]){o.set(b,i);i+=b.length;}return o;
}
const harf=n=>n<26?String.fromCharCode(65+n):harf(Math.floor(n/26)-1)+harf(n%26);
const PARA=new Set(['bl','alis','satis','satildi']),stil=a=>PARA.has(a)?2:a==='kod'?3:0;
function kitap(sayfalar,ornek=false){
 const N='http://schemas.openxmlformats.org/',SS=N+'spreadsheetml/2006/main',R=N+'officeDocument/2006/relationships',bas='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
 const hucre=(v,r,c,s)=>v==null||v===''?'':typeof v==='number'?`<c r="${harf(c)}${r}" s="${s}"><v>${v}</v></c>`:`<c r="${harf(c)}${r}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
 // Excel sayfa adı: en fazla 31 harf, bazı işaretler yasak, aynı ad iki kez olmaz
 const adlar=[];for(const s of sayfalar){const k=(s.ad.replace(/[\\/?*[\]:]/g,' ').replace(/^'+|'+$/g,'').trim()||'Liste').slice(0,31);let a=k,n=2;while(adlar.some(y=>y.toLowerCase()===a.toLowerCase())||!ornek&&ORNEKLER.includes(a))a=k.slice(0,26)+' ('+n+++')';adlar.push(a);}
 const sayfa=(s,i)=>{
  const bol='<sheetViews><sheetView workbookViewId="0"'+(i?'':' tabSelected="1"')+'><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>';
  if(s.anlat)return bas+`<worksheet xmlns="${SS}">${bol}<cols><col min="1" max="1" width="14" customWidth="1"/><col min="2" max="2" width="78" customWidth="1"/></cols><sheetData>${s.anlat.map((r,n)=>`<row r="${n+1}">${r.map((v,c)=>hucre(v,n+1,c,n?0:1)).join('')}</row>`).join('')}</sheetData></worksheet>`;
  if(s.sutunlar)return bas+`<worksheet xmlns="${SS}">${bol}<cols>${s.sutunlar.map(([,en,st],n)=>`<col min="${n+1}" max="${n+1}" width="${en}" style="${st||0}" customWidth="1"/>`).join('')}</cols><sheetData>${[s.sutunlar.map(k=>k[0]),...s.satirlar].map((r,n)=>`<row r="${n+1}">${r.map((v,c)=>hucre(v,n+1,c,n?s.sutunlar[c][2]||0:1)).join('')}</row>`).join('')}</sheetData></worksheet>`;
  const son=Math.max(s.satirlar.length+1,1000),h=k=>harf(KALIP.findIndex(y=>y.alan===k)),dogrula=(k,l,m)=>`<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="BrickLab" error="${x(m)}" sqref="${h(k)}2:${h(k)}${son}"><formula1>"${l}"</formula1></dataValidation>`;
  return bas+`<worksheet xmlns="${SS}">${bol}<cols>${KALIP.map((k,n)=>`<col min="${n+1}" max="${n+1}" width="${k.en}" style="${stil(k.alan)}" customWidth="1"/>`).join('')}</cols><sheetData><row r="1" ht="22" customHeight="1">${KALIP.map((k,c)=>hucre(k.baslik,1,c,1)).join('')}</row>${s.satirlar.map((r,n)=>`<row r="${n+2}">${KALIP.map((k,c)=>hucre(r[k.alan],n+2,c,stil(k.alan))).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${harf(KALIP.length-1)}${s.satirlar.length+1}"/><dataValidations count="2">${dogrula('tur',Object.values(TURLER).join(','),'Listeden seç ya da boş bırak')}${dogrula('durum','U,S','U = kullanılmış, S = sıfır')}</dataValidations></worksheet>`;};
 const T='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 return zip([['[Content_Types].xml',bas+`<Types xmlns="${N}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/>${sayfalar.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${T}worksheet+xml"/>`).join('')}</Types>`],
 ['_rels/.rels',bas+`<Relationships xmlns="${N}package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
 ['xl/workbook.xml',bas+`<workbook xmlns="${SS}" xmlns:r="${R}"><sheets>${adlar.map((a,i)=>`<sheet name="${x(a)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
 ['xl/_rels/workbook.xml.rels',bas+`<Relationships xmlns="${N}package/2006/relationships">${adlar.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${R}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${adlar.length+1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
 ['xl/styles.xml',bas+`<styleSheet xmlns="${SS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF17191F"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFCF1F"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
 ...sayfalar.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,sayfa(s,i)])]);
}

// ---- İçe alma: dosya → satırlar
async function zipOku(b,ister){
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength);let e=b.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('Excel dosyası açılamadı');
 const o=new Map();let i=v.getUint32(e+16,true),toplam=0;
 if(v.getUint16(e+10,true)>2000)throw new Error('Excel dosyası çok büyük');
 for(let n=v.getUint16(e+10,true);n>0;n--){
  if(v.getUint32(i,true)!==0x02014b50)throw new Error('Excel dosyası bozuk');
  const yontem=v.getUint16(i+10,true),boy=v.getUint32(i+20,true),an=v.getUint16(i+28,true),ad=dec.decode(b.subarray(i+46,i+46+an)),yer=v.getUint32(i+42,true);
  if(ister(ad)){
   const bas=yer+30+v.getUint16(yer+26,true)+v.getUint16(yer+28,true),ham=b.subarray(bas,bas+boy);
   if(yontem===0){toplam+=ham.length;if(toplam>150e6)throw new Error('Excel dosyası çok büyük');o.set(ad,dec.decode(ham));}
   else if(yontem===8){
    const r=new Blob([ham]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),p=[];
    for(;;){const {done,value}=await r.read();if(done)break;toplam+=value.length;if(toplam>150e6){r.cancel();throw new Error('Excel dosyası çok büyük');}p.push(value);}
    o.set(ad,await new Blob(p).text());
   }else throw new Error('Excel dosyası açılamadı');
  }
  i+=46+an+v.getUint16(i+30,true)+v.getUint16(i+32,true);
 }
 return o;
}
const xmlAc=t=>{const d=new DOMParser().parseFromString(t,'text/xml');if(d.querySelector('parsererror'))throw new Error('Dosya bozuk ya da tanınmıyor');return d;};
const al=(e,n)=>[...e.getElementsByTagNameNS('*',n)];
async function xlsxOku(b){
 const z=await zipOku(b,a=>/^xl\/(sharedStrings|workbook|_rels\/workbook\.xml|worksheets\/[^/]+)\.(xml|rels)$/.test(a));if(!z.has('xl/workbook.xml'))throw new Error('Bu dosya bir Excel listesi değil');
 const ortak=z.has('xl/sharedStrings.xml')?al(xmlAc(z.get('xl/sharedStrings.xml')),'si').map(s=>al(s,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('')):[];
 const hedef=new Map(al(xmlAc(z.get('xl/_rels/workbook.xml.rels')||'<a/>'),'Relationship').map(r=>[r.getAttribute('Id'),r.getAttribute('Target').replace(/^\/?(xl\/)?/,'xl/')]));
 return al(xmlAc(z.get('xl/workbook.xml')),'sheet').filter(s=>!/hidden/i.test(s.getAttribute('state')||'')).map(s=>({ad:s.getAttribute('name'),x:z.get(hedef.get([...s.attributes].find(a=>a.localName==='id')?.value))})).filter(s=>s.x).map(s=>({ad:s.ad,satirlar:al(xmlAc(s.x),'row').map(r=>{
  const o=[];
  al(r,'c').forEach((c,k)=>{
   const m=/^([A-Z]+)/.exec(c.getAttribute('r')||''),n=m?[...m[1]].reduce((a,h)=>a*26+h.charCodeAt(0)-64,0)-1:k,t=c.getAttribute('t'),v=al(c,'v')[0]?.textContent??'';
   // Sayı hücresi nokta ile ondalıktır; metinle karışmasın diye sayı olarak taşınır
   if(n<200)o[n]=t==='s'?ortak[+v]??'':t==='inlineStr'?al(c,'t').map(y=>y.textContent).join(''):t==='e'?'':!t||t==='n'?(v===''?'':+v):v;
  });
  return Array.from(o,y=>y??'');
 })}));
}
// Ayırıcı: ilk satırların çoğunda aynı sayıda geçen işaret. Yoksa dosya düz yazıdır.
function ayirici(t){
 const l=t.split(/\r?\n/).filter(y=>y.trim()).slice(0,12),say=(s,d)=>{let n=0,q=false;for(const c of s){if(c==='"')q=!q;else if(c===d&&!q)n++;}return n;};
 return ['\t',';',','].map(d=>{const n=l.map(s=>say(s,d)),k=n[0];return {d,k,p:k?n.filter(y=>y===k).length/n.length:0};}).filter(y=>y.p>=.6).sort((a,b)=>b.k-a.k)[0]?.d;
}
export function csvOku(t){
 const d=ayirici(t);if(!d)return metinden(t);
 const o=[];o.en=d===',';let r=[],h='',q=false;
 for(let i=0;i<t.length;i++){
  const c=t[i];
  if(q){if(c!=='"')h+=c;else if(t[i+1]==='"'){h+='"';i++;}else q=false;}
  else if(c==='"'&&!h)q=true;
  else if(c===d){r.push(h);h='';}
  else if(c==='\n'){r.push(h.replace(/\r$/,''));h='';o.push(r);r=[];}
  else h+=c;
 }
 if(h||r.length){r.push(h.replace(/\r$/,''));o.push(r);}
 return o;
}
const tablo=l=>{const b=new Set();for(const o of l)for(const k of Object.keys(o)){if(b.size>=200)break;b.add(k);}return tabloYaz(l,[...b]);};
const tabloYaz=(l,b)=>{return [b,...l.map(o=>b.map(k=>o[k]==null||typeof o[k]==='object'?'':o[k]))];};
// sunucu ve BrickLink XML: etiket adları kalıbın başlıklarına döner. Para birimi TL değilse tutarlar alınmaz.
const ETIKET={ITEMTYPEID:'Tür',ITEMTYPE:'Tür',ITEMID:'Kod',ITEMNAME:'Ürün',COLORID:'Renk No',COLOR:'Renk No',COLORNAME:'Renk',QTY:'Adet',MINQTY:'Adet',CONDITION:'Durum',COMMENTS:'Not',DESCRIPTION:'Not',COST:'Alış',PRICE:'Satış'};
function xmlOku(t){
 const d=xmlAc(t),bs=d.querySelector('Inventory'),l=bs?[...bs.children].filter(e=>e.tagName==='Item'):[...d.getElementsByTagName('ITEM')];if(!l.length)throw new Error('Dosyada ürün yok');
 const tl=bs?.getAttribute('Currency')==='TRY';
 return {satirlar:tablo(l.map(e=>{const o={};for(const c of e.children){const k=ETIKET[c.tagName.toUpperCase()],v=c.textContent.trim(),p=k==='Alış'||k==='Satış';if(k&&v&&!o[k]&&(tl||!p))o[k]=p||k==='Adet'?+v||0:v;}return o;})),not:bs&&!tl?'tutarlar TL olmadığı için alınmadı':''};
}
// Sonuç: {ad,belge,tablolar:[{ad,satirlar,oneri,hazir}],not} ya da {yedek:true}. hazir: kalıba zaten uyuyor, soru sorulmaz
export async function dosyaOku(dosya){
 if(dosya.size>50e6)throw new Error('Dosya çok büyük');
 const b=new Uint8Array(await dosya.arrayBuffer()),ad=dosya.name.replace(/\.[^.]+$/,'');let t='',l,not='',hazir=false;
 if(b[0]===0xd0&&b[1]===0xcf)throw new Error('Bu eski Excel dosyası (.xls). Excel\'de açıp Farklı Kaydet ile .xlsx yap.');
 if(b[0]===0x50&&b[1]===0x4b)l=(await xlsxOku(b)).filter(s=>!ORNEKLER.includes(s.ad));
 else{
  if(b[0]===0xff&&b[1]===0xfe)t=new TextDecoder('utf-16le').decode(b);
  else try{t=new TextDecoder('utf-8',{fatal:true}).decode(b);}catch{t=new TextDecoder('windows-1254').decode(b);}
  t=t.replace(/^\ufeff/,'');
  if(/^\s*[{[]/.test(t)){
   let j;try{j=JSON.parse(t);}catch{throw new Error('JSON dosyası bozuk');}
   if(['bricklab-yedek','brickoto-yedek'].includes(j?.tur))return {yedek:true};
   let d=Array.isArray(j)?j:Object.values(j).find(y=>Array.isArray(y)&&y.length&&y[0]&&typeof y[0]==='object');d=(d||[]).filter(y=>y&&typeof y==='object');if(!d.length)throw new Error('JSON dosyasında liste yok');
   // BrickLab'ın eski sürümünden kalan liste dosyası
   if(['bricklab-liste','brickoto-liste'].includes(j.tur)){hazir=true;d=d.map(u=>({Kod:u.kod,'Ürün':u.ad,'Tür':u.tur,'Renk No':u.renk||'',Renk:u.renkAd,Adet:u.adet,Durum:u.durum?'U':'S','Alış':u.alis,'Satış':u.satis,Not:u.not,'Satıldı':u.satildi}));}
   l=[{ad:String(j.ad||ad),satirlar:tablo(d)}];
  }else if(/^\s*</.test(t)){const r=xmlOku(t);l=[{ad,satirlar:r.satirlar}];not=r.not;hazir=true;}
  else l=[{ad,satirlar:csvOku(t)}];
 }
 l=l.filter(s=>s.satirlar.some(r=>r.some(y=>String(y??'').trim()))).map(s=>{const oneri=oner(s.satirlar);return {...s,oneri,hazir:hazir||kalipMi(oneri)};});
 if(!l.length)throw new Error('Dosya boş');
 const bizim=l.filter(s=>s.hazir);
 // Yabancı kitapta en çok sütunu tanınan sayfa başa gelir
 const p=s=>Object.keys(s.oneri.sutun).length+(s.oneri.sutun.kod!=null?20:0);
 return {ad,belge:dosya.name,not,tablolar:bizim.length?bizim:l.sort((a,c)=>p(c)-p(a))};
}
