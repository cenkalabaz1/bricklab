// Sürüm notları: tek kaynak. En yeni üstte; ilk satır PC programının sürümüdür, Program.cs'teki Surum (sunucu) da listededir (bricklab-ayrim.test.mjs ve GorusTest denetler).
// Not: yazı ya da [yazı, görüş numarası]. Numara yazılırsa görüşün sahibi "Sürüm notu"na oradan ulaşır.
export const SURUMLER=[
{surum:'1.0.18',tarih:'2027-01-02',notlar:[
 '"Şifremi unuttum" ekranında e-postanı da yazabilirsin; girişte de olur'
]},
{surum:'1.0.17',tarih:'2027-01-02',notlar:[
 'Yedek indirme, geri dönme ve paket yükleme kaldırıldı; listelerin hesabında durur, sunucu yedeği Kontrol\'de',
 'Telefonda paylaşınca ve ana ekrana ekleyince yeni simge görünür'
]},
{surum:'1.0.16',tarih:'2027-01-02',notlar:[
 'Hesabını silince verilerin 30 gün bekler; bu sürede giriş yaparsan silme iptal olur',
 'Telefonda ayarlar ve üst çubuk daha rahat'
]},
{surum:'1.0.15',tarih:'2027-01-02',notlar:[
 'Sunucu yedeği artık bu bilgisayara kendiliğinden inmez; istersen Dosya ve yedek bölümünden açarsın',
 'Kaldırma penceresi sadeleşti: tek kutuyla bu bilgisayardaki verilerini de silebilirsin',
 'KVKK metni yeni düzene göre güncellendi'
]},
{surum:'1.0.14',tarih:'2027-01-02',notlar:[
 'İki adımlı giriş: istersen girişte telefonundaki doğrulama uygulamasının kodu da sorulur',
 'Açık oturumlarını görür, istediğini kapatırsın',
 'Verilerini indirebilir, hesabını bütün verisiyle silebilirsin',
 'Yeni şifreler en az 15 karakter; kolay şifreler alınmaz. Eski şifren çalışmaya devam eder',
 'KVKK aydınlatma metni yenilendi',
 'Yönetici giriş yapınca sunucu yedeği bu bilgisayara da kendiliğinden iner; Dosya ve yedek bölümünden kapatırsan kapalı kalır',
 'Yedek, program açılınca ve bağlantı geri gelince de denetlenir'
]},
{surum:'1.0.13',tarih:'2027-01-01',notlar:[
 'Giriş ekranına "Şifremi unuttum" geldi: isteğin yöneticiye gider, sana verdiği kodla yeni şifreni koyarsın',
 'Gizlilik metni güncellendi: sistem yöneticisinin neleri görebildiği açıkça yazıyor'
]},
{surum:'1.0.12',tarih:'2027-01-01',notlar:[
 'Kurulumda klasör seçilebiliyor: "Gözat" düğmesi eklendi',
 'Sunucu adresi sorulmuyor, program kendi sunucusunu buluyor; ayarlardan değişir'
]},
{surum:'1.0.11',tarih:'2027-01-01',notlar:[
 'Üstteki sürüm düğmesi kısaldı: güncelleme varsa "Güncelleme", yoksa "Güncel" yazar'
]},
{surum:'1.0.10',tarih:'2027-01-01',notlar:[
 'Görünüm Alachemin tarzında yenilendi: renkli simgeler, sade kartlar, yeni düğme ve seçim görünümü.']},
{surum:'1.0.9',tarih:'2027-01-01',notlar:[
 'Menü yazısı ve simgeler yenilendi; öbür ALACHEM uygulamalarıyla aynı görünümde.']},
{surum:'1.0.8',tarih:'2027-01-01',notlar:[
 'Özet sayfasında listelerinin değeri yan yana çubuklarla görünüyor.']},
{surum:'1.0.7',tarih:'2026-12-31',notlar:[
 'Ekranlar kaydırmadan sığıyor: bilgisayarda Ayarlar ve Özet yan yana durur, yalnız uzun listeler kendi içinde kayar.',
 'Satılan ürünün satış fiyatını ve tarihini ürün penceresinden düzeltebilirsin.',
 'Giriş ve kayıt ekranının altında sürüm yazar.',
 'Bilgisayar programı yeni sürümü GitHub\'dan alır; sürüm ve güncelleme üst çubukta durur.',
 'MissingBrick\'ten gelen parça satılmış ürünün adedini artırmaz, kendi satırını açar.']},
{surum:'1.0.6',tarih:'2026-12-28',notlar:[
 'Set, minifigür ve parçanın sayfası artık aynı düzende ve her birinde fiyatı yazıyor: sıfır ve ikinci el. Düzeni listedeki ürün penceresiyle aynı. Telefonda Hangi setlerde? ve Parçaları başlığına basınca altında açılır.',
 'Üründen parçalarına ya da geçtiği figüre ve sete dokununca o ürünün kendi sayfası açılıyor, iç içe yol yazısı kalktı.',
 'Alt listelerdeki her satırda + var: sayfadan çıkmadan listene ekler.']},
{surum:'1.0.5',tarih:'2026-12-28',notlar:[
 'Ayarlar\'da Sunucu bölümü: adresi görürsün, kopyalarsın, bağlantıyı dener ve başka sunucuya geçersin.',
 'Fiyat kaynağı artık Sunucu ya da BrickLink diye yazıyor.']},
{surum:'1.0.4',tarih:'2026-12-28',notlar:[
 'Her sayfanın üstünde programın adı ve nerede olduğun yazıyor.',
 'İngilizce eklendi: sağ üstteki TR | EN düğmesiyle geçilir. Yasal metinler ve sürüm notları Türkçe kalır.',
 'Ürün resimleri sunucuda saklanıyor, sayfalar daha hızlı açılıyor.',
 'Parçalar sayfası yenilendi: üstte setin kartı, altında arama, renk ve kategori süzme, sıralama. Parçaları tek tek ya da seçip topluca listene eklersin.',
 'Katalog doğrudan ürün kutularıyla açılıyor, kategoriler sağdan açılan menüde.',
 'Katalogda son aramaların ve son baktığın kategoriler duruyor.',
 'Üründe Kaydet düğmesi yok, değişiklik kendiliğinden kaydedilir. "Geri al" ile dönersin.',
 'Telefonda klavye açılınca ürün penceresi yukarı kaymıyor.',
 'Büyük setlerin parça sayfası donmuyor.',
 'Resmin sol üstünde renkli yıldızlar: mavi notu var, sarı istek listende, kırmızı eksik parçası var, yeşil parçaları tam.',
 'Giriş sayfası yenilendi. İlk açılışta kısa bir gezinti var, sonunda fiyatların nereden geleceği soruluyor; Hakkında\'dan yeniden izlenir. Yıldızların anlamı sağ üstteki bilgi düğmesinde duruyor, sürüm numarası da üstte adın yanında.',
 'Kutu görünümünde de resmin sağ üstünden silinir. Ürünün içinde Sil üst sırada, Paylaş Diğer\'in altında.',
 'Uyarı yazıları ekranı kaydırmıyor, düğmeler yerinde kalıyor.',
 'Bildirimler küçüldü, başlığı kapatmıyor.',
 'Eksik parça takibi: set ya da figürün eksiklerini işaretle, tek dokunuşla istek listene gönder.',
 'Katalogda elindeki adet yazıyor; ürüne dokununca istek listene de ekleyebilirsin.',
 'Ürünün yerini yazabilirsin (Diğer > Yerini yaz), aramada da bulunur.',
 'Telefon listesinde resimler büyüdü, adet fiyatların yanında, not kodun altında.',
 'Listede ürünün sağ üstündeki çöp kutusu hızlı siler, "Geri al" ile dönersin.',
 'Parça eklerken yalnız o parçanın var olan renkleri görünüyor.',
 'Telefonda BL, Alış ve Satış ortalandı.']},
{surum:'1.0.3',tarih:'2026-12-28',notlar:[
 'Bir parçanın ya da minifigürün hangi setlerde olduğu görülüyor: üründe "Hangi setlerde?" düğmesi.',
 'Setin ve minifigürün içindeki parçalar listeleniyor, tek dokunuşla listene ekleniyor.',
 'Bir seti parçalarına ayırıp yeni listeye alabilirsin (Ekle > Seti parçalarına ayır).',
 'Sayfalar sadeleşti ve ekrana sığıyor. Az kullanılan işler liste menüsünde "Diğer" altında.',
 'Telefon ve PC görünümü düğmesi kalktı; ekran telefon, tablet ya da PC olduğunu kendi anlıyor.',
 '"Sıfır ve ikinci el olarak ikiye ayır" kaldırıldı.']},
{surum:'1.0.2',tarih:'2026-12-24',notlar:[
 'Sunucunun kurulum dosyası artık veritabanını da kendisi getiriyor; yeni bir bilgisayara ayrıca bir şey kurman gerekmez. Daha önce kurduysan verin ve bağlantın olduğu gibi kalır.',
 'Sunucu adresi kapı numarasıyla da yazılabiliyor (https://ad.ağ.ts.net:kapı).',
 'Raspberry Pi paketi yalnız BrickLab\'ı kurar ve tek dosyadır; yedeği açan anahtarları kuran kişi kendisi üretir.',
 'Aynı Pi\'de öbür programlarla yan yana çalışır; gerçek Pi\'de henüz denenmedi.',
 'İlk yönetici hesabı yalnız sunucunun kendi bilgisayarında açılır.',
 'Sunucu, bilgisayar programının güncelleme paketini imzası doğru değilse kabul etmez.']},
{surum:'1.0.1',tarih:'2026-12-24',notlar:[
 'BrickLab artık başka ALACHEM programlarına bağlı değil. Ekranlar, hesabın ve listelerin aynı; bir şey yapman gerekmez.',
 'Güvenlik kayıtları uygulama tarafından değiştirilemiyor. Aynı anda yapılan hesap işlemlerinde yönetici hesabı hep kalıyor.',
 'Kurulum, çalışan bir sunucunun veritabanı parolasını habersiz değiştirmiyor.']},
{surum:'1.0.0',tarih:'2026-12-24',notlar:[
 'BrickLab\'ın ilk sürümü. Numara 1.0.0\'dan başlıyor; aşağıdaki 4.0.0-beta sürümleri bundan önceki denemelerdi.',
 'Sunucu yeni sürümü GitHub\'daki özel depodan kendisi indirebiliyor. Kurmak için yine yönetici onayı gerekiyor.',
 'Hakkında\'da "Şimdi denetle" düğmesi ve son denetleme zamanı var.']},
{surum:'4.0.0-beta.5',tarih:'2026-12-24',notlar:[
 'Listede aşağı inince ürünler tablo başlığının üstünden görünmüyor.',
 'Alttaki menünün çevresinde ürünler birbirine karışmıyor.',
 'Tarama, fiyat çekme, kaydetme ve bağlantı yazıları ekranda çıkmıyor. Hepsi üstteki renkli noktaya dokununca açılan pencerede.',
 'İlk girişte fiyatların sunucudan mı BrickLink API\'den mi geleceği soruluyor.',
 'Döviz kuru alınamadığında kayıtlı fiyatlar artık sıfırlanmıyor.',
 'Başka cihazda silinen liste fiyat çekmeyi kilitlemiyor; "Geri al" eklenen notu ve hedef fiyatı da geri alıyor.',
 'Uygulama eskiyip kayıt durduğunda nokta kırmızı oluyor.']},
{surum:'4.0.0-beta.4',tarih:'2026-12-24',notlar:[
 'BrickOto\'nun yeni adı BrickLab. Simgesi de değişti.',
 'Hesabın, listelerin ve fiyatların aynı; bir şey yapman gerekmez.']},
{surum:'4.0.0-beta.3',tarih:'2026-12-24',notlar:[
 'Ayarlar baştan yapıldı: menü gruplara ayrıldı, ayar aranabiliyor, değişiklik anında kaydoluyor.',
 'BrickLab bilgisayarda kendi penceresinde açılır.',
 'Yeni sürüm gelince ana sayfada görünür; Güncelle deyince kurulur.']},
{surum:'4.0.0-beta.2',tarih:'2026-12-23',notlar:[
 'Telefon ve bilgisayarda yapılan değişiklik öbür cihazlara hemen gelir. İki cihazda farklı ürün değişirse ikisi de kalır.',
 'Üstteki küçük ışık sunucuya bağlı olup olmadığını gösterir. Bağlantı yokken yazdıkların bekler, sonra gider.',
 'Katalog, fiyat ve resimler herkes için ortak; listelerin yalnız sana ait.',
 'İlk açılışta kurulum adımı yok; giriş yapınca listelerin açılır.',
 'Fiyatın nereden geleceğini Ayarlar › Fiyat bölümünden seçebilirsin.',
 'Toplu fiyatlamada fiyata tutar ya da yüzde eklenir, sonuç yuvarlanır.',
 'Ayarlar\'dan görüş bildirebilir, yanıtı oradan okuyabilirsin.',
 'Sürüm notları bu sayfada.']},
{surum:'4.0.0-beta.1',tarih:'2026-12-23',notlar:[
 'Listeler hesabında durur; telefonda ve bilgisayarda aynı hesapla açılır.',
 'Her hesap yalnız kendi listelerini görür.',
 'Ürünler için paylaşım resmi yapılabilir.']}
];
export const notluSurum=s=>SURUMLER.find(x=>x.surum===s)||null;
