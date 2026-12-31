// PC güncelleme paketinin imza aracı.
//   imzala anahtar <ozel.dpapi> <acik.pem>     yeni P-256 çifti; özel anahtar bu Windows hesabına bağlı şifreli (DPAPI) yazılır, var olanın üstüne yazmaz
//   imzala acik <acik.pem>                     açık anahtarı tek satır base64 verir (derlemeye gömülen biçim)
//   imzala paket <setup.exe> <surum> <tarih> <notlar.json> <ozel.dpapi> <acik base64> <pc.json> <paket.tar>
using System.Formats.Tar;
using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using BrickLab.PC;

Console.OutputEncoding = new UTF8Encoding(false);
byte[] baglam = "BrickLab PC imza"u8.ToArray();
try
{
    switch (args)
    {
        case ["anahtar", var ozel, var acik]:
        {
            foreach (var y in new[] { ozel, acik }) if (File.Exists(y)) throw new IOException("Zaten var, üstüne yazılmadı: " + y);
            using var k = ECDsa.Create(ECCurve.NamedCurves.nistP256); var acikVeri = k.ExportSubjectPublicKeyInfo(); var duz = k.ExportPkcs8PrivateKey();
            try
            {
                using (var f = new FileStream(ozel, FileMode.CreateNew)) f.Write(ProtectedData.Protect(duz, baglam, DataProtectionScope.CurrentUser));
            }
            finally { CryptographicOperations.ZeroMemory(duz); }
            File.WriteAllText(acik, PemEncoding.WriteString("PUBLIC KEY", acikVeri) + "\n"); return 0;
        }
        case ["acik", var acik]:
        {
            using var k = ECDsa.Create(); k.ImportFromPem(File.ReadAllText(acik)); var b = Convert.ToBase64String(k.ExportSubjectPublicKeyInfo());
            using var d = PaketImza.Oku(b) ?? throw new CryptographicException("Açık anahtar P-256 değil."); Console.WriteLine(b); return 0;
        }
        case ["paket", var setup, var surum, var tarih, var notDosyasi, var ozel, var acikB64, var pcJson, var tar]:
        {
            var notlar = JsonSerializer.Deserialize<string[]>(File.ReadAllText(notDosyasi))!; var ad = Path.GetFileName(setup);
            if (ad != $"BrickLab-Kur-{surum}.exe") throw new IOException("Setup adı sürümle uyuşmuyor: " + ad);
            long boy; string oz; using (var f = File.OpenRead(setup)) { boy = f.Length; oz = Convert.ToHexStringLower(SHA256.HashData(f)); }
            var metin = PaketImza.Metin(surum, ad, boy, oz, tarih, notlar);
            using var k = ECDsa.Create(); var duz = ProtectedData.Unprotect(File.ReadAllBytes(ozel), baglam, DataProtectionScope.CurrentUser);
            try { k.ImportPkcs8PrivateKey(duz, out _); } finally { CryptographicOperations.ZeroMemory(duz); }
            var imza = PaketImza.Imzala(k, metin);
            // Uygulamaya gömülen açık anahtar bu özel anahtarın eşi değilse paket hiçbir bilgisayarda kabul edilmez
            using (var a = PaketImza.Oku(acikB64) ?? throw new CryptographicException("Açık anahtar okunamadı.")) if (!PaketImza.Dogru(a, metin, imza)) throw new CryptographicException("Açık ve özel anahtar birbirinin eşi değil.");
            File.WriteAllText(pcJson, JsonSerializer.Serialize(new { surum, dosya = ad, boy, sha256 = oz, tarih, notlar, imza = Convert.ToBase64String(imza) }, new JsonSerializerOptions { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping, WriteIndented = true }) + "\n");
            using var h = File.Create(tar); using var w = new TarWriter(h, TarEntryFormat.Ustar);
            foreach (var (y, icerik) in new[] { ("pc.json", pcJson), (ad, setup) }) { using var f = File.OpenRead(icerik); w.WriteEntry(new UstarTarEntry(TarEntryType.RegularFile, y) { DataStream = f }); }
            return 0;
        }
        default: Console.Error.WriteLine("Kullanım: Program.cs'in başında."); return 2;
    }
}
catch (Exception e) when (e is IOException or UnauthorizedAccessException or CryptographicException or ArgumentException or JsonException) { Console.Error.WriteLine(e.Message); return 1; }
