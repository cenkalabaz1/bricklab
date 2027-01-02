# Hazır PC setup'ını imzalar: yanına BrickLab-PC-<sürüm>.tar yazar; yönetici bunu sunucuya yükler. Özel anahtar bu bilgisayardan çıkmaz.
#   powershell -ExecutionPolicy Bypass -File tools\bricklab-pc-kurulum\imzala.ps1 -Setup <BrickLab-Kur-1.0.2.exe> [-Notlar 'bir','iki']
# Setup'ın yanında indirilen SHA256SUMS.txt olmalı: dosya önce onunla karşılaştırılır, sonra liste yenilenir.
# -Notlar verilmezse kaynaklar\surumler.js'ten o sürümünkü.
param([Parameter(Mandatory)][string]$Setup, [string[]]$Notlar = @(), [string]$Tarih = (Get-Date -Format 'yyyy-MM-dd'),
  [string]$Ozel = (Join-Path $env:APPDATA 'ALACHEM\BrickLab-Imza\pc-ozel.dpapi'), [string]$Acik = '')
if (-not $Acik) { $Acik = Join-Path $PSScriptRoot 'pc-acik.pem' }  # param icinde $PSScriptRoot bos kalabilir
$ErrorActionPreference = 'Stop'; $arac = Join-Path $PSScriptRoot 'imzala'; $root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
if ($Tarih -notmatch '^\d{4}-\d\d-\d\d$') { throw 'Tarih 2026-12-23 biçiminde olmalı.' }
foreach ($y in $Ozel, $Acik, $Setup) { if (-not (Test-Path -LiteralPath $y -PathType Leaf)) { throw "Bulunamadı: $y" } }
function Ozet($y) { (Get-FileHash -LiteralPath $y -Algorithm SHA256).Hash.ToLowerInvariant() }
$Setup = (Resolve-Path -LiteralPath $Setup).ProviderPath; $klasor = Split-Path -Parent $Setup; $surum = (Get-Item -LiteralPath $Setup).VersionInfo.ProductVersion
$liste = Join-Path $klasor 'SHA256SUMS.txt'; if (-not (Test-Path -LiteralPath $liste)) { throw "Bulunamadı: $liste" }
$satir = @(Get-Content -LiteralPath $liste | Where-Object { $_ })
if ($satir -cnotcontains "$(Ozet $Setup)  $(Split-Path -Leaf $Setup)") { throw 'Setup SHA256SUMS.txt ile uyuşmuyor; yeniden indir.' }
if ($Notlar | Where-Object { Test-Path -LiteralPath $_ -ErrorAction SilentlyContinue }) { throw '-Notlar dosya yolu değil, metindir; boş bırakılırsa surumler.js okunur.' }
if (-not $Notlar) {
  $js = [IO.File]::ReadAllText((Join-Path $root 'src\Alachem.BrickLab.PC\kaynaklar\surumler.js'))
  $m = [regex]::Match($js, "\{surum:'" + [regex]::Escape($surum) + "',tarih:'[\d-]+',notlar:\[(?<n>.*?)\]\}", 'Singleline')
  if ($m.Success) { $Notlar = @([regex]::Matches($m.Groups['n'].Value, "'((?:[^'\\]|\\.)*)'") | ForEach-Object { $_.Groups[1].Value -replace '\\(.)', '$1' }) }
  if (-not $Notlar) { throw "surumler.js'te $surum için not yok; -Notlar ile ver." }
}
$gecici = Join-Path $klasor ('gecici-' + [guid]::NewGuid().ToString('N')); $tar = Join-Path $klasor "BrickLab-PC-$surum.tar"
try {
  New-Item -ItemType Directory $gecici | Out-Null; $n = Join-Path $gecici 'notlar.json'
  [IO.File]::WriteAllText($n, (ConvertTo-Json -Compress -InputObject @($Notlar)), (New-Object Text.UTF8Encoding $false))
  $a = [string](dotnet run --project $arac -c Release -v q -- acik $Acik | Select-Object -Last 1); if ($LASTEXITCODE -ne 0 -or -not $a) { throw 'Açık anahtar okunamadı.' }
  dotnet run --project $arac -c Release -v q -- paket $Setup $surum $Tarih $n $Ozel $a (Join-Path $gecici 'pc.json') $tar; if ($LASTEXITCODE -ne 0) { throw 'Paket imzalanmadı.' }
} finally { if (Test-Path -LiteralPath $gecici) { Remove-Item -LiteralPath $gecici -Recurse -Force } }
& $env:SystemRoot\System32\tar.exe -xf $tar -C $klasor pc.json; if ($LASTEXITCODE -ne 0) { throw 'pc.json çıkarılamadı.' }  # programlar yeni sürümü yayındaki bu dosyadan öğrenir
$adlar = @($satir | ForEach-Object { $_.Substring(66) }) + (Split-Path -Leaf $tar) + 'pc.json' | Select-Object -Unique
$yeni = @($adlar | ForEach-Object { "$(Ozet (Join-Path $klasor $_))  $_" }); [IO.File]::WriteAllText($liste, ($yeni -join "`n") + "`n")
Write-Host "Sunucuya yüklenecek: $tar"
