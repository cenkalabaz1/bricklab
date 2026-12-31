# LISANSLAR.md'yi proje dosyalarından üretir: PC uygulamasında dağıtılan parçalar, lisans metinleriyle.
# Paket sürümü değişince yeniden çalıştırılır; paket.ps1 de çağırır. Tanımadığı lisansta durur.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot); $pc = Join-Path $root 'src\Alachem.BrickLab.PC'
# Çalışma zamanı parçaları temiz bilgisayarda (GitHub Actions) daha inmemiştir; önce onlar, sonra parça listesi için düz geri yükleme
foreach ($ek in @('-r', 'win-x64', '-p:SelfContained=true'), @()) { dotnet restore $pc @ek -v q --nologo | Out-Null; if ($LASTEXITCODE -ne 0) { throw "restore: $pc" } }
$varlik = [IO.File]::ReadAllText((Join-Path $pc 'obj\project.assets.json')) | ConvertFrom-Json
$nuget = @($varlik.packageFolders.PSObject.Properties.Name)[0]
function Get-PaketBilgi($yol) {
  $n = [xml][IO.File]::ReadAllText((Get-ChildItem $yol -Filter *.nuspec | Select-Object -First 1).FullName); $m = $n.package.metadata
  $lisans = if ($m.license) { $m.license.'#text' } else { '' }
  [pscustomobject]@{ Ad = $m.id; Surum = $m.version; Lisans = $lisans; Hak = [string]$m.copyright; Adres = [string]$m.projectUrl; Yol = $yol }
}
function Read-Metin($yol) { ([IO.File]::ReadAllText($yol) -replace "`r", '').Trim() }
$pcPaket = @($varlik.libraries.PSObject.Properties | Where-Object { $_.Value.type -eq 'package' })
if ($pcPaket.Count -ne 1 -or $pcPaket[0].Name -notlike 'Microsoft.Web.WebView2/*') { throw 'PC projesinin NuGet paketleri değişmiş; bu betiğe de ekle.' }
$webview = Get-PaketBilgi (Join-Path $nuget $pcPaket[0].Value.path)
# .NET çalışma zamanı parçaları: yayında kullanılan sürüm, SDK'nın getirdiği
$calisma = @('microsoft.netcore.app.runtime.win-x64', 'microsoft.aspnetcore.app.runtime.win-x64', 'microsoft.windowsdesktop.app.runtime.win-x64' | ForEach-Object {
  $k = Get-ChildItem (Join-Path $nuget $_) -Directory | Where-Object Name -like '10.*' | Sort-Object { [version]$_.Name } | Select-Object -Last 1
  if (-not $k) { throw "$_ yok; önce paket.ps1 ile bir kez yayımla." }; Get-PaketBilgi $k.FullName })
$s = New-Object Collections.Generic.List[string]
$s.Add(@'
# BrickLab: dağıtılan parçalar ve lisansları

Bu dosya `tools/bricklab-pc-kurulum/lisans-uret.ps1` ile proje dosyalarından üretilir, elle değiştirilmez.
BrickLab'ın kendi kodu ALACHEM'indir. Aşağıdakiler başkalarının parçalarıdır.

## Liste

| Parça | Sürüm | Lisans | Hak sahibi |
|---|---|---|---|
'@.Trim())
foreach ($p in $calisma) { $s.Add("| $($p.Ad) | $($p.Surum) | $($p.Lisans) | $($p.Hak) |") }
$s.Add("| $($webview.Ad) | $($webview.Surum) | BSD-3-Clause biçimi, Microsoft | $($webview.Hak) |")
$s.Add(@'

## Dağıtılmayanlar

- **BrickStore**: BrickLab'la dağıtılmaz. Ayrı kurulur, kendi lisansına bağlıdır.
- **Tailscale**: BrickLab'la dağıtılmaz. Setup, kullanıcı onaylarsa Windows'un winget aracıyla resmî kaynağından (`Tailscale.Tailscale`) kurar.
- **Microsoft Edge ve WebView2 Runtime**: Windows'takidir. BrickLab yalnız ona bağlanan küçük WebView2 parçalarını taşır.

## Arayüz: JavaScript, yazı tipi, resim

'@)
$ark = Get-ChildItem (Join-Path $pc 'kaynaklar') -Recurse -File
$font = @($ark | Where-Object Extension -in '.woff', '.woff2', '.ttf', '.otf')
$s.Add('- **JavaScript**: dış kitaplık bulunmadı. Dosyalar: ' + (($ark | Where-Object Extension -eq '.js' | Sort-Object Name | ForEach-Object { '`' + $_.Name + '`' }) -join ', ') + '.')
$s.Add($(if ($font) { '- **Yazı tipi**: KAYNAĞI BELİRSİZ, dağıtmadan önce netleşmeli: ' + (($font | ForEach-Object Name) -join ', ') } else { '- **Yazı tipi**: dağıtılmaz. Yalnız bilgisayarda kurulu olanlar adıyla istenir (Segoe UI, Bahnschrift, Verdana gibi).' }))
$s.Add('- **Resim**: ' + (($ark | Where-Object Extension -in '.png', '.ico', '.svg', '.webp', '.jpg' | Sort-Object Name | ForEach-Object { '`' + $_.Name + '`' }) -join ', ') + '. Kendi çizimimiz (`tools/ikon/uret.py`).')
$s.Add('- **Ürün resimleri ve katalog bilgisi** paketin içinde yoktur; çalışırken BrickLink''ten gelir ve oranın koşullarına bağlıdır.')
$s.Add("`n## Lisans metinleri")
function Add-Metin($baslik, $metin) { $s.Add("`n### $baslik`n`n``````text`n$metin`n``````") }
$net = Read-Metin (Join-Path $calisma[0].Yol 'LICENSE.TXT')
Add-Metin 'MIT (.NET, ASP.NET Core, Windows Forms ve Microsoft paketleri)' $net
Add-Metin 'Microsoft.Web.WebView2' (Read-Metin (Join-Path $webview.Yol 'LICENSE.txt'))
Add-Metin 'Microsoft.Web.WebView2 içindeki üçüncü taraf parçalar' (Read-Metin (Join-Path $webview.Yol 'NOTICE.txt'))
Add-Metin '.NET çalışma zamanının içindeki üçüncü taraf parçalar' (Read-Metin (Join-Path $calisma[0].Yol 'THIRD-PARTY-NOTICES.TXT'))
Add-Metin 'ASP.NET Core''un içindeki üçüncü taraf parçalar' (Read-Metin (Join-Path $calisma[1].Yol 'THIRD-PARTY-NOTICES.TXT'))
[IO.File]::WriteAllText((Join-Path $pc 'LISANSLAR.md'), (($s -join "`n") -replace "`r", '') + "`n", (New-Object Text.UTF8Encoding $false))
Write-Host "LISANSLAR.md: $($calisma.Count + 1) parça"
