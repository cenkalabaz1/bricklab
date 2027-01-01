<p align="center"><img src="gorseller/ikon.png" width="96" alt="BrickLab simgesi"></p>
<h1 align="center">BrickLab</h1>
<p align="center">LEGO ürünleri için stok ve fiyat listesi programı.<br>Sürüm <b>1.0.12</b> · <a href="../../releases/latest">İndir</a></p>

![Listeler ekranı](gorseller/listeler.jpg)

## Neler yapar

- Set, minifigür ve parçaları listelerde tutar: adet, durum, alış ve satış fiyatı, not.
- BrickLink fiyatlarını getirir: şu an satışta olanlar ve son 6 ayda satılanlar.
- Fiyat kaynağı seçilebilir: BrickStore ya da BrickLink API.
- Aynı hesap bilgisayarda ve telefonda birlikte kullanılır; değişiklik öbür cihazda da görünür.
- Kamerayla ürün tarama, katalogda arama, içe ve dışa aktarma vardır.

**Özet**

![Satış ve kâr özeti](gorseller/ozet.jpg)

Görsellerdeki liste ve fiyatlar örnektir.

## Kurulum

Kurulum: [Releases](../../releases/latest) sayfasındaki `BrickLab-Kur-1.0.12.exe`. Program bir BrickLab sunucusuna bağlanır; Tailscale ağındaki `bricklab` adlı sunucuyu kendisi bulur, bulamazsa adresini sorar.

**Güncelleme:** Program yeni sürümü bu sayfadan kendisi görür, üst çubuktaki **Sürüm** düğmesinde yazar. "İndir ve kur" denmeden kurulmaz; imzası doğru olmayan ya da eski sürüm kabul edilmez. 1.0.6 ve öncesinden bir kez yeni setup ile geçilir.

| Dosya | Ne işe yarar |
|---|---|
| `BrickLab-Kur-1.0.12.exe` | Programı kurar |
| `pc.json`, `BrickLab-PC-1.0.12.tar` | İmzalı güncelleme bilgisi; kurulu program kendisi kullanır |
| `SHA256SUMS.txt` | İnen dosyaların doğruluğunu denetlemek için |

Eski sürüm kuruluysa üstüne kur; adresin ve bu bilgisayardaki kopya durur. Ayrıntı: [KURULUM.txt](KURULUM.txt). Setup Windows yayımcı imzası taşımaz; Windows "tanınmayan yayımcı" uyarısı gösterebilir.

## Kaynak kod

`Platform/src` PC programı ve setup'ı, `Platform/tests` testler, `Platform/tools` paketleme ve imza. .NET 10 gerekir: `dotnet test Platform/tests/Alachem.BrickLab.PC.Testler`

Yeni sürüm: `Alachem.BrickLab.PC.csproj` içindeki sürüm ve `kaynaklar/surumler.js` artırılır, `surum-notlari/<sürüm>.md` yazılır, `v1.0.12` biçiminde etiket konur; taslak yayın [OKU.txt](Platform/tools/bricklab-pc-kurulum/OKU.txt) adımlarıyla yayımlanır.

## Buraya konmaz

Parola, özel anahtar, müşteri bilgisi ve gerçek liste.

## Lisans

Tüm hakları saklıdır: [LISANS.md](LISANS.md). Birlikte gelen parçalar: [LISANSLAR.md](Platform/src/Alachem.BrickLab.PC/LISANSLAR.md)
