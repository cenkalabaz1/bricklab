using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace BrickLab.PC;

/// <summary>Sunucunun (Raspberry Pi) adresi. Yalnız https ve *.ts.net, isteğe bağlı kapıyla; yol ve kullanıcı adı alınmaz.
/// Tek istisna Prova: bu bilgisayardaki BrickLab Sunucu. Trafik bilgisayardan çıkmaz; başka hiçbir düz http adresi geçmez.</summary>
static partial class Adres
{
    // En az üç parça: ad.ağ.ts.net
    [GeneratedRegex("""^(?=.{1,253}(:|\z))[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+\.ts\.net(:[1-9][0-9]{0,4})?\z""")] private static partial Regex AdDeseni();
    [GeneratedRegex("""^https://localhost:[0-9]{1,5}\z""")] private static partial Regex YerelDeseni();

    public const string Prova = "http://localhost:49740";
    public static bool ProvaMi(Uri? u) => u is not null && Yaz(u) == Prova;

    public const string Kural = "Adres https://ad.ağ.ts.net ya da https://ad.ağ.ts.net:kapı biçiminde olmalı. Örnek: https://bricklab.ornek-ag.ts.net\nSunucu bu bilgisayardaysa: " + Prova;

    /// <summary>Yazılanı düzeltip doğrular: "ad.ağ.ts.net" da olur, sondaki / atılır. Uymuyorsa null. yerel: geliştirme istisnası.</summary>
    public static Uri? Coz(string? yazi, bool yerel = false)
    {
        var s = (yazi ?? "").Trim().ToLowerInvariant();
        if (s.EndsWith('/')) s = s[..^1];
        if (s == Prova) return new(Prova);
        if (!s.Contains("://")) s = "https://" + s;
        if (!s.StartsWith("https://", StringComparison.Ordinal)) return null;
        return (AdDeseni().IsMatch(s["https://".Length..]) || yerel && YerelDeseni().IsMatch(s)) && Uri.TryCreate(s, UriKind.Absolute, out var u) ? u : null;
    }

    public static string Yaz(Uri u) => u.GetLeftPart(UriPartial.Authority);
}

/// <summary>
/// Kapı, klasör ve sunucu adresi. Adres klasördeki ayar.json'dadır ({"hedef": "https://ad.ağ.ts.net"}), setup yazar.
/// Klasör %LOCALAPPDATA%\BrickLabPC: tam sürümün Alachem\BrickLab klasöründen ayrıdır.
/// Yalnız deneme için ortam: BRICKLAB_PC_KOK (klasör), BRICKLAB_PC_PORT, BRICKLAB_PC_GELISTIRME=1 (https://localhost:kapı adresine izin),
/// BRICKLAB_PC_GELISTIRME_KOK (o adres için güvenilecek kök sertifika, PEM). Doğrulama hiçbir durumda kapanmaz.
/// </summary>
sealed record PcAyar(string Kok, int Kapi, Uri? Hedef, bool Gelistirme = false, string? GelistirmeKok = null)
{
    static string? Ortam(string ad) => Environment.GetEnvironmentVariable(ad) is { Length: > 0 } d ? d : null;
    public static string VarsayilanKok => Path.GetFullPath(Ortam("BRICKLAB_PC_KOK") ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "BrickLabPC"));
    public static int VarsayilanKapi => int.TryParse(Ortam("BRICKLAB_PC_PORT"), out var p) && p is > 0 and < 65536 ? p : 49730;
    public static bool GelistirmeMi => Ortam("BRICKLAB_PC_GELISTIRME") == "1";
    /// <summary>Paketlenirken verilen adres; yoksa boş.</summary>
    public static string PaketHedefi => Assembly.GetExecutingAssembly().GetCustomAttributes<AssemblyMetadataAttribute>().FirstOrDefault(a => a.Key == "Hedef")?.Value ?? "";

    /// <summary>Güncelleme imzasının açık anahtarı (SPKI, base64); gömülmediyse boş, güncelleme kapalı.</summary>
    public static string PaketAnahtari => Assembly.GetExecutingAssembly().GetCustomAttributes<AssemblyMetadataAttribute>().FirstOrDefault(a => a.Key == "AcikAnahtar")?.Value ?? "";
    public static bool Deneme => Ortam("BRICKLAB_PC_KOK") is not null;

    public string Yerel => "http://localhost:" + Kapi;
    /// <summary>Her sunucu adresinin kendi pencere klasörü: oturum çerezi ve cihazdaki kopya başka adrese hiç gitmez.</summary>
    public string Profil => Path.Combine(Kok, "pencere", HedefIzi);
    /// <summary>WebView2 penceresinin klasörü. Edge penceresininkinden (Profil) ayrıdır: ikisi aynı klasörü açamaz.</summary>
    public string WebProfil => Path.Combine(Kok, "uygulama", HedefIzi);
    string HedefIzi => Hedef is null ? "yok" : Convert.ToHexStringLower(SHA256.HashData(Encoding.ASCII.GetBytes(Adres.Yaz(Hedef))))[..12];

    /// <summary>Ayar bozuk ya da adres kurala uymuyorsa Hedef null döner; adres sorulur, başka adrese gidilmez.</summary>
    public static PcAyar Oku(string? kok = null, int? kapi = null)
    {
        kok ??= VarsayilanKok; Uri? hedef = null;
        try { hedef = Adres.Coz((JsonNode.Parse(File.ReadAllText(Path.Combine(kok, "ayar.json"))) as JsonObject)?["hedef"]?.GetValue<string>(), GelistirmeMi); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException or JsonException or InvalidOperationException or FormatException) { }
        return new(kok, kapi ?? VarsayilanKapi, hedef, GelistirmeMi, Ortam("BRICKLAB_PC_GELISTIRME_KOK"));
    }

    public static void Yaz(string kok, Uri hedef)
    {
        Directory.CreateDirectory(kok);
        var yol = Path.Combine(kok, "ayar.json"); var yeni = yol + ".yeni";
        File.WriteAllText(yeni, new JsonObject { ["hedef"] = Adres.Yaz(hedef) }.ToJsonString());
        File.Move(yeni, yol, true);
    }
}

