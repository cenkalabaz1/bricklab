# BrickLab PC setup'ı: yayin\BrickLab-Kur-<sürüm>.exe. Tek dosya; .NET içindedir, ek araç gerekmez. Hiçbir şey yayımlamaz, yüklemez.
#   powershell -ExecutionPolicy Bypass -File tools\bricklab-pc-kurulum\paket.ps1 [-Hedef https://ad.ağ.ts.net] [-Surum 4.0.0-beta.4] [-SkipTests]
# -Hedef       setup'ta dolu gelen adres. Verilmezse uygulama ilk açılışta sorar; ya da setup'ın yanına, ilk satırında adres yazan BrickLab-adres.txt konur.
# -AcikAnahtar uygulamaya gömülür, güncelleme bununla denetlenir. Verilmezse bu klasördeki pc-acik.pem; o da yoksa durur.
# -Surum       deneme sürümü; kaynak dosya değişmez.
# Güncelleme paketi (BrickLab-PC-<sürüm>.tar) sonra imzala.ps1 ile yapılır.
param([string]$Hedef = '', [string]$Cikti = '', [string]$Surum = '', [string]$AcikAnahtar = (Join-Path $PSScriptRoot 'pc-acik.pem'), [switch]$SkipTests)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot); $proje = Join-Path $root 'src\Alachem.BrickLab.PC'; $arac = Join-Path $PSScriptRoot 'imzala'
if ($Hedef -and $Hedef -cne 'http://localhost:49740' -and $Hedef -cnotmatch '^https://[a-z0-9-]+(\.[a-z0-9-]+)+\.ts\.net(:[1-9][0-9]{0,4})?$') { throw 'Hedef https://ad.ağ.ts.net[:kapı] ya da http://localhost:49740 olmalı.' }
if ($Surum -and $Surum -cnotmatch '^\d{1,6}\.\d{1,6}\.\d{1,6}(-[0-9A-Za-z.-]{1,40})?$') { throw 'Sürüm 4.0.0 ya da 4.0.0-beta.4 biçiminde olmalı.' }
if (-not (Test-Path -LiteralPath $AcikAnahtar -PathType Leaf)) { throw "Açık anahtar yok: $AcikAnahtar" }
if (-not $Cikti) { $Cikti = Join-Path $root 'yayin' }
New-Item -ItemType Directory -Force $Cikti | Out-Null; $Cikti = (Resolve-Path -LiteralPath $Cikti).ProviderPath
& (Join-Path $PSScriptRoot 'lisans-uret.ps1')
if (-not $SkipTests) { dotnet test (Join-Path $root 'tests\Alachem.BrickLab.PC.Testler') -c Release --nologo -v q; if ($LASTEXITCODE -ne 0) { throw 'Testler geçmedi; setup üretilmedi.' } }
$acikB64 = [string](dotnet run --project $arac -c Release -v q -- acik $AcikAnahtar | Select-Object -Last 1); if ($LASTEXITCODE -ne 0 -or -not $acikB64) { throw 'Açık anahtar okunamadı.' }
$gecici = Join-Path $Cikti ('gecici-' + [guid]::NewGuid().ToString('N'))
try {
  $ek = @("-p:BrickLabHedef=$Hedef", "-p:BrickLabAcikAnahtar=$acikB64"); if ($Surum) { $ek += "-p:InformationalVersion=$Surum" }
  dotnet publish $proje -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true @ek -o $gecici --nologo -v q
  if ($LASTEXITCODE -ne 0) { throw 'Yayın derlemesi başarısız.' }
  $dosya = @(Get-ChildItem $gecici -Recurse -File)
  if ($dosya.Count -ne 1) { throw "Tek dosya bekleniyordu: $($dosya.Name -join ', ')" }
  $cikan = $dosya[0].VersionInfo.ProductVersion; if ($Surum -and $cikan -cne $Surum) { throw "Exe sürümü $cikan, istenen $Surum." }
  $exe = Join-Path $Cikti "BrickLab-Kur-$cikan.exe"; Move-Item -LiteralPath $dosya[0].FullName $exe -Force
} finally { if (Test-Path -LiteralPath $gecici) { Remove-Item -LiteralPath $gecici -Recurse -Force } }
Write-Host ("Hazır: {0} ({1} MB)`nSHA-256: {2}" -f $exe, [math]::Round((Get-Item -LiteralPath $exe).Length / 1MB, 1), (Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash.ToLowerInvariant())
if (-not $Hedef) { Write-Warning 'Adres verilmedi: uygulama ilk açılışta sorar.' }
