<picture>
  <source media="(prefers-color-scheme: dark)" srcset="gorseller/afis-koyu.jpg">
  <img src="gorseller/afis-acik.jpg" alt="BrickLab: set, minifigür ve parça stokun; alış, satış ve güncel fiyatıyla" width="100%">
</picture>
<p align="center"><a href="../../releases/latest"><b>Son sürümü indir</b></a> · <a href="#kurulum">Kurulum</a> · <a href="../../releases">Bütün sürümler</a></p>

LEGO ürünleri için stok ve fiyat listesi programı. Elindeki her ürünü adedi, durumu, alış ve satış fiyatıyla tutar; güncel piyasa fiyatını yanına yazar.

## Ekranlar

<table><tr>
<td width="50%" valign="top"><img src="gorseller/listeler.jpg" alt="Listeler" width="100%"><br><b>Listeler.</b> Her listenin değeri, alışı, satışı ve kârı. Müşteri teklifleri ve istek listesi ayrı durur.</td>
<td width="50%" valign="top"><img src="gorseller/liste.jpg" alt="Bir liste" width="100%"><br><b>Bir liste.</b> Set, minifigür ve parça; adet, durum, renk, not ve fiyat aynı satırda.</td>
</tr></table>

<table><tr>
<td width="50%" valign="top"><img src="gorseller/ozet.jpg" alt="Özet" width="100%"><br><b>Özet.</b> Satış ve kâr, listelere göre değer, son iki kontrolde fiyatı artan ve azalan ürünler.</td>
<td width="50%" valign="top"><img src="gorseller/katalog.jpg" alt="Katalog" width="100%"><br><b>Katalog.</b> Ad ya da kodla ara, kategoriye göre süz, listene ekle. Sende olan işaretlidir.</td>
</tr></table>

<sub>Görsellerdeki ürünler, kişiler ve fiyatlar örnektir.</sub>

## Özellikler

<table><tr>
<td width="34%" align="center"><img src="gorseller/telefon.png" alt="Telefonda liste" width="240"></td>
<td valign="top">

**Fiyat:** şu an satışta olanlar ve son 6 ayda satılanlar. Kaynağı seçersin: BrickStore ya da BrickLink API.

**Telefon ve bilgisayar birlikte:** aynı hesap ikisinde de açılır, birinde yapılan değişiklik öbüründe görünür.

**Kamerayla tarama:** ürünü düz zemine koy, tür kendiliğinden bulunsun ya da sen seç.

**Dosya:** listeleri içe ve dışa aktarır, yedeğini alır.

**Görünüm:** açık ve koyu temalar, Türkçe ve İngilizce arayüz.

**Şifremi unuttum:** istek yöneticiye gider, verdiği kodla yeni şifreni kendin koyarsın.

</td>
</tr></table>

## Nasıl çalışır

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="gorseller/sema-koyu.png">
  <img src="gorseller/sema-acik.png" alt="Bilgisayar ve telefon kapalı ağdan BrickLab sunucusuna bağlanır; fiyat BrickStore ya da BrickLink kaynağından gelir" width="100%">
</picture>

## Kurulum

Windows 10 ya da 11 (64 bit) ve bağlanacak bir BrickLab sunucusu gerekir.

1. [Son sürümden](../../releases/latest) `BrickLab-Kur-<sürüm>.exe` dosyasını indir, çalıştır. Eski sürümün üstüne kurulur; adresin ve bu bilgisayardaki kopya durur.
2. Program Tailscale ağındaki `bricklab` adlı sunucuyu kendisi bulur, bulamazsa adresini sorar.
3. Hesabınla gir ya da kayıt ol.

Yeni sürüm bu sayfadan gelir; program üst çubuktaki **Sürüm** düğmesinde gösterir. "İndir ve kur" denmeden kurulmaz. İmzası doğru olmayan ya da daha eski paket kabul edilmez. 1.0.6 ve öncesinden bir kez yeni setup ile geçilir.

| Dosya | Ne işe yarar |
|---|---|
| `BrickLab-Kur-<sürüm>.exe` | Programı kurar |
| `pc.json`, `BrickLab-PC-<sürüm>.tar` | İmzalı güncelleme bilgisi; kurulu program kendisi kullanır |
| `SHA256SUMS.txt` | İnen dosyaların doğruluğunu denetlemek için |

> Setup Windows yayımcı imzası taşımaz; Windows "tanınmayan yayımcı" uyarısı gösterebilir. İnen dosya `SHA256SUMS.txt` ile denetlenebilir.

Ayrıntı: [KURULUM.txt](KURULUM.txt)

## Kaynak kod

`Platform/src` PC programı ve setup'ı, `Platform/tests` testler, `Platform/tools` paketleme ve imza. .NET 10 gerekir:

```
dotnet test Platform/tests/Alachem.BrickLab.PC.Testler
```

<details><summary>Yeni sürüm çıkarma</summary>

`Alachem.BrickLab.PC.csproj` içindeki sürüm ve `kaynaklar/surumler.js` artırılır, `surum-notlari/<sürüm>.md` yazılır, `v<sürüm>` biçiminde etiket konur; taslak yayın [OKU.txt](Platform/tools/bricklab-pc-kurulum/OKU.txt) adımlarıyla yayımlanır.

Depoya konmaz: parola, özel anahtar, müşteri bilgisi ve gerçek liste.

</details>

## Ailenin öbür programları

[MissingBrick](../../../missingbrick): talimattan parça listesi, eksik takibi · [Alachemin](../../../alachemin): oyun altyazısı çevirisi · [TabletDeck](../../../tabletdeck): PC kontrol paneli, iPad

## Lisans

Tüm hakları saklıdır: [LISANS.md](LISANS.md). Birlikte gelen parçalar: [LISANSLAR.md](Platform/src/Alachem.BrickLab.PC/LISANSLAR.md)

<sub>LEGO, LEGO Group'un tescilli markasıdır; bu program onunla bağlantılı değildir.</sub>