/// <summary>Sürüm karşılaştırma: 1.0.0-beta.1 &lt; 1.0.0-beta.2 &lt; 1.0.0 &lt; 1.0.1.</summary>
static partial class Surum
{
    public static readonly string Bu = Assembly.GetExecutingAssembly().GetCustomAttribute<AssemblyInformationalVersionAttribute>()!.InformationalVersion;
    [GeneratedRegex("""^([0-9]{1,6})\.([0-9]{1,6})\.([0-9]{1,6})(?:-([0-9A-Za-z.-]{1,40}))?\z""")] private static partial Regex Desen();

    public static bool Gecerli(string? s) => s is not null && Desen().IsMatch(s);
    /// <summary>1.0.0'dan önceki denemelerin adı 4.0.0-beta.N idi (24.12.2026'da numara baştan başladı): hepsi 1.0.0'dan eski sayılır.</summary>
    static int Parca(Match m, int i) => i == 1 && m.Value.StartsWith("4.0.0-beta.", StringComparison.Ordinal) ? 0 : int.Parse(m.Groups[i].Value);
    /// <summary>Biri okunamıyorsa 0.</summary>
    public static int Karsilastir(string? a, string? b)
    {
        if (!Gecerli(a) || !Gecerli(b)) return 0;
        Match x = Desen().Match(a!), y = Desen().Match(b!);
        for (var i = 1; i <= 3; i++) if (Parca(x, i).CompareTo(Parca(y, i)) is not 0 and var f) return f;
        string p = x.Groups[4].Value, q = y.Groups[4].Value;
        if (p == "" || q == "") return (p == "" ? 1 : 0) - (q == "" ? 1 : 0);
        string[] k = p.Split('.'), m = q.Split('.');
        for (var i = 0; i < Math.Min(k.Length, m.Length); i++)
        {
            bool s1 = int.TryParse(k[i], out var n1), s2 = int.TryParse(m[i], out var n2);
            var f = s1 && s2 ? n1.CompareTo(n2) : s1 != s2 ? (s1 ? -1 : 1) : string.CompareOrdinal(k[i], m[i]);
            if (f != 0) return f;
        }
        return k.Length.CompareTo(m.Length);
    }
}

/// <summary>Kısa olay günlüğü (gunluk.log). Adres yolu, liste, hesap, yanıt gövdesi yazılmaz.</summary>
sealed class Gunluk(string kok)
{
    readonly Lock _kilit = new(); string _son = ""; long _sonZaman;
    public void Yaz(string olay)
    {
        lock (_kilit)
            try
            {
                // Bağlantı yokken aynı satır yüzlerce kez yazılmasın
                if (olay == _son && Environment.TickCount64 - _sonZaman < 60_000) return;
                _son = olay; _sonZaman = Environment.TickCount64;
                Directory.CreateDirectory(kok); var yol = Path.Combine(kok, "gunluk.log");
                if (new FileInfo(yol) is { Exists: true, Length: > 500_000 }) File.Move(yol, yol + ".eski", true);
                File.AppendAllText(yol, $"{DateTime.Now:yyyy-MM-dd HH:mm:ss} {olay}\n");
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
    }
}
