using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;

namespace BrickLab.PC;

/// <summary>PC paketinin imzası: ECDSA P-256, SHA-256, DER. PC uygulaması ve sunucu denetler, tools/bricklab-pc-kurulum/imzala imzalar.
/// Sunucudaki aynı dosyadır (Platform'da tools/bricklab-ayir.ps1 kopyalar); biçim değişirse iki yanda da değişmeli, sabit imza örneği testlerdedir.</summary>
static class PaketImza
{
    static readonly JsonSerializerOptions Duz = new() { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping };
    const string P256 = "1.2.840.10045.3.1.7";

    public static string Metin(string surum, string dosya, long boy, string sha256, string tarih, IReadOnlyList<string> notlar)
        => string.Join('\n', "BrickLab-PC-1", surum, dosya, boy.ToString(CultureInfo.InvariantCulture), sha256, tarih, JsonSerializer.Serialize(notlar.ToArray(), Duz));

    public static byte[] Imzala(ECDsa ozel, string metin) => ozel.SignData(Encoding.UTF8.GetBytes(metin), HashAlgorithmName.SHA256, DSASignatureFormat.Rfc3279DerSequence);

    /// <summary>Açık anahtar (SPKI, base64) P-256 değilse ya da okunamıyorsa null.</summary>
    public static ECDsa? Oku(string acikAnahtar)
    {
        if (acikAnahtar == "") return null;
        var k = ECDsa.Create();
        try { var b = Convert.FromBase64String(acikAnahtar); k.ImportSubjectPublicKeyInfo(b, out var n); if (n == b.Length && k.ExportParameters(false).Curve.Oid is { } o && (o.Value == P256 || o.FriendlyName is "nistP256" or "ECDSA_P256")) return k; }
        catch (Exception e) when (e is FormatException or CryptographicException) { }
        k.Dispose(); return null;
    }

    public static bool Dogru(ECDsa acik, string metin, byte[] imza)
    {
        try { return acik.VerifyData(Encoding.UTF8.GetBytes(metin), imza, HashAlgorithmName.SHA256, DSASignatureFormat.Rfc3279DerSequence); } catch (CryptographicException) { return false; }
    }
}
